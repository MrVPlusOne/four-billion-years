// Follow the DNA at one pole of a mitochondrion, then its products at the
// membrane. Each arc counts one gene. The arcs are grouped by product.
import { tr } from "../../i18n";
import { bloom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { along, stroke, type Spot } from "../battery/pump-run";
import { mitochondrion, nucleus } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import {
  SYNTHASE_ENTRY, SYNTHASE_EXIT, SYNTHASE_PROTON, atp, crowd, membrane, proton,
  pump, pumpGap, pumpSize, riding, synthase, synthaseGap, synthaseSize,
} from "../membrane";
import { TURN } from "../membrane-art";
import { chain, dna, dnaThread, porter, protein, ribosome } from "../molecules";
import type { Point } from "../molecules-art";

function moments(m: Moments) {
  const r = (zh: string, en: string) => m("ring", zh, en);
  const g = (zh: string, en: string) => m("thirteen", zh, en);
  return {
    start: m("ring"), nucleus: r("你细胞核里", "The DNA in your nucleus"),
    long: r("是长长的", "comes in long strands"), billion: r("三十亿", "three billion"),
    mito: r("线粒体里的", "The mitochondrion"), short: r("一万六千", "sixteen thousand"),
    join: r("首尾接在一起", "the ends are joined"), who: r("还有谁", "Who else"),
    map: m("thirteen"), genes: g("三十七个基因", "thirty-seven genes"),
    compare: g("你细胞核里", "Your nucleus"), thousands: g("两万来个", "twenty thousand"),
    coding: g("光是造蛋白质", "just for proteins"), back: g("这三十七个里", "Of these thirty-seven"),
    tools: g("二十四个", "twenty-four"), assembly: g("装配蛋白质", "putting proteins together"),
    thirteen: g("只有十三个", "thirteen that"), all: g("这十三种", "And all thirteen"),
    power: g("全都用在发电上", "work in the power supply"), some: g("有几种", "Several"),
    pumps: g("往外送质子", "the pumps"), two: g("还有两种", "Two of them"),
    turbine: g("小涡轮", "little turbine"), spins: g("会转的", "that spins"), strange: g("奇怪吧", "Isn't that strange"),
    book: g("细胞核里，已经", "With such a huge"), why: g("为什么偏要", "why keep"),
  };
}
type When = ReturnType<typeof moments>;
const blue = mix(C.membrane, C.ink, .34), ochre = mix(C.energy, C.ink, .55);
const name = { size: 25, weight: 600, halo: false };
const number = { size: 48, weight: 720, halo: false };

export function paint(c: Pen, t: number, m: Moments) {
  const p = moments(m);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.drawImage(cached("pools", () => plate(W, H, q => {
    bloom(q, 506, 254, 522, 334, C.paper, .51, 87);
    bloom(q, 153, 522, 283, 180, C.membrane, .13, 39);
    bloom(q, 933, 13, 263, 138, C.membrane, .14, 18);
    bloom(q, 13, -5, 281, 161, C.machine, .12, 54);
    bloom(q, 764, 543, 363, 140, C.paper, .34, 78);
  })), 0, 0, W, H);

  const close = ease(t, p.who, 1.82), side = ease(t, p.compare, 1.58);
  const power = ease(t, p.all + .12, Math.min(2.27, p.some - p.all - .12));
  const plans = ease(t, p.strange + .52, 1.54), alone = ease(t, p.why, 1.85);
  const join = ease(t, p.join, 1.59);
  // Each move takes over the centre and radius that the last one left.
  let x = 530, y = 341, radius = 60;
  for (const [k, u, v, r] of [
    [join, 437, 364, 60], [close, 480, 254, 177], [side, 275, 254, 177],
    [power, 253, 373, 87], [plans, 179, 258, 106], [alone, 480, 258, 177],
  ]) {
    x = lerp(x, u, k);
    y = lerp(y, v, k);
    radius = lerp(radius, r, k);
  }
  const map = ease(t, p.map, 1.02) * (1 - alone);
  const drift = .024 * Math.sin(t * .85);
  faded(c, close * (1 - power + plans), () => c.drawImage(matrix(), 0, 0, W, H));
  faded(c, 1 - ease(t, p.who, 1.2), () => lengths(c, t, p, join));
  faded(c, ease(t, p.power, .92) * (1 - ease(plans, 0, .48)), () => works(c, t, p));
  comparison(c, t, p, power, plans);
  faded(c, ease(t, p.mito, .76), () => {
    c.translate(x, y + 2.4 * Math.sin(t * 1.24) * close);
    c.rotate(drift * close);
    circle(c, t, join, radius, map);
    faded(c, map, () => geneMap(c, t, p, radius, power - plans));
  });
  const recount = ease(plans, .6, .4) * (1 - ease(t, p.why, .82));
  faded(c, during(t, p.genes, p.thirteen + .22) + recount, () => {
    say(c, "37", x, y - 12, { ...number, size: 64 - 14 * plans + 5 * during(t, p.back, p.tools, .54) });
    say(c, tr("个基因", "genes"), x, y + 41 - 10 * plans, name);
  });
  faded(c, ease(t, p.thirteen + .1, .42) * (1 - ease(plans, 0, .55)), () => {
    say(c, "13", x, y - 13, { ...number, size: 64 - 20 * power, color: blue });
    say(c, tr("种蛋白质", "proteins"), x, y + 39 - 12 * power, { ...name, size: 24 - 5 * power, color: blue });
  });
  faded(c, 1 - ease(plans, 0, .48), () => flights(c, t, p, drift, power));
}

// Warm pigment at the edge of the field, as inside the cutaway at the start.
function matrix() {
  return cached("matrix", () => plate(W, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    for (const s of [-1, 1]) {
      const x = 480 + s * 476;
      bloom(q, x, 270 + s * 126, 296, 326, C.energy, .12, 26 + s);
      bloom(q, x, 285 + s * 202, 188, 277, C.proton, .12, 55 + s);
      bloom(q, x - s * 95, 270 - s * 282, 321, 141, C.machine, .11, 72 + s);
    }
    bloom(q, 520, 260, 420, 254, C.paper, .47, 3);
    grain(q, new Path2D("M0 0H960V540H0Z"), .16);
  }));
}

