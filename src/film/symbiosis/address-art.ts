// The gate spans the two membranes at the left pole. Its green binding
// surfaces match the leading end of the chain, even at the widest scale.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { tr } from "../../i18n";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { placed, TURN } from "../membrane-art";
import { chain, dna, dnaThread, machine, protein, ribosome } from "../molecules";
import { lobe, type Point } from "../molecules-art";

const { sin, cos, PI } = Math;
export const gene = "ATGAACTTCACCAGCGCCCAAGGACTCGTTAAGTAA";
export const green = mix(C.ok, C.ink, .38);

export function cytoplasm(c: Pen, t: number) {
  const rng = brushRandom(903);
  for (let i = 0; i < 125; i++) {
    const x = 140 + 1660 * rng() + 9 * sin(.53 * t + i);
    const y = -210 + 960 * rng() + 6 * cos(.73 * t + i * 7);
    dot(c, x, y, 1.3 + 4.5 * rng(), i % 4 ? wash(C.card, .48) : wash(C.machine, .19));
  }
}

// A little clear space among the out-of-focus strands for the two inserts.
export function clearing(c: Pen) {
  c.drawImage(cached("chromatin", () => plate(760, 650, q => {
    const pool = oval(320, 320, 358, 316);
    q.clip(pool);
    bloom(q, 316, 314, 345, 263, C.water, 1, 24);
    bloom(q, 384, 304, 310, 223, C.paper, 1, 38);
    bloom(q, 381, 310, 398, 182, C.water, 1, 50);
    grain(q, pool, .26);
    // Thin the wash at its edge so the background chromatin comes through.
    q.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 20; i++) {
      const edge = oval(320, 320, 358 - i * 3, 316 - i * 4);
      edge.rect(0, 0, 760, 650);
      q.fillStyle = wash(C.ink, .21 - .009 * i);
      q.fill(edge, "evenodd");
    }
  })), -350, -55, 760, 650);
}

// The dog-ear identifies the same page in the chromosome and on the ring.
export function page(c: Pen, live: number) {
  const panel = new Path2D("M11 -26H212L232 -6V25H11Q6 25 6 20V-21Q6 -26 11 -26Z");
  const ink = mix(C.dead, C.ok, live);
  fill(c, panel, mix(ink, C.paper, .48));
  line(c, panel, mix(ink, C.ink, .34), 1.9);
  line(c, "M212 -26V-6H232", mix(ink, C.ink, .3), 1.4);
  line(c, "M11 22H226", ink, 4);
}

export function tag(c: Pen, x: number, y: number, scale = 1) {
  placed(c, x, y, scale * 100, () => {
    const paper = new Path2D("M8 -2L17 -11H42Q45 -11 45 -8V8Q45 11 42 11H17L8 2Z");
    fill(c, paper, C.ok);
    line(c, paper, green, 1.7);
    line(c, "M19 -8H41", wash(C.paper, .55), 1.2);
    line(c, "M1 0Q9 -7 17 0", C.ink, 2);
    dot(c, 17, 0, 3.1, C.paper);
    line(c, oval(17, 0, 3.1), green, 1);
  });
}

export function gate(c: Pen, open: number, match: number) {
  c.save();
  c.lineJoin = c.lineCap = "round";
  // The passage must stay clear all the way through the double envelope.
  const throat = new Path2D("M-10 -14H61V14H-10Z");
  fill(c, throat, mix(C.water, C.paper, .47));
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    c.translate(0, 12 * open);
    lobe(c, "outer-pore", "M-23 9C-27 -7 18 -6 24 9Q34 22 23 40C19 57 0 53 -10 44Q-34 43 -23 9Z",
      [-28, -5, 29, 53], 329, C.machine, "M-10 44Q1 34 -6 22M22 39Q15 23 8 30");
    lobe(c, "inner-pore", "M25 11Q33 0 56 2Q74 1 74 14Q86 34 64 39Q56 54 34 44Q20 39 25 11Z",
      [21, 0, 79, 51], 106, mix(C.machine, C.ink, .23), "M34 44Q47 33 40 26M64 39Q59 22 69 14");
    c.translate(-8 * match, -6 * match);
    lobe(c, "receptor", "M-43 22Q-42 12 -30 12L-7 12Q7 13 -3 26Q-20 31 -25 41Q-44 42 -43 22Z",
      [-46, 8, 5, 44], 72, C.ok, "M-25 41Q-33 28 -23 24");
    c.restore();
  }
  c.restore();
}

