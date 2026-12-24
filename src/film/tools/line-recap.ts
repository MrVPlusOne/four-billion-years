// The earlier films, revisited at the scale of a single gesture each.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { LESION } from "../../sims/tissue-patch";
import { bacterium } from "../cells";
import { child } from "../development/ending-child";
import { lake, seated } from "../dimensions/ending-art";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, wash } from "../kit";
import { membrane, oxygen } from "../membrane";
import { chain, dna, ribosome } from "../molecules";
import { molecules, water } from "../replicators/finale-art";
import { part, pool, wet } from "../replicators/soup-art";
import { PALE, bud, cells, type Cell, type Waist } from "../replicators/three-art";
import { card, portrait } from "../shuffle/hidden-art";
import { embrace, sea } from "../symbiosis/swallow-art";
import { dissolve } from "../traitors/ending-tools";
import { cell, ordinary, sites } from "../traitors/neighbours-art";
import { cleavage, ovum } from "../traitors/siblings-art";
import type { Score, View } from "./line";

const { sin, cos, PI } = Math;
const gold = mix(C.energy, C.paper, .33);

export function procession(c: Pen, t: number, p: Score, v: View) {
  const dark = 1 - ease(t, p.back, 1.24);
  if (!dark) return;
  // Each specimen carries its own paint out of sight. Washing away a
  // complete drawing avoids showing the insides of its overlapping parts.
  function visit(alpha: number, draw: (q: Pen) => void) {
    dissolve(c, alpha * dark, q => camera(q, v.x, v.y, v.zoom, () => draw(q)));
  }
  const depth = ease(t, p.skin - .4, .96);
  if (depth < 1) camera(c, v.x, v.y, v.zoom, () => {
    c.translate(68, 255);
    pool(c);
    const rand = brushRandom(637);
    for (let i = 0; i < 92; i++) {
      const x = rand() * 670 - 335 + 6 * sin(t * .94 + i), y = rand() * 460 - 230 + 4 * cos(t * 1.4 + i);
      const r = 1.8 + 2 * rand();
      if (wet(x, y, .94)) faded(c, .41 * ease(Math.hypot(x + 68, y), 100, 35), () => part(c, x, y, r));
    }
  });
  const birth = Math.max(p.child, p.egg + 1.6);
  const adult = Math.max(p.grow, birth + 1.59);
  const tissue = Math.max(p.stray, adult + 1.67);
  dissolve(c, depth * (1 - ease(t, tissue, .68)), q => sea(q, t, 0));
  visit(1 - ease(t, p.letters, .54), q => origins(q, t, p));
  visit(during(t, p.letters, p.read + .51, .44), q => letters(q, t, p));
  visit(during(t, p.read, p.host + .4, .41), q => build(q, t, p, v));
  visit(during(t, p.host, p.parents + .22, .42), q => meeting(q, t, p));
  visit(during(t, p.parents, p.egg + .36, .4), q => shuffle(q, t, p));
  dissolve(c, during(t, p.egg, birth + .36, .36), q => {
    cleavage(q, t, 480, 264, 406, 2 * clamp((t - p.egg - .22) / (birth - p.egg - .45)));
  });
  dissolve(c, during(t, birth, adult + .39, .38), q => {
    camera(q, 455 + clamp((v.x - 2600) * .23, -73, 73), 262, 1.12, () => child(q, t - birth));
  });
  dissolve(c, during(t, adult, tissue + .48, .44), q => breathing(q, t, p, v, adult));
  visit(ease(t, tissue, .46), q => held(q, t, p, v));
}

