// What the closing shot is painted with: things knocked about by water, the ways
// that chance can go, and someone who breathes in.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";
import { oxygen } from "../membrane";
import { chance, hit, water } from "./swarm-art";

export type Spot = [x: number, y: number];

// ---------- the bumping ----------

/** Radius of a water molecule, drawn far larger than life. */
export const MOLECULE = 4.3;
const GAP = 12.4;

/** Water between (x0, y0) and (x1, y1). Every molecule is jostled about its own place. */
export function storm(c: Pen, t: number, x0: number, y0: number, x1: number, y1: number) {
  for (let j = Math.floor(y0 / GAP) - 1; j <= y1 / GAP + 1; j++) for (let i = Math.floor(x0 / GAP) - 1; i <= x1 / GAP + 1; i++) {
    const id = i * 6151 + j * 40961, at = t * 5 + chance(id), n = Math.floor(at), k = at - n;
    const spot = (n: number, s: number) => chance(id * 31 + n * 7919 + s) - .5;
    const x = (i + chance(id + 1)) * GAP + 17 * lerp(spot(n, 1), spot(n + 1, 1), k), y = (j + chance(id + 2)) * GAP + 17 * lerp(spot(n, 2), spot(n + 1, 2), k);
    water(c, x, y, MOLECULE, 7 * chance(id + 3) + 1.2 * Math.sin(3 * t + id));
  }
}

export interface Knock {
  /** The side it comes from, how long ago it landed (negative if it is still on its way), and a number of its own. */
  a: number;
  age: number;
  id: number;
}

/** The knocks on thing `id` around second `t`, about `rate` of them a second. */
export function knocks(id: number, t: number, rate = 7): Knock[] {
  const list: Knock[] = [], first = Math.floor((t - 2.6) * rate);
  for (let n = first; n <= (t + .4) * rate; n++) {
    const own = id * 100003 + n * 17;
    list.push({ a: 2 * Math.PI * chance(own), age: t - (n + .9 * chance(own + 1)) / rate, id: own });
  }
  return list;
}

/** What one knock still does to the thing it hit: a sudden push that the water around it soon wears down. */
const felt = (age: number) => age <= 0 ? 0 : (1 - Math.exp(-age / .06)) * Math.exp(-age / .75);

/** Where all those knocks have pushed a thing, away from its home. */
export function pushed(list: Knock[], reach: number): Spot {
  let x = 0, y = 0;
  for (const { a, age } of list) {
    x -= reach * felt(age) * Math.cos(a);
    y -= reach * felt(age) * Math.sin(a);
  }
  return [x, y];
}
/** The same for something that can only turn. */
export const turned = (list: Knock[], reach: number) => list.reduce((sum, { a, age }) => sum + reach * felt(age) * Math.sign(Math.cos(a)), 0);

/** The molecule of a knock flies in to (x, y), on a surface that faces `a`, leaves a mark and flies off. */
export function strike(c: Pen, { age, id }: Knock, x: number, y: number, a: number, size = 9) {
  if (Math.abs(age) > .34) return;
  const way = a + (chance(id + 5) - .5) * (age < 0 ? 1 : 1.9), far = MOLECULE + 150 * Math.abs(age);
  if (age > 0 && age < .26) hit(c, x, y, a, size, age / .26);
  faded(c, clamp((.34 - Math.abs(age)) * 9), () => water(c, x + Math.cos(way) * far, y + Math.sin(way) * far, MOLECULE, 7 * chance(id + 7) + 9 * age));
}

// ---------- winding ways ----------

/** A wandering way from one place to another. */
export function way([x0, y0]: Spot, [x1, y1]: Spot, seed: number, loose = 30): Spot[] {
  const rand = brushRandom(seed * 911 + 5), n = 64, long = Math.hypot(x1 - x0, y1 - y0), waves = Array.from({ length: 5 }, () => [rand() - .5, 6.3 * rand()]);
  return Array.from({ length: n + 1 }, (_, i): Spot => {
    const u = i / n, off = loose * Math.sin(Math.PI * u) ** .8 * waves.reduce((s, [size, turn], j) => s + 1.7 * size / (j + 1) ** .6 * Math.sin((j + 1.4) * 4.2 * u + turn), 0);
    return [lerp(x0, x1, u) - (y1 - y0) / long * off, lerp(y0, y1, u) + (x1 - x0) / long * off];
  });
}
const onWay = (p: Spot[], k: number): Spot => {
  const at = clamp(k) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(at));
  return [lerp(p[i][0], p[i + 1][0], at - i), lerp(p[i][1], p[i + 1][1], at - i)];
};

