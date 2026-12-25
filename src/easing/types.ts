/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { SpringParameters } from "./spring/types.js";

/** Four control coordinates that define a CSS cubic Bézier easing. */
export interface CubicBezier {
	/** Horizontal coordinate of the first control point, within `[0, 1]`. */
	readonly x1: number;
	/**
	 * Vertical coordinate of the first control point. May overshoot `[0, 1]`.
	 */
	readonly y1: number;
	/** Horizontal coordinate of the second control point, within `[0, 1]`. */
	readonly x2: number;
	/**
	 * Vertical coordinate of the second control point. May overshoot `[0, 1]`.
	 */
	readonly y2: number;
}

/** A function that maps normalized animation progress to an output value. */
export type EasingFunction = (progress: number) => number;

/**
 * A callable, immutable easing.
 *
 * @example
 * const value = Motion.back.out(0.5);
 */
export interface Easing {
	/** Evaluates the easing at normalized progress, clamped to `[0, 1]`. */
	(progress: number): number;
	/** Human-readable easing name, such as `"back-out"`. */
	readonly name: string;
	/** CSS representation when the easing maps directly to CSS syntax. */
	readonly css?: string;
	/** Editable cubic Bézier control points when the easing is one Bézier. */
	readonly bezier?: CubicBezier;
}

/** A callable easing that always has CSS and cubic Bézier metadata. */
export interface BezierEasing extends Easing {
	/** The `cubic-bezier(...)` CSS timing function. */
	readonly css: string;
	/** The four control coordinates. */
	readonly bezier: CubicBezier;
}

/** A spring easing: its CSS form, settle time and parameters. */
export interface SpringEasing extends Easing {
	/** A CSS `linear()` timing function within 0.002 of the curve. */
	readonly css: string;
	/** Time the spring takes to settle, in milliseconds. */
	readonly duration: number;
	/** The spring's parameters, defaults filled in. */
	readonly spring: SpringParameters;
}

/** The `in`, `out` and `inOut` members of one easing family. */
export interface EasingFamily {
	/** Accelerates from rest. */
	readonly in: Easing;
	/** Decelerates to rest. */
	readonly out: Easing;
	/** Accelerates, then decelerates. */
	readonly inOut: Easing;
}
