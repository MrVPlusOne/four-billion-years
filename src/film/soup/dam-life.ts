// Who uses the trick: a pond's edge with a fern, a person and a fish,
// and a bacterium from the water, whose membrane is the one seen close up before.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, faded, ground, lerp, mix, wash } from "../kit";
import { membrane, synthase, synthaseGap, synthaseSize } from "../membrane";
import { washed } from "./dam-art";

const TURN = 2 * Math.PI;
const leaf = mix(C.ok, C.energy, .16), earth = mix(mix(C.energy, C.proton, .4), C.ink, .42);
const pondInk = mix(C.membrane, C.ok, .22);

// ---------- two homes of the turbine, in units of its own membrane ----------

/** The thickness of the membrane. The turbine at (0, 0) is the one we have been looking at. */
export const THICK = 90;
type Way = (s: number) => { x: number; y: number; nx: number; ny: number };
const ROUND = 600;

/** A rounded wall whose inner side is `2 * round` high, from the turbine at its top clockwise: to the place at a distance along it, and the way out. */
function capsule(half: number, round: number, y0 = 0): { around: number; along: Way } {
  const quarter = Math.PI * round, around = 4 * half + 2 * quarter;
  return {
    around,
    along: s => {
      s = ((s % around) + around) % around;
      if (s < half) return { x: s, y: y0, nx: 0, ny: -1 };
      if (s < half + quarter) {
        const a = (s - half) / round;
        return { x: half + round * Math.sin(a), y: y0 + round - round * Math.cos(a), nx: Math.sin(a), ny: -Math.cos(a) };
      }
      if (s < 3 * half + quarter) return { x: 2 * half + quarter - s, y: y0 + 2 * round, nx: 0, ny: 1 };
      if (s < 3 * half + 2 * quarter) {
        const a = (s - 3 * half - quarter) / round;
        return { x: -half - round * Math.sin(a), y: y0 + round + round * Math.cos(a), nx: -Math.sin(a), ny: Math.cos(a) };
      }
      return { x: s - around, y: y0, nx: 0, ny: -1 };
    },
  };
}

/** Turbines in a wall, each with its head inside. */
function seated(c: Pen, along: Way, seats: number[], turn: number) {
  for (const s of seats) {
    const { x, y, nx, ny } = along(s);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(nx, -ny));
    synthase(c, 0, 0, synthaseSize(THICK), { turn: turn + s / 700 });
    c.restore();
  }
}

// ---------- one of our cells ----------

/** The middle of the cell that the turbine's organelle floats in, and how far it reaches. */
export const OURS = { x: 150, y: 700, r: 3150 };
const LONG = 1000, SPACE = 330, outer = capsule(LONG, ROUND + SPACE, -SPACE);
/** The inner of its two membranes, folded in from both sides. The first turbine sits between two folds. */
const folded = (() => {
  const down = (x: number) => `H${x - 165}A70 70 0 0 1 ${x - 95} 70V700A95 95 0 0 0 ${x + 95} 700V70A70 70 0 0 1 ${x + 165} 0`;
  const up = (x: number) => `H${x + 165}A70 70 0 0 1 ${x + 95} 1130V500A95 95 0 0 0 ${x - 95} 500V1130A70 70 0 0 1 ${x - 165} 1200`;
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", `M0 0${down(430)}H${LONG}A600 600 0 0 1 ${LONG} 1200${up(800)}${up(0)}${up(-800)}H${-LONG}A600 600 0 0 1 ${-LONG} 0${down(-430)}H0`);
  const around = path.getTotalLength(), n = 1600, points = Array.from({ length: n }, (_, i) => path.getPointAtLength(around * i / n));
  const at = (i: number) => points[(i % n + n) % n];
  const along: Way = s => {
    const u = (s / around * n % n + n) % n, i = Math.floor(u), a = at(i), b = at(i + 1), p = at(i - 1), q = at(i + 2), dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1;
    return { x: lerp(a.x, b.x, u - i), y: lerp(a.y, b.y, u - i), nx: dy / l, ny: -dx / l };
  };
  // The nearest place on the membrane to each of these has a turbine.
  const seats = [[0, 0], [820, 0], [1600, 600], [400, 1200], [-400, 1200], [-1600, 600], [-820, 0]].map(([x, y]) => {
    const i = points.reduce((best, p, i) => Math.hypot(p.x - x, p.y - y) < Math.hypot(points[best].x - x, points[best].y - y) ? i : best, 0);
    return (i > n / 2 ? i - n : i) * around / n;
  });
  return { around, along, seats };
})();

