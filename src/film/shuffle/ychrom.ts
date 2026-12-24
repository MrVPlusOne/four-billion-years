// One part of the Y, then one good gene, first on the ring and then on
// a chromosome. In both exchanges follow the piece to the right of the cut.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { animalCell, chromosomePair, mitochondrion, nucleus } from "../cells";
import { edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dnaThread } from "../molecules";

const { cos, sin, PI } = Math;
const gold = mix(C.energy, C.proton, .24), slate = edge(C.machine);
const green = edge(C.ok), red = mix(C.selfish, C.ink, .2);
// Distance from the midline, in lengths, outside the bend in chromosomePair.
const rise = (clock: number, site: number) => .083 + .005 * sin(clock + site * 9);

function plan(m: Moments) {
  const y = (zh: string, en: string) => m("ychrom", zh, en);
  const l = (zh: string, en: string) => m("lodger", zh, en);
  return {
    start: m("ychrom"), name: y("Y 染色体", "Y chromosome"), stop: y("大部分早就", "gave it up"),
    part: y("在那一大片里", "That part"), ancestor: y("祖上原来", "once held"),
    many: y("六百多个", "more than six"), now: y("今天", "Today"), few: y("十七个", "seventeen"),
    lodger: m("lodger"), cell: l("你的细胞里", "Your cells"),
    mito: l("线粒体", "mitochondria"), dna: l("一点 DNA", "a little DNA"),
    recall: l("上一集说过", "As we saw last time"), genes: l("它们的基因", "many of their genes"),
    move: l("搬进了细胞核", "moved into the nucleus"), nucleus: l("细胞核", "the nucleus"),
    see: l("现在就看得出", "Now you can see"), gain: l("可能有一个好处", "one thing they may have gained"),
    stay: l("待在线粒体里", "In a mitochondrion"), tied: l("跟别的基因", "a gene is tied"),
    loop: l("同一个小环", "one little ring"), break: l("旁边哪个坏了", "If its neighbor breaks"),
    along: l("它也得陪着", "it has to go along"), inside: l("搬进细胞核", "In the nucleus"),
    shuffle: l("就能洗牌", "it gets shuffled"), free: l("跟坏邻居分开", "and it can get away"),
  };
}
type Plan = ReturnType<typeof plan>;

// A raised cosine gives the eye more time in the middle of a move,
// especially when the moving piece passes in front of its partner.
const glide = (t: number, from: number, duration: number) => .5 - .5 * cos(PI * clamp((t - from) / duration));

function crossover(t: number, start: number, middle: number) {
  const fold = (middle - start) / 2;
  return .25 * ease(t, start, fold) + .25 * glide(t, start + fold, fold + .42)
    + .5 * ease(t, middle + .42, .53);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const cell = ease(t, p.lodger + .17, 1.06);
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - cell, () => partners(c, t, p));
  faded(c, cell, () => lodger(c, t, p));
}

// The terminal segment is shorter than a ribbon is wide. Carry the two
// rounded caps past one another intact, with room to clear the cut faces.
function exchangeTips(c: Pen, length: number, tip: number, clock: number, k: number) {
  const cut = length * .92 * (tip - .5), y = length * rise(clock, tip);
  const swap = glide(k, .18, .64), apart = sin(PI * k);
  const paint = () => chromosomePair(c, 0, 0, length, { t: clock });
  c.save();
  c.beginPath(); c.rect(-length, -length, length + cut, 2 * length); c.clip();
  paint();
  c.restore();
  for (const side of [-1, 1]) {
    const face = `M${cut} ${side * y - .04 * length}v${.08 * length}`;
    line(c, face, C.ink, 2);
    c.save();
    c.translate((side < 0 ? 62 : 9) * apart, -2 * side * y * swap);
    c.beginPath(); c.rect(cut, side < 0 ? -length : 0, length, length); c.clip();
    paint();
    line(c, face, C.ink, 2);
    c.restore();
  }
}

