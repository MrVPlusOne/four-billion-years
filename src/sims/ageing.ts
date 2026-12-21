// Medawar's test tubes never wear out: each month a tenth of them break at
// random and are replaced with new ones. The bars count the tubes on the rack
// at each age in months. The first placement starts from a rack of new tubes
// and goes a month per press, then runs on until the ages settle into many
// young and few old. The second ("onset") takes a rack that has run for a
// long time, reads each tube as an animal, and marks the ones old enough to
// meet a harmful gene that strikes late.
import { stepPlayer } from "./step-player";
import { C, NARROW, button, easeInOut, guide, label, mix, readout, reducedMotion, row, segmented, slider, stage, stepDots, stepText, markRestart } from "./lib";
import { seeded } from "./random";
import { barInk } from "./comparison-kit";
import { plate } from "./illustration";
import { tr } from "../i18n";

const TUBES = 100;
const COLS = 20;
/** Months on the age axis; the last bar holds every tube this old or older. */
const MAX_AGE = 48;
/** Medawar's rate: a tenth of the tubes break each month. */
const HAZARD = 0.1;
/** Seconds one month takes on screen: a single press, a run of presses, free play. */
const MONTH_S = [1.2, 0.6, 0.3];
/** The second press plays this many months. */
const RUN = 5;
const PLAY = 3;

