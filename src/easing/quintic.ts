/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Quintic easing that accelerates from rest. */
export const quinticIn = /* @__PURE__ */ defineEasing(
	"quintic-in",
	progress => Math.pow(progress, 5)
);

/** Quintic easing that decelerates to rest. */
export const quinticOut = /* @__PURE__ */ defineEasing(
	"quintic-out",
	progress => 1 - Math.pow(1 - progress, 5)
);

/** Quintic easing that accelerates then decelerates. */
export const quinticInOut = /* @__PURE__ */ defineEasing(
	"quintic-in-out",
	progress => progress < 0.5
		? 16 * Math.pow(progress, 5)
		: 1 - Math.pow(-2 * progress + 2, 5) / 2
);
