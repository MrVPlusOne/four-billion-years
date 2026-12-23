// The specimens of the blind-spot shot: a living iris, a head at a screen,
// an eyeball cut open, and the brain that finishes the picture.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { C, cached, clamp, lerp, mix, wash } from "../kit";

const TAU = 2 * Math.PI;
const sea = mix(mix(C.membrane, C.ok, .55), C.ink, .3);
const navy = mix(sea, C.ink, .62);
const pale = mix(sea, C.paper, .74);
const bone = mix(C.paper, C.energy, .12);
const rust = mix(C.proton, C.selfish, .3);
/** Light sensors and the dark layer behind them, in the colours every eye of this film has. */
const brick = mix(C.selfish, C.energy, .26), umber = mix(brick, C.ink, .64);
const ochre = mix(C.proton, C.energy, .45);
const skin = mix(mix(C.proton, C.energy, .35), C.paper, .52);
const skinDark = mix(mix(C.proton, C.selfish, .4), C.ink, .5);
export const black = mix(C.ink, "#000000", .55);

// ---------------------------------------------------------------- the iris

export const IRIS = 400;

interface Fibre {
  /** Direction at evenly spaced places from the pupil's rim out to the edge. */
  cos: Float32Array;
  sin: Float32Array;
  ink: string;
  width: number;
  alpha: number;
  from: number;
  to: number;
}

function fibre(a: number, phase: number, n: number, from: number, to: number, ink: string, width: number, alpha: number): Fibre {
  const cos = new Float32Array(n + 1), sin = new Float32Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const s = lerp(from, to, i / n);
    const b = a + .026 * Math.sin(11 * s + a * 22) + .015 * Math.sin(a * 88 + s * 12) + .007 * Math.sin(24 * s + phase);
    cos[i] = Math.cos(b);
    sin[i] = Math.sin(b);
  }
  return { cos, sin, ink, width, alpha, from, to };
}

let fibres: Fibre[] | undefined;
function weave() {
  const rand = brushRandom(1239), under: Fibre[] = [], collar: Fibre[] = [], edge: Fibre[] = [];
  for (let i = 0; i < 3400; i++) {
    const a = TAU * rand(), phase = 6 * rand();
    under.push(fibre(a, phase, 26, .75 * rand(), 1 - .08 * rand(), [sea, navy, bone, navy, pale][i % 5], .7 + 2.5 * rand() ** 2, .15 + .7 * rand()));
    const ridge = .25 + .045 * Math.sin(a * 9) + .03 * Math.sin(a * 25) + .07 * (rand() - .5);
    if (i % 5 < 4) collar.push(fibre(a, phase, 9, -.01, ridge * (.55 + .45 * rand()), [rust, ochre, bone, C.proton][i % 4], .9 + 2.2 * rand(), .86));
    edge.push(fibre(a, phase, 5, .83 + .15 * rand(), 1.005, navy, .8 + 2.1 * rand(), .74));
  }
  return [...under, ...collar, ...edge];
}