function origins(c: Pen, t: number, p: Score) {
  const shut = ease(t, p.skin, p.battery - p.skin + .08);
  const charge = ease(t, p.battery, .87);
  c.save();
  c.translate(82, 255);
  const first = 1 - ease(t, p.start, p.copy - p.start);
  const a: Cell = { x: -82, y: -4, r: 37 + first * 41, colour: PALE() };
  const family = [a], necks: Waist[] = [];
  const match = (parent: number, x: number, y: number, k: number, colour: string) => {
    if (!k || !family[parent]) return;
    const { child, waist } = bud(family[parent], x, y, colour, k, 37);
    family.push(child);
    necks.push(waist);
  };
  const blue = PALE();
  match(0, 0, 9, ease(t, p.copy, 1.05), blue);
  match(1, 83, -14, ease(t, p.mistake, .83), C.energy);
  const n = clamp((t - p.spread) / (p.skin - p.spread));
  if (n > 0) {
    match(2, 39, -84, ease(n, 0, .45), C.energy);
    match(1, -44, 82, ease(n, .04, .52), blue);
    match(2, 90, 73, ease(n, .47, .44), C.energy);
    match(3, -52, -84, ease(n, .54, .45), C.energy);
  }
  for (const [i, dot] of family.entries()) {
    dot.x += 2.6 * sin(t * 2.7 + i * 5);
    dot.y += 2.6 * cos(t * 1.9 + i * 3) + charge * 9;
  }
  faded(c, 1 - charge * .57, () => cells(c, family, necks));
  c.restore();
  if (t < p.skin) return;

  // The last two ends meet at the crown, where the lamp lights up.
  const r = 170, thick = 42, arc = r * PI;
  const fraction = .63 + shut * .37;
  const along = (s: number) => {
    const a = s * fraction / r, nx = sin(a), ny = -cos(a);
    return { x: 82 + nx * r / fraction, y: 255 + ny * r / fraction, nx, ny };
  };
  // Before the seam closes the two ends are at equal angles from the crown.
  const wrap = (s: number) => along(s + arc / fraction - arc);
  faded(c, ease(t, p.skin, .35), () => membrane(c, { x0: 0, x1: 2 * arc, thick, t, along: wrap }));
  faded(c, ease(t, p.battery, .38), () => {
    c.translate(82, 94);
    const wire = "M-51 7V-11H-16M51 7V-11H16";
    line(c, wire, C.ink, 7);
    line(c, wire, gold, 3);
    const bulb = "M-16 -4V-21C-16 -30 -36 -39 -36 -58A36 36 0 1 1 36 -58C36 -38 16 -30 16 -21V-4Z";
    fill(c, bulb, mix(C.water, gold, charge));
    line(c, bulb, C.ink, 2.7);
    line(c, "M-14 -12H14M-14 -6H14M-14 0H14", C.machine, 5);
    line(c, "M-7 -18L-14 -61L-5 -54L2 -64L12 -54L8 -18", C.proton, 3.5);
    faded(c, charge, () => {
      bloom(c, 0, -58, 78, 69, C.energy, .46, 57);
      for (let i = -3; i <= 3; i++) {
        c.save(); c.translate(0, -58); c.rotate(i * .56);
        line(c, "M0 -45V-62", C.energy, 4);
        c.restore();
      }
    });
  });
}

function letters(c: Pen, t: number, p: Score) {
  const seq = "ATGGCTTACTTTGAG";
  const lit = 14 * clamp((t - p.letters) / (p.read - p.letters));
  dna(c, u => [190 + u * 644, height(190 + u * 644)], {
    seq, t, strands: [C.water, C.water],
    mark: i => ({ highlight: clamp(2.8 - Math.abs(i - lit)) }),
  });
}

function build(c: Pen, t: number, p: Score, v: View) {
  const shift = ease(t, p.build, Math.max(.83, p.host - p.build - .27));
  // The first five codons match the DNA above. Two more residues
  // emerge as the message advances through the ribosome.
  ribosome(c, v.x + 70 + 40 * shift, 376, 306, {
    seq: "AUGGCUUACUUUGAGCAUCUGUAA", codon: 4 + shift * 2, t,
    mark: i => ({ highlight: clamp(2.4 - Math.abs(i - 13 - 6 * shift)) }),
    inside(q, { tunnel, pitch }) {
      const [x, y] = tunnel(1);
      const points = Array.from({ length: 7 }, (_, i): readonly [number, number] => {
        const k = i - 2 - 2 * shift;
        return k > 0 ? tunnel(clamp(1 - k * .29)) : [x + k * 34, y + 15 * k + 2.8 * k * k + 19 * sin(k * .8)];
      });
      chain(q, points, pitch * .63, { seq: "MAYFEHL", t });
    },
  });
}

