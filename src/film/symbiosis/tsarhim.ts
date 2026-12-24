// Follow the gold thread as far as the empress. The square beside her
// stays out of it, and becomes the fixed point of a second pedigree.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { wood } from "./grave-wood";
import { margin } from "./tsar-woods";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("tsarhim", zh, en);
  const match = at("也对上了", "and those matched too");
  return {
    start: m("tsarhim"), philip: at("他跟菲利普", "He wasn't from"),
    line: at("不是同一位", "that line of mothers"), apart: at("比不出来", "so Philip couldn't help"),
    side: at("得从他自己的", "They had to go"),
    mother: at("妈妈，外婆往上", "and follow"), grandmother: at("外婆往上", "his mother's"),
    down: at("再顺着女儿这一支", "down to people"), found: at("找到了", "They found them"),
    match, leave: Math.max(m("grave") - .33, match + 1.98),
  };
}
type Plan = ReturnType<typeof plan>;

const slate = mix(C.machine, C.ink, .55), gold = mix(C.energy, C.ink, .18), blue = C.membrane;

// The stamped circles and squares of tsar.ts, with its double ink rim.
function stamp(female: boolean, pigment: string) {
  return cached("kin" + female + pigment, () => plate(204, 204, c => {
    c.translate(102, 102);
    const rim = (r: number) => {
      const path = new Path2D();
      if (female) path.arc(0, 0, r, 0, Math.PI * 2);
      else path.roundRect(-r, -r, 2 * r, 2 * r, 14);
      return path;
    };
    const shape = rim(98);
    fill(c, shape, mix(C.paper, pigment, .19));
    c.save(); c.clip(shape);
    bloom(c, -51, 76, 169, 78, pigment, .49, 31);
    bloom(c, 94, -64, 62, 165, pigment, .21, 15);
    bloom(c, -45, -34, 104, 89, C.paper, .82, 68);
    grain(c, shape, .32);
    for (let i = 0; i < 17; i++) line(c, `M${i * 6 - 112} 103l-120-120`, wash(slate, .44), 1.25);
    c.restore();
    line(c, rim(89), wash(slate, .79), 1.6);
    line(c, shape, mix(slate, pigment, .22), 4.2);
  }));
}

function person(c: Pen, t: number, x: number, y: number, r: number, female: boolean, colour: string, lit: number) {
  const print = (ink: string) => c.drawImage(stamp(female, ink), x - r, y - r, 2 * r, 2 * r);
  if (lit < 1) print(C.machine);
  faded(c, lit, () => print(colour));
  mitochondrion(c, x, y, r * 1.35, { t, angle: -.45 });
}

function thread(c: Pen, path: string, length: number, k: number, ink: string) {
  drawn(c, path, length, k, wash(ink, .15), 17);
  drawn(c, path, length, k, ink, 6);
  drawn(c, path, length, k, wash(C.paper, .53), 1.7);
}

function couple(c: Pen, t: number, p: Plan, pull: number) {
  const x = lerp(302, 500, pull), r = lerp(137, 49, pull), y = lerp(228, 204, pull);
  const show = ease(t, Math.max(p.philip, p.start + 1.36), .47);
  const start = Math.max(p.philip + .28, p.start + 1.68);
  const trace = clamp((t - start) / (Math.max(p.apart - .2, p.line + 1.19) - start));
  // Only the thin grey marriage line goes across to Nicholas.
  line(c, `M${x} ${y}H${lerp(658, 727, pull)}`, wash(slate, .56), 2.1);
  faded(c, show, () => {
    const path = "M208 413V204C208 121 257 91 354 91S500 121 500 204";
    line(c, path, wash(C.machine, .46), 2.5);
    thread(c, path, 635, .65 * clamp(trace / .67) + .35 * ease(trace, 0, .67), gold);
    person(c, t, 208, 413, 46, false, C.energy, ease(trace, 0, .13));
    person(c, t, 208, 308, 39, true, C.energy, ease(trace, .07, .14));
    person(c, t, 208, 204, 42, true, C.energy, ease(trace, .17, .14));
    person(c, t, 354, 91, 46, true, C.energy, ease(trace, .33, .14));
    say(c, tr("菲利普", "Philip"), 146, 413, { size: 26, weight: 650, align: "right" });

    // All five children inherit her mitochondria, including the son.
    thread(c, "M465 224C400 269 394 317 476 317H740", 422, ease(trace, .59, .28), gold);
    for (let i = 0; i < 5; i++) {
      const u = 396 + i * 86, k = ease(trace, .74 + .023 * i, .16);
      const path = i ? `M${u} 317V405` : "M476 317Q396 317 396 363V405";
      thread(c, path, i ? 88 : 146, k, gold);
      faded(c, k, () => person(c, t, u, 405, 32, i < 4, C.energy, 1));
    }
  });
  person(c, t, x, y, r, true, C.energy, ease(trace, .53, .14));
  say(c, tr("皇后", "Empress"), x, y + r + 26, { size: lerp(34, 25, pull), weight: 640 });
}

