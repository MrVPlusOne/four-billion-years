// Keep the simulated skin a grid: the marks inside a square count its hits.
import { C, FONT, NARROW, animate, arrow, betAnswered, button, guide, label, mix, playButton, readout, row, segmented, stage, stepDots } from "./lib";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { advance, makeTissue, mutantShare } from "./tissue-kit";
import { fitControls, walkthrough } from "./tissue-steps";
import { mountPatch } from "./tissue-zoom";
import { populationShare } from "./population-history";
import { tr } from "../i18n";

/**
 * Phones get fewer, larger cells so the marks stay readable. Fewer cells mean
 * fewer divisions, so a higher mutation rate keeps a lifetime's odds of cancer
 * about the same on both grids.
 */
const GRIDS = { wide: { cols: 48, rows: 24, mu: 0.005 }, narrow: { cols: 15, rows: 15, mu: 0.01 } };
/** Years of life per second, slow and fast: one lifetime takes 30 s or 10 s. */
const SPEEDS = [3, 9];
const MAX_YEARS = 90;
const COLORS = [C.ok, C.energy, C.selfish, C.selfish, C.selfish];
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, 1], [0, -1], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]]];

export function mount(el: HTMLElement): void {
  // No controls, accessible descriptions or canvas until the skin bet opens.
  const answered = betAnswered("skin", unlock);
  const waiting = document.createElement("div");
  waiting.textContent = tr("答过或跳过上面的眼皮问题，就能看细胞分裂了。", "Answer or skip the eyelid question above to watch a cell divide.");
  el.prepend(waiting);
  if (answered()) unlock();

  function unlock() {
    if (!answered()) return;
    waiting.remove();
    lifetime(el);
  }
}