function meeting(c: Pen, t: number, p: Score) {
  const take = ease(t, Math.max(p.swallow, p.host + .62), Math.max(.92, p.stay - Math.max(p.swallow, p.host + .62)));
  const rest = ease(t, Math.max(p.stay, p.host + 1.47), .65);
  c.save();
  c.translate(1351, 273 + 5 * sin(t));
  c.rotate(-.13 + .03 * sin(.62 * t));
  c.scale(.97, .97);
  embrace(c, t, ease(take, 0, .72), ease(take, .56, .44), rest, .28);
  faded(c, rest, () => bloom(c, 205, 0, 147, 91, C.energy, .49, 23));
  bacterium(c, 348 - 101 * ease(take, 0, .65) - 42 * rest, 3 * sin(t * 1.2), 168, {
    t, angle: -.34 + .34 * take, width: 82, glow: gold, light: .24 + .76 * rest,
  });
  c.restore();
}

function shuffle(c: Pen, t: number, p: Score) {
  for (const s of [-1, 1]) dressed(c, 1981 + 197 * s, 49, 129, s > 0);
  // The same gene card, on a second paper for the other parent. The
  // narrow visible side of each one keeps its colour when they interleave.
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
    const u = (i - 2.5) / 2.5;
    const k = ease(t, p.shuffle + .025 * i, clamp(p.egg - p.shuffle - .56, .61, 1));
    const x = lerp(1981 + 197 * side + 82 * u, 2070 + 190 * u + 20 * side, k);
    const y = 292 + 39 * u * u + 9 * side - 32 * side * sin(k * PI);
    const print = cached("deck" + side, () => plate(180, 246, q => {
      card(q, 90, 123, 176, false);
      if (side > 0) {
        q.globalCompositeOperation = "source-atop";
        const panel = new Path2D();
        panel.roundRect(16, 17, 148, 212, 9);
        fill(q, panel, wash(C.membrane, .48));
      }
    }));
    c.save();
    c.translate(x, y);
    c.rotate(.48 * u + .12 * side * (1 - k));
    c.drawImage(print, -79, -108, 158, 216);
    c.restore();
  }
}

function breathing(c: Pen, t: number, p: Score, v: View, adult: number) {
  // Mirror the landscape with the sitter so the sunset still lights her face.
  c.save(); c.translate(960, 0); c.scale(-1, 1);
  lake(c, t, clamp((v.x - 3050) * .11, -41, 41));
  const inhale = Math.max(p.breath, adult + .18);
  camera(c, 514, 321, 1.18, () => {
    seated(c, t);
    for (let i = 0; i < 5; i++) {
      const k = clamp((t - inhale - .09 * i) / 1.17);
      faded(c, clamp(6 * k) * clamp(7 * (1 - k)), () => oxygen(c, lerp(284, 537, k), 258 + (1 - k) * 52 * sin(i + k * 4),
        10 - k * 5, { angle: t + i }));
    }
  });
  c.restore();
}

function held(c: Pen, t: number, p: Score, v: View) {
  // One cell pushes its neighbours outwards. When they fill the room
  // around it, follow a single healthy neighbour back to the egg.
  const push = ease(t, Math.max(p.alone, p.stray + .88), .82) * (1 - ease(t, p.held, .72));
  const pick = ease(t, p.pick, .84);
  const pitch = 138 + push * 16;
  for (const { i, x, y, d } of sites) {
    const u = 3590 + x * pitch;
    if (Math.abs(u - v.x) > 600 || Math.abs(y) > 2.7 || !d) continue;
    const chosen = x === 1 && !y;
    faded(c, chosen ? 1 : 1 - pick * .87, () => cell(c, u, 275 + y * pitch, pitch, ordinary, i, t));
  }
  const centre = sites.find(s => s.d === 0)!;
  faded(c, 1 - .88 * pick, () => {
    cell(c, 3590, 275, pitch + 39 * push, LESION, centre.i, t);
    faded(c, .78 * ease(t, p.held + .35, .7), () => cell(c, 3590, 275, pitch, ordinary, centre.i, t));
  });
  faded(c, during(t, p.held - .45, p.held + 1.24, .36), () => {
    c.translate(3590, 275);
    for (let i = 0; i < 6; i++) {
      c.rotate(PI / 3);
      const d = `M${137 + 16 * push} 0h-48m14 -10l-14 10 14 10`;
      line(c, d, C.paper, 8); line(c, d, C.ok, 4);
    }
  });
}

