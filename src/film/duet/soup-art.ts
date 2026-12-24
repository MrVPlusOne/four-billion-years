// The copper rim in the dark and a pool with nearly the same outline.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, mix, wash } from "../kit";
import { nightSea } from "../replicators/origin-art";
import { closed, waterline } from "../replicators/soup-art";

const { sin, cos, PI } = Math;
const copper = mix(C.proton, C.energy, .44), bronze = mix(copper, C.ink, .48);
export const gold = mix(C.energy, C.paper, .52);
export const blue = mix(C.reporterA, C.paper, .62);
const dark = mix(C.membrane, C.ink, .19);

function oval(x: number, y: number, rx: number, ry: number) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
  return p;
}

const surface = oval(0, 4, 318, 128);

function bowl(c: Pen) {
  const rng = brushRandom(837);
  c.translate(430, 160);
  const body = new Path2D("M-340 0L-324 114C-308 211-187 264 0 264C177 264 311 209 324 114L340 0Z");
  fill(c, body, bronze);
  c.save();
  c.clip(body);
  bloom(c, -201, 95, 145, 150, copper, .86, 69);
  bloom(c, -230, 96, 72, 130, gold, .55, 822);
  bloom(c, 97, 134, 189, 155, C.ink, .69, 37);
  bloom(c, 288, 101, 55, 104, copper, .63, 613);
  const foot = "M-318 129C-266 279 233 286 311 127L305 272H-314Z";
  fill(c, foot, wash(C.ink, .47));
  bloom(c, -22, 258, 282, 41, bronze, .56, 193);
  for (let i = 0; i < 280; i++) {
    const x = 665 * rng() - 332, y = 70 + 197 * rng();
    fill(c, oval(x, y, 2 + rng() * 7, 1 + rng() * 4), wash(i % 3 ? C.ink : gold, rng() * .12));
  }
  const cuts = new Path2D();
  for (let i = 0; i < 167; i++) {
    const x = i * 4 - 331, y = 149 * Math.sqrt(1 - (x / 343) ** 2);
    cuts.moveTo(x, y);
    const h = 6 + rng() * 22 + 19 * (1 + sin(x / 48));
    cuts.quadraticCurveTo(x - x * .016, y + h * .7, x - x * h * .0019, y + h);
  }
  hatch(c, body, cuts, wash(C.ink, .71));
  grain(c, body, .62);
  c.restore();
  line(c, body, C.ink, 3);
  line(c, "M-333 57C-308 204 287 220 332 62M-330 70C-289 218 284 220 330 75", wash(gold, .43), 1.8);
  line(c, "M-254 194C-188 267 142 283 241 205", wash(gold, .31), 1.3);

  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const ear = "M331 25C425 -21 449 51 352 97L319 105";
    line(c, ear, C.ink, 26);
    line(c, ear, bronze, 21);
    const grip = new Path2D("M398 5Q439 45 385 82L370 68Q401 46 386 6Z");
    c.save();
    c.clip(grip);
    for (let i = 0; i < 17; i++) {
      const v = i * 4;
      line(c, `M${399 - v * .35} ${5 + v}l22 ${v * .2 - 5}`, wash(C.ink, .47), .76);
    }
    c.restore();
    line(c, "M330 19C421 -26 440 38 370 79", copper, 8);
    line(c, "M350 11C400 -9 416 12 412 24", gold, 2.2);
    const lug = new Path2D("M296 95L329 69L345 75Q346 104 313 133L291 125Z");
    fill(c, lug, copper);
    grain(c, lug, .78);
    line(c, lug, C.ink, 2);
    for (const [x, y] of [[305, 116], [332, 87]]) {
      dot(c, x, y, 5.8, dark);
      dot(c, x - 1, y - 1, 4.2, gold);
    }
    c.restore();
  }

  const lip = oval(0, 0, 341, 146);
  fill(c, lip, bronze);
  line(c, lip, dark, 10);
  line(c, lip, copper, 6);
  line(c, oval(0, -4, 340, 144), gold, 2.7);
  fill(c, oval(0, -3, 330, 139), dark);
  line(c, oval(0, -3, 330, 139), mix(C.paper, copper, .63), 3);
  for (let j = 0; j < 6; j++) {
    const d = new Path2D();
    d.ellipse(0, 4, 321 + j, 130 + 1.9 * j, 0, PI + .22, PI * 1.91);
    line(c, d, wash(copper, .19 + .07 * j), 1.05);
  }
  fill(c, surface, mix(dark, C.reporterA, .37));
  c.save();
  c.clip(surface);
  bloom(c, 111, 35, 206, 113, dark, .86, 551);
  bloom(c, -161, -72, 170, 93, C.reporterA, .68, 33);
  bloom(c, -265, 63, 105, 57, copper, .42, 346);
  grain(c, surface, .76);
  c.restore();
  line(c, surface, mix(blue, C.ink, .28), 1.8);
}

const copperPot = () => cached("copper", () => plate(860, 440, bowl));

