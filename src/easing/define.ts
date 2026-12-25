/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp01 } from "../math/index.js";
import type { Easing, EasingFunction } from "./types.js";

/**
 * Wraps `evaluate` in the immutable callable easing shape. Progress is clamped
 * to `[0, 1]` before `evaluate` sees it.
 */
export function defineEasing(
	name: string,
	evaluate: EasingFunction,
	css?: string
): Easing {
	const easing = (progress: number): number => {
		return evaluate(clamp01(progress));
	};

	Object.defineProperty(easing, "name", {
		value: name,
		configurable: true
	});

	if (css !== undefined) {
		Object.defineProperty(easing, "css", {
			value: css,
			enumerable: true
		});
	}

	return Object.freeze(easing) as Easing;
}
