/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

const N1 = 7.5625;
const D1 = 2.75;

function bounceOutValue(progress: number): number {
	if (progress < 1 / D1) {
		return N1 * progress * progress;
	}

	if (progress < 2 / D1) {
		const value = progress - 1.5 / D1;

		return N1 * value * value + 0.75;
	}

	if (progress < 2.5 / D1) {
		const value = progress - 2.25 / D1;

		return N1 * value * value + 0.9375;
	}

	const value = progress - 2.625 / D1;

	return N1 * value * value + 0.984375;
}

/** Bounce easing that settles at the destination. */
export const bounceOut = /* @__PURE__ */ defineEasing(
	"bounce-out",
	bounceOutValue
);

/** Bounce easing that reverses the bounce-out motion. */
export const bounceIn = /* @__PURE__ */ defineEasing(
	"bounce-in",
	progress => 1 - bounceOutValue(1 - progress)
);

/** Bounce easing applied at both ends of the motion. */
export const bounceInOut = /* @__PURE__ */ defineEasing(
	"bounce-in-out",
	progress => progress < 0.5
		? (1 - bounceOutValue(1 - 2 * progress)) / 2
		: (1 + bounceOutValue(2 * progress - 1)) / 2
);
