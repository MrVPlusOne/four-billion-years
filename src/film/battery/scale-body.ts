// The viewer as a glass figure in profile, breathing: the same body holds the fat,
// lets it out, and takes the next breath in. Everything is in frame units at zoom 1.
import { heart } from "../replicators/giraffe-art";
import { C, cached, clamp, faded, mix, wash } from "../kit";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./scale-bathroom";

const skin = "#dfb48c", blush = "#c9675a", hairInk = "#2c2a2b";

/** The outline, with the chest filled by `b`, from 0 (breathed out) to 1. */
export function outline(b: number) {
  const f = 9 * b, u = 3 * b;
  return new Path2D(`M452 34C478 32 498 48 501 72C502 80 500 86 501 91C504 97 512 107 516.5 114C519 119.5 515 124 508 124C506 127 507 129 511 131C514 134 512 137 507 138C512 139 513 143 509 146C505 149 505 152 508 156C511 163 506 170 497 171C486 173 474 172 468 178C462 184 462 196 464 ${206 - u * .5}C466 ${217 - u} ${477 + f * .4} ${222 - u} ${488 + f * .6} ${234 - u}C${502 + f} ${250 - u} ${511 + f} ${270 - u} ${512 + f} 294C${513 + f} 322 ${506 + f} 342 ${507 + f * .7} 364C${509 + f * .5} 390 514 402 511 424C508 448 498 458 496 478C498 504 504 534 504 640H374C374 580 372 552 362 524C350 504 345 480 347 454C350 430 364 414 366 390C367 364 ${356 - u * .5} 340 ${352 - u * .5} 306C${348 - u * .5} 270 ${358 - u} ${240 - u} ${382 - u} ${222 - u}C398 ${210 - u * .5} 404 198 402 180C400 168 392 156 388 142C376 112 378 60 412 42C424 35 438 34 452 34Z`);
}
const HAIR = "M501 68C497 44 478 27 448 27C404 25 373 58 373 104C373 134 377 160 391 178C404 187 422 184 430 173C434 157 429 141 433 125C437 109 447 101 458 93C472 85 490 82 501 68Z";
const LUNG = "M438 228C416 236 394 266 387 300C382 332 390 354 404 361C424 366 456 346 477 337C489 326 489 296 479 268C471 246 456 230 438 228Z";
/** Where the breath goes: in at the nostril, over the palate, down the throat, to the fork of the windpipe. */
const AIRWAY = "M510 121C496 108 474 110 464 124C456 138 456 160 453 182C450 206 444 226 440 258";
export const NOSE = { x: 512, y: 122 }, MOUTH = { x: 513, y: 136 }, THROAT = { x: 451.5, y: 196 }, FORK = { x: 440, y: 258 }, HEART = { x: 466, y: 303 };

const ARM = "M416 226C396 230 387 252 388 290C389 330 392 366 398 398C404 440 414 480 424 530L434 660H474C472 600 466 520 456 460C450 430 448 410 446 392C444 360 448 320 448 288C448 250 436 224 416 226Z";

const S = 2.4;
const wide = (key: string, paint: (p: Pen) => void) => cached(key, () => plate(220 * S, 620 * S, p => {
  p.scale(S, S);
  p.translate(-330, -10);
  paint(p);
}));
/** The passages of the nose and throat, roomy behind the nostril and narrower in the windpipe. */
function passage(grow: number) {
  const left: string[] = [], right: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const u = i / 60, [x, y] = airway(u), [x1, y1] = airway(u + .01), [x0, y0] = airway(u - .01), a = Math.atan2(y1 - y0, x1 - x0);
    const w = grow + 1.7 + 3.4 * Math.exp(-(((u - .2) / .1) ** 2)) + 2.2 * clamp((u - .3) / .2), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    left.push(`${x + nx} ${y + ny}`);
    right.unshift(`${x - nx} ${y - ny}`);
  }
  return new Path2D(`M${[...left, ...right].join("L")}Z`);
}
const lay = (c: Pen, image: HTMLCanvasElement) => c.drawImage(image, 330, 10, 220, 620);

/** Branches of the windpipe, thinner at each fork, ending in clusters of tiny sacs. */
function tree() {
  const rand = brushRandom(19), twigs: [number, number, number, number, number][] = [], ends: [number, number][] = [];
  const lung = new Path2D(LUNG), probe = document.createElement("canvas").getContext("2d")!;
  const grow = (x: number, y: number, a: number, w: number, len: number) => {
    const u = x + Math.cos(a) * len, v = y + Math.sin(a) * len;
    if (!probe.isPointInPath(lung, u, v)) return void ends.push([x, y]);
    twigs.push([x, y, u, v, w]);
    if (w < .7) return void ends.push([u, v]);
    const turn = .38 + .3 * rand();
    grow(u, v, a - turn, w * .7, len * (.72 + .16 * rand()));
    grow(u, v, a + turn * .9, w * .72, len * (.74 + .16 * rand()));
  };
  grow(440, 256, 2.05, 5.4, 26);
  grow(440, 256, .95, 5.4, 25);
  return { twigs, ends };
}
let limbs: ReturnType<typeof tree> | undefined;

