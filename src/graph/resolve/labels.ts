/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { positive } from "./positive.js";
import type { GraphOptions, LabelAxisInput } from "../options.js";
import type { GraphSettings, LabelAxisSettings } from "../types.js";

/** Applies the shorthand for one label axis. */
function resolveLabelAxis(
	base: LabelAxisSettings,
	input: LabelAxisInput | undefined
): LabelAxisSettings {
	if (input === undefined) {
		return { ...base };
	}

	if (typeof input === "boolean") {
		return {
			...base,
			visible: input
		};
	}

	if (typeof input === "function") {
		return {
			visible: true,
			format: input
		};
	}

	return {
		visible: input.visible ?? base.visible,
		format: input.format ?? base.format
	};
}

/** Applies the `labels` option to the current label settings. */
export function resolveLabels(
	base: GraphSettings[ "labels" ],
	input: GraphOptions[ "labels" ]
): GraphSettings[ "labels" ] {
	const labels = {
		visible: base.visible,
		x: { ...base.x },
		y: { ...base.y },
		step: base.step
	};

	if (typeof input === "boolean") {
		labels.visible = input;
	} else if (input) {
		labels.visible = input.visible ?? labels.visible;
		labels.x = resolveLabelAxis(labels.x, input.x);
		labels.y = resolveLabelAxis(labels.y, input.y);
		labels.step = input.step ?? labels.step;
	}

	labels.step = positive("labels.step", labels.step);

	return labels;
}