// ---------- someone breathing in ----------

const skin = mix(mix(C.proton, C.energy, .35), C.paper, .52);
const skinDark = mix(mix(C.proton, C.selfish, .4), C.ink, .5);
const hair = mix(C.ink, skinDark, .25);
const coat = mix(C.machine, C.paper, .35);

const HEAD = "M226 380C224 344 231 314 229 290C228 277 223 268 212 264C202 260 186 259 172 254C160 250 152 244 153 235C154 230 159 227 159 222C158 218 151 217 150 212C150 208 155 207 156 204.5C153 202 146 201 147 196C148 191 155 189 157 184C150 185 140 183 134 178C129 174 130 169 135 164C146 152 160 140 163 128C164 120 157 114 158 104C160 78 172 56 192 42C222 20 290 14 330 44C368 72 376 124 362 166C354 192 350 208 356 232C362 262 372 300 380 380Z";
const HAIR = "M175 68C186 32 228 6 284 9C350 13 387 62 381 126C378 166 367 194 354 218C340 224 324 216 314 205C306 192 301 178 298 160C296 138 286 127 273 128C263 129 258 137 256 150C247 134 241 114 238 96C214 99 190 90 175 68Z";
const TORSO = "M218 352C196 366 176 394 165 440C156 480 153 520 155 600H506C506 520 498 440 468 398C448 372 416 356 386 346Z";

const head = () => plate(520, 400, c => {
  const all = new Path2D(HEAD), cap = new Path2D(HAIR), rand = brushRandom(88);
  fill(c, all, skin);
  c.save();
  c.clip(all);
  bloom(c, 320, 300, 80, 90, mix(skin, skinDark, .5), .34, 4);
  bloom(c, 262, 268, 70, 30, mix(skin, skinDark, .6), .34, 9);
  bloom(c, 212, 188, 34, 26, mix(C.proton, C.selfish, .4), .2, 14);
  bloom(c, 178, 90, 30, 44, C.paper, .3, 21);
  bloom(c, 150, 166, 14, 14, mix(C.proton, C.selfish, .3), .16, 24);
  // The turn from cheek to neck.
  const cuts = new Path2D();
  for (let i = 0; i < 22; i++) {
    const u = i / 21, x = lerp(190, 268, u), y = 258 - 52 * u ** 1.9;
    cuts.moveTo(x, y);
    cuts.quadraticCurveTo(x + 9, y + 9, x + 12, y + 24 + 10 * u);
  }
  line(c, cuts, wash(skinDark, .34), .8);
  fill(c, "M145 204.7C150 199 152 196 153 193C164 196 172 200 178 204.6C170 214 162 219 154 218C148 216 148 208 145 204.7Z", wash(mix(C.selfish, C.proton, .2), .42));
  grain(c, all, .5);
  c.restore();
  line(c, all, skinDark, 2.4);
  const ink = mix(skinDark, C.ink, .4);
  line(c, "M155 204.8Q167 207 178 204", ink, 2);
  line(c, "M147 181Q152 175.5 158 179", ink, 2.4);
  line(c, "M159 186C167 183 168 173 161 168", ink, 1.7);
  // Eyes shut, the lashes lying on the cheek.
  line(c, "M174 137Q187 146 203 138", ink, 2.8);
  line(c, "M177 140L171 145M182 142.5L178 149M188 143.5L186 150.5", ink, 1.7);
  line(c, "M176 128Q190 123 204 130", wash(skinDark, .6), 1.4);
  fill(c, "M166 113C176 102 196 101 214 111C198 108 180 110 168 117Z", hair);
  fill(c, cap, hair);
  c.save();
  c.clip(cap);
  bloom(c, 238, 48, 60, 24, mix(hair, C.paper, .5), .3, 31);
  const strands = new Path2D(), dark = new Path2D();
  for (let i = 0; i < 170; i++) {
    const a = -3.05 + 4.6 * i / 169, r = 150 + 20 * rand(), p = i % 3 ? strands : dark;
    p.moveTo(286 + 18 * Math.cos(a), 62 + 12 * Math.sin(a));
    p.quadraticCurveTo(286 + 90 * Math.cos(a - .12), 72 + 74 * Math.sin(a - .12), 286 + r * Math.cos(a + .28), 104 + r * Math.sin(a + .28));
  }
  line(c, strands, wash(mix(hair, C.paper, .5), .42), .9);
  line(c, dark, wash(C.ink, .7), 1.3);
  c.restore();
  line(c, cap, mix(hair, C.ink, .5), 2);
  const ear = new Path2D("M263 148C262 133 280 127 290 137C299 147 293 164 285 174C281 185 270 187 268 177C265 168 263 158 263 148Z");
  fill(c, ear, mix(skin, skinDark, .1));
  line(c, ear, skinDark, 2.2);
  line(c, "M269 147C270 138 282 136 286 144C288 154 279 158 277 166M271 152Q275 158 273 165", wash(skinDark, .8), 1.5);
});