/** A cell like ours. Its turbines are in the folded inner membrane of the small organelles that float in it, not in its own skin. `whole` brings in what only shows from afar. */
export function cell(c: Pen, t: number, turn: number, whole: number) {
  const { x, y, r } = OURS, flesh = mix(mix(C.proton, C.energy, .45), C.paper, .74), body = mix(mix(C.selfish, C.energy, .42), C.paper, .5);
  faded(c, whole, () => {
    dot(c, x, y, r, mix(C.membrane, C.ink, .45));
    dot(c, x, y, r - 45, mix(C.oil, C.paper, .3));
    dot(c, x, y, r - 130, mix(C.membrane, C.ink, .3));
    dot(c, x, y, r - 165, flesh);
    const rand = brushRandom(29);
    for (let i = 0; i < 120; i++) {
      const a = rand() * TURN, d = (r - 330) * Math.sqrt(rand());
      dot(c, x + d * Math.cos(a) + 14 * Math.sin(t * 2 + i), y + d * Math.sin(a) + 14 * Math.cos(t * 1.7 + i * 2), 30, mix(C.machine, C.paper, .35 + .3 * rand()));
    }
    // Its nucleus, and three more of the same organelles.
    dot(c, x + 1080, y - 1880, 800, mix(C.membrane, C.ink, .5));
    dot(c, x + 1080, y - 1880, 755, mix(mix(C.membrane, C.selfish, .3), C.paper, .5));
    dot(c, x + 1220, y - 1800, 250, mix(mix(C.membrane, C.selfish, .3), C.ink, .12));
    for (const [px, py, a, k] of [[-980, -1980, -.4, .46], [-1080, 1900, .3, .52], [1350, 1750, -.6, .5]]) {
      c.save();
      c.translate(x + px + 20 * Math.sin(t + a), y + py + 20 * Math.cos(t * .8 + a));
      c.rotate(a);
      c.scale(k * 36, k * 36);
      bean(c, body, 2.6);
      c.restore();
    }
  });
  const skin = new Path2D(), room = new Path2D();
  for (let i = 0; i < 400; i++) {
    const p = outer.along(outer.around * i / 400), q = folded.along(folded.around * i / 400);
    skin.lineTo(p.x, p.y);
    room.lineTo(q.x, q.y);
  }
  faded(c, 1 - whole, () => fill(c, room, wash(C.membrane, .14)));
  faded(c, whole, () => {
    fill(c, skin, mix(C.proton, C.paper, .72));
    fill(c, room, body);
  });
  membrane(c, { x0: 0, x1: outer.around, thick: THICK, t, along: outer.along });
  const half = folded.around / 2;
  membrane(c, { x0: -half, x1: half, thick: THICK, t, along: folded.along, gaps: folded.seats.map(s => synthaseGap(s, THICK)) });
  seated(c, folded.along, folded.seats, turn);
}

const BEAN = new Path2D("M-26-26H26A26 26 0 0 1 26 26H-26A26 26 0 0 1-26-26Z");
const FOLDS = new Path2D("M-26-20.5H26A20.5 20.5 0 0 1 26 20.5H30.5V-4A3.5 3.5 0 0 0 23.5-4V20.5H-23.5V-4A3.5 3.5 0 0 0-30.5-4V20.5A20.5 20.5 0 0 1-26-20.5Z");
/** The organelle small: two membranes, the inner one folded. About 104 by 52. */
function bean(c: Pen, ink: string, w: number) {
  c.save();
  c.lineJoin = "round";
  line(c, BEAN, C.ink, w + 1.6);
  fill(c, BEAN, mix(C.proton, C.paper, .66));
  line(c, BEAN, mix(C.membrane, C.paper, .1), w);
  fill(c, FOLDS, ink);
  line(c, FOLDS, mix(C.membrane, C.ink, .35), w);
  c.restore();
}

