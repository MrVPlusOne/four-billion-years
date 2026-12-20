// Antibiotic resistance evolving across a plate, after the MEGA-plate
// experiment (Baym et al. 2016): bacteria spread inward from the drug-free
// edges into bands with 3, 30, 300 and 3,000 times the lethal dose. Each band
// stops them until a mutant that can take it turns up at the front.

import { C, animate, button, label, mix, playButton, readout, row, segmented, stage, wash } from "./lib";
import { bloom, grain, plate } from "./illustration";
import { tr } from "../i18n";

/** Drug levels of the bands, from the edge to the middle and back, in multiples of the lethal dose (0 = none). */
const LEVELS = [0, 3, 30, 300, 3000];
const BAND_ORDER = [0, 1, 2, 3, 4, 3, 2, 1, 0];
/**
 * Chance that a daughter carries one more resistance mutation. High enough
 * that each wait at a band is a visible pause rather than a long lottery, so
 * the day the middle is reached varies little from run to run.
 */
const MUTATION = 0.01;
/** Animated days per second of playback. */
const DAYS_PER_S = 0.6;
const COLORS = [mix(C.energy, C.paper, 0.38), C.energy, mix(C.energy, C.selfish, 0.66), C.selfish, mix(C.selfish, C.ink, 0.52)];
const BANDS = LEVELS.map((_, i) => mix(C.water, C.machine, i * 0.145));

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.58, 370, () => draw(), 1.03);
  // Print each simulated square in a single pass, even on a crowded plate.
  const colonies = plate(8 * 10, COLORS.length * 10, c => {
    COLORS.forEach((colour, level) => {
      c.fillStyle = colour;
      c.fillRect(0, 10 * level, 80, 10);
      for (let j = 0; j < 6; j++) {
        c.fillStyle = j % 2 ? wash(C.paper, 0.32) : wash(C.ink, 0.16);
        c.beginPath();
        c.ellipse(j * 10 + 4 + j % 3, level * 10 + 4 + j % 2, 2.8, 1.4, j * 2.4, 0, Math.PI * 2);
        c.fill();
      }
    });
  });
  // Transparent overprint across the whole plate. Keep the same surface
  // through both layouts, including where a colony covers a band.
  const pigment = plate(500, 240, c => {
    const field = new Path2D();
    field.rect(0, 0, 500, 240);
    bloom(c, 70, 34, 140, 88, C.water, 0.11, 93);
    bloom(c, 446, 214, 102, 77, C.machine, 0.08, 71);
    grain(c, field, 0.21);
  });
  const ctl = row(host);
  // Play again after the run has settled starts a fresh plate.
  const play = playButton(ctl, false, (running) => {
    if (running && settled) reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  let steep = false;
  segmented(ctl, tr("药怎么摆", "How the drug is laid out"), [
    { label: tr("一级一级加浓", "step by step"), value: false },
    { label: tr("中间一下子最浓", "full strength at once"), value: true },
  ], false, (v) => {
    steep = v;
    reset();
  });
  const out = readout(host);

  let cols = 0;
  let rows = 0;
  /** Resistance level of the colony in each cell, or -1 for empty. */
  let grid = new Int8Array(0);
  let steps = 0;
  let acc = 0;
  /**
   * Model steps per day, per grid size: set so a typical run reaches the
   * middle on about day 10, as on the real plate (most runs land on day 8 to 12).
   */
  let stepsPerDay = 1;
  /** Step on which a colony first entered the middle band, or 0. */
  let centreStep = 0;
  /** True once the run has made its point: a day after the middle is reached, or when nothing can grow any further. */
  let settled = false;

  const band = (c: number) => {
    const b = BAND_ORDER[Math.min(BAND_ORDER.length - 1, Math.floor((c / cols) * BAND_ORDER.length))];
    return steep && b > 0 ? 4 : b;
  };

  const reset = () => {
    const narrow = s.w < 520;
    cols = narrow ? 72 : 108;
    rows = narrow ? 40 : 34;
    stepsPerDay = narrow ? 17.5 : 22.5;
    grid = new Int8Array(cols * rows).fill(-1);
    for (let r = 0; r < rows; r++) {
      grid[r * cols] = 0;
      grid[r * cols + cols - 1] = 0;
    }
    steps = 0;
    acc = 0;
    centreStep = 0;
    settled = false;
    draw();
  };

  /** Whether some empty square has a neighbour whose daughter, with at most one new mutation, could live there. */
  const canGrow = () => {
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] >= 0) continue;
      const c = i % cols;
      const need = band(c) - 1;
      if ((c > 0 && grid[i - 1] >= need) || (c < cols - 1 && grid[i + 1] >= need)
        || (i >= cols && grid[i - cols] >= need) || (i + cols < grid.length && grid[i + cols] >= need)) return true;
    }
    return false;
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
      if (child < band(nc)) continue;
      next[j] = child;
      if (band(nc) === 4 && !centreStep) centreStep = steps;
    }
    grid = next;
    settled = (centreStep > 0 && steps >= centreStep + stepsPerDay) || !canGrow();
  };

  let previous = "";
  function draw() {
    const { ctx: c, w, h } = s;
    const left = 13;
    const top = 69;
    const width = w - left * 2;
    const height = h - top - 48;
    const cw = width / cols;
    const ch = height / rows;
    const bandWidth = width / BAND_ORDER.length;
    const days = (steps / stepsPerDay).toFixed(1);
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr("药物浓度（倍）", "Drug level (×)"), left, 21, { weight: 600, size: 14 });
    label(c, tr(`第 ${days} 天`, `Day ${days}`), w - left, 21, { weight: 600, size: 14, align: "right" });
    c.strokeStyle = C.machine;
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(left - 4, top - 4, width + 8, height + 8, 6);
    c.stroke();
    // Keep the band scale visible above the colonies on both halves.
    for (let k = 0; k < BAND_ORDER.length; k++) {
      const x = left + k * bandWidth;
      const lvl = steep && BAND_ORDER[k] > 0 ? 4 : BAND_ORDER[k];
      c.fillStyle = BANDS[lvl];
      c.fillRect(x, top, bandWidth + 0.4, height);
      if (steep && k > 0 && k < 8 && k !== 4) continue;
      const y = w < 520 && !steep && k % 2 ? 56 : 44;
      label(c, String(LEVELS[lvl]), x + bandWidth / 2, y, { size: 12, align: "center", weight: k === 4 ? 600 : 400 });
      c.fillStyle = C.machine;
      c.fillRect(x + bandWidth / 2 - 0.5, y + 8, 1, top - y - 8);
    }
    let best = 0;
    let reached = 0;
    for (let i = 0; i < grid.length; i++) {
      const lvl = grid[i];
      if (lvl < 0) continue;
      const col = i % cols;
      best = Math.max(best, lvl);
      reached = Math.max(reached, band(col));
      const x = left + col * cw;
      const y = top + Math.floor(i / cols) * ch;
      const variant = Math.imul(i, 2654435761) >>> 29;
      c.drawImage(colonies, variant * 20, lvl * 20, 20, 20, x, y, cw + 0.4, ch + 0.4);
    }
    c.drawImage(pigment, left, top, width, height);
    c.lineWidth = 1;
    c.strokeStyle = C.machine;
    c.strokeRect(left, top, width, height);
    const y = h - 23;
    label(c, tr("耐药突变数", "Resistance mutations"), left, y, { weight: 600 });
    const gap = w < 520 ? 27 : 39;
    for (let i = 0; i <= 4; i++) {
      const x = w - left - gap * (5 - i);
      c.fillStyle = COLORS[i];
      c.fillRect(x, y - 5, 10, 10);
      label(c, String(i), x + 13, y, { size: 11, halo: false });
    }
    const dose = (lvl: number) => (lvl === 0 ? tr("无药", "drug-free") : `${LEVELS[lvl].toLocaleString("en")}×`);
    const centreDays = (centreStep / stepsPerDay).toFixed(1);
    const text = !settled
      ? tr(
        `第 ${days} 天 · 最耐药的一支有 ${best} 个耐药突变（${best ? "能耐受 " + dose(best) : "只在无药区存活"}）。菌落到达${dose(reached)}区。`,
        `Day ${days} · Most resistant line: ${best} ${best === 1 ? "mutation" : "mutations"} (${best ? "tolerates " + dose(best) : "drug-free only"}). Furthest band reached: ${dose(reached)}.`,
      )
      : centreStep
        ? tr(
          `细菌在第 ${centreDays} 天长进了正中间 3000 倍的药里，那 4 个耐药突变是一道一道攒下来的。按播放可以再跑一次。`,
          `The bacteria reached the 3,000× band in the middle on day ${centreDays}, picking up their four resistance mutations one band at a time. Press Play to run it again.`,
        )
        : tr(
          "细菌长满了两边没有药的地方，就停在 3000 倍的药前面。没有台阶可踩，一步跳不过 3000 倍。真实的实验也这样摆过，等了十天多，细菌也没长进去。",
          "The bacteria have filled the drug-free edges and stopped at the 3,000× band. With no step to climb, they can't jump 3,000× in one go. The real experiment tried this layout too: after more than ten days, nothing had grown in.",
        );
    if (text !== previous) out.textContent = previous = text;
  }

  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    acc += dt * stepsPerDay * DAYS_PER_S;
    if (acc < 1) return;
    acc--;
    step();
    if (settled) play.set(false);
    draw();
  });
  reset();
}
