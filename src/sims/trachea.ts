// Why insects stay small. A beetle seen from above, its air tubes (tracheae)
// running in from holes along its sides; oxygen (dots) wanders in along them.
// Below, a cross-section of a leg joint shows how much of the opening the
// tubes take up. The share follows the trend measured in four beetle species
// (tube area ∝ mass^1.02, joint opening ∝ mass^0.77, so share ∝ length^0.75),
// set to fill 90% of the joint at about 16 cm in today's air, and assumed to
// shrink in proportion when the air holds more oxygen.

import { C, NARROW, animate, circle, label, legend, mix, playButton, randn, readout, row, segmented, slider, stage } from "./lib";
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
  const s = stage(host, 0.58, 450, () => draw(), 1.36);
  const ctl = row(host);
  ctl.style.columnGap = "6px";
  const play = playButton(ctl, true);
  let lenCm = 2;
  let o2 = 21;
  const range = slider(ctl, {
    label: tr("体长", "Length"),
    min: Math.log10(0.5),
    max: Math.log10(40),
    step: 0.01,
    value: Math.log10(lenCm),
    fmt: (v) => tr(`${fmt(10 ** v)} 厘米`, `${fmt(10 ** v)} cm`),
    onInput: (v) => { lenCm = 10 ** v; draw(); },
  });
  range.input.parentElement!.style.flex = "1 1 185px";
  range.input.style.cssText = "flex:1;min-width:65px;width:0";
  segmented(ctl, tr("氧气", "O₂"), [
    { label: tr("21%（今天）", "21% (today)"), value: 21 },
    { label: tr("约 30%（石炭纪）", "~30% (Carboniferous)"), value: 30 },
  ], o2, (v) => { o2 = v; draw(); });
  const out = readout(host);
  const puffs: Puff[] = [];
  let owed = 0;

  /** Share of the leg-joint opening taken by tubes. */
  const share = () => MAX_SHARE * (lenCm / LIMIT_CM) ** 0.75 * (21 / o2);

  // The leg and its air tube share the same centreline. The section is
  // enlarged from the hind leg and combines the lumens into one equal area.
  type Point = [number, number];
  const tubes: Point[][] = [];
  const legs: Point[][] = [];
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const x = 0.3 + k * 0.13;
      const y = side * (k === 0 ? 0.57 : k === 4 ? 0.68 : 0.84);
      tubes.push([[x, y], [x, side * 0.47], [x + 0.055, side * 0.2]]);
      if (k >= 3) continue;
      const lean = k - 1;
      const leg: Point[] = [[x, y], [x + lean * 0.11, side * 1.21], [x + lean * 0.23, side * 1.55]];
      legs.push(leg);
      tubes.push(leg);
    }
  }
  const shell = mix(C.machine, C.ink, 0.54);
  const air = mix(C.membrane, C.water, 0.4);
  const tissue = mix(C.proton, C.paper, 0.64);
  const key = [
    { color: C.membrane, label: tr("空气管", "Air tubes"), shape: "line" as const },
    { color: C.proton, label: tr("氧气", "Oxygen") },
    { color: tissue, label: tr("其余组织", "Other tissue"), shape: "square" as const },
  ];
  let last = "";
  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    legend(ctx, key, 14, 21, w - 28);
    const f = share();
    const full = f >= MAX_SHARE;
    const bw = narrow ? Math.min(w * 0.69, (h * 0.54 - 45) / 0.93) : Math.min(w * 0.475, (h - 96) / 0.96);
    const bx = narrow ? w / 2 - bw * 0.45 : bw * 0.16;
    const by = narrow ? h * 0.27 + 18 : h * 0.51;
    const X = (x: number) => bx + bw * x;
    const Y = (y: number) => by + bw * 0.28 * y;
    const jx = narrow ? w / 2 : w * 0.8;
    const jy = narrow ? h * 0.759 : by;
    const R = narrow ? h * 0.135 : Math.min(w * 0.132, h * 0.25);
    const joint = legs[5][1];
    const px = X(joint[0]);
    const py = Y(joint[1]);
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    if (narrow) {
      ctx.lineTo(jx + R + 41, py + 11);
      ctx.lineTo(jx + R * 0.79, jy - R * 0.65);
    } else ctx.lineTo(jx - R * 0.72, jy + R * 0.72);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineCap = ctx.lineJoin = "round";
    const path = (pts: Point[]) => {
      ctx.beginPath();
      for (const [x, y] of pts) ctx.lineTo(X(x), Y(y));
    };
    ctx.strokeStyle = shell;
    for (const leg of legs) {
      ctx.lineWidth = bw * 0.046;
      path(leg);
      ctx.stroke();
      const [x, y] = leg[2];
      ctx.lineWidth = 2;
      path([[x, y], [x - 0.04, y * 1.09], [x - 0.084, y * 1.08]]);
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(X(0.09), Y(0.12 * side));
      ctx.quadraticCurveTo(X(-0.08), Y(0.4 * side), X(-0.08), Y(0.84 * side));
      ctx.stroke();
      circle(ctx, X(-0.08), Y(0.84 * side), bw * 0.019);
      ctx.fillStyle = shell;
      ctx.fill();
    }
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = C.ink;
    for (const [x, rx, ry] of [[0.1, 0.11, 0.44], [0.26, 0.133, 0.73], [0.624, 0.36, 0.96]]) {
      ctx.beginPath();
      ctx.ellipse(X(x), by, bw * rx, bw * 0.28 * ry, 0, 0, 2 * Math.PI);
      ctx.fillStyle = x === 0.26 ? C.machine : shell;
      ctx.fill();
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      circle(ctx, X(0.07), Y(0.31 * side), bw * 0.028);
      ctx.fillStyle = C.ink;
      ctx.fill();
      circle(ctx, X(0.065), Y(0.32 * side), 1.2);
      ctx.fillStyle = C.card;
      ctx.fill();
    }
    path([[0.29, 0], [0.98, 0]]);
    ctx.stroke();
    ctx.lineWidth = 2 + Math.min(1, f) * 4;
    ctx.strokeStyle = air;
    for (const tube of tubes) {
      path(tube);
      ctx.stroke();
    }
    for (const tube of tubes) {
      circle(ctx, X(tube[0][0]), Y(tube[0][1]), 3);
      ctx.fillStyle = C.ink;
      ctx.fill();
    }
    ctx.fillStyle = C.proton;
    ctx.strokeStyle = C.card;
    ctx.lineWidth = 1;
    for (const p of puffs) {
      const pts = tubes[p.tube];
      const j = p.s < 0.5 ? 0 : 1;
      const k = p.s * 2 - j;
      circle(ctx, X(pts[j][0] + (pts[j + 1][0] - pts[j][0]) * k), Y(pts[j][1] + (pts[j + 1][1] - pts[j][1]) * k), 2.6);
      ctx.fill();
      ctx.stroke();
    }
    circle(ctx, px, py, 8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    // The area, not the radius, equals the stated fraction of the opening.
    const shown = Math.min(1, f);
    const pct = Math.round(shown * 100);
    circle(ctx, jx, jy, R);
    ctx.fillStyle = tissue;
    ctx.fill();
    ctx.strokeStyle = full ? C.proton : shell;
    ctx.lineWidth = 5;
    ctx.stroke();
    circle(ctx, jx, jy, R * Math.sqrt(shown));
    ctx.fillStyle = air;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = C.membrane;
    ctx.stroke();
    label(ctx, tr("腿关节切面", "Leg joint"), jx, jy - R - 20, { align: "center", size: 14, weight: 600 });
    label(ctx, tr(`空气管占 ${pct}%`, `Tubes ${pct}%`), jx, jy + R + 21, { align: "center", size: 14, weight: 600 });
    if (!narrow) label(ctx, tr("甲虫 · 俯视", "Beetle · top view"), X(0.45), h - 24, { align: "center" });
    const maxLen = Math.round(LIMIT_CM * (o2 / 21) ** (1 / 0.75));
    const text = tr(`空气管占关节口的 ${pct}%`, `Air tubes take up ${pct}% of the opening`) +
      (full ? tr("，留给肌肉和神经的空间不够了。", ". Too little room for muscles and nerves.")
        : tr(`，按这个趋势，体长上限约 ${maxLen} 厘米。`, `. Estimated length limit ≈ ${maxLen} cm.`));
    if (text !== last) out.textContent = last = text;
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

  let carry = 0;
  for (let i = 0; i < 30; i++) tick(1 / 60);
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    carry += dt;
    while (carry >= 1 / 60) {
      tick(1 / 60);
      carry -= 1 / 60;
    }
    draw();
  });
  draw();
}

function fmt(cm: number): string {
  return cm < 10 ? cm.toFixed(1) : String(Math.round(cm));
}
