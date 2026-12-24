// Cell and laboratory painters for the films. Give each a centre and a size
// in the current coordinates, with optional seconds t, clockwise angle (radians)
// and alpha. Ease the numbered states from 0 to 1. Rods and chromosomes lie
// horizontally. Size is the long dimension before division, except where noted.
// The spike, pipette and neuron have their own anchors for lining up a contact.
//
//   bacterium(c, 300, 250, 180, { t, bend: .4, pinch: .6, glow: C.reporterA })
//   animalCell(c, 450, 260, 370, { t, shape: "gut", cut: 1 })
//   nucleus(c, 500, 250, 300, { t, book: .8 })
//   mitochondrion(c, 350, 160, 210, { t, divide: .7 })
//   chloroplast(c, 350, 360, 210, { t, angle: -.3 })
//   bCell(c, 180, 270, 230, { t, tip: "round" })
//   tCell(c, 650, 270, 230, { t })
//   antibody(c, 480, 260, 190, { t, tip: "point", bound: .6 })
//   antigen(c, 480, 120, 55, { t, tip: "point" })
//   virus(c, 480, 270, 290, { t, cut: 1 })
//   bacteriophage(c, 280, 270, 330, { t, cut: .7 })
//   spike(c, 480, 370, 230, { t, open: .6 })
//   redBloodCell(c, 280, 270, 180, { t, squeeze: .8, sickle: 0 })
//   capillary(c, u => [960 * u, 270 + 70 * Math.sin(6 * u)], 120, { t })
//   neuron(c, 220, 260, 100, { t, length: 590, myelin: 1, signal: .7 })
//   synapse(c, 480, 270, 440, { t, release: .6 })
//   chromosomePair(c, 480, 250, 580, { t, crossings: [.3, .74], exchange: .8 })
//   testTube(c, 220, 270, 360, { t, level: .4 })
//   petriDish(c, 480, 300, 300, { t, tilt: .8 })
//   flask(c, 780, 300, 240, { t, level: .5, colour: C.ok })
//   pipette(c, 220, 180, 170, { t, level: .3 })
//   microscope(c, 480, 260, 420, { t, inside: () => bacterium(c, 460, 260, 260, { t }) })
import { css } from "../sims/lib";
import { C, clamp, faded, lerp, mix, wash } from "./kit";
import {
  TURN, bloom, brushRandom, dot, fill, keyline, line, part, sheet, tooth, word, type Pen,
} from "./membrane-art";
import { blue, book, edge, envelope, fission, lobes, loop, oval, pale, pen, rim, specimen, stain, surface, type Pose } from "./cells-art";

const { sin, cos, PI } = Math;
const sides = [-1, 1];

interface Bacterium extends Pose {
  /** Thickness in scene units. Defaults to 40% of the length. */
  width?: number;
  /** Signed curvature, −1 to 1. Positive bends the poles down. */
  bend?: number;
  /** Grows, copies its loop and pinches into two. */
  pinch?: number;
  colour?: string;
  /** A fluorescent stain and its strength (default 1). */
  glow?: string;
  light?: number;
  /** 0 dormant, 1 active (default). */
  awake?: number;
  /** 0 intact, 1 dispersed fragments. */
  burst?: number;
  /** 0 surface, 1 section (default). */
  cut?: number;
}

/** Length before fission. At pinch 1 the daughters are centred .41 lengths either side. */
export function bacterium(c: Pen, x: number, y: number, size: number, o: Bacterium = {}) {
  specimen(c, x, y, size, o, (t, seen) => {
    const { k, neck, gap, copy } = fission(o.pinch ?? 0);
    const awake = clamp(o.awake ?? 1), burst = clamp(o.burst ?? 0);
    const h = clamp(o.width === undefined ? 20 : o.width * 50 / size, 6, 40) * (1 - .12 * k);
    const bend = h * (.62 * clamp(o.bend ?? 0, -1, 1) + .045 * sin(t) * awake) * (1 - k);
    const a = 50 + 27 * k, body = lobes(a, h, neck, gap, bend);
    const colour = mix(C.dead, o.colour ?? C.ok, awake);
    const cut = clamp(o.cut ?? 1), w = h * .17, intact = 1 - clamp(burst * 2.5);
    const glow = o.glow;
    if (glow) faded(c, intact * clamp(o.light ?? 1), () => {
      const halo = wash(glow, .028);
      for (let i = 16; i > 0; i--) line(c, body, halo, w * i * (.71 + .07 * sin(t)));
      fill(c, body, glow);
    });
    if (burst > 0) fragments(c, a, h, burst, colour);
    faded(c, intact, () => {
      surface(c, body, a + 1, h + Math.abs(bend) + 1, pale(colour, .45 + .24 * cut));
      c.save();
      c.clip(body);
      if (o.glow) fill(c, body, wash(o.glow, clamp(o.light ?? 1) * .54));
      // A wall outside the blue plasma membrane. Keep the space between them clear.
      faded(c, clamp((seen * h - 180) / 180), () => {
        line(c, body, blue, w * 2.65);
        line(c, body, C.water, w * 2.12);
        line(c, body, colour, w * 1.4);
        line(c, body, wash(C.paper, .52), w * .6);
      });
      faded(c, cut * clamp((seen - 12) / 21), () => {
        const axis = (x: number) => {
          const u = Math.abs(x) / a;
          return bend * (1.5 * u * u * (3 - 2 * u) - .5);
        };
        const spread = (a + gap) / 2 * copy;
        const rx = lerp(a * .69, (a - gap) * .31, copy);
        loop(c, -spread, 0, rx, h * .49, sin(t) * awake, false, axis);
        faded(c, copy, () => loop(c, spread, 0, rx, h * .49, sin(t + 1.7) * awake, false, axis));
        const rng = brushRandom(2681);
        for (let i = 0; i < 38; i++) {
          const px = (rng() - .5) * a * 1.92, py = (rng() - .5) * h * 1.58;
          dot(c, px + sin(i + t) * awake * .72, py + cos(.87 * t + i) * awake * .9, .44 + .49 * rng(), wash(C.ink, .41));
        }
      });
      c.restore();
      line(c, body, edge(colour), pen(c, 1.5, h * .15));
    });
  });
}

function fragments(c: Pen, a: number, h: number, k: number, colour: string) {
  const rng = brushRandom(8791);
  faded(c, clamp(7 * k), () => {
    for (let i = 0; i < 56; i++) {
      const b = TURN * i / 56, r = .46 + rng() * .83;
      c.save();
      c.translate((a * .94 + k * 62) * cos(b) * r, (h + k * 63) * sin(b) * r);
      c.rotate(b + k * 9 * (rng() - .5));
      if (i % 4) dot(c, 0, 0, .4 + rng() * 1.2, wash(keyline, .81));
      else {
        line(c, "M-1-5Q2-1 0 4", edge(colour), 3.4);
        line(c, "M-1-5Q2-1 0 4", pale(colour, .29), 2);
        line(c, "M-4-5Q-1-1-3 4", blue, .85);
      }
      c.restore();
    }
  });
}

// ---------- The powerhouses ----------

interface Division extends Pose { divide?: number }

