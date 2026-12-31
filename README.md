# InteractUp · Your voice. Amplified.

A student can pick a community, rehearse its opening question for 30 seconds and decide whether to join. This independent redesign of [InteractUp](https://interactup.in/) connects that first practice round to a directory of programs, campus chapters and industry projects.

**Where to start**

Choose a community, rehearse its opening question and listen back before sharing anything. Use an invented introduction while testing microphone permissions.

## Submission documents

| PDF | What to review | Direct file |
| --- | --- | --- |
| **[Design and Experience](Submission/02-Design-and-Experience.pdf)** · 12 pages | Screenshots, typography, user journeys, 3D interactions and technical architecture | [Download PDF](https://github.com/priyanshubishtme/redesign-interact/raw/refs/heads/main/Submission/02-Design-and-Experience.pdf) |
| **[Resources, Permissions and AI](Submission/03-Resources-Permissions-and-AI.pdf)** · 8 pages | Content sources, asset credits, licenses, privacy and AI contributions | [Download PDF](https://github.com/priyanshubishtme/redesign-interact/raw/refs/heads/main/Submission/03-Resources-Permissions-and-AI.pdf) |

[Visual tour](docs/experience.md) · [Architecture](docs/architecture.md) · [Development and testing](docs/development.md) · [Sources and AI disclosure](CREDITS.md)

![InteractUp homepage with a draggable 3D microphone and options to find a circle or enter the Speaker Booth](docs/images/home.webp)

## Run locally

From the repository root, start a static server with Python 3.7 or newer.

```sh
python -m http.server 4185 --bind 127.0.0.1 --directory dist
```

Open **[127.0.0.1:4185](http://127.0.0.1:4185/)**. On Windows, `py` also works if the Python launcher is installed. Stop the server with `Ctrl+C`.

The working site is checked into [dist/](dist/). No package installation, build, account or API key is required to run it. Serving the files over loopback lets the browser load the bundled font and request microphone permission. Timer practice works without microphone access.

## Try it in two minutes

| Start here on the local server | What to try |
| --- | --- |
| [Community](http://127.0.0.1:4185/#community/connect) | Choose **Connect Circle** and select **Practice this prompt**. The booth opens with the same question. Start the timer, pause and resume. |
| [Find your circle](http://127.0.0.1:4185/#match) | Choose **Myself as a student**, **Speak with confidence**, then **A weekly commitment**. Save **Fluency sessions** and reload [Saved](http://127.0.0.1:4185/#saved). |
| [Delhi immersion](http://127.0.0.1:4185/#partners/immersion) | Try 50 students for 7 days. The starting estimate is ₹10,50,000. The WhatsApp link opens an enquiry for review. |
| [Companies and communities](http://127.0.0.1:4185/#partners/brands) | Compare six project formats and identify the information needed to propose a brief. |

| Choose a circle | Rehearse its prompt |
| :--- | :--- |
| [![Connect Circle selected in the nine-group community directory](docs/images/community.webp)](docs/images/community.webp) | [![Connect Circle prompt in the Speaker Booth with recording turned off](docs/images/speaker-booth.webp)](docs/images/speaker-booth.webp) |

## How it works

![The static site loads a hash router that renders discovery pages or the Speaker Booth. Browser APIs provide local storage, audio capture and 3D graphics.](docs/images/architecture.svg)

- **Discovery** uses 14 program records, nine community profiles and 19 archive entries. Matching uses a fixed lookup with 36 individual answer combinations and two organisation paths.
- **Practice** uses a local timer and optional browser recording. Only saved program IDs and completed practice dates go into local storage. Download a take before leaving the booth to keep it.
- **Rendering** uses plain HTML, CSS and JavaScript. A Three.js scene responds to scrolling and dragging. The page retains its controls and displays a still image when WebGL is unavailable.

Registration, event media and certificate verification open on external services. Listings and fees reflect a content snapshot. Confirm current terms with the organiser.

## Work on the code

Use Node.js 22 or newer with npm for the automated suite.

```sh
npm ci
npm test
```

The [11 tests](tests/site.test.cjs) run in jsdom with simulated recording and a substitute renderer. See the [device checks and release procedure](docs/development.md#before-publishing) for the remaining checks.

| Task | Reference |
| --- | --- |
| Review the responsive layouts, typography and motion | [Experience guide](docs/experience.md) |
| Trace a route, prompt or recording through the application | [Runtime architecture](docs/architecture.md) |
| Change content, rebuild the microphone or publish a static copy | [Developer guide](docs/development.md) |
| Review authorship, asset usage and third-party licenses | [Credits and permissions](CREDITS.md) |

This is an independent UI/UX challenge entry. InteractUp manages its own registrations, community channels and official records.

## Code reuse

The [MIT license](LICENSE) applies to original source code contributed by Priyanshu Bisht and participating collaborators who authorized this license. This grant excludes third-party code, artwork, media, fonts, model weights, datasets, personal documents and branding. Existing notices and attribution requirements remain in effect.
