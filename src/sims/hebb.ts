// Hebb's rule in three neurons. A neuron that hears a bell and a neuron that
// smells food both connect to a neuron that makes you salivate. The food
// connection is strong from the start; the bell connection is weak. The
// salivation neuron fires when what arrives at once adds up past a threshold,
// and every time it fires, any connection that has just helped is
// strengthened. Ring the bell with the food a few times and the bell alone
// is enough.

import { C, animate, button, circle, easeInOut, label, mix, reducedMotion, readout, row, stage } from "./lib";
import { bloom, disc, fill, grain, line, plate } from "./illustration";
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

  const bell = new Path2D("M-12 7Q-8 3 -8 -4Q-8 -12 0 -12Q8 -12 8 -4Q8 3 12 7Z");
  const bowl = new Path2D("M-14 -3H14Q12 10 0 10Q-12 10 -14 -3Z");
  const fluting = new Path2D("M-8 4H8M-6 1Q-4 -3 -4 -7");
  const bands = new Path2D("M-11 0H11M-9 3H9");
  const pulse = disc(C.energy);
  const bellInk = mix(C.membrane, C.ink, 0.32);
  const foodInk = mix(C.ok, C.ink, 0.32);
  const somas = [C.membrane, C.ok, C.proton, C.energy].map((colour, i) => plate(64, 60, c => {
    c.translate(32, 30);
    const body = new Path2D("M-22 -7Q-23 -12 -16 -14Q-6 -18 -6 -24C3 -17 12 -24 17 -10Q19 -4 28 0Q18 3 16 13C9 25 -5 20 -13 18Q-19 15 -25 16Q-20 11 -22 -7Z");
    const edge = i === 3 ? C.proton : colour;
    fill(c, body, i === 3 ? C.energy : mix(colour, C.paper, 0.83));
    c.save();
    c.clip(body);
    bloom(c, -15, 11, 25, 9, edge, 0.34, 5);
    bloom(c, 15, -6, 12, 21, edge, 0.32, 11);
    bloom(c, 0, -6, 14, 19, C.paper, 0.46, 8);
    grain(c, body, 0.44);
    c.restore();
    line(c, body, mix(edge, C.ink, 0.28), 1.5);
    line(c, "M-19 10Q-14 17 1 18M-17 8Q-11 15 -1 15M9 -16Q16 -13 18 -3", edge, 0.8);
  }));
  const dendrites = new Path2D("M-18 -7Q-29 -7 -34 -19L-41 -23M-16 9Q-31 10 -34 20L-41 21M-5 -18Q-9 -27 -4 -33");
  const twigs = new Path2D("M-34 -19Q-30 -22 -31 -30M-31 -25L-36 -30M-25 -11Q-34 -6 -41 -8M-33 -8L-37 -2M-32 16L-41 10L-44 5M-38 12L-44 13M-33 18L-30 24L-33 29M-7 -27L-14 -33L-20 -32M-5 -30L2 -34");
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
      ctx.strokeStyle = sound ? bellInk : foodInk;
      ctx.lineWidth = 1.5 + wt * 5.5;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.bezierCurveTo(mid, y, mid, y2, x2, y2);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.35 + wt * 5.5;
      ctx.stroke();
      ctx.fillStyle = color;
      circle(ctx, x2, y2, 3.5 + 3 * wt);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = sound ? bellInk : foodInk;
      ctx.stroke();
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
      ctx.lineWidth = 1.9;
      ctx.stroke(dendrites);
      line(ctx, twigs, color, 1.05);
      ctx.drawImage(somas[sound ? 0 : 1], -32, -30, 64, 60);
      ctx.fillStyle = color;
      if (sound) {
        ctx.fill(bell);
        line(ctx, fluting, C.water, 0.85);
        circle(ctx, 0, 10, 2.5);
        ctx.fill();
      } else {
        ctx.fill(bowl);
        line(ctx, bands, C.paper, 0.85);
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
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(r / 22, r / 22);
    ctx.drawImage(somas[since < 0.65 ? 3 : 2], -32, -30, 64, 60);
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
      ctx.fillStyle = C.paper;
      circle(ctx, x, y, 7.5);
      ctx.fill();
      ctx.drawImage(pulse, x - 6, y - 6, 12, 12);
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
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 1;
  ctx.stroke();
}