/** Outer length. Cristae are invaginations of the inner membrane. The loop sits in the matrix. */
export function mitochondrion(c: Pen, x: number, y: number, size: number, o: Division = {}) {
  organelle(c, x, y, size, o, false);
}

/** Outer length. Grana are stacks of discs joined by thin lamellae inside the double envelope. */
export function chloroplast(c: Pen, x: number, y: number, size: number, o: Division = {}) {
  organelle(c, x, y, size, o, true);
}

function organelle(c: Pen, x: number, y: number, size: number, o: Division, green: boolean) {
  specimen(c, x, y, size, o, (t, seen) => {
    const { k, neck, gap, copy } = fission(o.divide ?? 0);
    const a = 50 + 27 * k, h = (green ? 27 : 23) * (1 - .17 * k);
    const bend = green ? 0 : (-3.5 + 1.2 * sin(t)) * (1 - k);
    const outer = organellePath(a, h, gap, neck, bend, t, "outer");
    const pigment = green ? C.ok : C.proton;
    const detail = clamp((seen - 16) / 15 + k * 5);
    if (detail < 1) {
      fill(c, outer, pale(pigment, .32));
      line(c, outer, edge(pigment), pen(c, 1.2, 4));
      faded(c, clamp((seen - 6) / 5) * (1 - detail), () => {
        line(c, green ? "M-30-7h16M-30 2h16M-30 11h16M10-7h16M10 2h16M10 11h16"
          : "M-35 5Q-29-19-22 0T-8 0T6 0T20 0T34-5", C.paper, 5);
      });
      if (!detail) return;
    }
    c.globalAlpha *= detail;
    surface(c, outer, a + 1, h + 6, pale(pigment, .28), false);
    const inside = organellePath(a, h, gap, neck, bend, t, green ? "inner" : "folded");
    c.save();
    c.clip(inside);
    fill(c, inside, pale(green ? C.ok : C.energy, .77));
    stain(c, a, h + 5);
    if (green) grana(c, a, h, k);
    const offset = green ? a * .45 + 6 * k : a - h * .72, dy = green ? .51 * h : bend * .68;
    faded(c, clamp((seen - 28) / 30), () => {
      loop(c, -offset, dy, 4.5, green ? 3.3 : 5.4, t, true);
      faded(c, copy, () => loop(c, offset, dy, 4.5, green ? 3.3 : 5.4, t + 1, true));
    });
    c.restore();
    rim(c, inside, pigment, 1.6);
    rim(c, outer, pigment, 2);
  });
}

// One closed path like the trace in sims/mitochondrion. Leave room
// at each pole for a DNA ring. Head back along the other side of each fold.
function organellePath(a: number, h: number, gap: number, neck: number, bend: number, t: number, kind: "outer" | "inner" | "folded") {
  // The two envelopes follow the very same shoulders. The inner one
  // closes first when the waist gets narrower than the intermembrane gap.
  const path = new Path2D(), inset = kind === "outer" ? 0 : 4.4;
  const r = h - inset, half = a - inset, waist = h * (1 - neck) - inset;
  const lip = gap + Math.max(0, -waist), start = gap + h * neck, end = a - h;
  for (const s of sides) {
    if (s < 0 || lip) path.moveTo(s * lip, -s * Math.max(0, waist) - bend * .5);
    for (const side of [-s, s]) {
      const out = side === -s, u = out ? 1 : -1;
      const base = (x: number) => side * r + bend * (x / a - .5);
      const mid = side * lerp(Math.max(0, waist), r, .55) - bend * .5;
      const arch = lerp(lip, start, .45);
      if (out) path.bezierCurveTo(s * lip, mid, s * arch, base(start), s * start, base(start));
      else path.bezierCurveTo(s * half, bend + side * r * .56, s * (end + r * .55), base(end), s * end, base(end));
      if (kind === "folded") for (let i = out ? 0 : 3; i >= 0 && i < 5; i += 2 * u) {
        const x = start + (end - start) * (i + .5) / 5;
        const at = (dx: number) => s * (x + u * dx);
        const y = base(x), tip = y - side * r * (1.24 + .21 * sin(s * i * 7.3 + t * .42));
        path.lineTo(at(-2.35), y);
        path.bezierCurveTo(at(-.95), y - side * 5, at(-3.95), tip, at(-.5), tip);
        path.bezierCurveTo(at(2.45), tip, at(.65), y - side * 4, at(2.35), y);
      }
      if (out) {
        path.lineTo(s * end, base(end));
        path.bezierCurveTo(s * (end + r * .55), base(end), s * half, bend + side * r * .56, s * half, bend);
      } else {
        path.lineTo(s * start, base(start));
        path.bezierCurveTo(s * arch, base(start), s * lip, mid, s * lip, side * Math.max(0, waist) - bend * .5);
      }
    }
    if (lip) path.closePath();
  }
  path.closePath();
  return path;
}

function grana(c: Pen, a: number, h: number, k: number) {
  for (const s of sides) {
    const offset = (a * .63 + k * 8) * s;
    const cross = `M${offset} 1Q${offset * .5} -5 ${s * 17 * k} 0`;
    line(c, cross, edge(C.ok), 2.1);
    line(c, cross, pale(C.ok, .36), .82);
    for (let i = 0; i < 3; i++) {
      const x = s * (a * (.16 + .231 * i) + (10 - i) * k);
      const y = h * (.09 * sin(3 * i + s) - .11);
      for (let j = 0; j < 5; j++) {
        const u = x + sin(i + j) * .35, v = y + 2.8 * (2 - j);
        const disc = oval(u, v, 5.23 + cos(i * 9) * .36, 1.81);
        fill(c, disc, mix(C.ok, C.paper, .1 + j * .105));
        line(c, disc, edge(C.ok), pen(c, 1, .89));
        line(c, `M${u - 3.7} ${v - .28}q1.6-.76 4-.65`, wash(C.paper, .64), .49);
      }
    }
  }
}

// ---------- The cell and its nucleus ----------

/** Diameter of the envelope, or width of the open book when book reaches 1. */
export function nucleus(c: Pen, x: number, y: number, size: number, o: Pose & { book?: number } = {}) {
  specimen(c, x, y, size, o, (t, seen) => {
    const k = clamp(o.book ?? 0);
    faded(c, 1 - k, () => envelope(c, t, seen));
    faded(c, k, () => book(c, t));
  });
}

interface Animal extends Division {
  shape?: "round" | "skin" | "gut" | "liver" | "nerve" | "muscle";
  /** 1 section (default), 0 whole. */
  cut?: number;
}

/** Size is the cell's longest dimension, or soma diameter for a nerve.
 * Use the round shape for division. Daughters finish .395 sizes to either side. */
