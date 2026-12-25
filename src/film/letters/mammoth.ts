// Letters can wait. A mammoth in the frozen ground, the recipe of its blood read by bacteria, the cold
// that blood still knows, and the reading machines all of them were handed.
//
// Campbell et al. (2010), Nature Genetics 42, 536. Sequences: mammoth FJ716093 and FJ716094, Asian elephant
// FJ716080 and FJ716083. In four words of the two recipes one letter each is different.
import { tr } from "../../i18n";
import { brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";
import { chain, dna, ribosome } from "../molecules";
import type { Point } from "../molecules-art";
import { dark, drop, hemoglobin, summer, winter } from "./plates";
import { handed } from "./handed";
import { leg } from "./leg";
import { night } from "./night";
import { storm } from "./storm";
import { black } from "./tobacco-plant";

const { sin, cos } = Math;
/** The start of the mammoth's recipe for the first of haemoglobin's two chains. */
const recipe = "ATGGTGCTGTCTGATAACGACAAG", spoken = "MVLSDNDKTNVKATWSKVGDHASDYVAEALERMFF";
const message = "AUGGUGCUGUCUGAUAACGACAAGACCAACGUCAAGGCCACCUGGAGCAAGGUU";
const depth = W * winter.naturalHeight / winter.naturalWidth;
const words = { color: C.paper, halo: false, weight: 650 };

export function paint(c: Pen, t: number, m: Moments) {
  const broken = m("mammoth", "早就碎了", "broken"), lend = m("lend"), red = m("red"), blood = m("red", "是红的", "It's red") + 1.4;
  const why = m("why"), last = m("unbroken");
  const layers: [number, number, () => void][] = [
    [m("mammoth") - 9, 1, () => ground_(c, t, m)],
    [broken - .1, 1.1, () => remains(c, t, m)],
    [lend + .2, .5, () => assemble(c, t, m)],
    [red - 1.6, 1.1, () => reading(c, t, m)],
    [blood - .2, .9, () => vial(c, t, m)],
    [why - .5, 1.3, () => handed(c, t, m)],
    // It gets dark around the mother, but for the light she carries.
    [last - 1.7, .9, () => c.drawImage(night(), 0, 0, W, H)],
    [last - .7, 1.3, () => rising(c, t, m)],
  ];
  // Each layer covers the one before it. Paint only those still in sight.
  const top = layers.filter(([at, over]) => t >= at + over).length - 1;
  layers.slice(Math.max(0, top)).forEach(([at, over, show]) => faded(c, ease(t, at, over), show));
  // That light goes on into the frozen ground, where the letters lie.
  if (t > last - 1.7) upwards(c, t, m, k => faded(c, 1 - ease(k, .3, .35), () => {
    c.translate(...seed);
    faded(c, ease(t, last - 1.7, .6), () => warmth(c, 34 + 3 * sin(2 * t), 34 + 3 * sin(2 * t)));
    dot(c, 0, 0, 3.2, wash(C.card, .9 * ease(t, last - 1.7, .6)));
  }));
}

// ---------- In the frozen ground ----------

/** Look at the cut through the ground with (x, y) of the plate, 960 wide, in the middle of the frame. */
function look(c: Pen, x: number, y: number, zoom: number, paint: () => void) {
  const u = W / 2 / zoom, v = H / 2 / zoom;
  camera(c, clamp(x, u, W - u), clamp(y, v, depth - v), zoom, paint);
}
function blowing(c: Pen, t: number, alpha: number) {
  faded(c, alpha, () => {
    const random = brushRandom(66);
    for (let i = 0; i < 260; i++) {
      const z = .35 + .75 * random() ** 2, v = 80 * z, x0 = random() * 1060, y0 = random() * 380, long = z * (2 + 3 * random());
      const x = ((x0 + v * t + 14 * sin(.7 * t + i)) % 1060) - 50, y = ((y0 + .38 * v * t) % 380) - 30;
      c.lineCap = "round";
      if (y < 300 + 14 * sin(i)) line(c, `M${x} ${y}l${-long} ${-.36 * long}`, wash(C.card, .3 + .5 * random()), .7 + 1.1 * z);
    }
  });
}

// The broken pieces of the recipe: where each belongs in it, and where it lies in the dark.
const pieces: [from: number, n: number, x: number, y: number, angle: number][] = [
  [0, 5, 132, 134, -.17], [5, 4, 296, 250, .13], [9, 4, 440, 110, .19], [13, 4, 588, 226, -.12], [17, 4, 734, 118, -.2], [21, 3, 852, 262, .16],
];
const pitch = 30;

function ground_(c: Pen, t: number, m: Moments) {
  const start = m("mammoth"), down = m("mammoth", "西伯利亚", "In the frozen"), there = m("mammoth", "死了四万三千年", "that died"), broken = m("mammoth", "早就碎了", "broken");
  const k = ease(t, down - .2, there - down + 1.7), dive = ease(t, broken - 1, 2.1);
  // Down to the animal, and on into its fur.
  look(c, lerp(480, 418, dive), lerp(lerp(246 + 8 * ease(t, start, 3), 842, k), 770, dive), lerp(1.06, 1.12, k) * 7 ** dive, () => {
    c.drawImage(winter, 0, 0, W, depth);
    blowing(c, t, 1 - ease(k, .55, .3));
  });
}

/** Somewhere in the dark of the fur: a line of letters that broke long ago, and the machine that read it. */
function remains(c: Pen, t: number, m: Moments) {
  const broken = m("mammoth", "早就碎了", "broken"), still = m("mammoth", "可碎片上", "But the letters"), stop = m("waits", "早就停了", "stopped");
  const none = m("waits", "没有机器", "And without"), lit = during(t, still, m("lend"), .8), dead = ease(t, none, 1.2);
  c.drawImage(night(), 0, 0, W, H);
  c.drawImage(strands(), -20 + 6 * sin(.2 * t), -10, 1000, 560);
  const n = recipe.length;
  pieces.forEach(([from, k, x, y, angle], i) => {
    const apart = ease(t, broken + .35 + .05 * i, 1.7);
    faded(c, 1 - dead, () => {
      c.translate(lerp(480 + (from + k / 2 - n / 2) * pitch, x + 3 * sin(.4 * t + i), apart), lerp(210, y + 3 * cos(.5 * t + 2 * i), apart));
      c.rotate((angle + .012 * sin(.6 * t + i)) * apart);
      faded(c, .5 * lit, () => warmth(c, k * pitch * .7, 44));
      dna(c, [[-k * pitch / 2, 0], [k * pitch / 2, 0]], { seq: recipe.slice(from, from + k), t: 0 });
    });
  });
  machineAtRest(c, t, ease(t, m("waits", "读字的机器", "The machines"), 1.1), stop);
  // Nobody is left to read them.
  faded(c, ease(t, none - .1, 1.3), () => {
    look(c, eye[0], eye[1], 3 + .02 * (t - none), () => c.drawImage(winter, 0, 0, W, depth));
    c.fillStyle = wash("#08131a", .22);
    c.fillRect(0, 0, W, H);
  });
}
/** Its closed eye, in the plate of the frozen ground. */
const eye: Point = [310, 750];
const strands = () => cached("fur", () => plate(1000, 560, p => {
  const random = brushRandom(52);
  for (let i = 0; i < 90; i++) {
    const x = -200 + 1300 * random(), w = 5 + 26 * random() ** 2;
    line(p, `M${x} -20q${40 + 90 * random()} ${240 + 60 * random()} ${-30 + 120 * random()} 620`, wash(i % 3 ? "#3a2f25" : black, .1 + .14 * random()), w);
  }
}));

/** A warm light behind letters that can still be read. */
function warmth(c: Pen, rx: number, ry: number) {
  c.save();
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx * 1.3);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, wash(C.energy, .8 * (1 - i / 8) ** 1.6));
  c.fillStyle = g;
  c.fillRect(-rx * 1.3, -rx * 1.3, 2.6 * rx, 2.6 * rx);
  c.restore();
}

