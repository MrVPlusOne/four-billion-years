// Keep the simulated skin a grid: the marks inside a square count its hits.
import { C, NARROW, animate, button, label, mix, playButton, readout, row, segmented, stage } from "./lib";
import { advance, makeTissue, mutantShare } from "./tissue-kit";
import { tr } from "../i18n";

const MU = 0.005;
const YEARS_PER_S = 3;
const MAX_YEARS = 90;
const COLORS = [C.ok, C.energy, C.selfish, C.selfish, C.selfish];
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, 1], [0, -1], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]]];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 470, () => draw(), 1.19);
  const tiles = cellTiles();
  const ctl = row(host);
  const fresh = () => s.w < NARROW ? makeTissue(30, 30) : makeTissue(48, 24);
  let tissue = fresh();
  let elapsed = 0;
  let check = 0.85;
  const play = playButton(ctl, false, (running) => {
    if (running && tissue.years >= MAX_YEARS) reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  segmented(ctl, tr("检查点（p53）", "Checkpoint (p53)"), [
    { label: tr("正常", "working"), value: 0.85 },
    { label: tr("坏了", "broken"), value: 0 },
  ], check, (v) => {
    check = v;
    reset();
  });
  const out = readout(host);
  const labels = [tr("正常", "normal"), tr("1 道", "1 hit"), "2", "3", tr("癌 · 4", "cancer · 4")];
  let previous = "";

  function reset() {
    tissue = fresh();
    elapsed = 0;
    draw();
  }

  function square(x: number, y: number, size: number, hits: number, i = 0) {
    const variant = (i * 37 + Math.floor(i / 5) * 13) % 7;
    s.ctx.drawImage(tiles, variant * 48, hits * 48, 48, 48, x, y, size, size);
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const t = tissue;
    const size = Math.min((w - 24) / t.cols, (h - 83) / t.rows);
    const gx = (w - size * t.cols) / 2;
    const gy = (h - size * t.rows) / 2;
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
      c.strokeStyle = C.ink;
      c.lineWidth = 1.6;
      if (f > 0) {
        c.strokeRect(x + 0.6, y + 0.6, size - 1.2, size - 1.2);
        c.strokeStyle = C.card;
        c.strokeRect(x + 1.7, y + 1.7, size - 3.4, size - 3.4);
      } else {
        c.beginPath();
        c.moveTo(x + 2, y + 2);
        c.lineTo(x + size - 2, y + size - 2);
        c.moveTo(x + size - 2, y + 2);
        c.lineTo(x + 2, y + size - 2);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    const width = Math.min(w - 24, 370);
    const y = h - 21;
    for (let i = 0; i < labels.length; i++) {
      const x = (w - width) / 2 + width * [0, 0.25, 0.45, 0.59, 0.73][i];
      square(x, y - 7, 14, i);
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
      for (let i = 0; i < tissue.flash.length; i++) {
        const f = tissue.flash[i];
        if (f) tissue.flash[i] = Math.sign(f) * Math.max(0, Math.abs(f) - 1 / 24);
      }
      advance(tissue, YEARS_PER_S / 24, MU, check);
    }
    if (tissue.years === MAX_YEARS) play.set(false);
    draw();
  });
  draw();
}

// A small atlas keeps each cell's contour and lighting stable as mutations
// spread. The dark central disc carries the count even in greyscale.
function cellTiles(): HTMLCanvasElement {
  const tiles = document.createElement("canvas");
  tiles.width = 7 * 48;
  tiles.height = COLORS.length * 48;
  const c = tiles.getContext("2d")!;
  COLORS.forEach((color, hits) => {
    for (let j = 0; j < 7; j++) {
      c.setTransform(1, 0, 0, 1, 24 + j * 48, 24 + hits * 48);
      const a = 6 * Math.sin(9 * j);
      const b = 5 * Math.cos(11 * j);
      const fill = c.createRadialGradient(-9, -10, 1, -4, -5, 30);
      fill.addColorStop(0, mix(color, C.paper, hits < 2 ? 0.8 : 0.45));
      fill.addColorStop(0.74, [mix(C.ok, C.water, 0.59), mix(C.energy, C.paper, 0.47),
        mix(C.selfish, C.energy, 0.65), C.selfish, mix(C.selfish, C.ink, 0.42)][hits]);
      fill.addColorStop(1, mix(color, C.ink, hits < 3 ? 0.08 : 0.4));
      c.fillStyle = mix(color, C.paper, 0.58);
      c.fillRect(-24, -24, 48, 48);
      c.beginPath();
      c.moveTo(-21, -14 + a);
      c.quadraticCurveTo(-20, -24, -6 + b, -22);
      c.bezierCurveTo(8, -21, 22, -25, 22, -8 - a);
      c.quadraticCurveTo(25, 19, 14 - b, 21);
      c.bezierCurveTo(-19, 25, -24, 21, -21, -14 + a);
      c.fillStyle = fill;
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = mix(color, C.ink, 0.36);
      c.stroke();
      c.translate(a * 0.6, b * 0.5);
      c.beginPath();
      c.ellipse(0, 0, hits ? 15.6 : 9.5, hits ? 15.6 : 8, j, 0, Math.PI * 2);
      c.fillStyle = [mix(C.ok, C.water, 0.3), mix(C.energy, C.paper, 0.39),
        mix(C.selfish, C.energy, 0.63), mix(C.selfish, C.ink, 0.22), mix(C.selfish, C.ink, 0.67)][hits];
      c.fill();
      c.fillStyle = hits > 2 ? C.card : C.inkSoft;
      for (const [px, py] of PIPS[hits]) {
        c.beginPath();
        c.arc(px * 6.6, py * 6.6, hits === 1 ? 5 : 4.1, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
  return tiles;
}
