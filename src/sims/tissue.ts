// A patch of skin over a lifetime. Each square is a cell; colour shows how
// many growth-control genes it has broken (its "hits"). Cells divide into
// their neighbours' places, mutant clones spread as patches, a working
// checkpoint catches most new hits (a small cross: that daughter kills
// itself), and a cell with four hits is cancer. Break the checkpoint and see
// how much sooner cancer comes.

import { FONT, NARROW, animate, button, css, playButton, readout, row, segmented, stage } from "./lib";
import { advance, makeTissue, mutantShare } from "./tissue-kit";
import type { Tissue } from "./tissue-kit";
import { tr } from "../i18n";

const MU = 0.005;
const YEARS_PER_S = 3;
const MAX_YEARS = 90;
const COLORS = ["#f3e3d6", "#f2c46d", "#ec9a4a", "#d9622b", "#7a1616"];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 460, () => draw(), 1.12);
  const ctl = row(host);
  const play = playButton(ctl, false);
  let check = 0.85;
  segmented(ctl, tr("检查点（p53）", "Checkpoint (p53)"), [
    { label: tr("正常", "working"), value: 0.85 },
    { label: tr("坏了", "broken"), value: 0 },
  ], check, (v) => {
    check = v;
    reset();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let tissue: Tissue = fresh();
  function fresh(): Tissue {
    return s.w < NARROW ? makeTissue(30, 30) : makeTissue(48, 24);
  }
  const reset = () => {
    tissue = fresh();
  };

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const t = tissue;
    const legendH = 30;
    const cell = Math.min((w - 16) / t.cols, (h - legendH - 12) / t.rows);
    const gx = (w - cell * t.cols) / 2;
    const gy = 6;
    for (let i = 0; i < t.hits.length; i++) {
      const x = gx + (i % t.cols) * cell;
      const y = gy + Math.floor(i / t.cols) * cell;
      ctx.fillStyle = COLORS[t.hits[i]];
      ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
      const f = t.flash[i];
      if (f > 0) {
        ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, f * 1.5)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
      } else if (f < 0) {
        ctx.strokeStyle = `rgba(31,35,40,${Math.min(1, -f * 1.5)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x + 2, y + 2);
        ctx.lineTo(x + cell - 2, y + cell - 2);
        ctx.moveTo(x + cell - 2, y + 2);
        ctx.lineTo(x + 2, y + cell - 2);
        ctx.stroke();
      }
    }
    // Legend.
    const labels = [
      tr("正常", "normal"),
      tr("1 个", "1 hit"),
      tr("2 个", "2"),
      tr("3 个", "3"),
      tr("癌（4 个）", "cancer (4)"),
    ];
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const ly = gy + cell * t.rows + legendH / 2 + 4;
    const widths = labels.map((l) => ctx.measureText(l).width + 22);
    let lx = Math.max(4, (w - widths.reduce((a, b) => a + b, 0)) / 2);
    labels.forEach((l, k) => {
      ctx.fillStyle = COLORS[k];
      ctx.fillRect(lx, ly - 6, 12, 12);
      ctx.fillStyle = css("--muted");
      ctx.fillText(l, lx + 15, ly);
      lx += widths[k];
    });
    ctx.textBaseline = "alphabetic";
    const cancer =
      t.cancerAt < 0
        ? tr("还没有", "none yet")
        : tr(`${Math.round(t.cancerAt)} 岁时出现`, `appeared at age ${Math.round(t.cancerAt)}`);
    out.innerHTML = tr(
      `<b>${Math.floor(t.years)}</b> 岁 · 带着至少一个关键突变的细胞：<b>${Math.round(mutantShare(t) * 100)}%</b> · 检查点拦下了 <b>${t.caught}</b> 次 · 癌：<b>${cancer}</b>`,
      `Age <b>${Math.floor(t.years)}</b> · cells with at least one hit: <b>${Math.round(mutantShare(t) * 100)}%</b> · caught by the checkpoint: <b>${t.caught}</b> · cancer: <b>${cancer}</b>`,
    );
  }

  animate(host, (dt) => {
    for (let i = 0; i < tissue.flash.length; i++) {
      const f = tissue.flash[i];
      if (f > 0) tissue.flash[i] = Math.max(0, f - dt);
      else if (f < 0) tissue.flash[i] = Math.min(0, f + dt);
    }
    if (play.isPlaying() && tissue.years < MAX_YEARS) advance(tissue, Math.min(MAX_YEARS - tissue.years, dt * YEARS_PER_S), MU, check);
    draw();
  });
  draw();
}

