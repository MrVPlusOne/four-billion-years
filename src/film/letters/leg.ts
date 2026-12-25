// Why the blood has to let go: down from the lungs into a leg of the mammoth, to one vessel and the muscle beside it.
// In the cold hemoglobin keeps its oxygen. With four letters of its recipe changed, the mammoth's still gives it up.
import { tr } from "../../i18n";
import { brushRandom, dot, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, lerp, say, wash } from "../kit";
import { oxygen } from "../membrane";
import { letter } from "../molecules";
import type { Point } from "../molecules-art";
import { hemoglobin, legCold, legWarm } from "./plates";
import { night } from "./night";
import { mammoth, walked } from "./walk";

const { sin, cos } = Math;
const words = { color: C.paper, halo: false, weight: 650 };

// ---------- The animal, seen dark, with the blood warm inside it ----------

/** A moment of the walk with all four feet on the ground, and the painted animal's size and place in the frame. */
const standing = 40.3, size = .47;
const place = ([x, y]: Point): Point => [575 + (x - 930) * size, 286 + (y - 560) * size];
/** From the lungs through the shoulder to the near foreleg, in the units of the painting. */
const way: Point[] = [[1060, 470], [980, 560], [945, 720], [955, 900]];

function animal(c: Pen, t: number, trip: number, go: number) {
  const along = 3 * ease(t, trip + .3, go - trip - .5), dive = ease(t, go - 1.7, 1.9) ** 1.5;
  const picture = plate(W, H, p => {
    p.translate(575 - 930 * size, 286 - 560 * size);
    p.scale(size, size);
    p.translate(walked(standing), 0);
    mammoth(p, standing, { clock: t, lift: 1 });
    p.globalCompositeOperation = "source-atop";
    p.fillStyle = wash("#0c1a24", .5);
    p.fillRect(-9e4, -9e4, 18e4, 18e4);
  });
  // Light that shines through the coat from within: the same fur, glowing, where the warm blood has come.
  const where = plate(W, H, p => {
    for (let i = 0; i <= 14; i++) {
      const u = along * i / 14, n = Math.min(2, Math.floor(u)), [x, y] = place([lerp(way[n][0], way[n + 1][0], u - n), lerp(way[n][1], way[n + 1][1], u - n)]);
      const beat = .85 + .15 * sin(4.2 * t - .5 * i), r = lerp(84, 44, i / 14 * along / 3), k = i ? .13 * clamp(along) : .5;
      const g = p.createRadialGradient(x, y, 0, x, y, r);
      for (let j = 0; j <= 8; j++) g.addColorStop(j / 8, `rgba(0,0,0,${k * beat * (1 - j / 8) ** 1.6})`);
      p.fillStyle = g;
      p.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  });
  const lit = plate(W, H, p => {
    p.filter = "brightness(1.7) sepia(1) hue-rotate(-36deg) saturate(2.6)";
    p.drawImage(picture, 0, 0, W, H);
    p.filter = "none";
    p.globalCompositeOperation = "destination-in";
    p.drawImage(where, 0, 0, W, H);
  });
  const [fx, fy] = place([950, 800]);
  camera(c, lerp(W / 2, fx, ease(dive, 0, .5)), lerp(H / 2, fy, ease(dive, 0, .5)), 7 ** dive, () => {
    c.drawImage(picture, 0, 0, W, H);
    faded(c, ease(t, trip - .1, .8), () => c.drawImage(lit, 0, 0, W, H));
  });
}

// ---------- One vessel, one muscle ----------

/** The four hollows of the painted molecule, where oxygen sits, from its middle in half widths. */
const seats: Point[] = [[-.77, -.51], [.78, -.5], [-.77, .51], [.77, .53]];
const stream = 146, R = 72;

interface Carrier {
  x: number;
  y: number;
  turn: number;
  /** The second at which it lets go of its first oxygen. */
  free: number;
  /** Where it was then, if it has moved on. */
  from?: number;
  /** How hard it holds on, from 0 to 1: its oxygen pulls and does not come away. */
  grip?: number;
}
function carrier(c: Pen, t: number, { x, y, turn, free, from = x, grip = 0 }: Carrier) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(hemoglobin, -R, -R, 2 * R, 2 * R);
  c.restore();
  seats.forEach(([a, b], i) => {
    const off = clamp((t - free - .17 * i) / 1.5), pull = grip * 5 * Math.max(0, sin(3.1 * t + 1.3 * i));
    const sx = lerp(x, from, clamp(8 * off)) + R * (a * cos(turn) - b * sin(turn)), sy = y + R * (a * sin(turn) + b * cos(turn));
    // It drifts out through the wall and into the muscle.
    const fall = off * off * (3 - 2 * off), tx = from + 100 * a, ty = 372 + 40 * (i % 2) + 30 * b;
    const px = lerp(sx, tx, fall) + 5 * sin(5 * off + i) * Math.min(1, 4 * off), py = lerp(sy, ty, fall) + pull;
    faded(c, 1 - ease(off, .8, .2), () => {
      for (const [w, q] of [[2.5, .07], [1.9, .12], [1.45, .2]]) dot(c, px, py, 10 * w, wash(C.card, q));
      oxygen(c, px, py, 10, { angle: .6 * i + .5 * sin(t + i) + 3 * off });
    });
  });
}

