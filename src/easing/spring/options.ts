/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

/** The physical parameters of {@link spring}. */
export interface SpringOptions {
	/** Spring stiffness (k). Stiffer is faster. Default: `100`. */
	stiffness?: number;
	/** Damping (c). Lower bounces more; must be above 0. Default: `10`. */
	damping?: number;
	/** Mass (m). Heavier is slower and bounces more. Default: `1`. */
	mass?: number;
	/** Starting velocity, in units of the distance per second. Default: `0`. */
	velocity?: number;
}
