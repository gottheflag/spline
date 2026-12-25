/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { Graph, Motion } from "../src/index.js";

function host(): HTMLDivElement {
	const element = document.createElement("div");

	document.body.append(element);

	return element;
}

function setGraphRect(root: SVGSVGElement): void {
	vi.spyOn(root, "getBoundingClientRect").mockReturnValue({
		x: 0,
		y: 0,
		left: 0,
		top: 0,
		right: 500,
		bottom: 500,
		width: 500,
		height: 500,
		toJSON: () => ({})
	});
}

describe("graph", () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		document.body.replaceChildren();
	});

	it("uses lifecycle events and removes owned DOM on destroy", () => {
		const graph = Graph(host());
		const seen: [ number, string ][] = [];
		const destroyed = vi.fn();

		graph.on("progress", (value, event) => {
			seen.push([ value, event.type ]);
		});
		graph.on("destroy", destroyed);
		graph.progress = 0.4;

		expect(seen).toEqual([ [ 0.4, "progress" ] ]);
		expect(graph.root.isConnected).toBe(true);

		graph.destroy();

		expect(destroyed).toHaveBeenCalledOnce();
		expect(graph.destroyed).toBe(true);
		expect(graph.root.isConnected).toBe(false);
		expect(() => graph.on("redraw", () => {})).toThrow();
	});

	it("supports listener priority, cancel and the * pattern", () => {
		const graph = Graph(host(), { value: Motion.linear });
		const order: string[] = [];

		graph.on("change", () => {
			order.push("low");
		});
		graph.on("change", (_, event) => {
			order.push("high");
			event.cancel();
		}, { priority: 1 });
		graph.on("*", (_, event) => {
			order.push(`*:${ String(event.type) }`);
		});

		graph.value = Motion.quadratic.in;

		expect(order).toEqual([ "*:redraw", "high" ]);
	});

	it("renders custom labels and supports configure", () => {
		const graph = Graph(host(), {
			labels: {
				step: 0.5,
				x: value => `x:${value}`,
				y: false
			}
		});

		expect(graph.root.textContent).toContain("x:0.5");

		graph.configure({ labels: false, crosshair: false });
		expect(graph.root.querySelectorAll(".spline__label")).toHaveLength(0);
	});

	it("visualizes non-Bezier easing values without editable controls", () => {
		const graph = Graph(host(), {
			value: Motion.elastic.out
		});

		expect(graph.root.querySelector(".spline__curve-path")).not.toBeNull();
		expect(graph.root.querySelector("[data-spline-control]")).toBeNull();
		expect(graph.css).toBeUndefined();
	});

	it("emits input while dragging and change when the edit commits", () => {
		const original = Motion.bezier(0.42, 0, 0.58, 1);
		const graph = Graph(host(), { value: original, snap: false });
		const input = vi.fn();
		const change = vi.fn();

		setGraphRect(graph.root);

		graph.on("input", input);
		graph.on("change", change);

		const handle = graph.root.querySelector<SVGElement>(
			'[data-spline-control="first"]'
		);

		expect(handle).not.toBeNull();

		handle!.dispatchEvent(new MouseEvent("pointerdown", {
			bubbles: true,
			cancelable: true,
			clientX: 200,
			clientY: 250
		}));

		graph.root.dispatchEvent(new MouseEvent("pointermove", {
			bubbles: true,
			cancelable: true,
			clientX: 275,
			clientY: 190
		}));

		expect(input).toHaveBeenCalled();
		expect(graph.value).not.toBe(original);
		expect(original.bezier).toEqual({ x1: 0.42, y1: 0, x2: 0.58, y2: 1 });

		graph.root.dispatchEvent(new MouseEvent("pointerup", {
			bubbles: true,
			cancelable: true,
			clientX: 275,
			clientY: 190
		}));

		expect(change).toHaveBeenCalledOnce();
	});

	it(
		"ends a drag when pointer capture is lost and ignores a second pointer",
		() => {
			const graph = Graph(host(), {
				value: Motion.bezier(0.42, 0, 0.58, 1),
				snap: false
			});

			const pointer = (
				type: string,
				id: number,
				x: number,
				y: number,
				target: Element = graph.root
			) => {
				const event = new MouseEvent(type, {
					bubbles: true,
					cancelable: true,
					clientX: x,
					clientY: y
				});

				Object.defineProperty(event, "pointerId", { value: id });
				target.dispatchEvent(event);
			};

			setGraphRect(graph.root);

			const first = graph.root.querySelector('[data-spline-control="first"]')!;

			pointer("pointerdown", 1, 200, 250, first);
			pointer(
				"pointerdown",
				2,
				200,
				250,
				graph.root.querySelector('[data-spline-control="second"]')!
			);
			pointer("pointermove", 2, 400, 100);

			expect(graph.value.bezier).toEqual({
				x1: 0.42,
				y1: 0,
				x2: 0.58,
				y2: 1
			});

			pointer("pointermove", 1, 275, 190);

			const moved = graph.value.bezier;

			pointer("lostpointercapture", 1, 275, 190);
			pointer("pointermove", 1, 100, 400);

			expect(graph.value.bezier).toEqual(moved);
		}
	);

	it("keeps keyboard focus on a control after redraw", () => {
		const graph = Graph(host(), {
			value: Motion.bezier(0.4, 0, 0.6, 1),
			snap: 0.05
		});

		const handle = graph.root.querySelector<SVGElement>(
			'[data-spline-control="first"]'
		);

		expect(handle).not.toBeNull();

		handle!.focus();
		handle!.dispatchEvent(new KeyboardEvent("keydown", {
			key: "ArrowRight",
			bubbles: true,
			cancelable: true
		}));

		expect(graph.value.bezier?.x1).toBeCloseTo(0.45, 12);
		expect(document.activeElement?.getAttribute("data-spline-control")).toBe("first");
	});

	it(
		"resynchronizes the auto range and grid when value is assigned through the API",
		() => {
			const graph = Graph(host(), {
				value: Motion.linear,
				grid: { step: 0.1, major: 0.5 }
			});

			const before = graph.root.querySelectorAll(".spline__grid-line").length;

			graph.value = Motion.back.out;

			const after = graph.root.querySelectorAll(".spline__grid-line").length;

			expect(after).toBeGreaterThan(before);
		}
	);

	it(
		"moves the crosshair with the snapped control point while dragging",
		() => {
			const graph = Graph(host(), {
				value: Motion.bezier(0.4, 0, 0.6, 1),
				snap: 0.05
			});

			setGraphRect(graph.root);

			const handle = graph.root.querySelector<SVGElement>(
				'[data-spline-control="first"]'
			);

			expect(handle).not.toBeNull();

			handle!.dispatchEvent(new MouseEvent("pointerdown", {
				bubbles: true,
				cancelable: true,
				clientX: 200,
				clientY: 250
			}));
			graph.root.dispatchEvent(new MouseEvent("pointermove", {
				bubbles: true,
				cancelable: true,
				clientX: 275,
				clientY: 190
			}));

			const moved = graph.root.querySelector<SVGCircleElement>(
				'[data-spline-control="first"]'
			)!;
			const crosshairX = graph.root.querySelector<SVGLineElement>(
				".spline__crosshair-line--x"
			)!;
			const crosshairY = graph.root.querySelector<SVGLineElement>(
				".spline__crosshair-line--y"
			)!;

			expect(crosshairX.style.display).not.toBe("none");
			expect(Number(crosshairX.getAttribute("x1"))).toBeCloseTo(
				Number(moved.getAttribute("cx")),
				12
			);
			expect(Number(crosshairY.getAttribute("y1"))).toBeCloseTo(
				Number(moved.getAttribute("cy")),
				12
			);
		}
	);

	it(
		"keeps the vertical range while nudging, and refits on focus out",
		() => {
			const graph = Graph(host(), {
				value: Motion.bezier(0.4, 0, 0.6, 1),
				snap: 0.25
			});

			const label = () => [
				...graph.root.querySelectorAll(".spline__label--y")
			].map(element => element.textContent).join(" ");

			const press = (key: string) => {
				graph.root.querySelector<SVGElement>('[data-spline-control="first"]')!.dispatchEvent(new KeyboardEvent(
					"keydown",
					{
						key,
						bubbles: true,
						cancelable: true
					}
				));
			};

			graph.root.querySelector<SVGElement>('[data-spline-control="first"]')!.focus();

			const before = label();

			press("ArrowUp");
			press("ArrowUp");
			press("ArrowUp");
			press("ArrowUp");
			press("ArrowUp");

			expect(graph.value.bezier?.y1).toBeCloseTo(1.25, 12);
			expect(label()).toBe(before);

			(document.activeElement as HTMLElement | null)?.blur();

			expect(label()).not.toBe(before);
		}
	);

	it("doesn't emit when a key press changes nothing", () => {
		const graph = Graph(host(), {
			value: Motion.bezier(1, 0, 0.6, 1),
			snap: 0.05
		});

		const change = vi.fn();

		graph.on("change", change);
		graph.root.querySelector<SVGElement>('[data-spline-control="first"]')!.dispatchEvent(new KeyboardEvent(
			"keydown",
			{
				key: "ArrowRight",
				bubbles: true,
				cancelable: true
			}
		));

		expect(change.mock.calls.length).toBe(0);
	});

	it("gives the graph and its handles accessible roles", () => {
		const graph = Graph(host(), { value: Motion.bezier(0.4, 0, 0.6, 1) });
		const handle = graph.root.querySelector('[data-spline-control="first"]');

		expect(graph.root.getAttribute("role")).toBe("group");
		expect(handle?.getAttribute("role")).toBe("button");
		expect(handle?.getAttribute("aria-roledescription")).toBe("control point");
	});

	it("emits end only after natural playback completion", () => {
		const frames: FrameRequestCallback[] = [];

		vi.stubGlobal(
			"requestAnimationFrame",
			vi.fn((callback: FrameRequestCallback) => {
				frames.push(callback);

				return frames.length;
			})
		);
		vi.stubGlobal("cancelAnimationFrame", vi.fn());
		vi.spyOn(performance, "now").mockReturnValue(0);

		const graph = Graph(host(), { preview: { duration: 100 } });
		const end = vi.fn();
		const stop = vi.fn();

		graph.on("end", end);
		graph.on("stop", stop);

		graph.play();
		expect(frames).toHaveLength(1);
		frames.shift()!(100);

		expect(stop).toHaveBeenCalledOnce();
		expect(end).toHaveBeenCalledOnce();
		expect(graph.stopped).toBe(true);

		graph.stop();
		expect(end).toHaveBeenCalledOnce();
	});

	it("accepts a selector and rejects a missing target", () => {
		host().id = "graph";

		const graph = Graph("#graph");

		expect(graph.element.id).toBe("graph");
		expect(() => Graph("#missing")).toThrow(Error);
	});

	it("emits change when the value is assigned or configured", () => {
		const graph = Graph(host(), { value: Motion.linear });
		const change = vi.fn();

		graph.on("change", change);
		graph.value = Motion.quartic.inOut;
		graph.configure({ value: Motion.quartic.inOut });
		graph.configure({ grid: false });

		expect(change).toHaveBeenCalledOnce();
		expect(graph.value).toBe(Motion.quartic.inOut);
	});
});
