import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { dot } from "./illustration";
import { button, C, circle, easeInOut, guide, markRestart, readout, reducedMotion, row, stage, stepText } from "./lib";
import { drawing } from "./two-colour-cells-art";
import { COUNT, sample } from "./two-colour-cells-model";

// In this reproducible example the sixth event is cyan and the seventh yellow.
const FIRST = 1888;
const original = Array.from({ length: COUNT }, (_, i) => i);

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.61, 400, () => { layout(); draw(); }, 1.53);
  const { ctx, canvas } = s;
  let progress = 1, paused = false;
  const controls = row(host);
  const play = stepPlayer(controls, false, on => {
    paused = !on;
    if (on && progress === 1) advance(step + 1);
  });
  const playKey = controls.querySelector<HTMLButtonElement>(".btn-play")!;
  const back = button(controls, tr("上一步", "Back"), () => { play.set(false); advance(step - 1, true); });
  const next = button(controls, "", () => { play.set(false); advance(step === last ? 0 : step + 1); }, "btn-primary");
  next.dataset.action = "advance";
  const follow = button(controls, tr("下一只", "Next cell"), () => select(selected + 1));
  const fresh = button(controls, tr("换一滴水", "New drop"), () => {
    batch = sample(FIRST + Math.imul(++drop, 0x9e3779b9));
    group = varied ? batch.varied : batch.equal;
    order = order === original ? original : batch.shuffle();
    layout();
    change(true, tr("换了一滴水，再看一次配对有什么用。", "Here’s a fresh drop. How much do the pairings matter this time?"));
  });
  const experiment = row(controls, "experiment-controls");
  experiment.style.cssText = "display:flex;gap:6px;flex-wrap:wrap";
  const mix = button(experiment, "", mixYellow, "btn-primary");
  const vary = button(experiment, "", changeSizes);
  mix.dataset.action = "pair";
  vary.dataset.action = "sizes";
  function mixYellow() {
    switchPairs();
    change(false, order === original
      ? tr("两种光又按原来的细菌配成了对，点群有什么变化？", "The readings are back with their original partners. How did the dots move?")
      : tr("只打乱黄光记录，看看点群和两排短柱，哪里变了？", "Only the yellow readings changed partners. What changed in the dots and the bars?"));
  }
  function changeSizes() {
    varied = !varied;
    group = varied ? batch.varied : batch.equal;
    layout();
    change(false, varied
      ? tr("个头又有了差别，再比一比打乱前后的点群。", "Sizes vary again. Compare the dots with and without their original partners.")
      : tr("现在细菌一样大了，打乱黄光还会有那么大变化吗？", "Now all the cells are the same size. Does shuffling still make as much difference?"));
  }
  controls.style.gap = "6px";
  for (const b of controls.querySelectorAll("button")) {
    b.style.minHeight = "40px";
    b.style.paddingInline = "9px";
  }
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const note = row(host, "experiment-note");
  note.style.cssText = "margin-top:6px;font-size:12px;color:var(--ink-soft)";
  const steps = [
    tr("同一只细菌造两种发光蛋白，发青光的记一行，发黄光的记一行。", "Count the two proteins one cell makes, cyan in one row and yellow in the other."),
    tr("青光添一笔，点向右走一格。", "One more cyan tick moves the dot one square to the right."),
    tr("黄光添一笔，点向上走一格。", "A yellow tick moves the dot up one square."),
    tr("再看一会儿，两行记录越来越长，点也走出了一段台阶。", "Follow the trail of steps as the two tallies grow."),
    tr("96 只同样大的细菌各占一个点，短柱越长，同样亮的细菌越多。", "For these 96 equal-sized cells, a longer bar means more cells at that brightness."),
    tr("假定大个子两种蛋白都造得快，点群就沿着斜线拉长了。", "When bigger cells make both proteins faster, the dots form a diagonal band."),
    tr("只打乱黄光记录，斜带散了，两排短柱却一根都没变。", "Shuffling just the yellow readings breaks up the band but leaves every bar intact."),
  ];
  const last = steps.length - 1;
  let step = 0, selected = 0, drop = 0, varied = false;
  let batch = sample(FIRST), group = batch.equal, order = original;
  let art: ReturnType<typeof drawing>;
  const x = new Float64Array(COUNT), y = new Float64Array(COUNT);
  const startX = new Float64Array(COUNT), startY = new Float64Array(COUNT);
  const overlaps = new Uint8Array(COUNT);

  function layout() {
    art = drawing(s, group, step < 3 ? 6 : batch.limit, step < 4, varied);
  }

  function switchPairs() {
    // A fast second press can arrive during the size change. Finish that
    // comparison first so a permutation can move points only vertically.
    if (progress < 1) {
      progress = 1;
      draw();
    }
    order = order === original ? batch.shuffle() : original;
  }

  function advance(n: number, jump = false) {
    if (n === last) {
      switchPairs();
      step = n;
      change();
      return;
    }
    if (n === 0) {
      batch = sample(FIRST);
      selected = drop = 0;
    }
    step = n;
    varied = step >= 5;
    group = varied ? batch.varied : batch.equal;
    order = original;
    if (step < 4) selected = 0;
    layout();
    change(jump || step === 0);
  }

  function change(jump = false, message?: string) {
    startX.set(x); startY.set(y);
    paused = false;
    progress = jump || reducedMotion() ? 1 : 0;
    if (step >= 4) {
      const bins = new Uint8Array((batch.limit + 1) ** 2);
      const bin = (i: number) => group[i].cyan * (batch.limit + 1) + group[order[i]].yellow;
      for (const i of original) bins[bin(i)]++;
      for (const i of original) overlaps[i] = bins[bin(i)];
    }
    describe(message || stepText(step + 1, steps.length) + " · " + steps[step]);
    draw();
  }

  function describe(message?: string) {
    const free = step === last, mixed = order !== original;
    playKey.style.display = back.style.display = free ? "none" : "";
    follow.style.display = fresh.style.display = free ? "" : "none";
    experiment.style.display = free ? "flex" : "none";
    back.disabled = step === 0;
    next.textContent = free ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next");
    markRestart(next, free);
    mix.textContent = mixed ? tr("还给原主", "Restore pairs") : tr("打乱黄光", "Mix yellow");
    vary.textContent = varied ? tr("变得一样大", "Equal sizes") : tr("有大有小", "Vary sizes");
    const j = order[selected], u = group[selected].cyan, v = group[j].yellow;
    const pair = tr(`${selected + 1} 号的青光（${u}）配上了 ${j + 1} 号的黄光（${v}）。`,
      `Cyan ${u} from cell ${selected + 1} is paired with yellow ${v} from cell ${j + 1}.`);
    out.textContent = message || pair;
    canvas.tabIndex = step >= 4 ? 0 : -1;
    canvas.style.cursor = step >= 4 ? "pointer" : "";
    if (step < 4) {
      const end = batch.trail[step < 3 ? 5 + step : batch.trail.length - 1];
      canvas.setAttribute("aria-label", tr(`同一只细菌，青光向右 ${end.cyan} 格，黄光向上 ${end.yellow} 格。`,
        `One cell. Cyan takes the dot ${end.cyan} squares right, yellow ${end.yellow} squares up.`));
      note.textContent = tr("两种光在细菌里混在一起，画成左青右黄，方便比较。", "The colours mix inside a cell. We show them side by side for comparison.");
      return;
    }
    canvas.setAttribute("aria-label", pair + tr(`青光合计 ${art.totalA}，黄光合计 ${art.totalB}。用方向键换一只。`,
      ` Cyan total ${art.totalA}, yellow total ${art.totalB}. Use the arrow keys to select another cell.`));
    if (!mixed) {
      note.textContent = tr("点一只细菌或一个点，圈就跟着它走。点越粗，叠在一起的读数越多。", "The ring follows one cell. Tap a cell or dot to switch. Larger dots mark overlaps.");
    } else if (j === selected) {
      note.textContent = tr("这只碰巧配回了自己的黄光。点另一个试试。", "This cell got its own yellow reading by chance. Tap another dot.");
    } else {
      note.textContent = tr("点细菌或图上的点，看看青光来自哪只（实圈），黄光来自哪只（虚圈）。", "Tap a cell or dot to trace the cyan reading (solid ring) and the yellow one (dashed ring).");
    }
  }

  function draw() {
    art.background();
    const t = easeInOut(progress);
    if (step < 4) {
      const end = batch.trail.length - 1;
      const n = 7 + (end - 7) * progress;
      const count = step === 3 ? Math.floor(n) + easeInOut(n % 1) : step === 0 ? 5 : 4 + step + t;
      art.one(batch.trail, count);
      return;
    }
    // A shuffle leaves all x coordinates alone. The cells and marginal
    // counts stay on their original layer, including the donor's own glow.
    for (const i of original) {
      const a = group[i].cyan, b = group[order[i]].yellow;
      x[i] = step === 4 ? a : startX[i] + (a - startX[i]) * t;
      y[i] = step === 4 ? b : startY[i] + (b - startY[i]) * t;
    }
    const px = art.X(x[selected]), py = art.Y(y[selected]);
    if (order !== original || (step === last && progress < 1 && startX[selected] === group[selected].cyan)) {
      const old = art.Y(group[selected].yellow);
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px, old); ctx.lineTo(px, py); ctx.stroke();
      ctx.setLineDash([]);
      circle(ctx, px, old, 5);
      ctx.stroke();
    }
    ctx.globalAlpha = step === 4 ? t : 1;
    ctx.strokeStyle = C.paper; ctx.lineWidth = 0.7;
    for (const i of original) {
      dot(ctx, art.X(x[i]), art.Y(y[i]), 2.8 + Math.min(2, overlaps[i] - 1) * t, C.inkSoft);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    art.focus(px, py);
    art.pair(selected, order[selected]);
  }

  function select(i: number) {
    play.set(false);
    selected = (i + COUNT) % COUNT;
    progress = 1;
    describe();
    draw();
  }

  canvas.onclick = event => {
    if (step < 4) return;
    const r = canvas.getBoundingClientRect();
    const px = (event.clientX - r.left) * s.w / r.width, py = (event.clientY - r.top) * s.h / r.height;
    let best = 22, pick = -1;
    // Cycle through coincident points on repeated taps.
    for (let offset = 1; offset <= COUNT; offset++) {
      const i = (selected + offset) % COUNT;
      const d = Math.min(Math.hypot(px - art.cx(i), py - art.cy(i)), Math.hypot(px - art.X(x[i]), py - art.Y(y[i])));
      if (d < best) { best = d; pick = i; }
    }
    if (pick >= 0) select(pick);
  };
  canvas.onkeydown = event => {
    if (step < 4) return;
    const delta: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -12, ArrowDown: 12 };
    if (!delta[event.key]) return;
    event.preventDefault();
    select(selected + delta[event.key]);
  };
  layout();
  change(true);
  guide(el, (phase, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      selected = drop = 0;
      batch = sample(FIRST);
      // The starting coordinates matter as much as the destination.
      // Replay both shuffles in order, always finishing a move before
      // taking the starting coordinates of the next one.
      advance(Math.min(phase, 4), true);
      for (let n = 5; n <= phase; n++) {
        if (n <= last) advance(n);
        else if (n === 8 || n === 11) changeSizes();
        else mixYellow();
        progress = 1;
        draw();
      }
    }
    progress = tick / 100;
    draw();
  });
  play.animate(el, dt => {
    if (paused) return;
    if (progress < 1) {
      const seconds = step === 3 ? (batch.trail.length - 8) * 0.15 : step < 3 ? 0.56 : 0.8;
      progress = Math.min(1, progress + dt / seconds);
      draw();
    } else if (play.isPlaying()) {
      if (step === last) play.set(false);
      else if (play.read(dt)) advance(step + 1);
    }
  }, () => !paused && progress < 1);
}
