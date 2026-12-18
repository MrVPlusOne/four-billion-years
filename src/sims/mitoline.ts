// Follow the first child's ten copies, then pull back to its place in the grid.
import { NARROW, Stage, animate, button, C, circle, easeInOut as ease, label, legend, lineChart, mix, playButton, readout, row, segmented, stage, stepDots, stepText } from "./lib";
import { disc, line, plate } from "./illustration";
import { tr } from "../i18n";
import { CELLS, Mode, MitoWorld, PER_CELL, fitness, makeMitoWorld, meanFitness, mitoGeneration, totalSelfish } from "./mitoline-model";
import { capsulePath, lerp } from "./cell-kit";
import { hostSurface } from "./symbiosis-art";

const WEAK = mix(C.paper, C.dead, 0.32);
const SICK = mix(C.paper, C.dead, 0.58);
const GREEN = C.ok;
const RED = C.selfish;
const COLS = 6;
const HIST = 120;
const PULL_BACK = 5.4;

interface Cell { x: number; y: number; r: number }
interface Birth {
  mother: boolean[];
  father: boolean[];
  child: boolean[];
  slots: number[];
  both: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 460, () => draw(), 1.5);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    if (time < 2.25) time = 2.25;
    else if (time < 4.6) time = 4.6;
    else if (time < PULL_BACK + 1) time = PULL_BACK + 1;
    else advance();
    since = 0.35;
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  let mode: Mode = "both";
  segmented(ctl, "", [
    { label: tr("从父母双方各得一半", "Half from each parent"), value: "both" as Mode },
    { label: tr("只从母亲那里得", "All from the mother"), value: "one" as Mode },
  ], mode, (v) => {
    mode = v;
    reset();
  });
  const out = readout(host);

  let w: MitoWorld;
  let selfishHist: number[];
  let healthHist: number[];
  let birth: Birth;
  let time = 0;
  let since = 0;
  let description = "";
  function describe(text: string) {
    if (description !== text) out.innerHTML = description = text;
  }

  function reset() {
    w = makeMitoWorld(mode);
    selfishHist = [totalSelfish(w)];
    healthHist = [meanFitness(w)];
    const parents = w.cells;
    // Replay the same first draw in both modes: a green mother and a father
    // with one red mitochondrion. Subsequent generations use fresh draws.
    let seed = 7230;
    const slots = advance(() => (seed = seed * 16807 % 2147483647) / 2147483647);
    // The non-contributing father isn't in the mother's-only pedigree.
    const [mother, father = 0] = w.parents[0];
    birth = { mother: parents[mother], father: parents[father], child: w.cells[0], slots, both: mode === "both" };
    time = since = 0;
    draw();
  }

  function advance(random = Math.random) {
    const from = mitoGeneration(w, random);
    selfishHist.push(totalSelfish(w));
    healthHist.push(meanFitness(w));
    if (selfishHist.length > HIST) {
      selfishHist.shift();
      healthHist.shift();
    }
    return from;
  }

  function draw() {
    const { ctx, w: W, h: H } = s;
    const narrow = W < NARROW;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
    const grid = narrow ? { w: W, h: W * 0.9 } : { w: H * 1.05, h: H };
    const cw = (grid.w - 16) / COLS;
    const ch = (grid.h - 16) / Math.ceil(CELLS / COLS);
    const rad = Math.min(cw, ch) * 0.4;
    const both = mode === "both";
    const pull = ease(time - PULL_BACK);
    const appear = w.generation === 1 ? 1 : ease(since / 0.35);
    if (pull > 0) {
      ctx.globalAlpha = pull * (0.7 + 0.3 * appear);
      w.cells.forEach((mitos, i) => {
        if (i === 0 && pull < 1) return; // The close-up is moving into this space.
        const x = 8 + (i % COLS + 0.5) * cw;
        const y = 8 + (Math.floor(i / COLS) + 0.5) * ch;
        const r = rad * (0.85 + 0.15 * appear);
        drawCell(ctx, { x, y, r }, mitos, both);
        if (i === 0 && w.generation === 1) outline(ctx, { x, y, r }, C.energy);
      });
      ctx.globalAlpha = 1;
    }
    if (pull < 1) {
      drawBirth(s, birth, time, pull, { x: 8 + cw / 2, y: 8 + ch / 2, r: rad });
      const phase = time < 0.7 ? 1 : time < 4.15 ? 2 : 3;
      stepDots(ctx, phase, 3, W / 2, 15);
      const action = phase === 1 ? tr("父亲有一颗红的，母亲一颗也没有。", "Only the father has a red mitochondrion.")
        : phase === 2 ? (both ? tr("父母各传来五颗，留意最后那颗红的。", "Five copies from each parent. Watch the last red one.")
          : tr("十颗都从母亲这里来。", "All ten copies come from the mother."))
        : both ? tr("孩子也有了一颗红的。", "The child now has a red copy too.")
          : tr("父亲那颗红的没能传过去。", "The father’s red copy stayed behind.");
      describe(stepText(phase, 3) + " · " + action);
      return;
    }

    const chart = narrow ? { x: 34, y: grid.h + 42, w: W - 48, h: H - grid.h - 68 } : { x: grid.w + 46, y: 46, w: W - grid.w - 60, h: H - 86 };
    lineChart(ctx, chart, [
      { data: selfishHist, color: RED },
      { data: healthHist, color: GREEN },
    ], {
      xmax: Math.max(24, selfishHist.length - 1), ymin: 0, ymax: 1, yTicks: [0, 0.5, 1], yFmt: (v) => `${v * 100}%`, xLabel: tr("代 →", "generations →"),
    });
    legend(ctx, [
      { color: GREEN, label: tr("平均健康", "Mean health"), shape: "line" },
      { color: RED, label: tr("自私线粒体占比", "Selfish share"), shape: "line" },
    ], chart.x, chart.y - 32, chart.w);
    describe(tr(
      `第 <b>${w.generation}</b> 代 · 自私的线粒体占 <b>${Math.round(totalSelfish(w) * 100)}%</b> · 细胞的平均健康 <b>${Math.round(meanFitness(w) * 100)}%</b>`,
      `Generation <b>${w.generation}</b> · selfish mitochondria <b>${Math.round(totalSelfish(w) * 100)}%</b> · average cell health <b>${Math.round(meanFitness(w) * 100)}%</b>`,
    ));
  }

  animate(host, dt => {
    if (!play.isPlaying()) return;
    const prev = time;
    time += dt;
    if (time >= PULL_BACK + 1) {
      const settled = prev >= PULL_BACK + 1 && since >= 0.35;
      since += dt;
      if (since >= (w.generation === 1 ? 1.2 : 0.55)) {
        since = 0;
        advance();
      } else if (settled) return;
    }
    draw();
  });
  reset();
}

