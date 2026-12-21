// Helpers and free riders, drawn. In open water (episode 1) the free riders
// win and everyone ends up slower; with membranes (episode 2) the helpers
// survive, because a helper's catalyst stays with its own relatives. In slow
// motion each bubble shows how fast it grows (its colour: how much catalyst)
// and how close it is to splitting (the arc round it); a split sends a
// daughter flying to burst another bubble.

import { C, NARROW, animate, button, easeInOut, label, legend, mix, playButton, readout, row, segmented, stage } from "./lib";
import { populationHistory, populationShare } from "./population-history";
import { vesicleRim } from "./molecular-art";
import { disc, plate } from "./illustration";
import { pondWater } from "./pond-art";
import { tr } from "../i18n";
import { BAGS, FreeRiderWorld, Kind, SOUP_SIZE, Split, bagStep, generation, helperShare, makeFreeRider, meanRate, totalHelperShare, SPLIT_AT } from "./freerider-model";

const GREEN = C.ok;
const RED = C.selfish;
// Keep the orange progress arc distinct from the square free riders inside.
const SPLIT_ARC = mix(C.selfish, C.energy, 0.5);
/** Copying events per second among the bubbles, in slow motion and fast. */
const SLOW_EVENTS = 25;
const FAST_EVENTS = 300;

