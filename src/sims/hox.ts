// Hox genes as switches that tell each part of the body which part it is.
// A fruit fly seen from above, its Hox genes in order along the chromosome,
// and a mouse's backbone, coloured by the Hox gene mainly on in each part.
// Flip a switch and watch a part turn into a copy of another: a haltere grows
// into a second wing, antennae become legs, lower-back vertebrae grow ribs.

import { C, NARROW, PEN, animate, easeInOut, guide, label, mix, reducedMotion, readout, row, segmented, stage, wash } from "./lib";
import { bloom, fill, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

const GENES = [
  { name: "lab", color: mix(C.membrane, C.ink, 0.48) },
  { name: "pb", color: C.membrane },
  { name: "Dfd", color: mix(C.membrane, C.water, 0.38) },
  { name: "Scr", color: mix(C.ok, C.ink, 0.28) },
  { name: "Antp", color: mix(C.ok, C.paper, 0.26) },
  { name: "Ubx", color: C.energy },
  { name: "abd-A", color: mix(C.proton, C.paper, 0.3) },
  { name: "Abd-B", color: mix(C.proton, C.ink, 0.21) },
];
const G = Object.fromEntries(GENES.map((g) => [g.name, g.color])) as Record<string, string>;

type Mode = "normal" | "ubx" | "antp" | "hox10";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const flyOnly = el.dataset.mode === "fly";
  const s = flyOnly ? stage(host, 0.59, 389, draw, 0.75) : stage(host, 0.86, 584, draw, 1.52);
  const ctl = row(host);
  // The washes sit over the colour map so switching a gene only changes its hue.
  const cuticle = plate(320, 64, c => {
    bloom(c, 104, 48, 132, 22, C.ink, 0.36, 14);
    bloom(c, 189, 18, 123, 16, C.paper, 0.43, 7);
    bloom(c, 271, 39, 60, 14, C.ink, 0.25, 12);
    const field = new Path2D();
    field.rect(0, 0, 320, 64);
    grain(c, field, 0.75);
  });
  // A single tapering abdomen, with each tergite overlapping the next.
  const tergites = plate(170, 64, c => {
    c.translate(8, 32);
    const flank = new Path2D("M-5 0Q-3 -22 40 -24C94 -28 143 -18 156 -5Q161 0 154 6C136 22 92 27 40 24Q-3 22 -5 0Z");
    c.save();
    c.clip(flank);
    c.fillStyle = G["Abd-B"];
    c.fill(flank);
    for (let i = 6; i >= 0; i--) {
      const x = 18 + i * 20;
      const seam = new Path2D();
      seam.moveTo(x - 8, -26);
      seam.quadraticCurveTo(x + 9, 0, x - 8, 26);
      seam.lineTo(-6, 26);
      seam.lineTo(-6, -26);
      c.fillStyle = i === 0 ? G.Ubx : i < 4 ? G["abd-A"] : G["Abd-B"];
      c.fill(seam);
      line(c, seam, C.inkSoft, 1.4);
      for (let k = 0; k < 5; k++) {
        const a = x - 13 + k * 2.6;
        c.beginPath();
        c.moveTo(a, 26);
        c.quadraticCurveTo(a + 4, 18, a + 5, 13 - 2 * k);
        c.strokeStyle = C.inkSoft;
        c.lineWidth = PEN.hairline;
        c.stroke();
      }
    }
    c.drawImage(cuticle, -118, -32, 320, 64);
    c.restore();
    line(c, flank, C.inkSoft, 1.6);
  });
  // Only the last thoracic plate switches colour with Ubx. Its sutures
  // and bristles stay in exactly the same place through the transition.
  const thoraces = [G.Ubx, G.Antp].map(rear => plate(100, 64, c => {
    c.translate(-28, 32);
    const flank = new Path2D("M32 0Q32 -19 56 -21C68 -33 92 -31 101 -20Q120 -18 122 0Q120 18 101 20C92 31 68 33 56 21Q32 19 32 0Z");
    c.save();
    c.clip(flank);
    fill(c, flank, G.Antp);
    const collar = new Path2D("M59 -23Q43 0 59 23H30V-23Z");
    const last = new Path2D("M96 -24Q110 0 96 24H126V-24Z");
    fill(c, collar, G.Scr);
    fill(c, last, rear);
    c.drawImage(cuticle, 0, -32, 320, 64);
    line(c, collar, C.inkSoft, 1.2);
    line(c, last, C.inkSoft, 1.2);
    line(c, "M51 8Q62 11 68 20Q82 27 99 17M58 6Q71 20 98 14M65 -16Q84 -21 95 -12M70 -13Q81 -16 91 -11M103 -13Q117 0 103 13", C.inkSoft, 0.9);
    for (let x = 42; x < 119; x += 3.6) {
      c.beginPath();
      c.moveTo(x, 29);
      c.quadraticCurveTo(x + 3, 13, x + 7, 9 + 5 * Math.cos(x * 0.3));
      c.lineWidth = PEN.hairline;
      c.stroke();
    }
    c.restore();
    line(c, flank, C.inkSoft, 1.5);
    line(c, "M57 -19L62 -26M69 -22L76 -30M87 -21L96 -28M97 -18L107 -25M61 20L64 27M83 22L90 30M99 19L107 24", C.inkSoft, 1.1);
  }));
  let mode: Mode = "normal";
  // How far each change has gone, 0 → 1, eased towards its target.
  const amt = { ubx: 0, antp: 0, hox10: 0 };
  let start = { ...amt };
  let elapsed = 1;
  const modes = segmented(ctl, "", [
    { label: tr("正常", "Normal"), value: "normal" as Mode },
    { label: tr("<i>Ubx</i> 坏了", "<i>Ubx</i> broken"), value: "ubx" as Mode },
    { label: tr("头上开触角足基因", "<i>Antennapedia</i> in head"), value: "antp" as Mode },
    { label: tr("关掉腰部开关", "Lower back off"), value: "hox10" as Mode },
  ].filter(o => o.value === "normal" || (o.value === "hox10") !== flyOnly), mode, (v) => {
    start = { ...amt };
    mode = v;
    elapsed = 0;
    update(reducedMotion() ? 1 : 0);
  });
  // On phones, let the choices wrap onto a second row rather than squeezing "正常" into two lines.
  for (const b of modes.buttons) b.style.whiteSpace = "nowrap";
  modes.element.style.flexWrap = "wrap";
  const out = readout(host);
  let last = "";
  const header = { size: 14, weight: 600, halo: false } as const;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    // ---- the fly ----
    const L = Math.min(w * 0.84, (h * (flyOnly ? 1 : 0.43) - 53) / 0.54);
    const fx = (w - L) / 2 + L * 0.06;
    const fy = h * (flyOnly ? 0.51 : 0.206);
    fly(ctx, fx, fy, L);
    label(ctx, tr("果蝇 · 俯视", "Fruit fly · top view"), 12, 19, header);
    if (!flyOnly) comparison(ctx, w, h, narrow);
    const text = {
      normal: el.closest('[data-clip="antennae"]') ? tr("选头上开触角足基因，看看触角的位置。", "Choose Antennapedia in head and watch the antennae.")
        : el.closest('[data-clip="lumbar"]') ? tr("关掉腰部开关，再选正常，看看最后一对肋骨在哪里。", "Choose Lower back off, then Normal. Watch the last pair of ribs.")
        : flyOnly ? tr("关掉第三节的 Ubx，看看翅膀后面那对金色的小平衡棒会怎样。", "Watch the gold halteres behind the wings as you switch off Ubx in the third segment.") : tr("染色体上的颜色和果蝇从头到尾的颜色，顺序一样吗？", "Do the colours along the chromosome follow the same order as on the fly, from head to tail?"),
      ubx: tr("<i>Ubx</i> 坏了，第三节也像第二节一样长出了翅膀。", "With <i>Ubx</i> broken, the third segment grows wings just like the second."),
      antp: tr("触角足基因在头上打开，原该长触角的地方长出了腿。", "With <i>Antennapedia</i> on in the head, legs grow where the antennae should be."),
      hox10: tr("关掉小鼠腰部的这组开关，腰上也长出了肋骨。", "Turn off this group of switches and the mouse grows ribs in its lower back, too."),
    }[mode];
    if (text !== last) out.innerHTML = last = text;
  }

  function comparison(ctx: CanvasRenderingContext2D, w: number, h: number, narrow: boolean) {
    const cy = h * 0.522;
    label(ctx, tr("果蝇的基因", "Fly genes"), 12, cy - 34, header);
    label(ctx, tr("头 → 尾", "Head → tail"), w - 12, cy - 34, { align: "right", halo: false });
    const gx0 = 10;
    const gw = (w - 20) / GENES.length;
    ctx.fillStyle = C.line;
    ctx.fillRect(4, cy - 2, w - 8, 4);
    GENES.forEach((g, i) => {
      const x = gx0 + i * gw;
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.roundRect(x + 1, cy - 12, gw - 2, 24, 4);
      ctx.fill();
      ctx.lineWidth = PEN.hairline;
      ctx.strokeStyle = C.inkSoft;
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.globalAlpha *= 0.65;
      ctx.drawImage(cuticle, 40 * i, 0, 40, 64, x, cy - 12, gw, 24);
      ctx.restore();
      ctx.globalAlpha = 1;
      // Only the two switches named in the story need labels.
      if (g.name === "Ubx") label(ctx, tr("Ubx", "Ubx"), x + gw / 2, cy, { align: "center", halo: false });
    });
    const ant = gx0 + 4.5 * gw;
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ant, cy + 12);
    ctx.lineTo(ant, cy + 18);
    ctx.stroke();
    label(ctx, tr("触角足基因", "Antennapedia"), ant, cy + 26, { align: "center", halo: false });
    // ---- the mouse backbone ----
    const sy = h * 0.806;
    label(ctx, tr("小鼠脊椎", "Mouse spine"), 12, h * 0.645, header);
    label(ctx, mode === "hox10" ? tr("腰部开关已关", "Hox10 off") : tr("腰部开关已开", "Hox10 on"), w - 12, h * 0.645, { align: "right", halo: false });
    spine(ctx, 10, w - 10, sy, narrow);
  }

  function fly(ctx: CanvasRenderingContext2D, x0: number, y: number, L: number) {
    const u = amt.ubx;
    const an = amt.antp;
    const head = { x: x0 + L * 0.06, r: L * 0.06 };
    const thorax = [
      { x: x0 + L * 0.15, ry: L * 0.065 },
      { x: x0 + L * 0.24, ry: L * 0.089 },
      { x: x0 + L * 0.335, ry: L * 0.064 },
    ];
    const abdomen = x0 + L * 0.37;
    // Legs from each thoracic segment, and legs that grow from the head when Antp is on.
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (const [i, seg] of thorax.entries()) {
      for (const side of [-1, 1]) leg(ctx, seg.x, y + side * seg.ry * 0.8, side, L * (i === 2 ? 0.205 : 0.17), (i - 1) * 0.64);
    }
    // Wings on T2, and on T3 the haltere that becomes a wing.
    for (const side of [-1, 1]) {
      wing(ctx, thorax[1].x + L * 0.02, y + side * L * 0.03, side, L * 0.42, L * 0.105, 0.5);
      const len = L * (0.07 + 0.35 * u);
      if (u < 0.6) {
        // Haltere: a stalk with a knob.
        ctx.globalAlpha = 1 - u / 0.6;
        ctx.strokeStyle = G.Ubx;
        ctx.lineWidth = 2;
        const ex = thorax[2].x + len * 0.55;
        const ey = y + side * (L * 0.05 + len * 0.6);
        ctx.beginPath();
        ctx.moveTo(thorax[2].x, y + side * L * 0.04);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.fillStyle = G.Ubx;
        ctx.beginPath();
        ctx.arc(ex, ey, L * 0.014, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (u > 0) {
        ctx.globalAlpha = Math.min(1, u * 1.5);
        wing(ctx, thorax[2].x, y + side * L * 0.03, side, len, L * 0.09 * Math.max(0.3, u), 0.255, true);
        ctx.globalAlpha = 1;
      }
    }
    ctx.drawImage(tergites, abdomen - L * 8 / 320, y - L * 32 / 320, L * 170 / 320, L * 64 / 320);
    ctx.save();
    ctx.translate(x0 + 28 * L / 320, y - 32 * L / 320);
    ctx.scale(L / 320, L / 320);
    ctx.drawImage(thoraces[0], 0, 0, 100, 64);
    ctx.globalAlpha = u;
    if (u > 0) ctx.drawImage(thoraces[1], 0, 0, 100, 64);
    ctx.restore();
    // Head: lab, pb and Dfd stripes, with the antenna base turning Antp-green.
    ctx.save();
    ctx.beginPath();
    ctx.arc(head.x, y, head.r, 0, Math.PI * 2);
    ctx.clip();
    [G.lab, G.pb, G.Dfd].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(head.x - head.r + (i * 2 * head.r) / 3, y - head.r, (2 * head.r) / 3 + 1, 2 * head.r);
    });
    ctx.fillStyle = mix(G.lab, G.Antp, an);
    ctx.fillRect(head.x - head.r, y - head.r, head.r * 0.7, 2 * head.r);
    ctx.translate(head.x, y);
    ctx.scale(head.r, head.r);
    ctx.drawImage(cuticle, 0, 0, 50, 64, -1, -1, 2, 2);
    ctx.restore();
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(head.x, y, head.r, 0, Math.PI * 2);
    ctx.stroke();
    // The two faceted eyes face outwards, leaving the gene bands visible.
    for (const side of [-1, 1]) {
      const ex = head.x + head.r * 0.1;
      const ey = y + side * head.r * 0.73;
      ctx.beginPath();
      ctx.ellipse(ex, ey, head.r * 0.54, head.r * 0.37, 0, 0, Math.PI * 2);
      ctx.fillStyle = C.proton;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.inkSoft;
      ctx.globalAlpha = 0.52;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.arc(ex + j * head.r * 0.24, ey + k * head.r * 0.16, head.r * 0.042, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Antennae, fading into legs.
    for (const side of [-1, 1]) {
      const ax = head.x - head.r * 0.8;
      const ay = y + side * head.r * 0.3;
      if (an < 1) {
        ctx.globalAlpha = 1 - an;
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - L * 0.035, ay + side * L * 0.025);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ax - L * 0.035, ay + side * L * 0.025);
        ctx.lineTo(ax - L * 0.06, ay + side * L * 0.06);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (an > 0) {
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 2;
        ctx.globalAlpha = Math.min(1, an * 1.5);
        leg(ctx, ax, ay, side, L * 0.15 * an, -1);
        ctx.globalAlpha = 1;
      }
    }
    const opts = { align: "center", halo: false, size: 11 } as const;
    const ly = flyOnly ? s.h - 16 : s.h * 0.389;
    label(ctx, an > 0.5 ? tr("头上长腿", "Legs on head") : tr("头", "Head"), head.x - (an > 0.5 ? 10 : 0), ly, opts);
    label(ctx, tr("胸", "Thorax"), thorax[1].x + L * 0.04, ly, opts);
    label(ctx, tr("腹", "Abdomen"), abdomen + 0.29 * L, ly, opts);
    if (mode === "ubx") label(ctx, tr("两对翅膀", "Two wing pairs"), s.w - 12, 19, { align: "right", halo: false });
  }

  /** A jointed leg from (x, y) out to one side; dir tilts it backwards (1) or forwards (-1). */
  function leg(ctx: CanvasRenderingContext2D, x: number, y: number, side: number, len: number, dir: number) {
    const kx = x + dir * len * 0.25;
    const ky = y + side * len * 0.55;
    const fx = kx + dir * len * 0.45;
    const fy = ky + side * len * 0.35;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(kx, ky);
    ctx.lineWidth = Math.max(2, len * 0.076);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.5, len * 0.036);
    ctx.lineTo(fx, fy);
    const foot = fx + len * (dir * 0.09 + (dir < 0 ? -0.07 : 0.07));
    ctx.lineTo(foot, fy + side * len * 0.05);
    ctx.lineTo(foot + (dir < 0 ? -1 : 1) * len * 0.04, fy + side * len * 0.035);
    ctx.stroke();
    ctx.lineWidth = PEN.hairline;
    ctx.beginPath();
    for (let k = 1; k <= 4; k++) {
      const a = k / 5;
      const bx = kx + a * (fx - kx), by = ky + a * (fy - ky);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + len * 0.057, by + side * len * 0.038);
    }
    ctx.stroke();
  }

  function spine(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, narrow: boolean) {
    const parts: [number, string, string][] = [
      [7, G.Dfd, tr("颈", "neck")],
      [13, G.Antp, tr("胸肋", "ribs")],
      [6, C.energy, tr("腰", "lower back")],
      [4, G["abd-A"], tr("胯", "hips")],
      [8, G["Abd-B"], tr("尾", "tail")],
    ];
    const total = parts.reduce((a, p) => a + p[0], 0);
    const vw = (x1 - x0) / total;
    const ribLen = Math.min(44, s.h * 0.092);
    let i = 0;
    ctx.textAlign = "center";
    const lumbarColour = mix(C.energy, G.Antp, amt.hox10);
    for (const [count, color, name] of parts) {
      const start = i;
      for (let k = 0; k < count; k++, i++) {
        const x = x0 + (i + 0.5) * vw;
        const lumbar = color === C.energy;
        const sacral = color === G["abd-A"];
        const ribbed = color === G.Antp ? 1 : lumbar ? amt.hox10 : sacral ? amt.hox10 * 0.6 : 0;
        const fill = lumbar ? lumbarColour : color;
        const shrink = i >= total - 8 ? 1 - (i - (total - 8)) * 0.09 : 1;
        if (ribbed > 0) {
          ctx.strokeStyle = lumbar || sacral ? C.ink : C.machine;
          ctx.lineWidth = lumbar || sacral ? 2.5 : 1.5;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(x, y + side * 6);
            ctx.quadraticCurveTo(x + vw * 0.9, y + side * ribLen * 0.6 * ribbed, x + vw * 0.4, y + side * ribLen * ribbed);
            ctx.stroke();
          }
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(vw / 10, shrink);
        ctx.fillStyle = fill;
        ctx.fill(vertebra);
        line(ctx, vertebra, C.inkSoft, 0.9);
        line(ctx, facet, C.inkSoft, PEN.hairline);
        ctx.restore();
      }
      ctx.fillStyle = C.inkSoft;
      const x = x0 + (start + count / 2) * vw;
      const offset = narrow && count <= 5 ? 32 : 16;
      label(ctx, name, x, y + ribLen + offset, { align: "center", size: 12, halo: false });
    }
  }

  function update(dt: number) {
    elapsed = Math.min(1, elapsed + dt / 0.55);
    const k = easeInOut(elapsed);
    for (const key of ["ubx", "antp", "hox10"] as const) amt[key] = start[key] + ((mode === key ? 1 : 0) - start[key]) * k;
    draw();
  }
  animate(host, (dt) => { if (elapsed < 1) update(dt); });
  draw();
  guide(el, (part, tick, previous) => {
    const change = (["normal", "ubx", "antp", "hox10"] as const)[part];
    const returning = tick > 100;
    if (previous < 0 || returning !== (mode === "normal" && part !== 0)) {
      modes.set(returning ? "normal" : change);
      start = { ubx: 0, antp: 0, hox10: 0 };
      if (returning && change !== "normal") start[change] = 1;
    }
    elapsed = (returning ? tick - 100 : tick) / 100;
    update(0);
  });
}

