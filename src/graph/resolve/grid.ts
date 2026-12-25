/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { positive } from "./positive.js";
import type { GraphOptions } from "../options.js";
import type { GraphSettings } from "../types.js";

/** Applies the `grid` option to the current grid settings. */
export function resolveGrid(
	base: GraphSettings[ "grid" ],
	input: GraphOptions[ "grid" ]
): GraphSettings[ "grid" ] {
	let grid = { ...base };

	if (typeof input === "boolean") {
		grid.visible = input;
	} else if (input) {
		grid = {
			visible: input.visible ?? grid.visible,
			step: input.step ?? grid.step,
			major: input.major ?? grid.major
		};
	}

	grid.step = positive("grid.step", grid.step);
	grid.major = positive("grid.major", grid.major);

	return grid;
}