// ---------- the bacterium ----------

const HALF = 640, { around: AROUND, along } = capsule(HALF, ROUND);
/** Its middle. */
export const CELL = { x: 0, y: ROUND };
const TURBINES = 10;
const seats = Array.from({ length: TURBINES }, (_, i) => (i > TURBINES / 2 ? i - TURBINES : i) * AROUND / TURBINES);

/** The whole cell. `whole` brings in what only shows from afar: its wall, its DNA, its crowd of ribosomes. */
export function bacterium(c: Pen, t: number, turn: number, whole: number) {
  const body = (out: number) => {
    const p = new Path2D();
    p.roundRect(-HALF - ROUND - out, -out, 2 * (HALF + ROUND + out), 2 * (ROUND + out), ROUND + out);
    return p;
  };
  const inside = body(0);
  faded(c, whole, () => {
    line(c, body(120), mix(mix(C.ok, C.energy, .3), C.ink, .5), 66);
    line(c, body(120), mix(mix(C.ok, C.energy, .3), C.paper, .5), 42);
    fill(c, inside, mix(mix(C.membrane, C.energy, .5), C.paper, .8));
    const rand = brushRandom(47);
    for (let i = 0; i < 90; i++) {
      const x = (rand() * 2 - 1) * (HALF + 420), y = ROUND + (rand() * 2 - 1) * 480;
      dot(c, x + 8 * Math.sin(t * 2 + i), y + 8 * Math.cos(t * 1.7 + i * 2), 24, mix(C.machine, C.paper, .3 + .3 * rand()));
    }
    // One long loop of DNA, folded up in the middle.
    const tangle = new Path2D();
    for (let i = 0; i <= 420; i++) {
      const a = i * TURN / 420, r = .62 + .26 * Math.sin(11 * a) + .16 * Math.cos(17 * a + 1);
      tangle.lineTo(700 * r * Math.cos(a + .3 * Math.sin(7 * a)), ROUND + 250 * r * Math.sin(a + .4 * Math.sin(9 * a)));
    }
    line(c, tangle, mix(C.paper, C.water, .5), 44);
    line(c, tangle, C.ink, 17);
  });
  membrane(c, { x0: -AROUND / 2, x1: AROUND / 2, thick: THICK, t, along, gaps: seats.map(s => synthaseGap(s, THICK)) });
  seated(c, along, seats, turn);
}

// ---------- the token that every living thing carries ----------

/** The organelle with its turbine, glowing, about `2 * r` wide. `k` lights it. */
export function lantern(c: Pen, x: number, y: number, r: number, turn: number, k: number) {
  faded(c, k, () => {
    c.save();
    c.translate(x, y);
    c.scale((.6 + .4 * k) * r / 52, (.6 + .4 * k) * r / 52);
    c.drawImage(cached("halo", () => plate(200, 200, p => {
      const g = p.createRadialGradient(100, 100, 30, 100, 100, 100);
      for (const [at, a] of [[0, .95], [.35, .6], [.65, .2], [1, 0]]) g.addColorStop(at, wash(mix(C.energy, C.paper, .3), a));
      p.fillStyle = g;
      p.fillRect(0, 0, 200, 200);
    })), -104, -104, 208, 208);
    bean(c, mix(mix(C.selfish, C.energy, .42), C.paper, .5), 3);
    synthase(c, 2, -20, 44, { turn });
    c.restore();
  });
}

// ---------- the pond's edge ----------

/** Where each creature carries its lantern. */
export const LANTERNS = { fern: [206, 408], person: [470, 232], fish: [774, 416] } as const;

