// A darkroom, a lantern and a long exposure. The short zipper and the two
// ingredients recur in the insect and in the tobacco leaf.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { proteinSurface } from "../../sims/protein-surface";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { black, light, photograph, shine } from "./tobacco-plant";
import { firefly } from "./tobacco-firefly";
import { shutter, studio, watering } from "./tobacco-room";

const words = { color: C.paper, size: 24, weight: 600, halo: false };
const gold = mix(C.energy, C.paper, .21);

function fuel(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 15, r / 15);
  const chip = "M-15 -6L-5 -15L9 -12L16 0L8 12L-6 14L-15 6Z";
  fill(c, chip, C.energy);
  line(c, chip, gold, 2);
  line(c, "M-11 -5L-4 -11L6 -9", C.paper, 2.2);
  c.restore();
}

/** Two lobes leave room at the bottom for the fuel. */
function protein(c: Pen, x: number, y: number, scale = 1) {
  const tile = cached("luciferase", () => proteinSurface(100, 90, [
    [31, 34, 22, 22, 1], [50, 23, 19, 19], [68, 33, 21, 22, 1],
    [49, 34, 18, 16], [21, 56, 15, 21, 1], [75, 59, 17, 22, 1],
  ]));
  c.drawImage(tile, x - 50 * scale, y - 45 * scale, 100 * scale, 90 * scale);
}

function zipper(c: Pen, x: number, y: number, scale: number, tilt: number, read = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(scale, scale);
  c.save();
  c.scale(1, .54);
  shine(c, 0, 0, 167, light, .39);
  c.restore();
  for (const side of [-1, 1]) {
    const rail = `M-115 ${side * 24}h230`;
    line(c, rail, C.ink, 8);
    line(c, rail, light, 4);
    for (let i = 0; i < 10; i++) {
      const tooth = new Path2D();
      const u = (i - 4.5) * 22;
      tooth.roundRect(u - 9, side < 0 ? -22 : 1, 18, 21, 3);
      const reading = Math.abs(i + 1 - 12 * read) < 1.3 && read > 0;
      fill(c, tooth, reading ? C.membrane : side < 0 ? light : mix(light, C.paper, .7));
      line(c, tooth, C.ink, 1.6);
      line(c, `M${u} ${side * 18}v${-side * (6 + (i % 4) * 2)}`, reading ? C.paper : mix(C.ok, C.ink, .5), 2.2);
    }
  }
  c.restore();
}

/** One leaf cell within a magnified patch of its neighbours. */
function tissue(c: Pen, t: number) {
  c.drawImage(cached("cell", () => plate(412, 412, p => {
    p.translate(206, 206);
    const glass = new Path2D();
    glass.arc(0, 0, 199, 0, 7);
    fill(p, glass, mix(C.ok, C.ink, .47));
    p.save();
    p.clip(glass);
    const seams = "M-129 -109L-171 -142M112 -123L140 -166M162 51L216 76M78 148L83 211M-130 99L-186 162M-160 -15L-218 -18";
    line(p, seams, mix(C.ok, C.paper, .33), 11);
    line(p, seams, C.ink, 2);
    const cell = new Path2D("M-143 -85Q-141 -135 -86 -144Q-6 -164 86 -136Q143 -127 150 -69L161 55Q162 135 83 148Q-38 166 -109 129Q-163 108 -161 35Z");
    fill(p, cell, mix(C.ink, black, .53));
    p.save();
    p.clip(cell);
    bloom(p, -92, 44, 84, 118, C.membrane, .38, 33);
    bloom(p, 85, 113, 139, 77, C.ok, .32, 17);
    grain(p, cell, .17);
    p.restore();
    line(p, cell, mix(C.ok, C.paper, .54), 10);
    line(p, cell, C.ok, 4.2);
    line(p, cell, C.ink, 1.2);
    grain(p, glass, .16);
    p.restore();
    line(p, glass, C.paper, 4);
    line(p, glass, C.ink, 1);
  })), -206, -206, 412, 412);
  // Chloroplasts move slowly in the thin layer of cytoplasm at the wall.
  const green = cached("chloroplast", () => plate(44, 20, p => {
    const disc = new Path2D();
    disc.ellipse(22, 10, 20, 8, 0, 0, 7);
    fill(p, disc, C.ok);
    line(p, disc, mix(C.ok, C.energy, .41));
    line(p, "M7 10H36M8 8h7M19 7h8M30 12h6M18 12h9M9 13h5", wash(C.ink, .58), 1.2);
    grain(p, disc, .42);
  }));
  for (const [x, y, a] of [[-89, -118, -.4], [65, -117, .25], [120, -77, 1.2], [-134, -22, 1.76], [134, 53, 1.52], [-67, 117, .26], [65, 126, -.15]]) {
    c.save();
    c.translate(x, y);
    c.rotate(a + .07 * Math.sin(t + x));
    c.drawImage(green, -22 + 7 * Math.sin(t * .57 + y), -10, 44, 20);
    c.restore();
  }
}

