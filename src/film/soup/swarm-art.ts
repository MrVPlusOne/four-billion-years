// What the inside of a cell is painted with: proteins of many builds at three
// depths, water, sheets of lipid, and the machines seen at work among them.
import { bloom, brushRandom, disc, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";

type Spot = [number, number];

/** A cheap repeatable fraction for any whole number. */
export function chance(n: number) {
  n = Math.imul(n ^ n >>> 15 ^ 0x5bd1e995, 0x2c1b3c6d);
  n = Math.imul(n ^ n >>> 12, 0x297a2d39);
  return ((n ^ n >>> 15) >>> 0) / 4294967296;
}

// ---------- proteins ----------

const SLATE = C.machine, GREEN = mix(mix(C.ok, C.machine, .22), C.paper, .12), OCHRE = mix(mix(C.energy, C.machine, .3), C.paper, .1), BLUE = mix(mix(C.membrane, C.machine, .25), C.paper, .14);

interface Build {
  /** Subunits as [x, y, radius], painted in this order. */
  parts: [number, number, number][];
  /** How far it keeps others away. */
  reach: number;
  ink: string;
  /** How common it is. */
  share: number;
}
const around = (n: number, far: number, r: number, turn = 0) => Array.from({ length: n }, (_, i): [number, number, number] => {
  const a = turn + i * 2 * Math.PI / n;
  return [Math.cos(a) * far, Math.sin(a) * far, r];
});
/** Twelve units to a nanometre, so most of these are two to seven nanometres wide. */
export const BUILDS: Build[] = [
  { parts: [[0, 0, 13]], reach: 14, ink: BLUE, share: 7 },
  { parts: [[0, 0, 15]], reach: 16, ink: OCHRE, share: 6 },
  { parts: [[-5, 0, 13], [9, 3, 10]], reach: 18, ink: SLATE, share: 7 },
  { parts: [[0, 0, 24]], reach: 25, ink: GREEN, share: 5 },
  { parts: [[-15, 4, 19], [15, -4, 20]], reach: 32, ink: BLUE, share: 5 },
  { parts: [[-13, 6, 20], [14, 9, 16], [3, -14, 17]], reach: 32, ink: SLATE, share: 6 },
  { parts: around(4, 20, 17, .78), reach: 37, ink: OCHRE, share: 4 },
  { parts: around(6, 27, 15), reach: 42, ink: GREEN, share: 3 },
  { parts: around(7, 34, 17), reach: 51, ink: SLATE, share: 1.6 },
  { parts: [[-34, 9, 12], [-19, 2, 13], [-3, -3, 13], [13, -1, 13], [29, 7, 12]], reach: 37, ink: BLUE, share: 3 },
  { parts: [[-24, 12, 14], [-15, -9, 15], [5, -17, 14], [22, -6, 14]], reach: 33, ink: GREEN, share: 4 },
  { parts: [[-32, -11, 14], [-32, 11, 14], [-11, -16, 14], [-11, 5, 14], [10, -11, 14], [10, 11, 14], [31, -5, 14], [31, 16, 13]], reach: 41, ink: OCHRE, share: 1.8 },
  { parts: [[-6, -17, 8], [-6, -4, 8], [-4, 9, 8], [8, 13, 8]], reach: 20, ink: mix(SLATE, C.ink, .15), share: 4 },
  // A ribosome, with its two unequal halves.
  { parts: [[-6, 22, 42], [-34, 6, 26], [30, 8, 28], [4, 2, 30], [-20, -34, 24], [6, -40, 25], [27, -30, 19]], reach: 72, ink: mix(SLATE, BLUE, .5), share: .9 },
];

/** The one the voice picks. */
export const CHOSEN: [number, number, number][] = [[-15, 8, 21], [15, 11, 18], [3, -15, 20]];

/** One subunit: a lumpy face with an ink edge. */
function subunit(c: Pen, x: number, y: number, r: number, ink: string, edge: string, seed: number, style: "sharp" | "far" | "near", scale = 1) {
  const rand = brushRandom(seed);
  for (let i = 0; i < 5; i++) rand();
  const lumps: [number, number, number][] = [[x, y, r * .8]];
  const n = Math.max(7, Math.round(r * .62));
  for (let i = 0; i < n; i++) {
    const a = (i + .5 * rand()) * 2 * Math.PI / n, s = r * (.23 + .1 * rand());
    lumps.push([x + Math.cos(a) * (r - s), y + Math.sin(a) * (r - s), s]);
  }
  const shape = new Path2D();
  for (const [u, v, s] of lumps) {
    shape.moveTo(u + s, v);
    shape.arc(u, v, s, 0, 7);
  }
  line(c, shape, edge, (style === "sharp" ? 2.3 : 1.5) / scale);
  fill(c, shape, mix(ink, C.paper, .2));
  c.save();
  c.clip(shape);
  bloom(c, x + r * .3, y + r * .55, r * .95, r * .62, mix(ink, C.ink, .42), .5, seed % 91 + 1);
  bloom(c, x - r * .3, y - r * .4, r * .66, r * .5, C.paper, .42, seed % 67 + 2);
  if (style !== "far") {
    // The chain's folds: short arcs, each on the shaded side of a bump.
    const folds = new Path2D();
    for (let i = 0; i < r * .75; i++) {
      const a = 7 * rand(), d = r * .72 * Math.sqrt(rand()), s = r * (.15 + .1 * rand());
      const u = x + Math.cos(a) * d, v = y + Math.sin(a) * d, b = -.5 + rand() * .5;
      folds.moveTo(u + s * Math.cos(b), v + s * Math.sin(b));
      folds.arc(u, v, s, b, b + 1.7 + rand());
    }
    line(c, folds, wash(edge, .55), .8 / scale ** .5);
  }
  c.restore();
  grain(c, shape, style === "sharp" ? .55 : .3);
}

/** Room for the largest build, across. */
const TILE = 190;
/** What distance does to a colour. */
const FOG = "#b4d0da";
export function protein(c: Pen, kind: number, style: "sharp" | "far" | "near" = "sharp") {
  const { parts, ink, reach } = BUILDS[kind], size = Math.min(TILE, 2 * reach + 26);
  const tile = cached(`protein-${style}-${kind}`, () => {
    const body = style === "sharp" ? ink : style === "far" ? mix(ink, FOG, .66) : mix(ink, C.ink, .34);
    const paint = (c: Pen) => {
      c.translate(size / 2, size / 2);
      parts.forEach(([x, y, r], i) => subunit(c, x, y, r, mix(body, i % 2 ? C.ink : C.paper, .05 + .03 * (i % 3)), mix(body, C.ink, style === "far" ? .3 : .68), 31 * kind + 7 * i + 3, style));
    };
    return plate(size, size, paint);
  });
  c.drawImage(tile, -size / 2, -size / 2, size, size);
}

/** The chosen protein, painted large enough to be looked at closely. */
export function chosen(c: Pen) {
  const k = 4, tile = cached("chosen", () => plate(90 * k, 90 * k, c => {
    c.scale(k, k);
    c.translate(45, 45);
    const ink = mix(C.energy, C.ink, .1);
    CHOSEN.forEach(([x, y, r], i) => subunit(c, x, y, r, mix(ink, i % 2 ? C.ink : C.paper, .06), mix(ink, C.ink, .72), 60 + 7 * i, "sharp", 2.2));
  }));
  c.drawImage(tile, -45, -45, 90, 90);
}
/** How far its surface is from its middle in direction `a`. */
export function surface(a: number) {
  let far = 0;
  for (const [x, y, r] of CHOSEN) {
    const along = x * Math.cos(a) + y * Math.sin(a), off = x * Math.sin(a) - y * Math.cos(a);
    if (Math.abs(off) < r) far = Math.max(far, along + Math.sqrt(r * r - off * off));
  }
  return far;
}

// ---------- water ----------

/** One water molecule: an oxygen and its two hydrogens. The plate is twice its radius `r` across. */
export function water(c: Pen, x: number, y: number, r: number, turn: number) {
  const tile = cached("water", () => plate(64, 64, c => {
    const edge = mix(C.membrane, C.ink, .5), blue = mix(C.membrane, C.paper, .5);
    for (const s of [-1, 1]) {
      dot(c, 32 + s * 15, 21, 9.5, C.paper);
      c.strokeStyle = edge;
      c.lineWidth = 2;
      c.stroke();
    }
    const body = new Path2D();
    body.arc(32, 35, 17, 0, 7);
    fill(c, body, blue);
    c.save();
    c.clip(body);
    bloom(c, 35, 45, 17, 10, C.membrane, .45, 8);
    c.restore();
    grain(c, body, .4);
    line(c, body, edge, 2);
  }));
  const a = Math.cos(turn) * r / 32, b = Math.sin(turn) * r / 32;
  c.save();
  c.transform(a, b, -b, a, x, y);
  c.drawImage(tile, -32, -33, 64, 64);
  c.restore();
}

/** A hit: a burst of ink thrown off a surface that faces `a`. */
export function hit(c: Pen, x: number, y: number, a: number, size: number, k: number) {
  const p = new Path2D(), from = size * (.2 + .7 * k), thick = size * .13 * (1 - .6 * k);
  for (const [s, long] of [[-1.25, .7], [-.62, .95], [0, 1.25], [.62, .95], [1.25, .7]]) {
    const u = Math.cos(a + s), v = Math.sin(a + s), to = from + size * long * (1 - .5 * k);
    p.moveTo(x + u * from - v * thick, y + v * from + u * thick);
    p.lineTo(x + u * to, y + v * to);
    p.lineTo(x + u * from + v * thick, y + v * from - u * thick);
    p.closePath();
  }
  faded(c, 1 - k ** 3, () => fill(c, p, C.ink));
}

// ---------- lipids ----------

/** A two-layered sheet. `along(i)` gives lipid i's place in the middle of the sheet and the direction across it. */
export function sheet(c: Pen, n: number, along: (i: number) => [x: number, y: number, nx: number, ny: number], t: number, half = 23) {
  const tails = new Path2D(), heads: Spot[] = [];
  for (let i = 0; i < n; i++) {
    const [x, y, nx, ny] = along(i);
    for (const s of [-1, 1]) {
      const sway = 1.5 * Math.sin(5.1 * t + 1.9 * i + s), out = half + 1.4 * Math.sin(3.7 * t + 2.3 * i * s), u = x + nx * s * out, v = y + ny * s * out;
      for (const leg of [-1.7, 1.7]) {
        tails.moveTo(u - ny * leg * .5, v + nx * leg * .5);
        tails.quadraticCurveTo(x + nx * s * half * .5 - ny * (leg + sway), y + ny * s * half * .5 + nx * (leg + sway), x + nx * s * 2 - ny * leg, y + ny * s * 2 + nx * leg);
      }
      heads.push([u, v]);
    }
  }
  line(c, tails, mix(C.oil, C.ink, .45), 2.6);
  line(c, tails, mix(C.oil, C.paper, .3), 1.5);
  const head = cached("head", () => disc(mix(C.membrane, C.paper, .22)));
  for (const [u, v] of heads) c.drawImage(head, u - 5.4, v - 5.4, 10.8, 10.8);
}

// ---------- the machines ----------

export const SITE = 34;
/** A strip of the track, `n` sites long from the origin to the right. */
export function track(c: Pen, n: number) {
  const tile = cached("tubulin", () => plate(SITE, 54, c => {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 2; i++) {
      const p = new Path2D(), x = i * 17 + 8.5, y = 10 + row * 17;
      p.ellipse(x, y, 8.4, 8.6, 0, 0, 7);
      const ink = mix(i ? GREEN : mix(GREEN, C.ink, .22), C.paper, .26);
      fill(c, p, ink);
      c.save();
      c.clip(p);
      bloom(c, x + 1, y + 6, 9, 5, mix(ink, C.ink, .5), .5, 4 + row + i);
      c.restore();
      grain(c, p, .5);
      line(c, p, mix(GREEN, C.ink, .62), 1.4);
    }
  }));
  for (let i = 0; i < n; i++) c.drawImage(tile, i * SITE, 0, SITE, 54);
}

