/* ==========================================================================
   Christmas theme: the greeting in the hero
   Everything festive in the water is drawn by background.js. This adds the
   small "Merry Christmas" pill beside the build count while the theme is on
   and "Festive colours" is enabled (the colour changes themselves are CSS,
   keyed off html[data-xmas-tint="on"]).
   ========================================================================== */

(() => {
  "use strict";

  const eyebrow = document.querySelector(".eyebrow");
  if (!eyebrow || !window.Settings) return;

  const pill = document.createElement("span");
  pill.className = "xmas-pill";
  pill.setAttribute("aria-hidden", "true");
  pill.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 6 10h3l-4 7h5l-3 5h10l-3-5h5l-4-7h3Z"/></svg> Merry Christmas';
  eyebrow.appendChild(pill);

  const sync = () => {
    pill.hidden = !(window.Settings.xmasActive() && window.Settings.get("xmasTint"));
  };
  sync();
  for (const k of ["xmas", "xmasTint"]) window.Settings.on(k, sync);
})();
