/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { bezier } from "../easing/index.js";
import type { GraphSettings } from "./types.js";

/** Up to two decimals, with no negative zero. */
function decimal(value: number): string {
	const normalized = Math.abs(value) < 1e-9 ? 0 : value;

	return String(Number(normalized.toFixed(2)));
}

/** A whole percentage. */
function percent(value: number): string {
	return `${ Math.round(value * 100) }%`;
}

/** The settings of a graph created with no options. */
export const DEFAULTS: GraphSettings = {
	value: /* @__PURE__ */ bezier(0.65, 0, 0.35, 1, "ease-in-out"),
	grid: {
		visible: true,
		step: 0.05,
		major: 0.25
	},
	axes: {
		visible: true,
		x: {
			visible: true,
			title: "Progress"
		},
		y: {
			visible: true,
			title: "Value"
		}
	},
	labels: {
		visible: true,
		x: {
			visible: true,
			format: percent
		},
		y: {
			visible: true,
			format: decimal
		},
		step: 0.25
	},
	curve: {
		visible: true,
		samples: 160
	},
	controls: true,
	crosshair: true,
	preview: {
		visible: true,
		duration: 1000
	},
	snap: true,
	range: {
		y: "auto"
	}
};
