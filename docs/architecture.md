[Repository](../README.md) / [Visual tour](experience.md) / Architecture / [Development](development.md)

# Runtime architecture

InteractUp is a static application with one HTML document. The server delivers files. The browser handles routing, program matching, rendering, audio and storage. A visitor can use the directory and rehearse without a backend.

![The shell starts app.js, which selects a route and mounts the scene when needed. Catalog records and community data feed the views. The browser handles rendering, storage and recording.](images/architecture.svg)

## Boot and navigation

[**index.html**](../dist/index.html) loads five classic scripts with `defer`. They share a global scope and execute in document order after HTML parsing. Keep `app.js` last because its initial render calls functions declared by the preceding scripts.

| Order | File | Responsibility |
| --- | --- | --- |
| 1 | [scene.js](../dist/scene.js) | Prebuilt Three.js bundle exposing `window.IUScene.mount` |
| 2 | [catalog.js](../dist/catalog.js) | Program records, tracks, `circleData()`, archive, prompts and destinations |
| 3 | [booth.js](../dist/booth.js) | Practice view, countdown, recorder, playback and disposal |
| 4 | [pages.js](../dist/pages.js) | Page templates, interaction handlers, recommendations and partner calculator |
| 5 | [app.js](../dist/app.js) | Shared controls, navigation, saved programs, route dispatch and splash |

On a hash change, `render()` runs the previous route’s cleanup callbacks and closes the join dialog. It splits the hash into `page` and `part`, resolves the route, rebuilds navigation and main content, synchronises bookmarks and registers observers. Subsequent renders focus the main region. The URL fragment stays in the browser, so reloading `/#program/fluency` requests only the document path from the host.

### Route reference

| Fragment | Handler | Behaviour |
| --- | --- | --- |
| `#home` | `home()` | Opening scene, guided conversation and interest tracks. Unknown top-level routes render home. |
| `#community/connect` | `community()` | A group ID selects a profile. Missing or unknown IDs use the first group. |
| `#explore/0`, `#saved` | `explore()` | Track indices 0–3 preselect a filter. Saved shows IDs in the bookmark set. |
| `#program/fluency` | `programPage()` | Resolves a program ID. An unknown ID replaces the hash with `#explore`. |
| `#match` | `match()` | Personal recommendations or an organisation plan |
| `#booth`, `#booth/connect` | `booth()` | Three standard decks plus a group deck when the ID matches a circle |
| `#partners`, `#partners/brands`, `#partners/immersion` | `partners()` | Campus chapters, industry briefs and the Delhi estimator |
| `#events`, `#announcements` | `events()`, `announcements()` | Recurring sessions, filtered archive and dated notices |
| `#streak` | `arena()` | Competition guide, official verification link and a local portfolio draft |
| `#about`, `#committee` | `about()`, `committee()` | Impact, leadership and membership information |

### One ID across three views

For `#community/connect`, `community()` joins the first field of the circle record to `programs[].id`. That supplies cost, track artwork, registration URL and bookmark identity. **Practice this prompt** links to `#booth/connect`. The booth looks up the same circle and prepends a deck beginning with its question. The URL carries only the ID. Reloading that URL reconstructs the starting question.

## Matching rules

The first answer selects a student, professional, startup, campus or company/community path. A campus goes to `#partners` and a company or community to `#partners/brands`. The remaining three profiles choose a goal and a schedule. The table shows the primary program ID for each pair.

| Goal | Weekends | Weekly | Flexible |
| --- | --- | --- | --- |
| Speak with confidence | `weekends` | `fluency` | `students` |
| Try a project | `inspire` | `nutrients` | `projects` |
| Build a new idea | `blueprint` | `startup` | `blueprint` |
| Meet people | `connect` | `connect` | `professionals` for professionals, otherwise `international` |

The alternative is the first different program in the goal’s track. Professionals seeking connections get `professionals` when it is absent from the primary result. Startup profiles building an idea get the same preference for `startup`. Changes to catalog order can therefore change the alternative. The tests cover all 36 combinations for two distinct results.

