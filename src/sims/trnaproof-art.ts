import { tr } from "../i18n";
import { arrow, C, easeInOut, label, mix, wash } from "./lib";
import { bloom, disc, fill, grain, hatch, line, plate } from "./illustration";
import type { molecularFigure } from "./molecular-drawing-kit";
import type { Outcome } from "./trnaproof-model";

type Figure = ReturnType<typeof molecularFigure>;

const arm = new Path2D("M0 -8 Q0 -29 -12 -35 L-23 -41 Q-31 -46 -22 -52 L0 -69 L0 -77");
const loops = new Path2D("M-15 -38 C-33 -37 -28 -19 -14 -26 L-6 -30 M-22 -52 C-39 -67 -16 -77 -12 -60");

// The escort opens around the carrier. Keep all its washes and cuts attached
// to the moving lobes, and the reading slot neutral until the next bet.
function lobe(upper: boolean) {
  return plate(90, 58, c => {
    const shape = new Path2D(upper
      ? "M5 28C1 9 21 3 32 11C44 0 67 3 72 17C88 22 91 39 78 47Q66 57 54 45Q42 34 28 37C13 44 6 39 5 28Z"
      : "M3 16Q7 7 23 14Q38 26 57 10C75 -1 89 14 84 27C80 39 66 41 61 40C55 56 31 55 25 42Q1 42 3 16Z");
    fill(c, shape, mix(C.machine, C.paper, 0.67));
    c.save();
    c.clip(shape);
    bloom(c, 61, 32, 39, 27, C.machine, 0.53, 34);
    bloom(c, 13, 29, 23, 12, C.machine, 0.45, 38);
    grain(c, shape, 0.48);
    c.restore();
    const cuts = new Path2D();
    for (let i = 0; i < 20; i++) {
      const x = 4 + i * 4;
      cuts.moveTo(x, 56);
      cuts.quadraticCurveTo(x + 3, 44, x + 10, 34 + 5 * Math.cos(i / 3));
    }
    hatch(c, shape, cuts, wash(C.inkSoft, 0.7));
    line(c, shape, C.inkSoft);
  });
}

