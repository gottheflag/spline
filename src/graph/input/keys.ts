/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ControlKey, Handle } from "./types.js";

/** Arrow keys, as the axis they move and the direction. */
const ARROWS: Readonly<Record<string, readonly [ "x" | "y", 1 | -1 ]>> = {
	ArrowLeft: [ "x", -1 ],
	ArrowRight: [ "x", 1 ],
	ArrowUp: [ "y", 1 ],
	ArrowDown: [ "y", -1 ]
};

/**
 * The control coordinate an arrow key moves on `handle`, and the direction, or
 * `undefined` for any other key.
 */
export function arrowMove(
	handle: Handle,
	key: string
): readonly [ ControlKey, 1 | -1 ] | undefined {
	const arrow = ARROWS[ key ];

	if (!arrow) {
		return undefined;
	}

	const [ axis, direction ] = arrow;
	const index = handle === "first" ? 1 : 2;

	return [ `${ axis }${ index }` as ControlKey, direction ];
}
