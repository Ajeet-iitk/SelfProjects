/* ==========================================================================
   "Make it your own"
   Shows how many people have copied this site, lists the ones who chose to be
   shown, and opens a guide (an ocean-themed dialog) that walks through every
   step and every permission involved in making your own copy.
   The numbers come from assets/data/community.json, refreshed daily by the
   sync Action (.github/scripts/find_forks.py).
   ========================================================================== */

(() => {
  "use strict";

  const REPO = "Ajeet-iitk/SelfProjects";
  const REPO_URL = `https://github.com/${REPO}`;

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

  /* ----- the guide dialog -------------------------------------------------------------- */
  const code = (text) => `<span class="guide__code"><code>${esc(text)}</code><button type="button" class="guide__copy" data-copy="${esc(text)}" aria-label="Copy">Copy</button></span>`;

  const STEPS = [
    {
      title: "Fork the repo",
      body: `On GitHub, press <b>Fork</b> on this project. You need a free GitHub account. Your copy lives under your own username and is entirely yours.`,
      action: `<a class="guide__btn" href="${REPO_URL}/fork" target="_blank" rel="noopener">Open the fork page</a>`,
    },
    {
      title: "Point it at you",
      body: `In <b>assets/js/projects.js</b> set your username, and empty the hand-written list so only your own work shows up:
        ${code('owner: "your-github-username",')}
        ${code("projects: [],")}
        Every public repository on your account (not forks, archived or empty ones) then appears on its own.`,
    },
    {
      title: "Make it yours",
      body: `Edit <b>index.html</b> for your name, hero text and links.
        Change <b>NAMESPACE</b> in <b>assets/js/visitors.js</b> so your visitor count starts at zero instead of sharing mine, and empty <b>LOCKED</b> in <b>assets/js/gate.js</b> unless you want a password gate.
        Swap the music in <b>assets/audio/</b> for tracks you may use: the soundtrack here is not offered for reuse.`,
    },
    {
      title: "Switch on GitHub Pages",
      body: `In your fork open <b>Settings → Pages</b>. Under <i>Build and deployment</i> pick <b>Deploy from a branch</b>, choose <b>main</b> and the <b>/ (root)</b> folder, then Save. After a minute your site is live at
        ${code("https://your-username.github.io/your-repo/")}`,
    },
    {
      title: "Let the daily sync run",
      body: `Open <b>Settings → Actions → General</b>, scroll to <i>Workflow permissions</i>, choose <b>Read and write permissions</b> and Save. Then go to the <b>Actions</b> tab, pick <b>Sync repo list</b> and press <b>Run workflow</b>. It fills in your repositories, screenshots and thumbnails, and repeats by itself every day.`,
    },
    {
      title: "Optional: be listed here",
      body: `Fill in the <b>Website</b> field of your fork (the gear next to <i>About</i> on the repo page) with your live address. The daily sync lists every fork that has one, in the "Sites made with this" row.`,
      optional: true,
    },
  ];

  const PERMS = [
    ["Reads", "Only your public repositories: name, description, language, stars, topics, website and screenshots. Private repositories are never read."],
    ["Writes", "The sync commits data files (assets/data and assets/thumbs) to your own fork. It cannot touch anyone else's repository."],
    ["Keys", "None to create. The sync uses the temporary token GitHub gives every Action run."],
    ["Network", "The page loads Google Fonts and GitHub images, and a free visitor counter (Abacus). No cookies, no accounts, no tracking of your visitors by me."],
    ["Listing", "Only if you set a Website: your username, repo name and that link are shown here. Remove the Website to leave the list."],
    ["Me", "I never see your fork's contents or visitors. Forking only adds one to the count above."],
  ];

  let dialog = null;
  let lastFocus = null;

  function build() {
    dialog = document.createElement("div");
    dialog.className = "guide";
    dialog.hidden = true;
    dialog.innerHTML = `
      <div class="guide__scrim" data-close></div>
      <div class="guide__panel" role="dialog" aria-modal="true" aria-labelledby="guide-title">
        <div class="guide__bubbles" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <header class="guide__head">
          <svg class="guide__waves" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22 C40 8 80 36 120 22 S200 8 240 22 S320 36 360 22 S400 8 440 22 V40 H0Z"/></svg>
          <div>
            <h2 id="guide-title">Make it your own</h2>
            <p>Your own shelf of repos, live in about ten minutes</p>
          </div>
          <button type="button" class="guide__x" data-close aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </header>
        <div class="guide__body">
          <p class="guide__intro">Everything is plain HTML, CSS and JavaScript on GitHub Pages: free to host, no server, no build step. You will need a free GitHub account and a web browser. Nothing to install.</p>
          <ol class="guide__steps">
            ${STEPS.map(
              (s, i) => `
              <li class="guide__step${s.optional ? " is-optional" : ""}" style="--i:${i}">
                <span class="guide__num">${i + 1}</span>
                <div>
                  <h3>${s.title}${s.optional ? ' <small>optional</small>' : ""}</h3>
                  <p>${s.body}</p>
                  ${s.action || ""}
                </div>
              </li>`
            ).join("")}
          </ol>
          <h3 class="guide__sub">What it can do, and what it can't</h3>
          <dl class="guide__perms">
            ${PERMS.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
          </dl>
          <p class="guide__foot">Stuck? Open an issue on <a href="${REPO_URL}/issues" target="_blank" rel="noopener">the repo</a> and I will help.</p>
        </div>
        <footer class="guide__bar">
          <button type="button" data-close class="guide__later">Maybe later</button>
          <a class="guide__go" href="${REPO_URL}/fork" target="_blank" rel="noopener">Fork it now</a>
        </footer>
      </div>`;
    document.body.appendChild(dialog);

    dialog.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dialog.hidden) close();
    });
    dialog.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-copy]");
      if (!b) return;
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = "Copied";
      } catch {
        b.textContent = "Select it";
      }
      setTimeout(() => (b.textContent = "Copy"), 1500);
    });
  }

  function open() {
    if (!dialog) build();
    lastFocus = document.activeElement;
    dialog.hidden = false;
    requestAnimationFrame(() => dialog.classList.add("is-open"));
    dialog.querySelector(".guide__x").focus();
  }

  function close() {
    dialog.classList.remove("is-open");
    setTimeout(() => {
      dialog.hidden = true;
    }, 300);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.querySelectorAll("[data-own-open]").forEach((b) => b.addEventListener("click", open));
})();