function frond(c: Pen, x: number, y: number, length: number, angle: number, bend: number, seed: number) {
  const rand = brushRandom(seed * 53 + 1), n = 26;
  const at = (u: number) => {
    // The tip hangs over.
    const steps = 24;
    let px = x, py = y, a = angle;
    for (let i = 0; i < steps * u; i++) {
      a = angle + bend * (i / steps) ** 1.6;
      px += length / steps * Math.cos(a);
      py += length / steps * Math.sin(a);
    }
    return [px, py, a] as const;
  };
  const tone = mix(leaf, C.paper, .1 + .22 * rand());
  for (let i = 0; i < n; i++) {
    const u = .16 + .84 * i / n, [px, py, a] = at(u), reach = length * .27 * Math.sin(Math.PI * (.2 + .8 * u) ** .8) * (1 - .3 * u) + 3;
    for (const side of [-1, 1]) {
      const b = a + side * (1.18 - .35 * u) + .08 * (rand() - .5), w = length * .021 * (1.15 - .5 * u);
      const p = (along: number, across: number) => `${px + along * Math.cos(b) - across * Math.sin(b)} ${py + along * Math.sin(b) + across * Math.cos(b)}`;
      // Each leaflet is cut into rounded teeth.
      let d = `M${p(0, -w * .4)}`;
      const teeth = 7;
      for (const s of [-1, 1]) for (let j = 0; j < teeth; j++) {
        const q = s < 0 ? j / teeth : 1 - j / teeth, e = s < 0 ? (j + 1) / teeth : 1 - (j + 1) / teeth;
        d += `Q${p(reach * (q + e) / 2, s * w * (1.5 - (q + e) / 2))} ${p(reach * e, s * w * .72 * (1 - e))}`;
      }
      const shape = new Path2D(d + "Z");
      fill(c, shape, mix(side > 0 ? mix(tone, C.ink, .2) : tone, C.paper, .18 * rand()));
      line(c, shape, wash(mix(leaf, C.ink, .7), .75), .7);
      line(c, `M${p(0, 0)}L${p(reach * .9, 0)}`, wash(mix(leaf, C.ink, .6), .6), .6);
    }
  }
  const spine = new Path2D();
  for (let i = 0; i <= 24; i++) spine.lineTo(...(at(i / 24).slice(0, 2) as [number, number]));
  line(c, spine, mix(earth, C.ink, .3), 3);
  line(c, spine, mix(leaf, C.energy, .4), 1.4);
}