export function proofArt(f: Figure) {
  const { ctx } = f;
  const right = disc(C.ok), gold = disc(C.energy);
  const upper = lobe(true), lower = lobe(false);
  const wrong = plate(22, 22, c => {
    const square = new Path2D();
    square.roundRect(1, 1, 20, 20, 3);
    fill(c, square, C.selfish);
    line(c, square, mix(C.selfish, C.ink, 0.65), 1.4);
    hatch(c, square, new Path2D("M-1 11L10 0M-1 16L15 0M-1 21L20 0M4 22L23 3M9 22L23 8M14 22L23 13"), wash(C.paper, 0.77));
  });
  const returned = plate(20, 20, c => {
    const rim = new Path2D();
    rim.arc(10, 10, 8, 0, 2 * Math.PI);
    line(c, rim, mix(C.energy, C.ink, 0.25), 2.5);
    line(c, "M4 16L16 4", C.inkSoft, 1.8);
  });
  const slot = plate(212, 33, c => {
    const base = new Path2D("M3 11Q4 5 14 5H82Q86 5 88 10Q91 18 106 18T124 10Q126 5 130 5H198Q210 5 209 15Q208 28 190 28H22Q1 28 3 11Z");
    fill(c, base, mix(C.inkSoft, C.paper, 0.89));
    line(c, base, C.inkSoft);
    line(c, "M9 11H78Q81 11 84 16Q89 23 106 23T128 16Q131 11 134 11H203", C.dead, 1.2);
  });

  function mark(kind: Outcome, x: number, y: number, r = 6) {
    if (kind === "miss") return f.box(x - r * 0.61, y - 1, r * 1.22, 2, C.dead);
    const stamp = kind === "right" ? right : kind === "wrong" ? wrong : returned;
    ctx.drawImage(stamp, x - r, y - r, r * 2, r * 2);
  }

  function title(text: string, x: number, y: number, align: CanvasTextAlign = "left", size = 14) {
    return label(ctx, text, x, y, { align, size, weight: 600, halo: false });
  }

  function heading(text: string, spent: number) {
    title(text, 12, 18);
    const width = title(tr(`花掉 GTP  ${spent}`, `GTP spent  ${spent}`), 328, 18, "right", 13);
    ctx.drawImage(gold, 306 - width, 10, 16, 16);
    f.line([[12, 34], [328, 34]], C.line, 1);
  }

  function carrier(near: boolean, swing: number, fall: number) {
    ctx.save();
    ctx.translate(185 + 72 * fall, 179 - 40 * fall);
    const angle = 0.31 - 0.91 * swing + 0.45 * fall;
    ctx.rotate(angle);
    ctx.lineJoin = ctx.lineCap = "round";
    line(ctx, loops, C.inkSoft, 4);
    line(ctx, arm, C.inkSoft, 12);
    line(ctx, arm, C.water, 8);
    ctx.lineCap = "butt";
    ctx.setLineDash([1.25, 3.25]);
    line(ctx, arm, C.inkSoft, 5);
    ctx.setLineDash([]);
    ctx.save();
    ctx.translate(0, -87);
    ctx.rotate(-angle);
    mark(near ? "wrong" : "right", 0, 0, 12);
    ctx.restore();
    ctx.rotate(-angle + 0.6 * fall);
    f.box(-18, -14, 36, 17, C.inkSoft, 7);
    f.box(-16, -12, 32, 13, C.water, 6);
    if (near) f.box(-6, -4, 12, 6, C.selfish, 2);
    ctx.restore();
  }

  function escort(open: number) {
    ctx.save();
    ctx.translate(255 + open * 39, 117);
    ctx.save();
    ctx.rotate(open * 0.45);
    ctx.drawImage(upper, -63, -41, 90, 58);
    ctx.restore();
    ctx.rotate(-0.35 * open);
    ctx.drawImage(lower, -63, -13, 90, 58);
    ctx.restore();
    const r = 11 * (1 - easeInOut(3 * open));
    if (r) ctx.drawImage(gold, 253 - r, 118 - r, r * 2, r * 2);
    if (open === 0) {
      f.text(tr("护送蛋白", "Escort protein"), 261, 53, 13);
      f.line([[259, 65], [252, 79]], C.inkSoft, 1.2);
      f.text(tr("GTP", "GTP"), 302, 107, 13);
      f.line([[288, 109], [267, 117]], C.inkSoft, 1.2);
    }
  }

  // The chain approaches the cargo only after the carrier swings into place.
  function chamber(near: boolean, swing: number, fall: number, bond: number, open: number | null, appear = 1) {
    ctx.drawImage(slot, 93, 166, 184, 33);
    f.text(tr("读字口", "Reading slot"), 49, 183, 12);
    const end = 98 + bond * 7;
    const chain = [[22, 87], [40, 74], [60, 81], [80 + bond * 5, 95], [end, 100 + bond * 7]];
    f.line(chain, C.ok, 3.5);
    if (bond) f.line([[end, 100 + bond * 7], [end + bond * 31, 100 + bond * 7]], C.ink, 3);
    for (const [x, y] of chain) mark("right", x, y, 9.5);
    f.text(tr("蛋白链", "Protein chain"), 61, 53, 13);
    ctx.save();
    ctx.translate(15 * (1 - appear), -26 * (1 - appear));
    ctx.globalAlpha = appear;
    if (open !== null) escort(open);
    carrier(near, swing, fall);
    ctx.restore();
    if (fall > 0.7) {
      arrow(ctx, 201, 157, 224, 143);
      title(tr("空了", "Empty"), 169, 148, "center", 13);
    } else if (bond === 1) {
      ctx.beginPath();
      ctx.arc(120, 107, 7, 0, Math.PI * 2);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (open === 1) {
      arrow(ctx, 188, 83, 149, 97);
    } else if (open === null && !swing && !fall) {
      f.text(tr("搬运工", "Carrier"), 276, 131, 13);
      f.line([[248, 131], [223, 131], [199, 144]], C.inkSoft, 1.2);
      f.text(near ? tr("错配", "Near-match") : tr("正配", "Match"), 212, 64, 13);
      f.line([[212, 75], [212, 82]], C.inkSoft, 1.2);
    }
  }

  function wait(before: boolean[], after: boolean[], focus: number, progress: number) {
    heading(tr("只等 · 随时能补位", "Wait · slots refill"), 0);
    const near = progress < 0.5 ? before[focus] : after[focus];
    const change = before[focus] !== after[focus];
    chamber(near, 0, 0, 0, null, change ? easeInOut(Math.abs(2 * progress - 1)) : 1);
    f.line([[12, 207], [328, 207]], C.line, 1);
    const slots = progress < 0.5 ? before : after;
    title(tr("占着的 100 个读字口", "100 occupied slots"), 12, 225);
    const count = slots.filter(Boolean).length;
    title(tr(`错配 ${count} 个`, `${count} ${count === 1 ? "near-match" : "near-matches"}`), 328, 225, "right", 13);
    for (let i = 0; i < 100; i++) {
      const x = 22 + 15.55 * (i % 20), y = 248 + 16 * Math.floor(i / 20);
      const t = before[i] === after[i] ? 1 : easeInOut(Math.abs(2 * progress - 1));
      if (t) mark(slots[i] ? "wrong" : "right", x, y + (progress < 0.5 ? -1 : 1) * 7 * (1 - t), 6 * t);
      if (i === focus) {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    f.text(tr("圆点是正配，方块是错配", "Circles match, squares nearly match"), 170, 339, 13);
  }

  return { mark, title, heading, chamber, wait };
}
