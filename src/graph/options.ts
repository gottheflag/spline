/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Easing } from "../easing/index.js";
import type { LabelFormatter, YRange } from "./types.js";

/** Shorthand for one label axis: on/off, a formatter, or both. */
export type LabelAxisInput =
	| boolean
	| LabelFormatter
	| {
		/** Whether labels on this axis are drawn. */
		visible?: boolean;
		/** Turns an axis value into label text. */
		format?: LabelFormatter;
	};

/** Shorthand for one axis: on/off, or visibility and a title. */
export type AxisInput =
	| boolean
	| {
		/** Whether the axis is drawn. */
		visible?: boolean;
		/** Title drawn beside the axis. */
		title?: string;
	};

/**
 * Snapping for the editable Bézier control points: `true` snaps to the grid
 * step, `false` turns snapping off, and a number snaps to that step.
 */
export type SnapOption = boolean | number;

/**
 * Options for `Graph()`. Everything is optional; `configure()` changes only the
 * fields it's given.
 *
 * @example
 * const graph = Graph("#graph", {
 *     value: Motion.back.out,
 *     grid: { step: 0.05, major: 0.25 },
 *     snap: true,
 *     range: "auto"
 * });
 */
export interface GraphOptions {
	/** Easing to show. Default: an ease-in-out Bézier. */
	value?: Easing;
	/** Grid visibility and spacing, in graph units. */
	grid?: boolean | {
		/** Whether grid lines are drawn. */
		visible?: boolean;
		/** Distance between grid lines. Default: `0.05`. */
		step?: number;
		/** Distance between major grid lines. Default: `0.25`. */
		major?: number;
	};
	/** Axis visibility and titles. */
	axes?: boolean | {
		/** Whether any axis is drawn. */
		visible?: boolean;
		/** The horizontal progress axis. Default title: `"Progress"`. */
		x?: AxisInput;
		/** The vertical value axis. Default title: `"Value"`. */
		y?: AxisInput;
	};
	/** Tick labels: visibility, formatting and spacing. */
	labels?: boolean | {
		/** Whether any label is drawn. */
		visible?: boolean;
		/** Progress labels. Default: percentages. */
		x?: LabelAxisInput;
		/** Value labels. Default: up to two decimals. */
		y?: LabelAxisInput;
		/** Distance between labels, in graph units. Default: `0.25`. */
		step?: number;
	};
	/** Curve visibility and sampling. */
	curve?: boolean | {
		/** Whether the curve is drawn. */
		visible?: boolean;
		/** Segments used to draw the curve, 2 to 2000. Default: `160`. */
		samples?: number;
	};
	/** Whether Bézier control points can be dragged. Default: `true`. */
	controls?: boolean;
	/** Whether the crosshair follows the pointer. Default: `true`. */
	crosshair?: boolean;
	/** The moving progress marker, and playback duration in milliseconds. */
	preview?: boolean | {
		/** Whether the marker is drawn. */
		visible?: boolean;
		/** Playback duration in milliseconds. Default: `1000`. */
		duration?: number;
	};
	/** Control-point snapping. Default: `true`. */
	snap?: SnapOption;
	/** Vertical range. `"auto"` (default) grows to fit overshoot. */
	range?: "auto" | {
		/** `"auto"`, or `[ minimum, maximum ]`. */
		y?: YRange;
	};
}
