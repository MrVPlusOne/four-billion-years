import { stepPlayer } from "./step-player";
import { bloom, grain, line, plate } from "./illustration";
import { tr } from "../i18n";
import { arrow, button, C, easeInOut, guide, label, mix, readout, reducedMotion, row, segmented, stage, stepDots, stepText, wash } from "./lib";

// The same continuous strand, from the first turn to the last, in two projections.
// Each row is a cubic curve. Draw the turns in sequence so they pass over one another.
const curled = [
  [-23, 7], [-33, -16, 6, -17, 11, 3], [15, 22, -22, 27, -15, 0],
  [-8, -26, 23, -28, 21, -7], [19, 8, -21, 15, -12, -4],
  [-5, -20, 17, -3, 14, 11], [12, 22, 1, 25, -2, 14],
];
const flat = [
  [-41, -3], [-23, -5, 9, -7, 31, -5], [49, -4, 47, 0, 31, 1],
  [13, 2, -6, -2, -28, -1], [-46, 0, -44, 4, -29, 5],
  [-9, 7, 9, 4, 22, 5], [32, 5, 34, 6, 39, 4],
];

/** Draw one fold once for all the copies at the same point in their turn. */
export function strand(t: number) {
  const colour = mix(C.ok, C.machine, t);
  const edge = mix(colour, C.ink, 0.63), tint = mix(colour, C.paper, 0.19);
  const at = (i: number, j: number) => curled[i][j] * (1 - t) + flat[i][j] * t;
  return plate(104, 60, ctx => {
    ctx.translate(52, 30);
    let x = at(0, 0), y = at(0, 1);
    const turns = [];
    for (let i = 1; i < curled.length; i++) {
      const path = new Path2D();
      path.moveTo(x, y);
      x = at(i, 4); y = at(i, 5);
      path.bezierCurveTo(at(i, 0), at(i, 1), at(i, 2), at(i, 3), x, y);
      turns.push(path);
      line(ctx, path, C.water, 8);
    }
    for (const path of turns) {
      line(ctx, path, edge, 5.9);
      line(ctx, path, tint, 4);
      line(ctx, path, wash(edge, 0.58), 0.7);
    }
  });
}

