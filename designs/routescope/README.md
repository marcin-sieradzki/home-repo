# Routescope: design

The design for a portfolio project: a Solana swap app that shows how a swap is routed. You get live Jupiter quotes, an animated diagram of how the swap splits across pools, what splitting saves against a single pool, and a review step that simulates the transaction before the wallet signs it. The app lives in its own repository, [`marcin-sieradzki/routescope`](https://github.com/marcin-sieradzki/routescope).

Chosen on 2026-12-14: the **"Ion" crypto-app look**. Routescope was one of four web3 ideas drawn on a design canvas: a wallet activity explorer, a transaction preview, a portfolio dashboard and Routescope. A transaction preview on its own site would need to intercept wallet requests, which only a wallet can do. Routescope builds its own transactions, so its review step is honest.

| | |
|---|---|
| ![Dark, wallet connected](screenshots/dark-connected.png) | ![Review swap with simulation](screenshots/dark-review.png) |
| ![Light, no wallet, 5,000 SOL split over six routes](screenshots/light-no-wallet-5000-sol.png) | ![Demo wallet, swap complete](screenshots/dark-demo-confirmed.png) |

`prototype/Routescope.dc.html` is the working prototype, on simulated data in the Claude design canvas runtime, so it does not open on its own in a browser. It is the reference for layout, tokens and behaviour, not code to port. Its props are `theme` (dark, light), `layout` (desktop, phone), `connected` and `demo`.

## Brief

1. A real swap app on Solana mainnet: pick tokens and an amount, get a Jupiter quote, review, sign in Phantom, confirm.
2. Explain the route: which pools, what share each takes, the price impact, and what splitting saves against one pool.
3. Simulate before signing: show the balance changes `simulateTransaction` returns, and the compute units used.
4. A demo mode, so someone with no wallet or no funds can use every feature.
5. Dark and light themes, phone width, and WCAG 2.2 AA.

## Architecture (decided 2026-12-14)

- **A static React app** plus **one small Vercel function** that proxies Solana RPC, so a free Helius key stays on the server. The public RPC endpoint is too rate-limited.
- **Jupiter is called from the browser.** The Swap API is `https://api.jup.ag/swap/v1/quote` and `/swap`, with `routePlan[].swapInfo` holding `ammKey`, `label`, `inAmount` and `outAmount`, and `percent`. V2's `/order` and `/execute` are the newer path. It works without a key at 0.5 requests a second, or 1 a second on the free plan; `lite-api.jup.ag` is being retired.
- **`@solana/web3.js` 1.x** for the `VersionedTransaction`, simulation, balances and confirmation, with wallet-adapter or Wallet Standard to connect Phantom. **`ethers.js`** reads Base balances for the multichain wallet panel; swapping stays Solana-only.
- **"Compare with one pool"** can be a second quote with `dexes=<label>`, which costs one extra request.
- **Production uses real token logos**, from the token list or token metadata. The drawn discs are for the design only.

## Layout

- **Top bar**: logo, a live pill (network and slot), settings, the wallet chip (Connect, Demo wallet or an address), and the theme toggle. Demo mode adds an amber strip below it: "Demo wallet · nothing is sent", with an Exit demo button.
- **Left column (410 px)**:
  - **Swap card**: You pay (amount, token picker, USD value, balance with Half and Max, a "more than your balance" warning), a flip button, You receive, the rate with a flip, price impact with a Low or High tag, minimum received, slippage limit, network plus priority fee, and the main button. The button reads Connect, Review swap, Not enough SOL or Enter an amount. A quote countdown ring sits in the top corner.
  - **Wallet**: Solana and Base totals and recent swaps, shown when connected.
- **Right column**:
  - **Why this route**: a headline, a plain-words story, comparison bars (split route against Whirlpool only and Raydium CLMM only), and size presets (10, 250 and 5,000 SOL).
  - **Route**: an SVG diagram from the source token, through pool boxes and middle tokens (mSOL, USDT), to the target. Lines are as thick as their share. Below it is the route list; picking a route shows `ammKey`, `label`, `inAmount`, `outAmount`, liquidity and fee. Quote metadata is listed too: `contextSlot` and response time.
- **Dialogs**:
  - Token picker: search by name or mint, with balances.
  - Settings: slippage 0.1%, 0.5%, 1% or 3%; priority fee Normal, Fast or Turbo.
  - Review swap: You pay, You receive, then "Checked before you sign" (built, simulated, nothing else leaves your wallet), the simulated balance changes, Sign in wallet, Waiting, Sending, and finally confirmed with a Solscan link. The quote freezes while the review is open.
- **Phone**: one column, the route shown as bars instead of the diagram, and dialogs as bottom sheets.

## Look ("Ion")

| Token | Dark | Light |
|---|---|---|
| base | `#06070B` with cyan and blue radial glows | `#EDF0F7` with blue glows |
| text | `#F3F6FC` | `#0B1220` |
| muted | `#9CA7BB` | `#4F5A70` |
| accent gradient (actions, live lines only) | `#5CF2EE → #41B4FF → #5B7CFF`, dark ink | `#0A72D2 → #3D4FE0`, white ink |
| gain | `#3EE6A0` | `#08774A` |
| warning, demo | `#FFC861` | `#8A5200` |
| loss | `#FF8A7A` | `#BE2D2D` |

- The swap card and the dialogs have a gradient hairline border. Other cards are translucent glass with 1 px borders.
- Token marks are glossy gradient discs in the design; production uses real logos.
- Type is Perron's: Schibsted Grotesk for text, Familjen Grotesk for big figures, JetBrains Mono for numbers. Amounts are 38 px (30 px on phone) with tabular figures.
- Green, amber and red always come with a sign or a label.

## Motion

- Flow dots run along each route line, faster for bigger shares.
- The live dot pulses, and the quote ring counts down 10 s.
- The output amount flashes when a new quote arrives.
- The review steps tick through.
- All of it is off under `prefers-reduced-motion`.

## Accessibility

- Real buttons, labels and dialogs (`role="dialog"`, `aria-modal`), with `aria-pressed` on toggles.
- Main targets are at least 44 px.
- Contrast is AA in both themes.
- The diagram is decorative; the route list carries the same information.