export function animalCell(c: Pen, x: number, y: number, size: number, o: Animal = {}) {
  if (o.shape === "nerve") return neuron(c, x, y, size, o);
  specimen(c, x, y, size, o, (t, seen) => {
    const shape = o.shape ?? "round", cut = clamp(o.cut ?? 1);
    const { k, neck, gap, copy } = fission(shape === "round" ? o.divide ?? 0 : 0);
    const dx = 50 + 24 * k, dy = 45 - 11 * k;
    const muscle = shape === "muscle", gut = shape === "gut", skin = shape === "skin";
    const colour = muscle ? css("--cell") : shape === "liver" ? mix(C.proton, C.energy, .42) : C.membrane;
    c.scale(1 + .007 * sin(t), 1 - .009 * sin(t));
    const body = new Path2D(gut ? "M-22-40Q0-44 22-40C20-8 17 1 19 34Q19 47 1 48T-19 35Q-18-2-22-40Z"
      : muscle ? "M-48-12Q-43-17-8-15C13-14 25-17 47-13Q54 1 47 13C27 16-27 14-47 13Q-52 6-48-12Z"
      : skin ? "M-49 0L-35-16Q-23-21-3-19L24-22Q34-22 40-15L50-1Q42 14 31 16L-4 21Q-40 20-49 0Z"
      : shape === "liver" ? "M-48-1Q-49-9-32-32Q-25-40-4-43L23-41Q35-35 48-10Q51 1 39 19L23 40Q5 47-25 39Q-38 31-48-1Z"
      : lobes(dx, dy, neck, gap, (1 - k) * (3.2 + 1.1 * sin(t)), true));
    if (gut) brushBorder(c, t);
    surface(c, body, gut ? 24 : dx + 2, muscle ? 16 : skin ? 24 : 51, pale(colour, .48 + cut * .33));
    c.save();
    c.clip(body);
    if (muscle) striations(c);
    const spread = (dx + gap) * copy / 2;
    faded(c, cut * clamp((seen - 9) / 12), () => {
      if (muscle) {
        for (const s of sides) {
          nucleus(c, s * 26, s * 9, 8, { t });
          for (let i = 0; i < 4; i++) mitochondrion(c, s * (8 + i * 10), -s * 8, 7, { t });
        }
        return;
      }
      if (gut || skin) {
        const positions = gut ? [[-10,-28,-.8],[7,-22,.8],[-10,-7,1.3],[10,35,-.6],[11,-6,.25],[-7,34,.24]]
          : [[-31,2,-.6],[-20,-9,.2],[21,-10,-.3],[35,1,-1],[21,7,.1],[-16,10,.6]];
        for (const [u,v,angle] of positions) mitochondrion(c, u, v + sin(t + u) * .7, 12, { t, angle });
        c.scale(gut ? 1 : 1.3, gut ? 1.25 : .85);
        nucleus(c, 0, gut ? 11 : 0, 23, { t });
        return;
      }
      // Mitochondria drift round the nucleus. Resolve into two groups as the furrow deepens.
      for (const s of sides) {
        const cx = s * spread, radius = lerp(32, 23, copy);
        for (let i = 0; i < 7; i++) {
          const a = (i - 3) * lerp(.439, .89, clamp(spread / 31)) + .066 * sin(t * .57 + i * 7 + s);
          const u = cx + s * (radius + 3.4 * sin(i * 8 + s * 13)) * cos(a);
          const v = (radius + 3.1 * cos(i * 3 + s + .37 * t)) * sin(a) + 1.2 * sin(t + i * 7);
          mitochondrion(c, u, v, 12.5 - copy * 1.6 + 1.8 * sin(i * 41 + s), { t: t + i, angle: s * a + .87 + .88 * sin(i * 13 + t * .71 + s) });
        }
      }
      const d = 39 - 10 * copy;
      for (const s of sides) faded(c, s < 0 ? 1 : copy, () => {
        const x = s * spread;
        for (let i = 0; i < 4; i++) {
          const cisterna = new Path2D(), r = d * (.53 + .029 * i);
          cisterna.arc(x, 0, r, 1.92 + .11 * i, 4.34 - .14 * i);
          line(c, cisterna, wash(blue, .56), pen(c, .69, .44));
        }
        nucleus(c, x, 0, d, { t: t + s });
      });
    });
    c.restore();
    rim(c, body, muscle ? colour : C.membrane, 2.2);
  });
}

function brushBorder(c: Pen, t: number) {
  const brush = new Path2D();
  for (let i = -11; i <= 11; i++) {
    const x = i * 1.9, y = -41.5 + .004 * x * x;
    brush.moveTo(x, y + 2);
    brush.quadraticCurveTo(x + .3 * sin(i), y - 4, x + .45 * sin(t + .6 * i), y - 7 + cos(i * 6.9));
  }
  line(c, brush, blue, 1.69);
  line(c, brush, pale(C.membrane), .81);
}

function striations(c: Pen) {
  const cross = new Path2D(), fibres = new Path2D();
  for (let i = -8; i <= 8; i++) {
    cross.moveTo(i * 6, -17);
    cross.quadraticCurveTo(i * 6 + 1.7, 0, i * 6 + .25, 16);
    fibres.moveTo(-50, i * 2);
    fibres.quadraticCurveTo(2, i * 2 - 2, 50, i * 2 + .5);
  }
  line(c, cross, wash(C.selfish, .34), 3.1);
  line(c, cross, wash(C.inkSoft, .52), .45);
  line(c, fibres, wash(C.paper, .63), .62);
}

// ---------- Lymphocytes and recognition ----------

type Tip = "round" | "point" | "step";
interface Key extends Pose { tip?: Tip }

const profile: Record<Tip, string> = {
  round: "M-12 0H-7C-7-10 7-10 7 0H12",
  point: "M-12 0H-8L0-9L8 0H12",
  step: "M-12 0H-7V-7H1V-3H7V0H12",
};

/** Width of the binding face. Its baseline is at (x,y) with the lock above and the key below. */
export function antigen(c: Pen, x: number, y: number, size: number, o: Key = {}) {
  specimen(c, x, y, size, o, t => {
    c.scale(100 / 24, 100 / 24);
    const d = new Path2D(profile[o.tip ?? "round"] + "Q19-5 16-13C21-24 7-32-2-28C-14-32-24-19-17-12Q-19-4-12 0Z");
    surface(c, d, 21, 32, pale(C.energy, .26), false);
    line(c, d, edge(C.energy), pen(c, 1.5, 1.25));
    line(c, "M-14-17Q-12-24-6-24M8-22Q16-18 13-12M9-19Q13-17 11-14", wash(C.ink, .42), pen(c, .78, .8));
    dot(c, -6 + .7 * sin(t), -17, 2, wash(C.paper, .66));
  });
}

/** Hinge at (x,y), stem pointing down. Both arms have the same profile.
 * bound brings an antigen onto the right arm. Its face is .24 sizes wide. */
