// The same family as in the previous shot. Only the order in which we
// come across its members changes. Keep the original pair blue throughout.
import { tr } from "../../i18n";
import { brushRandom, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { bead } from "../membrane-art";
import { paint as relatives } from "./relatives";
import { family } from "./relatives-desk";

type Point = [number, number];
const blue = mix(C.membrane, C.ink, .13), grey = mix(C.machine, C.paper, .61);
const third = mix(C.energy, C.ink, .27), slate = mix(C.membrane, C.machine, .6);
const order = [0, 1, 6, 7, 2, 4, 3, 5];
const rows = order.map(i => family[i]);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("caution", zh, en);
  return {
    start: m("caution"), chance: at("也许只是碰巧", "It could be chance"),
    kin: at("这几家", "a few of these families"), root: at("同一个老祖宗", "the same grandparent"),
    inherit: at("一起继承", "inherited both"),
    other: at("两处都", "both spots"), follow: at("跟着第三处", "following a third"),
    third: at("第三处", "a third"),
    many: at("很多很多亲戚", "a great many relatives"), math: at("仔仔细细", "very careful math"),
    tell: at("才分得出", "to tell"), touch: at("哪些真的挨着", "the ones that really touch"),
    false: at("哪些只是看着像", "the ones that only look"),
    next: m("alphafold"),
  };
}
type Plan = ReturnType<typeof plan>;

// Reverse the elbows of relatives' face-to-face chain. Later the same bend
// closes again, pulled back far enough to see five more beads on either end.
function elbow(j: number, bend: number, pitch: number, baseline: number, scale: number): Point {
  const side = j < 3.5 ? -1 : 1;
  let x = lerp(pitch / 2, 50 * scale, bend);
  const folded = scale === 1 ? 430 : 264 + (430 - 264 + 56) * scale;
  // Keep the outside ends in view when the angles are half open.
  let y = lerp(baseline, folded, bend) + 29 * Math.sin(Math.PI * bend);
  for (let i = 0; i < Math.abs(j - 3.5) - .5; i++) {
    const angle = i < 3 ? Math.PI / 2 + (i === 1 ? .78 : -.78) : (5 - i) * .25;
    const length = lerp(pitch, (i < 3 ? 150.4 : 102) * scale, bend);
    x += length * Math.cos(angle * bend);
    y -= length * Math.sin(angle * bend);
  }
  return [480 + side * x, y];
}

function cord(c: Pen, points: Point[], strength: number) {
  const d = new Path2D();
  for (const p of points) d.lineTo(...p);
  line(c, d, mix(C.machine, C.paper, .4), 2.7 + 6 * strength);
  line(c, d, wash(C.paper, .85 * strength), 2.9);
}

function column(c: Pen, x: number, top: number, bottom: number, width: number, ink: string) {
  const d = new Path2D();
  d.roundRect(x - width / 2, top, width, bottom - top, width / 2);
  fill(c, d, wash(ink, .08));
  line(c, d, ink, 2.65);
}

// Positions 2 and 5 look complementary for four rows. Then big meets big
// and small meets small. Keep every earlier example in sight for comparison.
function misses(c: Pen, x: number, y: number, pitch: number, k: number) {
  faded(c, k, () => {
    const right = x + 3 * pitch;
    const strike = new Path2D();
    strike.roundRect(x - 29, y - 24, right - x + 58, 48, 24);
    fill(c, strike, wash(C.selfish, .13));
    const mid = (x + right) / 2;
    line(c, `M${mid - 10} ${y - 10}l20 20m-20 0l20 -20`, C.paper, 10);
    line(c, `M${mid - 10} ${y - 10}l20 20m-20 0l20 -20`, C.selfish, 4.5);
  });
}

function pedigree(c: Pen, t: number, p: Plan) {
  // The voice names the ancestor and the inheritance in opposite orders.
  const source = Math.min(p.root, p.inherit), fork = ease(t, source, .5);
  const y = 284;
  faded(c, 1 - ease(t, p.other, .53), () => {
    say(c, tr("同一个老祖宗", "One ancestor"), 137, y - 69, {
      size: 24, weight: 620, alpha: ease(t, p.root, .45),
    });
    faded(c, fork, () => {
      line(c, `M79 ${y}H176`, C.inkSoft, 4);
      bead(c, 78, y, 30, blue);
      bead(c, 148, y, 13, blue);
    });
    for (let i = -1; i <= 1; i++) {
      const end = y + 72 * i, k = ease(t, source + .2, .63);
      const d = `M176 ${y}C230 ${y} 217 ${end} 279 ${end}`;
      drawn(c, d, 142, k, C.inkSoft, 3.2);
      const flow = ease(t, source + .65, .67);
      if (!flow) continue;
      const band = new Path2D();
      band.roundRect(275, end - 30, 637 * flow, 60, 30);
      fill(c, band, wash(C.energy, .21));
    }
  });
}

