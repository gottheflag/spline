/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * One coordinate of a unit cubic Bézier (from 0 to 1) whose two inner control
 * coordinates are `a1` and `a2`, at curve parameter `t`.
 */
export function sample(a1: number, a2: number, t: number): number {
	const c = 3 * a1;
	const b = 3 * (a2 - a1) - c;
	const a = 1 - c - b;

	return ((a * t + b) * t + c) * t;
}

/** The derivative of {@link sample} with respect to `t`. */
export function derivative(a1: number, a2: number, t: number): number {
	const c = 3 * a1;
	const b = 3 * (a2 - a1) - c;
	const a = 1 - c - b;

	return (3 * a * t + 2 * b) * t + c;
}
