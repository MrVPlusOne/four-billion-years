// Hebb's rule in three neurons. A neuron that hears a bell and a neuron that
// smells food both connect to a neuron that makes you salivate. The food
// connection is strong from the start; the bell connection is weak. The
// salivation neuron fires when what arrives at once adds up past a threshold,
// and every time it fires, any connection that has just helped is
// strengthened. Ring the bell with the food a few times and the bell alone
// is enough.

import { FONT, NARROW, animate, button, css, readout, row, stage } from "./lib";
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
  const s = stage(host, 0.46, 340, () => draw(), 0.95);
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
  let lastResult = "";

  const reset = () => {
    wBell = BELL_W0;
    pairings = 0;
    spikes = [];
    arrivals = [];
    lastResult = "";
  };
  const send = (from: ("bell" | "food")[]) => {
    for (const f of from) spikes.push({ from: f, t: 0 });
    if (from.length === 2) pairings++;
  };

  function layout() {
    const { w, h } = s;
    const narrow = w < NARROW;
    const r = narrow ? 30 : 34;
    return {
      narrow,
      r,
      bell: { x: narrow ? w * 0.2 : w * 0.16, y: h * 0.26 },
      food: { x: narrow ? w * 0.2 : w * 0.16, y: h * 0.74 },
      out: { x: narrow ? w * 0.68 : w * 0.6, y: h * 0.5 },
    };
  }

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
      if (total >= THRESHOLD) {
        fired = clock;
        spikes.push({ from: "out", t: 0 });
        if (bell && wBell < 1.6) {
          wBell = Math.min(1.6, wBell + LEARN);
          grew = clock;
        }
        lastResult = tr(`收到 ${total.toFixed(2)}，过了门槛：放电，流口水`, `received ${total.toFixed(2)}, over the threshold: it fires, you salivate`);
      } else lastResult = tr(`收到 ${total.toFixed(2)}，没过门槛 ${THRESHOLD.toFixed(2)}：不理`, `received ${total.toFixed(2)}, under the threshold of ${THRESHOLD.toFixed(2)}: nothing`);
      arrivals = [];
    }
  }

  function draw() {
    const { ctx, w, h } = s;
    const L = layout();
    ctx.clearRect(0, 0, w, h);
    const synapse = (from: { x: number; y: number }) => {
      const dx = L.out.x - from.x;
      const dy = L.out.y - from.y;
      const d = Math.hypot(dx, dy);
      return { x: L.out.x - (dx / d) * (L.r + 10), y: L.out.y - (dy / d) * (L.r + 10) };
    };
    const wires: ["bell" | "food", number][] = [
      ["bell", wBell],
      ["food", FOOD_W],
    ];
    for (const [name, wt] of wires) {
      const a = L[name];
      const b = synapse(a);
      ctx.strokeStyle = name === "bell" ? css("--blue") : css("--green");
      ctx.lineWidth = 1.5 + wt * 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a.x + L.r * 0.8, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      const glow = name === "bell" && clock - grew < 0.8 ? 1 - (clock - grew) / 0.8 : 0;
      ctx.fillStyle = name === "bell" ? css("--blue") : css("--green");
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4 + wt * 5, 0, Math.PI * 2);
      ctx.fill();
      if (glow > 0) {
        ctx.strokeStyle = `rgba(217,165,32,${glow})`;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.font = `12px ${FONT}`;
      ctx.fillStyle = css("--ink-soft");
      ctx.textAlign = "center";
      // The label sits on the wire, on a small card so the wire doesn't cut through it.
      const text = tr(`强度 ${wt.toFixed(2)}`, `strength ${wt.toFixed(2)}`);
      const lx = a.x + (b.x - a.x) * 0.45;
      const ly = a.y + (b.y - a.y) * 0.45;
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = css("--card");
      ctx.fillRect(lx - tw / 2 - 4, ly - 9, tw + 8, 18);
      ctx.fillStyle = css("--ink-soft");
      ctx.textBaseline = "middle";
      ctx.fillText(text, lx, ly);
      ctx.textBaseline = "alphabetic";
    }
    // The output's own axon, towards the salivary gland.
    const ex = Math.min(w - 20, L.out.x + L.r + (L.narrow ? 60 : 120));
    ctx.strokeStyle = css("--accent");
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(L.out.x + L.r, L.out.y);
    ctx.lineTo(ex, L.out.y);
    ctx.stroke();
    const sinceFire = clock - fired;
    if (sinceFire < 1.6) {
      ctx.globalAlpha = Math.min(1, (1.6 - sinceFire) * 1.5);
      drop(ctx, ex, L.out.y + 18 + Math.min(1, sinceFire) * 10, css("--blue"));
      ctx.globalAlpha = 1;
    }
    // Spikes on their way.
    for (const sp of spikes) {
      let x: number;
      let y: number;
      if (sp.from === "out") {
        const k = Math.min(1, sp.t);
        x = L.out.x + L.r + (ex - L.out.x - L.r) * k;
        y = L.out.y;
      } else {
        const a = L[sp.from];
        const b = synapse(a);
        x = a.x + L.r * 0.8 + (b.x - a.x - L.r * 0.8) * sp.t;
        y = a.y + (b.y - a.y) * sp.t;
      }
      ctx.fillStyle = css("--gold");
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    // The three neurons.
    const neuron = (p: { x: number; y: number }, label: string, color: string, lit: number) => {
      ctx.fillStyle = lit > 0 ? `rgba(217,165,32,${0.25 + 0.6 * lit})` : css("--card");
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, L.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = css("--ink");
      ctx.font = `13px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, p.x, p.y);
      ctx.textBaseline = "alphabetic";
    };
    const startLit = (name: "bell" | "food") => {
      const sp = spikes.find((x) => x.from === name);
      return sp && sp.t < 0.25 ? 1 - sp.t * 4 : 0;
    };
    neuron(L.bell, tr("铃声", "bell"), css("--blue"), startLit("bell"));
    neuron(L.food, tr("食物", "food"), css("--green"), startLit("food"));
    neuron(L.out, tr("流口水", "drool"), css("--accent"), sinceFire < 0.5 ? 1 - sinceFire * 2 : 0);
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "center";
    ctx.fillText(tr(`门槛 ${THRESHOLD.toFixed(2)}`, `threshold ${THRESHOLD.toFixed(2)}`), L.out.x, L.out.y + L.r + 18);
    out.innerHTML =
      (lastResult ? `${lastResult} · ` : "") +
      tr(
        `铃声这条连接：<b>${wBell.toFixed(2)}</b> · 铃声和食物一起来过 <b>${pairings}</b> 次`,
        `bell connection: <b>${wBell.toFixed(2)}</b> · bell and food together <b>${pairings}</b> times`,
      );
  }

  animate(host, (dt) => {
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
}