// Louise of Hesse-Cassel's two daughters. On the inner branch the
// tsar's sister leads to Xenia, on the outer one his aunt to the Duke
// of Fife (Coble et al., 2009, Fig. S1). Both were alive at the inquiry.
function maternal(c: Pen, t: number, p: Plan, x: number, y: number) {
  const mother = ease(t, p.mother, .66), grandmother = ease(t, p.grandmother, .61);
  const down = clamp((t - p.down) / (p.found - p.down + .08));
  const read = clamp((t - p.found - .13) / (p.match - p.found + .05));
  const names = 1 - ease(t, p.found - .13, .49);
  const pale = mix(slate, C.paper, .38);
  // Even after the square gives way to a flag, the thread ends at
  // the rim. Its paper ground keeps the last turn clear of the trees.
  const stem = `M${x} ${y - 35}Q${x} 135 543 135`;
  drawn(c, stem, 221, mother, C.paper, 10);
  thread(c, stem, 221, mother, pale);
  thread(c, "M543 135Q543 66 671 66", 164, grandmother, pale);
  thread(c, "M543 135Q646 135 646 213V403", 340, down, pale);
  thread(c, "M671 66Q828 66 828 150V403", 453, down, pale);
  // Come back along the same two threads. They join at his mother.
  const inner = ease(read, 0, .73), outer = ease(read, 0, .8);
  thread(c, "M646 403V213Q646 135 543 135", 340, inner, blue);
  thread(c, "M828 403V150Q828 66 671 66Q543 66 543 135", 616, outer, blue);
  thread(c, "M543 135Q412 135 412 177", 148, ease(read, .67, .33), blue);
  faded(c, mother, () => {
    person(c, t, 543, 135, 37, true, blue, .23 + .77 * inner);
    say(c, tr("妈妈", "Mother"), 543, 193, { size: 24, weight: 640, alpha: names });
  });
  faded(c, grandmother, () => {
    person(c, t, 671, 66, 36, true, blue, .23 + .77 * outer);
    say(c, tr("外婆", "Grandmother"), 613, 49, { size: 24, weight: 640, align: "right", alpha: names });
  });
  for (let i = 0; i < 3; i++) {
    faded(c, ease(down, .31 + i * .18, .18), () => {
      person(c, t, 646, 207 + 61 * i, 24, true, blue, .23 + .77 * ease(inner, .42 - .18 * i, .16));
      person(c, t, 828, 150 + 87 * i, 24, true, blue, .23 + .77 * ease(outer, .36 - .14 * i, .16));
    });
  }
  const found = ease(t, p.found - .08, .4);
  faded(c, found, () => {
    person(c, t, 646, 403, 42, true, blue, 1);
    person(c, t, 828, 403, 42, false, blue, 1);
    say(c, tr("在世的亲戚", "Living relatives"), 737, 462, { size: 23, weight: 620 });
  });
}

// A paper reserve over the right side of the very same clearing as
// the next shot. The birches stand still through the dissolve.
function clearing(c: Pen, t: number, m: Moments, p: Plan) {
  const open = ease(t, p.found + .23, Math.max(.65, p.match - p.found - .18));
  const exit = ease(t, p.leave + .08, .51);
  if (open) wood(c, t, m);
  const sheet = cached("pedigree", () => plate(W, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    faded(q, .27, () => margin(q));
  }));
  faded(c, 1 - open, () => c.drawImage(sheet, 0, 0, W, H));
  const close = ease(t, p.side, 1.5) * (1 - ease(t, p.found, .62));
  faded(c, .26 * close, () => margin(c));
  if (!open || exit === 1) return;
  const edge = cached("bank", () => plate(W, H, q => {
    q.drawImage(sheet, 0, 0, W, H);
    q.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 23; i++) {
      bloom(q, 118, 34 * i - 75, 270, 112, C.paper, .95, 22 + i);
      bloom(q, 349, 34 * i - 75, 170, 84, C.paper, .95, 86 + i);
    }
  }));
  faded(c, 1 - exit, () => c.drawImage(edge, 0, 0, W, H));
}

// Reserve a little of the paper over the busy canopy and the flagpole.
function reserve(c: Pen, x: number, y: number, w: number, h: number) {
  const paper = cached("name", () => plate(214, 90, q => {
    for (let i = 0; i < 6; i++) bloom(q, 107, 45, 76, 32, C.paper, .46, 32 + i);
  }));
  c.drawImage(paper, x - w / 2, y - h / 2, w, h);
}

function tsar(c: Pen, t: number, p: Plan, pull: number) {
  const side = ease(t, p.side + .22, Math.max(1.6, p.mother - p.side - .3));
  const rise = ease(t, p.mother, Math.max(1.55, p.down - p.mother + .06));
  const find = ease(t, p.down, Math.max(1.5, p.found - p.down + .15));
  const change = ease(t, p.match - .08, .49);
  const x = lerp(lerp(658, 727, pull), 329, side) + 83 * rise;
  const y = lerp(228, 204, pull) + 68 * side - 60 * rise;
  const r = lerp(137, 49, pull) + 81 * side - 68 * rise - 22 * find;
  maternal(c, t, p, x, y);
  faded(c, 1 - change, () => person(c, t, x, y, r, false, blue, .23 * ease(t, p.mother, .58)));
  const nameY = y + r + 26 - 8 * find;
  faded(c, ease(t, p.found - .11, .48), () => reserve(c, x, nameY, 110, 52));
  say(c, tr("沙皇", "Tsar"), x, nameY, { size: lerp(34, 25, pull) + 6 * side - 6 * find, weight: 660, halo: false });
  // Skeleton four is also the number of Nicholas II in the study.
  const k = ease(t, p.match, .48), ring = oval(414, 212, 43, 35, -.1);
  drawn(c, ring, 249, k, C.paper, 10);
  drawn(c, ring, 249, k, blue, 5.5);
  faded(c, k, () => {
    reserve(c, 383, 108, 198, 82);
    say(c, tr("吻合", "Match"), 383, 108, { size: 36, weight: 690, color: mix(blue, C.ink, .42), halo: false });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const pull = ease(t, p.start + .54, 1.5);
  clearing(c, t, m, p);
  faded(c, 1 - ease(t, p.side + .42, .58), () => couple(c, t, p, pull));
  faded(c, 1 - ease(t, p.leave, .45), () => tsar(c, t, p, pull));
}
