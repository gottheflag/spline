/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * spline: easings and an interactive easing graph and cubic Bézier editor.
 *
 * `Motion` holds the easings; `Graph()` creates the editor. Every easing is
 * also exported by name, so a bundle only keeps the ones it uses.
 *
 * @example
 * import { Graph, Motion } from "@gottheflag/spline";
 * import "@gottheflag/spline/style.css";
 *
 * const graph = Graph("#graph", {
 *     value: Motion.bezier(0.42, 0, 0.58, 1)
 * });
 *
 * graph.on("change", ({ css }) => console.log(css));
 *
 * @module
 */

export { Graph } from "./graph/index.js";
export type {
	GraphInstance,
	GraphEvents,
	GraphListener,
	GraphValueEvent,
	GraphSettings,
	AxisSettings,
	LabelAxisSettings,
	LabelFormatter,
	YRange,
	GraphOptions,
	AxisInput,
	LabelAxisInput,
	SnapOption
} from "./graph/index.js";
export { Motion } from "./motion/index.js";
export {
	custom,
	parse,
	bezier,
	evaluateBezier,
	pointOnBezier,
	spring,
	linearCss,
	linear,
	sineIn,
	sineOut,
	sineInOut,
	quadraticIn,
	quadraticOut,
	quadraticInOut,
	cubicIn,
	cubicOut,
	cubicInOut,
	quarticIn,
	quarticOut,
	quarticInOut,
	quinticIn,
	quinticOut,
	quinticInOut,
	exponentialIn,
	exponentialOut,
	exponentialInOut,
	circularIn,
	circularOut,
	circularInOut,
	backIn,
	backOut,
	backInOut,
	elasticIn,
	elasticOut,
	elasticInOut,
	bounceIn,
	bounceOut,
	bounceInOut
} from "./easing/index.js";
export type {
	CubicBezier,
	EasingFunction,
	Easing,
	BezierEasing,
	SpringEasing,
	SpringOptions,
	SpringParameters,
	EasingFamily
} from "./easing/index.js";
export type { Point } from "./types.js";
