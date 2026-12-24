// Xiaoman's thirty-seven decisions. Keep the positions on the sheet so
// that later, when the loop opens out, each gene has a place to land.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, bacterium, mitochondrion, nucleus } from "../cells";
import { oval, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dnaThread } from "../molecules";
import { dissolve } from "../tools/therapy-art";
import { note } from "./bird-art";
import { aerialSketch, bedroom, city, dinner, choicePicture } from "./supper-city";
import { blossom, grandmother, hand } from "./supper-family";

const { sin, cos, PI } = Math;
const ochre = mix(C.energy, C.proton, .22), bronze = mix(ochre, C.ink, .53);
const light = mix(C.energy, C.paper, .74), slate = mix(C.machine, C.ink, .53);
const blue = mix(C.membrane, C.ink, .37);
const n = 37, rx = 272, ry = 159;

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("supper", zh, en);
  const w = (zh: string, en: string) => m("wakeme", zh, en);
  return {
    future: s("一万年以后", "Ten thousand years"), name: s("小满的女孩", "Xiaoman"),
    city: s("整座城", "the whole city"), today: s("从今天起", "Starting today"),
    count: s("三十七件事", "thirty-seven things"), decide: s("归她自己管", "hers to decide"),
    home: s("住在哪里", "Where to live"), who: s("跟谁住", "who to live"),
    noon: s("哪天睡到中午", "which days"), quick: s("她选得飞快", "She goes through"),
    last: s("最后一件", "The last one"), roof: s("最老的一根天线", "oldest antenna"),
    memory: s("祖母年轻的时候", "When her grandmother"), star: s("很远的星星", "a very distant star"),
    song: s("唱过半支歌", "she sang half a song"), gone: s("祖母就去世了", "She died"),
    arranged: m("wakeme"), record: w("先录下来", "it'll be recorded"),
    family: w("全家都有空", "when the whole family"), mine: w("小满说", "Xiaoman says"),
    choose: w("我要自己管", "I want to decide"), father: w("爸爸问", "Her father asks"),
    when: w("想什么时候听", "when do you want"), if: w("要是它半夜", "if it comes"),
    three: w("半夜三点到", "three in the morning"), there: w("我要听它来的", "I want to be there"),
    why: w("至于为什么", "As for why"), number: w("三十七件", "thirty-seven things"),
    nobody: w("家里谁也说不清", "nobody in the family"), know: w("我倒是知道", "But I do"),
    cell: w("你的细胞里", "In your cells"), mito: w("住着线粒体", "the mitochondria"),
    ago: w("很久以前", "Long ago"), alone: w("单独过日子", "lived on their own"),
    then: w("后来", "Since then"), genes: w("许多基因", "many of their genes"),
    kept: w("自己还留着的", "The ones they've kept"),
    total: w("三十七个", "exactly thirty-seven"),
  };
}
type Plan = ReturnType<typeof plan>;

function sheet(c: Pen) {
  const slip = new Path2D("M124 58L780 49L835 98L842 460L120 466Z");
  fill(c, slip, C.paper);
  c.save();
  c.clip(slip);
  bloom(c, 756, 435, 251, 141, C.energy, .18, 45);
  bloom(c, 221, 191, 113, 293, ochre, .12, 69);
  bloom(c, 238, 432, 352, 68, C.machine, .1, 75);
  line(c, "M138 71L815 65L829 446L135 452ZM144 77L809 70L824 441L140 447Z", wash(bronze, .56), 1);
  fill(c, "M780 48L773 112L837 97Z", mix(C.energy, C.paper, .66));
  line(c, "M780 48L773 112L837 97", bronze, 1.6);
  line(c, oval(480, 258, rx, ry), wash(bronze, .42), 1.3);
  blossom(c, 179, 116, 21);
  blossom(c, 207, 103, 11);
  grain(c, slip, .14);
  c.restore();
  line(c, slip, bronze, 2.2);
}

function position(i: number): [number, number] {
  // A little more angle at the two ends of the oval to open up the gaps.
  const a = (i + 1) * 2 * PI / n, b = a + .121 * sin(2 * a);
  return [480 + rx * cos(b), 258 + ry * sin(b)];
}

function imprint(c: Pen, i: number, complete: number, tick = 1) {
  const [x, y] = position(i);
  card(c, x, y, complete, tick);
}

function card(c: Pen, x: number, y: number, complete: number, tick: number) {
  c.save(); c.translate(x, y);
  const face = new Path2D();
  face.roundRect(-11, -13, 22, 26, 3);
  fill(c, face, mix(C.paper, blue, complete)); line(c, face, blue, 2.1);
  line(c, "M-8-9H7M-8-5H3", wash(blue, .58), 1.7);
  c.restore();
  faded(c, complete * tick, () => line(c, `M${x - 4} ${y}l3 3 6 -7`, C.paper, 2.1));
}