export function antibody(c: Pen, x: number, y: number, size: number, o: Key & { bound?: number } = {}) {
  const tip = o.tip ?? "round", bound = clamp(o.bound ?? 0);
  specimen(c, x, y, size, o, (t, seen) => {
    if (seen < 15 && !bound) {
      const fork = "M0 46V-2L-39-43M0-2L39-43";
      line(c, fork, keyline, 20);
      line(c, fork, C.membrane, 9);
      line(c, "M-39-43L-32-36M39-43L32-36", C.ink, 17);
      return;
    }
    for (const s of sides) {
      line(c, `M${s * 7} 3L${s * 9} -9`, keyline, 4.5);
      c.save();
      c.scale(s, 1);
      sheet(c, "cell-fc", [-3,-9,19,54], (p, w) => {
        const profile = new Path2D("M1 7Q1-4 9-6L15-1Q10 4 12 11T11 23Q14 33 11 45C10 51 2 51 1 45Q-1 31 2 23Q0 16 1 7Z");
        part(p, n => Math.min(1.36, w(n)), profile, [0,-6,15,49], pale(C.machine, .34), 23);
        line(p, "M2 23Q8 26 11 23M4 41Q6 44 10 41M4 37Q6 40 10 37", wash(keyline, .67), .77);
      });
      c.restore();
      c.save();
      c.translate(7 * s, -3);
      c.rotate(s * (.73 + .052 * sin(t * 1.4 + s)));
      sheet(c, `cell-fab-${tip}-${s}`, [-17, -66, 17, 3], (p, w) => {
        const heavy = new Path2D("M-11-36Q-13-22-11-9Q-6 2 0-6V-35Z");
        const light = new Path2D("M1-34L1-12Q8-6 12-14Q15-28 12-35Z");
        p.save();
        p.scale(s, 1);
        const nib = (n: number) => Math.min(1.2, w(n));
        part(p, nib, heavy, [-13,-36,0,-3], pale(C.machine, .23), 19);
        part(p, nib, light, [1,-35,14,-10], pale(C.membrane, .58), 21);
        line(p, "M-9-11Q-5-8-2-11M-9-14Q-5-11-2-14M4-16Q8-13 11-16", wash(keyline, .67), .73);
        p.restore();
        p.translate(0, -51);
        const variable = new Path2D(profile[tip] + "Q16 10 12 20Q5 23 0 19Q-5 23-12 20Q-16 13-12 0Z");
        fill(p, variable, pale(C.membrane, .23));
        p.save();
        p.clip(variable);
        bloom(p, 9, 13, 13, 14, blue, .51, 67);
        bloom(p, -8, 2, 9, 9, C.paper, .37, 5);
        tooth(p, variable, .52, .2);
        p.restore();
        line(p, variable, keyline, Math.min(2, w(1.58)));
        line(p, "M0 7V19M4 17L12 13M6 13L12 10", blue, Math.min(1, w(.8)));
      });
      if (s > 0 && bound) antigen(c, 0, -51 - 24 * (1 - bound), 24, { tip, t, alpha: clamp(bound * 3) });
      c.restore();
    }
  });
}

/** Body diameter, excluding the membrane-bound Y's. */
export function bCell(c: Pen, x: number, y: number, size: number, o: Key = {}) {
  lymphocyte(c, x, y, size, o, true);
}

/** Body diameter, excluding the short paired receptors. */
export function tCell(c: Pen, x: number, y: number, size: number, o: Pose = {}) {
  lymphocyte(c, x, y, size, o, false);
}

function lymphocyte(c: Pen, x: number, y: number, size: number, o: Key, b: boolean) {
  specimen(c, x, y, size, o, t => {
    const pigment = b ? C.membrane : C.machine;
    const at = (a: number) => 48 + 1.6 * sin(5 * a - t * .56) + 1.47 * cos(11 * a + t * .73) + 1.2 * sin(27 * a + t * .45);
    const body = new Path2D();
    for (let i = 0; i < 192; i++) {
      const a = TURN * i / 192;
      body.lineTo(at(a) * sin(a), -at(a) * cos(a));
    }
    surface(c, body, 53, 53, pale(pigment, .63));
    rim(c, body, pigment);
    c.save();
    c.translate(-4 + cos(t * .64), 3 + sin(t * .73));
    const core = new Path2D("M-31 7Q-43-22-12-31C11-42 36-21 35 1Q37 36 5 38Q-24 41-31 7Z");
    surface(c, core, 40, 40, pale(pigment, .19));
    line(c, core, keyline, pen(c, 1.42));
    line(c, "M-29 7Q-18 37 9 34M-25 6Q-15 32 8 31M-20 7Q-12 28 7 28M13-28Q31-18 30 1", wash(C.ink, .53), pen(c, .71));
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4, r = i < 10 ? 18 + 7 * sin(19 * i) : 41;
      dot(c, r * cos(a), r * sin(a), 1.2 + (i % 4) * .44, wash(keyline, .7));
    }
    c.restore();
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6;
      c.save();
      c.rotate(a);
      c.translate(0, -at(a));
      c.rotate(.092 * sin(t * 1.7 + i * 8));
      if (b) antibody(c, 0, -9, 22, { t: t + i, tip: o.tip });
      else for (const s of sides) {
        const rod = `M${s * 1.8} 1q${s} -7 ${s * 1.5} -12`;
        line(c, rod, keyline, 5.1);
        line(c, rod, pale(C.machine, .42), 2.75);
      }
      c.restore();
    }
  });
}

// ---------- Viruses ----------

/** Anchor at the membrane, pointing up. Size is the extended length.
 * As in spike-shape, the cap parts and a folded strand swings about a hinge. */
export function spike(c: Pen, x: number, y: number, size: number, o: Pose & { open?: number } = {}) {
  specimen(c, x, y, size, o, (t, seen) => {
    const k = clamp(o.open ?? 0), cap = clamp(k * 1.8);
    const swing = PI * clamp((k - .25) / .75), ink = edge(C.ok);
    c.rotate(.035 * sin(t * 1.91));
    if (seen < 14 && !k) {
      line(c, "M0 0V-43", ink, 12);
      fill(c, "M0-28Q-24-32-21-65Q-14-78 0-59Q14-78 21-65Q24-32 0-28", ink);
      return;
    }
    const hx = 2 * cos(swing), hy = -52 - 2 * sin(swing);
    const ex = hx + 43 * sin(swing), ey = hy + 43 * cos(swing);
    const stalk = `M-2 0V-52L${hx} ${hy}L${ex} ${ey}`;
    line(c, stalk, ink, 5.2);
    line(c, stalk, pale(C.ok, .45), 2.48);
    dot(c, 0, -52, 4, ink);
    dot(c, 0, -52, 2, C.ok);
    c.save();
    c.translate(ex, ey);
    c.rotate(-swing);
    faded(c, clamp(4 * k - 1), () => fill(c, "M-4-1L0 6L4-1Z", ink));
    c.restore();
    faded(c, 1 - cap, () => {
      for (const s of sides) {
        c.save();
        c.translate(s * (3 + cap * 8), -18 - 6 * cap);
        c.rotate(s * cap * .8);
        c.scale(-s * 1.09, -1.09);
        c.translate(3, -18);
        sheet(c, "cell-spike-head", [-25, 14, 3, 68], (p, w) => {
          const half = new Path2D("M0 17L-3 18C-14 22-21 34-20 46C-19.5 56-17 63-13 64.5C-9 65-6.5 61-5 57Q-2.5 53 0 53Z");
          fill(p, half, wash(C.ok, .56));
          p.save();
          p.clip(half);
          bloom(p, -13, 39, 10, 21, C.ok, .82, 9);
          bloom(p, -12, 58, 11, 14, C.paper, .48, 34);
          tooth(p, half, .62, .27);
          for (let y = 25; y < 53; y += 2.72) line(p, `M-23 ${y}l12-6`, wash(ink, .66), .48);
          p.restore();
          line(p, half, ink, Math.min(2.4, w(1.3)));
        });
        c.restore();
      }
    });
  });
}