function lifetime(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 470, () => draw(), 1.19);
  const tiles = cellTiles();
  const out = readout(host);
  const intro = walkthrough(s, host, out, [
    tr("每格一个细胞，带一个点的这格撬开了一道锁，正要分裂。", "The cell with one dot has picked one lock and is about to divide."),
    tr("一个后代留在原地，另一个抄错了，又开一道锁，挤掉了右边的邻居。", "One daughter stays put while a copying error gives the other a second hit as it takes the next square."),
    tr("再看同一次分裂，这回检查点拦下了抄错的后代，邻居还在。", "This time the checkpoint catches the faulty daughter, so the neighbour keeps its place."),
  ], division, tr("看一生", "Lifetime"), () => {
    showLifetime(true);
    previous = "";
    draw();
    ctl.querySelector("button")!.focus({ preventScroll: true });
  });
  const ctl = row(host);
  ctl.classList.add("experiment-controls");
  ctl.style.columnGap = "6px";
  ctl.style.display = "none";
  // Every screen follows the same 225 cells, including on taking over.
  const grid = () => s.w < NARROW || el.closest(".classroom") ? GRIDS.narrow : GRIDS.wide;
  let tissue = makeTissue(grid().cols, grid().rows);
  let seed = tissue.seed;
  let speed = SPEEDS[0];
  let elapsed = 0;
  let check = 0.85;
  const play = playButton(ctl, false, (running) => {
    if (running && tissue.years >= MAX_YEARS) reset();
  });
  ctl.querySelector<HTMLElement>(".btn-play")!.dataset.action = "play";
  button(ctl, tr("换一生", "New life"), () => {
    seed = Math.floor(Math.random() * 4294967296);
    reset();
  }).dataset.action = "new-life";
  const tempo = segmented(ctl, "", [
    { label: tr("慢放", "Slow"), value: SPEEDS[0] },
    { label: tr("快进", "Fast"), value: SPEEDS[1] },
  ], speed, (v) => (speed = v));
  button(ctl, tr("看分裂", "Division"), () => {
    play.set(false);
    showLifetime(false);
    intro.start();
    intro.controls.querySelector("button")!.focus({ preventScroll: true });
  });
  const checkpoint = segmented(ctl, tr("检查点 p53", "Checkpoint (p53)"), [
    { label: tr("正常", "working"), value: 0.85 },
    { label: tr("坏了", "broken"), value: 0 },
  ], check, (v) => {
    check = v;
    reset();
  });
  const magnify = button(ctl, tr("放大补丁", "Zoom in"), () => {
    play.set(false);
    patch().start();
  }, "btn-primary");
  magnify.dataset.action = "zoom";
  const zoom = document.createElement("div");
  let closeup: ReturnType<typeof mountPatch> | undefined;
  function patch() {
    host.style.display = "none";
    if (!zoom.isConnected) el.prepend(zoom);
    closeup ??= mountPatch(zoom, () => {
      zoom.remove();
      host.style.display = "";
      draw();
      magnify.focus({ preventScroll: true });
    });
    return closeup;
  }
  const note = row(host, "slider-label");
  note.style.cssText = "margin-top:8px;display:none";
  note.textContent = tr(
    "模型里，正常的检查点能拦下大部分刚抄错的后代。切换检查点，重放同一生。",
    "A working checkpoint catches most new copying errors in this model. Switch it to replay the same life.",
  );
  fitControls(host);
  const labels = [tr("正常", "normal"), tr("1 道", "1 hit"), "2", "3", tr("癌 · 4", "cancer · 4"), tr("拦下", "caught")];
  let previous = "";

  function showLifetime(active: boolean) {
    ctl.style.display = note.style.display = active ? "" : "none";
    // Only the lifetime view uses the readout for the age at first cancer.
    out.classList.toggle("experiment-result", active);
  }

  function reset() {
    tissue = makeTissue(grid().cols, grid().rows, seed);
    elapsed = 0;
    draw();
  }

  function square(x: number, y: number, size: number, hits: number, i = 0) {
    // Break up diagonal repeats without drawing from the model's random stream.
    const variant = (Math.imul(i ^ (i >>> 4), 2654435761) >>> 16) % 7;
    const side = tiles.width / 7;
    s.ctx.drawImage(tiles, variant * side, hits * side, side, side, x, y, size, size);
  }

  /** The key under the grid: one row if it fits, else two, centred. */
  function keyLayout(c: CanvasRenderingContext2D, w: number) {
    c.font = `12px ${FONT}`;
    const widths = labels.map((l) => 18 + c.measureText(l).width + 14);
    const all = widths.reduce((a, b) => a + b, 0);
    const rows = all - 14 <= w - 24 ? [[0, 1, 2, 3, 4, 5]] : [[0, 1, 2], [3, 4, 5]];
    const at: [number, number, number][] = [];
    rows.forEach((row, r) => {
      let x = (w - row.reduce((a, i) => a + widths[i], 0) + 14) / 2;
      for (const i of row) {
        at.push([i, x, s.h - 21 - (rows.length - 1 - r) * 22]);
        x += widths[i];
      }
    });
    return { at, height: rows.length * 22 };
  }

  let keyWidth = s.w, key = keyLayout(s.ctx, s.w);

  function rim(x: number, y: number, size: number) {
    const c = s.ctx;
    c.lineWidth = 1.6;
    c.strokeStyle = C.ink;
    c.strokeRect(x + 0.6, y + 0.6, size - 1.2, size - 1.2);
    c.strokeStyle = C.card;
    c.strokeRect(x + 1.7, y + 1.7, size - 3.4, size - 3.4);
  }

  function cross(x: number, y: number, size: number) {
    const c = s.ctx;
    c.lineWidth = size > 30 ? 4 : 1.7;
    c.strokeStyle = C.ink;
    c.beginPath();
    c.moveTo(x + 2, y + 2);
    c.lineTo(x + size - 2, y + size - 2);
    c.moveTo(x + size - 2, y + 2);
    c.lineTo(x + 2, y + size - 2);
    if (size > 30) {
      c.strokeStyle = C.paper;
      c.stroke();
      c.strokeStyle = C.ink;
      c.lineWidth = 2.4;
    }
    c.stroke();
  }

  function division(step: number, p: number) {
    const { ctx: c, w, h } = s;
    const size = Math.min((w - 24) / 4.4, (h - 125) / 3.2, 94);
    const x = w / 2, y = h * 0.43;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    const caught = step === 2;
    const title = [tr("分裂前", "Before division"), tr("白框标出新开的锁", "The white rim marks a new hit"),
      tr("叉号标出被拦下的后代", "The checkpoint stops this daughter")];
    label(c, title[step], x, 23, { align: "center", weight: 600, size: 15 });
    // A quiet margin of neighbours makes the two occupied sites easy to track.
    for (let r = -1; r <= 1; r++) {
      for (let q = -1; q <= 2; q++) {
        const active = !r && (q === 0 || q === 1);
        c.globalAlpha = active ? 1 : 0.28;
        square(x + (q - 1) * size, y + (r - 0.5) * size, size, !r && !q ? 1 : 0, 6 + q + 4 * r);
      }
    }
    c.globalAlpha = 1;
    const left = x - size / 2, right = x + size / 2;
    const leadY = y + size * 0.87;
    if (step) {
      const scale = caught ? 0.56 : 0.53 + 0.47 * p;
      const side = size * scale;
      const dx = left + size * p - side / 2;
      const dy = y - side / 2 - size * (caught ? 0.77 * p : 0.28 * Math.sin(Math.PI * p));
      c.globalAlpha = Math.min(1, 3 * p);
      square(dx, dy, side, 2);
      if (caught && p > 0.75) cross(dx, dy, side);
      if (!caught) rim(dx, dy, side);
      c.globalAlpha = 1;
      const ay = y - size * 0.69;
      arrow(c, left, ay, caught ? x + size * 0.12 : right, ay, C.ink, 2);
    }
    const compact = size < 76;
    label(c, step ? tr("留在原地", compact ? "Stays" : "Stays here") : tr("一道锁", "One hit"), left, leadY, { align: "center", weight: 600 });
    label(c, step === 1 ? tr("两道锁", "Two hits") : tr("邻居", compact ? "Next door" : "Neighbour"), right, leadY, { align: "center", weight: 600 });
    label(c, tr("一个点代表撬开一道锁，开四道就算癌。", "One dot per lock. Four hits count as cancer."), x, h - 50,
      { align: "center", size: w < 360 ? 11 : 12 });
    stepDots(c, step + 1, 3, x, h - 20);
  }

  function draw() {
    if (intro.redraw()) return;
    const { ctx: c, w, h } = s;
    const t = tissue;
    if (keyWidth !== w) {
      key = keyLayout(c, w);
      keyWidth = w;
    }
    const size = Math.min((w - 24) / t.cols, (h - 42 - key.height) / t.rows);
    const gx = (w - size * t.cols) / 2;
    const gy = 34 + (h - 42 - key.height - size * t.rows) / 2;
    const share = populationShare(mutantShare(t), t.hits.length);
    const age = Math.floor(t.years);
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr(`${age} 岁`, `Age ${age}`), 14, 21, { size: 15, weight: 600 });
    label(c, tr(`带突变的细胞 ${share}`, `Cells with hits · ${share}`), w - 14, 21, { size: 14, weight: 600, align: "right" });
    for (let i = 0; i < t.hits.length; i++) {
      const x = gx + (i % t.cols) * size;
      const y = gy + Math.floor(i / t.cols) * size;
      square(x, y, size, t.hits[i], i);
      const f = t.flash[i];
      if (!f) continue;
      c.globalAlpha = Math.min(1, Math.abs(f) * 2.5);
      if (f > 0) rim(x, y, size);
      else cross(x, y, size);
      c.globalAlpha = 1;
    }
    for (const [i, x, y] of key.at) {
      square(x, y - 7, 14, i === 5 ? 0 : i, i);
      if (i === 5) cross(x, y - 7, 14);
      label(c, labels[i], x + 18, y, { halo: false });
    }
    const cancer = t.cancerAt < 0 ? tr("还没有", "none yet")
      : tr(`${Math.floor(t.cancerAt)} 岁时出现`, `first seen at age ${Math.floor(t.cancerAt)}`);
    const text = tr(
      `${age} 岁 · 带突变的细胞 ${share} · 检查点拦下 ${t.caught} 次 · 癌：${cancer}`,
      `Age ${age} · ${share} with hits · ${t.caught} caught by the checkpoint · cancer: ${cancer}`,
    );
    if (text !== previous) {
      out.textContent = previous = text;
      s.canvas.setAttribute("aria-label", text);
    }
  }

  function advanceGrid(steps: number) {
    const fade = Math.sqrt(steps) / 24;
    for (let i = 0; i < tissue.flash.length; i++) {
      const f = tissue.flash[i];
      if (f) tissue.flash[i] = Math.sign(f) * Math.max(0, Math.abs(f) - fade);
    }
    const mu = tissue.cols === GRIDS.narrow.cols ? GRIDS.narrow.mu : GRIDS.wide.mu;
    // Fast-forward the same history, including rounding of the event count.
    for (let i = 0; i < steps && tissue.years < MAX_YEARS; i++) advance(tissue, SPEEDS[0] / 24, mu, check);
  }

  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    elapsed += dt;
    if (elapsed < 1 / 24) return;
    while (elapsed >= 1 / 24 && tissue.years < MAX_YEARS) {
      elapsed -= 1 / 24;
      advanceGrid(speed / SPEEDS[0]);
    }
    if (tissue.years === MAX_YEARS) play.set(false);
    draw();
  });
  intro.start();
  guide(el, (part, tick, previousTick) => {
    if (previousTick < 0) {
      play.set(false);
      showLifetime(part !== 0);
      if (part) intro.seek(null);
      if (part < 3) {
        zoom.remove();
        host.style.display = "";
      }
      if (part === 1 || part === 2) {
        seed = 2006;
        previous = "";
        checkpoint.set(part === 1 ? .85 : 0);
      }
    }
    if (!part) return intro.seek(tick / 100);
    if (part >= 3) return patch().seek(part, tick, previousTick);
    const pace = tick > 240 || part === 2 && tick <= 160 ? SPEEDS[1] : SPEEDS[0];
    if (previousTick < 0 || speed !== pace) tempo.set(pace);
    // One tick is one eighth of a model year even while the voice slows down.
    for (let i = Math.max(0, previousTick); i < tick; i++) advanceGrid(1);
    draw();
  });
}

