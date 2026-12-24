// The molecules, from the chromosome thread down to a single letter. A run of
// letters takes two endpoints or a curve u => [x, y] from 0 to 1. Its length sets
// the pitch. Strings are in picture order, left to right on a level run. Pass t
// in seconds for motion, omit it for a still. Fractions such as open, cut, loaded,
// folded and alpha run from 0 to 1. Size and position are in the shot's units.
//
//   dna(c, [[40, 200], [920, 200]], { seq: "AGCTTGACCTAA", twist: 1, t });
//   dna(c, [[80, 300], [680, 300]], { seq: "ACGTGA", mark: (i, row) => row && i === 2 ? { covered: 1 } : {} });
//   dnaThread(c, "M50 70Q260 180 600 60", 5, { t });
//   letter(c, 350, 100, 44, { base: "A", t });
//   slip(c, u => [100 + 600*u, 350 + 20*Math.sin(6*u)], { seq: "AUGGCUAAC", grouped: 1 });
//   polymerase(c, 480, 270, 240, { copied: .5, bound: 1, t });
//   ribosome(c, 480, 370, 380, { seq: "AUGGCUUAUGGAUAA", cut: 1, codon: 1, t });
//   porter(c, 480, 320, 24, { anticodon: "UAC", amino: "M", t });
//   aminoAcid(c, 480, 220, 28, { kind: "E" });
//   chain(c, [[50, 130], [78, 124], [99, 142]], 13, { seq: "MES" });
//   protein(c, 480, 240, 180, { folded: .9, t });
//   machine(c, 620, 300, 140, { shape: "claw", ink: C.machine, t });
//   cas9(c, 420, 210, 250, { guide: "UACCGUAC", open: .3, t });
//   roadblock(c, 520, 270, 100, { open: .6, t });
//   glucose(c, 300, 120, 38, { t });
//   lactose(c, 400, 120, 38, { split: .5, t });
//   atp(c, 450, 270, 16);
import { C, clamp, faded, lerp, mix, wash } from "./kit";
import {
  TURN, bloom, fill, hollow, keyline, line, nib, placed, sheet, slate, tooth, unit, type Pen,
} from "./membrane-art";
import { fibres, lobe, residue, ribbon, sugarRing, tab, type Mark, type Point } from "./molecules-art";
export { atp } from "./membrane";

interface Motion { t?: number; alpha?: number }
type Curve = (u: number) => Point;
export type Strand = readonly [Point, Point] | Curve;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const shift = (a: Point, b: Point, u: number): Point => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// Walk by distance along a curve, so even a Bezier with very uneven speed
// keeps one letter per pitch. The returned frame points down across the strip.
function track(path: Strand, count: number) {
  const n = typeof path === "function" ? Math.max(48, Math.ceil(count * 6)) : 1;
  const points = typeof path === "function" ? range(n + 1).map(i => path(i / n)) : path;
  const arc = [0];
  for (let i = 1; i <= n; i++) arc.push(arc[i - 1] + distance(points[i - 1], points[i]));
  const length = arc[n];
  const at = (u: number) => {
    const s = clamp(u) * length;
    let lo = 0, hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (s < arc[mid]) hi = mid;
      else lo = mid;
    }
    return shift(points[lo], points[hi], (s - arc[lo]) / (arc[hi] - arc[lo] || 1));
  };
  const frame = (u: number) => {
    const [x, y] = at(u), a = at(u - .16 / count), b = at(u + .16 / count);
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return { x, y, angle, nx: -Math.sin(angle), ny: Math.cos(angle) };
  };
  return { pitch: length / count, frame, at };
}

const mate: Record<string, string> = { A: "T", T: "A", G: "C", C: "G", U: "A" };
const newInk = mix(C.membrane, C.paper, .36);
const shade = (tone: string) => tone === "old" ? C.inkSoft : tone === "new" ? newInk : tone === "marked" ? C.energy : tone;

export interface DNA extends Motion {
  /** Upper strand. A dash leaves a gap. The lower strand defaults to its complement. */
  seq: string;
  partner?: string;
  /** Upper then lower. Each takes "old", "new", "marked", a colour, or null to omit that strand. */
  strands?: readonly [string | null, string | null];
  /** For column i on the upper (0) or lower (1) strand, return any of missing, covered, highlight. */
  mark?: (i: number, row: 0 | 1) => Mark | undefined;
  /** Open from the start of the path. At 1 the two rows are fully apart. */
  open?: number;
  /** From the flat ladder to the turning helix. Give it elapsed time since the start of the turn. */
  twist?: number;
  /** Extra separation on each side in pitches, for a local bubble. */
  bubble?: (u: number) => number;
}

/** A ladder with 1.2 pitches from seam to backbone, or its right-handed helix.
 * Columns centre on (i + .5) / seq.length. Keep bends broad enough for the inside row. */
