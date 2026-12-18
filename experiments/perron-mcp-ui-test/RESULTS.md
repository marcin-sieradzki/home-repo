# Building a stop screen on Perron: Claude Code and Codex with the Perron MCP server

Run on 2026-12-18. One run each, so differences in time and tokens are an indication, not a benchmark.

- Perron MCP server: run from source at `marcin-sieradzki/perron@f6d61f8` (#232, adds `audit_code`)
- Apps: the same Vite 8, React 19, TypeScript base with `@mylder/perron@0.11.0`, copied for each agent
- Claude Code 2.1.289, `claude-opus-5-5`, effort medium
- Codex CLI 0.179.0, `gpt-6.3-astra`, reasoning effort medium

## Numbers

| | Claude Code | Codex |
|---|---|---|
| Wall time | 125.7 s | 77.2 s |
| Input tokens, all turns | 1,656,020 (1,572,294 cache reads) | 299,188 (276,402 cached) |
| Output tokens | 14,197 | 2,865 |
| Cost reported | $1.27 | not reported |
| Perron MCP calls | 20 | 21 |
| Characters the MCP answered | 99,059 | 122,538 |
| `npm run build` | passes | passes |
| Raw hex/rgb colours, px values in CSS/TSX | 0 | 0 |
| `audit_code` findings, final files | 0 | 0 |
| `audit_code` checklist rules left to a reader | 72 | 65 |
| `StopScreen.tsx` | 171 lines | 98 lines |
| Console errors or warnings in the browser | 0 | 0 |
| Sideways overflow at 320 px | none | none |

The two CLIs count tokens in their own way, so compare them loosely.

### MCP calls

| Tool | Claude Code | Codex |
|---|---|---|
| `list_components` | 1 | 1 |
| `get_component` | 10 (8 concise) | 10 (all full) |
| `list_tokens` | 6 | 6 (1 rejected, 1 with no match) |
| `search_docs` | 1 | 0 |
| `audit_code` | 2 | 4 |

The full agent transcripts and the raw audit outputs were kept out of this repo.

## The screens

Both were opened in Chromium in light and dark, and every control was used. Both have the heading, filter, line badges, switch, button and confirmation, and both render in both themes.

**Claude Code**

- Shows 6 departures for each of Metro, S-tog and Bus, also with the step-free switch on for Metro and S-tog.
- Sorts by timetable, not by expected time, so the minutes jump: 2, 7, 4, 6, 8, 9.
- S-tog and Bus each show three delayed or cancelled departures, not two. Its summary says one delayed and one cancelled in every mode.
- The clock is fixed at 08:10, against `DepartureRow/DD-2` (must). It said so.
- Its audit of the component passed in a 535-character stand-in, not the 7,887-character file. The full file has no findings either.

**Codex**

- Added an "All" choice that wasn't asked for. Only "All" shows 6 departures: Metro, S-tog and Bus show 2 each, and S-tog with step-free shows 1.
- The minutes count down, in order, with exactly one delayed and one cancelled.
- The button is a toggle: a second press says "removed from favourites" while the label still reads "Add to favourites".
- Every departure is marked "Estimated". Its summary doesn't mention the "All" choice or the short lists.

**Both** give the Metro a countdown, against `DepartureRow/DD-9` (must: `interval` for a line that runs to a headway). The task asked for minutes. Claude Code said so, Codex didn't.

## What to improve in the MCP server

1. `get_component("SegmentedControl")` mentions `Segment` but gives neither its import nor its props, and `get_component("Segment")` answers that nothing has that name. Both agents read the package's files to find it.
2. `get_component("PerronProvider")` finds nothing either, though `Toast/DD-2` requires it.
3. `audit_code` flagged `100svh` (Claude Code) and `100dvh` (Codex) as raw lengths that should read a token. `list_tokens` shows no viewport-height token, so there is no right answer to move to. Both removed the unit.
4. `audit_code` on a script reads only its imports, so "no findings" says little. It returned no finding for the broken `must` rules above, only the checklist (19,085 and 16,168 characters).
5. `list_tokens` rejects a `limit` over 300 with a validation error instead of capping it (Codex asked for 1,500).

## How the runs were set up

- Run one after the other, with the same task text, below.
- User settings were left out of both (`--setting-sources project` and `--ignore-user-config`), so personal instructions and plugins didn't weigh in.
- Claude Code had `acceptEdits`, the Perron tools and `npm` commands allowed. Two of its shell commands were refused by that mode. Codex had the `workspace-write` sandbox, in place of `--full-auto`, and the Perron tools approved.

## The task

> In this Vite + React + TypeScript app, build src/StopScreen.tsx and render it from src/App.tsx. It is a screen in Mylder, a live map of Copenhagen transit, for one stop: the stop name "Nørreport St." as a heading; a filter to choose Metro, S-tog or Bus; a list of the next 6 departures, each with its line badge, destination and minutes until departure, two of them delayed or cancelled; a switch "Only step-free access"; and a button "Add to favourites" that shows a confirmation when pressed. Use the Perron design system (@mylder/perron) for every component, token and text style, and use the perron MCP server to find them. It must work in light and dark themes. Add no other UI library. You're done when npm run build passes.