// Show a crossover at one tip. Leave both pseudoautosomal ends of the
// Y outside the bracket, including the small cap at the other end.
function partners(c: Pen, t: number, p: Plan) {
  const name = ease(t, p.name, .5);
  const stopped = ease(t, p.stop, .84);
  const inspect = ease(t, p.part, 1.52);
  const exchange = glide(t, p.start + .49, 2.11);
  const clock = (t - p.start) * .72;
  c.drawImage(cached("chromatin", () => plate(W, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    bloom(q, 41, 58, 381, 136, C.membrane, .13, 55);
    bloom(q, 923, 462, 262, 243, C.energy, .14, 11);
    bloom(q, 520, 253, 483, 189, C.membrane, .056, 83);
    for (const d of [
      "M-36 162C69 117-33 27 37 35S216 78 158 6S285 67 329-42",
      "M-42 146C42 127-37 39 76 12S243 81 249-39",
      "M709 578C789 420 914 530 866 489S891 408 1009 392",
      "M825 577C915 502 945 430 921 438S821 571 993 421",
    ]) dnaThread(q, d, 6, { alpha: .095 });
    grain(q, new Path2D("M0 0H960V540H0Z"), .16);
  })), 0, 0, W, H);
  const cy = lerp(246, 26, inspect), sy = lerp(1.48, 1, inspect);
  const length = 771, tip = .98;
  c.save();
  const level = ease(t, p.start + .16, p.name - p.start);
  c.translate(lerp(477, 514, level), cy);
  c.rotate(-.16 * (1 - level));
  c.scale(1, sy);
  exchangeTips(c, length, tip, clock, exchange);
  c.restore();
  for (const s of [-1, 1]) {
    const y = cy + s * sy * length * rise(clock, 0);
    say(c, s < 0 ? "X" : "Y", 79, y, { size: 50, weight: 700, alpha: name * (s < 0 ? 1 - ease(inspect, .04, .42) : 1) });
  }
  const base = cy + length * .133 * sy + 9;
  const boundary = 514 + length * .92 * (tip - .5);
  drawn(c, `M142 ${base}v14H${boundary}v-14`, boundary - 142 + 28, stopped, C.inkSoft, 2.6);
  say(c, tr("不再交换", "No more swaps"), (142 + boundary) / 2, base + 43, { size: 26, weight: 620, alpha: ease(stopped, .26, .74) });
  const show = ease(t, p.part + .95, .65);
  faded(c, show, () => ancestralGenes(c, t, p, show));
}

// 71 by 9 = the 639 reconstructed ancestral genes in the article. The
// positions and the order of loss are illustrative, not a physical map.
function ancestralGenes(c: Pen, t: number, p: Plan, show: number) {
  const today = ease(t, p.now, .65), few = ease(t, p.few, .46);
  const rand = brushRandom(773);
  const survivors = [3, 6, 11, 16, 20, 26, 29, 35, 39, 42, 45, 48, 53, 57, 61, 65, 68];
  const kept: number[][] = [];
  const rim = edge(gold), empty = pale(C.dead, .56), outline = pale(C.dead, .25);
  for (let i = 0; i < 71; i++) {
    const keep = survivors.includes(i) ? (i * 13 + 5) % 9 : -1;
    for (let j = 0; j < 9; j++) {
      const x = 480 + (i - 35) * 11.1, y = 286 + (j - 4) * lerp(10, 13.4, show);
      const fade = ease(t, p.now + .63 * (i / 70 * .46 + rand() * .54), .48);
      const r = 4.35 + .42 * rand();
      if (j === keep) {
        kept.push([x, y, r]);
        continue;
      }
      dot(c, x, y, r * (1 - .24 * fade), mix(rim, outline, fade));
      dot(c, x, y, (r - .83) * (1 - .24 * fade), mix(gold, empty, fade));
    }
  }
  for (const [x, y, r] of kept) {
    dot(c, x, y, r + 5.4 * few, C.paper);
    dot(c, x, y, r + 3.6 * few, mix(rim, green, few));
    dot(c, x, y, r - .83 + 2.6 * few, mix(gold, C.ok, few));
  }
  const label = { weight: 630, halo: false };
  say(c, tr("祖传基因", "Ancestral genes"), 385, 420, { ...label, align: "right", size: 31, alpha: ease(t, p.ancestor, .38) });
  say(c, "600+", 500, 418, { ...label, weight: 700, size: 58, alpha: ease(t, p.many, .4) });
  faded(c, today, () => arrow(c, 598, 418, 668, 418, C.ink, 4));
  say(c, "17", 732, 418, { ...label, size: 64, weight: 760, color: green, alpha: few });
}

function lodger(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.cell, p.dna - p.cell - .24);
  const lens = ease(t, p.gain, p.tied - p.gain);
  const clock = (t - p.lodger) * .62;
  const zoom = 1 / lerp(2.64, 1, close);
  const x = lerp(219, 162, lens), y = lerp(298, 440, lens) + 3 * sin(clock);
  const size = lerp(391, 264, lens), tilt = -.26 + .12 * lens + .025 * cos(clock);
  // Match the DNA loop at the pole in cells.ts, turned towards the nucleus
  // as it was in the previous film.
  const u = .3344 * size, v = .0068 * size * (3.5 - 1.2 * sin(clock));
  const rx = x + u * cos(tilt) - v * sin(tilt), ry = y + u * sin(tilt) + v * cos(tilt);
  camera(c, lerp(594, 480, close), 270, zoom, () => {
    cytoplasm(c, clock, close, lens);
    mitochondrion(c, x, y, size, { t: clock, angle: PI + tilt });
    nuclearView(c, t, p, clock, lens, [rx, ry]);
    const spot = during(t, p.dna, p.genes + .37, .55);
    faded(c, spot, () => {
      const lead = `M${rx} ${ry - 37}l11 -68h22`;
      line(c, lead, C.paper, 6);
      drawn(c, lead, 107, spot, C.ink, 2);
      ring(c, rx, ry, 30, 34, spot, C.ink);
      say(c, "DNA", rx + 41, ry - 105, { size: 28, weight: 650, align: "left" });
    });
    const show = during(t, p.mito, p.gain, .51);
    say(c, tr("线粒体", "Mitochondrion"), 174, 161, { size: 29, weight: 630, alpha: show });
    faded(c, lens, () => magnify(c, t, p, rx, ry, lens));
  });
}

function cytoplasm(c: Pen, t: number, close: number, lens: number) {
  faded(c, .52 * (1 - close), () => {
    animalCell(c, -610, -181, 984, { t, angle: -.69 });
    animalCell(c, 1740, 599, 878, { t: t + 3, angle: .49 });
  });
  animalCell(c, 594, 270, 1470, { t, cut: 0 });
  const others = [
    [228, 23, 273, .38], [88, 588, 188, 1.24], [407, 527, 181, -.48],
    [506, -92, 198, -.36], [790, -143, 280, .28], [976, 609, 207, -.39],
    [997, -6, 171, .71], [1122, 270, 263, 1.69], [686, 704, 244, .57],
    [325, 727, 231, .58], [268, -174, 204, -.71],
  ];
  others.forEach(([x, y, size, a], i) => {
    mitochondrion(c, x + 7 * sin(t + i), y + 5 * cos(t + i * 3), size, {
      t: t + i, angle: a + .11 * cos(.67 * t + i), alpha: (1 - .65 * close) * (1 - lens),
    });
  });
}

function bead(c: Pen, x: number, y: number, r: number, ink: string) {
  const stamp = cached("gene-" + ink, () => plate(56, 56, q => {
    const shape = oval(28, 28, 25);
    fill(q, shape, pale(ink, .14));
    q.clip(shape);
    bloom(q, 15, 42, 36, 21, ink, .74, 15);
    bloom(q, 43, 29, 18, 24, C.ink, .14, 7);
    for (let i = 0; i < 5; i++) line(q, `M${17 + i * 6} 53l24 -25`, wash(edge(ink), .64), 1.2);
    grain(q, shape, .38);
    line(q, shape, edge(ink), 6.3);
  }));
  c.drawImage(stamp, x - 1.12 * r, y - 1.12 * r, 2.24 * r, 2.24 * r);
}

// The same green, open-centred bead and crossed neighbour on both
// molecules. Only the green one travels through the nuclear crossover.
function marked(c: Pen, x: number, y: number, r: number, bad: boolean) {
  dot(c, x, y, r + 2.2, C.paper);
  bead(c, x, y, r, bad ? C.selfish : C.ok);
  if (!bad) {
    dot(c, x, y, r * .43, C.paper);
    line(c, oval(x, y, r * .43), green, 1.5);
    return;
  }
  const d = r * .39;
  line(c, `M${x - d} ${y - d}l${2 * d} ${2 * d}m0 ${-2 * d}l${-2 * d} ${2 * d}`, C.paper, r * .21);
}

// Keep the original in sight as the loop opens out above it. Reserve
// extra room for the two neighbours among the 37 mitochondrial genes.
function magnify(c: Pen, t: number, p: Plan, x: number, y: number, lens: number) {
  const bad = ease(t, p.break, .58);
  const carry = glide(t, p.along, clamp(p.inside - p.along, .98, 1.56));
  const a = lerp(x, 222, lens), b = lerp(y, 204, lens);
  const scale = lerp(.1, 1, lens);
  for (const s of [-1, 1]) {
    const lead = `M${x + 17 * s} ${y - 7}L${a + 131 * scale * s} ${b + 80 * scale}`;
    line(c, lead, C.paper, 4);
    line(c, lead, slate, 1.35);
  }
  ring(c, x, y, 20, 22, 1, slate);
  c.save();
  c.translate(a, b);
  c.scale(scale, scale);
  const at = (phase: number) => {
    // The thread turns with the beads. Even its small bends must travel.
    const angle = phase - PI / 2 - .67 + carry * 1.27;
    const r = 1 + .02 * sin(3 * phase + t * .63) + .016 * cos(5 * phase + t * .3);
    return [r * 161 * cos(angle), r * 143 * sin(angle)] as const;
  };
  const shape = new Path2D();
  for (let i = 0; i < 180; i++) shape.lineTo(...at(i * PI / 90));
  shape.closePath();
  c.save();
  c.clip(shape);
  c.drawImage(cached("loop-wash", () => plate(350, 320, q => {
    q.fillStyle = pale(C.energy, .92);
    q.fillRect(0, 0, 350, 320);
    bloom(q, 115, 282, 178, 86, C.proton, .12, 77);
    bloom(q, 291, 254, 92, 138, C.energy, .21, 55);
    bloom(q, 109, 68, 176, 102, C.card, .5, 20);
    grain(q, oval(175, 160, 186), .35);
  })), -175, -160, 350, 320);
  c.restore();
  dnaThread(c, shape, 9);
  const lit = ease(t, p.tied, .62);
  const amber = [0, 3, 4, 9, 12, 18, 19, 20, 26, 31, 35];
  for (let i = 0; i < 37; i++) {
    const phase = i === 0 ? -.215 : i === 1 ? .215 : .49 + (2 * PI - .98) * (i - 2) / 34;
    const [u, v] = at(phase);
    const k = ease(t, p.tied + Math.min(i, 37 - i) / 18 * (p.loop - p.tied), .52);
    const ink = amber.includes(i) ? gold : pale(C.membrane, .34);
    faded(c, k, () => bead(c, u, v, 9.5, ink));
    if (i === 1) faded(c, lit, () => marked(c, u, v, 24, false));
    if (!i) {
      faded(c, bad, () => marked(c, u, v, 23, true));
      faded(c, sin(PI * bad), () => ring(c, u, v, 30 + bad * 8, 31 + bad * 8, bad, red));
    }
  }
  c.restore();
  const label = ease(t, p.stay, .52) * ease(lens, .74, .26);
  say(c, tr("线粒体 DNA", "Mitochondrial DNA"), a, b, { size: 24, weight: 640, alpha: label });
}

// Chromatin on the far side of the section, leaving a clear band
// across the middle for the pieces that change places.
function section() {
  return cached("nuclear-section", () => plate(440, 440, q => {
    const pane = oval(220, 220, 219);
    fill(q, pane, C.water);
    q.clip(pane);
    bloom(q, 386, 142, 144, 143, C.membrane, .15, 76);
    bloom(q, 110, 341, 212, 118, C.machine, .28, 91);
    bloom(q, 61, 238, 93, 186, C.membrane, .11, 41);
    bloom(q, 183, 104, 193, 117, C.paper, .72, 14);
    for (const d of [
      "M-5 132Q89 102 78 69C60 20 46 72 150 77S257-2 300 48S340 160 431 86",
      "M32 167C83 146 96 42 148 44C289 50 174-1 296 4S319 120 446 85",
      "M-29 346C121 269 93 409 51 365S150 335 173 397S275 365 327 398S416 384 442 331",
      "M-25 294C129 241 82 394 147 370S300 389 338 364C422 307 325 309 394 335L448 349",
    ]) dnaThread(q, d, 4, { alpha: .15 });
    grain(q, pane, .42);
    // Let the field fade into the moving membrane, clear of its pores.
    q.globalCompositeOperation = "destination-out";
    for (let w = 2; w <= 40; w += 2) line(q, pane, wash(C.paper, .19), w);
  }));
}

function nuclearView(c: Pen, t: number, p: Plan, clock: number, lens: number, [rx, ry]: [number, number]) {
  const focus = ease(t, p.inside, .64);
  const x = 718 - lens * 25, y = 245 + lens * 10, size = 490 + lens * 34 + focus * 62;
  nucleus(c, x, y, size, { t: clock * .69 });
  const pane = ease(t, p.recall, p.genes - p.recall + .25);
  const veil = lens * (1 - focus);
  faded(c, pane, () => {
    c.translate(x, y);
    const r = size * .411;
    c.drawImage(section(), -r, -r, 2 * r, 2 * r);
    const label = ease(t, p.nucleus, .52) * (1 - veil);
    say(c, tr("细胞核", "Nucleus"), 0, -size * .25, { size: 26, weight: 640, alpha: label });
    nuclearPair(c, t, p, clock, size, focus, [rx - x, ry - y]);
    faded(c, .68 * veil, () => c.drawImage(section(), -r, -r, 2 * r, 2 * r));
  });
}

function nuclearPair(c: Pen, t: number, p: Plan, clock: number, size: number, focus: number, [rx, ry]: [number, number]) {
  const exchange = crossover(t, p.shuffle, p.free);
  const length = size * .69;
  const stretch = 1.69;
  c.save();
  c.scale(1, stretch);
  chromosomePair(c, 0, 0, length, { t: clock, crossings: [.5], exchange });
  c.restore();
  // The nearest sites are outside the bent part of the shared ribbons.
  // Use the lower ribbon for the marked piece: chromosomePair keeps
  // that parent in front throughout the exchange.
  const site = (s: number, u: number) => {
    const side = u < .5 ? s : s * (1 - 2 * clamp(4 * exchange - 1));
    return [(u - .5) * length * .92, side * stretch * length * rise(clock, u)] as const;
  };
  for (const s of [1, -1]) for (const u of [.08, .21, .35, .65, .79, .92]) {
    if (s > 0 && (u === .35 || u === .65)) continue;
    bead(c, ...site(s, u), 11, pale(C.machine, .67));
  }
  // Follow a short piece of mitochondrial DNA out of the loop. Its
  // two marks are already apart before they reach the receiving strand.
  faded(c, ease(t, p.genes, .5), () => {
    const flight = glide(t, p.move, Math.max(1.3, p.see - p.move + .12)), arch = sin(PI * flight);
    const land = (side: number) => {
      const [x, y] = site(1, side < 0 ? .35 : .65);
      return [lerp(rx + side * 17, x, flight), lerp(ry - side * 3, y, flight) + 66 * arch] as const;
    };
    const [a, b] = land(-1), [d, e] = land(1);
    const piece = `M${a} ${b}Q${(a + d) / 2} ${(b + e) / 2 - 42 * (1 - flight)} ${d} ${e}`;
    const radius = 8 + 6 * flight + 6 * arch;
    faded(c, arch, () => {
      line(c, piece, C.paper, 15);
      dot(c, a, b, radius + 2, C.paper);
      dot(c, d, e, radius + 2, C.paper);
    });
    dnaThread(c, piece, 6 + 5 * arch, { ink: C.membrane, alpha: 1 - ease(flight, .8, .2) });
    for (const s of [-1, 1]) {
      const point = land(s);
      bead(c, ...point, radius, C.membrane);
      faded(c, focus, () => marked(c, ...point, 25, s < 0));
    }
  });
}
