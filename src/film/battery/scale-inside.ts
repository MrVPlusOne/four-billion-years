// One carbon atom's way out, far too small to see: a fat droplet, a small vein and
// a tiny air sac in one strip of tissue. And the airways, travelled from inside.
import { carbonDioxide } from "../membrane";
import { bead, word } from "../membrane-art";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "./scale-bathroom";
import { air, track } from "./scale-body";

/** The orange of the carbon we follow. Protons, which come later, are redder. */
export const orange = () => mix(C.proton, C.energy, .42);
const grey = () => mix(C.ink, C.dead, .42);

export const DROPLET = { x: 230, y: 300, r: 420 }, SAC = { x: 1780, y: 300, r: 200 };
/** Where the followed carbon starts, at the end of its chain. */
export const START: [number, number] = [590, 312];
const VEIN = "M860 1000C880 760 960 560 1120 520C1290 480 1400 560 1500 560C1610 560 1640 556 1780 566C1900 560 2010 470 2060 330C2100 200 2110 0 2110 -300";
export const vein = track(VEIN);

/** The droplet's chains of carbon, one zigzag each. The followed atom belongs at the end of the middle one. */
function chains(c: Pen, t: number, whole: number) {
  const tremble = (i: number, j: number) => 1.6 * Math.sin(t * 2.1 + i * 1.7 + j * 3);
  for (const [j, y, x1, pale] of [[0, 118, 520, .5], [2, 506, 500, .5], [1, 298, START[0], 0]]) {
    const n = Math.ceil((x1 + (j === 1 ? 150 : 90)) / 46);
    const at = (i: number): [number, number] => [x1 - i * 46, y + (i % 2 ? -14 : 14) + tremble(i, j)];
    c.save();
    c.globalAlpha *= 1 - pale;
    const bonds = new Path2D(), arms = new Path2D();
    for (let i = j === 1 ? 1 : 0; i < n; i++) {
      const [x, v] = at(i), side = i % 2 ? -1 : 1;
      bonds.lineTo(x, v);
      for (const d of [-1, 1]) { arms.moveTo(x, v); arms.lineTo(x + d * 11, v + side * 33); }
    }
    line(c, arms, mix(C.ink, C.dead, .3), 3);
    line(c, bonds, mix(C.ink, C.dead, .2), 8);
    for (let i = j === 1 ? 1 : 0; i < n; i++) {
      const [x, v] = at(i), side = i % 2 ? -1 : 1;
      for (const d of [-1, 1]) bead(c, x + d * 11, v + side * 34, 8.5, mix(C.membrane, C.paper, .84));
      bead(c, x, v, 19, grey());
    }
    c.restore();
    if (j !== 1) continue;
    // The bond that breaks: it stretches thin, then parts.
    const [x, v] = at(1);
    if (whole > 0) line(c, `M${x} ${v}L${lerp(x, START[0], whole)} ${lerp(v, START[1], whole)}`, mix(C.ink, C.dead, .2), 8 * whole);
    bead(c, x, v, 19, grey());
  }
}

/** The droplet of fat, running out of the picture on the left. */
export function droplet(c: Pen, t: number, whole: number) {
  const { x, y, r } = DROPLET;
  c.drawImage(cached("droplet", () => plate(460, 460, p => {
    p.translate(230, 230);
    p.scale(.5, .5);
    const shape = new Path2D(), ochre = mix(C.oil, C.ink, .35);
    for (let i = 0; i <= 90; i++) { const a = i * Math.PI / 45, k = r * (1 + .012 * Math.sin(3 * a)); shape.lineTo(Math.cos(a) * k, Math.sin(a) * k); }
    shape.closePath();
    line(p, shape, ochre, 9);
    fill(p, shape, mix(C.paper, C.oil, .34));
    p.save();
    p.clip(shape);
    bloom(p, 120, 250, 330, 200, C.oil, .5, 38);
    bloom(p, 250, 120, 180, 270, C.oil, .3, 27);
    bloom(p, -90, -190, 330, 180, C.paper, .5, 12);
    bloom(p, 60, 0, 380, 120, C.paper, .32, 15);
    grain(p, shape, .32);
    for (let i = 0; i < 5; i++) { const q = new Path2D(); q.arc(0, 0, r - 16 - i * 8, .1 + i * .12, 1.3 - i * .08); line(p, q, wash(ochre, .4), 1.6); }
    p.restore();
  })), x - 460, y - 460, 920, 920);
  chains(c, t, whole);
}

