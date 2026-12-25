/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Exponential easing that accelerates sharply from rest. */
export const exponentialIn = /* @__PURE__ */ defineEasing(
	"exponential-in",
	progress => progress === 0
		? 0
		: Math.pow(2, 10 * progress - 10)
);

/** Exponential easing that decelerates sharply to rest. */
export const exponentialOut = /* @__PURE__ */ defineEasing(
	"exponential-out",
	progress => progress === 1
		? 1
		: 1 - Math.pow(2, -10 * progress)
);

/** Exponential easing with sharp acceleration and deceleration. */
export const exponentialInOut = /* @__PURE__ */ defineEasing(
	"exponential-in-out",
	progress => {
		if (progress === 0 || progress === 1) {
			return progress;
		}

		return progress < 0.5
			? Math.pow(2, 20 * progress - 10) / 2
			: (2 - Math.pow(2, -20 * progress + 10)) / 2;
	}
);
