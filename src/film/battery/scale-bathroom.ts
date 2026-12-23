// The bathroom, looking down: a round scale true to size beside ten kilos of fat,
// and the viewer's own feet. One centimetre is 13.9 units.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, say, wash } from "../kit";

/** The scale's centre and radius, and the kilos at both ends of its window. */
const SCALE = { x: 480, y: 330, r: 250 };
const FIRST = 60, LAST = 90, SWEEP = 48;
/** The needle's angle for a weight, clockwise from straight up. */
export const angleOf = (kilos: number) => ((kilos - FIRST) / (LAST - FIRST) * 2 - 1) * SWEEP * Math.PI / 180;

const skin = "#dfb48c", blush = "#c9675a";

export function washed(c: Pen, path: Path2D, ink: string, seed: number, [x, y, w, h]: number[], edge = 2.4) {
  line(c, path, mix(ink, C.ink, .62), edge * 2);
  c.save();
  c.clip(path);
  fill(c, path, mix(ink, C.paper, .3));
  bloom(c, x + w * .3, y + h * .35, w * .7, h * .6, ink, .7, seed);
  bloom(c, x + w * .55, y + h * .6, w * .5, h * .5, mix(ink, C.ink, .4), .28, seed + 4);
  bloom(c, x - w * .3, y - h * .35, w * .5, h * .4, C.paper, .36, seed + 9);
  grain(c, path, .4);
  c.restore();
}

/** A soft darkness where something rests, blurred by `by` units. Only for plates. */
export function shade(p: Pen, path: Path2D, alpha: number, by: number) {
  p.save();
  p.filter = `blur(${by * p.getTransform().a}px)`;
  fill(p, path, wash(mix(C.ink, C.membrane, .3), alpha));
  p.restore();
}

const FLOOR = { x: -140, y: -230, w: 1560, h: 900 }, TILE = 156;
export function floor(c: Pen) {
  c.drawImage(cached("floor", () => plate(FLOOR.w, FLOOR.h, p => {
    p.translate(-FLOOR.x, -FLOOR.y);
    const rand = brushRandom(37), base = mix(C.membrane, C.ok, .3);
    p.fillStyle = mix(base, C.paper, .68);
    p.fillRect(FLOOR.x, FLOOR.y, FLOOR.w, FLOOR.h);
    for (let x = -156; x < 1440; x += TILE) for (let y = -300; y < 700; y += TILE) {
      const tile = new Path2D(), ink = mix(base, C.paper, .8 + .05 * rand());
      tile.roundRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5, 5);
      fill(p, tile, ink);
      p.save();
      p.clip(tile);
      bloom(p, x + TILE * rand(), y + TILE * rand(), 100, 70, base, .06, 5 + Math.floor(99 * rand()));
      bloom(p, x + 40, y + 30, 80, 50, C.paper, .3, 9 + Math.floor(99 * rand()));
      grain(p, tile, .07);
      p.restore();
      line(p, tile, wash(mix(base, C.ink, .4), .3), 1);
    }
  })), FLOOR.x, FLOOR.y, FLOOR.w, FLOOR.h);
}

/** Light from a window, lying on the tiles at `x`. */
export function sunlight(c: Pen, x: number, lean: number, warmth: string) {
  for (const dx of [0, 150]) {
    const pane = new Path2D(`M${x + dx} -240h118l${lean} 960h-150Z`);
    fill(c, pane, wash(warmth, .3));
  }
}

const inner = 140, outer = 226;
const windowPath = (grow = 0) => {
  const p = new Path2D(), a = (SWEEP + 5) * Math.PI / 180 + grow / outer;
  p.arc(0, 0, outer + grow, -Math.PI / 2 - a, -Math.PI / 2 + a);
  p.arc(0, 0, inner - grow, -Math.PI / 2 + a, -Math.PI / 2 - a, true);
  p.closePath();
  return p;
};
const disk = (r: number) => { const p = new Path2D(); p.arc(0, 0, r, 0, 7); return p; };
const enamel = () => mix(mix(C.membrane, C.ok, .4), C.ink, .12);

