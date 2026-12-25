/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Oscillator } from "./types.js";

/** Distance from the target counted as at rest. */
const REST = 0.001;

/** Longest settle time looked for, in seconds. */
const MAX_SECONDS = 60;

/** Step of the search, in seconds. */
const STEP = 0.001;

/**
 * The time in seconds after which the spring stays within {@link REST} of its
 * target and nearly stops: the end of the easing.
 *
 * @throws RangeError when it doesn't settle within a minute.
 */
export function settleTime(motion: Oscillator): number {
	let last = 0;

	for (let t = 0; t <= MAX_SECONDS; t += STEP) {
		const [ position, velocity ] = motion(t);

		if (Math.abs(position) > REST || Math.abs(velocity) > REST * 10) {
			last = t;
		} else if (t - last > 1) {
			// At rest for a full second: past every remaining bounce.
			return Math.max(last + STEP, STEP);
		}
	}

	throw new RangeError("[SPLINE] The spring doesn't settle within a minute: raise damping.");
}
