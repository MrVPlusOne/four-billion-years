// The pictures of the retina shot: the two retinas, the eyeball, the octopus
// and the camera nobody would build.
import { bloom, brushRandom, disc, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

type Point = [number, number];

const rust = mix(C.selfish, C.energy, .26);
const umber = mix(rust, C.ink, .64);
const slate = mix(C.machine, C.membrane, .3);
/** A signal on its way: the light it came from, turned warm. */
const signal = mix(C.energy, C.proton, .5);

// ---------- two retinas ----------
// One unit system for both. Light comes from above and the surface is at y = 150.
// x = 0 is where the human fibres leave.

export const SURFACE = 150;
const GAP = 22, SIDE = 26, EDGE = 66;
const steps = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A nerve fibre as a path, and its length. */
interface Route { path: Path2D; length: number }

function route(points: Point[]): Route {
  const path = new Path2D();
  let length = 0;
  points.forEach(([x, y], i) => {
    path.lineTo(x, y);
    if (i) length += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
  });
  return { path, length };
}
const curve = (a: Point, b: Point, d: Point, e: Point, n = 24): Point[] => steps(n + 1).map(i => {
  const k = i / n, q = 1 - k;
  const at = (j: 0 | 1) => q ** 3 * a[j] + 3 * q * q * k * b[j] + 3 * q * k * k * d[j] + k ** 3 * e[j];
  return [at(0), at(1)];
});

export interface Sheet {
  kind: "human" | "octopus";
  /** Where each receptor stands. */
  xs: number[];
  fibres: Route[];
  /** The way a signal takes, from where the light is caught to beyond the frame. */
  signals: Route[];
  /** The height at which light is caught. */
  caught: number;
}

// Outer fibres lie on top and turn down nearest the middle, so none ever cross.
const human: Sheet = (() => {
  const xs = [-1, 1].flatMap(s => steps(SIDE).map(i => s * (EDGE + GAP * i)));
  const ways = xs.map((x, n): Point[] => {
    const i = n % SIDE, s = Math.sign(x);
    const lane = 189 - i * 1.5, out = s * (38.8 - i * 1.51);
    const r = Math.min(20, Math.abs(x - out) / 2.1), wave = (at: number) => lane + 1.3 * Math.sin(at * .021 + i * .4) * clamp(Math.abs(at - out) / 90);
    const run = steps(41).map(k => lerp(x - s * r, out + s * r, k / 40)).map((at): Point => [at, wave(at)]);
    return [
      ...curve([x, 208], [x, lane + r * .6], [x, wave(x - s * r)], [x - s * r, wave(x - s * r)]), ...run,
      ...curve([out + s * r, lane], [out + s * r * .4, lane], [out, lane + r * .5], [out, lane + r * 1.4]),
      ...curve([out, lane + r * 1.4], [out, 330], [out, 420], [out * 1.16, 660]),
    ];
  });
  return { kind: "human", xs, fibres: ways.map(route), signals: ways.map((w, i) => route([[xs[i], 392], [xs[i], 212], ...w])), caught: 376 };
})();

// Four neighbours share a bundle, and every bundle simply leaves.
const octopus: Sheet = (() => {
  const xs = steps(2 * SIDE + 1).map(i => (i - SIDE) * GAP);
  const ways = xs.map((x, i): Point[] => {
    const group = Math.floor((i + 2) / 4), j = (i + 2) % 4;
    const middle = ((group * 4 - .5) - SIDE) * GAP;
    const out = middle * .93 + (j - 1.5) * 4.2;
    return [[x, 270], ...curve([x, 284], [x, 350], [out, 345], [out, 430]), [out * .985, 660]];
  });
  return { kind: "octopus", xs, fibres: ways.map(route), signals: ways.map((w, i) => route([[xs[i], 170], ...w])), caught: 186 };
})();

export const sheets = { human, octopus };

const SHAPES = {
  rod: { body: "M-2.6 1Q0-1.4 2.6 1L1.4 8C7 10 9.2 16 8.6 23C8 31 5.9 34 5.6 41L6 57H-6L-5.6 41C-5.9 34-8 31-8.6 23C-9.2 16-7 10-1.4 8Z",
    tip: "M-6 57H6L6.4 106Q6 113.5 0 113.5Q-6 113.5-6.4 106Z" },
  cone: { body: "M-3.4 1Q0-1.6 3.4 1L1.7 8C7.6 10 9.6 16 9 23C8.4 30 8.2 35 8.4 42L8 57H-8L-8.4 42C-8.2 35-8.4 30-9 23C-9.6 16-7.6 10-1.7 8Z",
    tip: "M-8 57H8Q7.4 84 4 104Q0 110-4 104Q-7.4 84-8 57Z" },
};
type Shape = keyof typeof SHAPES;
const BOX = { w: 26, h: 122, x: 13, y: 4 };

/** One light-sensing cell, foot at (0, 0), its striped tip pointing down. */
function receptor(shape: Shape, look: 0 | 1 | 2 | "far" | "lit") {
  return cached(`receptor-${shape}-${look}`, () => plate(BOX.w * 3, BOX.h * 3, c => {
    c.scale(3, 3);
    c.translate(BOX.x, BOX.y);
    const body = new Path2D(SHAPES[shape].body), tip = new Path2D(SHAPES[shape].tip);
    if (look === "lit") {
      fill(c, body, mix(C.energy, C.paper, .5));
      fill(c, tip, C.energy);
    } else {
      const far = look === "far";
      const pigment = far ? mix(rust, C.paper, .62) : mix(rust, [C.ink, C.energy, C.paper][look], [.1, .16, .1][look]);
      fill(c, body, far ? mix(rust, C.paper, .84) : mix(pigment, C.paper, .7));
      fill(c, tip, pigment);
      c.save();
      const whole = new Path2D(body);
      whole.addPath(tip);
      c.clip(whole);
      if (!far) {
        bloom(c, 6, 30, 5, 28, rust, .34, 5 + Number(look));
        bloom(c, 6.5, 86, 4.5, 30, umber, .42, 9 + Number(look));
        bloom(c, -4, 80, 2.4, 26, C.energy, .3, 3 + Number(look));
      }
      grain(c, whole, far ? .3 : .75);
      c.restore();
      if (!far) {
        dot(c, 0, 21, 5, mix(umber, C.paper, .42));
        dot(c, -.8, 20.4, 2, umber);
      }
    }
    const bars = new Path2D();
    for (let y = 61; y < 111; y += 3.7) {
      bars.moveTo(-9, y + .5);
      bars.lineTo(9, y - .5);
    }
    c.save();
    c.clip(tip);
    line(c, bars, wash(look === "lit" ? umber : C.paper, look === "far" ? .5 : .62), 1.1);
    c.restore();
    const edge = look === "far" ? mix(umber, C.paper, .55) : umber;
    line(c, body, edge, 1.1);
    line(c, tip, edge, 1.25);
  }));
}

/** The nerve cell that sends a fibre to the brain, and the little go-between under it. */
function relay(look: 0 | 1 | 2) {
  return cached(`relay-${look}`, () => plate(180, 330, c => {
    c.scale(3, 3);
    c.translate(30, 14);
    const ink = mix(slate, C.ink, .5);
    line(c, "M-5 7Q-13 14-11 26M-8 13Q-17 15-20 25M4 8Q12 14 10 27M8 13Q17 15 19 24M0 10V28", mix(slate, C.paper, .12), 1.7);
    const small = new Path2D(look === 1 ? "M0 36C7 38 8 48 1 56C-7 50-7 40 0 36Z" : "M0 38C6.5 41 7 50 0 58C-7 51-6 42 0 38Z");
    line(c, "M0 27V38M0 56V81M-5 27Q-2 32 0 37M6 28Q3 32 0 37M-5 82Q0 74 5 82", mix(slate, C.paper, .12), 1.7);
    fill(c, small, mix(slate, C.paper, .56));
    line(c, small, ink, 1.2);
    dot(c, 0, 47, 2.6, ink);
    const big = new Path2D([
      "M0-11C11-10 14 2 6 9C1 13-7 12-10 5C-14-4-9-11 0-11Z",
      "M0-11C10-11 13-2 9 6C4 13-6 12-9 7C-14 0-10-10 0-11Z",
      "M1-12C12-9 12 4 5 10C-2 13-10 9-11 1C-12-7-7-12 1-12Z"][look]);
    fill(c, big, mix(slate, C.paper, .62));
    c.save();
    c.clip(big);
    bloom(c, 5, 5, 9, 8, slate, .6, 4 + look);
    grain(c, big, .8);
    c.restore();
    line(c, big, ink, 1.5);
    dot(c, -1, -1, 4.6, mix(slate, C.paper, .2));
    c.lineWidth = 1;
    c.strokeStyle = ink;
    c.stroke();
    dot(c, -.2, -.4, 1.5, ink);
  }));
}

/** Everything around the cells: the washed tissue, the dark layer behind and the wall of the eye. */
const PLATE = { x: -680, y: 90, w: 1360, h: 560 };
const tissue = (kind: Sheet["kind"]) => cached(`tissue-${kind}`, () => plate(PLATE.w, PLATE.h, c => {
  c.translate(-PLATE.x, -PLATE.y);
  const rand = brushRandom(kind === "human" ? 31 : 47);
  const blot = (x0: number, x1: number, y: number, ry: number, ink: string, alpha: number) => {
    for (let x = x0; x < x1; x += 70) bloom(c, x + 40 * rand(), y + ry * .5 * (rand() - .5), 60 + 30 * rand(), ry, ink, alpha, 1 + Math.floor(rand() * 90));
  };
  // The inner surface of the eye, seen going away from us.
  const far = c.createLinearGradient(0, 112, 0, SURFACE + 6);
  const sheen = kind === "human" ? C.membrane : rust;
  far.addColorStop(0, wash(sheen, 0));
  far.addColorStop(1, wash(sheen, .22));
  c.fillStyle = far;
  c.fillRect(PLATE.x, 108, PLATE.w, SURFACE - 104);
  if (kind === "human") {
    // More fibres arrive over that surface from behind.
    const mist = c.createLinearGradient(0, 114, 0, SURFACE);
    mist.addColorStop(0, wash(C.membrane, 0));
    mist.addColorStop(1, wash(C.membrane, .34));
    c.strokeStyle = mist;
    c.lineWidth = .9;
    for (let i = 0; i < 90; i++) {
      const x = (i - 44.5) * 19 + 12 * (rand() - .5), k = clamp(x * .3, -40, 40) * (.6 + .4 * rand());
      const way = new Path2D(`M${x} 112C${x * .82} 124 ${lerp(k, x, .22)} 141 ${k} 151`);
      c.stroke(way);
    }
  }
  const half = (s: number) => new Path2D(`M${s * 680} 150H${s * 70}C${s * 50} 150 ${s * 44} 168 ${s * 44} 194V398H${s * 680}Z`);
  const flesh = new Path2D();
  if (kind === "human") {
    flesh.addPath(half(-1));
    flesh.addPath(half(1));
  } else flesh.rect(-680, SURFACE, 1360, 500);
  if (kind === "human") fill(c, flesh, mix(rust, C.paper, .9));
  else {
    const depth = c.createLinearGradient(0, SURFACE, 0, 640);
    depth.addColorStop(0, wash(rust, .13));
    depth.addColorStop(1, wash(C.membrane, .1));
    fill(c, flesh, C.paper);
    c.fillStyle = depth;
    c.fill(flesh);
  }
  c.save();
  c.clip(flesh);
  if (kind === "human") {
    blot(-680, 680, 172, 26, C.membrane, .2);
    blot(-680, 680, 236, 34, slate, .17);
    blot(-680, 680, 345, 55, rust, .17);
  } else {
    blot(-680, 680, 190, 52, rust, .2);
    blot(-680, 680, 330, 50, C.membrane, .13);
    blot(-680, 680, 440, 70, C.membrane, .1);
    blot(-680, 680, 560, 80, C.membrane, .1);
  }
  grain(c, flesh, .4);
  c.restore();
  if (kind === "human") {
    for (const s of [-1, 1]) {
      const wall = (a: number, b: number) => new Path2D(`M${s * 45} ${a}H${s * 680}V${b}H${s * (45 + (b - 396) * .04)}Z`);
      const white = wall(462, 660), red = wall(430, 464), dark = wall(396, 432);
      fill(c, white, mix(C.energy, C.paper, .86));
      fill(c, red, mix(C.selfish, C.paper, .52));
      fill(c, dark, umber);
      c.save();
      c.clip(white);
      for (let i = 0; i < 90; i++) {
        const y = 466 + 180 * rand(), x = s * (60 + 600 * rand());
        line(c, `M${x} ${y}q40 ${6 * (rand() - .5)} 90 0t90 ${4 * (rand() - .5)}`, wash(umber, .2), .7);
      }
      grain(c, white, .3);
      c.restore();
      c.save();
      c.clip(red);
      for (let x = 70; x < 680; x += 17 + 12 * rand()) {
        c.beginPath();
        c.ellipse(s * x, 447 + 6 * (rand() - .5), 6 + 4 * rand(), 4 + 4 * rand(), rand(), 0, 7);
        c.fillStyle = mix(C.selfish, C.paper, .2 + .2 * rand());
        c.fill();
      }
      grain(c, red, .7);
      c.restore();
      c.save();
      c.clip(dark);
      for (let x = 60; x < 680; x += 60) bloom(c, s * x, 420, 44, 12, C.ink, .5, 2 + x);
      for (let i = 0; i < 700; i++) dot(c, s * (54 + 620 * rand()), 398 + 32 * rand(), .5 + .7 * rand(), wash(C.energy, .4));
      grain(c, dark, .8);
      c.restore();
      // It reaches up between the tips.
      const lashes = new Path2D();
      for (let x = 47; x < 680; x += 2.6 + 1.6 * rand()) {
        lashes.moveTo(s * x, 398);
        lashes.lineTo(s * x + 1.5 * (rand() - .5), 390 - 9 * rand());
      }
      line(c, lashes, umber, 1.1);
      line(c, `M${s * 45} 396V432L${s * 56} 660`, umber, 1.6);
    }
    line(c, "M-680 150H-70C-50 150-44 168-44 194V396M680 150H70C50 150 44 168 44 194V396", mix(C.membrane, C.ink, .3), 1.3);
  } else line(c, "M-680 150H680", mix(rust, C.ink, .4), 1.5);
  // Fade out sideways, so that it can grow out of the wall of the eyeball.
  const mask = c.createLinearGradient(-680, 0, 680, 0);
  for (const [k, a] of [[0, 0], [.08, 1], [.92, 1], [1, 0]]) mask.addColorStop(k, `rgba(0,0,0,${a})`);
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = mask;
  c.fillRect(PLATE.x, PLATE.y, PLATE.w, PLATE.h);
}));

/** Light caught by receptor `i` at second `at`, having fallen at `v` units a second. i < 0 falls into the hole. */
export interface Catch { i: number; at: number; v: number; x?: number }

export interface Look {
  /** Everything that has fallen or will. */
  light: Catch[];
  /** Units a second along the nerve. */
  speed: number;
  /** 0 to 1: makes the fibres stand out. */
  wires?: number;
}

/** A retina at second `t`: light falls, receptors light up, signals leave. */
export function retina(c: Pen, { kind, xs, fibres, signals, caught }: Sheet, t: number, { light, speed, wires = 0 }: Look) {
  c.drawImage(tissue(kind), PLATE.x, PLATE.y, PLATE.w, PLATE.h);
  const lit = new Map<number, number>();
  for (const { i, at } of light) if (t >= at && i >= 0) lit.set(i, Math.max(lit.get(i) ?? 0, Math.min(1, Math.exp((at + .3 - t) / .5))));
  const up = kind === "octopus";
  const stand = (x: number, y: number, k: number, art: HTMLCanvasElement) => {
    c.save();
    c.translate(x, y);
    c.scale(k, up ? -k : k);
    c.drawImage(art, -BOX.x, -BOX.y, BOX.w, BOX.h);
    c.restore();
  };
  const shape = (i: number): Shape => i % 4 === 1 ? "cone" : "rod";
  const foot = up ? 270 : 290;
  xs.forEach((x, i) => {
    if (up || x !== -EDGE) stand(x + GAP / 2, foot - 7, .94, receptor(shape(i + 2), "far"));
  });
  const wire = () => fibres.forEach(({ path }, i) => {
    line(c, path, mix(C.membrane, C.ink, .42), up ? 3 + wires : 2.1 + .5 * wires);
    line(c, path, mix(C.membrane, C.paper, [.12, .34, .22][i % 3]), up ? 1.7 + wires : 1.15 + .4 * wires);
  });
  if (up) wire();
  xs.forEach((x, i) => {
    if (!up) c.drawImage(relay(i * 7 % 3 as 0), x - 30, 214 - 14 + 2.5 * Math.sin(i * 2.4), 60, 110);
    stand(x, foot, 1, receptor(shape(i), i * 5 % 3 as 0));
    faded(c, lit.get(i) ?? 0, () => stand(x, foot, 1, receptor(shape(i), "lit")));
  });
  if (!up) wire();

  for (const { i, at } of light) {
    const s = (t - at - .12) * speed;
    if (i < 0 || s <= 0) continue;
    const { path, length } = signals[i];
    if (s - 60 > length) continue;
    const dash = (long: number, lag: number, ink: string, width: number) => {
      const seen = Math.min(long, s - lag);
      if (seen <= 0) return;
      c.setLineDash([seen, 2 * length]);
      c.lineDashOffset = seen + lag - s;
      line(c, path, ink, width);
    };
    c.save();
    dash(46, 0, wash(C.energy, .5), 3.4);
    dash(16, 0, umber, 6.2);
    dash(16, 0, signal, 4.4);
    dash(6, 3, mix(C.energy, C.paper, .5), 1.8);
    c.restore();
  }
  for (const { i, at, v, x } of light) {
    const goal = i < 0 ? 205 : caught, y = goal - (at - t) * v;
    if (y < -40 || y > goal + 14) continue;
    photon(c, x ?? xs[i], Math.min(y, goal), 1 - clamp((y - goal) / 14));
  }
}

const gold = () => cached("photon", () => disc(C.energy));
/** A grain of light, with a short trace of where it came from. */
function photon(c: Pen, x: number, y: number, alpha = 1) {
  faded(c, alpha, () => {
    const tail = c.createLinearGradient(0, y - 34, 0, y);
    tail.addColorStop(0, wash(C.energy, 0));
    tail.addColorStop(1, wash(C.energy, .75));
    c.fillStyle = tail;
    c.fillRect(x - 1.5, y - 34, 3, 34);
    c.drawImage(gold(), x - 4.6, y - 4.6, 9.2, 9.2);
  });
}

/** Light falling at random, `rate` grains a second, on receptors within `reach` of the middle. */
export function rain({ kind, xs }: Sheet, from: number, to: number, rate: number, reach: number, seed: number, v = 330): Catch[] {
  const random = brushRandom(seed), near = steps(xs.length).filter(i => Math.abs(xs[i]) < reach);
  return steps(Math.max(0, Math.floor((to - from) * rate))).map(k => {
    const at = from + (k + random()) / rate, hole = kind === "human" && random() < .13;
    const x = 60 * (random() - .5), i = near[Math.floor(random() * near.length)];
    return hole ? { i: -1, at, v, x } : { i, at, v };
  });
}

/** Dashed receptors where the fibres stand: there is no room for them. */
export function missing(c: Pen, alpha: number) {
  faded(c, alpha, () => {
    for (const x of [-44, -22, 0, 22, 44]) {
      c.save();
      c.translate(x, 290);
      const ghost = new Path2D("M-2.6 1Q0-1.4 2.6 1L1.4 8C7 10 9.2 16 8.6 23C8 31 5.9 34 5.6 41L6.4 106Q6 113.5 0 113.5Q-6 113.5-6.4 106L-5.6 41C-5.9 34-8 31-8.6 23C-9.2 16-7 10-1.4 8Z");
      fill(c, ghost, wash(C.paper, .62));
      c.setLineDash([4, 3]);
      line(c, ghost, C.selfish, 1.5);
      c.restore();
    }
  });
}

// ---------- the eyeball ----------
// Centred on (0, 0), light entering from the left.

const INNER = 175, WALL = 195, OUTER = 205;
/** The direction in which the nerve leaves. */
export const EXIT = 12 * Math.PI / 180;
/** Units of the retina to one unit of the eyeball. */
export const FINE = (432 - SURFACE) / (WALL - INNER);
export const DISC: Point = [INNER * Math.cos(EXIT), INNER * Math.sin(EXIT)];
const EYE = { x: -250, y: -225, w: 1050, h: 450 };

/** How far the outline of the eyeball is from its middle in direction `a`. */
export function eyeOutline(a: number) {
  const b = 110 * Math.cos(a), cornea = -b + Math.sqrt(Math.max(0, b * b - 110 * 110 + 115 * 115));
  return Math.cos(a) < -.9 ? Math.max(OUTER, cornea) : OUTER;
}

const eyeball = () => cached("eyeball", () => plate(EYE.w * 1.5, EYE.h * 1.5, c => {
  c.scale(1.5, 1.5);
  c.translate(-EYE.x, -EYE.y);
  const teal = mix(C.membrane, C.ok, .4), ink = mix(C.ink, teal, .15);
  const outline = new Path2D();
  for (let i = 0; i <= 360; i++) {
    const a = i * Math.PI / 180, r = eyeOutline(a);
    outline.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  outline.closePath();
  // The nerve, a sheath full of fibres.
  c.save();
  c.rotate(EXIT);
  const nerve = new Path2D("M186-8C206-9 212-16 240-17C300-18 420-13 830-13V15C420 16 300 19 240 17C212 15 206 9 186 8Z");
  fill(c, nerve, mix(C.membrane, C.paper, .55));
  c.save();
  c.clip(nerve);
  for (let i = -7; i <= 7; i++) line(c, `M170 ${i * .8}C206 ${i} 214 ${i * 2.1} 240 ${i * 2.2}S420 ${i * 1.9} 830 ${i * 1.8 + 1}`, i % 2 ? C.membrane : mix(C.membrane, C.ink, .3), 1.3);
  grain(c, nerve, .5);
  c.restore();
  line(c, "M190-8C206-9 212-16 240-17C300-18 420-13 830-13M190 8C206 9 212 15 240 17C300 19 420 16 830 15", ink, 1.8);
  c.restore();

  fill(c, outline, mix(C.energy, C.paper, .84));
  c.save();
  c.clip(outline);
  bloom(c, 40, 190, 190, 34, teal, .28, 8);
  bloom(c, 150, 130, 70, 60, teal, .2, 12);
  grain(c, outline, .5);
  c.restore();
  const jelly = new Path2D();
  jelly.arc(0, 0, INNER + 2, 0, 7);
  fill(c, jelly, mix(teal, C.paper, .8));
  c.save();
  c.clip(jelly);
  bloom(c, 60, 100, 160, 90, teal, .22, 3);
  bloom(c, 90, -80, 100, 70, C.membrane, .1, 6);
  bloom(c, -40, -60, 110, 70, C.paper, .35, 9);
  grain(c, jelly, .35);
  c.restore();
  // The retina: dark layer, receptors, fibres, in the order the close view shows them.
  const arc = (r: number, a: number, b: number) => {
    const p = new Path2D();
    p.arc(0, 0, r, a, b);
    return p;
  };
  const hole = 6.5 / 185;
  c.lineCap = "butt";
  for (const [a, b] of [[-1.95, EXIT - hole], [EXIT + hole, 1.95]]) {
    line(c, arc(185, a, b), mix(rust, C.paper, .74), 19);
    line(c, arc(188, a, b), rust, 9);
    line(c, arc(194, a, b), umber, 4);
    const ticks = new Path2D();
    for (let k = a; k < b; k += .011) {
      ticks.moveTo(179 * Math.cos(k), 179 * Math.sin(k));
      ticks.lineTo(192 * Math.cos(k), 192 * Math.sin(k));
    }
    line(c, ticks, wash(umber, .55), .55);
    line(c, arc(182, a, b), wash(slate, .6), 2);
  }
  c.lineCap = "round";
  // The front: clear window, coloured iris, lens.
  const window = new Path2D("M-186-86Q-262 0-186 86Q-158 46-158 0T-186-86Z");
  fill(c, window, mix(teal, C.paper, .86));
  const lens = new Path2D("M-132-56C-104-40-96-16-96 0S-104 40-132 56C-152 38-158 18-158 0S-152-38-132-56Z");
  fill(c, lens, mix(teal, C.paper, .62));
  c.save();
  c.clip(lens);
  bloom(c, -106, 22, 24, 42, teal, .5, 4);
  for (let i = 1; i < 5; i++) {
    c.beginPath();
    c.ellipse(-127, 0, 31 - i * 6, 56 - i * 11, 0, 0, 7);
    c.strokeStyle = wash(ink, .4);
    c.lineWidth = .8;
    c.stroke();
  }
  grain(c, lens, .5);
  c.restore();
  line(c, lens, ink, 1.8);
  for (const s of [-1, 1]) {
    const lash = new Path2D();
    for (let i = 0; i < 7; i++) {
      lash.moveTo(-134 + i * 1.5, s * 55);
      lash.lineTo(-146 + i * 7, s * (96 + i * 3));
    }
    line(c, lash, mix(ink, C.paper, .3), 1);
    const iris = new Path2D(`M-190 ${s * 82}C-178 ${s * 66} -172 ${s * 46} -164 ${s * 27}Q-157 ${s * 24} -157 ${s * 34}C-160 ${s * 56} -160 ${s * 76} -164 ${s * 98}Z`);
    fill(c, iris, mix(teal, C.ink, .15));
    line(c, iris, ink, 1.6);
    const root = new Path2D(`M-168 ${s * 96}Q-146 ${s * 84} -138 ${s * 96}Q-124 ${s * 112} -110 ${s * 137}L-126 ${s * 150}Z`);
    fill(c, root, mix(umber, rust, .4));
    line(c, root, ink, 1.2);
  }
  line(c, outline, ink, 2.4);
  // Fibres run round the inside and break out through the wall.
  c.save();
  c.rotate(EXIT);
  fill(c, "M178-6L204-6.5L214-11V11L204 6.5L178 6Z", mix(C.membrane, C.ink, .12));
  for (let i = -4; i <= 4; i++) line(c, `M181 ${i * .7}L200 ${i * 1.05}C208 ${i * 1.3} 214 ${i * 2} 240 ${i * 3.5}`, i % 2 ? mix(C.membrane, C.paper, .3) : C.membrane, 1.2);
  line(c, "M181-6.5L204-7L213-11M181 6.5L204 7L213 11", ink, 1.2);
  c.restore();
  const inside = [Math.cos(EXIT), Math.sin(EXIT)];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const r = 178 - i * 1.5, a = EXIT + s * .05, off = s * (5 - i * 1.05);
    const p = new Path2D();
    p.arc(0, 0, r, s < 0 ? -1.9 + i * .2 : 1.9 - i * .2, a, s > 0);
    const [ex, ey] = [212 * inside[0] - off * 1.7 * inside[1], 212 * inside[1] + off * 1.7 * inside[0]];
    p.quadraticCurveTo(r * inside[0] - off * inside[1], r * inside[1] + off * inside[0], ex, ey);
    line(c, p, i % 2 ? C.membrane : mix(C.membrane, C.ink, .3), 1.3);
  }
  const cuts = new Path2D();
  for (let i = 0; i < 46; i++) {
    const a = .35 + i * .038;
    cuts.moveTo(198 * Math.cos(a), 198 * Math.sin(a));
    cuts.lineTo(204 * Math.cos(a + .02), 204 * Math.sin(a + .02));
  }
  line(c, cuts, ink, .7);
}));

export const drawEyeball = (c: Pen) => c.drawImage(eyeball(), EYE.x, EYE.y, EYE.w, EYE.h);

/** Light on its way through the eyeball or the camera, brought together on the back wall. */
export function rays(c: Pen, t: number, alpha: number, to: Point, lens = -128) {
  faded(c, alpha, () => {
    for (const y of [-34, 0, 34]) {
      const path = new Path2D(`M-470 ${y * 1.05}L${lens} ${y}L${to[0]} ${to[1]}`);
      line(c, path, wash(C.energy, .4), 2.2);
      c.save();
      c.setLineDash([14, 46]);
      c.lineDashOffset = -t * 90;
      line(c, path, C.energy, 3.4);
      c.restore();
    }
  });
}

const messages = [-1, 1].map(s => {
  const p = new Path2D();
  p.arc(0, 0, INNER, EXIT + s * 1.5, EXIT + s * .05, s > 0);
  p.quadraticCurveTo(DISC[0] - 1, DISC[1] - s, 196, 41 + s * 2.5);
  p.bezierCurveTo(230, 49 + s * 8, 300, 64 + s * 7, 790, 168 + s * 7);
  return p;
});
/** Signals on their way round the eyeball, through the hole and off to the brain. */
export function traffic(c: Pen, t: number, alpha: number) {
  faded(c, alpha, () => messages.forEach((path, i) => {
    c.save();
    c.setLineDash([9, 78]);
    c.lineDashOffset = -t * 105 - i * 40;
    line(c, path, umber, 5);
    line(c, path, signal, 3.4);
    c.restore();
  }));
}

/** The eye run backwards: `k` from a full cup through a shallower one to a flat patch. */
export function earlierEye(c: Pen, k: number) {
  const bend = lerp(1.95, .02, k), long = 2 * 1.95 * 185, r = long / 2 / bend;
  const arc = (d: number) => {
    const p = new Path2D();
    p.arc(185 - r, 0, r + d, -bend, bend);
    return p;
  };
  line(c, arc(6), C.ink, 32);
  line(c, arc(7), mix(C.energy, C.paper, .84), 27);
  line(c, arc(6), umber, 9);
  line(c, arc(0), rust, 11);
  c.save();
  c.setLineDash([2.2, 5]);
  c.lineCap = "butt";
  line(c, arc(0), wash(C.paper, .6), 11);
  c.restore();
  line(c, arc(-8), C.membrane, 4);
  const lens = clamp(1 - k * 3.2);
  if (!lens) return;
  c.beginPath();
  c.ellipse(-127, 0, 31 * lens, 56 * lens, 0, 0, 7);
  c.fillStyle = mix(C.membrane, C.paper, .7);
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = C.ink;
  c.stroke();
}

// ---------- the camera nobody would build ----------
// In the eyeball's place and units: lens on the left, film at the back.

const film = (u: number, v: number): Point => [176 - 112 * u, -88 + 226 * v - 50 * u];
const HOLE = film(.46, .56);
const patch = (points: Point[]) => new Path2D(`M${points.map(p => p.join(" ")).join("L")}Z`);
const punched = (k: number) => {
  const p = new Path2D();
  p.ellipse(HOLE[0], HOLE[1], 15 * k, 26 * k, .16, 0, 7);
  return p;
};

/** How far the camera's outline is from the middle in direction `a`. */
export function cameraOutline(a: number) {
  const [cx, cy] = [Math.cos(a), Math.sin(a)];
  // A box with soft corners.
  return 1 / ((Math.abs(cx) / 214) ** 9 + (Math.abs(cy) / 166) ** 9) ** (1 / 9);
}

const BODY = { x: -300, y: -215, w: 540, h: 410 };
const body = () => cached("camera", () => plate(BODY.w * 1.4, BODY.h * 1.4, c => {
  c.scale(1.4, 1.4);
  c.translate(-BODY.x, -BODY.y);
  const leather = mix(C.ink, C.membrane, .22), metal = mix(C.machine, C.paper, .5);
  const shell = new Path2D();
  for (let i = 0; i <= 240; i++) {
    const a = i * Math.PI / 120, r = cameraOutline(a);
    shell.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  shell.closePath();
  // Winder, shutter release and finder.
  for (const [x, y, w, h] of [[-150, -192, 52, 32], [-24, -200, 86, 40], [118, -186, 58, 26]]) {
    const knob = new Path2D();
    knob.roundRect(x, y, w, h, 6);
    fill(c, knob, metal);
    const lines = new Path2D();
    for (let i = 5; i < w; i += 5) {
      lines.moveTo(x + i, y);
      lines.lineTo(x + i, y + h);
    }
    hatch(c, knob, lines);
    grain(c, knob, .6);
    line(c, knob, C.ink, 2);
  }
  // The barrel, cut open.
  const barrel = new Path2D("M-206-86H-250Q-262-86-262-74H-284V74H-262Q-262 86-250 86H-206Z");
  fill(c, barrel, metal);
  c.save();
  c.clip(barrel);
  bloom(c, -240, 60, 60, 34, C.ink, .4, 5);
  grain(c, barrel, .8);
  c.restore();
  line(c, barrel, C.ink, 2.2);
  fill(c, shell, leather);
  c.save();
  c.clip(shell);
  bloom(c, 100, 150, 170, 50, C.ink, .5, 8);
  const rand = brushRandom(77);
  for (let i = 0; i < 2600; i++) dot(c, -214 + 428 * rand(), -166 + 332 * rand(), .6 + .5 * rand(), wash(C.paper, .17));
  c.restore();
  const room = new Path2D();
  room.roundRect(-190, -140, 380, 282, 20);
  fill(c, room, mix(C.energy, C.paper, .86));
  c.save();
  c.clip(room);
  bloom(c, 60, 130, 200, 46, umber, .16, 5);
  bloom(c, 30, -130, 220, 40, umber, .14, 7);
  grain(c, room, .3);
  c.restore();
  line(c, room, C.ink, 1.6);
  const mouth = new Path2D("M-284-60H-189V60H-284Z");
  fill(c, mouth, mix(C.energy, C.paper, .9));
  line(c, "M-284-60H-190M-284 60H-190", C.ink, 1.6);
  const glass = new Path2D("M-236-58C-216-40-210-18-210 0S-216 40-236 58C-254 38-260 18-260 0S-254-38-236-58Z");
  fill(c, glass, mix(C.membrane, C.paper, .7));
  c.save();
  c.clip(glass);
  bloom(c, -218, 24, 20, 40, C.membrane, .4, 4);
  grain(c, glass, .4);
  c.restore();
  line(c, glass, C.ink, 2);
  line(c, shell, C.ink, 2.6);
}));

/** The film: a strip in its holder, facing the lens, with the picture upside down as it falls. */
const filmStrip = () => cached("film-strip", () => plate(BODY.w * 1.4, BODY.h * 1.4, c => {
  c.scale(1.4, 1.4);
  c.translate(-BODY.x, -BODY.y);
  const sheet = patch([film(0, -.16), film(1, -.16), film(1, 1.12), film(0, 1.12)]);
  fill(c, sheet, umber);
  grain(c, sheet, .6);
  for (let v = -.13; v < 1.1; v += .073) for (const u of [.04, .87]) fill(c, patch([film(u, v), film(u + .09, v), film(u + .09, v + .036), film(u, v + .036)]), mix(C.energy, C.paper, .8));
  const view = patch([film(.17, .04), film(.83, .04), film(.83, .94), film(.17, .94)]);
  fill(c, view, mix(mix(umber, C.energy, .3), C.paper, .55));
  c.save();
  c.clip(view);
  bloom(c, ...film(.5, .85), 60, 40, C.membrane, .3, 5);
  // A tree on a hill, upside down.
  fill(c, patch([film(.1, 0), film(.9, 0), film(.9, .26), film(.5, .2), film(.1, .27)]), mix(C.ok, C.paper, .2));
  line(c, new Path2D(`M${film(.52, .2).join(" ")}L${film(.5, .5).join(" ")}`), umber, 6);
  bloom(c, ...film(.5, .62), 24, 38, C.ok, .9, 6);
  grain(c, view, .7);
  c.restore();
  line(c, view, C.ink, 1.2);
  line(c, sheet, C.ink, 2);
}));

const cables = (() => {
  const plugs: [u: number, v: number][] = [[.1, -.02], [.36, -.06], [.62, -.02], [.9, .06], [.97, .5], [.02, .42], [.9, .98], [.62, 1.04], [.34, 1], [.08, .92]];
  return plugs.map(([u, v], i) => {
    const a = film(u, v), end: Point = [HOLE[0] + 9 * Math.cos(i * 2.4), HOLE[1] + 13 * Math.sin(i * 2.4)];
    const sag = 20 * Math.sin(i * 1.7);
    return { plug: a, ...route(curve(a, [a[0] - 34, a[1] + (v < .5 ? 34 : -26)], [end[0] - 44, end[1] + (v < .5 ? -30 : 26) + sag], end, 40)) };
  });
})();
/** The bundle behind the film, on its way out of the back. */
const tails = steps(9).map(i => {
  const y = (i - 4) * 3.4;
  return route([...curve([150, HOLE[1] + 6 + y], [180, HOLE[1] + 8 + y], [214, 45 + y * .9], [260, 55 + y * 1.1]), ...curve([260, 55 + y * 1.1], [320, 68 + y * 1.3], [400, 85 + y * 1.4], [520, 110 + y * 1.6])]);
});

function cable(c: Pen, r: Route, k: number, width: number, shade: number) {
  if (k <= 0) return;
  c.save();
  if (k < 1) c.setLineDash([r.length * k, r.length * 2]);
  line(c, r.path, mix(C.membrane, C.ink, .5), width);
  line(c, r.path, mix(C.membrane, C.paper, [.08, .3, .2][shade % 3]), width - 1.9);
  c.restore();
}

/** The cables behind the film, `k` of the way out of the frame. */
export const bundle = (c: Pen, k: number) => tails.forEach((r, i) => cable(c, r, clamp(k * 1.15 - i * .015), 5, i));

/** `laid`: cables across the film. `cut`: a hole punched in it. `stuffed`: cables pushed through and out. */
export function camera(c: Pen, laid: number, cut: number, stuffed: number, shine: () => void) {
  c.drawImage(body(), BODY.x, BODY.y, BODY.w, BODY.h);
  bundle(c, stuffed);
  c.drawImage(filmStrip(), BODY.x, BODY.y, BODY.w, BODY.h);
  shine();
  if (cut > 0) {
    const gap = punched(ease(cut, 0, .12));
    fill(c, gap, C.ink);
    line(c, gap, C.paper, 1.6);
  }
  cables.forEach((r, i) => {
    cable(c, r, clamp(laid * 1.5 - i * .05), 5.4, i);
    if (laid > i * .034) {
      dot(c, r.plug[0], r.plug[1], 5.6, C.ink);
      dot(c, r.plug[0], r.plug[1], 3.4, C.energy);
    }
  });
  // The piece that was punched out tumbles away.
  if (cut > .08 && cut < 1) {
    const s = (cut - .08) * 1.6;
    c.save();
    c.translate(HOLE[0] - 95 * s, HOLE[1] - 60 * s + 210 * s * s);
    c.rotate(-5 * s);
    c.scale(1, .5 + .5 * Math.abs(Math.cos(7 * s)));
    c.beginPath();
    c.ellipse(0, 0, 15, 25, .16, 0, 7);
    c.fillStyle = mix(C.ok, C.paper, .25);
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = umber;
    c.stroke();
    c.restore();
  }
}

// ---------- the octopus ----------
// Painted in frame units with its near eye at OCTOPUS_EYE.

export const OCTOPUS_EYE: Point = [500, 236];

interface Arm { x: number; y: number; from: number; bend: number; curl: number; long: number; wide: number; under: 1 | -1; far?: boolean }
const deg = Math.PI / 180;
const arms: Arm[] = [
  { x: 408, y: 326, from: 186, bend: 50, curl: 330, long: 330, wide: 40, under: 1, far: true },
  { x: 612, y: 330, from: -4, bend: -46, curl: -340, long: 340, wide: 40, under: -1, far: true },
  { x: 440, y: 356, from: 150, bend: -30, curl: -300, long: 380, wide: 44, under: -1, far: true },
  { x: 590, y: 358, from: 30, bend: 32, curl: 310, long: 370, wide: 44, under: 1, far: true },
  { x: 452, y: 326, from: 156, bend: 44, curl: 420, long: 480, wide: 62, under: 1 },
  { x: 578, y: 330, from: 24, bend: -44, curl: -430, long: 460, wide: 62, under: -1 },
  { x: 482, y: 346, from: 124, bend: 46, curl: 440, long: 410, wide: 64, under: 1 },
  { x: 540, y: 346, from: 58, bend: -50, curl: -450, long: 410, wide: 64, under: -1 },
];

const skin = mix(rust, C.paper, .12), pale = mix(rust, C.paper, .62);

const N = 90;
interface Joint { x: number; y: number; nx: number; ny: number; w: number }
/** The middle line of arm `n`, slowly curling and uncurling. */
function limb(a: Arm, n: number, t: number) {
  const points: Joint[] = [];
  let { x, y } = a;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const slow = Math.sin(t * .55 + n * 1.9 - 3.4 * s), tip = 1 + .13 * Math.sin(t * .37 + n * 2.3);
    const angle = (a.from + a.bend * s + a.curl * tip * s ** 4 + 15 * s * slow) * deg;
    points.push({ x, y, nx: -Math.sin(angle), ny: Math.cos(angle), w: a.wide * (1 - s) ** .85 / 2 + 1.6 });
    x += Math.cos(angle) * a.long / N;
    y += Math.sin(angle) * a.long / N;
  }
  return points;
}
const beside = (p: Joint, k: number): Point => [p.x + p.nx * p.w * k, p.y + p.ny * p.w * k];

function arm(c: Pen, a: Arm, n: number, points: Joint[], t: number) {
  const side = (k: number) => points.map(p => beside(p, k));
  const strip = (from: number, to: number) => patch([...side(from), ...side(to).reverse()]);
  const u = a.under;
  const ink = a.far ? mix(umber, C.paper, .25) : umber;
  // Suckers stand out past the edge of the arm, in a row that shrinks towards the tip.
  const rows: [Point, number, number, number][] = [];
  for (let i = 13; i < N - 3;) {
    const p = points[i], r = Math.max(1.1, p.w * .27);
    rows.push([[p.x + p.nx * p.w * .86 * u, p.y + p.ny * p.w * .86 * u], r, Math.atan2(p.ny, p.nx), i]);
    i += Math.max(1.2, r * 2.15 / (a.long / N));
    i = Math.round(i);
  }
  fill(c, strip(-1, 1), a.far ? mix(skin, C.paper, .3) : skin);
  fill(c, strip(-u, -.25 * u), wash(umber, a.far ? .1 : .17));
  fill(c, strip(-u, -.66 * u), wash(umber, a.far ? .1 : .2));
  fill(c, patch([...points.map((p, i) => beside(p, lerp(1, .42, clamp((i - 4) / 14)) * u)), ...side(u).reverse()]), a.far ? mix(pale, C.paper, .2) : pale);
  // Folds across the arm, and spots that belong to its skin.
  const folds = new Path2D(), random = brushRandom(90 + n);
  for (let i = 4; i < N - 6; i += 2) {
    const p = points[i], a0 = -.98 * u, b0 = (-.98 + .5 + .5 * random()) * u;
    folds.moveTo(p.x + p.nx * p.w * a0, p.y + p.ny * p.w * a0);
    folds.lineTo(p.x + p.nx * p.w * b0, p.y + p.ny * p.w * b0);
  }
  line(c, folds, wash(umber, .34), .65);
  for (let i = 0; i < 26; i++) {
    const p = points[Math.floor(random() * (N - 12))];
    dot(c, ...beside(p, (-.7 + .9 * random()) * u), p.w * (.2 + .22 * random()), wash(i % 3 ? umber : C.energy, .13));
  }
  for (let i = 0; i < 170; i++) {
    const at = random() ** 1.3 * (N - 8), p = points[Math.floor(at)], k = (-.9 + 1.2 * random()) * u;
    const beat = .5 + .5 * Math.sin(at * .13 - t * .8 + n);
    dot(c, p.x + p.nx * p.w * k, p.y + p.ny * p.w * k, (.5 + 1.5 * beat * random()) * (.4 + p.w / 28), wash(i % 5 ? umber : C.paper, a.far ? .3 : .5));
  }
  for (const [[sx, sy], r, turn] of rows) {
    c.beginPath();
    c.ellipse(sx, sy, r * .8, r, turn, 0, 7);
    c.fillStyle = mix(rust, C.paper, .88);
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = Math.min(1.2, .4 + r * .12);
    c.stroke();
    if (r > 2.4) dot(c, sx, sy, r * .36, wash(umber, .65));
  }
  const edge = new Path2D();
  side(-u).forEach(p => edge.lineTo(...p));
  line(c, edge, ink, a.far ? 1.3 : 1.9);
  const lower = new Path2D();
  side(u).forEach(p => lower.lineTo(...p));
  line(c, lower, wash(ink, .7), .9);
}

const HEAD = "M396 352C374 312 366 268 386 240C378 212 396 188 426 188C446 172 470 160 488 146C500 90 552 36 636 32C722 30 772 92 756 164C742 226 694 264 642 280C634 302 640 326 634 356C596 402 436 404 396 352Z";
const FRAME = { x: 340, y: 10, w: 450, h: 410 };
const torso = () => cached("octopus", () => plate(FRAME.w * 1.8, FRAME.h * 1.8, c => {
  c.scale(1.8, 1.8);
  c.translate(-FRAME.x, -FRAME.y);
  const shape = new Path2D(HEAD), rand = brushRandom(311);
  fill(c, shape, skin);
  c.save();
  c.clip(shape);
  bloom(c, 700, 210, 120, 80, umber, .55, 4);
  bloom(c, 640, 300, 60, 70, umber, .4, 14);
  bloom(c, 735, 120, 50, 90, umber, .3, 9);
  bloom(c, 590, 84, 80, 46, C.energy, .2, 6);
  bloom(c, 560, 110, 60, 50, C.paper, .3, 17);
  bloom(c, 440, 290, 44, 60, C.paper, .16, 21);
  bloom(c, 470, 180, 60, 30, C.selfish, .26, 23);
  for (let i = 0; i < 90; i++) bloom(c, 380 + 380 * rand(), 30 + 360 * rand(), 5 + 13 * rand(), 4 + 8 * rand(), rand() < .62 ? umber : C.paper, .2, 1 + i);
  grain(c, shape, 1);
  // Folds that follow the bag round.
  const folds = new Path2D();
  for (let i = 0; i < 30; i++) {
    const k = i / 29;
    folds.moveTo(760 - 60 * k, 150 + 90 * k + 12 * k);
    folds.quadraticCurveTo(720 - 70 * k, 150 + 80 * k, 706 - 88 * k + 14 * rand(), 120 + 104 * k);
  }
  for (let i = 0; i < 16; i++) {
    folds.moveTo(634 - i * 2, 288 + i * 5);
    folds.quadraticCurveTo(606 - i, 296 + i * 5, 588 + 10 * rand(), 290 + i * 5.6);
  }
  line(c, folds, wash(umber, .5), .8);
  // Little horns and warts.
  for (let i = 0; i < 150; i++) {
    const x = 385 + 370 * rand(), y = 40 + 310 * rand(), r = 1 + 2 * rand();
    line(c, `M${x - r} ${y + r * .6}Q${x} ${y - r * 1.8} ${x + r} ${y + r * .6}`, wash(umber, .7), .9);
    dot(c, x - .3 * r, y - .2 * r, r * .4, wash(C.paper, .6));
  }
  c.restore();
  line(c, "M396 352C374 312 366 268 386 240C378 212 396 188 426 188C446 172 470 160 488 146C500 90 552 36 636 32C722 30 772 92 756 164C742 226 694 264 642 280C634 302 640 326 634 356", umber, 2.4);
  line(c, "M488 146C510 152 528 160 540 176M642 280C620 278 600 270 588 258", wash(umber, .8), 1.4);
  // Below, the head turns into arms without an edge.
  const melt = c.createLinearGradient(0, 322, 0, 392);
  melt.addColorStop(0, "#000");
  melt.addColorStop(1, "#0000");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = melt;
  c.fillRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
  c.globalCompositeOperation = "source-over";
  // The far eye, just over the brow.
  const far = new Path2D("M392 222C396 204 414 198 430 206C424 222 408 230 392 222Z");
  fill(c, far, mix(C.energy, C.paper, .3));
  line(c, "M398 216Q410 210 424 210", C.ink, 5);
  line(c, far, umber, 2);
}));

const spots = (() => {
  let all: [number, number, number][] | undefined;
  return () => {
    if (all) return all;
    const c = document.createElement("canvas").getContext("2d")!, shape = new Path2D(HEAD), rand = brushRandom(97);
    all = [];
    while (all.length < 700) {
      const x = 370 + 400 * rand(), y = 30 + 360 * rand();
      if (c.isPointInPath(shape, x, y)) all.push([x, y, rand()]);
    }
    return all;
  };
})();

/** The animal at second `t`. `lid` closes its eye and `open` widens its pupil, both from 0 to 1. */
export function drawOctopus(c: Pen, t: number, lid: number, open: number) {
  const limbs = arms.map((a, i) => limb(a, i, t));
  arms.forEach((a, i) => a.far && arm(c, a, i, limbs[i], t));
  // Skin stretched between the front arms.
  const web = new Path2D(), order = [4, 6, 7, 5];
  web.moveTo(500, 320);
  order.forEach((n, k) => {
    const p = limbs[n][n < 6 ? 30 : 32], q = limbs[order[k + 1]]?.[order[k + 1] < 6 ? 30 : 32];
    if (!k) web.lineTo(p.x, p.y);
    if (q) web.quadraticCurveTo(lerp((p.x + q.x) / 2, 500, .42), lerp((p.y + q.y) / 2, 330, .42), q.x, q.y);
  });
  web.closePath();
  fill(c, web, mix(skin, umber, .42));
  const pleats = new Path2D();
  for (let i = 0; i < 26; i++) {
    const p = limbs[6][26], q = limbs[7][26], k = i / 25;
    pleats.moveTo(lerp(492, 530, k), 352);
    pleats.quadraticCurveTo(lerp(494, 526, k), 384, lerp(p.x, q.x, k), lerp(p.y, q.y, k));
  }
  c.save();
  c.clip(web);
  line(c, pleats, wash(C.ink, .3), .9);
  bloom(c, 510, 380, 60, 26, umber, .6, 5);
  c.restore();
  line(c, web, umber, 1.6);
  arms.forEach((a, i) => a.far || arm(c, a, i, limbs[i], t));
  const [ex, ey] = OCTOPUS_EYE;
  c.save();
  const breath = 1 + .014 * Math.sin(t * 1.7);
  c.translate(ex, ey);
  c.scale(breath, breath);
  c.translate(-ex, -ey);
  c.drawImage(torso(), FRAME.x, FRAME.y, FRAME.w, FRAME.h);
  for (const [x, y, k] of spots()) {
    const beat = Math.sin(x * .021 + y * .014 - t * .7 + 1.4 * Math.sin(y * .02 + t * .23));
    dot(c, x, y, .5 + (1 + 1.6 * k) * clamp(.35 + beat), wash(k > .8 ? C.energy : umber, .5));
  }
  c.restore();
  eye(c, ex, ey, t, lid, open);
}

function eye(c: Pen, x: number, y: number, t: number, lid: number, open: number) {
  c.save();
  c.translate(x, y);
  // Folds of skin around it.
  const lids = new Path2D("M-52 6C-50-30-22-48 6-46C36-44 54-22 52 6C48 36 24 46-2 45C-30 44-50 30-52 6Z");
  fill(c, lids, mix(skin, umber, .3));
  grain(c, lids, .5);
  line(c, lids, umber, 1.6);
  line(c, "M-60 14C-56 40-32 56-2 56C28 57 52 44 60 18M-58-16C-46-46-22-58 8-56C34-54 52-40 60-20", wash(umber, .75), 1.3);
  const ball = new Path2D("M-41 3C-40-24-18-37 4-36C28-35 42-18 41 4C39 26 20 36-1 35C-24 34-40 22-41 3Z");
  fill(c, ball, mix(C.energy, C.paper, .32));
  c.save();
  c.clip(ball);
  bloom(c, 14, 22, 36, 18, rust, .55, 6);
  bloom(c, -12, -18, 26, 16, C.paper, .4, 8);
  const iris = new Path2D();
  for (let i = 0; i < 90; i++) {
    const a = i * Math.PI / 45, r = i % 3 ? 30 : 24;
    iris.moveTo(Math.cos(a) * 44, Math.sin(a) * 40);
    iris.lineTo(Math.cos(a) * r, Math.sin(a) * r * .62);
  }
  line(c, iris, wash(umber, .55), .8);
  // The bar-shaped pupil of an octopus keeps level and watches the viewer.
  const gx = 1.6 * Math.sin(t * .31), h = 6.5 + 5 * open;
  const pupil = new Path2D(`M${gx - 27} ${-h}Q${gx} ${-h * .3} ${gx + 27} ${-h}Q${gx + 33} ${h * .1} ${gx + 26} ${h * .95}Q${gx} ${h * 1.75} ${gx - 26} ${h * .95}Q${gx - 33} ${h * .1} ${gx - 27} ${-h}Z`);
  fill(c, pupil, C.ink);
  c.beginPath();
  c.ellipse(-15, -14, 6, 4, -.5, 0, 7);
  c.fillStyle = wash(C.paper, .9);
  c.fill();
  // Under the lid it is always a little in shade.
  const shut = lerp(-31, 10, lid), rise = lerp(64, 10, lid);
  const cover = new Path2D(`M-50-50H50V${shut - 4}Q0 ${shut - 12 + 26 * lid} -50 ${shut}Z`);
  fill(c, cover, mix(skin, umber, .3));
  fill(c, `M-50 60H50V${rise - 4}Q0 ${rise + 14} -50 ${rise}Z`, mix(skin, umber, .3));
  line(c, `M50 ${shut - 4}Q0 ${shut - 12 + 26 * lid} -50 ${shut}`, umber, 2.2);
  c.restore();
  line(c, ball, C.ink, 2.4);
  c.restore();
}

/** Where it lives: a ledge in shallow water, with weed behind. */
export function seabed(c: Pen, t: number) {
  const weed = mix(C.ok, C.membrane, .4);
  const random = brushRandom(53);
  for (let i = 0; i < 26; i++) {
    const x = 40 * i - 20 + 26 * random(), tall = 130 + 210 * random(), far = random();
    const blade = new Path2D(`M${x} 560`);
    for (let k = 1; k <= 12; k++) blade.lineTo(x + 26 * Math.sin(k * .5 + i - t * .45) * k / 12, 560 - tall * k / 12);
    line(c, blade, wash(weed, .1 + .13 * far), 5 + 7 * far);
  }
  c.drawImage(cached("ledge", () => plate(1160, 190, p => {
    const rock = new Path2D("M0 92C70 66 130 80 210 64C300 44 350 54 440 48C560 40 640 60 730 50C830 40 900 74 990 66C1060 60 1110 78 1160 70V190H0Z");
    fill(p, rock, mix(C.machine, C.paper, .52));
    p.save();
    p.clip(rock);
    const rand = brushRandom(88);
    for (let i = 0; i < 34; i++) bloom(p, 1160 * rand(), 60 + 130 * rand(), 40 + 70 * rand(), 14 + 26 * rand(), [slate, umber, C.paper, weed][i % 4], .2, 1 + i);
    const cuts = new Path2D();
    for (let i = 0; i < 150; i++) {
      const x = 1160 * rand(), y = 66 + 120 * rand();
      cuts.moveTo(x, y);
      cuts.lineTo(x + 16 + 26 * rand(), y + 5 - 8 * rand());
    }
    line(p, cuts, wash(C.ink, .3), .8);
    grain(p, rock, .9);
    p.restore();
    line(p, rock, mix(slate, C.ink, .4), 1.7);
  })), -100, 372, 1160, 190);
}
