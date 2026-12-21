# Char Dham Yatra — website design

A UI/UX design project: a website for a private-taxi Char Dham yatra from Haridwar, for families (often sons and daughters booking for parents over 60). The final design is at the main address. Every earlier version stays live in its own folder, so the design can be compared side by side and its changes explained.

| | Link |
|---|---|
| **Final design — Darshan first** | https://harshaggarwal18.github.io/Char-Dham-Yatra/ |
| **All versions and side-by-side compare** | https://harshaggarwal18.github.io/Char-Dham-Yatra/versions/ |
| **Version 5A — Slow film** (one of four) | https://harshaggarwal18.github.io/Char-Dham-Yatra/v5a/ |
| **Version 5B — Day 1 on the road** (one of four) | https://harshaggarwal18.github.io/Char-Dham-Yatra/v5b/ |
| **Version 5C — Milestones** (one of four) | https://harshaggarwal18.github.io/Char-Dham-Yatra/v5c/ |
| **Version 5D — Darshan first** (one of four, chosen) | https://harshaggarwal18.github.io/Char-Dham-Yatra/v5d/ |
| **Version 4 — Follow the road** | https://harshaggarwal18.github.io/Char-Dham-Yatra/v4/ |
| **Version 3 — The scroll journey** | https://harshaggarwal18.github.io/Char-Dham-Yatra/v3/ |

![The final design: Kedarnath temple full screen, the headline over it, and the four chapter tabs](docs/final-desktop.jpg)

The four directions of version 5 (the final design grew out of 5D):

| 5A · Slow film | 5B · Day 1 on the road |
|---|---|
| ![5A: the headline beside a road drawing itself slowly on a relief map](docs/v5a-desktop.jpg) | ![5B: a kilometre count above a taxi on a mountain road](docs/v5b-desktop.jpg) |
| **5C · Milestones** | **5D · Darshan first** |
| ![5C: four milestone stones under the headline](docs/v5c-desktop.jpg) | ![5D: Kedarnath full screen with four chapter tabs](docs/v5d-desktop.jpg) |

> **This is a design prototype for a college UI/UX assignment, not a real business.** The brand, fares, driver profile and messages are samples; distances and times are approximate. The Call and WhatsApp buttons only show a message, and the enquiry form sends nothing.

---

## The final design — Darshan first

The four temples first, full screen, one at a time, each with its legend in one line. Then the road from Haridwar, one day at a time, on the pinned map from version 4. The yatra is chosen the evening before, at Haridwar: "Kal kahan chalein? Where to, tomorrow?"

It is direction 5D, chosen from the four directions below, developed further:

| What 5D lacked | What the final design does |
|---|---|
| The first screen never said what the service is | The lead line reads "ten days **by private taxi** from Haridwar". |
| The heaviest photographs of the four directions (phone speed 94) | Hero photos made from the originals with the grain softened before compression: about half the size (desktop 1,035 → 560 KB, phone 628 → 333 KB). Phone speed 95, desktop 100. |
| The photographs changed on their own with no way to stop them | A **pause button** (WCAG 2.2.2 asks for one on anything that moves for more than five seconds). The photos also wait while the pointer or keyboard focus is on the tabs, and when the page is off screen, then carry on from where they stopped. |
| On phones the temple's legend was hidden | The active temple's one line ("Where Shiva hid as a bull") sits above the tabs. Swipe sideways to change temple. |
| The tabs could fall below the first screen on small phones | The first screen fits down to 375 × 667; on short screens the spacing tightens and the small kicker line is dropped. |
| Tabs only by click | Arrow keys move between temples. |
| Lived in a sub-folder | It is the site's main address; the versions page moved to `/versions/`. |

**Where the eye goes on the first screen:** the temple photograph → the headline over it → the temple's name and one-line legend in the tabs → "Begin at Haridwar". The pause button and "Watch the film" are there for those who look for them.

**Editing the final design:** the files are `index.html`, `css/style.css`, `js/main.js` and `js/data.js` at the root of the repository. They work like version 4's (see "Editing version 4" below). The hero is section 2 of `js/main.js`, and its photographs are in `img/hero/`.

---

## Version 5 — four directions to choose from

The review of version 4 found that the journey, the timeline, the photo transitions and everything after them work, and that the opening screen did not: the car moved too fast, and four yatra cards competed with the headline. Version 3's road-and-car animation was also worth keeping.