function room(c: Pen, t: number, m: Moments) {
  const start = m("dark"), unusual = m("dark", "可这一株", "But this one");
  const cells = m("dark", "它的细胞里", "Its cells");
  const dna = m("dark", "萤火虫的 DNA", "DNA from a firefly");
  const pour = m("firefly", "有人给烟草浇上了", "went into the water");
  const apart = m("firefly", "可是", "But plants");
  const off = m("firefly", "灯关了", "The lights are out");
  const open = m("firefly", "快门打开", "The shutter opens");
  const first = t < m("firefly") + .75;
  const plant = m("dark", "给一株烟草", "a tobacco plant");
  const push = first ? .5 * (ease(t, start, plant - start) + ease(t, plant, unusual - plant))
    : 1 - ease(t, apart, Math.min(4, off - apart));
  const dive = first ? ease(t, unusual, 2.4) : 0;
  const aim = first ? lerp(480 + push * 4, 668, dive) : lerp(480, 514, push);
  const zoom = first ? 1 + .052 * push + .9 * dive : 1 + .09 * push;
  camera(c, aim, first ? 270 - 60 * dive : 270 + 13 * push, zoom, () => {
    studio(c);
    if (!first) watering(c, t, pour, apart);
  });
  if (!first) {
    shutter(c, t, off, open);
    return;
  }
  say(c, "1986", 168, 66, { ...words, size: 43, serif: true, alpha: 1 - ease(t, start + 3.3) });
  const spot = ease(t, cells, 1.15);
  if (!spot) return;
  c.fillStyle = wash(black, .69 * spot);
  c.fillRect(0, 0, W, H);
  const fly = ease(t, dna + .23, Math.max(.62, m("firefly") - dna - 1.25));
  const x = lerp(730, 650, spot), y = lerp(188, 247, spot);
  c.save();
  c.translate(x, y);
  c.scale(spot, spot);
  tissue(c, t);
  c.restore();
  faded(c, ease(t, dna, .47), () => {
    const u = lerp(222, x, fly), v = lerp(301, y, fly) - Math.sin(fly * Math.PI) * 75;
    zipper(c, u, v, lerp(1.19, .87, fly), -.23 * (1 - fly));
    say(c, "DNA", u, v + 68, { ...words, size: 28 });
  });
}

function lantern(c: Pen, t: number, m: Moments) {
  const start = m("firefly"), food = m("firefly", "得有燃料", "needs fuel");
  const enzyme = m("firefly", "还得有一种蛋白质", "and a certain protein");
  const lit = m("firefly", "才能点亮", "to light it");
  const dna = m("firefly", "这一小段 DNA", "This bit of DNA");
  const back = m("firefly", "燃料，有人", "The fuel went");
  const pulse = Math.max(during(t, start + .35, food + .43, .55), during(t, lit, lit + 1.68, .54), during(t, dna + 1.26, back + .3, .69));
  firefly(c, t, ease(t, start + .65, 2.58), pulse);
  const recipe = ease(t, dna, .66), join = ease(t, lit, .56);
  shine(c, 241, 486, 292, black, .88 * ease(t, food, .46));
  faded(c, ease(t, enzyme, .42), () => {
    const x = lerp(293, 378, recipe);
    protein(c, x, 379, 1.12);
    say(c, tr("蛋白质", "Protein"), x, 450, words);
  });
  faded(c, ease(t, food, .46) * (1 - recipe), () => {
    fuel(c, lerp(121, 292, join) + 85 * recipe, lerp(379, 399, join) - 21 * Math.sin(Math.PI * join), 16);
    say(c, tr("燃料", "Fuel"), 121, 450, { ...words, alpha: 1 - join });
    say(c, "+", 205, 377, { ...words, size: 28, alpha: ease(t, enzyme, .4) * (1 - join) });
  });
  faded(c, recipe, () => {
    zipper(c, 145, 377, .8, 0, ease(t, m("firefly", "写的就是", "is the recipe"), 1.25));
    say(c, "DNA", 145, 450, words);
    line(c, "M257 377H314M303 367L314 377L303 387", C.paper, 2.8);
  });
}