function indirect(c: Pen, t: number, p: Plan, x: (j: number) => number) {
  const arrive = ease(t, p.follow, .47), y = 87;
  faded(c, arrive, () => {
    for (const j of [1, 6]) {
      const dx = x(j) - x(4), d = new Path2D();
      d.moveTo(x(4), y + 34);
      d.bezierCurveTo(x(4) + dx * .23, 18, x(j), 18, x(j), y + 34);
      const fraction = ease(t, p.follow, .73);
      drawn(c, d, Math.abs(dx) + 116, fraction, third, 4.8);
      faded(c, ease(fraction, .82, .18), () =>
        line(c, `M${x(j) - 12} ${y + 19}l12 15l12 -15`, third, 4.8));
    }
  });
}

function table(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.start + .15, 1.17);
  const extra = ease(t, p.chance, .67);
  const kin = ease(t, p.kin + .09, 1.02), other = ease(t, p.other + .18, .93);
  const chance = ease(t, p.chance, .45) * (1 - ease(t, p.kin, .67));
  const expand = ease(t, p.many, 1.33);
  const tree = kin * (1 - other);
  const pitch = lerp(108 - 24 * tree, 50, expand);
  const x = (j: number) => 480 + 124 * tree + (j - 3.5) * pitch;
  const top = lerp(lerp(104 - 39 * extra, 68, kin), 174, other);
  const spacing = lerp(lerp(98 - 44 * extra, 72, kin), 84, other);
  const width = 74 - 10 * tree;
  const ancestor = Math.min(p.root, p.inherit);
  const highlight = ease(t, ancestor + .65, .67) * (1 - ease(t, p.other, .45));
  const central = chance + ease(t, p.third, .43);
  const dissolve = 1 - ease(t, p.many + .24, .55);
  faded(c, ease(t, p.start + 1.04, .51) * dissolve, () => {
    const bottom = top + lerp(lerp(294, 378, extra), lerp(360, 252, ease(t, p.other, .57)), kin);
    for (const j of [1, 6]) column(c, x(j), top - width / 2, bottom + width / 2, width, blue);
    faded(c, central, () => column(c, x(4), top - width / 2, bottom + width / 2, width, third));
  });
  if (tree) pedigree(c, t, p);
  faded(c, dissolve, () => indirect(c, t, p, x));

  // Three rows inherited the very same large/small pair. Set the others
  // back, so the one branch that gave rise to all three is easy to trace.
  rows.forEach((row, i) => {
    const inherited = i === 2 || i === 4 || i === 5;
    const omit = ease(t, p.kin, .47);
    const keep = i === 7 ? 1 - omit : i === 3 ? 1 - omit * (1 - ease(t, p.other + .38, .43)) : 1;
    const show = i === 0 ? 1 : i < 4 ? ease(t, p.start + .97 + i * .062, .48) :
      ease(t, p.chance + .23 + (i - 4) * .086, .46) * (1 - ease(t, p.other, .46));
    const r0 = top + (i - (i >= 4 ? tree : 0)) * spacing;
    const y = lerp(Math.min(r0, 451), 206 + i * 44, expand);
    const on = keep * show * (inherited ? 1 : 1 - .78 * highlight) * (i ? 1 - ease(t, p.many + .79, .54) : 1);
    faded(c, on, () => {
      const points = Array.from(row, (_, j): Point => {
        if (!i && open < 1) return elbow(j, 1 - open, 108, y, 1);
        return [x(j), y];
      });
      const lift = 1 - open;
      faded(c, .55 + .45 * Math.max(lift, expand), () => cord(c, points, lift + .4 * expand));
      if (i >= 4) misses(c, x(1), y, pitch, ease(t, p.chance + .28 + (i - 4) * .066, .39) * (1 - ease(t, p.kin, .49)));
      for (const [j, pos] of points.entries()) {
        const picked = j === 1 || j === 6;
        const r = lerp(lerp(28 - 8 * extra + 4 * kin + 4 * other, 48 + (picked ? 24 : 0), lift), 21, expand)
          * (row[j] === "1" ? 1 : 31 / 72);
        bead(c, ...pos, r, picked ? blue : grey);
        if (j === 4) faded(c, central * dissolve, () => bead(c, ...pos, r, third));
      }
    });
  });
}