/** The iris and its pupil, centred on the origin. The fibres stretch as the pupil opens and closes. */
export function iris(c: Pen, pupil: number) {
  c.drawImage(cached("iris-ground", () => plate(840, 840, c => {
    c.translate(420, 420);
    const all = new Path2D();
    all.arc(0, 0, IRIS, 0, TAU);
    fill(c, all, pale);
    c.save();
    c.clip(all);
    const rand = brushRandom(37);
    for (let i = 0; i < 16; i++) {
      const a = TAU * i / 16 + rand(), r = 190 + 150 * rand();
      bloom(c, Math.cos(a) * r, Math.sin(a) * r, 60 + 90 * rand(), 50 + 60 * rand(), i % 3 ? sea : bone, .3 + .25 * rand(), 5 + i);
    }
    bloom(c, 0, 0, 205, 205, rust, .75, 8);
    grain(c, all, .8);
    c.restore();
  })), -420, -420, 840, 840);
  fibres ??= weave();
  for (const f of fibres) {
    c.beginPath();
    const n = f.cos.length - 1;
    for (let i = 0; i <= n; i++) {
      const r = lerp(pupil, IRIS, lerp(f.from, f.to, i / n));
      c.lineTo(f.cos[i] * r, f.sin[i] * r);
    }
    c.globalAlpha = f.alpha;
    c.strokeStyle = f.ink;
    c.lineWidth = f.width;
    c.stroke();
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 7; i++) {
    c.beginPath();
    c.arc(0, 0, IRIS - 2 - i * 5, 0, TAU);
    c.strokeStyle = wash(navy, .17);
    c.lineWidth = 8 + i * 8;
    c.stroke();
  }
  // The pupil is a hole in the tissue, with a soft dark frill round it.
  const rim = new Path2D(), hole = new Path2D();
  for (let i = 0; i < 900; i++) {
    const a = TAU * i / 900, frill = 1.1 * Math.sin(a * 61) + .9 * Math.sin(a * 37 + 1) + 1.2 * Math.sin(a * 97 + 2);
    rim.lineTo(Math.cos(a) * (pupil + 7 + frill), Math.sin(a) * (pupil + 7 + frill));
    hole.lineTo(Math.cos(a) * pupil, Math.sin(a) * pupil);
  }
  fill(c, rim, navy);
  fill(c, hole, black);
}

/** Height of a lid's edge, from its middle down (or up) to the corners of the eye. */
const lid = (x: number, middle: number) => middle + (70 - middle) * Math.min(1.4, Math.abs((x + 20) / 800) ** 2.1);

/** White of the eye, drawn before the iris. */
export function sclera(c: Pen) {
  c.drawImage(cached("sclera", () => plate(700, 480, c => {
    c.scale(.5, .5);
    c.translate(700, 480);
    const all = new Path2D();
    all.rect(-700, -480, 1400, 960);
    fill(c, all, mix(C.paper, C.water, .5));
    for (const s of [-1, 1]) {
      bloom(c, s * 660, 40, 210, 260, mix(css("--cell"), C.paper, .3), .5, 6 + s);
      bloom(c, s * 470, -190, 230, 90, C.machine, .22, 16 + s);
    }
    const rand = brushRandom(91);
    for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1, path = new Path2D();
      let x = s * 690, y = 40 + 300 * (rand() - .5), a = (rand() - .5) * .8;
      path.moveTo(x, y);
      for (let j = 0; j < 14 + 8 * rand(); j++) {
        a = a * .9 + (rand() - .5) * .9;
        x -= s * 13 * Math.cos(a);
        y += 13 * Math.sin(a);
        path.lineTo(x, y);
      }
      line(c, path, wash(C.selfish, .3), .8 + 1.4 * rand());
    }
    grain(c, all, .22);
  })), -700, -480, 1400, 960);
}