/** Follow a normal copy into a stack, then watch the two pieces grow independently. */
export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.61, 423, () => draw(), 0.96);
  const { ctx } = s;
  const still = reducedMotion();
  const messages = [
    tr("每条链子的字母顺序都一样。看上面那条正常链子。", "Same sequence, two folds. Follow the normal copy at the top."),
    tr("碰到顶端，它照着下面那条的样子重新折好，叠了上去。", "At the top, the newcomer refolds to match its neighbour and joins the stack."),
    tr("碰上侧面的这条，折法没变。", "A copy brushing the side keeps its normal fold."),
    tr("两头各接上一条，这一摞长了两条。", "One copy joins at each end. The stack gains two."),
    tr("一摞断成两摞，能继续生长的末端从两个变成四个。", "The stack breaks in two. Now four ends can grow."),
    tr("每个末端又接上一条，这回一下子多了四条。", "One more copy joins at each end. This time four join at once."),
  ];
  const last = messages.length - 1;
  let seeded = true, time = 0, target = 0, reading = false;
  const controls = row(host);
  const play = stepPlayer(controls, false, playing => {
    reading = false;
    if (playing && time === last) {
      time = 0;
      draw();
    }
    target = playing ? last : time;
  });
  const next = button(controls, tr("下一步", "Next"), () => {
    play.set(false);
    if (time === last) return restart();
    target = Math.floor(time) + 1;
    if (still) time = target;
    draw();
  });
  button(controls, tr("重来", "Restart"), restart);
  next.dataset.action = "advance";
  const choice = row(host);
  choice.classList.add("experiment-controls");
  const initial = segmented(choice, "", [
    { label: tr("已有一摞", "With a stack"), value: true },
    { label: tr("只有正常链子", "Normal copies only"), value: false },
  ], seeded, v => {
    seeded = v;
    for (const b of controls.querySelectorAll("button")) b.disabled = !seeded;
    restart();
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function restart() {
    time = 0;
    play.set(false);
    draw();
  }

  const water = plate(340, 318, c => {
    c.fillStyle = C.water; c.fillRect(0, 0, 340, 318);
    bloom(c, 123, 136, 145, 89, C.membrane, 0.075, 64);
    bloom(c, 224, 177, 137, 78, C.machine, 0.09, 48);
    const bath = new Path2D();
    bath.rect(0, 0, 340, 318);
    grain(c, bath, 0.15);
  });
  // The folds recur at all four ends. Cache their small drawings, including
  // the in-between poses as they are first seen, instead of painting each turn again.
  const folds = new Map<number, HTMLCanvasElement>();
  function chain(x: number, y: number, t: number, scale = 1, opacity = 1) {
    const key = Math.round(t * 32);
    if (!folds.has(key)) folds.set(key, strand(key / 32));
    ctx.globalAlpha = opacity;
    ctx.drawImage(folds.get(key)!, x - 52 * scale, y - 30 * scale, 104 * scale, 60 * scale);
    ctx.globalAlpha = 1;
  }

  function join(x: number, end: number, dir: number, t: number, first = false) {
    const arrive = easeInOut(t / 0.5);
    const fold = easeInOut((t - 0.5) / 0.5);
    // Refolding starts on contact. As the strand flattens, keep its near edge
    // against the exposed layer instead of letting it sink through the stack.
    const distance = 65 - 30 * arrive - 20 * fold;
    chain(x, end + dir * distance, fold, 1, first ? 1 : easeInOut(t / 0.24));
  }

  function ends(x: number, top: number, bottom: number) {
    // Keep the arrows just outside the path of each incoming chain.
    for (const dir of [-1, 1]) {
      const y = dir < 0 ? top : bottom;
      arrow(ctx, x - 48, y + dir * 38, x - 34, y + dir * 15);
    }
  }

  function stacks(spread: number) {
    const split = easeInOut((time - 3.1) / 0.8);
    const left = -spread * split, right = -left;
    const top = -30 + split * 15, bottom = 45 - split * 30;
    // Keep the first stack centred as layers join its top and bottom.
    ctx.save(); ctx.translate(0, -7.5 * (1 - split));
    if (time >= 3) chain(right, bottom, 1);
    chain(right, bottom - 15, 1);
    chain(right, bottom - 30, 1);
    chain(left, top + 30, 1);
    if (time < 1) join(0, 0, -1, (time - 0.07) / 0.9, true);
    else chain(left, top + 15, 1);
    if (time >= 1 && time <= 3) {
      // The side contact breaks before this step pauses. Keep the green
      // copy in view across the gap, then let it drift out on the next step.
      const side = easeInOut((time - 1.12) / 0.5)
        - 0.65 * easeInOut((time - 1.68) / 0.28)
        - 0.35 * easeInOut((time - 2.06) / 0.4);
      chain(126 - 57 * side, 8, 0, 1, Math.min(1, side * 3));
    }
    if (time >= 2 && time < 3) {
      const grow = (time - 2.25) / 0.75;
      join(0, top + 15, -1, grow);
      join(0, bottom - 15, 1, grow);
    } else if (time >= 3) {
      chain(left, top, 1);
    }
    if (time >= 4) {
      const grow = (time - 4.08) / 0.9;
      for (const x of [left, right]) {
        join(x, -15, -1, grow);
        join(x, 15, 1, grow);
      }
    }
    if (split > 0.55) {
      const reach = 15 + easeInOut((time - 4.53) / 0.45) * 15;
      ends(left, -reach, reach); ends(right, -reach, reach);
    } else {
      const extra = easeInOut((time - 2.63) / 0.37) * 15;
      ends(0, -easeInOut((time - 0.54) / 0.44) * 15 - extra, 30 + extra);
    }
    ctx.restore();
  }

  let previous = "";
  function draw() {
    const k = Math.min(s.w / 340, s.h / 318);
    const spread = Math.min(102, s.w / k * 0.21);
    ctx.drawImage(water, 0, 0, s.w, s.h);
    ctx.save();
    ctx.translate(s.w / 2, s.h / 2); ctx.scale(k, k);
    const key = { size: 13, weight: 600, halo: false } as const;
    chain(-spread - 43, -132, 0, 0.61);
    label(ctx, tr("正常折法", "Normal fold"), -spread - 20, -132, key);
    chain(spread - 29, -132, 1, 0.49);
    label(ctx, tr("异常折法", "Misfolded"), spread, -132, key);
    if (seeded) stacks(spread);
    else {
      for (let i = 0; i < 6; i++) chain((i % 3 - 1) * spread * 1.27, (i < 3 ? -50 : 44) + Math.sin(i * 4) * 17, 0);
    }
    const n = seeded ? [3, 4, 4, 6, 6, 10][Math.floor(time)] : 0;
    const tips = seeded ? (time < 3.55 ? 2 : 4) : 0;
    const tally = { size: 15, weight: 600, align: "center", halo: false } as const;
    label(ctx, tr(`异常折法  ${n} 条`, `${n} misfolded`), -spread, 117, tally);
    label(ctx, tr(`能生长的末端  ${tips} 个`, `${tips} growing ends`), spread, 117, tally);
    if (seeded) stepDots(ctx, Math.floor(time) + 1, messages.length, 0, 144);
    ctx.restore();
    const step = Math.floor(time);
    const message = seeded ? stepText(step + 1, messages.length) + " · " + messages[step]
      : tr("没有异常折法当模板，图里的链子都保持正常折法。", "Without a misfolded template, all the copies here keep their normal fold.");
    if (message !== previous) out.textContent = previous = message;
  }
  draw();
  guide(el, (alone, tick, prior) => {
    if (prior < 0) initial.set(!alone);
    time = target = tick / 100;
    reading = false;
    draw();
  });
  play.animate(host, dt => {
    if (!seeded || time >= target) return;
    // Let the eye settle on each completed step and its explanation.
    if (reading) { reading = !play.read(dt); return; }
    const next = Math.floor(time) + 1;
    time = still ? next : Math.min(next, time + dt / 1.5);
    if (time === next) reading = play.isPlaying();
    if (time === last) play.set(false);
    draw();
  }, () => time < target);
}
