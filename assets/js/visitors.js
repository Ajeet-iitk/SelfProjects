/* ==========================================================================
   Visitor counter
   A browser counts once: the first visit from a device adds 1 to a public
   counter (Abacus, a free counting service), and every later visit only reads
   it. So the number is "unique browsers", not page views. It is shown in the
   hero stats ("Visitors"); it shows a dash until the number arrives, and stays a
   dash if the service cannot be reached.

   Not counted: local development (localhost / file://) and visitors who have
   "Do Not Track" turned on (they still see the number).
   ========================================================================== */

(() => {
  "use strict";

  const NAMESPACE = "ajeet-iitk-portfolio";
  const KEY = "visitors";
  const BASE = "https://abacus.jasoncameron.dev";
  const FLAG = "hobby-arcade:visited";

  const tile = document.getElementById("stat-visitors-tile");
  const out = document.getElementById("stat-visitors");
  if (!tile || !out) return;

  const local = ["", "localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1";

  let seen = false;
  try {
    seen = localStorage.getItem(FLAG) === "1";
  } catch {
    /* private mode: counts every visit, which is the safest fallback */
  }

  const shouldCount = !seen && !local && !dnt;

  function show(n) {
    if (!Number.isFinite(n) || n < 0) return;
    // count up quickly so the number feels alive
    const start = performance.now();
    const dur = 900;
    const step = (now) => {
      const k = Math.min(1, (now - start) / dur);
      out.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  async function run() {
    try {
      const res = await fetch(`${BASE}/${shouldCount ? "hit" : "get"}/${NAMESPACE}/${KEY}`);
      if (!res.ok) return;
      const data = await res.json();
      show(Number(data.value));
      if (shouldCount) {
        try {
          localStorage.setItem(FLAG, "1");
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* offline or blocked: leave the tile hidden */
    }
  }

  // after the page has settled, so it never competes with the first paint
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 3000 });
  else setTimeout(run, 1200);
})();