export function dna(c: Pen, path: Strand, o: DNA) {
  const { seq, partner, strands = ["old", "old"], t = 0, mark, bubble } = o;
  const n = seq.length, twist = clamp(o.twist ?? 0), open = clamp(o.open ?? 0);
  if (!n) return;
  const { pitch, frame } = track(path, n);
  if (!pitch) return;
  const seen = pitch / unit(c), reach = 1 + twist * .55, feather = Math.min(.72, 4 / n);
  const unwind = twist * Math.min(.25, 3 / n);
  const place = (u: number) => {
    const a = frame(u), phi = twist * (TURN * (u - .5) * n / 10.5 + t * .78);
    // The next few pairs turn to face the camera before the fork reaches them.
    const ahead = open * (1 + feather + unwind) - u;
    const flat = unwind ? smooth(ahead / unwind) : 0;
    const gap = 1.65 * smooth((ahead - unwind) / feather) + (bubble?.(u) ?? 0);
    const face = lerp(reach * Math.cos(phi), 1, flat);
    const ripple = o.t === undefined ? 0 : .045 * pitch * Math.sin(u * n * .65 - t * 1.4);
    return { ...a, x: a.x + ripple * a.nx, y: a.y + ripple * a.ny, face, gap, z: (1 - flat) * Math.sin(phi) };
  };
  const intervals = twist ? 8 : 4, steps = n * intervals;
  const samples = range(steps + 1).map(i => place(i / steps));
  const rails = strands.map((tone, row) => {
    const side = row ? 1 : -1, back = new Path2D(), front = new Path2D();
    const points = samples.map((s): Point => {
      const offset = side * (s.face * 1.2 + s.gap) * pitch;
      return [s.x + offset * s.nx, s.y + offset * s.ny];
    });
    // Split exactly at the crest, so that the end of the near run slides
    // smoothly along the far one as the helix turns.
    let layer = samples[0].z * side <= 0 ? front : back;
    layer.moveTo(...points[0]);
    for (let i = 1; i <= steps; i++) {
      const z = samples[i].z, prev = samples[i - 1].z;
      const next = z * side <= 0 ? front : back;
      if (layer !== next) {
        const crest = shift(points[i - 1], points[i], prev / (prev - z));
        layer.lineTo(...crest);
        next.moveTo(...crest);
        layer = next;
      }
      layer.lineTo(...points[i]);
    }
    return { front, back, points, ink: tone && shade(tone) };
  });
  const backbone = (near: boolean) => {
    const w = pitch * (near ? .215 + .095 * twist : .215 + .045 * twist);
    for (const rail of rails) {
      if (!rail.ink || (!near && !twist)) continue;
      const d = near ? rail.front : rail.back;
      const pigment = near ? rail.ink : mix(rail.ink, C.paper, .32 * twist);
      line(c, d, mix(pigment, C.ink, .65), w + Math.min(.088 * pitch, nib(c, 1.65)));
      line(c, d, pigment, w);
      if (seen > 4) {
        c.save();
        c.translate(-.06 * w, -.11 * w);
        line(c, d, wash(C.paper, near ? .28 : .2), w * .32);
        c.restore();
      }
      if (seen > 16) fibres(c, d, w);
    }
  };
  faded(c, o.alpha ?? 1, () => {
    c.lineCap = c.lineJoin = "round";
    backbone(false);
    c.save();
    if (twist || open || bubble) {
      // The silhouette is continuous even where a rigid block is wider than
      // the projection of a half-turn.
      const edge = new Path2D();
      for (const p of rails[0].points) edge.lineTo(...p);
      for (let i = steps; i >= 0; i--) edge.lineTo(...rails[1].points[i]);
      c.clip(edge);
    }
    for (let i = 0; i < n; i++) {
      const top = seq[i], bottom = partner === undefined ? mate[top] : partner[i];
      const start = i * intervals, s = samples[start + intervals / 2];
      // Two knobs cannot occupy the same space. A bad pair stays visibly apart.
      const wrong = strands[0] && strands[1] && mate[top] && mate[bottom] && mate[top] !== bottom && !(top === "A" && bottom === "U");
      const fit = wrong ? .7 : 1, center = (1.2 - .61 * fit) * s.face + s.gap;
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.angle);
      for (const row of [0, 1] as const) {
        if (!strands[row]) continue;
        // Narrow the teeth on the inside of a bend. Outer edges stay clear.
        const points = rails[row].points, a = points[start], b = points[start + intervals];
        const span = ((b[0] - a[0]) * s.ny - (b[1] - a[1]) * s.nx) / pitch;
        const width = clamp(span, .45, 1) * (1 - .2 * twist);
        const dir = row ? -1 : 1;
        tab(c, 0, -dir * center * pitch, pitch, row ? bottom : top, dir * fit * s.face, mark?.(i, row), width);
      }
      c.restore();
    }
    c.restore();
    backbone(true);
  });
}

