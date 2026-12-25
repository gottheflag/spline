/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp, clamp01 } from "../math/index.js";
import { PLOT, VIEW_SIZE } from "./layout.js";
import type { Point } from "../types.js";
import type { PlotRange } from "./types.js";

/** Converts a graph point to view-box coordinates. */
export function graphToView(point: Readonly<Point>, range: PlotRange): Point {
	const [ minimum, maximum ] = range;

	return {
		x: PLOT.left + point.x * PLOT.width,
		y: PLOT.top + (maximum - point.y) / (maximum - minimum) * PLOT.height
	};
}

/**
 * Converts client (viewport) coordinates to a graph point. x is always clamped
 * to `[0, 1]`; y only when `clampY` is set.
 */
export function clientToGraph(
	x: number,
	y: number,
	rect: DOMRectReadOnly,
	range: PlotRange,
	clampY: boolean
): Point {
	const [ minimum, maximum ] = range;
	const viewX = (x - rect.left) / rect.width * VIEW_SIZE;
	const viewY = (y - rect.top) / rect.height * VIEW_SIZE;
	const graphY = maximum - (viewY - PLOT.top) / PLOT.height * (maximum - minimum);

	return {
		x: clamp01((viewX - PLOT.left) / PLOT.width),
		y: clampY ? clamp(graphY, minimum, maximum) : graphY
	};
}

/** Converts a graph point to client (viewport) coordinates. */
export function graphToClient(
	point: Readonly<Point>,
	rect: DOMRectReadOnly,
	range: PlotRange
): Point {
	const view = graphToView(point, range);

	return {
		x: rect.left + view.x / VIEW_SIZE * rect.width,
		y: rect.top + view.y / VIEW_SIZE * rect.height
	};
}
