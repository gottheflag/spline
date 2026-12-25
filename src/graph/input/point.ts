/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CubicBezier } from "../../easing/index.js";
import type { Point } from "../../types.js";
import type { Handle } from "./types.js";

/** The position of `handle`. */
export function handlePoint(control: CubicBezier, handle: Handle): Point {
	return handle === "first"
		? { x: control.x1, y: control.y1 }
		: { x: control.x2, y: control.y2 };
}
