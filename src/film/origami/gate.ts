// A gate for salt in the wall of a cell: one folded chain of 1,480 beads. One bead gone, it folds loosely and is
// taken apart. Kept cooler, or held by two small molecules, it folds after all.
//
// Denning et al. (1992), Nature 358, 761 (cooler cells). Fiedorczuk and Chen (2022), Science 378, 284 (the two that hold it).
import { tr } from "../../i18n";
import { brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { chain, dna } from "../molecules";
import type { Point } from "../molecules-art";
import { molecule, ribbons, tablet, wall, view } from "./plates";

const { sin, cos, PI, exp } = Math;
const words = { weight: 650 };
/** The gate stands at the middle of the wall. Its height there, as painted. */
const HIGH = 262, middle: Point = [480, 263];
const kinds = "MVLSDNKTAWGHYERFPQIC";

function glow(c: Pen, x: number, y: number, r: number, k: number, ink: string = C.energy) {
  if (k <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, wash(ink, k * (1 - i / 8) ** 2));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** The ribbons of the left half from the back to the front: their column in the painted sheet, where they stand when the
 * gate is folded, and how they hang when it is not (aside, down, turned, bent). The right half is its mirror image. */
const ribs: { art: number; x: number; y: number; off: [number, number, number, number]; late: number }[] = [
  { art: 4, x: -40, y: -10, off: [3, -9, -.16, 16], late: .05 },
  { art: 3, x: -15, y: -9, off: [-14, -2, .23, -14], late: .22 },
  { art: 0, x: -67, y: 1, off: [-13, 5, -.13, 21], late: .12 },
  { art: 1, x: -46, y: 3, off: [-20, 14, -.05, -17], late: .3 },
  { art: 2, x: -26, y: 0, off: [6, -13, .15, 23], late: .45 },
];
/** The bead that is missing sits on this one, a little above its middle. */
const maimed = 4, wound = .41;

interface Gate { x?: number; y?: number; size?: number; steady?: number | [number, number]; shake?: number; open?: number; mark?: number; within?: () => void }
/** One gate. `steady` says how far it has folded, 0 (loose) to 1 (firm), for both halves or for each. The ribbons come in one
 * after another, the maimed one last. `shake` is how hard the heat knocks them about, `open` lets light through, `mark` shows
 * where the bead is missing, and `within` is painted between the ribbons. */
function gate(c: Pen, t: number, { x = middle[0], y = middle[1], size = 1, steady = 1, shake = 0, open = 0, mark = 0, within }: Gate) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  if (open > 0) {
    for (const s of [-1, 1]) {
      const g = c.createLinearGradient(0, 0, 0, s * 230);
      g.addColorStop(0, wash("#ffe28a", .85 * open));
      g.addColorStop(1, wash("#ffe28a", 0));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-3, 0);
      c.lineTo(3, 0);
      c.lineTo(34, s * 230);
      c.lineTo(-34, s * 230);
      c.fill();
    }
  }
  const wide = ribbons.naturalWidth / 5, w = HIGH * wide / ribbons.naturalHeight, slices = size < .3 ? 5 : 22;
  ribs.forEach(({ art, x: home, y: up, off, late }, n) => {
    if (n === 4) within?.();
    for (const s of [-1, 1]) {
      const folded = typeof steady === "number" ? steady : steady[(s + 1) / 2], k = ease(folded, late, .55), away = 1 - k, own = 2.3 * n + 1.1 * s;
      // Each is knocked about on its own, and the looser it hangs the further.
      const jolt = shake * (.25 + .75 * away), one = 1 + .3 * s * (n % 2 ? 1 : -1), [dx, dy, turn, bend] = off.map(q => q * one);
      c.save();
      c.scale(-s, 1);
      c.translate(home + dx * away - 6.5 * open + 3.4 * jolt * sin(8.3 * t + own), up + dy * away + 3.6 * jolt * sin(10.1 * t + 2 * own));
      c.rotate(turn * away + .05 * jolt * sin(6.7 * t + 3 * own));
      const curve = bend * away + 5 * jolt * sin(5.3 * t + own);
      for (let i = 0; i < slices; i++) {
        // Every slice leans into the next one, so that the edges run on.
        const v = i / slices, more = i < slices - 1 ? 1.2 : 1, from = curve * (sin(PI * v) - .6), to = curve * (sin(PI * (i + 1) / slices) - .6);
        c.save();
        c.transform(1, 0, (to - from) * slices / HIGH, 1, from, (v - .5) * HIGH);
        c.drawImage(ribbons, art * wide, v * ribbons.naturalHeight, wide, ribbons.naturalHeight / slices * more, -w / 2, 0, w, HIGH / slices * more);
        c.restore();
      }
      if (mark > 0 && n === maimed && s < 0) faded(c, mark, () => {
        const px = curve * (sin(PI * wound) - .6), py = (wound - .5) * HIGH;
        dot(c, px, py, 8.6, "#f6efdf");
        c.setLineDash([3.4, 3]);
        const hole = new Path2D();
        hole.arc(px, py, 8.6, 0, 7);
        line(c, hole, C.selfish, 2.2);
        c.setLineDash([]);
      });
      c.restore();
    }
  });
  if (open > 0) glow(c, 0, 0, 60, .5 * open, "#fff0be");
  c.restore();
}

