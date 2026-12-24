// One continuous journey from a chromosome, out through a nuclear pore,
// to the gate at the pole of a mitochondrion.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, ground, lerp, say, through } from "../kit";
import { placed } from "../membrane-art";
import { chain, dna, polymerase, protein, ribosome, slip } from "../molecules";
import type { Point } from "../molecules-art";
import { blue, entrance } from "../switches/lunch-art";
import { clearing, cytoplasm, gate, gene, green, ledger, page, supply, tag, workers } from "./address-art";

const { sin, cos, PI } = Math;
const message = gene.replaceAll("T", "U");
const beads = "MNFTSAQGLVK";
const label = { size: 21, weight: 650 };

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("address", zh, en);
  const b = (zh: string, en: string) => m("tenant", zh, en);
  return {
    start: m("address"), silent: a("大多是白搬", "come to nothing"),
    other: a("在新地方", "In its new place"),
    switch: a("碰巧有一个开关", "happen to be a switch"), read: a("细胞才会照着", "or the cell"),
    made: a("零件造出来了", "And if a part"), out: a("又是在外面", "it's made outside"),
    question: a("怎么送回", "How does it get back"), part: a("零件上", "Somewhere on it"),
    tail: a("一小截", "a little stretch"), address: a("正好像一个", "like an address"),
    membrane: a("线粒体的膜上", "There's a gate"), gate: a("有一道门", "a gate in"),
    reads: a("专认这个地址", "that reads"), pulls: a("就把它拉进去", "and pulls"),
    both: a("两样都碰上了", "Only when both"), old: a("留在线粒体里的", "can the old copy"),
    lost: a("才可以丢掉", "be thrown away"), years: a("二十亿年里", "two billion years"),
    again: a("来了一次", "that luck has come"), last: a("又一次", "and again."),
    tenant: m("tenant"), today: b("今天", "More than a thousand"),
    thousand: b("有一千多种", "More than a thousand"), makes: b("它自己造的", "It makes"),
    thirteen: b("十三种", "thirteen"), rest: b("其余的", "All the rest"),
    outside: b("靠外面造好", "built outside"), ending: m.end("tenant"),
  };
}
type Plan = ReturnType<typeof plan>;

function chromosome(c: Pen, y: number, t: number, live: number) {
  c.save();
  c.translate(0, y);
  page(c, live);
  faded(c, live, () => placed(c, -47, 0, 56, () => entrance(c, 0, 0)));
  helix(c, t, live);
  c.restore();
}

function helix(c: Pen, t: number, live: number) {
  dna(c, u => {
    const a = Math.max(0, u - .82) * 12;
    const x = -240 + Math.min(.82, u) * 579 + 63 * sin(a);
    const bend = ease(-x, 74, 190) * 74 - 63 * (1 - cos(a));
    return [x, bend + 2.8 * sin(6 * u + t * .53)];
  }, { t, seq: "GTTCA".repeat(9) + gene + "ACCG".repeat(6), twist: 1,
    strands: live ? ["old", "old"] : [C.dead, C.dead] });
}

function instructions(c: Pen, t: number, p: Plan) {
  nucleus(c, -36, 265, 900, { t: (t - p.start) * .23 });
  clearing(c);
  const change = ease(t, p.other, 1.35);
  const on = ease(t, p.switch, .54);
  const arrive = ease(t, p.switch + .25, Math.max(.81, p.read - p.switch - .14));
  const pass = ease(t, p.start, p.other - p.start);
  const copied = ease(t, p.read, .59 * (p.made - p.read));
  const release = ease(t, lerp(p.read, p.made, .59), .6);
  faded(c, 1 - change * .84, () => {
    c.translate(-46 * change, 265 - change * 123);
    c.scale(1 - .15 * change, 1 - .15 * change);
    chromosome(c, 0, t, 0);
  });
  say(c, tr("沉默的 DNA", "Silent DNA"), 118, 329, { ...label, alpha: during(t, p.silent, p.other + .22) });
  faded(c, change, () => chromosome(c, 265 + 144 * (1 - change), t, on));
  say(c, tr("开关", "Switch"), -47, 365, { ...label, color: blue, alpha: on * (1 - ease(t, p.read + .51)) });
  say(c, tr("细胞核", "Nucleus"), 116, 375, { ...label, alpha: 1 - ease(t, p.read) });

  const x = lerp(-130 + 248 * pass, -43 + copied * 258, arrive);
  const y = lerp(162 + 14 * sin(PI * pass) + 5 * sin(t), 265, arrive);
  faded(c, 1 - release, () => {
    c.save();
    c.translate(x + release * 38, y - release * 71);
    c.rotate((1 - arrive) * .17 * cos(t * 1.23));
    polymerase(c, 0, 0, 109 + 24 * arrive, { seq: "", t, bound: arrive * (1 - release) });
    c.restore();
    faded(c, arrive * (1 - release), () => {
      c.beginPath();
      c.rect(x - 62, 244, 124, 41);
      c.clip();
      c.translate(0, 265);
      helix(c, t, on);
    });
  });
  // A gold RNA copy comes off the template. Follow it through the pore,
  // keeping the gene itself fixed inside the nucleus.
  const travel = ease(t, lerp(p.read, p.made, .59), .41 * (p.made - p.read) + .57);
  const load = ease(t, p.made, .74);
  faded(c, ease(copied, .02, .18) * (1 - load), () => {
    c.beginPath();
    c.rect(-260, -120, x + 232 + travel * 445, 560);
    c.clip();
    slip(c, u => {
      const d = copied - u;
      const sx = lerp(x - 31 - 173 * d, 475 + u * 201, travel);
      const sy = 220 + 45 * ease(sx, 184, 156) + 69 * ease(sx, 393, 82);
      return [sx, sy - 88 * d * (1 - ease(sx, 11, 320)) + 4 * sin(11 * u - t)];
    }, { seq: message, grouped: travel, t });
  });
}

