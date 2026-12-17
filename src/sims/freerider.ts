// Helpers and free riders, drawn. In open water (episode 1) the free riders
// win and everyone ends up slower; with membranes (episode 2) the helpers
// survive, because a helper's catalyst stays with its own relatives. In slow
// motion each bubble shows how fast it grows (its colour: how much catalyst)
// and how close it is to splitting (the arc round it); a split sends a
// daughter flying to burst another bubble.

import { FONT, NARROW, animate, button, css, lineChart, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { BAGS, FreeRiderWorld, Kind, SOUP_SIZE, Split, bagStep, generation, helperShare, makeFreeRider, meanRate, totalHelperShare, SPLIT_AT } from "./freerider-model";

const GREEN = "#3d8b5a";
const RED = "#c2562b";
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
  const s = stage(host, 0.62, 560, () => draw(), 1.25);
  const ctl = row(host);
  const play = playButton(ctl);
  const locked = opts.membrane === "locked";
  let bags = false;
  if (locked) {
    const b = button(ctl, tr("🔒 加一层膜（下一集解锁）", "🔒 Add a membrane (unlocks next episode)"), () => {});
    b.disabled = true;
  } else
    segmented(ctl, "", [
      { label: tr("敞开的水", "Open water"), value: false },
      { label: tr("装进小泡", "In little bubbles"), value: true },
    ], false, (v) => {
      bags = v;
      reset();
    });
  let slow = true;
  if (!locked)
    segmented(ctl, "", [
      { label: tr("慢放", "Slow"), value: true },
      { label: tr("快进", "Fast"), value: false },
    ], true, (v) => (slow = v));
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let w: FreeRiderWorld = makeFreeRider(false);
  let shareHist: number[] = [];
  let rateHist: number[] = [];
  let flights: Flight[] = [];
  /** When each slot last received a daughter, for a short highlight. */
  const landed = new Array<number>(BAGS).fill(-9);
  let richSplits = 0;
  let poorSplits = 0;
  // Open-water positions in 0..1, one per soup slot, kept across replacements.
  let px = new Float64Array(SOUP_SIZE);
  let py = new Float64Array(SOUP_SIZE);
  const reset = () => {
    w = makeFreeRider(bags);
    shareHist = [totalHelperShare(w)];
    rateHist = [meanRate(w)];
    flights = [];
    richSplits = 0;
    poorSplits = 0;
    for (let i = 0; i < SOUP_SIZE; i++) {
      px[i] = Math.random();
      py[i] = Math.random();
    }
    draw();
  };

  const step = () => {
    if (!w.bags) {
      // Open water is well mixed: a replaced slot reappears anywhere.
      const before = w.soup.slice();
      generation(w);
      for (let i = 0; i < SOUP_SIZE; i++)
        if (w.soup[i] !== before[i]) {
          px[i] = Math.random();
          py[i] = Math.random();
        }
    } else generation(w);
    record();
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
    if (helperShare(parent.members) >= 0.5) richSplits++;
    else poorSplits++;
    const daughter = w.cells.find((c) => c.slot === sp.victim)!;
    flights.push({ ...sp, t: 0, members: daughter.members.slice() });
  };

  let clock = 0;
  function draw() {
    const { ctx, w: W, h: H } = s;
    ctx.clearRect(0, 0, W, H);
    // Wide screens: pond on the left, charts on the right. Narrow: pond on top, charts side by side below.
    const narrow = W < NARROW;
    const chartW = Math.min(260, W * 0.36);
    const top = w.bags ? 34 : 0;
    const pond = narrow ? { x: 0, y: top, w: W, h: H * 0.64 - top } : { x: 0, y: top, w: W - chartW - 24, h: H - 8 - top };
    const f = totalHelperShare(w);
    if (!w.bags) drawSoup(ctx, pond, f);
    else drawBags(ctx, pond);
    const cx = W - chartW;
    const shareBox = narrow ? { x: 30, y: H * 0.72, w: W / 2 - 44, h: H * 0.2 } : { x: cx + 10, y: 26, w: chartW - 16, h: H * 0.36 };
    const rateBox = narrow ? { x: W / 2 + 26, y: H * 0.72, w: W / 2 - 40, h: H * 0.2 } : { x: cx + 10, y: H * 0.36 + 70, w: chartW - 16, h: H * 0.36 };
    lineChart(ctx, shareBox, [{ data: shareHist, color: GREEN }], {
      xmax: 300, ymin: 0, ymax: 1, yTicks: [0, 1], yFmt: (v) => `${v * 100}%`, yLabel: tr("帮手占的比例", "share of helpers"),
    });
    lineChart(ctx, rateBox, [{ data: rateHist, color: css("--gold") }], {
      xmax: 300, ymin: 0, ymax: 4, yTicks: [1, 2, 3], yFmt: (v) => `${v}×`, yLabel: tr("大家的平均复制速度", "average speed"), xLabel: tr("代 →", "generations →"),
    });
    const pct = Math.round(f * 100);
    const rate = meanRate(w).toFixed(2);
    out.innerHTML =
      tr(
        `第 <b>${w.generation}</b> 代 · 帮手占 <b>${pct}%</b> · 平均复制速度 <b>${rate}</b> 倍`,
        `Generation <b>${w.generation}</b> · helpers <b>${pct}%</b> · average copying speed <b>${rate}×</b>`,
      ) +
      (w.bags
        ? tr(
            `<br>分裂了多少次：帮手多的泡 <b>${richSplits}</b> 次，搭便车的多的泡 <b>${poorSplits}</b> 次`,
            `<br>Splits so far: bubbles mostly helpers <b>${richSplits}</b>, bubbles mostly free riders <b>${poorSplits}</b>`,
          )
        : "");
  }

  function drawSoup(ctx: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, f: number) {
    ctx.fillStyle = `rgba(61,139,90,${0.05 + 0.22 * f})`;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    const level = f > 0.66 ? 0 : f > 0.33 ? 1 : f > 0.05 ? 2 : 3;
    ctx.fillText(
      tr(`水里的催化剂：${["很浓", "变淡了", "几乎没了", "没有了"][level]}`, `Catalyst in the water: ${["plenty", "thinning", "almost gone", "none"][level]}`),
      r.x + 12,
      r.y + 20,
    );
    for (let i = 0; i < SOUP_SIZE; i++) {
      px[i] = clamp01(px[i] + (Math.random() - 0.5) * 0.004);
      py[i] = clamp01(py[i] + (Math.random() - 0.5) * 0.004);
      dot(ctx, r.x + 10 + px[i] * (r.w - 20), r.y + 30 + py[i] * (r.h - 40), w.soup[i]);
    }
  }

  function drawBags(ctx: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }) {
    const cols = 6;
    const rows = Math.ceil(BAGS / cols);
    const cw = r.w / cols;
    const ch = r.h / rows;
    const maxR = Math.min(cw, ch) * 0.42;
    const centre = (slot: number): [number, number] => [r.x + (slot % cols) * cw + cw / 2, r.y + Math.floor(slot / cols) * ch + ch / 2];
    const radius = (n: number) => maxR * Math.sqrt(0.25 + (0.75 * n) / SPLIT_AT);
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(tr("越绿＝催化剂越浓，长得越快", "greener = more catalyst"), r.x + 4, r.y - 20);
    ctx.fillText(tr("橙色弧＝离分裂还差多少", "orange arc = progress to a split"), r.x + 4, r.y - 6);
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
      ctx.strokeStyle = css("--accent");
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, rad + 5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n) / SPLIT_AT);
      ctx.stroke();
      const since = clock - landed[bag.slot];
      if (since < 0.6) {
        ctx.strokeStyle = `rgba(61,139,90,${1 - since / 0.6})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, rad + 10 * since, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Daughters on their way: small bubbles flying from the parent to the bubble they replace.
    for (const f of flights) {
      const [ax, ay] = centre(f.parent);
      const [bx, by] = centre(f.victim);
      const k = ease(f.t);
      const x = ax + (bx - ax) * k;
      const y = ay + (by - ay) * k - Math.sin(k * Math.PI) * 30;
      drawBubble(ctx, x, y, radius(f.members.length) * 0.8, f.members, helperShare(f.members), f.parent);
    }
  }

  function drawBubble(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad: number, members: Kind[], fh: number, seed: number) {
    ctx.fillStyle = `rgba(61,139,90,${0.04 + 0.5 * fh * fh})`;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = css("--membrane");
    ctx.lineWidth = 2;
    ctx.stroke();
    const n = members.length;
    members.forEach((k, i) => {
      // Stable scatter per member index, with a little wobble.
      const a = i * 2.39996 + seed + clock * 0.7;
      const d = rad * 0.72 * Math.sqrt((i + 0.5) / Math.max(n, 1));
      dot(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, k);
    });
  }

  /** A bubble being washed away: it fades, shrinks and bursts while the daughter flies in. */
  function drawBurst(ctx: CanvasRenderingContext2D, cx: number, cy: number, rad: number, lost: Kind[], t: number) {
    ctx.globalAlpha = Math.max(0, 1 - t);
    drawBubble(ctx, cx, cy, rad * (1 - 0.4 * t), lost, helperShare(lost), 0);
    ctx.strokeStyle = css("--muted");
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

  function dot(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
    ctx.fillStyle = k ? GREEN : RED;
    ctx.beginPath();
    if (k) ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    else ctx.rect(x - 3.2, y - 3.2, 6.4, 6.4);
    ctx.fill();
  }

  let acc = 0;
  animate(host, (dt) => {
    clock += dt;
    const flightTime = slow ? 0.9 : 0.25;
    for (const f of flights) {
      f.t += dt / flightTime;
      if (f.t >= 1) landed[f.victim] = clock;
    }
    flights = flights.filter((f) => f.t < 1);
    if (play.isPlaying()) {
      acc += dt;
      if (w.bags) {
        const every = 1 / (slow ? SLOW_EVENTS : FAST_EVENTS);
        while (acc > every) {
          acc -= every;
          bubbleEvent();
        }
      } else
        while (acc > (slow ? 0.2 : 0.07)) {
          acc -= slow ? 0.2 : 0.07;
          step();
        }
    }
    draw();
  });
  reset();
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
