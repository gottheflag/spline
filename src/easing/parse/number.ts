/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** A CSS number, or `undefined` when it isn't one. */
export function cssNumber(text: string): number | undefined {
	if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) {
		return undefined;
	}

	const value = Number(text);

	return Number.isFinite(value) ? value : undefined;
}

/** A CSS percentage as a fraction (`"25%"` is 0.25), or `undefined`. */
export function cssPercent(text: string): number | undefined {
	if (!text.endsWith("%")) {
		return undefined;
	}

	const value = cssNumber(text.slice(0, -1));

	return value === undefined ? undefined : value / 100;
}