function translation(c: Pen, t: number, p: Plan) {
  const make = ease(t, p.made + .2, p.out - p.made + .28);
  faded(c, during(t, p.made, p.membrane + .82, .6), () => {
    const start = 475 - 59 * make;
    ribosome(c, 527, 334, 134, { t, seq: "" });
    slip(c, u => [start + u * 201, 334 + 8 * sin(u * 8 - t) * ease(Math.abs(start + u * 201 - 527), 55, 43)],
      { t, seq: message, grouped: 1 });
  });
  if (!make) return;
  say(c, tr("外面", "Outside"), 562, 419, { ...label, alpha: during(t, p.out, p.part + .18) });
  // Follow the finished chain during the question, then pick out its address.
  const arch = (u: number) => 230 - 49 * sin(u * PI) - 14 * sin(2 * u * PI);
  const free = ease(t, p.part, p.tail - p.part);
  const lost = ease(t, p.out + .25, p.part - p.out + .1) * (1 - free);
  const drift = ease(t, p.question, p.part - p.question + .28) * (1 - free);
  const bind = ease(t, p.reads, Math.max(.5, p.pulls - p.reads - .4));
  const pulling = clamp((t - p.pulls) / (p.both - p.pulls + .18));
  const pull = .71 * pulling + .29 * ease(pulling, 0, 1);
  const fold = ease(t, p.both, .82);
  const tip = 507 + 170 * make + 10 * free + 60 * bind + 341 * pull;
  const settle = ease(t, p.both + .25, .88);
  const centre = 358 + 31 * settle;
  const thread = Array.from(beads, (_, i): Point => {
    const s = tip - 17 * i;
    const u = (s - 507) / 170;
    const near = ease(s, 693, 60);
    const y = arch(u) + free * (52 * u - 42 + 6 * sin(u * 9 + t))
      - 72 * lost + 32 * drift * cos(PI * u + .56 * t);
    // The thread straightens at the pore and bends into a loose coil below the loop.
    const d = Math.max(0, s - 872), a = d / 45;
    const x = s - d + 36 * sin(a) + d * .23 + (24 + 12 * sin(t * 1.65)) * lost - 67 * drift;
    return [lerp(x, 930, fold), lerp(lerp(y, 265, near) + 56 * (1 - cos(a)), centre, fold)];
  });
  faded(c, 1 - fold, () => {
    chain(c, thread.slice(0, Math.ceil(make * beads.length)), 11, { seq: beads });
    faded(c, ease(t, p.tail, .5) * (1 - ease(tip, 808, 58)), () => tag(c, ...thread[0]));
  });
  protein(c, 930, centre, 73 - 19 * settle, { t, alpha: fold });
  faded(c, during(t, p.address, p.reads, .42), () => {
    const [tx, ty] = thread[0];
    line(c, `M${tx + 26} ${ty - 16}L710 183`, green, 1.4);
    say(c, tr("地址", "Address"), 710, 162, { ...label, color: green });
  });
}

