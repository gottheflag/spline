/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CubicBezier } from "../../easing/index.js";

/** Whether two sets of control points are the same. */
export function sameControl(a: CubicBezier, b: CubicBezier): boolean {
	return a.x1 === b.x1 && a.y1 === b.y1 && a.x2 === b.x2 && a.y2 === b.y2;
}