/** Both lids with their lashes. `shut` runs from 0, open, to 1, closed. */
export function lids(c: Pen, shut: number) {
  const top = lerp(-292, 302, shut), bottom = lerp(338, 300, shut);
  const upper = new Path2D(), lower = new Path2D(), lipU = new Path2D(), lipL = new Path2D(), crease = new Path2D(), folds = new Path2D();
  for (let x = -820; x <= 820; x += 20) {
    const u = Math.min(lid(x, top), lid(x, bottom)), l = Math.max(lid(x, bottom), u);
    upper.lineTo(x, u);
    lower.lineTo(x, l);
    lipU.lineTo(x, u);
    lipL.lineTo(x, l);
    crease.lineTo(x, u - 70 - 26 * (1 - Math.abs(x / 820)));
  }
  upper.lineTo(820, -900);
  upper.lineTo(-820, -900);
  upper.closePath();
  lower.lineTo(820, 900);
  lower.lineTo(-820, 900);
  lower.closePath();
  // The upper lid shades the eye beneath it.
  c.save();
  c.translate(0, 20);
  line(c, lipU, wash(black, .15), 74);
  line(c, lipU, wash(black, .18), 40);
  c.restore();
  const cloth = cached("skin", () => plate(420, 460, c => {
    c.scale(.25, .25);
    const all = new Path2D();
    all.rect(0, 0, 1680, 1840);
    fill(c, all, skin);
    const rand = brushRandom(53);
    for (let i = 0; i < 26; i++) bloom(c, 1680 * rand(), 1840 * rand(), 200 + 260 * rand(), 60 + 120 * rand(), i % 3 ? skinDark : ochre, .1 + .08 * rand(), 3 + i);
    c.scale(3, 3);
    const same = new Path2D();
    same.rect(0, 0, 560, 614);
    grain(c, same, .35);
  }));
  for (const [shape, y] of [[lower, 0], [upper, top + 292]] as const) {
    c.save();
    c.clip(shape);
    c.drawImage(cloth, -840, -900 + y, 1680, 1840);
    c.restore();
  }
  for (let i = 0; i < 150; i++) {
    const x = -790 + i * 10.6, u = lid(x, top);
    folds.moveTo(x, u - 78 - 24 * (1 - Math.abs(x / 820)));
    folds.lineTo(x + x * .03, u - 104 - 40 * (1 - Math.abs(x / 820)) - 14 * Math.sin(i * 2.3));
  }
  line(c, folds, wash(skinDark, .5), 1.6);
  line(c, crease, wash(skinDark, .85), 5);
  // The rim is thick: a pale wet edge, then the line the lashes grow from.
  c.save();
  c.translate(0, -7);
  line(c, lipU, mix(skin, skinDark, .28), 15);
  c.translate(0, 14);
  line(c, lipL, mix(skin, C.paper, .35), 15);
  c.restore();
  line(c, lipU, mix(C.ink, skinDark, .2), 6);
  line(c, lipL, wash(skinDark, .9), 3);
  const rand = brushRandom(77);
  c.fillStyle = C.ink;
  for (let i = 0; i < 118; i++) {
    const x = -740 + 1480 * (i + .7 * rand()) / 118, u = lid(x, top) - 3, side = x / 740;
    const long = 78 + 54 * rand(), lean = side * 95 + 34 * (rand() - .5), rise = lerp(-1, .85, clamp(shut * 1.3));
    lash(c, x, u, x + lean * .12, u + rise * long * .62, x + lean, u + rise * long, 3.6);
    if (i % 2) continue;
    const l = lid(x, bottom) + 14, short = 34 + 26 * rand();
    lash(c, x, l, x + side * 14, l + short * .7, x + side * 40 + 14 * (rand() - .5), l + short, 2.4);
  }
}

/** A hair: thick at its root, bent once, nothing at its tip. */
function lash(c: Pen, x: number, y: number, bx: number, by: number, ex: number, ey: number, w: number) {
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(bx - w * .5, by, ex, ey);
  c.quadraticCurveTo(bx + w * .5, by, x + w, y);
  c.fill();
}

// ------------------------------------------------- how to do the experiment

/** A sleeve between two joints, each with its own thickness. It ends round, or cut straight where a hand comes out. */
function limb([ax, ay]: readonly number[], ar: number, [bx, by]: readonly number[], br: number, cuff = false) {
  const a = Math.atan2(by - ay, bx - ax), lean = Math.acos((ar - br) / Math.hypot(bx - ax, by - ay));
  const p = new Path2D();
  p.arc(ax, ay, ar, a + lean, a - lean + TAU);
  if (cuff) for (const s of [-1, 1]) p.lineTo(bx - s * Math.sin(a) * br, by + s * Math.cos(a) * br);
  else p.arc(bx, by, br, a - lean, a + lean);
  p.closePath();
  return p;
}

/**
 * Someone turned three quarters towards us, facing a screen on our right, so that both
 * shoulders and the open right eye show. `cover` brings the left hand up over the left eye.
 */
