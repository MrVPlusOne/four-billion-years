// Medawar's thought experiment. Only the animals that reach the
// end of the dial can feel the cost. A copy can leave much earlier.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { bargain } from "./testtubes-bargain";
import { cohort, fieldMouse, lives, rack, xAt, yAt } from "./testtubes-rack";

const red = mix(C.selfish, C.ink, .29), brass = mix(C.energy, C.ink, .35);
const survivors = lives.flatMap((age, i) => age > 24 ? [i] : []);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("testtubes", zh, en);
  return {
    animals: a("野外的动物", "animals in the wild"),
    eaten: a("就被吃掉了", "they get eaten"), starve: a("饿死了", "they starve"),
    gene: a("假如有一个坏基因", "Now imagine a bad gene"), late: a("要到两岁", "at the age of two"),
    few: a("可活到两岁的", "Hardly any of the animals"), strike: a("等它发作", "by the time it strikes"),
    young: a("孩子早就生过了", "they've already had"), pass: a("坏基因也传下去了", "passed it on"),
    weed: a("很难把它挑出去", "very hard to weed out"),
    trouble: a("到老才发作的毛病", "And that's how"), accumulate: a("一代一代攒了下来", "generation after generation"),
    end: m.end("testtubes"), next: m("bargain"),
  };
}
type Plan = ReturnType<typeof plan>;

function imprint(c: Pen, t: number, x: number, y: number, r: number) {
  dot(c, x, y, r + 2, C.paper);
  dot(c, x, y, r, red);
  dot(c, x, y, r * .866, mix(C.paper, C.selfish, .12));
  dna(c, [[x - r * .72, y], [x + r * .72, y]], { seq: "TCAGTAGCTAGT", twist: 1, t, strands: [red, C.selfish] });
}

// Twenty-four month marks around a brass pocket watch. Trouble falls
// only on the late end, leaving the early part of the arc untouched.
const angle = (k: number) => (.75 + k * 1.5) * Math.PI;
function watch(c: Pen) {
  c.translate(188, 214);
  const loop = new Path2D();
  loop.arc(0, -183, 22, 0, 7);
  line(c, loop, brass, 9); line(c, loop, C.energy, 4);
  const stem = "M-10 -160V-178H-17V-189H17V-178H10V-160Z";
  fill(c, stem, C.energy); line(c, stem, brass, 2);
  for (let i = -13; i <= 13; i += 4) line(c, `M${i} -188v8`, brass, 1.4);
  const casePath = new Path2D();
  casePath.arc(0, 0, 173, 0, 7);
  fill(c, casePath, mix(C.energy, C.paper, .44));
  c.save(); c.clip(casePath);
  bloom(c, 84, 127, 198, 123, brass, .87, 34);
  bloom(c, -117, -134, 89, 56, C.card, .84, 27);
  grain(c, casePath, .62);
  c.restore();
  line(c, casePath, brass, 2.7);
  dot(c, 0, 0, 162, brass); dot(c, 0, 0, 159, mix(C.energy, C.paper, .48));
  dot(c, 0, 0, 154, C.inkSoft); dot(c, 0, 0, 151, C.paper);
  for (let i = 0; i <= 24; i++) {
    c.save(); c.rotate(angle(i / 24));
    line(c, i % 6 ? "M134 0H142" : "M126 0H143", i === 24 ? red : C.inkSoft, i % 6 ? 1.45 : 3.4);
    c.restore();
  }
}

