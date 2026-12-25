/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Quadratic easing that accelerates from rest. */
export const quadraticIn = /* @__PURE__ */ defineEasing(
	"quadratic-in",
	progress => progress * progress
);

/** Quadratic easing that decelerates to rest. */
export const quadraticOut = /* @__PURE__ */ defineEasing(
	"quadratic-out",
	progress => 1 - (1 - progress) * (1 - progress)
);

/** Quadratic easing that accelerates then decelerates. */
export const quadraticInOut = /* @__PURE__ */ defineEasing(
	"quadratic-in-out",
	progress => progress < 0.5
		? 2 * progress * progress
		: 1 - Math.pow(-2 * progress + 2, 2) / 2
);