export function viewer(c: Pen, cover: number) {
  const coat = mix(C.machine, C.paper, .35), face = mix(skin, C.paper, .3), hair = mix(C.ink, skinDark, .25);
  const shoulder = [58, 101], elbow = [lerp(92, 127, cover), lerp(196, 109, cover)], wrist = [lerp(128, 80, cover), lerp(280, 33, cover)];
  // Shoulders run out of the picture. The left arm leaves the far one, its elbow out towards the screen.
  const body = new Path2D("M-104 180C-104 112-86 86-40 71L18 68C46 74 70 80 76 100C80 124 78 150 76 180Z");
  body.addPath(limb(shoulder, 19, elbow, 16));
  line(c, body, C.ink, 3.8);
  fill(c, body, coat);
  c.save();
  c.clip(body);
  bloom(c, -56, 126, 48, 44, C.machine, .3, 5);
  bloom(c, 40, 150, 40, 40, C.machine, .2, 9);
  grain(c, body, .3);
  c.restore();
  line(c, "M-70 180C-71 152-68 134-60 120M50 121C58 127 68 129 77 128", wash(C.ink, .75), 1.6);
  const neck = new Path2D("M-32 14C-31 34-33 52-38 71Q-8 90 20 69C15 60 14 52 14 44Z");
  fill(c, neck, mix(face, skinDark, .2));
  line(c, neck, C.ink, 1.7);
  const head = new Path2D("M-44 -8C-46 -46-20 -70 8 -66C32 -63 44 -44 43 -24C42 -16 45 -10 46 -2C48 14 44 32 34 46C28 55 14 58 4 53C-12 46-26 36-32 20Z");
  fill(c, head, face);
  c.save();
  c.clip(head);
  bloom(c, -20, 26, 22, 40, C.proton, .1, 4);
  bloom(c, 4, 15, 10, 7, C.selfish, .1, 14);
  c.restore();
  line(c, head, C.ink, 1.9);
  const cap = new Path2D("M-38 26C-60 4-60 -44-34 -64C-10 -84 34 -80 45 -46C46 -40 45 -34 44 -30C34 -42 20 -46 4 -44C-8 -38-14 -26-16 -12C-18 -2-22 2-24 10Z");
  fill(c, cap, hair);
  line(c, cap, C.ink, 1.6);
  line(c, "M-40 -10C-42 -36-24 -58 2 -62M-30 -4C-30 -26-16 -44 6 -52M-47 2C-52 -20-46 -42-34 -54", wash(C.paper, .4), 1.2);
  const ear = new Path2D("M-24 -4C-34 -10-40 2-34 12C-31 20-24 22-21 16Z");
  fill(c, ear, face);
  line(c, ear, C.ink, 1.6);
  // Both eyes look at the screen until the hand hides the far one.
  for (const [x, width] of [[3, 1], [38, .6]]) {
    c.save();
    c.translate(x, 0);
    c.scale(width, 1);
    line(c, "M-12 -23Q1 -31 12 -25", C.ink, 3);
    const eye = new Path2D("M-12 -7Q0 -19 12 -8Q0 0 -12 -7Z");
    fill(c, eye, C.card);
    c.save();
    c.clip(eye);
    dot(c, 3, -9, 6.4, sea);
    dot(c, 4, -9, 3.2, C.ink);
    c.restore();
    line(c, eye, C.ink, 1.6);
    line(c, "M-13 -7Q0 -20 13 -8", C.ink, 2.6);
    c.restore();
  }
  line(c, "M23 -10C24 0 31 8 31 13C30 18 23 18 20 16", C.ink, 1.8);
  line(c, "M8 34Q20 38 31 33", C.ink, 2);
  // The hand is cupped over the eye, its back to us and its thumb at the temple.
  c.save();
  c.translate(wrist[0], wrist[1]);
  c.rotate(lerp(.5, -.7, cover));
  c.scale(1.1, 1.1);
  const hand = new Path2D("M-12 6C-13 -10 -19 -20 -19 -36L-20 -55C-20 -62 -12 -63 -11 -57L-11 -66C-11 -74 -2 -74 -1 -67L-1 -70C-1 -78 8 -78 9 -70L9 -64C10 -71 19 -70 19 -63L19 -37C23 -42 28 -50 33 -48C38 -45 35 -37 31 -29C26 -19 17 -11 12 6Z");
  fill(c, hand, mix(face, C.proton, .1));
  line(c, hand, C.ink, 1.9);
  line(c, "M-11 -57L-10 -37M-1 -67V-39M9 -66L9 -38M19 -37Q18 -31 14 -27", C.ink, 1.4);
  c.restore();
  const fore = limb(elbow, 17, wrist, 15, true);
  fill(c, fore, coat);
  line(c, fore, C.ink, 1.9);
}