/** Envelope diameter. The spikes project another .17 sizes on each side. cut reveals the RNA. */
export function virus(c: Pen, x: number, y: number, size: number, o: Pose & { cut?: number } = {}) {
  specimen(c, x, y, size, o, (t, seen) => {
    const cut = clamp(o.cut ?? 0);
    for (let i = 0; i < 16; i++) {
      const a = i * TURN / 16 + .026 * sin(i * 7.1 + t * .6);
      spike(c, 48 * sin(a), -48 * cos(a), 24, { t: t + i, angle: a });
    }
    const body = oval(0, 0, 49);
    surface(c, body, 50, 50, pale(C.machine, .26));
    rim(c, body);
    line(c, oval(0, 0, 44), blue, pen(c, 1.3));
    if (seen > 50) for (let i = 0; i < 78; i++) {
      const a = i * TURN / 78;
      dot(c, 46.5 * sin(a), 46.5 * cos(a), 1.37, pale(C.membrane, .72));
    }
    // Foreshortened spikes on the near hemisphere lift away with the cut.
    faded(c, .74 * (1 - cut), () => {
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4, r = Math.sqrt(i + 1) * 9.6;
        c.save();
        c.rotate(a);
        c.translate(0, -r);
        c.scale(1, r / 49);
        spike(c, 0, 0, 23, { t: t + i });
        c.restore();
      }
    });
    faded(c, cut, () => {
      const inner = oval(0, 0, 40);
      surface(c, inner, 41, 41, pale(C.water));
      line(c, inner, keyline, pen(c, 1.7));
      c.translate(0, .9 * sin(t));
      const rna = "M-21-20C31-39 50-7 12-8S-40-4-28 10C-19 22 35-8 27 14C23 26-4 31-13 28";
      line(c, rna, C.ink, pen(c, 1.8, 2.1));
      const letters = [[-16,-22],[1,-25],[19,-22],[26,-9],[8,-8],[-10,-9],[-27,-3],[-22,12],[-2,10],[15,7],[25,17],[10,25],[-8,28]];
      for (const [i,[u,v]] of letters.entries()) {
        dot(c, u, v, 5.64, C.water);
        line(c, oval(u, v, 5.6), keyline, pen(c, .72, .85));
        word(c, "AUCGUACCAUGUC"[i], u, v + .51, 8.5, C.ink);
      }
    });
  });
}

/** Full height from the apex of a faceted head to the ends of six jointed tail fibres. */
export function bacteriophage(c: Pen, x: number, y: number, size: number, o: Pose & { cut?: number } = {}) {
  specimen(c, x, y, size, o, t => {
    const cut = clamp(o.cut ?? 0);
    for (const s of sides) for (let i = 0; i < 3; i++) {
      const a = (12 + 9 * i) * s, h = 17 + 5 * cos(i * 4) + sin(t + s + i);
      const leg = `M${4 * s} 24L${a} ${h}L${a * 1.36} ${46 + i * s}`;
      line(c, leg, keyline, 2);
      line(c, leg, pale(C.machine, .32), .95);
      dot(c, a, h, 1.56, keyline);
      dot(c, a * 1.36, 46 + i * s, 1.26, blue);
    }
    line(c, "M0-9V33", C.ink, 4.5);
    line(c, "M0-9V33", C.water, 2.3);
    for (let i = 0; i < 11; i++) {
      const y = -5 + 2.85 * i, w = i === 0 || i === 10 ? 8.2 : 5.1;
      const disk = oval(0, y, w, 2.21, i % 10 ? -.13 : 0);
      fill(c, disk, pale(C.machine, .4));
      line(c, disk, keyline, pen(c, .9, .85));
      line(c, `M-3 ${y}l3-.5`, wash(C.paper, .69), .65);
    }
    const shell = new Path2D("M0-49L17-41L19-19L1-7L-18-17L-18-39Z");
    fill(c, shell, pale(C.machine, .39));
    c.save();
    c.clip(shell);
    c.translate(0, -28);
    stain(c, 21, 22, false);
    c.restore();
    fill(c, "M-18-39L0-49L17-41L0-32Z", wash(C.paper, .56));
    fill(c, "M0-32L17-41L19-19L1-7Z", wash(C.ink, .24));
    line(c, "M-18-39L0-32L17-41M0-32L1-7M-18-17L0-32L19-19M-18-39L-18-17L0-32L0-49", keyline, pen(c, .91, 1.12));
    for (let i = 1; i < 8; i++) {
      line(c, `M${i * 2} ${-10 - i * 1.15}l1.5-7`, wash(keyline, .64), pen(c, .62, .36));
    }
    line(c, shell, keyline, pen(c, 1.5, 1.25));
    faded(c, cut, () => {
      const window = oval(0, -28, 14, 16);
      fill(c, window, C.water);
      line(c, window, blue, pen(c, .96, .92));
      line(c, "M-5-38C14-45 19-19-3-19S-8-39 5-36S10-25-5-26S-5-34 4-32S9-13 0-14V30", C.ink, pen(c, .97, .94));
    });
  });
}

// ---------- Blood ----------

const red = mix(css("--cell"), C.selfish, .48), bloodInk = edge(C.selfish);

/** Resting width. squeeze narrows the disc across the direction of flow (right).
 * A stiffening sickle loses both its depression and its ability to squeeze. */
export function redBloodCell(c: Pen, x: number, y: number, size: number, o: Pose & { squeeze?: number; sickle?: number } = {}) {
  specimen(c, x, y, size, o, t => {
    const k = clamp(o.sickle ?? 0), squeeze = clamp(o.squeeze ?? 0) * (1 - k);
    c.scale(1 + .38 * squeeze, 1 - .54 * squeeze + .013 * sin(1.6 * t) * (1 - k));
    c.translate(0, 9 * k);
    // From haemoglobin-fibre: interpolate corresponding points on both rims.
    const body = new Path2D();
    body.moveTo(-50 - 12 * k, 14 * k);
    body.bezierCurveTo(-50 + 6 * k, -50 - 21 * k, 48, -51 - 17 * k, 50 + 12 * k, 11 * k);
    const stiff = k ** 1.56;
    body.bezierCurveTo(50 - 10 * stiff, 48 - 72 * stiff, -49 + 11 * stiff, 53 - 80 * stiff, -50 - 12 * k, 14 * k);
    body.closePath();
    surface(c, body, 64, 56, red, false);
    c.save();
    c.clip(body);
    faded(c, 1 - k, () => {
      c.translate(-2, -4 - k * 11);
      c.scale(1 - .16 * k, 1 - .75 * k);
      sheet(c, "cell-dimple", [-35,-27,35,26], (p, w) => {
        bloom(p, 0, 0, 28, 18, C.paper, .51, 51);
        bloom(p, 5, 3, 22, 14, C.paper, .52, 8);
        line(p, "M-25 3C-24-17-6-21 16-13M-21 1Q-15-16 6-13", wash(bloodInk, .73), Math.min(1.8, w(.87)));
        line(p, "M-8 17Q18 23 26-1", wash(C.paper, .59), 1.7);
      });
    });
    for (let i = 0; i < 6; i++) {
      const arc = new Path2D();
      arc.ellipse(0, 0, 33 + i * 2.8, 24 + i * 2.27, -.055, -.39 + .12 * i, 1.82 + i * .22);
      line(c, arc, wash(bloodInk, .48 * (1 - k)), pen(c, .71, .95));
    }
    faded(c, k, () => {
      for (let i = 0; i < 7; i++) {
        const h = i * 3;
        line(c, `M-57 ${8 + h}Q-12 ${-81 + h * 2} 55 ${h}`, wash(bloodInk, .7), pen(c, .87, 1.2));
      }
    });
    c.restore();
    line(c, body, bloodInk, pen(c, 1.6, 3.7));
  });
}