/** DNA below the scale of letters. The cross cuts travel as the thread turns. */
export function dnaThread(c: Pen, path: string | Path2D, width: number, { ink = slate, t = 0, alpha = 1 }: Motion & { ink?: string } = {}) {
  const d = typeof path === "string" ? new Path2D(path) : path;
  faded(c, alpha, () => {
    c.lineJoin = c.lineCap = "round";
    line(c, d, mix(ink, C.ink, .66), width);
    line(c, d, mix(ink, C.paper, .26), width * .61);
    c.setLineDash([width * .22, width * 1.07]);
    c.lineDashOffset = -t * width * .28;
    line(c, d, ink, width * .86);
    line(c, d, wash(C.paper, .59), width * .32);
  });
}

/** One loose base, centred on its block. Set drift to 0 as it docks. Angle in radians. */
export function letter(c: Pen, x: number, y: number, pitch: number, o: Motion & Mark & {
  base: string; up?: boolean; angle?: number; drift?: number;
}) {
  const { t = 0, base, up, angle = 0 } = o, k = clamp(o.drift ?? (o.t === undefined ? 0 : 1));
  const a = t + 2.39 * base.charCodeAt(0);
  faded(c, o.alpha ?? 1, () => {
    c.translate(x + pitch * k * .21 * Math.sin(a), y + pitch * k * .15 * Math.cos(1.3 * a));
    c.rotate(angle + k * .17 * Math.sin(1.2 * a));
    tab(c, 0, 0, pitch, base, up ? -1 : 1, o);
  });
}

export interface Slip extends Motion {
  seq: string;
  /** 0 for continuous text, 1 for a little extra space between triplets. */
  grouped?: number;
  mark?: (i: number) => Mark | undefined;
}

const SPACE = .36;
/** Messenger RNA. The gold paper runs under the bases with their teeth facing up. */
export function slip(c: Pen, path: Strand, { seq, grouped = 0, t, alpha = 1, mark }: Slip) {
  if (!seq.length) return;
  const gap = SPACE * clamp(grouped), length = seq.length + gap * Math.floor((seq.length - 1) / 3);
  const { pitch, frame } = track(path, length);
  if (!pitch) return;
  const at = (s: number) => {
    const f = frame(s / length), rise = t === undefined ? 0 : .075 * pitch * Math.sin(s * .8 - t * 1.5);
    return { x: f.x + rise * f.nx, y: f.y + rise * f.ny, angle: f.angle };
  };
  faded(c, alpha, () => message(c, seq, at, pitch, length, gap, -1, mark));
}

// Leave the teeth standing proud of the paper so that the next row can engage.
function message(c: Pen, seq: string, at: (s: number) => { x: number; y: number; angle: number },
  pitch: number, length: number, gap: number, face: number, mark?: Slip["mark"]) {
  const strip = new Path2D(), n = Math.ceil(length * 5), margin = Math.min(.18, length * .25);
  for (let i = 0; i <= n; i++) {
    const { x, y, angle } = at(lerp(margin, length - margin, i / n));
    strip.lineTo(x + face * pitch * .34 * Math.sin(angle), y - face * pitch * .34 * Math.cos(angle));
  }
  ribbon(c, strip, pitch * 1.05);
  for (let i = 0; i < seq.length; i++) {
    const { x, y, angle } = at(i + .5 + gap * Math.floor(i / 3));
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    tab(c, 0, 0, pitch, seq[i], face, mark?.(i));
    c.restore();
  }
}

// ---------- transcription ----------

const MESSAGE = "AUGGCUUAUGGAUAA";
const clampBlue = mix(slate, C.membrane, .32);

export interface Polymerase extends Motion {
  /** The upper (coding) strand. The lower strand serves as template. */
  seq?: string;
  /** From 0 with the first base arriving to 1 with the last one copied. */
  copied?: number;
  /** Clamp on the DNA and open the bubble. */
  bound?: number;
}

/** RNA polymerase of width size at the writing point. The DNA slides through
 * right to left at .064 size per base. The first end of the slip exits upper left. */
