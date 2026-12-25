/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { almostEqual, ticks } from "../../math/index.js";
import { graphToView } from "../coordinates.js";
import { PLOT } from "../layout.js";
import { text } from "../svg/index.js";
import type { DrawContext } from "./types.js";

/** Closest a range end may be to a tick, in steps, before replacing it. */
const CROWDED = 0.4;

/**
 * Label ticks, always including both ends of the range. An end too close to
 * a tick replaces it, so labels don't overlap.
 */
function labelTicks(minimum: number, maximum: number, step: number): number[] {
	const values = ticks(minimum, maximum, step);

	for (const end of [ minimum, maximum ]) {
		if (values.some(value => almostEqual(value, end))) {
			continue;
		}

		const crowded = values.findIndex(value => Math.abs(value - end) < step * CROWDED);

		if (crowded >= 0) {
			values.splice(crowded, 1);
		}

		values.push(end);
	}

	return values.sort((a, b) => a - b);
}

/** Draws the tick labels of both axes. */
function drawTickLabels(group: SVGGElement, context: DrawContext): void {
	const { settings, range } = context;
	const labels = settings.labels;

	if (!labels.visible) {
		return;
	}

	if (labels.x.visible) {
		for (const value of labelTicks(0, 1, labels.step)) {
			const x = graphToView({ x: value, y: range[ 0 ] }, range).x;

			const label = text(
				labels.x.format(value),
				x,
				PLOT.bottom + 5,
				[ "spline__label", "spline__label--x" ]
			);

			label.setAttribute("text-anchor", "middle");
			group.append(label);
		}
	}

	if (labels.y.visible) {
		for (const value of labelTicks(range[ 0 ], range[ 1 ], labels.step)) {
			const y = graphToView({ x: 0, y: value }, range).y;

			const label = text(
				labels.y.format(value),
				PLOT.left - 2.5,
				y,
				[ "spline__label", "spline__label--y" ]
			);

			label.setAttribute("text-anchor", "end");
			label.setAttribute("dominant-baseline", "middle");
			group.append(label);
		}
	}
}

/** Draws the axis titles. */
function drawTitles(group: SVGGElement, context: DrawContext): void {
	const axes = context.settings.axes;

	if (!axes.visible) {
		return;
	}

	if (axes.x.visible && axes.x.title) {
		const title = text(
			axes.x.title,
			PLOT.left + PLOT.width / 2,
			98,
			"spline__axis-title"
		);

		title.setAttribute("text-anchor", "middle");
		group.append(title);
	}

	if (axes.y.visible && axes.y.title) {
		const middle = PLOT.top + PLOT.height / 2;
		const title = text(axes.y.title, 3, middle, "spline__axis-title");

		title.setAttribute("text-anchor", "middle");
		title.setAttribute("transform", `rotate(-90 3 ${ middle })`);
		group.append(title);
	}
}

/** Draws the tick labels and axis titles. */
export function drawLabels(group: SVGGElement, context: DrawContext): void {
	drawTickLabels(group, context);
	drawTitles(group, context);
}
