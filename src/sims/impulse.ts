// A nerve impulse built up one step at a time on a short stretch of bare
// membrane, seen side on: outside above, the inside of the fibre below.
// Each patch of membrane has a sodium channel and a potassium channel. The
// graph underneath shows the voltage inside the fibre at every point along
// it, lined up with the patches above. Five staged steps (rest, the first
// patch opens, the current spreads, the next patch opens while the first
// closes, why the wave cannot go back), then the whole wave, slowly.

import { C, animate, arrow, button, circle, easeInOut, label, legend, mix, readout, reducedMotion, row, stage, stepDots, stepText, markRestart } from "./lib";
import { fill, line, plate } from "./illustration";
import { tr } from "../i18n";

const N = 7;
const REST = -70;
const THRESHOLD = -55;
const PEAK = 40;
const LOW = -80;
/** Seconds each staged step takes to move into place. */
const STEP_S = 2.4;
/** Seconds between neighbouring patches opening in the last, continuous step. */
const WAVE_D = 1.6;
const WAVE_LOOP = (N + 2.5) * WAVE_D;
const NA = C.energy;
const K = mix(C.membrane, C.proton, 0.48);
const NA_EDGE = mix(C.energy, C.ink, 0.44);

interface Patch {
  /** Voltage inside, in mV. */
  v: number;
  /** How far the sodium channel is open, 0 to 1. */
  na: number;
  /** How far the sodium channel's own plug has swung in. */
  plug: number;
  k: number;
  /** How far the sodium that entered here has got (0 outside, 1 inside). */
  naIn: number;
  /** How far the potassium that left here has got (0 inside, 1 outside). */
  kOut: number;
}

interface Push {
  from: number;
  to: number;
  /** Shown stopped by a plugged channel. */
  blocked?: boolean;
}

interface Step {
  title: string;
  text: string;
  patches: Partial<Patch>[];
  pushes: Push[];
}

