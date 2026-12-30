# Home

Marcin's home repo. Agent sessions start here and work in the repos below. This repo holds what every repo shares: the cross-repo rules, the wiki, planning skills and the shared skill copies.

## Other repos

Each is cloned inside this repo, under `repos/` (gitignored). If one is missing, clone it there. For parallel tasks in one repo, use a git worktree inside that clone.

- Portfolio (Next.js site, www.marcinsieradzki.com): `repos/portfolio`. Clone from https://github.com/marcin-sieradzki/portfolio if missing.
- Perron (design system, published as `@mylder/perron`, perron.marcinsieradzki.com): `repos/perron`. Clone from https://github.com/marcin-sieradzki/perron if missing. Read its CLAUDE.md before changing it.
- Mylder (live map of Copenhagen transit, mylder.marcinsieradzki.com): `repos/mylder`. Clone from https://github.com/marcin-sieradzki/mylder if missing. Read its CLAUDE.md before changing it.
- FSD simulator (self-driving simulator, in the Perron and Mylder style; started 2026-11-24): `repos/fsd-simulator`. Clone from https://github.com/marcin-sieradzki/fsd-simulator if missing. Read its CLAUDE.md before changing it, once it has one.
- Strait Watch (live 3D view of ship traffic in Danish waters, from AIS; planned 2026-11-28): `repos/strait-watch`. Clone from https://github.com/marcin-sieradzki/strait-watch if missing. Its plan is the README, GLOSSARY and `docs/adr/`; specs and tickets are its GitHub issues.
- Live market view (live crypto market view: canvas candlesticks, order book, replay, measured performance; started 2026-12-02): `repos/live-market-view`. Clone from https://github.com/marcin-sieradzki/live-market-view if missing. Its design is in [designs/live-market-view](designs/live-market-view/README.md).
- Routescope (Solana swap app that shows how a swap is routed across pools, simulates before Phantom signs; started 2026-12-14): `repos/routescope`. Clone from https://github.com/marcin-sieradzki/routescope if missing. Its design is in [designs/routescope](designs/routescope/README.md).
- Unpacked (a Solana wallet explained in plain words for newcomers, with revoking app permissions; started 2026-12-14): `repos/unpacked`. Clone from https://github.com/marcin-sieradzki/unpacked if missing. Its design is in [designs/unpacked](designs/unpacked/README.md).
- Signalbox UI (public design system on Vercel's UI SDK in Perron's spirit, where people and agents work the same controls; started 2026-12-30): `repos/signalbox-ui`. Clone from https://github.com/marcin-sieradzki/signalbox-ui if missing. Its design is in that repo's `design/`.

How they relate, and what each runs on: [wiki/repos.md](wiki/repos.md). Everything the wiki holds: [wiki/index.md](wiki/index.md).

## Across repos

- Never merge a PR without Marcin's go-ahead: main deploys to production in every repo.
- Mylder's CI fails on session links: no `Claude-Session:` line in commits, and no `claude.ai/code/session_` link or "Generated with Claude Code" footer in PR bodies. See [wiki/github-and-ci.md](wiki/github-and-ci.md).
- A Perron change reaches Mylder only after a Perron release and a version bump in Mylder.
- Full test suites and long builds run on Marcin's computer, not in the cloud. See [wiki/testing.md](wiki/testing.md).
- Each repo's own CLAUDE.md, checks and skills win inside that repo.

## Skills

- `.claude/skills/` holds the skills for work that starts here: `/chief-of-staff` (pursue a long-running goal across the repos through subagents, keeping its memory in `wiki/`), `/grill-me`, `/grill-with-docs` (also writes a glossary and ADRs), `/wayfinder`, `/prototype`, `/research`, `/improve-codebase-architecture` (find deepening refactors in one repo under `repos/`, shown as an HTML report, then grill the one picked), `codebase-design` (its module vocabulary), `domain-modeling`, `writing-for-agents`.
- The build flow for a repo that carries no copy of its own (first: live-market-view) lives here too: `/to-spec`, `/to-tickets`, `/implement-spec`, `tdd`, `code-review`, and `vercel-react-best-practices` (synced from `shared-skills/`) for React code. They act on a target repo under `repos/` and read its `CLAUDE.md`, `docs/agents/issue-tracker.md`, `docs/agents/domain.md` and `docs/testing-seams.md`. Perron, Mylder and the FSD simulator keep their own adapted copies, which win inside those repos.
- `shared-skills/` holds the one master copy of each skill that several repos carry. Edit a shared skill there, never in a repo, then run `scripts/sync-shared-skills.sh` and open a PR in each repo it changed. `shared-skills/TARGETS` says which repo gets which skill.
- Skills and this file: write them with the `writing-for-agents` skill.
