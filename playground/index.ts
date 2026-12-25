/**
 * Copyright (c) Got The Flag (GTF)
 * SPDX-License-Identifier: Apache-2.0
 */

import "../src/style.css";
import { Button } from "@gottheflag/nova/adapters";
import { Controller } from "@gottheflag/nova";
import { Graph, Motion, type Easing } from "../src/index.js";

const theme = new Controller();

theme.set(theme.state ?? "system").use(Button, {
	animate: {
		enabled: true,
		duration: 420,
		easing: "ease-out"
	}
});

function query<T extends Element>(selector: string): T {
	const element = document.querySelector<T>(selector);

	if (!element) {
		throw new Error(`Missing playground element: ${selector}`);
	}

	return element;
}

const preset = query<HTMLSelectElement>("#preset");
const curveName = query<HTMLElement>("#curve-name");
const editableState = query<HTMLElement>("#editable-state");
const x1 = query<HTMLInputElement>("#x1");
const y1 = query<HTMLInputElement>("#y1");
const x2 = query<HTMLInputElement>("#x2");
const y2 = query<HTMLInputElement>("#y2");
const snap = query<HTMLInputElement>("#snap");
const labels = query<HTMLInputElement>("#labels");
const gridStep = query<HTMLSelectElement>("#grid-step");
const duration = query<HTMLInputElement>("#duration");
const progress = query<HTMLInputElement>("#progress");
const progressOutput = query<HTMLOutputElement>("#progress-output");
const previewDot = query<HTMLElement>("#preview-dot");
const cssOutput = query<HTMLElement>("#css-output");
const jsOutput = query<HTMLElement>("#js-output");
const copy = query<HTMLButtonElement>("#copy");
const play = query<HTMLButtonElement>("#play");
const pause = query<HTMLButtonElement>("#pause");
const stop = query<HTMLButtonElement>("#stop");
const loop = query<HTMLInputElement>("#loop");

const presets = new Map<string, { value: Easing; code: string; label: string }>([
	[ "linear", { value: Motion.linear, code: "Motion.linear", label: "Linear" } ],
	[ "sine.in", { value: Motion.sine.in, code: "Motion.sine.in", label: "Sine in" } ],
	[ "sine.out", { value: Motion.sine.out, code: "Motion.sine.out", label: "Sine out" } ],
	[ "sine.inOut", { value: Motion.sine.inOut, code: "Motion.sine.inOut", label: "Sine in out" } ],
	[ "quadratic.in", { value: Motion.quadratic.in, code: "Motion.quadratic.in", label: "Quadratic in" } ],
	[ "quadratic.out", { value: Motion.quadratic.out, code: "Motion.quadratic.out", label: "Quadratic out" } ],
	[ "quadratic.inOut", { value: Motion.quadratic.inOut, code: "Motion.quadratic.inOut", label: "Quadratic in out" } ],
	[ "cubic.in", { value: Motion.cubic.in, code: "Motion.cubic.in", label: "Cubic in" } ],
	[ "cubic.out", { value: Motion.cubic.out, code: "Motion.cubic.out", label: "Cubic out" } ],
	[ "cubic.inOut", { value: Motion.cubic.inOut, code: "Motion.cubic.inOut", label: "Cubic in out" } ],
	[ "quartic.in", { value: Motion.quartic.in, code: "Motion.quartic.in", label: "Quartic in" } ],
	[ "quartic.out", { value: Motion.quartic.out, code: "Motion.quartic.out", label: "Quartic out" } ],
	[ "quartic.inOut", { value: Motion.quartic.inOut, code: "Motion.quartic.inOut", label: "Quartic in out" } ],
	[ "quintic.in", { value: Motion.quintic.in, code: "Motion.quintic.in", label: "Quintic in" } ],
	[ "quintic.out", { value: Motion.quintic.out, code: "Motion.quintic.out", label: "Quintic out" } ],
	[ "quintic.inOut", { value: Motion.quintic.inOut, code: "Motion.quintic.inOut", label: "Quintic in out" } ],
	[ "exponential.in", { value: Motion.exponential.in, code: "Motion.exponential.in", label: "Exponential in" } ],
	[ "exponential.out", { value: Motion.exponential.out, code: "Motion.exponential.out", label: "Exponential out" } ],
	[ "exponential.inOut", { value: Motion.exponential.inOut, code: "Motion.exponential.inOut", label: "Exponential in out" } ],
	[ "circular.in", { value: Motion.circular.in, code: "Motion.circular.in", label: "Circular in" } ],
	[ "circular.out", { value: Motion.circular.out, code: "Motion.circular.out", label: "Circular out" } ],
	[ "circular.inOut", { value: Motion.circular.inOut, code: "Motion.circular.inOut", label: "Circular in out" } ],
	[ "back.in", { value: Motion.back.in, code: "Motion.back.in", label: "Back in" } ],
	[ "back.out", { value: Motion.back.out, code: "Motion.back.out", label: "Back out" } ],
	[ "back.inOut", { value: Motion.back.inOut, code: "Motion.back.inOut", label: "Back in out" } ],
	[ "elastic.in", { value: Motion.elastic.in, code: "Motion.elastic.in", label: "Elastic in" } ],
	[ "elastic.out", { value: Motion.elastic.out, code: "Motion.elastic.out", label: "Elastic out" } ],
	[ "elastic.inOut", { value: Motion.elastic.inOut, code: "Motion.elastic.inOut", label: "Elastic in out" } ],
	[ "bounce.in", { value: Motion.bounce.in, code: "Motion.bounce.in", label: "Bounce in" } ],
	[ "bounce.out", { value: Motion.bounce.out, code: "Motion.bounce.out", label: "Bounce out" } ],
	[ "bounce.inOut", { value: Motion.bounce.inOut, code: "Motion.bounce.inOut", label: "Bounce in out" } ]
]);

