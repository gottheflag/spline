/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GraphOptions } from "../options.js";
import type { GraphSettings } from "../types.js";

const MIN_SAMPLES = 2;
const MAX_SAMPLES = 2000;

/**
 * Applies the `curve` option to the current curve settings.
 *
 * @throws RangeError when `samples` isn't a whole number from 2 to 2000.
 */
export function resolveCurve(
	base: GraphSettings[ "curve" ],
	input: GraphOptions[ "curve" ]
): GraphSettings[ "curve" ] {
	const curve = { ...base };

	if (typeof input === "boolean") {
		curve.visible = input;
	} else if (input) {
		curve.visible = input.visible ?? curve.visible;
		curve.samples = input.samples ?? curve.samples;
	}

	if (
		!Number.isInteger(curve.samples)
		|| curve.samples < MIN_SAMPLES
		|| curve.samples > MAX_SAMPLES
	) {
		throw new RangeError(
			`[SPLINE] curve.samples must be an integer from ${ MIN_SAMPLES } to ${ MAX_SAMPLES }.`
		);
	}

	return curve;
}
