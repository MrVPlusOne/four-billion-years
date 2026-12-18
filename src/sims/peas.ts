// Mendel's peas, shuffled by hand. Each parent plant carries two copies of
// the seed-shape gene and gives each seed one of them at random; a seed is
// wrinkled only if both of its copies are the broken kind. Make seeds one at a
// time to watch the shuffle, then fast-forward to see the 3 : 1 emerge.

import { C, NARROW, PEN, animate, button, easeInOut as ease, label, mix, readout, reducedMotion, row, segmented, stage, wash } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";
import { lerp } from "./cell-kit";

const ROUND = C.ok;
const WRINKLED = C.selfish;
const LEAF_INK = mix(ROUND, C.ink, 0.46);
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
    { label: tr("杂交后代 Rr × Rr", "Hybrids · Rr × Rr"), value: "f1" },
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
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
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
      // Reflect the spray so both tendrils curl into the open centre.
      const scale = Math.min(pr / 20, (px[0] - 10) / 60);
      ctx.save(); ctx.translate(px[p], py); ctx.scale(p ? -scale : scale, scale);
      ctx.drawImage(spray, -60, -40, 138, 74);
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
    label(ctx, tr("每株随机给一份", "One draw per plant"), cx, cy - cr - 13, { align: "center", halo: C.paper });

    const round = counts.rr + counts.rw, wrinkled = counts.ww;
    const total = round + wrinkled;
    const tray = cy + cr + cardH + 32;
    ctx.strokeStyle = C.machine; ctx.lineWidth = PEN.hairline;
    ctx.beginPath(); ctx.moveTo(14, tray); ctx.lineTo(w - 14, tray); ctx.stroke();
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

// A paired spray. Secondary veins curve forward from the midrib and fade
// into the margin. The two thinner branches continue as coiling tendrils.
const spray = plate(138, 74, c => {
  c.translate(60, 40);
  line(c, "M-44 13C-29 -2 -25 7 -4 8S33 9 44 -9", LEAF_INK, 2.4);
  line(c, "M-44 13C-29 -2 -25 7 -4 8S33 9 44 -9", mix(ROUND, C.paper, 0.54), 0.85);
  line(c, "M42 -6C52 -32 73 -30 71 -18C70 -10 58 -11 60 -18Q61 -22 65 -19M50 -18C52 -29 45 -35 53 -37Q60 -38 57 -33", LEAF_INK, 1.25);
  line(c, "M29 5Q48 1 57 11C70 25 78 10 72 9Q68 8 68 12", ROUND, 1.3);
  const leaf = new Path2D("M0 0C4 -12 18 -13 27 -8Q34 -4 40 -5C35 -3 32 5 23 8C14 11 6 8 0 0Z");
  const veins = new Path2D("M0 0Q14 -4 23 -2T39 -5");
  for (let i = 0; i < 6; i++) {
    const x = 3 + i * 4.5;
    veins.moveTo(x, -1.6);
    veins.quadraticCurveTo(x + 3, -4, x + 6, -10 + i * 0.5);
    veins.moveTo(x + 1, -1.5);
    veins.quadraticCurveTo(x + 5, 4, x + 11, 6);
  }
  for (const [x, y, a, k] of [[-23, 5, -2.27, 0.91], [-26, 5, 2.72, 0.89], [22, 6, 0.68, 0.9], [31, 4, -1.35, 0.72]]) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k);
    fill(c, leaf, mix(C.paper, ROUND, 0.33));
    c.save(); c.clip(leaf);
    bloom(c, 15, 6, 23, 9, ROUND, 0.79, 17);
    bloom(c, 35, -6, 11, 12, ROUND, 0.42, 76);
    grain(c, leaf, 0.56);
    c.restore();
    hatch(c, leaf, veins, wash(LEAF_INK, 0.85));
    line(c, "M0 0Q14 -4 23 -2T39 -5", C.paper, 0.95);
    line(c, leaf, LEAF_INK, 1.1);
    c.restore();
  }
});

// Both the single seed and the entire harvest use these two impressions.
// The pale seam of the hilum marks the attachment to the stalk.
function seedImage(wrinkled: boolean) {
  return plate(72, 72, c => {
    c.translate(36, 36);
    const pigment = wrinkled ? WRINKLED : ROUND;
    const ink = mix(pigment, C.ink, 0.54);
    const coat = new Path2D(wrinkled
      ? "M-9 -29C0 -27 2 -36 13 -29C18 -26 16 -19 24 -18C35 -15 27 -7 31 0C34 7 24 11 24 18Q24 29 10 27C2 26 -1 34 -12 29C-18 25 -16 21 -24 20C-34 18 -26 8 -31 3Q-36 -6 -27 -13C-23 -19 -24 -32 -9 -29Z"
      : "M-6 -31C12 -35 30 -24 32 -4C34 14 23 29 6 31C-13 35 -30 22 -32 5C-34 -14 -24 -28 -6 -31Z");
    fill(c, coat, mix(C.paper, pigment, 0.57));
    c.save(); c.clip(coat);
    bloom(c, 9, 22, 38, 27, pigment, 0.83, 23);
    bloom(c, -27, -13, 25, 38, pigment, 0.43, 73);
    bloom(c, 21, 12, 20, 25, ink, 0.34, 5);
    grain(c, coat, 0.65);
    c.restore();
    const cuts = new Path2D();
    for (let i = 0; i < 8; i++) {
      cuts.moveTo(-13 - 2 * i, 12 + i * 1.8);
      cuts.bezierCurveTo(5, 26 + 2 * i, 25 + i, 14 + i * 2, 21 + i * 1.7, -1 - 3 * i);
    }
    hatch(c, coat, cuts, wash(ink, 0.68));
    if (wrinkled) {
      const folds = new Path2D("M-28 -12Q-24 1 -13 -2T-4 4M-10 -29C-3 -23 -12 -16 -6 -10M16 -23C14 -16 4 -18 5 -8M29 -6Q16 -10 11 1M25 14Q15 11 14 20M7 28Q4 16 -3 16M-19 22Q-12 11 -19 7");
      c.save(); c.clip(coat);
      line(c, folds, wash(ink, 0.32), 5);
      line(c, folds, ink, 1.7);
      c.translate(-1.6, -1.3); line(c, folds, wash(C.paper, 0.7), 1.15);
      c.restore();
    }
    line(c, coat, ink, 2);
    const scar = new Path2D("M-23 1C-26 -5 -22 -14 -17 -15C-12 -14 -17 -9 -17 -4C-17 1 -21 5 -23 1Z");
    fill(c, scar, mix(C.paper, pigment, 0.26)); line(c, scar, ink, 1.2);
    line(c, "M-21 -1Q-22 -7 -17 -12", ink, 2.4);
  });
}

const roundSeed = seedImage(false), wrinkledSeed = seedImage(true);
function pea(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, wrinkled: boolean, seed: number) {
  if (r < 0.5) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.22 * Math.sin(seed * 2.1));
  const size = r * 1.14;
  ctx.drawImage(wrinkled ? wrinkledSeed : roundSeed, -size, -size, size * 2, size * 2);
  ctx.restore();
}
