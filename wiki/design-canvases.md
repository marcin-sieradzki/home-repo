# Design canvases

How design explorations are built as Claude Design canvases (`.dc.html` artboards), learned on the web3 demo app designs of 2026-12-14. Earlier canvases: the live market view directions (2026-12-02, see [../designs/live-market-view](../designs/live-market-view/README.md)).

## One component, several artboards (2026-12-14)

- To show one design in dark, light and on a phone without copying it, write the design once (`Explorer.dc.html`) with `theme` and `layout` props, and make the other artboards thin wrappers: `<dc-import name="Explorer" layout="phone" theme="light" hint-size="390px,844px"></dc-import>`. A fix then lands in all three.
- An imported artboard's `<helmet>` may only hold font links and `body{margin:0}`, so everything is inline styles with `{{t.token}}` holes from a theme object in `renderVals()`. No classes, no `:hover`, no `@keyframes`.
- Motion without keyframes: a `setInterval` in `componentDidMount` that sets state, plus inline `transition` on the changed property (row flash, pulse). Flowing lines in SVG use SMIL `<animate attributeName="stroke-dashoffset">` inside an `<sc-if value="{{motion}}">`. `motion` is false under `prefers-reduced-motion`, read once with `matchMedia` on mount. Clear every timer in `componentWillUnmount`.
- Charts are SVG paths computed in `renderVals()` from a seeded random walk, so they look the same on every load.
- Console errors like `<path> attribute d: Expected moveto ... "{{x}}"` come from the template before it renders and are harmless.

## Checking and screenshots from the cloud (2026-12-14)

- The `artifact-emulator` skill renders the canvas from the cloud. For a canvas made from a type, `auto_look.py see --type-files <dir> --project <project dir>` works when the `--artifact` form does not.
- To screenshot one artboard alone: copy `project/` into the emulator's work dir, set `launch` in its `canvas.json` to `{"view":"focused","file":"X.dc.html"}`, serve it, find the frame that holds the artboard and screenshot its frame element. The machine's Python has no Playwright; use the emulator's Node (`/opt/node22/bin/node`) with its `playwright-core`.
