// Keep the simulated skin a grid: the marks inside a square count its hits.
import { C, NARROW, animate, button, label, mix, playButton, readout, row, segmented, stage } from "./lib";
import { advance, makeTissue, mutantShare } from "./tissue-kit";
import { tr } from "../i18n";

const MU = 0.005;
const YEARS_PER_S = 3;
const MAX_YEARS = 90;
const COLORS = [mix(C.ok, C.water, 0.81), mix(C.energy, C.paper, 0.5), mix(C.selfish, C.energy, 0.55), C.selfish, mix(C.selfish, C.ink, 0.44)];
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, 1], [0, -1], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]]];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 470, () => draw(), 1.19);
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

  function square(x: number, y: number, size: number, hits: number) {
    const c = s.ctx;
    c.fillStyle = COLORS[hits];
    c.fillRect(x + 0.4, y + 0.4, size - 0.8, size - 0.8);
    const d = Math.max(1, size * 0.16);
    c.fillStyle = hits > 2 ? C.card : C.inkSoft;
    for (const p of PIPS[hits]) {
      c.fillRect(x + size * (0.5 + p[0] * 0.19) - d / 2, y + size * (0.5 + p[1] * 0.19) - d / 2, d, d);
    }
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
      square(x, y, size, t.hits[i]);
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
    if (!play.isPlaying() || document.hidden) return;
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