export function mount(el: HTMLElement, data: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const onsetScene = data.mode === "onset";
  const s = stage(host, 0.5, 360, () => draw(), 1.05);
  const ctl = row(host);
  ctl.classList.add("experiment-controls");
  const still = reducedMotion();
  const steps = [
    {
      title: tr("一架新试管", "A rack of new tubes"),
      text: tr("一百支新试管。颜色越深，试管越老。下面的柱子数各个年龄有几支：现在 100 支都是 0 个月。",
        "A hundred new tubes. The darker a tube, the older it is. The bars below count how many tubes are each age: right now all 100 are 0 months old."),
    },
    {
      title: tr("过了一个月", "One month later"),
      text: tr("过了一个月。大约十分之一被随机打碎，换上新的（粗框），从 0 算起。其余的都长了一个月，它们的柱子往右挪了一格。",
        "A month passes. About a tenth break at random and are replaced by new ones (bold outline), which start from 0. The rest are a month older, so their bar moves one step to the right."),
    },
    {
      title: tr(`又过了 ${RUN} 个月`, `${RUN} more months`),
      text: tr("每个月都随机打碎十分之一，不管新旧。最早那批越剩越少，每个月换上的新试管在左边排成一级级台阶。",
        "Every month a tenth break at random, old or new. The first batch keeps shrinking, and each month's replacements line up on the left like a staircase."),
    },
    {
      title: tr("一直放下去", "Keep going"),
      text: tr("两三年后，柱子的形状就不再变了：新的多，老的少。虚线是放很久以后的平均。老试管并不比新的更容易碎；老的少，只是因为它们要熬过的月份多。换个损失率试试，每次都从一架新试管开始。",
        "After two or three years the shape stops changing: many young tubes, few old ones. The dashed line is the long-run average. An old tube is no more fragile than a new one; there are few old ones only because each had to survive more months. Try another loss rate: each starts from a fresh rack."),
    },
  ];

  let hazard = HAZARD;
  let onset = 24;
  let step = 0;
  /** Ages now, ages before this month, and which tubes broke this month. */
  let ages = new Int16Array(TUBES);
  let before = ages.slice();
  const broke = new Uint8Array(TUBES);
  let month = 0;
  /** Progress through the month on screen; 1 when it has settled. */
  let t = 1;
  let queued = 0;
  let yMax = 100;
  let goal = 100;
  let last = "";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const tick = (random = Math.random) => {
    before = ages.slice();
    for (let i = 0; i < TUBES; i++) {
      broke[i] = random() < hazard ? 1 : 0;
      ages[i] = broke[i] ? 0 : ages[i] + 1;
    }
    month++;
    t = 0;
  };
  const fresh = () => {
    ages = new Int16Array(TUBES);
    before = ages.slice();
    broke.fill(0);
    month = 0;
    queued = 0;
    t = 1;
    yMax = 100;
  };

  let go = (_: number) => {};
  let seek: (part: number, at: number, previous: number) => void;
  let player: ReturnType<typeof stepPlayer> | undefined;
  if (onsetScene) {
    // A rack that has run for years: each age as common as the long run makes it.
    for (let i = 0; i < TUBES; i++) ages[i] = Math.floor(Math.log(1 - Math.random()) / Math.log(1 - HAZARD));
    before = ages.slice();
    const age = slider(ctl, {
      label: tr("坏基因发作", "Strikes at"),
      min: 1, max: MAX_AGE - 1, step: 1, value: onset,
      fmt: (v) => tr(`${v} 个月`, `${v} months`),
      onInput: (v) => {
        onset = v;
        draw();
      },
    });
    // The second view starts on the exact rack left by the first.
    seek = (_, at, previous) => {
      if (previous < 0 && month !== 60) {
        fresh();
        const random = seeded(1977);
        while (month < 60) tick(random);
        broke.fill(0);
        t = 1;
      }
      age.set(at);
    };
  } else {
    const back = button(ctl, tr("上一步", "Back"), () => go(step - 1));
    const next = button(ctl, "", () => go(step === PLAY ? 0 : step + 1), "btn-primary");
    next.dataset.action = "advance";
    const play = stepPlayer(ctl, false, (running) => {
      if (running && step < PLAY) go(PLAY);
    });
    player = play;
    // The loss rate belongs to the last step: changing it starts a fresh rack.
    const rate = segmented(ctl, tr("每月打碎", "Broken monthly"), [
      { label: "1/3", value: 1 / 3 },
      { label: "1/10", value: HAZARD },
      { label: "1/20", value: 1 / 20 },
    ], hazard, (v) => {
      hazard = v;
      fresh();
      if (step === PLAY && !still && el.dataset.lectureStep === undefined) play.set(true);
      draw();
    });
    const playOnly = [ctl.querySelector<HTMLElement>(".btn-play")!, rate.element];
    const select = (n: number) => {
      step = n;
      back.disabled = n === 0;
      next.textContent = n === PLAY ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
      markRestart(next, n === PLAY);
      for (const e of playOnly) e.style.display = n === PLAY ? "" : "none";
    };
    go = (n: number) => {
      const from = step;
      select(n);
      if (n < PLAY && hazard !== HAZARD) rate.set(HAZARD);
      finish();
      if (n === from + 1 && n < PLAY) {
        // Forward one press: play its months on from the pose the reader sees.
        queued = n === 1 ? 1 : RUN;
        if (still) finish();
      } else if (n < PLAY) {
        fresh();
        queued = [0, 1, 1 + RUN][n];
        finish();
      }
      play.set(n === PLAY && !still);
      draw();
    };
    let random: () => number;
    seek = (part, at, previous) => {
      if (previous < 0) {
        play.set(false);
        select(Math.min(part, PLAY));
        rate.set(part === 4 ? 1 / 3 : part === 5 ? 1 / 20 : HAZARD);
        random = seeded(1977);
      }
      while (month < Math.ceil(at / 100)) tick(random);
      t = at % 100 / 100 || 1;
      draw();
    };
  }

  /** Show the month on screen and any still queued as already done. */
  function finish() {
    for (; queued > 0; queued--) tick();
    t = 1;
  }

  function counts(a: Int16Array): number[] {
    const n = new Array(MAX_AGE + 1).fill(0);
    for (const v of a) n[Math.min(MAX_AGE, v)]++;
    return n;
  }

  const shades = Array.from({ length: 16 }, (_, i) => mix(C.water, C.machine, i / 15));
  const shade = (age: number) => Math.min(15, Math.floor(age * 15 / 36));
  const young = barInk(s.ctx, C.machine), struck = barInk(s.ctx, C.selfish);
  // One drawn tube per shade and outline (plain, new, reached the onset),
  // redrawn only when the canvas changes size.
  let sprites = new Map<string, HTMLCanvasElement>();
  let spriteSize = "";
  function tubeSprite(r: number, len: number, age: number, look: 0 | 1 | 2) {
    const size = `${r} ${len}`;
    if (size !== spriteSize) {
      sprites = new Map();
      spriteSize = size;
    }
    const key = `${age} ${look}`;
    let sprite = sprites.get(key);
    if (!sprite) {
      sprite = plate(2 * r + 6, len + 4, (c) => tube(c, r + 3, 2, r, len, shades[age], look === 2 ? C.selfish : C.machine, look ? 2.4 : 1));
      sprites.set(key, sprite);
    }
    return sprite;
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    const p = still ? 1 : easeInOut(t);
    const title = onsetScene ? tr("把每支试管看成一只动物", "Read each tube as one animal") : steps[step].title;
    label(c, title, 13, 18, { size: 14, weight: 600 });
    if (!onsetScene) stepDots(c, step + 1, steps.length, w - 44, 18);

    // The rack.
    const rackW = narrow ? w : w * 0.46;
    const rackTop = 50;
    const rackH = narrow ? h * 0.4 : h - rackTop - 10;
    const key = rackW < 270 ? tr("深色的更老", "Darker is older")
      : tr("100 支试管 · 颜色越深越老", "100 tubes · darker is older");
    label(c, key, 13, 40, { size: 12, color: C.inkSoft });
    const count = onsetScene ? ages.filter(age => age >= onset).length : 0;
    const status = onsetScene ? tr(`红框 ${count}`, `${count} in red`) : tr(`第 ${month} 个月`, `Month ${month}`);
    label(c, status, rackW - 13, 40, { size: 12, weight: 600, align: "right" });
    const dx = (rackW - 24) / COLS;
    const dy = (rackH - 4) / (TUBES / COLS);
    const r = Math.min(dx * 0.29, 7);
    for (let j = 0; j < TUBES / COLS; j++) {
      c.fillStyle = C.line;
      c.fillRect(11, rackTop + j * dy + (dy - 7) * 0.65, rackW - 22, 4);
    }
    // A broken tube shatters, then its replacement fades in. Free play keeps
    // the gap short so a fast-turning rack doesn't flicker.
    const gap = step === PLAY ? 0.25 : 0.45;
    for (let i = 0; i < TUBES; i++) {
      const x = 12 + (i % COLS + 0.5) * dx;
      const y = rackTop + Math.floor(i / COLS) * dy;
      const len = dy - 7;
      if (broke[i] && p < gap) {
        shards(c, x, y, r, len, p / gap);
        continue;
      }
      const fadeIn = broke[i] ? (p - gap) / (1 - gap) : 1;
      const age = broke[i] || p >= 0.5 ? ages[i] : before[i];
      const look = onsetScene && ages[i] >= onset ? 2 : broke[i] ? 1 : 0;
      c.globalAlpha = fadeIn;
      c.drawImage(tubeSprite(r, len, shade(age), look), x - r - 3, y - 2, 2 * r + 6, len + 4);
      c.globalAlpha = 1;
    }

    // The bars: how many tubes are each age.
    const cx = (narrow ? 0 : rackW) + 40;
    const top = (narrow ? rackTop + rackH : rackTop) + (narrow ? 34 : 14);
    const base = h - 26;
    const ch = base - top;
    const bw = (w - cx - 16) / (MAX_AGE + 1);
    const now = counts(ages);
    const then = counts(before);
    const shown = now.map((n, a) => then[a] + (n - then[a]) * p);
    const longRun = (a: number) => TUBES * (a < MAX_AGE ? hazard * (1 - hazard) ** a : (1 - hazard) ** MAX_AGE);
    const settled = onsetScene || step === PLAY;
    if (settled) {
      // Let the scale follow the tallest bar once the first batch is no longer the point.
      goal = Math.max(20, Math.ceil(Math.max(...now, longRun(0) * 1.3) / 10) * 10);
      // Seeking must not depend on how many frames the browser drew.
      if (el.dataset.lectureStep !== undefined) yMax = Math.max(goal, Math.ceil(Math.max(...shown) / 10) * 10);
      else yMax += (goal - yMax) * (onsetScene || still ? 1 : 0.15);
    }
    label(c, tr("各个月龄有几支", "Tubes at each age in months"), cx - 27, top - 14, { size: 12, color: C.inkSoft });
    for (const f of [0, 0.5, 1]) {
      const y = base - ch * f;
      c.fillStyle = C.line;
      c.fillRect(cx, y, bw * (MAX_AGE + 1), 1);
      label(c, String(Math.round(yMax * f)), cx - 5, y, { align: "right", size: 11, color: C.inkSoft });
    }
    for (let a = 0; a <= MAX_AGE; a++) {
      const height = ch * Math.min(1, shown[a] / yMax);
      const red = onsetScene && a >= onset;
      c.fillStyle = red ? struck : young;
      c.fillRect(cx + a * bw + 0.5, base - height, bw - 1, height);
      c.fillStyle = red ? C.selfish : C.inkSoft;
      c.fillRect(cx + a * bw + 0.5, base - height, bw - 1, Math.min(1, height));
    }
    if (settled) {
      c.save();
      c.strokeStyle = C.ink;
      c.lineWidth = 1.3;
      c.setLineDash([4, 3]);
      c.beginPath();
      for (let a = 0; a <= MAX_AGE; a++) {
        const y = base - ch * Math.min(1, longRun(a) / yMax);
        if (a) c.lineTo(cx + (a + 0.5) * bw, y);
        else c.moveTo(cx + 0.5 * bw, y);
      }
      c.stroke();
      c.restore();
    }
    for (let age = 0; age <= MAX_AGE; age += 12) {
      const text = age === MAX_AGE ? `${age}+` : String(age);
      label(c, text, cx + (age + 0.5) * bw, base + 13, { align: "center", size: 11, color: C.inkSoft });
    }
    if (onsetScene) {
      const x = cx + onset * bw;
      c.fillStyle = C.ink;
      c.fillRect(x - 1, top - 4, 2, ch + 4);
      const right = onset > MAX_AGE * 0.55;
      label(c, tr(`${onset} 个月发作`, `Strikes at ${onset} months`), x + (right ? -6 : 6), top + 6,
        { size: 12, weight: 600, align: right ? "right" : "left" });
    }

    const text = onsetScene ? onsetText(count) : `${stepText(step + 1, steps.length)} · ${steps[step].text}`;
    if (text !== last) out.textContent = last = text;
  }

  function onsetText(n: number): string {
    const share = pct((1 - HAZARD) ** onset);
    return tr(
      `这一架里活到 ${onset} 个月的有 ${n} 支（红框）。放得再久，平均也只有 ${share} 能活到那天。坏基因只伤得到它们；其余的早在它发作之前，就因为意外没了。`,
      `On this rack ${n} ${n === 1 ? "tube (red outline) has" : "tubes (red outline) have"} reached ${onset} months. However long it runs, on average only ${share} get that far. Only they meet the harmful gene; the rest were lost to accidents before it could strike.`,
    );
  }

  if (el.dataset.lectureStep === undefined) {
    if (onsetScene) draw();
    else go(0);
  }
  guide(el, seek);
  if (!player) return;
  player.animate(s.canvas, (dt) => {
    if (step === PLAY) {
      // Keep easing the scale while paused, so it never stops half way.
      if (!player.isPlaying()) {
        if (Math.abs(goal - yMax) > 0.5) draw();
        return;
      }
      t += dt / MONTH_S[2];
      if (t >= 1) tick();
      draw();
      return;
    }
    if (t >= 1 && queued <= 0) return;
    if (t >= 1) {
      queued--;
      tick();
    }
    t = Math.min(1, t + dt / MONTH_S[step === 1 ? 0 : 1]);
    draw();
  }, () => step < PLAY && (t < 1 || queued > 0));
}

