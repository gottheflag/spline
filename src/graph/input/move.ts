/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp01, snap } from "../../math/index.js";
import type { CubicBezier } from "../../easing/index.js";
import type { Point } from "../../types.js";
import type { ControlKey, Handle } from "./types.js";

/**
 * Control points with `handle` moved to `point`, snapped to `step` when given.
 * x stays within `[0, 1]`; y may overshoot.
 */
export function moveHandle(
	control: CubicBezier,
	handle: Handle,
	point: Readonly<Point>,
	step: number | undefined
): CubicBezier {
	const x = clamp01(step === undefined ? point.x : snap(point.x, step));
	const y = step === undefined ? point.y : snap(point.y, step);

	return handle === "first"
		? { ...control, x1: x, y1: y }
		: { ...control, x2: x, y2: y };
}

/** Control points with one coordinate set; x is kept within `[0, 1]`. */
export function setCoordinate(
	control: CubicBezier,
	key: ControlKey,
	value: number
): CubicBezier {
	const next = key === "x1" || key === "x2" ? clamp01(value) : value;

	return {
		...control,
		[ key ]: next
	};
}
