/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from "vitest";
import { resolveSettings } from "../src/graph/resolve/index.js";
import { Motion } from "../src/index.js";

describe("graph options", () => {
	it("changes only the given fields", () => {
		const base = resolveSettings({ grid: { step: 0.1, major: 0.5 } });

		const next = resolveSettings(
			{ grid: { major: 0.2 }, snap: 0.05 },
			base
		);

		expect(next.grid.step).toBeCloseTo(0.1);
		expect(next.grid.major).toBeCloseTo(0.2);
		expect(next.snap).toBe(0.05);
		expect(next.value).toBe(base.value);
	});

	it("supports boolean shortcuts", () => {
		const options = resolveSettings({
			grid: false,
			labels: false,
			axes: false,
			preview: false,
			crosshair: false,
			controls: false
		});

		expect(options.grid.visible).toBe(false);
		expect(options.labels.visible).toBe(false);
		expect(options.axes.visible).toBe(false);
		expect(options.preview.visible).toBe(false);
		expect(options.crosshair).toBe(false);
		expect(options.controls).toBe(false);
	});

	it("rejects dangerous step and range values", () => {
		expect(() => resolveSettings({
			grid: { step: 0 }
		})).toThrow(RangeError);
		expect(() => resolveSettings({ snap: -1 })).toThrow(RangeError);
		expect(() => resolveSettings({
			range: { y: [ 1, 1 ] }
		})).toThrow(RangeError);
		expect(() => resolveSettings({
			curve: { samples: 1 }
		})).toThrow(RangeError);
		expect(() => resolveSettings({
			value: 1 as unknown as typeof Motion.linear
		})).toThrow(TypeError);
	});
});