export function polymerase(c: Pen, x: number, y: number, size: number, o: Polymerase = {}) {
  const { seq = MESSAGE.replaceAll("U", "T"), t = 0 } = o;
  const bound = clamp(o.bound ?? 1), count = clamp(o.copied ?? .6) * seq.length;
  const pitch = 6.4, away = 15 * (1 - bound), rock = .018 * Math.sin(t * 2.2);
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    lobe(c, "polymerase-back", "M-39-9Q-36-33-9-30Q14-38 36-20Q50-6 40 13Q25 30-7 25Q-43 30-39-9Z",
      [-42, -35, 45, 29], 51, mix(slate, C.ink, .35));
    sheet(c, "polymerase-throat", [-52, -28, 52, 28], (p, pen) => {
      const channel = new Path2D("M-39-10C-23-10-24-23-1-23Q17-24 27-14Q31-10 39-10Q48 0 39 10C25 9 20 22 1 22C-20 22-27 9-39 10Q-47 1-39-10Z");
      fill(p, channel, hollow);
      tooth(p, channel, .33, .52);
      line(p, channel, keyline, pen(1.4));
    });
    c.save();
    c.translate(1, -away);
    c.rotate(rock);
    lobe(c, "polymerase-clamp", "M-44-12Q-53-28-33-32Q-27-49-10-42Q0-54 17-43Q33-46 35-33C49-32 51-16 40-12Q28-9 21-20Q12-28-4-26Q-21-25-26-16Q-34-9-44-12Z",
      [-50, -50, 49, -8], 22, clampBlue, "M-34-33Q-20-35-20-23M-10-42Q5-40-2-29M16-42Q13-35 26-30Q37-26 36-13");
    c.restore();
    c.save();
    c.translate(-1, away);
    c.rotate(-rock);
    lobe(c, "polymerase-jaw", "M-45 12Q-32 7-21 18Q-11 27 12 21Q25 19 33 12Q54 6 46 22Q44 33 30 31Q23 43 6 37Q-12 46-24 34Q-47 37-45 12Z",
      [-48, 8, 50, 44], 99, slate, "M-24 34Q-28 25-18 20M8 37Q18 33 15 25M27 29Q30 21 40 20");
    c.restore();
    const left = -count * pitch, end = left + seq.length * pitch;
    dna(c, [[left, 0], [end, 0]], { seq, bubble: u =>
      1.72 * bound * smooth((5.1 - Math.abs(u * seq.length - count)) / 3.1) });

    // Walk the transcript back from its newest base. A partial last base fades
    // in while its neighbours keep moving along the same curve out of the cleft.
    const n = Math.ceil(count);
    const tip = (s: number): Point => {
      const h = Math.max(0, s - 1.5 * pitch), rise = h - 8 * (1 - Math.exp(-h / 8));
      return [-s + .38 * rise, pitch * 1.13 - .79 * rise + 2.8 * Math.sin(h / 16 - t * 1.4) * smooth(h / 32)];
    };
    const at = (i: number) => {
      const s = (count - i) * pitch, [px, py] = tip(s), a = tip(s + 1), b = tip(s - 1);
      return { x: px, y: py, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    };
    faded(c, bound * clamp(count), () => message(c, seq.slice(0, n).replaceAll("T", "U"), at, pitch, count, 0, 1,
      i => ({ missing: 1 - clamp(count - i) })));
    // The transcript passes under a small lip before emerging on the far side.
    placed(c, 0, -away, 100, () => lobe(c, "polymerase-lip",
      "M-45-20Q-48-27-37-26Q-29-22-24-24Q-18-25-19-19Q-24-11-31-12Q-38-9-45-20Z",
      [-48, -28, -17, -9], 61, clampBlue, "M-41-22Q-33-19-27-20"));
  }));
}

// ---------- translation ----------

export interface Porter extends Motion {
  /** The three bases as seen above the message, e.g. UAC over AUG. */
  anticodon: string;
  amino?: string;
  /** Leave the elbow and anticodon in place as the bead comes off. */
  loaded?: number;
  /** Bead centre. Swing this end without losing the codon at (x, y). */
  tip?: Point;
  /** Bend the other way for the porter facing this one. */
  right?: boolean;
  mark?: (i: number) => Mark | undefined;
}

/** A tRNA. (x, y) is the middle letter of its foot, 1.18 pitches above
 * the messenger. The bead of radius .88 pitch normally sits 5.55 pitches higher. */