// Paint within the original portrait silhouettes. The hair still lies
// over the collar of the coat, with the scarf tucked under it.
function dressed(c: Pen, x: number, top: number, size: number, short: boolean) {
  const tile = cached(short ? "shirt" : "scarf", () => plate(400, 400, q => {
    portrait(q, short ? "short" : "long", 200, 0, 400);
    q.globalCompositeOperation = "source-atop";
    const blue = mix(C.membrane, C.reporterA, .14);
    const shirt = short ? "M0 193L133 195Q201 222 261 196L400 200V410H0Z"
      : "M0 169L126 166Q181 185 224 252L331 216L410 244V410H0Z";
    fill(q, shirt, wash(short ? blue : mix(C.ok, C.ink, .36), .85));
    if (short) {
      fill(q, "M146 192L168 228H232L264 188Q214 223 146 192Z", blue);
      line(q, "M144 191Q200 231 264 193M154 211Q196 241 250 212M59 231Q113 248 106 379M328 229Q298 263 298 364M97 263Q213 295 300 263", wash(C.paper, .68), 2.1);
    } else {
      const scarf = "M111 152Q141 190 192 188Q211 226 265 242Q210 240 156 214L132 350L97 338L136 204Q116 202 96 184Z";
      fill(q, scarf, C.selfish); line(q, scarf, C.ink, 2);
      line(q, "M102 173Q144 209 182 208M127 253L109 331M113 321L134 327", gold, 2.4);
      line(q, "M34 201Q61 234 65 345M353 241Q301 279 295 345M148 263L289 276", wash(C.paper, .71), 2.4);
    }
  }));
  c.drawImage(tile, x - size / 2, top, size, size);
}

export function memories(c: Pen, t: number, p: Score, v: View) {
  const dx = (x: number) => 480 + (x - v.x) * .42;
  dissolve(c, during(t, p.one, p.pair + .16, .48), q => ovum(q, t, dx(3080), 236, 384, true));
  dissolve(c, during(t, p.pair, p.shore + .24, .52), q => {
    q.drawImage(cached("backlight", () => plate(950, 510, q => {
      q.filter = `blur(${18 * q.getTransform().a}px)`;
      bloom(q, 471, 248, 313, 157, C.membrane, .52, 13);
      bloom(q, 456, 178, 274, 111, C.water, .49, 38);
      bloom(q, 503, 196, 242, 57, C.energy, .41, 12);
      q.filter = "none";
      for (let i = 0; i < 17; i++) bloom(q, 187 + i * 31, 200 + 41 * sin(i * 4), 133, 8 + i, C.paper, .061, i + 1);
    })), dx(2580) - 475, 17, 950, 510);
    dressed(q, dx(2580) - 169, 78, 413, false);
    dressed(q, dx(2580) + 164, 72, 421, true);
  });
  dissolve(c, during(t, p.shore, p.soup + .38, .52), q => shoal(q, t, clamp((t - p.shore - .22) / Math.max(1.45, p.soup - p.shore - .18))));
  dissolve(c, .84 * during(t, p.soup, p.line + .46, .55), q => {
    water(q, t);
    molecules(q, t);
  });
}

// A soft bend between two level tangents. The letters are set directly
// along this curve, as is the point of light that moves between them.
const bends: [number, number][] = [
  [-300, 322], [0, 251], [83, 264], [165, 241], [328, 207], [826, 360], [974, 359],
  [1382, 207], [1560, 256], [1950, 358], [2350, 308], [2680, 404],
  [3140, 300], [3590, 281], [3728, 275], [4210, 157],
];
export function height(x: number) {
  for (let i = 1; i < bends.length; i++) {
    const [a, y] = bends[i - 1], [b, z] = bends[i];
    if (x >= b) continue;
    const k = clamp((x - a) / (b - a));
    return lerp(y, z, k * k * (3 - 2 * k));
  }
  return bends[bends.length - 1][1];
}

