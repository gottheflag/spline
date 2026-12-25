/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Easing, EasingFamily } from "../easing/index.js";

/** Groups the three members of an easing family. */
export function family(
	input: Easing,
	output: Easing,
	inOut: Easing
): EasingFamily {
	return Object.freeze({
		in: input,
		out: output,
		inOut
	});
}
