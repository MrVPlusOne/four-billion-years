// A year without another crisis, and the difference between changing
// someone's blood-making cells and changing what their child can inherit.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { cas9, dna } from "../molecules";
import { glide } from "../origami/sickle-art";
import { dissolve } from "../traitors/ending-tools";
import { familyTree } from "../traitors/siblings";
import { lanterns, shore } from "./patients-art";

const { sin, cos } = Math;
const green = mix(C.ok, C.ink, .26);
const blue = mix(C.membrane, C.ink, .17);
const red = mix(C.selfish, C.ink, .28);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("twentynine", zh, en);
  const b = (zh: string, en: string) => m("child", zh, en);
  return {
    result: a("有二十八个", "twenty-eight"),
    year: a("至少有整整一年", "at least a full year"),
    price: a("代价也不小", "It comes at a price"), before: a("治疗以前", "Before the treatment"),
    chemo: a("得先用化疗", "chemotherapy"), empty: a("把骨髓清空", "clear out the bone marrow"),
    future: a("以后会怎样", "And how it goes"), watch: a("还得接着看", "we'll have to keep watching"),
    after: m("child"), patient: b("有位病人", "a patient"), wish: b("想要孩子了", "wants to have a child"),
    ask: b("孩子会继承", "Will the child inherit"),
    cells: b("你身上的细胞", "Your cells"), split: b("早早就分了家", "split into families"),
    one: b("有一支", "One branch"), blood: b("一辈子造血", "making blood"),
    other: b("另一支", "Another"), sperm: b("精子", "sperm"), egg: b("卵子", "or eggs"),
    scissors: b("这一剪", "The cut"), cut: b("剪的是造血的那一支", "the branch that makes blood"),
    letter: b("那个写错了的字母", "the letter that was wrong"),
    pass: b("还是可能传给孩子", "can still be passed on"), end: m("plate"),
  };
}
type Plan = ReturnType<typeof plan>;

function year(c: Pen, t: number, p: Plan) {
  const result = ease(t, p.result, .61);
  lanterns(c, t, clamp((t - p.year) / (p.price - p.year)), result);
  say(c, tr("真的病人", "Real patients"), 480, 48, {
    size: 30, weight: 660, alpha: 1 - ease(t, p.year, .45),
  });
  const count = { size: 63, weight: 720, halo: false };
  const x = 480 + 64 * result;
  say(c, "29", x, 96, count);
  faded(c, result, () => {
    say(c, "28", x - 128, 96, { ...count, color: green });
    line(c, `M${x - 76} 126l24 -64`, C.inkSoft, 3);
  });
  faded(c, ease(t, p.year, .43), () => {
    say(c, tr("至少一年，没有剧痛发作", "At least a year without a severe attack"), 480, 180,
      { size: 34, weight: 680 });
  });
}

// Proximal femur after Gray's Anatomy, fig. 243 (1918, public domain).
// The shaft continues off the page. The exposed spongy bone holds red marrow.
const bone = new Path2D(`M164 288Q99 288 82 278C8 237 12 119 69 68C130 13 229 21 286 84
  Q301 108 298 172Q319 191 360 145L398 126Q448 99 467 154L502 215Q525 283 493 362
  C463 443 437 494 424 562Q422 598 404 615L371 1053H204L237 664Q243 438 225 378Q211 313 164 288Z`);
const hollow = new Path2D(`M165 256C89 257 55 220 57 163C57 68 186 28 257 104
  C280 131 256 191 298 202Q335 214 385 155Q434 114 474 230C502 332 395 398 365 547
  L300 829L288 537C286 408 253 282 165 256Z`);
const umber = mix(C.ink, C.proton, .34);
const cream = mix(C.energy, C.paper, .77);
const deep = mix(C.ink, C.selfish, .18);

