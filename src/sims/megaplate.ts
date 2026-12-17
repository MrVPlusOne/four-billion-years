// Antibiotic resistance evolving across a plate, after the MEGA-plate
// experiment (Baym et al. 2016): bacteria spread inward from the drug-free
// edges into bands with 3, 30, 300 and 3,000 times the lethal dose. Each band
// stops them until a mutant that can take it turns up at the front.

import { FONT, animate, button, css, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

/** Drug levels of the bands, from the edge to the middle and back, in multiples of the lethal dose (0 = none). */
const LEVELS = [0, 3, 30, 300, 3000];
const BAND_ORDER = [0, 1, 2, 3, 4, 3, 2, 1, 0];
/** Chance that a daughter carries one more resistance mutation. */
const MUTATION = 0.0025;
/** Steps of the model per animated day (the real plate took about 10 days to reach the middle). */
const STEPS_PER_DAY = 30;
const COLORS = ["#d9d4c7", "#e8c15a", "#e0913a", "#c95a2e", "#8e2f55"];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.42, 380, () => draw(), 0.95);
  const ctl = row(host);
  const play = playButton(ctl);
  let steep = false;
  segmented(ctl, tr("药怎么摆", "How the drug is laid out"), [
    { label: tr("一级一级加浓", "step by step"), value: false },
    { label: tr("中间一下子最浓", "full strength at once"), value: true },
  ], false, (v) => {
    steep = v;
    reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let cols = 0;
  let rows = 0;
  /** Resistance level of the colony in each cell, or -1 for empty. */
  let grid = new Int8Array(0);
  let steps = 0;

  const band = (c: number) => {
    const b = BAND_ORDER[Math.min(BAND_ORDER.length - 1, Math.floor((c / cols) * BAND_ORDER.length))];
    return steep && b > 0 ? 4 : b;
  };

  const reset = () => {
    cols = s.w < 520 ? 72 : 108;
    rows = s.w < 520 ? 40 : 34;
    grid = new Int8Array(cols * rows).fill(-1);
    for (let r = 0; r < rows; r++) {
      grid[r * cols] = 0;
      grid[r * cols + cols - 1] = 0;
    }
    steps = 0;
    draw();
  };

  const step = () => {
    steps++;
    const next = grid.slice();
    for (let i = 0; i < grid.length; i++) {
      const lvl = grid[i];
      if (lvl < 0 || Math.random() > 0.5) continue;
      const c = i % cols;
      const r = (i - c) / cols;
      const [dc, dr] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
      const nc = c + dc;
      const nr = r + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const j = nr * cols + nc;
      if (next[j] >= 0) continue;
      const child = Math.min(4, lvl + (Math.random() < MUTATION ? 1 : 0));
      if (child >= band(nc)) next[j] = child;
    }
    grid = next;
  };

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const top = 22;
    const cw = w / cols;
    const ch = (h - top) / rows;
    // Bands: darker with more drug.
    for (let k = 0; k < BAND_ORDER.length; k++) {
      const x0 = (k / BAND_ORDER.length) * w;
      const lvl = steep && BAND_ORDER[k] > 0 ? 4 : BAND_ORDER[k];
      ctx.fillStyle = `rgba(47,62,80,${0.04 + lvl * 0.06})`;
      ctx.fillRect(x0, top, w / BAND_ORDER.length, h - top);
      // On narrow screens the mirrored half goes unlabelled, so the labels fit.
      if (w < 520 && k > 4) continue;
      ctx.font = `${w < 520 ? 10 : 11}px ${FONT}`;
      ctx.fillStyle = css("--muted");
      ctx.textAlign = "center";
      ctx.fillText(lvl === 0 ? tr("无药", "none") : `${LEVELS[lvl].toLocaleString("en")}×`, x0 + w / BAND_ORDER.length / 2, 14);
    }
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] < 0) continue;
      const c = i % cols;
      const r = (i - c) / cols;
      ctx.fillStyle = COLORS[grid[i]];
      ctx.fillRect(c * cw, top + r * ch, cw + 0.5, ch + 0.5);
    }
    let best = 0;
    for (let i = 0; i < grid.length; i++) best = Math.max(best, grid[i]);
    const days = (steps / STEPS_PER_DAY).toFixed(1);
    const reached = Math.max(...Array.from({ length: cols }, (_, c) => (gridCol(c) ? band(c) : 0)));
    const dose = (lvl: number) => (lvl === 0 ? tr("无药", "drug-free") : `${LEVELS[lvl].toLocaleString("en")}×`);
    out.innerHTML = tr(
      `第 <b>${days}</b> 天 · 最耐药的一支扛得住 <b>${dose(best)}</b> 的药 · 已经长进了 <b>${dose(reached)}</b> 的地带`,
      `Day <b>${days}</b> · the most resistant line survives <b>${dose(best)}</b> · colonies have reached the <b>${dose(reached)}</b> band`,
    );
  }

  const gridCol = (c: number) => {
    for (let r = 0; r < rows; r++) if (grid[r * cols + c] >= 0) return true;
    return false;
  };

  let acc = 0;
  animate(host, (dt) => {
    if (play.isPlaying()) {
      acc += dt * STEPS_PER_DAY * 0.6;
      while (acc > 1) {
        acc -= 1;
        step();
      }
    }
    draw();
  });
  reset();
}
