// A viral gene in the placental barrier. First meet the cells it joins,
// then follow the protein back to the surface of a virus.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { virus } from "../cells";
import type { Moments } from "../film";
import { C, drawn, ease, faded, ground, lerp, mix, ring, say } from "../kit";
import { dna } from "../molecules";
import { fieldMouse } from "./testtubes-rack";
import { inWomb } from "./placenta-art";
import { blood, entry, inks, layer, syncytin } from "./placenta-cells";
import { again, fossils, kept, geneLetters } from "./placenta-inheritance";

function beats(m: Moments) {
  const p = (zh: string, en: string) => m("placenta", zh, en);
  return {
    start: m("placenta"), few: p("有几个", "they left behind"),
    womb: p("你还在妈妈肚子里", "Before you were born"),
    placenta: p("胎盘上", "in the placenta"), thin: p("有薄薄的一层", "a thin layer"),
    child: p("把你的血", "your blood"), mother: p("和妈妈的血", "your mother's"),
    cells: p("那里的细胞", "The cells in it"), merge: p("一个一个", "had melted"),
    sheet: p("连成了一整片", "into one unbroken sheet"),
    gene: p("帮它们融合", "And the gene"), viral: p("就来自病毒", "came from a virus"),
    old: p("病毒本来用它", "The virus had used it"), bind: p("把自己和细胞", "to join its skin"),
    enter: p("好钻进去", "and get inside"),
    mouse: p("在老鼠身上", "Take one such gene"), remove: p("去掉一个这样的基因", "away from mice"),
    enemy: p("从前的敌人", "An old enemy"), ours: p("成了自己人", "now one of us"),
    again: m("again"), kept: m("kept"),
  };
}
type Beats = ReturnType<typeof beats>;

const caption = { size: 30, weight: 630 };

function fusion(c: Pen, t: number, b: Beats) {
  // In English there is very little space between “mother’s” and
  // “the cells”. Give the two names time to register together.
  const close = Math.max(b.cells, b.mother + 1.84);
  const cells = ease(t, close, .54);
  const start = Math.max(b.merge, close + .54), length = Math.max(1.36, b.sheet - start + .25);
  const together = [0, 1, 2].map(i => ease(t, start + length * .28 * i, length * .44));
  const gene = ease(t, b.gene, 1.12);
  const show = ease(t, b.viral);
  if (cells < 1) {
    blood(c, t, ease(t, b.child, .39), ease(t, b.mother, .39), 1 - cells);
    layer(c, 480, 255, 1140, t, [1, 1, 1, 1, 1, 1, 1]);
    faded(c, 1 - cells, () => {
      const measure = "M393 174h-19v121h18M374 215h18";
      line(c, measure, C.paper, 8);
      line(c, measure, C.ink, 3);
      say(c, tr("薄层", "Thin layer"), 410, 174, { align: "left", size: 24, weight: 610 });
    });
  }
  faded(c, cells, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    const y = 261 + gene * 105;
    layer(c, 480, y, 898, t, together, C.ok, 1);
    say(c, tr("胎盘细胞", "Placental cells"), 480, 104, { ...caption, alpha: 1 - ease(gene, 0, .24) });
    faded(c, ease(gene, .24, .76), () => {
      const center = 480 + show * 12;
      const edge = y - 68;
      syncytin(c, center, edge, 130, t);
      dna(c, [[center - 155, 116], [center + 155, 116]], { seq: geneLetters, strands: [C.ok, C.ok], t });
      say(c, tr("合胞素基因", "Syncytin gene"), center, 45, { ...caption, color: mix(C.ok, C.ink, .35) });
      say(c, tr("合胞素", "Syncytin"), center + 58, 235, { ...caption, align: "left" });
      faded(c, show, () => {
        virus(c, 177, 188, 166, { t });
        say(c, tr("病毒", "Virus"), 177, 52, caption);
        const d = "M281 236Q355 285 450 240";
        drawn(c, d, 201, show, C.ok, 2.7);
        dot(c, 281, 236, 4.2, C.ok);
        dot(c, 450, 240, 4.2 * show, C.ok);
      });
    });
  });
}

function mouse(c: Pen, t: number, b: Beats) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const mark = ease(t, b.mouse + .24, .53);
  const cut = ease(t, Math.max(b.remove, b.mouse + .94), .6);
  const ink = inks[1];
  say(c, tr("小鼠胎盘", "Mouse placenta"), 480, 56, caption);
  for (const side of [-1, 1]) {
    const x = 480 + side * 221, remove = side === 1 ? cut : 0;
    fieldMouse(c, t, x, 124, 136, side === -1);
    dna(c, [[x - 191, 221], [x - 82, 221]], { seq: "ACGGT", twist: 1, t });
    dna(c, [[x + 82, 221], [x + 191, 221]], { seq: "CGTGG", twist: 1, t });
    dna(c, [[x - 82, 221], [x + 82, 221]], { seq: "ATGCTGCCT", strands: [ink, ink], alpha: 1 - remove, t });
    if (side > 0) {
      ring(c, x, 221, 88, 40, mark * (1 - cut));
      faded(c, cut, () => { c.setLineDash([5, 7]); line(c, "M618 221H784", C.inkSoft, 2); });
    }
    layer(c, x, 336, 405, t, [1 - remove, 1 - remove, 1 - remove], ink);
    say(c, side < 0 ? tr("融合", "Fusion") : tr("没有融合", "No fusion"), x, 437, { ...caption, alpha: cut });
  }
}

// The round envelope gives way to the curve of the womb.
function oneOfUs(c: Pen, t: number, b: Beats) {
  const k = ease(t, b.ours, .86);
  if (k < 1) {
    c.drawImage(ground(), 0, 0, 960, 540);
    virus(c, 480, 261, 334, { t, cut: .7 });
  }
  faded(c, k, () => inWomb(c, t, 0, 0));
}

export function paint(c: Pen, t: number, m: Moments) {
  const b = beats(m);
  c.save();
  c.lineCap = c.lineJoin = "round";
  const womb = ease(t, b.womb, .66);
  if (womb < 1) fossils(c, t - b.start, 0, ease(t, b.few, .42), ease(t, b.start, Math.min(2.3, b.few - b.start)));
  const focus = Math.min(b.placenta, b.thin), zoom = ease(t, focus, 1.95);
  const inside = ease(t, Math.max(b.child - .32, focus + 1.46, b.placenta + 1.56), .56);
  if (inside < 1) faded(c, womb, () => inWomb(c, t, zoom, ease(t, b.placenta, .44)));
  const showVirus = ease(t, b.old, .66);
  if (showVirus < 1) faded(c, inside, () => fusion(c, t, b));
  const test = ease(t, b.mouse, .46);
  if (test < 1) faded(c, showVirus, () => {
    const fuse = lerp(b.bind, b.enter, .32);
    entry(c, t, ease(t, b.old + .28, fuse - b.old - .28), ease(t, fuse, b.enter - fuse), ease(t, b.enter - .18, .71));
  });
  const back = ease(t, Math.max(b.enemy, b.remove + 3.6, b.mouse + 4.54), .49);
  if (back < 1) faded(c, test, () => mouse(c, t, b));
  const family = ease(t, b.again, .83);
  if (family < 1) faded(c, back, () => oneOfUs(c, t, b));
  const past = ease(t, b.kept, .9);
  if (past < 1) faded(c, family, () => again(c, t, m));
  faded(c, past, () => kept(c, t, m));
  c.restore();
}