export function porter(c: Pen, x: number, y: number, pitch: number, o: Porter) {
  const { t = 0, tip = [x, y - pitch * 5.55], amino, anticodon, loaded = 1, right, mark } = o;
  if (!pitch) return;
  faded(c, o.alpha ?? 1, () => {
    c.save();
    c.translate(x, y);
    c.scale(pitch, pitch);
    const tx = (tip[0] - x) / pitch, ty = (tip[1] - y) / pitch;
    // The two stems and side loops of foldedCarrier in ribosome-art. The tilt
    // and length of the upper arm follow the hand, not the three feet.
    const lean = .07 * Math.sin(t * 1.55);
    c.save();
    c.transform(right ? -1 : 1, 0, -tx / 5.55, -ty / 5.55, 0, 0);
    const elbow = -1.25 + lean;
    ribbon(c, `M${elbow} -3.19C-2.82-4.82-2.84-2.04-1.33-2.53M-.88-2.29C-2.45-2.12-1.92-.95-.33-1.54`, .25);
    ribbon(c, `M0-.52Q0-1.84-.83-2.22L${elbow} -2.45Q${elbow - .63} -2.82 ${elbow} -3.29L-.25-4.13Q0-4.36 0-4.82`, .81, true);
    ribbon(c, "M0-4.65V-5.24", .33);
    c.restore();
    ribbon(c, "M-1-.34Q0-.95 1-.34", .58);
    for (let j = 0; j < 3; j++) tab(c, j - 1, 0, 1, anticodon[j], 1, mark?.(j));
    if (amino) faded(c, loaded, () => residue(c, tx, ty, .88, amino));
    c.restore();
  });
}

interface ReadingSite {
  /** Middle anticodon centres, from left to right. In shot coordinates. */
  seats: Point[];
  pitch: number;
  /** The path of the chain, from the joining site out through the shell. */
  tunnel: Curve;
}

export interface Ribosome extends Motion {
  /** 0 exterior, 1 cut through the seats. */
  cut?: number;
  /** 0 neutral wall, 1 expose the folded RNA at the joining site. */
  rna?: number;
  seats?: 2 | 3;
  /** From 0 with the subunits closed to 1 with them separated. */
  open?: number;
  seq?: string;
  /** Triplet on the P site, zero-based. Advance by one to move the slip one word left. */
  codon?: number;
  mark?: Slip["mark"];
  /** Draw the porters and chain in the chamber, under the front wall. */
  inside?: (c: Pen, site: ReadingSite) => void;
}

// A view down through the arch in ribosome-interior, with an open tunnel
// through the large subunit. Its exit is away from the incoming porter.
const ARCH = "M-48-7C-51-42-44-65-22-69Q-18-70-19-63L-24-56Q-31-52-36-36L-40-11Q-41-4-48-7Z";
const CROWN = "M-9-72Q9-84 23-68Q42-69 44-45Q53-24 46-9Q43-4 40-9L36-34C33-52 19-55 4-54Q-12-50-9-62Z";
const BRIDGE = "M-47-8Q-33-5-18-7Q-2-4 19-7Q41-5 48-9C54-36 45-66 24-68Q6-83-14-72C-38-68-54-51-47-8Z";
const EXIT = "M0-43C2-54-24-50-15-78";

function chamber(c: Pen, n: number, step: number, reveal: number) {
  sheet(c, `ribosome-section-${n}`, [-53, -82, 53, 8], (p, pen) => {
    const wall = new Path2D(BRIDGE);
    fill(p, wall, mix(hollow, slate, .36));
    p.save();
    p.clip(wall);
    bloom(p, 21, -54, 35, 24, keyline, .27, 38);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * step;
      const seat = new Path2D();
      seat.roundRect(x - step * .45, -48, step * .9, 48, step * .43);
      fill(p, seat, mix(hollow, C.paper, .57));
      line(p, seat, wash(keyline, .6), pen(1.45));
      bloom(p, x, -26, step * .33, 19, C.paper, .74, 22);
    }
    tooth(p, wall, .32, .45);
    line(p, wall, keyline, pen(2.6));
    line(p, EXIT, keyline, 13.6);
    line(p, EXIT, mix(slate, C.paper, .7), 12.1);
    line(p, EXIT, hollow, 10.5);
    p.restore();
    lobe(p, "ribosome-left", ARCH, [-52, -71, -17, -5], 33, slate, "M-48-30Q-43-27-40-31M-39-57Q-31-56-30-50");
    lobe(p, "ribosome-right", CROWN, [-11, -79, 51, -6], 51, slate, "M24-69Q13-68 16-57M45-41Q42-35 36-35");
  });
  faded(c, reveal, () => {
    ribbon(c, "M-40-47C-50-69-22-62-26-51S-41-53-29-55Q-22-56-17-48T-10-42", 4.4, true);
    ribbon(c, "M37-32C26-34 40-58 28-59S33-41 24-40C17-39 14-48 18-54S2-71 1-61Q0-56 10-53Q18-49 10-43", 4.6, true);
    ribbon(c, "M-16-50Q-12-54-6-48T7-47", 3.2, true);
  });
}

function cover(c: Pen) {
  lobe(c, "ribosome-front", BRIDGE, [-51, -79, 51, -4], 145, slate,
    "M-41-51Q-29-58-20-44T1-21M24-68Q16-58 20-41T11-16M44-44Q36-46 32-34T22-25M-20-7Q-18-18-24-26");
  lobe(c, "ribosome-brow", "M-28-24Q-37-43-21-47Q-19-66 3-59Q19-60 16-38Q18-20-4-19Q-19-11-28-24Z",
    [-35, -63, 19, -14], 110, mix(slate, C.membrane, .16), "M-20-47Q-18-35-8-38T6-22");
}

