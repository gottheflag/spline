/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { Lifecycle } from "@gottheflag/lifecycle";
import { bezier } from "../../easing/index.js";
import { clamp, clamp01 } from "../../math/index.js";
import { clientToGraph, graphToClient, graphToView } from "../coordinates.js";
import {
	drawAxes,
	drawControls,
	drawCurve,
	drawGrid,
	drawLabels
} from "../draw/index.js";
import {
	arrowMove,
	handleOf,
	handlePoint,
	moveHandle,
	sameControl,
	setCoordinate,
	snapStep
} from "../input/index.js";
import { PLOT, VIEW_SIZE } from "../layout.js";
import { createLayers } from "./layers.js";
import { verticalRange } from "../range.js";
import { resolveSettings } from "../resolve/index.js";
import { circle, line, setNumbers, svgElement } from "../svg/index.js";
import type { CubicBezier, Easing } from "../../easing/index.js";
import type { Point } from "../../types.js";
import type { DrawContext } from "../draw/index.js";
import type { GraphOptions } from "../options.js";
import type { Drag, Layers } from "./types.js";
import type {
	GraphEvents,
	GraphInstance,
	GraphSettings,
	GraphValueEvent,
	PlotRange
} from "../types.js";

/** Arrow-key step when snapping is off. */
const KEY_STEP = 0.01;

/** Arrow-key step multiplier with Shift. */
const SHIFT_FACTOR = 5;

/**
 * The graph behind `Graph()`. A {@link Lifecycle}, so its events, DOM
 * listeners, animation frame and SVG are released together by `destroy()`.
 */
export class GraphEditor extends Lifecycle<GraphEvents> implements GraphInstance {
	/** The element the graph was created in. */
	readonly element: HTMLElement;

	/** The SVG element the graph owns. */
	readonly root: SVGSVGElement;

	#settings: GraphSettings;
	#progress = 0;
	#direction: 1 | -1 = 1;
	#crosshair: Point = { x: 0.5, y: 0.5 };
	#crosshairShown = false;
	#range: PlotRange = [ 0, 1 ];
	#drag: Drag | undefined;
	#keyboardRange: PlotRange | undefined;
	#rendering = false;
	#playback: "stopped" | "playing" | "paused" = "stopped";
	#frame = 0;
	#startedAt = 0;
	#marker: SVGCircleElement | undefined;
	#crosshairX: SVGLineElement | undefined;
	#crosshairY: SVGLineElement | undefined;

	readonly #layers: Layers;

	/** Creates a graph inside `element`. */
	constructor(element: HTMLElement, options: GraphOptions = {}) {
		super();

		this.element = element;
		this.#settings = resolveSettings(options);

		this.root = svgElement("svg", [ "spline", "spline--graph" ]);
		this.root.dataset.spline = "graph";
		this.root.setAttribute("viewBox", `0 0 ${ VIEW_SIZE } ${ VIEW_SIZE }`);
		this.root.setAttribute("preserveAspectRatio", "none");
		this.root.setAttribute("role", "group");
		this.root.setAttribute("aria-roledescription", "easing graph");
		this.root.setAttribute("aria-label", "Easing graph editor");

		this.#layers = createLayers(this.root);

		this.element.append(this.root);
		this.defer(() => {
			this.root.remove();
		});
		this.defer(() => {
			this.#cancelFrame();
		});

		this.#listen("pointerdown", this.#onPointerDown);
		this.#listen("pointermove", this.#onPointerMove);
		this.#listen("pointerup", this.#onPointerUp);
		this.#listen("pointercancel", this.#onPointerUp);
		this.#listen("pointerleave", this.#onPointerLeave);
		this.#listen("keydown", this.#onKeyDown);
		this.#listen("focusout", this.#onFocusOut);
		this.#listen("lostpointercapture", this.#onPointerUp);

		this.redraw();
	}

	/** Current easing. */
	get value(): Easing {
		return this.#settings.value;
	}

	/** Replaces the easing, redraws and emits `change`. */
	set value(value: Easing) {
		this.configure({ value });
	}

	/** CSS form of the current easing, when it has one. */
	get css(): string | undefined {
		return this.value.css;
	}

	/** Preview progress within `[0, 1]`. */
	get progress(): number {
		return this.#progress;
	}

