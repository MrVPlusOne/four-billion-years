import { tr } from "../../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { ant } from "./ant-art";

const ochre = mix(C.energy, C.ink, .58), blue = mix(C.membrane, C.ink, .36);
const amber = mix(C.energy, C.proton, .4);

// Axonometric projection. Each cube stands on one of the blue pieces of
// area. Their positions are shared even when the two layers are separated.
const side = 98, dx = 51, dy = 38;

function block() {
  return cached("weight", () => plate(160, 150, c => {
    c.translate(5, dy + 5);
    const top = new Path2D("M0 0L51-38H149L98 0Z");
    const front = new Path2D("M0 0H98V98H0Z");
    const right = new Path2D("M98 0L149-38V60L98 98Z");
    const cuts = new Path2D();
    for (let i = -42; i <= 100; i += 4) {
      cuts.moveTo(95, i);
      cuts.lineTo(150, i - 40);
    }
    for (const p of [top, right, front]) {
      const colour = p === top ? mix(C.paper, C.energy, .37) : p === right ? mix(amber, C.selfish, .38) : mix(amber, C.paper, .29);
      c.save();
      c.clip(p);
      fill(c, p, colour);
      bloom(c, 39, 53, 69, 42, C.energy, .37, 117);
      bloom(c, 77, 80, 61, 53, C.proton, .37, 148);
      bloom(c, 11, 18, 46, 71, C.paper, .4, 40);
      grain(c, p, .35);
      c.restore();
      if (p === right) hatch(c, p, cuts, wash(ochre, .67));
      line(c, p, ochre, 2.1);
    }
  }));
}

/** A patch of the cut surface, seen steeply at first, then laid below the weight. */
function patch(c: Pen, x: number, y: number, depth: number, rim: number, w = 98) {
  c.save();
  c.translate(x, y);
  const h = depth / 2, r = w / 2, lean = dx / 2;
  const top = new Path2D(`M${-r - lean} ${h}l${dx} ${-depth}h${w}l${-dx} ${depth}Z`);
  const edge = `M${-r - lean} ${h}h${w}l${dx} ${-depth}v${rim}l${-dx} ${depth}h${-w}Z`;
  fill(c, edge, blue);
  line(c, edge, blue, 2.5);
  fill(c, top, mix(C.reporterA, C.paper, .48));
  c.save();
  c.clip(top);
  bloom(c, 25, 17, 56, 33, C.membrane, .28, 42);
  bloom(c, -23, -11, 52, 32, C.water, .35, 84);
  c.restore();
  line(c, top, blue, 2.25);
  c.restore();
}

// From the same dark, bristled shin to a transverse cut, then trade
// the round section for a square of area in the counting model.
function section(c: Pen, x: number, opened: number, turn: number, flat: number) {
  c.save();
  c.translate(x, 238);
  const lower = "M-68 0Q-70 49-49 93L-37 130Q-21 151 21 148L44 125Q67 51 68 0Z";
  const upper = "M-68 0C-72-57-56-70-50-104L-54-125Q-29-154 12-143Q39-151 55-132Q54-102 68-61L68 0Q0 48-68 0Z";
  const shell = (part: string, y: number) => {
    const p = new Path2D(part);
    c.save();
    c.clip(p);
    fill(c, p, mix(C.ink, C.selfish, .31));
    bloom(c, 39, y, 56, 99, C.selfish, .78, 72);
    bloom(c, 15, y, 22, 122, C.proton, .64, 13);
    line(c, "M31-145Q45 18 28 155M-54-98Q-52 0-36 144", wash(C.energy, .71), 3);
    for (let i = -15; i < 18; i++) line(c, `M${4 * i} -147q17 161 -1 304`, wash(C.ink, .58), 1.15);
    c.restore();
    line(c, p, C.ink, 2.6);
  };
  faded(c, 1 - turn, () => {
    c.scale(1, 1 - .79 * turn);
    const toes = "M-22 120Q-43 149-95 161L-114 151L-113 167L-123 183Q-33 188 23 140Z";
    fill(c, toes, mix(C.ink, C.selfish, .42));
    line(c, toes, C.ink, 3.1);
    line(c, "M-109 172Q-71 169 -54 159L-38 148", C.proton, 3.6);
    shell(lower, 66);
    dot(c, 3, 126, 17, C.ink);
    dot(c, 2, 123, 11, C.selfish);
    dot(c, 0, 122, 4.8, C.energy);
    for (let i = 0; i < 9; i++) {
      line(c, `M${64 - i * 2.8} ${15 + 13 * i}l${21 + i % 3 * 4} -14`, C.ink, 1.8);
      line(c, `M${-63 + i * 2.8} ${16 + 13 * i}l-13 -12`, C.ink, 1.3);
    }
  });
  faded(c, opened * (1 - flat), () => {
    for (const r of [68, 58]) {
      const p = new Path2D();
      p.ellipse(0, 0, r, lerp(.35, 1, turn) * r, 0, 0, Math.PI * 2);
      fill(c, p, r === 68 ? mix(C.ink, blue, turn) : mix(C.paper, C.reporterA, .52 * turn));
      line(c, p, C.ink, 1.4);
    }
  });
  faded(c, 1 - opened, () => {
    c.translate(15 * opened, -52 * opened);
    const thigh = "M-28-114Q24-176 150-181L177-125Q110-144 32-103Z";
    fill(c, thigh, mix(C.ink, C.selfish, .46));
    line(c, thigh, C.ink, 3);
    line(c, "M-10-126Q53-165 148-174", C.proton, 7);
    shell(upper, -62);
    dot(c, 11, -117, 23, C.ink);
    dot(c, 14, -119, 18, C.selfish);
    dot(c, 18, -124, 7, C.energy);
    for (let j = 0; j < 8; j++) line(c, `M${66 - j * 2.43} ${-19 - 13 * j}l${19 + j % 3 * 5} -10`, C.ink, 1.7);
  });
  c.restore();
}