const torso = () => plate(560, 620, c => {
  const all = new Path2D(TORSO);
  fill(c, all, coat);
  c.save();
  c.clip(all);
  bloom(c, 430, 500, 90, 130, mix(coat, C.ink, .4), .36, 6);
  bloom(c, 220, 430, 50, 70, C.paper, .3, 12);
  bloom(c, 300, 560, 130, 50, mix(coat, C.ink, .4), .2, 16);
  const rib = new Path2D();
  for (let i = 0; i < 30; i++) {
    const x = 170 + 11 * i;
    rib.moveTo(lerp(x, 310, .35), 352);
    rib.quadraticCurveTo(x, 420, x - 6, 600);
  }
  line(c, rib, wash(C.ink, .1), 1);
  grain(c, all, .6);
  c.restore();
  // The near arm hangs from its own shoulder, behind the chest.
  line(c, "M344 600C336 540 334 482 348 442C360 412 392 402 416 420", wash(C.ink, .55), 1.9);
  line(c, all, mix(coat, C.ink, .7), 2.4);
  const collar = new Path2D("M218 338C270 352 340 348 378 326C388 330 392 344 390 354C348 380 270 382 213 364C209 354 210 344 218 338Z");
  fill(c, collar, mix(coat, C.paper, .16));
  c.save();
  c.clip(collar);
  const knit = new Path2D();
  for (let i = 0; i < 34; i++) knit.addPath(new Path2D(`M${212 + 5.2 * i} 325q-3 28 0 60`));
  line(c, knit, wash(C.ink, .28), 1.1);
  bloom(c, 350, 356, 50, 20, C.ink, .16, 5);
  c.restore();
  line(c, collar, mix(coat, C.ink, .7), 2.2);
});

/** Someone in profile, facing left. `full` is how deep the breath is, 0 to 1. */
export function breather(c: Pen, full: number) {
  c.save();
  c.translate(0, -3 * full);
  c.drawImage(cached("finale-head", head), 0, 0, 520, 400);
  c.restore();
  c.save();
  // The ribs swing up and forward.
  c.translate(400, 600);
  c.scale(1 + .055 * full, 1 + .022 * full);
  c.translate(-400, -600);
  c.drawImage(cached("finale-torso", torso), 0, 0, 560, 620);
  c.restore();
}