export function vessel(c: Pen) {
  c.drawImage(copperPot(), -430, -160, 860, 440);
}

// The large view represents 131,072 slips. Below the floating strips a
// second, much finer layer of type sinks into the blue.
export function depths(c: Pen, t: number) {
  const layer = cached("deep scraps", () => plate(660, 290, q => {
    const r = brushRandom(421);
    for (let i = 0; i < 2500; i++) {
      q.save();
      q.translate(660 * r(), 290 * r());
      q.rotate(PI * r());
      q.fillStyle = wash(r() < .39 ? gold : blue, .13 + r() * .43);
      const k = 1 + .95 * r();
      for (let j = 0; j < 5; j++) q.fillRect(j * k * 1.5, r() * k, k, k * (r() + .6));
      q.restore();
    }
  }));
  c.save();
  c.clip(surface);
  c.drawImage(layer, -330 + 6 * cos(t * .43), -141 + 4 * sin(.59 * t), 660, 290);
  c.restore();
}

function littlePot(lit: boolean) {
  return cached("pot-" + lit, () => plate(74, 40, c => {
    c.drawImage(copperPot(), 0, 0, 74, 40);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = lit ? wash(C.energy, .54) : wash(dark, .79);
    c.fillRect(0, 0, 74, 40);
    c.globalCompositeOperation = "source-over";
    const rim = lit ? gold : mix(C.dead, C.machine, .47);
    line(c, "M8 14Q6 37 37 37Q68 37 66 14M9 16C-2 13 1 22 10 23M65 16C76 13 73 22 64 23", rim, 1.4);
    fill(c, oval(37, 14, 29, 11.5), lit ? gold : dark);
    line(c, oval(37, 14, 29, 11.5), rim, 2.4);
    if (lit) {
      for (const x of [22, 34, 46]) fill(c, `M${x} 18l4 -8l4 8Z`, bronze);
    } else line(c, "M21 14l6 -3M39 9l4 4M47 18l6 -3M32 18l2 1", wash(blue, .69), 2);
  }));
}

// Twenty receding ranks. Centre the close-up on a pot in the front row.
// Before the answer, all one thousand use the same unlit plate.
const field = (() => {
  const rng = brushRandom(8818);
  const pots = [];
  let y = 109;
  for (let j = 0; j < 20; j++) {
    const n = 87 - 4 * j + (j < 10 ? 2 : 0);
    const d = 940 / n;
    for (let i = 0; i < n; i++) {
      const near = j === 19 && i === 5;
      pots.push({ x: 480 + d * (i - (n - 1) / 2), y, w: d * .92, rank: near ? 0 : rng() });
    }
    y += d * .79;
  }
  return pots.sort((a, b) => a.rank - b.rank);
})();

export const nearest = field[0];

const steam = () => cached("steam", () => plate(152, 112, q => {
  for (let i = 0; i < 7; i++) bloom(q, 76, 56, 56 - i * 5, 42 - i * 4, C.water, .11, 54 + i);
}));

export function panorama(c: Pen, t: number, answer: number) {
  const off = littlePot(false), on = littlePot(true);
  for (let i = 0; i < field.length; i++) {
    const { x, y, w, rank } = field[i];
    const k = i < 400 ? ease(t, answer + rank, .52) : 0;
    const draw = (tile: HTMLCanvasElement) => c.drawImage(tile, x - w / 2, y - w * .19, w, w * .54);
    if (k < 1) draw(off);
    faded(c, k, () => draw(on));
    if (w < 22) continue;
    const u = (rank * 53 + t * .36) % 1;
    faded(c, .48 * sin(u * PI), () => c.drawImage(steam(), x - w * (.31 - .2 * u), y - w * (.23 + .47 * u), .64 * w, .4 * w));
  }
}

const spring = new Path2D(`M0 247L39 260L54 255L103 265L115 260L179 278L190 275L229 297
  L253 301L270 294L346 292L363 298L418 291L425 299L500 295L551 310L611 291L628 294L647 288
  L703 279L713 267L741 272L759 262L810 267L833 256L890 248L895 240L927 247L960 233V540H0Z`);
const pool = closed(waterline());