/** Its own reading machine. It gets slower and stops, and frost grows on it. */
function machineAtRest(c: Pen, t: number, show: number, stop: number) {
  if (show <= 0) return;
  const x = 480, y = 474, frost = ease(t, stop + .2, 1.8), slow = Math.min(1, Math.max(0, stop + .7 - t) / 2.4), run = 1.1 * (1 - slow * slow);
  faded(c, show, () => {
    c.save();
    c.filter = `saturate(${1 - .75 * frost}) brightness(${1 - .3 * frost})`;
    ribosome(c, x, y, 228, { seq: "GCUUACGGACUGAACGUU", codon: 1 + run, t: t - 4 * frost });
    c.restore();
    for (let i = 0; i < 90; i++) {
      const a = i * 2.4, r = .55 + .45 * Math.sqrt(i / 90), px = x + 110 * cos(a) * r, py = y - 78 + 100 * sin(a) * r, l = .8 + i % 3 * .7;
      line(c, `M${px - l} ${py}h${2 * l}M${px - l * .5} ${py - l * .87}l${l} ${l * 1.74}M${px + l * .5} ${py - l * .87}l${-l} ${l * 1.74}`, wash(C.card, .5 * ease(frost, .5 * (i % 9) / 9, .5)), .9);
    }
  });
}