/** Anchor on the slip at y. The body spans x ± .5 size, from y − .78 size
 * to y + .26 size. Seats are P,A or E,P,A. Pass an empty seq for a bare shell. */
export function ribosome(c: Pen, x: number, y: number, size: number, o: Ribosome = {}) {
  const { t = 0, seq = MESSAGE, codon = 0, seats = 2, mark, inside } = o;
  const cut = clamp(o.cut ?? 0), open = clamp(o.open ?? 0);
  const pitch = seats === 2 ? 7.2 : 6.6, step = pitch * (3 + SPACE);
  const rise = 19 * open, rock = .42 * Math.sin(t * 2.1);
  const seat = (i: number) => (i - (seats - 1) / 2) * step;
  const scale = size / 100;
  faded(c, o.alpha ?? 1, () => {
    placed(c, x, y, size, () => {
      placed(c, 0, open * 13, 100, () => {
        lobe(c, "ribosome-small", "M-45 6Q-30 8-8 6T32 7Q50 3 44 14Q38 23 21 21Q0 30-20 22Q-39 25-45 6Z",
          [-47, 4, 47, 28], 40, clampBlue, "M-21 22Q-13 20-14 10M19 21Q27 15 23 8");
      });
      placed(c, rock, -rise, 100, () => chamber(c, seats, step, clamp(o.rna ?? 0)));
      const left = seat(seats - 2) - codon * step - 1.5 * pitch;
      const width = (seq.length + SPACE * Math.floor((seq.length - 1) / 3)) * pitch;
      slip(c, [[left, 0], [left + width, 0]], { seq, grouped: 1, mark });
    });
    if (inside) {
      // The same cubic as EXIT, ending a little past the lip.
      const tunnel = (u: number): Point => {
        const v = 1 - u;
        return [x + scale * (rock + 6 * v * v * u - 72 * v * u * u - 15 * u ** 3),
          y - scale * (rise + 43 * v ** 3 + 162 * v * v * u + 150 * v * u * u + 78 * u ** 3)];
      };
      inside(c, { pitch: pitch * scale, seats: range(seats).map(i => [x + seat(i) * scale, y - 1.18 * pitch * scale]), tunnel });
    }
    faded(c, 1 - cut, () => placed(c, x + rock * scale, y - rise * scale, size, () => cover(c)));
  });
}

// ---------- proteins ----------

/** Radius r. Use a standard one-letter code. Oily AVILMFW are hatched gold,
 * polar STNQY open blue, KR positive, DE negative, GPCH distinct slate shapes.
 * Histidine is shown neutral. */
export function aminoAcid(c: Pen, x: number, y: number, r: number, o: Motion & { kind: string }) {
  faded(c, o.alpha ?? 1, () => {
    if (o.t !== undefined) c.translate(.05 * r * Math.sin(o.t * 2), .06 * r * Math.cos(o.t * 1.7));
    residue(c, x, y, r, o.kind);
  });
}

/** Beads of radius r. Give a curve from first to last centre, or one point
 * per bead. The gentle motion leaves both ends fixed. */
export function chain(c: Pen, path: Curve | readonly Point[], r: number, { seq, alpha = 1, t }: Motion & { seq: string }) {
  const n = typeof path === "function" ? seq.length : Math.min(path.length, seq.length);
  if (!n) return;
  const point = typeof path === "function" ? track(path, n).at : (_: number, i: number) => path[i];
  const points = range(n).map((i): Point => {
    const u = i / Math.max(n - 1, 1);
    const [x, y] = point(u, i);
    const dy = t === undefined ? 0 : r * .23 * Math.sin(Math.PI * u) * Math.sin(i * .84 - t * 1.5);
    return [x, y + dy];
  });
  faded(c, alpha, () => {
    c.lineJoin = c.lineCap = "round";
    const cord = new Path2D();
    for (const pt of points) cord.lineTo(...pt);
    line(c, cord, keyline, r * .49);
    line(c, cord, mix(slate, C.paper, .42), r * .21);
    for (let i = 0; i < n; i++) residue(c, ...points[i], r, seq[i]);
  });
}