const BAG = 74;
/** A bag of cargo with a wall of its own, centred on the origin. */
function bag(c: Pen) {
  const size = 2 * BAG + 16;
  c.drawImage(cached("bag", () => plate(size, size, c => {
    c.translate(size / 2, size / 2);
    const inside = new Path2D();
    inside.arc(0, 0, BAG, 0, 7);
    fill(c, inside, mix(C.membrane, C.paper, .8));
    c.save();
    c.clip(inside);
    bloom(c, 18, 38, 70, 40, C.membrane, .2, 6);
    c.restore();
    const rand = brushRandom(19), cargo: [number, number, number][] = [];
    for (let i = 0; i < 900 && cargo.length < 34; i++) {
      const a = 7 * rand(), d = (BAG - 20) * Math.sqrt(rand()), r = 7 + 3 * rand(), x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (cargo.every(([u, v, s]) => Math.hypot(u - x, v - y) > r + s + 1)) cargo.push([x, y, r]);
    }
    cargo.forEach(([x, y, r], i) => subunit(c, x, y, r, OCHRE, mix(OCHRE, C.ink, .68), 40 + 3 * i, "sharp"));
    grain(c, inside, .2);
    for (const [r, s] of [[BAG - 9, 5], [BAG, 5.6]]) {
      const n = Math.round(2 * Math.PI * r / 9.6);
      for (let i = 0; i < n; i++) {
        const a = i * 2 * Math.PI / n;
        c.drawImage(disc(mix(C.membrane, C.paper, .22)), Math.cos(a) * r - s, Math.sin(a) * r - s, 2 * s, 2 * s);
      }
    }
  })), -size / 2, -size / 2, size, size);
}

