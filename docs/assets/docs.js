(() => {
	const demo = document.querySelector("#demo");
	const graph = document.querySelector("#demo-graph");
	const curve = document.querySelector("#demo-curve");
	const handleLines = document.querySelector("#demo-handles");
	const first = document.querySelector("#demo-control-1");
	const second = document.querySelector("#demo-control-2");
	const output = document.querySelector("#demo-css");

	if (!(demo instanceof HTMLElement) || !(graph instanceof SVGSVGElement)) return;
	if (!(curve instanceof SVGPathElement) || !(handleLines instanceof SVGPathElement)) return;
	if (!(first instanceof SVGCircleElement) || !(second instanceof SVGCircleElement)) return;
	if (!(output instanceof HTMLElement)) return;

	const plot = Object.freeze({ left: 20, right: 300, top: 40, bottom: 200 });
	const state = {
		x1: 0.65,
		y1: 0,
		x2: 0.35,
		y2: 1,
	};

	let dragging = null;
	let pointerId = null;

	const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
	const format = value => String(Number(value.toFixed(3)));
	const toSvg = (x, y) => ({
		x: plot.left + x * (plot.right - plot.left),
		y: plot.bottom - y * (plot.bottom - plot.top),
	});

	function render() {
		const p1 = toSvg(state.x1, state.y1);
		const p2 = toSvg(state.x2, state.y2);

		first.setAttribute("cx", String(p1.x));
		first.setAttribute("cy", String(p1.y));
		second.setAttribute("cx", String(p2.x));
		second.setAttribute("cy", String(p2.y));

		handleLines.setAttribute(
			"d",
			`M ${plot.left} ${plot.bottom} L ${p1.x} ${p1.y} M ${plot.right} ${plot.top} L ${p2.x} ${p2.y}`,
		);
		curve.setAttribute(
			"d",
			`M ${plot.left} ${plot.bottom} C ${p1.x} ${p1.y} ${p2.x} ${p2.y} ${plot.right} ${plot.top}`,
		);

		const css = `cubic-bezier(${format(state.x1)}, ${format(state.y1)}, ${format(state.x2)}, ${format(state.y2)})`;
		output.textContent = css;
		demo.style.setProperty("--demo-easing", css);
	}

	function pointFromPointer(event) {
		const rect = graph.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * 320;
		const y = ((event.clientY - rect.top) / rect.height) * 240;

		return {
			x: clamp((x - plot.left) / (plot.right - plot.left), 0, 1),
			y: clamp((plot.bottom - y) / (plot.bottom - plot.top), -0.125, 1.125),
		};
	}

	function updateControl(key, point) {
		if (key === "first") {
			state.x1 = point.x;
			state.y1 = point.y;
		} else {
			state.x2 = point.x;
			state.y2 = point.y;
		}
		render();
	}

	graph.addEventListener("pointerdown", event => {
		const target = event.target instanceof Element
			? event.target.closest("[data-control]")
			: null;
		const key = target?.getAttribute("data-control");
		if (key !== "first" && key !== "second") return;

		event.preventDefault();
		dragging = key;
		pointerId = event.pointerId;
		demo.dataset.dragging = key;
		graph.setPointerCapture?.(event.pointerId);
		updateControl(key, pointFromPointer(event));
	});

	graph.addEventListener("pointermove", event => {
		if (!dragging || event.pointerId !== pointerId) return;
		event.preventDefault();
		updateControl(dragging, pointFromPointer(event));
	});

	const finish = event => {
		if (!dragging || event.pointerId !== pointerId) return;
		dragging = null;
		pointerId = null;
		delete demo.dataset.dragging;
		graph.releasePointerCapture?.(event.pointerId);
	};

	graph.addEventListener("pointerup", finish);
	graph.addEventListener("pointercancel", finish);

	graph.addEventListener("keydown", event => {
		const target = event.target instanceof Element
			? event.target.closest("[data-control]")
			: null;
		const key = target?.getAttribute("data-control");
		if (key !== "first" && key !== "second") return;

		const step = event.shiftKey ? 0.05 : 0.01;
		const point = key === "first"
			? { x: state.x1, y: state.y1 }
			: { x: state.x2, y: state.y2 };

		switch (event.key) {
			case "ArrowLeft": point.x -= step; break;
			case "ArrowRight": point.x += step; break;
			case "ArrowUp": point.y += step; break;
			case "ArrowDown": point.y -= step; break;
			default: return;
		}

		event.preventDefault();
		point.x = clamp(point.x, 0, 1);
		point.y = clamp(point.y, -0.125, 1.125);
		updateControl(key, point);
	});

	render();
})();