type Route = (u: number) => readonly [x: number, y: number];

/** A longitudinal section following path(0…1). Give the clear inner diameter
 * as a constant or a function of the same fraction, then paint cells over it. */
export function capillary(c: Pen, path: Route, diameter: number | ((u: number) => number), o: Pick<Pose, "t" | "alpha"> = {}) {
  const n = 112, t = o.t ?? 0;
  const samples = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, [x,y] = path(u);
    const [x0,y0] = path(Math.max(0, u - .001)), [x1,y1] = path(Math.min(1, u + .001));
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const r = (typeof diameter === "number" ? diameter : diameter(u)) / 2;
    return { x, y, angle, r };
  });
  const wall = samples[0].r * .34;
  const border = (s: number, w: number, p = new Path2D(), reverse = false) => {
    for (let j = 0; j <= n; j++) {
      const i = reverse ? n - j : j;
      const { x, y, angle, r } = samples[i];
      const d = s * (r + wall * (w + .034 * sin(.12 * i + t)));
      p.lineTo(x - d * sin(angle), y + d * cos(angle));
    }
    return p;
  };
  faded(c, o.alpha ?? 1, () => {
    c.lineJoin = "round";
    fill(c, border(1, 0, border(-1, 0), true), mix(C.water, red, .08));
    for (const s of sides) {
      const body = border(s, 1, border(s, 0), true);
      fill(c, body, pale(red, .48));
      c.save();
      c.clip(body);
      line(c, border(s, .14), wash(red, .42), wall * .66);
      line(c, border(s, .85), wash(bloodInk, .18), wall * .42);
      tooth(c, body, .57, Math.max(.1, wall * .05));
      for (let i = 0; i < n; i++) {
        const { x, y, angle, r } = samples[i];
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.translate(0, s * r);
        c.scale(wall, s * wall);
        line(c, "M0 1q.09-.26.31-.41", wash(bloodInk, .35), .039);
        if ((i + (s > 0 ? 6 : 0)) % 24 === 10) {
          fill(c, oval(0, .46, .74, .2, -.075), wash(bloodInk, .72));
          line(c, "M-.5.46Q0 .34.4.42", wash(C.paper, .49), .05);
        }
        c.restore();
      }
      c.restore();
      line(c, border(s, 1), bloodInk, pen(c, 1.1, wall * .12));
      line(c, border(s, 0), bloodInk, pen(c, 1.68, wall * .18));
    }
  });
}

// ---------- Nerve and synapse ----------

interface Nerve extends Pose {
  /** From centre of soma to main terminal, in scene units. Defaults to six diameters. */
  length?: number;
  /** Bare (0) to wrapped (1). */
  myelin?: number;
  /** Position along the axon from hillock to main button. Absent by default. */
  signal?: number;
  cut?: number;
}

/** Soma centred on (x,y), size its diameter. Dendrites spread two diameters around it. */
export function neuron(c: Pen, x: number, y: number, size: number, o: Nerve = {}) {
  specimen(c, x, y, size, o, t => {
    const length = (o.length ?? size * 6) * 100 / size, wrap = clamp(o.myelin ?? 0);
    const axon = (u: number): [number, number] => [lerp(44, length, u), -12 * sin(u * TURN) - 4 * sin(u * 2 * TURN)];
    const cable = (a: number, b: number) => {
      const p = new Path2D();
      for (let i = 0; i <= 48; i++) p.lineTo(...axon(lerp(a, b, i / 48)));
      return p;
    };
    const core = cable(0, 1);
    line(c, core, blue, 14);
    line(c, core, pale(C.membrane), 10);
    line(c, core, C.water, 3);
    const n = Math.max(1, Math.round(length / 124));
    faded(c, wrap, () => {
      for (let i = 0; i < n; i++) {
        const from = .84 * (i + .25) / n, to = .84 * (i + .88) / n;
        const sheath = cable(from, to);
        line(c, sheath, edge(C.oil), 29);
        line(c, sheath, pale(C.oil, .36), 25);
        c.save();
        c.translate(0, -3);
        line(c, sheath, wash(C.paper, .68), 16);
        c.restore();
        line(c, sheath, edge(C.oil), 9);
        line(c, sheath, pale(C.oil, .48), 6);
        for (let j = 0; j < 5; j++) {
          const [x,y] = axon(lerp(from, to, 1 - j * .063));
          line(c, `M${x} ${y - 13}q13 10 1 26`, edge(C.oil), .94);
        }
      }
    });
    for (const s of [-1, 0, 1]) {
      const end = length - 6 * Math.abs(s);
      if (s) {
        const [x,y] = axon(.86);
        const way = `M${x} ${y}C${x + 34} ${y} ${end - 44} ${s * 59} ${end} ${s * 60}`;
        line(c, way, blue, 8);
        line(c, way, pale(C.membrane, .61), 5);
      }
      const bouton = oval(end, s * 60, 14, 11, s * .38);
      fill(c, bouton, pale(C.membrane, .52));
      line(c, bouton, blue, 2);
      for (let i = 0; i < 4; i++) dot(c, end + cos(i * 2) * 7, s * 60 + sin(i * 2) * 6, 2.2, C.machine);
    }
    dendrites(c, t);
    const soma = new Path2D("M-42-13Q-46-24-32-29Q-12-36-13-51C5-35 24-47 36-20Q39-9 63-3L63 5Q38 10 33 26C18 50-10 40-26 36Q-38 29-55 33Q-39 21-42-13Z");
    surface(c, soma, 65, 53, pale(C.membrane, .7));
    rim(c, soma);
    faded(c, o.cut ?? 1, () => {
      nucleus(c, -5, 1, 42, { t });
      for (const s of sides) mitochondrion(c, 12 * s, 27 * s, 15, { t, angle: -.42 });
    });
    if (o.signal !== undefined) {
      const u = clamp(o.signal);
      for (let i = 0; i < 5; i++) {
        const wave = cable(clamp(u - .1 + i * .02), clamp(u + .037 - i * .007));
        line(c, wave, wash(C.proton, .29), 18 - i);
      }
      line(c, cable(clamp(u - .024), clamp(u + .021)), C.energy, 8);
    }
  });
}