/** The warm painting shows where the muscle has oxygen, within `reach` of `x`. */
function warmth(c: Pen, x: number, reach: number, alpha: number) {
  if (reach <= 0 || alpha <= 0) return;
  const lit = plate(W, H, p => {
    p.drawImage(legWarm, 0, 0, W, H);
    p.globalCompositeOperation = "destination-in";
    p.save();
    p.translate(x, 395);
    p.scale(1, .62);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, reach);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(0,0,0,${1 - ease(i / 10, .25, .75)})`);
    p.fillStyle = g;
    p.fillRect(-2 * W, -2 * W, 4 * W, 4 * W);
    // Only the muscle: the vessel above stays as it is.
    p.restore();
    const down = p.createLinearGradient(0, 252, 0, 292);
    down.addColorStop(0, "rgba(0,0,0,0)");
    down.addColorStop(1, "rgba(0,0,0,1)");
    p.fillStyle = down;
    p.fillRect(-W, -H, 3 * W, 3 * H);
  });
  faded(c, alpha, () => c.drawImage(lit, 0, 0, W, H));
}

const changed: [elephant: string, mammoth: string, at: number][] = [["AAG", "AAC", 2], ["ACC", "GCC", 0], ["GCC", "TCC", 0], ["GAG", "CAG", 0]];
/** The four words, each beside the fold it changes. From second `turn` on, one letter after another becomes the mammoth's. */
function recipe(c: Pen, t: number, x: number, y: number, from: number, turn: number, alpha: number) {
  changed.forEach(([elephant, mammoths, at], i) => {
    const [a, b] = seats[i], p = 24, cx = x + Math.sign(a) * (R + 56), cy = y + 78 * b, k = clamp((t - turn - .3 * i) / .5);
    faded(c, ease(t, from + .12 * i, .5) * alpha, () => [...elephant].forEach((base, j) => {
      const px = cx + (j - 1) * p;
      if (j !== at || !k) return letter(c, px, cy, p, { base, up: true, highlight: 0 });
      for (const [w, q] of [[30, .16], [21, .34]]) dot(c, px, cy, w * (1 + .5 * sin(Math.PI * k)), wash(C.energy, q * k));
      c.save();
      c.translate(px, cy);
      c.scale(Math.max(.02, Math.abs(cos(Math.PI * k))), 1);
      letter(c, 0, 0, p, { base: (k < .5 ? elephant : mammoths)[j], up: true, highlight: 0 });
      c.restore();
    }));
  });
}

function vessel(c: Pen, t: number, m: Moments, go: number) {
  const tight = m("oxygen", "天一冷", "And in the cold"), hold = m("oxygen", "攥得太紧", "hold on too tight");
  const elephant = m("cold", "跟今天的大象", "Compared with"), four = m("cold", "只差四个词", "just four words"), loose = m("cold", "它也肯松手", "it still lets go");
  const chill = ease(t, tight - .1, 1.6), close = ease(t, elephant - .7, 1.6) * (1 - ease(t, loose - .3, 1.8));
  const zoom = 1.06 - .03 * ease(t, go - .4, 3) + .42 * close;
  const random = brushRandom(31);
  camera(c, W / 2, lerp(H / 2, 196, close), zoom, () => {
    c.drawImage(legWarm, 0, 0, W, H);
    // Without oxygen the muscle rests in the dark.
    faded(c, .72, () => {
      const g = c.createLinearGradient(0, 244, 0, 300);
      g.addColorStop(0, wash("#120b0c", 0));
      g.addColorStop(1, "#120b0c");
      c.fillStyle = g;
      c.fillRect(-40, 240, W + 80, H);
    });
    const first = go + .15, second = go + 1.35;
    warmth(c, 640, 620 * ease(t, first + .8, 2), 1);
    warmth(c, 340, 620 * ease(t, second + .8, 2), 1);
    faded(c, chill, () => {
      c.drawImage(legCold, 0, 0, W, H);
      c.fillStyle = wash("#0a1420", .3);
      c.fillRect(-40, 256, W + 80, H);
    });
    warmth(c, W / 2, 700 * ease(t, loose + .7, 2), 1);
    // Small things carried by, so that the blood is seen to flow.
    for (let i = 0; i < 46; i++) {
      const near = .4 + .6 * random(), x = (1080 * random() + 62 * near * t) % 1080 - 60, y = 74 + 148 * random() + 3 * sin(t + i);
      dot(c, x, y, 1.2 + 2.2 * near, wash(chill > .5 ? "#8c93b5" : "#c4665a", .2 * near));
    }
    const sway = (i: number) => .13 * sin(.7 * t + 2 * i), bob = (i: number) => stream + 5 * sin(1.1 * t + 1.7 * i);
    // Two that let go as they pass, while it is warm.
    const off = ease(t, tight - .3, 1.5);
    [first, second].forEach((free, i) => carrier(c, t, { x: lerp(-110, [620, 330][i], ease(t, free - [2.3, 2.1][i], 2.5)) + 34 * Math.max(0, t - free) + 900 * off ** 1.6, y: bob(i), turn: sway(i), free, from: [620, 330][i] }));
    // One that will not, in the cold, until its recipe is the mammoth's.
    const grip = ease(t, hold - .5, .8) * (1 - ease(t, loose - .1, .3)), quiet = 1 - ease(t, loose + .2, .8);
    carrier(c, t, { x: lerp(-120, W / 2, ease(t, tight + .1, 1.7)), y: bob(2), turn: sway(2) * (1 - close), free: loose + .1, grip });
    recipe(c, t, W / 2, bob(2), elephant - .1, four + .1, quiet);
    const name = { ...words, size: 28 };
    say(c, tr("今天的大象", "Elephant today"), W / 2, 262, { ...name, alpha: during(t, elephant - .1, four + .15, .3) });
    say(c, tr("猛犸", "Mammoth"), W / 2, 262, { ...name, alpha: ease(t, four + .5, .4) * quiet });
  });
}

/** From the lungs into the leg, warm and then cold, until `end`. */
export function leg(c: Pen, t: number, m: Moments, end: number) {
  const trip = m("oxygen", "血从肺里", "Blood picks up"), go = m("oxygen", "得肯松手", "and there it has"), inside = ease(t, go - .75, .8);
  faded(c, during(t, trip - .5, end, .9), () => {
    c.drawImage(night(), 0, 0, W, H);
    if (inside < 1) animal(c, t, trip, go);
    faded(c, inside, () => vessel(c, t, m, go));
  });
}