const section = () => cached("section", () => plate(530, 925, c => {
  const r = brushRandom(476);
  fill(c, bone, cream);
  c.save(); c.clip(bone);
  for (let i = 0; i < 36; i++) {
    const x = r() * 500, y = r() * 920;
    bloom(c, x, y, 96, 121, x < 280 ? C.card : umber, .22, 47 + i);
  }
  line(c, bone, wash(umber, .43), 15);
  line(c, bone, wash(C.paper, .72), 9);
  for (let i = 0; i < 108; i++) {
    const x = 230 + r() * 180, y = 440 + r() * 427;
    line(c, `M${x} ${y}q-1 47 -9 ${34 + r() * 124}`, wash(umber, .29), .54 + r());
  }
  for (let i = 0; i < 28; i++) {
    const x = 500 - 2.5 * i;
    line(c, `M${x} ${217 + r() * 45}q13 54 -47 ${112 + r() * 53}`, wash(umber, .54), .81);
  }
  // Trabeculae. Bony struts wrap around irregular pockets of marrow.
  line(c, hollow, mix(umber, C.energy, .26), 30);
  for (let j = 0; j < 39; j++) for (let i = 0; i < 40; i++) {
    const x = 13 * i + r() * 11, y = 12 * j + r() * 9;
    c.save(); c.translate(x, y); c.rotate(-.82 + r());
    c.scale(.5 + r(), .41 + .68 * r());
    const pocket = "M-7 2Q-12-4 0-6Q10-7 8 1Q4 8-7 2Z";
    fill(c, pocket, wash(umber, .63));
    line(c, "M-13 0Q-8-3-5 2Q-1 9 10-1L15-1M-7 2Q-3-7-6-9", cream, 2.2);
    c.restore();
  }
  grain(c, bone, .77);
  fill(c, hollow, deep);
  grain(c, hollow, .32);
  line(c, hollow, umber, 4);
  c.restore();
  line(c, bone, umber, 2.2);
}));

const tissue = (fresh: boolean) => cached("marrow" + fresh, () => plate(500, 700, b => {
  const r = brushRandom(fresh ? 713 : 251);
  for (let i = 0; i < 53; i++)
    bloom(b, 490 * r(), 667 * r(), 33, 63, i % 2 ? C.ink : C.energy, .13, i + 1);
  for (let i = 0; i < 650; i++) {
    const x = 478 * r(), y = 680 * r(), radius = r() * 9 + 5;
    dot(b, x, y, radius, wash(fresh ? C.ok : C.proton, .3 * r() + .14));
    dot(b, x - 1, y + 1, radius * .49, wash(deep, r() * .4));
  }
  grain(b, hollow, .41);
}));

const nests = [[108, 196, 53], [135, 132, 64], [180, 189, 79], [210, 118, 56],
  [250, 222, 51], [308, 275, 86], [362, 223, 48], [411, 196, 52], [421, 283, 74],
  [351, 349, 66], [334, 411, 46], [328, 473, 52]];

function edited(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, mix(C.ok, C.paper, .34));
  line(c, oval(x, y, r), green, 1.8);
  dot(c, x - .06 * r, y, .65 * r, C.ok);
  dot(c, x - .21 * r, y - .3 * r, .13 * r, C.water);
}

function infusion(c: Pen, t: number, life: number) {
  const bag = new Path2D("M731 109Q788 96 845 109Q861 170 848 233L802 246V263H774V246L728 233Q712 170 731 109Z");
  line(c, "M769 102Q788 69 807 102", C.inkSoft, 3);
  fill(c, bag, C.water);
  c.save(); c.clip(bag);
  const level = 144 + life * 95;
  fill(c, `M708 ${level}q72 7 156 0V266H708Z`, mix(C.selfish, C.paper, .54));
  for (let j = 0; j < 9; j++) {
    const x = 750 + j % 3 * 35 + 5 * sin(j * 8 + t);
    const y = 157 + Math.floor(j / 3) * 32 + life * 92;
    faded(c, 1 - ease(y, 217, 20), () => edited(c, x, y, 11));
  }
  line(c, "M738 124Q723 172 736 219M839 126Q849 166 844 187", C.card, 4);
  c.restore();
  line(c, bag, C.inkSoft, 2);
  const tubing = "M788 263C788 483 582 417 451 239";
  const full = 1 - ease(life, .77, .23);
  line(c, tubing, wash(red, full), 24);
  line(c, tubing, wash(mix(C.selfish, C.paper, .5), full), 20);
  line(c, tubing, wash(C.paper, .49 * full), 5);
  for (const delay of [0, .15, .3]) {
    const u = clamp((life - delay) / .44), v = 1 - u;
    const x = 788 * v ** 3 + 3 * 788 * v * v * u + 3 * 582 * u * u * v + 451 * u ** 3;
    const y = 263 * v ** 3 + 3 * 483 * v * v * u + 3 * 417 * u * u * v + 239 * u ** 3;
    faded(c, ease(u, 0, .12) * (1 - ease(u, .92, .08)), () => edited(c, x, y, 11));
  }
}

// These positions are independent of the original population. Each pair
// spreads from an arriving green cell into the cleared marrow.
const colonies = [[373, 244], [288, 290], [167, 126], [378, 336], [427, 213], [158, 205]];

