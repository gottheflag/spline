/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { defineEasing } from "./define.js";

/** Constant velocity. */
export const linear = /* @__PURE__ */ defineEasing(
	"linear",
	progress => progress,
	"linear"
);