// ---------- The recipe, put together and given away ----------

function assemble(c: Pen, t: number, m: Moments) {
  const from = m("lend", "有人从", "from those"), read = m("lend", "读出了", "scientists published"), copy = m("lend", "照着写", "They wrote"), give = m("lend", "交给了", "and gave it");
  const n = recipe.length, p = 34, left = 480 - n * p / 2, y = 262;
  const joined = ease(t, read + .1, 1.4), away = ease(t, give + .1, 1.5), dive = ease(t, m("red") - 3.6, 3.2) ** 1.6;
  c.drawImage(night(), 0, 0, W, H);
  say(c, "2010", 480, 446, { ...words, size: 46, serif: true, weight: 600, alpha: during(t, m("lend") + .4, copy, .6) });
  pieces.forEach(([a, k, x, rest, angle], i) => {
    const fly = ease(t, from - .4 + .12 * i, 1.5), row = i % 2;
    const tx = left + (a + k / 2) * p, ty = lerp(y - 92 + 92 * row, y, joined);
    faded(c, 1 - ease(joined, .55, .4), () => {
      c.translate(lerp(x, tx, fly), lerp(rest, ty, fly));
      c.rotate(angle * (1 - fly));
      const q = lerp(pitch, p, fly);
      dna(c, [[-k * q / 2, 0], [k * q / 2, 0]], { seq: recipe.slice(a, a + k), t });
    });
  });
  // The bacterium that is to read it. Its own ring of DNA makes room for one more line.
  const bx = lerp(1120, 480, ease(t, give - .7, 1.6)), size = 520 * (1 + 7 * dive);
  faded(c, ease(t, give - .7, .8), () => bacterium(c, bx, lerp(400, 290, dive), size, { t, angle: -.05 + .03 * sin(t) }));
  faded(c, ease(joined, .45, .5) * (1 - ease(t, give + .1, .8)), () => dna(c, [[left, y], [left + n * p, y]], { seq: recipe, t }));
  // The copy is written out, and the copy is what the bacterium gets.
  const written = clamp((t - copy) / (give - copy)) * n, grown = size / 520, q = lerp(p, 9.5, away) * grown;
  const cx = lerp(480, bx, away), cy = lerp(y + 112, lerp(400, 290, dive) - 28 * grown, away);
  faded(c, ease(t, copy - .1, .4) * (1 - ease(dive, .1, .4)), () => {
    c.beginPath();
    c.rect(cx - n * q / 2 - 12, 0, n * q * written / n + 12 + 14 * Number(written === n), H);
    c.clip();
    dna(c, [[cx - n * q / 2, cy], [cx + n * q / 2, cy]], { seq: recipe, t });
  });
}

// ---------- Read ----------

const crimson = "#b3202b";
/** Where the finished chain winds itself up. */
const ball: Point = [476, 214];

