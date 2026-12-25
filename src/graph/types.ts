/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { EventListener, Lifecycle } from "@gottheflag/lifecycle";
import type { CubicBezier, Easing } from "../easing/index.js";
import type { Point } from "../types.js";
import type { GraphOptions, SnapOption } from "./options.js";

/** Turns one axis value into tick-label text. */
export type LabelFormatter = (value: number) => string;

/** `"auto"`, or an explicit vertical range. */
export type YRange = "auto" | readonly [ minimum: number, maximum: number ];

/** The vertical range shown, as `[ minimum, maximum ]`. */
export type PlotRange = readonly [ number, number ];

/** Resolved label settings for one axis. */
export interface LabelAxisSettings {
	/** Whether labels on this axis are drawn. */
	visible: boolean;
	/** Turns an axis value into label text. */
	format: LabelFormatter;
}

/** Resolved settings for one axis. */
export interface AxisSettings {
	/** Whether the axis is drawn. */
	visible: boolean;
	/** Title drawn beside the axis. */
	title?: string;
}

/** Every option of a graph, with defaults filled in. */
export interface GraphSettings {
	/** Easing shown. */
	value: Easing;
	/** Grid visibility and spacing. */
	grid: {
		visible: boolean;
		step: number;
		major: number;
	};
	/** Axes and titles. */
	axes: {
		visible: boolean;
		x: AxisSettings;
		y: AxisSettings;
	};
	/** Tick labels. */
	labels: {
		visible: boolean;
		x: LabelAxisSettings;
		y: LabelAxisSettings;
		step: number;
	};
	/** Curve drawing. */
	curve: {
		visible: boolean;
		samples: number;
	};
	/** Whether control points can be dragged. */
	controls: boolean;
	/** Whether the crosshair follows the pointer. */
	crosshair: boolean;
	/** Progress marker and playback duration. */
	preview: {
		visible: boolean;
		duration: number;
	};
	/** Control-point snapping. */
	snap: SnapOption;
	/** Vertical range. */
	range: {
		y: YRange;
	};
}

/** Payload of the `input` and `change` events. */
export interface GraphValueEvent {
	/** The easing after the update. */
	readonly value: Easing;
	/** Its CSS form, when it has one. */
	readonly css?: string;
	/** Its control points, when it's one Bézier. */
	readonly bezier?: CubicBezier;
}

/**
 * Events of a graph.
 *
 * `input` fires while a control point moves; `change` when an edit is
 * committed, the place to save state or record undo. `end` fires only when
 * playback reaches its end on its own, never from `stop()`, so it's safe to
 * loop on.
 *
 * @example
 * graph.on("input", ({ css }) => preview(css));
 * graph.on("change", ({ value }) => save(value));
 * graph.on("end", () => graph.play()); // loop
 */
export interface GraphEvents {
	/** A control point is moving. */
	input: GraphValueEvent;
	/** A change was committed, including through `value` or `configure()`. */
	change: GraphValueEvent;
	/** Playback started or resumed. */
	play: void;
	/** Playback was paused. */
	pause: void;
	/** Playback stopped, by `stop()` or at its end. */
	stop: void;
	/** Playback reached its end on its own. */
	end: void;
	/** Preview progress changed; always within `[0, 1]`. */
	progress: number;
	/** The graph was redrawn. */
	redraw: void;
	/** The graph is about to be destroyed. */
	destroy: void;
}

/**
 * A listener for event `K`: its payload (none for `void` events), then the
 * emission, whose `cancel()` stops later listeners.
 */
export type GraphListener<K extends keyof GraphEvents> = EventListener<GraphEvents[ K ], K>;

/**
 * An interactive easing graph and cubic Bézier editor, made by `Graph()`.
 * Events, DOM listeners, animation frames and the SVG it adds are all released
 * by `destroy()`. Usually written as the type `Graph`.
 */
export interface GraphInstance {
	/** The element the graph was created in. */
	readonly element: HTMLElement;
	/** The SVG element the graph owns. */
	readonly root: SVGSVGElement;
	/** Whether `destroy()` was called. */
	readonly destroyed: boolean;
	/** CSS form of the current easing, when it has one. */
	readonly css?: string;
	/** Whether playback is running. */
	readonly playing: boolean;
	/** Whether playback is paused. */
	readonly paused: boolean;
	/** Whether playback is stopped. */
	readonly stopped: boolean;
	/** Last graph position shown by the crosshair. */
	readonly crosshair: Readonly<Point>;
	/** Current easing. Assigning redraws and emits `change`. */
	value: Easing;
	/** Preview progress within `[0, 1]`; values outside are clamped. */
	progress: number;
	/** Playback direction: `1` forward, `-1` backward. */
	direction: 1 | -1;
	/** Changes the given options and redraws. */
	configure(options: GraphOptions): void;
	/** Recomputes the range and grid and redraws. */
	redraw(): void;
	/** Starts playback from the start of the current direction. */
	play(): void;
	/** Pauses playback. */
	pause(): void;
	/** Resumes playback from the current progress. */
	resume(): void;
	/** Stops playback and goes back to the start. */
	stop(): void;
	/** Shows the crosshair at a graph position. */
	setCrosshair(point: Readonly<Point>): void;
	/** Converts client (viewport) coordinates to graph coordinates. */
	clientToGraph(x: number, y: number): Point;
	/** Converts graph coordinates to client (viewport) coordinates. */
	graphToClient(point: Readonly<Point>): Point;
	/**
	 * Listens to an event, or to every event with `"*"`, optionally with a
	 * `priority`. Returns a function that stops listening.
	 */
	on: Lifecycle<GraphEvents>[ "on" ];
	/** Listens to the next occurrence of an event. */
	once: Lifecycle<GraphEvents>[ "once" ];
	/** Removes the graph and releases everything it owns. */
	destroy(): void;
}
