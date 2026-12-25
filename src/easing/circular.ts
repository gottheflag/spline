/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Circular easing that accelerates from rest. */
export const circularIn = /* @__PURE__ */ defineEasing(
	"circular-in",
	progress => 1 - Math.sqrt(1 - Math.pow(progress, 2))
);

/** Circular easing that decelerates to rest. */
export const circularOut = /* @__PURE__ */ defineEasing(
	"circular-out",
	progress => Math.sqrt(1 - Math.pow(progress - 1, 2))
);

/** Circular easing that accelerates then decelerates. */
export const circularInOut = /* @__PURE__ */ defineEasing(
	"circular-in-out",
	progress => progress < 0.5
		? (1 - Math.sqrt(1 - Math.pow(2 * progress, 2))) / 2
		: (Math.sqrt(1 - Math.pow(-2 * progress + 2, 2)) + 1) / 2
);
