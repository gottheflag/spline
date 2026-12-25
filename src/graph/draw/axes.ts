/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { graphToView } from "../coordinates.js";
import { PLOT } from "../layout.js";
import { line } from "../svg/index.js";
import type { DrawContext } from "./types.js";

/** Draws the x axis at y = 0 (when it's in range) and the y axis. */
export function drawAxes(group: SVGGElement, context: DrawContext): void {
	const { settings, range } = context;
	const axes = settings.axes;

	if (!axes.visible) {
		return;
	}

	if (axes.x.visible && range[ 0 ] <= 0 && range[ 1 ] >= 0) {
		const y = graphToView({ x: 0, y: 0 }, range).y;

		group.append(line(
			PLOT.left,
			y,
			PLOT.right,
			y,
			[ "spline__axis-line", "spline__axis-line--x" ]
		));
	}

	if (axes.y.visible) {
		group.append(line(
			PLOT.left,
			PLOT.top,
			PLOT.left,
			PLOT.bottom,
			[ "spline__axis-line", "spline__axis-line--y" ]
		));
	}
}
