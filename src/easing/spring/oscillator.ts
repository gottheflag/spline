/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Oscillator, SpringParameters } from "./types.js";

/**
 * The closed-form motion of a damped spring released one unit away from its
 * target (displacement -1) with the given starting velocity: underdamped,
 * critically damped or overdamped.
 */
export function oscillator(spring: SpringParameters): Oscillator {
	const { stiffness, damping, mass, velocity } = spring;
	const natural = Math.sqrt(stiffness / mass);
	const ratio = damping / (2 * Math.sqrt(stiffness * mass));

	if (ratio < 1) {
		const damped = natural * Math.sqrt(1 - ratio * ratio);
		const decay = ratio * natural;
		const b = (velocity - decay) / damped;

		return seconds => {
			const envelope = Math.exp(-decay * seconds);
			const cos = Math.cos(damped * seconds);
			const sin = Math.sin(damped * seconds);
			const position = envelope * (-cos + b * sin);
			const speed = envelope * ((decay + b * damped) * cos + (damped - decay * b) * sin);

			return [ position, speed ];
		};
	}

	if (ratio === 1) {
		const b = velocity - natural;

		return seconds => {
			const envelope = Math.exp(-natural * seconds);
			const position = (-1 + b * seconds) * envelope;
			const speed = (b + natural - natural * b * seconds) * envelope;

			return [ position, speed ];
		};
	}

	const root = natural * Math.sqrt(ratio * ratio - 1);
	const r1 = -ratio * natural + root;
	const r2 = -ratio * natural - root;
	const c2 = (velocity + r1) / (r2 - r1);
	const c1 = -1 - c2;

	return seconds => {
		const e1 = Math.exp(r1 * seconds);
		const e2 = Math.exp(r2 * seconds);

		return [ c1 * e1 + c2 * e2, c1 * r1 * e1 + c2 * r2 * e2 ];
	};
}