let lastBezier = Motion.bezier(0.65, 0, 0.35, 1);
let selectedCode = "";

const graph = Graph("#graph", {
	value: lastBezier,
	snap: true,
	grid: {
		step: 0.05,
		major: 0.25
	},
	labels: {
		step: 0.25
	},
	preview: {
		duration: 1000
	}
});

function format(value: number): string {
	return String(Number(value.toFixed(3)));
}

function customCode(): string {
	const control = graph.value.bezier;

	if (!control) {
		return selectedCode || graph.value.name;
	}

	return `Motion.bezier(${[
		control.x1,
		control.y1,
		control.x2,
		control.y2
	].map(format).join(", ")})`;
}

function syncValue(): void {
	const control = graph.value.bezier;
	const editable = control !== undefined;

	for (const input of [ x1, y1, x2, y2 ]) {
		input.disabled = !editable;
	}

	editableState.textContent = editable ? "Editable" : "Preview only";
	curveName.textContent = preset.value === "custom"
		? "Cubic Bezier"
		: presets.get(preset.value)?.label ?? graph.value.name;

	if (control) {
		lastBezier = Motion.bezier(
			control.x1,
			control.y1,
			control.x2,
			control.y2
		);
		x1.value = format(control.x1);
		y1.value = format(control.y1);
		x2.value = format(control.x2);
		y2.value = format(control.y2);
	}

	cssOutput.textContent = graph.css
		?? "Not representable by one CSS cubic-bezier";
	jsOutput.textContent = preset.value === "custom"
		? customCode()
		: selectedCode;
	copy.textContent = "Copy";
	updatePreview(graph.progress);
}

function setCustomFromFields(): void {
	const values = [ x1, y1, x2, y2 ].map(input => input.valueAsNumber);

	if (values.some(value => !Number.isFinite(value))) {
		return;
	}

	try {
		preset.value = "custom";
		selectedCode = "";
		graph.value = Motion.bezier(
			values[ 0 ],
			values[ 1 ],
			values[ 2 ],
			values[ 3 ]
		);
	} catch {
		// Keep the previous valid curve while an input is temporarily invalid.
	}
}

function updatePreview(value: number): void {
	progress.value = String(value);
	progressOutput.value = `${Math.round(value * 100)}%`;

	const output = graph.value(value);

	previewDot.style.left = `${output * 100}%`;
}

preset.addEventListener("change", () => {
	if (preset.value === "custom") {
		selectedCode = "";
		graph.value = lastBezier;

		return;
	}

	const chosen = presets.get(preset.value);

	if (!chosen) {
		return;
	}

	selectedCode = chosen.code;
	graph.value = chosen.value;
});

for (const input of [ x1, y1, x2, y2 ]) {
	input.addEventListener("input", setCustomFromFields);
}

snap.addEventListener("change", () => {
	graph.configure({ snap: snap.checked });
});

labels.addEventListener("change", () => {
	graph.configure({ labels: labels.checked });
});

gridStep.addEventListener("change", () => {
	const step = Number(gridStep.value);

	graph.configure({
		grid: {
			step,
			major: Math.max(0.25, step)
		}
	});
});

duration.addEventListener("input", () => {
	if (duration.valueAsNumber > 0) {
		graph.configure({ preview: { duration: duration.valueAsNumber } });
	}
});

progress.addEventListener("input", () => {
	graph.progress = progress.valueAsNumber;
});

play.addEventListener("click", () => {
	if (graph.paused) {
		graph.resume();
	} else {
		graph.play();
	}
});

pause.addEventListener("click", () => graph.pause());

stop.addEventListener("click", () => graph.stop());

copy.addEventListener("click", async () => {
	const value = graph.css ?? jsOutput.textContent ?? "";

	if (!value) {
		return;
	}

	try {
		await navigator.clipboard.writeText(value);
		copy.textContent = "Copied";
	} catch {
		copy.textContent = "Copy failed";
	}
});

graph.on("input", () => {
	preset.value = "custom";
	selectedCode = "";
	syncValue();
});

graph.on("change", syncValue);

graph.on("progress", updatePreview);

graph.on("play", () => {
	play.disabled = true;
	pause.disabled = false;
});

graph.on("pause", () => {
	play.disabled = false;
	pause.disabled = true;
});

graph.on("stop", () => {
	play.disabled = false;
	pause.disabled = true;
});

graph.on("end", () => {
	if (loop.checked) {
		graph.play();
	}
});

pause.disabled = true;

syncValue();

updatePreview(0);