function reading(c: Pen, t: number, m: Moments) {
  const start = m("red") - 1.6, red = m("red", "是红的", "It's red"), end = red - 1;
  const n = spoken.length, made = clamp((t - start - .5) / (end - start - .5)) * (n - 1), wind = ease(t, red - .95, 1.3), blush = ease(t, red - .1, .7);
  c.drawImage(night(), 0, 0, W, H);
  const x = 640 + 120 * wind, y = 386, size = 330;
  // One turn of the coil after another: a chain folds into a ball by itself.
  const coil = (i: number): Point => {
    const a = i * .93 + .25 * t, r = 12 + 78 * (1 - i / n);
    return [ball[0] + r * cos(a), ball[1] + .82 * r * sin(a) + 5 * sin(.9 * t)];
  };
  const count = Math.floor(made) + 1, order = spoken.slice(0, count).split("").reverse().join("");
  const points: Point[] = [];
  ribosome(c, x, y, size, { seq: message, t, codon: made / (n - 1) * 15, alpha: Math.max(.004, 1 - ease(t, red - 1, .55)),
    inside: (p, { tunnel }) => {
      const [ex, ey] = tunnel(1);
      for (let j = count - 1; j >= 0; j--) {
        const d = made - j, free = d - 2.4;
        const [u, v] = d < 2.4 ? tunnel(clamp(.25 + d / 2.4 * .75)) : [ex - 25 * free, ey - 16 * Math.min(1, free) - 20 * sin(.62 * free + .7 * t) * Math.min(1, free / 2)];
        const k = ease(wind, .33 * (1 - j / n), .6), [a, b] = coil(j);
        points.push([lerp(u, a, k), lerp(v, b, k)]);
      }
      chain(p, points, 15, { seq: order, t });
    } });
  if (!wind) return;
  // The first red in the film.
  faded(c, .75 * blush, () => {
    const r = 170 + 6 * sin(1.6 * t), g = c.createRadialGradient(ball[0], ball[1], 0, ball[0], ball[1], r);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, wash(crimson, .9 * (1 - i / 10) ** 1.5));
    c.fillStyle = g;
    c.fillRect(ball[0] - r, ball[1] - r, 2 * r, 2 * r);
  });
  // What was still inside the machine comes into sight as the machine goes.
  const whole = ease(t, red + .25, .9), r = lerp(62, 104, whole);
  faded(c, ease(t, red - 1, .55) * (1 - ease(whole, .5, .5)), () => chain(c, points, 15, { seq: order, t }));
  // Four such balls make the painted molecule, the one the vessel will show.
  faded(c, whole, () => c.drawImage(hemoglobin, ball[0] - r, ball[1] - r, 2 * r, 2 * r));
}

// ---------- The drop ----------

const box = [357, 66.5, 220, 382] as const, neck: Point = [476, 70], belly: Point = [467, 326];

// The rim of the painted drop, measured on the plate.
const rim: Point[] = [[467, 63], [462, 88], [457, 109], [457, 127], [452, 145], [445, 162], [434, 180], [422, 198], [409, 215], [396, 233], [386, 251], [378, 268], [372, 286], [368, 304], [365, 321], [366, 339], [369, 357], [375, 374], [384, 392], [398, 410], [426, 427], [474, 434], [520, 421], [541, 404], [553, 386], [562, 368], [566, 351], [568, 333], [568, 315], [565, 298], [560, 280], [553, 262], [544, 245], [533, 227], [521, 209], [507, 192], [494, 174], [483, 156], [475, 139], [472, 121], [474, 103], [478, 86], [483, 63]];
/** The drop's outline about its belly, `z` times as large. */
function outline(z: number) {
  const d = new Path2D(), at = ([x, y]: Point): Point => [belly[0] + z * (x - belly[0]), belly[1] + z * (y - belly[1])];
  rim.forEach((p, i) => {
    const next = rim[(i + 1) % rim.length], [a, b] = at(p), [e, f] = at([(p[0] + next[0]) / 2, (p[1] + next[1]) / 2]);
    if (i) d.quadraticCurveTo(a, b, e, f);
    else d.moveTo(e, f);
  });
  d.closePath();
  return d;
}

