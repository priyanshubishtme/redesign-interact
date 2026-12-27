[Repository](../README.md) / [Visual tour](experience.md) / [Architecture](architecture.md) / Development

# Development and release guide

## Start a clean checkout

```sh
git clone https://github.com/priyanshubishtme/redesign-interact.git
cd redesign-interact
python -m http.server 4185 --bind 127.0.0.1 --directory dist
```

Visit [the homepage](http://127.0.0.1:4185/) and [the Connect Circle booth](http://127.0.0.1:4185/#booth/connect). Use `Ctrl+C` to stop the server. The equivalent `npm start` command still needs Python on the path. The server binds to the local machine.

| Task | Tools |
| --- | --- |
| Preview | Python 3.7+ or another static server pointing at `dist/` |
| Run tests | Node.js 22+ and npm. The lockfile pins jsdom 25.0.1. |
| Rebuild the 3D scene | esbuild 0.25.12 via `npx`, only when the scene or its dependencies change |
| Deploy | Any static HTTPS host able to serve `dist/index.html` and its relative assets |

The documentation checks used Python 3.15.3, Node.js 26.15.0 and npm 11.21.3. The runtime does not read environment variables or need a database.

## Change a program

[Catalog source](../dist/catalog.js) · [Directory and match handlers](../dist/pages.js) · [Route reference](architecture.md#route-reference)

A program starts as an ordered row. The mapping immediately below the rows converts it to an object.

```js
// Field order in the programs array
[id, track, name, cost, when, summary, detail, prep, url, action]

// Field order in circleData()
[id, label, audience, format, description, openingQuestion]
```

1. Pick a stable, URL-safe ID. Reusing an existing ID for a different program can change the meaning of saved bookmarks.
2. Choose the track number. `0` is speaking, `1` careers, `2` startups and `3` community. That index selects a filter, a tile in `stories.webp` and a set of possible alternative recommendations.
3. Give the list a short summary. Use `detail` for the format, `prep` for a concrete preparation step and `action` for the external link label. Review every destination before publishing.
4. If the program has a community view, use the same ID in `circleData()`. The sixth field is also the first question in that group’s booth deck.
5. Check `#program/<id>`, `#community/<id>` and `#booth/<id>` as applicable. Review the [match table](architecture.md#matching-rules) when changing IDs or record order. Update the fixed counts in the tests and documentation for intentional additions.

Catalog values are trusted editorial text interpolated into HTML. Review markup and URLs in changes. Do not feed untrusted submissions into those templates. The portfolio builder illustrates writing visitor text via `textContent`.

### Other edits

| Change | Files and constraints |
| --- | --- |
| Speaking prompts | Edit `prompts` in [catalog.js](../dist/catalog.js) for the 10 impromptu questions. The four debate and four pitch questions live in [booth.js](../dist/booth.js). |
| Archive | Each row contains a title, track and filename. Keep the `.mp4` suffix for a clip. Store a poster’s basename without `.png`. The gallery handler builds the external link. |
| Delhi rate | Change both the visible copy and the rate calculations in `partners()` and `immersion()`. Update both expected totals in the estimator test. |
| New page | Add the handler to [pages.js](../dist/pages.js) and register its title and function in `routes` in [app.js](../dist/app.js). Provide one main heading. Add a navigation entry and release route-specific observers or timers through `clean.push(...)`. |
| Design | Edit [style.css](../dist/style.css) for tokens, responsive layout and reduced motion. The active artwork is `stage.webp` and the four-panel `stories.webp`. |

## Rebuild the microphone

Edit [mic.mjs](../dist/mic.mjs). Its imports point to [vendored Three.js and RoundedBoxGeometry](../dist/vendor/). Run this from the repository root.

```sh
npx --yes esbuild@0.25.12 dist/mic.mjs --bundle --minify --global-name=IUScene --outfile=dist/scene.js
```

The initial invocation may need npm registry access. The document loads `scene.js` as a classic script, and `app.js` expects `window.IUScene.mount`. Commit the editable source and regenerated bundle together. Inspect both home and the booth after rebuilding. Tests exercise the source with a substitute renderer, so an old bundle can still pass some checks.

## Automated checks

In a second terminal at the repository root, run the following commands. `npm ci` installs the locked development dependencies into a clean `node_modules` directory.

```sh
npm ci
npm test
```

To run just the permission test, use `node --test --test-name-pattern="denied permission" tests/site.test.cjs`.

| Area | Tests | What the assertions cover |
| --- | ---: | --- |
| Navigation and discovery | 3 | Single heading, route targets, program IDs, 36 individual matches, two institution paths, filtering and bookmarks |
| Estimate and portfolio | 2 | Valid and invalid inputs, enquiry text and literal handling of user text |
| Media lifecycle | 2 | Pause, resume, playback controls, discard, permission denial, exit and late grants |
| Opening and community | 2 | Intro dismissal, replay, bundle export and all nine community handoffs |
| Modes and 3D | 2 | Prompt switching, locking during a round, real Three.js geometry, rotation and cleanup |

The [test harness](../tests/site.test.cjs) uses Node’s test runner and jsdom. It simulates device access and substitutes a renderer. It cannot verify speaker output, browser permission UI, external services or sustained frame rate.

## Before publishing

- [ ] Start at `#home`. Skip with Escape, replay from the footer and repeat with reduced motion. Tab through the menu, dialog, guided choices and bookmark buttons.
- [ ] Check a desktop and a narrow phone. Drag the microphone horizontally and confirm vertical touch scrolling still works. Verify the static image and working actions without WebGL.
- [ ] Rehearse from a circle without recording. Finish one full round twice and verify the same date counts once. Try an early finish on a new date.
- [ ] On a test device, try recording with consent. Pause, resume, download and play the file. Check denial, cancellation and leaving during the request. Confirm that the capture indicator clears after ending a take.
- [ ] Verify the immersion totals. 20 people for 2 days gives ₹1,20,000 and 50 for 7 days gives ₹10,50,000. A fractional count or fewer than 20 people hides the enquiry action.
- [ ] Check official links and current program terms without submitting forms. Refresh the [screenshots](experience.md#screenshot-provenance) for visible changes.

### Static hosting

Publish **the contents of `dist/`** with `index.html` at the site root. Keep the relative folders, filename case and third-party notices. Route fragments need no server rewrite. Use HTTPS for microphone access on a deployed origin. The existing `.openai/hosting.json` belongs to the earlier preview and is unnecessary for an independent static host.

After publishing, open `/#booth/connect` directly in a fresh tab. Confirm the matching prompt and inspect requests for `scene.js`, the font and the artwork. Check that the updated HTML and scripts are served together when replacing a cached version. These filenames are stable across releases.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Typography differs from the screenshots | Use the local HTTP URL. A browser can block WOFF2 loading under `file://`. Check `assets/dm-sans.woff2`. |
| A still image replaces the 3D microphone | Check WebGL 2 support, the `scene.js` response and the presence of `window.IUScene.mount`. |
| Record audio is missing | Open HTTPS or localhost and check `navigator.mediaDevices.getUserMedia` and `MediaRecorder` support. |
| Saved programs appear empty after switching servers | Storage belongs to an origin. `localhost` and `127.0.0.1` have separate data, as do different ports. |
| A change to the model is invisible | Rebuild `scene.js` from `mic.mjs`, restart the preview if needed and reload without cache. |
