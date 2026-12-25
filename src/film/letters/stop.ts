// The end of the chain: a word no porter knows.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chain, porter, ribosome } from "../molecules";
import { lobe, type Point } from "../molecules-art";
import { reading, words } from "./porters-reader";

const red = mix(C.selfish, C.ink, .16);
// Stay with the same message and the last bends of the 300-bead chain
// in porters-reader. The newest amino acid is at the mouth of the tunnel.
const strip = words.slice(3, 7).map(w => w.word).join("") + "UAACCGGAU";
const example = words.map(w => w.amino).join("");
const tail = "SPGS" + example.slice(0, 7);
const last = [...(example.repeat(11).slice(0, 300 - tail.length) + tail)].reverse().join("");
const apart = { x: 685, y: 341, size: 311, codon: 2.38 };

// The square in the dictionary, attached to a single frame of three.
export function fullStop(c: Pen, x: number, y: number, p: number, k: number, above = false) {
  if (k <= 0) return;
  const box = new Path2D();
  box.roundRect(x - p * 1.58, y - p * .93, p * 3.16, p * 1.94, 9);
  drawn(c, box, 10.2 * p, k, C.paper, 7);
  drawn(c, box, 10.2 * p, k, red, 3.9);
  faded(c, ease(k, .35, .65), () => {
    const cy = y + (above ? -1 : 1) * (1.05 * p + 24);
    const width = say(c, tr("句号", "Full stop"), x + 15, cy, { size: 26, weight: 720, color: red });
    c.fillStyle = red;
    c.fillRect(x - 17 - width / 2, cy - 10, 19, 19);
  });
}

// A release factor spans the same distance as the porter. Its broad foot
// reads the stop, while the other end reaches under the last bead.
function factor(c: Pen, x: number, y: number, p: number, reach: number) {
  c.save();
  c.translate(x, y);
  c.scale(p / 20, p / 20);
  const teal = mix(C.machine, C.ok, .65);
  lobe(c, "release-arm", "M-12-6Q-24-21-14-37Q-23-58-11-73Q-3-91 11-85C30-91 39-61 23-48Q25-30 10-13Z",
    [-21, -90, 36, -6], 69, teal, "M24-49Q10-61 17-76M-14-38Q0-42 3-30");
  c.save();
  c.translate(2, -63);
  c.scale(1 + .38 * reach, 1 + .26 * reach);
  lobe(c, "release-hook", "M14-7Q31-32 10-42Q-7-51-19-40L-33-35Q-45-30-41-21Q-39-17-27-21Q-15-25-13-9Q-9 12 14-7Z",
    [-43, -50, 24, 5], 15, mix(teal, C.membrane, .38), "M-19-40Q-12-34-16-20M8-43Q5-29 19-21");
  c.restore();
  lobe(c, "release-foot", "M-28-4C-33-20-14-29 0-22C15-31 31-21 28-5L28 9Q20-2 13 9H7Q0-2-7 9H-14Q-20 18-26 9Z",
    [-32, -28, 31, 16], 42, mix(teal, C.paper, .14), "M-1-22Q8-14 2-5M-14-18Q-20-16-19-10");
  c.restore();
}

// Distances in letter pitches from the centre of the ribosome. Four bonds
// travel along the tunnel before the free end can turn in the water.
const course: Point[] = [
  [-1.08,-6.73], [-2.04,-7.91], [-2.46,-9.38], [-2.24,-10.89], [-3.71,-11.38],
  [-5.26,-11.28], [-6.71,-10.69], [-8,-9.82], [-9.16,-8.77], [-10.52,-8.02], [-12.04,-7.7],
];
const bends: Point[] = [
  [413,100], [446,141], [422,187], [374,202], [327,179], [306,132],
  [263,103], [211,109], [177,149], [174,201], [208,240], [257,258],
  [284,303], [273,354], [227,378], [177,359], [148,316], [99,298], [54,324], [39,374], [-9,397],
];

function unthread(c: Pen, t: number, x: number, y: number, p: number, advance: number, free: number, fold: number) {
  const at = (i: number): Point => course[i] ?? [-12.04 - 1.56 * (i - 10), -7.7 + .3 * Math.sin(i - 10)];
  const start = (i: number): Point => {
    const k = 4 * free + i, n = Math.floor(k), a = at(n), b = at(n + 1);
    const slide = Math.max(0, 2.16 - i * .92) * (1 - advance);
    return [x + p * (lerp(a[0], b[0], k - n) + slide), y + p * lerp(a[1], b[1], k - n)];
  };
  const points: Point[] = [];
  let prev = start(0);
  const drift = 7 * Math.sin(t * .9);
  points.push([lerp(prev[0], bends[0][0] + drift, fold), lerp(prev[1], bends[0][1], fold)]);
  for (let i = 1; i < bends.length; i++) {
    const next = start(i), a = bends[i - 1], b = bends[i];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    // Turn the bonds instead of contracting them as the chain doubles back.
    const angle = Math.atan2(dy, -dx);
    const turn = Math.atan2(b[1] - a[1], a[0] - b[0]) + .046 * Math.sin(i * .8 - 1.25 * t);
    const d = Math.hypot(dx, dy), u = lerp(angle, turn, fold);
    const [px, py] = points[i - 1];
    points.push([px - d * Math.cos(u), py + d * Math.sin(u)]);
    prev = next;
  }
  chain(c, points, .76 * p, { seq: last, t });
}

