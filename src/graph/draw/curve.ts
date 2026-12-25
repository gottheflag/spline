/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { graphToView } from "../coordinates.js";
import { svgElement } from "../svg/index.js";
import type { DrawContext } from "./types.js";

/** Draws the easing as a polyline, broken where it isn't finite. */
export function drawCurve(group: SVGGElement, context: DrawContext): void {
	const { settings, range } = context;
	const { visible, samples } = settings.curve;

	if (!visible) {
		return;
	}

	const commands: string[] = [];

	let started = false;

	for (let i = 0; i <= samples; i++) {
		const x = i / samples;
		const y = settings.value(x);

		if (!Number.isFinite(y)) {
			started = false;
			continue;
		}

		const point = graphToView({ x, y }, range);

		commands.push(`${ started ? "L" : "M" } ${ point.x } ${ point.y }`);
		started = true;
	}

	const path = svgElement("path", "spline__curve-path");

	path.setAttribute("d", commands.join(" "));
	group.append(path);
}
