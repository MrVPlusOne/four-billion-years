// The turbine by itself, then in its twenty-eight parts, and the long line of
// letters that says how to build it.
import { C, W, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { FONT } from "../../sims/lib";
import { synthase } from "../membrane";
import { TURN, brushRandom, fill, flesh, hatch, hollow, keyline, line, mirrored, nib, part, sheet, slate, type Pen } from "../membrane-art";

// ---------- the parts ----------
// As in membrane.ts, everything is in hundredths of the turbine's height, from the middle of its ring.

type Pens = (width: number) => number;
interface Part {
  /** Where its middle is when it is in place, and when it hangs free. `z` over 0 is nearer. */
  home: [x: number, y: number, z: number];
  free: [x: number, y: number, z: number];
  box: [number, number, number, number];
  key: string;
  paint: (p: Pen, pen: Pens) => void;
  /** Turned this much while it is in place. */
  tilt?: number;
}

const third = (side: number) => side
  ? mirrored("M9 37C20 37 26 47 25 59C24 71 19 80 9 81C14 70 15 48 9 37Z", side)
  : new Path2D("M-9 36Q0 34 9 36C15 48 14 70 9 82Q0 84-9 82C-14 70-15 48-9 36Z");
const bead = (d: string, box: [number, number, number, number], grit: number, seed: number, ink?: string) => (p: Pen, pen: Pens) => void flesh(p, pen, new Path2D(d), box, { grit, seed, ink });

const RING_Y = -7, HEAD_Y = 91;
function parts(): Part[] {
  const list: Part[] = [];
  // Eight rods of the ring.
  for (let i = 0; i < 8; i++) {
    const a = i * TURN / 8, b = a + TURN / 32;
    list.push({
      home: [10.6 * Math.sin(a), 2.5 * Math.cos(a), Math.cos(a)], free: [74 * Math.sin(b), RING_Y + 11 * Math.cos(b), Math.cos(b)], box: [-7, -18, 7, 18], key: "rod",
      paint: (p, pen) => {
        const ink = mix(slate, C.membrane, .18), body = new Path2D("M-4.7-11Q-4.7-15.4 0-15.4T4.7-11V11Q4.7 15.4 0 15.4T-4.7 11Z"), wind = new Path2D();
        part(p, pen, body, [-5, -15, 5, 15], ink, 23);
        for (let y = -17; y < 19; y += 2.6) wind.addPath(new Path2D(`M-6 ${y + 1.7}Q0 ${y + 1.9} 6 ${y - 1}`));
        hatch(p, body, wind, wash(mix(ink, C.ink, .7), .34));
      },
    });
  }
  // Six in the head, two kinds in turn.
  const mids = [-17, 0, 17];
  for (let i = 0; i < 6; i++) {
    const front = i < 3, side = front ? i - 1 : 4 - i, a = front ? side * TURN / 6 : TURN / 2 - side * TURN / 6, b = a + TURN / 24, odd = i % 2 === 0;
    list.push({
      home: [mids[side + 1], 59, front ? 1 + Math.cos(a) : -2], free: [74 * Math.sin(b), HEAD_Y + 12 * Math.cos(b), Math.cos(b)], box: [-16, -28, 16, 28], key: `head-${side}-${odd}`,
      paint: (p, pen) => {
        p.translate(-mids[side + 1], -59);
        const ink = odd ? mix(slate, C.ink, .06) : mix(slate, C.membrane, .3);
        flesh(p, pen, third(side), side ? side < 0 ? [-26, 37, -8, 82] : [8, 37, 26, 82] : [-14, 35, 14, 84], { grit: 3.1, seed: 40 + i, ink, pale: odd ? 0 : .5 });
      },
    });
  }
  // The shaft, its two feet.
  list.push({ home: [0, 44, .4], free: [0, 47, .4], box: [-12, -34, 12, 34], key: "shaft", paint: shaft });
  list.push({ home: [-2, 18.6, .5], free: [-24, 41, .5], box: [-10, -7, 10, 7], key: "foot", paint: bead("M-5-2Q0-4 5-2Q7 1 4 3Q0 4-4 3Q-7 1-5-2Z", [-7, -4, 7, 4], 2.1, 5, mix(slate, C.ink, .15)) });
  list.push({ home: [2, 20, .3], free: [24, 41, .3], box: [-10, -10, 10, 10], key: "foot2", paint: bead("M-4-5Q0-7 4-5Q5 0 3 5Q0 7-3 5Q-5 0-4-5Z", [-6, -7, 6, 7], 2, 9, mix(slate, C.membrane, .4)) });
  // The part that stands still beside the ring, its arm in three pieces and the cap that holds the head.
  list.push({ home: [-23, 0, 3], free: [-112, -8, 3], box: [-18, -22, 18, 22], key: "fixed", paint: (p, pen) => {
    const body = flesh(p, pen, new Path2D("M-11-13C-7-17 8-16 12-12V12C8 16-7 17-11 13C-14 6-14-6-11-13Z"), [-14, -16, 12, 16], { grit: 2.7, seed: 16, ink: mix(slate, C.ink, .1) });
    p.save();
    p.clip(body);
    for (const d of ["M-4-20V-5H10", "M10 5.5H1.5V20"]) for (const [ink, w] of [[keyline, 6 + 2 * pen(1.6)], [mix(slate, C.paper, .74), 6], [hollow, 5]] as const) line(p, d, ink, w);
    p.restore();
  } });
  const tube = (d: string, w: number, seed: number) => (p: Pen, pen: Pens) => {
    line(p, d, keyline, w);
    line(p, d, mix(slate, C.paper, .24 + .05 * seed), w - 2 * pen(1.7));
    line(p, d, wash(C.paper, .4), w * .2);
  };
  list.push({ home: [-32, 28, 2.6], free: [-128, 42, 2], box: [-10, -26, 10, 26], key: "arm1", paint: tube("M3-19C1-6-3 6-3 19", 6.4, 1) });
  list.push({ home: [-34, 58, 2.6], free: [-138, 86, 2], box: [-10, -24, 14, 24], key: "arm2", paint: tube("M-1-13C-2 0 0 8 6 15", 6.4, 2) });
  list.push({ home: [-22, 79, 2.6], free: [-112, 112, 2], box: [-14, -10, 14, 10], key: "arm3", paint: tube("M-7-4Q-2 2 7 3", 6, 0) });
  list.push({ home: [-6, 83, 3], free: [-104, 76, 3], box: [-16, -9, 16, 9], key: "cap", paint: bead("M-11-4Q0-6 11-3Q13 3 3 4Q-9 5-11-4Z", [-12, -6, 13, 5], 2.7, 8, mix(slate, C.ink, .12)) });
  // Six small ones that brace it in the membrane.
  for (let i = 0; i < 6; i++) list.push({
    home: [-30 + 2.4 * i, -3 + (i % 3) * 3, 1], free: [104 + 13 * (i % 3), -7 + 44 * Math.floor(i / 3), 1], box: [-7, -18, 7, 18], key: `small-${i}`, tilt: .1 * (i % 2 ? 1 : -1),
    paint: (p, pen) => { const h = 9 + 1.6 * ((i * 5) % 4); part(p, pen, new Path2D(`M-3 ${4 - h}Q-3 ${-h} 0 ${-h}T3 ${4 - h}V${h - 4}Q3 ${h} 0 ${h}T-3 ${h - 4}Z`), [-3, -h, 3, h], mix(slate, [C.membrane, C.ink, C.paper][i % 3], [.5, .2, .2][i % 3]), 31 + i); },
  });
  return list;
}
function shaft(p: Pen, pen: Pens) {
  const n = 80, strand = (k: number, i: number) => {
    const u = i / n, b = k * Math.PI + u * 6.4, bend = 4.6 * Math.sin(Math.PI * clamp((u - .12) / .88) * .8);
    return [bend - 2.7 * Math.sin(b), lerp(-30, 30, u), Math.cos(b)];
  };
  for (const near of [false, true]) for (const k of [0, 1]) {
    const runs = Array.from({ length: n }, (_, i) => [strand(k, i), strand(k, Math.min(n, i + 1.6))]).filter(([a]) => a[2] >= 0 === near), d = runs.map(([a, b]) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
    line(p, d.join(""), keyline, 5.4 + 2 * pen(1.7));
    d.forEach((s, i) => line(p, s, mix(mix(slate, k ? C.paper : C.ink, k ? .34 : .16), C.ink, .3 * clamp(.5 - runs[i][0][2] * .8)), 5.4));
  }
}

let kit: Part[] | undefined;
/**
 * The turbine, its ring centred on (x, y), whole at `apart` 0 and laid out in the air
 * at 1. `turn` moves the whole one, which must be at a whole number once it comes apart.
 */
export function pieces(c: Pen, t: number, x: number, y: number, size: number, apart: number, turn: number, load: boolean[]) {
  if (apart <= 0) return synthase(c, x, y, size, { turn, load });
  kit ??= parts();
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  // What belongs together lies on one ring, about one axis.
  faded(c, .75 * ease(apart, .45, .5), () => {
    c.setLineDash([1.1, 1.9]);
    const ink = mix(C.membrane, C.ink, .35);
    line(c, "M0-36V122", ink, nib(c, 1.6));
    for (const [cy, rx, ry] of [[RING_Y, 74, 11], [HEAD_Y, 74, 12]]) {
      const p = new Path2D();
      p.ellipse(0, cy, rx, ry, 0, 0, TURN);
      line(c, p, ink, nib(c, 1.6));
    }
    c.setLineDash([]);
  });
  const now = kit.map((part, i) => {
    const k = ease(apart, .16 * ((i * 5) % 7) / 7, .84), at = [0, 1, 2].map(j => lerp(part.home[j], part.free[j], k));
    return { part, k, x: at[0], y: at[1] + .7 * k * Math.sin(t * 1.3 + i * 1.9), z: k > .5 ? at[2] + at[1] / 200 : at[2] };
  }).sort((a, b) => a.z - b.z);
  for (const { part, k, x, y } of now) {
    c.save();
    c.translate(x, y);
    c.rotate((part.tilt ?? 0) * (1 - k) + .02 * k * Math.sin(t + x));
    sheet(c, `relay-${part.key}`, part.box, part.paint);
    c.restore();
  }
  c.restore();
  // The painting of the whole takes over just as the last part arrives.
  faded(c, 1 - ease(apart, 0, .1), () => synthase(c, x, y, size, { turn, load }));
}

// ---------- the letters ----------

/** The human gene for the turbine's fixed part beside the ring (MT-ATP6), all 681 letters of it, as in the reference sequence NC_012920. */
export const GENE = "ATGAACGAAAATCTGTTCGCTTCATTCATTGCCCCCACAATCCTAGGCCTACCCGCCGCAGTACTGATCATTCTATTTCCCCCTCTATTGATCCCCACCTCCAAATATCTCATCAACAACCGACTAATCACCACCCAACAATGACTAATCAAACTAACCTCAAAACAAATGATAACCATACACAACACTAAAGGACGAACCTGATCTCTTATACTAGTATCCTTAATCATTTTTATTGCCACAACTAACCTCCTCGGACTCCTGCCTCACTCATTTACACCAACCACCCAACTATCTATAAACCTAGCCATGGCCATCCCCTTATGAGCGGGCACAGTGATTATAGGCTTTCGCTCTAAGATTAAAAATGCCCTAGCCCACTTCTTACCACAAGGCACACCTACACCCCTTATCCCCATACTAGTTATTATCGAAACCATCAGCCTACTCATTCAACCAATAGCCCTGGCCGTACGCCTAACCGCTAACATTACTGCAGGCCACCTACTCATGCACCTAATTGGAAGCGCCACCCTAGCAATATCAACCATTAACCTTCCCTCTACACTTATCATCTTCACAATTCTAATTCTACTGACTATCCTAGAAATCGCTGTCGCCTTAATCCAAGCCTACGTTTTCACACTTCTAGTAAGCCTCTACCTGCACGACAACACATAA";
export const FOUR = ["A", "C", "G", "T"] as const;

/** One long line of the gene, `size` high about `y`, moved `slid` letters along. It comes in from the right as far as `shown`. `lit` is how strongly each of the four kinds stands out. At `night` 1 only its letters are left, pale. */
export function ribbon(c: Pen, y: number, size: number, slid: number, shown: number, lit: number[], night: number) {
  if (shown <= 0) return;
  const pitch = size * .86, half = size * .74, left = lerp(W + 60, -60, shown), day = 1 - night;
  c.save();
  c.beginPath();
  c.rect(left, 0, W * 1.2, 540);
  c.clip();
  c.fillStyle = wash(C.card, .95 * day);
  c.fillRect(left, y - half, W * 1.2, 2 * half);
  for (const s of [-1, 1]) line(c, `M${left} ${y + s * half}H${W + 20}`, wash(mix(C.membrane, C.ink, .45), day), size * .055);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `700 ${size}px ${FONT}`;
  for (let i = Math.floor(slid + (left - W / 2) / pitch); (i - slid) * pitch < W / 2 + size; i++) {
    const letter = GENE[(i % GENE.length + GENE.length) % GENE.length], x = W / 2 + (i - slid) * pitch, k = lit[FOUR.indexOf(letter as "A")];
    if (k > .01) {
      const tile = new Path2D();
      tile.roundRect(x - pitch * .47, y - half * .84, pitch * .94, half * 1.68, size * .14);
      fill(c, tile, wash(C.electron, k));
    }
    c.fillStyle = mix(C.ink, C.card, clamp(Math.max(k * 1.2, night)));
    c.fillText(letter, x, y + size * .04);
  }
  c.restore();
}

/** Line under line of letters in dark water, drifting. `k` brings them up out of the deep. `hush` clears the first line away, for words. */
export function river(c: Pen, t: number, k: number, calm: number, hush = 0) {
  const ink = mix(C.membrane, C.water, .72), rand = brushRandom(97);
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let row = 0; row < 7; row++) {
    const near = rand(), size = 17 + 9 * near, y = 196 + 31 * row, pitch = size * 1.02, start = Math.floor(600 * rand()), slid = t * (.16 + .2 * near) + start;
    c.font = `600 ${size}px ${FONT}`;
    for (let i = Math.floor(slid - W / 2 / pitch) - 1; (i - slid) * pitch < W / 2 + size; i++) {
      const x = W / 2 + (i - slid) * pitch, wave = 9 * Math.sin(x * .009 + row * .25 + t * .22) + 3 * Math.sin(x * .021 - t * .3 + row * .3);
      c.globalAlpha = k * calm * (row ? 1 : 1 - hush) * (.26 + .34 * near) * (.72 + .28 * Math.sin(i * 1.7 + t * .5));
      c.fillStyle = ink;
      c.fillText(GENE[(i % 681 + 681) % 681], x, y + wave + 60 * (1 - k) * (1 + near));
    }
  }
  c.restore();
}

/** The four, one after the other as `since` says. */
export function four(c: Pen, x: number, y: number, size: number, apart: number, on: (i: number) => number, ink: string, halo = true) {
  FOUR.forEach((letter, i) => {
    const k = on(i);
    if (k > 0) say(c, letter, x + (i - 1.5) * apart, y + 10 * (1 - k), { size: size * (.8 + .2 * k), weight: 700, color: ink, alpha: k, halo });
  });
}
