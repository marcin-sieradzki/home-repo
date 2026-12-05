# Proof

**Proof** is what the reviewer sees before reading code: the feature running in a real browser, in the PR body. Tests passing is not proof; a browser showing the change is.

## What to capture

- One image per visible change the tickets ask for, taken mid-use: the drag in progress, the card open, the error shown, not the page at rest.
- Each in the light and the dark theme. Add a phone-width (390 px) image where the ticket changes layout.
- A short GIF for anything that moves or takes several steps (a drag, a flow across screens). Keep each under 10 MB.
- Every image gets a one-line caption saying what it shows and which ticket it proves.

A ticket with nothing visible (a worker, a script, a budget) is proven by its test or command output in the PR's checks section instead.

## Where to run it

Cloud sessions cannot reach Marcin's sites or Vercel previews (the proxy refuses them), nor some live data feeds such as Coinbase. Pick the first route that shows the feature working:

1. **Cloud Playwright on a local build.** Build and serve the integration branch in the container (the repo's `build` and `preview` or `dev` scripts) and drive it with the pre-installed Playwright. Use this when the feature works without the blocked network, for example from a Replay, a Capture or a fixture the repo already has. Images land as files directly.
2. **Marcin's Chrome on the Vercel preview** (the `mcp__claude-in-chrome__*` tools), when the feature needs a live feed or the real deploy. Chrome screenshots do not become files, so record a GIF: `gif_creator` `start_recording`, do the steps, `stop_recording`, then `export` with `download: true` and a clear `filename`. It lands in his `~/Downloads`: bring it into the container with `device_stage_files` (request access to `~/Downloads` once with `device_request_folder_access` if it is not connected). His Chrome window cannot be resized: for phone width, open a same-origin page holding a 390 px wide iframe of the app, through `javascript_tool`, and record that.

If neither route can show a ticket working, say so in the `## Proof` section, with the reason; leave it to the reviewer rather than marking the PR ready on tests alone.

## Playwright sketch

```js
// node shoot.cjs <url> <outdir>   (CommonJS: require finds the pre-installed Playwright from any folder)
const { chromium } = require('playwright');
const [url, out] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  for (const colorScheme of ['light', 'dark']) {
    for (const [name, viewport] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
      const page = await browser.newPage({ viewport, colorScheme, deviceScaleFactor: 2 });
      await page.goto(url);
      // drive the feature into the state the ticket describes, then:
      await page.screenshot({ path: `${out}/t12-${colorScheme}-${name}.png` });
      await page.close();
    }
  }
  await browser.close();
})();
```

If the app keeps its own theme choice (a toggle saved in `localStorage`), set it before `goto` with `page.addInitScript` instead of relying on `colorScheme`. Look at every image before posting it: a blank canvas, a spinner or an error overlay is not proof.

## Into the PR

1. Commit the files on the integration branch under `docs/proof/<spec number>/`, named `t<ticket>-<theme>-<desk|phone>.png` or `.gif`, and push.
2. Link each by that commit's SHA, so the link outlives later commits: `![caption](https://github.com/<owner>/<repo>/blob/<sha>/docs/proof/<spec>/<file>?raw=true)`. This renders in the PR body for public and private repos alike.
3. Add a `## Proof` section to the PR body (through `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -f body=...`) with the images under their captions, grouped by ticket, and the URL or build each was taken from. Read the body back to check it.
4. Remove `docs/proof/` in a final commit and push, so main never carries the images. The SHA-pinned links keep working, since the PR keeps its commits.