// ---------- blood ----------

const cell = () => cached("red-cell", () => plate(120, 80, p => {
  p.translate(60, 40);
  const shape = new Path2D("M-52 0C-54-22-30-32 0-32C30-32 54-22 52 0C54 22 30 32 0 32C-30 32-54 22-52 0Z"), red = mix(C.selfish, C.paper, .22);
  line(p, shape, mix(C.selfish, C.ink, .5), 4.4);
  fill(p, shape, red);
  p.save();
  p.clip(shape);
  bloom(p, 14, 18, 44, 20, mix(C.selfish, C.ink, .25), .5, 5);
  bloom(p, -18, -17, 34, 12, C.paper, .34, 8);
  bloom(p, 0, 1, 25, 11, mix(C.selfish, C.ink, .3), .42, 3);
  bloom(p, 2, 5, 18, 7, C.selfish, .5, 6);
  grain(p, shape, .4);
  p.restore();
}));

/** The vein, its red cells carried along at `u` (a fraction of its length). Leaves the passenger to the caller. */
export function blood(c: Pen, t: number, u: number) {
  c.drawImage(cached("vein", () => plate(720, 660, p => {
    p.scale(.5, .5);
    p.translate(-760, 310);
    const rose = mix(C.selfish, C.paper, .4), rand = brushRandom(14), all = new Path2D("M700 -400H2300V1100H700Z");
    line(p, VEIN, mix(C.selfish, C.ink, .45), 170);
    line(p, VEIN, rose, 163);
    p.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 26; i++) { const [x, y] = vein(i / 25); bloom(p, x + 50 * (rand() - .5), y + 90 * (rand() - .3), 90, 60, mix(C.selfish, i % 3 ? C.paper : C.ink, .3), .4, 3 + i); }
    // Flat cells make the wall, one beside the next.
    const seams = new Path2D();
    for (let i = 0; i < 24; i++) { const [x, y] = vein(i / 23), [u, v] = vein(i / 23 + .004), a = Math.atan2(v - y, u - x); for (const d of [-1, 1]) { seams.moveTo(x - Math.sin(a) * d * 66, y + Math.cos(a) * d * 66); seams.lineTo(x - Math.sin(a) * d * 88 + 14, y + Math.cos(a) * d * 88); } }
    line(p, seams, wash(mix(C.selfish, C.ink, .4), .6), 2.4);
    line(p, VEIN, mix(C.selfish, C.ink, .35), 140);
    line(p, VEIN, mix(mix(C.selfish, C.energy, .4), C.paper, .76), 136);
    for (let i = 0; i < 20; i++) { const [x, y] = vein(i / 19); bloom(p, x, y + 34, 80, 24, mix(C.selfish, C.energy, .3), .1, 9 + i); }
    grain(p, all, .22);
  })), 760, -310, 1440, 1320);
  for (let i = -9; i < 14; i++) {
    const k = u + i * .046 + .012 * Math.sin(i * 5.1);
    if (k < 0 || k > 1 || Math.abs(i) < 2) continue;
    const [x, y] = vein(k), [x1, y1] = vein(k + .004), a = Math.atan2(y1 - y, x1 - x), off = 26 * Math.sin(i * 2.4 + 1);
    c.save();
    c.translate(x - Math.sin(a) * off, y + Math.cos(a) * off);
    c.rotate(a + .35 * Math.sin(i * 3.3) + .12 * Math.sin(t * 1.4 + i));
    c.scale(1, .82 + .18 * Math.sin(i * 1.9 + t));
    c.drawImage(cell(), -60, -40, 120, 80);
    c.restore();
  }
}

// ---------- the air sac ----------