function enlarge(c: Pen, x: number, y: number, r: number, u: number, v: number, h: number) {
  const spot = new Path2D();
  spot.arc(x, y, r, 0, TURN);
  const rays = `M${x} ${y - r}L${u} ${v - h}M${x} ${y + r}L${u} ${v + h}`;
  for (const d of [rays, spot]) {
    line(c, d, wash(C.paper, .8), 4.2);
    line(c, d, blue, 1.45);
  }
}

// The long strands have no end in sight. Keep the folds in place and let the
// helices turn slowly, so the viewer can look from either length to the other.
function lengths(c: Pen, t: number, p: When, join: number) {
  const wide = ease(t, p.start + .51, 1.64), core = ease(t, p.nucleus, .87);
  const slide = ease(t, p.nucleus + .28, Math.max(1.55, p.long - p.nucleus + .19));
  const show = ease(t, p.mito, .67);
  const mx = lerp(480, 168, slide), my = lerp(259, 393 - 32 * slide, wide) + 3 * Math.sin(.8 * t);
  const tilt = .18 - .046 * slide + .037 * Math.cos(.83 * t);
  c.save();
  c.translate(mx, my);
  c.scale(-1, 1);
  mitochondrion(c, 0, 0, lerp(770, 414 - 150 * slide, wide), { t, angle: tilt, alpha: 1 - .43 * core * (1 - show) });
  c.restore();
  nucleus(c, mx, 135 - 68 * (1 - core), 222 - 14 * slide, { t, alpha: core });
  say(c, tr("细胞核", "Nucleus"), mx, 264, { ...name, alpha: core });
  say(c, tr("线粒体", "Mitochondrion"), 168, 461, { ...name, alpha: show });

  const out = ease(t, p.long, 1.64);
  faded(c, ease(t, p.long, .48), () => {
    enlarge(c, mx + 60, 112, 18, 341, 101, 67);
    const window = new Path2D();
    window.rect(338, 0, 690 * out, 196);
    c.clip(window);
    dnaThread(c, "M338 54C425 11 483 93 602 49S763 91 1010 24", 7, { t, alpha: .5 });
    dnaThread(c, "M338 96C452 133 436 26 628 84S745 13 1010 78", 12, { t, alpha: .72 });
    dna(c, u => [340 + 650 * u, 145 + 16 * Math.sin(12 * u - .19 * t) - 13 * u],
      { seq: "AGTCGAA".repeat(11), twist: 1, strands: [C.inkSoft, C.membrane], t });
  });
  faded(c, show, () => enlarge(c, 254, my - 88 * Math.sin(tilt) - 6, 24, 313 + 42 * join, 341 + 23 * join, 30 + 32 * join));
  const amount = (value: string, x: number, y: number, alpha: number) => {
    say(c, value, x, y, { ...number, alpha });
    say(c, tr("对字母", "letter pairs"), x, y + 45, { ...name, alpha });
  };
  amount("≈ 3,000,000,000", 636, 218, ease(t, p.billion));
  amount("16,569", 743, 403 - 53 * join, ease(t, p.short));
}