function person(c: Pen, x: number, feet: number, h: number) {
  // Seen from the front, hands in the pockets of a coat. One unit is a hundredth of the height.
  const skin = mix(mix(C.proton, C.energy, .5), C.paper, .58), coat = mix(C.membrane, C.ink, .12), trousers = mix(C.machine, C.ink, .4);
  const hair = mix(earth, C.ink, .55), boots = mix(earth, C.ink, .35);
  c.save();
  c.translate(x, feet);
  c.scale(h / 100, h / 100);
  const w = 1.6 * 100 / h, ink = (base: string) => mix(base, C.ink, .7);
  const body = (d: string, base: string, box: [number, number, number, number], seed: number, pale = .28) => {
    washed(c, new Path2D(d), base, box, seed, { edge: 0, pale, tooth: .5 });
    line(c, d, ink(base), w);
  };
  for (const s of [-1, 1]) {
    body(`M${s * 1.4} -6L${s * 6.8} -6C${s * 7} -3 ${s * 9.4} -1.8 ${s * 9.2} 0H${s * 1.2}Z`, boots, [-10, -6, 10, 0], 3);
    body(`M0 -48L${s * 9} -48C${s * 9.2} -34 ${s * 7.8} -18 ${s * 7.2} -5H${s * 1.4}C${s * 1.6} -18 ${s * .8} -32 0 -42Z`, trousers, [-10, -48, 10, -5], 7);
  }
  body("M-2.8 -88V-81L0 -79L2.8 -81V-88Z", mix(skin, C.proton, .12), [-3, -88, 3, -79], 4);
  // Sleeves run from the shoulder to the elbow and back in to the pocket.
  for (const s of [-1, 1])
    body(`M${s * 8.4} -80.6C${s * 11.6} -79.6 ${s * 12.6} -76 ${s * 13.2} -70C${s * 13.8} -64 ${s * 15.4} -60 ${s * 14.8} -56.4C${s * 14.2} -53 ${s * 11} -50.4 ${s * 8.6} -48.4L${s * 6} -52.6C${s * 8} -54.6 ${s * 9.4} -56.4 ${s * 9.4} -58Z`, mix(coat, C.ink, .08), [-15, -81, 15, -48], 8);
  body("M-4 -82.4C-7 -81.2 -9.6 -81 -10.4 -78C-9.4 -70 -9 -62 -9.4 -55C-9.8 -48 -10.6 -42 -10.8 -37.5Q0 -35.4 10.8 -37.5C10.6 -42 9.8 -48 9.4 -55C9 -62 9.4 -70 10.4 -78C9.6 -81 7 -81.2 4 -82.4L0 -78.6Z", coat, [-11, -83, 11, -36], 12);
  line(c, "M0 -78.6V-36.4", ink(coat), w * .8);
  for (const s of [-1, 1]) line(c, `M${s * 4.6} -52.6L${s * 8.6} -48.6`, ink(coat), w);
  for (let i = 0; i < 4; i++) dot(c, 1.3, -72 + i * 9, .5, mix(coat, C.paper, .7));
  body("M-4.2 -83.2Q0 -80.6 4.2 -83.2L5 -79.8Q0 -75.8 -5 -79.8Z", mix(C.energy, C.paper, .15), [-5, -84, 5, -76], 5);
  // Hair behind, face, then the fringe.
  body("M-6.4 -92C-6.8 -98.6 -3.4 -101 0 -101S6.8 -98.6 6.4 -92C6.6 -89 6.4 -86.6 5.2 -85.4H-5.2C-6.4 -86.6 -6.6 -89 -6.4 -92Z", hair, [-7, -101, 7, -85], 6, .1);
  body("M-4.9 -94C-5 -88.6 -3 -84.2 0 -84.2S5 -88.6 4.9 -94C4.6 -97.6 -4.6 -97.6 -4.9 -94Z", skin, [-5, -98, 5, -84], 9, .2);
  body("M-5.4 -91.4C-6 -99.6 -2 -100.6 .4 -100.4C4.4 -100.2 6 -97.4 5.4 -91.4C4.8 -94 3.4 -95.6 1.6 -96.4C-.8 -95 -4 -94.6 -5.4 -91.4Z", hair, [-6, -101, 6, -91], 2, .1);
  for (const s of [-1, 1]) {
    dot(c, s * 1.95, -91, .48, C.ink);
    line(c, `M${s * 1.1} -92.7Q${s * 2} -93.3 ${s * 3} -92.6`, wash(C.ink, .7), w * .55);
  }
  line(c, "M.1 -90.4Q.7 -89.2 -.2 -88.9", wash(ink(skin), .8), w * .5);
  line(c, "M-1.5 -87.1Q0 -86.1 1.5 -87.1", ink(skin), w * .7);
  c.restore();
}