function dial(c: Pen, t: number, p: Plan) {
  const on = ease(t, p.gene + .72, 1.06);
  // Linger just short of two. The young and their copies are already
  // here by the time the hand touches the red stop.
  const strike = ease(t, p.pass + .97, Math.max(.8, p.weed - p.pass - .97));
  const turn = .87 * clamp((t - p.gene) / (p.strike - p.gene)) + .13 * strike;
  faded(c, on, () => {
    c.translate(717 + 48 * (1 - on), 272);
    c.drawImage(cached("watch", () => plate(376, 402, watch)), -188, -214, 376, 402);
    c.save();
    c.beginPath(); c.arc(0, 0, 119, angle(0), angle(turn));
    c.strokeStyle = mix(C.machine, C.paper, .39); c.lineWidth = 7; c.stroke();
    c.rotate(angle(turn));
    fill(c, "M0 -6L78 -5L135 0L78 5L0 6Z", C.ink);
    c.restore();
    const name = { size: 23, color: red, weight: 640, halo: false };
    imprint(c, t, 0, 0, 61);
    say(c, tr("坏基因", "Bad gene"), 0, 83, name);
    const late = ease(t, p.late);
    say(c, tr("2 岁", "Age 2"), 0, 119, { ...name, size: 31, alpha: late });
    faded(c, late, () => {
      const u = Math.cos(angle(1)) * 136;
      dot(c, u, u, 8 + strike * 4, C.selfish);
      dot(c, u, u, 3 + strike, C.paper);
    });
    // Each new late effect leaves its own blot near the strike mark.
    for (let i = 0; i < 7; i++) {
      const k = ease(t, lerp(p.trouble, p.end - .86, i / 6), .65);
      faded(c, k, () => {
        const a = angle(1 - i * .023), r = 133 + Math.sin(i * 7) * 9;
        const x = r * Math.cos(a), y = r * Math.sin(a);
        bloom(c, x, y, 23, 20, red, .41, 11 + i);
        dot(c, x, y, 8, C.selfish);
        line(c, `M${x - 4} ${y - 4}l8 8m0 -8l-8 8`, C.paper, 2);
      });
    }
  });
}

// Soft ledges under the animals, with dry grass left at their edges.
function verge(c: Pen, seed: number) {
  const rand = brushRandom(843 + 47 * seed);
  const earth = mix(C.proton, C.ink, .61), straw = mix(C.energy, C.ink, .43);
  const washPath = new Path2D("M0 78Q227 69 545 81Q441 112 0 104Z");
  bloom(c, 288, 86, 215, 17, earth, .17, 23 + seed);
  bloom(c, 142, 89, 180, 18, C.energy, .17, 16 + seed);
  grain(c, washPath, .24);
  for (let i = 0; i < 130; i++) {
    const x = rand() * 530, y = 80 + rand() * 13;
    const h = 1 + rand() * 8;
    line(c, `M${x} ${y}l${(rand() - .5) * 11} -${h}`, wash(earth, rand() * .36), .6 + rand());
  }
  for (const x of [59, 553]) {
    for (let i = 0; i < 21; i++) {
      const h = 12 + rand() * 53, a = x + rand() * 26 - 13;
      const dx = (rand() - .5) * 53, b = a + dx, y = 84 - h;
      const tone = wash(i % 3 ? straw : C.ok, .28 + rand() * .21);
      fill(c, `M${a} 84Q${a - dx * .2} ${y + 10} ${b} ${y}Q${a + 5} ${y + 14} ${a} 84`, tone);
      if (h < 50) continue;
      line(c, `M${a} 84Q${a} ${y + 10} ${b} ${y}`, tone, .9);
      for (let j = 0; j < 5; j++) {
        const u = b + j * dx * .08;
        line(c, `M${u} ${y - j * 2.7}l${dx * .08 + (j % 2 ? 2 : -2)} -4`, tone, 2);
      }
    }
  }
}

