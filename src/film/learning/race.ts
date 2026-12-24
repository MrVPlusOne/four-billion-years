import { lang, tr } from "../../i18n";
import { bloom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { pipette, redBloodCell } from "../cells";
import { blue, edge, oval } from "../cells-art";
import { animal } from "../dimensions/heat-art";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dnaThread, protein } from "../molecules";
import { bCell, contact, virus } from "./binding";
import { hapten } from "./rabbit-blood";
import { calendar, divide, firstKey, grip, neck } from "./race-art";
import { compare, match, trial } from "./race-trial";

const { sin, cos, PI } = Math;
const russet = mix(C.selfish, C.ink, .25);

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("tighter", zh, en);
  const r = (zh: string, en: string) => m("race", zh, en);
  const million = r("一百万倍", "a million times");
  const fight = r("抢得到病毒的", "Only the ones");
  return {
    rabbit: q("再用兔子来试", "Back to the rabbits"),
    carrier: q("还是那种", "The same kind of protein"),
    tiny: q("这回只打一点点", "but this time"),
    two: q("过两个星期", "Test their antibodies"),
    eight: q("到第八个星期", "Then test again"),
    answer: m("race"), dozens: r("几十倍", "dozens"), hundreds: r("甚至几百倍", "even hundreds"),
    batch: r("是换了一批", "One batch replaces"),
    node: r("在你的淋巴结里", "In your lymph nodes"),
    cells: r("抓住过病毒的", "the B cells"), crowd: r("聚到一起", "get together"),
    split: r("它们一边分裂", "As they divide"),
    copy: r("一边故意", "they put mistakes"), error: r("字母抄错", "into the letters"),
    chance: r("出错的机会", "on purpose"), million,
    fight: Math.max(fight, million + 1.86), win: r("才能接着分裂", "can go on dividing"),
    lose: r("抢不过别人的", "The rest lose out"), die: r("就死掉了", "and die"),
    one: r("偶尔有一个", "Now and then"), fit: r("造的钥匙更合一点", "a key that fits"),
    more: r("它就抢到更多病毒", "It grabs more"), divide: r("多分裂几次", "and gets to divide"),
    again: r("再抄错", "new mistakes"), repeat: r("再抢", "and a new race"),
    dose: m("scarce"),
  };
}
type Plan = ReturnType<typeof plan>;

// The same golden piece hangs off the carrier by a short link.
function carrier(c: Pen, t: number, x: number, y: number) {
  c.save(); c.translate(x, y);
  line(c, "M139 -37V40", C.inkSoft, 5);
  protein(c, 138, -47, 149, { t });
  hapten(c, 138, 88, 39);
  c.restore();
}

function experiment(c: Pen, t: number, p: Plan) {
  const rabbit = ease(t, p.rabbit, 1.65), test = ease(t, p.two, 1.56);
  const show = rabbit * (1 - test), answer = ease(t, p.answer, 1.27);
  const later = ease(t, p.eight, .76), batch = ease(t, p.batch, .92);
  faded(c, 1 - rabbit, () => {
    c.drawImage(cached("blood", () => plate(960, 540, q => {
      bloom(q, 56, 50, 369, 217, C.selfish, .11, 31);
      bloom(q, 762, 494, 327, 175, C.selfish, .15, 72);
    })), 0, 0, 960, 540);
    for (const [i, [x, y, d]] of [[22, 4, 307], [828, 471, 257], [960, 311, 121], [66, 352, 128]].entries()) {
      redBloodCell(c, x + 22 * sin(.41 * t + i), y, d, { t: t + i, angle: i - .55, alpha: .41 });
    }
  });
  const size = lerp(lerp(146, 190, test), 117, answer);
  const x = lerp(lerp(257, 579, test), 325, answer);
  const y = lerp(lerp(136, 129, test), 168, answer);
  faded(c, 1 - rabbit, () => firstKey(c, t));
  faded(c, show, () => {
    // The rabbit traced for the course from PxHere 1416368, CC0.
    animal(c, t, 1, 732, 450, 293);
    faded(c, ease(t, p.carrier, .74) * (1 - ease(t, p.two - .25, .45)), () => carrier(c, t, 252, 177));
    const k = ease(t, p.tiny, .42), drop = ease(t, p.tiny + .25, .62);
    faded(c, k * (1 - ease(t, p.two - .16, .48)), () => {
      pipette(c, 445, 353, 153, { t, angle: -.77, level: .28 - drop * .19, colour: C.energy });
      const bead = oval(449 + 6 * drop, 359 + 53 * drop, 8 * k, 10 * k);
      fill(c, bead, C.energy); line(c, bead, edge(C.energy), 1.5);
      say(c, tr("一点点", "A tiny dose"), 433, 450, { size: 23, weight: 620, alpha: k });
    });
  });
  const tug = ease(t, p.hundreds + .24, .89);
  faded(c, rabbit * (1 - batch), () => grip(c, t, x, y, size, true, tug));
  const dx = 122 + 68 * answer;
  faded(c, later, () => {
    for (let i = -2; i <= 2; i++) dot(c, 480 + 17 * i, 421, 2.2, C.inkSoft);
  });
  calendar(c, 480 - dx, 2, ease(t, p.two + 1.32, .5));
  calendar(c, 480 + dx, 8, later);
  const first = ease(t, p.dozens), last = ease(t, p.hundreds);
  faded(c, first * (1 - batch), () => grip(c, t, 705, 168, 117, false, tug));
  for (const side of [-1, 1]) {
    const u = 480 + side * 190, short = side < 0;
    const trace = ease(t, p.hundreds, short ? .43 : 1.98);
    faded(c, first * (1 - batch), () => {
      line(c, `M${u - 89} 332h178`, C.dead, 3);
      line(c, `M${u - 89} 332h${178 * trace * (short ? .22 : 1)}`, short ? C.inkSoft : blue, 7);
      say(c, short ? tr("很快松开", "Held briefly") : tr("一直抓住", "Held longer"), u, 357,
        { size: 22, weight: 640, alpha: ease(t, p.hundreds + .9, .4) });
    });
  }
  const join = lang() === "zh" ? 455 : 331;
  say(c, tr("几十倍，", "Dozens,"), join, 56, {
    align: "right",
    size: 39, weight: 680, alpha: first, color: blue,
  });
  say(c, tr("甚至几百倍", "even hundreds of times"), join + 5, 56, {
    align: "left",
    size: 39, weight: 720, alpha: last, color: russet,
  });
  faded(c, batch, () => {
    grip(c, t, 301, 142, 77, true, .35);
    grip(c, t, 729, 142, 77, false);
    for (const s of [-1, 1]) {
      grip(c, t + s, 729 + s * 118, 249 - 5 * s, 77, false);
      grip(c, t - s, 301 + s * 118, 249 - 5 * s, 77, true, .35);
    }
  });
}