const rest = (): Patch => ({ v: REST, na: 0, plug: 0, k: 0, naIn: 0, kOut: 0 });

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 440, () => draw(), 1.08);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => show(step - 1, true));
  const next = button(ctl, "", () => show(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const opened = { v: PEAK, na: 1, naIn: 1 };
  const STEPS: Step[] = [
    {
      title: tr("歇着", "At rest"),
      text: tr("膜外挤着钠离子，纤维里面多是钾离子，这是细胞一直用泵搬出来的。歇着的时候，总有少量钾离子往外漏，带走一点正电，所以膜里面比外面低：下面的曲线处处都在 −70 毫伏。",
        "Sodium crowds outside the membrane and potassium fills the fibre, an arrangement the cell keeps up with pumps. At rest a little potassium always leaks out, taking positive charge with it, so the inside sits below the outside: the curve below is at −70 millivolts all along."),
      patches: [],
      pushes: [],
    },
    {
      title: tr("第 1 块开门", "Patch 1 opens"),
      text: tr("信号来到第 1 块。它的钠通道打开，外面的钠离子顺着落差冲进来，带进正电。这一块里面一下子翻成正的，大约 +40 毫伏。离子只是穿过了膜。",
        "The signal reaches patch 1. Its sodium channels open, and sodium rushes in down the slope, bringing positive charge. Inside, this patch flips to positive, about +40 millivolts. The ions have only crossed the membrane."),
      patches: [opened],
      pushes: [],
    },
    {
      title: tr("正电推向隔壁", "The charge spreads next door"),
      text: tr("冲进来的正电荷在纤维里面推着旁边的正电荷，形成一小股只走一小段的电流。它把第 2 块里面的电压抬高，越过门槛（大约 −55 毫伏）。到了门槛，钠通道就会打开。",
        "Inside the fibre, the new positive charge pushes on the charges beside it: a small current that only goes a short way. It raises the voltage inside patch 2 past the threshold, about −55 millivolts, the level at which sodium channels open."),
      patches: [opened, { v: THRESHOLD }],
      pushes: [{ from: 0, to: 1 }],
    },
    {
      title: tr("第 2 块开门，第 1 块落回", "Patch 2 opens, patch 1 falls back"),
      text: tr("第 2 块的钠通道打开，它也翻成正的。同时第 1 块的钠通道已经把自己堵住，钾通道打开，钾离子往外流，带走正电，电压落回来，还比 −70 略低一点。",
        "Patch 2's sodium channels open and it flips too. Meanwhile patch 1's sodium channels have plugged themselves, its potassium channels open, and potassium flows out with its positive charge, pulling the voltage back down, a little below −70."),
      patches: [{ v: LOW, na: 0, plug: 1, k: 1, naIn: 1, kOut: 1 }, opened],
      pushes: [],
    },
    {
      title: tr("为什么不往回走", "Why it never goes back"),
      text: tr("第 2 块的电流同样往两边推。往前，第 3 块越过门槛，接着开门；往回，第 1 块的钠通道还堵着，推不开，要在低电压下歇上一小会儿，才能重新待命。所以波只往前走。",
        "Patch 2's current pushes both ways too. Ahead, patch 3 passes the threshold and opens next. Behind, patch 1's sodium channels are still plugged and cannot reopen until they have rested a moment at low voltage. So the wave only moves forward."),
      patches: [{ v: -74, na: 0, plug: 1, k: 0.3, naIn: 1, kOut: 1 }, opened, { v: THRESHOLD }],
      pushes: [{ from: 1, to: 2 }, { from: 1, to: 0, blocked: true }],
    },
    {
      title: tr("一块接一块", "Patch after patch"),
      text: tr("就这样一块接一块，翻转的小波沿着纤维往前跑，像一根点着的引线。身后的膜一块块落回 −70，钠通道重新待命。看每个离子走了多远。",
        "Patch after patch, the little wave of flipping runs along the fibre like a lit fuse. Behind it each patch settles back to −70 and its sodium channels are ready again. Watch how far each ion travels."),
      patches: [],
      pushes: [],
    },
  ];
  const WAVE = STEPS.length - 1;

  const channelStamp = (edge: string) => plate(12, 12, c => {
    fill(c, "M1 2h4v8h-4z", C.machine);
    fill(c, "M7 2h4v8h-4z", C.machine);
    line(c, "M1 2h4v8h-4z", edge, 1.2);
    line(c, "M7 2h4v8h-4z", edge, 1.2);
  });
  const key = [
    { color: NA, label: tr("钠离子", "Sodium") },
    { color: K, label: tr("钾离子", "Potassium"), shape: "square" as const },
    { color: NA, label: tr("钠通道", "Sodium channel"), stamp: channelStamp(NA_EDGE) },
    { color: K, label: tr("钾通道", "Potassium channel"), stamp: channelStamp(K) },
  ];

  let step = 0;
  let progress = 1;
  let wave = still ? 3.4 * WAVE_D : 0;
  let last = "";

  function show(i: number, jump = false) {
    step = i;
    progress = still || jump || i === 0 ? 1 : 0;
    if (i === WAVE && !still) wave = 0;
    back.disabled = i === 0;
    next.textContent = i === WAVE ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, i === WAVE);
    draw();
  }

  /** Every patch's state now: staged steps ease from the previous step's pose. */
  function patches(): Patch[] {
    if (step === WAVE) return Array.from({ length: N }, (_, i) => waveAt(wave - i * WAVE_D));
    const p = easeInOut(progress);
    const before = step ? STEPS[step - 1].patches : [];
    return Array.from({ length: N }, (_, i) => {
      const a = { ...rest(), ...before[i] };
      const b = { ...rest(), ...STEPS[step].patches[i] };
      const r = {} as Patch;
      for (const k of Object.keys(a) as (keyof Patch)[]) r[k] = a[k] + (b[k] - a[k]) * p;
      return r;
    });
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const x0 = 22;
    const pitch = (w - 2 * x0) / N;
    const X = (i: number) => x0 + (i + 0.5) * pitch;
    const st = patches();

    label(ctx, STEPS[step].title, 13, 18, { weight: 600, size: 14 });
    stepDots(ctx, step + 1, STEPS.length, w - 50, 18);
    const keyH = legend(ctx, key, 14, 42, w - 28);
    const top = 30 + keyH;
    const M = top + Math.max(62, (h - top) * 0.22);
    const bottom = M + Math.max(68, (h - top) * 0.26);

    // Outside: tissue fluid. Inside: the fibre.
    ctx.fillStyle = C.water;
    ctx.fillRect(0, top, w, M - top);
    ctx.fillStyle = mix(C.paper, C.energy, 0.07);
    ctx.fillRect(0, M, w, bottom - M);
    label(ctx, tr("膜外", "Outside"), 12, top + 21, { size: 11, color: C.muted, halo: false });
    label(ctx, tr("纤维里面", "Inside the fibre"), 12, bottom - 10, { size: 11, color: C.muted, halo: false });
    for (let i = 0; i < N; i++) label(ctx, String(i + 1), X(i), top + 11, { size: 11, weight: 600, align: "center", color: C.inkSoft, halo: false });

    // Resident ions, fixed in place: sodium crowds outside, potassium inside.
    for (let i = 0; i < N; i++) {
      for (const [dx, dy] of [[-0.36, 22], [0.05, 34], [0.33, 20]]) {
        naDot(ctx, X(i) + dx * pitch, M - dy);
      }
      for (const [dx, dy] of [[-0.3, 40], [0.12, 52], [0.4, 44]]) kSquare(ctx, X(i) + dx * pitch, M + dy);
    }

    // The membrane, a two-sided sheet, broken only at the channels.
    for (const side of [-1, 1]) {
      ctx.strokeStyle = C.membrane;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, M + side * 6);
      ctx.lineTo(w, M + side * 6);
      ctx.stroke();
    }
    for (let i = 0; i < N; i++) {
      const p = st[i];
      channel(ctx, X(i) - pitch * 0.2, M, p.na, NA_EDGE, p.plug);
      channel(ctx, X(i) + pitch * 0.2, M, p.k, K, 0);
      // Which side is positive at this patch.
      const flip = Math.max(0, Math.min(1, (p.v + 10) / 30));
      const sign = (y: number, plus: boolean) => label(ctx, plus ? "+" : "−", X(i), y, { size: 13, weight: 700, align: "center", color: C.inkSoft, halo: false });
      ctx.globalAlpha = Math.abs(flip - 0.5) * 2;
      sign(M - 14, flip < 0.5);
      sign(M + 15, flip >= 0.5);
      ctx.globalAlpha = 1;
    }

    // The ions that cross: three sodium in at each opened patch, two potassium out.
    for (let i = 0; i < N; i++) {
      const p = st[i];
      const nx = X(i) - pitch * 0.2;
      const kx = X(i) + pitch * 0.2;
      for (let j = 0; j < 3; j++) {
        const q = Math.max(0, Math.min(1, p.naIn * 1.6 - j * 0.3));
        if (!q) continue;
        const [x, y] = cross(nx + (j - 1) * 7, M - 20 - 7 * j, nx, nx + (j - 1) * 7, M + 18 + 6 * j, q);
        naDot(ctx, x, y);
      }
      for (let j = 0; j < 2; j++) {
        const q = Math.max(0, Math.min(1, p.kOut * 1.5 - j * 0.35));
        if (!q) continue;
        const [x, y] = cross(kx + (j - 0.5) * 8, M + 22 + 8 * j, kx, kx + (j - 0.5) * 8, M - 18 - 8 * j, q);
        kSquare(ctx, x, y);
      }
    }

    // Short local currents inside the fibre.
    const pushes = step === WAVE ? wavePushes() : STEPS[step].pushes.map(u => ({ ...u, k: easeInOut(progress) }));
    for (const u of pushes) {
      if (u.k <= 0) continue;
      const y = M + 30;
      const xa = X(u.from) + Math.sign(u.to - u.from) * 8;
      const xb = xa + (X(u.to) - xa) * (u.blocked ? 0.55 : 0.85) * u.k;
      ctx.globalAlpha = Math.min(1, u.k * 2);
      arrow(ctx, xa, y, xb, y, C.proton, 2);
      if (u.blocked && u.k > 0.9) {
        label(ctx, tr("堵着", "Plugged"), X(u.to), M + 46, { size: 11, weight: 600, align: "center", color: C.ink });
      }
      ctx.globalAlpha = 1;
    }

    // Voltage inside, at every point along the fibre.
    const gTop = bottom + 30;
    const gBottom = h - 14;
    const V = (v: number) => gBottom - (v - (LOW - 5)) / (PEAK + 5 - (LOW - 5)) * (gBottom - gTop);
    label(ctx, tr("膜里面的电压（毫伏），沿着纤维", "Voltage inside (mV), along the fibre"), 13, bottom + 15, { weight: 600 });
    for (const v of [PEAK, 0, REST]) {
      ctx.fillStyle = C.line;
      ctx.fillRect(x0, V(v), w - 2 * x0, 1);
      label(ctx, v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0", x0 - 4, V(v), { size: 10, align: "right" });
    }
    ctx.save();
    ctx.strokeStyle = C.muted;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, V(THRESHOLD));
    ctx.lineTo(w - x0, V(THRESHOLD));
    ctx.stroke();
    ctx.restore();
    // Above its dashed line, clear of the resting line just below it.
    label(ctx, tr("门槛 −55", "Threshold −55"), w - x0, V(THRESHOLD) - 8, { size: 11, align: "right", color: C.inkSoft });
    // Faint guides tie each patch to its point on the curve.
    ctx.fillStyle = mix(C.line, C.paper, 0.3);
    for (let i = 0; i < N; i++) ctx.fillRect(X(i), bottom + 22, 1, gBottom - bottom - 22);
    ctx.strokeStyle = C.proton;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = x0; x <= w - x0; x += 2) {
      const f = Math.max(0, Math.min(N - 1, (x - x0) / pitch - 0.5));
      const i = Math.min(N - 2, Math.floor(f));
      const t = f - i;
      const v = st[i].v + (st[i + 1].v - st[i].v) * (1 - Math.cos(t * Math.PI)) / 2;
      if (x === x0) ctx.moveTo(x, V(v));
      else ctx.lineTo(x, V(v));
    }
    ctx.stroke();
    for (let i = 0; i < N; i++) {
      ctx.fillStyle = C.proton;
      circle(ctx, X(i), V(st[i].v), 3);
      ctx.fill();
    }

    const text = `${stepText(step + 1, STEPS.length)} · ${STEPS[step].text}`;
    if (text !== last) out.textContent = last = text;
  }

  function wavePushes(): (Push & { k: number })[] {
    const list: (Push & { k: number })[] = [];
    for (let i = 0; i < N - 1; i++) {
      const tau = wave - i * WAVE_D;
      if (tau > 0 && tau < 1.3) list.push({ from: i, to: i + 1, k: Math.min(1, tau / 0.6) * (tau > 1.0 ? (1.3 - tau) / 0.3 : 1) });
    }
    return list;
  }

  animate(host, (dt) => {
    if (step === WAVE) {
      if (still) return;
      wave = (wave + dt) % WAVE_LOOP;
      draw();
      return;
    }
    if (progress >= 1) return;
    progress = Math.min(1, progress + dt / STEP_S);
    draw();
  });
  show(0);
}