function dendrites(c: Pen, t: number) {
  c.save();
  c.rotate(.016 * sin(.63 * t));
  sheet(c, "cell-dendrites", [-214,-214,165,214], (p, w) => {
    const rng = brushRandom(2351), ink = edge(C.membrane);
    // A broad root turns into much finer, unequally spaced branchlets.
    function branch(x: number, y: number, a: number, depth: number) {
      const reach = (27 + depth * 7) * (.65 + .51 * rng());
      const bend = (rng() - .5) * .75;
      const nx = x + reach * cos(a), ny = y + reach * sin(a);
      const curve = new Path2D();
      curve.moveTo(x, y);
      curve.bezierCurveTo(x + reach * .46 * cos(a + bend), y + reach * .46 * sin(a + bend),
        nx - reach * .37 * cos(a - bend), ny - reach * .37 * sin(a - bend), nx, ny);
      const width = [1.3, 2.1, 3.4, 5.6, 10.1][depth];
      line(p, curve, ink, width + Math.min(w(.83), 1.3));
      if (depth > 1) line(p, curve, pale(C.membrane, .58), width * .65);
      if (!depth) return;
      branch(nx, ny, a - .34 - .23 * rng(), depth - 1);
      branch(nx, ny, a + .25 + .36 * rng(), depth - 1);
    }
    for (const a of [.97, 1.71, 2.56, 3.37, 4.29, 5.04]) branch(26 * cos(a), 26 * sin(a), a, 4);
  });
  c.restore();
}

/** Width of the enlarged synapse. Centre of the cleft at (x,y).
 * release docks one vesicle, spills its five transmitters and opens the receptors. */
export function synapse(c: Pen, x: number, y: number, size: number, o: Pose & { release?: number } = {}) {
  specimen(c, x, y, size, o, t => {
    const k = clamp(o.release ?? 0), dock = clamp(k * 4);
    const spill = clamp((k - .25) / .62), open = clamp((k - .87) / .13);
    const top = new Path2D("M-11-43V-35C-37-32-46-12-27-9Q-2-6 27-9C44-11 36-32 11-35V-43");
    const bottom = new Path2D("M-50 36Q-44 11-28 10Q0 8 28 10Q46 11 50 36");
    for (const path of [top, bottom]) {
      surface(c, path, 51, 45, pale(C.membrane, .81));
      rim(c, path, C.membrane, 2.3);
    }
    for (let i = -2; i <= 2; i++) {
      const px = i * 13, py = i ? -17.5 - (i % 2) ** 2 * 6 + sin(t + i) : -25 + 13 * dock;
      const vesicle = oval(px, py, 5.1);
      faded(c, i ? 1 : 1 - spill, () => {
        fill(c, vesicle, C.water);
        line(c, vesicle, blue, pen(c, 1.14, .75));
      });
      for (let j = -2; j <= 2; j++) {
        const u = i ? 0 : spill;
        const x = lerp(px + cos(j * 1.26) * 2.69, j * 12, u);
        const y = lerp(py + sin(j * 1.26) * 2.69, 3.6 + .16 * j * j, u);
        dot(c, x, y, 1.42, edge(C.energy));
        dot(c, x, y, 1.06, C.energy);
      }
      const base = 9 + .16 * i * i;
      // Two lips per channel, following the receiving membrane as in cable-art.
      for (const s of sides) {
        const lip = new Path2D();
        lip.roundRect(i * 12 + s * (1.46 + open * 1.4) - 1.33, base - 3.8, 2.66, 8.8, 1.3);
        fill(c, lip, pale(C.machine, .25));
        line(c, lip, keyline, pen(c, 1, .65));
      }
    }
  });
}

// ---------- Inheritance ----------

interface Pair extends Pose {
  /** Exchange sites, measured from the left as fractions of a length. */
  crossings?: readonly number[];
  /** 0 intact, .5 brought together, 1 separated with the segments traded. */
  exchange?: number;
  colours?: readonly [string, string];
}

/** Two horizontal copies as in the shuffle. Their colours and hatch directions
 * travel together, changing ancestry at each crossing. Size is one copy's length. */
export function chromosomePair(c: Pen, x: number, y: number, size: number, o: Pair = {}) {
  specimen(c, x, y, size, o, t => {
    const colours = o.colours ?? [C.membrane, C.energy];
    const cuts = [...(o.crossings ?? [])].filter(u => u > 0 && u < 1).sort((a,b) => a - b);
    const k = clamp(o.exchange ?? 1), fold = Math.min(1, k * 4, (1 - k) * 3);
    const swap = clamp(4 * k - 1), starts = [0, ...cuts, 1];
    // Move the material itself across. Keep one parent's ribbon in front
    // at every junction, including the frame where the ends pass.
    for (const parent of [0, 1]) {
      const colour = colours[parent], ink = edge(colour);
      for (let i = 0; i < starts.length - 1; i++) {
        const side = (parent ? 1 : -1) * (i % 2 ? 1 - 2 * swap : 1);
        const height = (u: number) => {
          const d = Math.min(i ? Math.abs(u - starts[i]) : 1, i < cuts.length ? Math.abs(u - starts[i + 1]) : 1);
          const bend = fold * (1 - clamp(d / .145)) ** 2;
          return side * (8.3 + .5 * sin(t + u * 9)) * (1 - bend);
        };
        const left = i ? -46 + starts[i] * 92 : -51;
        const right = i === cuts.length ? 51 : -46 + starts[i+1] * 92;
        const path = new Path2D(), clip = new Path2D(), strip = new Path2D();
        // Continue across each cut before clipping, so an oblique ribbon
        // meets its neighbour at full width, even at a steep crossing.
        const overhang = (u: number, direction: number) => {
          const v = u - direction * .04;
          path.lineTo(-46 + (u + direction * .04) * 92, 2 * height(u) - height(v));
        };
        if (i) overhang(starts[i], -1);
        for (let j = 0; j <= 64; j++) {
          const u = lerp(starts[i], starts[i + 1], j / 64);
          path.lineTo(-46 + 92 * u, height(u));
          strip.lineTo(-46 + 92 * u, height(u) - 3.7);
        }
        if (i < cuts.length) overhang(starts[i+1], 1);
        for (let j = 64; j >= 0; j--) {
          const u = lerp(starts[i], starts[i + 1], j / 64);
          strip.lineTo(-46 + 92 * u, height(u) + 3.7);
        }
        c.save();
        clip.rect(left, -16, right - left + .1, 32);
        c.clip(clip);
        line(c, path, C.ink, 8.8);
        line(c, path, pale(colour, .24), 7.6);
        c.translate(0, -.68);
        line(c, path, wash(C.paper, .43), 4.8);
        c.translate(0, .68);
        tooth(c, strip, .47, .19);
        const hatching = new Path2D();
        for (let j = 0; j <= 28; j++) {
          const u = j / 28, x = -46 + u * 92, y = height(u);
          if (x < left - 2 || x > right + 2) continue;
          const hatch = parent ? 1.25 : 0;
          hatching.moveTo(x + hatch, y - 2.6);
          hatching.lineTo(x - hatch, y + 2.6);
        }
        line(c, hatching, ink, pen(c, .8, .62));
        c.restore();
      }
    }
  });
}