function crowd(c: Pen, t: number, gather: number, dim: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const other = cached("neighbours", () => plate(160, 160, q => bCell(q, 80, 80, 100, { t: 1.1 })));
  for (let i = 0; i < 18; i++) {
    const a = PI * 2 * i / 18 + .018 * sin(t + i);
    const r = 1.55 - .79 * gather + .28 * dim + .16 * cos(i * 4) + .04 * sin(i + t);
    const x = 480 + 412 * r * cos(a), y = 270 + 316 * r * sin(a);
    const w = 185 + 60 * cos(i * 9.7);
    faded(c, (.83 - .69 * dim) * (i % 2 ? .69 : 1), () => {
      c.translate(x, y); c.rotate(i + .065 * sin(t + i));
      c.drawImage(other, -w / 2, -w / 2, w, w);
    });
  }
}

// A short example in the variable region. The flanking DNA stays put.
function passage(c: Pen, t: number, p: Plan) {
  const change = ease(t, p.error, .48);
  const region = ease(t, p.copy, .63);
  // TAT becomes TCT, changing one amino acid.
  const seq = "ATTGAGTATGCTTCA";
  dnaThread(c, "M-24 39H984", 7, { t });
  for (const [i, base] of [...seq].entries()) {
    const x = 480 + 56 * (i - 7);
    const inner = Math.abs(i - 7) <= 1;
    const style = { size: 43, weight: 670, color: inner ? blue : C.muted, halo: false };
    if (inner) {
      c.fillStyle = wash(C.membrane, .14 * region);
      c.fillRect(x - 28, 43, 56, 59);
    }
    say(c, base, x, 74, { ...style, alpha: i === 7 ? 1 - change : 1 });
    if (i === 7) say(c, "C", x, 74, { ...style, color: russet, alpha: change });
  }
  ring(c, 480, 73, 27, 30, change, russet);
  line(c, "M398 107v12H562v-12M480 120V165", wash(blue, region), 2.5);
  say(c, tr("抄错的机会", "Copying errors"), 480, 189,
    { size: 22, weight: 630, alpha: ease(t, p.chance, .48) });
  say(c, tr("× 100 万", "× 1,000,000"), 480, 232,
    { size: 31, weight: 720, color: russet, alpha: ease(t, p.million, .4) });
}