function tube(c: CanvasRenderingContext2D, x: number, y: number, r: number, len: number, fill: string, edge: string, width: number): void {
  c.fillStyle = fill;
  c.strokeStyle = edge;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x - r, y);
  c.arc(x, y + len - r, r, Math.PI, 0, true);
  c.lineTo(x + r, y);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(x - r - 1.1, y);
  c.lineTo(x + r + 1.1, y);
  c.stroke();
  c.lineWidth = 0.7;
  c.strokeStyle = C.machine;
  c.beginPath();
  c.moveTo(x - r + 1.1, y + 2.1);
  c.lineTo(x + r - 1.1, y + 2.1);
  c.moveTo(x - r + 1.6, y + len - 1 - r);
  c.quadraticCurveTo(x - r + 1.6, y + len - 2, x, y + len - 2);
  c.stroke();
}

/** A breaking tube: its glass splits into a few pieces that fall and fade. */
function shards(c: CanvasRenderingContext2D, x: number, y: number, r: number, len: number, q: number): void {
  c.save();
  c.globalAlpha = 1 - q;
  c.strokeStyle = C.dead;
  c.lineWidth = 1.4;
  const drop = q * 6;
  for (const [ox, a, b] of [[-r, 0, 0.45], [r, 0.2, 0.7], [-r * 0.3, 0.55, 1]]) {
    const tilt = (ox < 0 ? -1 : 1) * q * 0.6;
    c.beginPath();
    c.moveTo(x + ox, y + len * a + drop);
    c.lineTo(x + ox + tilt * len * (b - a), y + len * b + drop);
    c.stroke();
  }
  c.restore();
}

function pct(p: number): string {
  return p < 0.01 ? `${(p * 100).toFixed(1)}%` : `${Math.round(p * 100)}%`;
}