function times(m: Moments) {
  const g = (zh: string, en: string) => m("galileo", zh, en);
  return {
    begin: g("先把长", "Make something"), long: g("长，宽", "twice as long"), wide: g("宽，高", "twice as wide"),
    tall: g("高，都变成", "twice as tall"), heavy: g("重量", "It's eight"), eight: g("八倍", "eight times"),
    cut: g("可把腿横着切开", "But slice"), open: g("横着切开", "through a leg"), face: g("切出来的那个面", "the cut surface"),
    four: g("四倍大", "four times as big"), each: g("那个面上每一小块", "every square inch of it"),
    twice: g("两倍的重量", "twice the load"), bigger: g("要是放大一千倍", "Make the ant a thousand times"),
    load: g("就得扛一千倍", "every square inch carries"),
    result: g("扛一千倍", "a thousand times the load"),
  };
}

type Times = ReturnType<typeof times>;

function equation(c: Pen, x: number, parts: string[], at: number[], t: number, colour: string) {
  const left = x - (parts.length - 1) * 39;
  for (const [i, part] of parts.entries()) {
    const answer = i === parts.length - 1;
    const alpha = ease(t, at[i], .36);
    if (i) say(c, answer ? "=" : "×", left + 78 * i - 39, 438, { size: 31, alpha });
    say(c, part, left + 78 * i, 438, { size: answer ? 58 : 43, weight: 700, alpha, color: answer ? colour : C.ink });
  }
}