// A glimpse of a lobe-finned fish in the shallows. Head, underjaw and
// pectoral fin after Ryan Schwark's CC0 photograph of the Harvard Museum
// Tiktaalik model (crop 1230 × 570 at 55,390 in the 1920-wide print).
function fish(finOnly: boolean) {
  return plate(930, 406, c => {
    c.scale(.66, .66);
    const sienna = mix(C.energy, C.selfish, .48);
    const sand = mix(C.energy, C.paper, .31);
    const jade = mix(C.ok, C.machine, .45);
    const iris = mix(C.energy, C.paper, .43);
    const dark = mix(sienna, C.ink, .68);
    const rand = brushRandom(715);
    if (finOnly) {
      const fin = new Path2D(`M432 414Q702 429 756 438Q773 442 791 488Q816 551 898 522
        C944 506 1007 450 988 440L917 438L855 445L746 378L691 338Z`);
      fill(c, fin, dark);
      c.save();
      c.clip(fin);
      bloom(c, 912, 497, 122, 68, sand, .83, 1);
      bloom(c, 833, 432, 74, 32, sienna, .73, 3);
      for (let i = 0; i < 24; i++) {
        const s = 3.7 * i;
        line(c, `M${787 + s * 1.2} ${422 + .4 * s}Q${810 + s} ${542 - s} 999 ${488 - s}`, wash(dark, .71), 1.7);
      }
      grain(c, fin, .53);
      c.restore();
      line(c, fin, C.ink, 4);
      return;
    }
    const body = new Path2D(`M48 354Q28 333 83 288L159 244C232 165 278 144 348 125
      Q385 103 476 111C561 107 690 35 792 37Q948 13 1145 64L1499 97V242
      C1312 259 1027 257 932 293Q829 344 706 368C594 508 316 437 223 456
      Q137 460 104 420Q51 387 48 354Z`);
    fill(c, body, mix(sienna, jade, .68));
    c.save();
    c.clip(body);
    bloom(c, 370, 287, 347, 163, sienna, .6, 17);
    bloom(c, 717, 335, 439, 170, dark, .86, 32);
    bloom(c, 316, 159, 113, 59, sand, .49, 38);
    bloom(c, 833, 69, 220, 67, C.water, .31, 47);
    const jaw = "M44 351Q169 417 294 403C379 386 565 348 681 314";
    fill(c, jaw + "Q647 426 201 439L77 419Z", wash(C.ink, .66));
    fill(c, "M55 385Q179 496 595 385Q523 453 241 472L87 446Z", wash(sand, .57));
    fill(c, "M337 130Q403 156 536 223Q383 202 268 291L102 277Z", wash(jade, .61));
    fill(c, "M563 139C803 211 760 343 654 391Q821 345 798 214Z", wash(C.ink, .48));
    line(c, "M158 256Q267 148 370 129M60 305Q169 265 233 247M428 109Q792 170 705 333", wash(sand, .64), 6);
    line(c, "M362 134Q429 207 537 276M531 186Q570 168 625 201M515 180Q569 136 662 208", wash(C.ink, .5), 3);
    for (let i = 0; i < 45; i++) {
      const x = 520 + 17 * i;
      line(c, `M${x} 33q42 67 41 129t31 166`, wash(C.ink, .18 + rand() * .23), 2.8);
    }
    for (let i = 0; i < 1260; i++) {
      const x = 1190 * rand(), y = 451 * rand();
      dot(c, x, y, .83 + rand() ** 4 * 9, wash(i % 3 ? dark : sand, .12 + .31 * rand()));
    }
    line(c, jaw, C.ink, 5);
    line(c, "M65 353Q168 386 226 392M299 400Q436 358 666 314", wash(sand, .74), 6);
    line(c, "M218 376L270 362M300 151L329 141", dark, 7);
    grain(c, body, .51);
    line(c, "M71 304Q251 151 354 133Q390 114 497 111Q671 57 788 39", wash(C.water, .76), 4);
    c.restore();
    line(c, body, C.ink, 4);
    fill(c, "M381 163C393 132 457 163 451 190Q412 230 381 163", dark);
    dot(c, 412, 176, 21, iris);
    dot(c, 408, 171, 14, C.ink);
    dot(c, 408, 169, 4, C.paper);
    line(c, "M379 166Q393 149 425 156L477 176", sand, 4.6);
  });
}