function count(c: Pen, alpha: number, caption: string) {
  const style = { weight: 710, halo: false, alpha };
  say(c, String(n), 480, 236, { ...style, size: 64 });
  say(c, caption, 480, 293, { ...style, size: 26 });
}

function choices(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("earth"), 0, 0, 960, 540);
  c.drawImage(cached("slip", () => plate(960, 540, sheet)), 0, 0, 960, 540);
  const again = t >= p.mine;
  const taps = [p.home, p.who, p.noon];
  const sweep = lerp(p.noon, p.quick, .49);
  const choose = (i: number) => {
    if (again) return i === n - 1 ? ease(t, p.choose + .06, .28) : 1;
    if (i === n - 1) return 0;
    return i < 3 ? ease(t, taps[i] + .1, .24) : ease(t, lerp(sweep, p.last - .28, (i - 3) / (n - 5)), .25);
  };
  const show = ease(t, p.count, .48);
  faded(c, show, () => {
    for (let i = 0; i < n; i++) imprint(c, i, choose(i));
    if (again && t < p.why) return aerialSketch(c);
    const picks = during(t, p.home, p.last + .33, .41);
    count(c, again ? ease(t, p.number, .48) : 1 - picks, tr("件事", "decisions"));
    taps.forEach((at, i) => faded(c, picks * ease(t, at, .43), () => choicePicture(c, i)));
    say(c, tr("跟谁住", "Who to live with"), 480, 341, { size: 30, weight: 660, alpha: during(t, p.who, p.quick + .44) });
  });
  const pause = ease(t, p.last, .48) * (1 - ease(t, p.choose, .33));
  const [x, y] = position(n - 1);
  faded(c, pause, () => {
    const last = new Path2D();
    last.roundRect(x - 20, y - 22, 40, 44, 5);
    fill(c, last, light); line(c, last, bronze, 3);
    line(c, `M${x - 12} ${y - 9}h24m-24 9h24m-24 9h12`, ochre, 3);
  });
  if (again) {
    const approach = ease(t, p.mine, p.choose - p.mine);
    const leave = ease(t, p.choose + .22, .64);
    const off = 1 - approach + leave;
    if (off < 1) hand(c, x + 183 * off, y - 224 * off, 1 - during(t, p.choose - .24, p.choose + .57, .28));
    return;
  }
  const down = (at: number) => during(t, at - .18, at + .56, .29);
  const lift = 1 - Math.max(...taps.map(down));
  const place = through(t, [p.home, 0], [p.who, 1], [p.noon, 2], [sweep, 2.25], [p.quick, 3.6]);
  const [a, b] = position(place);
  const arrive = ease(t, p.decide, Math.max(.35, p.home - p.decide));
  const up = ease(t, sweep, p.quick - sweep);
  if (arrive && up < 1) hand(c, a + 293 * (1 - arrive + up), b - 331 * (1 - arrive + up), lift);
}

function rooftop(c: Pen, t: number, p: Plan) {
  city(c, t, false, true);
  const memory = ease(t, p.memory, 1.1) * (1 - ease(t, p.gone, 1.37));
  const toStar = ease(t, p.star, .51);
  const x = 817, y = 82;
  faded(c, toStar, () => {
    c.translate(x, y);
    const r = 21 + 2.5 * sin(t * 2);
    dot(c, 0, 0, 5.5, light);
    fill(c, `M0 -${r}L3 -3L16 0L3 3L0 ${r}L-3 3L-16 0L-3 -3Z`, C.paper);
  });
  const breath = sin(t * 2.4), mouth = 294, level = 289 + 1.5 * breath;
  faded(c, memory, () => {
    grandmother(c, mouth, level, breath);
    c.drawImage(cached("album", () => plate(960, 540, q => {
      const border = new Path2D("M0 0H960V540H0Z");
      fill(q, border, wash(ochre, .18));
      line(q, border, light, 26);
      line(q, "M18 18H942V522H18Z", bronze, 2);
      grain(q, border, .43);
    })), 0, 0, 960, 540);
    say(c, tr("年轻的祖母", "Her grandmother"), 65, 88,
      { size: 26, align: "left", weight: 640, color: light, halo: false });
  });
  // All the notes travel away. Nothing comes down the wire.
  for (let i = 0; i < 3; i++) {
    const u = clamp((t - p.song - i * .31) / 2.32);
    const a = lerp(mouth + 24, x - 24, u);
    const b = 66 + (level - 78) * (1 - u) ** 6 + (y - 66) * u ** 6 + [0, -7, 8][i];
    faded(c, ease(u, 0, .12) * (1 - ease(u, .78, .22)), () => {
      note(c, a, b, 10.5 - 6 * u, bronze);
      note(c, a, b, 9.5 - 5.4 * u, light);
    });
  }
}

