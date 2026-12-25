/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from "vitest";
import {
	Motion,
	bezier,
	evaluateBezier,
	pointOnBezier,
	quarticInOut
} from "../src/index.js";

const families = [
	Motion.sine,
	Motion.quadratic,
	Motion.cubic,
	Motion.quartic,
	Motion.quintic,
	Motion.exponential,
	Motion.circular,
	Motion.back,
	Motion.elastic,
	Motion.bounce
] as const;

describe("easing", () => {
	it("uses full family names, one level deep", () => {
		expect(Motion.circular.out.name).toBe("circular-out");
		expect(Motion.quadratic.in(0.5)).toBe(0.25);
		expect("ease" in Motion).toBe(false);
		expect("circ" in Motion).toBe(false);
	});

	it("exposes the fluent nested API", () => {
		expect(Motion.quartic.inOut).toBeTypeOf("function");
		expect(Motion.back.out.name).toBe("back-out");
		expect(quarticInOut).toBe(Motion.quartic.inOut);
		expect(Object.isFrozen(Motion.quadratic)).toBe(true);
	});

	it("keeps every bundled easing finite and pinned to its endpoints", () => {
		const easings = [
			Motion.linear,
			...families.flatMap(family => [
				family.in,
				family.out,
				family.inOut
			])
		];

		for (const easing of easings) {
			expect(easing(0)).toBeCloseTo(0, 12);
			expect(easing(1)).toBeCloseTo(1, 12);

			for (let i = 0; i <= 100; i++) {
				expect(Number.isFinite(easing(i / 100))).toBe(true);
			}
		}
	});

	it("clamps progress outside the animation interval", () => {
		expect(Motion.quadratic.in(-1)).toBe(0);
		expect(Motion.quadratic.in(2)).toBe(1);
	});

	it("supports overshooting easing families", () => {
		expect(Motion.back.out(0.8)).toBeGreaterThan(1);
		expect(Motion.elastic.out(0.15)).toBeGreaterThan(1);
	});
});

describe("custom easing", () => {
	it("names a function of progress and clamps its input", () => {
		const smoothstep = Motion.custom(
			"smoothstep",
			t => t * t * (3 - 2 * t)
		);

		expect(smoothstep.name).toBe("smoothstep");
		expect(smoothstep(0.5)).toBe(0.5);
		expect(smoothstep(2)).toBe(1);
		expect(() => Motion.custom(" ", t => t)).toThrow(TypeError);
	});
});

describe("cubic bezier", () => {
	it(
		"evaluates progress by x rather than treating progress as Bezier t",
		() => {
			const linearBezier = bezier(0.1, 0.1, 0.9, 0.9);

			expect(linearBezier(0.25)).toBeCloseTo(0.25, 6);
			expect(linearBezier(0.75)).toBeCloseTo(0.75, 6);
			expect(evaluateBezier(
				linearBezier.bezier,
				0.5
			)).toBeCloseTo(0.5, 6);
		}
	);

	it("creates immutable, CSS-serializable easing values", () => {
		const easing = Motion.bezier(0.42, 0, 0.58, 1);

		expect(easing.css).toBe("cubic-bezier(0.42, 0, 0.58, 1)");
		expect(easing.bezier).toEqual({ x1: 0.42, y1: 0, x2: 0.58, y2: 1 });
		expect(Object.isFrozen(easing)).toBe(true);
		expect(Object.isFrozen(easing.bezier)).toBe(true);
	});

	it("accepts y overshoot but rejects invalid CSS x control points", () => {
		expect(() => Motion.bezier(0.2, -1, 0.8, 2)).not.toThrow();
		expect(() => Motion.bezier(-0.1, 0, 0.5, 1)).toThrow(RangeError);
		expect(() => Motion.bezier(0.1, 0, 1.1, 1)).toThrow(RangeError);
	});
});