/** The scale without its needle. */
export function scaleBody(c: Pen) {
  c.drawImage(cached("scale", () => plate(560, 560, p => {
    p.translate(280, 280);
    const { r } = SCALE, under = new Path2D(), ink = enamel();
    under.arc(5, 12, r, 0, 7);
    shade(p, under, .5, 9);
    washed(p, disk(r), mix(C.machine, C.paper, .3), 5, [0, 0, r, r], 1.6);
    washed(p, disk(r - 11), ink, 8, [0, 0, r, r], 1);
    // A ribbed mat to stand on.
    const mat = new Path2D(), ribs = new Path2D();
    mat.arc(0, 0, r - 26, -.42, Math.PI + .42);
    mat.quadraticCurveTo(0, -140, (r - 26) * Math.cos(-.42), (r - 26) * Math.sin(-.42));
    fill(p, mat, mix(ink, C.ink, .16));
    for (let x = -240; x < 240; x += 9) { ribs.moveTo(x, -130); ribs.lineTo(x, 240); }
    p.save();
    p.clip(mat);
    line(p, ribs, wash(C.ink, .26), 2.6);
    p.translate(2.4, 0);
    line(p, ribs, wash(C.paper, .3), 1);
    p.restore();
    line(p, mat, wash(C.ink, .5), 1.4);
    const pane = windowPath();
    fill(p, windowPath(9), mix(C.machine, C.paper, .5));
    line(p, windowPath(9), mix(C.machine, C.ink, .6), 1.8);
    fill(p, pane, C.card);
    p.save();
    p.clip(pane);
    bloom(p, 60, -180, 160, 60, C.energy, .1, 6);
    grain(p, pane, .12);
    p.restore();
    line(p, pane, C.ink, 2);
    for (let kg = FIRST; kg <= LAST; kg++) {
      p.save();
      p.rotate(angleOf(kg));
      line(p, `M0 ${-outer + 2}v${kg % 10 ? kg % 5 ? 9 : 15 : 21}`, C.ink, kg % 10 ? 1.5 : 3.4);
      p.translate(0, -outer + 37);
      if (kg % 10 === 0) say(p, String(kg), 0, 0, { size: 22, weight: 700, halo: false });
      p.restore();
    }
  })), SCALE.x - 280, SCALE.y - 280, 560, 560);
}

/** The needle at `angle`, seen only through the window. `was` leaves a pale needle where it once stood, and `lost` tints the kilos between. */
export function needle(c: Pen, angle: number, was: number, lost: number) {
  c.save();
  c.translate(SCALE.x, SCALE.y);
  c.clip(windowPath(-1));
  if (lost > 0) {
    const p = new Path2D();
    c.globalCompositeOperation = "multiply";
    p.arc(0, 0, outer, was - Math.PI / 2, was + (angle - was) * lost - Math.PI / 2, true);
    p.arc(0, 0, inner - 5, was + (angle - was) * lost - Math.PI / 2, was - Math.PI / 2);
    p.closePath();
    fill(c, p, wash(C.energy, .5));
    c.globalCompositeOperation = "source-over";
  }
  const hand = (a: number, ink: string, w: number) => {
    c.save();
    c.rotate(a);
    fill(c, `M${-w} -100L${-w} -178L0 ${-outer + 12}L${w} -178L${w} -100Z`, ink);
    c.restore();
  };
  if (lost > 0) hand(was, wash(C.selfish, .34), 3);
  hand(angle, C.selfish, 3.6);
  c.restore();
}

// ---------- feet ----------

const TOES = [[-23, -96, -26, -146, 20], [5, -108, 7, -154, 12.8], [25, -106, 30, -144, 11.8], [42, -100, 49, -128, 11.2], [55, -86, 65, -108, 11]];
const NAILS = [[-27, -152, 11.5, 10.5, -.05], [7, -158, 6.6, 6.6, .02], [31, -148, 6, 5.8, .1], [51, -132, 5.6, 5.2, .22], [68, -111, 5.2, 4.6, .4]];
const FOOT = "M-42-104C-49-94-50-74-46-52C-40-18-36 12-35 44C-35 78-42 98-43 124C-44 160-46 250-48 420H56C54 250 48 160 46 126C44 100 46 82 51 52C58 14 70-38 69-70C68-90 64-100 56-104C44-116 26-122 8-122C-12-122-34-116-42-104Z";

