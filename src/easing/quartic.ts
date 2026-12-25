/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Quartic easing that accelerates from rest. */
export const quarticIn = /* @__PURE__ */ defineEasing(
	"quartic-in",
	progress => Math.pow(progress, 4)
);

/** Quartic easing that decelerates to rest. */
export const quarticOut = /* @__PURE__ */ defineEasing(
	"quartic-out",
	progress => 1 - Math.pow(1 - progress, 4)
);

/** Quartic easing that accelerates then decelerates. */
export const quarticInOut = /* @__PURE__ */ defineEasing(
	"quartic-in-out",
	progress => progress < 0.5
		? 8 * Math.pow(progress, 4)
		: 1 - Math.pow(-2 * progress + 2, 4) / 2
);