/** A walking motor whose feet stand on y = 0. `steps` counts the steps it has taken. */
export function walker(c: Pen, steps: number, t: number) {
  const n = Math.floor(steps), k = clamp((steps - n) / .62), swing = k * k * (3 - 2 * k);
  // One foot stays while the other swings past it to the next free place.
  const planted = n * SITE + SITE / 2, moving = planted - SITE + 2 * SITE * swing, lift = 27 * Math.sin(Math.PI * swing);
  const hip: Spot = [(planted + moving) / 2 + 4, -62], sway = 5 * Math.sin(2.6 * t) + 2 * Math.sin(7.3 * t);
  const top: Spot = [hip[0] - 7 + sway * .5, -104], ink = mix(C.machine, C.ink, .68);
  const foot = (x: number, y: number, near: boolean) => {
    const neck = `M${x} ${y - 24}Q${x + (near ? 7 : -5)} ${y - 46} ${hip[0]} ${hip[1]}`;
    line(c, neck, ink, 11);
    line(c, neck, mix(C.machine, C.paper, near ? .05 : .4), 7);
    c.save();
    c.translate(x, y - 19);
    const size = 66;
    c.drawImage(cached(`foot-${near}`, () => plate(size, size, c => {
      const body = near ? mix(C.machine, C.ink, .12) : mix(C.machine, C.paper, .3);
      c.translate(size / 2, size / 2);
      subunit(c, 11, -5, 14, body, ink, 9, "sharp");
      subunit(c, -4, 0, 20, body, ink, 14, "sharp");
    })), -size / 2, -size / 2, size, size);
    c.restore();
  };
  c.save();
  c.translate(top[0], top[1] - BAG + 8);
  c.rotate(.05 * Math.sin(2.1 * t));
  bag(c);
  c.restore();
  const odd = n % 2 === 0;
  if (odd) foot(planted, 0, false);
  else foot(moving, -lift, false);
  // Two strands wound around each other.
  for (const s of [1, -1]) {
    const rope = `M${hip[0]} ${hip[1] + 2}C${hip[0] + 9 * s} ${hip[1] - 12} ${lerp(hip[0], top[0], .5) - 9 * s} ${hip[1] - 22} ${top[0] + 2 * s} ${top[1] - 2}`;
    line(c, rope, ink, 10);
    line(c, rope, mix(C.machine, C.paper, s > 0 ? .4 : .05), 6);
  }
  if (odd) foot(moving, -lift, true);
  else foot(planted, 0, true);
}

