/* ==========================================================================
   Password gate for private projects
   Cards listed in LOCKED show a lock, and their title, Play and Code links ask
   for a password before opening. Once unlocked, everything stays open for the
   rest of the browser session.

   Be aware: this is a courtesy lock in the page, not real security. The check
   runs in the visitor's browser and the project's own address is still public.
   Truly private content needs the repository or the site itself to be private.
   ========================================================================== */

(() => {
  "use strict";

  // repository names, lower case
  const LOCKED = new Set(["family-tree", "photoexhibition"]);
  const SALT = "hobby-arcade:gate:";
  const HASH = "f69913777600665fb2b34131af507cde408dcd5bb83674289de270d90d12f9a3";
  const SESSION_KEY = "hobby-arcade:unlocked";

  const isLockedRepo = (name) => LOCKED.has(String(name || "").toLowerCase());

  const unlocked = () => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  };

  const remember = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  /* ----- SHA-256 (WebCrypto, with a small fallback for insecure contexts) ----- */
  async function sha256(text) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return sha256Fallback(text);
  }

  function sha256Fallback(msg) {
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    const bytes = [...new TextEncoder().encode(msg)];
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i -= 1) bytes.push(i >= 4 ? 0 : (bitLen >>> (i * 8)) & 255);
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < bytes.length; o += 64) {
      const w = new Array(64);
      for (let i = 0; i < 16; i += 1) w[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }

  /* ----- the dialog ------------------------------------------------------------ */
  let dialog = null;
  let onUnlock = null;
  let lastFocus = null;

  function build() {
    dialog = document.createElement("div");
    dialog.className = "gate";
    dialog.hidden = true;
    dialog.innerHTML = `
      <div class="gate__scrim" data-close></div>
      <form class="gate__box" role="dialog" aria-modal="true" aria-labelledby="gate-title" autocomplete="off">
        <div class="gate__lock" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/></svg>
        </div>
        <h2 id="gate-title">Private reef</h2>
        <p>This project is private. Enter the password to open it.</p>
        <input class="gate__input" type="password" inputmode="numeric" autocomplete="off" placeholder="Password" aria-label="Password">
        <p class="gate__error" role="alert" hidden>That is not the password.</p>
        <div class="gate__actions">
          <button type="button" class="gate__cancel" data-close>Cancel</button>
          <button type="submit" class="gate__go">Unlock</button>
        </div>
      </form>`;
    document.body.appendChild(dialog);

    const form = dialog.querySelector("form");
    const input = dialog.querySelector(".gate__input");
    const error = dialog.querySelector(".gate__error");

    dialog.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dialog.hidden) close();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const digest = await sha256(SALT + input.value.trim());
      if (digest === HASH) {
        remember();
        const go = onUnlock;
        close();
        document.querySelectorAll(".card.is-locked").forEach((c) => c.classList.add("is-open"));
        if (go) go();
      } else {
        error.hidden = false;
        input.value = "";
        form.classList.remove("is-wrong");
        void form.offsetWidth;
        form.classList.add("is-wrong");
        input.focus();
      }
    });
  }

  function ask(next) {
    if (!dialog) build();
    onUnlock = next;
    lastFocus = document.activeElement;
    dialog.querySelector(".gate__error").hidden = true;
    dialog.querySelector(".gate__input").value = "";
    dialog.hidden = false;
    requestAnimationFrame(() => dialog.classList.add("is-open"));
    setTimeout(() => dialog.querySelector(".gate__input").focus(), 60);
  }

  function close() {
    if (!dialog) return;
    dialog.classList.remove("is-open");
    setTimeout(() => {
      dialog.hidden = true;
    }, 220);
    onUnlock = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ----- intercept the links of locked cards --------------------------------------- */
  function guard(e, url, repo) {
    if (!isLockedRepo(repo) || unlocked()) return;
    e.preventDefault();
    e.stopPropagation();
    ask(() => window.open(url, "_blank", "noopener"));
  }

  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const card = a.closest(".card");
      if (card && card.dataset.repo) return guard(e, a.href, card.dataset.repo);
      if (a.id === "lightbox-link") {
        const repo = a.dataset.repo;
        if (repo) guard(e, a.href, repo);
      }
    },
    true
  );

  // middle-click and ctrl/cmd-click would skip the dialog, so catch those too
  document.addEventListener(
    "auxclick",
    (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      const card = a && a.closest(".card");
      if (card && card.dataset.repo && isLockedRepo(card.dataset.repo) && !unlocked()) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  window.ProjectGate = { isLockedRepo, unlocked };
})();
