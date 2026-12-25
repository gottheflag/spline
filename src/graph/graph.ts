/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { GraphEditor } from "./editor/index.js";
import type { GraphOptions } from "./options.js";
import type { GraphInstance } from "./types.js";

/** An interactive easing graph; see {@link GraphInstance}. */
export type Graph = GraphInstance;

/**
 * Creates an interactive easing graph and cubic Bézier editor inside an
 * element, or the first element matching a selector.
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
 * @throws Error when the selector matches no HTML element.
 */
export function Graph(
	target: string | HTMLElement,
	options: GraphOptions = {}
): Graph {
	const element = typeof target === "string"
		? document.querySelector<HTMLElement>(target)
		: target;

	if (!(element instanceof HTMLElement)) {
		throw new Error("[SPLINE] Graph target is not an HTML element.");
	}

	return new GraphEditor(element, options);
}