function lungs(c: Pen, b: number) {
  c.save();
  c.translate(436, 238);
  c.scale(1 + .1 * b, 1 + .07 * b);
  c.translate(-436, -238);
  lay(c, wide("lungs", p => {
    const lung = new Path2D(LUNG), rose = mix(C.selfish, C.paper, .5), edge = mix(C.selfish, C.ink, .4);
    fill(p, lung, mix(rose, C.paper, .42));
    p.save();
    p.clip(lung);
    bloom(p, 456, 326, 46, 40, rose, .6, 17);
    bloom(p, 402, 330, 30, 40, rose, .55, 25);
    bloom(p, 424, 262, 34, 26, C.paper, .4, 49);
    grain(p, lung, .5);
    p.restore();
    line(p, lung, edge, 1.1);
    limbs ??= tree();
    for (const [x, y] of limbs.ends) for (let i = 0; i < 5; i++) { const a = i * 1.26; dot(p, x + 1.7 * Math.cos(a), y + 1.7 * Math.sin(a), 1.5, mix(rose, C.paper, .3)); }
    for (const pass of [0, 1]) for (const [x, y, u, v, w] of limbs.twigs) line(p, `M${x} ${y}L${u} ${v}`, pass ? mix(C.membrane, C.paper, .84) : edge, pass ? w : w + 1.1);
  }));
  c.restore();
}

export interface Inside {
  /** How far the chest is filled. */
  breath: number;
  /** Lungs and windpipe, from hidden to shown. */
  airway?: number;
  /** The heart's opacity, and how far through a beat it is, from 0 to 1. */
  heart?: number;
  beat?: number;
  /** Painted inside the body, between its wash and its outline. */
  fill?: () => void;
  zoom: number;
}

/** The figure, facing right. */
export function body(c: Pen, o: Inside) {
  const shape = outline(o.breath), k = o.zoom ** .55;
  fill(c, shape, mix(C.paper, skin, .16));
  c.save();
  c.clip(shape);
  lay(c, wide("flesh", p => {
    const all = outline(1);
    bloom(p, 384, 300, 44, 120, skin, .5, 4);
    bloom(p, 470, 420, 60, 70, skin, .26, 6);
    bloom(p, 380, 480, 40, 60, skin, .5, 8);
    bloom(p, 430, 196, 44, 26, skin, .5, 11);
    bloom(p, 484, 126, 40, 48, skin, .75, 14);
    bloom(p, 482, 128, 13, 10, blush, .3, 7);
    bloom(p, 514, 114, 6, 6, blush, .25, 5);
    bloom(p, 496, 74, 16, 20, C.paper, .5, 3);
    grain(p, all, .3);
    const cuts = new Path2D();
    for (let y = 214; y < 640; y += 3.6) { cuts.moveTo(340, y - 5); cuts.lineTo(386 + 7 * Math.sin(y * .03), y + 6); }
    hatch(p, all, cuts, wash(mix(skin, C.ink, .5), .3));
  }));
  if (o.airway) faded(c, o.airway, () => {
    lungs(c, o.breath);
    lay(c, wide("passage", p => {
      const inner = passage(0);
      fill(p, passage(2.6), wash(mix(C.selfish, C.paper, .5), .6));
      fill(p, passage(.6), mix(C.selfish, C.ink, .4));
      fill(p, inner, mix(C.membrane, C.paper, .82));
      // Hoops hold the windpipe open.
      const hoops = new Path2D();
      for (let u = .62; u < .98; u += .028) { const [x, y] = airway(u); hoops.moveTo(x - 5.4, y - 1.4); hoops.quadraticCurveTo(x, y + 1.6, x + 5, y + .4); }
      line(p, hoops, wash(mix(C.selfish, C.ink, .3), .4), 1);
    }));
  });
  if (o.heart) {
    const pulse = (p: number) => Math.exp(-((p - .14) ** 2) * 300) + .55 * Math.exp(-((p - .38) ** 2) * 300);
    faded(c, o.heart, () => heart(c, HEART.x, HEART.y, 44 * (1 + .13 * pulse(o.beat ?? 1)), .8));
  }
  o.fill?.();
  // The near arm hangs at the side. It is left out when the chest is open.
  faded(c, 1 - (o.airway ?? 0), () => {
    fill(c, ARM, wash(mix(skin, C.paper, .3), .3));
    line(c, ARM, wash(mix(C.ink, skin, .3), .5), 1.7 / k);
  });
  c.restore();
  line(c, shape, mix(C.ink, skin, .12), 2.6 / k);
  lay(c, wide("hair", hair));
  const ink = C.ink;
  line(c, "M479 97Q486 102.5 494.5 98", ink, 2.1 / k);
  line(c, "M481 99.5L478.5 102.5M485 101L484 104.5M489.5 101L490 104.5M493.5 99.5L495 102.5", ink, 1.1 / k);
  line(c, "M476 86Q486 79.5 498 84", wash(hairInk, .8), 3 / k);
  line(c, "M506.5 119Q509.5 116.5 512 119.5", ink, 1.7 / k);
  line(c, "M507 138Q502 138.5 497 137", mix("#8d3f38", C.ink, .2), 1.8 / k);
  line(c, "M468 178Q452 172 443 156", wash(ink, .3), 1.3 / k);
}
function hair(p: Pen) {
  const shape = new Path2D(HAIR), rand = brushRandom(6);
  line(p, shape, C.ink, 2.6);
  fill(p, shape, mix(hairInk, C.paper, .24));
  p.save();
  p.clip(shape);
  bloom(p, 400, 130, 40, 60, C.ink, .6, 8);
  bloom(p, 440, 50, 50, 22, mix(hairInk, C.membrane, .4), .5, 5);
  const strands = new Path2D(), light = new Path2D();
  for (let i = 0; i < 90; i++) {
    const q = rand(), s = i % 4 ? strands : light;
    s.moveTo(470 - 40 * q + 30 * (1 - q), 30 + 4 * q);
    s.bezierCurveTo(430 - 56 * q, 44 + 6 * q, 430 - 56 * q, 110, 432 - 52 * q, 184);
  }
  for (let i = 0; i < 26; i++) { const q = i / 26; strands.moveTo(476 - 6 * q, 30 + 3 * q); strands.quadraticCurveTo(496 - 34 * q, 48 + 10 * q, 500 - 50 * q, 70 + 26 * q); }
  line(p, strands, wash(C.ink, .5), .8);
  line(p, light, wash(C.paper, .14), .8);
  grain(p, shape, .35);
  p.restore();
}

