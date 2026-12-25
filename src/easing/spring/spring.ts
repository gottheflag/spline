/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp01 } from "../../math/index.js";
import { linearCss } from "./css.js";
import { oscillator } from "./oscillator.js";
import { settleTime } from "./settle.js";
import type { SpringEasing } from "../types.js";
import type { SpringOptions } from "./options.js";
import type { SpringParameters } from "./types.js";

/** Throws unless `value` is finite and, with `positive`, above zero. */
function check(name: string, value: number, positive: boolean): number {
	if (!Number.isFinite(value) || (positive && value <= 0)) {
		throw new RangeError(`[SPLINE] spring ${ name } must be ${ positive ? "greater than 0" : "a finite number" }.`);
	}

	return value;
}

/**
 * Creates an easing from a physical spring: the motion of a mass on a damped
 * spring from 0 to 1, stretched over the time it takes to settle. It may
 * overshoot past 1 and bounce. `duration` is that time, and `css` a CSS
 * `linear()` timing function, so a transition looks the same: `transition:
 * transform ${ easing.duration }ms ${ easing.css }`.
 *
 * @example
 * const easing = Motion.spring({ stiffness: 170, damping: 26 });
 *
 * easing(0.5); easing.duration; // settle time in milliseconds easing.css; //
 * "linear(0, …, 1)"
 *
 * @throws RangeError when a parameter is out of range or the spring doesn't
 * settle within a minute.
 */
export function spring(options: SpringOptions = {}): SpringEasing {
	const parameters: SpringParameters = Object.freeze({
		stiffness: check("stiffness", options.stiffness ?? 100, true),
		damping: check("damping", options.damping ?? 10, true),
		mass: check("mass", options.mass ?? 1, true),
		velocity: check("velocity", options.velocity ?? 0, false)
	});

	const motion = oscillator(parameters);
	const seconds = settleTime(motion);

	const easing = (progress: number): number => {
		const p = clamp01(progress);

		if (p === 0 || p === 1) {
			return p;
		}

		return 1 + motion(p * seconds)[ 0 ];
	};

	Object.defineProperties(easing, {
		name: {
			value: "spring",
			configurable: true
		},
		css: {
			value: linearCss(easing),
			enumerable: true
		},
		duration: {
			value: Math.round(seconds * 1000),
			enumerable: true
		},
		spring: {
			value: parameters,
			enumerable: true
		}
	});

	return Object.freeze(easing) as SpringEasing;
}