/** A screen on a stand, from the side. It faces left. */
export function screen(c: Pen) {
  const slab = new Path2D("M-7 -76Q-7 -80 -3 -80H4Q9 -80 9 -75V48Q9 53 4 53H-3Q-7 53 -7 49Z");
  const foot = new Path2D("M4 10H16L20 84H34V92H-22V84H8Z");
  fill(c, foot, mix(C.machine, C.paper, .2));
  line(c, foot, C.ink, 1.8);
  fill(c, slab, C.machine);
  line(c, slab, C.ink, 1.9);
  line(c, "M-3.6 -73V46", C.card, 3);
}

// ------------------------------------------------------ the eyeball, cut open

/**
 * A right eye cut level and seen from above, looking left. Sizes follow a real
 * eye at 15.4 units to the millimetre: light passes through `lens`, and what
 * lies 15.5° out to the viewer's right falls where the nerve leaves.
 */
export const EYE = { r: 185, lens: -77, patch: 15.5 * Math.PI / 180, half: 2.75 * Math.PI / 180, wall: 163 };

/** Where light through the lens at an angle below straight ahead meets the back wall. */
export function lands(angle: number): [number, number] {
  const { lens, wall } = EYE, b = lens * Math.cos(angle);
  const d = -b + Math.sqrt(b * b - lens * lens + wall * wall);
  return [lens + d * Math.cos(angle), d * Math.sin(angle)];
}

const arc = (r: number, from: number, to: number, back?: number) => {
  const p = new Path2D();
  p.arc(0, 0, r, from, to);
  if (back) {
    p.arc(0, 0, back, to, from, true);
    p.closePath();
  }
  return p;
};
const at = Math.atan2(lands(EYE.patch)[1], lands(EYE.patch)[0]), gap = 13.5 / EYE.wall;
/** The seeing layer, on either side of the nerve. */
const sheets = [arc(168, -2.1, at - gap, 157), arc(168, at + gap, 2.1, 157)];
/** The nerve from the back of the eye, as far as the brain. */
const nerveAt = (k: number, off: number): [number, number] => {
  const [x, y] = lands(EYE.patch), q = 1 - k, p = [[x - 4, y - 2], [x + 60, y + 25], [x + 100, y + 48], [x + 210, y + 44]];
  const w = [q ** 3, 3 * q * q * k, 3 * q * k * k, k ** 3], d = [-3 * q * q, 3 * q * q - 6 * q * k, 6 * q * k - 3 * k * k, 3 * k * k];
  const sum = (v: number[], i: number) => v.reduce((s, a, j) => s + a * p[j][i], 0);
  const dx = sum(d, 0), dy = sum(d, 1), l = Math.hypot(dx, dy);
  return [sum(w, 0) - dy / l * off, sum(w, 1) + dx / l * off];
};
export const along = (k: number, lane: number) => nerveAt(k, lane * lerp(3.4, 6, clamp(k * 5)));

