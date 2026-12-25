/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Classes } from "./types.js";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

/** Creates an SVG element with the given classes. */
export function svgElement<K extends keyof SVGElementTagNameMap>(
	tag: K,
	classes?: Classes
): SVGElementTagNameMap[ K ] {
	const element = document.createElementNS(SVG_NAMESPACE, tag);

	if (classes) {
		element.classList.add(...typeof classes === "string"
			? [ classes ]
			: classes);
	}

	return element;
}

/** Sets several numeric attributes at once. */
export function setNumbers(
	element: Element,
	values: Record<string, number>
): void {
	for (const [ name, value ] of Object.entries(values)) {
		element.setAttribute(name, String(value));
	}
}
