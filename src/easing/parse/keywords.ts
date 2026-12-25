/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** CSS keyword easings as cubic Béziers (CSS Easing Functions Level 1). */
export const KEYWORDS: Readonly<Record<string, readonly [ number, number, number, number ]>> = Object.freeze({
	ease: [ 0.25, 0.1, 0.25, 1 ],
	"ease-in": [ 0.42, 0, 1, 1 ],
	"ease-out": [ 0, 0, 0.58, 1 ],
	"ease-in-out": [ 0.42, 0, 0.58, 1 ]
});
