// After the dose bet: follow one cell, then read 24 independent rows two ways.
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, guide, markRestart, readout, reducedMotion, row, slider, stage, stepText } from "./lib";
import { FlagBatch, HISTORY, blueCounts, blueEdge } from "./flag-model";
import { drawExample, drawRows } from "./flag-readings-art";

const FIRST_BATCH = 97;
const EXAMPLE = 6;
const CHECKPOINT = 100;

export function mountReadings(el: HTMLElement, cells: HTMLCanvasElement[]) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.8, 456, draw, 1.25);
  const controls = row(host);
  controls.style.gap = "6px";
  const still = reducedMotion();
  let seed = FIRST_BATCH, batch = new FlagBatch(seed);
  let dose = 1, changed = -1, window = HISTORY;
  let carry = 0, jump = 0;
  const play = stepPlayer(controls, false, (running) => {
    carry = 0;
    if (batch.step >= HISTORY) {
      if (running) s.canvas.setAttribute("aria-label", tr("同一批细胞的两种读法，暂停可听各排的蓝格数。", "Two readings of the same rows. Pause for the blue cell counts."));
      else describeRows(batch.average(window));
    }
    if (el.dataset.lectureStep !== undefined) return;
    if (running && batch.step === EXAMPLE - 1) prepare(HISTORY);
    if (running && still && batch.step >= HISTORY) prepare(batch.step + CHECKPOINT);
  });
  const next = button(controls, tr("下一步", "Next step"), () => {
    if (play.isPlaying()) play.set(false);
    if (batch.step < EXAMPLE - 1) {
      while (batch.step < EXAMPLE - 1) batch.advance(dose);
    } else if (batch.step < HISTORY) {
      prepare(HISTORY);
      return;
    } else {
      batch.advance(dose);
    }
    draw();
  }, "btn-primary");
  const change = button(controls, "", () => {
    dose = 3 - dose;
    changed = batch.step;
    play.set(!still);
    sync();
    draw();
    if (still) prepare(changed + CHECKPOINT);
  });
  const reset = button(controls, tr("↺ 重来", "↺ Reset"), () => {
    seed = FIRST_BATCH;
    restart();
    sync();
    range.set(HISTORY);
  });
  markRestart(reset, true);

  const options = row(host);
  options.style.gap = "10px";
  const range = slider(options, {
    label: tr("平均几次", "Readings"), min: 8, max: HISTORY, step: 1, value: window,
    fmt: String,
    onInput: (v) => {
      if (play.isPlaying()) play.set(false);
      window = v;
      draw();
    },
  });
  range.input.parentElement!.style.cssText = "flex:1;min-width:0";
  range.input.style.cssText = "flex:1;min-width:40px;width:0;height:40px;margin:0";
  (range.input.nextElementSibling as HTMLElement).style.minWidth = "28px";
  const again = button(options, tr("换一批", "New batch"), () => {
    seed++;
    restart();
    prepare(HISTORY);
  });
  next.dataset.action = "advance";
  change.dataset.action = "double";
  controls.querySelector<HTMLElement>(".btn-play")!.dataset.action = "running";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  for (const b of host.querySelectorAll("button")) {
    b.style.minHeight = b.style.minWidth = "40px";
    b.style.padding = "6px";
  }

  function restart() {
    play.set(false);
    batch = new FlagBatch(seed);
    dose = 1;
    changed = -1;
    jump = 0;
  }

  function sync() {
    for (const b of [next, change, again, range.input, controls.querySelector("button")!]) b.disabled = jump > 0;
    if (jump) return;
    const many = batch.step >= HISTORY;
    next.textContent = many ? tr("走一步", "Step") : tr("下一步", "Next step");
    next.classList.toggle("btn-primary", !many);
    change.textContent = dose === 1 ? tr("源加倍", "2× source") : tr("源复原", "1× source");
    change.style.display = many ? "" : "none";
    options.style.display = many ? "" : "none";
  }

  // Preparing a full 160-reading history must not block a phone for a whole batch.
  function prepare(until: number) {
    play.set(false);
    jump = until;
    sync();
    out.textContent = last = tr("正在数每一排的分子……", "Counting molecules in all 24 rows…");
  }

  let last = "";
  function draw() {
    if (jump) return;
    const { step, counts } = batch;
    const avg = batch.average(window);
    if (step < HISTORY) {
      const n = step + 1;
      const sentence = n === 1
        ? tr(`第 9 格数到 ${counts[8]} 个分子，还差一点才够变蓝。`,
          `Cell 9 counts ${counts[8]} molecules, just shy of turning blue.`)
        : n < EXAMPLE ? tr("分子进进出出，这一格每次能数到多少？", "Molecules wander in and out. How many are here now?")
        : tr(`这次有 ${counts[8]} 个，够变蓝了，可六次平均只有 ${avg[8].toFixed(1)} 个，还是白的。`,
          `The latest count of ${counts[8]} gives blue, but the six readings average ${avg[8].toFixed(1)}, still white.`);
      out.textContent = last = stepText(n === 1 ? 1 : 2, 3) + " · " + sentence;
      drawExample(s, batch, cells, avg[8]);
      s.canvas.setAttribute("aria-label", sentence);
      return;
    }

    const since = changed < 0 ? -1 : step - changed;
    const target = blueEdge(dose);
    const sentence = since < 0 ? stepText(3, 3) + " · " +
      tr("同样的 24 排细胞，左边只看这一次，右边取平均，哪边的蓝边更齐？",
        "Read the same 24 rows twice. Which blue edge is straighter, the latest count or the average?")
      : since < CHECKPOINT ? tr("源变了，虚线标出浓度重新稳定后的蓝边，看哪边先跟上。", "The dashed line marks where blue will end once the new gradient settles. Which side catches up first?")
      : since < window ? tr("拖一拖滑块，看看平均里还剩几次旧读数，蓝边离虚线还有多远？", "Drag the slider. How many old readings still count, and how far is blue from the dashed line?")
      : tr("旧读数都换掉了，分子也得花时间扩散，蓝边跟上了吗？", "The old readings are gone, but diffusion takes time too. Has blue caught up?");
    if (last !== sentence) out.textContent = last = sentence;
    const comparing = el.dataset.lectureStep === "0" && el.dataset.lectureTick === String(HISTORY);
    drawRows(s, batch, avg, window, dose, since, target, !comparing);
    if (!play.isPlaying()) describeRows(avg);
  }

  function describeRows(avg: Float64Array) {
    const target = blueEdge(dose);
    const describe = (data: ArrayLike<number>) => {
      const { min, max, mean } = blueCounts(data);
      return tr(`每排蓝格 ${min} 到 ${max} 个，平均 ${mean.toFixed(2)} 个。`,
        `${min} to ${max} blue cells per row, mean ${mean.toFixed(2)}.`);
    };
    const current = describe(batch.counts), averaged = describe(avg);
    s.canvas.setAttribute("aria-label", tr(`稳态目标每排 ${target} 个蓝格。只看此刻，${current}取最近 ${window} 次平均，${averaged}`,
      `Target of ${target} blue cells per row. Latest count, ${current} Mean of ${window} readings, ${averaged}`));
  }

  play.animate(host, (dt) => {
    if (jump) {
      const deadline = performance.now() + 5;
      do batch.advance(dose); while (batch.step < jump && performance.now() < deadline);
      if (batch.step < jump) return;
      jump = 0;
      sync();
      draw();
      return;
    }
    if (!play.isPlaying()) return;
    carry += dt;
    if (batch.step < HISTORY) {
      if (batch.step === EXAMPLE - 1) {
        if (play.read(dt)) prepare(HISTORY);
        return;
      }
      if (carry < 0.3) return;
      carry = 0;
      do batch.advance(dose); while (still && batch.step < EXAMPLE - 1);
    } else {
      if (carry < 1 / 36) return;
      while (carry >= 1 / 36) {
        carry -= 1 / 36;
        batch.advance(dose);
        if (changed >= 0 && batch.step - changed === CHECKPOINT) {
          play.set(false);
          break;
        }
      }
    }
    draw();
  }, () => jump > 0);
  sync();
  draw();
  // Each side reads the same batch. The source changes at observation
  // 160. Phase two scrubs the window with the molecular clock stopped.
  guide(el, (part, tick, previous) => {
    if (previous < 0) {
      seed = FIRST_BATCH;
      restart();
    }
    changed = part ? HISTORY : -1;
    dose = part ? 2 : 1;
    const at = part === 0 ? Math.min(tick, HISTORY) : HISTORY + (part === 1 ? tick : CHECKPOINT + (part === 3 ? tick : 0));
    while (batch.step < at) batch.advance(batch.step < HISTORY ? 1 : dose);
    const count = part === 2 ? HISTORY - tick : part === 3 ? 8 : HISTORY;
    const running = part === 3 && tick < 270;
    sync();
    if (window !== count) range.set(count);
    else draw();
    if (play.isPlaying() !== running) play.set(running);
  });
}
