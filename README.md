# Char Dham Yatra — website design versions

A UI/UX design project: a website for a private-taxi Char Dham yatra from Haridwar, for families (often sons and daughters booking for parents over 60). Every version stays live in its own folder, so the design can be compared side by side and its changes explained.

| | Link |
|---|---|
| **All versions and side-by-side compare** | https://harshaggarwal18.github.io/Char-Dham-Yatra/ |
| **Version 4 — Follow the road** (latest) | https://harshaggarwal18.github.io/Char-Dham-Yatra/v4/ |
| **Version 3 — The scroll journey** | https://harshaggarwal18.github.io/Char-Dham-Yatra/v3/ |

![Version 4: the chosen route draws itself on a relief map beside the yatra choices](docs/v4-desktop.jpg)

> **This is a design prototype for a college UI/UX assignment, not a real business.** The brand, fares, driver profile and messages are samples; distances and times are approximate. The Call and WhatsApp buttons only show a message, and the enquiry form sends nothing.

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
index.html        versions page with the side-by-side compare
v4/               version 4: index.html, css/style.css, js/main.js, js/data.js
v3/               version 3: index.html, css/style.css, js/main.js
film.html         the 40-second journey film (shared by both versions), with css/film.css and js/film.js
404.html          "This road isn't on the map" page for wrong links
img/photos/       photographs used by v3
img/arrive/       full-screen arrival photographs used by v4 (wide and tall crops)
img/golu/         the 24 Golu poses, plus the car and round avatar
img/map/          relief maps
docs/             screenshots for this README and the versions page
```

There is no build step and no library: plain HTML, CSS and JavaScript.

## Adding another version

1. Copy `v4/` to `v5/` and change it.
2. Add a card for it in the root `index.html` (copy the version 4 `<article>`), and an `<option>` in both compare menus.
3. Commit and push; GitHub Pages publishes it at `/v5/` within a minute or two, and the older versions stay live.

## Run it on your computer

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Quality checks

Lighthouse 12 on a local copy (21 Dec 2026):

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| v4, phone (simulated slow 4G) | 98 | 100 | 100 | 100 |
| v4, desktop | 100 | 100 | 100 | 100 |
| v3, phone (simulated slow 4G) | 83 | 100 | 100 | 100 |
| v3, desktop | 99 | 100 | 100 | 100 |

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
