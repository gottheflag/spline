/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import type { GraphSettings, PlotRange } from "../types.js";

/** What every drawing step needs: the settings and the vertical range. */
export interface DrawContext {
	/** The graph's settings. */
	readonly settings: GraphSettings;
	/** The vertical range shown. */
	readonly range: PlotRange;
}
