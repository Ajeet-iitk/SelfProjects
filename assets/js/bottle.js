/* ==========================================================================
   Message in a bottle
   Now and then a glass bottle drifts across the water (drawn in background.js).
   Click or tap it and a rolled-up note opens: either a random project from the
   shelf, with a button that takes you to its card, or a tip about the site.
   A small counter remembers how many bottles you have found.
   Can be switched off in the Dive Console (Life tab).
   ========================================================================== */

(() => {
  "use strict";

  const KEY = "hobby-arcade:bottles";
  const lang = () => (window.Settings ? window.Settings.get("lang") : "en");
  const pick = (en, hi, hl) => (lang() === "hi" ? hi : lang() === "hinglish" ? hl : en);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // [English, Hindi, Hinglish]
  const TIPS = [
    ["Press W to hide everything and just watch the ocean. The music keeps playing.", "सब कुछ छिपाकर सिर्फ़ समुद्र देखने के लिए W दबाएँ। संगीत चलता रहता है।", "Sab kuch chhupakar sirf ocean dekhne ke liye W dabao. Music chalta rehta hai."],
    ["In Marine Watch you can cast a fishing rod, then scroll down and feed your catch to the whales.", "समुद्र दर्शन में काँटा डालें, फिर नीचे स्क्रॉल कर पकड़ी मछली व्हेल को खिलाएँ।", "Marine Watch mein fishing rod daalo, phir neeche scroll karke catch whales ko khilao."],
    ["Press S for submarine mode: the page goes dark and a little sub lights your way.", "पनडुब्बी मोड के लिए S दबाएँ: पेज अँधेरा हो जाता है और एक छोटी सब आपका रास्ता रोशन करती है।", "Submarine mode ke liye S dabao: page andhera ho jaata hai aur ek chhoti sub aapka raasta roshan karti hai."],
    ["Type in the search box and a sonar ping makes the matching projects glow.", "खोज बॉक्स में टाइप करें और सोनार पिंग मेल खाते प्रोजेक्ट चमका देता है।", "Search box mein type karo aur sonar ping matching projects ko glow karwa deta hai."],
    ["Roll the dice next to Sort to shuffle every repo into a random order.", "क्रम के पास का पासा फेंकें और हर रिपॉज़िटरी रैंडम क्रम में मिल जाएगी।", "Sort ke paas ka dice roll karo aur har repo random order mein mix ho jayegi."],
    ["Shake your phone and the screen fills with bubbles.", "फ़ोन हिलाएँ और स्क्रीन बुलबुलों से भर जाती है।", "Phone hilao aur screen bubbles se bhar jaati hai."],
    ["The ship's wheel in the navbar opens the Dive Console: every effect, sound and creature can be tuned.", "नेवबार का जहाज़ी पहिया डाइव कंसोल खोलता है: हर असर, आवाज़ और जीव को ट्यून किया जा सकता है।", "Navbar ka ship ka wheel Dive Console kholta hai: har effect, sound aur creature tune kiya ja sakta hai."],
    ["Scroll down and the sea gets deeper: dolphins and seahorses near the top, then turtles, sharks, a whale and glowing lanternfish.", "नीचे स्क्रॉल करें और समुद्र गहरा होता जाता है: ऊपर डॉल्फ़िन और समुद्री घोड़े, फिर कछुए, शार्क, व्हेल और चमकती लैंटर्नफ़िश।", "Neeche scroll karo aur sea gehra hota jaata hai: upar dolphins aur seahorses, phir turtles, sharks, whale aur glowing lanternfish."],
    ["Every repo on this shelf is pulled from GitHub automatically once a day, with its screenshot.", "इस शेल्फ़ की हर रिपॉज़िटरी दिन में एक बार अपने स्क्रीनशॉट के साथ GitHub से अपने-आप आती है।", "Is shelf ki har repo din mein ek baar apne screenshot ke saath GitHub se apne aap aati hai."],
    ["Want a shelf like this for your own repos? Press Build yours near the bottom of the page.", "अपनी रिपॉज़िटरी के लिए ऐसी शेल्फ़ चाहिए? पेज के नीचे \"अपनी बनाएँ\" दबाएँ।", "Apni repos ke liye aisi shelf chahiye? Page ke neeche \"Apni banao\" dabao."],
  ];

  let panel = null;

  function build() {
    panel = document.createElement("div");
    panel.className = "bottlemsg";
    panel.hidden = true;
    panel.innerHTML = `
      <div class="bottlemsg__scrim" data-close></div>
      <div class="bottlemsg__paper" role="dialog" aria-modal="true" aria-labelledby="bottle-title">
        <div class="bottlemsg__seal" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v3c0 1-3 2-3 5v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8c0-3-3-4-3-5V3"/><path d="M9 13h6"/></svg></div>
        <h2 id="bottle-title"></h2>
        <div class="bottlemsg__body" id="bottle-body"></div>
        <div class="bottlemsg__actions">
          <button type="button" class="bottlemsg__go" id="bottle-go" hidden></button>
          <button type="button" class="bottlemsg__close" data-close></button>
        </div>
        <p class="bottlemsg__count" id="bottle-count"></p>
      </div>`;
    document.body.appendChild(panel);
    panel.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) close();
    });
  }

  function found() {
    let n = 0;
    try {
      n = (parseInt(localStorage.getItem(KEY), 10) || 0) + 1;
      localStorage.setItem(KEY, String(n));
    } catch {
      n = 1;
    }
    return n;
  }

  function open() {
    if (!panel) build();
    const n = found();
    const body = panel.querySelector("#bottle-body");
    const go = panel.querySelector("#bottle-go");
    panel.querySelector("#bottle-title").textContent = pick("A message in a bottle", "बोतल में एक संदेश", "Bottle mein ek message");
    panel.querySelector(".bottlemsg__close").textContent = pick("Put it back", "वापस रख दें", "Wapas rakh do");
    panel.querySelector("#bottle-count").textContent = pick(`Bottles found: ${n}`, `मिली बोतलें: ${n}`, `Mili bottles: ${n}`);

    const spot = window.Shelf && Math.random() < 0.55 ? window.Shelf.random() : null;
    if (spot) {
      body.innerHTML = `
        <p class="bottlemsg__kicker">${pick("Project spotlight", "प्रोजेक्ट की झलक", "Project spotlight")}</p>
        <h3>${esc(spot.title)}</h3>
        <p>${esc(spot.blurb || "")}</p>
        ${spot.tags && spot.tags.length ? `<p class="bottlemsg__tags">${spot.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</p>` : ""}`;
      go.hidden = false;
      go.textContent = pick("Show me", "दिखाइए", "Dikhao");
      go.onclick = () => {
        close();
        setTimeout(() => window.Shelf.goTo(spot.slug), 280);
      };
    } else {
      const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
      body.innerHTML = `
        <p class="bottlemsg__kicker">${pick("Good to know", "काम की बात", "Kaam ki baat")}</p>
        <p class="bottlemsg__tip">${esc(pick(tip[0], tip[1], tip[2]))}</p>`;
      go.hidden = true;
      go.onclick = null;
    }

    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("is-open"));
    panel.querySelector(".bottlemsg__close").focus();
  }

  function close() {
    if (!panel) return;
    panel.classList.remove("is-open");
    setTimeout(() => {
      panel.hidden = true;
    }, 300);
  }

  document.addEventListener("ocean:bottle", open);
})();
