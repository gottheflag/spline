/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { isMultiple, ticks } from "../../math/index.js";
import { graphToView } from "../coordinates.js";
import { PLOT } from "../layout.js";
import { line } from "../svg/index.js";
import type { DrawContext } from "./types.js";

/** One grid line, marked major on multiples of the major step. */
function gridLine(
	value: number,
	major: number,
	x1: number,
	y1: number,
	x2: number,
	y2: number
): SVGLineElement {
	const element = line(x1, y1, x2, y2, "spline__grid-line");

	if (isMultiple(value, major)) {
		element.classList.add("spline__grid-line--major");
	}

	return element;
}

/** Draws the vertical and horizontal grid lines. */
export function drawGrid(group: SVGGElement, context: DrawContext): void {
	const { settings, range } = context;
	const { visible, step, major } = settings.grid;

	if (!visible) {
		return;
	}

	for (const value of ticks(0, 1, step)) {
		const x = graphToView({ x: value, y: range[ 0 ] }, range).x;

		group.append(gridLine(value, major, x, PLOT.top, x, PLOT.bottom));
	}

	for (const value of ticks(range[ 0 ], range[ 1 ], step)) {
		const y = graphToView({ x: 0, y: value }, range).y;

		group.append(gridLine(value, major, PLOT.left, y, PLOT.right, y));
	}
}
