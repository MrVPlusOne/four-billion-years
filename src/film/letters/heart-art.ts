// Coordinates of the two seats in the shared ribosome. The slip passes at
// y = 0. Stay on the same bond as we go from an intact machine to its centre.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { original, complement } from "../../sims/ribosome-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { aminoAcid, chain, machine, porter, ribosome } from "../molecules";
import { ribbon, type Point } from "../molecules-art";

const site = -44, radius = 6.35;
const soot = mix(C.machine, C.ink, .71);
const edge = mix(C.energy, C.proton, .62);

// The same neutral section in the dark and in the light. Only after the
// answer can we follow the long strands that line its cavity.
const wall = new Path2D("M-45-12C-53-58-32-69-12-69Q1-80 22-65C41-66 48-43 44-14Q40-6 27-10Q0-6-30-10Q-43-8-45-12Z");
export function section(c: Pen) {
  c.drawImage(cached("vault", () => plate(870, 640, p => {
    p.scale(8.7, 8.7);
    p.translate(50, 78);
    fill(p, wall, soot);
    p.clip(wall);
    bloom(p, -24, -50, 27, 37, C.machine, .6, 24);
    bloom(p, 25, -19, 27, 21, C.water, .31, 33);
    bloom(p, 9, -44, 36, 29, C.ink, .91, 27);
    bloom(p, -4, -40, 21, 12, C.machine, .18, 145);
    grain(p, wall, .41);
    line(p, wall, wash(C.ink, .67), 1.2);
  })), -50, -78, 100, 640 / 8.7);
}

// A cut through the folds, leaving a passage up to the exit tunnel.
// The tighter hairpin dips right down to the two reacting ends.
const rim = [
  "M-39-16C-42-24-34-35-39-45S-27-64-23-58C-17-49-36-53-36-39S-21-26-29-13",
  "M-36-16Q-31-14-33-29C-42-56-19-49-23-59S-5-66-8-59",
  "M-7-57C1-56-3-72 10-69C25-65 8-49 21-49S17-64 30-60C42-58 40-39 36-32S42-23 38-15",
  "M29-59C24-53 37-45 32-36S42-20 36-14",
];
export const cradle = "M-28-42C-25-34-16-32-18-41C-21-50-26-58-19-63S-5-61-4-54C-3-47 5-48 6-54S14-65 19-57C24-49 15-44 18-37C20-32 29-40 26-46";

export function folds(c: Pen, t: number, light: number) {
  faded(c, light, () => {
    for (const [i, d] of rim.entries()) {
      faded(c, .41, () => ribbon(c, d, i % 2 ? 3.4 : 4.6, true));
    }
    faded(c, .51, () => ribbon(c, "M-38-33C-32-24-28-21-31-17S-42-19-37-24M35-32C29-25 26-15 32-19S35-26 31-33", 2.5));
    // A broader strand in the plane of the reaction. The small patch
    // of protein on the right sits on the outside of this fold.
    c.save();
    c.translate(.18 * Math.sin(t), .22 * Math.sin(t * 1.4));
    line(c, cradle, soot, 5.8);
    ribbon(c, cradle, 4.4, true);
    c.restore();
    for (const [x, y, size, angle] of [[-41,-28,18,-1],[-32,-56,19,-.6],[-19,-68,12,-.6],[16,-69,13,.4],[28,-45,17,1],[38,-21,14,1.8]]) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      machine(c, 0, 0, size, { shape: "round", ink: mix(C.machine, C.membrane, .34), t: t * .4 });
      c.restore();
    }
  });
}

export function anticodon(seq: string, index: number) {
  return Array.from(seq.slice(3 * index, 3 * index + 3), base => complement[base]).join("");
}

/** Met-Ala passes from the left porter to Tyr on the right, as in the interactive section. */
export function handover(c: Pen, t: number, approach: number, joined: number, light: number, cut = 1, open = 0) {
  ribosome(c, 0, 0, 100, {
    seq: original, codon: 1, t, cut, open,
    inside: (p, { seats, pitch }) => {
      p.translate(0, -19 * open);
      section(p);
      folds(p, t, light);
      const gap = lerp(12.1, 7.8, approach);
      const a: Point = [-gap, site - 1.7 * joined + .18 * Math.sin(3 * t)];
      const b: Point = [gap, site + .5 * joined + .19 * Math.cos(2.8 * t)];
      const tip: Point = [a[0] - 5.3 * joined, a[1] + 10 * joined];
      const met: Point = [a[0] - 4.4, a[1] - 12.7];
      // Both feet remain on their codons until the map of the isolated half.
      faded(p, 1 - open, () => {
        porter(p, ...seats[0], pitch, { t, anticodon: anticodon(original, 1), tip });
        porter(p, ...seats[1], pitch, { t, anticodon: anticodon(original, 2), tip: b, right: true });
      });
      faded(p, (1 - light) * .72, () => fill(p, wall, C.ink));
      const bond = new Path2D();
      bond.moveTo(...a);
      bond.lineTo(...b);
      drawn(p, bond, 16, joined, C.paper, 3.3);
      drawn(p, bond, 16, joined, C.ok, 2);
      chain(p, [met, a], radius, { seq: "MA" });
      aminoAcid(p, ...b, radius, { kind: "Y" });
    },
  });
}

