/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

const C4 = (2 * Math.PI) / 3;
const C5 = (2 * Math.PI) / 4.5;

/** Elastic easing that oscillates before accelerating forward. */
export const elasticIn = /* @__PURE__ */ defineEasing(
	"elastic-in",
	progress => {
		if (progress === 0 || progress === 1) {
			return progress;
		}

		return -Math.pow(
			2,
			10 * progress - 10
		) * Math.sin((progress * 10 - 10.75) * C4);
	}
);

/** Elastic easing that overshoots and oscillates while settling. */
export const elasticOut = /* @__PURE__ */ defineEasing(
	"elastic-out",
	progress => {
		if (progress === 0 || progress === 1) {
			return progress;
		}

		return Math.pow(
			2,
			-10 * progress
		) * Math.sin((progress * 10 - 0.75) * C4) + 1;
	}
);

/** Elastic easing with oscillation at both ends. */
export const elasticInOut = /* @__PURE__ */ defineEasing(
	"elastic-in-out",
	progress => {
		if (progress === 0 || progress === 1) {
			return progress;
		}

		return progress < 0.5
			? -(Math.pow(
				2,
				20 * progress - 10
			) * Math.sin((20 * progress - 11.125) * C5)) / 2
			: (Math.pow(
				2,
				-20 * progress + 10
			) * Math.sin((20 * progress - 11.125) * C5)) / 2 + 1;
	}
);