// ---------- Glassware and microscope ----------

interface Liquid extends Pose {
  /** Fraction of the usable depth filled. */
  level?: number;
  colour?: string;
}

const glass = mix(C.membrane, C.ink, .63);

/** Height including the rolled lip. Width .26 of the height. */
export function testTube(c: Pen, x: number, y: number, size: number, o: Liquid = {}) {
  vessel(c, x, y, size, o, false);
}

/** Conical flask. Height including lip. Its base is .72 sizes across. */
export function flask(c: Pen, x: number, y: number, size: number, o: Liquid = {}) {
  vessel(c, x, y, size, o, true);
}

function vessel(c: Pen, x: number, y: number, size: number, o: Liquid, wide: boolean) {
  specimen(c, x, y, size, o, t => {
    const colour = o.colour ?? C.membrane, level = clamp(o.level ?? .45);
    const r = wide ? 10 : 12.5;
    const body = new Path2D(wide ? "M-10-47V-13L-35 39Q-39 47-29 48Q0 51 29 48Q39 47 35 39L10-13V-47"
      : "M-12.5-47V36.5A12.5 12.5 0 0 0 12.5 36.5V-47");
    fill(c, body, wash(C.water, .62));
    c.save();
    c.clip(body);
    const top = 49 - level * 91;
    const width = wide ? 10 + clamp((top + 13) / 52) * 25 : r;
    if (level) {
      const liquid = new Path2D(`M-40 ${top}H40V53H-40Z`);
      fill(c, liquid, pale(colour, .41));
      c.save();
      c.clip(liquid);
      stain(c, wide ? 38 : 28, 50, false);
      c.restore();
      const meniscus = oval(0, top, width, Math.min(level * 32, width * .16), .016 * sin(t * 1.8));
      fill(c, meniscus, pale(colour, .65));
      line(c, meniscus, edge(colour), pen(c, 1, 1));
    }
    line(c, body, wash(C.membrane, .15), 6);
    line(c, body, wash(C.card, .83), 2.2);
    line(c, wide ? "M-6-42V-11L-27 34" : "M-8-41V28Q-8 42-2 43", wash(C.paper, .94), 2);
    for (let i = 0; i < 14; i++) {
      const y = 37 - i * (wide ? 3.6 : 5.6);
      const x = r + (wide ? (y + 13) * .48 : 0);
      line(c, `M${x-1} ${y}l${i % 3 ? -3 : -6} .4`, glass, pen(c, .89, .63));
    }
    c.restore();
    line(c, body, glass, pen(c, 1.6, 1.6));
    const lip = oval(0, -47, r + 2, 2.3);
    fill(c, lip, C.water);
    line(c, lip, glass, pen(c, 1.35, 1.24));
    line(c, oval(0, -47, r, 1.19), C.machine, pen(c, .85, .49));
  });
}

/** A glass dropper pointing down. Tip at (x,y), bulb a full size above. */
export function pipette(c: Pen, x: number, y: number, size: number, o: Liquid = {}) {
  specimen(c, x, y, size, o, t => {
    const barrel = new Path2D("M-1 0L-3.4-17V-72H3.4V-17L1 0Z");
    const liquid = o.colour ?? C.membrane, level = clamp(o.level ?? .5);
    fill(c, barrel, wash(C.water, .88));
    c.save();
    c.clip(barrel);
    c.fillStyle = pale(liquid, .22);
    c.fillRect(-4, -67 * level, 8, 67 * level);
    line(c, "M-2-20V-69", wash(C.card, .86), .91);
    for (let i = 0; i < 9; i++) line(c, `M3 ${-23 - i * 5}h${i % 2 ? -1.7 : -2.7}`, glass, .48);
    c.restore();
    line(c, barrel, glass, pen(c, 1.4, 1.07));
    c.translate(0, -71);
    c.scale(1 + .022 * sin(t), 1);
    const bulb = new Path2D("M-5 0H5C4-6 8-9 8-17Q8-29 0-29T-8-17C-8-10-4-5-5 0Z");
    surface(c, bulb, 9, 30, pale(C.machine, .24), false);
    line(c, bulb, keyline, pen(c, 1.3, 1.21));
    line(c, "M-4-3H4M-4-5H4", keyline, .6);
  });
}

interface Field extends Pose {
  /** Paint in the caller's coordinates, clipped to the round or elliptical field. */
  inside?: () => void;
}

function contents(c: Pen, view: DOMMatrix, path: Path2D, paint?: () => void) {
  if (!paint) return;
  c.save();
  c.clip(path);
  c.setTransform(view);
  paint();
  c.restore();
}

/** Rim diameter. tilt from 0 looking down to 1 at a low angle.
 * The agar is centred at (x,y), with vertical scale 1 − .68 tilt. */
export function petriDish(c: Pen, x: number, y: number, size: number, o: Field & { tilt?: number; colour?: string } = {}) {
  const view = c.getTransform();
  specimen(c, x, y, size, o, t => {
    const tilt = clamp(o.tilt ?? 0), scale = 1 - .68 * tilt, h = 12 * tilt;
    const top = oval(0, -h * .62, 49, 49 * scale);
    const base = oval(0, h * .38, 48, 48 * scale);
    const agar = oval(0, 0, 46, 46 * scale);
    fill(c, base, wash(C.water, .87));
    line(c, base, glass, pen(c, 1.2));
    surface(c, agar, 47, 47 * scale, pale(o.colour ?? C.energy, .66), false);
    line(c, agar, C.machine, pen(c, .9));
    contents(c, view, agar, o.inside);
    if (tilt) {
      const wall = new Path2D();
      wall.ellipse(0, -h * .62, 49, 49 * scale, 0, 0, PI);
      wall.ellipse(0, h * .38, 48, 48 * scale, 0, PI, 0, true);
      wall.closePath();
      fill(c, wall, wash(C.water, .45));
      line(c, wall, glass, pen(c, 1.2));
    }
    line(c, top, glass, pen(c, 2.4));
    line(c, top, C.water, pen(c, .82));
    const light = new Path2D();
    light.ellipse(0, -h * .62, 47, 47 * scale, 0, 3.32, 4.29 + .025 * sin(t));
    line(c, light, C.card, 1.4);
  });
}

/** Diameter of the clear field. Paint specimens in inside(), including any that cross the edge. */
export function microscope(c: Pen, x: number, y: number, size: number, o: Field = {}) {
  const view = c.getTransform();
  specimen(c, x, y, size, o, t => {
    const field = oval(0, 0, 50);
    surface(c, field, 51, 51, pale(C.water, .31), false);
    contents(c, view, field, o.inside);
    c.save();
    c.clip(field);
    for (let j = 0; j < 7; j++) line(c, field, wash(C.ink, .064), 1.6 + j * 2.1 + .29 * sin(.87 * t));
    c.restore();
    line(c, oval(0, 0, 52), C.ink, 4.2);
    line(c, oval(0, 0, 52.4), C.machine, pen(c, 1.18, .84));
    line(c, field, glass, pen(c, 1.55));
  });
}
