/* ==========================================================================
   "Make it your own"
   Shows how many people have copied this site, lists the ones who chose to be
   shown, and opens a guide laid out like an aquarium: each step is a bubble
   along the path, the current step sits in the glass, fish swim behind it and
   a little fish on the sand shows how far you have got. Enter your GitHub
   username once and every link in the guide points at your own copy.

   The numbers come from assets/data/community.json, refreshed daily by the
   sync Action (.github/scripts/find_forks.py). Progress is remembered in the
   browser. Text is available in English, Hindi and Hinglish (see Language in
   the Dive Console).
   ========================================================================== */

(() => {
  "use strict";

  const REPO = "Ajeet-iitk/SelfProjects";
  const REPO_NAME = REPO.split("/")[1];
  const REPO_URL = `https://github.com/${REPO}`;
  const KEY = "hobby-arcade:own:v1";

  const section = document.getElementById("own");
  if (!section) return;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ----- numbers and the list of sites ------------------------------------------------ */
  const countEl = document.getElementById("own-count");
  const listEl = document.getElementById("own-sites");

  async function load() {
    try {
      const res = await fetch("assets/data/community.json", { cache: "no-cache" });
      if (!res.ok) return;
      const data = await res.json();
      if (countEl && Number.isFinite(data.forks)) countEl.textContent = String(data.forks);

      if (listEl && Array.isArray(data.sites) && data.sites.length) {
        listEl.innerHTML =
          `<p class="own__listlabel">Sites made with this</p><ul>` +
          data.sites
            .map(
              (s) =>
                `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><img src="https://github.com/${esc(s.owner)}.png?size=48" alt="" loading="lazy" width="22" height="22"><span>${esc(s.owner)}</span></a></li>`
            )
            .join("") +
          `</ul>`;
        listEl.hidden = false;
      }
    } catch {
      /* the numbers simply stay as a dash */
    }
  }
  load();

  /* ----- the guide's words, in three languages ---------------------------------------- */
  const lang = () => (window.Settings ? window.Settings.get("lang") : "en");
  const pick = (en, hi, hl) => (lang() === "hi" ? hi : lang() === "hinglish" ? hl : en);
  const code = (text) => `<span class="tank__code"><code>${esc(text)}</code><button type="button" class="tank__copy" data-copy="${esc(text)}">${pick("Copy", "कॉपी", "Copy")}</button></span>`;

  // each step: a title, a body (HTML), optional code lines, and buttons that need your username
  const steps = (user) => [
    {
      title: pick("Fork the repo", "रिपॉज़िटरी फ़ोर्क करें", "Repo fork karo"),
      body: pick(
        "Press <b>Fork</b> on GitHub. That makes your own copy under your username. A free GitHub account is all you need.",
        "GitHub पर <b>Fork</b> दबाएँ। इससे आपके यूज़रनेम के नीचे आपकी अपनी कॉपी बन जाती है। बस एक मुफ़्त GitHub खाता चाहिए।",
        "GitHub par <b>Fork</b> dabao. Isse aapke username ke neeche aapki apni copy ban jaati hai. Bas ek free GitHub account chahiye."
      ),
      buttons: [{ label: pick("Open the fork page", "फ़ोर्क पेज खोलें", "Fork page kholo"), href: `${REPO_URL}/fork`, always: true }],
    },
    {
      title: pick("Point it at you", "इसे अपने नाम करें", "Isse apne naam karo"),
      body: pick(
        "Open <b>assets/js/projects.js</b> in your copy and change these two lines. Every public repo on your account then shows up by itself. Press <b>Commit changes</b> when you are done.",
        "अपनी कॉपी में <b>assets/js/projects.js</b> खोलें और ये दो पंक्तियाँ बदलें। फिर आपके खाते की हर पब्लिक रिपॉज़िटरी अपने-आप दिखने लगती है। काम पूरा होने पर <b>Commit changes</b> दबाएँ।",
        "Apni copy mein <b>assets/js/projects.js</b> kholo aur ye do lines badlo. Phir aapke account ki har public repo apne aap dikhne lagti hai. Kaam hone par <b>Commit changes</b> dabao."
      ),
      codes: [`owner: "${user || "your-username"}",`, "projects: [],"],
      buttons: [{ label: pick("Edit the file on GitHub", "GitHub पर फ़ाइल बदलें", "GitHub par file edit karo"), href: (u) => `https://github.com/${u}/${REPO_NAME}/edit/main/assets/js/projects.js` }],
    },
    {
      title: pick("Make it yours", "इसे अपना रूप दें", "Isse apna look do"),
      body: pick(
        "Three quick edits, all in the browser. Put your name and links in <b>index.html</b>. Give <b>NAMESPACE</b> in <b>visitors.js</b> a new value so your visitor count starts at zero. Empty the <b>LOCKED</b> list in <b>gate.js</b>. And swap the music in <b>assets/audio/</b> for tracks you may use: the soundtrack here is not offered for reuse.",
        "तीन छोटे बदलाव, सब ब्राउज़र में। <b>index.html</b> में अपना नाम और लिंक डालें। <b>visitors.js</b> में <b>NAMESPACE</b> को नया नाम दें ताकि विज़िटर गिनती शून्य से शुरू हो। <b>gate.js</b> में <b>LOCKED</b> सूची ख़ाली करें। और <b>assets/audio/</b> का संगीत ऐसे गानों से बदलें जिनका आप उपयोग कर सकते हैं: यहाँ का संगीत दोबारा उपयोग के लिए नहीं है।",
        "Teen chhote edits, sab browser mein. <b>index.html</b> mein apna naam aur links daalo. <b>visitors.js</b> mein <b>NAMESPACE</b> ko naya naam do taaki visitor count zero se shuru ho. <b>gate.js</b> mein <b>LOCKED</b> list khaali karo. Aur <b>assets/audio/</b> ka music aise tracks se badlo jinhe aap use kar sakte ho: yahan ka soundtrack reuse ke liye nahi hai."
      ),
      buttons: [
        { label: "index.html", href: (u) => `https://github.com/${u}/${REPO_NAME}/edit/main/index.html` },
        { label: "visitors.js", href: (u) => `https://github.com/${u}/${REPO_NAME}/edit/main/assets/js/visitors.js` },
        { label: "gate.js", href: (u) => `https://github.com/${u}/${REPO_NAME}/edit/main/assets/js/gate.js` },
      ],
    },
    {
      title: pick("Switch on GitHub Pages", "GitHub Pages चालू करें", "GitHub Pages on karo"),
      body: pick(
        "Open <b>Settings → Pages</b>. Under <i>Build and deployment</i> choose <b>Deploy from a branch</b>, pick <b>main</b> and <b>/ (root)</b>, then Save. After about a minute your site is live at:",
        "<b>Settings → Pages</b> खोलें। <i>Build and deployment</i> में <b>Deploy from a branch</b> चुनें, <b>main</b> और <b>/ (root)</b> चुनें, फिर Save करें। लगभग एक मिनट में आपकी साइट यहाँ लाइव हो जाएगी:",
        "<b>Settings → Pages</b> kholo. <i>Build and deployment</i> mein <b>Deploy from a branch</b> chuno, <b>main</b> aur <b>/ (root)</b> chuno, phir Save karo. Lagbhag ek minute mein aapki site yahan live ho jayegi:"
      ),
      codes: [`https://${user || "your-username"}.github.io/${REPO_NAME}/`],
      buttons: [{ label: pick("Open Pages settings", "Pages सेटिंग खोलें", "Pages settings kholo"), href: (u) => `https://github.com/${u}/${REPO_NAME}/settings/pages` }],
    },
    {
      title: pick("Let the daily sync run", "रोज़ का सिंक चलने दें", "Daily sync chalne do"),
      body: pick(
        "Open <b>Settings → Actions → General</b>, find <i>Workflow permissions</i>, choose <b>Read and write permissions</b> and Save. Then open the <b>Actions</b> tab, pick <b>Sync repo list</b> and press <b>Run workflow</b>. It fills in your repos and thumbnails, then repeats by itself every day.",
        "<b>Settings → Actions → General</b> खोलें, <i>Workflow permissions</i> में <b>Read and write permissions</b> चुनें और Save करें। फिर <b>Actions</b> टैब में <b>Sync repo list</b> चुनकर <b>Run workflow</b> दबाएँ। यह आपकी रिपॉज़िटरी और थंबनेल भर देता है, और फिर हर दिन ख़ुद चलता है।",
        "<b>Settings → Actions → General</b> kholo, <i>Workflow permissions</i> mein <b>Read and write permissions</b> chuno aur Save karo. Phir <b>Actions</b> tab mein <b>Sync repo list</b> chunkar <b>Run workflow</b> dabao. Ye aapki repos aur thumbnails bhar deta hai, phir har din khud chalta hai."
      ),
      buttons: [
        { label: pick("Open Actions settings", "Actions सेटिंग खोलें", "Actions settings kholo"), href: (u) => `https://github.com/${u}/${REPO_NAME}/settings/actions` },
        { label: pick("Open the sync workflow", "सिंक वर्कफ़्लो खोलें", "Sync workflow kholo"), href: (u) => `https://github.com/${u}/${REPO_NAME}/actions/workflows/sync-repos.yml` },
      ],
    },
    {
      title: pick("Optional: be listed here", "वैकल्पिक: यहाँ सूची में आएँ", "Optional: yahan list mein aao"),
      optional: true,
      body: pick(
        "On your repo page click the gear next to <i>About</i> and fill in <b>Website</b> with your live address. The daily sync lists every copy that has one, in the row called Sites made with this.",
        "अपने रिपॉज़िटरी पेज पर <i>About</i> के पास गियर पर क्लिक करें और <b>Website</b> में अपना लाइव पता भरें। रोज़ का सिंक हर उस कॉपी को \"इससे बनी साइटें\" पंक्ति में दिखाता है जिसमें यह भरा हो।",
        "Apne repo page par <i>About</i> ke paas gear par click karo aur <b>Website</b> mein apna live address bharo. Daily sync har us copy ko \"Isse bani sites\" row mein dikhata hai jisme ye bhara ho."
      ),
      buttons: [{ label: pick("Open my repo page", "मेरा रिपॉज़िटरी पेज खोलें", "Mera repo page kholo"), href: (u) => `https://github.com/${u}/${REPO_NAME}` }],
    },
  ];

  const perms = () => [
    [pick("Reads", "पढ़ता है", "Reads"), pick("Only your public repositories: name, description, language, stars, topics, website and screenshots. Private repositories are never read.", "सिर्फ़ आपकी पब्लिक रिपॉज़िटरी: नाम, विवरण, भाषा, स्टार, टॉपिक, वेबसाइट और स्क्रीनशॉट। प्राइवेट रिपॉज़िटरी कभी नहीं पढ़ी जातीं।", "Sirf aapki public repos: naam, description, language, stars, topics, website aur screenshots. Private repos kabhi nahi padhi jaati.")],
    [pick("Writes", "लिखता है", "Writes"), pick("The sync commits data files (assets/data and assets/thumbs) to your own copy. It cannot touch anyone else's repository.", "सिंक डेटा फ़ाइलें (assets/data और assets/thumbs) सिर्फ़ आपकी अपनी कॉपी में सेव करता है। यह किसी और की रिपॉज़िटरी को नहीं छू सकता।", "Sync data files (assets/data aur assets/thumbs) sirf aapki apni copy mein commit karta hai. Ye kisi aur ki repo ko nahi chhu sakta.")],
    [pick("Keys", "चाबियाँ", "Keys"), pick("None to create. The sync uses the temporary token GitHub gives every Action run.", "कुछ बनाना नहीं है। सिंक वही अस्थायी टोकन इस्तेमाल करता है जो GitHub हर Action रन को देता है।", "Kuch banana nahi hai. Sync wahi temporary token use karta hai jo GitHub har Action run ko deta hai.")],
    [pick("Network", "नेटवर्क", "Network"), pick("The page loads Google Fonts and GitHub images, and a free visitor counter (Abacus). No cookies, no accounts, no tracking of your visitors by me.", "पेज Google Fonts, GitHub की तस्वीरें और एक मुफ़्त विज़िटर काउंटर (Abacus) लोड करता है। कोई कुकी नहीं, कोई खाता नहीं, आपके विज़िटरों पर मेरी कोई नज़र नहीं।", "Page Google Fonts, GitHub ki images aur ek free visitor counter (Abacus) load karta hai. Koi cookies nahi, koi accounts nahi, aapke visitors par meri koi nazar nahi.")],
    [pick("Listing", "सूची", "Listing"), pick("Only if you set a Website: your username, repo name and that link are shown here. Remove the Website to leave the list.", "सिर्फ़ तभी जब आप Website भरें: आपका यूज़रनेम, रिपॉज़िटरी का नाम और वह लिंक यहाँ दिखते हैं। सूची से हटने के लिए Website हटा दें।", "Sirf tab jab aap Website bharo: aapka username, repo ka naam aur wo link yahan dikhte hain. List se hatne ke liye Website hata do.")],
    [pick("Me", "मैं", "Me"), pick("I never see your copy's contents or visitors. Forking only adds one to the count.", "मैं आपकी कॉपी की सामग्री या विज़िटर कभी नहीं देखता। फ़ोर्क करने से बस गिनती में एक जुड़ता है।", "Main aapki copy ka content ya visitors kabhi nahi dekhta. Fork karne se bas count mein ek jud jaata hai.")],
  ];

  /* ----- state, saved in the browser ---------------------------------------------------- */
  let state = { user: "", done: [false, false, false, false, false, false], step: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && Array.isArray(saved.done)) state = { ...state, ...saved, done: state.done.map((_, i) => !!saved.done[i]) };
  } catch {
    /* private mode */
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  };

  const cleanUser = (v) => String(v || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 39);
  const TOTAL = 6; // steps; the shield tab (permissions) comes after

  /* ----- the aquarium ----------------------------------------------------------------------- */
  let dialog = null;
  let lastFocus = null;

  const FISH = [
    '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12c6-9 18-10 26-2l9-6v16l-9-6C20 23 8 22 2 12Z" fill="#ff8a3d"/><path d="M14 4v16M21 5v14" stroke="#fff" stroke-width="2.4" opacity=".85"/><circle cx="8" cy="10" r="1.5" fill="#06202b"/></svg>',
    '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12c6-9 18-10 26-2l9-6v16l-9-6C20 23 8 22 2 12Z" fill="#3a8dde"/><path d="M26 6c3 4 3 8 0 12" stroke="#ffd23f" stroke-width="3" fill="none"/><circle cx="8" cy="10" r="1.5" fill="#06202b"/></svg>',
    '<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 12c6-9 18-10 26-2l9-6v16l-9-6C20 23 8 22 2 12Z" fill="#ffd23f"/><path d="M10 12h14" stroke="#e08a00" stroke-width="2" opacity=".7"/><circle cx="8" cy="10" r="1.5" fill="#06202b"/></svg>',
  ];

  const WEED =
    '<svg viewBox="0 0 60 90" aria-hidden="true"><path d="M12 90C4 70 20 62 10 44S18 14 12 2" /><path d="M30 90c-6-20 8-28 0-46s8-30 4-42" /><path d="M48 90c-8-16 6-26-2-40" /></svg>';

  function build() {
    dialog = document.createElement("div");
    dialog.className = "guide";
    dialog.hidden = true;
    dialog.innerHTML = `
      <div class="guide__scrim" data-close></div>
      <div class="tank" role="dialog" aria-modal="true" aria-labelledby="tank-title">
        <header class="tank__lid">
          <div>
            <h2 id="tank-title"></h2>
            <p id="tank-sub"></p>
          </div>
          <button type="button" class="tank__x" data-close aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </header>

        <div class="tank__water">
          <svg class="tank__surface" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 C40 2 80 22 120 12 S200 2 240 12 S320 22 360 12 S400 2 440 12 V24 H0Z"/></svg>
          <div class="tank__decor" aria-hidden="true">
            <span class="tank__fish tank__fish--1">${FISH[0]}</span>
            <span class="tank__fish tank__fish--2">${FISH[1]}</span>
            <span class="tank__fish tank__fish--3">${FISH[2]}</span>
            <span class="tank__weed tank__weed--l">${WEED}</span>
            <span class="tank__weed tank__weed--r">${WEED}</span>
            <i class="tank__bubble" style="--x:46%;--d:0s"></i><i class="tank__bubble" style="--x:50%;--d:1.6s"></i><i class="tank__bubble" style="--x:54%;--d:3.1s"></i>
          </div>

          <nav class="tank__path" id="tank-path" aria-label="Steps"></nav>

          <div class="tank__scroll" id="tank-scroll">
            <label class="tank__name">
              <span id="tank-name-label"></span>
              <input id="tank-user" type="text" inputmode="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="39" placeholder="your-username">
              <a id="tank-signup" href="https://github.com/signup" target="_blank" rel="noopener"></a>
            </label>
            <section class="tank__card" id="tank-card" aria-live="polite"></section>
          </div>
        </div>

        <footer class="tank__sand">
          <div class="tank__progress" aria-hidden="true">
            <span class="tank__track"><span class="tank__bar" id="tank-bar"></span></span>
            <span class="tank__swimmer" id="tank-swimmer">${FISH[0]}</span>
          </div>
          <div class="tank__nav">
            <button type="button" class="tank__back" id="tank-back"></button>
            <span class="tank__count" id="tank-count"></span>
            <button type="button" class="tank__next" id="tank-next"></button>
          </div>
        </footer>
      </div>`;
    document.body.appendChild(dialog);

    dialog.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (dialog.hidden) return;
      if (e.key === "Escape") close();
      else if (e.target && e.target.tagName === "INPUT") return;
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    });

    const user = dialog.querySelector("#tank-user");
    user.value = state.user;
    user.addEventListener("input", () => {
      const v = cleanUser(user.value);
      if (v !== user.value) user.value = v;
      state.user = v;
      save();
      renderCard(false);
    });

    dialog.querySelector("#tank-back").addEventListener("click", () => go(-1));
    dialog.querySelector("#tank-next").addEventListener("click", () => {
      if (state.step < TOTAL) {
        state.done[state.step] = true;
        save();
      }
      go(1);
    });

    dialog.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-copy]");
      if (!b) return;
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = pick("Copied", "कॉपी हुआ", "Copy ho gaya");
      } catch {
        b.textContent = pick("Select it", "चुनें", "Select karo");
      }
      setTimeout(() => (b.textContent = pick("Copy", "कॉपी", "Copy")), 1500);
    });

    document.addEventListener("languagechange", () => {
      if (dialog && !dialog.hidden) render();
    });
  }

  function go(delta) {
    state.step = Math.max(0, Math.min(TOTAL, state.step + delta));
    save();
    render();
    const sc = dialog.querySelector("#tank-scroll");
    if (sc) sc.scrollTop = 0;
  }

  function renderPath() {
    const path = dialog.querySelector("#tank-path");
    let html = "";
    for (let i = 0; i < TOTAL; i += 1) {
      const cls = ["tank__dot", i === state.step ? "is-on" : "", state.done[i] ? "is-done" : ""].join(" ");
      html += `<button type="button" class="${cls}" data-step="${i}" aria-label="${pick("Step", "चरण", "Step")} ${i + 1}" ${i === state.step ? 'aria-current="step"' : ""}>${state.done[i] ? "&#10003;" : i + 1}</button>`;
    }
    html += `<button type="button" class="tank__dot tank__dot--shield${state.step === TOTAL ? " is-on" : ""}" data-step="${TOTAL}" aria-label="${pick("What it can do", "यह क्या कर सकता है", "Ye kya kar sakta hai")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6Z"/></svg></button>`;
    path.innerHTML = html;
    path.querySelectorAll("[data-step]").forEach((b) =>
      b.addEventListener("click", () => {
        state.step = Number(b.dataset.step);
        save();
        render();
      })
    );
  }

  function renderCard(animate = true) {
    const card = dialog.querySelector("#tank-card");
    const user = cleanUser(state.user);

    if (state.step >= TOTAL) {
      card.innerHTML = `
        <h3>${pick("What it can do, and what it can't", "यह क्या कर सकता है, और क्या नहीं", "Ye kya kar sakta hai, aur kya nahi")}</h3>
        <dl class="tank__perms">${perms().map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <p class="tank__note">${pick("Stuck?", "अटक गए?", "Atak gaye?")} <a href="${REPO_URL}/issues" target="_blank" rel="noopener">${pick("Open an issue on the repo", "रिपॉज़िटरी पर एक issue खोलें", "Repo par ek issue kholo")}</a> ${pick("and I will help.", "और मैं मदद करूँगा।", "aur main help karunga.")}</p>`;
    } else {
      const s = steps(user)[state.step];
      const buttons = (s.buttons || [])
        .map((b) => {
          const href = typeof b.href === "function" ? (user ? b.href(user) : null) : b.href;
          return href
            ? `<a class="tank__btn" href="${esc(href)}" target="_blank" rel="noopener">${esc(b.label)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>`
            : `<span class="tank__btn is-disabled" title="${pick("Enter your username above first", "पहले ऊपर अपना यूज़रनेम डालें", "Pehle upar apna username daalo")}">${esc(b.label)}</span>`;
        })
        .join("");
      card.innerHTML = `
        <div class="tank__stepnum">${pick("Step", "चरण", "Step")} ${state.step + 1} / ${TOTAL}${s.optional ? ` <small>${pick("optional", "वैकल्पिक", "optional")}</small>` : ""}</div>
        <h3>${s.title}</h3>
        <p>${s.body}</p>
        ${(s.codes || []).map(code).join("")}
        <div class="tank__btns">${buttons}</div>
        ${state.done.every(Boolean) ? `<a class="tank__live" href="${user ? `https://${esc(user)}.github.io/${REPO_NAME}/` : "#"}" target="_blank" rel="noopener">${pick("You are done! Visit your site", "आप तैयार हैं! अपनी साइट देखें", "Aap done ho! Apni site dekho")}</a>` : ""}`;
    }
    if (animate) {
      card.classList.remove("is-swap");
      void card.offsetWidth;
      card.classList.add("is-swap");
    }
  }

  function render() {
    if (!dialog) return;
    dialog.querySelector("#tank-title").textContent = pick("Make it your own", "इसे अपना बनाइए", "Isse apna banao");
    dialog.querySelector("#tank-sub").textContent = pick("Your own shelf of repos, live in about ten minutes", "आपकी अपनी रिपॉज़िटरी शेल्फ़, लगभग दस मिनट में लाइव", "Aapki apni repos ki shelf, lagbhag das minute mein live");
    dialog.querySelector("#tank-name-label").textContent = pick("Your GitHub username, so every link fits you", "आपका GitHub यूज़रनेम, ताकि हर लिंक आपके हिसाब से बने", "Aapka GitHub username, taaki har link aapke hisaab se bane");
    dialog.querySelector("#tank-signup").textContent = pick("No account yet? Make a free one", "अभी खाता नहीं है? मुफ़्त बनाइए", "Abhi account nahi hai? Free banao");

    renderPath();
    renderCard();

    const done = state.done.filter(Boolean).length;
    const pct = (done / TOTAL) * 100;
    dialog.querySelector("#tank-bar").style.width = `${pct}%`;
    dialog.querySelector("#tank-swimmer").style.left = `${Math.min(94, pct)}%`;
    dialog.querySelector("#tank-count").textContent = `${done} / ${TOTAL} ${pick("done", "पूरे", "done")}`;

    const back = dialog.querySelector("#tank-back");
    const next = dialog.querySelector("#tank-next");
    back.textContent = pick("Back", "पीछे", "Back");
    back.disabled = state.step === 0;
    if (state.step >= TOTAL) {
      next.textContent = pick("Fork it now", "अभी फ़ोर्क करें", "Abhi fork karo");
      next.onclick = () => window.open(`${REPO_URL}/fork`, "_blank", "noopener");
    } else {
      next.onclick = null;
      next.textContent = state.step === TOTAL - 1 ? pick("Done, finish", "हो गया, पूरा करें", "Ho gaya, finish karo") : pick("Done, next", "हो गया, आगे", "Ho gaya, aage");
    }
  }

  function open() {
    if (!dialog) build();
    lastFocus = document.activeElement;
    render();
    dialog.hidden = false;
    requestAnimationFrame(() => dialog.classList.add("is-open"));
    setTimeout(() => dialog.querySelector(".tank__x").focus(), 60);
  }

  function close() {
    dialog.classList.remove("is-open");
    setTimeout(() => {
      dialog.hidden = true;
    }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.querySelectorAll("[data-own-open]").forEach((b) => b.addEventListener("click", open));
})();