/** Salt on its way through the gate, outwards or, with `way` -1, back in. `wet` drags water after it. */
function salts(c: Pen, t: number, k: number, wet = 0, way = 1) {
  const random = brushRandom(29);
  for (let i = 0; i < 26; i++) {
    const u = (random() + .13 * t) % 1, y = way > 0 ? lerp(500, 40, u) : lerp(60, 500, u), wide = 70 * (2 * u - 1) ** 2 * (random() - .5), x = middle[0] + wide;
    faded(c, k * sin(PI * u), () => {
      for (let j = 0; j < 4 * wet; j++) {
        const a = j * 1.57 + .8 * t + i, q = 8 + 2 * sin(t + j);
        dot(c, x + q * cos(a), y + 9 + q * sin(a), 2.5, wash("#5b9cc4", .75 * clamp(4 * wet - j)));
      }
      grain(c, x, y, 3.2);
    });
  }
}

/** A small molecule, drawn in the same hand. `size` is the radius of one of its rings, more or less. */
function helper(c: Pen, x: number, y: number, size: number, turn: number, k: number, flip = 1, other = false) {
  if (k <= 0) return;
  faded(c, k, () => {
    glow(c, x, y, 3.9 * size, .4, "#ffd36b");
    c.translate(x, y);
    c.rotate(turn);
    const w = 5.6 * size;
    c.scale(flip, 1);
    // The two that hold are not the same kind.
    if (other) c.filter = "hue-rotate(205deg) saturate(.75)";
    c.drawImage(molecule, -w / 2, -w / 2 * molecule.height / molecule.width, w, w * molecule.height / molecule.width);
  });
}
/** The two that hold: where they sit, from the middle of the gate. */
const hands: [Point, Point] = [[-55, 38], [56, -24]];
function held(c: Pen, t: number, x: number, y: number, size: number, k: number, k2: number) {
  hands.forEach(([dx, dy], i) => {
    const s = i ? 1 : -1, u = i ? k2 : k, away = 1 - u;
    helper(c, x + size * dx + s * 420 * away, y + size * dy + 70 * away * sin(2 * u + i), 17 * size, .35 * s + 1.6 * away * s + .05 * sin(1.7 * t + i), ease(u, 0, .15), s, i > 0);
  });
}
const pool = (c: Pen) => c.drawImage(ground("water"), 0, 0, W, H);
/** One grain of salt: white, with an edge of ink. */
function grain(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + .9, "#4b6a78");
  dot(c, x, y, r, "#ffffff");
}

