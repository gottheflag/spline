/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** Largest error allowed when dropping points of the CSS curve. */
const TOLERANCE = 0.002;

/** Points sampled before simplifying. */
const SAMPLES = 200;

/** Formats a number for CSS without float noise. */
function cssNumber(value: number, digits: number): string {
	return String(Number(value.toFixed(digits)));
}

/** Keeps the points needed to stay within `TOLERANCE` (Douglas–Peucker). */
function simplify(
	points: readonly [ number, number ][],
	from: number,
	to: number,
	keep: Set<number>
): void {
	const [ x0, y0 ] = points[ from ];
	const [ x1, y1 ] = points[ to ];

	let worst = -1;
	let distance = TOLERANCE;

	for (let i = from + 1; i < to; i++) {
		const [ x, y ] = points[ i ];
		const expected = y0 + (y1 - y0) * (x - x0) / (x1 - x0);
		const error = Math.abs(y - expected);

		if (error > distance) {
			worst = i;
			distance = error;
		}
	}

	if (worst < 0) {
		return;
	}

	keep.add(worst);
	simplify(points, from, worst, keep);
	simplify(points, worst, to, keep);
}

/**
 * The CSS `linear()` timing function of an easing: sampled, then reduced to the
 * points that keep it within 0.002 of the real curve.
 *
 * @example
 * linearCss(t => t * t); // "linear(0, 0.0625 25%, …, 1)"
 */
export function linearCss(easing: (progress: number) => number): string {
	const points: [ number, number ][] = [];

	for (let i = 0; i <= SAMPLES; i++) {
		const x = i / SAMPLES;

		points.push([ x, easing(x) ]);
	}

	const keep = new Set([ 0, SAMPLES ]);

	simplify(points, 0, SAMPLES, keep);

	const stops = [ ...keep ].sort((a, b) => a - b).map(i => {
		const [ x, y ] = points[ i ];
		const value = cssNumber(y, 4);

		return i === 0 || i === SAMPLES
			? value
			: `${ value } ${ cssNumber(x * 100, 2) }%`;
	});

	return `linear(${ stops.join(", ") })`;
}