// The arms beyond the eight positions are the ones in the next shot.
// Use a schematic alignment with independent variations elsewhere and
// complementary sizes at its three candidate contacts.
const contacts = [[0, 7, C.ok], [6, 11, blue], [10, 17, slate]] as const;
const alternatives = [[6, 9], [9, 11], [1, 4], [12, 16]] as const;
const sequence = "00101" + rows[0] + "10101";
const left = (j: number) => 55 + j * 50;
const depth = 212;
function relativesPlate(c: Pen) {
  const random = brushRandom(327);
  for (let i = 0; i < depth; i++) {
    const row = Array.from(sequence, () => random() < .5);
    for (const [a, b] of contacts) row[b] = !row[a];
    c.fillStyle = wash(C.inkSoft, .12);
    c.fillRect(54, i, 852, .78);
    row.forEach((large, j) => {
      const w = large ? 37 : 15;
      c.fillStyle = wash(C.machine, large ? .67 : .37);
      c.fillRect(left(j) - w / 2, i, w, .9);
    });
  }
}

// As the evidence accumulates the false arches dissolve. Follow the
// remaining pairs back to the stretched chain before it bends again.
function many(c: Pen, t: number, p: Plan) {
  const progress = ease(t, p.many, 1.33);
  const extend = ease(t, p.many + .93, .59);
  const more = ease(t, p.many + .12, Math.max(1.88, p.math - p.many + .11));
  const read = ease(t, p.math, Math.max(1, p.tell - p.math));
  const select = ease(t, p.tell, .78), wrong = ease(t, p.false, .64);
  const fold = ease(t, p.next - 1.51, 1.51);
  const zoom = .606;
  const points = Array.from(sequence, (_, j): Point => {
    if (progress === 1) return elbow(j - 5, fold, 50, 206, zoom);
    const offset = Math.min(3.5, Math.abs(j - 8.5)) * 58 * (1 - progress);
    return [left(j) + Math.sign(j - 8.5) * offset, lerp(174, 206, progress)];
  });
  faded(c, 1 - ease(t, p.next - 1.72, .51), () => {
    const high = depth * more;
    if (high > 0) {
      const image = cached("many relatives", () => plate(W, depth, relativesPlate));
      const k = image.height / depth;
      c.drawImage(image, 0, image.height - high * k, image.width, high * k, 0, 483 - high * 1.1, W, high * 1.1);
    }
    for (const [a, b, ink] of contacts) {
      for (const j of [a, b]) {
        const band = new Path2D();
        band.roundRect(left(j) - 22, 237, 44, 251 * select, 14);
        fill(c, band, wash(ink, .26));
      }
    }
    if (read > 0 && read < 1) {
      const y = 251 + read * 226;
      line(c, `M34 ${y}H926`, wash(C.energy, .43), 12);
      line(c, `M34 ${y}H926`, third, 2);
    }
    for (const [a, b] of alternatives) {
      faded(c, .76 * (1 - wrong), () => {
        c.setLineDash([6, 7]);
        line(c, `M${left(a)} 206q${25 * (b - a)} -${34 * (b - a)} ${50 * (b - a)} 0`, wash(C.inkSoft, read), 3.3);
      });
    }
  });
  if (!extend) return;
  // Pull back just enough for the two ends to stay inside the frame as
  // the central links turn. At the join the next shot continues this fold.
  c.save();
  c.translate(480, 264);
  const pull = 1 - .11 * Math.sin(Math.PI * fold);
  c.scale(pull, pull);
  c.translate(-480, -264);
  faded(c, 1 - ease(fold, 0, .68), () => {
    contacts.forEach(([a, b, ink], i) => {
      const [x, y] = points[a], [u, v] = points[b], crest = i === 1 ? 58 : 5;
      const d = `M${x} ${y}C${x} ${crest} ${u} ${crest} ${u} ${v}`;
      faded(c, read, () => {
        c.setLineDash([6, 7]);
        line(c, d, wash(C.inkSoft, .68), 3.3);
      });
      const stroke = ease(t, p.touch + i * .14, .76);
      drawn(c, d, 730, stroke, C.paper, 13);
      drawn(c, d, 730, stroke, ink, 6);
    });
  });
  faded(c, extend, () => {
    if (progress < 1) {
      cord(c, points.slice(0, 6), .4);
      cord(c, points.slice(12), .4);
    } else cord(c, points, .4);
    points.forEach((pos, j) => {
      if (progress < 1 && j >= 5 && j <= 12) return;
      const active = j === 6 || j === 11;
      const big = sequence[j] === "1";
      const folded = active ? (big ? 72 : 31) : (big ? 48 : 21);
      const r = lerp(big ? 21 : 9, zoom * folded, fold);
      bead(c, ...pos, r, active ? blue : grey);
      const contact = contacts.find(([a, b]) => j === a || j === b);
      if (contact && !active) faded(c, select * (1 - fold), () => bead(c, ...pos, r, contact[2]));
    });
  });
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.start + .15 || t >= p.next) return relatives(c, t, m);
  c.drawImage(ground(), 0, 0, W, H);
  if (t < p.many + 1.33) table(c, t, p);
  if (t > p.many) many(c, t, p);
}
