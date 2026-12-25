/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AxisInput, GraphOptions } from "../options.js";
import type { AxisSettings, GraphSettings } from "../types.js";

/** Applies the shorthand for one axis. */
function resolveAxis(
	base: AxisSettings,
	input: AxisInput | undefined
): AxisSettings {
	if (input === undefined) {
		return { ...base };
	}

	if (typeof input === "boolean") {
		return {
			...base,
			visible: input
		};
	}

	return {
		visible: input.visible ?? base.visible,
		title: input.title ?? base.title
	};
}

/** Applies the `axes` option to the current axis settings. */
export function resolveAxes(
	base: GraphSettings[ "axes" ],
	input: GraphOptions[ "axes" ]
): GraphSettings[ "axes" ] {
	if (input === undefined || typeof input === "boolean") {
		return {
			visible: input ?? base.visible,
			x: { ...base.x },
			y: { ...base.y }
		};
	}

	return {
		visible: input.visible ?? base.visible,
		x: resolveAxis(base.x, input.x),
		y: resolveAxis(base.y, input.y)
	};
}