function stacks(c: Pen, t: number, a: Times) {
  const long = ease(t, a.long, .56), wide = ease(t, a.wide, .61), tall = ease(t, a.tall, .64);
  const room = ease(t, a.cut - .13, 1.53);
  const cx = 480 - room * 235, sx = 693 + (1 - room) * 43;
  const cut = ease(t, a.open - .15, .47), opened = ease(t, a.open + .15, .54);
  const turn = ease(t, a.open + .49, .69);
  const tile = Math.max(a.face + .44, a.open + 1.27);
  const flat = ease(t, tile, .54);
  const first = tile + .48, second = Math.max(first + .39, a.four - .32);
  const pair = ease(t, first, .54), four = ease(t, second, .56);
  const spread = ease(t, a.each - .25, 1.09);
  const share = ease(t, a.each + .09, Math.max(.91, a.twice - a.each - .29));
  const join = ease(t, a.twice - .41, .63);

  faded(c, 1 - spread, () => {
    say(c, tr("重量", "Weight"), cx, 51, { size: 30, weight: 600, alpha: ease(t, a.heavy, .5) });
    equation(c, cx, ["2", "2", "2", "8"], [a.long, a.wide, a.tall, a.eight], t, mix(C.proton, C.ink, .4));
    say(c, tr("横截面积", "Cut area"), sx, 51, { size: 30, weight: 600, alpha: ease(t, a.face, .57) });
    equation(c, sx, ["2", "2", "4"], [first, second, Math.max(second + .22, a.four)], t, blue);
    if (flat >= 1) return;
    faded(c, ease(t, a.cut, .65), () => section(c, sx, opened, turn, flat));
    faded(c, 1 - opened, () => {
      drawn(c, `M${sx - 119} 238h238`, 239, cut, C.paper, 9);
      drawn(c, `M${sx - 119} 238h238`, 239, cut, blue, 4.6);
    });
  });

  // Front two piles separate to the left and back two to the right.
  // Tiles travel first. As the blocks land their feet hide the tile centres.
  const column = (i: number, j: number) => 165 + 210 * (2 * j + i);
  const depth = lerp(85, 49, spread);
  for (const j of [1, 0]) for (const i of [0, 1]) {
    const x = sx + (i - .5) * side * pair + (j - .5) * dx * four;
    const y = 238 + (.5 - j) * depth * four;
    faded(c, flat * (i ? pair : 1) * (j ? four : 1), () => {
      patch(c, lerp(x, column(i, j), spread), lerp(y, 346, spread), depth, 11, lerp(98, 116, spread));
    });
  }
  // Part the two storeys far enough to count both sets of four.
  const split = ease(t, a.heavy, .73) * (1 - ease(t, a.cut - .53, .69));
  for (const h of [0, 1]) for (const j of [1, 0]) for (const i of [0, 1]) {
    const opacity = (i ? long : 1) * (j ? wide : 1) * (h ? tall : 1);
    if (!opacity) continue;
    const x = cx + (i - .5) * side * long + (j - .5) * dx * wide + (h - .5) * 326 * split;
    const y = 233 - (j - .5) * dy * wide - (h - .5) * (side * tall - 67 * split);
    const landing = 346 - side * (.5 + h) - 38 * (1 - join);
    const u = lerp(x, column(i, j), share);
    const v = lerp(y, landing, share) - 12 * Math.sin(Math.PI * share);
    faded(c, opacity, () => c.drawImage(block(), u - 79.5, v - 73, 160, 150));
  }

  say(c, tr("每小块的负重", "Load per square"), 480, 49, { size: 31, weight: 600, alpha: ease(t, a.each + .64, .5) });
  faded(c, ease(t, a.each + .7), () => {
    say(c, "8", 364, 441, { size: 52, weight: 700, color: mix(C.proton, C.ink, .4) });
    say(c, "÷", 422, 441, { size: 40 });
    say(c, "4", 480, 441, { size: 52, weight: 700, color: blue });
    say(c, "=", 538, 441, { size: 40 });
    say(c, "2", 596, 441, { size: 59, weight: 700, alpha: ease(t, a.twice, .36) });
  });
}

function thousand(c: Pen, t: number, a: Times) {
  const bigger = ease(t, a.bigger + .57, Math.max(.71, a.load - a.bigger - .57));
  c.save();
  c.translate(245, 238);
  const size = lerp(.31, .53, bigger);
  c.scale(size, size);
  c.translate(-627, -260);
  ant(c, t);
  c.restore();
  say(c, tr("身长", "Body length"), 245, 65, { size: 30, weight: 600 });
  say(c, "× 1,000", 245, 431, { size: 49, weight: 700, alpha: bigger });
  faded(c, ease(t, a.load - .3), () => {
    say(c, tr("每小块的负重", "Load per square"), 704, 65, { size: 30, weight: 600 });
    patch(c, 704, 308, 98, 14, 177);
    const push = ease(t, a.load, .84);
    faded(c, push, () => {
      c.translate(704, 265 + 39 * push);
      const d = "M-25-153H25V-60H62L0 0L-62-60H-25Z";
      fill(c, d, amber);
      line(c, d, ochre, 2.5);
    });
    say(c, "× 1,000", 704, 431, { size: 49, weight: 700, alpha: ease(t, a.result, .31), color: blue });
  });
}

export function arithmetic(c: Pen, t: number, m: Moments) {
  const a = times(m), next = ease(t, Math.max(a.bigger, a.twice + 1.72), .51);
  faded(c, ease(t, a.begin + .05, .5) * (1 - next), () => stacks(c, t, a));
  faded(c, next, () => thousand(c, t, a));
}
