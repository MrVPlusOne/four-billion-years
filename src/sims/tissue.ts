// Keep the simulated skin a grid: the marks inside a square count its hits.
import { C, FONT, NARROW, animate, button, label, mix, playButton, readout, row, segmented, stage } from "./lib";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { advance, makeTissue, mutantShare } from "./tissue-kit";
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
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 470, () => draw(), 1.19);
  const tiles = cellTiles();
  const ctl = row(host);
  const grid = () => s.w < NARROW ? GRIDS.narrow : GRIDS.wide;
  const fresh = () => makeTissue(grid().cols, grid().rows);
  let tissue = fresh();
  let speed = SPEEDS[0];
  let elapsed = 0;
  let check = 0.85;
  const play = playButton(ctl, false, (running) => {
    if (running && tissue.years >= MAX_YEARS) reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  segmented(ctl, "", [
    { label: tr("慢放", "Slow"), value: SPEEDS[0] },
    { label: tr("快进", "Fast"), value: SPEEDS[1] },
  ], speed, (v) => (speed = v));
  segmented(ctl, tr("检查点（p53）", "Checkpoint (p53)"), [
    { label: tr("正常", "working"), value: 0.85 },
    { label: tr("坏了", "broken"), value: 0 },
  ], check, (v) => {
    check = v;
    reset();
  });
  const out = readout(host);
  const labels = [tr("正常", "normal"), tr("1 道", "1 hit"), "2", "3", tr("癌 · 4", "cancer · 4"), tr("拦下", "caught")];
  let previous = "";

  function reset() {
    tissue = fresh();
    elapsed = 0;
    draw();
  }

  function square(x: number, y: number, size: number, hits: number, i = 0) {
    // Break up diagonal repeats without drawing from the model's random stream.
    const variant = (Math.imul(i ^ (i >>> 4), 2654435761) >>> 16) % 7;
    s.ctx.drawImage(tiles, variant * 48, hits * 48, 48, 48, x, y, size, size);
  }

  /** The key under the grid: one row if it fits, else two, centred. */
  function keyLayout(c: CanvasRenderingContext2D, w: number) {
    c.font = `12px ${FONT}`;
    const widths = labels.map((l) => 18 + c.measureText(l).width + 14);
    const all = widths.reduce((a, b) => a + b, 0);
    const rows = all - 14 <= w - 24 ? [[0, 1, 2, 3, 4, 5]] : [[0, 1, 2, 3, 4], [5]];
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
    c.lineWidth = 1.6;
    c.strokeStyle = C.ink;
    c.beginPath();
    c.moveTo(x + 2, y + 2);
    c.lineTo(x + size - 2, y + size - 2);
    c.moveTo(x + size - 2, y + 2);
    c.lineTo(x + 2, y + size - 2);
    c.stroke();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const t = tissue;
    const key = keyLayout(c, w);
    const size = Math.min((w - 24) / t.cols, (h - 42 - key.height) / t.rows);
    const gx = (w - size * t.cols) / 2;
    const gy = 34 + (h - 42 - key.height - size * t.rows) / 2;
    const share = Math.round(mutantShare(t) * 100);
    const age = Math.floor(t.years);
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr(`${age} 岁`, `Age ${age}`), 14, 21, { size: 15, weight: 600 });
    label(c, tr(`带突变的细胞 ${share}%`, `Cells with hits · ${share}%`), w - 14, 21, { size: 14, weight: 600, align: "right" });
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
      `${age} 岁 · ${share}% 的细胞带突变 · 检查点拦下 ${t.caught} 次 · 癌：${cancer}`,
      `Age ${age} · ${share}% with hits · ${t.caught} caught by the checkpoint · cancer: ${cancer}`,
    );
    if (text !== previous) out.textContent = previous = text;
  }

  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    elapsed += dt;
    if (elapsed < 1 / 24) return;
    while (elapsed >= 1 / 24 && tissue.years < MAX_YEARS) {
      elapsed -= 1 / 24;
      // Marks fade a little faster when fast, so the grid doesn't fill with them.
      const fade = Math.sqrt(speed / SPEEDS[0]) / 24;
      for (let i = 0; i < tissue.flash.length; i++) {
        const f = tissue.flash[i];
        if (f) tissue.flash[i] = Math.sign(f) * Math.max(0, Math.abs(f) - fade);
      }
      advance(tissue, speed / 24, tissue.cols === GRIDS.narrow.cols ? GRIDS.narrow.mu : GRIDS.wide.mu, check);
    }
    if (tissue.years === MAX_YEARS) play.set(false);
    draw();
  });
  draw();
}

// Keep the marks on a quiet centre. The seven impressions differ only in
// their outlines and the way pigment settles against the cell wall.
function cellTiles(): HTMLCanvasElement {
  const tones = [mix(C.ok, C.water, 0.7), mix(C.energy, C.paper, 0.38),
    mix(C.selfish, C.energy, 0.63), C.selfish, mix(C.selfish, C.ink, 0.53)];
  return plate(7 * 24, COLORS.length * 24, c => {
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