// A magnified view of the same loop. As in genetransfer, the beads stand
// for protein-coding genes only. Each gap closes as its own bead is lost.
export function ledger(c: Pen, t: number, magnify: number, lost: number, years: number, caption: number) {
  const n = 60, keep = 13;
  const radii = Array.from({ length: n }, (_, i) => {
    if (!i) return 1 - lost;
    // Leave the survivors spaced around the loop.
    const rank = i * 17 % (n - 1);
    return rank < keep ? 1 : 1 - ease(years * (n - keep + 5), rank - keep, 6);
  });
  const count = radii.reduce((a, b) => a + b, 0);
  const r = lerp(54, 119 * (.37 + .63 * count / n), magnify);
  c.save();
  c.translate(982 + 16 * magnify, 275 - 50 * magnify);
  const w = lerp(66, 149, magnify);
  c.drawImage(cached("ring-lens", () => plate(308, 308, q => {
    const lens = oval(154, 154, 150);
    fill(q, lens, mix(C.energy, C.paper, .91));
    q.save();
    q.clip(lens);
    bloom(q, 35, 240, 170, 84, C.proton, .15, 31);
    bloom(q, 269, 67, 130, 92, C.energy, .24, 42);
    bloom(q, 105, 85, 138, 87, C.card, .85, 19);
    grain(q, lens, .36);
    q.restore();
    line(q, lens, mix(C.proton, C.ink, .46), 1.6);
    line(q, oval(154, 154, 146), wash(C.proton, .59), 1);
  })), -w, -w, w * 2, w * 2);
  const at = (a: number): Point => {
    const s = r * (1 + .036 * sin(3 * a + .74 * t) + .019 * cos(5 * a - t * .32));
    return [s * cos(a), s * sin(a)];
  };
  const loop = new Path2D();
  for (let j = 0; j < 180; j++) loop.lineTo(...at(j * TURN / 180));
  loop.closePath();
  dnaThread(c, loop, 6.5, { t });
  // Give the enlarged original room between its neighbours.
  const pitch = TURN / (count + 1.45 * radii[0]);
  let arc = PI - 1.225 * pitch * radii[0];
  radii.forEach((amount, i) => {
    const delta = pitch * amount * (i ? 1 : 2.45);
    if (amount > .01) {
      const [x, y] = at(arc + delta / 2);
      const radius = (i ? Math.min(7.5, 2.9 * r / count) : 13) * amount;
      const ink = i ? mix(C.machine, C.ok, 1 - ease(amount, .45, .55)) : C.ok;
      dot(c, x, y, radius + 1, C.paper);
      dot(c, x, y, radius, mix(ink, C.ink, .48));
      dot(c, x, y, radius * .8, ink);
    }
    arc += delta;
  });
  faded(c, caption, () => {
    line(c, "M-65 -14L-101 0", green, 1.7);
    placed(c, -61, -16 + 16 * lost, 57, () => {
      page(c, 1);
      dna(c, [[17, 0], [213, 0]], { seq: gene, t, twist: 1 });
    });
    say(c, tr("旧图纸", "Old copy"), 5, 28, { size: 27, weight: 650, color: green, halo: false });
  });
  c.restore();
}

// The ribosomes stay level. Each chain takes the last bend on the way to
// its own gate and enters normal to the membrane, one bead at a time.
export function supply(c: Pen, t: number, beat: number, bend: number, build: number, repeat: number) {
  const height = bend ? 84 * bend : -54;
  const start = -273, a = cos(bend), b = sin(bend);
  const at = (s: number): Point => {
    if (s > 0) return [s, bend ? 0 : 69 * ease(s, 69, 85)];
    const u = clamp(s / start), v = 1 - u;
    const x = 3 * v * u * u * -194 + start * u ** 3;
    const y = (3 * v * u * u + u ** 3) * height + u * sin(u * 7 - t) * 7;
    return [-281 * u * v * v + a * x - b * y, b * x + a * y];
  };
  faded(c, build, () => {
    c.rotate(bend);
    ribosome(c, start + 17, height + 91, 117, { t, seq: "AUGGUCGCCUAA", codon: 1 + sin(beat * TURN) });
  });
  ["MSTALGNF", "MKTVSCLQ", "MTQFVSPT"].forEach((seq, j) => {
    const phase = ((beat + j) % 3) / 3;
    const end = lerp(start, 207, phase);
    const fold = ease(phase, .78, .16);
    const fx = bend ? 146 : 114, fy = bend ? 0 : 59;
    const thread = Array.from(seq, (_, i): Point => {
      const [x, y] = at(end - 14 * i);
      return [lerp(x, fx, fold), lerp(y, fy, fold)];
    });
    faded(c, j ? repeat : 1, () => {
      faded(c, ease(phase, 0, .06) * (1 - fold), () => {
        chain(c, thread.slice(0, Math.ceil((end - start) / 14)), 8.2, { seq });
        faded(c, 1 - ease(end, 16, 46), () => {
          c.translate(...thread[0]);
          c.rotate(bend * ease(-end, 17, 170));
          tag(c, 0, 0, .81);
        });
      });
      faded(c, fold * (1 - ease(phase, .94, .06)), () => {
        if (!j) protein(c, fx, fy, 52, { t });
        else machine(c, fx, fy, 51, { t, shape: j === 1 ? "double" : "round" });
      });
    });
  });
}

// Place a sampling of working proteins down the sides of the cristae.
// Stay with the moving tips of the folds drawn by cells.mitochondrion.
export function workers(c: Pen, t: number, age: number, k: number) {
  if (!k) return;
  const rng = brushRandom(6007), bend = -3.5 + 1.2 * sin(age);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const side = i % 2 ? s : -s;
      const u = (i + .5) * 5.4;
      const base = 265 + 11 * (side * 18.6 + bend * (u / 50 - 1.5));
      const length = 204.6 * (1.24 + .21 * sin(s * i * 7.3 + age * .42));
      for (let j = 0; j < 4 - Number(i % 3 === 1); j++) {
        const x = 1350 + s * (11 * u + 18 + 4 * sin(i + 12 * j));
        const y = base - side * length * (.12 + .244 * j + .066 * (rng() - .5));
        const size = 24 + 15 * rng();
        const alpha = ease(k, rng() * .74, .26);
        const shape = (["claw", "double", "round"] as const)[Math.floor(3 * rng())];
        // Keep a corridor clear for the mitochondrial ribosome's RNA.
        if (s === 1 && i === 4 && j > 0) continue;
        machine(c, x, y, size, { shape, t: t + i, open: .3 + .28 * sin(t + i), alpha });
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = -1.02 + .34 * i;
    const x = 1647 + 201 * cos(a);
    const y = 265 + 199 * sin(a);
    protein(c, x, y, 26 + 16 * rng(), { t, alpha: ease(k, rng() * .74, .26) });
  }
}
