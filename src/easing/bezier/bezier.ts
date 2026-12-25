/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { evaluateBezier } from "./evaluate.js";
import type { BezierEasing } from "../types.js";

/** Formats one control coordinate for CSS, without float noise. */
function cssNumber(value: number): string {
	return String(Number(value.toFixed(6)));
}

/** Throws unless `value` is a finite number. */
function assertFinite(name: string, value: number): void {
	if (!Number.isFinite(value)) {
		throw new TypeError(`[SPLINE] ${name} must be a finite number.`);
	}
}

/**
 * Creates an immutable, callable CSS cubic Bézier easing.
 *
 * @example
 * const easing = Motion.bezier(0.42, 0, 0.58, 1);
 *
 * easing(0.5); easing.css; // "cubic-bezier(0.42, 0, 0.58, 1)" easing.bezier;
 * // { x1: 0.42, y1: 0, x2: 0.58, y2: 1 }
 *
 * @throws TypeError when a coordinate isn't finite.
 * @throws RangeError when `x1` or `x2` is outside `[0, 1]`.
 */
export function bezier(
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	name = "cubic-bezier"
): BezierEasing {
	assertFinite("x1", x1);
	assertFinite("y1", y1);
	assertFinite("x2", x2);
	assertFinite("y2", y2);

	if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) {
		throw new RangeError(
			"[SPLINE] cubic-bezier x control points must be between 0 and 1."
		);
	}

	const control = Object.freeze({ x1, y1, x2, y2 });
	const css = `cubic-bezier(${ [ x1, y1, x2, y2 ].map(cssNumber).join(", ") })`;

	const easing = (progress: number): number => {
		return evaluateBezier(control, progress);
	};

	Object.defineProperties(easing, {
		name: {
			value: name,
			configurable: true
		},
		css: {
			value: css,
			enumerable: true
		},
		bezier: {
			value: control,
			enumerable: true
		}
	});

	return Object.freeze(easing) as BezierEasing;
}