## Speaker Booth lifecycle

The state variable in [booth.js](../dist/booth.js) determines the main button’s behaviour. Changing prompts and decks is disabled during permission requests, active rounds and pauses.

```mermaid
stateDiagram-v2
    [*] --> ready
    ready --> active : Start timer
    ready --> waiting : Start recording
    waiting --> active : Stream granted
    waiting --> ready : Cancel or failure
    active --> paused : Pause
    paused --> active : Resume
    active --> done : Timeout or finish
    paused --> done : Finish
    done --> ready : Change prompt or mode
    done --> active : Retry timer
    done --> waiting : Retry recording
```

**Timing.** `run(ms)` sets an absolute deadline using `performance.now()`. An 80 ms interval refreshes the remaining time from the deadline. Pause stores the remaining milliseconds and resume sets a new deadline. Only `finish(true)` records a completed practice day. Finishing early can still produce a playable take.

**Audio.** Recording requires both `getUserMedia` and `MediaRecorder`. With the option selected, the start button requests an audio stream. The recorder collects chunks, then creates a Blob and a temporary object URL on stop. When available, a Web Audio analyser supplies frequency bins to the 2D meter. Timer-only bars are decorative. No score or transcript is produced.

### Leaving while permission is pending

```mermaid
sequenceDiagram
    participant V as Visitor
    participant B as Booth
    participant M as Browser media API
    V->>B: Start recording
    B->>M: Request audio with attempt ID held locally
    V->>B: Navigate away
    B->>B: Mark disposed and invalidate attempt
    M-->>B: Resolve the pending stream
    B->>M: Stop every track
    Note over B,M: No recorder starts for the abandoned round
```

Each attempt gets an incrementing ID. A late grant after cancellation also fails the ID check. On route exit or `pagehide`, `leave()` cancels the interval and animation frame, stops the recorder and tracks, closes the audio context and revokes the playback URL. The callback guards prevent a late `onstop` from rebuilding the old view.

## Scene lifecycle

[**mic.mjs**](../dist/mic.mjs) is the editable source for the bundled scene. The bundle loads with the page. An `IntersectionObserver` defers **mounting** until a model holder is near the viewport.

- The microphone combines cylinders, torus rings, a scaled sphere and rounded boxes. Canvas textures provide the woven grille and studio reflections. A vertex shader animates 55 strands beside 1,200 particles.
- Pointer capture updates target rotation. The frame loop eases toward that target, applies scroll progress and changes the strand amplitude when the booth is active. The 3D wave follows the round state. Only the separate 2D analyser can reflect audio levels.
- Rendering caps pixel ratio at 1.65. Resize updates camera aspect and canvas size. Hidden documents and offscreen holders stop the frame loop. Reduced motion removes automatic movement and preserves manual rotation.
- Route cleanup disconnects observers, removes listeners, cancels frames, disposes geometry, materials, textures and the renderer, and removes the canvas. A placeholder image covers startup failure or lost WebGL context.

## Data boundaries

| Data | Location | Lifetime |
| --- | --- | --- |
| Saved IDs | `localStorage["iu.saved.v1"]`, JSON array | Scoped to the origin. On load, IDs absent from the catalog are dropped from the in-memory set. |
| Completed days | `localStorage["iu.practice.v1"]`, JSON array | One local `Date.toDateString()` per completed day, independent of the number of takes |
| Quiz answers, directory filters, draft | JavaScript variables or page DOM | No persisted profile. Draft text is inserted with `textContent` and copied only on request. |
| Audio | Memory, Blob and object URL | Released on discard, new take, topic or mode change, or exit. A downloaded copy is a separate local file. |
| Enquiry | An encoded WhatsApp link | The chosen headcount and duration leave the app if the visitor follows that link. Sending is a separate action. |

Storage errors are caught. A bookmark may last only for the current visit. The intro uses no storage flag. No analytics, audio upload, authentication or remote AI inference runs in this application.

[Edit content, test changes and rebuild the scene →](development.md)
