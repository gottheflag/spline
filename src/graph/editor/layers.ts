/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { PLOT } from "../layout.js";
import { setNumbers, svgElement } from "../svg/index.js";
import type { Layers } from "./types.js";

/** Counter for unique clip-path ids. */
let graphCount = 0;

/** Creates the layer groups, clipping the curve and overlay to the plot. */
export function createLayers(root: SVGSVGElement): Layers {
	const clipId = `spline-plot-${ ++graphCount }`;
	const defs = svgElement("defs");
	const clip = svgElement("clipPath");
	const rect = svgElement("rect");

	clip.id = clipId;
	setNumbers(rect, {
		x: PLOT.left,
		y: PLOT.top,
		width: PLOT.width,
		height: PLOT.height
	});
	clip.append(rect);
	defs.append(clip);

	const layers: Layers = {
		grid: svgElement("g", "spline__grid"),
		axes: svgElement("g", "spline__axes"),
		labels: svgElement("g", "spline__labels"),
		curve: svgElement("g", "spline__curve"),
		controls: svgElement("g", "spline__controls"),
		overlay: svgElement("g", "spline__overlay")
	};

	layers.curve.setAttribute("clip-path", `url(#${ clipId })`);
	layers.overlay.setAttribute("clip-path", `url(#${ clipId })`);
	layers.overlay.setAttribute("pointer-events", "none");

	root.append(defs, ...Object.values(layers));

	return layers;
}
