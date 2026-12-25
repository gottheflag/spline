/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Sinusoidal easing that accelerates from rest. */
export const sineIn = /* @__PURE__ */ defineEasing(
	"sine-in",
	progress => 1 - Math.cos((progress * Math.PI) / 2)
);

/** Sinusoidal easing that decelerates to rest. */
export const sineOut = /* @__PURE__ */ defineEasing(
	"sine-out",
	progress => Math.sin((progress * Math.PI) / 2)
);

/** Sinusoidal easing that accelerates then decelerates. */
export const sineInOut = /* @__PURE__ */ defineEasing(
	"sine-in-out",
	progress => -(Math.cos(Math.PI * progress) - 1) / 2
);
