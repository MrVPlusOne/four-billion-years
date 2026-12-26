// From the three residues of RNase A to the work an enzyme's pocket does.
import { tr } from "../../i18n";
import { dot, line, plate, type Pen } from "../../sims/illustration";
import data from "../../sims/ribonuclease.json";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say } from "../kit";
import { carve, flesh } from "../membrane-art";
import { aminoAcid, slip } from "../molecules";
import { reaction, stream } from "./pocket-reaction";
import { deepTime } from "./pocket-time";
import { pass } from "./pocket-pass";

export function paint(c: Pen, t: number, m: Moments) {
  if (t >= m("pass")) return pass(c, t, m);
  const swap = m("teatime", "换一种酶看看", "Let's look at a different enzyme");
  const out = m("teatime", "有人拿", "Researchers worked it out");
  const back = m("dinosaur", "有了那个酶", "With the enzyme");
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - ease(t, swap, .78), () => scissors(c, t, m));
  faded(c, during(t, swap, out + .9, .8), () => reaction(c, t, m));
  faded(c, during(t, out, back + 1.05, .86), () => deepTime(c, t, m));
  faded(c, ease(t, back + .21, .84), () => stream(c, t, back, m("pass")));
}

type Point = [x: number, y: number, depth: number];

// Only the crystal frame of the course figure (PDB 7RSA). Each new coordinate
// starts at zero. The escape byte introduces a little-endian absolute value.
function crystal() {
  const bytes = atob(data.delta);
  let at = 0;
  function coordinate() {
    const d = bytes.charCodeAt(at++);
    const raw = d === 128 ? bytes.charCodeAt(at++) | bytes.charCodeAt(at++) << 8 : d;
    return (d === 128 ? raw << 16 >> 16 : d << 24 >> 24) / data.scale;
  }
  return Array.from({ length: residues.length }, () => [coordinate(), coordinate(), coordinate()]);
}
// Chain A, in the same order as the measured backbone above.
const residues = "KETAAAKFERQHMDSSTSAASSSNYCNQMMKSRNLTKDRCKPVNTFVHESLADVQAVCSQKNVACKNGQTNCYQSYSTMSITDCRETGSSKYPNCAYKTTQANKHIIVACEGNPYVPVHFDASV";
const folded = crystal();
const straightX = (i: number) => 41 + 878 * i / (residues.length - 1);
const inks = [C.ok, C.membrane, mix(C.machine, C.selfish, .68)].map(v => mix(v, C.ink, .2));

// The slight turn at the opening lets us see into the cleft. Keep the camera
// square to the three side chains once the RNA arrives.
function project([x, y, z]: number[], yaw: number): Point {
  const a = .27 + yaw, b = .15 + yaw * .4;
  const d = x * Math.cos(a) - y * Math.sin(a);
  return [480 + 13.2 * (y * Math.cos(a) + x * Math.sin(a)),
    261 + 13.2 * (z * Math.cos(b) + d * Math.sin(b)), d * Math.cos(b) - z * Math.sin(b)];
}

function chain(c: Pen, t: number, foldedUp: number, taut: number, yaw: number, cutaway: number) {
  const pts: Point[] = folded.map((xyz, i) => {
    const [x, y, z] = project(xyz, yaw), u = i / (folded.length - 1);
    const wide = 2 * Math.PI * u, curl = Math.sin(2.2 * wide + 1.4 + .14 * Math.sin(t));
    const bob = Math.sin(4 * wide + 2 * t);
    const height = 266 + lerp(89, 6, taut) * curl + (1 - taut) * (55 * Math.cos(wide) + 5 * bob) + 4 * bob;
    return [lerp(straightX(i), x, foldedUp), lerp(height, y, foldedUp), z];
  });

  // Lay the cord under the beads so it never obscures a charge or open centre.
  if (cutaway >= 1) return pts;
  const order = pts.map((_, i) => i).sort((a, b) => pts[a][2] - pts[b][2]);
  const r = lerp(5.3 - 1.25 * taut, 16, foldedUp);
  c.save();
  c.globalAlpha *= 1 - cutaway;
  const cord = new Path2D();
  for (const [x, y] of pts) cord.lineTo(x, y);
  line(c, cord, mix(C.machine, C.ink, .72), r * .49);
  line(c, cord, mix(C.machine, C.paper, .42), r * .21);
  for (const i of order) {
    const [x, y, z] = pts[i], shade = clamp(.44 + z / 33);
    const radius = r * lerp(1, .82 + .27 * shade, foldedUp);
    aminoAcid(c, x, y, radius, { kind: residues[i], alpha: 1 - .33 * foldedUp * (1 - shade) });
  }
  c.restore();
  return pts;
}

// A cut through the water-facing side of the fold, with the measured ends of
// the three side chains left in front. The strand travels down the cleft.
const cleft = "M310 16C335 131 395 130 409 187C426 253 515 232 532 177C549 128 640 143 675 16Z";
function opening(c: Pen, amount: number) {
  faded(c, amount, () => {
    c.drawImage(cached("cleft", () => plate(672, 444, p => {
      p.translate(-122, -53);
      const guide = new Path2D("M176 241Q153 148 270 126Q281 56 406 105L485 191Q487 61 581 97C665 66 646 141 702 161Q801 258 664 323C637 362 619 437 536 424Q425 480 357 407Q270 412 239 357Q161 334 176 241Z");
      const pen = (w: number) => .85 * w;
      const skin = flesh(p, pen, guide, [145, 72, 778, 473], { grit: 17, seed: 27 });
      carve(p, pen, skin, new Path2D(cleft), 9);
    })), 122, 53, 672, 444);
  });
}

