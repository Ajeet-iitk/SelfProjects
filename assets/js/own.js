/* ==========================================================================
   "Make it your own"
   Shows how many people have copied this site and lists the ones who chose to
   be shown. The guide itself (an aquarium with one step per bubble) lives in
   guide.js and is loaded the first time the button is hovered or pressed.

   The numbers come from assets/data/community.json, refreshed daily by the
   sync Action (.github/scripts/find_forks.py).
   ========================================================================== */

(() => {
  "use strict";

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

  /* ----- the guide is fetched on demand ------------------------------------------------- */
  let loading = null;
  function ensureGuide() {
    if (window.OwnGuide) return Promise.resolve();
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "assets/js/guide.js";
        s.onload = resolve;
        s.onerror = () => {
          loading = null;
          reject();
        };
        document.head.appendChild(s);
      });
    }
    return loading;
  }

  document.querySelectorAll("[data-own-open]").forEach((b) => {
    // start fetching as soon as the visitor shows interest, so it opens instantly
    for (const ev of ["pointerenter", "focus", "touchstart"]) b.addEventListener(ev, () => ensureGuide().catch(() => {}), { once: true, passive: true });
    b.addEventListener("click", () => ensureGuide().then(() => window.OwnGuide.open()).catch(() => {}));
  });
})();