function shoal(c: Pen, t: number, step: number) {
  const press = .5 - .5 * cos(step * PI);
  const j = -14 * press;
  c.drawImage(cached("shoal", () => plate(960, 540, q => {
    q.drawImage(ground("night"), 0, 0, 960, 540);
    bloom(q, 616, 239, 512, 222, gold, .42, 18);
    bloom(q, 216, 311, 548, 252, C.reporterA, .41, 39);
    bloom(q, 575, 424, 679, 144, C.membrane, .34, 21);
    const bank = new Path2D("M213 558Q529 441 681 394C774 346 846 338 960 157V580Z");
    fill(q, bank, mix(C.energy, C.ink, .46));
    q.save(); q.clip(bank);
    bloom(q, 752, 386, 189, 87, gold, .6, 844);
    bloom(q, 948, 503, 267, 158, C.ink, .62, 63);
    const rand = brushRandom(914);
    for (let i = 0; i < 630; i++) {
      const x = 341 + 630 * rand(), y = 190 + 360 * rand();
      const r = .35 + 2 * rand() + 12 * rand() ** 9;
      line(q, `M${x} ${y}l${r} ${-.7 * r}`, wash(C.ink, .47), r * 1.1);
      line(q, `M${x} ${y - .48 * r}l${r} ${-.7 * r}`, wash(gold, .58), r * .39);
    }
    grain(q, bank, .61);
    q.restore();
  })), 0, 0, 960, 540);
  c.save();
  const head = 701 + 214 * press;
  c.translate(head, 79 + j);
  c.scale(-.99, .99);
  c.translate(530, 166);
  c.rotate(.08 + .23 * press);
  c.translate(-530, -166);
  const fin = cached("shore fin", () => fish(true));
  function push(x: number, y: number, k: number) {
    c.save();
    c.translate(x, y);
    c.rotate(.7 - .81 * k);
    c.translate(-419, -246);
    c.drawImage(fin, 0, 0, 930, 406);
    c.restore();
  }
  push(311, 250, ease(step, 0, .78));
  c.drawImage(cached("shore fish", () => fish(false)), 0, 0, 930, 406);
  push(419, 246, ease(step, .14, .86));
  c.restore();
  // The lobe of the fin is just below the surface. Ripples catch at
  // the brow and the jaw as the water shallows towards the sand.
  const tint = c.createLinearGradient(0, 215, 812, 265);
  const deep = mix(C.ink, C.membrane, .34);
  tint.addColorStop(0, wash(deep, .67));
  tint.addColorStop(.46, wash(deep, .32));
  tint.addColorStop(1, wash(deep, 0));
  c.fillStyle = tint;
  c.fillRect(0, 0, 960, 540);
  const waterline = new Path2D("M0 294Q214 248 482 284Q653 302 764 244Q622 445 97 542H0Z");
  fill(c, waterline, wash(C.membrane, .28));
  line(c, "M0 294Q214 248 482 284Q653 302 764 244", wash(C.water, .82), 2.4);
  for (let i = 0; i < 19; i++) {
    const u = clamp((step - .22 - i * .013) * 1.9);
    dot(c, head - 286 - 114 * u + 42 * sin(i), 289 - (24 + 53 * cos(i) ** 2) * sin(PI * u),
      3.4 * sin(PI * u), C.water);
  }
  const r = brushRandom(52);
  for (let i = 0; i < 216; i++) {
    const x = r() * 967, y = 32 + 523 * r() + 4 * sin(t + x);
    const u = x + 7 * sin(t * 1.6 + i);
    const w = 7 + r() * 86, alpha = .11 + .32 * r();
    if (x + w > 905 - .64 * y || x > head - 468 && y > 106 && y < 378) continue;
    line(c, `M${u} ${y}q${w * .45} ${4 * cos(i + t)} ${w} -1`, wash(i % 3 ? C.water : gold, alpha), 1.6);
  }
  for (let i = 0; i < 3; i++) {
    const a = (t * .4 + i / 3) % 1;
    const lip = new Path2D();
    lip.ellipse(head - 253, 301 + j, 223 + 63 * a, 65 + 42 * a, -.06, -.44 + a * .53, 1.84 - .31 * a);
    line(c, lip, wash(C.water, .47 * sin(a * PI)), .9 + 1.5 * a);
  }
}