/** Points spread evenly inside the trunk, where the fat is. */
export function trunk(n: number) {
  const shape = outline(0), probe = document.createElement("canvas").getContext("2d")!, rand = brushRandom(311), pts: [number, number][] = [];
  while (pts.length < n) {
    const x = 350 + 160 * rand(), y = 222 + 340 * rand();
    if (probe.isPointInPath(shape, x, y) && probe.isPointInPath(shape, x + 7, y) && probe.isPointInPath(shape, x - 7, y)) pts.push([x, y]);
  }
  return pts;
}

/** Samples a curve by the fraction of its length. */
export function track(d: string) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", d);
  const len = p.getTotalLength(), pts = Array.from({ length: 201 }, (_, i) => p.getPointAtLength(len * i / 200));
  return (u: number): [number, number] => {
    const k = clamp(u) * 200, i = Math.min(199, Math.floor(k)), a = pts[i], q = pts[i + 1];
    return [a.x + (q.x - a.x) * (k - i), a.y + (q.y - a.y) * (k - i)];
  };
}
export const airway = track(AIRWAY);

/** Breath made visible: one billow of pigment, soft all round, `size` across. */
export function cloud(c: Pen, x: number, y: number, size: number, turn: number, alpha: number, ink: string = C.card) {
  faded(c, alpha, () => {
    c.translate(x, y);
    c.rotate(turn);
    c.drawImage(cached(`cloud-${ink}`, () => plate(200, 200, p => {
      const rand = brushRandom(12);
      p.filter = `blur(${7 * p.getTransform().a}px)`;
      for (let i = 0; i < 22; i++) { const a = rand() * 7, d = 48 * rand(); bloom(p, 100 + Math.cos(a) * d, 100 + Math.sin(a) * d * .8, 17 + 14 * rand(), 15 + 12 * rand(), ink, .34, 3 + i); }
      p.filter = "none";
    })), -size * .75, -size * .75, size * 1.5, size * 1.5);
  });
}

/** The oxygen in the breath, as red pairs: the same ones outside the nose, in the lungs and all the way down. */
export function air(c: Pen, pairs: [x: number, y: number, r: number, angle: number][], alpha = 1, rim = mix(C.selfish, C.ink, .5)) {
  faded(c, alpha, () => {
    for (const [x, y, r, a] of pairs) for (const side of [-1, 1]) {
      const p = new Path2D();
      p.arc(x + side * .82 * r * Math.cos(a), y + side * .82 * r * Math.sin(a), r, 0, 7);
      fill(c, p, C.selfish);
      line(c, p, rim, r * .24);
    }
  });
}

/** A drop of water hanging from (x, y), r wide at its belly. */
export function drop(c: Pen, x: number, y: number, r: number) {
  if (r < .2) return;
  const p = new Path2D(`M${x} ${y - r * 2}C${x + r * .3} ${y - r * 1.2} ${x + r} ${y - r * .7} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * .7} ${x - r * .3} ${y - r * 1.2} ${x} ${y - r * 2}Z`);
  line(c, p, C.card, r * .5);
  fill(c, p, mix(C.membrane, C.paper, .12));
  line(c, p, mix(C.membrane, C.ink, .5), Math.max(.6, r * .14));
  line(c, `M${x - r * .5} ${y + r * .1}Q${x - r * .4} ${y + r * .55} ${x} ${y + r * .6}`, wash(C.card, .85), r * .2);
}