function markers(c: Pen, t: number, m: Moments, pts: Point[], k: number, cleft: number, close: number, release: number) {
  const at = [m("pocket", "第十二颗", "Bead number twelve"), m("pocket", "第四十一颗", "Number forty-one"),
    m("pocket", "第一百一十九颗", "Number one hundred nineteen")];
  data.sites.forEach((number, j) => {
    const [x, y] = pts[number - 1], ink = inks[j], shown = ease(t, at[j], .46);
    const [tx, ty] = project(data.tips[j], 0);
    const dx = lerp(x, tx, cleft), dy = lerp(y, ty, cleft);
    // Leave the tags in the margins as the chain folds and the lens moves in.
    const bx = lerp(Math.min(straightX(number - 1), 866), j === 2 ? lerp(862, 742, close) : lerp(98, 193, close), k);
    const by = lerp(y + (j ? -97 : 83), j ? 94 : lerp(419, 333, close), ease(k, 0, .54));
    faded(c, shown, () => {
      const leader = `M${x} ${y}L${bx} ${by}`;
      faded(c, 1 - release, () => {
        line(c, leader, C.paper, 4);
        line(c, leader, ink, 1.8);
      });
      if (cleft > 0) {
        const stick = `M${x} ${y}L${dx} ${dy}`;
        line(c, stick, C.paper, 16);
        line(c, stick, ink, 12);
        dot(c, dx, dy, 12, C.paper);
        dot(c, dx, dy, 9, ink);
      }
      const r = lerp(9, 16, k);
      dot(c, x, y, r + 3, C.paper);
      dot(c, x, y, r, ink);
      dot(c, x, y, r * .82, C.paper);
      aminoAcid(c, x, y, r * .8, { kind: residues[number - 1] });
      faded(c, 1 - release, () => {
        const radius = lerp(j === 2 ? 40 : 36, 29, k);
        dot(c, bx, by, radius + 3, C.paper);
        dot(c, bx, by, radius, ink);
        say(c, String(number), bx, by + 1, { size: lerp(34, 24, k), weight: 700, color: C.card, halo: false });
      });
    });
  });
}

function rna(c: Pen, t: number, m: Moments) {
  const arrive = m("pocket", "RNA 卡进", "RNA slips"), snip = m("pocket", "咔", "snip.") + .3;
  const enter = ease(t, arrive, Math.min(1.15, snip - arrive - .22)), cut = ease(t, snip, .65);
  const drift = ease(t, snip + 1.6, 2);
  faded(c, ease(t, arrive, .5) * (1 - drift), () => {
    // Split the very same curve just after the U. A symmetric bend keeps all
    // twelve tiles at the same pitch when the strip becomes two fragments.
    const seq = "AAGCGUACCUGA", gap = 56 * cut + 118 * drift;
    const y = 150 - 108 * (1 - enter) - 34 * cut - 62 * drift + 1.4 * Math.sin(2 * t);
    function strip(u: number, side = 0): [number, number] {
      return [466 + 510 * (u - .5) + side * gap, y - (65 - 34 * cut) * Math.cos(Math.PI * u) ** 2];
    }
    if (t < snip) slip(c, strip, { seq });
    else {
      slip(c, u => strip(u / 2, -1), { seq: seq.slice(0, 6) });
      slip(c, u => strip((1 + u) / 2, 1), { seq: seq.slice(6) });
    }
    say(c, "RNA", 466, 78, { size: 23, weight: 700, alpha: ease(enter, .9, .1) * (1 - cut) });
    faded(c, during(t, snip, snip + .6, .2), () => {
      line(c, "M466 150l-2 -15M450 154l-10 -9M482 154l9 -10", C.ink, 3);
    });
  });
}

function scissors(c: Pen, t: number, m: Moments) {
  const unroll = m("pocket", "再看那把剪刀", "Look at the scissors");
  const first = m("pocket", "第十二颗", "Bead number twelve");
  const pull = m("pocket", "拉直了看", "In the stretched-out chain");
  const refold = m("pocket", "折好以后", "Fold it up");
  const together = m("pocket", "三颗正好", "all three meet");
  const arrive = m("pocket", "RNA 卡进", "RNA slips"), end = m("pocket", "靠的就是", "That pocket");
  const enzyme = m("teatime", "叫酶", "called an enzyme");
  const k = ease(t, refold, Math.min(2, together + .88 - refold));
  const reveal = ease(t, together + .6, .9), close = ease(t, together + .3, 2.45);
  const sway = Math.sin(1.6 * t);
  camera(c, 480 - 11 * close, 270 - 51 * close - 1.2 * sway, 1 + .4 * close, () => {
    const folding = 1 - ease(t, unroll, first - unroll) + k;
    const taut = ease(t, pull, 1.3);
    const pts = chain(c, t, folding, taut, .34 * Math.sin(t - unroll) * (1 - k), reveal);
    opening(c, reveal);
    markers(c, t, m, pts, k, reveal, close, ease(t, arrive - .5, .5));
    rna(c, t, m);
    const highlight = ease(t, end + .65, .8);
    drawn(c, "M409 187C426 253 515 232 532 177", 194, highlight, C.ink, 2.4);
    const name = ease(t, enzyme, .55);
    say(c, tr("口袋", "Pocket"), 470, 130, { size: 24, weight: 650, alpha: highlight * (1 - name) });
    say(c, tr("酶", "Enzyme"), 470, 311, { size: 34, weight: 700, alpha: name });
  });
}
