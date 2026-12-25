/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Handle } from "../input/index.js";
import type { PlotRange } from "../types.js";

/** A control-point drag in progress. */
export interface Drag {
	pointerId: number;
	handle: Handle;
	changed: boolean;
	range: PlotRange;
}

/** The layers of the graph, bottom to top. */
export interface Layers {
	grid: SVGGElement;
	axes: SVGGElement;
	labels: SVGGElement;
	curve: SVGGElement;
	controls: SVGGElement;
	overlay: SVGGElement;
}