const BUNCH: [number, number, number][] = [[-250, -210, 165], [262, -196, 158], [-150, -420, 140], [180, -420, 146]];
/** One tiny sac among its neighbours, opening upwards into the last twig of the airway. */
export function sac(c: Pen, swell: number) {
  const { x, y, r } = SAC;
  c.save();
  c.translate(x, y - 300);
  c.scale(swell, swell);
  c.translate(0, 300);
  c.drawImage(cached("sac", () => plate(540, 620, p => {
    p.scale(.6, .6);
    p.translate(450, 780);
    const rose = mix(C.selfish, C.paper, .5), edge = mix(C.selfish, C.ink, .42), air = mix(C.membrane, C.paper, .86);
    const round = (u: number, v: number, q: number, n: number) => {
      const s = new Path2D();
      for (let i = 0; i <= 60; i++) { const a = i * Math.PI / 30, k = q * (1 + .03 * Math.sin(3 * a + n) + .02 * Math.sin(5 * a - n)); s.lineTo(u + Math.cos(a) * k, v + Math.sin(a) * k); }
      s.closePath();
      return s;
    };
    const duct = "M0 -120C-6 -260 10 -420 0 -800", all = [round(0, 0, r, 1), ...BUNCH.map(([u, v, q], n) => round(u, v, q, n + 2))];
    const necks = `${duct}M-250 -210Q-80 -250 0 -330M262 -196Q90 -240 0 -330M-150 -420Q-60 -440 0 -520M180 -420Q70 -450 0 -520`;
    line(p, necks, edge, 116);
    for (const s of all) line(p, s, edge, 32);
    line(p, necks, rose, 109);
    for (const s of all) line(p, s, rose, 25);
    line(p, necks, edge, 92);
    line(p, necks, air, 87);
    for (const s of all) { line(p, s, wash(edge, .5), 4); fill(p, s, air); }
    line(p, "M0 -100V-300", air, 87);
    line(p, necks, air, 86);
    fill(p, round(6, -236, 122, 4), air);
    for (const [u, v, q] of [[0, 0, r], ...BUNCH]) {
      bloom(p, u + q * .3, v + q * .45, q * .6, q * .42, mix(C.membrane, C.paper, .6), .3, 7);
      bloom(p, u - q * .3, v - q * .3, q * .5, q * .4, C.card, .5, 9);
    }
  })), -450, -780, 900, 1033);
  c.restore();
}

/** Where the two oxygens come from, seen from the carbon. */
const DONORS: [x: number, y: number][] = [[-128, -84], [126, 84]];

/** The carbon we follow. `joined` brings its two oxygens in from there, where they can be seen from 0 on. */
export function passenger(c: Pen, x: number, y: number, r: number, joined: number, turn: number, waiting = 0) {
  const o = orange();
  if (joined >= 1) carbonDioxide(c, x, y, r, { angle: turn, carbon: o });
  else bead(c, x, y, .94 * r, o);
  const letter = (u: number, v: number, s: string) => { c.save(); c.translate(u, v); word(c, s, 0, r * .06, r * 1.15, C.card); c.restore(); };
  for (const d of [-1, 1]) {
    const [sx, sy] = DONORS[d < 0 ? 0 : 1], u = lerp(x + sx, x + d * 1.5 * r * Math.cos(turn), joined), v = lerp(y + sy, y + d * 1.5 * r * Math.sin(turn), joined);
    if (joined < 1) faded(c, waiting, () => { bead(c, u, v, r, C.selfish); letter(u, v, "O"); });
    if (joined >= 1) letter(u, v, "O");
  }
  if (waiting > 0 && joined < 1) bead(c, x, y, .94 * r, o);
  letter(x, y, "C");
}

// ---------- down the airways ----------

/** How much smaller each branch is than the one before, where it opens, and how far it is turned. */
const Q = .3, TURN = 1.25, OPEN: [number, number] = [-.3, .05], OTHER: [number, number, number] = [.31, -.06, .25];
/** The point that stays put as branch after branch goes by. */
const FAR = (() => {
  const a = 1 - Q * Math.cos(TURN), b = Q * Math.sin(TURN), d = a * a + b * b;
  return [(a * OPEN[0] - b * OPEN[1]) / d, (b * OPEN[0] + a * OPEN[1]) / d];
})();

