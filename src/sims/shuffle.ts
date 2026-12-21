import { stepPlayer } from "./step-player";
import { pond } from "./inheritance-art";
import { tr } from "../i18n";
import { chromosomePaint } from "./chromosome-art";
import { arrow, button, C, easeInOut, guide, label, readout, reducedMotion, row, stepDots, stepText, markRestart } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

const pairs = [{ x: 24, width: 131 }, { x: 207, width: 92 }];
const centre = { align: "center", size: 13, weight: 600, halo: false } as const;

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 400, tr(
    "一个人有两对染色体，每对的两份互换一段。精子从每对中各拿一份，卵子再带来一份，孩子又有了两对。",
    "Follow two chromosome pairs in one person. The copies exchange stretches. A sperm gets one of each pair and an egg brings another, restoring both pairs in the child.",
  ));
  const { ctx, host } = f;
  ctx.canvas.style.background = C.paper;
  const paint = chromosomePaint(ctx);
  const water = pond();
  const still = reducedMotion();
  const messages = [
    tr("看一个人身上的两对染色体。每对一份来自他母亲，一份来自他父亲。", "Follow two pairs in one man. Each pair has a copy from his mother and one from his father."),
    tr("同一对的两份互换一段。看竖线两边，颜色换了。", "The two copies in each pair swap stretches. Follow the change of colour at each cut."),
    tr("精子从每对里随机拿一份。第一对拿哪份，跟第二对无关。", "The sperm gets one copy from each pair. The two draws are independent."),
    tr("卵子也带来一套。孩子的每一对又有两份了。", "The egg brings a set too. Each pair in the child has two copies again."),
  ];
  // The first hand makes the two independent draws easy to see.
  let cuts = [0.37, 0.63], picks = [0, 1];
  let step = 0, progress = 1, paused = false;
  let onePairAtATime = false;
  const ctl = row(host);
  const play = stepPlayer(ctl, false, on => {
    paused = !on;
    if (on && step === 3 && progress === 1) shuffle();
    if (on && step === 0) show(1);
  });
  const next = button(ctl, "", () => {
    play.set(false);
    if (step === 3) shuffle();
    else show(step + 1);
  });
  const back = button(ctl, tr("上一步", "Back"), () => {
    play.set(false);
    show(step - 1, true);
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function shuffle(random = Math.random) {
    cuts = pairs.map(() => 0.25 + random() * 0.5);
    picks = pairs.map(() => random() < 0.5 ? 0 : 1);
    show(0, true);
  }
  function show(index: number, jump = false) {
    paused = false;
    onePairAtATime = false;
    step = index;
    progress = jump || still ? 1 : 0;
    next.textContent = [tr("交换片段", "Swap ends"), tr("形成精子", "Make sperm"), tr("结合", "Join egg"), tr("再洗一次", "Shuffle again")][step];
    markRestart(next, step === 3);
    next.dataset.action = step === 3 ? "experiment" : "advance";
    back.disabled = !step;
    next.disabled = progress < 1;
    out.textContent = stepText(step + 1, 4) + " · " + messages[step];
    f.redraw();
  }

  function draw() {
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 340, 400);
    paint(15, 22, 27, 0); paint(173, 22, 27, 1);
    label(ctx, tr("来自他母亲", "From his mother"), 50, 22, { weight: 600, halo: false });
    label(ctx, tr("来自他父亲", "From his father"), 208, 22, { weight: 600, halo: false });
    const t = step - 1 + progress;
    const join = easeInOut(t - 2);
    const spermY = 277 + join * 16, eggY = 351 - join * 25;
    ctx.drawImage(water, 10, 42, 320, 182);
    ctx.drawImage(water, 10, 248, 320, 55 + join * 50);
    if (join < 1) {
      ctx.globalAlpha = 1 - join;
      ctx.drawImage(water, 10, 322, 320, 50);
      label(ctx, tr("精子", "Sperm"), 170, 259, centre);
      label(ctx, tr("卵子", "Egg"), 170, 334, centre);
      ctx.globalAlpha = 1;
    } else {
      label(ctx, tr("孩子又有了两对", "Two pairs in the child"), 170, 265, { ...centre, size: 15 });
      label(ctx, tr("精子", "Sperm"), 180, spermY, { ...centre, size: 11 });
      label(ctx, tr("卵子", "Egg"), 180, eggY, { ...centre, size: 11 });
    }
    // Leave the route clear as the segments pass the two captions.
    if (t <= 0 || t >= 1) label(ctx, tr("互换一段", "Swap ends"), 170, 141, centre);
    if (t <= 1 || t >= 2) label(ctx, tr("每对取一份", "One of each pair"), 170, 235, centre);
    for (const [i, { x, width }] of pairs.entries()) {
      const mid = x + width / 2, cut = width * cuts[i];
      label(ctx, tr(`第${i + 1} 对`, `Pair ${i + 1}`), mid, 56, centre);
      ctx.save();
      ctx.setLineDash([3, 3]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + cut, 66); ctx.lineTo(x + cut, 119); ctx.stroke();
      ctx.restore();
      // The left pieces keep their places. The two right pieces switch
      // rows, which is easiest to see at a different cut on each pair.
      arrow(ctx, mid, 123, mid, 157);
      arrow(ctx, mid, 220, mid, 247);
      // The first narrated hand holds the long pair in place before
      // starting the short pair. A second hand shows both moves together.
      const move = (u: number) => easeInOut(onePairAtATime ? 2 * u - i : u * 1.25 - i * .25);
      const swap = move(t), draw = move(t - 1);
      const pickedY = 175 + 27 * picks[i];
      // Each half stays traceable to its source, including while the two
      // ends pass one another. The unchosen copies stay in the diagram.
      for (const j of [0, 1]) {
        const start = 80 + j * 27;
        paint(x, start, cut - 1.6, j, "left");
        paint(x + cut + 1.6, start, width - cut - 1.6, j, "right");
        ctx.globalAlpha = 0.24;
        paint(x, 175 + j * 27, cut, j, "left");
        paint(x + cut, 175 + j * 27, width - cut, 1 - j, "right");
        ctx.globalAlpha = 1;
        if (swap === 0) continue;
        ctx.globalAlpha = 1 - draw * (picks[i] === j ? 0 : 0.75);
        paint(x, start + 95 * swap, cut, j, "left");
        ctx.globalAlpha = 1 - draw * (picks[i] === 1 - j ? 0 : 0.75);
        const arc = Math.sin(Math.PI * swap) * (j ? -11 : 11);
        paint(x + cut + arc, start + (95 + (j ? -27 : 27)) * swap, width - cut, j, "right");
        ctx.globalAlpha = 1;
      }
      if (draw > 0) {
        const y = pickedY + (spermY - pickedY) * draw;
        paint(x, y, cut, picks[i], "left");
        paint(x + cut, y, width - cut, 1 - picks[i], "right");
      } else {
        ctx.globalAlpha = 0.23;
        paint(x, spermY, cut, picks[i], "left");
        paint(x + cut, spermY, width - cut, 1 - picks[i], "right");
        ctx.globalAlpha = 1;
      }
      paint(x, eggY, width, 2);
    }
    stepDots(ctx, step + 1, 4, 170, 386);
  }
  f.drawWith(draw);
  show(0, true);
  guide(el, (part, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      if (part >= 4) shuffle(random);
      else {
        cuts = [0.37, 0.63];
        picks = [0, 1];
      }
      show(part % 4, true);
      onePairAtATime = part === 1 || part === 2;
    }
    progress = tick / 100;
    next.disabled = progress < 1;
    f.redraw();
  }, Array(8).fill(1487));
  play.animate(host, dt => {
    if (paused) return;
    if (progress < 1) {
      progress = Math.min(1, progress + dt / 0.8);
      if (progress === 1) next.disabled = false;
      f.redraw();
    } else if (play.isPlaying()) {
      if (step === 3) play.set(false);
      else if (play.read(dt)) show(step + 1);
    }
  }, () => !paused && progress < 1);
}