function fish(c: Pen, x: number, y: number, l: number) {
  c.save();
  c.translate(x, y);
  c.scale(l / 100, l / 100);
  const w = 1.6 * 100 / l, skin = mix(mix(C.energy, C.machine, .42), C.ink, .06), fin = mix(mix(C.proton, C.energy, .45), C.paper, .12);
  const finned = (d: string, rays: string) => {
    const p = new Path2D(d);
    fill(c, p, wash(fin, .86));
    hatch(c, p, new Path2D(rays), wash(mix(fin, C.ink, .7), .9));
    line(c, p, mix(fin, C.ink, .6), w * .8);
  };
  const fan = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, n: number) =>
    Array.from({ length: n }, (_, i) => `M${x0} ${y0}L${lerp(x1, x2, i / (n - 1))} ${lerp(y1, y2, i / (n - 1))}`).join("");
  finned("M36 -3C42 -6 48 -15 55 -17C51 -8 51 6 56 16C48 14 42 6 36 3Z", fan(35, 0, 57, -18, 57, 17, 15));
  finned("M-14 -15C-8 -25 2 -25 20 -11Z", Array.from({ length: 13 }, (_, i) => `M${-14 + i * 2.8} -10L${-9 + i * 2.8} -26`).join(""));
  finned("M-6 14C-4 22 4 25 8 22C8 18 6 14 4 12Z", fan(-3, 12, -4, 26, 10, 24, 9));
  finned("M18 10C18 17 24 20 29 18C28 14 27 10 27 7Z", fan(21, 8, 20, 22, 31, 18, 8));
  const flank = new Path2D("M-46 1C-40 -9 -26 -17 -8 -17C12 -17 26 -8 38 -4V4C26 10 10 16 -8 16C-26 16 -40 10 -46 1Z");
  fill(c, flank, mix(skin, C.paper, .45));
  c.save();
  c.clip(flank);
  bloom(c, -4, -14, 46, 10, mix(skin, C.ink, .4), .7, 5);
  bloom(c, 6, -7, 40, 9, skin, .5, 8);
  bloom(c, -6, 14, 42, 7, C.paper, .75, 3);
  // Rows of scales, each a small arc that overlaps the next.
  const scales = new Path2D();
  for (let i = 0; i < 24; i++) for (let j = -6; j < 7; j++) {
    const sx = -25 + i * 2.7, sy = (j + (i % 2) / 2) * 2.75 * (1 - Math.max(0, i - 8) * .036);
    scales.moveTo(sx, sy - 1.5);
    scales.quadraticCurveTo(sx + 2.6, sy, sx, sy + 1.5);
  }
  line(c, scales, wash(mix(skin, C.ink, .65), .6), .3);
  const head = new Path2D("M-48 -20H-27C-22 -10 -22 8 -28 20H-48Z");
  fill(c, head, wash(mix(skin, C.paper, .3), .8));
  bloom(c, -36, -8, 12, 7, mix(skin, C.ink, .35), .5, 2);
  c.restore();
  grain(c, flank, .5);
  line(c, "M-29 -15C-23 -8 -23 6 -30 13", mix(skin, C.ink, .65), w);
  line(c, "M-45.6 1.6Q-42 3.4 -40 2.6", mix(skin, C.ink, .8), w);
  line(c, flank, mix(skin, C.ink, .72), w * 1.1);
  finned("M-24 5C-18 6 -13 11 -13 14C-18 15 -24 12 -26 8Z", fan(-26, 6, -12, 9, -20, 18, 8));
  dot(c, -37, -3.4, 2.7, mix(C.energy, C.paper, .5));
  dot(c, -37, -3.4, 1.6, C.ink);
  c.restore();
}

const POND = new Path2D("M560 318H970V550H648C640 470 600 420 560 318Z");