/** A turbine set in a level sheet at y = 0: a ring of ten that spins in the sheet, a crooked shaft and a still head below. */
export function turbine(c: Pen, turn: number) {
  const ink = mix(C.machine, C.ink, .62), still = mix(C.machine, C.paper, .16), moving = mix(mix(C.membrane, C.machine, .3), C.paper, .1);
  const block = (name: string, w: number, h: number, body: string, x: number, y: number, seed: number) => c.drawImage(cached(name, () => plate(w + 8, h + 8, c => {
    const p = new Path2D();
    p.roundRect(4, 4, w, h, Math.min(w, h) * .46);
    fill(c, p, mix(body, C.paper, .16));
    c.save();
    c.clip(p);
    bloom(c, 4 + w * .72, 4 + h * .6, w * .5, h * .6, mix(body, C.ink, .45), .5, seed);
    bloom(c, 4 + w * .26, 4 + h * .3, w * .24, h * .4, C.paper, .4, seed + 3);
    c.restore();
    grain(c, p, .55);
    line(c, p, ink, 2);
  })), x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8);
  // The arm that holds the head still.
  block("arm", 13, 172, mix(still, C.paper, .3), 64, 74, 5);
  block("anchor", 30, 62, mix(still, C.paper, .12), 58, 0, 9);
  block("head-back", 42, 74, mix(still, C.ink, .22), -25, 134, 11);
  block("head-back", 42, 74, mix(still, C.ink, .22), 25, 134, 11);
  const ring = Array.from({ length: 10 }, (_, i) => turn + i * Math.PI / 5).map((a, i) => [Math.sin(a), Math.cos(a), i]).sort((a, b) => a[1] - b[1]);
  const slab = ([x, z, i]: number[]) => {
    const marked = i === 0, body = marked ? mix(C.membrane, C.paper, .72) : mix(moving, C.ink, .16 - .16 * z);
    block(`slab-${marked}-${marked ? 0 : Math.round(z * 4)}`, 21, 70, body, 36 * x, -3 * z, 17);
  };
  ring.filter(([, z]) => z <= 0).forEach(slab);
  // The shaft is bent, so its turning shows as a swing from side to side.
  const lean = 9 * Math.sin(turn), shaft = `M0 34C${lean} 56 ${lean * 1.5} 74 ${lean * .5} 112`;
  line(c, shaft, ink, 23);
  line(c, shaft, mix(moving, C.paper, .12), 19);
  line(c, `M${-5 * Math.cos(turn)} 40C${lean - 5 * Math.cos(turn)} 56 ${lean * 1.5 + 5 * Math.cos(turn)} 74 ${lean * .5} 104`, wash(ink, .6), 2);
  ring.filter(([, z]) => z > 0).forEach(slab);
  block("head-front", 46, 80, still, 0, 138, 21);
  block("head-side", 38, 74, mix(still, C.paper, .14), -39, 135, 25);
  block("head-side", 38, 74, mix(still, C.paper, .14), 39, 135, 25);
}

