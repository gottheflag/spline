/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";
import type { Easing, EasingFunction } from "./types.js";

/**
 * Creates a named easing from any function of progress.
 *
 * @example
 * const smoothstep = Motion.custom(
 *     "smoothstep",
 *     t => t * t * (3 - 2 * t)
 * );
 *
 * @throws TypeError when `name` is empty.
 */
export function custom(name: string, evaluate: EasingFunction): Easing {
	if (!name.trim()) {
		throw new TypeError("[SPLINE] A custom easing needs a name.");
	}

	return defineEasing(name, evaluate);
}
