// The wrinkled pea, from DNA to seed shape. The gene for a starch-making
// enzyme comes in two copies; a jumping gene sitting in a copy breaks it.
// While the seed fills, sugar arrives from the mother plant and the enzyme
// helps pack it into starch grains. Sugar left loose draws water in, so the
// seed swells; when it dries at the end, it loses that water and its
// stretched coat wrinkles.

import { C, PEN, circle, easeInOut as ease, label, legend, mix, wash } from "./lib";
import { example } from "./worked-example";
import { bloom, grain, line, plate } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { tr } from "../i18n";
import { lerp } from "./cell-kit";

const SUGAR = C.energy;
const STARCH = C.paper;
const STARCH_EDGE = C.machine;
const WATER = C.membrane;
const ENZYME = C.machine;
const COAT = C.ok;
const PEA = mix(C.ok, C.paper, 0.83);
const TE = mix(C.selfish, C.ink, 0.1);

export function mount(el: HTMLElement): void {
  // Let the outline fold over a cut surface that swells with the seed.
  const flesh = plate(200, 200, c => {
    c.fillStyle = PEA; c.fillRect(0, 0, 200, 200);
    bloom(c, 21, 158, 64, 104, C.ok, 0.22, 9);
    bloom(c, 154, 21, 86, 67, C.ok, 0.2, 32);
    bloom(c, 97, 91, 84, 75, C.paper, 0.83, 74);
    const area = new Path2D();
    area.rect(0, 0, 200, 200);
    grain(c, area, 0.29);
    for (let i = 0; i < 9; i++) {
      c.beginPath(); c.arc(98, 99, 78 + 2.5 * i, 0.36 - i * 0.08, 1.5 + i * 0.1);
      c.strokeStyle = wash(C.inkSoft, 0.16 + i * 0.023);
      c.lineWidth = PEN.hairline; c.stroke();
    }
  });
  const starchGrain = plate(36, 32, c => {
    c.beginPath(); c.ellipse(18, 16, 16, 13.5, 0, 0, Math.PI * 2);
    c.fillStyle = STARCH; c.fill();
    c.lineWidth = 1.9; c.strokeStyle = STARCH_EDGE; c.stroke();
    // Off-centre growth rings distinguish starch from the round sugars.
    c.strokeStyle = wash(STARCH_EDGE, 0.66); c.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(13 + 2 * i, 16, 4 + 4 * i, 3 + i * 3.3, 0, -2.5, 2.9);
      c.stroke();
    }
  });
  const enzyme = proteinSurface(24, 24, [
    [9, 13, 7.5, 8], [13, 7, 7, 5.5], [15, 18, 6, 4.5],
  ]);
  const fold = new Path2D("M0 0C-10 4 -14 -7 -22 -3");
  example(el, 315, [
    tr("左边有一份好拷贝，右边两份都坏了，母株给两颗豆子送来一样多的糖。",
      "Both peas get the same sugar supply, but only the one on the left has a working copy."),
    tr("左边的酶帮着造淀粉，右边只靠别的酶，散着的糖还剩左边的近两倍。",
      "Other enzymes still make some starch on the right, but without this one nearly twice as much sugar stays loose."),
    tr("糖分子散着，溶液里的颗粒就比串成淀粉时多，右边的豆子便隔着细胞膜吸进了更多水。",
      "Loose sugar makes more dissolved particles than starch, drawing more water across cell membranes on the right."),
    tr("虚线是湿豆的轮廓，里面的小苗（胚）一干缩，右边撑大的种皮就皱了。",
      "As each embryo shrinks from its wet outline (dashes), the stretched coat on the right wrinkles."),
  ], (ctx, t) => {
    const fill = ease(t), wet = ease(t - 1), dryK = ease(t - 2);
    const centre = { align: "center", weight: 600, size: 13, halo: false } as const;
    legend(ctx, [
      { color: SUGAR, label: tr("糖", "Sugar") },
      { color: WATER, label: tr("水", "Water"), shape: "square" },
      { color: ENZYME, stamp: enzyme, label: tr("酶", "Enzyme") },
    ], 14, 18, 235);
    ctx.drawImage(starchGrain, 239, 11, 16, 14);
    label(ctx, tr("淀粉粒", "Starch"), 259, 18);
    for (const good of [true, false]) {
      const cx = good ? 85 : 255, cy = 146, R0 = 49;
      label(ctx, good ? tr("一好一坏", "One working copy") : tr("两份都坏", "Both broken"), cx, 43, centre);
      for (let i = 0; i < 2; i++) {
        const y = 59 + 11 * i;
        ctx.fillStyle = C.inkSoft;
        for (const j of [-2, 2]) ctx.fillRect(cx - 50, y + j, 100, 1);
        for (let x = -49; x < 50; x += 5) ctx.fillRect(cx + x, y - 2, 1, 4);
        if (i || !good) { ctx.fillStyle = TE; ctx.fillRect(cx - 9, y - 4, 18, 8); }
      }
      const maxSwell = wet * (good ? 0.19 : 1);
      const swell = maxSwell * (1 - dryK);
      if (dryK) {
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = WATER; ctx.lineWidth = 1.3;
        const r = R0 * (1 + 0.32 * maxSwell);
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.92, 0, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      }
      const contents = R0 * (1 + 0.32 * swell);
      const coat = R0 * (1 + 0.32 * maxSwell);
      // Wrinkles: the coat stretched by the swelling has nowhere to go once the seed shrinks.
      const slack = good ? 0 : Math.max(0, coat - contents) / R0;
      let stalk = 0;
      ctx.beginPath();
      const n = 96;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const wr = 1 - slack * (0.62 + 0.28 * Math.sin(6 * a + 0.7) + 0.1 * Math.sin(11 * a)) * dryK;
        const r = good ? contents : Math.max(contents, coat * wr);
        if (i === n / 2) stalk = cx - r;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.92;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.lineJoin = ctx.lineCap = "round";
      ctx.save(); ctx.clip();
      ctx.drawImage(flesh, cx - coat, cy - coat * 0.92, coat * 2, coat * 1.84);
      ctx.strokeStyle = COAT; ctx.globalAlpha = 0.48; ctx.lineWidth = 13; ctx.stroke();
      ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7; ctx.lineWidth = 9; ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = COAT; ctx.lineWidth = PEN.emphasis; ctx.stroke();
      if (dryK * slack > 0.01) {
        ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.92);
        ctx.lineCap = "round"; ctx.globalAlpha = Math.min(0.68, slack * dryK * 2.4);
        for (let j = 0; j < 6; j++) {
          const a = (Math.PI / 2 - 0.7 + j * 2 * Math.PI) / 6;
          ctx.save(); ctx.rotate(a);
          ctx.translate(contents, 0);
          line(ctx, fold, COAT, PEN.emphasis);
          ctx.translate(0, 3); line(ctx, fold, COAT, PEN.hairline);
          ctx.restore();
        }
        ctx.restore();
      }
      // The stalk from the mother plant.
      ctx.strokeStyle = COAT;
      const stem = cx - 80;
      ctx.beginPath(); ctx.moveTo(stem, cy - 4); ctx.quadraticCurveTo(stalk - 10, cy - 1, stalk + 2, cy - 10);
      ctx.lineTo(stalk + 2, cy + 10); ctx.quadraticCurveTo(stalk - 12, cy + 1, stem, cy + 4);
      ctx.closePath(); ctx.fillStyle = PEA; ctx.fill(); ctx.lineWidth = PEN.contour; ctx.stroke();
      ctx.beginPath();
      for (const sign of [-1, 1]) {
        ctx.moveTo(stem, cy + sign * 2);
        ctx.quadraticCurveTo(stalk - 9, cy, stalk + 1, cy + sign * 6);
      }
      ctx.lineWidth = PEN.hairline; ctx.stroke();
      // Forty equal sugar portions. Show each one either free or in a grain.
      const packed = good ? 30 : 21;
      for (let i = 0; i < 40; i++) {
        const a = 2.4 * i, r = 39 * Math.sqrt((i + 1) / 40);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.9;
        const k = ease(2 * t - i / 40);
        const group = Math.floor(i / 5), angle = group * Math.PI / 3;
        const px = cx + Math.cos(angle) * 25, py = cy + Math.sin(angle) * 21;
        const join = i < packed ? ease((k - 0.52) / 0.48) : 0;
        if (join && i % 5 === 0) {
          ctx.drawImage(starchGrain, px - 10 * join, py - 8 * join, 20 * join, 16 * join);
        }
        if (join === 1) continue;
        circle(ctx, lerp(lerp(stem, x, k), px, join), lerp(lerp(cy, y, k), py, join), 3 * (1 - join));
        ctx.fillStyle = SUGAR; ctx.fill();
      }
      if (good) ctx.drawImage(enzyme, cx - 10, cy - 10, 20, 20);
      ctx.fillStyle = WATER;
      ctx.globalAlpha = wet * (1 - dryK);
      for (let i = 0; i < (good ? 7 : 19); i++) {
        const r = 77 - wet * ((good ? 35 : 26) + (i % 3) * 8) + dryK * 34;
        ctx.fillRect(cx - 2 + r * Math.cos(i * 2.4), cy - 2 + r * Math.sin(i * 2.4) * 0.92, 4, 4);
      }
      ctx.globalAlpha = 1;
      const width = 134;
      ctx.fillStyle = C.line;
      for (const y of [239, 282]) ctx.fillRect(cx - 67, y, width, 9);
      ctx.fillStyle = SUGAR; ctx.fillRect(cx - 67, 239, width * fill, 9);
      ctx.fillStyle = STARCH_EDGE; ctx.fillRect(cx - 67, 239, width * packed / 40 * fill, 9);
      ctx.fillStyle = WATER; ctx.fillRect(cx - 67, 282, width * (good ? 0.37 : 1) * wet * (1 - dryK), 9);
      label(ctx, tr("淀粉  |  散糖", "Starch  |  Loose sugar"), cx, 227, centre);
      label(ctx, tr("吸进的水", "Water held"), cx, 269, centre);
      if (dryK === 1) label(ctx, good ? tr("圆粒", "Round") : tr("皱粒", "Wrinkled"), cx, 304, centre);
    }
  });
}
