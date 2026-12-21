import { tr } from "../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { arrow, C, label, mix, PEN, type Stage, wash } from "./lib";
import { EARLY, END, height, PUSH, ridge } from "./fate-valleys-model";

const extent = 1.47;

/** Paint the near edge and put both markers on that same instantaneous section.
 * The fainter sections behind it give the valley depth. Time runs only on the chart. */
export function landscape(s: Stage, showSwitch: boolean) {
  const { ctx, w, h } = s;
  const floor = h - 209, bottom = floor + 15, rise = Math.min(119, floor * 0.5);
  const X = (x: number, z = 1) => w / 2 + x / extent * (w / 2 - 12) * (0.38 + 0.62 * z);
  // Scale each section to fit, preserving the location and direction of every slope.
  const Y = (x: number, r: number) => floor - rise * height(x, r) / height(extent, r);
  const terrain = plate(w, h, c => {
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    for (const dir of [-1, 1]) {
      const x = w * (0.5 + 0.27 * dir);
      const color = showSwitch ? (dir < 0 ? C.membrane : C.selfish) : C.inkSoft;
      drawCell(c, x, bottom + 29, dir, color);
      label(c, dir < 0 ? tr("成纤维细胞", "Fibroblast") : tr("神经细胞", "Nerve cell"),
        x, bottom + 60, { align: "center", weight: 600, size: 12 });
      const left = showSwitch ? tr("像“A 多”", "Like high A") : tr("左", "Left");
      const right = showSwitch ? tr("像“B 多”", "Like high B") : tr("右", "Right");
      label(c, dir < 0 ? left : right, x, bottom + 77, { align: "center", color, weight: 600 });
    }
    chartKey(c, w, h);
  });

  const earth = mix(C.inkSoft, C.machine, 0.27);
  const land = new Path2D();
  const back = 48;
  for (let i = -36; i <= 36; i++) {
    const x = extent * i / 36;
    land.lineTo(X(x, 0), back - 32 * height(x, -0.6) / height(extent, -0.6));
  }
  land.lineTo(X(extent), floor - rise);
  land.lineTo(X(extent), bottom);
  land.lineTo(X(-extent), bottom);
  land.lineTo(X(-extent), floor - rise);
  land.closePath();
  const ground = plate(w, bottom + 2, c => {
    fill(c, land, mix(C.paper, earth, 0.09));
    c.save();
    c.clip(land);
    bloom(c, 0.23 * w, floor * 0.57, 0.24 * w, floor * 0.47, earth, 0.18, 45);
    bloom(c, 0.78 * w, floor * 0.7, 0.25 * w, floor * 0.57, earth, 0.24, 23);
    bloom(c, 0.51 * w, floor * 0.61, 0.15 * w, floor * 0.47, C.paper, 0.94, 74);
    c.restore();
    grain(c, land, 0.34);
    line(c, land, wash(C.inkSoft, 0.64), 1);
  });
  const strata = plate(w, bottom + 2, c => {
    fill(c, land, mix(earth, C.paper, 0.62));
    bloom(c, w * 0.4, floor - 23, w * 0.22, 62, earth, 0.46, 54);
    bloom(c, w * 0.63, floor + 12, w * 0.42, 27, C.paper, 0.7, 18);
    const cuts = new Path2D();
    for (let x = 0; x < w + 48; x += 3.8) {
      cuts.moveTo(x, floor - rise);
      cuts.lineTo(x - 36, bottom);
    }
    hatch(c, land, cuts, wash(C.ink, 0.41));
    grain(c, land, 0.34);
  });
  const b = terrain.getContext("2d")!;
  b.lineCap = "butt";
  let previous = NaN;

  function relief(r: number) {
    if (previous === r) return;
    previous = r;
    b.fillStyle = C.paper;
    b.fillRect(0, 0, w, bottom + 2);
    b.drawImage(ground, 0, 0, w, bottom + 2);
    const contours = new Path2D(), edge = new Path2D();

    for (let j = 1; j <= 14; j++) {
      const z = j / 14;
      const k = -0.6 + (r + 0.6) * z;
      const scale = (32 + (rise - 32) * z) / height(extent, k);
      const base = back + (floor - back) * z;
      const p = j === 14 ? edge : contours;
      const n = j === 14 ? 72 : 30;
      p.moveTo(X(-extent, z), base - (32 + (rise - 32) * z));
      for (let i = 1 - n; i <= n; i++) {
        const x = extent * i / n;
        p.lineTo(X(x, z), base - scale * height(x, k));
      }
    }
    // Taper the pooled pigment to a point at the far lip. The white centre
    // traces the minima. The heavy front edge hides the far side of the ridge.
    const channels = new Path2D(), pool = new Path2D();
    for (const dir of [-1, 1]) {
      channels.moveTo(X(0), back);
      pool.moveTo(X(0), back);
      for (let j = 1; j <= 80; j++) {
        const z = Math.min(j, 80 - j) / 40;
        const x = dir * Math.sqrt(Math.max(0, -0.6 + (r + 0.6) * z));
        const y = back + (floor - back) * z;
        const width = w * 0.063 * Math.sqrt(z) * (1 + 0.07 * Math.sin(z * 18));
        pool.lineTo(X(x, z) + (j <= 40 ? -width : width), y);
        if (j <= 40) channels.lineTo(X(x, z), y);
      }
    }
    fill(b, pool, wash(earth, 0.13));
    line(b, contours, wash(C.ink, 0.37), PEN.hairline);
    line(b, channels, wash(earth, 0.15), 11);
    line(b, channels, wash(earth, 0.21), 6);
    line(b, channels, C.paper, 2);
    const face = new Path2D(edge);
    face.lineTo(X(extent), bottom);
    face.lineTo(X(-extent), bottom);
    face.closePath();
    b.save();
    b.clip(face);
    b.drawImage(strata, 0, 0, w, bottom + 2);
    b.restore();
    line(b, face, C.inkSoft, 1);
    line(b, edge, C.paper, 5);
    line(b, edge, C.ink, PEN.emphasis);
  }

  return (now: number, control: Float64Array, trial: Float64Array, cue: number, free: boolean) => {
    const r = ridge(now);
    relief(r);
    ctx.drawImage(terrain, 0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const ref = control[now], ball = trial[now];
    marker(ctx, X(ref), Y(ref, r) - 12, 14, true);
    marker(ctx, X(ball), Y(ball, r) - 12, 10, false);
    for (const start of [EARLY, cue]) {
      if (now < start || now >= start + PUSH) continue;
      const x = start === EARLY ? ref : ball;
      const y = Y(x, r) - 36;
      arrow(ctx, X(x) - 18, y, X(x) + 18, y, C.paper, 5);
      arrow(ctx, X(x) - 18, y, X(x) + 18, y, C.ink, 2.5);
    }
    chart(ctx, w, h, control, EARLY, free ? END : now, true);
    chart(ctx, w, h, trial, cue, now, false);
  };
}

function marker(c: Pen, x: number, y: number, radius: number, ring: boolean) {
  dot(c, x, y, radius + 2, C.paper);
  dot(c, x, y, radius, ring ? C.paper : C.energy);
  c.strokeStyle = C.ink;
  c.lineWidth = radius > 6 ? 2 : 1.4;
  if (ring && radius > 6) c.setLineDash([4, 4]);
  c.stroke();
  c.setLineDash([]);
  if (!ring && radius > 6) dot(c, x, y, 2.5, C.ink);
}

const timeX = (w: number, tick: number) => 47 + (w - 62) * tick / END;
const stateY = (h: number, x: number) => h - 69 - 27 * x;

function chartKey(c: Pen, w: number, h: number) {
  let first = 0, last = END;
  while (ridge(first) > 0) first++;
  while (ridge(last) > 0) last--;
  const start = timeX(w, first), end = timeX(w, last);
  c.fillStyle = wash(C.machine, 0.11);
  c.fillRect(start, h - 107, end - start, 75);
  label(c, tr("一条沟", "One valley"), (start + end) / 2, h - 97, { align: "center", size: 11, halo: false });
  c.fillStyle = C.line;
  c.fillRect(timeX(w, 0), stateY(h, 0), w - 62, 1);
  label(c, tr("右", "Right"), 36, stateY(h, 1), { align: "right" });
  label(c, tr("左", "Left"), 36, stateY(h, -1), { align: "right" });
  for (const ring of [true, false]) {
    const x = ring ? 28 : w * 0.46;
    const y = h - 15;
    c.beginPath();
    c.moveTo(x - 15, y);
    c.lineTo(x + 15, y);
    if (ring) c.setLineDash([4, 4]);
    c.strokeStyle = C.ink;
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([]);
    marker(c, x, y, 4.5, ring);
    label(c, ring ? tr("推虚圈", "Push ring") : tr("推实心球", "Push ball"), x + 20, y);
  }
  label(c, tr("时间 →", "Time →"), w - 12, h - 15, { align: "right", color: C.muted });
}

function chart(c: Pen, w: number, h: number, path: Float64Array, cue: number, until: number, ring: boolean) {
  c.beginPath();
  for (let i = 0; i < until; i += 4) c.lineTo(timeX(w, i), stateY(h, path[i]));
  c.lineTo(timeX(w, until), stateY(h, path[until]));
  if (ring) c.setLineDash([4, 4]);
  c.strokeStyle = ring ? C.muted : C.ink;
  c.lineWidth = ring ? 4.2 : 2;
  c.stroke();
  c.setLineDash([]);
  const push = cue + PUSH / 2;
  dot(c, timeX(w, until), stateY(h, path[until]), 3, ring ? C.muted : C.ink);
  if (push <= until) marker(c, timeX(w, push), stateY(h, path[push]), ring ? 5.5 : 4, ring);
}

// The same starting cell can end with a spindle body or branching processes.
export function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  const body = new Path2D(dir < 0
    ? "M-48 11C-12 5 -23 -12 13 -9Q33 -8 48 -15C14 0 18 13 -8 8Q-28 6 -48 11Z"
    : "M-14 -3Q-8 -3 -7 -10Q-2 -6 4 -11Q5 -5 14 -4Q10 0 14 5Q6 4 4 11Q-3 7 -9 9Q-7 4 -14 -3Z");
  if (dir > 0) {
    const arbor = "M-8 -2Q-19 -1 -27 -9L-40 -11M-21 -5L-25 -16L-32 -20M-25 -16L-21 -21M-30 -9L-36 -5"
      + "M-6 -5L-11 -15L-9 -22M-10 -13L-16 -16M2 -5Q9 -17 19 -18L24 -22M11 -15L23 -12L29 -15"
      + "M8 -2Q20 -2 27 -8L39 -10M28 -8L33 -15M20 -3L27 1L39 0M11 3Q18 5 23 13L37 17"
      + "M23 13L24 20M16 6L28 6L34 10M2 6L-2 16L5 22M-2 16L-8 20M-8 5Q-16 6 -24 13L-38 17"
      + "M-18 9L-29 7L-36 3M-25 13L-27 20M-12 3L-26 1L-38 -2";
    line(ctx, arbor, color, 1.25);
    line(ctx, "M-20 -5L0 1L19 -3M-17 9L1 0L17 7M-9 -13L0 0L-1 13", color, 2.3);
  }
  fill(ctx, body, mix(C.paper, color, 0.22));
  ctx.save(); ctx.clip(body);
  bloom(ctx, -4, 3, dir < 0 ? 28 : 14, 7, color, 0.47, 69);
  ctx.restore();
  grain(ctx, body, 0.48);
  line(ctx, body, color);
  if (dir < 0) line(ctx, "M-30 7Q-23 7 -10 0M-18 6Q-5 9 12 4M8 -6Q19 -5 30 -9M10 0L22 -4", color, 0.8);
  ctx.beginPath(); ctx.ellipse(0, 0, dir < 0 ? 10 : 5, 4.5, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}
