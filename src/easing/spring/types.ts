/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** A spring's parameters with defaults filled in. */
export interface SpringParameters {
	readonly stiffness: number;
	readonly damping: number;
	readonly mass: number;
	readonly velocity: number;
}

/** Displacement from the target at a time in seconds, and its velocity. */
export type Oscillator = (
	seconds: number
) => readonly [ position: number, velocity: number ];
