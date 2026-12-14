# Unpacked: design

The design for a portfolio project for people new to crypto. It explains what is in a Solana wallet in plain words: what you own, each token in one sentence, what is staked, what happened lately, and which apps can still move your tokens, with a button to take that permission back. The app lives in its own repository, [`marcin-sieradzki/unpacked`](https://github.com/marcin-sieradzki/unpacked).

Chosen on 2026-12-14, in the same "Ion" look as [Routescope](../routescope/README.md), with a warmer, roomier layout for newcomers.

| | |
|---|---|
| ![First run](screenshots/light-first-run.png) | ![Demo wallet, dark](screenshots/dark-demo.png) |
| ![After taking a permission back](screenshots/light-demo-revoked.png) | ![Phone, demo wallet](screenshots/phone-demo.png) |

`prototype/Unpacked.dc.html` is the working prototype, on simulated data in the Claude design canvas runtime. It is the reference for layout, tokens and behaviour, not code to port. Its props are `theme`, `layout` and `demo`.

## Brief

1. Look up any address or `.sol` name, or connect a wallet, and get a plain-language summary of the wallet.
2. Explain every token in one sentence, with a feel for how much it moves: Steady, Moves with crypto, or Jumpy.
3. Show which apps can still move your tokens, and let the owner take that permission back.
4. A short glossary of the words newcomers meet.
5. A demo mode, so anyone can try every feature.
6. Dark and light themes, phone width, and WCAG 2.2 AA.

## Where the data comes from

- **Balances and approvals:** `getParsedTokenAccountsByOwner` through the same kind of RPC proxy as Routescope. Each token account's `delegate` and `delegatedAmount` say which app can move how much.
- **Taking a permission back:** the Token Program's `revoke` instruction, signed in the wallet.
- **Token names, logos and prices:** token metadata and a price API. Production uses real logos.
- **Plain-words token descriptions:** a curated list for known tokens, with a neutral fallback.
- **Recent activity:** recent transactions, labelled by program.
- **`.sol` names:** resolved through the Solana Name Service.
- **Architecture:** a static React app plus one Vercel function that proxies Solana RPC (decided 2026-12-14).

## Layout

- **Top bar**: logo, the address field with Look it up, Or connect, Try with a demo wallet, and the theme toggle. Demo mode adds the amber "Demo wallet · nothing is sent" strip with Exit demo.
- **First run**: a start card (address, connect, demo), three "What Unpacked shows you" tiles and the glossary.
- **Wallet view**:
  - **Hero sentence**: "This wallet holds about $16,480. Most of it is in SOL, and 3 apps can still move some of your tokens." It has two tiles, Steady share and Things to check, and updates after a revoke.
  - **What you own**: tap a coin to expand what it is and suggested actions.
  - **Apps that can move your tokens**: a red, amber or green dot, who, what, why, and "Take permission back" or "Cancel listing".
  - **Words you'll see**: Network fee, Stablecoin, Staking, Seed phrase, Signing.
  - **What happened lately**: three cards.
- **Phone**: everything stacks in one column.

## Look and motion

The tokens are the same as Routescope's Ion look (see that README), at slightly larger type sizes. Motion is a pulsing live dot and expand transitions, and all of it is off under `prefers-reduced-motion`.
