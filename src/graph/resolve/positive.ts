/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Returns `value` if it's a finite number above zero.
 *
 * @throws RangeError otherwise, naming the option.
 */
export function positive(name: string, value: number): number {
	if (!Number.isFinite(value) || value <= 0) {
		throw new RangeError(`[SPLINE] ${ name } must be greater than 0.`);
	}

	return value;
}