function vial(c: Pen, t: number, m: Moments) {
  const blood = m("red", "是红的", "It's red") + 1.2, name = m("red", "血红蛋白", "mammoth hemoglobin");
  const give = m("oxygen", "给它氧气", "They gave it"), take = m("oxygen", "它接住了", "and it took"), trip = m("oxygen", "血从肺里", "Blood picks up");
  const loose = m("cold", "它也肯松手", "it still lets go");
  const enter = loose + 4.3, gone = m("cold", "早就不在了", "is long gone"), blow = m("cold", "它的血", "Its blood");
  const grown = ease(t, blood, 1.5), into = ease(t, enter - 1.4, 2.6), back = ease(t, blow - .9, 2.2);
  const inside = into * (1 - back), z = Math.exp(Math.log(7) * inside), bright = ease(t, take + .1, 1.6);
  c.drawImage(dark, 0, 0, W, H);
  // Whose blood it is.
  faded(c, .9 * during(t, m("red", "是猛犸的", "It's mammoth") - .3, give - .2, .9), () => c.drawImage(face(), 0, 0, W, H));
  c.save();
  if (grown < 1) {
    const k = lerp(.08, 1, grown);
    c.translate(neck[0], neck[1]);
    c.scale(k ** .8, k);
    c.translate(-neck[0], -neck[1]);
  }
  const snowing = ease(t, enter - 2.6, 1.6);
  const picture = (alpha: number) => faded(c, alpha, () => {
    c.translate(belly[0], belly[1]);
    c.scale(z, z);
    c.drawImage(drop, box[0] - belly[0], box[1] - belly[1], box[2], box[3]);
  });
  if (snowing > 0) {
    c.save();
    c.clip(outline(z));
    // Looking into the drop we see the steppe small. Going in, it becomes the place we are in.
    const open = ease(inside, 0, .34), q = lerp(.76, 1, open), push = 1 + .1 * ease(t, enter + .6, gone - enter);
    c.save();
    c.translate(lerp(belly[0], W / 2, open), lerp(belly[1] - 62, H / 2, open));
    // We come close only while the animal stands, and it stays where it is in the frame. The squall hides the way back.
    const near = t < gone - .55 ? ease(t, enter + 3.5, 3.4) : 0, zoom = q * lerp(push, 1.34, near);
    c.scale(zoom, zoom);
    c.translate(-lerp(W / 2, 452, near), -lerp(H / 2, 315, near));
    // Its blood still holds what the storm has taken: at the end it walks on in there.
    const again = t > blow + .3;
    storm(c, again ? t - blow - 1.4 : t - enter + 2, again ? 0 : clamp((t - gone + 3.1) / 5), lerp(.46, 1, ease(inside, .1, .8)), again ? ease(t, blow + .7, 1.3) : 1, again);
    c.restore();
    const tint = 1 - ease(inside, .25, .6);
    faded(c, tint, () => {
      c.globalCompositeOperation = "multiply";
      c.fillStyle = "#e0545c";
      c.fillRect(0, 0, W, H);
    });
    faded(c, .5 * tint, () => { c.globalCompositeOperation = "soft-light"; picture(1); });
    rimLight(c, z, tint);
    c.restore();
    // The neck is the painted one, down to where the picture inside begins.
    for (const [deep, k] of [[106, 1], [122, .5], [138, .4]]) {
      c.save();
      c.beginPath();
      c.rect(0, belly[1] + z * (50 - belly[1]), W, z * (deep - 50));
      c.clip();
      faded(c, k * .75 * tint, () => picture(1));
      c.restore();
    }
    c.save();
    c.restore();
    picture(1 - snowing);
  } else picture(1);
  // Blood without oxygen is dark. As it takes hold the red wakes up.
  if (bright < 1) {
    c.save();
    c.clip(outline(z));
    faded(c, .62 * (1 - bright), () => { c.globalCompositeOperation = "multiply"; c.fillStyle = "#6b2f45"; c.fillRect(0, 0, W, H); });
    c.restore();
  }
  if (t < trip + .5) gas(c, t, give, take);
  c.restore();
  if (t < trip + 1) {
    say(c, tr("血红蛋白", "Hemoglobin"), 700, 292, { ...words, size: 36, alpha: during(t, name, give, .5) });
    say(c, tr("细菌新做出来的", "newly made by bacteria"), 700, 334, { ...words, size: 24, alpha: .85 * during(t, name + .7, give, .5) });
  }
  leg(c, t, m, enter - 1.3);
}
/** The sleeping head, dark, at the left. It ends before the pipette. */
const face = () => cached("sleeping-face", () => plate(W, H, p => {
  look(p, eye[0] + 126, eye[1] + 34, 2.1, () => p.drawImage(winter, 0, 0, W, depth));
  p.fillStyle = wash("#0a1a22", .42);
  p.fillRect(0, 0, W, H);
  p.globalCompositeOperation = "destination-in";
  const g = p.createLinearGradient(0, 0, W, 0);
  for (let i = 0; i <= 10; i++) g.addColorStop(.2 + .22 * i / 10, `rgba(0,0,0,${1 - ease(i / 10, 0, 1)})`);
  p.fillStyle = g;
  p.fillRect(0, 0, W, H);
}));
/** The drop's own thickness, darker towards its edge. */
function rimLight(c: Pen, z: number, k: number) {
  for (const [w, a] of [[60, .16], [38, .2], [20, .26], [8, .4]]) line(c, outline(z), wash("#5a0d18", a * k), w * z ** .5);
  faded(c, .55 * k, () => line(c, `M${belly[0] - 74 * z} ${belly[1] - 30 * z}q${6 * z} ${-34 * z} ${28 * z} ${-62 * z}`, wash(C.card, .5), 5));
}