function atTable(c: Pen, t: number, p: Plan, back: boolean) {
  const nod = during(t, p.father, p.if, .83);
  const lift = back ? ease(t, p.when, 1.41) : .43 * during(t, p.name, p.today, 1.13);
  const look = back ? ease(t, p.choose, 2.82) : during(t, p.future, p.today + .45, 2.37);
  camera(c, 480 - (back ? 0 : 41) * look, 270 + 6 * look, 1 + .11 * look, () => dinner(c, t, back, nod, lift));
  if (!back) say(c, tr("小满", "Xiaoman"), 316, 98,
    { size: 29, weight: 640, alpha: during(t, p.name, p.city, .53), color: light, halo: false });
}

// An idle two-reel recorder on the sill. Both hubs stay still.
function recorder(c: Pen) {
  fill(c, "M0 422L360 412L628 545H0Z", mix(slate, C.ink, .46));
  line(c, "M0 422L360 412L624 542", bronze, 6);
  line(c, "M0 427L360 417L624 547", ochre, 1.8);
  const body = new Path2D();
  body.roundRect(82, 243, 336, 209, 37);
  fill(c, body, mix(C.machine, C.paper, .71));
  line(c, body, slate, 4);
  for (const x of [176, 323]) {
    fill(c, oval(x, 329, 66), C.paper);
    line(c, oval(x, 329, 66), slate, 2);
    dot(c, x, 329, x === 176 ? 55 : 36, bronze);
    for (let i = 0; i < 6; i++) {
      const a = PI * (i / 3 + .08);
      line(c, `M${x} 329l${61 * cos(a)} ${61 * sin(a)}`, C.paper, 11);
    }
    dot(c, x, 329, 16, slate);
    dot(c, x, 329, 7, C.paper);
  }
  line(c, "M120 328Q118 410 148 412H340Q367 406 358 323", bronze, 3);
  for (let i = 0; i < 6; i++) line(c, `M${160 + i * 31} 432h18`, slate, 10);
  dot(c, 355, 431, 9, C.selfish);
  c.save();
  c.clip(body);
  bloom(c, 349, 451, 125, 125, C.membrane, .16, 41);
  bloom(c, 133, 275, 208, 71, C.card, .22, 75);
  grain(c, body, .21);
  c.restore();
}

function story(c: Pen, t: number, p: Plan) {
  const list = ease(t, p.today, .66), sky = ease(t, p.roof, .68);
  const home = ease(t, p.family + .25, .85), night = ease(t, p.if, .86), again = ease(t, p.why, .77);
  if (list < 1) atTable(c, t, p, false);
  if (sky < 1) dissolve(c, list, q => choices(q, t, p));
  if (home < 1) dissolve(c, sky, q => {
    const move = ease(t, p.arranged, 2.2);
    camera(q, 480 + 34 * move, 270 + 5 * move, 1 + .13 * move, () => rooftop(q, t, p));
    faded(q, ease(t, p.record, .42), () => q.drawImage(cached("tape", () => plate(636, 540, recorder)), 0, 0, 636, 540));
  });
  const tap = during(t, p.mine, p.father + .76, .46);
  if (night < 1 && tap < 1) dissolve(c, home, q => atTable(q, t, p, true));
  if (tap) dissolve(c, tap, q => choices(q, t, p));
  if (again < 1) dissolve(c, night, q => {
    const watch = ease(t, p.three, p.there - p.three + 1.6);
    camera(q, 480 + 25 * watch, 270 - 6 * watch, 1 + .09 * watch, () => bedroom(q, t, during(t, p.three, p.why - .48, .91)));
  });
  dissolve(c, again, q => {
    const closer = through(t, [p.nobody, 1], [p.know, 1.12], [p.cell + .61, 1.47]);
    camera(q, 480, 257 + 13 / closer, closer, () => choices(q, t, p));
  });
}

// The membrane cups the free-living cell before closing behind it.
// Keep the two partners in view as we move in to see their genes.
function host(c: Pen, age: number, enter: number, sealed: number) {
  const lip = 338 - 177 * ease(enter, 0, .78);
  const cupOut = ease(enter, .03, .44);
  const fold = 321 + 137 * cupOut;
  const gap = 90 * (1 - ease(enter, .49, .51));
  const edge = `M${lip} ${265 - gap}C${lip} 94 415 39 578 42
    C819 37 907 127 895 264C890 412 766 471 580 475
    C387 480 ${lip} 418 ${lip} ${265 + gap}`;
  const cup = `C${lip} ${316 + 38 * cupOut} ${fold} ${305 + 62 * cupOut} ${fold} 265
    C${fold} ${225 - 67 * cupOut} ${lip} ${214 - 38 * cupOut} ${lip} ${265 - gap}`;
  const membrane = (path: string) => {
    c.save(); c.translate(538, 264);
    const centred = new Path2D();
    centred.addPath(new Path2D(path), new DOMMatrix().translate(-538, -264));
    surface(c, centred, 370, 231, mix(C.membrane, C.paper, .82));
    rim(c, centred, C.membrane, 5);
    c.restore();
  };
  if (sealed < 1) membrane(edge + cup);
  faded(c, sealed, () => membrane(edge + "Z"));
  nucleus(c, 548.5, 258, 159, { t: age });
}