// ---------- One bead of 1,480 ----------

/** The whole chain, bead by bead, in rows that run on past the edges of the frame. */
const beads = 1480, row = 74, lost = 700, gap = 13.6;
const winding = (i: number, t: number): Point => {
  const n = Math.floor(i / row), k = i % row, right = n % 2 ? row - 1 - k : k;
  return [480 + (right - (row - 1) / 2) * gap, 270 + (n - 9.5) * 29 + 3 * sin(.9 * t + .11 * k + n)];
};
const tint = ["#d9b355", "#9fb0bb", "#6f98b4", "#d9b355", "#b9685a", "#8fa7b0"];
function string(c: Pen, t: number, m: Moments, from: number) {
  const less = m("onegone", "只少了一颗", "just one is missing"), count = m("onegone", "一千四百八十颗", "one thousand four hundred"), common = m("onegone", "最常见", "In the most common");
  const near = ease(t, common, 2.3), gone = ease(t, less + .1, .8), heal = ease(t, less + .8, .9), at = winding(lost, t), zoom = exp(lerp(0, 2.25, near));
  camera(c, lerp(W / 2, at[0], near), lerp(H / 2, at[1], near), zoom, () => {
    const shown = beads * ease(t, from, count - from + .9), cord = new Path2D();
    for (let i = 0; i < shown; i++) { const [x, y] = winding(i, t); cord[i ? "lineTo" : "moveTo"](x, y); }
    line(c, cord, "#7d8f99", 1.7);
    for (let i = 0; i < shown; i++) {
      if (Math.abs(i - lost) < 12 && near > .62) continue;
      const [x, y] = winding(i, t);
      if (Math.abs(x - at[0]) * near * zoom > 700 || Math.abs(y - at[1]) * near * zoom > 500) continue;
      dot(c, x, y, 4.2, "#3a4f59");
      dot(c, x, y, 3.5, tint[(i * 7 + i * i) % tint.length]);
    }
    // Close by, the beads show their kinds, and one of them goes.
    if (near > .3) {
      const points: Point[] = [], seq: string[] = [];
      for (let i = lost - 12; i <= lost + 12; i++) {
        if (i === lost && gone >= 1) continue;
        const [x, y] = winding(i, t), side = Math.sign(i - lost);
        points.push([x - side * (winding(lost + 1, t)[0] > at[0] ? 1 : -1) * .5 * gap * heal * Math.max(0, 1 - Math.abs(i - lost) / 13), y]);
        seq.push(kinds[(i * 7 + i * i) % kinds.length]);
      }
      faded(c, ease(near, .3, .3), () => chain(c, points, 4.5, { seq: seq.join(""), t }));
      if (gone > 0 && gone < 1) { glow(c, at[0], at[1], 22, .9 * sin(PI * gone), "#ffd36b"); dot(c, at[0], at[1], 5.6, wash("#dfeef2", gone)); }
    }
  });
  // The number stands on its own clear ground.
  faded(c, during(t, count - .1, common + .7, .5), () => {
    glow(c, 480, 270, 250, .95, "#e6f1f3");
    glow(c, 480, 270, 180, .95, "#e6f1f3");
    say(c, "1480", 480, 272, { ...words, size: 96, serif: true });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  if (t < m("scrapped")) one(c, t, m);
  else if (t < m("chilled")) scrapped(c, t, m);
  else if (t < m("held")) cooled(c, t, m);
  else supported(c, t, m);
}

/** What lies on the wall, `height` thick: sweat, the water in the lungs, or the glue that is left of it. */
function layer(c: Pen, t: number, height: number, ink: string, k: number, calm = 1) {
  if (k <= 0 || height <= 0) return;
  const top = (x: number) => 206 - height + calm * (2.4 * sin(.03 * x + 1.7 * t) + 1.6 * sin(.071 * x - t));
  const d = new Path2D(), edge = new Path2D();
  d.moveTo(-10, 214);
  for (let x = -10; x <= 970; x += 12) { d.lineTo(x, top(x)); edge.lineTo(x, top(x)); }
  d.lineTo(970, 214);
  c.fillStyle = wash(ink, .36 * k);
  c.fill(d);
  line(c, edge, wash(mix(ink, "#ffffff", .6), .8 * k), 1.8);
}

function one(c: Pen, t: number, m: Moments) {
  const said = (zh: string, en: string) => m("onegone", zh, en), start = m("onegone");
  const door = said("有一道小门", "there's a little gate"), sweat = said("在汗里", "In sweat"), lung = said("在肺里", "In the lungs"), water = said("水就跟到", "water follows"), broken = said("门坏了", "When the gate"), salty = said("汗就咸", "sweat is salty"), thick = said("痰就稠", "and mucus is thick"), made = said("这道门", "The gate is a folded");
  const near = ease(t, start - .5, sweat - start), apart = ease(t, made + .5, 1.1), shut = ease(t, broken - .1, .7);
  if (apart < 1) view(c, 480, lerp(265, 232, near), lerp(1.06, 1.42, near) * (1 + .5 * apart), () => {
    c.drawImage(wall, 0, 0, W, H);
    // The same gate in two places. In sweat it takes salt in, in the lungs it lets salt out, and water follows.
    const inSweat = during(t, sweat - .5, lung + .2, .6), inLung = during(t, lung + .2, broken + .1, .6), after = ease(t, broken + .1, .6), stiff = ease(t, thick + .1, .8);
    layer(c, t, 44, "#9fcbd8", inSweat);
    layer(c, t, 8 + 56 * ease(t, water, 1.4), "#7cc4e4", inLung);
    layer(c, t, 44, "#9fcbd8", after * (1 - stiff));
    layer(c, t, 30, "#a99a3c", stiff, .3);
    layer(c, t, 16, "#8a7a2a", stiff, .2);
    faded(c, ease(t, door - .5, .9), () => gate(c, t, { open: .9 * ease(t, sweat - .2, 1) * (1 - shut) }));
    salts(c, t, inSweat, 0, -1);
    salts(c, t, inLung, ease(t, water - .1, 1.2));
    // Salt that nobody takes back.
    const random = brushRandom(44), pile = ease(t, salty - .7, 1.4) * (1 - stiff);
    for (let i = 0; i < 70; i++) {
      const s = random() < .5 ? -1 : 1, x = 480 + s * (66 + 250 * random()) + 5 * sin(.7 * t + i), y = 199 - 34 * random();
      faded(c, pile * clamp(3 * pile - random() * 2), () => grain(c, x, y, 2.5));
    }
  });
  const place = (zh: string, en: string, k: number) => say(c, tr(zh, en), 150, 92, { ...words, size: 40, serif: true, alpha: k * (1 - apart) });
  place("汗", "Sweat", Math.max(during(t, sweat - .3, lung + .1, .3), during(t, salty - .3, thick + .2, .25)));
  place("肺", "Lungs", Math.max(during(t, lung + .2, broken - .1, .4), ease(t, thick + .25, .35)));
  faded(c, apart, () => { pool(c); string(c, t, m, made + .7); });
}

// ---------- Folded, badly ----------

/** The chain with its gap, `k` from 0 (still a string) to 1 (laid out as the ribbons it becomes). */
function folding(c: Pen, t: number, k: number, size: number) {
  const n = 230, order = [2, 0, 3, 1, 4], cord = new Path2D(), at: Point[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / n * 10, leg = Math.min(9, Math.floor(u)), v = leg % 2 ? 1 - (u - leg) : u - leg, s = leg < 5 ? 1 : -1, r = ribs[leg < 5 ? order[leg] : order[9 - leg]];
    const [dx, dy, turn, bend] = r.off.map(q => q * (1 + .3 * s * (ribs.indexOf(r) % 2 ? 1 : -1))), bow = bend * (sin(PI * v) - .6), y0 = (v - .5) * HIGH * .94;
    const x = s * (r.x + dx + bow * cos(turn) - y0 * sin(turn)), y = r.y + dy + bow * sin(turn) + y0 * cos(turn);
    const own = ease(k, .55 * Math.abs(i / n - .5) * 2, .45);
    at.push([lerp(480 + (i - n / 2) * 13, 480 + size * x, own), lerp(263 + 14 * sin(.09 * i + 1.1 * t), 263 + size * y, own)]);
  }
  // The turns between two ribbons take more beads, so that the chain is one chain all the way.
  for (let i = at.length - 1; i > 0; i--) {
    const [x, y] = at[i], [u, v] = at[i - 1], gaps = Math.round(Math.hypot(x - u, y - v) / 13);
    for (let j = gaps - 1; j > 0; j--) at.splice(i, 0, [lerp(u, x, j / gaps), lerp(v, y, j / gaps) + 9 * sin(PI * j / gaps) * k]);
  }
  at.forEach((p, i) => cord[i ? "lineTo" : "moveTo"](...p));
  c.lineJoin = "round";
  line(c, cord, "#7d8f99", 2.4);
  at.forEach(([x, y], i) => { dot(c, x, y, 6.2, "#3a4f59"); dot(c, x, y, 5.2, tint[(i * 7 + i * i) % tint.length]); });
}


/** Beads falling out of what was a gate. */
function crumbs(c: Pen, k: number, x: number, y: number, size: number, seed: number) {
  if (k <= 0 || k >= 1) return;
  const random = brushRandom(seed);
  for (let i = 0; i < 90; i++) {
    const px = 170 * (random() - .5), py = 250 * (random() - .5), v = .4 + random();
    dot(c, x + size * (px * (1 + 1.6 * k * v)), y + size * (py * (1 + .7 * k) + 90 * k * k * v), size * (2 + 4 * random()), wash(mix("#d9a44c", "#3f8a78", random()), (1 - k) ** 1.2 * ease(k, 0, .12)));
  }
}
function scrapped(c: Pen, t: number, m: Moments) {
  const check = m("scrapped", "细胞里有一套检查", "The cell inspects"), take = m("scrapped", "就拆掉", "takes apart"), hundred = m("scrapped", "一百条里", "Out of a hundred"), nearly = m("scrapped", "大约九十九条", "about ninety-nine"), end = m("chilled");
  pool(c);
  const crowd = ease(t, hundred - .4, .9);
  faded(c, 1 - crowd, () => {
    const k = clamp((t - take - .1) / 1.5);
    // The string winds itself up, and where it lies in turns there is a ribbon.
    const from = m("scrapped"), wind = ease(t, from + .1, 2.1), solid = ease(t, from + 1.7, .9);
    if (solid < 1) folding(c, t, wind, 1.36);
    faded(c, solid * (1 - ease(k, 0, .3)), () => gate(c, t, { size: 1.36, steady: .22 * during(t, from + 2.4, take - .6, .8), shake: .4, mark: ease(t, from + 2.3, .6) }));
    // It is found, and taken apart.
    faded(c, 1 - ease(k, 0, .4), () => ring(c, 480, 263, 172, 214, ease(t, check + .4, 1.4), C.selfish));
    crumbs(c, k, 480, 263, 1.36, 4);
  });
  // A hundred of them. One after another they are gone, all but one.
  faded(c, crowd, () => {
    for (let i = 0; i < 100; i++) {
      const x = 129 + 78 * (i % 10), y = 47 + 48 * Math.floor(i / 10), last = i === 57, at = nearly - .2 + (end - nearly - 1.2) * ((i * 37) % 100) / 100, k = last ? 0 : clamp((t - at) / .7);
      if (last) glow(c, x, y, 34, .7 * ease(t, end - 1.6, 1), "#ffd36b");
      faded(c, 1 - ease(k, 0, .35), () => gate(c, t + i, { x, y, size: .165, steady: 0, shake: .25 }));
      crumbs(c, k, x, y, .165, i);
    }
  });
}

// ---------- A little cooler ----------

function cooled(c: Pen, t: number, m: Moments) {
  const cold = m("chilled", "放凉了几度", "a few degrees cooler"), calm = m("cooled"), up = m("cooled", "它们走到墙上", "They reached the wall"), open = m("cooled", "门，真的", "and the gate really"), so = m("cooled", "原来", "So it wasn't"), still = m("cooled", "站不稳", "hold still");
  const chill = ease(t, cold - .3, 1.6), shake = 1 - .86 * ease(t, calm - .2, 2.2), steady = ease(t, calm - .1, 3.4) * (1 - ease(t, still - .2, .9)), rise = ease(t, up - .4, 1.9), back = ease(t, so - .2, 1);
  const from = m("chilled"), grow = ease(t, from - .3, 1.3);
  pool(c);
  const inside = rise * (1 - back);
  faded(c, inside, () => c.drawImage(plate(W, H, p => {
    // Its lower edge melts into the water while it comes down.
    p.drawImage(wall, 0, lerp(-330, 0, rise), W, H);
    p.globalCompositeOperation = "destination-in";
    const g = p.createLinearGradient(0, lerp(110, 440, rise), 0, lerp(200, 640, rise));
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    p.fillStyle = g;
    p.fillRect(0, 0, W, H);
  }), 0, 0, W, H));
  // The one that was left of the hundred comes near.
  gate(c, t, { x: lerp(675, 480, grow), y: lerp(287, 263, grow), size: lerp(lerp(.165, 1.36, grow), 1, inside), steady, shake: shake * (1 - .8 * steady) + .7 * ease(t, still - .2, .6), open: during(t, open - .1, so + .3, .6), mark: ease(grow, .4, .6) });
  faded(c, during(t, open, so + .2, .7), () => salts(c, t, 1));
  // Cold comes over everything.
  faded(c, .3 * chill * (1 - .6 * back), () => { c.globalCompositeOperation = "multiply"; c.fillStyle = "#a9cdf0"; c.fillRect(0, 0, W, H); });
  const random = brushRandom(12);
  for (let i = 0; i < 60; i++) dot(c, W * random() + 12 * sin(.4 * t + i), (H * random() + 9 * t) % H, 1.2 + 1.8 * random(), wash("#ffffff", .95 * chill * (1 - back) * random()));
}

// ---------- Held ----------

function supported(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("held", zh, en);
  const two = at("两种小小的分子", "two small molecules"), fit = at("正好卡进", "that fit right"), hand = at("像两只手", "Like two hands"), third = at("再加上第三种", "A third one"), keep = at("帮它把门开着", "helps to keep"), year = at("二〇一九年", "In twenty nineteen"), one_ = at("放进了同一种药", "all three went");
  const a = ease(t, two, fit - two + .7), b = ease(t, two + .9, fit - two + .8), search = at("那就得找", "So something had to"), missed = [0, 1, 2, 3].map(i => search + .2 + i * Math.max(.9, (two - search - 1.2) / 4)),
    // Other molecules were tried for years. Each holds a side for a moment and slips off again.
    almost = (s: number) => missed.reduce((k, b, i) => (i % 2 === s ? k + .95 * during(t, b + .35, b + 1.4, .4) : k), 0),
    sides = [ease(t, fit + .5, 1.8), ease(t, hand - .2, 1.8)].map((k, s) => Math.max(k, almost(s))) as [number, number], steady = (sides[0] + sides[1]) / 2, pill = ease(t, year - .4, 1.1), open = ease(t, keep - .2, 1.1);
  const close = ease(t, two + .2, 1.8) * (1 - ease(t, hand + .4, 1.8)), size = 1.36;
  pool(c);
  // Close to the gaps while the two go in, and back out to see what that does.
  if (pill < 1) camera(c, lerp(480, 480 + 10 * sin(.5 * t), close), 263, lerp(1, 1.75, close), () => {
    // Each slips in between two ribbons, and the half that it holds stays shut.
    gate(c, t, { size, steady: sides, shake: .9 * (1 - steady) * (1 - .35 * a - .35 * b), open, mark: 1, within: () => {
      missed.forEach((b, i) => {
        const s = i % 2 ? 1 : -1, come = ease(t, b - .3, .8), fall = ease(t, b + 1.1, .9);
        if (come > 0 && fall < 1) faded(c, 1 - ease(fall, .5, .5), () => helper(c, s * (lerp(330, 60 - 9 * i, come) + 70 * fall), 46 - 34 * i + 190 * fall * fall, 9 + 2.2 * ((i * 2) % 5), s * (1.7 - 1.1 * come) + 2 * fall * s + i, ease(come, 0, .2), -s));
      });
      held(c, t, 0, 0, 1, a, b);
    } });
    helper(c, 531 + 4 * sin(t), lerp(560, 322, ease(t, third, 1.5)), 12, PI / 2 + .1 * sin(t), ease(t, third, .5));
    faded(c, open, () => salts(c, t, 1, 1));
  });
  // The three together in one tablet.
  faded(c, pill, () => {
    const down = ease(t, one_ - .1, 1.5), on = clamp((t - year) / 6);
    camera(c, lerp(480, 420, on), lerp(270, 320, on), lerp(1.05, 1.5, on), () => {
      c.drawImage(tablet, 0, 0, W, H);
      [-88, 0, 84].forEach((dx, i) => helper(c, 375 + dx * lerp(1, .12, down), lerp(196 + 8 * sin(t + 2 * i), 333, down), lerp(15, 4, down), .5 - .5 * i + .06 * sin(t + i), 1 - ease(down, .75, .25)));
      glow(c, 375, 334, 70, .5 * ease(down, .7, .3), "#ffd36b");
    });
  });
  say(c, "2019", 480, 74, { ...words, size: 54, serif: true, alpha: ease(t, year, .5) });
}

/** Afterwards: the letters are as they were, the hands are there. Not every gate in the wall can be helped. */
export function helped(c: Pen, t: number, m: Moments) {
  const start = m("later"), hand = m("later", "只是有人", "It's just that"), some = m("later", "这种药", "The medicine");
  const wide = ease(t, some - .5, 2);
  camera(c, 480, lerp(300, 270, wide), lerp(1.46, 1.02, wide), () => {
    c.drawImage(wall, 0, 0, W, H);
    for (const x of [-290, 290, -145, 145, -435, 435]) {
      const lit = x === 145 || x === -290 || x === 435;
      faded(c, wide, () => {
        gate(c, t + x, { x: 480 + x, y: 263, size: .74, steady: lit ? 1 : 0, shake: lit ? 0 : .3, open: lit ? .7 : 0, mark: 1, within: lit ? () => held(c, t, 0, 0, 1, 1, 1) : undefined });
      });
    }
    gate(c, t, { size: lerp(1, .74, wide), open: .8, mark: 1, within: () => held(c, t, 0, 0, 1, 1, 1) });
    glow(c, 480, 263, 170, .35 * during(t, hand, some, .7), "#ffd36b");
    helper(c, 480 + 37 * lerp(1, .74, wide), 263 + 43 * lerp(1, .74, wide), 9 * lerp(1, .74, wide), PI / 2 + .1 * sin(t), 1);
    // Its recipe, still three letters short.
    faded(c, 1 - wide, () => dna(c, [[330, 432], [630, 432]], { seq: "ATCATTGGTGTTTCC", t }));
  });
  void start;
  void tr;
}
