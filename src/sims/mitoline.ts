import { stepPlayer } from "./step-player";
import { button, C, guide, markRestart, readout, reducedMotion, row, slider, stage, stagePoint, stepText } from "./lib";
import { tr } from "../i18n";
import { EDGE, Experiment, Runs, TRIALS, experiment, runs } from "./mitoline-model";
import { ROW_HEIGHT, ROW_TOP, closeUp, descendants, distribution, table, transfers } from "./mitoline-art";

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 2.1, 502, () => draw());
  const ctl = row(host);
  const extra = row(host, "controls experiment-controls");
  const out = readout(host);
  const still = reducedMotion();
  const steps = [
    tr("父亲有一颗自私的红点，母亲只有普通的绿短棒。", "The father has one selfish red dot, the mother only ordinary green rods."),
    tr("父母各传五颗，这一次，父亲那颗红的也给复制过去了。", "With five copies from each parent, the father’s red dot makes it across this time."),
    tr("换成只从母亲那里复制十颗，父亲那颗红的就留在原地。", "Take all ten copies from the mother and the father’s red dot stays behind."),
    tr("先只从母亲传，甲乙两群各有十家、十颗红点，平均一样健康。", "For the mother-only trial, both groups start with ten families, ten red dots and the same average health."),
    tr(`一颗红点被复制的机会是绿棒的 ${1 + EDGE} 倍，可红点越多，这家越难当上母亲。`,
      `A red dot is ${1 + EDGE} times as likely to be copied as a green rod, but cells with more red are less likely to be mothers.`),
    tr("给第一个孩子抽一位母亲，再从她那里抽十次，同一颗也能抽好几回。", "Pick a mother for the first child, then draw ten copies from her, with repeats allowed."),
    tr("其余九个孩子也这么抽，这一代一共有几颗红的？", "Repeat for the other nine children and count the red copies in this generation."),
    tr(`同一批亲代重抽 ${TRIALS} 次，拖一拖，把乙组的十颗红点分给更多家。`, `Try the same parents ${TRIALS} times and spread B’s ten red dots among more families.`),
  ];
  const live = steps.length;
  let step = 0, gen = 0, many = false;
  const initialSeed = 17385, exampleSeed = 1181;
  let seed = initialSeed, tableSeed = exampleSeed;
  let pair = start();
  const layouts = new Map<number, Experiment>();
  function layout(n: number) {
    if (!layouts.has(n)) layouts.set(n, experiment(n, tableSeed));
    return layouts.get(n)!;
  }
  let arms = [layout(10), layout(1)];
  let moves: ReturnType<typeof transfers> = [];
  let previous = snapshot();
  let focus = -1, id = -1;
  let t = 1, elapsed = 0, frozen = false;

  function start() {
    return [runs("both", seed), runs("one", seed)];
  }
  function snapshot() {
    return pair.map(arm => Array.from(many ? arm.hist : arm.bins));
  }

  const play = stepPlayer(ctl, false, playing => {
    frozen = !playing;
    if (playing && t === 1 && el.dataset.lectureStep === undefined) forward();
  });
  const playKey = ctl.querySelector<HTMLButtonElement>(".btn-play")!;
  const next = button(ctl, "", () => {
    play.set(false);
    forward();
  }, "btn-primary");
  const back = button(ctl, tr("上一步", "Back"), () => {
    play.set(false);
    step--;
    if (step === 4) spread.set(1);
    update();
  });
  const again = button(ctl, tr("↺ 重跑", "↺ Replay"), () => reset(false));
  const resample = button(ctl, tr("重抽", "Redraw"), () => {
    play.set(false);
    tableSeed += 7919;
    layouts.clear();
    arms = [layout(10), layout(arms[1].families)];
    update();
  });
  const spread = slider(extra, {
    label: tr("乙组有红点的家庭", "Families with red in B"), min: 1, max: 10, step: 1, value: 1,
    fmt: n => tr(`${n} 家`, String(n)),
    onInput(n) {
      const old = arms[1].cells;
      arms[1] = layout(n);
      if (step !== 7) return;
      moves = transfers(old, arms[1].cells);
      t = still ? 1 : 0;
      s.canvas.setAttribute("aria-label", out.textContent + tableResult(arms));
      if (still) draw();
    },
  });
  const sliderBox = spread.input.parentElement!;
  sliderBox.style.width = "100%";
  spread.input.style.flex = "1";
  spread.input.style.minWidth = "50px";
  spread.input.style.height = "40px";
  sliderBox.lastElementChild!.setAttribute("style", "min-width: 36px");
  const view = button(extra, "", () => {
    many = !many;
    focus = -1;
    previous = snapshot();
    update(false);
  });
  const fresh = button(extra, tr("换一批", "New runs"), () => {
    seed += 7919;
    reset(false);
  });
  const restart = button(extra, tr("↺ 从头看", "↺ Start over"), () => reset(true));
  const close = button(ctl, tr("回到分布", "Back to chart"), () => {
    id = -1;
    update(false);
    s.canvas.focus({ preventScroll: true });
  });
  const another = button(ctl, tr("同格下一家", "Next in row"), () => inspect(focus));
  const generation = document.createElement("strong");
  generation.className = "experiment-result";
  s.canvas.after(generation);
  next.dataset.action = "advance";
  view.dataset.action = "many";
  fresh.dataset.action = resample.dataset.action = "experiment";
  close.dataset.action = "return";
  playKey.dataset.action = "run";
  markRestart(restart, true);
  markRestart(again, true);
  for (const controls of [ctl, extra]) {
    controls.style.columnGap = "8px";
    controls.querySelectorAll("button").forEach(b => b.style.minHeight = "40px");
  }

  function reset(intro: boolean) {
    play.set(false);
    if (intro) {
      step = 0;
      seed = initialSeed;
      tableSeed = exampleSeed;
      layouts.clear();
      arms[0] = layout(10);
      spread.set(1);
      many = false;
    }
    gen = 0;
    focus = id = -1;
    pair = start();
    previous = snapshot();
    update(false);
  }

  function forward() {
    if (step < live) {
      step++;
      if (step === 7) play.set(false);
    } else {
      previous = snapshot();
      pair.forEach(arm => arm.advance());
      gen++;
      focus = -1;
      if (gen === 40) play.set(false);
    }
    update();
  }

  function inspect(target: number) {
    const cells = pair[Math.floor(target / 11)].cells;
    const bin = target % 11;
    if (!cells.includes(bin)) return;
    play.set(false);
    focus = target;
    id = cells.indexOf(bin, id + 1);
    if (id < 0) id = cells.indexOf(bin);
    update();
    if (document.activeElement !== another) close.focus({ preventScroll: true });
  }

  function interactive() {
    return step === live && !many && id < 0;
  }
  s.canvas.addEventListener("click", e => {
    if (!interactive()) return;
    const [x, y] = stagePoint(s, e);
    const bin = Math.floor((y - ROW_TOP) / ROW_HEIGHT);
    if (bin >= 0 && bin <= 10) inspect((x < s.w / 2 ? 0 : 11) + bin);
  });
  s.canvas.addEventListener("keydown", e => {
    if (!interactive()) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inspect(focus < 0 ? pair[0].bins.findIndex(Boolean) : focus);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    play.set(false);
    const side = e.key === "ArrowLeft" ? 0 : e.key === "ArrowRight" ? 1 : Number(focus >= 11);
    let bin = focus < 0 ? 0 : focus % 11;
    const delta = e.key === "ArrowUp" ? 10 : 1;
    if (focus >= 0 && (e.key === "ArrowDown" || e.key === "ArrowUp")) bin = (bin + delta) % 11;
    while (!pair[side].bins[bin]) bin = (bin + delta) % 11;
    focus = side * 11 + bin;
    update(false);
  });

  function show(element: HTMLElement, visible: boolean) {
    element.style.display = visible ? "" : "none";
  }

  function update(moving = true) {
    moves = [];
    const chart = step === live && id < 0;
    const adjusting = step === 7;
    generation.hidden = !chart;
    if (chart) generation.textContent = tr(`第 ${gen} 代`, `Generation ${gen}`);
    show(playKey, id < 0 && !adjusting);
    show(next, id < 0);
    next.textContent = chart ? tr("下一代", "+1 gen") : adjusting ? tr("看两种传法", "Compare modes")
      : step === 6 ? tr(`看 ${TRIALS} 次`, `${TRIALS} trials`) : tr("下一步", "Step");
    show(back, step > 0 && step < live);
    show(again, chart);
    show(resample, step === 6 || adjusting);
    show(extra, adjusting || chart);
    show(sliderBox, adjusting);
    for (const b of [view, fresh, restart]) show(b, chart);
    view.textContent = many ? tr("看各家", "Families") : tr(`${TRIALS} 局`, `${TRIALS} runs`);
    show(close, id >= 0);
    show(another, id >= 0 && pair[Math.floor(focus / 11)].bins[focus % 11] > 1);
    s.canvas.tabIndex = interactive() ? 0 : -1;
    s.canvas.style.cursor = interactive() ? "pointer" : "";
    const text = step < live ? stepText(step + 1, live) + " · " + steps[step] : report(pair, gen, many, focus, id);
    out.textContent = text;
    let detail = "";
    if (step === 6) detail = tr(` 甲有 ${arms[0].first} 颗红点，乙有 ${arms[1].first} 颗。`,
      ` Red dots in offspring, A ${arms[0].first}, B ${arms[1].first}.`);
    if (step === 7) detail = tableResult(arms);
    if (chart) {
      const [a, b] = pair.map(p => many ? p.totals.filter(n => n > 180).length : p.totals[0]);
      detail = many ? tr(` 双亲有 ${a} 局红点过半，只从母亲传有 ${b} 局。`, ` Red majority in ${a} runs with both parents, ${b} with mothers only.`)
        : tr(` 红点数，双亲 ${a}，母亲 ${b}。方向键选格，回车看孩子。`, ` Red counts, both ${a}, mother ${b}. Arrows select a row, Enter shows offspring.`);
    }
    s.canvas.setAttribute("aria-label", (chart ? generation.textContent + " · " : "") + text + detail);
    t = still || !moving ? 1 : 0;
    elapsed = 0;
    frozen = false;
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    c.lineJoin = c.lineCap = "round";
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    // Both non-interactive charts have compact artwork. Use its shorter
    // aspect ratio on narrow phones. The tappable family rows stay 40 px tall.
    const compact = w < 340 && (step === 7 || many);
    const ratio = compact ? `${w} / 360` : "";
    if (s.canvas.style.aspectRatio !== ratio) {
      s.canvas.style.aspectRatio = ratio;
      s.canvas.style.height = (compact ? 360 : h) + "px";
    }
    const height = compact ? 360 : el.dataset.lectureStep === undefined ? h : s.canvas.clientHeight || h;
    const frame = height === h ? s : { ...s, h: height };
    c.save();
    c.scale(1, h / height);
    if (step < 3) closeUp(frame, pair, step, t, live);
    else if (step < live) table(frame, arms, step, t, moves,
      el.dataset.lectureStep === undefined || el.dataset.lectureTick === "101");
    else if (id >= 0) descendants(frame, pair[Number(focus >= 11)], id, t);
    else distribution(frame, pair, many, previous, t, focus);
    c.restore();
  }

  play.animate(host, dt => {
    if (frozen) return;
    if (t < 1) {
      const duration = moves.length ? 0.28 : step === 1 || step === 2 ? 2 : step === 5 ? 1.6 : step === live ? 0.4 : 0.7;
      t = Math.min(1, t + dt / duration);
      draw();
      return;
    }
    if (!play.isPlaying()) return;
    if (step === live ? (elapsed += dt) >= 0.34 : play.read(dt)) forward();
  }, () => !frozen && t < 1);
  update(false);

  // Handing back the chart changes its height without changing its width.
  if (import.meta.env.VITE_BETA === "1") new ResizeObserver(draw).observe(s.canvas);

  // The slider's three legs are the histogram, the outward sweep and the
  // return. Derive both ends of each move even when the reader skips frames.
  function showTable(tick: number) {
    const families = Math.min(tick, 2000 - tick) / 100;
    const n = Math.max(1, tick > 1000 ? Math.floor(families) : Math.ceil(families));
    if (tick > 1900 && tableSeed === exampleSeed) {
      tableSeed += 7919;
      layouts.clear();
      arms[0] = layout(10);
    }
    if (arms[1] !== layout(n)) spread.set(n);
    if (tick <= 100) {
      t = tick / 100;
    } else {
      const from = tick > 1000 ? n + 1 : n - 1;
      t = (tick % 100 || 100) / 100;
      moves = t === 1 ? [] : transfers(layout(from).cells, arms[1].cells);
    }
  }

  guide(el, (part, tick, prior) => {
    if (prior < 0) {
      play.set(false);
      step = Math.min(part, live);
      many = part === 9 || part === 10;
      seed = initialSeed + (part === 10 ? 7919 : 0);
      if (tableSeed !== exampleSeed) {
        tableSeed = exampleSeed;
        layouts.clear();
      }
      arms[0] = layout(10);
      spread.set(1);
      reset(false);
    }
    if (part === 7) showTable(tick);
    else if (part === 11) {
      // Select the first cell with one red copy, just like tapping row 1.
      focus = 1;
      id = tick ? pair[0].cells.indexOf(1) : -1;
      if (prior <= 0) update(false);
      t = tick / 100;
    } else if (part >= live) {
      const target = Math.ceil(tick / 100);
      while (gen < target) {
        previous = snapshot();
        pair.forEach(arm => arm.advance());
        gen++;
      }
      if (prior < 0 || target !== Math.ceil(prior / 100)) update(false);
      t = (tick % 100 || 100) / 100;
      const running = tick > 100 && tick < 4000 && (tick !== 2000 || part === 10);
      if (play.isPlaying() !== running) play.set(running);
    } else t = Math.min(1, tick / 100);
    draw();
  });
  el.addEventListener("lecture-step", () => {
    if (el.dataset.lectureStep !== undefined) return;
    draw();
  });
}

