[Repository](README.md) / [Visual tour](docs/experience.md) / Credits

# Sources, permissions and AI disclosure

This independent design challenge entry is an unofficial reimagining of InteractUp. The public website is a source for its programs and facts. The original organisation controls its own materials, activities and accounts.

## Content ledger

| Source | Use |
| --- | --- |
| [Official homepage](https://interactup.in/) and [public application script](https://interactup.in/app.js) | Program names, group formats, direct application links, fees, impact figures and six field-project tracks. New summaries and preparation prompts were written for the directory. |
| [Sitemap](https://interactup.in/sitemap.xml), [matchmaker](https://interactup.in/matchmaker) and [booth](https://interactup.in/booth) | Public coverage and the concept of matching and short speaking practice. The rules, UI, timer and questions were implemented independently. |
| [Immersion program](https://interactup.in/immersion.html) | New Delhi activities, cohort terms and starting-rate formula. |
| [Gallery](https://interactup.in/gallery) and [announcements](https://interactup.in/announcements) | 15 poster links, four clip links and three archived May 2026 notices. InteractUp serves its own files. No official gallery media is bundled. |
| [Streak Arena](https://interactup.in/streak), [committee](https://interactup.in/committee), [benefits](https://interactup.in/committee-benefits) and [impact](https://interactup.in/impact) | Public explanations and handoffs to current official records. |
| [Startup](https://interactup.in/startup) and [Mind Nutrients](https://interactup.in/nutrients) | Founder check-ins and peer teaching formats. |

The 13 initiatives on the original homepage become 14 directory entries by separating weekend showcases from fluency coaching. Community statistics are InteractUp’s own claims. Archive coverage and form URLs reflect the review on 27 December 2026, India time.

## Local references

The brief supplied the audiences, challenge, animation direction and two-guide idea. The prior concept in `Downloads/index (2).html` and its `InteractUp_Resources_and_Attributions.pdf` informed the paired speakers, practice lab and bookmarking. The earlier document credits ChatGPT for its illustration, ideation, text and implementation. The repository does not include the supplied concept files or their artwork.

Local screenshot references were the retro poster composition in `Screenshot 2026-12-25 161918.png`, the miniature room in `Screenshot 2026-12-27 002932.png` and the character-led pages in `Screenshot 2026-12-24 083804.png`, `083749.png` and `083726.png` from the same date. Short recordings from 23 December 2026 were reviewed at sampled frames. The filenames end in `072349`, `071237`, `070516` and `070403`. Their depth, layered skies, visual pacing and floating objects influenced this design. The original creators of these local captures were not established. No third-party reference capture is redistributed. The screenshots in this repository show the new application. A Figma design URL or file could not be located, so no Figma asset or export is claimed.

## AI contribution by deliverable

OpenAI Codex assisted across the whole new implementation, including research, content synthesis, information architecture, art direction, interaction design, code, debugging, checks, deployment preparation and documentation. All bespoke application source and tests were AI-authored in this workflow. This excludes third-party fonts and library code. The human-provided brief, local references and publication decision guided the work. There is no measured percentage of human creative labour or reliable total for prior sessions.

OpenAI image generation produced the two raster sources used by the current site. The people and settings are fictional. Codex authored the SVG identity, icon paths, procedural textures, shader and microphone geometry. The matching rules and guide conversations run locally. No AI service processes visitor input.

| Material | Origin and use |
| --- | --- |
| [stage.webp](dist/assets/stage.webp) | Generated auditorium scene for the scroll conversation and practice invitation |
| [stories.webp](dist/assets/stories.webp) | Generated four-panel composition. CSS crops one panel per program track. |
| [mark.svg](dist/assets/mark.svg) and [mic.mjs](dist/mic.mjs) | Original project code for the equaliser mark and 3D model |
| [Repository screenshots](docs/images/) | Nine captures of this implementation, exported to WebP with Sharp. [Capture details](docs/experience.md#screenshot-provenance) distinguish software rendering from device checks. |
| [System diagram](docs/images/architecture.svg) and [recording diagrams](docs/architecture.md#speaker-booth-lifecycle) | SVG and Mermaid source written for this repository from the implementation |
| Earlier draft | Four other generated files remain in `dist/assets/` for the earlier concept. The current pages do not reference `duo.webp`, `sky.webp`, `tracks.webp` or `campus.webp`. |

## Permissions and limits

- The challenge brief invited an independent redesign. The project has no separate brand endorsement or authority to operate InteractUp services. Program facts are summarised with links to the organisation.
- Official posters, recordings, certificates and registration forms remain on their original services. A public link alone grants no redistribution license.
- The visitor chooses whether to grant audio permission. Bookmarks and practice dates stay in local browser storage. The application does not upload audio. See [data boundaries](docs/architecture.md#data-boundaries).
- Third-party license files apply to their respective components. This repository does not specify a blanket reuse license for the application or InteractUp branding.

## Libraries and workflow

- [Three.js 0.170.0](https://github.com/mrdoob/three.js/tree/r170) and RoundedBoxGeometry, MIT. The example geometry import points to the local module. See the [Three.js MIT notice](dist/vendor/three-LICENSE.txt). The editable scene is bundled with esbuild 0.25.12.
- The site uses [DM Sans](https://fontsource.org/fonts/dm-sans) from Fontsource variable package 6.0.0 under the [SIL Open Font License](dist/assets/dm-sans-LICENSE.txt). The earlier draft included [Bricolage Grotesque](https://fontsource.org/fonts/bricolage-grotesque) with its [own notice](dist/assets/bricolage-grotesque-LICENSE.txt). Serif and monospace fallbacks are system fonts.
- Native HTML, CSS, JavaScript, WebGL, Web Audio capture via MediaDevices and MediaRecorder, Web Storage and the Clipboard API. No background music or external icon library.
- OpenAI web browsing and browser preview, local PowerShell, Python, Pillow and OpenCV for reference inspection, Beautiful Soup for public content review, pypdf for the earlier disclosure, Sharp for encoding, Prettier for formatting, Node.js and jsdom for tests, ReportLab and Poppler for documentation, and ChatGPT Sites for the earlier public preview. Chrome Headless Shell and SwiftShader rendered the current repository screenshots.
- Source for attribution and link checks is in the public files linked above. The official HTML and application script were consulted for content. Private data, browser records, credentials and the original third-party reference files are excluded.
