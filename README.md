# Char Dham Yatra — the yatra, told as you scroll

A UI/UX design prototype for a private-taxi Char Dham yatra from Haridwar. The page tells the journey as a story: scrolling down the page *is* the trip, from the evening aarti at Har Ki Pauri, over 1,245 km of mountain road and four dhams, and home again. Golu, a Garhwali guide, travels with you the whole way.

**Live site:** https://harshaggarwal18.github.io/Char-Dham-Yatra/

![Desktop: the opening screen](docs/desktop-hero.jpg)

> **This is a design prototype for a college UI/UX assignment, not a real business.** The brand, fares, driver profile and phone numbers are samples. The Call and WhatsApp buttons only show a message, and the enquiry form sends nothing.

---

## The design idea

**Who it is for.** Mostly sons and daughters booking a Char Dham yatra for parents over 60, often on a phone, often comparing several taxi operators. Their questions are practical (*how much, in total? is it safe? will my parents manage the walks? will I hear from them?*), but the reason anyone makes this journey is not.

**Story first, then the trip.** The page first answers *why go*: each dham opens with its legend. Only after that does it answer *how*: the road day by day, the pace for parents and the fare. The booking path is never more than one tap away, though: the fixed bar on phones and the "Get exact fare" buttons let anyone skip the story.

**Trust through things you can check, not claims.** No made-up review counts or "10,000+ happy pilgrims". Instead:
- The fare is shown as a range, with what is and isn't included written out, before any token is paid.
- "Never after dark": the itinerary is planned so no drive runs past sunset.
- The driver card lists the documents that were checked (licence, police verification, permit, Green Card).
- Official sources are named: yatra registration on the Uttarakhand portal, helicopters only through IRCTC HeliYatra.

**Light, warm and readable.** Cream paper, deep green and rust; large type and 52–60 px buttons for older eyes. Every main text/background pair meets WCAG AA contrast.

## How the scroll journey works

| What you see | How it works |
|---|---|
| **Trip counter** in the bar under the header ("Day 3 · 262 km · Barkot → Uttarkashi"), with a gold taxi moving along the route | Every story section has a `data-od="day|km from|km to|label"` attribute. On scroll, `js/main.js` finds the section at 45% of the screen height and interpolates the kilometres through it. |
| **Five road sections** between the dhams, where Golu's car drives along a winding road past km stones | The road is an SVG drawn by `buildRoad()` to fit the screen. The car follows the path with `getPointAtLength()` and tilts with the road; how far it has driven comes from how far the section has scrolled. |
| **Four dham chapters** (Yamunotri, Gangotri, Kedarnath, Badrinath) | Legend with a drop cap, a photo with a "memory" card, Golu in that dham's scene, then "Your day here": day, altitude, the walk and one tip. |
| **Mountains and photos that move slightly slower than the page** | Light parallax on layers and on images marked `data-par`. |
| **The 40-second journey film** ("Watch the journey") | `film.html` animates the route on a relief map, day by day. |

Everything respects the *reduce motion* setting: with it on, nothing animates.

## Where Golu appears (all 24 poses)

| Section | Pose |
|---|---|
| Opening screen | Namaste |
| Prologue, Har Ki Pauri | With a diya by the Ganga |
| The map | On the mountain road |
| Day 1, Haridwar → Barkot | Opening the taxi door |
| Day 3, Barkot → Uttarkashi | Carrying chai |
| Day 5, Uttarkashi → Guptkashi | Under an umbrella in the rain |
| Day 8, Guptkashi → Badrinath | Sleepy |
| Days 9–10, the way home | Peaceful |
| Each dham chapter | His Yamunotri, Gangotri, Kedarnath and Badrinath scenes |
| Home again | Laughing; "wow" above the moments |
| Now, plan yours | Holding the route map |
| Senior Yatra | Caring |
| For families | On the phone |
| Taxi fares | Waving with the taxi; holding the fare sheet; confirmed after the form |
| Who drives you | Driving |
| Before you go | With luggage |
| Questions | Winking |
| Goodbye | Waving |
| Small round avatar | Next to every tip |
| The film | Namaste |

## What's in the folder

```
index.html        the page (sections are marked with <!-- ===== name ===== --> comments)
film.html         the journey film, opened in a dialog from the page
404.html          "This road isn't on the map" page for wrong links
css/style.css     all page styles; colours and fonts are custom properties in :root
css/film.css      film styles
js/main.js        menu, scroll journey, map, fare calculator, tabs, form, checklist
js/film.js        film animation and its route data
img/photos/       photographs (WebP)
img/golu/         the 24 Golu poses, plus the car and round avatar
img/map/          relief maps (a smaller copy is used on phones)
docs/             screenshots for this README
```

There is no build step and no library: plain HTML, CSS and JavaScript.

## Run it on your computer

Open `index.html` in a browser, or serve the folder so the film and paths behave exactly as online:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Things you might want to change

- **Colours and fonts:** the `:root` block at the top of `css/style.css` (`--cream`, `--deep`, `--rust`, `--wa`, …).
- **Sample fares:** `const VEH` in `js/main.js` (per-day range and seats for each car).
- **Kedarnath options text:** `const KED` in `js/main.js`.
- **Family update tabs:** `const FAM` in `js/main.js`.
- **Kilometres per stop for the trip counter:** `const STOPKM` in `js/main.js`, and the `data-od` attributes in `index.html`.
- **Text:** directly in `index.html`; search for the section name, e.g. `kedarnath`.
- **Icons:** one shared set at the top of `<body>`; use one with `<svg class="ico"><use href="#i-pin"/></svg>`.

## Putting it online with GitHub Pages

1. In this repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. After a minute or two the site is live at https://harshaggarwal18.github.io/Char-Dham-Yatra/.

## Quality checks

Measured with Lighthouse 12 on a local copy (21 Dec 2026):

| | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Phone (simulated slow 4G) | 83 | 100 | 100 | 100 |
| Desktop | 99 | 100 | 100 | 100 |

Also tested in Chromium at 1440 px, 820 px and 390 px widths: fare calculator, seat-limit switch, form validation, tabs, checklist memory, menu, film and the scroll-driven car and trip counter.

## Screenshots

| A road section | A dham chapter | The fare |
|---|---|---|
| ![Road section](docs/desktop-road.jpg) | ![Kedarnath chapter](docs/desktop-chapter.jpg) | ![Fare calculator](docs/desktop-fare.jpg) |

![Phone screens](docs/phone.jpg)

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
- **Relief map** rendered from open elevation data.
- **Golu** mascot illustrations: AI-generated by the project author.
- **Fonts** from Google Fonts: Fraunces, Inter, Caveat and Tiro Devanagari Hindi.
- **AI use:** designed and built with AI assistance (Claude), as allowed for this assignment.

Altitudes, distances and travel times are approximate. Check them against official sources before relying on them.
