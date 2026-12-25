/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp01 } from "../../math/index.js";
import { sample } from "./polynomial.js";
import type { Point } from "../../types.js";
import type { CubicBezier } from "../types.js";

/**
 * The point on a cubic Bézier at curve parameter `t`, for drawing the curve
 * itself. To evaluate the easing at a progress, use {@link evaluateBezier}.
 */
export function pointOnBezier(bezier: CubicBezier, t: number): Point {
	const parameter = clamp01(t);

	return {
		x: sample(bezier.x1, bezier.x2, parameter),
		y: sample(bezier.y1, bezier.y2, parameter)
	};
}
