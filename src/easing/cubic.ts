/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Cubic easing that accelerates from rest. */
export const cubicIn = /* @__PURE__ */ defineEasing(
	"cubic-in",
	progress => progress * progress * progress
);

/** Cubic easing that decelerates to rest. */
export const cubicOut = /* @__PURE__ */ defineEasing(
	"cubic-out",
	progress => 1 - Math.pow(1 - progress, 3)
);

/** Cubic easing that accelerates then decelerates. */
export const cubicInOut = /* @__PURE__ */ defineEasing(
	"cubic-in-out",
	progress => progress < 0.5
		? 4 * progress * progress * progress
		: 1 - Math.pow(-2 * progress + 2, 3) / 2
);