function marrow(c: Pen, t: number, p: Plan) {
  const drain = ease(t, p.chemo + .36, p.empty - p.chemo + .19);
  const life = clamp((t - p.future) / (p.after - p.future - .54));
  const pull = ease(t, p.price, p.before - p.price + 1.3);
  c.drawImage(ground(), 0, 0, 960, 540);
  c.save(); c.translate(257, 244); c.rotate(-.65); c.scale(1.08 - .08 * pull, 1.08 - .08 * pull); c.translate(-163, -161);
  c.drawImage(section(), 0, 0, 530, 925);
  c.clip(hollow);
  faded(c, 1 - drain, () => {
    fill(c, hollow, red);
    c.drawImage(tissue(false), 0, 0, 500, 700);
    for (const [i, [u, v, d]] of nests.entries()) {
      const x = u + 3 * sin(i + t), y = v + 4 * cos(i * 1.3 + t);
      if (i % 3) animalCell(c, x, y, d, { t: t + i, angle: i });
      else redBloodCell(c, x, y, d, { t, angle: i * .17 });
    }
  });
  faded(c, ease(life, .5, .49), () => {
    fill(c, hollow, mix(C.ink, C.ok, .38));
    c.drawImage(tissue(true), 0, 0, 500, 700);
  });
  for (const [j, [x, y]] of colonies.entries()) {
    const spread = ease(life, .4 + .07 * j, .22);
    const split = ease(life, .65 + .045 * j, .17);
    faded(c, ease(spread, 0, .25), () => {
      const u = lerp(320, x, spread), v = lerp(274, y, spread);
      for (const side of [-1, 1]) {
        const r = 10 + 13 * spread - 7 * split;
        if (side === 1 && !split) continue;
        edited(c, u + side * 18 * split, v + side * 9 * split, r);
      }
    });
  }
  c.restore();
  const chemo = during(t, p.chemo, p.future + .15, .45);
  say(c, tr("化疗", "Chemotherapy"), 772, 59, { weight: 690, size: 30, color: red, alpha: chemo });
  faded(c, ease(t, p.future, .51), () => {
    infusion(c, t, life);
    say(c, tr("改过的细胞", "Edited cells"), 786, 56, { weight: 670, size: 30, color: green });
  });
  faded(c, ease(t, p.before), () => {
    line(c, "M180 257L169 361V384", C.paper, 5);
    line(c, "M180 257L169 361V384", C.ink, 1.8);
    dot(c, 180, 257, 6, C.paper);
    dot(c, 180, 257, 4, C.ink);
    say(c, tr("骨髓", "Bone marrow"), 169, 413, { size: 29, weight: 650 });
  });
}

function blood(c: Pen, t: number, p: Plan) {
  const make = ease(t, p.one, p.blood - p.one + .26);
  const cells = ease(t, p.blood, .59);
  for (const [i, x] of [134, 249, 364].entries()) {
    const y = i === 1 ? 364 : 333;
    const path = `M249 214C249 278 ${x} 249 ${x} ${y}`;
    drawn(c, path, 184, make, green, 7);
    drawn(c, path, 184, make, mix(green, C.paper, .56), 3);
    faded(c, cells, () => {
      redBloodCell(c, x, y + 3 * sin(t + i), 110 - i * 6, { t, angle: .48 * (1 - i) + .13 * sin(i + t) });
    });
  }
  say(c, tr("造血", "Making blood"), 249, 444, { size: 27, weight: 650, color: green, alpha: cells });
}

function detail(c: Pen, x: number, ink: string) {
  const lens = oval(x, 196, 116, 75);
  fill(c, lens, C.paper);
  line(c, lens, ink, 2.4);
}