const vertebra = new Path2D("M-4 -4Q-6 -10 0 -7Q6 -10 4 -4Q2 0 4 4Q6 10 0 7Q-6 10 -4 4Q-2 0 -4 -4Z");
const facet = new Path2D("M-3 -4Q0 -2 3 -4M-4 5Q0 2 4 5");

export function wing(ctx: CanvasRenderingContext2D, x: number, y: number, side: number, len: number, width: number, angle: number, extra = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * angle);
  ctx.scale(1, side);
  ctx.fillStyle = wash(extra ? C.ok : C.membrane, 0.15);
  ctx.strokeStyle = extra ? C.inkSoft : C.machine;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.4, -width * 0.24, len, -width * 0.7, len, 0);
  ctx.bezierCurveTo(len, width * 0.64, len * 0.34, width * 0.56, 0, 0);
  ctx.fill();
  ctx.stroke();
  ctx.clip();
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.33, -width * 0.09, len * 0.73, -width * 0.42, len, -width * 0.23);
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.34, width * 0.23, len * 0.95, width * 0.26);
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.44, 0);
  ctx.lineTo(len, -0.17 * width);
  ctx.moveTo(len * 0.44, 0);
  ctx.lineTo(len * 0.72, width * 0.55);
  ctx.moveTo(len * 0.68, -width * 0.07);
  ctx.lineTo(len * 0.8, -width * 0.5);
  ctx.moveTo(len * 0.69, -width * 0.07);
  ctx.lineTo(len * 0.76, width * 0.31);
  ctx.stroke();
  // Fine parallel folds trace the trailing edge of the wing.
  ctx.lineWidth = 0.55;
  ctx.globalAlpha *= 0.44;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const dx = (0.18 + 0.033 * i) * len;
    const dy = Math.sin(i * Math.PI / 28 + 0.18) * width;
    ctx.moveTo(dx, dy * 0.23);
    ctx.lineTo(dx + 0.045 * len, dy * 0.57);
  }
  ctx.stroke();
  ctx.restore();
}
