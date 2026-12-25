/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

const C1 = 1.70158;
const C2 = C1 * 1.525;
const C3 = C1 + 1;

/** Back easing that briefly overshoots before moving forward. */
export const backIn = /* @__PURE__ */ defineEasing(
	"back-in",
	progress => C3 * progress * progress * progress - C1 * progress * progress
);

/** Back easing that overshoots the destination before settling. */
export const backOut = /* @__PURE__ */ defineEasing(
	"back-out",
	progress => 1
		+ C3 * Math.pow(progress - 1, 3)
		+ C1 * Math.pow(progress - 1, 2)
);

/** Back easing with overshoot at both ends. */
export const backInOut = /* @__PURE__ */ defineEasing(
	"back-in-out",
	progress => progress < 0.5
		? Math.pow(2 * progress, 2) * ((C2 + 1) * 2 * progress - C2) / 2
		: (Math.pow(
			2 * progress - 2,
			2
		) * ((C2 + 1) * (progress * 2 - 2) + C2) + 2) / 2
);
