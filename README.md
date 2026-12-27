# InteractUp · Find your voice

An independent, AI-assisted UI/UX challenge entry for [InteractUp](https://interactup.in/). The static source and the deployable website are the same files in `dist/`. The website has no build step, backend, accounts, trackers or API keys. [Resources and AI disclosure](CREDITS.md) identifies the content and creative sources.

## Run locally

Use Python 3 in the project directory.

```sh
python -m http.server 4185 --bind 127.0.0.1 --directory dist
```

Open [the local site](http://127.0.0.1:4185/). On Windows, `py` can replace `python`. Use a different port if 4185 is occupied. Direct file opening supports the core interface, but the ES module that renders the 3D microphone needs HTTP. Use localhost or HTTPS for microphone permission.

For the automated checks use Node.js 20 or later and npm.

```sh
npm ci
npm test
```

jsdom is a development dependency only. The tests use simulated device handles and stub audio. They never record the machine or submit a form.

## Tour for judges

1. Load the homepage in a fresh tab for the brief splash. Scroll or use the scroll cue. Try one of Ari and Dev’s conversations. The guides and their dialogue are fictional.
2. Follow **Find your circle** and choose student, confidence and weekly practice. Open Fluency sessions, bookmark it and reload the Saved view.
3. Try **Speaker Booth**. Drag the 3D microphone. Shuffle a prompt, run a 30-second timer and pause or resume. Recording is optional. Download a take before changing pages or topics if you want to keep it.
4. On **Partners**, choose Delhi immersion. Try 50 people for 7 days. The starting estimate is ₹10,50,000. The contact link opens a draft for the visitor to review.
5. Browse archived events and explore the Streak Arena guide. Its portfolio tool writes a local draft from your own details.

## Architecture & editing

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Semantic shell, splash, fonts, scripts, dialog and status region |
| `dist/app.js` | Navigation, hash routes, saved IDs, dialog, lazy loading and per-view cleanup |
| `dist/pages.js` | Scene transitions, branching dialogue, directory, filters, match rules, partner estimate, events, leadership and portfolio |
| `dist/catalog.js` | Single editorial dataset for the 14 program entries, official links, archive and 10 speaking prompts |
| `dist/booth.js` | Timer, microphone opt-in, pause, replay, discard and stream cleanup |
| `dist/mic.mjs` | Three.js geometry, materials, lighting, scrolling and pointer interaction |
| `dist/style.css` | Responsive design, states, transition timing and reduced motion |
| `dist/assets/` | Local art, brand mark, variable WOFF2 fonts and font licenses |
| `dist/vendor/` | Three.js r170, RoundedBoxGeometry and MIT notice |
| `tests/site.test.cjs` | Seven test groups for routing, matching, saved lists, estimates, recording and draft handling |

Navigation uses URL fragments, so refreshing a detail page does not need server rewrites. Each route releases listeners, timers and WebGL resources as it exits. The phone layout puts the portraits below the text. The desktop scene frames the text with the same artwork. A CSS crop separates the two sides of one transparent WebP. Pointer parallax and scroll progress move the layers. The live microphone uses procedurally generated geometry and a repeating woven texture. Offscreen rendering pauses. Reduced motion suppresses autonomous animation. An illustration covers WebGL failure.

## Data & hosting

- Bookmarks use `iu.saved.v1` in localStorage. The practice counter uses unique local date strings under `iu.practice.v1`. The splash uses `iu.intro` in sessionStorage. Clearing browser site data removes these values.
- Audio stays in memory as a Blob, with a temporary URL for replay or download. Changing topic, starting again, leaving or discarding releases the recording. No transcription, automated rating or audio upload occurs. Availability and recording format depend on browser and device.
- The match flow is a fixed lookup. Institutions branch to a plan immediately. Individual visitors select a goal and availability, with alternatives informed by profile. No external AI service receives responses.
- The Delhi estimator multiplies whole students (20 or more) by days (2–7) by ₹3,000. Verify rates, links, programs and participation requirements on the official site before reuse. The calculator produces an indicative total.
- Event posters and clips, registration, WhatsApp, official rankings, certificates and the team directory open on external sites under their respective terms. The archive is an editorial snapshot. There is no live sync or duplicate of private InteractUp systems.
- Deploy the contents of `dist/` at the web root of any HTTPS static host. Serve `.mjs` as JavaScript. Preserve relative paths, filename case and notices. The local Sites manifest is tied to the original deployment and is excluded from the portable ZIP.

## Checks before a new release

Test a clean tab and reduced motion, mobile navigation and keyboard focus, sticky scene changes, filters and bookmarks, recordings with permission allowed and denied, valid and invalid estimates, and live external destinations. The local test suite does not validate the host, external enrollment availability or physical microphones.