function pointer(c: Pen, name: string, x: number, y: number, tx: number, ty: number, alpha: number, size = 26) {
  faded(c, alpha, () => {
    const side = Math.sign(tx - x);
    const path = `M${x + 9 * side} ${y}h${23 * side}L${tx} ${ty}`;
    line(c, path, C.paper, 6);
    line(c, path, C.ink, 2);
    dot(c, tx, ty, 5, C.paper);
    dot(c, tx, ty, 3, C.ink);
    say(c, name, x, y, { align: side > 0 ? "right" : "left", size, weight: 650 });
  });
}

export function inside(c: Pen, t: number, m: Moments) {
  const start = m("heart"), enter = m("heart", "凑到最近", "Go in as close");
  const meet = m("heart", "两颗珠子", "two beads meet"), join = m("heart", "接到一起", "get joined");
  const cell = m("heart", "细胞里", "In a cell"), ask = m("heart", "负责接珠子的这个地方", "This spot, where");
  const answer = m("rnaheart"), slip = m("rnaheart", "跟纸条", "the slip"), carrier = m("rnaheart", "跟搬运工", "the porters");
  const parts = m("rnaheart", "二〇〇〇年", "In the year"), year = m("rnaheart", "二〇〇〇年", "year two thousand");
  const see = m("rnaheart", "有人把这台", "researchers finally"), around = m("rnaheart", "紧挨着", "All around");
  const all = m("rnaheart", "全是 RNA", "nothing but RNA"), nearest = m("rnaheart", "最近的", "Even the nearest");
  const reach = m("rnaheart", "都够不着", "can't reach"), odd = m("rnaheart", "这就怪了", "How odd");
  const builds = m("rnaheart", "造蛋白质的机器", "This machine builds"), centre = m("rnaheart", "心脏居然", "at its heart");

  // In English the year comes as soon as the two halves part.
  const zoom = through(t, [start, 4.3], [enter, 5.1], [meet + .25, 10.8], [cell, 12],
    [ask - .15, 14.3], [answer + .24, 14.3], [carrier + .1, 4.55], [parts, 4.55],
    [parts + 1.3, 3.55], [see, 3.55], [around + .25, 11.6], [all + .7, 11.6],
    [nearest + .5, 9.8], [odd, 9.8], [builds + .9, 4.3]);
  const split = ease(t, parts, 1.28) * (1 - ease(t, odd, 1.5));
  const side = during(t, all + .7, builds + .9, 1.6);
  const wide = ease(t, answer + .24, carrier - .14 - answer) * (1 - ease(t, see, around - see));
  const cx = 12 * side, cy = site - 19 * split + 18 * (1 - ease(t, enter, 1.55)
    + wide + ease(t, odd, 1.7)) + 16 * split * wide;
  const x = W / 2 - cx * zoom, y = H / 2 + (site - 19 * split - cy) * zoom;
  const light = ease(t, answer, .78);
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, cx, cy, zoom, () => handover(c, t, ease(t, meet, Math.min(1.35, join - meet)), ease(t, join, .56),
    light, ease(t, start + .86, 1), split));

  // The ring stays with the bond even while the camera changes scale.
  const circle = Math.max(13, 3.25 * zoom);
  faded(c, ease(t, join + .25) * (1 - .73 * during(t, answer, around)), () => {
    const spot = new Path2D();
    spot.arc(x, y, circle, 0, 2 * Math.PI);
    line(c, spot, C.paper, 6);
    line(c, spot, edge, 3.4);
  });
  pointer(c, "RNA", 747, 71, x + 7.5 * zoom, y - 12.5 * zoom, during(t, answer + .25, parts + .3), 37);
  pointer(c, "RNA", 181, 425, x - 46.3 * zoom, y + (47.5 + 19 * split) * zoom, during(t, Math.max(slip, carrier - .31), parts + .52), 30);
  pointer(c, "RNA", 798, 295, x + 19 * zoom, y + 18 * zoom, during(t, carrier, parts + .52), 30);
  say(c, "2000", 132, 83, { size: 54, weight: 700, alpha: during(t, year, around - 1) });
  pointer(c, tr("大", "Large"), 759, 159, x + 40 * zoom, y + 2 * zoom, during(t, parts + .62, see + 1.23));
  pointer(c, tr("小", "Small"), 759, 429, x + 25 * zoom, y + (59 + 32 * split) * zoom, during(t, parts + .62, see + 1.12));
  pointer(c, "RNA", 148, 425, x - 18 * zoom, y + 5.3 * zoom, during(t, all, odd), 36);
  pointer(c, "RNA", 747, 71, x + 7.5 * zoom, y - 12.5 * zoom, ease(t, centre), 36);
  pointer(c, tr("蛋白质", "Protein"), 816, 142, x + 30 * zoom, y - zoom, during(t, nearest, builds + 1.6));

  // Compare the distance in this section, without pretending the drawing
  // measures a particular interatomic distance.
  faded(c, during(t, Math.min(reach, nearest + .57), odd + .52), () => {
    const a = x, b = x + 25 * zoom, right = lerp(a, b, ease(t, Math.min(reach, nearest + .57), .52));
    const bracket = `M${a} ${y + circle + 6}V${y + 127}m0-12H${right}m0 12V${y + 5 * zoom}`;
    line(c, bracket, C.paper, 7);
    line(c, bracket, C.ink, 2.5);
  });
}
