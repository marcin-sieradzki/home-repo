# Live market view: design

The design for a portfolio project: a live crypto market view with a candlestick chart drawn by hand on canvas, an order book that updates many times a second without jank, a session replay, and a panel that measures rendering performance. The implementation will live in its own repository, `live-market-view`.

Chosen on 2026-12-02: **direction D, "Pro"**. Four directions were explored on a design canvas (A "Desk", B "Recorder", C "Bench", D "Pro", plus a mix of A and B); D was picked after it was switched to Perron's fonts and given live motion.

| | |
|---|---|
| ![Dark, live](screenshots/dark-live.png) | ![Light, live](screenshots/light-live.png) |
| ![Dark, replay with the depth chart](screenshots/dark-replay-depth.png) | ![Light, trades tab](screenshots/light-trades.png) |

`prototype/D-Pro.dc.html` is the working prototype. It runs on a simulated feed, inside the Claude design canvas runtime, so it does not open on its own in a browser. Treat it as the reference for layout, tokens and behaviour, not as code to port.

## Brief

1. Data from a public crypto WebSocket feed (Coinbase Advanced Trade or Binance public streams, no account). One or two symbols, such as BTC-USD.
2. A candlestick chart drawn on canvas by hand, with no chart library. Pan, zoom, a crosshair and volume, smooth with thousands of candles.
3. A live order book (bids and asks with depth bars) that updates many times a second without jank, with updates batched per animation frame.
4. Replay: record a session, then play it back at 1x, 5x and 20x, with a scrubber.
5. A performance panel with FPS, frame time and messages per second, and a README that reports what was measured, what was slow and what was fixed, with before and after numbers.
6. Dark and light themes, and WCAG 2.2 AA.

## Layout

From top to bottom:

- **Top bar**: symbol switch (BTC-USD, ETH-USD), last price in a pill, change since session start, session high, session low, volume, best bid, best ask, theme toggle.
- **Chart panel** (left, takes the free width):
  - Toolbar: candle interval (1s, 5s, 30s, 1m), Replay toggle, zoom out, zoom in, All, Latest.
  - OHLC and volume legend in the chart's top-left corner, for the candle under the crosshair or the latest one.
  - Candles over a volume strip, price axis on the right, time axis below.
  - Replay mode: the Replay button shows a floating transport bar over the bottom of the chart: go to start, back 10 s, play or pause, forward 10 s, speed 1x, 5x and 20x, scrubber, time, and Back to live.
- **Side panel** (right, 330 px), with tabs:
  - Order book: 16 asks over 16 bids, price, size, cumulative total, depth bars from the right, and the last price with the spread between them.
  - Trades: newest first, with an up or down arrow, price, size and time.
  - Depth: cumulative depth chart of the nearest 60 levels each side, with a one-line summary above it.
- **Status bar** (bottom): live, replay or paused state; recording length; FPS, frame time and feed messages per second, each with a 120-frame sparkline; script time per frame; messages per paint; candles drawn out of the total.
- **Phone width**: the chart and side panel stack, the top bar and toolbar wrap.

## Look

| Token | Dark | Light | Use |
|---|---|---|---|
| tray | `#131315` | `#efeeeb` | page behind the panels |
| panel | `#1b1b1e` | `#ffffff` | panels |
| raise | `#27272b` | `#f0efed` | segmented controls, the price row in the book |
| fg | `#f4f4f5` | `#141416` | text |
| mut | `#a7a7b0` | `#5b5b62` | labels and secondary text |
| up | `#4cc38a` | `#15734c` | rising candles, bids |
| down | `#f28b82` | `#b83a31` | falling candles, asks |
| grid | `#3a3a40` | `#c9c9cd` | dotted chart grid |
| hair | `rgba(255,255,255,.1)` | `rgba(20,20,22,.11)` | panel edges |

- **Live accent**: one gradient, `#5aa0ff` to `#a78bfa` to `#f06fb5`, used only for the live state: the last-price line, the live dot, replay progress and the selected tab's underline. In replay it gives way to grey.
- **Type**, the same as Perron: Schibsted Grotesk for text, Familjen Grotesk 600 for the large price figures, JetBrains Mono for every number (book, axes, legend, status bar). Labels are small uppercase mono.
- **Shape**: panels with 10 px corners and a hairline edge, segmented controls in a sunken track with an ink pill for the selected option, volume drawn as a column of dots per candle, rounded candle bodies once they are wide enough.

## Motion

- When a level's size jumps by more than half, its size cell in the order book flashes in its side's colour and fades out over 0.45 s.
- The last-price pill tints green or red on each new trade price and fades over 0.6 s.
- While live, the forming candle glows, and the last-price line glows and ends in a pulsing dot.
- All of it is switched off under `prefers-reduced-motion: reduce`.

## Accessibility (WCAG 2.2 AA)

- Text contrast is at least 4.5:1 in both themes, including the coloured prices on their depth bars (checked by calculation, 2026-12-02).
- Up and down are never told apart by colour alone: arrows on the change and on trades, and side labels in the book.
- The chart canvas is focusable with a label: arrow keys move the crosshair a candle at a time (Shift for 10), plus and minus zoom, End returns to the latest candle, Escape clears the crosshair.
- The order book is a table with column headers; the tabs are a tablist; icon buttons carry labels; the scrubber reports the time as its value text.
- No flash repeats more than three times a second.

## Measurements the prototype already shows

- Batching: the status bar reports messages per paint, so the per-frame batching is visible.
- Thousands of candles: at 1s candles the 3-hour session is 10,805 candles; only the visible ones are drawn, in two fills per colour.
- The README of the implementation should report real before and after numbers; the prototype's numbers come from a simulated feed.

## Paper trading (added 2026-12-03)

A $10,000 Paper account for placing longs and shorts against the live feed. Three layouts were drawn on the design canvas on top of D; **T2** was chosen: a ticket column on the right of the Book, and a Positions, Orders, History and Stats panel under the chart. On a phone the ticket opens as a full-width sheet from Buy and Sell buttons; B, S, Enter and Esc work from the keyboard.

![Paper trading, layout T2](screenshots/paper-trading-t2.png)

`prototype/Paper-Trading.dc.html` holds all three layouts (`layout` = `t1`, `t2`, `t3`) and the `live`, `stale` and `stress` market states, in the same canvas runtime as D. The rules (perpetual-style, leverage 1 to 10x, isolated margin, fees, Liquidation, catch-up) are in the implementation's ADR 0017.