// Break the ridge into uneven facets. The upper edges catch moonlight,
// the planes facing the volcano pick up a trace of its orange light.
function rock(c: Pen, x: number, y: number, w: number, h: number, seed: number) {
  const r = brushRandom(seed), edge = new Path2D(), cuts = new Path2D();
  c.save();
  c.translate(x, y);
  for (let i = 0; i <= 32; i++) {
    const k = i / 32, m = Math.min(1, 2.3 * (1 - k), 4 * k) * (1 - .13 * sin(k * 9 + seed) - .09 * r());
    edge.lineTo(w * k, -m * h);
  }
  const body = new Path2D(edge);
  body.lineTo(.7 * w, .19 * h);
  body.lineTo(.2 * w, .09 * h);
  body.closePath();
  fill(c, body, mix(C.ink, C.machine, .16 + .22 * r()));
  c.save();
  c.clip(body);
  bloom(c, .2 * w, -.56 * h, .23 * w, .91 * h, copper, x < 320 ? .36 : .14, seed);
  fill(c, `M${w * .62} ${-h}l${-w * .23} ${1.4 * h}H${w}V${-h}Z`, wash(C.ink, .67));
  bloom(c, w * .64, -h * .8, w * .49, h * .28, blue, .33, seed + 37);
  for (let i = 0; i < w / 20; i++) {
    const u = r() * w, v = r() * h, tall = r() * .62 * h, lean = r() - .38;
    for (let j = 0; j < 6; j++) {
      const xx = u + j * 3.1, yy = -v + r() * 6, d = tall * (.47 + r() * .54);
      cuts.moveTo(xx, yy);
      cuts.lineTo(xx + d * lean, yy + d * .69);
      cuts.lineTo(xx + d * lean * .92, yy + d);
    }
  }
  line(c, cuts, wash(blue, .23), .75);
  c.restore();
  line(c, edge, wash(blue, .39), 1.14);
  c.restore();
}

function shore(c: Pen) {
  const r = brushRandom(79);
  fill(c, spring, mix(C.machine, C.ink, .66));
  for (let i = 0; i < 105; i++) {
    const y = 275 + i * 2.8, x = -115 + r() * 1110;
    const w = 45 + r() * 165;
    rock(c, x, y, w, w * (.14 + r() * .24), 127 + i);
  }
  rock(c, -90, 270, 231, 48, 744);
  rock(c, 778, 279, 295, 64, 935);
  rock(c, -71, 397, 251, 130, 543);
  rock(c, 751, 372, 282, 139, 272);
  c.save();
  c.translate(476, 400);
  c.scale(1.05, .37);
  for (const s of [1.15, 1.07, 1.035]) fill(c, closed(waterline(s)), wash(C.ink, .55));
  for (let i = 0; i < 360; i++) {
    const a = r() * 6.28, k = 1.02 + r() * .2;
    const x = k * 328 * cos(a), y = k * 216 * sin(a);
    fill(c, oval(x, y, r() * 13, r() * 7), wash(i % 4 ? blue : gold, .09 + .23 * r()));
  }
  fill(c, pool, mix(C.reporterA, C.machine, .59));
  c.clip(pool);
  bloom(c, -200, -80, 227, 242, copper, .65, 137);
  bloom(c, 187, 44, 145, 289, C.water, .69, 491);
  bloom(c, -84, 122, 164, 180, C.ink, .43, 383);
  for (let i = 0; i < 360; i++) {
    const x = 680 * r() - 340, y = 423 * r() - 211;
    const u = Math.cos(x / 60) * 7 + 17 * r();
    line(c, `M${x} ${y}q${u} -3 ${2 * u} ${r() * 6 - 2}`, wash(C.ink, r() * .37), 1 + r() * 4);
  }
  for (const width of [95, 62, 27, 7]) line(c, pool, wash(C.ink, .13), width);
  grain(c, pool, .51);
  c.restore();
  rock(c, -62, 529, 248, 97, 79);
  rock(c, 707, 519, 326, 78, 835);
  rock(c, 536, 559, 294, 59, 39);
  grain(c, spring, .51);
}

// The moon and smoking island from the first film. On this side of the
// water a rim of rock takes the place of the rim of the pot.
export function earth(c: Pen, t: number, age: number) {
  c.save();
  c.translate(0, -42);
  nightSea(c, t, t - 7 - age, .38);
  c.restore();
  c.drawImage(cached("basalt", () => plate(960, 540, shore)), 0, 0, 960, 540);
  c.save();
  c.translate(476, 400);
  c.scale(1.05, .37);
  line(c, pool, mix(blue, gold, .41), 3);
  c.clip(pool);
  const r = brushRandom(692);
  for (let i = 0; i < 171; i++) {
    const x = (i % 2 ? -151 : 199) + 109 * (r() + r() - 1), y = r() * 428 - 214;
    line(c, `M${x} ${y}h${(2 + r() * 58) * (.63 + .4 * sin(t + i))}`, wash(i % 2 ? gold : C.paper, .51), 1 + 3 * r());
  }
  for (let i = 0; i < 8; i++) {
    const k = (age * .53 + r()) % 1;
    line(c, oval(r() * 470 - 235, 244 * r() - 122, 3 + k * 57, 3 + k * 54), wash(C.paper, .76 * (1 - k)), 3);
  }
  c.restore();
  const vapour = steam();
  for (let i = 0; i < 58; i++) {
    const k = (r() + age * .21) % 1;
    const x = 273 + r() * 381 + 22 * sin(k * 4 + i) + k * 59, y = 393 + 37 * cos(i) - 159 * k;
    const w = 95 + k * 95;
    faded(c, .32 * sin(k * PI), () => c.drawImage(vapour, x - w * .5, y - w * .4, w, w * .8));
  }
}