So version 5 is **four directions that keep v4 from the journey onwards** and change only the opening, and where you choose your yatra. One of them will be taken forward.

| | The idea | Where the eye goes | Why it should land | The trade-off |
|---|---|---|---|---|
| **[5A · Slow film](v5a/)** | v4's opening with everything removed except one headline and one button. Behind the words the road draws itself slowly (about 30 s for the Char Dham route), waiting at each dham. | Headline → the moving road and its caption ("Day 5 · Gangotri → Guptkashi") → "Begin the journey" | Movement pulls the eye, so only one thing moves, slowly enough to follow. One action on the screen: nothing to weigh up before the first click. | The yatra choice is quiet: a "Your yatra" pill in the header and a text link. |
| **[5B · Day 1 on the road](v5b/)** | v3's road made into the opening. Golu holds the taxi door at Haridwar; scrolling drives Day 1 while the sun crosses the sky; the map takes over at the first night stop, with Day 1 already drawn. | Headline → Golu at the door → the kilometre count, clock and one line about the day → the taxi below | You set the speed, so the car can never feel too fast. Scrolling becomes driving: the yatra is done, not watched. | The opening takes 1.5 screens of scrolling. "Start the drive" plays it for you. |
| **[5C · Milestones](v5c/)** | The four yatras as yellow-topped highway milestones in one fixed row. Tap one and Golu draws that road once, calmly, then stops ("Watch again"). | Headline → the milestones (km and days) → the road drawing → "Begin the Char Dham journey" | The choice becomes part of the scenery instead of four cards fighting the headline, and the road plays once so the screen settles. | It asks for a decision before showing a temple. |
| **[5D · Darshan first](v5d/)** | The temples full screen, one at a time, with chapter tabs. No map, no options. The yatra is chosen the evening before, at Haridwar: "Kal kahan chalein? Where to, tomorrow?" | The photograph → the headline → the tabs and one-line legends → "Begin at Haridwar" | Emotion before logistics: people buy the story first. The choice comes where it comes up naturally in the story. | Heavier photographs (phone speed 94), and the first screen does not mention the taxi. |

**What all four share**

- **The car never rushes.** Every opening moves at an unhurried pace, or at your own scroll.
- **One message and one main button** on the first screen (in 5C the choice is the idea).
- **A yatra switcher on the journey bar** ("Char Dham ▾") in all four. The map, the timeline and the fare follow it. Choosing there jumps to the start of the new journey; choosing in the hero keeps you where you are.

**How to choose.** Show each opening screen on a phone to two or three people (ideally one over 55) for five seconds, then ask: "What does this website offer, and what would you tap?" The fastest, closest answer wins. Directions can be combined, for example 5D's opening with 5B's drive.

**How version 5 is built.** Each `v5x/` folder is a complete copy of version 4 with a different hero (section 2 of `js/main.js` and the end of `css/style.css`), the shared yatra switcher, and the small changes each direction needs:

- 5B gives the journey's first two beats (Haridwar and Day 1) no scroll length, so the map starts at the first night stop.
- 5D replaces the stats on the Haridwar card with the four-way question.
- In 5B and 5D the map and the journey photographs load at low priority, because their openings don't use them.

The folders were generated from v4 by a script kept outside the repository. Each folder can be edited by hand like v4; if you edit one, it is no longer in step with the others.

---

## Version 4 — Follow the road

**The idea:** pick a yatra and the map draws your road. Then scroll to drive it: one day, one place and one message at a time.

### What changed after version 3, and why

| Problem seen in v3 | Change in v4 |
|---|---|
| Too much information on each screen; the eye had nowhere to settle | **One idea per screen.** Each step shows one card with one headline and one action. Longer text (the legends) opens only when asked, in a "Read the legend" dialog. |
| Hard to tell where you are on the journey | **A map that stays put.** The journey section pins a relief map to the screen. Golu's car drives each leg as you scroll, the camera follows it, and a day counter, a kilometre counter and a stop timeline update together. |
| The journey film was hidden behind a small green button | **The hero is the film.** The chosen route draws itself behind the headline in a loop; on phones the camera rides with the car, then pulls back to show the whole route. "Watch the film" is a large, separate button. |
| Sections looked alike, so the trip felt monotonous | **A rhythm.** Drives (light map, small card) alternate with arrivals (full-screen photograph, big place name), so each dham feels like reaching somewhere. |
| One fixed itinerary | **Choose your yatra.** Char Dham, Do Dham, Kedarnath or Badrinath: the hero map, the journey, the timeline and the fare all follow the choice. |

