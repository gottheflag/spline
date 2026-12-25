/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { graphToView } from "../coordinates.js";
import { circle, line } from "../svg/index.js";
import type { DrawContext } from "./types.js";
import type { Handle } from "../input/types.js";

/** A short form of a point for screen readers. */
function formatPoint(x: number, y: number): string {
	return `${ Number(x.toFixed(3)) }, ${ Number(y.toFixed(3)) }`;
}

/** A focusable, draggable control-point handle. */
function handle(
	key: Handle,
	x: number,
	y: number,
	at: { x: number; y: number }
): SVGCircleElement {
	const element = circle(at.x, at.y, 1.75, "spline__control-handle");
	const name = key === "first" ? "First" : "Second";

	element.dataset.splineControl = key;
	element.setAttribute("tabindex", "0");
	element.setAttribute("role", "button");
	element.setAttribute("aria-roledescription", "control point");
	element.setAttribute(
		"aria-keyshortcuts",
		"ArrowUp ArrowDown ArrowLeft ArrowRight Shift+ArrowUp Shift+ArrowDown Shift+ArrowLeft Shift+ArrowRight"
	);
	element.setAttribute("focusable", "true");
	element.setAttribute(
		"aria-label",
		`${ name } control point: ${ formatPoint(x, y) }`
	);

	return element;
}

/** Draws the Bézier control lines and handles, when the easing has them. */
export function drawControls(group: SVGGElement, context: DrawContext): void {
	const { settings, range } = context;
	const control = settings.value.bezier;

	if (!settings.controls || !control) {
		return;
	}

	const start = graphToView({ x: 0, y: 0 }, range);
	const end = graphToView({ x: 1, y: 1 }, range);
	const first = graphToView({ x: control.x1, y: control.y1 }, range);
	const second = graphToView({ x: control.x2, y: control.y2 }, range);

	group.append(
		line(start.x, start.y, first.x, first.y, "spline__control-line"),
		line(end.x, end.y, second.x, second.y, "spline__control-line"),
		circle(start.x, start.y, 1.2, "spline__control-anchor"),
		handle("first", control.x1, control.y1, first),
		circle(end.x, end.y, 1.2, "spline__control-anchor"),
		handle("second", control.x2, control.y2, second)
	);
}
