/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import {
	backIn,
	backInOut,
	backOut,
	bezier,
	bounceIn,
	bounceInOut,
	bounceOut,
	circularIn,
	circularInOut,
	circularOut,
	cubicIn,
	cubicInOut,
	cubicOut,
	custom,
	elasticIn,
	elasticInOut,
	elasticOut,
	exponentialIn,
	exponentialInOut,
	exponentialOut,
	linear,
	parse,
	quadraticIn,
	quadraticInOut,
	quadraticOut,
	quarticIn,
	quarticInOut,
	quarticOut,
	quinticIn,
	quinticInOut,
	quinticOut,
	sineIn,
	sineInOut,
	sineOut,
	spring
} from "../easing/index.js";
import { family } from "./family.js";

/**
 * Motion: every built-in easing, by family, plus the Bézier and custom
 * factories.
 *
 * @example
 * import { Motion } from "@gottheflag/spline";
 *
 * Motion.quartic.inOut(0.5); Motion.back.out(0.8); // overshoots past 1
 *
 * const easing = Motion.bezier(0.42, 0, 0.58, 1); easing(0.5); easing.css; //
 * "cubic-bezier(0.42, 0, 0.58, 1)"
 */
export const Motion = /* @__PURE__ */ Object.freeze({
	/** Constant velocity. */
	linear,
	/** A CSS cubic Bézier easing. */
	bezier,
	/** A named easing from any function of progress. */
	custom,
	/** An easing from a physical spring, with its CSS and duration. */
	spring,
	/** An easing from CSS: keywords, `cubic-bezier()` or `linear()`. */
	parse,
	/** Sinusoidal. */
	sine: /* @__PURE__ */ family(sineIn, sineOut, sineInOut),
	/** Quadratic (power 2). */
	quadratic: /* @__PURE__ */ family(
		quadraticIn,
		quadraticOut,
		quadraticInOut
	),
	/** Cubic (power 3). */
	cubic: /* @__PURE__ */ family(cubicIn, cubicOut, cubicInOut),
	/** Quartic (power 4). */
	quartic: /* @__PURE__ */ family(quarticIn, quarticOut, quarticInOut),
	/** Quintic (power 5). */
	quintic: /* @__PURE__ */ family(quinticIn, quinticOut, quinticInOut),
	/** Exponential (powers of 2). */
	exponential: /* @__PURE__ */ family(
		exponentialIn,
		exponentialOut,
		exponentialInOut
	),
	/** Circular (a quarter circle). */
	circular: /* @__PURE__ */ family(circularIn, circularOut, circularInOut),
	/** Overshoots slightly, then settles. */
	back: /* @__PURE__ */ family(backIn, backOut, backInOut),
	/** Oscillates like a spring. */
	elastic: /* @__PURE__ */ family(elasticIn, elasticOut, elasticInOut),
	/** Bounces like a dropped ball. */
	bounce: /* @__PURE__ */ family(bounceIn, bounceOut, bounceInOut)
});