function imports(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.tenant, 2.8);
  const quiet = during(t, p.today, p.rest + .55, .7);
  const flow = (1 - .64 * quiet) * (1 - ease(t, p.ending, .87));
  const repeat = ease(t, p.years, .69);
  for (const side of [-1, 0, 1]) {
    const main = side === 0;
    faded(c, main ? ease(t, p.gate, .58) : wide, () => {
      c.translate(800 + 253 * (1 - cos(side * .88)), 265 + 253 * sin(side * .88));
      c.rotate(-side * .88);
      const bind = during(t, p.reads, p.both + .52, .48);
      const open = during(t, p.pulls, p.both + .56, .4);
      gate(c, open + repeat * .93, bind);
      const beat = Math.max(0, t - p.years) * .64 + 1.08 + .31 * side;
      const arrival = main ? ease(t, p.both + .39, .86) : repeat;
      faded(c, flow * arrival, () => {
        const build = main ? 1 - during(t, p.tenant, p.outside + .62, .7) : ease(t, p.outside, .6);
        const bend = side * wide * .88;
        supply(c, t, beat, bend, build, repeat);
      });
    });
  }
  faded(c, during(t, p.question, p.part + .1, .51), () => {
    line(c, "M768 280H787L818 294", C.inkSoft, 1.5);
    say(c, tr("线粒体", "Mitochondrion"), 758, 280, { ...label, align: "right" });
  });
  faded(c, during(t, p.gate, p.pulls, .45), () => {
    line(c, "M783 309L758 326H738", C.ink, 1.4);
    say(c, tr("门", "Gate"), 729, 326, { ...label, align: "right" });
  });
}

function ring(c: Pen, t: number, p: Plan) {
  const expand = ease(t, lerp(p.both, p.old, .46), .85);
  const lost = ease(t, Math.max(p.lost, p.old + 1.95), .72);
  const once = ease(t, p.years, p.again - p.years + .29);
  const again = ease(t, p.again, p.last - p.again + .28);
  const more = ease(t, p.last, Math.max(1, p.tenant - p.last - .35));
  const shrink = ease(t, p.tenant - .21, 1.61);
  faded(c, expand * (1 - shrink), () => {
    ledger(c, t, expand * (1 - shrink), lost, .22 * once + .37 * again + .41 * more, ease(t, p.old, .43) * (1 - lost));
  });
  say(c, tr("20 亿年", "2 billion years"), 572, 87, {
    size: 41, weight: 700, alpha: during(t, p.years, p.tenant + .28, .63),
  });
}

function comparison(c: Pen, t: number, p: Plan) {
  const end = 1 - ease(t, p.ending, .72);
  faded(c, ease(t, p.thousand, .54) * end, () => {
    say(c, tr("1,000 多种蛋白质", "1,000+ kinds of protein"), 568, 53, { size: 37, weight: 700, halo: false });
  });
  faded(c, ease(t, p.makes, .52) * end, () => {
    const k = ease(t, p.makes + .22, 1.2);
    ribosome(c, 800, 283, 76, { seq: "AUGGCUAGCACCUAA", codon: 1 + k, t });
    chain(c, u => [789 - 17 * sin(2 * u * k), 224 - 41 * u * k], 7, { seq: "MAST", alpha: k, t });
    const leader = "M800 311L764 451H734";
    const count = ease(t, p.thirteen);
    faded(c, count, () => {
      line(c, leader, C.paper, 6);
      line(c, leader, C.inkSoft, 1.8);
    });
    say(c, tr("自己造的 13 种", "13 kinds made inside"), 720, 451,
      { size: 33, weight: 700, align: "right", color: green, alpha: count });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const travel = ease(t, p.read, p.out - p.read);
  const inspect = ease(t, p.part, Math.max(1.95, p.tail - p.part + .3));
  const dock = ease(t, p.membrane, Math.max(1.65, p.reads - p.membrane));
  const inside = ease(t, p.pulls, p.both - p.pulls + 1.18);
  const years = ease(t, p.lost + .7, 1.9);
  const wide = ease(t, p.tenant, 2.8);
  const x = through(t, [p.start, 91], [p.other, 112], [p.read, 112], [p.out, 477],
    [p.part, 568], [p.tail + .6, 642], [p.membrane, 642], [p.reads, 732],
    [p.pulls, 732], [p.both + .76, 770], [p.lost + .7, 770], [p.lost + 2.6, 559],
    [p.tenant, 559], [p.tenant + 2.8, 1180]);
  const zoom = 1.42 - .36 * travel + .78 * inspect - .19 * dock - .52 * inside - .39 * years - .14 * wide;
  camera(c, x, 250 + 14 * travel - 32 * inspect + 33 * dock + 51 * wide, zoom, () => {
    c.lineCap = c.lineJoin = "round";
    cytoplasm(c, t);
    faded(c, 1 - ease(wide, .81, .19), () => instructions(c, t, p));
    if (travel > .2) {
      const age = (t - p.start) * .31;
      mitochondrion(c, 1350, 265 + 11 * (3.5 - 1.2 * sin(age)), 1100, { t: age });
      imports(c, t, p);
      workers(c, t, age, ease(t, p.today, Math.max(1.8, p.thousand - p.today + .56)));
    }
    faded(c, 1 - ease(t, p.lost, .79), () => translation(c, t, p));
    ring(c, t, p);
  });
  comparison(c, t, p);
}
