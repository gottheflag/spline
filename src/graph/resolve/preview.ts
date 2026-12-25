/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { positive } from "./positive.js";
import type { GraphOptions } from "../options.js";
import type { GraphSettings } from "../types.js";

/** Applies the `preview` option to the current preview settings. */
export function resolvePreview(
	base: GraphSettings[ "preview" ],
	input: GraphOptions[ "preview" ]
): GraphSettings[ "preview" ] {
	let preview = { ...base };

	if (typeof input === "boolean") {
		preview.visible = input;
	} else if (input) {
		preview = {
			visible: input.visible ?? preview.visible,
			duration: input.duration ?? preview.duration
		};
	}

	preview.duration = positive("preview.duration", preview.duration);

	return preview;
}