// Keep the marks on a quiet centre. The seven impressions differ only in
// their outlines and the way pigment settles against the cell wall.
function cellTiles(): HTMLCanvasElement {
  const tones = [mix(C.ok, C.water, 0.7), mix(C.energy, C.paper, 0.38),
    mix(C.selfish, C.energy, 0.63), C.selfish, mix(C.selfish, C.ink, 0.53)];
  return plate(7 * 60, COLORS.length * 60, c => {
    c.scale(2.5, 2.5);
    COLORS.forEach((colour, hits) => {
      const rim = mix(tones[hits], C.ink, hits ? 0.45 : 0.24);
      for (let j = 0; j < 7; j++) {
        c.save();
        c.translate(12 + j * 24, 12 + hits * 24);
        const a = 2.4 * Math.sin(9 * j), b = 2.3 * Math.cos(11 * j);
        const cell = new Path2D();
        cell.moveTo(-10.8, -7 + a);
        cell.quadraticCurveTo(-10, -11.8, -3 + b, -11);
        cell.bezierCurveTo(4, -10.5, 11, -12, 11, -4 - a);
        cell.quadraticCurveTo(11.7, 9.5, 7 - b, 10.5);
        cell.bezierCurveTo(-9.5, 11.8, -12, 10.5, -10.8, -7 + a);
        c.fillStyle = C.paper;
        c.fillRect(-12, -12, 24, 24);
        fill(c, cell, tones[hits]);
        c.save();
        c.clip(cell);
        bloom(c, -6 + a, 7, 11, 6, colour, 0.35, 33 + j);
        bloom(c, 3 - a, -8, 10, 6, C.paper, 0.37, 6 + j);
        grain(c, cell, 0.44);
        c.restore();
        line(c, cell, rim, 1.1);
        c.translate(a * 0.6, b * 0.5);
        if (!hits) {
          c.rotate(j);
          const nucleus = new Path2D();
          nucleus.ellipse(0, 0, 4.7, 3.6, 0, 0, 2 * Math.PI);
          fill(c, nucleus, mix(C.ok, C.water, 0.46));
          line(c, nucleus, rim, 1);
        }
        for (const [px, py] of PIPS[hits])
          dot(c, px * 3.5, py * 3.5, hits === 1 ? 2.9 : 2.25, hits > 2 ? C.card : C.ink);
        c.restore();
      }
    });
  });
}
