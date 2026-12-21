// Close-up of the same two daughters in both draws of round one.
import { tr } from "../i18n";
import { C, arrow, circle, easeInOut, label, mix, stepDots, type Stage } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { vesicle, volume } from "./cell-illustration";
import { amount, batch, FULL, LEN, NORMAL, type Cell } from "./germinal-kit";

export const COLOURS = [C.membrane, C.energy, C.ok, C.proton];
export const EXAMPLE = 13377;
export const STEPS = 6;
const centre = { align: "center", weight: 600, halo: false } as const;
const rim = mix(C.membrane, C.ink, 0.42);

/** The two profiles share a baseline. A black dot marks an exact fit,
 * hatching a clash, bare paper a gap. */
export function lockAndKey(c: Pen, x: number, y: number, width: number, lock: Uint8Array, cell: Cell, changed = -1) {
  const u = width / LEN, rise = Math.min(7, u * 0.48);
  const base = y + FULL * rise;
  const colour = COLOURS[cell.line], metal = mix(C.machine, C.paper, 0.53);
  c.fillStyle = metal;
  c.fillRect(x, y - 8, width, 8);
  c.fillStyle = colour;
  c.fillRect(x, base, width, 8);
  for (let i = 0; i < LEN; i++) {
    const left = x + i * u;
    const bottom = y + lock[i] * rise, top = base - cell.tip[i] * rise;
    c.fillStyle = metal;
    c.fillRect(left, y, u, bottom - y);
    c.fillStyle = colour;
    c.fillRect(left + 0.7, top, u - 1.4, base - top);
    if (cell.tip[i] + lock[i] > FULL) {
      c.fillStyle = C.inkSoft;
      c.fillRect(left + 0.7, top, u - 1.4, bottom - top);
      line(c, `M${left + 2} ${bottom - 1}L${left + u - 2} ${top + 1}`, C.paper, 1);
    }
    line(c, `M${left} ${bottom}h${u}M${left + 0.7} ${top}h${u - 1.4}`, C.ink, 0.95);
    if (cell.tip[i] + lock[i] === FULL) dot(c, left + u / 2, base + 14, 2.4, C.ink);
    if (i === changed) {
      c.beginPath();
      c.ellipse(left + u / 2, y + 1.5 * rise, u * 0.64, rise * 1.5 + 4, 0, 0, Math.PI * 2);
      c.strokeStyle = C.paper;
      c.lineWidth = 4;
      c.stroke();
      c.strokeStyle = C.ink;
      c.lineWidth = 1.8;
      c.stroke();
    }
  }
}

function lymphocyte(isB: boolean) {
  const dye = isB ? C.membrane : C.machine;
  return plate(160, 160, c => {
    const stain = volume(c, C.card, mix(dye, C.water, 0.45));
    vesicle(c, 80, 80, 57, stain);
    const nucleus = new Path2D("M47 87Q35 58 66 48C89 38 116 59 115 81Q117 116 85 118Q56 121 47 87Z");
    fill(c, nucleus, mix(dye, C.paper, 0.17));
    c.save();
    c.clip(nucleus);
    bloom(c, 98, 99, 41, 29, C.ink, 0.31, 11);
    bloom(c, 60, 57, 30, 26, C.paper, 0.4, 23);
    grain(c, nucleus, 0.7);
    c.restore();
    line(c, nucleus, C.inkSoft, 1.4);
    hatch(c, nucleus, new Path2D("M44 81Q57 119 86 114M49 82Q60 114 86 110M54 84Q63 109 85 106M90 45Q111 54 113 81"), C.inkSoft);
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4, r = i < 7 ? 24 : 43 + i % 6;
      dot(c, 80 + r * Math.cos(a), 80 + r * Math.sin(a), 1 + i % 3, mix(dye, C.ink, 0.37));
    }
    if (!isB) return;
    c.translate(80, 80);
    for (let i = 0; i < 12; i++) {
      line(c, "M0 -56V-65L-6 -72M0 -65L6 -72", rim, 3.3);
      line(c, "M-6 -72L-8 -75M6 -72L8 -75", C.ink, 3.3);
      c.rotate(Math.PI / 6);
    }
  });
}

// One continuous branching surface, with two low tips at the B cells.
function branches() {
  return plate(320, 100, c => {
    const wood = new Path2D("M-8 11Q60 59 132 30T258 26Q293 33 328 3L328 15Q297 43 250 34Q207 25 178 30Q243 37 240 83L235 83Q232 41 166 37Q125 41 89 58Q78 66 81 83L76 83Q71 63 23 45L-8 35Z");
    fill(c, wood, mix(C.machine, C.paper, 0.64));
    c.save();
    c.clip(wood);
    bloom(c, 92, 52, 106, 19, C.machine, 0.55, 41);
    grain(c, wood, 0.5);
    c.restore();
    line(c, wood, C.inkSoft, 1.1);
    hatch(c, wood, new Path2D("M2 28Q49 59 111 40M8 35Q62 64 124 40M12 40Q59 65 108 48M196 36Q226 40 237 67M220 32Q269 46 307 24"), C.inkSoft);
    for (const d of ["M40 48Q45 66 25 77M42 60L53 67", "M141 39Q164 53 144 65M153 54L174 64", "M275 37Q283 56 269 65M281 49L299 55"]) {
      line(c, d, C.inkSoft, 3.7);
      line(c, d, C.dead, 1.9);
    }
    for (const [x, y] of [[25, 77], [53, 67], [144, 65], [174, 64], [269, 65], [299, 55]]) antigen(c, x, y);
  });
}

