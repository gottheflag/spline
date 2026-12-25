/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { bezier } from "../bezier/index.js";
import { linear } from "../linear.js";
import { KEYWORDS } from "./keywords.js";
import { parseLinear } from "./linear.js";
import { cssNumber } from "./number.js";
import type { Easing } from "../types.js";

/** `name(arguments)`, case-insensitive. */
const FUNCTION = /^([a-z-]+)\(\s*(.*?)\s*\)$/is;

/** A cubic Bézier from `cubic-bezier(...)` arguments, or `undefined`. */
function parseBezier(argument: string): Easing | undefined {
	const values = argument.split(",").map(part => cssNumber(part.trim()));

	if (values.length !== 4 || values.some(value => value === undefined)) {
		return undefined;
	}

	const [ x1, y1, x2, y2 ] = values as number[];

	if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) {
		return undefined;
	}

	return bezier(x1, y1, x2, y2);
}

/**
 * Parses a CSS easing function: the keywords `linear`, `ease`, `ease-in`,
 * `ease-out` and `ease-in-out`, `cubic-bezier(x1, y1, x2, y2)`, and
 * `linear(...)` with its stops (as `Motion.spring()` writes them). Returns
 * `undefined` for anything else, `steps()` included, instead of throwing, so
 * untrusted values can be checked.
 *
 * @example
 * Motion.parse("ease-in-out")?.bezier; // { x1: 0.42, y1: 0, x2: 0.58, y2: 1 }
 * Motion.parse("cubic-bezier(0.2, 1.4, 0.4, 1)")?.css;
 * Motion.parse(Motion.spring().css)?.(0.5);
 * Motion.parse("steps(4)"); // undefined
 */
export function parse(css: string): Easing | undefined {
	const source = css.trim();
	const keyword = source.toLowerCase();

	if (keyword === "linear") {
		return linear;
	}

	const control = KEYWORDS[ keyword ];

	if (control) {
		return bezier(
			control[ 0 ],
			control[ 1 ],
			control[ 2 ],
			control[ 3 ],
			keyword
		);
	}

	const match = FUNCTION.exec(source);

	if (!match) {
		return undefined;
	}

	const name = match[ 1 ].toLowerCase();

	if (name === "cubic-bezier") {
		return parseBezier(match[ 2 ]);
	}

	if (name === "linear") {
		return parseLinear(match[ 2 ], source);
	}

	return undefined;
}
