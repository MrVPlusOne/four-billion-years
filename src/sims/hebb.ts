// Hebb's rule in three neurons. A neuron that hears a bell and a neuron that
// smells food both connect to a neuron that makes you salivate. The food
// connection is strong from the start; the bell connection is weak. The
// salivation neuron fires when what arrives at once adds up past a threshold,
// and every time it fires, any connection that has just helped is
// strengthened. Ring the bell with the food a few times and the bell alone
// is enough.

import { C, animate, button, circle, easeInOut, label, mix, reducedMotion, readout, row, stage } from "./lib";
import { tr } from "../i18n";

const THRESHOLD = 1;
const FOOD_W = 1.2;
const BELL_W0 = 0.2;
const LEARN = 0.22;
const TRAVEL = 0.7;
/** Spikes arriving within this many seconds of each other add up. */
const WINDOW = 0.25;

interface Spike {
  from: "bell" | "food" | "out";
  t: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.55, 404, () => draw(), 0.97);
  const ctl = row(host);
  button(ctl, tr("摇铃", "Ring the bell"), () => send(["bell"]));
  button(ctl, tr("给食物", "Give food"), () => send(["food"]));
  button(ctl, tr("铃声 + 食物", "Bell + food"), () => send(["bell", "food"]), "btn-primary");
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let wBell = BELL_W0;
  let pairings = 0;
  let spikes: Spike[] = [];
  let arrivals: { from: "bell" | "food"; at: number }[] = [];
  let clock = 0;
  let fired = -10;
  let grew = -10;
  let received = 0;
  let before = BELL_W0;
  let previous = "";
  const still = reducedMotion();
  let lastResult = "";

  const reset = () => {
    wBell = BELL_W0;
    pairings = 0;
    spikes = [];
    arrivals = [];
    fired = grew = -10;
    before = BELL_W0;
    received = 0;
    lastResult = "";
    draw();
  };
  const send = (from: ("bell" | "food")[]) => {
    for (const f of from) spikes.push({ from: f, t: 0 });
    if (from.length === 2) pairings++;
    lastResult = tr("信号在路上", "Signal in transit");
    received = 0;
    draw();
  };

  function tick(dt: number) {
    clock += dt;
    for (const sp of spikes) sp.t += dt / TRAVEL;
    for (const sp of spikes.filter((x) => x.t >= 1 && x.from !== "out")) arrivals.push({ from: sp.from as "bell" | "food", at: clock });
    spikes = spikes.filter((x) => x.t < (x.from === "out" ? 1.4 : 1));
    // Once the window after the first arrival closes, add up what came in.
    if (arrivals.length && clock - arrivals[0].at > WINDOW) {
      const bell = arrivals.some((a) => a.from === "bell");
      const food = arrivals.some((a) => a.from === "food");
      const total = (bell ? wBell : 0) + (food ? FOOD_W : 0);
      received = total;
      if (total >= THRESHOLD) {
        fired = clock;
        spikes.push({ from: "out", t: 0 });
        if (bell && wBell < 1.6) {
          before = wBell;
          wBell = Math.min(1.6, wBell + LEARN);
          grew = clock;
        }
        lastResult = tr("过了门槛，放电并流口水", "Threshold reached · salivation");
      } else lastResult = tr("没过门槛，没有放电", "Below threshold · no firing");
      arrivals = [];
    }
  }

  const bell = new Path2D("M-12 7 Q-8 3 -8 -4 Q-8 -12 0 -12 Q8 -12 8 -4 Q8 3 12 7 Z");
  const bowl = new Path2D("M-14 -3 H14 Q12 10 0 10 Q-12 10 -14 -3 Z");
  const blue = mix(C.membrane, C.water, 0.84);
  const green = mix(C.ok, C.paper, 0.84);
  const pink = mix(C.proton, C.paper, 0.78);
  const membrane = s.ctx.createRadialGradient(-6, -9, 0, 0, 0, 23);
  membrane.addColorStop(0, "rgba(255,255,255,.75)");
  membrane.addColorStop(0.62, "rgba(255,255,255,0)");
  membrane.addColorStop(0.93, "rgba(31,35,40,.21)");
  membrane.addColorStop(1, "rgba(255,255,255,.3)");
  const pulse = s.ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
  pulse.addColorStop(0, C.card);
  pulse.addColorStop(0.24, C.energy);
  pulse.addColorStop(1, C.energy + "00");
  const dendrites = new Path2D("M-18 -7 Q-28 -8 -34 -19 L-41 -23 M-32 -16 L-31 -28 M-25 -11 L-39 -7 M-16 9 Q-30 10 -34 20 L-41 21 M-31 15 L-41 10 M-33 18 L-30 24 M-5 -18 Q-9 -27 -4 -33 M-7 -27 L-14 -33");
  const body = new Path2D("M-22 -7 Q-17 -23 -4 -22 Q11 -25 18 -11 Q21 -5 25 0 Q17 5 17 12 Q4 30 -13 18 Q-24 13 -22 -7 Z");
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    const r = Math.min(30, w * 0.067);
    const x = w * 0.165;
    const ox = w * 0.675;
    const oy = (h - 68) / 2;
    const end = w - 24;
    const since = clock - fired;
    const weight = still ? wBell : before + (wBell - before) * easeInOut((clock - grew) / 0.45);
    for (const source of ["bell", "food"] as const) {
      const sound = source === "bell";
      const sign = sound ? -1 : 1;
      const y = oy * (1 + 0.52 * sign);
      const color = sound ? C.membrane : C.ok;
      const wt = sound ? weight : FOOD_W;
      const x1 = x + r;
      const x2 = ox - r - 8;
      const y2 = oy + sign * r * 0.55;
      const mid = (x1 + x2) / 2;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5 + wt * 5.5;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.bezierCurveTo(mid, y, mid, y2, x2, y2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.42)";
      ctx.lineWidth = Math.max(0.7, wt * 1.5);
      ctx.stroke();
      ctx.fillStyle = color;
      circle(ctx, x2, y2, 3.5 + 3 * wt);
      ctx.fill();
      ctx.fillStyle = C.card;
      circle(ctx, x2 - 1, y2 - 1.8, 1.4);
      ctx.fill();
      label(ctx, (sound ? wBell : FOOD_W).toFixed(2), mid + 4, (y + y2) / 2 + sign * 25, { size: 15, weight: 600 });
      const active = arrivals.some((a) => a.from === source);
      if (active) {
        ctx.strokeStyle = C.energy;
        ctx.lineWidth = 3;
        circle(ctx, x2, y2, 8 + 3 * wt);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = color;
      ctx.scale(r / 22, r / 22);
      ctx.lineWidth = 1.7;
      ctx.stroke(dendrites);
      ctx.fillStyle = sound ? blue : green;
      ctx.fill(body);
      ctx.fillStyle = membrane;
      ctx.fill(body);
      ctx.stroke(body);
      ctx.fillStyle = color;
      if (sound) {
        ctx.fill(bell);
        circle(ctx, 0, 10, 2.5);
        ctx.fill();
      } else {
        ctx.fill(bowl);
        for (let i = -1; i <= 1; i++) {
          circle(ctx, i * 6, i === 0 ? -10 : -7, 3);
          ctx.fill();
        }
      }
      ctx.restore();
      label(ctx, sound ? tr("铃声", "Bell") : tr("食物", "Food"), x, y + r + 15, { align: "center", weight: 600 });
      if (!still) for (const sp of spikes) {
        if (sp.from !== source) continue;
        const t = sp.t;
        const u = 1 - t;
        const sx = u ** 3 * x1 + 3 * u * t * mid + t ** 3 * x2;
        const sy = y + (y2 - y) * t * t * (3 - 2 * t);
        dot(sx, sy);
      }
    }
    ctx.strokeStyle = C.proton;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ox + r, oy);
    ctx.lineTo(end, oy);
    ctx.stroke();
    if (!still) for (const sp of spikes) {
      if (sp.from === "out") dot(ox + r + (end - ox - r) * Math.min(1, sp.t), oy);
    }
    ctx.fillStyle = since < 0.65 ? C.energy : pink;
    ctx.strokeStyle = C.proton;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(r / 22, r / 22);
    ctx.lineWidth = 2;
    ctx.fill(body);
    ctx.fillStyle = membrane;
    ctx.fill(body);
    ctx.stroke(body);
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.inkSoft;
    ctx.beginPath();
    ctx.moveTo(ox - 12, oy + 3);
    ctx.lineTo(ox - 5, oy + 3);
    ctx.lineTo(ox - 2, oy - 10);
    ctx.lineTo(ox + 2, oy + 9);
    ctx.lineTo(ox + 6, oy + 3);
    ctx.lineTo(ox + 12, oy + 3);
    ctx.stroke();
    label(ctx, tr("流口水", "Salivation"), ox, oy + r + 17, { align: "center", weight: 600 });
    if (since < 1.7) drop(ctx, end, oy + 19 + (still ? 0 : 12 * easeInOut(since)), C.membrane);

    const left = 16;
    const right = w - left;
    const thresholdX = left + (right - left) / 3;
    label(ctx, tr(`收到 ${received.toFixed(2)}`, `Received ${received.toFixed(2)}`), left, h - 45, { weight: 600 });
    label(ctx, tr("门槛 1.00", "Threshold 1.00"), right, h - 45, { align: "right" });
    ctx.fillStyle = C.line;
    ctx.fillRect(left, h - 26, right - left, 8);
    ctx.fillStyle = received >= THRESHOLD ? C.ok : C.machine;
    ctx.fillRect(left, h - 26, (right - left) * received / 3, 8);
    ctx.fillStyle = C.ink;
    ctx.fillRect(thresholdX - 1.25, h - 34, 2.5, 23);
    const text = (lastResult ? `${received ? received.toFixed(2) + " · " : ""}${lastResult} · ` : "") +
      tr(`铃声强度 ${wBell.toFixed(2)} · 配对 ${pairings} 次`, `Bell strength ${wBell.toFixed(2)} · Pairings ${pairings}`);
    if (text !== previous) out.textContent = previous = text;
    function dot(x: number, y: number) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = pulse;
      ctx.fillRect(-14, -14, 28, 28);
      ctx.restore();
      ctx.fillStyle = C.energy;
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1.5;
      circle(ctx, x, y, 5.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.card;
      circle(ctx, x - 1.5, y - 1.5, 1.8);
      ctx.fill();
    }
  }

  animate(host, (dt) => {
    if (!spikes.length && !arrivals.length && clock - fired >= 1.7) return;
    tick(dt);
    draw();
  });
  draw();
}

function drop(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 10);
  ctx.bezierCurveTo(x + 7, y - 1, x + 7, y + 7, x, y + 7);
  ctx.bezierCurveTo(x - 7, y + 7, x - 7, y - 1, x, y - 10);
  ctx.fill();
  ctx.fillStyle = C.water;
  circle(ctx, x - 1.6, y - 1.4, 1.5);
  ctx.fill();
}