export function eyeball(c: Pen) {
  c.drawImage(cached("eyeball", () => plate(620, 460, c => {
    c.translate(230, 230);
    const white = mix(C.energy, C.paper, .84), jelly = mix(C.water, C.membrane, .1);
    // The nerve goes behind the wall it leaves through.
    const side = (r: number) => Array.from({ length: 31 }, (_, i) => nerveAt(i / 30, r * lerp(.55, 1, clamp(i / 5))));
    const sheath = new Path2D();
    for (const [x, y] of [...side(-25), ...side(25).reverse()]) sheath.lineTo(x, y);
    sheath.closePath();
    const globe = new Path2D();
    globe.arc(0, 0, EYE.r, -2.63, 2.63);
    globe.quadraticCurveTo(-190, 78, -203, 38);
    globe.quadraticCurveTo(-210, 0, -203, -38);
    globe.quadraticCurveTo(-190, -78, Math.cos(2.63) * EYE.r, -Math.sin(2.63) * EYE.r);
    globe.closePath();
    fill(c, sheath, mix(C.membrane, C.paper, .55));
    grain(c, sheath, .5);
    line(c, sheath, C.ink, 2);
    fill(c, globe, white);
    c.save();
    c.clip(globe);
    for (let i = 0; i < 6; i++) bloom(c, 178 * Math.cos(i - 2.2), 178 * Math.sin(i - 2.2), 40, 30, ochre, .16, 21 + i);
    grain(c, globe, .3);
    c.restore();
    // Ink cuts follow the tough white coat.
    const cuts = new Path2D();
    for (let a = -2.5; a < 2.5; a += .026) {
      cuts.moveTo(Math.cos(a) * 187, Math.sin(a) * 187);
      cuts.lineTo(Math.cos(a + .02) * (a > .4 ? 174 : 179), Math.sin(a + .02) * (a > .4 ? 174 : 179));
    }
    hatch(c, globe, cuts, wash(C.ink, .6));
    line(c, globe, C.ink, 2.4);
    fill(c, arc(174, -2.35, 2.35, 167), umber);
    const inside = arc(168, -2.4, 2.4);
    inside.quadraticCurveTo(-140, 90, -170, 74);
    inside.quadraticCurveTo(-198, 40, -198, 0);
    inside.quadraticCurveTo(-198, -40, -170, -74);
    inside.quadraticCurveTo(-140, -90, Math.cos(2.4) * 168, -Math.sin(2.4) * 168);
    fill(c, inside, jelly);
    c.save();
    c.clip(inside);
    bloom(c, 40, 100, 120, 60, C.membrane, .14, 31);
    bloom(c, 60, -96, 110, 52, sea, .14, 47);
    bloom(c, -20, 10, 90, 60, C.card, .7, 12);
    grain(c, inside, .16);
    c.restore();
    // The way out: through the seeing layer, the dark coat and the white one.
    const door = new Path2D();
    for (const [x, y] of [...side(-22).slice(0, 7), ...side(22).slice(0, 7).reverse()]) door.lineTo(x, y);
    door.closePath();
    fill(c, door, mix(C.membrane, C.paper, .55));
    for (let k = -3.5; k <= 3.5; k++) {
      const p = new Path2D();
      for (let i = 0; i <= 30; i++) p.lineTo(...along(i / 30, k));
      line(c, p, k % 1 && Math.floor(k) % 2 ? C.membrane : mix(C.membrane, C.ink, .3), 2);
    }
    for (const s of sheets) {
      fill(c, s, mix(brick, C.paper, .3));
      line(c, s, umber, 1.2);
    }
    // The wires run round in front of the seeing layer and dive out through the gap.
    const [dx, dy] = nerveAt(.09, 0);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const p = new Path2D(), r = 154.5 - i * 1.7;
      p.arc(0, 0, r, s < 0 ? -2.05 + i * .2 : 2.05 - i * .2, at + s * (gap + .03), s > 0);
      p.quadraticCurveTo(Math.cos(at + s * .045) * r, Math.sin(at + s * .045) * r, dx - s * (2 + i) * Math.sin(at), dy + s * (2 + i) * Math.cos(at));
      line(c, p, i % 2 ? C.membrane : mix(C.membrane, C.ink, .3), 1.4);
    }
    const rods = new Path2D();
    for (let a = -2.08; a < 2.08; a += .021) {
      if (Math.abs(a - at) < gap + .01) continue;
      rods.moveTo(Math.cos(a) * 160, Math.sin(a) * 160);
      rods.lineTo(Math.cos(a) * 167, Math.sin(a) * 167);
    }
    line(c, rods, umber, 1.3);
    // Front of the eye: the same iris, and the lens behind its pupil.
    const lens = new Path2D("M-122 0C-122 -38-112 -62-100 -64C-82 -58-72 -34-72 0C-72 34-82 58-100 64C-112 62-122 38-122 0Z");
    fill(c, lens, mix(C.water, C.card, .5));
    c.save();
    c.clip(lens);
    bloom(c, -84, 24, 20, 44, C.membrane, .22, 6);
    c.restore();
    line(c, "M-117 0C-116 -30-109 -50-100 -54M-78 0C-79 28-87 46-98 52", wash(C.membrane, .5), 1.2);
    line(c, lens, mix(C.membrane, C.ink, .35), 2);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(1, s);
      line(c, "M-104 64L-116 98M-98 64L-104 104", wash(C.ink, .55), 1);
      const leaf = new Path2D("M-129 34C-122 32-120 38-122 46L-128 88C-140 98-152 92-150 80C-144 66-138 46-129 34Z");
      fill(c, leaf, sea);
      c.save();
      c.clip(leaf);
      bloom(c, -127, 40, 13, 15, C.proton, 1, 3);
      line(c, "M-131 38L-144 84M-127 40L-136 90M-124 42L-130 90", wash(pale, .8), 1.2);
      c.restore();
      line(c, leaf, C.ink, 1.7);
      c.restore();
    }
  })), -230, -230, 620, 460);
}

