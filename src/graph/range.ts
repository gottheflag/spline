/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GraphSettings, PlotRange } from "./types.js";

/** Samples taken at least, even when the curve itself uses fewer. */
const MIN_SAMPLES = 80;

/**
 * The vertical range to show. An explicit range is used as is. `"auto"` is `[0,
 * 1]` unless the easing (or a Bézier control point) leaves it; then the range
 * grows to fit, with some padding, rounded out to the grid step.
 */
export function verticalRange(
	settings: GraphSettings
): PlotRange {
	const configured = settings.range.y;

	if (configured !== "auto") {
		return configured;
	}

	const value = settings.value;
	const samples = Math.max(MIN_SAMPLES, settings.curve.samples);

	let minimum = 0;
	let maximum = 1;

	for (let i = 0; i <= samples; i++) {
		const output = value(i / samples);

		if (Number.isFinite(output)) {
			minimum = Math.min(minimum, output);
			maximum = Math.max(maximum, output);
		}
	}

	if (value.bezier) {
		minimum = Math.min(minimum, value.bezier.y1, value.bezier.y2);
		maximum = Math.max(maximum, value.bezier.y1, value.bezier.y2);
	}

	if (minimum >= 0 && maximum <= 1) {
		return [ 0, 1 ];
	}

	const step = settings.grid.step;
	const padding = Math.max(step, Math.max(maximum - minimum, 1) * 0.08);
	const low = Math.floor((minimum - padding) / step) * step;
	const high = Math.ceil((maximum + padding) / step) * step;

	return [ Number(low.toFixed(12)), Number(high.toFixed(12)) ];
}