### How it works

| What you see | How it is built |
|---|---|
| **Hero:** four yatra choices; the route draws itself on the map, with Golu's car | `MapView` in `v4/js/main.js` places a 1440 × 900 relief map, the roads (SVG) and pins inside a camera layer moved with `translate3d` and `scale`. The hero loop draws the route over 7 s, holds, then fades and starts again. |
| **Journey:** a pinned map, then full-screen arrivals | The section is a tall scroll area with a `position: sticky` stage. The itinerary is a list of *beats*: a **drive** (0.8 screen of scrolling) draws one leg and moves the car while the camera fits that leg; an **arrival** (1.05 screens) fades in the place's photograph with a slow zoom and its card. |
| **Day, kilometres and timeline** | Each drive beat carries its start and end kilometres; the counter interpolates between them as you scroll. Timeline stops are placed in proportion to their kilometres, and the small car rides along it. |
| **Fare** | Sample per-day ranges × days (plus rest days if "parents over 60" is on) for the chosen car. Too many travellers for a car switches to a bigger one. |
| **Fast on phones** | Phones get the 1440 px map only; photos and Golu poses in the journey load just before you reach them. |

With the *reduce motion* setting on, the hero shows the whole route at once instead of looping, and decorative animations stop; the journey still moves only as you scroll.

### Where Golu appears in v4

| Place | Pose |
|---|---|
| Opening screen (desktop) | Namaste |
| Haridwar, the evening before | With a diya by the Ganga |
| Each dham arrival | His Yamunotri, Gangotri, Kedarnath and Badrinath scenes |
| Home again | Laughing |
| Drive cards | Opening the taxi door, caring, chai, holding the map, umbrella, luggage, sleepy, peaceful (depending on the leg) |
| Tips on arrival cards | Small round avatar |
| Safe hands | Driving |
| Fare | Holding the fare sheet; confirmed after the form |
| Questions | Winking |
| Goodbye | Waving |
| On the map | Golu's car |

### Editing version 4

- **Colours and fonts:** the `:root` block at the top of `v4/css/style.css`.
- **Places, legends, facts and tips:** `const DHAM` in `v4/js/main.js`.
- **Sample fares:** `const VEH` in `v4/js/main.js`.
- **Questions:** `const QA` in `v4/js/main.js`.
- **Itineraries, kilometres, drive notes and Golu's lines:** `v4/js/data.js` (`window.YATRAS`). The map coordinates in the same file (`window.MAP`) are in 1440 × 900 map units.
- **Text in the sections:** directly in `v4/index.html`.

## Version 3 — The scroll journey

A light, inviting theme with all 24 Golu poses. A trip counter and a winding road with Golu's car run as you scroll, followed by four dham chapters (legend, photo and "your day here"), a senior pace planner, sample family updates, a fare calculator and a "before you go" checklist.

It is kept unchanged as the starting point for version 4. Its code is in `v3/`; data you might change there is in `v3/js/main.js` (`VEH`, `KED`, `FAM`, `STOPKM`).

| A road section | A dham chapter | The fare |
|---|---|---|
| ![Road section](docs/v3-road.jpg) | ![Kedarnath chapter](docs/v3-chapter.jpg) | ![Fare calculator](docs/v3-fare.jpg) |

## Design principles across versions

- **Story first, booking always one tap away.** The page answers *why go* before *how*, but "Get fare" stays in the header.
- **Trust through things you can check, not claims.** No made-up review counts. The fare is shown as a range with what is and isn't included; no driving after dark; the driver card lists the checks done; official sources are named (yatra registration on the Uttarakhand portal, helicopters only through IRCTC HeliYatra).
- **Readable for older eyes.** Large type, buttons at least 50 px tall, and every main text/background pair meets WCAG AA contrast.

## What's in the folder

```
index.html        the final design (with css/style.css, js/main.js, js/data.js)
versions/         the versions page with the side-by-side compare
v5a/ … v5d/      version 5, four directions: each a full copy of v4 with its own opening
v4/               version 4: index.html, css/style.css, js/main.js, js/data.js
v3/               version 3: index.html, css/style.css, js/main.js
film.html         the 40-second journey film (shared by every version), with css/film.css and js/film.js
404.html          "This road isn't on the map" page for wrong links
img/photos/       photographs used by v3
img/arrive/       full-screen arrival photographs used by v4 and later (wide and tall crops)
img/hero/         lighter temple photographs for the final design's opening
img/golu/         the 24 Golu poses, plus the car and round avatar
img/map/          relief maps
docs/             screenshots for this README and the versions page
```