// Follow the rightmost mitochondrion out of a section of a human cell.
// Fade back to its free-living ancestor, then forward to the transfers.
function inside(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const age = t - p.cell;
  const focus = ease(t, p.mito, p.ago - p.mito + .21);
  const ancient = ease(t, p.ago, p.alone - p.ago + .31);
  const apart = ease(t, p.ago + .47, Math.min(.91, p.alone - p.ago));
  const enter = ease(t, lerp(p.alone, p.then, .54), Math.max(.86, (p.then - p.alone) * .46 + .38));
  const closer = ease(t, p.then + .32, Math.max(.72, p.genes - p.then + .11));
  const showLoop = ease(t, p.kept, Math.min(1.22, p.total - p.kept));
  const body = 1 - ease(t, p.mito, .96);
  if (body) animalCell(c, 480 - 154 * focus, 267, 489 + 245 * focus, { t: age, alpha: body });
  if (t < p.mito) return;

  const sealed = ease(t, p.then + .38, .58);
  const lone = ancient * (1 - sealed);
  const x = lerp(644, 480, focus) - 332 * apart + 174 * enter - 32 * closer;
  const y = 265 + 6 * sin(age * 1.1);
  const w = lerp(67, 602, focus) - 394 * apart + 208 * closer;
  const angle = .22 * (1 - focus) - .17 * focus + .1 * lone * sin(age);
  faded(c, 1 - showLoop, () => {
    faded(c, ease(apart, .77, .23), () => {
      c.translate(-354 * closer, -265 * closer);
      c.scale(1 + closer, 1 + closer);
      host(c, age, enter, sealed);
    });
    bacterium(c, x, y, w, { t: age, angle, colour: C.proton, alpha: lone });
    mitochondrion(c, x, y, w, { t: age, angle, alpha: (1 - lone) * ease(focus, 0, .41) });
    say(c, tr("线粒体", "Mitochondrion"), x, 449, {
      size: 26, weight: 640, alpha: ease(t, p.mito, .32) * (1 - lone),
    });
    if (t >= p.genes) transfer(c, t, p);
  });
  if (t < p.kept) return;
  // The shared drawing's loop is at its left pole, -.3344 of its length.
  const fromX = x - w * .3344 * cos(angle), fromY = y - w * (.3344 * sin(angle) + .022);
  const paper = ease(t, p.total, .54);
  faded(c, paper, () => c.drawImage(cached("slip", () => plate(960, 540, sheet)), 0, 0, 960, 540));
  c.save();
  c.translate(lerp(fromX, 480, showLoop), lerp(fromY, 258, showLoop));
  c.scale(lerp(.072, 1, showLoop), lerp(.136, 1, showLoop));
  c.translate(-480, -258);
  dnaThread(c, oval(480, 258, rx, ry), 9, { t: age });
  const progress = clamp((t - p.kept) / (p.total - p.kept));
  for (let i = 0; i < n; i++) {
    const k = ease(progress, i * .87 / (n - 1), .13);
    faded(c, k, () => imprint(c, i, 1, paper));
  }
  count(c, ease(t, p.total, .42), tr("个基因", "genes"));
  c.restore();
}

function transfer(c: Pen, t: number, p: Plan) {
  say(c, tr("细胞核", "Nucleus"), 743, 449, { size: 26, weight: 640, alpha: ease(t, p.genes) });
  // The same cards as at supper. A few stand for many transfers.
  const at = Math.max(p.genes + .32, p.then + 1.06);
  const span = Math.max(.8, p.kept - at);
  for (let i = 0; i < 8; i++) {
    const k = clamp((t - at - i * .56 * span / 7) / (.44 * span));
    const x = lerp(153, 643 + (i % 2) * 32, k);
    const y = lerp(279, 199 + Math.floor(i / 2) * 34, k) - 146 * sin(PI * k);
    faded(c, ease(k, 0, .15), () => card(c, x, y, 1, 0));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const enter = ease(t, p.cell, .68);
  if (enter < 1) story(c, t, p);
  dissolve(c, enter, q => inside(q, t, p));
  say(c, tr("编出来的故事", "A made-up story"), 51, 41,
    { size: 23, weight: 650, align: "left", alpha: 1 - enter });
}