// The switch is distinct from the letter in the adult hemoglobin gene.
// Use the blue, striped switch and diagonal nick of the lecture.
function switchCut(c: Pen, t: number, p: Plan) {
  const tool = ease(t, p.scissors, .69);
  const close = ease(t, p.cut, .53), release = ease(t, p.cut + .67, .6);
  faded(c, tool, () => {
    detail(c, 249, green);
    c.translate(249, 196);
    const item = new Path2D();
    item.roundRect(-63, -27, 126, 54, 10);
    line(c, "M-98 -6H98M-98 6H98", C.ink, 3);
    fill(c, item, mix(C.membrane, C.dead, close));
    line(c, item, C.ink, 2.6);
    for (let j = -2; j <= 2; j++) line(c, `M${j * 18} -17v34`, C.water, 4);
    drawn(c, "M17 -42L-18 42", 92, close, C.paper, 15);
    drawn(c, "M17 -42L-18 42", 92, close, C.ink, 4);
    c.save();
    c.translate(0, -113 * (1 - tool + release));
    cas9(c, 3, 0, 178, { t, open: 1 - close + release, guide: "", alpha: 1 - release });
    faded(c, 1 - release, () => {
      line(c, "M-51-9H53", C.energy, 7);
      for (const side of [-1, 1]) {
        c.save();
        c.rotate(.35);
        c.scale(side, side);
        c.translate(0, -42 * (1 - close));
        const steel = "M-16-37L15-37L9-7L-3 3Z";
        fill(c, steel, C.water);
        line(c, steel, C.ink, 2.2);
        line(c, "M-12-32L-2-3L7-9", C.machine, 3);
        c.restore();
      }
    });
    c.restore();
    say(c, tr("剪坏的开关", "Cut switch"), 0, -107, { size: 26, weight: 670, color: green, alpha: ease(t, p.cut + 1.25, .41) });
  });
}

function tree(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const grow = ease(t, p.split, p.one - p.split + .23);
  const fork = lerp(p.split, p.one, .46);
  const focus = grow * (1 - ease(t, p.one, Math.max(1.5, p.blood - p.one + .5)));
  c.save();
  c.translate(480, focus * 37);
  c.scale(1 + .32 * focus, 1 + .32 * focus);
  c.translate(-480, 0);
  blood(c, t, p);
  familyTree(c, t, {
    left: ease(t, fork, p.one - fork + .24), right: ease(t, fork + .08, p.one - fork + .24),
    sperm: ease(t, p.sperm, .49), egg: ease(t, p.egg), skin: 0, genes: 0, care: 0, copies: 0, pass: 0,
  }, { y: lerp(252, 89, grow), d: lerp(352, 137, grow), phase: 2 * grow });
  c.restore();
  faded(c, 1 - ease(t, p.sperm, .45), () => ring(c, 711, 196, 113, 75, ease(t, p.other, .72), blue));
  switchCut(c, t, p);
  faded(c, ease(t, p.letter, .48), () => detail(c, 711, blue));
}

function letter(c: Pen, t: number, p: Plan, pass: number) {
  const see = ease(t, p.letter, .48);
  if (!see) return;
  const x = lerp(711, 240, pass), y = lerp(203, 287, pass);
  faded(c, see, () => {
    // The coding-strand sickle codon. Only the middle letter differs.
    const pitch = lerp(56, 71, pass), d = 1.5 * pitch;
    dna(c, [[x - d, y + .62 * pitch], [x + d, y + .62 * pitch]], { seq: "GTG", strands: [blue, null] });
    ring(c, x, y, pitch * .55, pitch * .72, ease(t, p.letter + .29, .64));
    say(c, tr("写错的字母", "Wrong letter"), 711, 92, { weight: 660, size: 25, color: red, alpha: 1 - ease(pass, 0, .15) });
    say(c, tr("可能传给孩子", "Can pass to a child"), 240, 391, { weight: 670, size: 28, alpha: ease(pass, .62, .32) });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const price = ease(t, Math.max(p.price, p.year + 3.54), .76);
  const horizon = ease(t, Math.max(p.watch + .61, p.after - .59), .93);
  const explain = ease(t, p.cells - .14, .73);
  const pass = glide(t, p.pass, p.pass + clamp(p.end - p.pass - 1.55, .78, 1.4));
  if (price < 1) {
    c.drawImage(ground(), 0, 0, 960, 540);
    dissolve(c, ease(t, m("twentynine"), .79), q => year(q, t, p));
    say(c, tr("真的病人", "Real patients"), 480, 48, { size: 30, weight: 660, alpha: 1 - ease(t, m("twentynine"), .79) });
  }
  if (horizon < 1) dissolve(c, price, q => marrow(q, t, p));
  if (horizon && (explain < 1 || t > p.pass)) {
    const show = ease(t, p.after, p.patient - p.after + .22);
    const wide = ease(t, p.wish, Math.min(.68, p.ask - p.wish));
    if (wide < 1) dissolve(c, horizon, q => shore(q, t, show, false));
    dissolve(c, wide, q => shore(q, t, show, true));
  }
  dissolve(c, explain * (1 - pass), q => tree(q, t, p));
  letter(c, t, p, pass);
  faded(c, ease(t, p.end - .62, .62), () => c.drawImage(ground("water"), 0, 0, 960, 540));
}