/** A right foot from above, toes up, about 330 long. Its ankle is at y = 125. */
const foot = (hem: string) => cached(`foot-${hem}`, () => plate(200, 620, p => {
  p.translate(90, 190);
  const body = new Path2D(FOOT), edge = mix(skin, C.ink, .66);
  const toes = (w: number, ink: string) => TOES.forEach(([x0, y0, x1, y1, r]) => line(p, `M${x0} ${y0}L${x1} ${y1}`, ink, 2 * (r + w)));
  toes(2.1, edge);
  line(p, body, edge, 4.2);
  toes(0, mix(skin, C.paper, .3));
  const all = new Path2D(body);
  TOES.forEach(([x0, y0, x1, y1, r]) => {
    const a = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, q = new Path2D();
    q.arc(x1, y1, r, a + Math.PI, a);
    q.arc(x0, y0, r, a, a + Math.PI);
    q.closePath();
    all.addPath(q);
  });
  fill(p, all, mix(skin, C.paper, .3));
  p.save();
  p.clip(all);
  bloom(p, 60, -20, 26, 96, mix(skin, "#8a5a3c", .4), .5, 4);
  bloom(p, -46, 20, 20, 90, mix(skin, "#8a5a3c", .4), .4, 7);
  bloom(p, 6, 150, 54, 90, skin, .6, 13);
  bloom(p, -2, -20, 24, 84, C.paper, .42, 9);
  bloom(p, -34, -88, 22, 20, blush, .09, 12);
  for (const [x0, y0, x1, y1, r] of TOES) {
    bloom(p, x1 + r * .3, y1 - r * .2, r * .9, r * 1.1, blush, .2, 5);
    bloom(p, x0 + r * .4, y0 + 6, r * .8, r * .8, mix(skin, "#8a5a3c", .5), .13, 8);
  }
  grain(p, all, .16);
  const cuts = new Path2D();
  for (let y = -90; y < 180; y += 3.4) { cuts.moveTo(76, y); cuts.lineTo(46 + 5 * Math.sin(y * .1), y + 7); }
  hatch(p, all, cuts, wash(mix(skin, C.ink, .6), .3));
  p.restore();
  // Between the toes, over the knuckles, along the tendons and at the ankle.
  line(p, "M-4-112Q-7-124-6-138M16-116Q17-126 18-138M36-112Q38-119 39-126M50-102Q54-107 56-111", edge, 1.8);
  line(p, "M-36-126q12-5 24 0M-34-121q10-4 20 0M-1-135q8-3 15 0M20-130q7-3 14 1M39-119q6-2 12 3", wash(edge, .6), 1.1);
  line(p, "M-22-84C-16-40-10 0-6 44M8-92C8-50 6-10 2 34M26-88C24-50 16-12 8 26M42-80C38-46 26-14 14 18", wash(mix(skin, C.ink, .4), .3), 2.4);
  line(p, "M-38 104Q-26 116-34 134M41 100Q30 114 38 132", wash(edge, .75), 1.7);
  for (const [x, y, w, h, a] of NAILS) {
    p.save();
    p.translate(x, y);
    p.rotate(a);
    const nail = new Path2D(`M${-w} ${h}C${-w} ${-h * .4} ${-w * .8} ${-h} 0 ${-h}C${w * .8} ${-h} ${w} ${-h * .4} ${w} ${h}Q0 ${h * 1.5} ${-w} ${h}Z`);
    fill(p, nail, mix("#eebfae", C.paper, .42));
    line(p, nail, wash(edge, .8), 1.1);
    p.restore();
  }
  // The trouser leg comes up towards the eye.
  const leg = new Path2D("M-62 196C-44 172 46 168 70 190L88 430H-82Z");
  washed(p, leg, hem, 3, [0, 300, 80, 130], 2);
  p.save();
  p.clip(leg);
  line(p, "M-64 212C-44 188 48 184 74 206", wash(C.ink, .5), 1.4);
  line(p, "M-40 215Q-52 300-46 430M-8 205Q-2 300-14 430M34 204Q30 300 46 430M58 212Q66 280 64 340", wash(C.ink, .3), 1.6);
  p.restore();
}));