function drawBirth(s: Stage, birth: Birth, time: number, pull: number, target: Cell) {
  const { ctx, w: width, h: height } = s;
  const { mother, father, child, both, slots } = birth;
  const r = Math.min(width * 0.17, height * 0.14, height * 0.29 - 50);
  const mid = width / 2;
  const offset = Math.min(width / 4, height * 0.4);
  const mom = { x: mid + offset, y: height * 0.29, r };
  const dad = { x: mid - offset, y: mom.y, r };
  const baby = { x: lerp(mid, target.x, pull), y: lerp(height * 0.73, target.y, pull), r: lerp(r, target.r, pull) };
  const paternal = C.machine;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - 2 * pull);
  const names = { align: "center", size: width < NARROW ? 13 : 15, weight: 600, halo: false } as const;
  const titleY = Math.max(35, mom.y - r - 18);
  label(ctx, both ? tr("母亲传来 5 颗", "5 from mother") : tr("母亲传来 10 颗", "10 from mother"), mom.x, titleY, names);
  label(ctx, both ? tr("父亲传来 5 颗", "5 from father") : tr("父亲传来 0 颗", "0 from father"), dad.x, titleY, names);
  label(ctx, tr("孩子", "Child"), mid, height * 0.73 + r + 20, names);
  ctx.setLineDash([4, 5]);
  ctx.lineWidth = 1.5;
  for (const parent of both ? [mom, dad] : [mom]) {
    ctx.strokeStyle = parent === mom ? C.membrane : paternal;
    ctx.beginPath();
    ctx.moveTo(parent.x, parent.y);
    ctx.lineTo(mid, height * 0.73);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  drawCell(ctx, mom, mother, false);
  outline(ctx, mom, C.membrane);
  if (!both) ctx.globalAlpha *= 1 - 0.55 * ease(time);
  drawCell(ctx, dad, father, false);
  if (both) outline(ctx, dad, paternal);
  ctx.restore();

  drawCell(ctx, baby, [], both);
  outline(ctx, baby, C.energy);
  child.forEach((red, k) => {
    // Slots 0–4 are on the right, next to the mother. The red copy
    // travels alone once the green copies have settled.
    const parent = both && k >= PER_CELL / 2 ? dad : mom;
    const from = position(parent, slots[k]);
    const to = position(baby, k);
    const start = red ? 2.25 : 0.7 + 0.13 * (k % 5) + (both || k < 5 ? 0 : 1.55);
    const progress = ease((time - start) / (red ? 1.9 : 1.0));
    const x = lerp(from.x, to.x, progress) + (parent === dad ? -1 : 1) * r * 0.42 * Math.sin(progress * Math.PI);
    const y = lerp(from.y, to.y, progress);
    const radius = lerp(parent.r, baby.r, progress);
    if (red && !pull) {
      circle(ctx, x, y, radius * 0.225);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = RED;
      ctx.stroke();
    }
    rod(ctx, x, y, radius, lerp(from.angle, to.angle, progress), red);
  });
}

