/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { DEFAULTS } from "../defaults.js";
import { positive } from "./positive.js";
import { resolveAxes } from "./axes.js";
import { resolveCurve } from "./curve.js";
import { resolveGrid } from "./grid.js";
import { resolveLabels } from "./labels.js";
import { resolvePreview } from "./preview.js";
import { resolveRange } from "./range.js";
import type { GraphOptions } from "../options.js";
import type { GraphSettings } from "../types.js";

/**
 * Applies `options` to `base` (the defaults when omitted) and checks the
 * result.
 *
 * @throws TypeError when `value` isn't a function.
 * @throws RangeError for a step, duration, sample count or range that can't
 * be drawn.
 */
export function resolveSettings(
	options: GraphOptions = {},
	base: GraphSettings = DEFAULTS
): GraphSettings {
	const value = options.value ?? base.value;
	const snap = options.snap ?? base.snap;

	if (typeof value !== "function") {
		throw new TypeError("[SPLINE] value must be an easing function.");
	}

	if (typeof snap === "number") {
		positive("snap", snap);
	}

	return {
		value,
		grid: resolveGrid(base.grid, options.grid),
		axes: resolveAxes(base.axes, options.axes),
		labels: resolveLabels(base.labels, options.labels),
		curve: resolveCurve(base.curve, options.curve),
		controls: options.controls ?? base.controls,
		crosshair: options.crosshair ?? base.crosshair,
		preview: resolvePreview(base.preview, options.preview),
		snap,
		range: {
			y: resolveRange(base.range.y, options.range)
		}
	};
}
