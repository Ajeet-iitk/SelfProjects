/* ==========================================================================
   Underwater background
   One canvas draws the whole reef:
   - god rays, drifting marine snow and rising bubbles
   - schools of fish, jellyfish and the occasional manta ray
   - a coral reef and a sunken ship along the sea floor
   - deeper visitors (turtles, sharks, a whale, anglerfish) that appear as
     the page is scrolled and react to the pointer
   - ripples and bubble bursts that follow the pointer
   Day = sunlit shallow water, night = deep bioluminescent sea.
   Pauses when the tab is hidden; renders one static frame when the visitor
   prefers reduced motion.
   ========================================================================== */

(() => {
  "use strict";

  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  let ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  // A transparent foreground canvas lets one diver pass in front of the copy.
  const frontCanvas = document.getElementById("diver-front");
  const frontCtx = frontCanvas ? frontCanvas.getContext("2d", { alpha: true }) : null;

  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let W = 0;
  let H = 0;
  let DPR = 1;

  let theme = root.getAttribute("data-theme") === "light" ? "light" : "dark";

  /* ------------------------------------------------------------------ */
  /* palettes                                                            */
  /* ------------------------------------------------------------------ */

  const PALETTES = {
    dark: {
      ray: "150, 235, 255",
      rayAlpha: 0.07,
      caustic: "120, 230, 250",
      snow: "200, 240, 255",
      snowAlpha: 0.5,
      bubble: "185, 240, 255",
      reefTop: "#0a3a46",
      reef: "#052730",
      reefMid: "#083843",
      reefLight: "#0d5560",
      reefEdge: "rgba(80, 205, 220, 0.28)",
      wreck: "#051f28",
      whale: "rgba(7, 22, 54, 0.93)",
      whaleLine: "rgba(120, 235, 255, 0.6)",
      shark: "rgba(20, 12, 50, 0.94)",
      sharkLine: "rgba(190, 150, 255, 0.55)",
      turtleShell: "rgba(5, 40, 54, 0.95)",
      turtleSkin: "rgba(8, 52, 66, 0.95)",
      turtleLine: "rgba(110, 255, 214, 0.8)",
      angler: "rgba(32, 10, 46, 0.95)",
      anglerLine: "rgba(255, 140, 230, 0.55)",
      lure: "rgba(150, 255, 220, 0.95)",
      creatureEye: "rgba(200, 250, 255, 0.85)",
      fish: ["#8fe3f2", "#6cc8e8", "#ffd173", "#ff9d7a", "#a8f0d8", "#c9b6ff"],
      fishLine: "rgba(3, 18, 26, 0.55)",
      jelly: ["rgba(120, 232, 255, 0.55)", "rgba(186, 148, 255, 0.5)", "rgba(120, 255, 214, 0.45)"],
      manta: "rgba(5, 26, 34, 0.62)",
      ripple: "150, 240, 255",
      rippleAlpha: 0.45,
      plankton: "150, 255, 225",
      planktonAlpha: 0.95,
      causticAlpha: 0.13,
      starfish: "#ff9d7a",
      urchin: "#0b4450",
      anemone: "rgba(255, 120, 190, 0.85)",
      anemoneTip: "rgba(255, 214, 240, 0.95)",
      diver: "#0a2f3a",
      diverRim: "rgba(126, 240, 228, 0.45)",
      diverTank: "#ffc95c",
      diverTankBand: "rgba(5, 26, 32, 0.85)",
      diverMask: "rgba(190, 250, 255, 0.95)",
      diverHose: "rgba(150, 240, 255, 0.45)",
      torch: "255, 232, 170",
      spark: "255, 224, 140",
      diverPanel: "rgba(6, 34, 42, 0.62)",
      diverPanelLine: "rgba(120, 240, 230, 0.32)",
    },
    light: {
      ray: "255, 255, 255",
      rayAlpha: 0.35,
      caustic: "255, 255, 255",
      snow: "255, 255, 255",
      snowAlpha: 0.65,
      bubble: "255, 255, 255",
      reefTop: "#c2e8ee",
      reef: "#8fc9d4",
      reefMid: "#7cbcc9",
      reefLight: "#2f9aa8",
      reefEdge: "rgba(255, 255, 255, 0.5)",
      wreck: "#2c7f8c",
      whale: "rgba(23, 96, 112, 0.42)",
      whaleLine: "rgba(255, 255, 255, 0.5)",
      shark: "rgba(17, 79, 94, 0.52)",
      sharkLine: "rgba(255, 255, 255, 0.45)",
      turtleShell: "rgba(20, 104, 96, 0.6)",
      turtleSkin: "rgba(26, 122, 112, 0.7)",
      turtleLine: "rgba(255, 255, 255, 0.55)",
      angler: "rgba(14, 68, 82, 0.68)",
      anglerLine: "rgba(255, 255, 255, 0.4)",
      lure: "rgba(255, 232, 140, 0.95)",
      creatureEye: "rgba(255, 255, 255, 0.9)",
      fish: ["#1d7f9f", "#2b9cc0", "#e8931f", "#e7653f", "#2f9c84", "#6a74c9"],
      fishLine: "rgba(240, 252, 255, 0.7)",
      jelly: ["rgba(64, 190, 210, 0.6)", "rgba(120, 200, 240, 0.5)", "rgba(230, 150, 190, 0.45)"],
      manta: "rgba(8, 72, 86, 0.38)",
      ripple: "20, 140, 165",
      rippleAlpha: 0.5,
      plankton: "235, 255, 252",
      planktonAlpha: 0.75,
      causticAlpha: 0.3,
      starfish: "#e07a4f",
      urchin: "#3a7f8a",
      anemone: "rgba(210, 90, 140, 0.8)",
      anemoneTip: "rgba(255, 225, 240, 0.95)",
      diver: "#155663",
      diverRim: "rgba(255, 255, 255, 0.5)",
      diverTank: "#e9a94a",
      diverTankBand: "rgba(8, 52, 60, 0.8)",
      diverMask: "rgba(255, 255, 255, 0.95)",
      diverHose: "rgba(255, 255, 255, 0.5)",
      torch: "255, 206, 120",
      spark: "255, 170, 80",
      diverPanel: "rgba(236, 252, 252, 0.7)",
      diverPanelLine: "rgba(20, 110, 120, 0.28)",
    },
  };

  let P = PALETTES[theme];

  /* ------------------------------------------------------------------ */
  /* scene state                                                         */
  /* ------------------------------------------------------------------ */

  let fish = [];
  let jellies = [];
  let bubbles = [];
  let ripples = [];
  let snow = [];
  let rays = [];
  let kelp = [];
  let manta = null;
  let mantaTimer = 12;
  let reefSprite = null;
  let xmasSpot = null; // where the sunken Christmas tree stands
  let swayers = []; // sea whips and fans swaying on the seabed
  let silt = []; // specks drifting just above the floor
  let farSprite = null;
  let farH = 0;
  let reefH = 0;
  let plankton = [];
  let divers = [];
  let frontDivers = []; // two idle scuba cleaners working the foreground canvas

  let deep = [];
  let deepTimer = 1;
  let food = [];

  // Settings (the Dive Console). Everything defaults to on.
  const fx = (k) => !window.Settings || window.Settings.get(k);
  let watchLight = 1; // 1 = full daylight, falls toward 0 as Marine Watch dives
  let scrollProgress = 0;
  let scrollPx = 0;
  let docStatsTimer = 0;

  const pointer = { x: -9999, y: -9999, active: false, at: 0 };

  let raf = 0;
  let last = 0;

  /* ------------------------------------------------------------------ */
  /* sea floor sprite                                                    */
  /* ------------------------------------------------------------------ */

  function coralBranch(g, x, y, len, angle, width, depth, color) {
    const x2 = x + Math.cos(angle) * len;
    const y2 = y + Math.sin(angle) * len;

    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();

    if (depth <= 0) return;

    const spread = rand(0.35, 0.75);
    coralBranch(g, x2, y2, len * rand(0.55, 0.75), angle - spread, width * 0.68, depth - 1, color);
    coralBranch(g, x2, y2, len * rand(0.5, 0.72), angle + spread * 0.85, width * 0.62, depth - 1, color);
    if (Math.random() < 0.4) {
      coralBranch(g, x2, y2, len * 0.45, angle + rand(-0.2, 0.2), width * 0.5, depth - 1, color);
    }
  }

  function fanCoral(g, x, y, r, color) {
    g.strokeStyle = color;
    g.lineWidth = 1.2;
    g.lineCap = "round";

    // ribs
    for (let i = 0; i <= 8; i += 1) {
      const a = Math.PI + (i / 8) * Math.PI;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(a) * r * 0.6,
        y + Math.sin(a) * r * 0.85,
        x + Math.cos(a) * r,
        y + Math.sin(a) * r
      );
      g.stroke();
    }

    // cross webs
    for (let ring = 0.35; ring < 1; ring += 0.28) {
      g.beginPath();
      for (let i = 0; i <= 8; i += 1) {
        const a = Math.PI + (i / 8) * Math.PI;
        const px = x + Math.cos(a) * r * ring;
        const py = y + Math.sin(a) * r * ring * 0.92;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.stroke();
    }
  }

  function tubeCoral(g, x, y, color) {
    const n = 3 + Math.floor(rand(0, 3));
    for (let i = 0; i < n; i += 1) {
      const h = rand(16, 46);
      const w = rand(5, 9);
      const ox = x + i * rand(6, 10) - n * 3;
      g.fillStyle = color;
      g.beginPath();
      g.roundRect(ox, y - h, w, h + 6, w / 2);
      g.fill();
      g.fillStyle = "rgba(255, 255, 255, 0.18)";
      g.beginPath();
      g.ellipse(ox + w / 2, y - h + 2, w * 0.4, w * 0.28, 0, 0, TAU);
      g.fill();
    }
  }

  function drawStarfish(g, x, y, s, color) {
    g.save();
    g.translate(x, y);
    g.rotate(rand(-0.5, 0.5));
    g.fillStyle = color;
    g.globalAlpha = 0.9;
    g.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const radius = i % 2 === 0 ? s : s * 0.42;
      const px = Math.cos(a) * radius;
      const py = Math.sin(a) * radius * 0.86;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();

    // little bumps along each arm
    g.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i / 5) * TAU;
      for (let k = 0.35; k < 0.85; k += 0.22) {
        g.beginPath();
        g.arc(Math.cos(a) * s * k, Math.sin(a) * s * k * 0.86, s * 0.055, 0, TAU);
        g.fill();
      }
    }
    g.restore();
  }

  function drawUrchin(g, x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = color;
    g.lineWidth = Math.max(1, r * 0.09);
    g.lineCap = "round";
    const n = 15;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * TAU + rand(-0.1, 0.1);
      const len = r * rand(1.35, 1.9);
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
      g.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.8);
      g.stroke();
    }
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(0, 0, r * 0.72, r * 0.6, 0, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(255, 255, 255, 0.18)";
    g.beginPath();
    g.arc(-r * 0.18, -r * 0.2, r * 0.2, 0, TAU);
    g.fill();
    g.restore();
  }

  function drawAnemone(g, x, y, s, color, tipColor) {
    g.save();
    g.translate(x, y);
    g.lineCap = "round";
    const n = 9;
    for (let i = 0; i < n; i += 1) {
      const a = -Math.PI / 2 + ((i - (n - 1) / 2) / n) * 2.1;
      const len = s * rand(0.75, 1.15);
      const ex = Math.cos(a) * len;
      const ey = Math.sin(a) * len;
      g.strokeStyle = color;
      g.lineWidth = Math.max(1.4, s * 0.11);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(ex * 0.35, ey * 0.6, ex, ey);
      g.stroke();
      g.fillStyle = tipColor;
      g.beginPath();
      g.arc(ex, ey, Math.max(1.2, s * 0.075), 0, TAU);
      g.fill();
    }
    g.restore();
  }

  function drawWreck(g, x, y, s) {
    g.save();
    g.translate(x, y);
    g.rotate(-0.06);
    g.scale(s, s);

    // hull
    g.fillStyle = P.wreck;
    g.strokeStyle = P.reefEdge;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-86, -10);
    g.lineTo(80, -10);
    g.quadraticCurveTo(96, 8, 66, 24);
    g.lineTo(-62, 24);
    g.quadraticCurveTo(-94, 12, -86, -10);
    g.closePath();
    g.fill();
    g.stroke();

    // broken deck line
    g.beginPath();
    g.moveTo(-84, -6);
    g.lineTo(80, -6);
    g.stroke();

    // portholes
    g.fillStyle = "rgba(120, 235, 250, 0.28)";
    for (let i = 0; i < 4; i += 1) {
      g.beginPath();
      g.arc(-46 + i * 30, 6, 4.2, 0, TAU);
      g.fill();
    }

    // masts + torn sails
    g.strokeStyle = P.wreck;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-18, -8);
    g.lineTo(-18, -96);
    g.moveTo(-56, -70);
    g.lineTo(22, -70);
    g.moveTo(44, -8);
    g.lineTo(50, -66);
    g.stroke();

    g.fillStyle = "rgba(255, 255, 255, 0.05)";
    g.beginPath();
    g.moveTo(-18, -92);
    g.lineTo(20, -74);
    g.lineTo(-18, -56);
    g.closePath();
    g.fill();

    g.beginPath();
    g.moveTo(50, -62);
    g.lineTo(20, -44);
    g.lineTo(50, -30);
    g.closePath();
    g.fill();

    // seaweed on the hull
    g.strokeStyle = P.reefLight;
    g.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      g.beginPath();
      g.moveTo(-60 + i * 44, -8);
      g.quadraticCurveTo(-64 + i * 44, -24, -54 + i * 44, -34);
      g.stroke();
    }

    g.restore();
  }

  function buildReef() {
    reefH = clamp(H * 0.28, 170, 320);

    const sprite = document.createElement("canvas");
    sprite.width = Math.max(1, Math.round(W * DPR));
    sprite.height = Math.max(1, Math.round(reefH * DPR));
    const g = sprite.getContext("2d");
    g.scale(DPR, DPR);

    const baseY = reefH;
    const floor = (x) =>
      reefH * 0.62 +
      Math.sin((x / W) * 4.2 + 1.2) * 22 +
      Math.sin((x / W) * 9.5) * 8;

    // sand / rock bank
    const sand = g.createLinearGradient(0, reefH * 0.45, 0, reefH);
    sand.addColorStop(0, P.reefTop);
    sand.addColorStop(1, P.reef);

    g.fillStyle = sand;
    g.beginPath();
    g.moveTo(0, baseY);
    g.lineTo(0, floor(0));
    for (let x = 0; x <= W; x += 18) g.lineTo(x, floor(x));
    g.lineTo(W, baseY);
    g.closePath();
    g.fill();
    g.fillStyle = P.reef;

    // distant rocks
    g.fillStyle = P.reefMid;
    for (let i = 0; i < 7; i += 1) {
      const x = (i / 7) * W + rand(-30, 30);
      const r = rand(30, 86);
      const y = floor(x) + rand(-6, 14);
      g.beginPath();
      g.ellipse(x, y, r, r * 0.42, rand(-0.2, 0.2), 0, TAU);
      g.fill();
    }

    // coral clusters
    const clusters = W < 640 ? 5 : 9;
    for (let i = 0; i < clusters; i += 1) {
      const x = ((i + 0.5) / clusters) * W + rand(-26, 26);
      const y = floor(x) + rand(0, 8);
      const kind = i % 3;

      if (kind === 0) {
        g.fillStyle = pick([P.reefLight, P.reefMid]);
        g.globalAlpha = 0.95;
        for (let b = 0; b < 4; b += 1) {
          coralBranch(
            g,
            x + rand(-10, 10),
            y,
            rand(18, 30),
            -Math.PI / 2 + rand(-0.4, 0.4),
            rand(4, 6),
            4,
            pick([P.reefLight, P.reefMid])
          );
        }
        g.globalAlpha = 1;
      } else if (kind === 1) {
        g.globalAlpha = 0.9;
        fanCoral(g, x, y, rand(30, 52), P.reefLight);
        g.globalAlpha = 1;
      } else {
        g.globalAlpha = 1;
        tubeCoral(g, x, y, pick([P.reefMid, P.reefLight]));
      }
    }

    // floor life: starfish, urchins and swaying anemones
    const decor = W < 640 ? 5 : 9;
    for (let i = 0; i < decor; i += 1) {
      const x = rand(W * 0.02, W * 0.98);
      const y = floor(x) + rand(2, 12);
      const kind = i % 3;

      if (kind === 0) {
        drawStarfish(g, x, y + 6, rand(7, 13), P.starfish);
      } else if (kind === 1) {
        drawUrchin(g, x, y + 2, rand(7, 13), P.urchin);
      } else {
        drawAnemone(g, x, y + 4, rand(14, 26), P.anemone, P.anemoneTip);
      }
    }

    // the wreck, offset from the busiest coral
    drawWreck(g, W > 900 ? W * 0.78 : W * 0.8, floor(W * 0.8) + 30, W < 640 ? 0.78 : 1.12);

    xmasSpot = { x: W * (W < 640 ? 0.2 : 0.15), y: H - reefH + floor(W * 0.15) + 10 };

    // plants that sway every frame (the static sprite cannot move)
    swayers = [];
    const nSway = W < 640 ? 7 : 14;
    for (let i = 0; i < nSway; i += 1) {
      const x = ((i + 0.5) / nSway) * W + rand(-30, 30);
      swayers.push({
        x,
        y: H - reefH + floor(x) + rand(2, 10),
        h: rand(28, 64),
        phase: rand(0, TAU),
        blades: 2 + (i % 3),
        color: pick([P.reefLight, P.anemone, P.reefMid, "rgba(255, 170, 190, 0.8)", "rgba(120, 235, 200, 0.75)"]),
      });
    }
    silt = [];
    for (let i = 0; i < (W < 640 ? 18 : 40); i += 1) {
      silt.push({ x: rand(0, W), y: H - reefH * rand(0.05, 0.55), r: rand(0.6, 1.6), v: rand(4, 14), phase: rand(0, TAU) });
    }

    // fine speckles
    g.fillStyle = "rgba(255, 255, 255, 0.12)";
    for (let i = 0; i < 70; i += 1) {
      g.beginPath();
      g.arc(rand(0, W), rand(reefH * 0.5, reefH), rand(0.6, 1.7), 0, TAU);
      g.fill();
    }

    // ---- depth and texture, baked once (zero cost per frame) ----------------
    g.save();
    g.globalCompositeOperation = "source-atop";

    // soft light and shadow patches break up the flat colour
    for (let i = 0; i < 34; i += 1) {
      const bx = rand(0, W);
      const by = rand(reefH * 0.3, reefH);
      const br = rand(40, 130);
      const lit = i % 3 === 0;
      const bgr = g.createRadialGradient(bx, by, 0, bx, by, br);
      bgr.addColorStop(0, lit ? "rgba(130, 225, 235, 0.10)" : "rgba(0, 10, 16, 0.22)");
      bgr.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = bgr;
      g.fillRect(bx - br, by - br, br * 2, br * 2);
    }

    // light from above on the upper edges, falling into shadow toward the bottom
    const shade = g.createLinearGradient(0, reefH * 0.38, 0, reefH);
    shade.addColorStop(0, "rgba(150, 235, 245, 0.16)");
    shade.addColorStop(0.28, "rgba(150, 235, 245, 0)");
    shade.addColorStop(1, "rgba(0, 8, 14, 0.42)");
    g.fillStyle = shade;
    g.fillRect(0, 0, W, reefH);

    // fine grain, like sediment and rock
    const tile = document.createElement("canvas");
    tile.width = 96;
    tile.height = 96;
    const tg = tile.getContext("2d");
    const grain = tg.createImageData(96, 96);
    for (let i = 0; i < grain.data.length; i += 4) {
      const v = Math.random() * 150;
      grain.data[i] = v;
      grain.data[i + 1] = v;
      grain.data[i + 2] = v;
      grain.data[i + 3] = Math.random() * 24;
    }
    tg.putImageData(grain, 0, 0);
    g.fillStyle = g.createPattern(tile, "repeat");
    g.fillRect(0, 0, W, reefH);
    g.restore();

    reefSprite = sprite;

    // ---- a hazy far ridge behind the creatures: atmospheric depth -------------
    farH = clamp(H * 0.5, 260, 520);
    const far = document.createElement("canvas");
    far.width = Math.max(1, Math.round(W * DPR));
    far.height = Math.max(1, Math.round(farH * DPR));
    const fg = far.getContext("2d");
    fg.scale(DPR, DPR);
    const ridge = (base, amp, seed, color) => {
      fg.fillStyle = color;
      fg.beginPath();
      fg.moveTo(0, farH);
      for (let x = 0; x <= W; x += 14) {
        const y =
          base +
          Math.sin(x / W * 3.1 + seed) * amp +
          Math.sin(x / W * 8.3 + seed * 2.2) * amp * 0.38 +
          Math.sin(x / W * 19 + seed * 0.7) * amp * 0.12;
        fg.lineTo(x, y);
      }
      fg.lineTo(W, farH);
      fg.closePath();
      fg.fill();
    };
    const dk = theme === "dark";
    ridge(farH * 0.34, 34, 1.2, dk ? "rgba(26, 92, 118, 0.11)" : "rgba(80, 160, 180, 0.14)");
    ridge(farH * 0.5, 30, 4.1, dk ? "rgba(14, 66, 88, 0.18)" : "rgba(50, 130, 152, 0.18)");
    // fade the ridges into the water at the top
    fg.globalCompositeOperation = "destination-in";
    const ff = fg.createLinearGradient(0, 0, 0, farH);
    ff.addColorStop(0, "rgba(0,0,0,0)");
    ff.addColorStop(0.35, "rgba(0,0,0,1)");
    ff.addColorStop(1, "rgba(0,0,0,1)");
    fg.fillStyle = ff;
    fg.fillRect(0, 0, W, farH);
    farSprite = far;
  }

  /* ------------------------------------------------------------------ */
  /* inhabitants                                                         */
  /* ------------------------------------------------------------------ */

  function makeFish(sizeRange, zRange, alphaRange) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    return {
      x: rand(-80, W + 80),
      y: rand(H * 0.08, H * 0.9),
      baseY: 0,
      size: rand(sizeRange[0], sizeRange[1]),
      dir,
      speed: rand(9, 26),
      phase: rand(0, TAU),
      wobble: rand(4, 16),
      z: rand(zRange[0], zRange[1]),
      alpha: rand(alphaRange[0], alphaRange[1]),
      vx: 0,
      vy: 0,
      color: pick(P.fish),
      kind: Math.random() < 0.18 ? "clown" : Math.random() < 0.3 ? "tang" : "plain",
    };
  }

  function buildFish() {
    fish = [];

    // far school
    const schoolN = W < 640 ? 12 : 20;
    for (let i = 0; i < schoolN; i += 1) {
      const f = makeFish([3.4, 6.5], [0.45, 0.7], [0.35, 0.6]);
      f.speed = rand(12, 22);
      fish.push(f);
    }

    // mid fish
    const midN = W < 640 ? 5 : 8;
    for (let i = 0; i < midN; i += 1) fish.push(makeFish([8, 15], [0.7, 1], [0.6, 0.9]));

    // close-up fish
    const nearN = W < 640 ? 1 : 2;
    for (let i = 0; i < nearN; i += 1) fish.push(makeFish([18, 26], [1, 1.15], [0.75, 0.95]));

    for (const f of fish) f.baseY = f.y;

    fish.sort((a, b) => a.z - b.z);

    jellies = Array.from({ length: W < 640 ? 2 : 4 }, () => ({
      x: rand(W * 0.1, W * 0.9),
      y: rand(0, H),
      r: rand(14, 30),
      phase: rand(0, TAU),
      speed: rand(5, 13),
      drift: rand(6, 16),
      color: pick(P.jelly),
    }));

    bubbles = Array.from({ length: W < 640 ? 16 : 30 }, () => makeBubble(rand(0, H)));

    snow = Array.from({ length: W < 640 ? 26 : 60 }, () => ({
      x: rand(0, W),
      y: rand(0, H),
      r: rand(0.4, 1.6),
      speed: rand(2, 9),
      phase: rand(0, TAU),
    }));

    rays = Array.from({ length: 7 }, (_, i) => ({
      x: ((i + 0.5) / 7) * W + rand(-40, 40),
      w: rand(60, 190),
      sway: rand(0.1, 0.3),
      phase: rand(0, TAU),
      angle: rand(-0.18, 0.18),
    }));

    kelp = Array.from({ length: W < 640 ? 5 : 9 }, () => ({
      x: rand(0, W),
      h: rand(50, 150),
      w: rand(3, 7),
      phase: rand(0, TAU),
      speed: rand(0.4, 0.9),
      color: pick([P.reefLight, P.reefMid]),
    }));

    manta = null;
    mantaTimer = rand(6, 14);

    // Bioluminescent plankton: tiny drifters that scatter away from the
    // pointer, denser and brighter in the deep-sea palette.
    const planktonN = Math.round(clamp((W * H) / 17000, 36, 120));
    plankton = Array.from({ length: planktonN }, () => ({
      x: rand(0, W),
      y: rand(0, H),
      z: rand(0.3, 1),
      r: rand(0.6, 2.1),
      vx: 0,
      vy: 0,
      phase: rand(0, TAU),
      speed: rand(0.35, 1.1),
      drift: rand(4, 12),
    }));
  }

  function makeBubble(y) {
    return {
      x: rand(0, W),
      y: y === undefined ? H + rand(0, 80) : y,
      r: rand(1.4, 4.6),
      vy: rand(14, 34),
      phase: rand(0, TAU),
      alpha: rand(0.25, 0.65),
    };
  }

  /* ------------------------------------------------------------------ */
  /* deeper visitors                                                     */
  /* ------------------------------------------------------------------ */

  // Each threshold is the scroll progress at which a creature joins the
  // scene (0 = top of the page, 1 = bottom).
  const DEEP_SPAWN_AT = {
    dolphin: [0.05, 0.13],
    seahorse: [0.1, 0.2],
    turtle: [0.14],
    shark: [0.28, 0.64],
    whale: [0.44],
    angler: [0.56, 0.8],
    lantern: [0.52, 0.57, 0.62, 0.68],
  };

  // Shallow-water animals head home again once you are deeper than this.
  const DEEP_LEAVE_BY = { dolphin: 0.4, seahorse: 0.55 };

  function targetCount(type, bias = 0) {
    const p = scrollProgress + bias;
    if (DEEP_LEAVE_BY[type] && p > DEEP_LEAVE_BY[type]) return 0;
    let n = 0;
    for (const at of DEEP_SPAWN_AT[type]) if (p >= at) n += 1;
    return n;
  }

  function pointerIsOn() {
    return !reduce.matches && fx("pointer") && pointer.active && performance.now() - pointer.at < 4200;
  }

  function makeDeep(type) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    const c = {
      type,
      dir,
      phase: rand(0, TAU),
      startle: 0,
      leaving: false,
      speedMul: 1,
      z: 0.6,
      size: 60,
      speed: 20,
      amp: 10,
      w: 0.4,
      x: 0,
      y: 0,
      baseY: 0,
      entering: true,
    };

    if (type === "whale") {
      c.size = rand(170, 250);
      c.z = 0.34;
      c.speed = rand(9, 16);
      c.amp = rand(5, 14);
      c.w = rand(0.2, 0.4);
      c.y = rand(H * 0.24, H * 0.55);
    } else if (type === "shark") {
      c.size = rand(70, 112);
      c.z = rand(0.55, 0.7);
      c.speed = rand(28, 42);
      c.amp = rand(8, 18);
      c.w = rand(0.35, 0.6);
      c.y = rand(H * 0.3, H * 0.68);
    } else if (type === "turtle") {
      c.size = rand(42, 62);
      c.z = 0.82;
      c.speed = rand(14, 20);
      c.amp = rand(5, 11);
      c.w = rand(0.3, 0.55);
      c.y = rand(H * 0.36, H * 0.72);
    } else if (type === "dolphin") {
      c.size = rand(104, 132);
      c.z = 0.62;
      c.speed = rand(58, 76);
      c.amp = rand(44, 70);
      c.w = rand(0.55, 0.8);
      c.y = rand(H * 0.2, H * 0.46);
    } else if (type === "seahorse") {
      c.size = rand(34, 46);
      c.z = 0.86;
      c.speed = rand(8, 13);
      c.amp = rand(10, 22);
      c.w = rand(0.4, 0.7);
      c.y = rand(H * 0.3, H * 0.7);
      c.hue = pick(["#ffb454", "#ff8a5c", "#e8c15a", "#ff9fb0"]);
    } else if (type === "lantern") {
      c.size = rand(15, 20);
      c.z = 0.72;
      c.speed = rand(26, 38);
      c.amp = rand(8, 18);
      c.w = rand(0.8, 1.4);
      c.y = rand(H * 0.46, H * 0.8);
    } else {
      c.size = rand(26, 38);
      c.z = 0.88;
      c.speed = rand(10, 15);
      c.amp = rand(6, 12);
      c.w = rand(0.4, 0.7);
      c.y = rand(H * 0.44, H * 0.78);
    }

    c.baseY = c.y;
    c.x = dir > 0 ? -c.size * 0.7 : W + c.size * 0.7;
    return c;
  }

  /* ------------------------------------------------------------------ */
  /* drawing helpers                                                     */
  /* ------------------------------------------------------------------ */

  function drawRays(t) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const r of rays) {
      const sway = Math.sin(t * 0.22 + r.phase) * r.sway;
      const x = r.x + sway * 90;
      const w = r.w * (0.85 + 0.15 * Math.sin(t * 0.4 + r.phase));
      const len = H * (0.62 + 0.16 * Math.sin(t * 0.16 + r.phase));

      ctx.save();
      ctx.translate(x, -60);
      ctx.rotate(r.angle + sway * 0.25);

      const grad = ctx.createLinearGradient(0, 0, 0, len);
      grad.addColorStop(0, `rgba(${P.ray}, ${P.rayAlpha})`);
      grad.addColorStop(0.45, `rgba(${P.ray}, ${P.rayAlpha * 0.4})`);
      grad.addColorStop(1, `rgba(${P.ray}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.lineTo(w * 0.5, 0);
      ctx.lineTo(w * 1.5, len);
      ctx.lineTo(-w * 1.1, len);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  /* Fish bodies are painted once per colour into a small sprite (countershaded
     back and belly, scales, lateral line, gill, pectoral fin and a glassy eye)
     and then reused every frame; only the forked tail is animated. */
  const fishSprites = new Map();
  const FS = 4; // sprite pixels per drawing unit

  function hexToRgb(hex) {
    const h = String(hex).replace("#", "");
    const n = parseInt(h.length === 3 ? h.replace(/(.)/g, "$1$1") : h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /** k > 0 mixes toward white, k < 0 toward black. */
  function tone(hex, k) {
    const [r, g, b] = hexToRgb(hex);
    const t = k < 0 ? 0 : 255;
    const m = Math.abs(k);
    return `rgb(${Math.round(r + (t - r) * m)}, ${Math.round(g + (t - g) * m)}, ${Math.round(b + (t - b) * m)})`;
  }

  function getFishSprite(f) {
    const key = `${f.color}|${f.kind}|${theme}`;
    let sp = fishSprites.get(key);
    if (sp) return sp;

    const c = document.createElement("canvas");
    c.width = 26 * FS;
    c.height = 18 * FS;
    const g = c.getContext("2d");
    g.scale(FS, FS);
    g.translate(13, 9);

    const body = () => {
      g.beginPath();
      g.moveTo(-10.6, 0.5);
      g.bezierCurveTo(-8.4, -5.8, -0.5, -7.2, 6, -3.9);
      g.lineTo(9.6, -1.4);
      g.lineTo(9.6, 1.4);
      g.bezierCurveTo(5, 4.6, -2, 6.8, -7, 4.9);
      g.bezierCurveTo(-9.3, 3.7, -10.7, 2.1, -10.6, 0.5);
      g.closePath();
    };

    // dorsal fin with rays
    g.fillStyle = tone(f.color, -0.3);
    g.globalAlpha = 0.85;
    g.beginPath();
    g.moveTo(-3.5, -5.6);
    g.quadraticCurveTo(-1, -11.2, 6.4, -4.2);
    g.quadraticCurveTo(2, -5.4, -3.5, -5.6);
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = "rgba(255,255,255,0.22)";
    g.lineWidth = 0.35;
    for (let i = 0; i < 4; i += 1) {
      g.beginPath();
      g.moveTo(-2 + i * 2.1, -5.2);
      g.lineTo(-0.6 + i * 1.9, -8.6 + Math.abs(i - 1.4) * 1.1);
      g.stroke();
    }

    // countershaded body: dark back, light belly
    const bg = g.createLinearGradient(0, -7, 0, 7);
    bg.addColorStop(0, tone(f.color, -0.42));
    bg.addColorStop(0.45, f.color);
    bg.addColorStop(1, tone(f.color, 0.55));
    g.fillStyle = bg;
    body();
    g.fill();

    g.save();
    body();
    g.clip();

    // scales: rows of faint arcs
    g.strokeStyle = "rgba(255,255,255,0.13)";
    g.lineWidth = 0.35;
    for (let row = -3; row <= 3; row += 1) {
      for (let x = -9 + (row & 1) * 1.1; x < 9; x += 2.2) {
        g.beginPath();
        g.arc(x, row * 1.9, 1.2, -0.2, Math.PI * 0.7);
        g.stroke();
      }
    }

    // markings
    if (f.kind === "clown") {
      g.fillStyle = "rgba(255,255,255,0.92)";
      for (const bx of [-4.6, 2.2]) g.fillRect(bx, -8, 2.5, 16);
      g.fillStyle = "rgba(20,10,10,0.55)";
      for (const bx of [-4.8, -2.1, 2, 4.7]) g.fillRect(bx, -8, 0.35, 16);
    } else if (f.kind === "tang") {
      g.fillStyle = "rgba(4,24,40,0.6)";
      g.beginPath();
      g.moveTo(-1, -8);
      g.quadraticCurveTo(4, -2, 1, 8);
      g.lineTo(9.8, 8);
      g.lineTo(9.8, -8);
      g.closePath();
      g.fill();
    }

    // soft sheen along the back
    const sheen = g.createLinearGradient(0, -7, 0, -1);
    sheen.addColorStop(0, "rgba(255,255,255,0.28)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = sheen;
    g.beginPath();
    g.ellipse(-0.5, -3.4, 8.6, 2.3, 0, 0, TAU);
    g.fill();
    g.restore();

    // lateral line, gill cover, pectoral fin
    g.strokeStyle = "rgba(255,255,255,0.22)";
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(-5.2, -0.4);
    g.quadraticCurveTo(2, -1.3, 9, -0.2);
    g.stroke();
    g.strokeStyle = "rgba(0,10,20,0.35)";
    g.lineWidth = 0.55;
    g.beginPath();
    g.arc(-4.8, 0.2, 4.3, -1.15, 1.15);
    g.stroke();
    g.fillStyle = tone(f.color, 0.25);
    g.globalAlpha = 0.55;
    g.beginPath();
    g.moveTo(-3.6, 1.6);
    g.quadraticCurveTo(0.6, 2.2, 1.8, 5.4);
    g.quadraticCurveTo(-1.6, 4.6, -3.6, 1.6);
    g.fill();
    g.globalAlpha = 1;

    // glassy eye
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    g.arc(-7.4, -1, 1.55, 0, TAU);
    g.fill();
    g.fillStyle = "#14202b";
    g.beginPath();
    g.arc(-7.45, -1, 1.1, 0, TAU);
    g.fill();
    g.fillStyle = "#000";
    g.beginPath();
    g.arc(-7.5, -1, 0.55, 0, TAU);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(-7.9, -1.5, 0.35, 0, TAU);
    g.fill();

    sp = c;
    fishSprites.set(key, sp);
    return sp;
  }

  function drawFish(f, t) {
    const s = f.size / 20;
    const wag = Math.sin(t * (5 + f.z * 3) + f.phase);

    ctx.save();
    ctx.translate(f.x, f.y + Math.sin(t * (0.6 + f.z * 0.5) + f.phase) * f.wobble);
    ctx.rotate(Math.sin(t * 0.7 + f.phase) * 0.05 * f.dir);
    // The fish is drawn facing left, so mirror it when it swims right.
    ctx.scale(-f.dir * s, s);
    ctx.globalAlpha = f.alpha;

    // forked tail with rays, the only animated part
    ctx.globalAlpha = f.alpha * 0.85;
    ctx.fillStyle = tone(f.color, -0.12);
    ctx.beginPath();
    ctx.moveTo(8.8, -1.3);
    ctx.quadraticCurveTo(13 + wag, -3.6 + wag * 1.4, 18.4, -8 + wag * 3.4);
    ctx.quadraticCurveTo(14.6, 0 + wag * 1.2, 18.4, 8 + wag * 3.4);
    ctx.quadraticCurveTo(13 + wag, 3.6 + wag * 1.4, 8.8, 1.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 0.35;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(9.2, i * 0.7);
      ctx.lineTo(16.4 + wag * 0.4, i * 5.6 + wag * 2.4);
      ctx.stroke();
    }

    // the pre-painted body
    ctx.globalAlpha = f.alpha;
    ctx.drawImage(getFishSprite(f), -13, -9, 26, 18);
    if (f.size >= 9 && hatOn(f)) drawSantaHat(-6.6, -5.4, 0.78, 0.55, t, f.phase);

    ctx.restore();
  }

  function drawJelly(j, t) {
    if (j.rgbFor !== j.color) {
      j.rgbFor = j.color;
      const m = String(j.color).match(/(\d+)\D+(\d+)\D+(\d+)/);
      j.rgb = m ? `${m[1]}, ${m[2]}, ${m[3]}` : "150, 230, 255";
    }
    const rgb = j.rgb;
    const bob = Math.sin(t * 0.7 + j.phase);
    const y = j.y + bob * 6;
    const r = j.r;
    // the bell pulses: it squeezes up and out, then relaxes
    const pulse = Math.sin(t * 1.5 + j.phase);
    const sx = 1 + pulse * 0.07;
    const sy = 1 - pulse * 0.09;

    ctx.save();
    ctx.translate(j.x + Math.sin(t * 0.3 + j.phase) * j.drift, y);

    // soft glow around the bell, from a cached sprite instead of a shadow blur
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.28;
    ctx.drawImage(glowSprite(rgb), -r * 1.9, -r * 1.7, r * 3.8, r * 3.4);
    ctx.restore();

    // trailing tentacles: fine, wavy and fading with length
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i += 1) {
      const ox = (i - 4) * r * 0.2;
      const len = r * (1.9 + ((i * 37) % 5) * 0.16);
      ctx.beginPath();
      ctx.moveTo(ox, r * 0.2);
      for (let k = 1; k <= 8; k += 1) {
        const u = k / 8;
        ctx.lineTo(
          ox + Math.sin(t * 1.3 + i * 0.9 + j.phase - u * 4.5) * (2 + u * 7) * (0.6 + 0.4 * u),
          r * 0.2 + u * len
        );
      }
      ctx.strokeStyle = `rgba(${rgb}, 0.38)`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    // frilly oral arms under the bell
    for (let i = 0; i < 4; i += 1) {
      const ox = (i - 1.5) * r * 0.2;
      ctx.beginPath();
      ctx.moveTo(ox, r * 0.2);
      for (let k = 1; k <= 7; k += 1) {
        const u = k / 7;
        ctx.lineTo(ox + Math.sin(t * 1.7 + i * 1.7 + j.phase - u * 6) * (1.4 + u * 2.4), r * 0.2 + u * r * 1.05);
      }
      ctx.strokeStyle = `rgba(${rgb}, 0.42)`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // the translucent bell: dense at the rim, clear in the middle
    ctx.scale(sx, sy);
    const bellPath = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.84, 0, Math.PI, 0);
      ctx.quadraticCurveTo(r * 0.62, r * 0.26, 0, r * 0.28);
      ctx.quadraticCurveTo(-r * 0.62, r * 0.26, -r, 0);
      ctx.closePath();
    };
    const bg = ctx.createRadialGradient(0, -r * 0.3, r * 0.1, 0, -r * 0.05, r * 1.05);
    bg.addColorStop(0, `rgba(${rgb}, 0.16)`);
    bg.addColorStop(0.7, `rgba(${rgb}, 0.28)`);
    bg.addColorStop(1, `rgba(${rgb}, 0.62)`);
    ctx.fillStyle = bg;
    bellPath();
    ctx.fill();

    ctx.save();
    bellPath();
    ctx.clip();
    // radial canals running up the bell
    ctx.strokeStyle = `rgba(${rgb}, 0.35)`;
    ctx.lineWidth = 0.7;
    for (let i = -3; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.2);
      ctx.quadraticCurveTo(i * r * 0.26, -r * 0.35, i * r * 0.3, -r * 0.8);
      ctx.stroke();
    }
    // glowing gonad horseshoes
    ctx.strokeStyle = `rgba(255, 255, 255, 0.5)`;
    ctx.lineWidth = 1.5;
    for (const gx of [-0.34, 0.34]) {
      ctx.beginPath();
      ctx.arc(gx * r, -r * 0.18, r * 0.2, Math.PI * 0.1, Math.PI * 1.05);
      ctx.stroke();
    }
    // a bright dome highlight
    const hl = ctx.createLinearGradient(0, -r * 0.84, 0, -r * 0.2);
    hl.addColorStop(0, "rgba(255,255,255,0.32)");
    hl.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.ellipse(-r * 0.12, -r * 0.5, r * 0.62, r * 0.32, -0.1, 0, TAU);
    ctx.fill();
    ctx.restore();

    if (hatOn(j)) drawSantaHat(0, -r * 0.8, r / 15, 0.12, t, j.phase);

    // rim light and scalloped margin
    bellPath();
    ctx.strokeStyle = `rgba(255, 255, 255, 0.34)`;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.restore();
  }

  function drawManta(t) {
    if (!manta) return;
    const { x, y, size, dir, phase, alpha } = manta;
    const flap = Math.sin(t * 1.4 + phase);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.globalAlpha = alpha;

    const wing = () => {
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.1);
      ctx.bezierCurveTo(size * 0.45, -size * 0.34 - flap * size * 0.16, size * 0.9, -size * 0.1 - flap * size * 0.2, size * 0.34, size * 0.16);
      ctx.quadraticCurveTo(size * 0.15, size * 0.3, 0, size * 0.3);
      ctx.quadraticCurveTo(-size * 0.15, size * 0.3, -size * 0.34, size * 0.16);
      ctx.bezierCurveTo(-size * 0.9, -size * 0.1 - flap * size * 0.2, -size * 0.45, -size * 0.34 - flap * size * 0.16, 0, -size * 0.1);
      ctx.closePath();
    };

    // dark back that pales toward the wing tips and the leading edge
    const g = ctx.createLinearGradient(-size * 0.9, 0, size * 0.9, 0);
    g.addColorStop(0, "rgba(40, 80, 104, 0.7)");
    g.addColorStop(0.3, P.manta);
    g.addColorStop(0.5, P.manta);
    g.addColorStop(0.7, P.manta);
    g.addColorStop(1, "rgba(40, 80, 104, 0.7)");
    ctx.fillStyle = g;
    wing();
    ctx.fill();

    ctx.save();
    wing();
    ctx.clip();
    // pale shoulder patches, the pattern that identifies each manta
    ctx.fillStyle = "rgba(220, 240, 250, 0.3)";
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(sx * size * 0.15, -size * 0.1, size * 0.1, size * 0.045, sx * 0.5, 0, TAU);
      ctx.fill();
    }
    // a lit leading edge and darker trailing edge give the wings thickness
    const edge = ctx.createLinearGradient(0, -size * 0.34, 0, size * 0.3);
    edge.addColorStop(0, "rgba(160, 220, 240, 0.22)");
    edge.addColorStop(0.5, "rgba(160, 220, 240, 0)");
    edge.addColorStop(1, "rgba(0, 12, 20, 0.3)");
    ctx.fillStyle = edge;
    ctx.fillRect(-size, -size * 0.4, size * 2, size * 0.8);
    ctx.restore();

    // cephalic fins and a tapering tail
    ctx.strokeStyle = P.manta;
    ctx.lineCap = "round";
    ctx.lineWidth = 3;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * size * 0.04, -size * 0.1);
      ctx.quadraticCurveTo(sx * size * 0.06, -size * 0.2, sx * size * 0.1, -size * 0.19);
      ctx.stroke();
    }
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.28);
    ctx.quadraticCurveTo(size * 0.06, size * 0.7, -size * 0.02, size * 1.05);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-size * 0.02, size * 0.9);
    ctx.lineTo(-size * 0.04, size * 1.18);
    ctx.stroke();

    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* deep-sea visitors: drawing                                          */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* bioluminescence: soft aura, glowing body rim, pulsing light spots    */
  /* ------------------------------------------------------------------ */

  // Glow is drawn from small pre-rendered sprites. canvas shadowBlur is far
  // too slow to run on dozens of shapes every frame.
  const glowSprites = new Map();

  function glowSprite(rgb) {
    let sp = glowSprites.get(rgb);
    if (sp) return sp;
    sp = document.createElement("canvas");
    sp.width = sp.height = 48;
    const g = sp.getContext("2d");
    const grad = g.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, `rgba(${rgb}, 1)`);
    grad.addColorStop(0.25, `rgba(${rgb}, 0.55)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 48, 48);
    glowSprites.set(rgb, sp);
    return sp;
  }

  /** Soft coloured haze behind a creature (local, already-scaled coords). */
  function bioAura(rx, ry, rgb, t, phase) {
    const k = theme === "dark" ? 1 : 0.35;
    const pulse = 0.8 + 0.2 * Math.sin(t * 0.9 + phase);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= 0.22 * k * pulse;
    ctx.drawImage(glowSprite(rgb), -rx, -ry, rx * 2, ry * 2);
    ctx.restore();
  }


  /** Glowing dots whose brightness ripples along the body like a wave. */
  function bioDots(dots, rgb, t, phase, r) {
    const k = theme === "dark" ? 1 : 0.5;
    const sp = glowSprite(rgb);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const base = ctx.globalAlpha;
    for (let i = 0; i < dots.length; i += 1) {
      const wave = 0.5 + 0.5 * Math.sin(t * 1.7 - i * 0.55 + phase);
      ctx.globalAlpha = base * (0.3 + 0.7 * wave) * k;
      const d = r * (3.2 + wave * 1.6);
      ctx.drawImage(sp, dots[i][0] - d, dots[i][1] - d, d * 2, d * 2);
    }
    ctx.restore();
  }

  /** A glowing line: a wide faint stroke under a thin bright one. */
  function bioLine(trace, rgb, width, alpha) {
    const k = theme === "dark" ? 1 : 0.5;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.beginPath();
    trace();
    ctx.strokeStyle = `rgba(${rgb}, ${0.18 * alpha * k})`;
    ctx.lineWidth = width * 4;
    ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb}, ${alpha * k})`;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* more residents: seahorse, dolphin, lanternfish              */
  /* ------------------------------------------------------------------ */

  /** A tapered ribbon along a list of points, in three passes (shadow, colour, light). */
  function ribbon(pts, w0, w1, dark, base, light) {
    const n = pts.length - 1;
    const pass = (color, extra, scale, dy) => {
      ctx.strokeStyle = color;
      for (let i = 1; i <= n; i += 1) {
        const w = (w0 + (w1 - w0) * (i / n)) * scale + extra;
        ctx.lineWidth = Math.max(0.6, w);
        ctx.beginPath();
        ctx.moveTo(pts[i - 1][0], pts[i - 1][1] + dy);
        ctx.lineTo(pts[i][0], pts[i][1] + dy);
        ctx.stroke();
      }
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    pass(dark, 1.2, 1, 0);
    pass(base, 0, 1, 0);
    if (light) pass(light, 0, 0.25, -0.35);
  }

  function drawSeahorse(c, t) {
    const s = c.size / 40;
    const bob = Math.sin(t * 0.8 + c.phase) * 3;
    const flick = Math.sin(t * 3 + c.phase);
    const base = c.hue || "#ffb454";

    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(c.dir * s, s);
    ctx.rotate(Math.sin(t * 0.7 + c.phase) * 0.08);
    ctx.globalAlpha = theme === "dark" ? 0.95 : 0.88;

    // body spine: head, neck, belly, back, then a curling tail
    const curl = Math.sin(t * 1.3 + c.phase) * 1.5;
    const spine = [
      [5, -19], [1.5, -13], [-2, -5], [-2.5, 4], [0, 12], [4, 18 + curl],
      [6.5, 24], [3.5, 28], [-0.5, 25.5], [-0.8, 21.5],
    ];
    ribbon(spine, 8.5, 2.2, tone(base, -0.5), base, tone(base, 0.55));

    // snout, crest and eye
    ctx.strokeStyle = tone(base, -0.35);
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(6, -19);
    ctx.lineTo(15, -17.6);
    ctx.stroke();
    ctx.strokeStyle = base;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(6, -19);
    ctx.lineTo(14.6, -17.8);
    ctx.stroke();
    ctx.strokeStyle = tone(base, -0.3);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(3, -23);
    ctx.lineTo(1, -26 + flick * 0.3);
    ctx.moveTo(5, -23.5);
    ctx.lineTo(5.6, -27);
    ctx.stroke();
    ctx.fillStyle = "#12202a";
    ctx.beginPath();
    ctx.arc(4.2, -20, 1.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(3.7, -20.5, 0.5, 0, TAU);
    ctx.fill();

    if (hatOn(c)) drawSantaHat(4, -23, 0.85, -0.3, t, c.phase);

    // belly ridges
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 0.7;
    for (let i = 1; i < 6; i += 1) {
      const p = spine[i];
      ctx.beginPath();
      ctx.moveTo(p[0] - 3.6, p[1] - 0.8);
      ctx.quadraticCurveTo(p[0] + 0.5, p[1] + 1.8, p[0] + 3.4, p[1] - 0.6);
      ctx.stroke();
    }

    // the rippling dorsal fin
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(-3.6, -8);
    for (let i = 0; i <= 6; i += 1) {
      const u = i / 6;
      ctx.lineTo(-7.5 - Math.sin(t * 14 + u * 5 + c.phase) * 1.2, -8 + u * 15);
    }
    ctx.lineTo(-3.6, 7);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawDolphin(c, t) {
    const s = c.size / 100;
    // The body is a spine that ripples from nose to tail, so the whole animal
    // flexes as it swims. The arc it travels on tilts it up and down.
    const slope = Math.cos(t * c.w + c.phase) * c.amp * c.w;
    const pitch = Math.max(-0.55, Math.min(0.55, Math.atan2(slope, c.speed * (c.speedMul || 1)))) * c.dir;
    const beatSpeed = 4.6 + Math.abs(Math.cos(t * c.w + c.phase)) * 1.2;
    const wave = t * beatSpeed + c.phase;
    const N = 20;

    // thickness along the body (u = 0 at the beak, 1 at the tail stock)
    const thick = (u) => {
      if (u < 0.1) return 1.5 + u * 40;
      if (u < 0.38) return 5.5 + (u - 0.1) * 36;
      return Math.max(2.4, 15.6 * Math.pow(1 - (u - 0.38) / 0.62, 0.95));
    };

    const spine = [];
    for (let i = 0; i <= N; i += 1) {
      const u = i / N;
      spine.push({
        x: 62 - u * 120,
        y: Math.sin(wave - u * 3.4) * 7.5 * Math.pow(u, 1.35) - (1 - u) * 1.2,
        h: thick(u),
      });
    }

    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.dir * s, s);
    ctx.rotate(pitch * 0.9);
    ctx.globalAlpha = theme === "dark" ? 0.94 : 0.86;

    // tail flukes, set at the end of the spine along its last direction
    const tip = spine[N];
    const prev = spine[N - 2];
    const tailAng = Math.atan2(tip.y - prev.y, tip.x - prev.x);
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(tailAng + Math.PI + Math.sin(wave - 3.4) * 0.22);
    ctx.fillStyle = "#35546f";
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.bezierCurveTo(6, -3, 14, -13, 22, -17);
    ctx.bezierCurveTo(17, -7, 14, -2, 12, 0);
    ctx.bezierCurveTo(14, 2, 17, 7, 22, 17);
    ctx.bezierCurveTo(14, 13, 6, 3, -2, 0);
    ctx.fill();
    ctx.restore();

    // pectoral fin, trailing and flicking slightly
    const pf = spine[6];
    ctx.save();
    ctx.translate(pf.x, pf.y + pf.h * 0.55);
    ctx.rotate(0.35 + Math.sin(wave * 0.9) * 0.18);
    ctx.fillStyle = "#35546f";
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.quadraticCurveTo(-1, 14, -14, 18);
    ctx.quadraticCurveTo(-6, 8, -8, 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // the body: dark back to pale belly
    const body = ctx.createLinearGradient(0, -17, 0, 17);
    if (theme === "dark") {
      body.addColorStop(0, "#2a4764");
      body.addColorStop(0.5, "#5d7f9c");
      body.addColorStop(1, "#d3e0e8");
    } else {
      body.addColorStop(0, "#4b7a96");
      body.addColorStop(0.5, "#8db2c4");
      body.addColorStop(1, "#e6f1f5");
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(spine[0].x, spine[0].y - spine[0].h * 0.9);
    for (let i = 1; i <= N; i += 1) ctx.lineTo(spine[i].x, spine[i].y - spine[i].h * 1.05);
    for (let i = N; i >= 0; i -= 1) ctx.lineTo(spine[i].x, spine[i].y + spine[i].h * 0.82);
    ctx.closePath();
    ctx.fill();

    // dorsal fin rising from the back
    const df = spine[8];
    ctx.fillStyle = "#35546f";
    ctx.beginPath();
    ctx.moveTo(df.x + 9, df.y - df.h * 1.05);
    ctx.quadraticCurveTo(df.x - 1, df.y - df.h * 1.05 - 20, df.x - 12, df.y - df.h * 1.05 - 16 + Math.sin(wave - 1.4) * 2);
    ctx.quadraticCurveTo(df.x - 6, df.y - df.h * 1.05 - 8, df.x - 11, df.y - df.h * 0.9);
    ctx.closePath();
    ctx.fill();

    // mouth, eye and a light along the back
    const mo = spine[1];
    ctx.strokeStyle = "rgba(20, 40, 56, 0.6)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(spine[0].x - 1, spine[0].y + spine[0].h * 0.35);
    ctx.quadraticCurveTo(mo.x - 4, mo.y + mo.h * 0.9, spine[3].x + 2, spine[3].y + spine[3].h * 0.45);
    ctx.stroke();
    const ey = spine[3];
    ctx.fillStyle = "#0e1a24";
    ctx.beginPath();
    ctx.arc(ey.x - 1, ey.y - ey.h * 0.2, 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(ey.x - 1.6, ey.y - ey.h * 0.2 - 0.7, 0.7, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = "rgba(190, 235, 255, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(spine[4].x, spine[4].y - spine[4].h * 0.82);
    for (let i = 5; i <= 12; i += 1) ctx.lineTo(spine[i].x, spine[i].y - spine[i].h * 0.8);
    ctx.stroke();
    ctx.restore();

    if (hatOn(c)) drawSantaHat(spine[3].x + 3, spine[3].y - spine[3].h * 1.05 + 1, 1.35, -0.45, t, c.phase);

    ctx.restore();
  }

  function drawLantern(c, t) {
    const s = c.size / 18;
    const wag = Math.sin(t * 6 + c.phase);

    ctx.save();
    ctx.translate(c.x, c.y + Math.sin(t * 0.9 + c.phase) * 2);
    ctx.scale(c.dir * s, s);
    ctx.globalAlpha = theme === "dark" ? 0.95 : 0.85;

    bioAura(26, 14, "110, 235, 255", t, c.phase);

    // tail and slim body
    ctx.fillStyle = "#16283a";
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-15, -4.5 + wag * 2);
    ctx.lineTo(-15, 4.5 + wag * 2);
    ctx.closePath();
    ctx.fill();
    const bg = ctx.createLinearGradient(0, -5, 0, 5);
    bg.addColorStop(0, "#0b1624");
    bg.addColorStop(1, "#3b5a74");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.bezierCurveTo(8, -5, -2, -5.4, -9, -1.4);
    ctx.lineTo(-9, 1.4);
    ctx.bezierCurveTo(-2, 5.4, 8, 5, 11, 0);
    ctx.fill();

    // big eye, then the rows of glowing photophores that give it its name
    ctx.fillStyle = "#cfe6f0";
    ctx.beginPath();
    ctx.arc(7.4, -0.8, 1.7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#04080e";
    ctx.beginPath();
    ctx.arc(7.6, -0.8, 1.1, 0, TAU);
    ctx.fill();
    const dots = [];
    for (let i = 0; i < 9; i += 1) dots.push([5 - i * 1.7, 2.3 - Math.abs(i - 4) * 0.12]);
    bioDots(dots, "120, 240, 255", t, c.phase, 0.65);
    bioDots([[9, -2.6], [-6, -3.2]], "170, 255, 220", t, c.phase + 1, 0.7);

    ctx.restore();
  }

  const FLASH_RGB = { whale: "90, 220, 255", shark: "190, 130, 255", turtle: "110, 255, 214", angler: "255, 120, 220", dolphin: "130, 220, 255", seahorse: "255, 200, 120", lantern: "120, 240, 255" };

  function drawDeep(c, t) {
    if (c.type === "whale") drawWhale(c, t);
    else if (c.type === "shark") drawShark(c, t);
    else if (c.type === "turtle") drawTurtle(c, t);
    else if (c.type === "seahorse") drawSeahorse(c, t);
    else if (c.type === "dolphin") drawDolphin(c, t);
    else if (c.type === "lantern") drawLantern(c, t);
    else drawAngler(c, t);

    // A well-fed creature lights up for a moment.
    if (c.flash > 0) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.globalAlpha = Math.min(1, c.flash);
      for (let i = 0; i < 3; i += 1) bioAura(c.size * 1.3, c.size * 0.75, FLASH_RGB[c.type] || FLASH_RGB.whale, t, 0);
      ctx.restore();
    }
  }

  function drawWhale(c, t) {
    const s = c.size / 210;
    const bob = Math.sin(t * 0.5 + c.phase) * 4;
    const fluke = Math.sin(t * 0.8 + c.phase);
    // the tail sweeps, the flipper sculls and the dorsal fin flexes in the flow
    const tailAng = Math.sin(t * 0.9 + c.phase) * 0.2;
    const finAng = Math.sin(t * 1.1 + c.phase + 1) * 0.32;
    const dorsalAng = Math.sin(t * 0.9 + c.phase + 0.8) * 0.07;

    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(c.dir * s, s);
    ctx.rotate(Math.sin(t * 0.9 + c.phase + 1.3) * 0.03); // the whole body pitches with each stroke
    ctx.globalAlpha = theme === "dark" ? 0.9 : 0.72;

    bioAura(170, 80, "80, 210, 255", t, c.phase);
    {
      const wg = ctx.createLinearGradient(0, -36, 0, 34);
      if (theme === "dark") {
        wg.addColorStop(0, "rgba(2, 12, 32, 0.97)");
        wg.addColorStop(0.55, P.whale);
        wg.addColorStop(1, "rgba(58, 98, 132, 0.93)");
      } else {
        wg.addColorStop(0, "rgba(10, 60, 80, 0.55)");
        wg.addColorStop(1, "rgba(130, 195, 210, 0.5)");
      }
      ctx.fillStyle = wg;
    }

    // tail flukes, swinging about the tail stock
    ctx.save();
    ctx.translate(-88, 0);
    ctx.rotate(tailAng);
    ctx.translate(88, 0);
    ctx.beginPath();
    ctx.moveTo(-86, -2);
    ctx.bezierCurveTo(-108, -10 + fluke * 6, -124, -22 + fluke * 8, -132, -30 + fluke * 8);
    ctx.bezierCurveTo(-116, -16 + fluke * 5, -100, -8 + fluke * 3, -94, 0);
    ctx.bezierCurveTo(-100, 8 + fluke * 3, -116, 16 + fluke * 5, -132, 30 + fluke * 8);
    ctx.bezierCurveTo(-124, 22 + fluke * 8, -108, 10 + fluke * 6, -86, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // body
    ctx.beginPath();
    ctx.moveTo(98, 1);
    ctx.bezierCurveTo(86, -24, 44, -38, -8, -34);
    ctx.bezierCurveTo(-46, -31, -74, -18, -92, -2);
    ctx.bezierCurveTo(-74, 14, -46, 27, -8, 30);
    ctx.bezierCurveTo(44, 34, 86, 22, 98, 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.whaleLine;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // pectoral fin, rowing from its root
    ctx.save();
    ctx.translate(32, 18);
    ctx.rotate(finAng);
    ctx.translate(-32, -18);
    ctx.beginPath();
    ctx.moveTo(38, 18);
    ctx.quadraticCurveTo(30, 44, 6, 56);
    ctx.quadraticCurveTo(14, 34, 16, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // dorsal fin
    ctx.save();
    ctx.translate(-44, -28);
    ctx.rotate(dorsalAng);
    ctx.translate(44, 28);
    ctx.beginPath();
    ctx.moveTo(-40, -30);
    ctx.quadraticCurveTo(-48, -44, -58, -44);
    ctx.quadraticCurveTo(-54, -34, -56, -26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (hatOn(c)) drawSantaHat(58, -29, 3.6, -0.4, t, c.phase);

    // mouth line
    ctx.strokeStyle = P.whaleLine;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(96, 6);
    ctx.quadraticCurveTo(70, 14, 48, 10);
    ctx.stroke();

    // eye
    ctx.fillStyle = P.creatureEye;
    ctx.beginPath();
    ctx.arc(66, -6, 2.6, 0, TAU);
    ctx.fill();

    // belly pleats
    ctx.strokeStyle = P.whaleLine;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(92 - i * 8, 10 + i * 5);
      ctx.quadraticCurveTo(58 - i * 10, 22 + i * 5, 20 - i * 8, 20 + i * 5);
      ctx.stroke();
    }

    // back highlight
    ctx.strokeStyle = P.whaleLine;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(80, -22);
    ctx.quadraticCurveTo(36, -34, -20, -30);
    ctx.stroke();

    // glowing markings: a travelling wave of light along flank and back
    const flank = [];
    const back = [];
    for (let i = 0; i < 12; i += 1) {
      const x = 76 - i * 14;
      flank.push([x, 4 + Math.sin(i * 0.6) * 3 + i * 0.4]);
      if (i < 10) back.push([x - 4, -20 - Math.cos(i * 0.28) * 4]);
    }
    bioDots(flank, "110, 235, 255", t, c.phase, 1.9);
    bioDots(back, "150, 190, 255", t, c.phase + 1.2, 1.5);
    bioLine(() => {
      ctx.moveTo(80, -22);
      ctx.quadraticCurveTo(36, -34, -20, -30);
    }, "120, 235, 255", 1.4, 0.55);
    bioLine(() => {
      ctx.translate(32, 18);
      ctx.rotate(finAng);
      ctx.translate(-32, -18);
      ctx.moveTo(38, 18);
      ctx.quadraticCurveTo(30, 44, 6, 56);
    }, "120, 235, 255", 1.2, 0.5);
    bioLine(() => {
      ctx.translate(-88, 0);
      ctx.rotate(tailAng);
      ctx.translate(88, 0);
      ctx.moveTo(-94, 0);
      ctx.bezierCurveTo(-108, -10 + fluke * 6, -124, -22 + fluke * 8, -132, -30 + fluke * 8);
    }, "150, 190, 255", 1.1, 0.5);

    ctx.restore();
  }

  function drawShark(c, t) {
    const s = c.size / 100;
    const sway = Math.sin(t * 1.5 + c.phase);
    // a quick side-to-side tail beat, flippers that adjust, a dorsal fin that leans
    const tailAng = Math.sin(t * 3 + c.phase) * 0.3;
    const finAng = Math.sin(t * 1.7 + c.phase) * 0.24;
    const dorsalAng = Math.sin(t * 1.5 + c.phase + 1) * 0.06;

    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.dir * s, s);
    ctx.rotate(Math.sin(t * 3 + c.phase + 0.7) * 0.025); // the body snakes with the beat
    ctx.globalAlpha = theme === "dark" ? 0.92 : 0.75;

    bioAura(90, 44, "170, 110, 255", t, c.phase);
    {
      const sg = ctx.createLinearGradient(0, -22, 0, 22);
      if (theme === "dark") {
        sg.addColorStop(0, "rgba(10, 8, 34, 0.97)");
        sg.addColorStop(0.5, P.shark);
        sg.addColorStop(1, "rgba(122, 142, 184, 0.92)");
      } else {
        sg.addColorStop(0, "rgba(14, 64, 82, 0.6)");
        sg.addColorStop(1, "rgba(150, 205, 220, 0.5)");
      }
      ctx.fillStyle = sg;
    }

    // tail, sweeping about the tail stock
    ctx.save();
    ctx.translate(-40, 0);
    ctx.rotate(tailAng);
    ctx.translate(40, 0);
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.quadraticCurveTo(-54, -2 + sway * 2, -64, -20 + sway * 5);
    ctx.quadraticCurveTo(-50, -8, -44, -1);
    ctx.quadraticCurveTo(-50, 6, -46, 12 + sway * 4);
    ctx.quadraticCurveTo(-54, 8 + sway * 4, -40, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // body
    ctx.beginPath();
    ctx.moveTo(66, 0);
    ctx.bezierCurveTo(48, -16, 12, -22, -26, -10);
    ctx.quadraticCurveTo(-40, -4, -40, 0);
    ctx.quadraticCurveTo(-40, 5, -26, 10);
    ctx.bezierCurveTo(12, 22, 48, 16, 66, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.sharkLine;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // dorsal fin
    ctx.save();
    ctx.translate(-15, -17);
    ctx.rotate(dorsalAng);
    ctx.translate(15, 17);
    ctx.beginPath();
    ctx.moveTo(-2, -18);
    ctx.lineTo(-12, -46);
    ctx.lineTo(-28, -16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // pectoral fin
    ctx.save();
    ctx.translate(14, 8);
    ctx.rotate(finAng);
    ctx.translate(-14, -8);
    ctx.beginPath();
    ctx.moveTo(16, 8);
    ctx.quadraticCurveTo(10, 26, -8, 30);
    ctx.quadraticCurveTo(2, 16, 2, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (hatOn(c)) drawSantaHat(40, -13.5, 1.45, -0.45, t, c.phase);

    // gills
    ctx.strokeStyle = P.sharkLine;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(40 - i * 5, -6 + i * 2);
      ctx.quadraticCurveTo(38 - i * 5, 2 + i * 2, 40 - i * 5, 8 + i * 2);
      ctx.stroke();
    }

    // eye
    ctx.fillStyle = P.creatureEye;
    ctx.beginPath();
    ctx.arc(50, -4, 2, 0, TAU);
    ctx.fill();

    // mouth hint
    ctx.strokeStyle = P.sharkLine;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(64, 4);
    ctx.quadraticCurveTo(54, 8, 46, 7);
    ctx.stroke();

    // lateral line of light and glowing fin tips
    const lat = [];
    for (let i = 0; i < 11; i += 1) lat.push([40 - i * 7, -2 + Math.sin(i * 0.5) * 1.6]);
    bioDots(lat, "200, 150, 255", t, c.phase, 1.5);
    bioDots([[-12, -40], [-60, -17], [8, 24]], "120, 235, 255", t, c.phase, 1.7);
    bioLine(() => {
      ctx.translate(-15, -17);
      ctx.rotate(dorsalAng);
      ctx.translate(15, 17);
      ctx.moveTo(-2, -18);
      ctx.lineTo(-12, -46);
      ctx.lineTo(-28, -16);
    }, "190, 140, 255", 1.1, 0.5);

    ctx.restore();
  }

  function drawTurtle(c, t) {
    const s = c.size / 50;
    const paddle = Math.sin(t * 1.25 + c.phase);
    const bob = Math.sin(t * 0.8 + c.phase) * 3;

    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(c.dir * s, s);
    ctx.globalAlpha = theme === "dark" ? 0.9 : 0.78;

    bioAura(48, 30, "90, 255, 200", t, c.phase);

    // rear flipper
    ctx.save();
    ctx.translate(-19, 8);
    ctx.rotate(0.5 - paddle * 0.4);
    ctx.fillStyle = P.turtleSkin;
    ctx.beginPath();
    ctx.ellipse(0, 8, 6, 12, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // front flipper (near)
    ctx.save();
    ctx.translate(16, 6);
    ctx.rotate(-0.5 + paddle * 0.5);
    ctx.fillStyle = P.turtleSkin;
    ctx.beginPath();
    ctx.ellipse(0, 13, 9, 18, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // shell
    {
      const tg = ctx.createRadialGradient(-6, -6, 2, -2, 0, 28);
      tg.addColorStop(0, theme === "dark" ? "rgba(30, 96, 92, 0.97)" : "rgba(60, 150, 140, 0.8)");
      tg.addColorStop(0.6, P.turtleShell);
      tg.addColorStop(1, theme === "dark" ? "rgba(2, 18, 24, 0.98)" : "rgba(14, 80, 78, 0.75)");
      ctx.fillStyle = tg;
    }
    ctx.strokeStyle = P.turtleLine;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 27, 19, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // shell plates
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 12, 9, 0, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * TAU + 0.4;
      ctx.beginPath();
      ctx.moveTo(-2 + Math.cos(a) * 12, Math.sin(a) * 9);
      ctx.lineTo(-2 + Math.cos(a) * 26, Math.sin(a) * 18.5);
      ctx.stroke();
    }

    // head + eye
    ctx.fillStyle = P.turtleSkin;
    ctx.beginPath();
    ctx.ellipse(28, -3, 9, 7, -0.16, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.creatureEye;
    ctx.beginPath();
    ctx.arc(31, -6, 1.6, 0, TAU);
    ctx.fill();

    if (hatOn(c)) drawSantaHat(28, -8.5, 1, -0.4, t, c.phase);

    // tail
    ctx.fillStyle = P.turtleSkin;
    ctx.beginPath();
    ctx.moveTo(-28, 3);
    ctx.lineTo(-38, 8);
    ctx.lineTo(-27, 10);
    ctx.closePath();
    ctx.fill();

    // glowing shell plates and speckled flippers
    bioLine(() => {
      ctx.ellipse(-2, 0, 12, 9, 0, 0, TAU);
    }, "110, 255, 214", 1.3, 0.7);
    bioLine(() => {
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * TAU + 0.4;
        ctx.moveTo(-2 + Math.cos(a) * 12, Math.sin(a) * 9);
        ctx.lineTo(-2 + Math.cos(a) * 26, Math.sin(a) * 18.5);
      }
    }, "110, 255, 214", 1, 0.5);
    const rim = [];
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * TAU;
      rim.push([-2 + Math.cos(a) * 27, Math.sin(a) * 19]);
    }
    bioDots(rim, "130, 255, 230", t, c.phase, 1.2);
    bioDots([[16, 18], [18, 26], [14, 32], [28, -3], [-19, 14]], "255, 150, 230", t, c.phase + 2, 1.3);

    ctx.restore();
  }

  function drawAngler(c, t) {
    const s = c.size / 40;
    const wag = Math.sin(t * 2.4 + c.phase);
    const bob = Math.sin(t * 1.1 + c.phase) * 2;

    // The lure leans toward the pointer when it is nearby.
    let reachX = 0;
    let reachY = 0;
    if (pointerIsOn()) {
      const dx = pointer.x - c.x;
      const dy = pointer.y - c.y;
      const d = Math.hypot(dx, dy);
      if (d < 230 && d > 1) {
        const k = 1 - d / 230;
        reachX = c.dir * (dx / d) * 21 * k;
        reachY = (dy / d) * 15 * k;
      }
    }

    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.scale(c.dir * s, s);
    ctx.globalAlpha = theme === "dark" ? 0.95 : 0.8;

    bioAura(54, 40, "255, 110, 220", t, c.phase);

    // tail
    {
      const ag = ctx.createLinearGradient(0, -24, 0, 24);
      ag.addColorStop(0, theme === "dark" ? "rgba(14, 4, 24, 0.97)" : "rgba(10, 50, 66, 0.8)");
      ag.addColorStop(0.55, P.angler);
      ag.addColorStop(1, theme === "dark" ? "rgba(58, 30, 74, 0.94)" : "rgba(60, 120, 140, 0.7)");
      ctx.fillStyle = ag;
    }
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(-26, -10 + wag * 3, -34, -16 + wag * 4);
    ctx.quadraticCurveTo(-28, 0, -34, 16 + wag * 4);
    ctx.quadraticCurveTo(-26, 10 + wag * 3, -16, 0);
    ctx.closePath();
    ctx.fill();

    // body
    ctx.beginPath();
    ctx.moveTo(26, 4);
    ctx.bezierCurveTo(24, -16, 2, -26, -12, -14);
    ctx.bezierCurveTo(-24, -4, -22, 14, -10, 20);
    ctx.bezierCurveTo(4, 27, 24, 18, 26, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = P.anglerLine;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // jaw
    ctx.strokeStyle = P.anglerLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(26, 4);
    ctx.quadraticCurveTo(14, 12, 2, 14);
    ctx.stroke();

    // teeth
    ctx.fillStyle = "rgba(240, 255, 250, 0.85)";
    for (let i = 0; i < 4; i += 1) {
      const x = 20 - i * 5;
      const y = 6 + i * 1.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 1.6, y + 3.4);
      ctx.lineTo(x + 1.6, y + 2.4);
      ctx.closePath();
      ctx.fill();
    }

    // eye
    ctx.fillStyle = P.creatureEye;
    ctx.beginPath();
    ctx.arc(10, -7, 2.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(2, 14, 18, 0.85)";
    ctx.beginPath();
    ctx.arc(10.5, -7, 1, 0, TAU);
    ctx.fill();

    // lure rod
    ctx.strokeStyle = P.anglerLine;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8, -18);
    ctx.quadraticCurveTo(6, -34, 18 + reachX, -36 + reachY);
    ctx.stroke();

    bioDots([[16, -6], [8, 2], [0, 6], [-8, 8], [-14, 2], [-4, -12], [-16, -6]], "255, 150, 230", t, c.phase, 1.1);

    // glowing bulb
    ctx.save();
    ctx.shadowColor = P.lure;
    ctx.shadowBlur = theme === "dark" ? 20 : 10;
    ctx.fillStyle = P.lure;
    ctx.beginPath();
    ctx.arc(18 + reachX, -36 + reachY, 3.4, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawCaustics(t) {
    const lines = theme === "dark" ? 4 : 3;
    const band = Math.min(H * 0.5, 460);

    ctx.save();
    if (theme === "dark") ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    for (let layer = 0; layer < lines; layer += 1) {
      const baseY = 16 + layer * 27 + band * 0.02;
      ctx.strokeStyle = `rgba(${P.caustic}, ${P.causticAlpha * (1 - layer * 0.17)})`;
      ctx.lineWidth = 1 + (layer % 2) * 0.6;
      ctx.beginPath();

      for (let x = -24; x <= W + 24; x += 24) {
        const y =
          baseY +
          Math.sin(x * 0.011 + t * 0.55 + layer * 1.7) * 13 +
          Math.sin(x * 0.004 - t * 0.32 + layer * 0.8) * 24;
        if (x <= -24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlankton(t) {
    if (!plankton.length) return;

    ctx.save();
    if (theme === "dark") ctx.globalCompositeOperation = "lighter";

    for (const p of plankton) {
      const twinkle = 0.32 + 0.68 * Math.abs(Math.sin(t * p.speed * 1.6 + p.phase));
      const a = P.planktonAlpha * twinkle * p.z;
      const r = p.r * (0.6 + p.z * 0.7);

      // soft halo
      ctx.fillStyle = `rgba(${P.plankton}, ${a * 0.16})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 3.2, 0, TAU);
      ctx.fill();

      // bright core
      ctx.fillStyle = `rgba(${P.plankton}, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* scuba divers — top-of-page easter egg                               */
  /* ------------------------------------------------------------------ */

  // They work around the hero, repairing a floating card and a gear and
  // herding the fish, then kick upward and vanish once the visitor scrolls
  // past the top of the page.
  const DIVER_EXIT_START = 220;
  const DIVER_EXIT_SPAN = 280;

  function diverExit() {
    return clamp((scrollPx - DIVER_EXIT_START) / DIVER_EXIT_SPAN, 0, 1);
  }

  function diverAlpha() {
    const e = diverExit();
    return clamp(1 - (e - 0.72) / 0.28, 0, 1);
  }

  function diverRise() {
    const e = diverExit();
    return e * e * (3 - 2 * e);
  }

  function buildDivers() {
    if (!W || !H) return;

    const title = document.querySelector(".hero__title");
    const stats = document.querySelector(".stats");
    const tr = title ? title.getBoundingClientRect() : null;
    const sr = stats ? stats.getBoundingClientRect() : null;
    const mobile = W < 640;

    const anchors = [];

    // A welder just past the end of the headline, patching a floating card.
    anchors.push({
      ax: clamp((tr ? tr.right : W * 0.78) + (mobile ? 20 : 42), 70, W - 44),
      ay: mobile
        ? clamp((tr ? tr.bottom : H * 0.36) + 12, H * 0.2, H * 0.56)
        : clamp((tr ? tr.top + tr.height * 0.42 : H * 0.32), H * 0.18, H * 0.56),
      dir: -1,
      baseDir: -1,
      scale: mobile ? 0.72 : 0.92,
      tool: "weld",
      prop: "panel",
    });

    // A mechanic near the stats, tightening a floating gear. On narrower
    // windows the stats sit too close to the headline, so keep it to one
    // welded card there and let the swimmer carry the scene.
    if (W >= 900) {
      anchors.push({
        ax: clamp(W * 0.72, 240, W - 140),
        ay: clamp(sr ? sr.top - 76 : H * 0.62, H * 0.44, H * 0.72),
        dir: -1,
        baseDir: -1,
        scale: 0.8,
        tool: "wrench",
        prop: "gear",
      });
    }

    // A free swimmer that checks on the fish drifting through the open water
    // above the headline, where there is room to be seen.
    anchors.push({
      ax: clamp(W * (mobile ? 0.78 : 0.55), 70, W - 70),
      ay: clamp(H * (mobile ? 0.14 : 0.13), H * 0.1, H * 0.24),
      dir: 1,
      baseDir: 1,
      scale: mobile ? 0.6 : 0.7,
      tool: "wrench",
      prop: null,
      roam: true,
    });

    divers = anchors.map((a) => ({
      ...a,
      x: a.ax,
      y: a.ay,
      phase: rand(0, TAU),
      sparks: [],
      bubbles: [],
      sparkTimer: rand(0.3, 1.6),
      bubbleTimer: rand(0.5, 1.8),
      feedTimer: rand(2.5, 5),
    }));

    // The foreground cleaners. They hover beside the hero, then take turns
    // swimming to a patch of lichen or seagrass on the interface, scraping it
    // off, and drifting back to their idle spot.
    const idle = cleanerIdleSpots();
    if (frontDivers.length !== 2) {
      frontDivers = idle.map((p, i) => ({
        id: i,
        x: p.x,
        y: p.y,
        idleX: p.x,
        idleY: p.y,
        targetX: p.x,
        targetY: p.y,
        state: "idle",
        cooldown: 2.2 + i * 2.4 + rand(0, 1.6),
        spot: null,
        scrubTimer: 0,
        dir: p.x < W / 2 ? 1 : -1,
        scale: mobile ? 0.5 : 0.58,
        phase: rand(0, TAU),
        tool: "brush",
        prop: null,
        torch: true,
        sparks: [],
        bubbles: [],
        bubbleTimer: rand(0.5, 1.4),
      }));
    } else {
      frontDivers.forEach((d, i) => {
        d.idleX = idle[i].x;
        d.idleY = idle[i].y;
        d.scale = mobile ? 0.5 : 0.58;
      });
    }
  }

  function cleanerIdleSpots() {
    const title = document.querySelector(".hero__title");
    const tr = title ? title.getBoundingClientRect() : null;
    const top = tr ? clamp(tr.top + tr.height * 0.14, H * 0.16, H * 0.34) : H * 0.22;
    return [
      { x: clamp(W * 0.075, 52, 116), y: top },
      { x: clamp(W - W * 0.075, W - 116, W - 52), y: clamp(top + H * 0.13, H * 0.3, H * 0.52) },
    ];
  }

  function spawnDiverSparks(d) {
    const s = d.scale;
    const tx = d.x + d.dir * 29.5 * s;
    const ty = d.y + 4.5 * s;
    const n = d.prop ? 8 : 5;

    for (let i = 0; i < n; i += 1) {
      d.sparks.push({
        x: tx + rand(-2, 2),
        y: ty + rand(-2, 2),
        vx: rand(-28, 30),
        vy: rand(-34, 8),
        life: rand(0.24, 0.55),
        age: 0,
      });
    }
  }

  function spawnDiverBubble(d) {
    const s = d.scale;
    d.bubbles.push({
      x: d.x + d.dir * 22 * s + rand(-2, 2),
      y: d.y - 6 * s,
      r: rand(1.1, 2.5),
      vy: rand(14, 26),
      phase: rand(0, TAU),
    });
    if (d.bubbles.length > 9) d.bubbles.shift();
  }

  function updateDivers(dt, t) {
    if (diverExit() >= 0.999) return;

    const rise = diverRise();
    const watchingNow = watching();

    for (const d of divers) {
      let tx = d.ax;
      let ty = d.ay;

      if (d.prop) {
        // The welder and the mechanic drift on a slow looping patrol around
        // their prop instead of hovering in place. Two different frequencies
        // keep the loop from looking like a pendulum. The prop is drawn
        // relative to the diver, so it floats along beside them.
        const rx = d.prop === "gear" ? 66 : 48;
        const ry = d.prop === "gear" ? 26 : 20;
        const speed = d.prop === "gear" ? 0.3 : 0.24;

        tx = clamp(d.ax + Math.sin(t * speed + d.phase) * rx, 70, W - 100);
        ty = clamp(
          d.ay + Math.sin(t * speed * 1.7 + d.phase * 1.31) * ry,
          H * 0.12,
          H * 0.74
        );
        d.tool = watchingNow ? "camera" : d.prop === "gear" ? "wrench" : "weld";
        // Keep facing the prop so the panel / gear stays on the working side.
        d.dir = d.baseDir;
      } else {
        d.tool = watchingNow ? "camera" : "wrench";

        let nearest = null;
        let best = 170;

        for (const f of fish) {
          const dist = Math.hypot(f.x - d.x, f.y - d.y);
          if (dist < best) {
            best = dist;
            nearest = f;
          }
        }

        if (d.roam) {
          tx = clamp(d.ax + Math.sin(t * 0.18 + d.phase) * W * 0.16, 60, W - 60);
          ty = clamp(d.ay + Math.sin(t * 0.42 + d.phase * 1.7) * 30, H * 0.09, H * 0.24);
        }

        if (nearest) {
          // Drift toward the fish. In normal mode the swimmer shoos them
          // along; in Marine Watch it lets them gather for the camera.
          tx = clamp(d.ax + (nearest.x - d.ax) * 0.3, d.ax - 80, d.ax + 80);
          ty = clamp(nearest.y, H * 0.09, H * 0.3);

          if (best < 80 && !watchingNow) {
            const dx = nearest.x - d.x;
            const dy = nearest.y - d.y;
            const dist = Math.max(0.001, Math.hypot(dx, dy));
            const k = (1 - dist / 80) * 280;
            nearest.vx += (dx / dist) * k * dt;
            nearest.vy += (dy / dist) * k * dt;
          }

          d.dir = nearest.x >= d.x ? 1 : -1;
        } else {
          d.dir = d.baseDir;
        }

        // Marine Watch: the reef crew drops food for the school.
        if (watchingNow) {
          d.feedTimer -= dt;
          if (d.feedTimer <= 0) {
            if (food.length < 14 && !reduce.matches) {
              dropFood(d.x + d.dir * 14, d.y + 8);
              if (!marine.crewFed) {
                marine.crewFed = true;
                emitMarine("The reef crew is feeding the school. Keep the documentary rolling.");
              }
            }
            d.feedTimer = rand(5.5, 8.5);
          }
        } else {
          d.feedTimer = rand(3, 6);
        }
      }

      // Scrolling away from the top makes the whole crew kick upwards and
      // leave. Scrolling back down brings them back.
      ty -= rise * (d.ay + 160);

      d.x += (tx - d.x) * Math.min(1, dt * (d.prop ? 1.7 : 1.1));
      d.y += (ty - d.y) * Math.min(1, dt * (d.prop ? 1.7 : 1.1));

      d.sparkTimer -= dt;
      if (d.sparkTimer <= 0) {
        spawnDiverSparks(d);
        d.sparkTimer = rand(1.4, 2.9);
      }

      d.bubbleTimer -= dt;
      if (d.bubbleTimer <= 0) {
        spawnDiverBubble(d);
        d.bubbleTimer = rand(0.9, 2.1);
      }

      for (let i = d.sparks.length - 1; i >= 0; i -= 1) {
        const p = d.sparks[i];
        p.age += dt;
        if (p.age >= p.life) {
          d.sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 26 * dt;
      }

      for (let i = d.bubbles.length - 1; i >= 0; i -= 1) {
        const b = d.bubbles[i];
        b.y -= b.vy * dt;
        b.x += Math.sin(t * 2.1 + b.phase) * 5 * dt;
        if (b.y < -10) d.bubbles.splice(i, 1);
      }
    }
  }

  function growthSpotsInView() {
    const api = window.Growth;
    if (!api || typeof api.list !== "function") return [];
    const out = [];
    for (const spot of api.list()) {
      const r = spot.node.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.top < 72 || r.bottom > H - 18) continue;
      if (r.right < 12 || r.left > W - 12) continue;
      out.push(spot);
    }
    return out;
  }

  function pickGrowthSpot(d) {
    const candidates = growthSpotsInView().filter(
      (s) => !frontDivers.some((o) => o !== d && o.spot === s)
    );

    let best = null;
    let bestScore = Infinity;
    for (const s of candidates) {
      const r = s.node.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      // Prefer growth on the cleaner's own side of the page, then the nearest.
      const side = d.id === 0 ? (cx < W * 0.55 ? 0 : 300) : cx > W * 0.45 ? 0 : 300;
      const score = Math.hypot(cx - d.idleX, cy - d.idleY) + side;
      if (score < bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best;
  }

  function aimAtSpot(d, spot) {
    const r = spot.node.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    d.dir = cx >= d.x ? 1 : -1;
    d.targetX = cx - d.dir * 22 * d.scale;
    d.targetY = cy - 3;
  }

  function updateFrontDivers(dt, t) {
    if (!frontCtx || reduce.matches || !frontDivers.length) return;
    if (diverExit() >= 0.999) return;

    const exit = diverExit();
    const canClean = !watching() && scrollPx < 300 && exit < 0.45;

    for (const d of frontDivers) {
      d.tool = watching() ? "camera" : "brush";

      if (
        (d.state === "approach" || d.state === "scrub") &&
        (!canClean || !d.spot || !d.spot.node.isConnected)
      ) {
        d.spot = null;
        d.state = "return";
      }

      if (d.state === "idle") {
        d.cooldown -= dt;
        if (canClean && d.cooldown <= 0) {
          const spot = pickGrowthSpot(d);
          if (spot) {
            d.spot = spot;
            d.state = "approach";
            aimAtSpot(d, spot);
          } else {
            d.cooldown = rand(2.5, 5);
          }
        }
        d.targetX = d.idleX + Math.sin(t * 0.32 + d.phase) * 11;
        d.targetY = d.idleY + Math.sin(t * 0.78 + d.phase * 1.4) * 6;
      } else if (d.state === "approach") {
        aimAtSpot(d, d.spot);
        if (Math.hypot(d.targetX - d.x, d.targetY - d.y) < 15) {
          d.state = "scrub";
          d.scrubTimer = rand(1.15, 1.75);
          d.bubbleTimer = 0;
        }
      } else if (d.state === "scrub") {
        aimAtSpot(d, d.spot);
        d.targetX += Math.sin(t * 17 + d.phase) * 1.8;
        d.targetY += Math.cos(t * 15 + d.phase) * 1.4;
        d.scrubTimer -= dt;

        d.bubbleTimer -= dt;
        if (d.bubbleTimer <= 0) {
          spawnDiverBubble(d);
          d.bubbleTimer = rand(0.16, 0.34);
        }

        if (d.scrubTimer <= 0) {
          if (d.spot) window.Growth?.clean(d.spot);
          d.spot = null;
          d.state = "return";
          d.cooldown = rand(7, 12);
        }
      } else if (d.state === "return") {
        d.targetX = d.idleX + Math.sin(t * 0.32 + d.phase) * 8;
        d.targetY = d.idleY + Math.sin(t * 0.78 + d.phase * 1.4) * 5;
        if (Math.hypot(d.targetX - d.x, d.targetY - d.y) < 16) {
          d.state = "idle";
          d.cooldown = rand(3, 6);
        }
      }

      // The whole crew rises out of frame when the page is scrolled away.
      const lift = diverRise() * (d.idleY + 220);
      const speed = d.state === "approach" ? 2.4 : d.state === "scrub" ? 7 : 1.4;
      d.x += (d.targetX - d.x) * Math.min(1, dt * speed);
      d.y += (d.targetY - lift - d.y) * Math.min(1, dt * speed);

      if (d.state !== "scrub") {
        d.bubbleTimer -= dt;
        if (d.bubbleTimer <= 0) {
          spawnDiverBubble(d);
          d.bubbleTimer = rand(1.0, 2.2);
        }
      }

      for (let i = d.bubbles.length - 1; i >= 0; i -= 1) {
        const b = d.bubbles[i];
        b.y -= b.vy * dt;
        b.x += Math.sin(t * 2.1 + b.phase) * 5 * dt;
        if (b.y < -10) d.bubbles.splice(i, 1);
      }
    }
  }

  function clearFrontDiver() {
    if (!frontCtx) return;
    frontCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    frontCtx.clearRect(0, 0, W, H);
  }

  function drawFrontDivers(t) {
    if (!frontCtx) return;
    clearFrontDiver();
    if (!frontDivers.length || !fx("divers")) return;

    const alpha = diverAlpha();
    if (alpha <= 0.01) return;

    const prev = ctx;
    ctx = frontCtx;
    try {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      for (const d of frontDivers) {
        drawDiver(d, t, alpha);
        drawDiverFX(d, alpha);
      }
    } finally {
      ctx = prev;
    }
  }

  function drawDiverPanel(d, t, alpha) {
    const s = d.scale;
    const w = 62 * s;
    const h = 44 * s;
    const x = d.x - 30 * s - w;
    const y = d.y + 3 * s - h / 2 + Math.sin(t * 0.85 + d.phase) * 2;

    ctx.save();
    ctx.globalAlpha = alpha * 0.95;
    ctx.translate(x, y);
    ctx.rotate(-0.04 + Math.sin(t * 0.5 + d.phase) * 0.02);

    ctx.fillStyle = P.diverPanel;
    ctx.strokeStyle = P.diverPanelLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 5 * s);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = theme === "dark" ? "rgba(20, 72, 82, 0.55)" : "rgba(190, 235, 240, 0.7)";
    ctx.beginPath();
    ctx.roundRect(6 * s, 8 * s, 22 * s, h - 16 * s, 2.5 * s);
    ctx.fill();

    ctx.fillStyle = `rgba(${P.spark}, 0.85)`;
    ctx.beginPath();
    ctx.arc(w - 10 * s, 8 * s, 1.7 * s, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = P.diverPanelLine;
    ctx.lineWidth = 1.4 * s;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(34 * s, (13 + i * 6) * s);
      ctx.lineTo((i === 2 ? 48 : 56) * s, (13 + i * 6) * s);
      ctx.stroke();
    }

    ctx.fillStyle = P.diverRim;
    for (const [bx, by] of [[6, 6], [w - 6, 6], [6, h - 6]]) {
      ctx.beginPath();
      ctx.arc(bx * s, by * s, 1.2 * s, 0, TAU);
      ctx.fill();
    }

    ctx.restore();

    if (theme === "dark") {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const gx = x + w;
      const gy = y + h * 0.5;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 16 * s);
      g.addColorStop(0, `rgba(${P.spark}, ${0.22 * alpha})`);
      g.addColorStop(1, `rgba(${P.spark}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(gx - 20 * s, gy - 20 * s, 40 * s, 40 * s);
      ctx.restore();
    }
  }

  function drawDiverGear(d, t, alpha) {
    const s = d.scale;
    const r = 12 * s;

    ctx.save();
    ctx.translate(d.x - 37 * s, d.y + 3 * s);
    ctx.rotate(t * 0.35 + d.phase);
    ctx.globalAlpha = alpha * 0.8;

    ctx.fillStyle = P.diverRim;
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(TAU / 8);
      ctx.fillRect(r * 0.82, -2.2 * s, r * 0.34, 4.4 * s);
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, TAU);
    ctx.fill();

    ctx.fillStyle = P.diverPanel;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  const TORCH_COLORS = {
    white: "232, 244, 255",
    aqua: "120, 235, 255",
    mint: "110, 255, 190",
    violet: "190, 150, 255",
    rose: "255, 140, 190",
    red: "255, 110, 100",
  };

  /** The torch colour chosen in the Dive Console ("warm" keeps the palette's own amber). */
  function torchRgb() {
    const c = window.Settings ? window.Settings.get("torch") : "warm";
    return TORCH_COLORS[c] || P.torch;
  }

  /** Where the diver is pointing the torch: sweeping up and down, with quick glances. */
  function diverLook(d, t) {
    const sweep = Math.sin(t * 0.55 + d.phase) * 0.34;
    const wander = Math.sin(t * 1.35 + d.phase * 2.3) * 0.17;
    // every so often the diver snaps its attention somewhere else
    const glance = Math.sin(t * 0.21 + d.phase) > 0.8 ? Math.sin(t * 4.2 + d.phase) * 0.26 : 0;
    return sweep + wander + glance;
  }

  function drawDiverTorch(d, t, alpha) {
    const flick = 0.82 + 0.18 * Math.sin(t * 7.3 + d.phase) + 0.06 * Math.sin(t * 19 + d.phase * 2);
    const reach = 158;
    const look = diverLook(d, t);
    const tc = torchRgb();

    ctx.save();
    // the whole beam pivots at the torch, so the diver really looks around
    ctx.translate(25, 3);
    ctx.rotate(look);
    ctx.translate(-25, -3);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha * 0.9;

    const beam = ctx.createLinearGradient(26, 0, reach, 0);
    beam.addColorStop(0, `rgba(${tc}, ${0.34 * flick})`);
    beam.addColorStop(0.55, `rgba(${tc}, ${0.12 * flick})`);
    beam.addColorStop(1, `rgba(${tc}, 0)`);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(25, -3);
    ctx.lineTo(reach, -54);
    ctx.lineTo(reach, 52);
    ctx.lineTo(25, 5);
    ctx.closePath();
    ctx.fill();

    const core = ctx.createRadialGradient(28, 1, 0, 28, 1, 26);
    core.addColorStop(0, `rgba(${tc}, ${0.5 * flick})`);
    core.addColorStop(1, `rgba(${tc}, 0)`);
    ctx.fillStyle = core;
    ctx.fillRect(2, -25, 52, 52);

    ctx.restore();

    // the torch itself, held just ahead of the chest and turning with the beam
    ctx.save();
    ctx.translate(21, 5);
    ctx.rotate(look * 0.8);
    ctx.translate(-21, -5);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(205, 240, 245, 0.92)";
    ctx.beginPath();
    ctx.roundRect(15, 3, 12, 5, 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${tc}, 0.95)`;
    ctx.beginPath();
    ctx.arc(27, 5.5, 2.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawDiverTool(d, t) {
    if (d.tool === "camera") {
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = "rgba(205, 240, 245, 0.92)";
      ctx.beginPath();
      ctx.roundRect(19, -2.5, 11, 7, 1.6);
      ctx.fill();
      ctx.fillStyle = "rgba(6, 30, 38, 0.9)";
      ctx.beginPath();
      ctx.arc(31.5, 1, 2.7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ff7a6b";
      ctx.beginPath();
      ctx.arc(22, -2, 1.2, 0, TAU);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (d.tool === "brush") {
      const shake = d.state === "scrub" ? Math.sin(t * 22 + d.phase) * 0.22 : 0;
      ctx.save();
      ctx.translate(23, 4.6);
      ctx.rotate(0.18 + shake);
      ctx.lineCap = "round";

      // handle
      ctx.strokeStyle = "rgba(220, 240, 245, 0.92)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(7, -2);
      ctx.stroke();

      // scraper head
      ctx.fillStyle = "#ffe2a1";
      ctx.beginPath();
      ctx.roundRect(6.5, -6.8, 4.6, 7.2, 1.4);
      ctx.fill();

      // bristles
      ctx.strokeStyle = "#9fe8c2";
      ctx.lineWidth = 1;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(11, i * 1.5);
        ctx.lineTo(15.5, i * 1.9 - 1);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    ctx.strokeStyle = "rgba(220, 240, 245, 0.9)";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    if (d.tool === "weld") {
      ctx.beginPath();
      ctx.moveTo(22, 6.5);
      ctx.lineTo(28, 5.2);
      ctx.stroke();

      const pulse = 0.7 + 0.3 * Math.sin(t * 11 + d.phase);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgba(${P.spark}, ${0.75 * pulse})`;
      ctx.beginPath();
      ctx.arc(29.5, 4.8, 2.4 * pulse, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.moveTo(21, 7);
      ctx.lineTo(29, 3.4);
      ctx.stroke();

      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(29, 3.4);
      ctx.lineTo(32, 1.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(29, 3.4);
      ctx.lineTo(31.5, 5);
      ctx.stroke();
    }
  }

  function drawDiver(d, t, alpha) {
    const s = d.scale;
    const bob = Math.sin(t * 0.9 + d.phase) * 2.4;
    const kick = Math.sin(t * 3.3 + d.phase);

    ctx.save();
    ctx.translate(d.x, d.y + bob);
    ctx.rotate(Math.sin(t * 0.6 + d.phase) * 0.04);
    ctx.scale(d.dir * s, s);
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Night dives get a warm torch beam. It is additive, so it also lights
    // the panel, gear and fish that were painted earlier.
    if (theme === "dark" && d.torch !== false) drawDiverTorch(d, t, alpha);

    // legs and fins
    ctx.strokeStyle = P.diver;
    ctx.fillStyle = P.diver;
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      const lift = kick * 3.5 * side;
      ctx.beginPath();
      ctx.moveTo(-10, 4 + side * 2);
      ctx.quadraticCurveTo(-20, 7 + side * 4, -29, 9 + side * 6 + lift);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-29, 9 + side * 6 + lift);
      ctx.lineTo(-35, 5 + side * 6 + lift);
      ctx.lineTo(-34, 12 + side * 6 + lift);
      ctx.closePath();
      ctx.fill();
    }

    // tank
    ctx.save();
    ctx.rotate(-0.2);
    ctx.fillStyle = P.diverTank;
    ctx.beginPath();
    ctx.roundRect(-18, -17, 27, 11, 5);
    ctx.fill();
    ctx.fillStyle = P.diverTankBand;
    ctx.fillRect(-10, -17, 4.5, 11);
    ctx.fillStyle = P.diverRim;
    ctx.beginPath();
    ctx.arc(-18, -13, 2, 0, TAU);
    ctx.fill();
    ctx.restore();

    // body
    ctx.fillStyle = P.diver;
    ctx.beginPath();
    ctx.ellipse(2, 0, 15.5, 8.4, 0.07, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = P.diverRim;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(2, 0, 14.6, 7.7, 0.07, Math.PI * 1.08, Math.PI * 1.58);
    ctx.stroke();

    // air hose
    ctx.strokeStyle = P.diverHose;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -9);
    ctx.quadraticCurveTo(8, -18, 18, -7);
    ctx.stroke();

    // head and mask
    ctx.fillStyle = P.diver;
    ctx.beginPath();
    ctx.arc(18, -2, 6.8, 0, TAU);
    ctx.fill();

    ctx.fillStyle = P.diverMask;
    ctx.beginPath();
    ctx.ellipse(22, -3.6, 5.1, 3.7, -0.12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(2, 20, 26, 0.45)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(22, -3.6, 5.1, 3.7, -0.12, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(20, -5.4);
    ctx.lineTo(23.6, -4.3);
    ctx.stroke();

    if (hatOn(d)) drawSantaHat(18, -8, 0.95, -0.35, t, d.phase);

    // arms
    ctx.strokeStyle = P.diver;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(9, 4);
    ctx.quadraticCurveTo(17, 8, 23, 5.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 5);
    ctx.quadraticCurveTo(9, 10.5, 14, 9);
    ctx.stroke();

    drawDiverTool(d, t);

    ctx.restore();
  }

  function drawDiverFX(d, alpha) {
    if (d.sparks.length) {
      ctx.save();
      if (theme === "dark") ctx.globalCompositeOperation = "lighter";

      for (const p of d.sparks) {
        const k = 1 - p.age / p.life;
        ctx.strokeStyle = `rgba(${P.spark}, ${0.85 * k})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const b of d.bubbles) {
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = `rgba(${P.bubble}, 0.6)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawDivers(t) {
    const alpha = diverAlpha();
    if (alpha <= 0.01) return;

    for (const d of divers) {
      if (d.prop === "panel") drawDiverPanel(d, t, alpha);
      else if (d.prop === "gear") drawDiverGear(d, t, alpha);
    }

    for (const d of divers) drawDiver(d, t, alpha);
    for (const d of divers) drawDiverFX(d, alpha);
  }

  function drawBubbles() {
    for (const b of bubbles) {
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = `rgba(${P.bubble}, 0.7)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.stroke();

      ctx.fillStyle = `rgba(${P.bubble}, 0.22)`;
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.32, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawRipples() {
    if (!ripples.length) return;

    ctx.save();
    if (theme === "dark") ctx.globalCompositeOperation = "lighter";

    for (const r of ripples) {
      const p = r.age / r.life;
      const a = (1 - p) * P.rippleAlpha;

      for (let i = 0; i < 3; i += 1) {
        const rr = r.radius * (p + i * 0.22);
        if (rr <= 0.5 || rr > r.max) continue;
        ctx.strokeStyle = `rgba(${P.ripple}, ${a * (1 - i * 0.28)})`;
        ctx.lineWidth = 1.6 - i * 0.35;
        ctx.beginPath();
        ctx.arc(r.x, r.y, rr, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawKelp(t) {
    ctx.save();
    ctx.globalAlpha = theme === "dark" ? 0.55 : 0.35;
    ctx.lineCap = "round";

    for (const k of kelp) {
      const sway = Math.sin(t * k.speed + k.phase) * 16;
      const base = H - 10;

      ctx.strokeStyle = k.color;
      ctx.lineWidth = k.w;
      ctx.beginPath();
      ctx.moveTo(k.x, base);
      ctx.bezierCurveTo(
        k.x + sway * 0.3,
        base - k.h * 0.4,
        k.x - sway * 0.6,
        base - k.h * 0.72,
        k.x + sway,
        base - k.h
      );
      ctx.stroke();

      // leaves
      ctx.lineWidth = Math.max(1, k.w * 0.4);
      for (let i = 1; i <= 3; i += 1) {
        const yy = base - (k.h * i) / 4;
        const xx = k.x + sway * (i / 4) * 0.9;
        const side = i % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.quadraticCurveTo(xx + side * 16, yy - 8, xx + side * 26, yy - 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* sizing                                                              */
  /* ------------------------------------------------------------------ */

  function measureScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - H);
    scrollPx = window.scrollY || 0;
    scrollProgress = clamp(scrollPx / max, 0, 1);
  }

  function resize() {
    const prevW = W;

    // 1.5 looks the same on a water scene and costs far fewer pixels than 2.
    const quality = window.Settings ? window.Settings.get("quality") : "auto";
    DPR = Math.min(window.devicePixelRatio || 1, quality === "high" ? 2 : quality === "low" || lowPower ? 1 : 1.5);
    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    if (frontCanvas && frontCtx) {
      frontCanvas.width = Math.round(W * DPR);
      frontCanvas.height = Math.round(H * DPR);
      frontCanvas.style.width = `${W}px`;
      frontCanvas.style.height = `${H}px`;
      frontCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    buildFish();
    buildReef();
    buildDivers();

    // A big width change means a new layout: let the deep visitors respawn.
    if (Math.abs(W - prevW) > 80) deep = [];
    for (const c of deep) c.baseY = clamp(c.baseY, H * 0.15, H * 0.78);

    measureScroll();
  }

  /* ------------------------------------------------------------------ */
  /* updates                                                             */
  /* ------------------------------------------------------------------ */

  function addRipple(x, y, scale) {
    if (reduce.matches || !fx("ripples")) return;
    ripples.push({
      x,
      y,
      age: 0,
      life: rand(0.8, 1.3),
      radius: rand(26, 40) * scale,
      max: rand(90, 150) * scale,
    });
    if (ripples.length > 34) ripples.shift();

    const n = Math.round(3 * scale) + 1;
    for (let i = 0; i < n; i += 1) {
      const b = makeBubble(y);
      b.x = x + rand(-10, 10) * scale;
      b.y = y + rand(-8, 8);
      b.r = rand(1, 3.4);
      b.alpha = rand(0.2, 0.6);
      bubbles.push(b);
      if (bubbles.length > 90) bubbles.shift();
    }
  }

  function updateDeep(dt, t) {
    const on = pointerIsOn();

    // Spawn newcomers slowly as the page is scrolled further down.
    deepTimer -= dt;
    if (deepTimer <= 0) {
      let spawned = false;
      for (const type of Object.keys(DEEP_SPAWN_AT)) {
        const have = deep.filter((c) => c.type === type && !c.leaving).length;
        if (have < targetCount(type)) {
          deep.push(makeDeep(type));
          spawned = true;
          break;
        }
      }
      deepTimer = spawned ? rand(0.8, 1.8) : 0.5;
    }

    // Retire the newest of each species when scrolling back towards daylight.
    const seen = {};
    for (const c of deep) {
      const index = seen[c.type] || 0;
      seen[c.type] = index + 1;
      const want = targetCount(c.type, 0.05);
      if (index >= want && !c.leaving) c.leaving = true;
      if (index < want && c.leaving) c.leaving = false;
    }

    for (let i = deep.length - 1; i >= 0; i -= 1) {
      const c = deep[i];
      const dxp = pointer.x - c.x;
      const dyp = pointer.y - c.y;
      const dist = Math.hypot(dxp, dyp);

      c.startle = Math.max(0, c.startle - dt);
      c.flash = Math.max(0, (c.flash || 0) - dt);
      if (!c.leaving && chaseTreat(c, dt)) continue;

      if (c.leaving) {
        c.dir = c.x < W * 0.5 ? -1 : 1;
        c.speedMul += (2.3 - c.speedMul) * Math.min(1, dt * 3);
      } else if (c.startle > 0) {
        c.speedMul += (1.7 - c.speedMul) * Math.min(1, dt * 4);
      } else if (c.entering) {
        c.speedMul += (1.9 - c.speedMul) * Math.min(1, dt * 3);
      } else {
        c.speedMul += (1 - c.speedMul) * Math.min(1, dt * 2);
      }

      c.x += c.dir * c.speed * c.speedMul * dt;

      // dolphins accelerate with each tail stroke and glide between them
      if (c.type === "dolphin") c.x += c.dir * c.speed * 0.32 * Math.sin(t * c.w * 2 + c.phase + 1.2) * dt;

      if (c.entering) {
        const inside = c.x > c.size * 0.12 && c.x < W - c.size * 0.12;
        if (inside) {
          c.entering = false;
          // a dolphin announces itself as it swims into view
          if (c.type === "dolphin") document.dispatchEvent(new CustomEvent("ocean:dolphin"));
        }
      }

      let ty = c.baseY + Math.sin(t * c.w + c.phase) * c.amp;

      // Each species reacts differently to the pointer.
      if (on && !c.leaving) {
        if (c.type === "whale" && dist < 520) {
          ty += (pointer.y * 0.75 + c.baseY * 0.25 - ty) * 0.55;
        } else if (c.type === "shark" && dist < 360) {
          const wantDir = dist < 100 ? (dxp > 0 ? -1 : 1) : dxp > 0 ? 1 : -1;
          if (Math.abs(dxp) > 26) c.dir = wantDir;
          c.speedMul = Math.max(c.speedMul, 1.35);
          ty += (pointer.y - ty) * 0.4;
        } else if (c.type === "turtle" && dist < 190) {
          c.dir = dxp > 0 ? -1 : 1;
          ty = c.y - Math.sign(dyp || 1) * 46;
          c.speedMul = Math.max(c.speedMul, 1.8);
        } else if (c.type === "angler" && dist < 270) {
          ty += (pointer.y - ty) * 0.35;
        } else if (c.type === "seahorse" && dist < 230) {
          // shy: turn away and dart off
          if (Math.abs(dxp) > 20) c.dir = dxp > 0 ? -1 : 1;
          c.speedMul = Math.max(c.speedMul, 2.1);
          ty = c.y - Math.sign(dyp || 1) * 38;
        }
      }

      c.y += (ty - c.y) * Math.min(1, dt * 1.6);
      c.y = clamp(c.y, H * 0.12, H * 0.78);

      if (c.leaving) {
        const margin = c.size * 2 + 60;
        if ((c.dir > 0 && c.x > W + margin) || (c.dir < 0 && c.x < -margin)) {
          deep.splice(i, 1);
        }
      }
    }

    if (deep.length > 16) deep.splice(0, deep.length - 16);
  }

  /* ------------------------------------------------------------------ */
  /* fish food: click the water and the fish come to eat                  */
  /* ------------------------------------------------------------------ */

  function dropFood(x, y) {
    for (let i = 0; i < 6; i += 1) {
      food.push({
        x: x + rand(-14, 14),
        y: y + rand(-10, 10),
        vy: rand(18, 32),
        phase: rand(0, TAU),
        age: 0,
        r: rand(2, 3.2),
        taken: false,
      });
    }
    if (food.length > 60) food.splice(0, food.length - 60);
  }

  function updateFood(dt, t) {
    for (let i = food.length - 1; i >= 0; i -= 1) {
      const p = food[i];
      p.age += dt;
      p.y += p.vy * dt;
      p.x += Math.sin(t * 1.6 + p.phase) * 9 * dt;
      if (p.taken || p.age > 16 || p.y > H * 0.93) food.splice(i, 1);
    }
  }

  function chaseFood(f, dt) {
    // Hooked fish stay on the line, wriggling.
    if (rod && rod.state === "bite" && rod.fish === f) {
      const k = Math.min(1, dt * 8);
      f.x += (rod.x - f.x) * k;
      f.y += (rod.y + 4 - f.y) * k;
      f.baseY = f.y;
      return true;
    }

    const hookLive = rod && rod.state === "cast";
    if (!food.length && !hookLive) return false;
    let best = null;
    let bestD = 420 + f.size * 6;
    for (const p of food) {
      const d = Math.hypot(p.x - f.x, p.y - f.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    if (hookLive) {
      const d = Math.hypot(rod.x - f.x, rod.y - f.y);
      if (d < bestD) {
        bestD = d;
        best = rod;
      }
    }
    if (!best) return false;

    if (best === rod && bestD < f.size * 0.7 + 8) {
      rod.state = "bite";
      rod.fish = f;
      rod.biteAge = 0;
      emitMarine("Bite! Click now to reel it in.");
      return true;
    }

    if (best !== rod && bestD < f.size * 0.7 + 5) {
      best.taken = true;
      addRipple(best.x, best.y, 0.45);
      return true;
    }

    const dx = best.x - f.x;
    const dy = best.y - f.y;
    if (Math.abs(dx) > 14) f.dir = dx > 0 ? 1 : -1;
    const sp = (70 + f.size * 4) * f.z;
    f.x += (dx / bestD) * sp * dt;
    f.y += (dy / bestD) * sp * dt;
    f.baseY = f.y;
    f.vx = 0;
    f.vy = 0;
    return true;
  }

  function drawFood() {
    if (!food.length) return;
    ctx.save();
    ctx.fillStyle = theme === "dark" ? "#ffd9a0" : "#c9772b";
    for (const p of food) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (16 - p.age) / 3));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ */
  /* Marine Watch game: catch fish with a rod, feed the deep with them    */
  /* ------------------------------------------------------------------ */

  const marine = (window.Marine = {
    tool: "rod",
    caught: 0,
    fed: 0,
    fish: 0,
    deep: 0,
    depth: 0,
    species: "reef fish",
    crewFed: false,
  });
  let rod = null; // { x, y, state: "cast" | "bite", age, biteAge, fish }
  let treats = [];

  const watching = () => document.body.classList.contains("is-watching");

  function emitMarine(msg) {
    document.dispatchEvent(new CustomEvent("marine:update", { detail: { msg: msg || "" } }));
  }

  function castRod(x, y) {
    rod = { x, y, state: "cast", age: 0, biteAge: 0, fish: null };
    addRipple(x, y, 1);
    emitMarine("Line cast. Wait for a fish to bite.");
  }

  function reelIn() {
    if (!rod) return;
    const hooked = rod.state === "bite" && rod.fish;
    const spot = { x: rod.x, y: rod.y };
    if (hooked) {
      const f = rod.fish;
      const idx = fish.indexOf(f);
      if (idx >= 0) fish.splice(idx, 1);
      marine.caught += 1;
      addRipple(spot.x, spot.y, 1.6);
      // A new fish swims in from off-screen a few seconds later.
      setTimeout(() => {
        f.x = f.dir > 0 ? -90 : W + 90;
        f.y = rand(H * 0.1, H * 0.85);
        f.baseY = f.y;
        f.vx = f.vy = 0;
        fish.push(f);
      }, 6000);
      emitMarine("Caught one! Pick Feed catch, then scroll down to the deep sea.");
    } else {
      emitMarine("Reeled in. Nothing yet.");
    }
    rod = null;
  }

  function updateRod(dt) {
    if (!rod) return;
    rod.age += dt;
    if (rod.state === "cast") {
      if (rod.y < H * 0.72) rod.y += 6 * dt;
      if (rod.age > 30) rod = null;
    } else {
      rod.biteAge += dt;
      if (rod.biteAge > 2.8) {
        const f = rod.fish;
        if (f) f.vx = f.dir * -120;
        rod = null;
        emitMarine("It got away! Cast again.");
      }
    }
  }

  function drawRod(t) {
    if (!rod) return;
    const jig = rod.state === "bite" ? Math.sin(t * 38) * 2.2 : Math.sin(t * 2) * 0.6;
    const hx = rod.x + jig * 0.4;
    const hy = rod.y + jig;
    const tipX = W * 0.5 + (rod.x - W * 0.5) * 0.18;

    ctx.save();
    ctx.strokeStyle = theme === "dark" ? "rgba(220, 245, 255, 0.55)" : "rgba(20, 90, 110, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, -8);
    ctx.quadraticCurveTo((tipX + hx) / 2 + 18, hy * 0.45, hx, hy - 6);
    ctx.stroke();

    // bait + hook
    ctx.fillStyle = "#ffb86b";
    ctx.beginPath();
    ctx.arc(hx, hy, 3.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#e8f6ff";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(hx, hy + 5, 3, 0.2, Math.PI * 1.2);
    ctx.stroke();

    if (rod.state === "bite") {
      ctx.fillStyle = "#58f5c8";
      ctx.font = "700 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", hx, hy - 16);
    }
    ctx.restore();
  }

  function dropTreat(x, y) {
    if (marine.caught < 1) {
      emitMarine("Catch a fish with the rod first.");
      return;
    }
    marine.caught -= 1;
    treats.push({ x, y, vy: 28, age: 0, taken: false, phase: rand(0, TAU) });
    emitMarine("Treat dropped. Deep creatures nearby will come for it.");
  }

  function updateTreats(dt) {
    for (let i = treats.length - 1; i >= 0; i -= 1) {
      const p = treats[i];
      p.age += dt;
      if (p.y < H * 0.74) p.y += p.vy * dt;
      if (p.taken || p.age > 40) treats.splice(i, 1);
    }
  }

  const FED_MSG = {
    dolphin: "The dolphin clicks happily!",
    seahorse: "The seahorse slurps it up.",
    lantern: "The lanternfish flashes!",
    whale: "The whale is delighted!",
    shark: "The shark gulped it down!",
    turtle: "The turtle nibbles happily.",
    angler: "The anglerfish glows with joy!",
  };

  function chaseTreat(c, dt) {
    if (!treats.length) return false;
    let best = null;
    let bestD = 1e9;
    for (const p of treats) {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    if (!best || bestD > 1100) return false;

    if (bestD < c.size * 0.35 + 12) {
      best.taken = true;
      c.flash = 2.4;
      marine.fed += 1;
      addRipple(best.x, best.y, 1.4);
      emitMarine(FED_MSG[c.type] || "Yum!");
      return true;
    }

    const dx = best.x - c.x;
    const dy = best.y - c.y;
    if (Math.abs(dx) > 10) c.dir = dx > 0 ? 1 : -1;
    c.entering = false;
    const sp = c.speed * 2.6 + 26;
    c.x += (dx / bestD) * sp * dt;
    c.y += (dy / bestD) * sp * dt;
    c.baseY = c.y;
    return true;
  }

  function drawTreats(t) {
    if (!treats.length) return;
    const sp = glowSprite("255, 170, 90");
    ctx.save();
    for (const p of treats) {
      const bob = Math.sin(t * 2 + p.phase) * 2;
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.6;
      ctx.drawImage(sp, p.x - 22, p.y + bob - 22, 44, 44);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffb86b";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + bob, 9, 4.6, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(p.x - 8, p.y + bob);
      ctx.lineTo(p.x - 15, p.y + bob - 5);
      ctx.lineTo(p.x - 15, p.y + bob + 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function handleWatchClick(x, y) {
    if (marine.tool === "rod") {
      if (rod) reelIn();
      else castRod(x, y);
    } else if (marine.tool === "feed") {
      dropTreat(x, y);
    } else {
      dropFood(x, y);
    }
  }

  document.addEventListener("marine:tool", (e) => {
    marine.tool = e.detail;
    if (marine.tool !== "rod" && rod) rod = null;
    emitMarine(
      marine.tool === "rod"
        ? "Click the water to cast your line."
        : marine.tool === "feed"
        ? marine.caught
          ? "Click to drop a fish. Scroll down for sharks and whales."
          : "Catch a fish with the rod first."
        : "Click the water to scatter fish food."
    );
  });

  // Leaving Marine Watch reels the line in.
  new MutationObserver(() => {
    if (!watching() && rod) rod = null;
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* ------------------------------------------------------------------ */
  /* message in a bottle: drifts by now and then; click it to read          */
  /* ------------------------------------------------------------------ */

  let bottle = null;
  let bottleTimer = 14; // the first one turns up soon after the page opens
  let bottleNear = false;

  function updateBottle(dt) {
    const on = fx("bottle") && !watching() && !reduce.matches && !document.hidden;
    if (!on) {
      if (bottle) bottle = null;
      if (bottleNear) {
        bottleNear = false;
        document.body.classList.remove("bottle-near");
      }
      return;
    }

    if (!bottle) {
      bottleTimer -= dt;
      if (bottleTimer <= 0) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        bottle = { x: dir > 0 ? -50 : W + 50, y: H * rand(0.17, 0.36), dir, phase: rand(0, TAU) };
      }
      return;
    }

    bottle.x += bottle.dir * 42 * dt;
    if (Math.random() < dt * 2 && bubbles.length < 80) {
      const b = makeBubble(bottle.y);
      b.x = bottle.x + rand(-8, 8);
      b.y = bottle.y + 16;
      b.r = rand(1, 2.4);
      bubbles.push(b);
    }

    const near = pointer.active && Math.hypot(pointer.x - bottle.x, pointer.y - bottle.y) < 46;
    if (near !== bottleNear) {
      bottleNear = near;
      document.body.classList.toggle("bottle-near", near);
    }

    if (bottle.x < -70 || bottle.x > W + 70) {
      bottle = null;
      bottleTimer = rand(40, 70);
    }
  }

  function collectBottle() {
    const { x, y } = bottle;
    bottle = null;
    bottleTimer = rand(45, 75);
    bottleNear = false;
    document.body.classList.remove("bottle-near");
    for (let i = 0; i < 9; i += 1) {
      const b = makeBubble(y);
      b.x = x + rand(-14, 14);
      b.y = y + rand(-10, 10);
      b.r = rand(1.2, 3.4);
      b.alpha = rand(0.3, 0.7);
      bubbles.push(b);
    }
    document.dispatchEvent(new CustomEvent("ocean:bottle"));
  }

  function drawBottle(t) {
    if (!bottle) return;
    const bob = Math.sin(t * 1.3 + bottle.phase) * 6;

    ctx.save();
    ctx.translate(bottle.x, bottle.y + bob);

    // a soft pulse so it is easy to spot
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.22 + 0.14 * Math.sin(t * 2.2 + bottle.phase);
    ctx.drawImage(glowSprite("255, 224, 150"), -50, -50, 100, 100);
    ctx.globalCompositeOperation = "source-over";

    ctx.rotate(0.9 * bottle.dir + Math.sin(t * 1.1 + bottle.phase) * 0.12);
    ctx.globalAlpha = 0.95;

    // glass
    const g = ctx.createLinearGradient(-9, 0, 9, 0);
    g.addColorStop(0, "rgba(160, 225, 240, 0.55)");
    g.addColorStop(0.45, "rgba(235, 252, 255, 0.4)");
    g.addColorStop(1, "rgba(120, 200, 225, 0.5)");
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(235, 252, 255, 0.85)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-3.4, -24);
    ctx.lineTo(3.4, -24);
    ctx.lineTo(3.4, -15);
    ctx.bezierCurveTo(3.4, -10, 9, -9, 9, -2);
    ctx.lineTo(9, 18);
    ctx.quadraticCurveTo(9, 24, 3, 24);
    ctx.lineTo(-3, 24);
    ctx.quadraticCurveTo(-9, 24, -9, 18);
    ctx.lineTo(-9, -2);
    ctx.bezierCurveTo(-9, -9, -3.4, -10, -3.4, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // the rolled-up note inside
    ctx.fillStyle = "#e9d3a0";
    ctx.beginPath();
    ctx.roundRect(-4.4, -6, 8.8, 24, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 80, 30, 0.55)";
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-2.4, -1 + i * 4.6);
      ctx.lineTo(2.4, -1 + i * 4.6);
      ctx.stroke();
    }
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4.4, 6);
    ctx.lineTo(4.4, 6);
    ctx.stroke();

    // cork and a highlight along the glass
    ctx.fillStyle = "#b07a45";
    ctx.beginPath();
    ctx.roundRect(-3.8, -29, 7.6, 6, 1.6);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6.4, 0);
    ctx.lineTo(-6.4, 16);
    ctx.stroke();

    ctx.restore();
  }

  function update(dt, t) {
    const on = pointerIsOn();

    updateFood(dt, t);
    const lightTarget = watching() ? 1 - scrollProgress * 0.94 : 1;
    watchLight += (lightTarget - watchLight) * Math.min(1, dt * 2.2);
    updateRod(dt);
    updateXmas(dt, t);
    updateBottle(dt);
    updateTreats(dt);

    for (const f of fish) {
      if (chaseFood(f, dt)) continue;

      // Fish scatter away from the pointer but never swim backwards.
      if (on) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const d = Math.hypot(dx, dy);
        const radius = 110 + f.size * 2;
        if (d < radius && d > 0.5) {
          const k = (1 - d / radius) * 620;
          f.vx += (dx / d) * k * dt;
          f.vy += (dy / d) * k * dt;
        }
      }

      f.vx *= Math.pow(0.14, dt);
      f.vy *= Math.pow(0.2, dt);

      const base = f.dir * f.speed * f.z;
      let move = base + f.vx;
      // Keep at least a little forward motion so the sprite never faces
      // against its travel direction.
      if (f.dir > 0) move = Math.max(move, base * 0.3);
      else move = Math.min(move, base * 0.3);

      f.x += move * dt;
      f.y += f.vy * dt;
      f.y += (f.baseY - f.y) * Math.min(1, dt * 0.7);
      f.y = clamp(f.y, H * 0.05, H * 0.9);

      const margin = 90;
      if (f.dir > 0 && f.x > W + margin) {
        f.x = -margin;
        f.y = rand(H * 0.08, H * 0.9);
        f.baseY = f.y;
      } else if (f.dir < 0 && f.x < -margin) {
        f.x = W + margin;
        f.y = rand(H * 0.08, H * 0.9);
        f.baseY = f.y;
      }
    }

    updateDeep(dt, t);
    updateDivers(dt, t);
    updateFrontDivers(dt, t);

    // Facts for the Marine Watch documentary overlay. Updating once a second
    // keeps DOM reads cheap while the captions stay current.
    docStatsTimer -= dt;
    if (docStatsTimer <= 0) {
      docStatsTimer = 1;
      marine.fish = fish.length;
      marine.deep = deep.length;
      marine.depth = Math.round(scrollProgress * 10900);
      marine.species = deep.length
        ? [...new Set(deep.map((c) => c.type))].join(", ")
        : "reef fish";
    }

    for (const j of jellies) {
      j.y -= j.speed * dt;
      if (j.y < -j.r * 4) {
        j.y = H + rand(20, 140);
        j.x = rand(W * 0.08, W * 0.92);
      }
    }

    for (let i = bubbles.length - 1; i >= 0; i -= 1) {
      const b = bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(t * 1.4 + b.phase) * 8 * dt;
      if (b.y < -12) {
        if (bubbles.length > 40) bubbles.splice(i, 1);
        else {
          b.y = H + rand(10, 80);
          b.x = rand(0, W);
        }
      }
    }

    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const r = ripples[i];
      r.age += dt;
      if (r.age >= r.life) ripples.splice(i, 1);
    }

    for (const s of snow) {
      s.y += s.speed * dt;
      s.x += Math.sin(t * 0.5 + s.phase) * 4 * dt;
      if (s.y > H + 4) {
        s.y = -4;
        s.x = rand(0, W);
      }
    }

    // Plankton drift on the current and scatter from the pointer.
    for (const p of plankton) {
      p.x += Math.sin(t * p.speed + p.phase) * p.drift * dt;
      p.y += Math.cos(t * p.speed * 0.7 + p.phase) * p.drift * 0.6 * dt;

      if (on) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        const radius = 90 + p.z * 60;
        if (d < radius && d > 0.5) {
          const k = (1 - d / radius) * 90;
          p.vx += (dx / d) * k;
          p.vy += (dy / d) * k;
        }
      }

      p.vx *= Math.pow(0.12, dt);
      p.vy *= Math.pow(0.12, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.x < -6) p.x = W + 6;
      else if (p.x > W + 6) p.x = -6;
      if (p.y < -6) p.y = H + 6;
      else if (p.y > H + 6) p.y = -6;
    }

    if (manta) {
      manta.x += manta.speed * manta.dir * dt;
      if (manta.dir > 0 && manta.x > W + manta.size * 2) manta = null;
      if (manta.dir < 0 && manta.x < -manta.size * 2) manta = null;
    } else {
      mantaTimer -= dt;
      if (mantaTimer <= 0) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        manta = {
          x: dir > 0 ? -140 : W + 140,
          y: rand(H * 0.42, H * 0.78),
          size: rand(80, 150),
          dir,
          speed: rand(16, 30),
          phase: rand(0, TAU),
          alpha: theme === "dark" ? rand(0.45, 0.7) : rand(0.3, 0.5),
        };
        mantaTimer = rand(22, 40);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* loop                                                                */
  /* ------------------------------------------------------------------ */

  function paint(t) {
    ctx.clearRect(0, 0, W, H);

    // deep-water tint
    const tint = ctx.createLinearGradient(0, 0, 0, H);
    if (theme === "dark") {
      tint.addColorStop(0, "rgba(10, 54, 68, 0.28)");
      tint.addColorStop(0.55, "rgba(3, 18, 26, 0.12)");
      tint.addColorStop(1, "rgba(1, 8, 12, 0.35)");
    } else {
      tint.addColorStop(0, "rgba(255, 255, 255, 0.1)");
      tint.addColorStop(0.6, "rgba(190, 235, 245, 0.04)");
      tint.addColorStop(1, "rgba(120, 200, 218, 0.16)");
    }
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);

    // going down the page feels deeper
    if (scrollProgress > 0.015) {
      const d = scrollProgress;
      const depth = ctx.createLinearGradient(0, 0, 0, H);
      if (theme === "dark") {
        depth.addColorStop(0, `rgba(2, 18, 26, ${0.03 + d * 0.18})`);
        depth.addColorStop(1, `rgba(0, 7, 11, ${0.06 + d * 0.2})`);
      } else {
        depth.addColorStop(0, `rgba(30, 110, 135, ${0.03 + d * 0.1})`);
        depth.addColorStop(1, `rgba(12, 66, 88, ${0.05 + d * 0.16})`);
      }
      ctx.fillStyle = depth;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0.06, watchLight * watchLight);
    if (fx("rays")) drawRays(t);
    if (fx("caustics")) drawCaustics(t);
    ctx.restore();

    if (farSprite) ctx.drawImage(farSprite, 0, H - farH + reefH * 0.1, W, farH);

    // Marine Watch night: less light the deeper you scroll. Drawn before the
    // creatures so their bioluminescence stands out against it.
    if (watchLight < 0.995) {
      const dark = 1 - watchLight;
      const night = ctx.createLinearGradient(0, 0, 0, H);
      night.addColorStop(0, `rgba(2, 8, 22, ${0.62 * dark})`);
      night.addColorStop(1, `rgba(0, 2, 10, ${0.82 * dark})`);
      ctx.fillStyle = night;
      ctx.fillRect(0, 0, W, H);
    }

    // the distant giants drift behind everything else
    if (fx("deep")) for (const c of deep) if (c.z < 0.45) drawDeep(c, t);

    if (fx("jellies")) {
      drawManta(t);
      drawJellyfishAll(t);
    }

    if (fx("deep")) for (const c of deep) if (c.z >= 0.45 && c.z < 0.75) drawDeep(c, t);

    // fish behind the reef
    if (fx("fish")) for (const f of fish) drawFish(f, t);
    drawFood();
    drawRod(t);
    drawTreats(t);
    if (fx("divers")) drawDivers(t);

    if (fx("deep")) for (const c of deep) if (c.z >= 0.75) drawDeep(c, t);

    if (fx("kelp")) drawKelp(t);

    if (reefSprite) {
      ctx.globalAlpha = theme === "dark" ? 0.92 : 0.8;
      drawReef(t);
      ctx.globalAlpha = 1;
      drawSeabedLife(t);
      drawXmasTree(t);
    }

    if (fx("particles")) drawPlankton(t);

    // marine snow
    ctx.fillStyle = `rgba(${P.snow}, ${P.snowAlpha})`;
    if (fx("particles")) for (const s of snow) {
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.8 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawBottle(t);
    drawXmasSnow();
    drawXmasLights(t);
    if (fx("particles")) drawBubbles();
    if (fx("ripples")) drawRipples();
  }

  /** The reef sprite is cut into strips that wobble a little, like seen through moving water. */
  function drawReef(t) {
    const sw = reefSprite.width;
    const sh = reefSprite.height;
    if (!fx("animate")) {
      ctx.drawImage(reefSprite, 0, H - reefH, W, reefH);
      return;
    }
    const N = 18;
    const dw = W / N;
    for (let i = 0; i < N; i += 1) {
      ctx.drawImage(
        reefSprite,
        (i * sw) / N, 0, sw / N + 1, sh,
        i * dw + Math.sin(t * 0.9 + i * 0.65) * 1.6,
        H - reefH + Math.sin(t * 1.2 + i * 0.9) * 0.9,
        dw + 2, reefH
      );
    }
  }

  /** Sea whips and fans that sway, drifting silt, and light sliding across the floor. */
  function drawSeabedLife(t) {
    // light patches slide slowly over the sand, like sun through the surface
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const lit = glowSprite("130, 235, 240");
    for (let i = 0; i < 6; i += 1) {
      const x = ((t * (9 + i * 2) + (i * W) / 6) % (W + 320)) - 160;
      const y = H - reefH * (0.55 - (i % 3) * 0.08) + Math.sin(t * 0.5 + i) * 6;
      ctx.globalAlpha = (theme === "dark" ? 0.2 : 0.14) * (0.6 + 0.4 * Math.sin(t * 0.7 + i * 1.7));
      ctx.drawImage(lit, x - 120, y - 18, 240, 36);
    }
    ctx.restore();

    if (fx("kelp")) {
      ctx.save();
      ctx.lineCap = "round";
      for (const p of swayers) {
        for (let k = 0; k < p.blades; k += 1) {
          const off = (k - (p.blades - 1) / 2) * 6;
          const sway = Math.sin(t * 1.1 + p.phase + k * 0.9) * p.h * 0.26;
          const tx = p.x + off * 1.2 + sway;
          const ty = p.y - p.h * (0.9 + 0.1 * Math.sin(k + p.phase));
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(p.x + off, p.y);
          ctx.quadraticCurveTo(p.x + off + sway * 0.35, p.y - p.h * 0.55, tx, ty);
          ctx.stroke();
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(tx, ty, 2.4, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (fx("particles")) {
      ctx.save();
      ctx.fillStyle = `rgba(${P.snow}, 0.35)`;
      for (const d of silt) {
        const x = (d.x + t * d.v) % (W + 20);
        const y = d.y + Math.sin(t * 0.8 + d.phase) * 4;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------ */
  /* Christmas theme (Dec 1 to Jan 7, or switched on in the Dive Console)   */
  /* ------------------------------------------------------------------ */

  /** Is the festive theme showing, and is this particular extra switched on? */
  const xm = (k) => !!(window.Settings && window.Settings.xmasActive() && (!k || window.Settings.get(k)));

  /** Does this animal wear a Santa hat? A fixed share of them do, decided once. */
  function hatOn(o) {
    if (!xm("xmasHats")) return false;
    if (o.hatSeed === undefined) o.hatSeed = Math.random();
    return o.hatSeed < window.Settings.get("xmasShare");
  }

  /** A Santa hat sitting at (x, y) in the current coordinates, leaning by `tilt`. */
  function drawSantaHat(x, y, sc, tilt, t, phase) {
    const wob = Math.sin(t * 2.2 + (phase || 0)) * 1.1;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(sc, sc);

    // the cone, with a shaded side and a tip that flops in the current
    ctx.fillStyle = "#d62839";
    ctx.beginPath();
    ctx.moveTo(-6.4, 0);
    ctx.quadraticCurveTo(-5.6, -9, 3 + wob, -13.5);
    ctx.quadraticCurveTo(7.4 + wob * 0.6, -6.5, 6.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(90, 8, 22, 0.3)";
    ctx.beginPath();
    ctx.moveTo(2, -1);
    ctx.quadraticCurveTo(4 + wob * 0.4, -8, 3 + wob, -13.5);
    ctx.quadraticCurveTo(7.4 + wob * 0.6, -6.5, 6.6, 0);
    ctx.closePath();
    ctx.fill();

    // fluffy white band
    ctx.fillStyle = "#fbf7ef";
    ctx.beginPath();
    ctx.roundRect(-7.6, -2.2, 15.2, 4.2, 2.1);
    ctx.fill();
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    ctx.beginPath();
    ctx.roundRect(-7.6, 0.4, 15.2, 1.6, 1);
    ctx.fill();

    // pom-pom
    ctx.fillStyle = "#fbf7ef";
    ctx.beginPath();
    ctx.arc(3 + wob, -14, 2.7, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  const XMAS_BULBS = ["255, 80, 80", "255, 210, 90", "110, 255, 160", "120, 190, 255", "255, 130, 200"];
  let flakes = [];

  function updateXmas(dt, t) {
    if (!xm("xmasSnow")) return;
    const want = W < 640 ? 34 : 76;
    while (flakes.length < want) {
      flakes.push({ x: rand(0, W), y: rand(-H * 0.1, H), r: rand(1, 3.2), v: rand(18, 46), phase: rand(0, TAU) });
    }
    flakes.length = Math.min(flakes.length, want);
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += Math.sin(t * 0.8 + f.phase) * 12 * dt;
      if (f.y > H + 10) {
        f.y = -10;
        f.x = rand(0, W);
      }
    }
  }

  function drawXmasSnow() {
    if (!xm("xmasSnow") || !flakes.length) return;
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    for (const f of flakes) {
      ctx.globalAlpha = 0.35 + f.r * 0.17;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, TAU);
      ctx.fill();
      if (f.r > 2.4) {
        // the bigger ones are tiny six-point flakes
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 0.6;
        for (let k = 0; k < 3; k += 1) {
          const a = (k * Math.PI) / 3 + f.phase;
          ctx.beginPath();
          ctx.moveTo(f.x - Math.cos(a) * f.r * 1.8, f.y - Math.sin(a) * f.r * 1.8);
          ctx.lineTo(f.x + Math.cos(a) * f.r * 1.8, f.y + Math.sin(a) * f.r * 1.8);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  /** A string of twinkling lights draped in swags across the top. */
  function drawXmasLights(t) {
    if (!xm("xmasLights")) return;
    const swags = Math.max(3, Math.round(W / 230));
    const sw = W / swags;
    const top = 66;
    ctx.save();
    ctx.lineCap = "round";
    for (let s = 0; s < swags; s += 1) {
      const x0 = s * sw;
      const x1 = x0 + sw;
      const cy = top + 34 + Math.sin(t * 0.6 + s) * 2;
      ctx.strokeStyle = theme === "dark" ? "rgba(20, 70, 50, 0.75)" : "rgba(30, 100, 70, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0, top);
      ctx.quadraticCurveTo((x0 + x1) / 2, cy, x1, top);
      ctx.stroke();

      for (let i = 1; i <= 7; i += 1) {
        const u = i / 8;
        const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * ((x0 + x1) / 2) + u * u * x1;
        const py = (1 - u) * (1 - u) * top + 2 * (1 - u) * u * cy + u * u * top + 3;
        const rgb = XMAS_BULBS[(i + s * 3) % XMAS_BULBS.length];
        const tw = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.3 + s * 2);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.5 * tw;
        ctx.drawImage(glowSprite(rgb), px - 13, py - 13, 26, 26);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = `rgba(${rgb}, 1)`;
        ctx.beginPath();
        ctx.ellipse(px, py, 2.1, 3, 0, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /** A little Christmas tree and presents on the seabed. */
  function drawXmasTree(t) {
    if (!xm("xmasTree") || !xmasSpot) return;
    const sc = W < 640 ? 0.7 : 1;
    ctx.save();
    ctx.translate(xmasSpot.x, xmasSpot.y);
    ctx.scale(sc, sc);

    // presents
    const gifts = [[-46, 0, 20, 15, "#d62839", "#ffd166"], [28, 2, 18, 13, "#3a7bd5", "#f5f5f5"], [-26, 3, 14, 11, "#2fae6e", "#ffd166"]];
    for (const [gx, gy, gw, gh, col, rib] of gifts) {
      ctx.fillStyle = col;
      ctx.fillRect(gx, gy - gh, gw, gh);
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(gx + gw * 0.62, gy - gh, gw * 0.38, gh);
      ctx.fillStyle = rib;
      ctx.fillRect(gx + gw / 2 - 1.4, gy - gh, 2.8, gh);
      ctx.fillRect(gx, gy - gh / 2 - 1.4, gw, 2.8);
      ctx.beginPath();
      ctx.ellipse(gx + gw / 2 - 3, gy - gh - 2, 3.4, 2.2, -0.4, 0, TAU);
      ctx.ellipse(gx + gw / 2 + 3, gy - gh - 2, 3.4, 2.2, 0.4, 0, TAU);
      ctx.fill();
    }

    // trunk and three tiers
    ctx.fillStyle = "#5b3a24";
    ctx.fillRect(-4, -10, 8, 12);
    const tiers = [[-6, 64, 26], [-30, 52, 22], [-52, 40, 18]];
    for (const [ty, w, h] of tiers) {
      const g = ctx.createLinearGradient(0, ty - h, 0, ty + 4);
      g.addColorStop(0, theme === "dark" ? "#1f8a52" : "#2aa064");
      g.addColorStop(1, theme === "dark" ? "#0d5a36" : "#17724a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, ty - h);
      ctx.lineTo(w / 2, ty + 4);
      ctx.lineTo(-w / 2, ty + 4);
      ctx.closePath();
      ctx.fill();
    }

    // garland and twinkling baubles
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-22, -12);
    ctx.quadraticCurveTo(0, -3, 22, -12);
    ctx.moveTo(-16, -36);
    ctx.quadraticCurveTo(0, -27, 16, -36);
    ctx.moveTo(-10, -56);
    ctx.quadraticCurveTo(0, -49, 10, -56);
    ctx.stroke();
    const baubles = [[-18, -8], [8, -6], [18, -14], [-8, -32], [10, -30], [-4, -52], [4, -46], [-14, -18]];
    ctx.globalCompositeOperation = "lighter";
    baubles.forEach(([bx, by], i) => {
      const rgb = XMAS_BULBS[i % XMAS_BULBS.length];
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2.2 + i * 1.7);
      ctx.drawImage(glowSprite(rgb), bx - 9, by - 9, 18, 18);
    });
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    baubles.forEach(([bx, by], i) => {
      ctx.fillStyle = `rgb(${XMAS_BULBS[i % XMAS_BULBS.length]})`;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, TAU);
      ctx.fill();
    });

    // the star on top, glowing
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 1.8);
    ctx.drawImage(glowSprite("255, 220, 120"), -20, -92, 40, 40);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    for (let k = 0; k < 10; k += 1) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 4 : 9;
      ctx.lineTo(Math.cos(a) * r, -72 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawJellyfishAll(t) {
    for (const j of jellies) drawJelly(j, t);
  }

  let errorCount = 0;

  // Adaptive quality. If frames keep taking too long the scene first drops to
  // 1x resolution, then to 30 fps, so slow phones and old laptops stay smooth.
  let lowPower = false;
  let halfRate = false;
  let skipFrame = false;
  let slowFrames = 0;
  let sampleFrames = 0;

  function watchPerformance(dtMs) {
    if (halfRate || (window.Settings && window.Settings.get("quality") !== "auto")) return;
    sampleFrames += 1;
    if (dtMs > 28) slowFrames += 1;
    if (sampleFrames < 90) return;

    const slow = slowFrames / sampleFrames > 0.4;
    sampleFrames = 0;
    slowFrames = 0;
    if (!slow) return;

    if (!lowPower) {
      lowPower = true;
      resize();
    } else if (!halfRate) {
      halfRate = true;
    }
  }

  function frame(now) {
    // Always queue the next frame first. One bad frame must never end the
    // animation for good, which is what an uncaught error used to do.
    raf = requestAnimationFrame(frame);

    if (halfRate) {
      skipFrame = !skipFrame;
      if (skipFrame) return;
    }

    watchPerformance(now - last);
    const dt = Math.min(64, Math.max(0, now - last)) / 1000;
    last = now;
    const t = now / 1000;

    try {
      update(dt, t);
    } catch (err) {
      if (errorCount++ < 3) console.warn("background update error", err);
    }

    try {
      // Reset canvas state in case an earlier failed frame left it unbalanced.
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
      paint(t);
    } catch (err) {
      if (errorCount++ < 3) console.warn("background paint error", err);
    }

    try {
      drawFrontDivers(t);
    } catch (err) {
      if (errorCount++ < 3) console.warn("foreground diver paint error", err);
    }
  }

  function renderStatic() {
    clearFrontDiver();
    paint(performance.now() / 1000);
  }

  function start() {
    if (raf) return;
    if (reduce.matches || !fx("animate")) {
      renderStatic();
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
  }

  /* ------------------------------------------------------------------ */
  /* wiring                                                              */
  /* ------------------------------------------------------------------ */

  function applyTheme(next) {
    theme = next;
    P = PALETTES[theme];

    // Repaint the residents in the new palette.
    const school = P.fish;
    fish.forEach((f, i) => {
      f.color = school[i % school.length];
    });
    jellies.forEach((j, i) => {
      j.color = P.jelly[i % P.jelly.length];
    });
    kelp.forEach((k, i) => {
      k.color = i % 2 ? P.reefMid : P.reefLight;
    });

    buildReef();
    if (reduce.matches) renderStatic();
  }

  document.addEventListener("themechange", (e) => {
    applyTheme(e.detail && e.detail.theme === "light" ? "light" : "dark");
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  // Pointer state drives both the ripples and the creatures' reactions.
  let lastX = 0;
  let lastY = 0;
  let travel = 0;
  let lastRipple = 0;

  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.at = performance.now();

      if (reduce.matches) return;
      const now = performance.now();
      travel += Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;

      if (now - lastRipple > 70 && travel > 26) {
        addRipple(e.clientX, e.clientY, 1);
        travel = 0;
        lastRipple = now;
      }
    },
    { passive: true }
  );

  const onPress = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.at = performance.now();

      if (reduce.matches) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      addRipple(e.clientX, e.clientY, 1.7);

      // Clicking open water feeds the fish; clicking UI still startles them.
      const tg = e.target;
      const onUi = tg && tg.closest && tg.closest("a, button, input, select, textarea, label, .card, .note, .stat, .cta__box, .player, .lightbox, .topbar");
      // a click on the drifting bottle opens its message
      if (!onUi && bottle && !watching() && Math.hypot(e.clientX - bottle.x, e.clientY - bottle.y) < 46) {
        collectBottle();
        lastRipple = performance.now();
        travel = 0;
        return;
      }

      if (watching()) {
        if (!onUi && !(tg.closest && tg.closest(".watch-hud, .watch-exit"))) handleWatchClick(e.clientX, e.clientY);
        lastRipple = performance.now();
        travel = 0;
        return;
      }

      if (!onUi) {
        if (fx("feed")) dropFood(e.clientX, e.clientY);
        lastRipple = performance.now();
        travel = 0;
        return;
      }

      // Nearby residents get a fright.
      for (const f of fish) {
        const dx = f.x - e.clientX;
        const dy = f.y - e.clientY;
        const d = Math.hypot(dx, dy);
        if (d < 230 && d > 1) {
          f.vx += (dx / d) * 150;
          f.vy += (dy / d) * 150;
        }
      }

      for (const c of deep) {
        const d = Math.hypot(c.x - e.clientX, c.y - e.clientY);
        if (d < 150 + c.size * 0.8) {
          c.startle = 1.8;
          addRipple(c.x, c.y, 0.8);
        }
      }

      lastRipple = performance.now();
      travel = 0;
  };

  // Mouse and pen act on press. A finger might be starting a scroll, so a
  // touch only counts as a tap when it lifts without the browser taking
  // the gesture over (which fires pointercancel).
  let tapStart = null;

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "touch") {
        tapStart = { x: e.clientX, y: e.clientY, target: e.target, at: performance.now() };
        return;
      }
      onPress(e);
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerType !== "touch" || !tapStart) return;
      const s0 = tapStart;
      tapStart = null;
      if (Math.hypot(e.clientX - s0.x, e.clientY - s0.y) > 12 || performance.now() - s0.at > 500) return;
      onPress({ clientX: e.clientX, clientY: e.clientY, target: s0.target, pointerType: "mouse", button: 0 });
    },
    { passive: true }
  );

  window.addEventListener("pointercancel", () => {
    tapStart = null;
  });

  // The music player drops a ripple into the water as it plays.
  document.addEventListener("bgm:pulse", (e) => {
    if (reduce.matches || !e.detail) return;
    addRipple(e.detail.x, e.detail.y, 1.2);
  });

  document.documentElement.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  window.addEventListener("blur", () => {
    pointer.active = false;
  });

  window.addEventListener("scroll", measureScroll, { passive: true });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (reduce.matches) renderStatic();
    }, 160);
  });

  reduce.addEventListener?.("change", () => {
    stop();
    if (reduce.matches) {
      ripples = [];
      frontDivers.forEach((d) => {
        d.spot = null;
        d.state = "idle";
        d.cooldown = rand(2, 4);
      });
      clearFrontDiver();
      renderStatic();
    } else {
      start();
    }
  });

  if (window.Settings) {
    window.Settings.on("quality", () => {
      lowPower = false;
      halfRate = false;
      resize();
    });
    window.Settings.on("animate", (on) => {
      if (on) start();
      else {
        stop();
        renderStatic();
      }
    });
  }

  resize();
  renderStatic();
  start();
  setTimeout(measureScroll, 500);
  window.addEventListener("load", () => {
    setTimeout(measureScroll, 250);
    // Fonts and the rendered shelf can move the hero, so re-anchor the
    // divers once the layout has settled.
    setTimeout(buildDivers, 600);
  });
})();
