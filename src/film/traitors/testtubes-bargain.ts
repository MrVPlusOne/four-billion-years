// The same stretch of DNA on both sides. Weigh its two effects
// by how many members of the original cohort ever experience them.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, ease, faded, lerp, mix, say, through } from "../kit";
import { dna } from "../molecules";
import { fieldMouse, lives } from "./testtubes-rack";

const green = mix(C.ok, C.ink, .38), red = mix(C.selfish, C.ink, .29);
const brass = mix(C.energy, C.ink, .41), iron = mix(C.machine, C.ink, .53);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("bargain", zh, en);
  return {
    gene: a("假如有一个基因", "Suppose there's a gene"),
    early: a("年轻的时候", "when you're young"), litter: a("多生一窝", "one more litter"),
    flip: a("老了，却会", "but makes you ill"),
    late: a("老了，却会", "when you're old"), ill: a("让你生病", "makes you ill"),
    no: a("没有", "It doesn't"),
    many: a("年轻时的好处", "Nearly everyone"), few: a("老了的坏处", "Only the few"),
    kept: a("不但留得下来", "doesn't just survive"), spread: a("还会越来越多", "It spreads"),
  };
}
type Plan = ReturnType<typeof plan>;
const sequence = "TCGTCAATCGATTCAG";

// An equal-arm balance with two upright pans and a pointer.
function balance(c: Pen, tilt: number) {
  const foot = "M393 480V470L443 460Q464 457 470 412L480 384L490 412Q496 457 517 460L567 470V480Z";
  fill(c, foot, iron); line(c, foot, C.ink, 2);
  line(c, "M402 474H558M444 461H516", C.energy, 3);
  fill(c, "M446 467Q465 459 472 429L473 452L462 467Z", C.machine);
  const arc = "M428 269Q480 247 532 269L526 288Q480 269 434 288Z";
  fill(c, arc, mix(C.energy, C.paper, .67)); line(c, arc, brass, 1.75);
  for (let i = -8; i <= 8; i++) {
    const x = 480 + i * 5.7, y = 260 + .146 * i * i;
    line(c, `M${x} ${y}l${-i * .51} ${i % 4 ? 7 : 14}`, iron, i ? 1 : 2);
  }
  c.save(); c.translate(480, 412); c.rotate(-tilt);
  const beam = "M-238 -7Q-68 -8 -16 -17L0 -22L16 -17Q68 -8 238 -7V7L0 14L-238 7Z";
  fill(c, beam, brass); line(c, beam, C.inkSoft, 2);
  line(c, "M-231 -3L0 -9L231 -3", mix(C.energy, C.paper, .49), 3);
  fill(c, "M-5 0L0 -147L5 0Z", C.ink);
  dot(c, 0, 0, 19, iron); dot(c, 0, 0, 13, C.energy); dot(c, 0, 0, 7, brass);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.translate(480 + side * Math.cos(tilt) * 238, 412 - side * Math.sin(tilt) * 238);
    const pan = new Path2D("M-177 -45H177Q176 -33 142 -31L29 -22Q6 -17 8 0H-8Q-6 -17 -29 -22L-142 -31Q-176 -33 -177 -45Z");
    fill(c, pan, mix(C.energy, C.ink, .25)); line(c, pan, iron, 2.2);
    const cuts = new Path2D();
    for (let i = -129; i < 132; i += 4) { cuts.moveTo(i, -36); cuts.lineTo(i - 9, -22); }
    hatch(c, pan, cuts, iron);
    line(c, "M-172 -41H172", mix(C.energy, C.paper, .57), 3);
    dot(c, 0, 0, 12, iron); dot(c, 0, 0, 6, C.energy);
    c.restore();
  }
}

function paper(c: Pen, old: boolean) {
  const ink = old ? red : green;
  c.translate(170, 167);
  const card = new Path2D();
  card.roundRect(-163, -160, 326, 320, 12);
  fill(c, card, C.card);
  c.save(); c.clip(card);
  bloom(c, old ? 124 : -124, 66, 226, 108, ink, .18, 88);
  bloom(c, 125, -126, 181, 109, C.energy, .12, 27);
  grain(c, card, .15); c.restore();
  line(c, card, ink, 2.5);
  line(c, "M-151 -140V-148H-131M131 -148H151V-140M-151 136V148H-131M131 148H151V136", ink, 1.8);
}

function portrait(c: Pen, t: number, p: Plan, old: boolean) {
  const gain = ease(t, p.litter, .66), cost = ease(t, p.ill, .6);
  const y = old ? 13 : 12 - 22 * gain;
  fieldMouse(c, t, 1, y, 255, false, old ? cost : 0);
  if (!old) {
    faded(c, gain, () => {
      for (let i = 0; i < 3; i++) fieldMouse(c, t + i, (i - 1) * 82, 61 + (1 - gain) * 18, 76, i === 0);
    });
  }
}

function face(c: Pen, t: number, p: Plan, old: boolean) {
  c.drawImage(cached(old ? "late" : "early", () => plate(340, 334, q => paper(q, old))), -170, -167, 340, 334);
  const ink = old ? red : green, cue = old ? p.few : p.many;
  const turn = ease(t, cue, .86);
  const title = old ? tr("老了", "Old") : tr("年轻时", "Young");
  const result = old ? tr("生病", "Illness") : tr("多生 1 窝", "1 more litter");
  dna(c, [[-66, -121], [66, -121]], { seq: sequence, twist: 1, t, alpha: ease(t, p.gene) * (1 - ease(turn, 0, .4)) });
  portrait(c, t, p, old);
  say(c, title, 0, -79 - 43 * ease(turn, .28, .72), { size: 34, weight: 660, color: ink, alpha: ease(t, old ? p.late : p.early) });
  const n = lives.filter(life => life > (old ? 24 : 1)).length;
  say(c, n + " / 100", 0, -81, { size: 34, weight: 700, color: ink, alpha: ease(turn, .69, .31) });
  say(c, result, 0, 121, { size: 34, weight: 700, color: ink, alpha: ease(t, old ? p.ill : p.litter) });
}

export function bargain(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const split = ease(t, p.flip, 1.12);
  const tilt = through(t, [p.no, 0], [p.no + .94, .159], [p.no + 1.32, .148], [p.no + 1.67, .152]);
  faded(c, split, () => balance(c, tilt));
  for (const side of [-1, 1]) {
    if (side > 0 && split < .48) continue;
    c.save();
    const scale = lerp(1.14, .89, split);
    c.translate(480 + split * side * Math.cos(tilt) * 238, lerp(267, 367 - 160 * scale - side * Math.sin(tilt) * 238, split));
    c.scale(scale, scale);
    faded(c, side > 0 ? ease(split, .65, .35) : 1, () => face(c, t, p, side > 0));
    c.restore();
  }
  faded(c, ease(t, p.kept), () => {
    for (let i = 0; i < 3; i++) {
      const show = i === 0 ? 1 : ease(t, p.spread + .23 * (i - 1));
      dna(c, [[419, 110 + 49 * i], [541, 110 + 49 * i]], { seq: sequence, twist: 1, t, alpha: show });
    }
  });
}
