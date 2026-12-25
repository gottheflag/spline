/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { derivative, sample } from "./polynomial.js";
import type { CubicBezier } from "../types.js";

const NEWTON_ITERATIONS = 8;
const BISECTION_ITERATIONS = 64;

/** How close x must be to the progress: double precision, about 1e-12. */
const EPSILON = 1e-12;

/** Slopes below this make Newton's step unreliable. */
const MIN_SLOPE = 1e-9;

/**
 * The curve parameter `t` whose x coordinate is `x`. Tries Newton's method
 * first and falls back to bisection, which always converges because x is
 * monotonic for control points inside `[0, 1]`.
 */
export function solveParameter(bezier: CubicBezier, x: number): number {
	let t = x;

	for (let i = 0; i < NEWTON_ITERATIONS; i++) {
		const error = sample(bezier.x1, bezier.x2, t) - x;

		if (Math.abs(error) <= EPSILON) {
			return t;
		}

		const slope = derivative(bezier.x1, bezier.x2, t);

		if (Math.abs(slope) < MIN_SLOPE) {
			break;
		}

		const next = t - error / slope;

		if (!(next >= 0 && next <= 1)) {
			break;
		}

		t = next;
	}

	let lower = 0;
	let upper = 1;

	t = x;

	for (let i = 0; i < BISECTION_ITERATIONS; i++) {
		const current = sample(bezier.x1, bezier.x2, t);

		if (Math.abs(current - x) <= EPSILON) {
			break;
		}

		if (current < x) {
			lower = t;
		} else {
			upper = t;
		}

		t = (lower + upper) / 2;

		if (upper - lower <= Number.EPSILON) {
			break;
		}
	}

	return t;
}