export function paint(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("stop", zh, en);
  const end = s("句号", "a full stop"), name = s("UAA", "U A A");
  const none = s("没有哪个搬运工", "There's no porter"), protein = s("来的是一种蛋白质", "What turns up");
  const seat = s("它往空位", "It takes the empty seat"), detach = s("链子就从机器上松开", "and the chain comes free");
  const drift = s("飘走了", "and drifts away"), halves = s("机器分成两半", "the machine comes apart");
  const ready = s("等着读下一张纸条", "ready for the next slip"), done = s("一条蛋白质", "And that's one protein");

  const close = ease(t, m("stop"), Math.min(2.55, name - m("stop")));
  const cut = ease(close, .19, .53), step = ease(t, Math.max(end, name - 1.16), .92);
  const free = ease(t, detach, Math.min(1.58, drift - detach + .3));
  const fold = ease(t, drift + .08, Math.min(3.1, ready - drift));
  const aside = ease(t, drift, 1.85), open = ease(t, halves, 1.48);
  const cx = lerp(795, 427, close), cy = lerp(449, 410, close), wide = lerp(198, 472, close);
  const x = lerp(cx, apart.x, aside), y = lerp(cy, apart.y, aside), size = lerp(wide, apart.size, aside);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, 1 - cut, () => {
    c.translate(cx, cy);
    c.scale(wide / 198, wide / 198);
    c.translate(-795, -449);
    reading(c, t, m);
  });
  if (cut <= 0) return;
  const drop = ease(t, seat, .98), leave = ease(t, drift, .88);
  const stop = ease(t, Math.max(end, name - .32), .62) * (1 - leave);
  const side = ease(t, ready, 1.75);
  ribosome(c, x, y, size, {
    t, seq: strip, codon: lerp(2 + step, apart.codon, side), cut: 1 - leave, open, alpha: cut,
    mark: i => ({ missing: (i < 9 || i >= 15) ? .39 * stop : 0 }),
    inside(c, { seats, pitch: p }) {
      const [[left, foot], [right]] = seats;
      fullStop(c, right, y, p, stop);
      const a = lerp(right, left, step), h = foot - p * 5.55;
      porter(c, a - leave * 98, foot - leave * 65, p, {
        t, anticodon: words[6].anticodon, alpha: 1 - leave,
        tip: [x + (1.08 - step * 2.16 - free * .4) * p - leave * 98, h + free * p],
      });
      // Two near misses. One wrong socket is enough to keep each foot off the slip.
      for (const [i, index] of [1, 3].entries()) {
        const u = (t - none) / (protein - none) * 2 - i;
        const approach = during(u, -.14, 1.14, .51);
        if (!approach) continue;
        const gap = 1 - approach;
        porter(c, right + 290 * gap, foot - p * (.57 + gap * 1.95), p, {
          ...words[index], right: true, alpha: approach, t,
        });
      }
      const arrive = ease(t, protein, .85), dx = 273 * (1 - drop) + 116 * (1 - arrive) + 185 * leave;
      const dy = -56 * (1 - drop) - 44 * Math.sin(drop * Math.PI) - 72 * leave;
      faded(c, arrive * (1 - leave), () => factor(c, right + dx, foot + dy, p, ease(t, seat + .76, .59)));
      faded(c, during(t, protein + .47, detach + .3), () => {
        const leader = `M${right + dx + 6} ${foot + dy - p * 4.91}L782 99`;
        line(c, leader, wash(C.paper, .84), 4.2);
        line(c, leader, C.inkSoft, 1.9);
        say(c, tr("蛋白质", "Protein"), 787, 78, { size: 28, weight: 650 });
      });
    },
  });
  faded(c, cut, () => unthread(c, t, cx, cy, wide * .072, step, free, fold));
  say(c, tr("蛋白质", "Protein"), 302, 438, { size: 31, weight: 650, alpha: ease(t, done) });
}

// The standard code in the same U,C,A,G order as the dictionary.
export function translate(word: string) {
  const i = [...word].reduce((n, b) => 4 * n + "UCAG".indexOf(b), 0);
  return "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"[i];
}