function family(c: Pen, t: number, p: Plan) {
  const unfold = ease(t, p.animals + 1.63, 1.19);
  const gather = ease(t, p.gene, 1.68), focus = ease(t, p.strike + .21, 1.33);
  const inherit = ease(t, p.pass, .96), more = ease(t, p.accumulate, 1.25);
  const illness = ease(t, p.weed, 1.3);
  const groundLine = (y: number, seed: number) => {
    const strip = cached(`grass ${seed}`, () => plate(600, 124, q => verge(q, seed)));
    c.drawImage(strip, -51, y - 80, 600, 124);
  };
  faded(c, .57 * unfold * (1 - gather), () => {
    for (let i = 0; i < 10; i++) {
      const y = 105 + 40 * i;
      line(c, `M53 ${y}h854`, C.dead, .92);
    }
  });
  const others = 1 - ease(t, p.strike, .81);
  faded(c, gather * others, () => {
    for (let i = 0; i < 4; i++) groundLine(163 + i * 99, i);
  });
  faded(c, focus, () => groundLine(lerp(163, 237 - 32 * more, focus), 0));
  // Give each pair of neighbours vertical space before widening the
  // animals. Preserve those places on the two cards.
  const lead = 2;
  const widen = unfold * unfold;
  const small = 40 + 35 * widen;
  lives.forEach((age, i) => {
    const survivor = survivors.indexOf(i), hero = survivor === lead;
    const leave = age <= 12 ? lerp(p.eaten, p.starve, (age - 1) / 12) : lerp(p.starve, p.gene, (age - 13) / 12);
    const lost = survivor < 0 ? ease(t, leave, .78) : 0;
    const [col, row] = cohort(i);
    const x0 = lerp(xAt(i), 93 + col * 86, widen);
    const y0 = lerp(yAt(i), 92 + row * 40, Math.sqrt(unfold));
    const slot = [0, 2, 1, 3, 5, 4, 6, 7][survivor];
    const x = survivor < 0 ? x0 : lerp(x0, 142 + 223 * (slot % 2), gather);
    const y = survivor < 0 ? y0 : lerp(y0, 134 + 99 * Math.floor(slot / 2), gather);
    faded(c, (1 - lost) * (hero ? 1 : others), () => {
      const size = survivor < 0 ? small : lerp(small, 178 + 8 * Math.sin(i), gather);
      const w = hero ? lerp(size, 417 - 59 * more, focus) : size;
      const u = hero ? lerp(x, 261, focus) : x;
      const v = hero ? lerp(y, 169 - 23 * more, focus) : y;
      fieldMouse(c, t + i, u, v, w, i % 3 === 0 && !hero, hero ? .87 * illness : 0);
      if (hero) faded(c, focus, () => imprint(c, t, u + 40, v - 4, 38));
    });
  });
  const count = ease(t, p.few) * (1 - ease(t, p.strike, .56));
  say(c, tr(`活到 2 岁的有 ${survivors.length} 只`, `${survivors.length} live to age 2`), 255, 57,
    { size: 31, weight: 660, alpha: count });
  const brood = ease(t, p.young, .82);
  faded(c, brood, () => {
    const y = 350 - 52 * more;
    groundLine(y + 24, 1);
    for (let i = 0; i < 3; i++) {
      const x = 100 + i * 160;
      fieldMouse(c, t + i, x, y + (1 - brood) * 17, 146, i === 0);
      if (i === 1) continue;
      const target = x + (i ? 16 : -16);
      const u = lerp(301, target, inherit * inherit);
      faded(c, 1 - illness, () => drawn(c, `M301 243Q301 279 ${target} 322`, 260, inherit, red, 2));
      faded(c, ease(inherit, 0, .32), () =>
        imprint(c, t, u, lerp(165, y, inherit), lerp(36, 22, inherit)));
    }
  });
  faded(c, more, () => {
    groundLine(437, 2);
    for (let i = 0; i < 5; i++) {
      const x = 65 + 98 * i;
      fieldMouse(c, t + i, x, 421, 91, i < 3);
      if (i === 0 || i === 1 || i === 4) imprint(c, t, x + (i < 3 ? -9 : 9), 420, 15);
    }
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), wild = ease(t, p.animals, .87), deal = ease(t, p.next, .82);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - wild, () => rack(c, t, m));
  faded(c, wild * (1 - deal), () => {
    family(c, t, p);
    dial(c, t, p);
  });
  faded(c, deal, () => bargain(c, t, m));
  const title = new Path2D();
  title.roundRect(383, 24, 194, 49, 11);
  faded(c, 1 - wild, () => fill(c, title, wash(C.paper, .94)));
  say(c, tr("举个例子", "An example"), 480, 49, { size: 30, weight: 690 });
}
