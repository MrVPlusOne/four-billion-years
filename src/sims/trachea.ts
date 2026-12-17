// Why insects stay small. A beetle seen from above, its air tubes (tracheae)
// running in from holes along its sides; oxygen (dots) wanders in along them.
// Below, a cross-section of a leg joint shows how much of the opening the
// tubes take up. The share follows the trend measured in four beetle species
// (tube area ∝ mass^1.02, joint opening ∝ mass^0.77, so share ∝ length^0.75),
// set to fill 90% of the joint at about 16 cm in today's air, and assumed to
// shrink in proportion when the air holds more oxygen.

import { FONT, NARROW, animate, css, randn, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

const LIMIT_CM = 16;
const MAX_SHARE = 0.9;

interface Puff {
  /** Which tube, and how far along it (0 at the hole, 1 at the tip). */
  tube: number;
  s: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 460, () => draw(), 1.25);
  const ctl = row(host);
  let lenCm = 2;
  let o2 = 21;
  slider(ctl, {
    label: tr("体长", "Body length"),
    min: Math.log10(0.5),
    max: Math.log10(40),
    step: 0.01,
    value: Math.log10(lenCm),
    fmt: (v) => tr(`${fmt(10 ** v)} 厘米`, `${fmt(10 ** v)} cm`),
    onInput: (v) => (lenCm = 10 ** v),
  });
  segmented(ctl, tr("空气里的氧气", "Oxygen in the air"), [
    { label: tr("21%（今天）", "21% (today)"), value: 21 },
    { label: tr("约 30%（三亿年前）", "about 30% (300 million years ago)"), value: 30 },
  ], o2, (v) => (o2 = v));
  const out = readout(host);
  const puffs: Puff[] = [];
  let owed = 0;

  /** Share of the leg-joint opening taken by tubes. */
  const share = () => MAX_SHARE * (lenCm / LIMIT_CM) ** 0.75 * (21 / o2);

  // Tubes, in beetle-body units: x along the body (0 head end … 1 tail), y across (-1 … 1).
  const tubes: [number, number][][] = [];
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const x = 0.3 + k * 0.13;
      // From a hole on the edge, in towards the middle, then along to a muscle.
      tubes.push([
        [x, side * 0.92],
        [x, side * 0.45],
        [x + 0.05, side * 0.15],
      ]);
    }
    // Three into the legs.
    for (let k = 0; k < 3; k++) {
      const x = 0.3 + k * 0.13;
      tubes.push([
        [x, side * 0.92],
        [x - 0.02, side * 0.98],
        [x - 0.1, side * 1.5],
      ]);
    }
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const f = share();
    const full = f >= MAX_SHARE;
    // ---- the beetle ----
    const bw = narrow ? Math.min(w * 0.72, h * 0.42) : Math.min(w * 0.46, h * 0.75);
    const bh = bw * 0.3;
    const bx = narrow ? (w - bw) / 2 : w * 0.05;
    const by = narrow ? h * 0.27 : h * 0.48;
    const P = (x: number, y: number) => [bx + x * bw, by + y * bh] as const;
    // Legs.
    ctx.strokeStyle = "#3b2e22";
    ctx.lineWidth = Math.max(2, bw * 0.012);
    ctx.lineCap = "round";
    for (const side of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = P(0.3 + k * 0.13, side * 0.9);
        const [x1, y1] = P(0.2 + k * 0.13, side * 1.55);
        const [x2, y2] = P(0.1 + k * 0.17, side * 1.9);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    // Body: head, thorax, wing cases.
    ctx.fillStyle = "#5b4636";
    ctx.beginPath();
    ctx.ellipse(...P(0.08, 0), bw * 0.07, bh * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(...P(0.2, 0), bw * 0.08, bh * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6e5642";
    ctx.beginPath();
    ctx.ellipse(...P(0.6, 0), bw * 0.36, bh * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tubes: thicker as the body grows, and red-tinged when the joint is full.
    const tubeW = Math.max(1.5, 1.5 + 5 * (f / MAX_SHARE));
    ctx.strokeStyle = full ? "#d9534f" : "#7fb2e0";
    ctx.lineWidth = tubeW;
    ctx.lineJoin = "round";
    for (const t of tubes) {
      ctx.beginPath();
      t.forEach(([x, y], i) => (i ? ctx.lineTo(...P(x, y)) : ctx.moveTo(...P(x, y))));
      ctx.stroke();
    }
    // Holes along the sides.
    ctx.fillStyle = "#1d1610";
    for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(...P(0.3 + k * 0.13, side * 0.92), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Oxygen wandering in.
    ctx.fillStyle = css("--accent");
    for (const p of puffs) {
      const [x, y] = along(tubes[p.tube], p.s);
      ctx.beginPath();
      ctx.arc(...P(x, y), 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "left";
    ctx.fillText(tr("蓝：空气管　红点：氧气", "blue: air tubes · red dots: oxygen"), 8, 16);
    // ---- the leg joint, in cross-section ----
    const jx = narrow ? w * 0.5 : w * 0.8;
    const jy = narrow ? h * 0.72 : h * 0.47;
    const R = narrow ? Math.min(w * 0.2, h * 0.14) : Math.min(w * 0.13, h * 0.3);
    ctx.fillStyle = "#3b2e22";
    ctx.beginPath();
    ctx.arc(jx, jy, R + 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e9a7a0";
    ctx.beginPath();
    ctx.arc(jx, jy, R, 0, Math.PI * 2);
    ctx.fill();
    // Tubes as a few circles whose total area is the share.
    const shown = Math.min(1, f);
    const n = 4;
    const tr1 = R * Math.sqrt(shown / n) * 0.98;
    ctx.fillStyle = full ? "#d9534f" : "#7fb2e0";
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + Math.PI / 4;
      const d = Math.max(0, R - tr1) * 0.62;
      ctx.beginPath();
      ctx.arc(jx + Math.cos(a) * d, jy + Math.sin(a) * d, tr1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "center";
    ctx.fillText(tr("腿关节的切面", "a leg joint, cut across"), jx, jy - R - 14);
    ctx.fillText(tr("粉色：肌肉、神经、血", "pink: muscle, nerves, blood"), jx, jy + R + 22);
    const pct = Math.round(Math.min(1, f) * 100);
    const maxLen = LIMIT_CM * (o2 / 21) ** (1 / 0.75);
    out.innerHTML =
      tr(`体长 <b>${fmt(lenCm)} 厘米</b> · 空气管占关节口的 <b>${pct}%</b>`, `Body length <b>${fmt(lenCm)} cm</b> · air tubes fill <b>${pct}%</b> of the joint`) +
      (full
        ? tr(" · <b>塞满了</b>，留给肌肉和神经的地方不够了", " · <b>full</b>: not enough room left for muscle and nerves")
        : tr(` · 照这个趋势，最长约 ${Math.round(maxLen)} 厘米`, ` · on this trend, the limit is about ${Math.round(maxLen)} cm`));
  }

  function tick(dt: number) {
    owed += 45 * (o2 / 21) * dt;
    for (; owed >= 1; owed--) puffs.push({ tube: Math.floor(Math.random() * tubes.length), s: 0 });
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.s += 0.03 + randn() * 0.06;
      if (p.s < 0) p.s = -p.s;
      // Used up by the tissue along the way, or arrived at the tip.
      if (p.s >= 1 || Math.random() < 0.012) puffs.splice(i, 1);
    }
  }

  animate(host, (dt) => {
    tick(dt);
    draw();
  });
  draw();
}

/** A point a fraction s along a polyline. */
function along(pts: [number, number][], s: number): [number, number] {
  const seg = Math.min(pts.length - 2, Math.floor(s * (pts.length - 1)));
  const k = s * (pts.length - 1) - seg;
  const [x0, y0] = pts[seg];
  const [x1, y1] = pts[seg + 1];
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
}

function fmt(cm: number): string {
  return cm < 10 ? cm.toFixed(1) : String(Math.round(cm));
}
