[Repository](../README.md) / Visual tour / [Architecture](architecture.md) / [Development](development.md)

# From a first visit to a first rehearsal

A visitor who feels nervous about joining a speaking group can try its opening question privately. Someone who already knows what they need can use the directory or partnership pages immediately. The two paths share the same program information.

## Opening sequence

| Intro | Home |
| :--- | :--- |
| [![Animated lime equaliser above the InteractUp wordmark and Skip intro](images/intro.webp)](images/intro.webp) | [![Home screen with the interactive microphone, Find your circle and Speaker Booth](images/home.webp)](images/home.webp) |

A fresh homepage load shows the intro for 2.75 seconds. **Skip intro** and **Escape** end it immediately. Reduced motion gives the title a 950 ms static appearance. A direct link to a program or the booth bypasses the intro. **Replay intro** is in the footer.

On the home screen, dragging rotates the microphone. Scrolling past 32% of the opening scene’s travel reveals a conversation between Ari and Dev, two fictional guides. The visitor chooses **Stage nerves**, **Meeting people** or **My pitch** to reach a private practice round, Connect Circle or the Start-Up Group. The visible scene owns the interactive controls. The other scene is marked `inert`.

## Choose a group and try its question

![Nine groups listed beside the selected Connect Circle, its meeting details and a practice prompt](images/community.webp)

**Community** places the group size, format, cost and sample question together. Switching groups updates the hash, so a visitor can share a specific circle. **Save** adds the associated program to the local shortlist. **Register for a circle** takes the visitor to the organiser’s form.

![The same question, What made you feel at home this week, appears in the studio with a 30-second timer](images/speaker-booth.webp)

**Practice this prompt** carries the circle into the Speaker Booth. The visitor can rehearse without granting microphone access. Selecting **Record audio** changes the next start action. After a recording, the visitor can listen, download or discard it. The day counter increases only after a full round, at most once per local date.

## Find a program on a phone

| Start | Choose a profile | Read a recommendation |
| :--- | :--- | :--- |
| ![Mobile home with the microphone below the actions](images/home-mobile.webp) | ![Five profile options on the first match question](images/match-mobile.webp) | ![Fluency sessions detail with preparation advice, application and Save controls](images/program-mobile.webp) |

A student choosing **Speak with confidence** and **A weekly commitment** gets **Fluency sessions** as the first result. Opening it shows the format and a short preparation task. The program page separates saving from applying.

Visitors who prefer browsing can filter by interest and search across names, summaries, details, schedule, cost and track. All search terms must match somewhere in a record. The empty state offers a single action to clear both the category and search text.

![Program directory with a keyword search, four interest filters and bookmarks on each result](images/directory.webp)

## Plan an institutional visit

The **Partners** page separates campus chapters, companies and communities, and Delhi immersion. A college can change cohort size and duration before contacting the organiser. The default estimate for 20 people over two days is ₹1,20,000. The calculation uses a starting rate of ₹3,000 per person per day. The actual proposal can differ.

![Delhi immersion page with a 20-student, two-day cohort and the starting estimate](images/immersion.webp)

## Design decisions

| Element | Implementation | Purpose |
| --- | --- | --- |
| Type | Local DM Sans variable font, 16 px root, fluid headings | Keep program details readable and allow large home typography to scale with the viewport. |
| Emphasis | Times New Roman italic with system serif fallbacks | Emphasise a key word in headings such as *Amplified* and *Booth*. |
| Labels | Consolas or Courier New, uppercase with extra spacing | Distinguish scene labels and timer information from body copy. |
| Surfaces | `#0B0C0C` base, `#F6F6F1` primary text, `#B4B6B1` secondary text | Keep controls legible over a dark stage. |
| Actions | `#D2FA6C` lime with active states, labels and focus indicators | Connect the microphone detail, primary actions and selected options. |
| Layout | Navigation collapses at 960 px. The home scene stacks at 760 px or an aspect ratio of 9∶10 and narrower. | Keep touch controls above the model and preserve vertical scrolling while dragging horizontally. |

The [stylesheet](../dist/style.css) defines the tokens and media queries. The [scene source](../dist/mic.mjs) controls the microphone’s movement. Reduced motion disables CSS transitions and the scene’s autonomous movement. A static fallback keeps the route usable without WebGL.

### Screenshot provenance

These are captures of the local website at [revision 6afd0d2](https://github.com/priyanshubishtme/redesign-interact/commit/6afd0d2ba96679ac25c1785818a546f175b03190), rendered over loopback HTTP in Chrome Headless Shell 161 with SwiftShader. Desktop widths are 1440 px. Mobile captures use a 390 × 844 CSS pixel viewport. The booth is shown before recording. The captures demonstrate layout and software-rendered WebGL. Physical device performance, assistive technology and microphone hardware require [separate checks](development.md#before-publishing).
