// Mendel's peas, shuffled by hand. Each parent plant carries two copies of
// the seed-shape gene and gives each seed one of them at random; a seed is
// wrinkled only if both of its copies are the broken kind. Make seeds one at a
// time to watch the shuffle, then fast-forward to see the 3 : 1 emerge.

import { FONT, NARROW, animate, button, css, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { ease, lerp } from "./cell-kit";

const ROUND = "#3d8b5a";
const WRINKLED = "#b07a2a";
const PEA = "#a7c96b";
const PEA_DARK = "#7f9f45";

/** A copy of the gene: true for the working (round) version. */
type Copy = boolean;
interface Seed {
  a: Copy;
  b: Copy;
}
interface Making {
  /** Which copy each parent gives (0 or 1). */
  pick: [number, number];
  t: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.72, 460, () => draw(), 1.25);
  const ctl = row(host);
  let parents: [[Copy, Copy], [Copy, Copy]] = [[true, false], [true, false]];
  segmented(ctl, "", [
    { label: tr("两株杂交一代互相授粉", "Two first-generation plants"), value: "f1" },
    { label: tr("纯种圆 × 纯种皱", "Pure round × pure wrinkled"), value: "pure" },
  ], "f1", (v) => {
    parents = v === "f1" ? [[true, false], [true, false]] : [[true, true], [false, false]];
    reset();
  });
  const ctl2 = row(host);
  button(ctl2, tr("结一颗豆", "Make one pea"), () => {
    if (!making) making = { pick: [coin(), coin()], t: 0 };
  }, "btn-primary");
  button(ctl2, tr("快进：再结 1000 颗", "Fast-forward: 1,000 more"), () => {
    for (let i = 0; i < 1000; i++) add({ a: parents[0][coin()], b: parents[1][coin()] });
  });
  button(ctl2, tr("↺ 清空", "↺ Clear"), () => reset());
  const out = readout(host);

  let seeds: Seed[] = [];
  let counts = { rr: 0, rw: 0, ww: 0 };
  let making: Making | null = null;
  let last: Seed | null = null;
  let clock = 0;

  const reset = () => {
    seeds = [];
    counts = { rr: 0, rw: 0, ww: 0 };
    making = null;
    last = null;
    draw();
  };
  const add = (sd: Seed) => {
    seeds.push(sd);
    if (sd.a && sd.b) counts.rr++;
    else if (sd.a || sd.b) counts.rw++;
    else counts.ww++;
    last = sd;
  };

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const fs = narrow ? 11 : 12.5;
    const pr = narrow ? 20 : 24;
    const py = 50;
    const px = [w * 0.22, w * 0.78];
    const cardW = narrow ? 34 : 40;
    const cardH = narrow ? 22 : 24;
    const cardY = py + pr + 16;
    const cardX = (p: number, i: number) => px[p] + (i === 0 ? -cardW - 3 : 3);
    // Parents.
    for (let p = 0; p < 2; p++) {
      const pair = parents[p];
      pea(ctx, px[p], py, pr, !(pair[0] || pair[1]), p * 3);
      ctx.font = `${fs}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = css("--muted");
      ctx.fillText(tr(p === 0 ? "一株" : "另一株", p === 0 ? "one plant" : "the other"), px[p], py - pr - 6);
      for (let i = 0; i < 2; i++) {
        const chosen = making && making.pick[p] === i;
        const glow = chosen ? Math.min(1, making!.t / 0.3) : 0;
        card(ctx, cardX(p, i), cardY, cardW, cardH, pair[i], fs, glow > 0 && making!.t < 0.45 ? 1 : 0, glow > 0 && making!.t >= 0.45 ? 0.35 : 1);
      }
    }
    // The pea being made: one copy flies in from each parent.
    const cx = w / 2;
    const cy = cardY + cardH + (narrow ? 58 : 64);
    const cr = narrow ? 24 : 30;
    if (making) {
      const k = ease((making.t - 0.45) / 0.6);
      const copies: Copy[] = [parents[0][making.pick[0]], parents[1][making.pick[1]]];
      for (let p = 0; p < 2; p++) {
        if (making.t < 0.45) continue;
        const sx = cardX(p, making.pick[p]);
        const tx = cx + (p === 0 ? -cardW - 3 : 3);
        const ty = cy + cr + 10;
        card(ctx, lerp(sx, tx, k), lerp(cardY, ty, k), cardW, cardH, copies[p], fs, 0, 1);
      }
      if (making.t > 1.05) {
        const grow = ease((making.t - 1.05) / 0.4);
        pea(ctx, cx, cy, cr * grow, !(copies[0] || copies[1]), 7);
      }
    } else if (!last) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = css("--line");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      pea(ctx, cx, cy, cr, !(last.a || last.b), 7);
      card(ctx, cx - cardW - 3, cy + cr + 10, cardW, cardH, last.a, fs, 0, 1);
      card(ctx, cx + 3, cy + cr + 10, cardW, cardH, last.b, fs, 0, 1);
    }
    ctx.font = `${fs}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillStyle = css("--muted");
    ctx.fillText(tr("每株各给一份，随机", "one copy from each, at random"), cx, cy - cr - 10);

    // The harvest: the most recent seeds, round ones and wrinkled ones in two heaps.
    const trayY = cy + cr + cardH + 32;
    const trayH = h - trayY - 6;
    const rRound = counts.rr + counts.rw;
    const rWr = counts.ww;
    const heap = (x0: number, x1: number, n: number, wrinkled: boolean, title: string) => {
      ctx.fillStyle = css("--water");
      ctx.beginPath();
      ctx.roundRect(x0, trayY, x1 - x0, trayH, 10);
      ctx.fill();
      const sr = narrow ? 5 : 6;
      const per = Math.max(1, Math.floor((x1 - x0 - 12) / (sr * 2.3)));
      const fit = per * Math.max(1, Math.floor((trayH - 34) / (sr * 2.3)));
      const shown = Math.min(n, fit);
      for (let i = 0; i < shown; i++) {
        const x = x0 + 8 + sr + (i % per) * sr * 2.3;
        const y = trayY + trayH - 8 - sr - Math.floor(i / per) * sr * 2.3;
        pea(ctx, x, y, sr, wrinkled, i);
      }
      ctx.font = `600 ${fs}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillStyle = wrinkled ? WRINKLED : ROUND;
      ctx.fillText(`${title} ${n}${n > shown && !narrow ? tr("（只画了一部分）", " (some shown)") : ""}`, x0 + 8, trayY + 18);
    };
    const mid = narrow ? w * 0.62 : w * 0.66;
    heap(4, mid - 4, rRound, false, tr("圆粒", "round"));
    heap(mid + 4, w - 4, rWr, true, tr("皱粒", "wrinkled"));

    const total = rRound + rWr;
    const ratio = rWr ? `${(rRound / rWr).toFixed(2)} : 1` : `${rRound} : 0`;
    out.innerHTML = total
      ? tr(
          `共 <b>${total}</b> 颗 · 圆 : 皱 = <b>${ratio}</b> · 两份都好 ${counts.rr}，一好一坏 ${counts.rw}，两份都坏 ${counts.ww}<br><span class="muted">孟德尔数过 7324 颗：圆的 5474，皱的 1850，约 2.96 : 1。</span>`,
          `<b>${total}</b> peas · round : wrinkled = <b>${ratio}</b> · two good copies ${counts.rr}, one of each ${counts.rw}, two broken ${counts.ww}<br><span class="muted">Mendel counted 7,324: 5,474 round, 1,850 wrinkled, about 2.96 : 1.</span>`,
        )
      : tr("点“结一颗豆”。", "Press “Make one pea”.");
  }

  animate(host, (dt) => {
    clock += dt;
    if (making) {
      making.t += dt;
      if (making.t > 1.6) {
        add({ a: parents[0][making.pick[0]], b: parents[1][making.pick[1]] });
        making = null;
      }
    }
    draw();
  });
  reset();
}

function coin(): number {
  return Math.random() < 0.5 ? 0 : 1;
}

/** A gene copy as a small card: a working copy (round) or a broken one (wrinkled). */
function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, good: Copy, fs: number, glow: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fillStyle = good ? ROUND : WRINKLED;
  ctx.fill();
  if (glow) {
    ctx.strokeStyle = "#d9a520";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${fs}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(good ? "R" : "r", x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

/** A pea: smooth and plump, or shrivelled. */
function pea(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, wrinkled: boolean, seed: number): void {
  if (r < 0.5) return;
  ctx.beginPath();
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = wrinkled ? 0.9 + 0.08 * Math.sin(7 * a + seed) + 0.05 * Math.sin(13 * a + seed * 2) : 1;
    const px = x + Math.cos(a) * r * k;
    const py = y + Math.sin(a) * r * k * (wrinkled ? 0.92 : 1);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = wrinkled ? "#c2b66a" : PEA;
  ctx.fill();
  ctx.strokeStyle = wrinkled ? "#8f8440" : PEA_DARK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (!wrinkled && r > 8) {
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  if (wrinkled && r > 8) {
    ctx.strokeStyle = "rgba(110,100,40,0.5)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.5, y - r * 0.3 + i * r * 0.3);
      ctx.quadraticCurveTo(x, y - r * 0.1 + i * r * 0.3 + (i % 2 ? 5 : -5), x + r * 0.5, y - r * 0.3 + i * r * 0.3);
      ctx.stroke();
    }
  }
}