/** One patch's state at tau seconds after its sodium channels open, in the continuous wave. */
function waveAt(tau: number): Patch {
  const r = rest();
  const ramp = (a: number, b: number) => Math.max(0, Math.min(1, (tau - a) / (b - a)));
  const smooth = (x: number) => x * x * (3 - 2 * x);
  if (tau < -0.9) return r;
  if (tau < 0) r.v = REST + (THRESHOLD - REST) * smooth(ramp(-0.9, 0));
  else if (tau < 0.35) r.v = THRESHOLD + (PEAK - THRESHOLD) * smooth(ramp(0, 0.35));
  else if (tau < 1.2) r.v = PEAK + (LOW - PEAK) * smooth(ramp(0.35, 1.2));
  else r.v = LOW + (REST - LOW) * smooth(ramp(1.2, 2.8));
  r.na = ramp(0, 0.1) * (1 - ramp(0.4, 0.55));
  r.plug = ramp(0.4, 0.55) * (1 - ramp(2.2, 2.8));
  r.k = ramp(0.35, 0.6) * (1 - ramp(1.4, 2));
  r.naIn = ramp(0, 0.45);
  r.kOut = ramp(0.45, 1.3);
  return r;
}

/** A point on the path from one side of the membrane, through a pore at px, to the other. */
function cross(x1: number, y1: number, px: number, x2: number, y2: number, q: number): [number, number] {
  const mid = (y1 + y2) / 2;
  if (q < 0.5) {
    const k = q * 2;
    return [x1 + (px - x1) * k, y1 + (mid - y1) * k];
  }
  const k = (q - 0.5) * 2;
  return [px + (x2 - px) * k, mid + (y2 - mid) * k];
}

/** A channel: two protein halves that part when it opens; a sodium channel can plug its own inner mouth. */
function channel(ctx: CanvasRenderingContext2D, x: number, y: number, open: number, edge: string, plug: number): void {
  const g = 1.2 + open * 3.2;
  ctx.fillStyle = C.paper;
  ctx.fillRect(x - g - 5, y - 8, 2 * g + 10, 16);
  for (const side of [-1, 1]) {
    const lx = side < 0 ? x - g - 5 : x + g;
    ctx.beginPath();
    ctx.roundRect(lx, y - 10, 5, 20, 2);
    ctx.fillStyle = C.machine;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  if (plug <= 0) return;
  // The plug swings up from inside into the open mouth.
  const py = y + 10 + (1 - plug) * 7;
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + g + 2, y + 9);
  ctx.lineTo(x, py);
  ctx.stroke();
  ctx.fillStyle = C.ink;
  circle(ctx, x, py, 3.2);
  ctx.fill();
}

function naDot(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  circle(ctx, x, y, 3);
  ctx.fillStyle = NA;
  ctx.fill();
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = NA_EDGE;
  ctx.stroke();
}

function kSquare(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = K;
  ctx.fillRect(x - 2.6, y - 2.6, 5.2, 5.2);
}
