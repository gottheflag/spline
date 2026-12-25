/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Handle } from "./types.js";

/** The handle an event happened on, if any. */
export function handleOf(event: Event): Handle | undefined {
	const target = event.target instanceof Element
		? event.target.closest<SVGElement>("[data-spline-control]")
		: null;

	const key = target?.dataset.splineControl;

	return key === "first" || key === "second" ? key : undefined;
}