describe("spring", () => {
	/** Evaluates a CSS linear() function at x. */
	function cssAt(css: string, x: number): number {
		const stops = css.slice(7, -1).split(", ").map((stop, i) => {
			const [ value, percent ] = stop.split(" ");

			return [
				percent ? Number.parseFloat(percent) / 100 : i === 0 ? 0 : 1,
				Number(value)
			] as const;
		});

		for (let i = 1; i < stops.length; i++) {
			const [ x0, y0 ] = stops[ i - 1 ];
			const [ x1, y1 ] = stops[ i ];

			if (x <= x1) {
				return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
			}
		}

		return 1;
	}

	it("starts at 0, ends at 1 and bounces when lightly damped", () => {
		const easing = Motion.spring();

		expect(easing(0)).toBe(0);
		expect(easing(1)).toBe(1);
		expect(Math.max(...Array.from(
			{ length: 101 },
			(_, i) => easing(i / 100)
		))).toBeGreaterThan(1.1);
		expect(easing.name).toBe("spring");
		expect(easing.spring).toEqual({
			stiffness: 100,
			damping: 10,
			mass: 1,
			velocity: 0
		});
		expect(Object.isFrozen(easing)).toBe(true);
	});

	it("doesn't overshoot when critically or over damped", () => {
		for (const damping of [ 20, 40 ]) {
			const easing = Motion.spring({ stiffness: 100, damping });

			for (let i = 0; i <= 100; i++) {
				expect(easing(i / 100)).toBeLessThan(1 + 1e-9);
			}
		}
	});

	it("gives its settle time and a CSS linear() close to the curve", () => {
		const easing = Motion.spring({ stiffness: 170, damping: 26 });

		expect(easing.duration).toBeGreaterThan(500);
		expect(easing.duration).toBeLessThan(1000);
		expect(easing.css.startsWith("linear(0, ")).toBe(true);
		expect(easing.css.endsWith(", 1)")).toBe(true);

		for (let i = 0; i <= 100; i++) {
			expect(Math.abs(cssAt(
				easing.css,
				i / 100
			) - easing(i / 100))).toBeLessThan(0.003);
		}
	});

	it("rejects springs that can't settle", () => {
		expect(() => Motion.spring({ damping: 0 })).toThrow(RangeError);
		expect(() => Motion.spring({ stiffness: -1 })).toThrow(RangeError);
		expect(() => Motion.spring({
			velocity: Number.NaN
		})).toThrow(RangeError);
	});
});

describe("parse", () => {
	it("reads CSS keywords and cubic-bezier()", () => {
		expect(Motion.parse("linear")).toBe(Motion.linear);
		expect(Motion.parse("ease-in-out")?.bezier).toEqual({
			x1: 0.42,
			y1: 0,
			x2: 0.58,
			y2: 1
		});
		expect(Motion.parse(" EASE ")?.name).toBe("ease");
		expect(Motion.parse("cubic-bezier(0.2, 1.4, 0.4, 1)")?.css).toBe("cubic-bezier(0.2, 1.4, 0.4, 1)");
	});

	it("reads linear() stops, filling missing inputs as CSS does", () => {
		const easing = Motion.parse("linear(0, 0.25 25%, 0.5, 1)")!;

		expect(easing(0.25)).toBeCloseTo(0.25, 12);
		expect(easing(0.625)).toBeCloseTo(0.5, 12);
		expect(easing(0.8125)).toBeCloseTo(0.75, 12);
		expect(Motion.parse("linear(0, 1 50% 75%, 0)")!(0.6)).toBe(1);
	});

	it("round-trips a spring's CSS", () => {
		const spring = Motion.spring({ stiffness: 170, damping: 26 });
		const parsed = Motion.parse(spring.css)!;

		for (let i = 0; i <= 20; i++) {
			expect(Math.abs(parsed(i / 20) - spring(i / 20))).toBeLessThan(0.003);
		}
	});

	it("returns undefined for anything else", () => {
		for (const css of [
			"steps(4)",
			"cubic-bezier(2, 0, 0.5, 1)",
			"cubic-bezier(0, 0, 1)",
			"linear(0)",
			"linear(a, 1)",
			"bounce",
			""
		]) {
			expect(Motion.parse(css)).toBeUndefined();
		}
	});
});

describe("bezier precision", () => {
	it("solves x to about 1e-12 and skips solving on the diagonal", () => {
		const easing = Motion.bezier(0.1, 0.7, 0.9, 0.3);
		const control = easing.bezier;

		for (const t of [ 0.001, 0.3, 0.5, 0.77, 0.999 ]) {
			const point = pointOnBezier(control, t);

			expect(Math.abs(easing(point.x) - point.y)).toBeLessThan(1e-9);
		}

		expect(Motion.bezier(
			0.3,
			0.3,
			0.7,
			0.7
		)(0.123456789)).toBe(0.123456789);
	});
});
