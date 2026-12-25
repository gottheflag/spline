/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp01 } from "../../math/index.js";
import { sample } from "./polynomial.js";
import { solveParameter } from "./solve.js";
import type { CubicBezier } from "../types.js";

/**
 * Evaluates a CSS cubic Bézier as an easing.
 *
 * Progress is the curve's x value, not its parameter `t`, as in CSS timing
 * functions.
 *
 * @example
 * evaluateBezier({ x1: 0.42, y1: 0, x2: 0.58, y2: 1 }, 0.5); // 0.5
 */
export function evaluateBezier(bezier: CubicBezier, progress: number): number {
	const x = clamp01(progress);

	if (x === 0 || x === 1) {
		return x;
	}

	// Control points on the diagonal: the curve is the line y = x.
	if (bezier.x1 === bezier.y1 && bezier.x2 === bezier.y2) {
		return x;
	}

	const t = solveParameter(bezier, x);

	return sample(bezier.y1, bezier.y2, t);
}