function tableResult(arms: Experiment[]) {
  const [a, b] = arms.map(arm => (arm.expected * 100).toFixed(1));
  return tr(` 预计红点占比，甲 ${a}%，乙 ${b}%。`, ` Expected red share, A ${a}%, B ${b}%.`);
}

function report(pair: Runs[], gen: number, many: boolean, focus: number, id: number) {
  const prefix = id >= 0 ? tr(`第 ${gen} 代 · `, `Generation ${gen} · `) : "";
  const arm = pair[Number(focus >= 11)];
  if (id >= 0) {
    const copies = arm.trace.flat().filter(c => c.parent === id);
    if (!copies.length) return prefix + tr(`这家有 ${arm.cells[id]} 颗红点，这一回没有孩子从它这里复制线粒体。`,
      `This family had ${arm.cells[id]} red dots and passed on no copies at all.`);
    const red = copies.filter(c => c.slot < arm.cells[id]).length;
    const changed = copies.filter(c => c.red && c.slot >= arm.cells[id]).length;
    if (changed) return prefix + tr(`传出的拷贝里，${red} 颗抄自红点，还有 ${changed} 颗是绿棒突变成的。`,
      `Of the copies passed on, ${red} came from red dots and ${changed} turned red by mutation.`);
    return prefix + tr(`这家有 ${arm.cells[id]} 颗红的，传出的 ${copies.length} 份里有 ${red} 份抄自红点。`,
      `This family has ${arm.cells[id]} red. Of ${copies.length} copies passed on, ${red} came from red dots.`);
  }
  if (many && gen > 1) {
    const n = pair[1].hist[0];
    return prefix + tr(`只从母亲传的 ${TRIALS} 局里，${n} 局暂时没有红点，新突变还可能带来红点。`,
      `Of ${TRIALS} mother-only runs, ${n} have no red dots now. Mutations can bring red back.`);
  }
  if (many) return prefix + tr(`按整群红点数给 ${TRIALS} 局分组，第一代固定，第二代起各自重抽。`,
    `${TRIALS} runs grouped by total red copies. All repeat the first generation, then draw afresh.`);
  if (focus >= 0) {
    const n = arm.bins[focus % 11];
    return prefix + tr(`${focus >= 11 ? "只从母亲传" : "双亲各半"}，有 ${n} 家各带 ${focus % 11} 颗红点，按回车看孩子。`,
      `${focus >= 11 ? "Mother only" : "Both parents"} · ${n} families with ${focus % 11} red each. Enter shows offspring.`);
  }
  return prefix + (gen === 0 ? tr("两边都从同样的 36 家出发，点左边「1」旁的横条，看刚才的父亲还传给了谁。", "Both sides start with the same 36 families. Tap the left bar beside 1 to trace the father’s other children.")
    : tr("中间是每家有几颗红点，两侧是这样的家庭各有几家，点横条看孩子。", "The middle shows red dots per family. The bars count families. Tap one to trace its offspring."));
}
