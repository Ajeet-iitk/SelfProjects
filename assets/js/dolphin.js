/* ==========================================================================
   Dolphin calls
   When a dolphin swims into view, it chirps. The sound is fetched only the
   first time it is needed, plays at the whale-song volume from the music
   panel, and can be switched off in the Dive Console (Sound tab).
   ========================================================================== */

(() => {
  "use strict";

  const SRC = "assets/audio/dolphin.mp3";
  const COOLDOWN_MS = 25000;
  let audio = null;
  let last = 0;

  const enabled = () => !window.Settings || window.Settings.get("dolphin");

  // shares the level of the whale-song slider (default 60%)
  function level() {
    try {
      const v = parseFloat(localStorage.getItem("hobby-arcade:whale:vol"));
      if (Number.isFinite(v)) return Math.min(1, Math.max(0, v));
    } catch {
      /* ignore */
    }
    return 0.6;
  }

  document.addEventListener("ocean:dolphin", () => {
    const now = performance.now();
    if (!enabled() || document.hidden || now - last < COOLDOWN_MS) return;
    const vol = level();
    if (vol <= 0) return;

    if (!audio) {
      audio = new Audio(SRC);
      audio.preload = "auto";
    }
    last = now;
    audio.volume = Math.min(1, vol * vol * 1.2 + 0.05);
    try {
      audio.currentTime = 0;
      const p = audio.play();
      if (p && p.catch) p.catch(() => {}); // blocked until the first click or tap
    } catch {
      /* ignore */
    }
  });
})();
