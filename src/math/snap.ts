/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** Rounds `value` to the nearest multiple of `step`. */
export function snap(value: number, step: number): number {
	return Math.round((value + Number.EPSILON) / step) * step;
}

/** Whether two numbers differ by at most `epsilon`. */
export function almostEqual(
	a: number,
	b: number,
	epsilon = 1e-9
): boolean {
	return Math.abs(a - b) <= epsilon;
}

/** Whether `value` is (within rounding) a multiple of `step`. */
export function isMultiple(value: number, step: number): boolean {
	return almostEqual(value, snap(value, step));
}
