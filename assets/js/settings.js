/* ==========================================================================
   Dive Console: the site's settings
   A small store (window.Settings) that every effect on the page can read,
   plus the control panel opened from the ship's-wheel button in the navbar.
   Nearly everything is on by default. Choices are remembered between visits.

   TO ADD A SETTING: add a default below, add one row to PANEL, and check
   Settings.get("yourKey") where the effect runs.
   ========================================================================== */

(() => {
  "use strict";

  const KEY = "hobby-arcade:settings:v1";

  const DEFAULTS = {
    // look
    grain: true,
    rays: true,
    caustics: true,
    ripples: true,
    depth: true,
    float: true,
    growth: true,
    // life
    fish: true,
    jellies: true,
    deep: true,
    divers: true,
    torch: "warm",
    // festive (Christmas) theme: Dec 1 to Jan 7 in "auto"
    xmas: "auto",
    xmasHats: true,
    xmasShare: 0.5,
    xmasSnow: true,
    xmasLights: true,
    xmasTree: true,
    xmasTint: true,
    particles: true,
    kelp: true,
    bottle: true,
    pointer: true,
    feed: true,
    squid: true,
    // sound / phone
    storm: true,
    dolphin: true,
    // engine
    quality: "auto",
    animate: true,
    keys: true,
    sonar: true,
    lang: "en", // "en" (off), "hi" or "hinglish"
  };

  const PRESETS = {
    full: { label: "Full ocean", hint: "Everything on", values: {} },
    calm: {
      label: "Calm cove",
      hint: "Gentle and quiet",
      values: { xmasShare: 0.25, ripples: false, float: false, growth: false, deep: false, divers: false, pointer: false, squid: false, storm: false, grain: false },
    },
    still: {
      label: "Still water",
      hint: "Light on battery",
      values: {
        xmasSnow: false, xmasLights: false, xmasShare: 0,
        ripples: false, float: false, growth: false, rays: false, caustics: false, grain: false,
        deep: false, divers: false, jellies: false, particles: false, pointer: false, squid: false,
        storm: false, quality: "low",
      },
    },
  };

  /* ----- the store ------------------------------------------------------ */
  let state = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    for (const k of Object.keys(DEFAULTS)) if (k in saved && typeof saved[k] === typeof DEFAULTS[k]) state[k] = saved[k];
  } catch {
    /* private mode */
  }

  // Dec 1 to Jan 7, by the visitor's own clock
  const inSeason = (() => {
    const d = new Date();
    return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 7);
  })();

  const listeners = new Map();
  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  };

  const root = document.documentElement;
  function applyDom() {
    // purely visual switches are handled by CSS through these attributes
    for (const k of ["grain", "depth", "growth", "float"]) root.setAttribute(`data-fx-${k}`, state[k] ? "on" : "off");
    root.setAttribute("data-fx-animate", state.animate ? "on" : "off");
    const xm = state.xmas === "on" || (state.xmas === "auto" && inSeason);
    root.setAttribute("data-xmas", xm ? "on" : "off");
    root.setAttribute("data-xmas-tint", xm && state.xmasTint ? "on" : "off");
  }

  const Settings = {
    defaults: DEFAULTS,
    get: (k) => state[k],
    set(k, v) {
      if (!(k in DEFAULTS) || state[k] === v) return;
      state[k] = v;
      persist();
      applyDom();
      (listeners.get(k) || []).forEach((fn) => fn(v));
      (listeners.get("*") || []).forEach((fn) => fn(k, v));
    },
    inSeason,
    /** True while the Christmas theme is showing (in season, or switched on by hand). */
    xmasActive: () => state.xmas === "on" || (state.xmas === "auto" && inSeason),
    on(k, fn) {
      if (!listeners.has(k)) listeners.set(k, []);
      listeners.get(k).push(fn);
    },
    reset() {
      for (const [k, v] of Object.entries(DEFAULTS)) Settings.set(k, v);
    },
    preset(name) {
      const p = PRESETS[name];
      if (!p) return;
      for (const [k, v] of Object.entries(DEFAULTS)) Settings.set(k, k in p.values ? p.values[k] : v);
    },
    currentPreset() {
      for (const [name, p] of Object.entries(PRESETS)) {
        if (Object.entries(DEFAULTS).every(([k, v]) => state[k] === (k in p.values ? p.values[k] : v))) return name;
      }
      return "";
    },
  };
  window.Settings = Settings;

  // The translation table is ~38 KB and most visitors never use it, so it is
  // fetched only when a language other than English is chosen (or remembered).
  function loadI18n() {
    if (window.I18N || document.getElementById("i18n-js")) return;
    const s = document.createElement("script");
    s.id = "i18n-js";
    s.src = "assets/js/i18n.js";
    document.head.appendChild(s);
  }
  if (state.lang !== "en") loadI18n();
  Settings.on("lang", (v) => {
    if (v !== "en") loadI18n();
  });
  applyDom();

  /* ----- the panel -------------------------------------------------------- */
  const ICON = {
    wheel: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
    rays: '<path d="M12 3v6M5 5l4 5M19 5l-4 5M3 12h5M16 12h5"/>',
    wave: '<path d="M2 9c3-3 5 3 8 0s5 3 8 0 3-1 4 0M2 15c3-3 5 3 8 0s5 3 8 0 3-1 4 0"/>',
    grain: '<circle cx="6" cy="6" r="1"/><circle cx="12" cy="9" r="1"/><circle cx="18" cy="6" r="1"/><circle cx="8" cy="14" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="11" cy="19" r="1"/><circle cx="19" cy="12" r="1"/>',
    depth: '<path d="M12 3v18M8 7h4M8 11h6M8 15h4M8 19h6"/>',
    float: '<path d="M4 12c2-5 6-5 8 0s6 5 8 0"/><path d="M4 18h16" />',
    reef: '<path d="M12 21V9M12 15c-4 0-6-3-6-7 4 0 6 3 6 7ZM12 12c3 0 5-2 5-5-3 0-5 2-5 5Z"/>',
    ripple: '<circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/>',
    fish: '<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2Z"/>',
    jelly: '<path d="M5 12a7 7 0 0 1 14 0Z"/><path d="M8 12v7M12 12v9M16 12v7"/>',
    whale: '<path d="M2 13c0-3.3 3.2-6 7.5-6 2.6 0 4.7 1 6 2.5L20 6l-.8 5.2c1 .7 1.8 1.7 1.8 2.8 0 2.8-3.6 5-8.5 5C7 19 2 17.2 2 13Z"/>',
    diver: '<circle cx="12" cy="8" r="4"/><path d="M8.5 7.5h7M9 14c-3 1-4 4-4 7M15 14c3 1 4 4 4 7"/>',
    bubbles: '<circle cx="8" cy="15" r="4"/><circle cx="17" cy="9" r="3"/><circle cx="14" cy="19" r="1.8"/>',
    kelp: '<path d="M9 21c-3-4 3-6 0-10s3-6 0-9M16 21c-3-4 3-6 0-10"/>',
    cursor: '<path d="m5 3 14 7-6 2-2 6Z"/>',
    food: '<circle cx="7" cy="7" r="1.6"/><circle cx="14" cy="9" r="1.6"/><circle cx="10" cy="15" r="1.6"/><circle cx="17" cy="17" r="1.6"/>',
    squid: '<path d="M12 2c-4 0-6 3-6 7 0 2 1 3 2 4M12 2c4 0 6 3 6 7 0 2-1 3-2 4M12 13v8M9 14l-1 7M15 14l1 7"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    drip: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-6"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    key: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',
    sonar: '<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    sub: '<ellipse cx="11" cy="14" rx="8" ry="4.5"/><path d="M8 9.5h6V6h3M19 14h2M3.5 14H2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    tree: '<path d="M12 3 7 10h3l-4 6h4l-3 4h12l-3-4h4l-4-6h3Z"/><path d="M12 20v2"/>',
    hat: '<path d="M5 17c1-8 6-12 12-12-1 3-1 6-1 12"/><path d="M4 17h14v3H4Z"/><circle cx="18.5" cy="5.5" r="1.8"/>',
    snow: '<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
  };

  const svg = (n) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;

  const $ = (sel, r = document) => r.querySelector(sel);

  // Each row: a setting switch, or a proxy for a control that already exists.
  const PANEL = [
    {
      id: "look", name: "Look", depth: "0 m",
      rows: [
        { type: "proxy-switch", icon: "moon", label: "Night water", hint: "Deep-sea night or sunlit shallows", target: "#theme-toggle", attr: "theme" },
        { key: "rays", icon: "rays", label: "Light rays", hint: "Sunbeams from the surface" },
        { key: "caustics", icon: "wave", label: "Water shimmer", hint: "Dancing light near the top" },
        { key: "grain", icon: "grain", label: "Film grain", hint: "A fine texture over the water" },
        { key: "depth", icon: "depth", label: "Depth meter", hint: "The gauge on the right edge" },
        { key: "float", icon: "float", label: "Floating interface", hint: "Text and cards bob in the current" },
        { key: "growth", icon: "reef", label: "Reef growth", hint: "Lichen and seagrass on the page" },
        { key: "ripples", icon: "ripple", label: "Cursor ripples", hint: "Rings where you move or click" },
      ],
    },
    {
      id: "life", name: "Life", depth: "30 m",
      rows: [
        { key: "fish", icon: "fish", label: "Fish", hint: "Schools drifting through" },
        { key: "jellies", icon: "jelly", label: "Jellyfish and manta", hint: "Slow, glowing drifters" },
        { key: "deep", icon: "whale", label: "Deep giants", hint: "Turtles, sharks, a whale, an angler" },
        { key: "divers", icon: "diver", label: "Scuba crew", hint: "Divers working near the top" },
        { type: "swatches", key: "torch", icon: "rays", label: "Torch light", hint: "The colour of the divers' beams (night water)" },
        { key: "particles", icon: "bubbles", label: "Bubbles and plankton", hint: "Specks of life in the water" },
        { key: "kelp", icon: "kelp", label: "Seaweed", hint: "Kelp swaying on the seabed" },
        { key: "bottle", icon: "drip", label: "Message bottles", hint: "A bottle drifts by with a note inside" },
        { key: "pointer", icon: "cursor", label: "React to cursor", hint: "Creatures notice the pointer" },
        { key: "feed", icon: "food", label: "Click to feed", hint: "Click empty water to drop food" },
        { key: "squid", icon: "squid", label: "Giant squid raids", hint: "In Things to explore" },
      ],
    },
    {
      id: "festive", name: "Festive", depth: "Dec",
      rows: [
        { type: "seg", key: "xmas", icon: "tree", label: "Christmas theme", hint: "Auto shows it from Dec 1 to Jan 7", options: [["auto", "Auto"], ["on", "On"], ["off", "Off"]] },
        { key: "xmasHats", icon: "hat", label: "Santa hats", hint: "Divers, dolphins and fish wear them" },
        { type: "range", key: "xmasShare", icon: "hat", label: "Who wears one" },
        { key: "xmasSnow", icon: "snow", label: "Snowfall", hint: "Flakes drifting down through the water" },
        { key: "xmasLights", icon: "bulb", label: "Twinkle lights", hint: "A string of lights across the top" },
        { key: "xmasTree", icon: "tree", label: "Sunken tree and gifts", hint: "On the seabed" },
        { key: "xmasTint", icon: "star", label: "Festive colours", hint: "Red and gold accents and a greeting" },
      ],
    },
    {
      id: "sound", name: "Sound", depth: "90 m",
      rows: [
        { type: "proxy-switch", icon: "music", label: "Music playing", hint: "The background soundtrack", target: "#player-toggle", attr: "pressed" },
        { type: "proxy-range", icon: "music", label: "Music volume", target: "#player-volume" },
        { type: "proxy-switch", icon: "whale", label: "Whale songs", hint: "Calls from the deep", target: "#whale-toggle", attr: "pressed" },
        { type: "proxy-range", icon: "whale", label: "Whale volume", target: "#whale-volume" },
        { type: "proxy-switch", icon: "drip", label: "Click sound", hint: "A water drip on each click", target: "#drip-toggle", attr: "pressed" },
        { type: "proxy-range", icon: "drip", label: "Click volume", target: "#drip-volume" },
        { key: "dolphin", icon: "fish", label: "Dolphin calls", hint: "A chirp when a dolphin swims by" },
        { key: "storm", icon: "phone", label: "Bubble storm", hint: "Shake your phone for bubbles" },
      ],
    },
    {
      id: "engine", name: "Engine", depth: "200 m",
      rows: [
        { type: "quality", icon: "gauge", label: "Quality", hint: "Auto adapts to your device" },
        { key: "animate", icon: "pause", label: "Animate the scene", hint: "Off freezes the water" },
        { key: "keys", icon: "key", label: "Keyboard shortcuts", hint: "W watch, S submarine" },
        { key: "sonar", icon: "sonar", label: "Sonar ping", hint: "A ring when you search" },
        { type: "seg", key: "lang", icon: "globe", label: "Language", hint: "Hindi or Hinglish for the page text (off by default)", options: [["en", "English"], ["hi", "हिन्दी"], ["hinglish", "Hinglish"]] },
        { type: "actions" },
      ],
    },
  ];

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "settings-btn";
  btn.id = "settings-btn";
  btn.setAttribute("aria-label", "Open the Dive Console (settings)");
  btn.setAttribute("aria-expanded", "false");
  btn.title = "Dive Console: settings";
  btn.innerHTML = svg("wheel");
  const nav = $(".nav");
  const player = $("#player");
  if (nav) nav.insertBefore(btn, player || null);
  else document.body.appendChild(btn);

  const modal = document.createElement("div");
  modal.className = "console";
  modal.id = "console";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="console__scrim" data-close></div>
    <aside class="console__panel" role="dialog" aria-modal="true" aria-labelledby="console-title">
      <div class="console__bubbles" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <header class="console__head">
        <svg class="console__waves" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 22 C40 8 80 36 120 22 S200 8 240 22 S320 36 360 22 S400 8 440 22 V40 H0Z"/>
        </svg>
        <div class="console__title">
          <span class="console__wheel">${svg("wheel")}</span>
          <div>
            <h2 id="console-title">Dive Console</h2>
            <p>Tune your ocean</p>
          </div>
        </div>
        <button type="button" class="console__x" data-close aria-label="Close settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <div class="console__presets" role="group" aria-label="Presets">
        ${Object.entries(PRESETS)
          .map(([id, p]) => `<button type="button" class="preset" data-preset="${id}"><b>${p.label}</b><small>${p.hint}</small></button>`)
          .join("")}
      </div>
      <nav class="console__tabs" role="tablist" aria-label="Settings sections">
        ${PANEL.map(
          (t, i) => `<button type="button" role="tab" class="ctab${i === 0 ? " is-on" : ""}" id="tab-${t.id}" data-tab="${t.id}" aria-selected="${i === 0}" aria-controls="sec-${t.id}"><span>${t.name}</span><small>${t.depth}</small></button>`
        ).join("")}
      </nav>
      <div class="console__body"></div>
      <footer class="console__foot">
        <button type="button" class="console__reset" id="console-reset">Reset to defaults</button>
        <span>Saved on this device</span>
      </footer>
    </aside>`;
  document.body.appendChild(modal);

  const bodyEl = $(".console__body", modal);

  const switchRow = ({ icon, label, hint }, attrs = "") => `
    <label class="crow">
      <span class="crow__ico">${svg(icon)}</span>
      <span class="crow__txt"><b>${label}</b>${hint ? `<small>${hint}</small>` : ""}</span>
      <input class="cswitch" type="checkbox" ${attrs}>
      <i class="cknob" aria-hidden="true"></i>
    </label>`;

  const rangeRow = ({ icon, label }) => `
    <label class="crow crow--range">
      <span class="crow__ico">${svg(icon)}</span>
      <span class="crow__txt"><b>${label}</b></span>
      <input class="crange" type="range" min="0" max="100" step="1" value="50">
    </label>`;

  PANEL.forEach((sec, i) => {
    const el = document.createElement("section");
    el.className = "csec";
    el.id = `sec-${sec.id}`;
    el.setAttribute("role", "tabpanel");
    el.setAttribute("aria-labelledby", `tab-${sec.id}`);
    el.hidden = i !== 0;

    for (const row of sec.rows) {
      const wrap = document.createElement("div");
      wrap.className = "crowwrap";

      if (row.type === "proxy-switch") {
        wrap.innerHTML = switchRow(row);
        const input = $("input", wrap);
        const target = () => $(row.target);
        const read = () => {
          const t = target();
          if (!t) return false;
          return row.attr === "theme" ? root.getAttribute("data-theme") === "dark" : t.getAttribute("aria-pressed") === "true";
        };
        const sync = () => {
          input.checked = read();
        };
        input.addEventListener("change", () => {
          // the existing control does the real work; we only mirror it
          if (input.checked !== read()) target()?.click();
          setTimeout(sync, 60);
        });
        wrap._sync = sync;
        const t0 = target();
        if (t0) new MutationObserver(sync).observe(t0, { attributes: true, attributeFilter: ["aria-pressed"] });
        if (row.attr === "theme") new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        if (!t0 && row.attr !== "theme") wrap.hidden = true;
      } else if (row.type === "proxy-range") {
        wrap.innerHTML = rangeRow(row);
        const input = $("input", wrap);
        const target = () => $(row.target);
        const fill = () => input.style.setProperty("--fill", `${input.value}%`);
        const sync = () => {
          const t = target();
          if (t) input.value = t.value;
          fill();
        };
        input.addEventListener("input", () => {
          const t = target();
          if (t) {
            t.value = input.value;
            t.dispatchEvent(new Event("input", { bubbles: true }));
          }
          fill();
        });
        wrap._sync = sync;
        if (!target()) wrap.hidden = true;
      } else if (row.type === "swatches") {
        const SW = [
          ["warm", "#ffe8aa", "Warm"],
          ["white", "#e8f4ff", "White"],
          ["aqua", "#78ebff", "Aqua"],
          ["mint", "#6effbe", "Mint"],
          ["violet", "#be96ff", "Violet"],
          ["rose", "#ff8cbe", "Rose"],
          ["red", "#ff6e64", "Red"],
        ];
        wrap.innerHTML = `
          <div class="crow crow--swatch">
            <span class="crow__ico">${svg(row.icon)}</span>
            <span class="crow__txt"><b>${row.label}</b><small>${row.hint}</small></span>
          </div>
          <div class="cswatches" role="group" aria-label="${row.label}">
            ${SW.map(([id, hex, name]) => `<button type="button" class="cswatch" data-c="${id}" style="--c:${hex}" aria-label="${name}" title="${name}"></button>`).join("")}
          </div>`;
        wrap.querySelectorAll("[data-c]").forEach((b) =>
          b.addEventListener("click", () => {
            Settings.set(row.key, b.dataset.c);
            wrap._sync();
          })
        );
        wrap._sync = () =>
          wrap.querySelectorAll("[data-c]").forEach((b) => {
            const on = b.dataset.c === Settings.get(row.key);
            b.classList.toggle("is-on", on);
            b.setAttribute("aria-pressed", String(on));
          });
      } else if (row.type === "seg") {
        wrap.innerHTML = `
          <div class="crow crow--seg">
            <span class="crow__ico">${svg(row.icon)}</span>
            <span class="crow__txt"><b>${row.label}</b><small>${row.hint}</small></span>
            <div class="cseg" role="group" aria-label="${row.label}">
              ${row.options.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join("")}
            </div>
          </div>`;
        wrap.querySelectorAll("[data-v]").forEach((b) =>
          b.addEventListener("click", () => {
            Settings.set(row.key, b.dataset.v);
            wrap._sync();
            refreshPresets();
          })
        );
        wrap._sync = () => wrap.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("is-on", b.dataset.v === Settings.get(row.key)));
      } else if (row.type === "range") {
        wrap.innerHTML = rangeRow(row);
        const input = $("input", wrap);
        const fill = () => input.style.setProperty("--fill", `${input.value}%`);
        input.addEventListener("input", () => {
          Settings.set(row.key, Number(input.value) / 100);
          fill();
          refreshPresets();
        });
        wrap._sync = () => {
          input.value = String(Math.round(Settings.get(row.key) * 100));
          fill();
        };
      } else if (row.type === "quality") {
        wrap.innerHTML = `
          <div class="crow crow--seg">
            <span class="crow__ico">${svg(row.icon)}</span>
            <span class="crow__txt"><b>${row.label}</b><small>${row.hint}</small></span>
            <div class="cseg" role="group" aria-label="Quality">
              ${["auto", "high", "low"].map((q) => `<button type="button" data-q="${q}">${q[0].toUpperCase() + q.slice(1)}</button>`).join("")}
            </div>
          </div>`;
        wrap.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => Settings.set("quality", b.dataset.q)));
        wrap._sync = () => wrap.querySelectorAll("[data-q]").forEach((b) => b.classList.toggle("is-on", b.dataset.q === Settings.get("quality")));
      } else if (row.type === "actions") {
        wrap.innerHTML = `
          <div class="cactions">
            <button type="button" data-act="watch">${svg("eye")}<span>Marine Watch</span></button>
            <button type="button" data-act="sub">${svg("sub")}<span>Submarine</span></button>
          </div>`;
        wrap.querySelector('[data-act="watch"]').addEventListener("click", () => {
          close();
          setTimeout(() => $("[data-watch-toggle]")?.click(), 250);
        });
        wrap.querySelector('[data-act="sub"]').addEventListener("click", () => {
          close();
          setTimeout(() => $("#sub-toggle")?.click(), 250);
        });
      } else {
        wrap.innerHTML = switchRow(row);
        const input = $("input", wrap);
        input.addEventListener("change", () => {
          Settings.set(row.key, input.checked);
          wrap.classList.remove("is-pop");
          void wrap.offsetWidth;
          wrap.classList.add("is-pop");
          refreshPresets();
        });
        wrap._sync = () => {
          input.checked = !!Settings.get(row.key);
        };
      }
      el.appendChild(wrap);
    }
    bodyEl.appendChild(el);
  });

  const wraps = () => [...modal.querySelectorAll(".crowwrap")];
  const syncAll = () => {
    wraps().forEach((w) => w._sync && w._sync());
    refreshPresets();
  };

  function refreshPresets() {
    const cur = Settings.currentPreset();
    modal.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("is-on", b.dataset.preset === cur));
  }

  modal.querySelectorAll("[data-preset]").forEach((b) =>
    b.addEventListener("click", () => {
      Settings.preset(b.dataset.preset);
      syncAll();
    })
  );
  $("#console-reset", modal).addEventListener("click", () => {
    Settings.reset();
    syncAll();
  });

  // tabs
  const tabs = [...modal.querySelectorAll(".ctab")];
  tabs.forEach((t) =>
    t.addEventListener("click", () => {
      tabs.forEach((o) => {
        const on = o === t;
        o.classList.toggle("is-on", on);
        o.setAttribute("aria-selected", String(on));
      });
      modal.querySelectorAll(".csec").forEach((s) => (s.hidden = s.id !== `sec-${t.dataset.tab}`));
    })
  );

  // open / close
  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    syncAll();
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("is-open"));
    btn.setAttribute("aria-expanded", "true");
    $(".console__x", modal).focus();
  }

  function close() {
    modal.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    setTimeout(() => {
      modal.hidden = true;
    }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  btn.addEventListener("click", () => (modal.classList.contains("is-open") ? close() : open()));
  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });

  syncAll();
})();
