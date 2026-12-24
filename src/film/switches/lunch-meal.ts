import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { aminoAcid, dna, glucose, lactose } from "../molecules";
import { door, scissors, tools } from "./lunch-art";

const { sin, cos } = Math;
const label = { size: 27, weight: 650 };

// A brush border runs out of the picture. A few rods lie farther back in the gut.
function gut(c: Pen, t: number) {
  c.drawImage(cached("gut", () => plate(960, 540, p => {
    p.drawImage(ground(), 0, 0, 960, 540);
    const rand = brushRandom(50);
    const rose = mix(C.selfish, C.energy, .28);
    bloom(p, 767, 464, 394, 185, rose, .11, 7);
    bloom(p, 76, 96, 318, 193, C.membrane, .1, 22);
    for (let i = 0; i < 470; i++) {
      const x = rand() * 960, y = rand() * 540;
      dot(p, x, y, 1 + rand() ** 4 * 5, wash(i % 2 ? C.machine : C.energy, .09 + .12 * rand()));
    }
    for (const side of [-1, 1]) {
      p.save();
      p.translate(side < 0 ? 0 : 960, side < 0 ? 470 : 36);
      if (side > 0) p.rotate(Math.PI);
      p.rotate(.36);
      p.translate(80, 32);
      for (let i = -3; i < 7; i++) {
        p.save();
        p.translate(i * 62, 12 * sin(i * 1.1) + i * i * 1.4);
        const body = new Path2D("M-35 39Q-42-26-14-41Q26-57 32-14L45 134H-36Z");
        fill(p, body, mix(rose, C.paper, .68));
        p.save();
        p.clip(body);
        bloom(p, 17, 13, 41, 74, rose, .38, 13 + i);
        grain(p, body, .55);
        p.restore();
        line(p, body, wash(rose, .78), 1.7);
        for (let j = -26; j < 27; j += 3) {
          const y = -45 + .025 * j * j;
          line(p, `M${j} ${y}l${.55 * j} ${-14 - 12 * rand()}`, wash(rose, .5), 2.3);
        }
        p.restore();
      }
      p.restore();
    }
  })), 0, 0, 960, 540);
  for (const [x, y, a, size] of [[68, 3, .59, 214], [811, 515, -.51, 269], [637, 21, -.4, 117], [8, 361, .48, 149]])
    bacterium(c, x + 7 * cos(y + t * .44), y + 9 * sin(x + t * .5), size, { angle: a, alpha: .22, t, cut: .2 });
}

function rod(c: Pen, t: number, x: number, y: number, size: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 600, size / 600);
  for (let i = 0; i < 4; i++) {
    const path = new Path2D(), s = i % 2 ? -1 : 1;
    for (let j = 0; j <= 130; j++) {
      const u = j / 130;
      path.lineTo(193 + 290 * u, s * (52 + 36 * (i >> 1) + (55 + 33 * i) * u) + 18 * sin(17 * u - 2.7 * t + i * 2));
    }
    line(c, path, mix(C.ok, C.ink, .53), 3.2);
    line(c, path, C.paper, 1.2);
  }
  bacterium(c, 0, 0, 600, { t, width: 256 });
  c.restore();
}

const heap = (() => {
  const rand = brushRandom(45);
  return Array.from({ length: 5 }, (_, row) => Array.from({ length: 9 + 2 * row }, (_, col) => ({
    x: 477 + (col - 4 - row) * 22 + 6 * rand(), y: 357 + 20 * row + 8 * rand(),
    r: 11 + 2 * rand(), kind: "LGAENPSTV"[Math.floor(9 * rand())], delay: row * .125 + .32 * rand(),
  }))).flat();
})();

function material(c: Pen, t: number, cost: number, end: number) {
  const use = ease(t, cost + .48, end - cost - .62);
  for (const { x, y, r, kind, delay } of heap) {
    const k = ease(use, delay * .76, .36);
    const target = x < 480 ? 342 : 660;
    const px = lerp(x, target, k), py = lerp(y, 215, k) - 44 * sin(k * Math.PI);
    aminoAcid(c, px, py, r, { kind, t, alpha: 1 - k ** 5 });
  }
}