const shore = () => cached("shore", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  const rand = brushRandom(311);
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, mix(C.membrane, C.paper, .66));
  sky.addColorStop(1, mix(C.energy, C.paper, .84));
  c.fillStyle = sky;
  c.fillRect(0, 0, W, 330);
  for (let i = 0; i < 20; i++) bloom(c, W * rand(), 40 + 170 * rand(), 60 + 90 * rand(), 10 + 16 * rand(), C.paper, .5, i + 4);
  // Two far banks of trees, soft as breath on glass.
  for (const [base, ink, n, size] of [[292, mix(mix(C.membrane, C.ok, .4), C.paper, .5), 60, 56], [312, mix(mix(C.ok, C.membrane, .22), C.paper, .3), 70, 44]] as const)
    for (let i = 0; i < n; i++) {
      const x = W * (i + rand()) / n, r = size * (.5 + .6 * rand());
      bloom(c, x, base - r * .55, r * .62, r * .7, mix(ink, C.ink, .16 * rand()), .5, i + 8);
    }
  const back = new Path2D("M-10 322C160 300 380 306 556 318C600 400 650 460 660 550H-10Z");
  washed(c, back, mix(C.ok, C.energy, .34), [0, 306, 640, 540], 15, { edge: 0, pale: .34, tooth: .45 });
  const blades = new Path2D();
  for (let i = 0; i < 1300; i++) {
    const x = 610 * rand() - 8, v = rand(), y = lerp(322, 545, v), h = 4 + 15 * v * (.5 + rand());
    if (x > 540 + 66 * v) continue;
    blades.addPath(new Path2D(`M${x} ${y}q${h * .1} ${-h * .6} ${h * (.6 * rand() - .2)} ${-h}`));
  }
  line(c, blades, wash(mix(C.ok, C.ink, .55), .5), .9);
  // The pond, cut open from its surface to its bed.
  line(c, "M560 318H970V300H560Z", "#0000", 0);
  fill(c, "M556 318C600 304 800 300 970 302V320H556Z", mix(pondInk, C.paper, .6));
  for (let i = 0; i < 40; i++) line(c, `M${570 + 400 * rand()} ${304 + 13 * rand()}h${10 + 40 * rand()}`, wash(i % 2 ? C.paper : pondInk, .6), .8);
  const deep = c.createLinearGradient(0, 318, 0, 540);
  deep.addColorStop(0, mix(pondInk, C.paper, .62));
  deep.addColorStop(1, mix(pondInk, C.ink, .16));
  c.fillStyle = deep;
  c.fill(POND);
  c.save();
  c.clip(POND);
  for (let i = 0; i < 26; i++) bloom(c, 560 + 410 * rand(), 330 + 210 * rand(), 60 + 60 * rand(), 12 + 20 * rand(), i % 2 ? C.paper : pondInk, .2, i + 30);
  // Water weed behind the fish, and stones on the bed.
  for (let i = 0; i < 26; i++) {
    const x = 652 + 305 * rand(), h = 60 + 110 * rand(), s = rand() * 14 - 7;
    line(c, `M${x} 545C${x + s} ${545 - h * .35} ${x - s} ${545 - h * .7} ${x + s * 1.4} ${545 - h}`, wash(mix(leaf, pondInk, .3 + .3 * rand()), .62), 3 + 3 * rand());
  }
  for (let i = 0; i < 40; i++) {
    const x = 640 + 330 * rand(), r = 8 + 17 * rand(), stoneShape = new Path2D();
    stoneShape.ellipse(x, 543 - 8 * rand(), r, r * .62, .2 * (rand() - .5), 0, TURN);
    washed(c, stoneShape, mix(C.dead, earth, .4 * rand()), [x - r, 530, x + r, 550], i + 3, { edge: 1.1 });
  }
  grain(c, POND, .5);
  c.restore();
  const bank = new Path2D("M536 316C552 314 566 316 574 322C592 372 636 420 652 550H600C590 460 556 380 536 316Z");
  washed(c, bank, earth, [536, 314, 652, 550], 19, { edge: 1.6, pale: .22, tooth: .9 });
  line(c, "M572 318H970", C.paper, 4);
  line(c, "M572 318H970", mix(pondInk, C.ink, .45), 1.6);

  person(c, 470, 474, 384);
  fish(c, 786, 418, 292);
  for (const [a, l, b] of [[-2.5, 190, -.9], [-2.05, 250, -.7], [-.62, 196, .95], [-1.02, 262, .85], [-1.5, 262, .22], [-1.86, 226, -.35]]) frond(c, 196, 500, l, a, b, Math.round(l + 10 * a));
  const tufts = new Path2D();
  for (let i = 0; i < 210; i++) {
    const x = 90 + 400 * rand(), h = 12 + 22 * rand();
    tufts.addPath(new Path2D(`M${x} ${500 + 10 * rand()}q${h * .1} ${-h * .6} ${h * (.8 * rand() - .4)} ${-h}`));
  }
  line(c, tufts, mix(mix(C.ok, C.energy, .2), C.ink, .3), 1.5);
}));

export const pondside = (c: Pen) => c.drawImage(shore(), 0, 0, W, H);
