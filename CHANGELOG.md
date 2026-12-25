# Changelog

## 0.1.0

First public release.

- `Motion`: the sine, quadratic, cubic, quartic, quintic, exponential,
  circular, back, elastic and bounce families, `linear`, `bezier()`
  (CSS-exact, solved to about 1e-12), `spring()` (physical, with a CSS
  `linear()` and its duration), `custom()` and `parse()` (CSS keywords,
  `cubic-bezier()` and `linear()`). Every easing is also a named export.
- `Graph()`: an interactive easing graph and cubic Bézier editor with
  snapping, keyboard control, labels, axis titles, a crosshair, an automatic
  vertical range (held still while a handle is nudged with the keyboard)
  and a playback preview; accessible roles for the graph and its handles;
  `input` and `change` events; everything released by `destroy()`.
- `@gottheflag/spline/style.css`, themeable with `--spline-*` variables and
  `@gottheflag/ui` fallbacks.
- ESM and CommonJS builds, tree-shakeable, loading without a DOM; a
  consumer smoke test (`pnpm test:package`) installs the packed package and
  checks both builds and the published types.