There is no build step and no library: plain HTML, CSS and JavaScript.

## Adding another version

1. Copy the chosen folder (for example `v5b/`) to `v6/` and change it.
2. Add a card for it in `versions/index.html` (copy a version 5 `<article>`), and an `<option>` in both compare menus.
3. Commit and push; GitHub Pages publishes it at `/v6/` within a minute or two, and the older versions stay live.

## Run it on your computer

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Quality checks

Lighthouse 12 on a local copy (21 Dec 2026):

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| **Final, phone (simulated slow 4G)** | 95 | 100 | 100 | 100 |
| **Final, desktop** | 100 | 100 | 100 | 100 |
| 5A, phone (simulated slow 4G) | 98 | 100 | 100 | 100 |
| 5B, phone (simulated slow 4G) | 97 | 100 | 100 | 100 |
| 5C, phone (simulated slow 4G) | 99 | 100 | 100 | 100 |
| 5D, phone (simulated slow 4G) | 94 | 100 | 100 | 100 |
| v4, phone (simulated slow 4G) | 98 | 100 | 100 | 100 |
| v4, desktop | 100 | 100 | 100 | 100 |
| v3, phone (simulated slow 4G) | 83 | 100 | 100 | 100 |
| v3, desktop | 99 | 100 | 100 | 100 |

The final design was tested in Chromium at 1440 × 900 and 390 × 844 (63 checks, all passed): the pause button, holding on hover and keyboard focus, arrow keys, swipe, the phone legend line, the lighter photographs, the Haridwar question, the yatra switcher, and every version 4 check. The first screen was also checked at 360 × 740 and 375 × 667, and every link and file on every page was checked after the move.

Each version 5 direction was tested in Chromium at the same two sizes: its own opening (the slow film and the header pill in 5A; the scroll-driven drive, the kilometre count and the hand-over to Day 2 in 5B; the milestones and “Watch again” in 5C; the photo tabs and the Haridwar question in 5D), the yatra switcher, and every version 4 check below. All 177 checks passed, with no script errors and no missing files.

Version 4 was also tested in Chromium at 1440 × 900 and 390 × 844: yatra choice syncing between the hero and the fare, the journey rebuilding per yatra, the day and kilometre counters, the legend dialog, fare changes (car, rest days, travellers and the seat-limit switch), form validation, the film dialog, and no horizontal scrolling.

## Screenshots of version 4

| A drive | An arrival | Phone |
|---|---|---|
| ![Day 1 drive, Haridwar to Barkot](docs/v4-journey-drive.jpg) | ![Arriving at Yamunotri](docs/v4-journey-arrive.jpg) | ![Phone: a drive on the map](docs/v4-phone-journey.jpg) |

## Credits

- **Photographs** from [Wikimedia Commons](https://commons.wikimedia.org), licensed CC BY-SA (see each file's Commons page for its exact licence version). They were cropped and colour-graded for this design.
  - "Ganga aarti of Haridwar" by Swastika Thakur
  - "Devprayag Confluence Oct 2019" by Ashishjalan8
  - "Yamunotri shrine" by AaS
  - "Bhagirathi River at Gangotri" by Asish Das75
  - "Gangotri temple in evening" by schwiki
  - "Kedarnath Temple in Rainy season" by Shivam Kumar 766
  - "Bhim shila, Kedarnath temple" by Rohit Sharma
  - "Badrinath at night" by Heavren
  - "Badrinath Temple in evening" by Asish Das75
  - "Road to Gangotri" by Harisharma.atc
  - "Kedarnath Temple and himalayas" by Manaswrites
- **Relief map** rendered from open elevation data (Terrain Tiles on AWS). The roads and rivers on it are approximate: drawn through the real towns on each day's route, following the valleys, not traced from a road map.
- **Golu** mascot illustrations: AI-generated by the project author.
- **Fonts** from Google Fonts: Fraunces, Inter, Caveat and Tiro Devanagari Hindi.
- **AI use:** designed and built with AI assistance (Claude), as allowed for this assignment.

Altitudes, distances and travel times are approximate. Check them against official sources before relying on them.
