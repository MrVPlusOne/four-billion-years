// Hox genes as switches that tell each part of the body which part it is.
// A fruit fly seen from above, its Hox genes in order along the chromosome,
// and a mouse's backbone, coloured by the Hox gene mainly on in each part.
// Flip a switch and watch a part turn into a copy of another: a haltere grows
// into a second wing, antennae become legs, lower-back vertebrae grow ribs.

import { FONT, NARROW, animate, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const GENES = [
  { name: "lab", color: "#8e6bb0" },
  { name: "pb", color: "#6a7fc4" },
  { name: "Dfd", color: "#3e9bc1" },
  { name: "Scr", color: "#3aa58a" },
  { name: "Antp", color: "#7cb342" },
  { name: "Ubx", color: "#e0b324" },
  { name: "abd-A", color: "#e8833a" },
  { name: "Abd-B", color: "#d9534f" },
];
const G = Object.fromEntries(GENES.map((g) => [g.name, g.color])) as Record<string, string>;

type Mode = "normal" | "ubx" | "antp" | "hox10";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.78, 560, () => draw(), 1.45);
  const ctl = row(host);
  let mode: Mode = "normal";
  // How far each change has gone, 0 → 1, eased towards its target.
  const amt = { ubx: 0, antp: 0, hox10: 0 };
  const modes = segmented(ctl, "", [
    { label: tr("正常", "normal"), value: "normal" as Mode },
    { label: tr("<i>Ubx</i> 坏了", "<i>Ubx</i> broken"), value: "ubx" as Mode },
    { label: tr("头上开 <i>Antp</i>", "<i>Antp</i> in head"), value: "antp" as Mode },
    { label: tr("关 <i>Hox10</i>", "<i>Hox10</i> off"), value: "hox10" as Mode },
  ], mode, (v) => (mode = v));
  // On phones, let the choices wrap onto a second row rather than squeezing "正常" into two lines.
  for (const b of modes.buttons) b.style.whiteSpace = "nowrap";
  modes.buttons[0].parentElement!.style.flexWrap = "wrap";
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    ctx.font = `12px ${FONT}`;
    ctx.textBaseline = "alphabetic";
    // ---- the fly ----
    const L = Math.min(w * (narrow ? 0.86 : 0.62), h * 0.95);
    const fx = (w - L) / 2 + L * 0.06;
    const fy = h * (narrow ? 0.23 : 0.24);
    fly(ctx, fx, fy, L);
    label(ctx, tr("果蝇（从上往下看）", "Fruit fly, seen from above"), 8, 16);
    // ---- the chromosome ----
    const cy = h * (narrow ? 0.5 : 0.53);
    label(ctx, narrow ? tr("果蝇的 Hox 基因在染色体上的顺序", "The fly's Hox genes along the chromosome") : tr("果蝇染色体上的 Hox 基因，从左到右", "The fly's Hox genes along its chromosome, left to right"), 8, cy - 22);
    const gx0 = 10;
    const gw = (w - 20) / GENES.length;
    ctx.fillStyle = css("--line");
    ctx.fillRect(4, cy - 2, w - 8, 4);
    GENES.forEach((g, i) => {
      const x = gx0 + i * gw;
      const broken = g.name === "Ubx" && amt.ubx > 0.5;
      ctx.fillStyle = g.color;
      ctx.globalAlpha = broken ? 0.3 : 1;
      ctx.beginPath();
      ctx.roundRect(x + 2, cy - 10, gw - 4, 20, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.font = `italic ${narrow ? 10 : 12}px ${FONT}`;
      ctx.fillText(g.name, x + gw / 2, cy + 4);
      if (broken) {
        ctx.strokeStyle = "#b03a36";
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
    const sy = h * (narrow ? 0.8 : 0.82);
    label(ctx, tr("小鼠的脊椎，头在左边", "A mouse's backbone, head on the left"), 8, sy - (narrow ? 52 : 56));
    spine(ctx, 10, w - 10, sy, narrow);
    out.innerHTML = {
      normal: tr("每一段的颜色 = 那里主要开着的 Hox 基因。注意染色体上的顺序和身体从头到尾的顺序一样。", "Each part's colour = the Hox gene mainly switched on there. The order along the chromosome matches the order from head to tail."),
      ubx: tr("<i>Ubx</i> 坏了，第三节以为自己是第二节：平衡棒长成了第二对翅膀。", "With <i>Ubx</i> broken, the third segment takes itself for the second: the halteres grow into a second pair of wings."),
      antp: tr("<i>Antp</i> 在头上打开，头以为那里是胸：触角的位置长出了一对腿。", "With <i>Antp</i> on in the head, the head takes that spot for the thorax: a pair of legs grows where the antennae should be."),
      hox10: tr("关掉 <i>Hox10</i> 一组，腰椎以为自己是胸椎：腰上也长出了肋骨。", "With the <i>Hox10</i> group off, the lower-back vertebrae take themselves for chest vertebrae: they grow ribs too."),
    }[mode];
  }

  function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(text, x, y);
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
    ctx.strokeStyle = "#5b4a3a";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (const seg of thorax) for (const side of [-1, 1]) leg(ctx, seg.x, y + side * seg.ry * 0.8, side, L * 0.17, 1);
    // Wings on T2, and on T3 the haltere that becomes a wing.
    for (const side of [-1, 1]) {
      wing(ctx, thorax[1].x + L * 0.02, y + side * L * 0.03, side, L * 0.44, L * 0.11);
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
        wing(ctx, thorax[2].x, y + side * L * 0.03, side, len, L * 0.11 * Math.max(0.3, u));
        ctx.globalAlpha = 1;
      }
    }
    // Body segments.
    for (const seg of [...abdomen].reverse()) ellipse(ctx, seg.x, y, seg.rx, seg.ry, seg.color);
    for (const seg of thorax) ellipse(ctx, seg.x, y, seg.rx, seg.ry, seg.color);
    // Head: lab, pb and Dfd stripes, with the antenna base turning Antp-green.
    ctx.save();
    ctx.beginPath();
    ctx.arc(head.x, y, head.r, 0, Math.PI * 2);
    ctx.clip();
    [G.lab, G.pb, G.Dfd].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(head.x - head.r + (i * 2 * head.r) / 3, y - head.r, (2 * head.r) / 3 + 1, 2 * head.r);
    });
    ctx.fillStyle = blend("#c9c2b4", G.Antp, an);
    ctx.fillRect(head.x - head.r, y - head.r, head.r * 0.7, 2 * head.r);
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(head.x, y, head.r, 0, Math.PI * 2);
    ctx.stroke();
    // Eyes.
    ctx.fillStyle = "#a8322d";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(head.x + head.r * 0.15, y + side * head.r * 0.72, head.r * 0.42, head.r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Antennae, fading into legs.
    for (const side of [-1, 1]) {
      const ax = head.x - head.r * 0.8;
      const ay = y + side * head.r * 0.3;
      if (an < 1) {
        ctx.globalAlpha = 1 - an;
        ctx.strokeStyle = "#7a6a58";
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
        ctx.strokeStyle = "#5b4a3a";
        ctx.lineWidth = 2;
        ctx.globalAlpha = Math.min(1, an * 1.5);
        leg(ctx, ax, ay, side, L * 0.15 * an, -1);
        ctx.globalAlpha = 1;
      }
    }
    // Labels under the fly.
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "center";
    const ly = y + L * 0.27;
    ctx.fillText(tr("头", "head"), head.x, ly);
    ctx.fillText(tr("胸", "thorax"), thorax[1].x, ly);
    ctx.fillText(tr("腹", "abdomen"), abdomen[4].x, ly);
    ctx.font = `12px ${FONT}`;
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
    ctx.lineTo(fx, fy);
    ctx.stroke();
  }

  function spine(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, narrow: boolean) {
    const parts: [number, string, string][] = [
      [7, "#3e9bc1", tr("颈", "neck")],
      [13, "#7cb342", tr("胸：带肋骨", "chest: ribs")],
      [6, "#e0b324", tr("腰", "lower back")],
      [4, "#e8833a", tr("骶", "sacrum")],
      [8, "#d9534f", tr("尾", "tail")],
    ];
    const total = parts.reduce((a, p) => a + p[0], 0);
    const vw = (x1 - x0) / total;
    const ribLen = narrow ? 34 : 40;
    let i = 0;
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = "center";
    for (const [count, color, name] of parts) {
      const start = i;
      for (let k = 0; k < count; k++, i++) {
        const x = x0 + (i + 0.5) * vw;
        const lumbar = color === "#e0b324";
        const sacral = color === "#e8833a";
        const ribbed = color === "#7cb342" ? 1 : lumbar ? amt.hox10 : sacral ? amt.hox10 * 0.6 : 0;
        const fill = lumbar ? blend(color, "#7cb342", amt.hox10) : color;
        const shrink = i >= total - 8 ? 1 - (i - (total - 8)) * 0.09 : 1;
        if (ribbed > 0) {
          ctx.strokeStyle = "#b9ab8f";
          ctx.lineWidth = 2;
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
      }
      ctx.fillStyle = css("--ink-soft");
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

  animate(host, (dt) => {
    const k = Math.min(1, dt * 2.2);
    amt.ubx += ((mode === "ubx" ? 1 : 0) - amt.ubx) * k;
    amt.antp += ((mode === "antp" ? 1 : 0) - amt.antp) * k;
    amt.hox10 += ((mode === "hox10" ? 1 : 0) - amt.hox10) * k;
    draw();
  });
  draw();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function wing(ctx: CanvasRenderingContext2D, x: number, y: number, side: number, len: number, width: number) {
  const ang = side * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = "rgba(190,210,230,0.55)";
  ctx.strokeStyle = "rgba(90,110,140,0.7)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, width / 2, 0, 0, Math.PI * 2);
  ctx.fill();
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
