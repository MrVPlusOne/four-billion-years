// Follow one blueprint. A brass reader drives the assembly arm.
// The punch above it has no such linkage: each hole simply begets a hole.
import { tr } from "../../i18n";
import { bloom, brushRandom, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { membrane } from "../membrane";
import { chain, dna, ribosome } from "../molecules";
import { blue, carriage, press, tape, track } from "./factory-art";

function times(m: Moments) {
  const f = (zh: string, en: string) => m("factory", zh, en);
  const b = (zh: string, en: string) => m("twice", zh, en);
  const copy = b("照着抄", "You just copy it"), later = b("五年以后", "five more years");
  const receive = Math.max(copy + 2.09, later + 1.62);
  return {
    start: m("factory"), stop: f("也有活不动的一天", "keep going forever"),
    generation: f("得有下一代", "There has to be"), year: f("一九四八年", "nineteen forty-eight"),
    name: f("冯·诺依曼", "John von Neumann"), puzzle: f("怎么造一台机器", "How do you build"),
    another: f("让它能造出", "that can build another"), give: f("给它一张图纸", "Give it a blueprint"),
    build: f("它会照着造", "and it can follow"), child: f("可它造出来的", "But the one it builds"),
    needs: f("也得有图纸", "needs a blueprint"), ends: f("不然", "Or it all ends"),
    answer: m("twice"), same: b("同一张图纸", "the same blueprint"), twice: b("用两回", "twice."),
    once: b("一回，读懂它", "Once,"), make: b("照着造", "build what it says"),
    second: b("一回，不用懂", "And the second time"),
    copy, receive,
    helix: b("DNA 是一条", "DNA is a"), cells: b("原来细胞", "And it turned out"),
    billions: b("几十亿年来", "cells had been"), end: m.end("twice"),
  };
}
type Plan = ReturnType<typeof times>;

const original = 235, child = 707;
const { cos, sin, PI } = Math;

export function paint(c: Pen, t: number, m: Moments) {
  const p = times(m);
  const water = ease(t, Math.max(p.helix, p.receive + .8), .54);
  c.drawImage(ground(), 0, 0, W, H);
  if (water < 1) workshop(c, t, p);
  faded(c, water, () => cell(c, t, p));
}

function bench() {
  return cached("bench", () => plate(W, 116, q => {
    q.translate(0, -424);
    const grainLine = mix(C.energy, C.ink, .57), random = brushRandom(1948);
    const board = new Path2D("M-5 426Q230 424 601 426L963 425V541H-5Z");
    q.clip(board);
    bloom(q, 331, 459, 728, 105, C.energy, .17, 82);
    bloom(q, 196, 475, 446, 65, grainLine, .19, 103);
    bloom(q, 839, 501, 344, 103, C.energy, .16, 47);
    line(q, board, wash(grainLine, .46), 2);
    for (let j = 0; j < 144; j++) {
      const x = -170 + random() * 1120, h = random() * 117 + 426, w = 16 + 187 * random();
      line(q, `M${x} ${h}q${w * .44} ${6 * random() - 3} ${w} ${random() * 4 - 2}`,
        wash(grainLine, .08 + random() * .22), .44 + random() * .73);
    }
    line(q, "M0 493Q265 494 520 492T960 493M0 498Q438 495 960 498", wash(grainLine, .54), 1.5);
    grain(q, board, .46);
  }));
}

function advance(t: number, from: number, to: number) {
  return clamp((t - from) / (to - from));
}

function stroke(t: number, from: number, to: number) {
  return .5 - .5 * cos(PI * advance(t, from, to));
}

function workshop(c: Pen, t: number, p: Plan) {
  // Let the running gear coast to a stop. The question opens the view
  // to the bench on the right, with no hint yet of the paper.
  const pull = stroke(t, p.stop, p.year + .22);
  const room = ease(t, p.puzzle, p.another - p.puzzle + .96);
  const tray = room * (1 - ease(t, p.second + .91, 1.34));
  const z = lerp(lerp(2.36, 1.29, pull), 1, room) - .25 * tray;
  const cx = lerp(lerp(original + 35, original + 126, pull), 480, room);
  const cy = lerp(315, 270, room) + 73 * tray;
  camera(c, cx, cy, z, () => assemble(c, t, p));
  inscriptions(c, t, p, tray);
}

function assemble(c: Pen, t: number, p: Plan) {
  const replay = ease(t, p.answer, .51);
  // Allow the arm to finish its return after the reader stops.
  const build = Math.max(0, t - p.build) / Math.max(p.needs - p.build, 3.1);
  const rebuild = Math.max(0, t - p.once) / Math.max(p.second + .92 - p.once, 3.13);
  const built = replay === 1 ? rebuild : build;
  const first = clamp(build), next = clamp(rebuild);
  const age = Math.min(t, p.stop) - p.start;
  const turn = .55 * age + .54 * stroke(t, p.stop, p.generation + .12)
    + .084 * Math.max(t - p.year, 0) + 1.54 * (first + next);
  const alpha = ease(t, p.another, .82) * (1 - replay + ease(t, p.once - .64, .62));
  c.drawImage(bench(), -187, 424, W + 374, 116);
  c.drawImage(bench(), -187, 495, W + 374, 288);
  line(c, "M337 667H1164", wash(C.inkSoft, .69), 2.4);
  for (const x of [original, child]) {
    const parent = x === original;
    faded(c, parent ? 1 : alpha, () => {
      c.translate(x, 315);
      line(c, "M-161 146H164", wash(C.inkSoft, .63), 1.6);
      press(c, parent ? turn : .81 * Math.max(0, t - p.receive), parent ? undefined : built);
    });
  }
  feed(c, t, p, first * (1 - replay) + next * (1 - ease(t, p.second, .44)));
}

function feed(c: Pen, t: number, p: Plan, read: number) {
  const load = ease(t, p.give, Math.min(1, p.build - p.give));
  const print = advance(t, p.copy, p.receive - 1.17);
  const punch = during(t, p.second + .17, p.receive - .87, .28);
  const insert = ease(t, p.second + .38, Math.min(1.13, p.copy - p.second - .38));
  const active = during(t, p.build, p.needs + .36) + during(t, p.once, p.second + .28);
  const deliver = stroke(t, p.receive - 1.09, p.receive);
  faded(c, load, () => {
    c.translate(original, 315);
    // The same strip slides out of the reader and under the copier
    // between the machines. Only the freshly punched strip changes hands.
    const copier = (child - original) / 2;
    tape(c, copier * insert * (1 - deliver), track - 79 * (1 - load));
    faded(c, 1 - punch, () => carriage(c, read, active));
    faded(c, ease(t, p.second + .23, .51), () => {
      const dx = copier * (1 + deliver);
      const y = track - 85 * (1 - deliver ** 4);
      tape(c, dx, y, print);
      faded(c, punch, () => {
        c.translate(copier, 0);
        carriage(c, 0, 0, print, 1);
      });
      faded(c, during(t, p.receive - 1.38, p.receive + .38, .32), () => {
        line(c, `M${dx}-344V${y - 38}`, C.inkSoft, 13);
        line(c, `M${dx}-344V${y - 38}`, C.energy, 7);
        line(c, `M${dx - 14} ${y - 33}h28`, C.ink, 12);
      });
    });
    faded(c, ease(t, p.receive, .36), () => {
      c.translate(child - original, 0);
      carriage(c, 0, 0);
    });
  });
}

function inscriptions(c: Pen, t: number, p: Plan, tray: number) {
  const z = 1 - .25 * tray;
  const left = 480 + z * (original - 480), right = 480 + z * (child - 480);
  const row = 270 + z * (145 - 270 - 73 * tray);
  const cut = ease(t, p.receive - .24, .35);
  const date = during(t, p.year, p.puzzle + .3, .56);
  say(c, "1948", 750, 208, { size: 64, weight: 650, alpha: date });
  say(c, tr("冯·诺依曼", "John von Neumann"), 750, 276,
    { size: 30, weight: 600, alpha: date * ease(t, p.name) });
  faded(c, 1 - cut, () => {
    const label = { size: 30, color: blue, weight: 660 };
    say(c, tr("图纸", "Blueprint"), left, 59, { ...label, alpha: during(t, p.give + .68, p.second) });
    const empty = during(t, p.needs, p.answer + .26, .42);
    faded(c, empty, () => {
      c.translate(right, row);
      c.save();
      c.scale(z, z);
      c.setLineDash([7, 6]);
      line(c, "M-144-35h288v70h-288Z", C.dead, 2.6);
      c.restore();
      say(c, tr("没有图纸", "No blueprint"), 0, 0, { ...label, color: C.ink });
      c.scale(z, z);
      c.rotate(.08);
      ring(c, 0, 0, 119, 28, ease(t, p.ends, .84), mix(C.selfish, C.ink, .18));
    });
    say(c, tr("用两回", "Twice"), 480, 88, { ...label, alpha: during(t, p.twice, p.second + .15) });
    say(c, tr("照着造", "Build"), right, 59, { ...label, color: C.ink, alpha: during(t, p.make, p.copy) });
    say(c, tr("照着抄", "Copy"), left, 59, { ...label, alpha: ease(t, p.copy, .31) });
  });
}

const seq = "ATGGCTTATGGACAAGTGTAA";
function cell(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const open = ease(t, p.cells + .08, 1.17);
  for (const side of [-1, 1]) membrane(c, {
    t, thick: 34, x0: -18, x1: W + 18,
    along: x => {
      const u = (x - 480) / 480;
      return { x, y: 270 + side * (275 - 39 * u * u), nx: u * .16, ny: side };
    },
  });
  const width = lerp(824, 328, open), x = lerp(480, 207, open);
  dna(c, [[x - width / 2, 252], [x + width / 2, 252]], { t: t - p.helix, seq, twist: 1 });
  say(c, "DNA", x, lerp(106, 179, open), { weight: 680, size: 33 });
  const copy = ease(t, p.cells + .65, .62), read = ease(t, p.billions + .19, .64);
  const style = { size: 30, weight: 660 };
  faded(c, copy, () => {
    arrow(c, 396, 226, 531, 134, blue, 2.4);
    say(c, tr("照着抄", "Copy"), 444, 139, { ...style, color: blue });
    const split = ease(t, p.cells + 1, .76);
    for (const side of [-1, 1]) {
      const h = 139 + side * 49 * split;
      dna(c, [[563, h], [900, h]], { seq, t: t - p.helix, twist: 1,
        strands: side < 0 ? ["old", "new"] : ["new", "old"] });
    }
  });
  faded(c, read, () => {
    arrow(c, 396, 281, 531, 376, C.ink, 2.4);
    say(c, tr("照着造", "Build"), 447, 376, style);
    const k = stroke(t, p.billions + .19, p.end - .68);
    const codon = 1 + 3 * k;
    const x = 660 + 121 * k;
    ribosome(c, x, 411, 167, {
      t, codon, seq: seq.replaceAll("T", "U"),
      inside(c, { tunnel }) {
        // The first bead stays at the free end. The next one enters
        // behind the lip so that the visible chain grows continuously.
        const [tx, ty] = tunnel(1);
        const count = Math.ceil(codon) + 1;
        chain(c, u => {
          const i = codon - (count - 1) * u;
          return [tx + 32 * Math.max(0, i - .52), ty + 7 - 30 * Math.min(1, i) - 10 * sin(i * 1.53)];
        }, 16, { t, seq: "MAYGQ".slice(0, count) });
      },
    });
  });
}
