// Mendel's peas, shuffled by hand. Each parent plant carries two copies of
// the seed-shape gene and gives each seed one of them at random; a seed is
// wrinkled only if both of its copies are the broken kind. Make seeds one at a
// time to watch the shuffle, then fast-forward to see the 3 : 1 emerge.

import { C, NARROW, animate, button, easeInOut as ease, label, mix, readout, reducedMotion, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { lerp } from "./cell-kit";

const ROUND = C.ok;
const WRINKLED = C.selfish;
const PEA = mix(ROUND, C.paper, 0.44);
const PEA_DARK = ROUND;
const WRINKLED_FILL = mix(WRINKLED, C.paper, 0.6);
const R_CARD = mix(ROUND, C.ink, 0.19);
const BROKEN_CARD = mix(WRINKLED, C.ink, 0.1);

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
  const make = button(ctl, tr("结一颗豆", "One pea"), () => {
    const pick: [number, number] = [coin(), coin()];
    if (reducedMotion()) {
      add({ a: parents[0][pick[0]], b: parents[1][pick[1]] });
      draw();
      return;
    }
    making = { pick, t: 0 };
    const letters = pick.map((j, i) => parents[i][j] ? "R" : "r");
    out.textContent = tr(`左边给出 ${letters[0]}，右边给出 ${letters[1]}。`, `The left plant gives ${letters[0]}, the right plant gives ${letters[1]}.`);
    make.disabled = fast.disabled = true;
  }, "btn-primary");
  const fast = button(ctl, tr("加 1000 颗", "+1,000"), () => {
    for (let i = 0; i < 1000; i++) add({ a: parents[0][coin()], b: parents[1][coin()] });
    draw();
  });
  button(ctl, tr("↺ 清空", "↺ Clear"), () => reset());
  segmented(ctl, "", [
    { label: tr("杂交一代 Rr × Rr", "F₁ plants · Rr × Rr"), value: "f1" },
    { label: tr("纯种 RR × rr", "Pure lines · RR × rr"), value: "pure" },
  ], "f1", (v) => {
    parents = v === "f1" ? [[true, false], [true, false]] : [[true, true], [false, false]];
    reset();
  });
  const out = readout(host);

  let counts = { rr: 0, rw: 0, ww: 0 };
  let making: Making | null = null;
  let last: Seed | null = null;
  let totalDrawn = -1;

  const reset = () => {
    make.disabled = fast.disabled = false;
    totalDrawn = -1;
    counts = { rr: 0, rw: 0, ww: 0 };
    making = null;
    last = null;
    draw();
  };
  const add = (sd: Seed) => {
    if (sd.a && sd.b) counts.rr++;
    else if (sd.a || sd.b) counts.rw++;
    else counts.ww++;
    last = sd;
  };

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.water; ctx.fillRect(0, 0, w, h);
    const fs = narrow ? 13 : 14;
    const pr = narrow ? 20 : 24;
    const py = 58;
    const px = [w * 0.22, w * 0.78];
    const cardW = narrow ? 34 : 40;
    const cardH = narrow ? 22 : 24;
    const cardY = py + pr + 16;
    const cardX = (p: number, i: number) => px[p] + (i === 0 ? -cardW - 3 : 3);
    // Both paths meet at the slots for the two inherited copies.
    const cx = w / 2, cy = cardY + cardH + (narrow ? 56 : 68);
    const cr = narrow ? 24 : 30;
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1.5;
    for (const [p, x] of px.entries()) {
      ctx.beginPath(); ctx.moveTo(x, cardY + cardH + 6);
      ctx.quadraticCurveTo(x, cy + cr + 20, cx + (p ? 1 : -1) * (cardW + 7), cy + cr + 20);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Parents.
    for (let p = 0; p < 2; p++) {
      const pair = parents[p];
      const dir = p ? 1 : -1;
      ctx.save(); ctx.translate(px[p], py); ctx.scale(dir, 1);
      ctx.strokeStyle = ROUND; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, 5); ctx.bezierCurveTo(44, 6, 36, -23, 50, -10); ctx.stroke();
      ctx.fillStyle = PEA;
      ctx.beginPath(); ctx.ellipse(36, 5, 11, 5, 0.42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      pea(ctx, px[p], py, pr, !(pair[0] || pair[1]), p * 3);
      label(ctx, p === 0 ? tr("一株", "One plant") : tr("另一株", "The other"), px[p], py - pr - 12,
        { size: fs, align: "center", color: C.inkSoft, halo: false });
      for (let i = 0; i < 2; i++) {
        const chosen = making?.pick[p] === i;
        const moving = !!making && chosen && making.t >= 0.45;
        card(ctx, cardX(p, i), cardY, cardW, cardH, pair[i], fs, chosen && !moving, moving ? 0.35 : 1);
      }
    }
    // The pea being made: one copy flies in from each parent.
    if (making) {
      const k = ease((making.t - 0.45) / 0.6);
      const copies: Copy[] = [parents[0][making.pick[0]], parents[1][making.pick[1]]];
      for (let p = 0; p < 2; p++) {
        if (making.t < 0.45) continue;
        const sx = cardX(p, making.pick[p]);
        const tx = cx + (p === 0 ? -cardW - 3 : 3);
        const ty = cy + cr + 10;
        card(ctx, lerp(sx, tx, k * k), lerp(cardY, ty, 1 - (1 - k) ** 2), cardW, cardH, copies[p], fs);
      }
      if (making.t > 1.05) {
        const grow = ease((making.t - 1.05) / 0.4);
        pea(ctx, cx, cy, cr * grow, !(copies[0] || copies[1]), 7);
      }
    } else if (!last) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.machine;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      pea(ctx, cx, cy, cr, !(last.a || last.b), 7);
      card(ctx, cx - cardW - 3, cy + cr + 10, cardW, cardH, last.a, fs);
      card(ctx, cx + 3, cy + cr + 10, cardW, cardH, last.b, fs);
    }
    label(ctx, tr("每株随机给一份", "One draw per plant"), cx, cy - cr - 13, { align: "center", halo: C.water });

    const round = counts.rr + counts.rw, wrinkled = counts.ww;
    const total = round + wrinkled;
    const tray = cy + cr + cardH + 32;
    ctx.beginPath(); ctx.roundRect(12, tray, w - 24, h - tray - 12, 8);
    ctx.fillStyle = C.paper; ctx.fill();
    label(ctx, tr(`圆粒 ${round}`, `Round ${round}`), 22, tray + 18, { size: 14, weight: 600 });
    label(ctx, tr(`皱粒 ${wrinkled}`, `Wrinkled ${wrinkled}`), w - 22, tray + 18, { size: 14, weight: 600, align: "right" });
    // Both outcomes draw from the same fixed number of slots, at a common scale.
    const cols = Math.floor((w - 44) / 14);
    const height = h - tray - 72;
    const rows = Math.max(1, Math.floor(height / 14));
    const shown = Math.min(total, rows * cols);
    const smooth = total ? Math.round(shown * round / total) : 0;
    for (let i = 0; i < shown; i++) {
      const k = i < smooth ? i : rows * cols - 1 - (i - smooth);
      pea(ctx, 22 + (Math.floor(k / rows) + 0.5) * (w - 44) / cols, tray + 32 + (k % rows + 0.5) * height / rows, 5.6, i >= smooth, i);
    }
    if (total > shown) label(ctx, tr("按比例缩放", "Scaled to fit"), cx, h - 27, { align: "center", size: 11 });
    if (totalDrawn === total) return;
    totalDrawn = total;
    const ratio = wrinkled ? `${(round / wrinkled).toFixed(2)} : 1` : `${round} : 0`;
    out.innerHTML = total
      ? tr(
          `共 <b>${total}</b> 颗 · 圆 : 皱 = <b>${ratio}</b> · 两份都好 ${counts.rr}，一好一坏 ${counts.rw}，两份都坏 ${counts.ww}<br><span class="muted">孟德尔数过 7324 颗：圆的 5474，皱的 1850，约 2.96 : 1。</span>`,
          `<b>${total}</b> peas · round : wrinkled = <b>${ratio}</b> · two good copies ${counts.rr}, one of each ${counts.rw}, two broken ${counts.ww}<br><span class="muted">Mendel counted 7,324: 5,474 round, 1,850 wrinkled, about 2.96 : 1.</span>`,
        )
      : tr("点“结一颗豆”。", "Press “One pea”.");
  }

  animate(host, (dt) => {
    if (!making) return;
    making.t += dt;
    if (making.t > 1.6) {
      add({ a: parents[0][making.pick[0]], b: parents[1][making.pick[1]] });
      making = null;
      make.disabled = fast.disabled = false;
    }
    draw();
  });
  reset();
}