// Bend a strip of constant length. Both ends travel the same distance and
// meet at twelve o'clock. Whole turns of the helix keep the seam paired.
function circle(c: Pen, t: number, join: number, radius: number, map: number) {
  const arc = Math.PI * Math.max(join, .0001), bend = radius * Math.PI / arc;
  const close = ease(radius, 60, 28);
  const path = (u: number): Point => {
    const a = (2 * u - 1) * arc;
    const r = bend + close * (1 - map) * (3.4 * Math.sin(3 * a + t) + 2 * Math.cos(5 * a - .74 * t));
    return [r * Math.sin(a), r * (Math.cos(a) - .5 - .5 * Math.cos(arc))];
  };
  for (const n of [3, 6]) faded(c, (1 - map) * (n === 3 ? 1 - close : close), () =>
    dna(c, path, { seq: "GATACCTAAGCCTTTAGACCA".repeat(n), twist: 1, t: t * .68, strands: [C.inkSoft, C.membrane] }));
  const seam = 4 * join * (1 - join);
  if (seam) for (const s of [-1, 1]) {
    const u = s * bend * Math.sin(arc), v = -.5 * bend * (1 - Math.cos(arc));
    const end = new Path2D();
    end.arc(u, v, 14, 0, TURN);
    line(c, end, wash(blue, seam), 2);
  }
}

const step = TURN / 37;
const angle = (i: number) => step * (i - 6) - Math.PI / 2;
const proteinAt = (p: When, i: number) => p.thirteen + i * .03;
// One sector of a tally, in local coordinates with its outside edge on top.
// The cuts in the golden marks repeat the paired stems in a porter's elbow.
function sector(kind: "blank" | "tool" | "protein", variant: number) {
  return cached(`sector-${kind}-${variant}`, () => plate(40, 48, q => {
    const ink = kind === "tool" ? C.energy : kind === "blank" ? C.machine : mix(C.membrane, C.machine, .28);
    const tint = kind === "blank" ? .63 : .12, seed = 54 + variant;
    const shape = new Path2D("M4 5Q20 3 36 5L33 42Q20 41 7 42Z");
    fill(q, shape, mix(ink, C.paper, tint));
    q.save();
    q.clip(shape);
    bloom(q, 26, 35, 22, 26, mix(ink, C.ink, .32), .38, seed);
    bloom(q, 12, 9 + 2 * variant, 18, 14, C.paper, .41, seed + 6);
    grain(q, shape, .75);
    q.restore();
    if (kind === "tool") {
      const cuts = new Path2D();
      for (let i = 0; i < 6; i++) {
        cuts.moveTo(3 + i * 4, 44);
        cuts.lineTo(9 + i * 4, 32);
      }
      hatch(q, shape, cuts, ochre);
    }
    line(q, shape, mix(ink, C.ink, .62), 1.5);
  }));
}

function geneMap(c: Pen, t: number, p: When, r: number, power: number) {
  c.scale(r / 177, r / 177);
  const backbone = new Path2D();
  backbone.arc(0, 0, 177, 0, TURN);
  dnaThread(c, backbone, 9, { t });
  for (let i = 0; i < 37; i++) {
    const tool = i >= 13, on = tool ? p.tools + (i - 13) * .034 : proteinAt(p, i);
    const k = ease(t, on, .52), rise = Math.sin(k * Math.PI);
    c.save();
    c.rotate(angle(i) + Math.PI / 2);
    c.translate(0, -177 - rise * 6);
    c.scale(.86, .77 + .17 * k + .15 * rise);
    c.globalAlpha *= tool ? 1 - .43 * power : 1;
    faded(c, 1 - k, () => c.drawImage(sector("blank", i % 3), -20, -24, 40, 48));
    faded(c, k, () => c.drawImage(sector(tool ? "tool" : "protein", i % 3), -20, -24, 40, 48));
    c.restore();
  }
}