/** The lids of an eye seen from above, sliding in from both corners as `shut` runs from 0 to 1. */
export function shutters(c: Pen, shut: number) {
  if (!shut) return;
  const reach = 150, open = reach * (1 - shut), sides = new Path2D();
  sides.rect(-300, -reach - 20, 260, reach + 20 - open);
  sides.rect(-300, open, 260, reach + 20 - open);
  c.save();
  c.clip(sides);
  const lashes = new Path2D();
  for (let y = -100; y <= 100; y += 12.5) {
    const x = -231 + 46 * (y / 125) ** 2;
    lashes.moveTo(x, y);
    lashes.quadraticCurveTo(x - 24, y * 1.05, x - 40, y * 1.24);
  }
  line(c, lashes, C.ink, 4);
  const lid = new Path2D("M-112 -148C-196 -118-234 -58-234 0C-234 58-196 118-112 148C-146 100-160 52-160 0C-160 -52-146 -100-112 -148Z");
  fill(c, lid, skin);
  c.save();
  c.clip(lid);
  bloom(c, -190, 60, 40, 60, skinDark, .2, 7);
  grain(c, lid, .3);
  c.restore();
  line(c, lid, C.ink, 3);
  c.restore();
}

// ------------------------------------------------------------------ the brain

export const BRAIN = { w: 720, h: 660 };

/** Folds that grow the way stripes do: each patch agrees with its near neighbours and differs from those further off. */
function folds(cols: number, rows: number, seed: number) {
  const rand = brushRandom(seed);
  let u = Float32Array.from({ length: cols * rows }, () => rand() - .5);
  const blur = (from: Float32Array, reach: number) => {
    let now = from;
    for (const step of [1, cols]) for (let pass = 0; pass < 2; pass++) {
      const out = new Float32Array(now.length), n = step === 1 ? cols : rows, lines = step === 1 ? rows : cols, hop = step === 1 ? cols : 1;
      for (let l = 0; l < lines; l++) for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += now[l * hop + clamp(i + k, 0, n - 1) * step];
        out[l * hop + i * step] = sum / (2 * reach + 1);
      }
      now = out;
    }
    return now;
  };
  for (let round = 0; round < 26; round++) {
    const near = blur(u, 1), far = blur(u, 4);
    u = u.map((_, i) => Math.tanh(9 * (near[i] - far[i])));
  }
  return blur(blur(u, 1), 1);
}

/** Where a field changes sign: long meandering lines. `keep` says where one may run. */
function creases(u: Float32Array, cols: number, rows: number, cell: number, keep: (x: number, y: number) => boolean) {
  const p = new Path2D();
  for (let y = 0; y < rows - 1; y++) for (let x = 0; x < cols - 1; x++) {
    if (!keep(x * cell, y * cell)) continue;
    const v = [u[y * cols + x], u[y * cols + x + 1], u[(y + 1) * cols + x + 1], u[(y + 1) * cols + x]];
    const ends: [number, number][] = [];
    [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]].forEach(([ax, ay, bx, by], i) => {
      const a = v[i], b = v[(i + 1) % 4];
      if (a > 0 !== b > 0) ends.push([(x + lerp(ax, bx, a / (a - b))) * cell, (y + lerp(ay, by, a / (a - b))) * cell]);
    });
    for (let i = 0; i + 1 < ends.length; i += 2) {
      p.moveTo(...ends[i]);
      p.lineTo(...ends[i + 1]);
    }
  }
  return p;
}

