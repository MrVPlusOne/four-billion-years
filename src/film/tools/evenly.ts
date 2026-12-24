// Follow one disc through the bottleneck, then compare two arrangements
// of the same amount of fetal haemoglobin in the lecture's model.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { distributions, draws, race } from "../../sims/red-cell-race-model";
import { capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { air, tissue } from "../origami/race-art";
import { glide } from "../origami/sickle-art";

const red = mix(C.selfish, C.ink, .36), green = mix(C.ok, C.ink, .24);
const full = distributions(71, 12), thin = distributions(71, 6);
// Follow a cell that beats the delay even without the fetal type. Replay
// the same draw with 6% to see how much more time it has to spare.
const draw = draws(1, 1977)[0];
const plain = race(draw, 1.07), mixed = race(draw, 1.07 * .94);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("evenly", zh, en);
  const b = (zh: string, en: string) => m("thin", zh, en);
  return {
    stick: a("因为血红蛋白", "Because those long rods"),
    cell: a("红细胞只要", "If a red blood cell"),
    narrow: a("挤过最细", "squeeze through"), lungs: a("回到肺里", "get back to the lungs"),
    safe: a("就没事了", "it's fine"),
    mix: a("掺了小时候的", "With some of the baby kind"), slow: a("粘得就慢", "the sticking is slower"),
    more: a("赶得上的", "more cells make it"),
    question: a("那么", "So is it better"), all: a("每颗红细胞", "give every cell"),
    half: a("还是集中给一半", "or to give all"),
    model: a("在一个小模型", "Let's try a small model"), mean: a("百分之十二", "twelve percent"),
    every: a("每颗都有", "If every cell"), top: a("二十七颗", "twenty-seven"),
    split: a("集中给一半，只", "If only half"), bottom: a("十六颗", "just sixteen"),
    next: m("thin"), less: b("百分之六", "six percent"),
    each: b("每颗都分", "If every cell"), few: b("十一颗", "eleven get through"),
    only: b("集中给一半", "Give it all"), enough: b("十五颗", "Fifteen get through"),
    flip: b("答案就倒过来了", "the answer flips"), patients: m("twentynine"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const groups = ease(t, p.question, .69), away = ease(t, p.patients - 1.12, 1.12);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - groups, () => crossing(c, t, p));
  faded(c, groups * (1 - away), () => {
    camera(c, 480, 270, 1 - .56 * away, () => batches(c, t, p));
  });
  say(c, tr("小模型", "Small model"), 132, 49,
    { size: 26, color: C.inkSoft, weight: 620, alpha: 1 - away });
  say(c, tr("真的病人", "Real patients"), 480, 48,
    { size: 30, weight: 660, alpha: ease(away, .44, .56) });
}

// The fetal share fills an area of the disc, not a hairline at its rim.
// Keep it on the curved band as the cell folds into a sickle.
function disc(c: Pen, t: number, size: number, percent: number, bend: number, squeeze = 0) {
  redBloodCell(c, 0, 0, size, { t, sickle: bend, squeeze });
  c.save();
  c.scale(size / 100, size / 100);
  faded(c, bend, () => {
    // Follow the upper and lower edges of the shared redBloodCell.
    const stiff = bend ** 1.56;
    const sickle = new Path2D();
    c.translate(0, 9 * bend);
    sickle.moveTo(-50 - 12 * bend, 14 * bend);
    sickle.bezierCurveTo(-50 + 6 * bend, -50 - 21 * bend, 48, -51 - 17 * bend, 50 + 12 * bend, 11 * bend);
    sickle.bezierCurveTo(50 - 10 * stiff, 48 - 72 * stiff, -49 + 11 * stiff, 53 - 80 * stiff, -50 - 12 * bend, 14 * bend);
    sickle.closePath();
    fill(c, sickle, wash(red, .83));
    line(c, sickle, mix(red, C.ink, .49), 1.9);
  });
  if (percent > 0) {
    const r = Math.sqrt(percent / 100);
    c.scale(1 + .38 * squeeze, 1 - .54 * squeeze);
    const core = oval(0, -20 * bend, 50 * r, 37 * r * (1 - .54 * bend));
    fill(c, core, mix(C.ok, C.energy, .27 * bend));
    line(c, core, C.paper, Math.min(3, 160 / size));
    line(c, core, green, Math.min(1.2, 75 / size));
  }
  c.restore();
}

const neck = (x: number) => 1 - glide(Math.abs(x - 490), 41, 214);

function vessel(c: Pen, t: number) {
  faded(c, .63, () => tissue(c));
  capillary(c, u => [1200 * u - 120, 271], u => 304 - 181 * neck(1200 * u - 120), { t: .58 * t });
  c.drawImage(cached("plasma", () => plate(960, 540, q => {
    const area = new Path2D();
    for (const side of [-1, 1]) for (let j = 0; j <= 96; j++) {
      const x = side < 0 ? j * 10 : 960 - j * 10;
      area.lineTo(x, 271 + side * (150 - 90 * neck(x)));
    }
    q.clip(area);
    bloom(q, 174, 151, 240, 98, C.selfish, .06, 2);
    bloom(q, 796, 293, 188, 175, C.membrane, .11, 7);
    grain(q, area, .22);
  })), 0, 0, 960, 540);
  c.drawImage(cached("lungs", () => plate(170, 140, q => {
    q.translate(85, 3);
    for (const side of [-1, 1]) {
      q.save();
      q.scale(side, 1);
      const lobe = new Path2D("M11 41C18 12 44 28 62 60C82 96 79 130 62 123Q41 112 17 112Q4 109 8 82Z");
      fill(q, lobe, mix(C.selfish, C.paper, .52));
      q.save(); q.clip(lobe);
      bloom(q, 52, 93, 48, 65, C.selfish, .48, 72);
      grain(q, lobe, .45);
      line(q, "M22 53Q36 78 68 92M45 78L55 58M30 68L21 93", wash(red, .71), 2);
      q.restore();
      line(q, lobe, red, 2);
      line(q, "M0 5V40L37 74", C.inkSoft, 10);
      line(q, "M0 5V40L37 74", C.water, 6);
      q.restore();
    }
  })), 737, 15, 129, 106);
  say(c, tr("肺", "Lungs"), 691, 72, { size: 32, weight: 680 });
}

function crossing(c: Pen, t: number, p: Plan) {
  vessel(c, t);
  const swap = ease(t, p.mix, .72);
  const arrival = lerp(p.lungs, p.safe, .65);
  const replay = Math.min(p.question - .47, p.more + .64);
  // The Mandarin line mentions the bend before naming the passage.
  // Keep the cell in the neck when that phrase arrives in either cut.
  const first = glide(t, Math.max(p.cell, 2 * p.narrow - arrival), arrival);
  const second = glide(t, lerp(p.mix, p.slow, .35), replay);
  const load = ease(first, .86, .14) * (1 - swap) + ease(second, .86, .14);
  const drawCell = (trip: number, growth: number, portion: number) => {
    const x = lerp(157, 796, trip);
    const fold = 1 - glide(Math.abs(x - 490), 116, 302);
    const d = 290 - 27 * fold;
    c.save();
    c.translate(x, 269 + 3 * Math.sin(t * 1.2));
    disc(c, t, d, portion, 0, fold);
    c.scale(d / 100 * (1 + .38 * fold), d / 100 * (1 - .54 * fold));
    const half = growth * 43;
    const spine = `M${-half} ${portion ? -14 : -4}H${half}`;
    faded(c, ease(growth, 0, .09), () => {
      c.lineCap = "round";
      line(c, spine, C.ink, 6.5);
      line(c, spine, C.machine, 5.2);
      line(c, spine, C.water, 1.25);
    });
    c.restore();
  };
  faded(c, 1 - ease(swap, 0, .55), () => {
    const growth = glide(t, p.stick, arrival) * plain.transit / plain.delay;
    drawCell(first, growth * (1 - ease(t, arrival, .74)), 0);
  });
  faded(c, ease(swap, .42, .58), () => {
    const growth = glide(t, p.mix, replay) * mixed.transit / mixed.delay;
    drawCell(second, growth * (1 - ease(t, replay, .74)), 6);
    say(c, tr("胎儿型", "Fetal type"), 179, 399, { size: 30, color: green, weight: 650, alpha: 1 - second });
  });
  faded(c, ease(t, p.lungs, .59), () => {
    for (let i = 0; i < 6; i++) {
      const x = 796 + (i % 3 - 1) * (113 - 46 * load);
      const y = 269 + (i < 3 ? -1 : 1) * (100 - 26 * load);
      air(c, x + 4 * Math.sin(t + i), y + 5 * Math.cos(t + i), 6, t * .5 + i);
    }
  });
}

// Keep the two halves together. Within each half, sort by delay so
// passing cells have an open path out to the right.
function group(c: Pen, t: number, cells: typeof full[number], row: number, start: number, result: number, less: number) {
  const y = 109 + 205 * row;
  const duration = Math.min(result - start - .28, t >= less ? 1.33 : 2.22);
  const share = t < less ? 1 : 2 - ease(t, less, .38);
  const progress = clamp((t - start) / duration);
  for (let j = 0; j < 4; j++) {
    const ordered = cells.slice(8 * j, 8 * j + 8).sort((a, b) => a.fetal - b.fetal || a.stop - b.stop);
    for (const [i, cell] of ordered.entries()) {
      const passed = cell.stop === 1;
      const bend = passed ? 0 : ease(progress, .49 * cell.stop, .41);
      // Keep each row in order. The discs that clear the constriction
      // come to rest beside the count, with their original green share.
      const through = passed ? glide(progress, .046 * (7 - i) + .03 * j, 1) : 0;
      const x = lerp(258 + i * 38, 736 - (7 - i) * 38, through);
      c.save();
      c.translate(x, y + j * 47 + Math.sin(t * .9 + j + i * 3));
      c.rotate(-.14 * bend);
      c.scale(1, 1 + .24 * through);
      disc(c, t + i, 35 - 5 * bend, cell.fetal * share, bend, .48 * Math.sin(through * Math.PI));
      c.restore();
    }
  }
}

function batches(c: Pen, t: number, p: Plan) {
  const spread = ease(t, p.half, .89), grid = ease(t, p.model, 1.1);
  faded(c, 1 - grid, () => {
    for (const side of [-1, 1]) {
      c.save(); c.translate(480 + side * (197 + 29 * grid), 236 + 4 * Math.sin(t));
      disc(c, t, 342 - 176 * grid, 12 * (1 + side * spread), 0);
      c.restore();
    }
    say(c, tr("每颗都分", "Every cell"), 480, 427, { size: 32, weight: 650,
      alpha: ease(t, p.all, .45) * (1 - ease(t, p.half, .39)) });
    say(c, tr("集中给一半", "Half the cells"), 480, 427, { size: 32, weight: 650, alpha: ease(t, p.half + .31, .45) });
  });
  if (!grid) return;
  const again = t >= p.next + .92;
  const next = t >= p.less;
  const mean = next ? 6 : 12;
  const reset = 1 - ease(t, p.next + .21, .7) + ease(t, p.next + .92, .68);
  const groups = next ? thin : full;
  say(c, tr("平均", "Mean"), 452, 49, { size: 30, weight: 630, align: "right", alpha: ease(t, p.mean - .22, .22) });
  say(c, mean + "%", 469, 49, { size: 42, weight: 720, color: green, align: "left",
    alpha: ease(t, p.mean - .22, .22) * ease(Math.abs(t - p.less), 0, .16) });
  say(c, tr("通过", "Through"), 849, 49, { size: 30, weight: 640, alpha: ease(t, p.every, .51) });
  for (const row of [0, 1]) {
    const start = again ? [p.each, p.only][row] : [p.every, p.split][row];
    const result = again ? [p.few, p.enough][row] : [p.top, p.bottom][row];
    const y = 180 + row * 205;
    const count = groups[row].filter(cell => cell.stop === 1).length;
    const name = row ? tr("集中给一半", "Half the cells") : tr("每颗都分", "Every cell");
    faded(c, grid, () => {
      say(c, name, 123, y, { size: 30, weight: 640 });
      faded(c, reset, () => {
        group(c, t, groups[row], row, start, result, p.less);
        const shown = ease(t, result - .27, .27);
        say(c, String(count), 849, y, { size: 78, weight: 720, color: red, alpha: shown });
        if (row === Number(next) && shown) ring(c, 849, y, 74, 54, ease(t, next ? p.flip : p.bottom + .57), red);
      });
    });
  }
}