function antigen(c: Pen, x: number, y: number, radius = 5.1) {
  dot(c, x, y, radius, C.energy);
  c.strokeStyle = C.inkSoft;
  c.lineWidth = 1.1;
  c.stroke();
}

export function closeUp(s: Stage) {
  // This illustrative pair differs at one tooth. Read both outcomes from
  // the actual sample; there are 62 other contenders, not a two-cell duel.
  const [race, lottery] = batch(EXAMPLE)[0];
  const first = 8;
  const mother = { ...race.cells[first / 2], tip: race.cells[first / 2].tip.slice() };
  race.advance(NORMAL);
  lottery.advance(NORMAL);
  const sisters = race.daughters.slice(first, first + 2);
  const changed = mother.tip.findIndex((v, i) => sisters[1].tip[i] !== v);
  const bCell = lymphocyte(true), tCell = lymphocyte(false), tree = branches();
  const headings = [
    tr("一个 B 细胞", "One B cell"), tr("一分为二", "Two daughters"),
    tr("抓抗原", "Picking up antigen"), tr("把碎片举给 T 细胞", "Showing fragments to a T cell"),
    tr("竞争 · 64 个里选 32 个", "Contest · 32 of 64"), tr("抽签 · 64 个里选 32 个", "Lottery · 32 of 64"),
  ];
  const winner = (row: typeof race) => row.daughters[first].won ? tr("左边", "left") : tr("右边", "right");
  const sentences = [
    tr("放大一个 B 细胞的抗体尖端，数数这把钥匙有几齿合得上抗原这把锁。", "How many teeth of this B cell’s antibody key fit the antigen lock?"),
    tr("B 细胞一分为二，右边那个抄错了一处，圈里这一齿恰好合上了。", "As the cell divides, a copying error on the right changes one tooth, and it happens to fit."),
    tr("两姐妹从另一个细胞伸出的枝杈上抓抗原，图里钥匙越合，带回的就越多。", "The sisters collect antigen from another cell’s branches, and in this model a closer fit brings back more."),
    tr("它们把带回的抗原切碎，举给能帮它们继续分裂的 T 细胞看。", "The sisters cut up the antigen and show fragments to a T cell that can help them divide again."),
    tr(`T 细胞给的许可只够 64 个细胞里的 32 个，带回得多就更容易抽中，这次${winner(race)}拿到了。`, `More antigen means a better chance at one of 32 places among 64 cells, and the ${winner(race)} sister wins one.`),
    tr(`重放同一轮，只改成人人机会一样的抽签，这次轮到${winner(lottery)}继续分裂。`, `Replay those same draws with equal chances and the sister on the ${winner(lottery)} gets to divide instead.`),
  ];

  function draw(step: number, t: number) {
    const { ctx: c, w, h } = s;
    const mid = w / 2, span = Math.min(w, 456), offset = span / 4;
    const split = step === 0 ? 0 : step === 1 ? easeInOut(t) : 1;
    const take = step === 2 ? easeInOut(t) : 1;
    const present = step < 3 ? 0 : step === 3 ? easeInOut(t) : 1;
    const baseY = h * 0.39, r = Math.min(47, span * 0.125);
    const y = baseY + present * 12 - (step === 2 ? Math.sin(Math.PI * take) * 17 : 0);
    const keyY = h * 0.64;
    // Move both holders to the same T-cell surface, keeping the magnified
    // keys in their original columns for comparison.
    const reach = r + 18 + r * 2.43 * 57 / 160;
    const gap = offset + (Math.sin(0.72) * reach - offset) * present;
    const ty = y - Math.cos(0.72) * reach - (1 - present) * 44;
    label(c, headings[step], mid, 19, { ...centre, size: 15 });
    if (step === 2 || step === 3) {
      c.save();
      c.globalAlpha = (1 - present) * Math.min(1, take * 4);
      c.drawImage(tree, mid - span / 2, 28 - 60 * present, span, (baseY - r - 45) / 0.83);
      c.restore();
    }
    if (step >= 3 && step !== 5) {
      const d = r * 2.43;
      c.globalAlpha = present;
      c.drawImage(tCell, mid - d / 2, ty - d / 2, d, d);
      label(c, tr("T 细胞", "T cell"), mid, ty, { ...centre, halo: C.paper });
      c.globalAlpha = 1;
    }
    if (step === 5) {
      const side = winner(race);
      label(c, tr(`刚才竞争时，${side}拿到许可`, `The ${side} sister won the contest`), mid, 63, centre);
    }
    for (let i = 0; i < (step ? 2 : 1); i++) {
      const side = i ? 1 : -1;
      const x = mid + side * gap * split;
      const keyX = mid + side * offset * split;
      const cell = step && split >= 0.55 ? sisters[i] : mother;
      const win = (step === 5 ? lottery : race).daughters[first + i].won;
      const choose = step >= 4 ? easeInOut(t) : 0;
      const radius = r * (1.53 - 0.53 * split);
      if (step === 1 || (choose && win)) {
        circle(c, x, y, radius * 1.44 + 3);
        c.strokeStyle = step === 1 ? C.machine : rim;
        c.lineWidth = step === 1 ? 1 : 2.2;
        c.stroke();
      }
      c.globalAlpha = win ? 1 : 1 - 0.66 * choose;
      c.drawImage(bCell, x - radius * 1.4, y - radius * 1.4, radius * 2.8, radius * 2.8);
      c.globalAlpha = 1;
      if (step === 2 || step === 3) {
        c.globalAlpha = 1 - present;
        const carry = easeInOut((take - 0.5) * 2);
        const size = 5.1 + carry * (3 * Math.sqrt(amount(cell.fits)) - 5.1);
        antigen(c, x, baseY - r - 17 + 28 * carry, size);
        c.globalAlpha = 1;
      }
      if (step === 3 || step === 4) {
        // The strips on the holders and the bars below use the same weight.
        c.save();
        c.translate(x, y);
        c.rotate(-side * 0.72);
        c.translate(0, -r - 18 * present);
        c.globalAlpha = present;
        line(c, "M0 14V1M-11 -4Q-11 6 0 6T11 -4", C.ink, 2.2);
        line(c, `M${-amount(cell.fits) * 1.9} 0h${amount(cell.fits) * 3.8}`, C.energy, 4);
        c.restore();
      }
      if (step >= 4 && win) {
        const xx = step === 5 ? x : mid + side * r * 0.51;
        const yy = step === 5 ? 82 : ty + r * 0.63;
        const px = xx + (x - xx) * choose, py = yy + (y - yy) * choose;
        dot(c, px, py, 12, C.paper);
        c.strokeStyle = C.ink;
        c.lineWidth = 1.7;
        c.stroke();
        line(c, `M${px - 6} ${py}l4 5 9 -11`, C.ink, 2.5);
      }
      // Show the two enlargements only once the daughters are apart.
      if (step === 1 && split < 0.8) continue;
      const width = step ? offset * 1.59 : span * 0.57;
      const end = keyX - width / 2;
      if (step < 4) {
        const tail = y + radius * 1.31;
        line(c, `M${x - 4} ${tail}L${end} ${keyY - 13}M${x + 4} ${tail}L${end + width} ${keyY - 13}`, C.machine, 0.85);
      } else if (choose > 0.8) {
        label(c, win ? tr("再分裂", "Divides again") : tr("止步", "Stops here"), keyX, keyY - 23, centre);
      }
      lockAndKey(c, end, keyY, width, race.lock, cell, step === 1 ? changed : -1);
      label(c, tr(`吻合 ${cell.fits} 处`, `${cell.fits} teeth fit`), keyX, keyY + 51, { ...centre, size: 14 });
      if (step >= 2) {
        const weight = step === 5 ? 1 : amount(cell.fits) / amount(sisters[1].fits);
        const length = width * 0.84;
        c.fillStyle = C.line;
        c.fillRect(keyX - length / 2, h - 58, length, 9);
        c.fillStyle = step === 5 ? C.machine : C.energy;
        c.fillRect(keyX - length / 2, h - 58, length * weight * take, 9);
      }
    }
    if (!step) {
      label(c, tr("抗原", "Lock"), mid - span * 0.31, keyY, { align: "right" });
      label(c, tr("抗体", "Key"), mid - span * 0.31, keyY + 25, { align: "right" });
      arrow(c, mid + r * 1.88, baseY - r * 1.62, mid + r * 1.12, baseY - r * 1.62);
      label(c, tr("抗体", "Antibody"), mid + r * 1.88, baseY - r * 1.62 - 13, centre);
    }
    const foot = step < 2 ? tr("黑点标出吻合的齿", "A dot marks each fit")
      : step === 5 ? tr("抽中机会一样", "Equal chances")
      : step === 4 ? tr("带回得多，机会就大", "More antigen, better odds")
      : tr("带回的抗原量", "Amount of antigen collected");
    label(c, foot, mid, h - 33, centre);
    stepDots(c, step + 1, STEPS, mid, h - 13);
  }

  return { draw, sentences };
}