interface Flight extends Split {
  t: number;
  /** The daughter's members, drawn on the way. */
  members: Kind[];
}

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.74, 550, draw, 1.43);
  const water = pondWater();
  const helper = disc(GREEN);
  const rider = plate(12, 12, c => {
    c.fillStyle = RED;
    c.fillRect(0.5, 0.5, 11, 11);
    c.strokeStyle = mix(RED, C.ink, 0.54);
    c.strokeRect(0.5, 0.5, 11, 11);
  });
  const rim = vesicleRim();
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, "↺", () => reset()).setAttribute("aria-label", tr("重来", "Restart"));
  const locked = opts.membrane === "locked";
  let bags = false;
  let slow = true;
  if (!locked)
    segmented(ctl, "", [
      { label: tr("慢放", "Slow"), value: true },
      { label: tr("快进", "Fast"), value: false },
    ], true, (v) => (slow = v));
  if (locked) {
    const b = button(ctl, tr("🔒 加一层膜 · 下一集", "🔒 Add a membrane next episode"), () => {});
    b.disabled = true;
  } else
    segmented(ctl, "", [
      { label: tr("敞开的水", "Open water"), value: false },
      { label: tr("装进小泡", "In little bubbles"), value: true },
    ], false, (v) => {
      bags = v;
      reset();
    });
  const out = readout(host);

  let w: FreeRiderWorld = makeFreeRider(false);
  let shareHist: number[] = [];
  let rateHist: number[] = [];
  let flights: Flight[] = [];
  /** When each slot last received a daughter, for a short highlight. */
  const landed = new Array<number>(BAGS).fill(-9);
  let richSplits = 0;
  let poorSplits = 0;
  // Jitter one dot in each of 16 × 15 slots so that no neighbour hides a replacement.
  const px = new Float64Array(SOUP_SIZE);
  const py = new Float64Array(SOUP_SIZE);
  const reset = () => {
    w = makeFreeRider(bags);
    shareHist = [totalHelperShare(w)];
    rateHist = [meanRate(w)];
    flights = [];
    landed.fill(-9);
    acc = 0;
    richSplits = 0;
    poorSplits = 0;
    for (let i = 0; i < SOUP_SIZE; i++) {
      px[i] = ((i % 16) + 0.24 + Math.random() * 0.52) / 16;
      py[i] = (Math.floor(i / 16) + 0.24 + Math.random() * 0.52) / 15;
    }
    draw();
  };

  const record = () => {
    shareHist.push(totalHelperShare(w));
    rateHist.push(meanRate(w));
    if (shareHist.length > 300) {
      shareHist.shift();
      rateHist.shift();
    }
  };

  /** One copying event among the bubbles; a split launches a daughter towards the bubble it will replace. */
  const bubbleEvent = () => {
    const gen = w.generation;
    const sp = bagStep(w);
    if (gen !== w.generation) record();
    if (!sp) return;
    const parent = w.cells.find((c) => c.slot === sp.parent)!;
    const daughter = w.cells.find((c) => c.slot === sp.victim)!;
    // Reunite both halves to count the original bubble, before random partition.
    if (helperShare(parent.members.concat(daughter.members)) >= 0.5) richSplits++;
    else poorSplits++;
    flights.push({ ...sp, t: 0, members: daughter.members.slice() });
  };

  let clock = 0;
  let last = "";
  const key = [
    { color: GREEN, stamp: helper, label: tr("帮手", "Helpers") },
    { color: RED, label: tr("搭便车者", "Free riders"), stamp: rider },
  ];
  function draw() {
    const { ctx, w: W, h: H } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, W, H);
    // Wide screens: pond on the left, charts on the right. Narrow: pond on top, charts side by side below.
    const narrow = W < NARROW;
    const chartW = Math.min(260, W * 0.35);
    const top = 32;
    const pond = narrow ? { x: 0, y: top, w: W, h: H - 167 } : { x: 0, y: top, w: W - chartW - 24, h: H - 44 };
    legend(ctx, key, 12, 16, W - 24);
    const f = totalHelperShare(w);
    if (!w.bags) drawSoup(ctx, pond, f);
    else drawBags(ctx, pond);
    const x = W - chartW;
    const shareBox = narrow ? { x: 40, y: H - 95, w: W / 2 - 53, h: 64 } : { x: x + 19, y: 55, w: chartW - 38, h: H / 2 - 92 };
    const rateBox = narrow ? { x: W / 2 + 31, y: H - 95, w: W / 2 - 47, h: 64 } : { ...shareBox, y: H / 2 + 42 };
    populationHistory(ctx, shareBox, shareHist, w.generation, tr("帮手占比", "Helper share"), GREEN);
    populationHistory(ctx, rateBox, rateHist, w.generation, tr("平均复制速度", "Mean speed"), C.machine, 4);
    const size = w.bags ? w.cells.reduce((n, bag) => n + bag.members.length, 0) : w.soup.length;
    const share = populationShare(f, size);
    const rate = meanRate(w).toFixed(2);
    const summary =
      tr(
        `第 <b>${w.generation}</b> 代 · 帮手占 <b>${share}</b> · 平均复制速度 <b>${rate}</b> 倍`,
        `Generation <b>${w.generation}</b> · helpers <b>${share}</b> · average copying speed <b>${rate}×</b>`,
      ) +
      (w.bags
        ? tr(
            `<br>分裂了多少次：帮手多的泡 <b>${richSplits}</b> 次，搭便车的多的泡 <b>${poorSplits}</b> 次`,
            `<br>Splits so far: bubbles mostly helpers <b>${richSplits}</b>, bubbles mostly free riders <b>${poorSplits}</b>`,
          )
        : "");
    if (summary !== last) out.innerHTML = last = summary;
  }

  function drawSoup(ctx: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, f: number) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.clip();
    ctx.drawImage(water, r.x, r.y, r.w, r.h);
    ctx.globalAlpha = 0.04 + 0.2 * f;
    ctx.fillStyle = C.ok;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    const level = f > 0.66 ? 0 : f > 0.33 ? 1 : f > 0 ? 2 : 3;
    label(ctx, tr(`水里的催化剂 · ${["很浓", "变淡了", "几乎没了", "没有了"][level]}`,
      `Catalyst · ${["plentiful", "thinning", "almost gone", "none"][level]}`), r.x + 12, r.y + 18, { weight: 600, halo: false });
    for (let i = 0; i < SOUP_SIZE; i++) {
      dot(ctx, r.x + 10 + px[i] * (r.w - 20), r.y + 36 + py[i] * (r.h - 48), w.soup[i]);
    }
  }

  function drawBags(ctx: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }) {
    const cols = r.w / r.h > 1.05 ? 6 : 5;
    const rows = Math.ceil(BAGS / cols);
    const cw = (r.w - 12) / cols;
    const ch = (r.h - 48) / rows;
    const maxR = Math.min(cw, ch) / 2 - 6;
    const centre = (slot: number): [number, number] => [r.x + 6 + (slot % cols + 0.5) * cw, r.y + 44 + (Math.floor(slot / cols) + 0.5) * ch];
    const radius = (n: number) => maxR * Math.sqrt(0.32 + (0.68 * n) / SPLIT_AT);
    label(ctx, tr("越绿，催化剂越浓", "Greener means more catalyst"), 12, r.y + 9, { halo: false });
    label(ctx, tr("橙弧满一圈就分裂", "A full orange ring marks a split"), 12, r.y + 27, { halo: false });
    ctx.drawImage(water, r.x, r.y + 40, r.w, r.h - 40);
    ctx.lineCap = "round";
    const incoming = new Map(flights.map((f) => [f.victim, f]));
    for (const bag of w.cells) {
      const [cx, cy] = centre(bag.slot);
      const f = incoming.get(bag.slot);
      if (f) {
        drawBurst(ctx, cx, cy, radius(f.lost.length), f.lost, f.t);
        continue;
      }
      const n = bag.members.length;
      const rad = radius(n);
      const fh = helperShare(bag.members);
      drawBubble(ctx, cx, cy, rad, bag.members, fh, bag.slot);
      // How close to splitting.
      ctx.strokeStyle = SPLIT_ARC;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 3.5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n) / SPLIT_AT);
      ctx.stroke();
      const since = clock - landed[bag.slot];
      if (since < 0.6) {
        ctx.strokeStyle = C.ok;
        ctx.globalAlpha = 1 - since / 0.6;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 10 * since, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    // Daughters on their way: small bubbles flying from the parent to the bubble they replace.
    for (const f of flights) {
      const [ax, ay] = centre(f.parent);
      const [bx, by] = centre(f.victim);
      const k = easeInOut(f.t);
      if (slow) {
        ctx.strokeStyle = C.machine;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 22, bx, by);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const x = ax + (bx - ax) * k;
      const y = ay + (by - ay) * k - 44 * k * (1 - k);
      // The daughter narrows along its line of travel before rounding out.
      const stretch = 1 + 0.28 * Math.sin(Math.PI * k);
      ctx.save();
      ctx.translate(x, y);
      const direction = Math.atan2(by - ay, bx - ax);
      ctx.rotate(direction);
      ctx.scale(stretch, 1 / stretch);
      ctx.rotate(-direction);
      drawBubble(ctx, 0, 0, radius(f.members.length) * (0.78 + 0.22 * k), f.members, helperShare(f.members), f.victim);
      ctx.restore();
    }
  }

  function drawBubble(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad: number, members: Kind[], fh: number, seed: number) {
    ctx.fillStyle = mix(C.paper, C.ok, 0.48 * fh * fh);
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    rim(ctx, cx, cy, 2 * rad);
    const n = members.length;
    members.forEach((k, i) => {
      // Keep the members still so that a new arrival is easy to spot.
      const a = i * 2.39996 + seed;
      const d = rad * 0.72 * Math.sqrt((i + 0.5) / Math.max(n, 1));
      dot(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, k, Math.min(3.6, rad * 0.17));
    });
  }

  /** A bubble being washed away: it fades, shrinks and bursts while the daughter flies in. */
  function drawBurst(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad: number, lost: Kind[], t: number) {
    ctx.globalAlpha = Math.max(0, 1 - t);
    drawBubble(ctx, cx, cy, rad * (1 - 0.4 * t), lost, helperShare(lost), 0);
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 2;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const r0 = rad * (0.9 + t * 0.6);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * (r0 + 6), cy + Math.sin(a) * (r0 + 6));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function dot(ctx: CanvasRenderingContext2D, x: number, y: number, k: Kind, radius = 3.5) {
    const r = k ? radius * 1.1 : radius;
    ctx.drawImage(k ? helper : rider, x - r, y - r, r * 2, r * 2);
  }

  let acc = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    clock += dt;
    const flightTime = slow ? 0.9 : 0.25;
    for (const f of flights) {
      f.t += dt / flightTime;
      if (f.t >= 1) landed[f.victim] = clock;
    }
    flights = flights.filter((f) => f.t < 1);
    acc += dt;
    if (w.bags) {
      const every = 1 / (slow ? SLOW_EVENTS : FAST_EVENTS);
      while (acc > every) {
        acc -= every;
        bubbleEvent();
      }
    } else {
      if (acc <= (slow ? 0.2 : 0.07)) return;
      while (acc > (slow ? 0.2 : 0.07)) {
        acc -= slow ? 0.2 : 0.07;
        generation(w);
        record();
      }
    }
    draw();
  });
  reset();
}