	/** Sets preview progress, clamped to `[0, 1]`; emits `progress`. */
	set progress(progress: number) {
		const next = clamp01(progress);

		if (next !== this.#progress) {
			this.#progress = next;
			this.emit("progress", next);
		}

		this.#renderMarker();
	}

	/** Last graph position shown by the crosshair. */
	get crosshair(): Readonly<Point> {
		return this.#crosshair;
	}

	/** Whether playback is running. */
	get playing(): boolean {
		return this.#playback === "playing";
	}

	/** Whether playback is paused. */
	get paused(): boolean {
		return this.#playback === "paused";
	}

	/** Whether playback is stopped. */
	get stopped(): boolean {
		return this.#playback === "stopped";
	}

	/** Playback direction: `1` forward, `-1` backward. */
	get direction(): 1 | -1 {
		return this.#direction;
	}

	/**
	 * Sets the playback direction.
	 *
	 * @throws RangeError unless it's `1` or `-1`.
	 */
	set direction(direction: 1 | -1) {
		if (direction !== 1 && direction !== -1) {
			throw new RangeError("[SPLINE] direction must be 1 or -1.");
		}

		this.#direction = direction;
	}

	/**
	 * Changes the given options and redraws; emits `change` if the easing
	 * changed.
	 */
	configure(options: GraphOptions): void {
		const previous = this.value;

		this.#settings = resolveSettings(options, this.#settings);
		this.redraw();

		if (this.value !== previous) {
			this.emit("change", this.#valueEvent());
		}
	}

	/** Recomputes the range and grid and redraws. */
	redraw(): void {
		this.#render(false);
	}

	/** Starts playback from the start of the current direction. */
	play(): void {
		if (this.playing) {
			return;
		}

		this.progress = this.#direction === 1 ? 0 : 1;
		this.resume();
	}

	/** Pauses playback, keeping the progress. */
	pause(): void {
		if (!this.playing) {
			return;
		}

		this.#playback = "paused";
		this.#cancelFrame();
		this.emit("pause");
	}

	/** Resumes playback from the current progress. */
	resume(): void {
		if (this.playing) {
			return;
		}

		const done = this.#direction === 1
			? this.#progress
			: 1 - this.#progress;

		this.#playback = "playing";
		this.#startedAt = performance.now() - done * this.#settings.preview.duration;
		this.#cancelFrame();
		this.#frame = requestAnimationFrame(this.#tick);
		this.emit("play");
	}

	/** Stops playback and goes back to the start of the current direction. */
	stop(): void {
		const wasActive = !this.stopped;

		this.#cancelFrame();
		this.#playback = "stopped";
		this.progress = this.#direction === 1 ? 0 : 1;

		if (wasActive) {
			this.emit("stop");
		}
	}

	/** Shows the crosshair at a graph position. */
	setCrosshair(point: Readonly<Point>): void {
		this.#crosshair = {
			x: clamp01(point.x),
			y: clamp(point.y, this.#range[ 0 ], this.#range[ 1 ])
		};
		this.#crosshairShown = true;
		this.#renderCrosshair();
	}

	/** Converts client (viewport) coordinates to graph coordinates. */
	clientToGraph(x: number, y: number): Point {
		return clientToGraph(
			x,
			y,
			this.root.getBoundingClientRect(),
			this.#range,
			false
		);
	}

	/** Converts graph coordinates to client (viewport) coordinates. */
	graphToClient(point: Readonly<Point>): Point {
		return graphToClient(
			point,
			this.root.getBoundingClientRect(),
			this.#range
		);
	}

	/**
	 * Removes the graph and releases everything it owns; emits `destroy` first.
	 */
	override destroy(): void {
		if (this.destroyed) {
			return;
		}

		this.emit("destroy");
		super.destroy();
	}

	/**
	 * Redraws every layer. With `keepRange`, the vertical range stays as it was
	 * while a handle is dragged or nudged with the keyboard, so the graph
	 * doesn't jump under it.
	 */
	#render(keepRange: boolean): void {
		const kept = keepRange
			? this.#drag?.range ?? this.#keyboardRange
			: undefined;

		this.#range = kept ?? verticalRange(this.#settings);
		this.#rendering = true;

		for (const layer of Object.values(this.#layers)) {
			layer.replaceChildren();
		}

		const context: DrawContext = {
			settings: this.#settings,
			range: this.#range
		};

		drawGrid(this.#layers.grid, context);
		drawAxes(this.#layers.axes, context);
		drawLabels(this.#layers.labels, context);
		drawCurve(this.#layers.curve, context);
		drawControls(this.#layers.controls, context);
		this.#drawOverlay();
		this.#rendering = false;

		this.emit("redraw");
	}

	/** Creates the progress marker and crosshair lines. */
	#drawOverlay(): void {
		this.#marker = undefined;
		this.#crosshairX = undefined;
		this.#crosshairY = undefined;

		if (this.#settings.preview.visible) {
			this.#marker = circle(0, 0, 1.5, "spline__progress-marker");
			this.#layers.overlay.append(this.#marker);
			this.#renderMarker();
		}

		if (this.#settings.crosshair) {
			this.#crosshairX = line(
				0,
				PLOT.top,
				0,
				PLOT.bottom,
				[ "spline__crosshair-line", "spline__crosshair-line--x" ]
			);
			this.#crosshairY = line(
				PLOT.left,
				0,
				PLOT.right,
				0,
				[ "spline__crosshair-line", "spline__crosshair-line--y" ]
			);
			this.#layers.overlay.append(this.#crosshairX, this.#crosshairY);
			this.#renderCrosshair();
		}
	}

	/** Moves the progress marker to the current progress. */
	#renderMarker(): void {
		if (!this.#marker) {
			return;
		}

		const output = this.value(this.#progress);

		if (!Number.isFinite(output)) {
			this.#marker.style.display = "none";

			return;
		}

		const point = graphToView(
			{ x: this.#progress, y: output },
			this.#range
		);

		this.#marker.style.display = "";
		setNumbers(this.#marker, {
			cx: point.x,
			cy: point.y
		});
	}

	/** Moves or hides the crosshair lines. */
	#renderCrosshair(): void {
		if (!this.#crosshairX || !this.#crosshairY) {
			return;
		}

		const display = this.#crosshairShown ? "" : "none";

		this.#crosshairX.style.display = display;
		this.#crosshairY.style.display = display;

		if (!this.#crosshairShown) {
			return;
		}

		const point = graphToView(this.#crosshair, this.#range);

		setNumbers(this.#crosshairX, {
			x1: point.x,
			x2: point.x
		});
		setNumbers(this.#crosshairY, {
			y1: point.y,
			y2: point.y
		});
	}

	/** The payload of `input` and `change`. */
	#valueEvent(): GraphValueEvent {
		const value = this.value;

		return {
			value,
			css: value.css,
			bezier: value.bezier
		};
	}

