// Hox genes as switches that tell each part of the body which part it is.
// A fruit fly seen from above, its Hox genes in order along the chromosome,
// and a mouse's backbone, coloured by the Hox gene mainly on in each part.
// Flip a switch and watch a part turn into a copy of another: a haltere grows
// into a second wing, antennae become legs, lower-back vertebrae grow ribs.

import { C, FONT, NARROW, animate, easeInOut, label, reducedMotion, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const GENES = [
  { name: "lab", color: blend(C.membrane, C.ink, 0.48) },
  { name: "pb", color: C.membrane },
  { name: "Dfd", color: blend(C.membrane, C.water, 0.38) },
  { name: "Scr", color: blend(C.ok, C.ink, 0.28) },
  { name: "Antp", color: blend(C.ok, C.paper, 0.26) },
  { name: "Ubx", color: C.energy },
  { name: "abd-A", color: blend(C.proton, C.paper, 0.3) },
  { name: "Abd-B", color: blend(C.proton, C.ink, 0.21) },
];
const G = Object.fromEntries(GENES.map((g) => [g.name, g.color])) as Record<string, string>;

type Mode = "normal" | "ubx" | "antp" | "hox10";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.86, 584, () => draw(), 1.48);
  const ctl = row(host);
  const cuticle = s.ctx.createRadialGradient(-0.35, -0.46, 0.01, 0, 0, 1);
  cuticle.addColorStop(0, "rgba(255,255,255,.56)");
  cuticle.addColorStop(0.46, "rgba(255,255,255,.07)");
  cuticle.addColorStop(0.91, "rgba(31,35,40,.28)");
  cuticle.addColorStop(1, "rgba(255,255,255,.22)");
  let mode: Mode = "normal";
  // How far each change has gone, 0 → 1, eased towards its target.
  const amt = { ubx: 0, antp: 0, hox10: 0 };
  let start = { ...amt };
  let elapsed = 1;
  const modes = segmented(ctl, "", [
    { label: tr("正常", "normal"), value: "normal" as Mode },
    { label: tr("<i>Ubx</i> 坏了", "<i>Ubx</i> broken"), value: "ubx" as Mode },
    { label: tr("头上开 <i>Antp</i>", "<i>Antp</i> in head"), value: "antp" as Mode },
    { label: tr("关 <i>Hox10</i>", "<i>Hox10</i> off"), value: "hox10" as Mode },
  ], mode, (v) => {
    start = { ...amt };
    mode = v;
    elapsed = 0;
    update(reducedMotion() ? 1 : 0);
  });
  // On phones, let the choices wrap onto a second row rather than squeezing "正常" into two lines.
  for (const b of modes.buttons) b.style.whiteSpace = "nowrap";
  modes.buttons[0].parentElement!.style.flexWrap = "wrap";
  const out = readout(host);
  let last = "";

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    // ---- the fly ----
    const L = Math.min(w * 0.84, (h * 0.43 - 53) / 0.54);
    const fx = (w - L) / 2 + L * 0.06;
    const fy = h * 0.206;
    fly(ctx, fx, fy, L);
    const header = { size: 14, weight: 600, halo: false } as const;
    label(ctx, tr("果蝇 · 俯视", "Fruit fly · top view"), 12, 19, header);
    const cy = h * 0.522;
    label(ctx, tr("果蝇的 Hox 基因", "Fly Hox genes"), 12, cy - 34, header);
    label(ctx, tr("头 → 尾", "Head → tail"), w - 12, cy - 34, { align: "right", halo: false });
    const gx0 = 10;
    // Give the two longer gene names room on narrow phones.
    const extra = narrow ? 6 : 0;
    const base = (w - 20 - extra * 2) / GENES.length;
    ctx.fillStyle = C.line;
    ctx.fillRect(4, cy - 2, w - 8, 4);
    GENES.forEach((g, i) => {
      const x = gx0 + i * base + Math.max(0, i - 6) * extra;
      const gw = i >= 6 ? base + extra : base;
      const broken = g.name === "Ubx" && amt.ubx > 0.5;
      ctx.fillStyle = g.color;
      ctx.globalAlpha = broken ? 0.3 : 1;
      ctx.beginPath();
      ctx.roundRect(x + 1, cy - 12, gw - 2, 24, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = i === 0 || i === 1 || i === 3 || i === 7 ? C.card : C.ink;
      ctx.textAlign = "center";
      ctx.font = `italic ${narrow ? 11 : 12}px ${FONT}`;
      ctx.fillText(g.name, x + gw / 2, cy + 4);
      if (g.name === "Antp" && mode === "antp") {
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (broken) {
        ctx.strokeStyle = C.proton;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x + 6, cy - 8);
        ctx.lineTo(x + gw - 6, cy + 8);
        ctx.moveTo(x + gw - 6, cy - 8);
        ctx.lineTo(x + 6, cy + 8);
        ctx.stroke();
      }
    });
    ctx.font = `12px ${FONT}`;
    // ---- the mouse backbone ----
    const sy = h * 0.798;
    label(ctx, tr("小鼠脊椎", "Mouse spine"), 12, h * 0.645, header);
    label(ctx, mode === "hox10" ? tr("Hox10 关闭", "Hox10 off") : tr("Hox10 正常", "Hox10 on"), w - 12, h * 0.645, { align: "right", halo: false });
    spine(ctx, 10, w - 10, sy, narrow);
    const text = {
      normal: tr("每一段的颜色 = 那里主要开着的 Hox 基因。注意染色体上的顺序和身体从头到尾的顺序一样。", "Each part's colour = the Hox gene mainly switched on there. The order along the chromosome matches the order from head to tail."),
      ubx: tr("<i>Ubx</i> 坏了，第三节以为自己是第二节：平衡棒长成了第二对翅膀。", "With <i>Ubx</i> broken, the third segment takes itself for the second: the halteres grow into a second pair of wings."),
      antp: tr("<i>Antp</i> 在头上打开，头以为那里是胸：触角的位置长出了一对腿。", "With <i>Antp</i> on in the head, the head takes that spot for the thorax: a pair of legs grows where the antennae should be."),
      hox10: tr("关掉 <i>Hox10</i> 一组，腰椎以为自己是胸椎：腰上也长出了肋骨。", "With the <i>Hox10</i> group off, the lower-back vertebrae take themselves for chest vertebrae: they grow ribs too."),
    }[mode];
    if (text !== last) out.innerHTML = last = text;
  }

  function fly(ctx: CanvasRenderingContext2D, x0: number, y: number, L: number) {
    const u = amt.ubx;
    const an = amt.antp;
    // Segment layout along the body, as [start, length] fractions of L.
    const head = { x: x0 + L * 0.06, r: L * 0.06 };
    const thorax = [
      { x: x0 + L * 0.15, rx: L * 0.04, ry: L * 0.06, color: G.Scr },
      { x: x0 + L * 0.24, rx: L * 0.06, ry: L * 0.085, color: G.Antp },
      { x: x0 + L * 0.335, rx: L * 0.035, ry: L * 0.065, color: blend(G.Ubx, G.Antp, u) },
    ];
    const abdomen = Array.from({ length: 8 }, (_, i) => ({
      x: x0 + L * (0.4 + i * 0.065),
      rx: L * 0.036,
      ry: L * (0.07 - i * 0.006),
      color: i === 0 ? G.Ubx : i < 4 ? G["abd-A"] : G["Abd-B"],
    }));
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
        ctx.globalAlpha = 1;
      }
      if (u > 0) {
        ctx.globalAlpha = Math.min(1, u * 1.5);
        wing(ctx, thorax[2].x, y + side * L * 0.03, side, len, L * 0.09 * Math.max(0.3, u), 0.255, true);
        ctx.globalAlpha = 1;
      }
    }
    // Body segments.
    for (const seg of [...abdomen].reverse()) ellipse(ctx, seg.x, y, seg.rx, seg.ry, seg.color, cuticle);
    for (const seg of thorax) ellipse(ctx, seg.x, y, seg.rx, seg.ry, seg.color, cuticle);
    // Head: lab, pb and Dfd stripes, with the antenna base turning Antp-green.
    ctx.save();
    ctx.beginPath();
    ctx.arc(head.x, y, head.r, 0, Math.PI * 2);
    ctx.clip();
    [G.lab, G.pb, G.Dfd].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(head.x - head.r + (i * 2 * head.r) / 3, y - head.r, (2 * head.r) / 3 + 1, 2 * head.r);
    });
    ctx.fillStyle = blend(G.lab, G.Antp, an);
    ctx.fillRect(head.x - head.r, y - head.r, head.r * 0.7, 2 * head.r);
    ctx.translate(head.x, y);
    ctx.scale(head.r, head.r);
    ctx.fillStyle = cuticle;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(head.x, y, head.r, 0, Math.PI * 2);
    ctx.stroke();
    // The two faceted eyes face outwards, leaving the gene bands visible.
    for (const side of [-1, 1]) {
      const ex = head.x + head.r * 0.1;
      const ey = y + side * head.r * 0.73;
      ellipse(ctx, ex, ey, head.r * 0.54, head.r * 0.37, C.proton, cuticle);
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
    const ly = s.h * 0.389;
    label(ctx, an > 0.5 ? tr("头上长腿", "Head legs") : tr("头", "Head"), head.x, ly, opts);
    label(ctx, tr("胸", "Thorax"), thorax[1].x + L * 0.04, ly, opts);
    label(ctx, tr("腹", "Abdomen"), abdomen[4].x, ly, opts);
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
    ctx.lineTo(fx + len * 0.13 * dir, fy + side * len * 0.015);
    ctx.stroke();
  }

  function spine(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, narrow: boolean) {
    const parts: [number, string, string][] = [
      [7, blend(C.membrane, C.water, 0.38), tr("颈", "neck")],
      [13, blend(C.ok, C.paper, 0.26), tr("胸肋", "ribs")],
      [6, C.energy, tr("腰", "lumbar")],
      [4, blend(C.proton, C.paper, 0.3), tr("骶", "sacrum")],
      [8, G["Abd-B"], tr("尾", "tail")],
    ];
    const total = parts.reduce((a, p) => a + p[0], 0);
    const vw = (x1 - x0) / total;
    const ribLen = Math.min(44, s.h * 0.092);
    let i = 0;
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "center";
    for (const [count, color, name] of parts) {
      const start = i;
      for (let k = 0; k < count; k++, i++) {
        const x = x0 + (i + 0.5) * vw;
        const lumbar = color === C.energy;
        const sacral = color === G["abd-A"];
        const ribbed = color === G.Antp ? 1 : lumbar ? amt.hox10 : sacral ? amt.hox10 * 0.6 : 0;
        const fill = lumbar ? blend(color, G.Antp, amt.hox10) : color;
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
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(x - vw * 0.42, y - 7 * shrink, vw * 0.84, 14 * shrink, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.fillRect(x - vw * 0.31, y - 4 * shrink, vw * 0.6, 2 * shrink);
        ctx.fillStyle = "rgba(31,35,40,.21)";
        ctx.fillRect(x - vw * 0.31, y + 3 * shrink, vw * 0.6, 2 * shrink);
      }
      ctx.fillStyle = C.inkSoft;
      if (!narrow || count > 5) ctx.fillText(name, x0 + ((start + i) / 2) * vw, y + ribLen + 16);
    }
    if (narrow) {
      // Short parts get their labels on a second line so they don't collide.
      let j = 0;
      for (const [count, , name] of parts) {
        if (count <= 5) ctx.fillText(name, x0 + (j + count / 2) * vw, y - ribLen - 6);
        j += count;
      }
    }
    ctx.font = `12px ${FONT}`;
  }

  function update(dt: number) {
    elapsed = Math.min(1, elapsed + dt / 0.55);
    const k = easeInOut(elapsed);
    for (const key of ["ubx", "antp", "hox10"] as const) amt[key] = start[key] + ((mode === key ? 1 : 0) - start[key]) * k;
    draw();
  }
  animate(host, (dt) => { if (elapsed < 1) update(dt); });
  draw();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, cuticle: CanvasGradient) {
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  ctx.fillStyle = cuticle;
  ctx.fill();
  ctx.restore();
}

function wing(ctx: CanvasRenderingContext2D, x: number, y: number, side: number, len: number, width: number, angle: number, extra = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * angle);
  ctx.scale(1, side);
  ctx.fillStyle = extra ? C.ok + "38" : C.membrane + "30";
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

/** Mixes two #rrggbb colours into #rrggbb. */
function blend(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}
