/* ==========================================================================
   Things to explore: the dive chart
   Instead of a wall of text, every trick is a glowing bubble grouped by the
   ocean zone it belongs to. Hover a bubble to read a short note in the pinned
   panel; click or tap it to read the note and launch the trick (the panel's
   "Try it" button does the same).

   TO ADD A FEATURE: add one object to ITEMS below (zone, icon, title, key,
   text, optional action). Nothing else needs touching.
   ========================================================================== */

(() => {
  "use strict";

  const host = document.getElementById("dive");
  if (!host) return;

  const ZONES = [
    { id: "surface", depth: "0 m", name: "Sunlight zone", color: "#58f5c8" },
    { id: "reef", depth: "200 m", name: "Reef", color: "#4cc9f0" },
    { id: "midnight", depth: "1,000 m", name: "Midnight zone", color: "#9d8bff" },
    { id: "abyss", depth: "4,000 m", name: "Abyss", color: "#ff6b9d" },
  ];

  const ICONS = {
    daynight: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/><path d="M17 3v3M15.5 4.5h3"/>',
    drift: '<path d="M2 9c3-3 5 3 8 0s5 3 8 0 3-1 4 0M2 15c3-3 5 3 8 0s5 3 8 0 3-1 4 0"/>',
    depth: '<path d="M12 3v18M8 7h4M8 11h6M8 15h4M8 19h6"/>',
    more: '<path d="m6 8 6 5 6-5M6 14l6 5 6-5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    sonar: '<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.5 4.5a10.6 10.6 0 0 0 0 15M19.5 4.5a10.6 10.6 0 0 1 0 15"/>',
    fish: '<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2Z"/><circle cx="8.5" cy="11" r=".6"/>',
    food: '<circle cx="7" cy="7" r="1.6"/><circle cx="14" cy="9" r="1.6"/><circle cx="10" cy="15" r="1.6"/><circle cx="17" cy="17" r="1.6"/>',
    crew: '<circle cx="12" cy="8" r="4"/><path d="M8.5 7.5h7M9 14c-3 1-4 4-4 7M15 14c3 1 4 4 4 7M10 14l2 7 2-7"/>',
    grow: '<path d="M12 21V9M12 15c-4 0-6-3-6-7 4 0 6 3 6 7ZM12 12c3 0 5-2 5-5-3 0-5 2-5 5Z"/>',
    drip: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    frame: '<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/><circle cx="12" cy="12" r="2.5"/>',
    hook: '<path d="M12 3v10a4.5 4.5 0 1 0 4.5-4.5"/><path d="m14 6.5 2.5 2-2.5 2"/>',
    sub: '<ellipse cx="11" cy="14" rx="8" ry="4.5"/><path d="M8 9.5h6V6h3M19 14h2M3.5 14H2"/><circle cx="14" cy="14" r="1"/>',
    night: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/><path d="M16 4v2M15 5h2M19 9v2M18 10h2"/>',
    whale: '<path d="M2 13c0-3.3 3.2-6 7.5-6 2.6 0 4.7 1 6 2.5L20 6l-.8 5.2c1 .7 1.8 1.7 1.8 2.8 0 2.8-3.6 5-8.5 5C7 19 2 17.2 2 13Z"/><circle cx="7.5" cy="12.8" r=".7"/>',
    shark: '<path d="M3 17c4-1 7-5 9-12 1 5 4 9 9 11-5 2-12 3-18 1Z"/>',
    sound: '<path d="M4 12h0M8 8v8M12 5v14M16 8v8M20 11v2"/>',
    bubbles: '<circle cx="8" cy="15" r="4"/><circle cx="17" cy="9" r="3"/><circle cx="14" cy="19" r="1.8"/><circle cx="6" cy="6" r="1.5"/>',
    dive: '<path d="M12 3v14m0 0 5-5m-5 5-5-5M5 21h14"/>',
    tree: '<path d="M12 3 7 10h3l-4 6h4l-3 4h12l-3-4h4l-4-6h3Z"/><path d="M12 20v2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    bottle: '<path d="M9 3h6M10 3v3c0 1-3 2-3 5v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8c0-3-3-4-3-5V3"/><path d="M9 13h6"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="9" cy="15" r="1"/><circle cx="15" cy="15" r="1"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 11a3 3 0 1 0 0-6M17 14c2.5.5 4 2.6 4 6"/>',
    dolphin: '<path d="M3 15c3 1 6-1 9-5 1.5-2 4-3.5 7-3.5-1 2-1 4-3 6.5-2 2.5-6 4-13 2Z"/><path d="M5 17c-1.5.5-2.5 1.8-2.5 3M3 15l-1-3"/>',
    squid: '<path d="M12 2c-4 0-6 3-6 7 0 2 1 3 2 4M12 2c4 0 6 3 6 7 0 2-1 3-2 4M12 13v8M9 14l-1 7M15 14l1 7M7 12l-3 6M17 12l3 6"/><circle cx="10" cy="8" r=".8"/><circle cx="14" cy="8" r=".8"/>',
  };

  // action: what the "Try it" button does (omit when there is nothing to launch)
  const ITEMS = [
    // ---- sunlight zone -------------------------------------------------
    { zone: "surface", icon: "daynight", title: "Day & night", key: "Toggle", text: "Flip the sun/moon switch. The new light ripples out from it.", action: "theme" },
    { zone: "surface", icon: "drift", title: "Drifting UI", key: "Hover", text: "The navbar, text and cards bob on the current and lean away from your cursor." },
    { zone: "surface", icon: "depth", title: "Depth meter", key: "Scroll", text: "The gauge on the right counts your dive down to the Mariana Trench.", action: "dive" },
    { zone: "surface", icon: "sonar", title: "Sonar search", key: "/", text: "Start typing. Only the matching projects stay, and a sonar ping makes them glow.", action: "sonar" },
    { zone: "surface", icon: "image", title: "Screenshots", key: "Click", text: "Open any card's picture large, then flip through with the arrow keys.", action: "shelf" },
    { zone: "surface", icon: "grid", title: "Grid or list", key: "Filter", text: "Switch the layout, sort the shelf, or filter by tag.", action: "shelf" },
    { zone: "surface", icon: "tree", title: "Christmas theme", key: "Dec 1-Jan 7", text: "In the festive season the sea gets lights, snow, a sunken tree, and Santa hats on divers, dolphins and fish. Tweak it in the console.", action: "console" },
    { zone: "surface", icon: "globe", title: "Hindi and Hinglish", key: "Console", text: "The whole page can switch to Hindi or Hinglish. It is off until you pick it in the console.", action: "console" },
    { zone: "surface", icon: "dice", title: "Shuffle", key: "Random", text: "Sorted by newest by default. Roll the dice to mix every repo into a random order.", action: "shelf" },
    { zone: "surface", icon: "people", title: "Visitor count", key: "Hero", text: "The Visitors tile counts each browser once, then counts up.", action: "top" },
    { zone: "surface", icon: "more", title: "Show more", key: "Click", text: "Float the rest of the shelf into view, or tuck it back away.", action: "shelf" },

    // ---- reef ----------------------------------------------------------
    { zone: "reef", icon: "food", title: "Feed the fish", key: "Click", text: "Click empty water. Food sinks and nearby fish swim over to eat it." },
    { zone: "reef", icon: "bottle", title: "Message in a bottle", key: "Click", text: "A bottle drifts across the water now and then. Click it to read a project spotlight or a tip.", action: "top" },
    { zone: "reef", icon: "dolphin", title: "Dolphin calls", key: "Listen", text: "Near the surface, a dolphin chirps as it swims into view. Switch it off in the console." },
    { zone: "reef", icon: "fish", title: "Spooked fish", key: "Hover", text: "Sweep your cursor through the water and the school scatters." },
    { zone: "reef", icon: "crew", title: "Scuba crew", key: "Watch", text: "Divers patch cards and scrape reef growth off the page." },
    { zone: "reef", icon: "grow", title: "Growing reef", key: "Wait", text: "Lichen, barnacles and seagrass slowly creep over the page until the cleaners scrape them off." },
    { zone: "reef", icon: "drip", title: "Water drips", key: "Click", text: "Every click or tap plays a drip. Switch it off in the music panel." },
    { zone: "reef", icon: "music", title: "Music", key: "Player", text: "Seek, mute, and set separate volumes for music, whales and drips.", action: "music" },

    // ---- midnight zone -------------------------------------------------
    { zone: "midnight", icon: "dive", title: "Dive Console", key: "Wheel", text: "Tap the ship's wheel. Pick Full ocean, Calm cove or Still water, or tune every effect and sound.", action: "console" },
    { zone: "midnight", icon: "eye", title: "Marine Watch", key: "W", text: "The page fades away. Just the ocean and a swaying seabed, with the music still playing.", action: "watch" },
    { zone: "midnight", icon: "frame", title: "Camera frame", key: "Watch", text: "A cinema frame: a diver drops food for the school as you descend.", action: "watch" },
    { zone: "midnight", icon: "hook", title: "Go fishing", key: "Rod", text: "In Marine Watch, cast a line and reel in whatever bites.", action: "watch" },
    { zone: "midnight", icon: "sub", title: "Submarine", key: "S", text: "Lights out. A little sub lights the way with its flashlight.", action: "sub" },
    { zone: "midnight", icon: "night", title: "Night dive", key: "Scroll", text: "In Marine Watch, the deeper you scroll the darker the water gets.", action: "watch" },

    // ---- abyss ---------------------------------------------------------
    { zone: "abyss", icon: "whale", title: "Meet the deep", key: "Scroll", text: "Dolphins, seahorses, turtles, sharks, a whale, lanternfish and an anglerfish join as you scroll.", action: "dive" },
    { zone: "abyss", icon: "shark", title: "Feed the deep", key: "Feed", text: "Catch a fish, drop it deep, and the giants swim over to eat it.", action: "watch" },
    { zone: "abyss", icon: "sound", title: "Whale songs", key: "Listen", text: "Whale calls drift over the music, more often the deeper you go.", action: "dive" },
    { zone: "abyss", icon: "squid", title: "Giant squid", key: "Click", text: "Now and then a tentacle swipes a bubble away. Click its glowing eye if you dare." },
    { zone: "abyss", icon: "bubbles", title: "Bubble storm", key: "Shake", text: "Shake your phone and the whole screen fills with rising bubbles." },
  ];

  const svg = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ----- actions: launch the real feature ------------------------------ */
  const click = (sel) => {
    const el = document.querySelector(sel);
    if (el) el.click();
  };

  const toShelf = () => {
    const el = document.getElementById("projects");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const ACTIONS = {
    theme: () => click("#theme-toggle"),
    music: () => click("#player-open"),
    watch: () => click("[data-watch-toggle]"),
    sub: () => click("#sub-toggle"),
    console: () => click("#settings-btn"),
    shelf: toShelf,
    top: () => window.scrollTo({ top: 0, behavior: "smooth" }),
    dive: () =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" }),
    sonar: () => {
      toShelf();
      setTimeout(() => {
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true }));
      }, 600);
    },
  };

  const LABEL = {
    theme: "Try it",
    music: "Open player",
    watch: "Enter Marine Watch",
    sub: "Dive in the sub",
    shelf: "Go to the shelf",
    dive: "Dive to the bottom",
    sonar: "Try the sonar",
    top: "Back to the top",
    console: "Open the console",
  };

  /* ----- build ---------------------------------------------------------- */
  host.innerHTML = `
    <div class="dive__panel" id="dive-panel" aria-live="polite">
      <span class="dive__picon" id="dive-picon"></span>
      <div class="dive__ptext">
        <div class="dive__pline"><strong id="dive-ptitle"></strong><kbd id="dive-pkey"></kbd></div>
        <p id="dive-pdesc"></p>
      </div>
      <button type="button" class="dive__go" id="dive-go" hidden></button>
    </div>
    ${ZONES.map(
      (z) => `
    <section class="dive__zone" data-zone="${z.id}" style="--z:${z.color}" aria-label="${esc(z.name)}">
      <header class="dive__head"><span class="dive__depth">${z.depth}</span><span class="dive__zname">${esc(z.name)}</span></header>
      <div class="dive__orbs"></div>
      <span class="dive__bubble" style="--x:12%;--s:6px;--t:11s;--d:0s"></span>
      <span class="dive__bubble" style="--x:38%;--s:9px;--t:14s;--d:3s"></span>
      <span class="dive__bubble" style="--x:64%;--s:5px;--t:10s;--d:6s"></span>
      <span class="dive__bubble" style="--x:86%;--s:8px;--t:13s;--d:1.5s"></span>
    </section>`
    ).join("")}`;

  const orbs = [];
  ITEMS.forEach((item, i) => {
    const zoneEl = host.querySelector(`[data-zone="${item.zone}"] .dive__orbs`);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "orb";
    b.style.setProperty("--d", `${(i * 0.37) % 3}s`);
    b.style.setProperty("--i", String(i % 8));
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-controls", "dive-panel");
    b.innerHTML = `<span class="orb__bubble">${svg(item.icon)}</span><span class="orb__label">${esc(item.title)}</span>`;
    // Hover only previews. A click shows the note AND launches the trick.
    b.addEventListener("click", () => {
      if (b.classList.contains("is-marked")) {
        b.dispatchEvent(new CustomEvent("dodge"));
        return;
      }
      select(i);
      const act = ITEMS[i].action;
      if (act && ACTIONS[act]) ACTIONS[act]();
    });
    if (window.matchMedia("(hover: hover)").matches) b.addEventListener("pointerenter", () => select(i, false));
    zoneEl.appendChild(b);
    orbs.push(b);
  });

  const panel = host.querySelector("#dive-panel");
  const pIcon = host.querySelector("#dive-picon");
  const pTitle = host.querySelector("#dive-ptitle");
  const pKey = host.querySelector("#dive-pkey");
  const pDesc = host.querySelector("#dive-pdesc");
  const go = host.querySelector("#dive-go");
  let current = -1;

  function select(i) {
    if (i === current) return;
    current = i;
    const item = ITEMS[i];
    const zone = ZONES.find((z) => z.id === item.zone);

    orbs.forEach((o, n) => {
      const on = n === i;
      o.classList.toggle("is-on", on);
      o.setAttribute("aria-pressed", String(on));
    });

    panel.style.setProperty("--z", zone.color);
    pIcon.innerHTML = svg(item.icon);
    pTitle.textContent = item.title;
    pKey.textContent = item.key;
    pDesc.textContent = item.text;

    if (item.action && ACTIONS[item.action]) {
      go.hidden = false;
      go.textContent = LABEL[item.action] || "Try it";
      go.onclick = ACTIONS[item.action];
    } else {
      go.hidden = true;
      go.onclick = null;
    }

    panel.classList.remove("is-swap");
    void panel.offsetWidth;
    panel.classList.add("is-swap");
  }

  // show a one-off message in the panel without changing the selection
  function flashPanel(title, key, text, icon) {
    current = -1;
    orbs.forEach((o) => {
      o.classList.remove("is-on");
      o.setAttribute("aria-pressed", "false");
    });
    panel.style.setProperty("--z", "#ff6b9d");
    pIcon.innerHTML = svg(icon);
    pTitle.textContent = title;
    pKey.textContent = key;
    pDesc.textContent = text;
    go.hidden = true;
    panel.classList.remove("is-swap");
    void panel.offsetWidth;
    panel.classList.add("is-swap");
  }

  select(0);


  /* ----- the giant squid ------------------------------------------------
     Now and then, while the Abyss band is on screen, a squid slides in from
     the right edge, one long tentacle uncoils across the band and swipes a
     bubble away (it floats back after a few seconds). Click its glowing eye
     while it is out and it lets off an ink cloud that fades the page out and
     back. The tentacle is drawn as a tapered, glowing shape with suckers, so
     it stays crisp at any size. */
  const abyss = host.querySelector('[data-zone="abyss"]');
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (abyss && !reduceMotion.matches) {
    const NS = "http://www.w3.org/2000/svg";
    const BODY_W = 260;
    const BODY_H = 168;
    const BODY_OVERHANG = 80; // how far the body sits past the right edge
    const MOUTH = { x: 62, y: 88 }; // where the long tentacle leaves the head

    const layer = document.createElement("div");
    layer.className = "squid";
    layer.innerHTML = `
      <div class="squid__body" style="width:${BODY_W}px;height:${BODY_H}px">
        <svg viewBox="0 0 ${BODY_W} ${BODY_H}" aria-hidden="true">
          <defs>
            <linearGradient id="sqMantle" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#7d2a68"/><stop offset="1" stop-color="#2a0b2e"/>
            </linearGradient>
            <radialGradient id="sqIris" cx="0.4" cy="0.35" r="0.8">
              <stop offset="0" stop-color="#fff3b0"/><stop offset="0.5" stop-color="#ff9ec4"/><stop offset="1" stop-color="#b3205f"/>
            </radialGradient>
          </defs>
          <g class="squid__shape">
            <!-- fins and mantle (the far end sits past the band edge) -->
            <path d="M150 30 C180 8 230 6 262 34 C236 40 190 46 150 54Z" fill="#5a1d52"/>
            <path d="M150 138 C180 160 230 162 262 134 C236 128 190 122 150 114Z" fill="#5a1d52"/>
            <path d="M104 86 C112 28 196 14 266 48 L266 124 C196 158 112 144 104 86Z" fill="url(#sqMantle)"/>
            <!-- skin spots that glow slowly -->
            <g class="squid__spots" fill="#ff7fb2">
              <circle cx="150" cy="58" r="3.2"/><circle cx="176" cy="48" r="2.6"/><circle cx="204" cy="56" r="3.6"/>
              <circle cx="160" cy="84" r="2.4"/><circle cx="190" cy="82" r="3"/><circle cx="222" cy="78" r="2.4"/>
              <circle cx="154" cy="112" r="3"/><circle cx="182" cy="118" r="2.4"/><circle cx="212" cy="108" r="3.2"/>
            </g>
            <!-- short arms around the mouth -->
            <g fill="none" stroke="#5f2158" stroke-linecap="round">
              <path d="M70 96 C46 104 34 122 24 144" stroke-width="7"/>
              <path d="M76 104 C60 120 56 140 52 160" stroke-width="6"/>
              <path d="M70 72 C44 66 30 52 20 32" stroke-width="7"/>
              <path d="M78 66 C62 50 58 30 54 10" stroke-width="6"/>
              <path d="M82 112 C80 132 90 148 100 162" stroke-width="5"/>
            </g>
            <!-- head -->
            <ellipse cx="100" cy="86" rx="38" ry="34" fill="#4b1745"/>
            <!-- eye -->
            <circle cx="96" cy="78" r="21" fill="#12040f" stroke="#ff9ec4" stroke-width="1.5"/>
            <circle cx="96" cy="78" r="16" fill="url(#sqIris)"/>
            <g class="squid__pupil">
              <ellipse cx="96" cy="78" rx="11" ry="5.5" fill="#0a0208"/>
              <circle cx="90" cy="72" r="3.4" fill="#fff" opacity="0.9"/>
            </g>
          </g>
        </svg>
        <button type="button" class="squid__eye" tabindex="-1" aria-label="Giant squid eye. Click to be inked."></button>
      </div>
      <svg class="squid__arm" aria-hidden="true">
        <defs>
          <linearGradient id="sqSkin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#4b1745"/><stop offset="0.6" stop-color="#8a2a6c"/><stop offset="1" stop-color="#ff8fbd"/>
          </linearGradient>
        </defs>
        <path class="squid__skin" d=""/>
        <path class="squid__edge" d=""/>
        <g class="squid__suckers"></g>
      </svg>`;
    abyss.appendChild(layer);

    const body = layer.querySelector(".squid__body");
    const eye = layer.querySelector(".squid__eye");
    const arm = layer.querySelector(".squid__arm");
    const skin = arm.querySelector(".squid__skin");
    const edge = arm.querySelector(".squid__edge");
    const suckerG = arm.querySelector(".squid__suckers");
    const abyssOrbs = [...abyss.querySelectorAll(".orb")];

    let inView = false;
    let busy = false;
    let timer = 0;
    let curve = null; // sampled centre line of the current tentacle

    new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView && !busy) schedule(4500);
      },
      { threshold: 0.35 }
    ).observe(abyss);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) clearTimeout(timer);
      else if (inView && !busy) schedule(3000);
    });

    function schedule(ms) {
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          if (inView && !document.hidden && !busy && (!window.Settings || window.Settings.get("squid"))) attack();
          else if (inView) schedule(6000);
        },
        ms == null ? 16000 + Math.random() * 12000 : ms
      );
    }

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const ease = (t) => 1 - Math.pow(1 - t, 3);

    // cubic bezier sampling
    function bez(p0, p1, p2, p3, t) {
      const u = 1 - t;
      return {
        x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
        y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
      };
    }

    function sampleCurve(p0, p1, p2, p3, n) {
      const pts = [];
      for (let i = 0; i <= n; i += 1) pts.push(bez(p0, p1, p2, p3, i / n));
      // a small hook at the very tip, like a tentacle club curling
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 4];
      const a = Math.atan2(last.y - prev.y, last.x - prev.x);
      for (let i = 1; i <= 10; i += 1) {
        const k = i / 10;
        const ang = a + k * 2.1;
        const r = 22 * (1 - k * 0.6);
        pts.push({ x: last.x + Math.cos(ang) * r * k, y: last.y + Math.sin(ang) * r * k * (k < 1 ? 1 : 1) });
      }
      return pts;
    }

    /** Draws the tentacle up to `progress` (0..1) as a tapered shape. */
    function drawArm(progress) {
      if (!curve) return;
      const upto = Math.max(2, Math.floor(curve.length * progress));
      const pts = curve.slice(0, upto);
      const left = [];
      const right = [];
      const maxW = 11;
      const minW = 2.2;

      for (let i = 0; i < pts.length; i += 1) {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(pts.length - 1, i + 1)];
        let nx = -(b.y - a.y);
        let ny = b.x - a.x;
        const l = Math.hypot(nx, ny) || 1;
        nx /= l;
        ny /= l;
        const t = i / (pts.length - 1 || 1);
        const w = minW + (maxW - minW) * Math.pow(1 - t, 1.15);
        left.push([pts[i].x + nx * w, pts[i].y + ny * w]);
        right.push([pts[i].x - nx * w, pts[i].y - ny * w]);
      }

      let d = `M ${left[0][0].toFixed(1)} ${left[0][1].toFixed(1)}`;
      for (let i = 1; i < left.length; i += 1) d += ` L ${left[i][0].toFixed(1)} ${left[i][1].toFixed(1)}`;
      for (let i = right.length - 1; i >= 0; i -= 1) d += ` L ${right[i][0].toFixed(1)} ${right[i][1].toFixed(1)}`;
      d += " Z";
      skin.setAttribute("d", d);

      let e = `M ${left[0][0].toFixed(1)} ${left[0][1].toFixed(1)}`;
      for (let i = 1; i < left.length; i += 1) e += ` L ${left[i][0].toFixed(1)} ${left[i][1].toFixed(1)}`;
      edge.setAttribute("d", e);

      // suckers along the underside, smaller toward the tip
      let s = "";
      for (let i = 4; i < pts.length - 3; i += 3) {
        const t = i / (pts.length - 1);
        const r = (1 - t) * 3.6 + 1.1;
        s += `<circle cx="${right[i][0].toFixed(1)}" cy="${right[i][1].toFixed(1)}" r="${r.toFixed(1)}"/>`;
      }
      suckerG.innerHTML = s;
    }

    /* ----- the raid: a warning, a chance to save the bubble ----------------
       The target bubble is marked with a red "!" and the panel says so. Click
       the bubble (or the tentacle itself) before the tip lands and it dodges;
       otherwise it gets swiped. A score tracks both. */
    let raid = null;
    let abort = false;
    let progress = 0;
    let saved = 0;
    let swiped = 0;

    const scoreEl = document.createElement("span");
    scoreEl.className = "dive__score";
    scoreEl.hidden = true;
    const headEl = abyss.querySelector(".dive__head");
    if (headEl) headEl.appendChild(scoreEl);

    function updateScore() {
      scoreEl.hidden = false;
      scoreEl.textContent = `Saved ${saved} · Swiped ${swiped}`;
    }

    function save(message) {
      if (!raid || raid.done || raid.dodged) return;
      raid.dodged = true;
      raid.orb.classList.remove("is-marked");
      raid.orb.classList.add("is-dodge");
      const o = raid.orb;
      setTimeout(() => o.classList.remove("is-dodge"), 900);
      flashPanel("Giant squid", "Saved!", message, "squid");
    }

    // clicking a marked bubble saves it (the bubble's own click handler fires "dodge")
    abyssOrbs.forEach((o) =>
      o.addEventListener("dodge", () => {
        if (raid && raid.orb === o) save("Quick! The bubble hops out of reach.");
      })
    );

    // poking the tentacle itself makes it recoil
    skin.addEventListener("click", () => {
      if (!raid || raid.done) return;
      abort = true;
      save("Ticklish! The squid yanks its tentacle back.");
    });

    // the pupil follows the pointer while the squid is out
    const pupil = body.querySelector(".squid__pupil");
    let lookQueued = false;
    let lx = 0;
    let ly = 0;

    function look() {
      lookQueued = false;
      if (!pupil || !layer.classList.contains("is-out")) return;
      const r = eye.getBoundingClientRect();
      const dx = lx - (r.left + r.width / 2);
      const dy = ly - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 220);
      pupil.setAttribute("transform", `translate(${((dx / d) * 6 * k).toFixed(2)} ${((dy / d) * 4 * k).toFixed(2)})`);
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        lx = e.clientX;
        ly = e.clientY;
        if (!lookQueued) {
          lookQueued = true;
          requestAnimationFrame(look);
        }
      },
      { passive: true }
    );

    function animateProgress(from, to, ms, easing) {
      return new Promise((resolve) => {
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / ms);
          progress = from + (to - from) * easing(k);
          drawArm(progress);
          if ((abort && to > from) || k >= 1) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }

    async function attack() {
      const free = abyssOrbs.filter((o) => !o.classList.contains("is-swiped") && !o.classList.contains("is-back"));
      if (!free.length) return schedule();

      busy = true;
      abort = false;
      const target = free[Math.floor(Math.random() * free.length)];
      raid = { orb: target, dodged: false, done: false };
      const zr = abyss.getBoundingClientRect();
      const tr = target.querySelector(".orb__bubble").getBoundingClientRect();
      const tx = tr.left + tr.width / 2 - zr.left;
      const ty = tr.top + tr.height / 2 - zr.top;

      // place the body so its head sits inside the band, level with the target
      const headY = Math.min(zr.height - 60, Math.max(70, ty + (Math.random() * 90 - 45)));
      const bodyLeft = zr.width + BODY_OVERHANG - BODY_W;
      body.style.left = `${bodyLeft}px`;
      body.style.top = `${headY - MOUTH.y}px`;
      eye.style.left = "74px";
      eye.style.top = "56px";

      const p0 = { x: bodyLeft + MOUTH.x, y: headY };
      const p3 = { x: tx - 38, y: ty };
      const dx = p0.x - p3.x;
      const p1 = { x: p0.x - dx * 0.28, y: p0.y - 110 };
      const p2 = { x: p3.x + dx * 0.34, y: p3.y + 100 };
      curve = sampleCurve(p0, p1, p2, p3, 56);
      arm.setAttribute("viewBox", `0 0 ${zr.width} ${zr.height}`);
      progress = 0.02;
      drawArm(progress);

      // warning: the squid appears and the victim is marked
      layer.classList.add("is-out");
      target.classList.add("is-marked");
      const label = target.querySelector(".orb__label");
      flashPanel("Look out!", "Squid", `It is after "${label ? label.textContent : "a bubble"}". Click that bubble to save it!`, "squid");
      await wait(1500);

      // reach across
      await animateProgress(0.02, 0.86, 1100, ease);
      target.classList.remove("is-marked");

      if (!raid.dodged && !abort) {
        // the swipe: the tip flicks through the bubble
        target.classList.remove("is-on");
        target.classList.add("is-swiped");
        swiped += 1;
        await animateProgress(progress, 1, 260, ease);
        await wait(260);
        flashPanel("Giant squid", "Swiped", "Too slow! It plucked a bubble away. It will float back.", "squid");
      } else {
        if (!abort) {
          // a miss: the tip lashes at empty water
          await animateProgress(progress, Math.min(1, progress + 0.1), 240, ease);
          await wait(220);
        }
        saved += 1;
      }
      updateScore();

      // pull back
      abort = false;
      await animateProgress(progress, 0.02, 900, (k) => k * k);
      drawArm(0);
      layer.classList.remove("is-out");
      raid.done = true;
      await wait(500);

      busy = false;
      schedule();

      // a swiped bubble floats back after a few seconds
      if (target.classList.contains("is-swiped")) {
        await wait(3200);
        target.classList.remove("is-swiped");
        target.classList.add("is-back");
        setTimeout(() => target.classList.remove("is-back"), 800);
      }
    }

    /* ----- ink ---------------------------------------------------------- */
    let inking = false;

    function ink() {
      if (inking) return;
      inking = true;
      layer.classList.remove("is-out");

      const cloud = document.createElement("div");
      cloud.className = "ink";
      cloud.setAttribute("aria-hidden", "true");
      cloud.innerHTML = Array.from({ length: 7 }, (_, i) =>
        `<span style="--x:${(i * 17 + 8) % 100}%;--y:${(i * 29 + 12) % 100}%;--s:${48 + (i * 13) % 34}vmax;--d:${(i % 4) * 0.08}s"></span>`
      ).join("");
      document.body.appendChild(cloud);
      requestAnimationFrame(() => cloud.classList.add("is-on"));

      flashPanel("Giant squid", "Ink!", "You startled it. It vanishes into the dark.", "squid");

      setTimeout(() => {
        cloud.remove();
        inking = false;
      }, 3000);
    }

    eye.addEventListener("click", ink);
  }

  /* ----- rise in as the zone scrolls into view ------------------------ */
  const zones = host.querySelectorAll(".dive__zone");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    zones.forEach((z) => io.observe(z));
  } else {
    zones.forEach((z) => z.classList.add("is-in"));
  }
})();
