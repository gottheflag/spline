/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { setNumbers, svgElement } from "./element.js";
import type { Classes } from "./types.js";

/** Creates a line from (x1, y1) to (x2, y2). */
export function line(
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	classes?: Classes
): SVGLineElement {
	const element = svgElement("line", classes);

	setNumbers(element, { x1, y1, x2, y2 });

	return element;
}

/** Creates a circle. */
export function circle(
	cx: number,
	cy: number,
	r: number,
	classes?: Classes
): SVGCircleElement {
	const element = svgElement("circle", classes);

	setNumbers(element, { cx, cy, r });

	return element;
}

/** Creates a text element at (x, y). */
export function text(
	content: string,
	x: number,
	y: number,
	classes?: Classes
): SVGTextElement {
	const element = svgElement("text", classes);

	setNumbers(element, { x, y });
	element.textContent = content;

	return element;
}