/** One of the viewer's feet. `up` is how far it is lifted: 0 stands on the scale, 1 is out of the frame. */
export function step(c: Pen, side: -1 | 1, up: number, hem: string) {
  if (up >= 1) return;
  const k = 1 + .12 * up;
  c.save();
  c.translate(SCALE.x + side * (80 + 26 * up), SCALE.y + 52 + 470 * up);
  c.rotate(side * (.09 + .1 * up));
  c.scale(side * k, k);
  if (up < .4) {
    c.save();
    c.globalAlpha *= 1 - up / .4;
    c.drawImage(cached("foot-shade", () => plate(240, 620, p => {
      p.translate(110, 190);
      const under = new Path2D(FOOT);
      for (const [, , x, y, r] of TOES) { under.moveTo(x + r, y); under.arc(x, y, r, 0, 7); }
      shade(p, under, .8, 7);
    })), -106, -180, 240, 620);
    c.restore();
  }
  c.drawImage(foot(hem), -90, -190, 200, 620);
  c.restore();
}

// ---------- ten kilos of fat ----------

/** Eleven litres, about as wide as a ball of 27.6 cm. */
export const LUMP = { x: 1012, y: 338, r: 192 };
export const lumpEdge = (a: number) => 1 + .045 * Math.sin(3 * a + .6) + .035 * Math.sin(5 * a + 2) + .02 * Math.sin(8 * a);

export function lump(c: Pen) {
  c.drawImage(cached("lump", () => plate(460, 460, p => {
    p.translate(230, 230);
    const rand = brushRandom(77), { r } = LUMP, gold = C.oil, ochre = mix(mix(C.oil, mix(C.proton, C.ink, .2), .34), C.paper, .12);
    const all = new Path2D();
    for (let i = 0; i <= 120; i++) { const a = i * Math.PI / 60; all.lineTo(Math.cos(a) * r * lumpEdge(a), Math.sin(a) * r * lumpEdge(a)); }
    all.closePath();
    p.save();
    p.translate(5, 12);
    shade(p, all, .5, 9);
    p.restore();
    line(p, all, mix(ochre, C.ink, .5), 5);
    fill(p, all, mix(gold, C.paper, .3));
    p.save();
    p.clip(all);
    bloom(p, 60, 80, 150, 120, ochre, .5, 15);
    // Soft lobes, the far ones first, each lit from the upper left.
    const lobes: [number, number, number][] = [];
    for (let tries = 0; tries < 900; tries++) {
      const a = rand() * 7, d = Math.sqrt(rand()) * r * 1.02, q = 56 - 24 * (d / r) + 8 * rand();
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (lobes.every(([u, v, w]) => Math.hypot(u - x, v - y) > .68 * (w + q))) lobes.push([x, y, q]);
    }
    lobes.sort((a, b) => Math.hypot(b[0], b[1]) - Math.hypot(a[0], a[1]));
    lobes.forEach(([x, y, q], n) => {
      const s = new Path2D(), o = n * 1.7;
      for (let i = 0; i <= 48; i++) { const a = i * Math.PI / 24, k = q * 1.22 * (1 + .06 * Math.sin(3 * a + o) + .035 * Math.sin(4 * a - o)); s.lineTo(x + Math.cos(a) * k * 1.06, y + Math.sin(a) * k * .96); }
      s.closePath();
      line(p, s, wash(mix(ochre, C.ink, .28), .75), 2.6);
      fill(p, s, mix(gold, C.paper, .52));
      p.save();
      p.clip(s);
      bloom(p, x + q * .42, y + q * .5, q * 1.05, q * .8, ochre, .55, 31 + n);
      bloom(p, x + q * .2, y + q * .1, q * .9, q * .8, gold, .36, 61 + n);
      bloom(p, x - q * .42, y - q * .5, q * .6, q * .42, C.paper, .62, 91 + n);
      p.restore();
    });
    bloom(p, 100, 110, 130, 110, mix(ochre, C.ink, .3), .22, 25);
    bloom(p, -90, -100, 110, 80, C.paper, .24, 45);
    grain(p, all, .14);
    p.restore();
  })), LUMP.x - 230, LUMP.y - 230, 460, 460);
}

export { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen };
