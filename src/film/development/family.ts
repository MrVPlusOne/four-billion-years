// A missing light in the worm. In the hand plate, a missing cell and the
// relative that still carries a copy of its genes.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { fission, lobes, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna } from "../molecules";
import { egg, swimmer } from "../symbiosis/mothers-art";
import { worms } from "./family-worm";

const { sin, cos, PI } = Math;
const green = mix(C.ok, C.ink, .36);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("samefamily", zh, en);
  return {
    wonder: a("一个细胞自己死掉", "But what good"), genes: a("对它的基因", "a cell's genes"),
    loss: a("有什么好处", "if the cell dies"), body: a("你身上的细胞", "all the cells in your body"),
    origin: a("同一个受精卵", "one fertilized egg"),
    inherited: a("带着同一套基因", "carry the same genes"),
    web: a("指缝里的", "When a cell between"), dies: a("细胞死了", "fingers dies"),
    hand: a("手才好用", "a better hand"), copies: a("而它的基因", "and its genes"),
    sperm: a("精子", "the sperm"), egg: a("卵子", "the eggs"), pass: a("照样能传下去", "ready to be passed on"),
    kin: a("它们是一家人", "They're family"), one: a("可要是有一个", "But what if one"),
    stays: a("不肯死", "won't die"), divides: a("还不停地分裂", "and just keeps on dividing"),
    cancer: a("变成癌", "into cancer"), later: a("我们以后再讲", "a story for later"), end: m.end("samefamily"),
  };
}
type Plan = ReturnType<typeof plan>;

// A short stretch seen through the nucleus. Its copies are present before
// the web closes down. Nothing has to pass from a dying cell to a gamete.
function gene(c: Pen, t: number, x: number, y: number, w: number, alpha: number) {
  faded(c, alpha, () => {
    const lens = oval(x, y, w * .62, w * .38);
    fill(c, lens, mix(C.paper, C.ok, .09));
    line(c, lens, green, 1.7);
    dna(c, [[x - w / 2, y], [x + w / 2, y]], { t: t * .52, seq: "AGTCCGTAGCTA", twist: 1, strands: [green, C.ok] });
  });
}

function relative(c: Pen, t: number, x: number, y: number, d: number, inherited: number) {
  animalCell(c, x, y, d, { t });
  gene(c, t, x, y, d * .59, inherited);
}

function ovum(c: Pen, t: number, x: number, y: number, d: number, inherited: number) {
  c.save();
  c.translate(x, y);
  c.scale(d / 765, d / 765);
  egg(c, t, 0, 0, 0);
  c.restore();
  gene(c, t, x, y, d * .59, inherited);
}

// The two adjacent rays of the hand plate, on the scale of individual
// cells. As in sims/digits the web recedes from the rim towards the palm.
function tissue(c: Pen, t: number, p: Plan) {
  const random = brushRandom(1996), step = 19;
  const paint = [mix(C.paper, C.proton, .29), mix(C.paper, C.proton, .48), mix(C.ink, C.proton, .65)];
  const stamps = paint.map((ink, i) => cached("digit" + i, () => cellStamp(ink)));
  const spread = ease(t, p.hand, .94), start = lerp(p.web, p.dies, .6);
  const remove = clamp((t - start) / (p.copies - start));
  const under = cached("rays", () => plate(440, 365, q => {
    bloom(q, 204, 307, 181, 127, C.proton, .15, 64);
    bloom(q, 211, 204, 164, 145, C.energy, .09, 54);
  }));
  c.drawImage(under, -15, 190, 440, 365);
  for (let row = 0; row < 21; row++) for (let column = -10; column <= 10; column++) {
    const x = (column + (row % 2) * .5 + .23 * (random() - .5)) * step;
    const y = 220 + step * (.87 * row + .23 * (random() - .5));
    const ray = .232 + spread * .037 * clamp((443 - y) / 106);
    const distance = Math.abs(Math.abs(x) * cos(.232) - (660 - y) * sin(.232));
    const reach = Math.hypot(x, 660 - y);
    const wobble = random(), jitter = random();
    const finger = Math.hypot(distance, Math.max(0, reach - 387)) < 49;
    if (reach > 436 || (!finger && (Math.abs(x) > .23 * (660 - y) || reach > 415))) continue;
    const web = !finger && y < 444;
    if (Math.hypot(x, y - 319) < 36) continue;
    const k = web ? ease(remove, (430 - reach) * .0028 + wobble * .09, .26) : 0;
    if (k === 1) continue;
    const dx = x + Math.sign(x) * (sin(ray) - sin(.232)) * (660 - y);
    const r = 10.7 * (1 + .085 * sin(jitter * 7)) * (1 - k);
    const kind = web ? 0 : distance < 18 && reach < 396 ? 2 : 1;
    c.drawImage(stamps[kind], 205 + dx - r, y - r, 2 * r, 2 * r);
  }
}

function branch(c: Pen, d: string, length: number, k: number, width: number) {
  drawn(c, d, length, k, green, width);
  drawn(c, d, length, k, mix(C.paper, C.ok, .41), width * .43);
}

function missing(c: Pen, x: number, y: number, r: number) {
  const end = oval(x, y, r);
  fill(c, end, C.paper);
  line(c, end, mix(C.dead, C.ink, .54), 4.2);
}

function descendants(c: Pen, t: number, p: Plan) {
  const given = ease(t, lerp(p.origin, p.inherited, .76), 1.32), up = ease(t, p.copies, 1.19);
  const web = ease(t, p.web, .71);
  const lost = ease(t, p.dies, .98);
  const left = lerp(130, 90, web);
  const right = lerp(319, 220, up);
  const join = ease(t, p.kin, .61);
  const leaf = ease(t, p.inherited + .42, .56);
  const main = 5 + 2 * join;
  faded(c, web, () => tissue(c, t, p));
  branch(c, "M480 112C467 167 399 166 350 183S205 223 205 319", 385, given, main);
  branch(c, `M480 112C497 159 541 163 600 181S720 ${right - 66} 720 ${right}`, 373, given, main);
  const fork = ease(given, .38, .56);
  branch(c, "M350 183Q406 188 419 257", 118, fork, 3.5);
  branch(c, "M600 181Q550 193 541 257", 112, fork, 3.5);
  branch(c, "M392 201C455 210 480 257 480 339", 188, ease(given, .56, .42), 3.5);
  const cell = ease(t, p.inherited + .17, .63);
  faded(c, cell, () => {
    for (const side of [-1, 1]) relative(c, t, 480 + side * 61, 257, 63, leaf);
    relative(c, t, 480, 339, 91, leaf);
    faded(c, lost, () => missing(c, 205, 319, 13));
  });
  faded(c, cell * (1 - lost), () => relative(c, t, 205, 319, left * (1 - .77 * lost), leaf));
  faded(c, Math.sin(lost * PI), () => {
    for (let i = 0; i < 3; i++) {
      const a = 2 * PI * i / 3;
      dot(c, 205 + 19 * cos(a), 319 + 19 * sin(a), 9, C.dead);
    }
  });
  faded(c, web * (1 - ease(t, p.hand)), () => {
    const pointer = "M172 184L177 231L190 270";
    line(c, pointer, C.paper, 5.5);
    line(c, pointer, C.ink, 1.7);
    say(c, tr("指缝里的细胞", "Cell between fingers"), 172, 161, { size: 22, weight: 620, halo: false });
  });

  const sperm = ease(t, p.sperm, .61), ovule = ease(t, p.egg, .61);
  const inherit = ease(t, p.pass, .69);
  branch(c, "M720 220C710 280 594 272 588 347", 217, sperm, main);
  branch(c, "M720 220C745 278 828 257 828 347", 210, ovule, main);
  faded(c, cell, () => relative(c, t, 720, right, 130 - 42 * up, leaf));
  faded(c, sperm, () => {
    c.save();
    c.translate(608, 371);
    c.rotate(.9 + .04 * sin(t));
    c.scale(.34, .34);
    swimmer(c, t * .34, .27, 0);
    c.restore();
    gene(c, t, 582, 340, 37, inherit);
    say(c, tr("精子", "Sperm"), 558, 445, { size: 23, weight: 610 });
  });
  faded(c, ovule, () => {
    say(c, tr("或者", "or"), 703, 347, { size: 23, weight: 600 });
    ovum(c, t, 828, 347, 130, inherit);
    say(c, tr("卵子", "Egg"), 828, 445, { size: 23, weight: 610 });
  });
}

function family(c: Pen, t: number, p: Plan) {
  const origin = ease(t, p.origin, .74);
  const rise = ease(t, p.origin, p.inherited - p.origin + .19);
  const size = lerp(301, 145, rise), y = lerp(261, 107, rise);
  const show = ease(t, p.genes, .58);
  const question = ease(t, p.wonder, 1.37);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - origin, () => {
    const lost = ease(t, p.loss, .96), wide = ease(t, p.body, p.origin - p.body);
    neighbours(c, t, field, field, 0, 1.86 - .65 * wide, .46 + .31 * wide);
    faded(c, 1 - lost, () => relative(c, t, 480, 261, (355 - 54 * question) * (1 - .84 * lost), show));
    faded(c, lost * (1 - wide), () => missing(c, 480, 261, 34));
  });
  if (!origin) return;
  descendants(c, t, p);
  faded(c, origin, () => {
    ovum(c, t, 480, y, size, 1);
    say(c, tr("受精卵", "Fertilized egg"), 480 + size * .5 + 18, y, { size: 24, weight: 650, align: "left" });
  });
}

interface Disc { x: number; y: number; r: number }

// Give way on contact. A daughter pushes along the line between the
// two centres, so cells at the side don't move when the poles get longer.
function separate(a: Disc, b: Disc, fixed: boolean) {
  const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
  if (d >= a.r + b.r) return;
  const push = ((a.r + b.r) / d - 1) * (fixed ? 1 : .5);
  a.x += dx * push;
  a.y += dy * push;
  if (fixed) return;
  b.x -= dx * push;
  b.y -= dy * push;
}

function tissueField() {
  const rng = brushRandom(121);
  const healthy = [];
  for (let ring = 1; ring <= 5; ring++) for (let j = 0; j < 6 * ring; j++) {
    const a = PI * j / (3 * ring) + .18 * ring + .13 * (rng() - .5);
    const r = 60 + rng() * 23, distance = ring * 129 + 8 * rng();
    healthy.push({ x: cos(a) * distance, y: sin(a) * distance, r, a: a + rng() * PI });
  }
  return healthy;
}
const field = tissueField();

function displace(start: typeof field, growth: Disc[]) {
  const healthy = start.map(cell => ({ ...cell }));
  for (let n = 0; n < 6; n++) {
    for (const [i, cell] of healthy.entries()) {
      for (let j = 0; j < i; j++) separate(cell, healthy[j], false);
      for (const red of growth) separate(cell, red, true);
    }
  }
  return healthy;
}

function neighbours(c: Pen, t: number, from: typeof field, to: typeof field, k: number, scale: number, alpha: number) {
  const tile = cached("neighbour", () => plate(180, 180, q => animalCell(q, 90, 90, 171)));
  faded(c, alpha, () => {
    c.translate(480, 261);
    for (let i = from.length - 1; i >= 0; i--) {
      const { r, a } = from[i];
      const x = lerp(from[i].x, to[i].x, k) * scale + 2.3 * sin(t * .67 + i);
      const y = lerp(from[i].y, to[i].y, k) * scale + 2.5 * cos(t * .51 + i);
      const d = r * 2.23 * scale;
      if (Math.abs(x) > 480 + d * .52 || Math.abs(y) > 280 + d * .52) continue;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.drawImage(tile, -d / 2, -d / 2, d, d);
      c.restore();
    }
  });
}

function clone(c: Pen, t: number, x: number, y: number, size: number, angle: number, division: number, red: number) {
  const { k, neck, gap } = fission(division);
  const body = lobes(50 + 24 * k, 45 - 11 * k, neck, gap, (1 - k) * (3.2 + 1.1 * sin(t)), true);
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  animalCell(c, 0, 0, size, { t, divide: k });
  c.scale(size / 100, size / 100);
  faded(c, red, () => {
    fill(c, body, wash(C.selfish, .58));
    line(c, body, mix(C.selfish, C.ink, .4), 2.3);
  });
  c.restore();
}

function makeRoom(pair: Disc[], colony: Disc[][]) {
  for (const cell of pair) {
    const displaced = { ...cell };
    for (const other of colony) {
      if (pair === other) continue;
      for (const neighbour of other) separate(displaced, neighbour, true);
    }
    const dx = (displaced.x - cell.x) / 2, dy = (displaced.y - cell.y) / 2;
    for (const half of pair) { half.x += dx; half.y += dy; }
  }
}

// Resolve pressure once for each division. Both halves move together
// until the furrow closes. Their final centres start the next division.
function generations() {
  const rng = brushRandom(716);
  let seeds = [{ x: 0, y: 0, r: 78 }], before = displace(field, seeds);
  return Array.from({ length: 5 }, (_, n) => {
    const last = n === 4;
    const target = seeds.map(({ x, y }) => {
      const d = !n ? 156 : last ? 110 : 135;
      const angle = n ? n * PI / 2 - .21 + .96 * (rng() - .5) : -.21;
      const reach = last ? 0 : d * .395;
      return (last ? [0] : [-1, 1]).map(side => ({
        x: x + side * reach * cos(angle), y: y + side * reach * sin(angle),
        r: d * (last ? .47 : .33), angle, d,
      }));
    });
    for (let pass = 0; pass < 8; pass++) for (const pair of target) makeRoom(pair, target);
    const cells = target.map(([a, b = a], i) => ({
      start: seeds[i], x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: a.d, angle: a.angle,
    }));
    // Press outwards a little at a time so no neighbour gets trapped
    // inside a new lobe and pushed across to the other side.
    let after = before;
    for (let step = 1; step <= 5; step++) {
      const progress = step / 5;
      const pressure = target.flatMap((pair, i) => pair.map(({ x, y, r }) => ({
        x: lerp(seeds[i].x, x, progress), y: lerp(seeds[i].y, y, progress), r: lerp(seeds[i].r, r, progress),
      })));
      after = displace(after, pressure);
    }
    seeds = target.flat();
    const generation = { cells, before, after, last };
    before = after;
    return generation;
  });
}
const colony = generations();

function crowd(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.one, 1.26);
  const red = ease(t, p.stays, p.divides - p.stays + .28);
  const last = Math.min(p.later + .28, lerp(p.cancer, p.end, .47));
  const clock = t < p.cancer ? 3 * clamp((t - p.divides) / (p.cancer - p.divides))
    : 3 + 1.7 * clamp((t - p.cancer) / (last - p.cancer));
  const d = lerp(91, 156, enter);
  const { cells, before, after, last: settled } = colony[Math.floor(clock)];
  const age = clock % 1;
  const divide = settled ? 0 : ease(age, .12, .88);
  const move = ease(age, 0, settled ? .7 : 1);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  neighbours(c, t, before, after, move, 1, .79 * enter);
  c.save();
  c.translate(480, lerp(339, 261, enter));
  for (const cell of cells) {
    const x = lerp(cell.start.x, cell.x, move), y = lerp(cell.start.y, cell.y, move);
    const size = clock < 1 ? d : lerp(cell.start.r * (.69 / .33), cell.d, ease(age, 0, .7));
    clone(c, t, x, y, size, cell.angle, divide, red);
  }
  c.restore();
  gene(c, t, 480, lerp(339, 261, enter), d * .59, 1 - enter);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const body = ease(t, p.wonder, .68), rogue = ease(t, p.one, .72);
  if (body < 1) worms(c, t, m);
  faded(c, body * (1 - rogue), () => family(c, t, p));
  faded(c, rogue, () => crowd(c, t, p));
}
