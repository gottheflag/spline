/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** Most ticks one call returns, so a tiny step can't stall a redraw. */
const MAX_TICKS = 1000;

/**
 * Multiples of `step` inside `[minimum, maximum]`, in increasing order.
 *
 * @example
 * ticks(0, 1, 0.25); // [ 0, 0.25, 0.5, 0.75, 1 ]
 */
export function ticks(
	minimum: number,
	maximum: number,
	step: number
): number[] {
	const first = Math.ceil((minimum - 1e-9) / step) * step;
	const values: number[] = [];

	for (let i = 0; i < MAX_TICKS; i++) {
		const value = first + i * step;

		if (value > maximum + 1e-9) {
			break;
		}

		values.push(Number(value.toFixed(12)));
	}

	return values;
}