/** Oxygen comes to the drop and stays. */
function gas(c: Pen, t: number, give: number, take: number) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + .3, k = ease(t, give - .3 + .07 * i, take - give + .5), r0 = i ? 74 : 20;
    const tx = belly[0] + r0 * cos(a * 1.7) + 5 * sin(1.3 * t + i), ty = belly[1] + 8 + r0 * sin(a * 1.7) + 5 * cos(t + 2 * i);
    const sx = 480 + 560 * cos(a), sy = 300 + 390 * sin(a);
    faded(c, ease(t, give - .3, .5), () => {
      const x = lerp(sx, tx, k), y = lerp(sy, ty, k), r = lerp(19, 12, k);
      for (const [w, q] of [[r * 3.6, .1], [r * 2.7, .16]]) dot(c, x, y, w * .62, wash(C.card, q));
      oxygen(c, x, y, r, { angle: a + .4 * t * (1 - k) });
    });
  }
}

// ---------- Up again ----------

/** The light of the mother's painting, where it lies when the ground comes into sight. */
const seed: Point = [457.5, 903];
/** From the ground up into the air, by `k` from 0 to 1. */
function upwards(c: Pen, t: number, m: Moments, paint: (k: number) => void) {
  const wait = m("unbroken", "等四万年", "forty thousand"), k = ease(t, wait - .6, m("relay") - wait + .4);
  look(c, 480, lerp(812, 258, k), lerp(1.14, 1.05, k), () => paint(k));
}
function rising(c: Pen, t: number, m: Moments) {
  const last = m("unbroken"), alive = m("unbroken", "还有生命", "there is still"), warm = ease(t, alive - 1.2, 2.6);
  upwards(c, t, m, k => {
    c.drawImage(winter, 0, 0, W, depth);
    faded(c, warm, () => c.drawImage(summer, 0, 0, W, W * summer.naturalHeight / summer.naturalWidth));
    // Its letters are still down there. They light up from that one light outwards.
    const random = brushRandom(23);
    for (let i = 0; i < 26; i++) {
      const x = 250 + 560 * random(), y = 690 + 270 * random(), own = 6 * random(), lit = ease(t, last - .3 + Math.hypot(x - seed[0], y - seed[1]) / 260, .7);
      say(c, "ATGC"[i % 4], x, y, { size: 19, weight: 700, halo: false, color: mix(C.energy, C.paper, .35), alpha: lit * (.25 + .4 * sin(.9 * t + own) ** 2) * (1 - ease(k, .35, .4)) });
    }
    // Cotton grass, seeds on the wind.
    for (let i = 0; i < 46; i++) {
      const x = (i * 131 + 24 * t + 20 * sin(.7 * t + i)) % 1000 - 20, y = 215 + (i * 47 % 110) - 22 * sin(.5 * t + i);
      dot(c, x, y, 1.1 + i % 3 * .5, wash(C.card, .8 * warm));
    }
  });
}
