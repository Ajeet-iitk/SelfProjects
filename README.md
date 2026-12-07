# Hobby Arcade — a self-updating project shelf

**[Open the live site](https://ajeet-iitk.github.io/SelfProjects/)**

![Ajeet Hobby Arcade: the hero, drifting through a glowing reef](screenshots/website.jpg)

<table>
  <tr>
    <td width="50%"><img src="screenshots/shelf.jpg" alt="The shelf of project cards with search, sort and filter chips"><br><sub><b>The shelf</b> — cards found on GitHub, with search, filters and a Random shuffle.</sub></td>
    <td width="50%"><img src="screenshots/explore.jpg" alt="Things to explore: bubbles grouped by ocean depth"><br><sub><b>Things to explore</b> — a dive chart of hidden tricks, with a giant squid in the Abyss.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/marine-watch.jpg" alt="Marine Watch: the page fades away and only the ocean remains"><br><sub><b>Marine Watch</b> — the interface fades away; fish, divers and the music stay.</sub></td>
  </tr>
</table>


A static portfolio page for GitHub hobby projects, wrapped in an interactive underwater
world. Point it at a GitHub account and it pulls in every relevant public repository
automatically — no per-repo edits needed — while still letting you feature and describe your
favourites by hand.

No framework. No build step. No dependencies. Plain HTML, CSS and JS, ready for GitHub Pages.

---

## The underwater scene

The scene is drawn on two canvases: the main background reef, plus a transparent
foreground layer where two idle cleaners hover, ready to scrape growth off the page.

- **God rays, marine snow and rising bubbles** drifting through the water.
- **Bioluminescent plankton** that drift on the current and scatter away from the pointer,
  plus a soft caustic shimmer near the surface.
- **Schools of fish** across three depth layers, plus jellyfish and the occasional manta ray.
- **Coral, kelp, starfish, urchins, anemones and a sunken ship** along the sea floor.
- **Marine life that joins as you scroll**, each species at its own depth, leaving again when
  you scroll back up:
  - near the surface: dolphins whose whole body ripples as they swim in arcing curves, and shy seahorses;
  - mid-water: sea turtles and sharks;
  - the deep: a whale, glowing anglerfish and schools of lanternfish with rows of light.
  Fish, jellyfish and the larger animals are shaded (dark backs, pale bellies, scales,
  translucent bells), not flat silhouettes.
- **Scuba-diver easter eggs** near the top of the page: a welder patching a floating card, a
  mechanic tightening a drifting gear and a swimmer checking on the fish. Two idle cleaners
  hover at the edges, then swim across the copy to scrape lichen and seagrass off headings,
  buttons, stats and cards. Scroll away from the top and the whole crew kicks upward and
  disappears; in night mode their dive torches switch on.
- **Reef growth** — lichen, barnacles and seagrass slowly colonise the interface. A cleaned
  patch grows back after a minute or two, so the cleaners always have something to do.
- **Marine Watch camera frame** — in Marine Watch the page clears to a plain viewfinder frame
  while one diver drops food for the school. No HUD panel covers the water.
- **Cursor ripples** — moving the pointer leaves expanding rings, and clicking makes a
  bigger splash with a small burst of bubbles.
- **Bubble storms** — shake a phone and the screen fills with rising bubbles to the
  sound of `assets/audio/bubbles.mp3`. The
  sound is trimmed to the moment the bubbles fade, follows the click-sound switch and
  volume in the music panel, and reduced motion keeps only the sound.
- **Creatures that notice the pointer** — small fish scatter, sharks turn and trail your
  cursor, turtles dart away, whales ease toward your depth and an anglerfish leans its lure
  toward you. Clicking startles anything nearby.
- **Two palettes with a water-ripple switch** — the day/night toggle spreads the new light
  from the button like a stone dropped in water, with three rings chasing the wipe. Scrolling
  down deepens the water in both themes.
- **A floating interface** — headings, copy, buttons, stats, chips, tiles and project cards
  bob gently in the current and lean away from the pointer, so the whole page feels
  suspended in water.
- **A fish favicon** (`assets/favicon.svg`, plus a 180 px Apple touch icon) in the same
  glowing deep-teal style.

The scene pauses when the tab is hidden and draws a single static frame when the visitor
prefers reduced motion (ripples, pointer reactions and the floating interface are disabled
in that case).

## Background music

The player lives in the navbar as a compact pill and stays collapsed until you use it. Hover,
focus or click the note button to open a small panel with play/pause, mute, seek and volume.
It closes on Escape, on an outside click, or after a few seconds idle. Volume, mute and
on/off state persist between visits, and the track is `assets/audio/tu-mil-jaaye-king.mp3`.

Music is on by default. Browsers block audible autoplay before the first interaction, so if
the initial attempt is refused the player starts automatically on your first click, tap or
keypress anywhere outside the player controls.

## Marine Watch

Press `W` (or the eye button) to fade the site away and just watch the ocean. The music keeps
playing, the page still scrolls, and the diving crew becomes a documentary unit with a plain
viewfinder frame around the water. If you leave Marine Watch at the surface, the swimmer also
releases food so the school gathers in front of the camera.

On a phone, shaking the device fills the screen with rising bubbles (iOS asks for motion
access on the first clean tap). Shaking works outside Marine Watch too.

In Marine Watch you can also cast a fishing rod, catch fish and feed your catch to the deep-sea
creatures; the water gets darker the further you scroll.

## The shelf

The shelf opens sorted by **Recently updated** (newest push first). The Sort menu also offers
**Featured**, **A → Z** and **Random**. The dice button next to it reshuffles into a new random
order every time you press it. Long shelves fold behind a **Show more** button with a progress bar
(and **Show fewer** to tuck them away again), searching always shows every match, and the filter
chips narrow by type or tag. Typing in the search box keeps only the matching repos on the shelf
(they glow as a sonar ring pings out) and hides the rest.

## Dive Console (settings)

The ship's-wheel button in the navbar opens the Dive Console, a settings panel that rises out of
the deep and darkens from turquoise to black as you read down it. Its contents bob gently like they
are in water. Nearly everything is on by default and each choice is remembered on the device.

- **Presets**: Full ocean, Calm cove and Still water (battery saver).
- **Look**: night/day water, light rays, shimmer, film grain, depth meter, floating interface,
  reef growth, cursor ripples.
- **Life**: fish, jellyfish and manta, deep giants, scuba crew, bubbles and plankton, seaweed,
  reacting to the cursor, click to feed, giant squid raids.
- **Sound**: music, whale songs and click-drip on/off and volume, and the phone bubble storm.
- **Engine**: quality (Auto/High/Low), freeze the scene, keyboard shortcuts, sonar ping, plus
  buttons for Marine Watch and the submarine.

Every effect reads its switch from `window.Settings` (`assets/js/settings.js`). To add a setting,
add a default, one row in `PANEL`, and check `Settings.get("yourKey")` where the effect runs.

## Christmas theme

From **December 1 to January 7** (by the visitor's own clock) the sea turns festive: a string of
twinkling lights across the top, snow drifting through the water, a little Christmas tree with
presents on the seabed, red-and-gold accents with a "Merry Christmas" pill in the hero, and
**Santa hats** on some of the divers, dolphins, turtles, sharks, the whale, seahorses, fish and
jellyfish. Outside the season none of it shows.

The Dive Console has a **Festive** tab to control it: Auto / On / Off (On previews it any time of
year), Santa hats and how many animals wear one, snowfall, twinkle lights, the sunken tree and
gifts, and the festive colours. The drawing is in `assets/js/background.js` (search for
`Christmas theme`), the greeting in `assets/js/xmas.js`.

## Message in a bottle

A glass bottle drifts across the water every minute or so (the first one shortly after the page
opens). Click or tap it and a rolled-up note opens: a random project from the shelf with a "Show
me" button that scrolls to its card and makes it glow (private projects are never picked), or a tip
about the site. A counter remembers how many bottles you have found. It is drawn in
`assets/js/background.js`, the note is `assets/js/bottle.js`, and the "Message bottles" switch in the
Dive Console's Life tab turns it off.

## Hindi and Hinglish

The Dive Console's Engine tab has a **Language** control: English (the default, so the feature is
off until chosen), हिन्दी and Hinglish (Hindi written in the Roman alphabet). The page text is
translated in place from a table in `assets/js/i18n.js`, including content that appears later, and
choosing English restores the original text. Repository names and descriptions come from GitHub and
stay as written. To fix or add a translation, add a row `[english, hindi, hinglish]` to `ROWS`.

## Make it your own

The "Make it your own" section at the bottom of the page walks visitors through copying this
site: fork the repo, set `owner` in `assets/js/projects.js`, switch on GitHub Pages, and allow the
daily sync to write (Settings, Actions, General, Workflow permissions, Read and write). The guide is laid
out like an aquarium: each step is a bubble, the current step sits in the glass, a fish on the sand
shows your progress, and entering your GitHub username once makes every link point at your own
copy. It also explains every permission, in English, Hindi and Hinglish. The section also shows how many forks exist and lists
the forks whose owners filled in the repository's Website field (their opt-in). The numbers come
from `assets/data/community.json`, written by `.github/scripts/find_forks.py` in the daily sync;
the dialog is `assets/js/own.js`.

## Visitor counter

The "Visitors" tile in the hero stats shows how many unique browsers have opened the site. The
first visit from a browser adds one to a public counter (Abacus, `abacus.jasoncameron.dev`, key
`ajeet-iitk-portfolio/visitors`); later visits from the same browser only read it. Local
development and "Do Not Track" visitors are not counted. It counts browsers, not people, and the
counter is public, so treat the number as a friendly estimate. For real analytics (countries,
pages, true unique visitors) add GoatCounter, which is free and cookie-free. The code is in
`assets/js/visitors.js`.

## Things to explore

The "Things to explore" section is a dive chart: glowing bubbles grouped by ocean depth, each with
a one-line note in a pinned panel and a button that launches the real feature. In the Abyss band a
giant squid now and then marks a bubble and swipes at it; click the marked bubble (or the tentacle)
to save it, or the squid's eye for an ink cloud. Add a new trick by adding one entry to `ITEMS` in
`assets/js/explore.js`.

---

## Files

```
portfolio/
├── index.html                  the page
├── .nojekyll                   tells GitHub Pages to serve files as-is
├── assets/
│   ├── css/style.css           all styling
│   ├── audio/                  background track + water effects
│   ├── favicon.svg             fish favicon (also linked from index.html)
│   ├── favicon-180.png         Apple touch icon
│   └── js/
│       ├── projects.js         curated projects + site config
│       ├── app.js              rendering, GitHub discovery, filters, lightbox
│       ├── growth.js           lichen / seagrass growth on the interface
│       ├── background.js       underwater canvas scene, creatures + ripples
│       ├── player.js           navbar music player
│       ├── watch.js            Marine Watch mode, fishing HUD + documentary
│       ├── depth.js            depth meter / ocean zones
│       ├── float.js            floating interface (bob + pointer reactions)
│       ├── burst.js            bubble storm on phone shake
│       ├── explore.js          "Things to explore" dive chart + giant squid
│       ├── settings.js         Dive Console settings panel + the Settings store
│       └── theme.js            reef / deep-sea theme toggle + water ripple
├── thumbnails/                 ← drop screenshots here
│   └── README.md               naming rules
├── tools/
│   └── make-thumbnail.ps1      optional: auto-capture a thumbnail with Chrome
└── README.md                   this file
```

---

## Automatic repository discovery

On load the page requests the account's public repository list, 100 per page, and keeps
paging until GitHub runs out (up to 5 pages / 500 repositories):

```
https://api.github.com/users/<owner>/repos?per_page=100&page=1&sort=updated
```

Every repository that is public, not a fork, not archived and not empty is added to the
shelf automatically (the shelf opens sorted by most recently updated). Curated entries in
`projects.js` are always kept and take priority; their metadata comes from the same list.
The list is cached in `localStorage` for `cacheHours` (12 hours by default), storing only the
handful of fields the cards need so even a large account stays well inside the storage quota.
Paging stops early on a 403/429 rate-limit response and falls back to the cached list.

Discovery deliberately skips:

- forks and archived repositories
- empty repositories (`size: 0`)
- the profile repo (`<owner>/<owner>`), `SelfProjects`, and `.github`
- any name listed in `exclude`

Configure it in `assets/js/projects.js`:

```js
exclude: [],            // e.g. ["old-experiment", "scratch"]
maxAutoProjects: 300,   // safety cap; curated entries always show
```

Thumbnails for discovered repos are lazy-loaded a couple at a time as their cards approach
the viewport, which keeps GitHub's image service from rate-limiting the page. GitHub's
plain auto-generated preview card (the near-white 2:1 image with just the repo name) is
detected and skipped in favour of the generated gradient tile, while real custom social
previews are kept. Cards without a preview fall back to the themed gradient tile.

## Adding or featuring a project

Open `assets/js/projects.js`. Curating is optional now — anything public appears on its own —
but a curated entry lets you control the title, pitch, tags, type, featured order, demo link
and thumbnail. The shortest possible entry is just the repo:

```js
"Ajeet-iitk/MyNewGame",
```

That is enough. The card is built from the repo name, and description, language, stars,
topics and the GitHub Pages URL are pulled from the GitHub API at load time.

To control the copy, use the long form:

```js
{
  repo: "Ajeet-iitk/MyNewGame",     // required: "owner/repo" or a full github.com URL
  title: "My New Game",             // optional
  blurb: "One or two lines of pitch.", // optional — falls back to GitHub's description
  tags: ["three.js", "arcade"],     // optional — used by the tag filters
  type: "game",                     // game | web | app | experiment
  featured: true,                   // optional — pins the card to the front
  demo: "https://...",              // optional — otherwise auto-detected
  thumb: "thumbnails/custom.jpg",   // optional — otherwise auto-detected
  year: 2026,                       // optional
  skipOg: false                     // optional — set true to skip GitHub's preview image
}
```

Everything is optional except `repo`. Order in the file does not matter: sorting is done at runtime.

### How the live "Play" link is found

1. `demo` in `projects.js`, if set.
2. The repo's **Homepage** field on GitHub.
3. If the repo has **GitHub Pages** enabled, `https://<owner>.github.io/<repo>/`.

If none of those exist, the card simply shows **Code** only — nothing breaks.

> **Single-file games:** GitHub Pages serves `index.html` at the repo root. If your game is
> `my-game.html`, either rename it to `index.html`, or add a tiny `index.html` that redirects:
>
> ```html
> <meta http-equiv="refresh" content="0; url=my-game.html">
> ```

---

## Thumbnails

Each project repository should keep a shot of its live site at
`screenshots/website.jpg`. The shelf finds it automatically, straight from GitHub — no
copying files here and no code changes:

```
<repo>/screenshots/website.jpg      ← preferred, 1000 × 625 works well
<repo>/screenshots/website.png
<repo>/screenshots/gameplay.jpg     ← used when there is no website shot
<repo>/assets/img/preview.jpg       ← legacy location, also checked
```

To override that, or for a repo without a screenshot folder, drop a file in `thumbnails/`.
Naming is automatic:

```
thumbnails/indian-parliament.jpg     ← kebab-case of the repo name  (preferred)
thumbnails/IndianParliament.jpg      ← exact repo name also works
thumbnails/indianparliament.jpg      ← lower-case repo name also works
```

Supported: `.jpg` (smallest, preferred), `.png`, `.webp`, `.gif`.

**Recommended:** 1280 × 800 px (16:10), JPG quality ~85, under 250 KB. The card shows a
16:10 crop anchored to the top, and clicking opens the full image in a lightbox.

If no file is found, the card tries GitHub's generated repo preview, then falls back to a
gradient tile with the project's initials. So a missing screenshot never looks broken.

### Auto-capture a thumbnail

`tools/make-thumbnail.ps1` drives headless Chrome. Requires Chrome or Edge installed:

```powershell
# from the portfolio folder
powershell -ExecutionPolicy Bypass -File tools/make-thumbnail.ps1 `
  -Url "https://ajeet-iitk.github.io/MyNewGame/" -Name "my-new-game"
```

It writes `thumbnails/my-new-game.jpg` at 1280 × 800. For a local file:

```powershell
powershell -ExecutionPolicy Bypass -File tools/make-thumbnail.ps1 `
  -Url "file:///C:/path/to/game.html" -Name "my-new-game"
```

---

## Run it locally

Just double-click `index.html` — it works from `file://` because the project list is a
plain JS file, not a `fetch()`ed JSON file.

Or serve it, which matches GitHub Pages more closely:

```powershell
python -m http.server 8080
# then open http://localhost:8080
```

The GitHub API needs an internet connection. Without it, the curated cards still render from
`projects.js`; automatic discovery simply waits for the next online visit.

---

## Deploy to GitHub Pages

### Option A — user site (`https://ajeet-iitk.github.io/`)

1. Create a repo named exactly **`Ajeet-iitk.github.io`**.
2. Copy the *contents* of this `portfolio/` folder to the repo root.
3. `git add . && git commit -m "Add portfolio" && git push`
4. Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, Folder: `/ (root)`.

### Option B — project site (`https://ajeet-iitk.github.io/portfolio/`)

Same steps with any repo name (e.g. `portfolio`). All paths in the site are relative, so it
works from a subfolder without changes.

First deploy can take a minute. A `.nojekyll` file is included to stop Jekyll from
processing the folder.

---

## Notes

- **API rate limit:** anonymous GitHub API calls are limited to 60 per hour per visitor IP.
  Discovery uses the paginated list endpoint (100 repositories per request, cached for 12
  hours), not one request per repository, so the limit is rarely a concern. Curated metadata
  is filled from that same list.
- **Caching:** the repository list and thumbnails are cached in `localStorage` / the browser
  respectively; screenshot files are served as normal static assets.
- **Accessibility:** keyboard navigable, visible focus rings, skip link, lightbox supports
  `Esc` / `←` / `→`, and all motion respects `prefers-reduced-motion`.
- **Search shortcut:** press `/` anywhere to focus the search box.
- **Filters:** category chips plus the 12 most common tags are generated automatically from
  the curated and discovered repos — no configuration needed.
- **No analytics, no trackers, no cookies.**

## Customising the look

Colours, spacing and type live in `:root` at the top of `assets/css/style.css`:

```css
--mint: #58f5c8;    /* primary accent */
--violet: #8b7cff;  /* gradient mid-point */
--pink: #ff6b9d;    /* gradient end */
--bg:   #04121a;    /* deep-sea page background */
```

Card accents cycle through `ACCENTS` in `assets/js/app.js`. The reef palettes (fish, coral,
wreck, ripples, deep-sea creatures, plankton, anemones) live in `PALETTES` at the top of
`assets/js/background.js`. The scroll depths at which each deep-sea species appears are set in
`DEEP_SPAWN_AT`, just below `makeBubble`. The floating interface is tuned with `GROUPS`
(amplitude, rotation, pointer push and radius) at the top of `assets/js/float.js`. The hero
copy is plain HTML in `index.html`.