// The first arc is the pocket from the letters lecture. Continue round the back
// and double back into the core, keeping sequential neighbours one bond apart.
const fold: Point[] = [
  [-39,-8], [-43,-20], [-37,-31], [-25,-33], [-15,-26], [-14,-13], [-11,0], [0,6],
  [12,0], [15,-13], [15,-26], [25,-34], [37,-30], [42,-18], [39,-5], [43,6],
  [39,18], [28,24], [18,32], [5,35], [-8,32], [-21,35], [-32,28], [-40,18],
  [-43,5], [-31,0], [-30,-13], [-26,-23], [-23,-9], [-19,6], [-28,15], [-16,20],
  [-4,22], [8,19], [20,16], [29,6], [26,-6], [28,-19],
];
const FOLD_SEQ = "SRGETFADYSNCKTGQNDPKSTCHRLIMAVFWLIVMFA";
const POCKET = "M-42-5Q-51-26-36-34Q-20-44-14-27Q-13-11-9-4Q1 6 9-5Q13-13 15-29Q28-45 41-28Q49-15 42-5Q54 14 36 24Q24 41 5 36Q-10 30-22 36Q-49 33-42-5Z";

/** A model chain folding into a pocket. Size is the folded width. At 0 the
 * string spans about 4.7 sizes. The mouth is at the top, centred on x.
 * Increase surface to see the slate exterior or set it to 0 to follow the beads. */
export function protein(c: Pen, x: number, y: number, size: number, o: Motion & { folded?: number; surface?: number } = {}) {
  const k = clamp(o.folded ?? 1), t = o.t ?? 0, skin = clamp(o.surface ?? 1) * smooth((k - .75) / .25);
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    c.rotate(.019 * Math.sin(t * 1.32));
    if (skin < 1) {
      // Turn each bond through its own angle. Interpolating the bead positions
      // instead would make the links shrink to zero on every return run.
      const points: Point[] = [[0, 0]];
      let mx = 0, my = 0;
      for (let i = 1; i < fold.length; i++) {
        const a = fold[i - 1], b = fold[i], d = distance(a, b);
        const angle = lerp(.5 * Math.cos(.55 * i - t), Math.atan2(b[1] - a[1], b[0] - a[0]), k);
        const [px, py] = points[i - 1];
        const q: Point = [px + d * Math.cos(angle), py + d * Math.sin(angle)];
        points.push(q);
        mx += q[0];
        my += q[1];
      }
      const [fx, fy] = fold.reduce<Point>((sum, a) => [sum[0] + a[0], sum[1] + a[1]], [0, 0]);
      const centred = points.map(([px, py]): Point => [px + (k * fx - mx) / fold.length, py + (k * fy - my) / fold.length]);
      chain(c, centred, 7.15, { seq: FOLD_SEQ, alpha: 1 - skin });
    }
    faded(c, skin, () => {
      lobe(c, "pocket", POCKET, [-49, -40, 49, 41], 78, slate,
        "M-39-31Q-25-27-28-13T-13 11Q-4 24-13 33M40-26Q26-20 32-7T21 12Q11 15 11 34M-40 15Q-31 17-25 11");
      lobe(c, "pocket-floor", "M-24 9Q-16-1-8 5Q1 12 12 4Q27 1 29 14Q25 27 9 23Q-12 33-24 9Z",
        [-27, 1, 30, 30], 85, clampBlue);
    });
  }));
}

export interface Machine extends Motion {
  shape?: "claw" | "round" | "double";
  ink?: string;
  open?: number;
}

/** A protein about size wide, centred on (x, y). Its two domains part from the top. */
export function machine(c: Pen, x: number, y: number, size: number, o: Machine = {}) {
  const { t = 0, ink = slate, shape = "claw" } = o;
  const open = clamp(o.open ?? 0);
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    c.rotate(.047 * Math.sin(t * 1.13));
    lobe(c, "machine-hinge", "M-30 5Q-10-13 5 1Q24-8 27 9Q34 24 13 30Q-2 42-19 31Q-36 28-30 5Z",
      [-33, -11, 33, 38], 62, mix(ink, C.ink, .19), "M-19 31Q-14 17 1 21");
    const d = {
      claw: "M4 17Q18 2 13-15Q14-40 33-37Q52-32 44-9Q52 5 41 18Q24 37 4 17Z",
      round: "M-9-26Q1-43 19-35Q37-36 40-19Q54-12 45 9Q46 29 26 29Q5 36-8 20Q-18 6-9-26Z",
      double: "M8-12Q14-34 33-28Q48-27 47-10Q55 6 40 16Q39 31 21 27Q1 26 8-12Z",
    }[shape];
    for (const side of [-1, 1]) {
      c.save();
      c.translate(0, 19);
      c.rotate(side * (.55 * open + .024 * Math.sin(t * 1.65)));
      c.translate(0, -19);
      lobe(c, `machine-${shape}-${side}`, d, [-14, -41, 51, 36], 54 + side, side < 0 ? mix(ink, C.paper, .15) : ink,
        "M11-13Q21-18 30-11T43-8M17 26Q16 11 27 8Q38 4 37-10", side);
      c.restore();
    }
  }));
}