function comparison(c: Pen, t: number, p: When, power: number, plans: number) {
  faded(c, during(t, p.compare + .49, p.tools, .62), () => {
    nucleus(c, 710, 184, 260, { t });
    say(c, tr("细胞核", "Nucleus"), 710, 340, name);
    const count = ease(t, p.thousands);
    say(c, "≈ 20,000", 710, 395, { ...number, alpha: ease(count, .42, .58) });
    say(c, tr("造蛋白质的基因", "genes for proteins"), 710, 391 + 51 * count, { ...name, alpha: ease(t, p.coding) });
  });
  faded(c, ease(t, p.tools, .65) * (1 - ease(power, .035, .17)), () => {
    assemble(c, t, ease(t, p.assembly, 2.36));
    say(c, "24", 606, 434, { ...number, color: ochre });
    say(c, tr("种装配工具", "assembly tools"), 654, 435, { ...name, align: "left", color: ochre });
  });
  // Clear the type on the left page before the ring passes over it.
  faded(c, ease(plans, .41, .59) * (1 - ease(t, p.why, .62)), () => {
    const open = ease(t, p.book + .45, 1.27);
    // The round nucleus and its wide book must both clear the name below.
    nucleus(c, 638, 253, 340, { t, alpha: 1 - open });
    nucleus(c, 638, 253, 576, { t, book: 1, alpha: open });
    say(c, tr("细胞核", "Nucleus"), 638, 453, name);
  });
}

function assemble(c: Pen, t: number, k: number) {
  ribosome(c, 690, 315, 230, {
    cut: 1, rna: 1, seq: "GGCUAUGUAGGACAA", codon: 2, t,
    inside(q, { seats: [[x, y], [u]], pitch: d, tunnel }) {
      const tip = y - 5.55 * d, approach = 1 - ease(k, 0, .48);
      const join = ease(k, .48, .52);
      porter(q, x, y, d, { anticodon: "CAU", t });
      porter(q, u + 130 * approach, y - 41 * approach, d, {
        anticodon: "CCU", amino: "G", right: true, t,
      });
      const [a, b] = tunnel(1);
      const beads: Point[] = [[lerp(x, u - 1.42 * d, join), tip - 9 * join], tunnel(.5), tunnel(.86)];
      for (let i = 0; i < 4; i++) beads.push([a + 14 * Math.sin(i * 1.2 + t), b - 10 - i * 21]);
      if (join) line(q, `M${beads[0][0]} ${beads[0][1]}L${u} ${tip}`, wash(C.ink, join), 4);
      chain(q, beads, .76 * d, { seq: "VYGTTSQ" });
    },
  });
}

const thick = 86, mid = 145, pumps = [137, 326, 496], rotor = 799;
const size = pumpSize(thick), wheel = synthaseSize(thick);
const outside = crowd(6, 21, { x0: 11, y0: 11, x1: 949, y1: 68 });
const stage = (t: number, p: When, i: number) => Math.max(0, t - p.pumps - i * .14) * 1.72;

function works(c: Pen, t: number, p: When) {
  const first = ease(t, p.some, .83), second = ease(t, p.two + .29, .97);
  const gaps = [...pumps.map(x => pumpGap(x, thick * first)), synthaseGap(rotor, thick * second)]
    .filter(([a, b]) => b > a);
  membrane(c, { x0: -20, x1: 980, y: mid, thick, t, gaps });
  faded(c, ease(t, p.pumps, .85), () => {
    c.fillStyle = wash(C.proton, .11);
    c.fillRect(0, 0, W, mid - thick / 2);
    for (const [x, y] of outside(t)) {
      const space = Math.min(Math.abs(x - 226), Math.abs(x - rotor));
      faded(c, ease(space, 61, 21), () => proton(c, x, y, 8.7));
    }
  });
  faded(c, first, () => {
    pumps.forEach((x, i) => {
      const s = stage(t, p, i);
      const { inner, outer, proton: up } = stroke(s);
      pump(c, x, mid, size, { inner, outer, station: (i + 1) as 1 | 2 | 3 });
      const drift = ease(s % 3, 1.91, 1.05);
      faded(c, during(s % 3, .01, 3, .45), () =>
        proton(c, x + 22 * drift, mid + (1 - up) * (size * .5 + 11) - drift * 39, 9));
    });
  });
  faded(c, during(t, p.pumps, p.two + .55), () => {
    line(c, "M188 62L160 86M264 62L298 86", C.inkSoft, 1.55);
    say(c, tr("泵", "Pumps"), 226, 47, { size: 28, weight: 650, halo: false });
  });
  faded(c, second, () => turbine(c, t, Math.max(p.spins, p.two + 1.56)));
  say(c, tr("小涡轮", "Turbine"), rotor, 45, { size: 26, weight: 650, alpha: ease(t, p.turbine, .4), halo: false });
}