function exposure(c: Pen, t: number, m: Moments) {
  const start = m("glow"), vein = m("glow", "连叶脉", "the veins");
  const recipe = m("glow", "烟草照着", "The plant had followed");
  const make = m("glow", "造出了", "and made");
  const water = m("glow", "浇进去的燃料", "the fuel");
  const spark = m("glow", "就亮了", "lights up");
  const faint = m("glow", "光很弱", "The glow is so faint");
  const long = m("glow", "快门得开", "the shutter has to");
  const steady = m("glow", "它也不会", "And it doesn't blink");
  const travel = Math.max(.85, spark - water);
  const closer = ease(t, recipe, 1.52) * (1 - ease(t, Math.max(faint, water + travel + 2.06), 1.62));
  const scale = lerp(1, .64, closer), left = lerp(80, 13, closer), top = 270 * (1 - scale);

  c.fillStyle = black;
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(left, top);
  c.scale(scale, scale);
  photograph(c, ease(t, start + .14, 1.36), ease(t, start + .58, 1.63),
    ease(t, vein, .61), ease(t, vein + .38, .56));
  // A few grains ride up the stem and turn along this particular midrib.
  for (let i = 0; i < 3; i++) {
    const u = (t - water - i * .1) / (.46 * travel);
    if (u <= 0 || u >= 1) continue;
    const v = .62 * clamp((u - .53) / .47), bend = 236 * v * (1 - v);
    const stem = clamp(u / .53);
    const x = 400 + 9 * stem - 8 * Math.sin(Math.PI * 1.4 * stem) * (1 - stem) + 313 * v - .28 * bend;
    const y = lerp(516, 239, stem) - 92 * v - .96 * bend;
    fuel(c, x, y, 13);
  }
  c.restore();
  const where = ease(t, recipe + .57, .88) * closer;
  if (where > .001) {
    const x = left + 587 * scale, y = top + 129 * scale;
    const link = `M${x} ${y}L${lerp(x, 727, where)} ${lerp(y, 256, where)}`;
    line(c, link, black, 5);
    line(c, link, C.paper, 2);
    dot(c, x, y, 8, C.ink);
    dot(c, x, y, 5, C.paper);
    c.save();
    c.translate(lerp(x, 727, where), lerp(y, 256, where));
    c.scale(where, where);
    tissue(c, t);
    zipper(c, 0, -54, .84, 0, ease(t, recipe + 1.38, Math.max(.7, make - recipe - 1.38)));
    for (let i = 0; i < 3; i++) {
      const formed = ease(t, make + i * .34, .62);
      if (!formed) continue;
      // The leading grain has farthest to go. None has to overtake another.
      const delay = (2 - i) * .1;
      const lit = ease(t, water + travel + delay, .35);
      const px = (i - 1) * 80 + 2 * Math.sin(2 * t + i), py = lerp(-8, 38 + (i % 2) * 17, formed);
      const arrived = clamp((t - water - .46 * travel - delay) / (.54 * travel));
      faded(c, formed, () => {
        protein(c, px, py, .8 * formed);
        if (arrived) {
          const enter = clamp(arrived / .38), across = ease(arrived, .21, .65);
          const u = lerp(-187 + 58 * enter, px, across);
          const v = lerp(lerp(-38, 94, enter), py + 15, ease(arrived, .76, .24));
          fuel(c, u, v, 11);
        }
        if (!lit) return;
        shine(c, px, py + 15, 67, light, lit);
        dot(c, px, py + 15, 9 * lit, C.paper);
      });
    }
    c.restore();
  }
  const clock = during(t, long, Math.max(steady + 1.4, long + 3.4), .62);
  faded(c, clock, () => dial(c, ease(t, long + .38, Math.max(2, steady + 1 - long))));
}

/** Watch hands turn through hours while the exposure remains steady. */
function dial(c: Pen, k: number) {
  c.save();
  c.translate(107, 97);
  c.scale(.81, .81);
  dot(c, 0, 0, 68, C.ink);
  dot(c, 0, 0, 64, mix(C.paper, C.ok, .13));
  for (let i = 0; i < 60; i++) {
    c.rotate(Math.PI / 30);
    line(c, i % 5 === 4 ? "M0 -56v9" : "M0 -56v4", C.ink, i % 5 === 4 ? 3 : 1);
  }
  c.rotate(.52 + k * Math.PI / 3);
  line(c, "M0 3V-31", C.ink, 6);
  c.rotate(k * 4 * Math.PI - .52 - k * Math.PI / 3);
  line(c, "M0 7V-44", C.ink, 3.5);
  dot(c, 0, 0, 5, C.ink);
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("firefly"), back = m("firefly", "燃料，有人", "The fuel went");
  if (t >= m("glow")) return exposure(c, t, m);
  const close = during(t, start, back + .43, .43);
  if (close < 1) room(c, t, m);
  faded(c, close, () => lantern(c, t, m));
}