// ---------- the first soup ----------

const BEADS = 12;
/** One of the first soup's copiers, as the first film painted them: a helper's round body or a free rider's square one, with a ring of parts and the copy growing along it. */
export function copier(c: Pen, helper: boolean, x: number, y: number, r: number, copied: number) {
  const ink = helper ? C.ok : C.selfish, s = r / 60;
  c.drawImage(cached(`copier-${helper}`, () => plate(140, 140, c => {
    const p = new Path2D();
    if (!helper) p.roundRect(16, 16, 108, 108, 9);
    else for (let i = 0; i < 90; i++) {
      const a = i * Math.PI / 45, r = 60 + .9 * Math.sin(3 * a + 1) + .6 * Math.sin(5 * a);
      p.lineTo(70 + Math.cos(a) * r, 70 + Math.sin(a) * r);
    }
    if (helper) p.closePath();
    fill(c, p, mix(ink, C.paper, .2));
    c.save();
    c.clip(p);
    bloom(c, 30, 100, 62, 34, mix(ink, C.ink, .4), .34, 17);
    bloom(c, 96, 118, 44, 20, mix(ink, C.ink, .45), .2, 23);
    bloom(c, 104, 50, 58, 60, C.paper, .16, 9);
    c.restore();
    grain(c, p, .55);
    line(c, p, mix(ink, C.ink, .62), 3);
    const dark = mix(ink, C.ink, .68), chain = new Path2D();
    for (let i = 0; i < BEADS; i++) chain.lineTo(...bead(helper, i, .46));
    chain.closePath();
    c.translate(70, 70);
    c.scale(60, 60);
    line(c, chain, dark, .045);
    for (let i = 0; i < BEADS; i++) dot(c, ...bead(helper, i, .46), .088, dark);
  })), x - 70 * s, y - 70 * s, 140 * s, 140 * s);
  const n = Math.floor(clamp(copied) * BEADS);
  if (!n) return;
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  const copy = new Path2D();
  for (let i = 0; i < n; i++) copy.lineTo(...bead(helper, i, .73));
  line(c, copy, C.paper, .06);
  for (let i = 0; i < n; i++) {
    dot(c, ...bead(helper, i, .73), .1, C.paper);
    c.lineWidth = .024;
    c.strokeStyle = C.inkSoft;
    c.stroke();
  }
  c.restore();
}
function bead(helper: boolean, i: number, k: number): Spot {
  const a = (i + .5) * 2 * Math.PI / BEADS - Math.PI / 2, x = Math.cos(a), y = Math.sin(a);
  const s = helper ? k : k * .92 / Math.max(Math.abs(x), Math.abs(y)) ** .8;
  return [x * s, y * s];
}

/** The catalyst: a gold star with a little light around it. */
export function star(c: Pen, x: number, y: number, r: number, turn: number, light: number) {
  const far = 34;
  if (light > .01) faded(c, light, () => c.drawImage(cached("light", () => plate(100, 100, c => {
    for (let i = 0; i < 9; i++) bloom(c, 50, 50, 40 - i * 4, 40 - i * 4, mix(C.energy, "#fff0a0", .45), .13, 3 + i * 2);
  })), x - far, y - far, 2 * far, 2 * far));
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(cached("star", () => plate(40, 40, pen => {
    const p = new Path2D();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, b = a + Math.PI / 4, n = a + Math.PI / 2;
      if (!i) p.moveTo(38, 20);
      p.quadraticCurveTo(20 + 5 * Math.cos(b), 20 + 5 * Math.sin(b), 20 + 18 * Math.cos(n), 20 + 18 * Math.sin(n));
    }
    p.closePath();
    line(pen, p, mix(C.energy, C.ink, .55), 3.4);
    fill(pen, p, mix(C.energy, "#ffef9a", .5));
  })), -r, -r, 2 * r, 2 * r);
  c.restore();
}
