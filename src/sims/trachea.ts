// Why insects stay small. A beetle seen from above, its air tubes (tracheae)
// running in from holes along its sides; oxygen (dots) wanders in along them.
// Below, a cross-section of a leg joint shows how much of the opening the
// tubes take up. The share follows the trend measured in four beetle species
// (tube area ∝ mass^1.02, joint opening ∝ mass^0.77, so share ∝ length^0.75),
// set to fill 90% of the joint at about 16 cm in today's air, and assumed to
// shrink in proportion when the air holds more oxygen.

import { C, NARROW, animate, circle, guide, label, legend, mix, playButton, randn, readout, row, segmented, slider, stage } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate } from "./illustration";
import { volume } from "./cell-illustration";
import { cellStamp } from "./cell-stamp";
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
  const airChoice = segmented(ctl, tr("氧气", "O₂"), [
    { label: tr("21%（今天）", "21% (today)"), value: 21 },
    { label: tr("约 30%（高氧）", "~30% (richer air)"), value: 30 },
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
  const air = mix(C.membrane, C.water, 0.69);
  const oxygen = mix(C.membrane, C.ink, 0.41);
  const elytra = beetle();
  const airspace = volume(s.ctx, air, mix(C.membrane, C.water, 0.24));
  const tissue = mix(C.proton, C.paper, 0.64);
  const crossSection = cellStamp(tissue);
  const key = [
    { color: C.membrane, label: tr("空气管", "Air tubes"), shape: "line" as const },
    { color: oxygen, label: tr("氧气", "Oxygen") },
    { color: tissue, label: tr("其余组织", "Other tissue"), shape: "square" as const },
  ];
  let last = "";
  // All the cutaway anatomy changes only when the reader moves a control.
  // The air and oxygen stay separate so only the latter needs a new frame.
  const anatomy = document.createElement("canvas");
  let size = 0;
  let ox = 0;
  let oy = 0;
  function draw() {
    const { w, h } = s;
    anatomy.width = s.canvas.width;
    anatomy.height = s.canvas.height;
    const ctx = anatomy.getContext("2d")!;
    ctx.scale(anatomy.width / w, anatomy.height / h);
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    legend(ctx, key, 14, 21, w - 28);
    const f = share();
    const full = f >= MAX_SHARE;
    const bw = narrow ? Math.min(w * 0.69, (h * 0.54 - 45) / 0.93) : Math.min(w * 0.475, (h - 96) / 0.96);
    const bx = narrow ? w / 2 - bw * 0.45 : bw * 0.16;
    const by = narrow ? h * 0.27 + 18 : h * 0.51;
    size = bw;
    ox = bx;
    oy = by;
    const X = (x: number) => bx + bw * x;
    const Y = (y: number) => by + bw * 0.28 * y;
    const jx = narrow ? w / 2 : w * 0.8;
    const jy = narrow ? h * 0.759 : by;
    const R = narrow ? h * 0.135 : Math.min(w * 0.132, h * 0.25);
    const joint = legs[5][0]; // Where the hind leg meets the body, before the knee.
    const px = X(joint[0]);
    const py = Y(joint[1]);
    ctx.lineCap = ctx.lineJoin = "round";
    const path = (pts: Point[]) => {
      ctx.beginPath();
      for (const [x, y] of pts) ctx.lineTo(X(x), Y(y));
    };
    ctx.strokeStyle = shell;
    for (const leg of legs) {
      ctx.lineWidth = Math.max(11, bw * 0.046);
      path(leg);
      ctx.stroke();
      // The femur is muscular, the tibia slim and articulated at the knee.
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = bw * 0.071;
      path([leg[0], leg[1]]);
      ctx.stroke();
      ctx.strokeStyle = C.machine;
      ctx.lineWidth = bw * 0.052;
      ctx.stroke();
      ctx.strokeStyle = shell;
      const [x, y] = leg[2];
      ctx.lineWidth = 2;
      path([[x, y], [x - 0.04, y * 1.09], [x - 0.084, y * 1.08]]);
      ctx.stroke();
      ctx.lineWidth = 0.85;
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const root = leg[1];
        const dx = root[0] + t * (x - root[0]);
        const dy = root[1] + t * (y - root[1]);
        path([[dx, dy], [dx + Math.sign(x - 0.4) * 0.038, dy + Math.sign(y) * 0.073]]);
        ctx.stroke();
      }
    }
    ctx.drawImage(elytra, X(-0.125), by - bw * 0.3, bw * 1.125, bw * 0.6);
    for (const tube of tubes) {
      const width = 2 + Math.min(1, f) * 4;
      path(tube);
      ctx.lineWidth = width + 3.2;
      ctx.strokeStyle = C.water;
      ctx.stroke();
      ctx.lineWidth = width + 1.6;
      ctx.strokeStyle = C.membrane;
      ctx.stroke();
      ctx.lineWidth = width;
      ctx.strokeStyle = air;
      ctx.stroke();
      ctx.strokeStyle = C.water;
      const [x, y] = tube[2];
      if (Math.abs(y) > 1) continue;
      ctx.lineWidth = 1.35;
      for (const d of [-1, 1]) {
        path([[x - 0.014, y * 1.36], [x + d * 0.021, y * 0.91], [x + d * 0.04, y * 0.66]]);
        ctx.stroke();
      }
    }
    for (const tube of tubes) {
      circle(ctx, X(tube[0][0]), Y(tube[0][1]), 3);
      ctx.fillStyle = C.ink;
      ctx.fill();
    }
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px + 8, py);
    if (narrow) {
      ctx.lineTo(jx + R + 41, py + 11);
      ctx.lineTo(jx + R * 0.79, jy - R * 0.65);
    } else ctx.lineTo(jx - R * 0.72, jy + R * 0.72);
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, px, py, 8);
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.paper;
    ctx.stroke();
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
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    const d = R * 0.28;
    for (let i = 0; i < 47; i++) {
      const a = i * 2.4;
      const dist = R * Math.sqrt((i + 0.5) / 47);
      ctx.drawImage(crossSection, jx + Math.sin(a) * dist - d / 2, jy + Math.cos(a) * dist - d / 2, d, d);
    }
    ctx.restore();
    const radius = R * Math.sqrt(shown);
    ctx.save();
    ctx.translate(jx, jy);
    ctx.scale(radius, radius);
    circle(ctx, 0, 0, 1);
    ctx.fillStyle = airspace;
    ctx.fill();
    ctx.lineWidth = 1.5 / radius;
    ctx.strokeStyle = C.membrane;
    ctx.stroke();
    ctx.restore();
    label(ctx, tr("后足根部切面", "Hind leg base"), jx, jy - R - 20, { align: "center", size: 14, weight: 600 });
    label(ctx, tr(`空气管占 ${pct}%`, `Tubes ${pct}%`), jx, jy + R + 21, { align: "center", size: 14, weight: 600 });
    // The specimen stays magnified to fit. Show its changing length on
    // one fixed ruler, separate from the enlarged view of the leg joint.
    const ruler = narrow ? w * 0.265 : bw * 0.68;
    const left = narrow ? 14 : bx, y = narrow ? h - 37 : h - 30;
    ctx.fillStyle = C.line; ctx.fillRect(left, y, ruler, 4);
    ctx.fillStyle = C.inkSoft; ctx.fillRect(left, y, ruler * lenCm / 40, 4);
    for (let i = 0; i <= 4; i++) ctx.fillRect(left + ruler * i / 4, y - 3, 1, 10);
    label(ctx, tr(`体长 ${fmt(lenCm)} 厘米`, `Length ${fmt(lenCm)} cm`), left, y - 15, { weight: 600, size: 12 });
    label(ctx, "0", left, y + 17, { size: 11 });
    label(ctx, tr("40 厘米", "40 cm"), left + ruler, y + 17, { align: "right", size: 11 });
    const maxLen = Math.round(LIMIT_CM * (o2 / 21) ** (1 / 0.75));
    const text = tr(`空气管占关节口的 ${pct}%`, `Air tubes take up ${pct}% of the opening`) +
      (full ? tr("，留给肌肉和神经的空间不够了。", ". Too little room for muscles and nerves.")
        : tr(`，按这个趋势，体长上限约 ${maxLen} 厘米。`, `. Estimated length limit ≈ ${maxLen} cm.`));
    if (text !== last) out.textContent = last = text;
    particles();
  }

  function particles() {
    const { ctx, w, h } = s;
    ctx.drawImage(anatomy, 0, 0, w, h);
    const X = (x: number) => ox + size * x;
    const Y = (y: number) => oy + size * 0.28 * y;
    ctx.fillStyle = oxygen;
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
  }

  function tick(dt: number, random = Math.random) {
    owed += 45 * (o2 / 21) * dt;
    for (; owed >= 1; owed--) puffs.push({ tube: Math.floor(random() * tubes.length), s: 0 });
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.s += 0.03 + randn(random) * 0.06;
      if (p.s < 0) p.s = -p.s;
      // Used up by the tissue along the way, or arrived at the tip.
      if (p.s >= 1 || random() < 0.012) puffs.splice(i, 1);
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
    particles();
  });
  draw();

  // The magnification changes with length, but only the air setting
  // affects the rate at which new oxygen particles enter the tubes.
  guide(el, (_, at, previous, random) => {
    if (previous < 0) {
      puffs.length = 0;
      carry = owed = 0;
      o2 = 21;
      for (let i = 0; i < 30; i++) tick(1 / 60, random);
    }
    for (let i = Math.max(0, previous); i < at; i++) {
      if (i === 1100) o2 = 30;
      tick(1 / 60, random);
    }
    if (previous < 0 || previous < 1100 && at >= 1100) airChoice.set(at >= 1100 ? 30 : 21);
    const leg = (a: number, b: number) => Math.max(0, Math.min(1, (at - a) / (b - a)));
    const cm = 2 + 6 * leg(600, 720) + 8 * leg(810, 920) + 10 * leg(1550, 1740);
    if (previous < 0 || Math.abs(cm - lenCm) > .0001) range.set(Math.log10(cm));
    else particles();
  }, [1709]);
}

