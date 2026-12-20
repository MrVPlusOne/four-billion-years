// Hebb's rule, step by step. A neuron that hears a bell and a neuron that
// smells food both connect to a neuron that makes the dog salivate. The food
// connection is innately strong (and already at its ceiling); the bell
// connection starts weak. A zoomed-in panel shows the bell synapse: signal
// molecules from the bell neuron open the first kind of door, and the second
// kind only lets calcium in when signal molecules are bound AND the receiving
// cell's voltage is high enough to push out its magnesium plug. Calcium adds
// another first-kind door, so the bell connection grows only when the bell
// and the firing coincide.

import { C, animate, button, circle, easeInOut, label, mix, NARROW, readout, reducedMotion, row, stage, stepDots, stepText, markRestart } from "./lib";
import { bloom, disc, fill, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

const THRESHOLD = 1;
const FOOD_W = 1.2;
/** No synapse grows past this: the food synapse starts there. */
const CEILING = 1.2;
const BELL_W0 = 0.2;
const LEARN = 0.22;
/** Seconds one ring, feeding or pairing takes to play out. */
const EVENT_S = 3.4;
const MAX_DOORS = 6;

interface Event {
  bell: boolean;
  food: boolean;
}

interface Step {
  title: string;
  text: string;
  events: Event[];
}

const ring = { bell: true, food: false };
const feed = { bell: false, food: true };
const pair = { bell: true, food: true };

/** The bell connection after one event: it grows only if the bell was active and the receiver fired. */
function after(w: number, e: Event): number {
  const fires = (e.bell ? w : 0) + (e.food ? FOOD_W : 0) >= THRESHOLD;
  return e.bell && fires ? Math.min(CEILING, w + LEARN) : w;
}

const doors = (w: number) => Math.min(MAX_DOORS, 1 + Math.round((w - BELL_W0) / LEARN));

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 440, () => draw(), 1.5);
  const ctl = row(host);
  const still = reducedMotion();
  const back = button(ctl, tr("上一步", "Back"), () => show(step - 1, true));
  const next = button(ctl, "", () => show(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const STEPS: Step[] = [
    {
      title: tr("起点", "Starting point"),
      text: tr("左边两个神经元，一个听见铃声放电，一个闻到食物放电，都连到右边管流口水的神经元。线越粗，连接越强：食物这条天生就很强（1.20），铃声这条很弱（0.20）。右边收到的加起来过了门槛 1.00，才会放电。方框里把铃声这个突触放大：上面是铃声神经元的末梢，下面是流口水神经元的膜，膜上有两种门。",
        "On the left, one neuron fires at the sound of a bell and one at the smell of food. Both connect to the neuron on the right that makes the dog salivate. Thicker lines are stronger connections: the food one is strong from birth (1.20), the bell one weak (0.20). The right-hand neuron fires only when what arrives adds up to the threshold, 1.00. The box zooms in on the bell synapse: the end of the bell neuron above, the salivation neuron's membrane below, with two kinds of door in it."),
      events: [],
    },
    {
      title: tr("单独摇铃", "The bell alone"),
      text: tr("铃声神经元放电，末梢放出信号分子，扣在两种门上。第一种门一扣就开，放进一点正电荷，可只有 0.20，没过门槛，右边不放电。第二种门也扣上了，可电压只升了一点，不够把镁离子顶出去，钙进不来。铃声这条连接不变。",
        "The bell neuron fires and its ending releases signal molecules, which latch onto both kinds of door. The first kind opens at once and lets in a little positive charge, but 0.20 is below the threshold, so the right-hand neuron stays quiet. The second kind has its signal too, but the voltage rises only a little, not enough to push the magnesium out, so no calcium gets in. The bell connection stays the same."),
      events: [ring],
    },
    {
      title: tr("单独给食物", "Food alone"),
      text: tr("食物这条送来 1.20，过了门槛，右边整个细胞放电，电压升高，连铃声突触这里第二种门里的镁离子也被顶了出去。可这回铃声神经元没放电，门上没有信号分子，第二种门还是关着，钙照样进不来，铃声这条不变。食物这条按同样的规则本来也会变强，但它天生已经到顶，再也加不上去。",
        "The food connection delivers 1.20, past the threshold: the whole right-hand neuron fires, and its rising voltage pushes the magnesium out of the second kind of door even here, at the bell synapse. But the bell neuron was silent, so no signal molecule sits on that door, it stays shut, and still no calcium gets in. The bell connection stays the same. By the same rule the food connection would grow, but it was born at its ceiling and can't get any stronger."),
      events: [feed],
    },
    {
      title: tr("铃声 + 食物", "Bell and food together"),
      text: tr("这回两样一起来：铃声的信号分子扣在第二种门上，食物又把右边推过了门槛，电压把镁离子顶了出去。两个条件同时满足，第二种门打开，钙离子涌进来。钙让这个突触多装了一扇第一种门：铃声这条从 0.20 变成 0.42。",
        "Now both arrive together. The bell's signal molecules sit on the second kind of door, and the food pushes the right-hand neuron past the threshold, so the voltage pushes the magnesium out. With both conditions met at once, the door opens and calcium pours in. The calcium gets this synapse to install another door of the first kind: the bell connection goes from 0.20 to 0.42."),
      events: [pair],
    },
    {
      title: tr("再一起来三次", "Three more pairings"),
      text: tr("再一起来三次，每次都一样：信号分子在门上，电压又够高，钙进来，多装一扇门。铃声这条一路涨到 1.08，过了门槛。",
        "Three more pairings, the same each time: signal molecules on the door, the voltage high enough, calcium in, one more door. The bell connection climbs to 1.08, past the threshold."),
      events: [pair, pair, pair],
    },
    {
      title: tr("现在单独摇铃", "Now the bell alone"),
      text: tr("现在单独摇铃：多出来的门一起打开，送来 1.08，过了门槛，右边放电，口水流了出来。巴甫洛夫的狗一听铃声就流口水，这是一种简化的解释。这一次铃声和放电又碰在一起，所以它还会再涨一点，直到到顶。",
        "Now ring the bell alone. All the extra doors open, 1.08 arrives, past the threshold: the right-hand neuron fires and the dog salivates. That is a stripped-down explanation for Pavlov's dogs. And since the bell and the firing coincided again, the connection grows a little more, up to its ceiling."),
      events: [ring],
    },
  ];
  // The bell connection at the start of each step.
  const startW: number[] = [];
  let w0 = BELL_W0;
  for (const st of STEPS) {
    startW.push(w0);
    for (const e of st.events) w0 = after(w0, e);
  }

  let step = 0;
  let clock = 0;
  let last = "";

  function show(i: number, jump = false) {
    step = i;
    const n = STEPS[i].events.length;
    clock = still || jump ? n * EVENT_S : 0;
    back.disabled = i === 0;
    next.textContent = i === STEPS.length - 1 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, i === STEPS.length - 1);
    draw();
  }

  /** The event now playing, how far through it is, and the bell weight before it. */
  function now() {
    const events = STEPS[step].events;
    let w = startW[step];
    if (!events.length) return { e: null as Event | null, p: 1, w, next: w };
    const k = Math.min(events.length - 1, Math.floor(clock / EVENT_S));
    for (let j = 0; j < k; j++) w = after(w, events[j]);
    const p = Math.min(1, clock / EVENT_S - k);
    return { e: events[k], p, w, next: after(w, events[k]) };
  }

  const bellShape = new Path2D("M-12 7Q-8 3 -8 -4Q-8 -12 0 -12Q8 -12 8 -4Q8 3 12 7Z");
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
    const narrow = w < NARROW;
    const { e, p, w: wBefore, next: wAfter } = now();
    const bellOn = !!e?.bell;
    const foodOn = !!e?.food;
    const received = (bellOn ? wBefore : 0) + (foodOn ? FOOD_W : 0);
    const fires = !!e && received >= THRESHOLD;
    const grows = fires && bellOn && wAfter > wBefore;
    const E = (a: number, d: number) => easeInOut((p - a) / d);
    // Timeline of one event: travel, arrive and add up, fire, calcium, a new door.
    const travel = Math.min(1, p / 0.3);
    const arrived = E(0.28, 0.1);
    const fire = fires ? E(0.45, 0.08) : 0;
    const calcium = grows ? E(0.58, 0.16) : 0;
    const grow = grows ? E(0.74, 0.18) : 0;
    const wBell = wBefore + (wAfter - wBefore) * grow;

    label(ctx, STEPS[step].title, 13, 18, { weight: 600, size: 14 });
    stepDots(ctx, step + 1, STEPS.length, w - 50, 18);

    // Areas: the three neurons, the zoomed synapse, and the sum bar.
    const barH = 46;
    const areaW = narrow ? w : w * 0.58;
    const areaH = narrow ? (h - barH) * 0.46 : h - barH;
    const top = 30;
    const box = narrow
      ? { x: 12, y: top + areaH, w: w - 24, h: h - barH - areaH - top + 4 }
      : { x: areaW + 6, y: top + 8, w: w - areaW - 18, h: h - barH - top - 14 };

    // ---- the three neurons ----
    const r = Math.min(26, areaW * 0.07);
    const x = areaW * 0.16;
    const ox = areaW * 0.74;
    const oy = top + (areaH - top) * 0.5 + 6;
    const end = areaW - 14;
    for (const source of ["bell", "food"] as const) {
      const sound = source === "bell";
      const sign = sound ? -1 : 1;
      const y = oy + sign * (areaH - top) * 0.3;
      const color = sound ? C.membrane : C.ok;
      const wt = sound ? wBell : FOOD_W;
      const x1 = x + r;
      const x2 = ox - r - 8;
      const y2 = oy + sign * r * 0.55;
      const mid = (x1 + x2) / 2;
      ctx.strokeStyle = sound ? bellInk : foodInk;
      ctx.lineWidth = 1.5 + wt * 5;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.bezierCurveTo(mid, y, mid, y2, x2, y2);
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.35 + wt * 5;
      ctx.stroke();
      ctx.fillStyle = color;
      circle(ctx, x2, y2, 3.5 + 3 * wt);
      ctx.fill();
      label(ctx, wt.toFixed(2), mid, (y + y2) / 2 + sign * 20, { size: 14, weight: 600, align: "center" });
      if (sound && grow > 0 && grow < 1) {
        ctx.strokeStyle = C.energy;
        ctx.lineWidth = 3;
        circle(ctx, x2, y2, 10 + 3 * wt);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(r / 22, r / 22);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9;
      ctx.stroke(dendrites);
      line(ctx, twigs, color, 1.05);
      ctx.drawImage(somas[sound ? 0 : 1], -32, -30, 64, 60);
      ctx.fillStyle = color;
      if (sound) {
        ctx.fill(bellShape);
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
      label(ctx, sound ? tr("铃声", "Bell") : tr("食物", "Food"), x, y + r + 13, { align: "center", weight: 600 });
      const on = sound ? bellOn : foodOn;
      if (on && !still && travel < 1) {
        const t = travel;
        const u = 1 - t;
        dot(u ** 3 * x1 + 3 * u * t * mid + t ** 3 * x2, y + (y2 - y) * t * t * (3 - 2 * t));
      }
    }
    ctx.strokeStyle = C.proton;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ox + r, oy);
    ctx.lineTo(end, oy);
    ctx.stroke();
    if (fires && !still && p > 0.45 && p < 0.75) dot(ox + r + (end - ox - r) * (p - 0.45) / 0.3, oy);
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(r / 22, r / 22);
    ctx.drawImage(somas[fire > 0.2 ? 3 : 2], -32, -30, 64, 60);
    ctx.restore();
    label(ctx, tr("流口水", "Salivation"), ox, oy + r + 15, { align: "center", weight: 600 });
    if (fires && p > 0.6) drop(ctx, end, oy + 18 + (still ? 0 : 10 * E(0.6, 0.3)), C.membrane);

    drawSynapse(ctx, box, { bellOn, arrived, fire, calcium, doorsNow: doors(wBefore), grow });

    // ---- the sum against the threshold ----
    const left = 16;
    const right = w - left;
    const shown = e ? received * arrived : 0;
    const bx = (v: number) => left + (right - left) * v / 2.4;
    label(ctx, tr(`收到 ${shown.toFixed(2)}`, `Received ${shown.toFixed(2)}`), left, h - 36, { weight: 600 });
    label(ctx, tr("门槛 1.00", "Threshold 1.00"), bx(THRESHOLD) + 6, h - 36);
    ctx.fillStyle = C.line;
    ctx.fillRect(left, h - 22, right - left, 8);
    ctx.fillStyle = shown >= THRESHOLD ? C.ok : C.machine;
    ctx.fillRect(left, h - 22, bx(shown) - left, 8);
    ctx.fillStyle = C.ink;
    ctx.fillRect(bx(THRESHOLD) - 1.25, h - 29, 2.5, 22);

    const text = `${stepText(step + 1, STEPS.length)} · ${STEPS[step].text}`;
    if (text !== last) out.textContent = last = text;

    function dot(px: number, py: number) {
      ctx.fillStyle = C.paper;
      circle(ctx, px, py, 7.5);
      ctx.fill();
      ctx.drawImage(pulse, px - 6, py - 6, 12, 12);
    }
  }

  interface SynapseState {
    bellOn: boolean;
    /** Signal molecules have arrived on the doors (0 to 1). */
    arrived: number;
    /** The receiving cell's voltage is up (0 to 1). */
    fire: number;
    calcium: number;
    doorsNow: number;
    /** A new first-kind door sliding in (0 to 1). */
    grow: number;
  }

  /** The bell synapse, enlarged: the bell neuron's ending above, the receiving membrane below. */
  function drawSynapse(ctx: CanvasRenderingContext2D, b: { x: number; y: number; w: number; h: number }, st: SynapseState) {
    ctx.save();
    ctx.fillStyle = mix(C.paper, C.water, 0.6);
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();
    label(ctx, tr("放大：铃声这个突触", "Zoom: the bell synapse"), b.x + 10, b.y + 14, { size: 12, weight: 600, halo: false });
    // The bell neuron's ending.
    const cx = b.x + b.w / 2;
    const tTop = b.y + 28;
    const tBot = b.y + b.h * 0.44;
    const term = new Path2D();
    term.moveTo(cx - b.w * 0.12, tTop);
    term.lineTo(cx - b.w * 0.12, tBot - 22);
    term.quadraticCurveTo(cx - b.w * 0.4, tBot - 18, cx - b.w * 0.4, tBot - 6);
    term.lineTo(cx + b.w * 0.4, tBot - 6);
    term.quadraticCurveTo(cx + b.w * 0.4, tBot - 18, cx + b.w * 0.12, tBot - 22);
    term.lineTo(cx + b.w * 0.12, tTop);
    fill(ctx, term, mix(C.membrane, C.paper, 0.8));
    line(ctx, term, C.membrane, 1.5);
    label(ctx, tr("铃声神经元的末梢", "End of the bell neuron"), cx, tBot - 14, { size: 11, align: "center", halo: false, color: bellInk });

    // The receiving membrane, warmer when the cell is firing.
    const my = b.y + b.h * 0.6;
    ctx.fillStyle = mix(mix(C.paper, C.proton, 0.08), C.energy, 0.35 * st.fire);
    ctx.fillRect(b.x + 1, my, b.w - 2, b.y + b.h - my - 1);
    ctx.strokeStyle = C.proton;
    ctx.lineWidth = 2.5;
    for (const dy of [-5, 5]) {
      ctx.beginPath();
      ctx.moveTo(b.x + 1, my + dy);
      ctx.lineTo(b.x + b.w - 1, my + dy);
      ctx.stroke();
    }
    label(ctx, tr("流口水神经元", "Salivation neuron"), cx, b.y + b.h - 12, { size: 11, align: "center", halo: false, color: mix(C.proton, C.ink, 0.3) });

    // Doors of the first kind on the left, the second kind on the right.
    // The doors are what each step is about, so they grow with the box.
    const z = Math.max(1, Math.min(1.5, b.h / 160));
    const big = (x: number, y: number, open: number, edge: string, half?: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(z, z);
      door(ctx, 0, 0, open, edge, half);
      ctx.restore();
    };
    const slot = Math.min(22 * z, (b.w * 0.62) / MAX_DOORS);
    const first = b.x + b.w * 0.08;
    const nmdaX = b.x + b.w * 0.84;
    const bound = st.bellOn ? st.arrived : 0;
    for (let i = 0; i < MAX_DOORS; i++) {
      const isNew = i === st.doorsNow;
      if (i > st.doorsNow || (isNew && st.grow <= 0)) break;
      const dx = first + (i + 0.5) * slot;
      ctx.globalAlpha = isNew ? st.grow : 1;
      const yy = isNew ? my + (1 - st.grow) * 18 : my;
      big(dx, yy, isNew ? 0 : bound, C.machine);
      // Positive charge passes an open first-kind door.
      if (!isNew && bound > 0.5 && st.fire < 0.9) {
        ctx.globalAlpha = bound;
        label(ctx, "+", dx, my + 12 * z + 2 + (bound - 0.5) * 8, { size: 13, weight: 700, align: "center", color: C.proton, halo: false });
      }
      ctx.globalAlpha = 1;
    }
    label(ctx, tr("第一种门", "First kind"), first + slot * 1.5, my + 12 * z + 12, { size: 12, align: "center", halo: false });
    big(nmdaX, my, st.bellOn && st.calcium > 0 ? 1 : 0.2, C.inkSoft, 7);
    label(ctx, tr("第二种门", "Second kind"), nmdaX, my + 12 * z + 12, { size: 12, align: "center", halo: false });

    // Magnesium plug: pushed up and out when the voltage rises.
    const mgY = my - 1 - st.fire * 24 * z;
    ctx.globalAlpha = 1 - st.fire * 0.4;
    ctx.fillStyle = C.muted;
    circle(ctx, nmdaX, mgY, 4.5 * z);
    ctx.fill();
    label(ctx, tr("镁", "Mg"), nmdaX + 4 + 4 * z, mgY - 5 * z - 8, { size: 12, weight: 600, color: C.inkSoft });
    ctx.globalAlpha = 1;

    // Signal molecules fall from the ending onto every door.
    if (st.bellOn && st.arrived > 0) {
      ctx.fillStyle = C.energy;
      const targets = [...Array.from({ length: st.doorsNow }, (_, i) => first + (i + 0.5) * slot), nmdaX];
      for (const tx of targets) {
        const yy = tBot - 4 + (my - 10 * z - 2 - (tBot - 4)) * st.arrived;
        circle(ctx, tx, yy, 3 * z);
        ctx.fill();
      }
    }
    // Calcium pours in only through the second kind of door.
    if (st.calcium > 0) {
      for (let j = 0; j < 3; j++) {
        const q = Math.max(0, Math.min(1, st.calcium * 1.5 - j * 0.25));
        if (!q) continue;
        ctx.fillStyle = C.ink;
        circle(ctx, nmdaX + (j - 1) * 5 * z - Math.max(0, q - 0.5) * 36 * z, my - 14 * z + Math.min(q, 0.5) * 50 * z, 2.6 * z);
        ctx.fill();
      }
      label(ctx, tr("钙", "Ca"), nmdaX - 14 - 8 * z, my - 16 * z, { size: 12, weight: 600, align: "right" });
    }
    ctx.restore();
  }

  animate(host, (dt) => {
    const total = STEPS[step].events.length * EVENT_S;
    if (still || clock >= total) return;
    clock = Math.min(total, clock + dt);
    draw();
  });
  show(0);
}

/** A door in the membrane: two protein halves that part when it opens. */
function door(ctx: CanvasRenderingContext2D, x: number, y: number, open: number, edge: string, half = 5): void {
  const g = 1.2 + open * 3;
  ctx.fillStyle = C.paper;
  ctx.fillRect(x - g - half, y - 7, 2 * (g + half), 14);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.roundRect(side < 0 ? x - g - half : x + g, y - 10, half, 20, 2);
    ctx.fillStyle = C.machine;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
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