function coin(): number {
  return Math.random() < 0.5 ? 0 : 1;
}

/** A gene copy as a small card: a working copy (round) or a broken one (wrinkled). */
function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, good: Copy, fs: number, selected = false, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fillStyle = good ? R_CARD : BROKEN_CARD;
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  label(ctx, good ? "R" : "r", x + w / 2, y + h / 2, { size: fs, weight: 600, align: "center", color: C.card, halo: false });
  ctx.restore();
}

/** A pea: smooth and plump, or shrivelled. */
function pea(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, wrinkled: boolean, seed: number): void {
  if (r < 0.5) return;
  ctx.beginPath();
  const n = r > 8 ? 40 : 18;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = wrinkled ? 0.9 + 0.08 * Math.sin(7 * a + seed) + 0.05 * Math.sin(13 * a + seed * 2) : 1;
    const px = x + Math.cos(a) * r * k;
    const py = y + Math.sin(a) * r * k * (wrinkled ? 0.92 : 1);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = wrinkled ? WRINKLED_FILL : PEA;
  ctx.fill();
  ctx.strokeStyle = wrinkled ? WRINKLED : PEA_DARK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (!wrinkled && r > 8) {
    ctx.beginPath();
    ctx.ellipse(x + r * 0.55, y + r * 0.25, r * 0.1, r * 0.25, 0.48, 0, 2 * Math.PI);
    ctx.fillStyle = ROUND; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  if (wrinkled && r > 8) {
    ctx.strokeStyle = WRINKLED;
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.5, y - r * 0.3 + i * r * 0.3);
      ctx.quadraticCurveTo(x, y - r * 0.1 + i * r * 0.3 + (i % 2 ? 5 : -5), x + r * 0.5, y - r * 0.3 + i * r * 0.3);
      ctx.stroke();
    }
  }
}