// The tracing of the wing cases lies under the cutaway. Their seam and
// engraved furrows run lengthwise, across the paths of the blue air tubes.
export function beetle() {
  return plate(360, 192, c => {
    c.translate(40, 96);
    const head = new Path2D("M0 0Q-3 -17 16 -30Q37 -44 72 -29V29Q37 44 16 30Q-3 17 0 0Z");
    const collar = new Path2D("M52 -47Q74 -70 118 -59Q125 0 118 59Q74 70 52 47Q32 0 52 -47Z");
    const covers = new Path2D("M107 -67C145 -91 233 -92 282 -54Q313 -29 315 0Q313 29 282 54C233 92 145 91 107 67Q93 0 107 -67Z");
    for (const side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      line(c, "M18 15Q-21 28 -26 74M12 4Q-5 5 -9 18L4 14", C.ink, 2.3);
      line(c, "M-26 73Q-26 62 -24 58", C.ink, 5);
      for (let j = 1; j < 8; j++) {
        const t = j / 8;
        const x = 18 - 78 * t + 34 * t * t;
        const y = 15 + 26 * t + 33 * t * t;
        dot(c, x, y, 1.8, C.inkSoft);
      }
      c.restore();
    }
    const shadow = mix(C.ink, C.machine, 0.23);
    for (const part of [head, collar, covers]) {
      fill(c, part, C.machine);
      c.save();
      c.clip(part);
      bloom(c, 148, 49, 198, 48, C.ink, 0.66, 3);
      bloom(c, 200, -30, 108, 49, C.water, 0.4, 11);
      bloom(c, 78, -13, 61, 26, C.water, 0.28, 17);
      bloom(c, 295, 10, 70, 68, C.ink, 0.45, 22);
      grain(c, part, 0.78);
      c.restore();
      line(c, part, C.ink, 2.1);
    }
    for (const side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      const cuts = new Path2D();
      for (let i = 1; i < 12; i++) {
        cuts.moveTo(92, i * 5.7);
        cuts.bezierCurveTo(162, i * 8.8, 258, i * 10.7, 317, i * 1.3);
      }
      hatch(c, covers, cuts, side === 1 ? C.water : shadow);
      for (let i = 0; i < 5; i++) {
        const x = i * 3.6;
        c.beginPath();
        c.moveTo(61 + x, 51 - x);
        c.quadraticCurveTo(73 + x, 60 - x, 101, 57 - x);
        c.strokeStyle = C.ink;
        c.lineWidth = 0.9;
        c.stroke();
      }
      fill(c, "M9 21Q25 10 39 24Q38 39 21 34Q12 31 9 21Z", C.ink);
      for (let j = 0; j < 5; j++) {
        dot(c, 15 + j * 4.1, 24 + 2 * Math.sin(j * 1.3), 0.95, C.machine);
        dot(c, 18 + j * 4, 28 + 1.5 * Math.sin(j), 0.9, C.machine);
      }
      c.restore();
    }
    line(c, "M100 0H314M104 -14L122 0L104 14", C.ink, 1.8);
  });
}

function fmt(cm: number): string {
  return cm < 10 ? cm.toFixed(1) : String(Math.round(cm));
}