/** From above, forehead to the left. */
export function brain(c: Pen) {
  const { w, h } = BRAIN;
  c.drawImage(cached("brain", () => plate(w, h, c => {
    const pink = css("--cell"), cell = 3, cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1;
    const shape = new Path2D();
    for (let i = 0; i < 400; i++) {
      const a = TAU * i / 400, lobe = 1 + .012 * Math.sin(a * 17) + .009 * Math.sin(a * 29 + 2) - .06 * Math.exp(-(((Math.abs(a - Math.PI)) / .07) ** 2));
      shape.lineTo(w / 2 + Math.cos(a) * (w / 2 - 14) * lobe, h / 2 + Math.sin(a) * (h / 2 - 14) * lobe * (1 + .05 * Math.cos(a)));
    }
    shape.closePath();
    fill(c, shape, mix(pink, C.paper, .5));
    c.save();
    c.clip(shape);
    const rand = brushRandom(61);
    for (let i = 0; i < 14; i++) bloom(c, w * rand(), h * rand(), 70 + 110 * rand(), 50 + 80 * rand(), i % 3 ? pink : skinDark, i % 3 ? .4 : .1, 9 + i);
    const u = folds(cols, rows, 17), cleft = (x: number) => h / 2 + 3 * Math.sin(x / 37) + 2 * Math.sin(x / 14);
    // Real folds break off here and there, and none crosses the cleft between the halves.
    const broken = (x: number, y: number) => Math.sin(x / 19 + 2 * Math.sin(y / 28)) + Math.sin(y / 16 + 2 * Math.sin(x / 32 + 1)) > 1.25;
    const lines = creases(u, cols, rows, cell, (x, y) => Math.abs(y - cleft(x)) > 8 && !broken(x, y));
    const middle = new Path2D();
    for (let x = 0; x <= w; x += 5) middle.lineTo(x, cleft(x));
    const dip = mix(pink, skinDark, .55);
    c.save();
    c.translate(1.7, 2.3);
    line(c, lines, wash(dip, .28), 7.5);
    line(c, middle, wash(dip, .4), 15);
    c.translate(-.6, -.9);
    line(c, lines, wash(dip, .4), 3.5);
    c.restore();
    line(c, lines, mix(skinDark, C.ink, .45), 1.35);
    line(c, middle, mix(skinDark, C.ink, .5), 2.4);
    grain(c, shape, .4);
    c.restore();
    line(c, shape, C.ink, 1.4);
  })), 0, 0, w, h);
}

/** A loaded brush. Its tip is at the origin and it leans to the upper right. */
export function brush(c: Pen, paint: string, loaded: number) {
  c.save();
  c.rotate(-.85);
  const handle = new Path2D("M42 -6C80 -10 110 -7 190 -2Q196 0 190 2C110 7 80 10 42 6Z");
  fill(c, handle, mix(C.selfish, C.ink, .35));
  line(c, handle, C.ink, 1.7);
  line(c, "M52 -3C86 -6 120 -4 170 -1", wash(C.paper, .5), 1.6);
  const ring = new Path2D("M24 -8L44 -6.5V6.5L24 8Z");
  fill(c, ring, mix(C.energy, C.paper, .25));
  line(c, ring, C.ink, 1.7);
  line(c, "M30 -7.5V7.5M38 -7V7", wash(C.ink, .6), 1);
  const hair = new Path2D("M-2 1C6 -6 14 -10 25 -8V8C14 11 6 6 -2 1Z");
  fill(c, hair, mix(skinDark, C.paper, .3));
  c.save();
  c.clip(hair);
  c.fillStyle = paint;
  c.fillRect(-4, -14, 24 * loaded, 28);
  line(c, "M2 0L22 -4M3 1L24 1M4 2L22 5", wash(C.ink, .3), .8);
  c.restore();
  line(c, hair, C.ink, 1.7);
  c.restore();
}
