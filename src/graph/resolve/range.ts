/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GraphOptions } from "../options.js";
import type { YRange } from "../types.js";

/**
 * Applies the `range` option to the current vertical range.
 *
 * @throws RangeError unless an explicit range is `[ minimum, maximum ]` with
 * finite numbers and `minimum < maximum`.
 */
export function resolveRange(
	base: YRange,
	input: GraphOptions[ "range" ]
): YRange {
	let range = base;

	if (input === "auto") {
		range = "auto";
	} else if (input?.y !== undefined) {
		range = input.y;
	}

	if (range === "auto") {
		return range;
	}

	const [ minimum, maximum ] = range;

	if (!Number.isFinite(minimum)
		|| !Number.isFinite(maximum)
		|| minimum >= maximum) {
		throw new RangeError(
			"[SPLINE] range.y must be [ minimum, maximum ] with minimum < maximum."
		);
	}

	return [ minimum, maximum ];
}
