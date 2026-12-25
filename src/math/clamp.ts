/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** Limits `value` to the inclusive range `[minimum, maximum]`. */
export function clamp(
	value: number,
	minimum: number,
	maximum: number
): number {
	return Math.min(maximum, Math.max(minimum, value));
}

/** Limits `value` to the inclusive range `[0, 1]`. */
export function clamp01(value: number): number {
	return clamp(value, 0, 1);
}