const R = 460;
const segment = () => cached("airway", () => plate(2 * R, 2 * R, p => {
  p.translate(R, R);
  p.scale(R / 1.06, R / 1.06);
  const flesh = mix(C.selfish, C.ink, .35), rand = brushRandom(41);
  const round = (x: number, y: number, r: number, n: number) => {
    const s = new Path2D();
    for (let i = 0; i <= 80; i++) { const a = i * Math.PI / 40, k = r * (1 + .025 * Math.sin(3 * a + n) + .018 * Math.sin(5 * a + 2 * n)); s.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); }
    s.closePath();
    return s;
  };
  const mouth = round(0, 0, 1, 0);
  fill(p, mouth, mix(flesh, C.paper, .3));
  p.save();
  p.clip(mouth);
  // Hoops of cartilage show pale under the lining, closer together further in.
  for (let i = 0; i < 6; i++) {
    const k = .98 * .87 ** i, x = -.006 * i, far = i / 6, s = round(x, 0, k, i * .4), hoop = round(x, 0, k * .962, i * .4 + .2);
    fill(p, s, mix(flesh, C.ink, .05 + .5 * far));
    fill(p, hoop, wash(mix(flesh, C.paper, .32 - .16 * far), .5));
    p.save();
    p.clip(hoop);
    bloom(p, x + k * .55, k * .62, k * .8, k * .46, mix(flesh, C.ink, .55), .5, 3 + i);
    bloom(p, x - k * .5, -k * .66, k * .5, k * .26, C.paper, .12, 13 + i);
    p.restore();
    line(p, s, wash(C.ink, .3), .01);
  }
  const vessels = new Path2D();
  for (let i = 0; i < 26; i++) {
    let a = rand() * 7, k = .97;
    const at = () => [Math.cos(a) * k, Math.sin(a) * k] as const;
    let from = at();
    vessels.moveTo(...from);
    for (let j = 0; j < 7; j++) { a += (rand() - .5) * .13; k -= .045; const to = at(); vessels.quadraticCurveTo(...from, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2); from = to; }
  }
  line(p, vessels, wash(C.selfish, .34), .005);
  // The keel between the two openings.
  for (const [x, y, r] of [[...OPEN, Q], OTHER] as [number, number, number][]) {
    for (let i = 5; i >= 0; i--) fill(p, round(x, y, r * (1 + i * .045), 1), wash(mix(flesh, C.paper, .22 - i * .02), .3));
    line(p, round(x, y, r * 1.02, 1), wash(mix(C.paper, flesh, .35), .5), .024);
  }
  p.restore();
  p.save();
  p.setTransform(p.getTransform().scale(1.06 / R, 1.06 / R));
  const big = new Path2D();
  big.addPath(mouth, new DOMMatrix().scale(R / 1.06, R / 1.06));
  grain(p, big, .3);
  p.restore();
  for (const [x, y, r] of [[...OPEN, Q], OTHER] as [number, number, number][]) fill(p, round(x, y, r * (r === Q ? .92 : 1.01), 1), mix(C.ink, "#000000", .55));
}));

/** The view from the breath as it travels in. Every whole step of `p` is one more fork. */
export function tunnel(frame: Pen, t: number, p: number, x: number, y: number) {
  // Painted whole before it is laid over the picture, so that it can fade as one.
  const sheet = cached("tunnel", () => plate(960, 540, () => {})), c = sheet.getContext("2d")!;
  const dark = mix(C.ink, "#000000", .55);
  c.fillStyle = dark;
  c.fillRect(0, 0, 960, 540);
  c.save();
  c.translate(x, y);
  const first = Math.floor(p) - 1;
  for (let n = first; n < first + 5; n++) {
    // Branch n is the first one, shrunk and turned n times about the far point.
    const k = 640 * Q ** (n - p), a = TURN * (n - p);
    if (k < 3) continue;
    c.save();
    c.rotate(a);
    c.scale(k, k);
    c.translate(-FAR[0], -FAR[1]);
    c.drawImage(segment(), -1.09, -1.09, 2.18, 2.18);
    // What is further in has less light.
    c.globalAlpha = .86 * (1 - clamp(k / 1100)) ** 1.2;
    c.fillStyle = dark;
    c.beginPath();
    c.arc(0, 0, 1.01, 0, 7);
    c.fill();
    c.restore();
  }
  // Air going the same way, a little faster than we are.
  const rand = brushRandom(5);
  for (let i = 0; i < 80; i++) {
    const a = rand() * 7, speed = .17 + .14 * rand(), u = (rand() + t * speed) % 1, reach = 640 * (.3 + .7 * rand());
    const d = reach * Math.exp(-4.4 * u), b = a - 1.1 * u;
    air(c, [[d * Math.cos(b), d * Math.sin(b), 14 * Math.exp(-3 * u) * (.5 + .5 * rand()) + .8, 7 * rand() + t * .8]], clamp(u * 6) * clamp((1 - u) * 4) * (.7 + .3 * Math.exp(-2 * u)), mix(C.selfish, C.paper, .7));
  }
  c.restore();
  frame.drawImage(sheet, 0, 0, 960, 540);
}