/** Two lobes of Cas9, width size, with guide bases exposed at y.
 * Open separates the lobes. Supply guide bases in picture order. */
export function cas9(c: Pen, x: number, y: number, size: number, o: Motion & { open?: number; guide?: string } = {}) {
  const { t = 0, guide = "GCUAAGCGUA" } = o, gap = 14 * clamp(o.open ?? 0);
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    const jaw = gap + .6 * Math.sin(t * 1.65);
    lobe(c, "cas-hinge", "M24-21Q31-38 43-25Q55-16 46-4Q54 19 36 21Q24 20 24-21Z",
      [21, -32, 52, 24], 121, mix(slate, C.ink, .17));
    placed(c, 0, -jaw, 100, () => {
      lobe(c, "cas-upper", "M-47-9Q-47-25-31-24Q-22-42-4-36Q13-46 27-32Q41-37 42-21Q49-7 28-9Q10-5-4-9Q-26-3-47-9Z",
        [-50, -43, 48, -4], 72, clampBlue, "M-31-23Q-20-26-18-13M-4-36Q-10-22 2-17T20-9M26-32Q38-21 25-16");
    });
    placed(c, 0, jaw, 100, () => {
      lobe(c, "cas-lower", "M-44 13Q-37 5-21 9Q-4 6 6 12Q11 4 25 8Q41 8 43 19Q41 35 22 31Q7 46-4 33Q-21 40-27 27Q-45 31-44 13Z",
        [-48, 4, 47, 42], 29, slate, "M-26 26Q-19 14-8 18T10 12M21 31Q14 25 17 17");
    });
    ribbon(c, "M-32 1C-51 3-53-16-57-19C-69-28-57-35-51-26C-46-18-55 3-43 10S-55 26-58 15Q-59 8-49 7", 4.5, true);
    slip(c, [[-34, 0], [34, 0]], { seq: guide });
    if (!guide.length) ribbon(c, "M-33 0H33", 6, true);
  }));
}

/** The two feet of the repressor in lactose-switch grip a DNA backbone at y.
 * Size measures width when closed. The feet splay and lift off at open = 1. */
export function roadblock(c: Pen, x: number, y: number, size: number, o: Motion & { open?: number; ink?: string } = {}) {
  const { ink = C.selfish, t = 0 } = o, open = clamp(o.open ?? 0);
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    c.translate(0, -40 - open * 10);
    lobe(c, "roadblock-core", "M-24-10Q-12-29 0-18Q16-29 26-9Q27 15 0 12Q-29 18-24-10Z",
      [-28, -24, 28, 19], 82, mix(ink, C.ink, .22));
    for (const side of [-1, 1]) {
      c.save();
      c.translate(16 * side, 0);
      c.rotate(-side * (.58 * open + .018 * Math.sin(1.8 * t)));
      lobe(c, `repressor-${side}`, "M-14-5Q-17-33 7-32Q22-37 26-22Q39-11 26 5Q26 14 13 20Q19 31 12 38Q9 48-3 44Q-18 48-12 32L-8 20Q-19 14-14-5Z",
        [-19, -36, 38, 48], 33 + side, side < 0 ? mix(ink, C.paper, .14) : ink,
        "M-10 19Q-2 13 13 20M3-31Q16-16 7-1T21 8M-9 34Q-1 32 10 35", side);
      c.restore();
    }
  }));
}

// ---------- sugars ----------

/** One gold ring about size across. */
export function glucose(c: Pen, x: number, y: number, size: number, o: Motion = {}) {
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    c.rotate(.11 * Math.sin((o.t ?? 0) * 1.6));
    sugarRing(c, 0, 0, 100, false);
  }));
}

/** Galactose on the left joined to glucose on the right. Size is one ring.
 * Split from joined to two products with centres 1.9 sizes apart. */
export function lactose(c: Pen, x: number, y: number, size: number, o: Motion & { split?: number } = {}) {
  const split = clamp(o.split ?? 0), offset = 59 + 36 * split;
  faded(c, o.alpha ?? 1, () => placed(c, x, y, size, () => {
    c.rotate(.08 * Math.sin((o.t ?? 0) * 1.45));
    faded(c, 1 - smooth(3 * split), () => {
      const bridge = new Path2D(`M${-offset + 42} 0L0-6L${offset - 42} 0`);
      line(c, bridge, mix(C.energy, C.ink, .68), 8);
      line(c, bridge, C.energy, 3.2);
      const oxygen = new Path2D();
      oxygen.arc(0, -6, 6.4, 0, TURN);
      fill(c, oxygen, C.paper);
      line(c, oxygen, mix(C.energy, C.ink, .69), 3.4);
    });
    sugarRing(c, -offset, 0, 100, true);
    sugarRing(c, offset, 0, 100, false);
  }));
}