	/** Replaces the easing with the Bézier `control`, without emitting. */
	#setControl(control: CubicBezier): void {
		this.#settings = {
			...this.#settings,
			value: bezier(control.x1, control.y1, control.x2, control.y2)
		};
	}

	/** Starts dragging a handle. */
	#onPointerDown = (event: Event): void => {
		const pointer = event as PointerEvent;
		const handle = handleOf(pointer);
		const control = this.value.bezier;

		// One drag at a time: a second finger or pen is ignored.
		if (!handle || this.#drag) {
			return;
		}

		pointer.preventDefault();
		this.#drag = {
			pointerId: pointer.pointerId,
			handle,
			changed: false,
			range: this.#range
		};
		this.root.dataset.splineDragging = handle;

		if (control) {
			this.setCrosshair(handlePoint(control, handle));
		}

		try {
			this.root.setPointerCapture(pointer.pointerId);
		} catch {
			// Not every DOM implementation has pointer capture.
		}
	};

	/** Moves the dragged handle, or the crosshair. */
	#onPointerMove = (event: Event): void => {
		const pointer = event as PointerEvent;
		const drag = this.#drag;

		if (drag && pointer.pointerId === drag.pointerId) {
			pointer.preventDefault();
			this.#dragTo(drag, pointer);

			return;
		}

		if (this.#settings.crosshair) {
			const rect = this.root.getBoundingClientRect();

			this.setCrosshair(clientToGraph(
				pointer.clientX,
				pointer.clientY,
				rect,
				this.#range,
				true
			));
		}
	};

	/** Ends a drag; emits `change` if the handle moved. */
	#onPointerUp = (event: Event): void => {
		const pointer = event as PointerEvent;
		const drag = this.#drag;

		if (!drag || pointer.pointerId !== drag.pointerId) {
			return;
		}

		pointer.preventDefault();
		this.#drag = undefined;
		delete this.root.dataset.splineDragging;

		try {
			this.root.releasePointerCapture(pointer.pointerId);
		} catch {
			// Capture was unavailable or already released.
		}

		this.redraw();

		if (drag.changed) {
			this.emit("change", this.#valueEvent());
		}
	};

	/** Hides the crosshair when the pointer leaves, unless dragging. */
	#onPointerLeave = (): void => {
		if (this.#drag) {
			return;
		}

		this.#crosshairShown = false;
		this.#renderCrosshair();
	};

	/** Moves a focused handle with the arrow keys (Shift for bigger steps). */
	#onKeyDown = (event: Event): void => {
		const keyboard = event as KeyboardEvent;
		const handle = handleOf(keyboard);
		const control = this.value.bezier;

		if (!handle || !control) {
			return;
		}

		const move = arrowMove(handle, keyboard.key);

		if (!move) {
			return;
		}

		keyboard.preventDefault();

		const [ key, direction ] = move;
		const base = snapStep(this.#settings) ?? KEY_STEP;
		const step = keyboard.shiftKey ? base * SHIFT_FACTOR : base;

		const next = setCoordinate(
			control,
			key,
			control[ key ] + direction * step
		);

		// At the edge of x, a press changes nothing: no redraw, no events.
		if (sameControl(next, control)) {
			return;
		}

		this.#keyboardRange ??= this.#range;
		this.#setControl(next);
		this.#render(true);
		this.setCrosshair(handlePoint(next, handle));

		// The redraw replaced the handles: keep focus so repeated presses work.
		this.root.querySelector<SVGElement>(`[data-spline-control="${ handle }"]`)?.focus();

		this.emit("input", this.#valueEvent());
		this.emit("change", this.#valueEvent());
	};

	/** Refits the vertical range when focus leaves the handles. */
	#onFocusOut = (event: Event): void => {
		const next = (event as FocusEvent).relatedTarget;

		if (this.#rendering || !this.#keyboardRange) {
			return;
		}

		if (next instanceof Element && next.closest("[data-spline-control]")) {
			return;
		}

		this.#keyboardRange = undefined;
		this.redraw();
	};

	/** Moves the dragged handle under the pointer; Alt turns snapping off. */
	#dragTo(drag: Drag, pointer: PointerEvent): void {
		const control = this.value.bezier;

		if (!control) {
			return;
		}

		const rect = this.root.getBoundingClientRect();

		const point = clientToGraph(
			pointer.clientX,
			pointer.clientY,
			rect,
			this.#range,
			false
		);

		const step = pointer.altKey ? undefined : snapStep(this.#settings);
		const next = moveHandle(control, drag.handle, point, step);

		if (sameControl(next, control)) {
			return;
		}

		this.#setControl(next);
		drag.changed = true;
		this.#render(true);
		this.setCrosshair(handlePoint(next, drag.handle));
		this.emit("input", this.#valueEvent());
	}

	/** One playback frame. */
	#tick = (now: number): void => {
		if (!this.playing) {
			return;
		}

		const raw = (now - this.#startedAt) / this.#settings.preview.duration;

		if (raw < 1) {
			this.progress = this.#direction === 1 ? raw : 1 - raw;
			this.#frame = requestAnimationFrame(this.#tick);

			return;
		}

		this.#frame = 0;
		this.#playback = "stopped";
		this.progress = this.#direction === 1 ? 1 : 0;
		this.emit("stop");
		this.emit("end");
	};

	/** Cancels the pending animation frame, if any. */
	#cancelFrame(): void {
		if (this.#frame !== 0) {
			cancelAnimationFrame(this.#frame);
			this.#frame = 0;
		}
	}

	/** Adds a listener to the SVG, removed on `destroy()`. */
	#listen(type: string, listener: EventListener): void {
		this.root.addEventListener(type, listener);
		this.defer(() => {
			this.root.removeEventListener(type, listener);
		});
	}
}