/** Points to a smooth curve through them. */
function curve(points: Spot[]) {
  const out: Spot[] = [], at = (i: number) => points[clamp(i, 0, points.length - 1)];
  for (let i = 0; i < points.length - 1; i++) for (let j = 0; j < 12; j++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], u = j / 12;
    const mid = (n: 0 | 1) => .5 * (2 * b[n] + (d[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * u ** 3);
    out.push([mid(0), mid(1)]);
  }
  out.push(at(points.length - 1));
  return out;
}

/** Where the lungs hand on what came in. */
export const CHEST: Spot = [306, 432];
const NOSE: Spot = [154, 178];
const LEAVES: Spot[] = [[222, 470], [246, 440], [270, 484], [306, 474], [292, 440]];
const currents = LEAVES.map((leaf, i) => {
  const u = i / 4, y = 40 + 300 * u, d = (u - .5) * 8;
  return curve([[-40, y], [30, lerp(y, 190, .22) + 12 * Math.sin(i * 2 + 1)], [96, lerp(y, 186, .66)], [NOSE[0] - 8, NOSE[1] + 4 + d * .5], [174, 172 + d * .8], [212, 169 + d * 1.2], [241 - d * .6, 186 + d * .6], [250 + d * .7, 236], [252 + d * .7, 310], [257 + d * .7, 376], [lerp(262, leaf[0], .4), lerp(396, leaf[1], .35)], leaf]);
});

const LUNG = "M272 386C246 386 214 420 204 460C197 488 200 506 213 504C246 487 306 485 344 505C360 508 358 484 351 456C341 416 308 386 272 386Z";
const AIRWAY = "M147 183C151 173 162 162 180 159C202 155 226 158 240 171C254 185 259 206 260 238C261 290 263 330 268 366C272 390 284 408 300 420L294 427C278 418 267 406 260 392C252 408 244 422 234 436L226 431C240 408 249 388 249 364C245 320 243 290 242 244C241 218 236 200 222 192C204 186 178 190 160 185Z";
const lungs = () => plate(400, 540, c => {
  const near = new Path2D(LUNG), rose = mix(mix(C.selfish, C.proton, .35), C.paper, .55), edge = mix(rose, C.ink, .6);
  c.save();
  c.translate(17, -9);
  fill(c, near, mix(rose, C.ink, .14));
  line(c, near, edge, 2);
  c.restore();
  fill(c, near, rose);
  c.save();
  c.clip(near);
  bloom(c, 316, 470, 60, 50, mix(rose, C.ink, .3), .3, 4);
  bloom(c, 238, 430, 34, 44, C.paper, .3, 8);
  bloom(c, 270, 500, 70, 24, C.selfish, .16, 11);
  // The fissure between its lobes.
  line(c, "M330 418C300 440 250 462 214 504", wash(edge, .75), 1.6);
  grain(c, near, .7);
  c.restore();
  line(c, near, edge, 2);
});
/** Air on its way in, from the edge of the picture down to the lungs. `front` is how far the first of it has come. */
export function air(c: Pen, t: number, front: number) {
  faded(c, clamp((front - .2) / .2), () => {
    c.drawImage(cached("finale-lungs", lungs), 0, 0, 400, 540);
    line(c, AIRWAY, mix(C.membrane, C.ink, .3), 2.6);
    fill(c, AIRWAY, mix(C.membrane, C.paper, .82));
  });
  for (const [i, p] of currents.entries()) stream(c, t + i * .37, p, front, 22);
}

/** Air that flows along a way, as far as `front`: a soft band that narrows from `wide`, with oxygen carried along in it. */
export function stream(c: Pen, t: number, p: Spot[], front: number, wide = 6) {
  front = clamp(front);
  if (!front) return;
  const n = 60;
  // Three bands inside one another, each see-through, have no hard edge.
  for (const part of [1, .7, .4]) {
    const left: Spot[] = [], right: Spot[] = [];
    for (let i = 0; i <= n; i++) {
      const u = front * i / n, [x, y] = onWay(p, u), [ax, ay] = onWay(p, u - .01), [bx, by] = onWay(p, u + .01), long = Math.hypot(bx - ax, by - ay) || 1;
      const half = part * lerp(wide, 5, clamp(u / .32)) * Math.min(1, (front - u) * 14);
      left.push([x - (by - ay) / long * half, y + (bx - ax) / long * half]);
      right.push([x + (by - ay) / long * half, y - (bx - ax) / long * half]);
    }
    const band = new Path2D();
    for (const [x, y] of [...left, ...right.reverse()]) band.lineTo(x, y);
    fill(c, band, wash(mix(C.membrane, C.paper, .35), .16));
  }
  const pitch = .17, gone = Math.floor(t * .2 / pitch);
  for (let i = -gone; i * pitch + t * .2 < front; i++) {
    const s = i * pitch + t * .2;
    const [x, y] = onWay(p, s), sway = Math.sin(3.1 * t + 2.3 * i) * lerp(wide * .3, 0, clamp(s / .3));
    faded(c, clamp((front - s) * 16) * clamp(s * 16), () => oxygen(c, x, y + sway, lerp(6, 4.6, clamp(s / .4)), { angle: 1.7 * t + 2 * i + p[0][1] }));
  }
}

/** Water full of protons, the full depth of the reservoir. Its left and upper edges are soft. */
export const reservoir = () => cached("finale-reservoir", () => plate(640, 170, c => {
  const all = new Path2D("M0 0H640V170H0Z"), ink = mix(C.proton, C.paper, .7);
  fill(c, all, ink);
  for (let i = 0; i < 12; i++) bloom(c, 50 + 52 * i, 120 + 30 * Math.sin(i * 2), 80, 46, i % 3 ? mix(C.proton, C.paper, .4) : C.paper, .22, 9 + i);
  grain(c, all, .25);
  c.globalCompositeOperation = "destination-in";
  for (const [x, y] of [[90, 0], [0, 26]]) {
    const g = c.createLinearGradient(0, 0, x, y);
    g.addColorStop(0, "#0000");
    g.addColorStop(1, "#000d");
    c.fillStyle = g;
    c.fillRect(0, 0, 640, 170);
  }
}));
