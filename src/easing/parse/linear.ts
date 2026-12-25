/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "../define.js";
import { cssNumber, cssPercent } from "./number.js";
import type { Easing } from "../types.js";
import type { Stop } from "./types.js";

/** Reads the stops of a `linear()` argument list, or `undefined`. */
function readStops(argument: string): Stop[] | undefined {
	const stops: Stop[] = [];

	for (const part of argument.split(",")) {
		const [ value, ...lengths ] = part.trim().split(/\s+/);
		const output = cssNumber(value);

		if (output === undefined || lengths.length > 2) {
			return undefined;
		}

		if (lengths.length === 0) {
			stops.push([ undefined, output ]);
			continue;
		}

		for (const length of lengths) {
			const input = cssPercent(length);

			if (input === undefined) {
				return undefined;
			}

			stops.push([ input, output ]);
		}
	}

	return stops.length >= 2 ? stops : undefined;
}

/**
 * Fills in missing inputs as CSS does: the first stop at 0, the last at 1, any
 * input below an earlier one raised to it, and runs without inputs spread
 * evenly between their neighbours.
 */
function resolveInputs(stops: Stop[]): [ number, number ][] {
	if (stops[ 0 ][ 0 ] === undefined) {
		stops[ 0 ][ 0 ] = 0;
	}

	const last = stops.length - 1;

	if (stops[ last ][ 0 ] === undefined) {
		stops[ last ][ 0 ] = 1;
	}

	let highest = -Infinity;

	for (const stop of stops) {
		if (stop[ 0 ] !== undefined) {
			stop[ 0 ] = Math.max(stop[ 0 ], highest);
			highest = stop[ 0 ];
		}
	}

	for (let i = 0; i < stops.length; i++) {
		if (stops[ i ][ 0 ] !== undefined) {
			continue;
		}

		const start = i - 1;
		let end = i;

		while (stops[ end ][ 0 ] === undefined) {
			end++;
		}

		const from = stops[ start ][ 0 ]!;
		const to = stops[ end ][ 0 ]!;

		for (let j = i; j < end; j++) {
			stops[ j ][ 0 ] = from + (to - from) * (j - start) / (end - start);
		}
	}

	return stops as [ number, number ][];
}

/**
 * Parses the argument list of a CSS `linear()` function into an easing, or
 * returns `undefined` when it isn't valid.
 */
export function parseLinear(argument: string, css: string): Easing | undefined {
	const stops = readStops(argument);

	if (!stops) {
		return undefined;
	}

	const points = resolveInputs(stops);

	return defineEasing("linear", progress => {
		if (progress <= points[ 0 ][ 0 ]) {
			return points[ 0 ][ 1 ];
		}

		for (let i = 1; i < points.length; i++) {
			const [ x1, y1 ] = points[ i ];

			if (progress <= x1) {
				const [ x0, y0 ] = points[ i - 1 ];

				return x1 === x0
					? y1
					: y0 + (y1 - y0) * (progress - x0) / (x1 - x0);
			}
		}

		return points[ points.length - 1 ][ 1 ];
	}, css);
}