function position(cell: Cell, k: number) {
  const angle = (k + 0.5) / PER_CELL * 2 * Math.PI;
  return { x: cell.x + Math.sin(angle) * cell.r * 0.62, y: cell.y - Math.cos(angle) * cell.r * 0.62, angle };
}

// At close range show the turns of the inner membrane. In the population
// grid a single solid silhouette leaves room to count all ten copies.
const redCopy = disc(RED);
const greenCopy = plate(36, 18, c => {
  capsulePath(c, 18, 9, 34, 16, 0);
  c.fillStyle = GREEN; c.fill();
  c.strokeStyle = mix(GREEN, C.ink, 0.5); c.lineWidth = 1.6; c.stroke();
  line(c, "M6 9Q6 5 10 5C13 5 10 11 14 11S15 5 19 5S20 13 24 13S25 6 30 9", C.paper, 2);
});

function rod(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, angle: number, red: boolean) {
  if (r < 26) {
    if (red) circle(ctx, x, y, r * 0.155);
    else capsulePath(ctx, x, y, r * 0.34, r * 0.17, angle);
    ctx.fillStyle = red ? RED : GREEN;
    ctx.fill();
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  if (red) ctx.drawImage(redCopy, -r * 0.165, -r * 0.165, r * 0.33, r * 0.33);
  else ctx.drawImage(greenCopy, -r * 0.18, -r * 0.09, r * 0.36, r * 0.18);
  ctx.restore();
}

function outline(ctx: CanvasRenderingContext2D, cell: Cell, color: string) {
  circle(ctx, cell.x, cell.y, cell.r + 4);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function drawCell(ctx: CanvasRenderingContext2D, cell: Cell, mitos: boolean[], divided: boolean) {
  const { x, y, r } = cell;
  const f = mitos.length ? fitness(mitos) : 1;
  circle(ctx, x, y, r);
  if (r >= 30) hostSurface(ctx, x, y, r);
  else {
    ctx.fillStyle = f > 0.7 ? C.paper : f > 0.4 ? WEAK : SICK;
    ctx.fill();
    ctx.strokeStyle = f > 0.4 ? C.membrane : C.dead;
    ctx.lineWidth = 1.6; ctx.stroke();
  }
  mitos.forEach((red, k) => {
    const p = position(cell, k);
    rod(ctx, p.x, p.y, r, p.angle, red);
  });
  if (divided) {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.85);
    ctx.lineTo(x, y + r * 0.85);
    ctx.stroke();
  }
}