function lunch(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("lunch", zh, en);
  const name = at("这是你", "This is E."), food = at("今天的午饭", "and today");
  const sugar = at("有两种糖", "two sugars"), single = at("葡萄糖", "Glucose");
  const eat = at("拿来就能吃", "it can eat"), pair = at("乳糖", "Lactose");
  const zoom = at("麻烦一点", "takes more work"), plan = at("得先照着", "First it");
  const build = at("造两样工具", "and build"), carry = at("一样把它搬进来", "one to bring");
  const slice = at("一样把它剪开", "and one to cut"), cost = at("造工具", "And building");
  const menu = ease(t, food, 1.65), dive = ease(t, zoom, 1.85), wall = ease(t, zoom + .68, 1.02);
  const beads = ease(t, cost, .57);
  const built = ease(t, cost + .6, m("twosugars") - cost - 1);
  if (wall < 1) {
    camera(c, 480 - 94 * dive, 270, 1 + 1.5 * dive, () => {
      gut(c, t);
      rod(c, t, 466 + 166 * menu + 7 * sin(.86 * t), 263 + 8 * cos(t * .84),
        646 - 129 * menu, -.32 + .19 * menu + .025 * cos(t));
    });
    say(c, tr("大肠杆菌", "E. coli"), 398, 63, { ...label, size: 32, alpha: during(t, name, food + .64) });
    for (let i = 0; i < 3; i++) {
      const u = ease(t, eat + .22 * i, .91);
      glucose(c, lerp([250, 156, 188][i] + 4 * sin(t + i), 482, u), lerp([163, 148, 94][i], 244 + i * 24, u),
        (75 - 8 * i) * (1 - .6 * u), { alpha: ease(t, sugar + i * .11) * (1 - u ** 4), t });
    }
    say(c, tr("葡萄糖", "Glucose"), 212, 221, { ...label, alpha: during(t, single, pair + .28) });
  }
  const made = ease(t, build, .55), pass = ease(t, carry, slice - carry + .13);
  const close = ease(t, slice + .08, .49), split = ease(t, slice + .35, .52);
  faded(c, wall, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    faded(c, 1 - beads, () => c.drawImage(ground(), -648, 0, 984, 540));
    faded(c, 1 - beads, () => {
      c.translate(336, 0); c.rotate(-Math.PI / 2);
      membrane(c, { x0: -630, x1: 85, thick: 121, t, gaps: [[-252 - 79 * made, -252 + 79 * made]] });
    });
    faded(c, made * (1 - .65 * beads * (1 - built)), () => {
      door(c, 336, 252, 193, .16 + .84 * sin(Math.PI * pass));
    });
    faded(c, ease(t, plan) * (1 - beads), () => {
      dna(c, [[450, 435], [1084, 435]], { seq: "AGCGTATCGATTCAGTAGGTTGCTCCATCGT", twist: 1, t: t * .35 });
      say(c, "DNA", 526, 367, label);
    });
  });
  const lacX = lerp(193, 660, pass), lacY = lerp(333, 252, dive);
  lactose(c, lacX + 4 * sin(t) * (1 - dive), lacY + 4 * cos(t) * (1 - dive), 86 - 12 * dive,
    { alpha: ease(t, sugar + .25) * (1 - ease(t, cost + .51, .48)), split, t: (1 - dive) * sin(t) });
  say(c, tr("乳糖", "Lactose"), 187, lacY + 73, { ...label, alpha: during(t, pair, carry + .56) });
  faded(c, made * (1 - .65 * beads * (1 - built)), () => scissors(c, 660, 160 + 27 * close, 183, close * (1 - built)));
  say(c, tr("搬进来", "Bring in"), 491, 123, { ...label, alpha: during(t, carry, cost + .22) });
  say(c, tr("剪开", "Cut apart"), 833, 125, { ...label, alpha: during(t, slice, cost + .22) });
  faded(c, beads, () => material(c, t, cost, m("twosugars")));
}

// The quiz moves this whole view 212 units to the left. Keep the decision
// itself under the water wash until the first words of the answer.
function both(c: Pen, t: number, m: Moments) {
  const g = m("twosugars", "葡萄糖还多着", "there's still plenty"), l = m("twosugars", "乳糖也来了", "and lactose");
  const answer = m("roadblock"), result = ease(t, answer, .62);
  const dive = ease(t, m("roadblock", "这个主意", "so who"), 2.3);
  gut(c, t);
  camera(c, 480, 270 - 14 * dive, 1 + 2.2 * dive, () => {
    rod(c, t, 474, 265, 411, -.043 * sin(t));
    faded(c, .53 * (1 - result), () => {
      dna(c, [[299, 424], [657, 424]], { seq: "AGTCTTAGGTCTGAACTT", twist: 1, t: t * .26 });
    });
    faded(c, result, () => tools(c, 479, 425, 79));
  });
  faded(c, (1 - dive) * ease(t, g, .46), () => {
    for (const [x, y] of [[316, 84], [361, 55], [410, 89], [363, 103]])
      glucose(c, x + 3 * sin(t + x), y + 3 * cos(t + y), 48, { t });
    say(c, tr("葡萄糖", "Glucose"), 360, 151, label);
  });
  faded(c, (1 - dive) * ease(t, l, .46), () => {
    lactose(c, 582, 87 + 4 * sin(t), 77, { t });
    say(c, tr("乳糖", "Lactose"), 583, 151, label);
  });
}

export function meal(c: Pen, t: number, m: Moments) {
  const question = ease(t, m("twosugars"), .55);
  if (question < 1) lunch(c, t, m);
  faded(c, question, () => both(c, t, m));
}