function turbine(c: Pen, t: number, start: number) {
  const run = Math.max(0, t - start), turn = run * .26;
  bloom(c, rotor, 327, 165, 177, C.energy, .34 * ease(run, 0, .71), 82);
  synthase(c, rotor, mid, wheel, { turn, load: riding(turn) });
  const route = (path: Spot[]) => path.map(([x, y]): Spot => [rotor + x * wheel, mid + y * wheel]);
  const entry = route(SYNTHASE_ENTRY), exit = route(SYNTHASE_EXIT);
  for (let i = Math.floor(turn * 8) - 1; i <= Math.ceil(turn * 8); i++) {
    const u = turn * 8 - i;
    const [x, y] = u < 0 ? along([[689, 29], ...entry], 1 + u) : along([...exit, [692, 287]], u / 2);
    const visible = during(u, -1, 2, .38) * ease(Math.abs(u), 0, .15);
    faded(c, ease(run, 0, .4) * visible, () => proton(c, x, y, SYNTHASE_PROTON * wheel));
  }
  const out = ease(run, .11, .91);
  faded(c, ease(run, .11, .45), () => atp(c, 737 - 202 * out, 376 + 39 * out, 22));
}

// Seven subunits of I, one of III, three of IV. ATP6 and ATP8 go to
// the fixed part of ATP synthase, leaving its proton channels visible.
const seats: Spot[] = [
  [-34, -47], [-32, -18], [-47, 28], [-45, 60], [34, -42], [31, 0], [34, 44],
  [-41, 41], [-34, -42], [-34, 41], [36, 0], [-114, -16], [-110, 32],
];

// Keep a sliver of paper around each folded protein and stain it the same
// blue as its gene so it remains legible against the slate of the machines.
function subunit() {
  return cached("subunit", () => {
    const part = plate(64, 56, q => {
      protein(q, 32, 28, 55);
      q.globalCompositeOperation = "source-atop";
      q.fillStyle = wash(C.membrane, .59);
      q.fillRect(0, 0, 64, 56);
    });
    return plate(64, 56, q => {
      for (let i = 0; i < 8; i++) q.drawImage(part, 3 * Math.cos(i * TURN / 8), 3 * Math.sin(i * TURN / 8), 64, 56);
      q.globalCompositeOperation = "source-in";
      q.fillStyle = C.paper;
      q.fillRect(0, 0, 64, 56);
      q.globalCompositeOperation = "source-over";
      q.drawImage(part, 0, 0, 64, 56);
    });
  });
}

function flights(c: Pen, t: number, p: When, drift: number, power: number) {
  seats.forEach(([dx, dy], i) => {
    const rise = ease(t, proteinAt(p, i) + .15, .55);
    if (!rise) return;
    const a = angle(i) + drift, reach = 177 + 34 * rise;
    const u = lerp(275 + Math.cos(a) * reach, 72 + 46 * i, power);
    const v = lerp(254 + Math.sin(a) * reach, 242 + 2.32 * (i - 4) ** 2, power);
    const group = i < 7 ? 0 : i < 8 ? 1 : i < 11 ? 2 : 3;
    const take = group === 3 ? p.two + (i - 11) * .23 : p.some + .068 * i;
    const k = ease(t, take, group === 3 ? 1.32 : .93);
    // A landed part leans with its own half of the pump.
    const { outer, inner } = stroke(stage(t, p, group));
    const turn = group === 3 ? 0 : Math.sign(dx) * .055 * (outer - inner);
    const dest = group === 3 ? rotor : pumps[group];
    const px = lerp(u, dest + dx * Math.cos(turn) - dy * Math.sin(turn), k);
    const py = lerp(v, mid + dx * Math.sin(turn) + dy * Math.cos(turn), k);
    const width = lerp(26 + 18 * power, group === 3 ? 32 : 22, k) + Math.sin(k * Math.PI) * 7;
    faded(c, rise * (group === 3 ? 1 : 1 - .39 * ease(t, p.two, .76)), () => {
      c.translate(px, py);
      c.rotate(lerp(.22 * Math.sin(i * 8.45 + t * .45), turn, k));
      c.drawImage(subunit(), -width / 2, -width * 7 / 16, width, width * 7 / 8);
    });
  });
  faded(c, ease(t, p.two + 1.18, .6), () => {
    ring(c, 687, 152, 28, 52, ease(t, p.two + 1.14, .73), blue);
    line(c, "M670 192L617 245", C.paper, 5.5);
    line(c, "M670 192L617 245", blue, 2);
    say(c, "2", 600, 263, { ...number, color: blue });
  });
}
