# @gottheflag/spline

Easing functions, CSS cubic Bézier authoring and an interactive easing graph
editor for the browser.

```ts
import { Graph, Motion } from "@gottheflag/spline";
import "@gottheflag/spline/style.css";

const graph = Graph("#graph", {
	value: Motion.bezier(0.42, 0, 0.58, 1)
});

graph.on("change", ({ css }) => console.log(css)); // "cubic-bezier(...)"
```

## Features

- Callable, immutable easings: the sine, quadratic, cubic, quartic,
  quintic, exponential, circular, back, elastic and bounce families (`in`, `out`, `inOut`), `linear`,
  CSS-exact cubic Béziers, physical springs (with their CSS `linear()` and
  duration) and named custom easings.
- `Motion.parse()` for CSS keywords, `cubic-bezier()` and `linear()`.
- A graph editor: drag or arrow-key the Bézier handles, snapping to the grid
  (Alt to move freely), the range holding still while you nudge, with labels, axis titles, a crosshair, a vertical
  range that grows to fit overshoot, and a playback preview.
- `input` events while a handle moves and `change` when an edit is committed.
- Everything the graph adds (events, DOM listeners, animation frames, SVG) is
  released by `destroy()`, built on `@gottheflag/lifecycle`.
- Themeable with `--spline-*` variables, reading `@gottheflag/ui` variables
  when present and falling back to system colors.
- Tree-shakeable: importing one easing by name bundles about 0.4 KB; the
  whole package is about 19 KB minified (7 KB gzip).

## Installation

```sh
pnpm add @gottheflag/spline
```

## Easings

```ts
import { Motion } from "@gottheflag/spline";

Motion.linear(0.5);
Motion.quartic.inOut(0.5);
Motion.back.out(0.8);   // overshoots past 1
Motion.bounce.out(0.5);

const easing = Motion.bezier(0.42, 0, 0.58, 1);

easing(0.5);
easing.css;    // "cubic-bezier(0.42, 0, 0.58, 1)"
easing.bezier; // { x1: 0.42, y1: 0, x2: 0.58, y2: 1 }

const smoothstep = Motion.custom("smoothstep", t => t * t * (3 - 2 * t));

const spring = Motion.spring({ stiffness: 170, damping: 26, mass: 1 });

spring(0.5);
spring.duration; // settle time in milliseconds
spring.css;      // "linear(0, 0.0041 1%, …, 1)"
element.style.transition = `transform ${ spring.duration }ms ${ spring.css }`;
```

`Motion.parse` reads CSS easings back: the keywords, `cubic-bezier()` and
`linear()` (a spring's `css` included). It returns `undefined` for anything
else, so it can check untrusted values:

```ts
Motion.parse("ease-in-out")?.bezier; // { x1: 0.42, y1: 0, x2: 0.58, y2: 1 }
Motion.parse(spring.css);            // the spring again
Motion.parse("steps(4)");            // undefined
```

A spring is a mass on a damped spring moving from 0 to 1, stretched over
the time it takes to settle; lower `damping` bounces more. Its `css` is a
CSS `linear()` timing function within 0.002 of the curve, so a transition
moves the same way.

Progress is clamped to `[0, 1]`. A Bézier is evaluated the way CSS does it,
with progress as the curve's x value. Every easing is also exported by name
(`quarticInOut`, `bezier`, `evaluateBezier`, ...), so a bundle keeps only what
it uses.

## Graph

```ts
const graph = Graph("#graph", {
	value: Motion.back.out,
	grid: { step: 0.05, major: 0.25 },
	labels: { x: value => `${ value * 100 }%`, step: 0.25 },
	snap: true,
	range: "auto",
	preview: { duration: 800 }
});

graph.value = Motion.bezier(0.65, 0, 0.35, 1); // redraws, emits "change"
graph.configure({ crosshair: false });              // changes only that field

graph.progress = 0.5; // scrub the preview
graph.play();
graph.on("end", () => graph.play()); // loop

graph.destroy();
```

`Graph()` takes an element or a selector. Every option is optional, and each
group (`grid`, `axes`, `labels`, `curve`, `preview`) also takes `true` or
`false`.

| Option | Default | |
| :-- | :-- | :-- |
| `value` | ease-in-out Bézier | The easing shown |
| `grid` | `{ step: 0.05, major: 0.25 }` | Grid spacing, in graph units |
| `axes` | titles `"Progress"`, `"Value"` | Axes and titles |
| `labels` | percentages / decimals, `step: 0.25` | Tick labels |
| `curve` | `{ samples: 160 }` | Curve drawing |
| `controls` | `true` | Draggable Bézier handles |
| `crosshair` | `true` | Crosshair under the pointer |
| `preview` | `{ duration: 1000 }` | Progress marker and playback |
| `snap` | `true` | `true` (grid step), `false`, or a step |
| `range` | `"auto"` | `"auto"` or `{ y: [ minimum, maximum ] }` |

Events: `input`, `change`, `play`, `pause`, `stop`, `end`, `progress`,
`redraw`, `destroy`. `end` fires only when playback reaches its end on its
own, never from `stop()`. Listeners get the payload, then the emission:
`graph.on("change", (value, event) => event.cancel(), { priority: 1 })`
stops later listeners, and `graph.on("*", …)` hears every event.

## Theming

```css
.my-editor .spline {
	--spline-accent: #c84548;
	--spline-radius: 0;
}
```

Variables: `--spline-bg`, `--spline-fg`, `--spline-muted`, `--spline-accent`,
`--spline-border`, `--spline-border-width`, `--spline-radius`,
`--spline-grid`, `--spline-grid-major`, `--spline-axis`, `--spline-crosshair`.

## Development

```sh
pnpm install
pnpm check       # typecheck, test, build, then install the packed package and check it
pnpm playground  # the editor, with @gottheflag/ui and nova
```

## License

Apache 2.0