function faces(c: Pen, t: number, p: Plan, round: number, i: number, y: number, size: number, focus: number) {
  const [left, right] = round ? trial.next : trial.sisters;
  const change = round ? p.again : p.error + .86;
  const fit = round ? p.repeat : p.fight;
  const slip = i ? 0 : ease(t, round ? p.repeat + .42 : p.lose, .91);
  const drop = ease(t, fit, .51) * (1 - slip), seat = ease(t, fit + .24, .49) * (1 - slip);
  const k = i ? ease(t, change, .46) : 0;
  const start = y - size * .65;
  const width = lerp(286, 316, ease(t, p.fight)) + focus * 94, base = 176 - 37 * focus;
  const show = round ? ease(t, Math.max(p.divide + 1.4, p.again - .69), .52)
    : ease(t, Math.max(p.split + 1.46, p.error + .55), .52) * (1 - ease(t, p.divide - .48, .48));
  faded(c, show, () => {
    line(c, `M-10 ${start}L${-width * .42} ${base + 21}M10 ${start}L${width * .42} ${base + 21}`, wash(blue, .56), 1.2);
    c.translate(0, base);
    const first = round ? ease(t, change) : during(t, change, p.million);
    const spot = i ? first + (round ? 0 : during(t, p.fit, p.more + .36)) : 0;
    const draw = ease(t, !round && t > p.million ? p.fit : change);
    faded(c, 1 - k, () => match(c, left.tip, width, drop, seat));
    faded(c, k, () => match(c, right.tip, width, drop, seat));
    if (spot) {
      const tooth = right.tip.findIndex((v, j) => v !== left.tip[j]);
      const dx = width * ((tooth + .5) / right.tip.length - .5);
      faded(c, spot, () => {
        ring(c, dx, -width * .08, 23, 30, draw, C.paper);
        ring(c, dx, -width * .08, 21, 28, draw, russet);
      });
    }
  });
}

function pair(c: Pen, t: number, p: Plan, round: number) {
  const fight = round ? p.repeat : p.fight, start = round ? p.divide : p.split;
  const split = ease(t, start, 1.08);
  const spread = ease(t, start + 1.08, round ? .65 : .77);
  const size = round ? 224 : 252;
  const y = round ? 349 : lerp(276, 349, ease(t, start, 1.37));
  const alive = round ? trial.next : trial.sisters;
  const death = ease(t, round ? fight + .42 : p.die, .82);
  const focus = round ? 0 : ease(t, p.one, 1.46);
  const reach = ease(t, fight, .81);
  const grab = ease(t, round ? fight + .37 : Math.max(fight + .64, p.win - .55), .69);
  const gap = lerp(size * .39, 249, spread) - 84 * reach + 28 * grab;
  const r = size * .7;
  if (split < 1) return divide(c, t, 480, y, size, split);

  for (const [i, d] of alive.entries()) {
    const side = i * 2 - 1;
    const x = 480 + side * (gap + (d.won ? 0 : 39 * grab)) * (1 - focus);
    const front = (d.won ? 1 : -1) * grab * (1 - focus);
    const diameter = lerp(r, 224, focus) * (1 + .13 * front) * (d.won ? 1 : 1 - .68 * death);
    faded(c, d.won ? 1 : 1 - death, () => {
      c.translate(x, 0);
      const cy = y + 13 * front;
      // Keep the winning cell in a pose with room between neighbouring
      // receptors for all three particles, even after the shot is retimed.
      const pose = d.won ? 40.6 + .4 * sin(.87 * t) : t + side;
      bCell(c, 0, cy, diameter, { t: pose, tip: "step" });
      faces(c, t, p, round, i, cy, diameter, focus);
      if (!d.won) return;
      const taken = round ? 0 : ease(t, p.divide - .4, .4);
      for (const [j, [arm, branch]] of [[9, -1], [2, 1], [4, -1]].entries()) {
        if (j && round) continue;
        const k = j ? ease(t, p.more + (j - 1) * .23, .72) : reach;
        const point = contact(diameter, pose, arm, branch);
        const d = .22 * diameter;
        const u = point.x + .59 * d * sin(point.arm);
        const v = point.y - .59 * d * cos(point.arm);
        const startX = j ? 311 : -gap, startY = j ? v : -115;
        virus(c, lerp(startX, u, k), cy + lerp(startY, v, k), d, {
          angle: point.arm, t, alpha: k * (1 - taken), tip: "step",
        });
      }
    });
  }
  if (!round) faded(c, during(t, p.copy, p.fight + .1), () => {
    passage(c, t, p);
  });
}

function inside(c: Pen, t: number, p: Plan) {
  const together = ease(t, p.cells, Math.max(.8, p.split - p.cells - .22));
  const dim = ease(t, p.split - .23, .92);
  crowd(c, t, together, dim);
  const round = t < p.divide ? 0 : 1;
  pair(c, t, p, round);
  say(c, tr("B 细胞", "B cell"), 480, 55, { size: 28, weight: 650, alpha: 1 - dim });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const place = ease(t, p.node, .57);
  const enter = ease(t, p.cells + .31, Math.max(1.53, p.crowd - p.cells + .18));
  const field = ease(enter, .23, .77), dishes = ease(t, p.dose + .48, .84);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - place, () => experiment(c, t, p));
  faded(c, place * (1 - field), () => neck(c, t, ease(t, p.node + .18, .83), ease(t, p.cells, 1.05), enter));
  faded(c, field * (1 - dishes), () => inside(c, t, p));
  faded(c, dishes, () => compare(c, t, m));
}
