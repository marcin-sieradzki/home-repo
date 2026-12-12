# Browser performance

What measuring and speeding up live DOM updates taught us. Dated; each finding cites the PR.

## Measuring (2026-12-12, live-market-view PR #57)

- Compare builds head to head on one machine, alternating fresh pages, several samples each, and judge a change only against its own pair. In the cloud sandbox the same build measured anywhere from 346 to 385 ms/s across runs, more than most single changes moved it.
- Main-thread busy time per second (CDP `Performance.getMetrics` TaskDuration) is a good hill-climbing number, but only while the page is not saturated: at 4x CPU throttling it sits at ~1000 ms/s and only FPS moves. Measure unthrottled for the number, throttled for FPS.
- A Chrome trace with `disabled-by-default-devtools.timeline.invalidationTracking` names the node and reason for every style and layout invalidation; that found the biggest win in minutes.
- Canvas commit cost in headless Chromium (software rendering) is not representative of a GPU-backed Mac; leave canvas tuning to measurements on his computer.

## Findings (2026-12-12, live-market-view PR #57)

- `element.textContent = text` replaces the text node. With any `:has()` rule on the page (ui-sdk's stylesheet has dozens), each replacement re-checks `:has()` on every ancestor up to `<html>`. Writing `textNode.data` instead cut main-thread time 14%. Keep `textContent = ''` for empty text so `:empty` still matches.
- A CSS variable written on an element restyles it and every descendant that inherits it. Moving the Book's per-row `--depth` onto an empty, scaled leaf element cut another 13%.
- `@property` registration (non-inherited numbers) made the same writes slower, not faster (+11%).
- A frequently changing element inside a flex or grid item, or a table, can't be a relayout boundary in Blink (`ObjectIsRelayoutBoundary` in layout_object.cc), so every text change lays out from the root.
