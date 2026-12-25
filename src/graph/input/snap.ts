/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GraphSettings } from "../types.js";

/** The snapping step for control points, or `undefined` for no snapping. */
export function snapStep(settings: GraphSettings): number | undefined {
	if (settings.snap === false) {
		return undefined;
	}

	if (settings.snap === true) {
		return settings.grid.step;
	}

	return settings.snap;
}
