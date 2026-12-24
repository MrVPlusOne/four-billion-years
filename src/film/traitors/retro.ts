// The same short piece of DNA at three scales. Its dark flanks belong to
// the chromosome it landed in. Both come along on every subsequent copy.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { edge } from "../cells-art";
import { walk } from "../development/elephant-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread, machine } from "../molecules";
import { grass, savanna } from "../replicators/giraffe-scenes";

const { sin, cos, PI } = Math;
const ink = edge(C.membrane), green = mix(C.ok, C.membrane, .24);
const copies = Array.from({ length: 19 }, (_, i) => ({
  row: Math.floor(i / 5), col: i % 5 - (i >= 15 ? 1.5 : 2),
}));

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("retrocopy", zh, en);
  return {
    start: m("retrocopy"), nineteen: a("十九份", "nineteen"),
    look: a("看它们的样子", "From the look"), think: a("有人推测", "scientists think"),
    first: a("开头那一份", "the first one"), note: a("有一张", "A note"),
    p53: a("p53", "p53"), catch: a("碰巧被", "happened to get"),
    copy: a("反着抄了一回", "copied backward"), dna: a("抄成 DNA", "into DNA"),
    land: a("落在了别的地方", "and landed"), later: a("后来", "Later,"),
    sides: a("又连着旁边的字", "along with the letters"),
    repeat: a("一起抄了好多份", "it was copied"), reverse: a("反着抄，本来", "Copying backward"),
    guards: a("是看住叛徒", "the guards"),
  };
}
type Plan = ReturnType<typeof plan>;

function dashed(c: Pen, d: string, alpha: number) {
  faded(c, alpha, () => {
    c.setLineDash([7, 8]);
    line(c, d, ink, 2.3);
  });
}

// The nineteen are a collection of aligned stretches, not a map of
// their positions or the order in which the duplications happened.
// The central block is always p53. Only the DNA at the new site
// supplies the two short flanks that accompany each later copy.
function block(c: Pen, x: number, y: number, w: number, note = false, sides = 0) {
  const tile = (cx: number, width: number, color: string) => {
    const d = new Path2D();
    d.roundRect(cx - width / 2, y - w * .16, width, w * .32, w * .042);
    fill(c, d, mix(color, C.paper, .23)); line(c, d, edge(color), Math.max(1.2, w * .015));
    line(c, `M${cx - width * .4} ${y - w * .093}h${width * .8}`, wash(C.paper, .47), w * .023);
  };
  faded(c, sides, () => {
    for (const s of [-1, 1]) tile(x + s * .67 * w, w * .27, C.machine);
  });
  tile(x, w, note ? C.energy : green);
}

function sample(c: Pen, x: number, y: number, scale: number, alpha: number) {
  faded(c, alpha, () => block(c, x, y, 50 * scale, false, 1));
}

function count(c: Pen, x: number, y: number, alpha: number) {
  const name = tr("份副本", "extra copies"), start = x - (lang() === "en" ? 120 : 80);
  say(c, "19", start, y, { size: 64, weight: 740, color: edge(green), align: "left", alpha });
  say(c, name, start + 84, y + 6, { size: 30, weight: 600, align: "left", alpha });
}

function opening(c: Pen, t: number, p: Plan) {
  const k = ease(t, p.look, 1.42), enter = ease(t, p.first, .91);
  if (k < 1) {
    // The last step of the elephant's walk in the earlier comparison.
    const step = clamp((t - p.start) / 2.5);
    const seconds = 1.02 - 1.15 * (1 - step) ** 2;
    const x = 326 + (seconds - 1.02) * .69 * 324 / 3.55;
    // The acacia under the count takes the place of the last green branch.
    savanna(c, 346, 1.04, 316);
    c.drawImage(cached("sky paper", () => plate(462, 458, q => {
      for (let i = 0; i < 9; i++) bloom(q, 316, i * 32 - 18, 176, 92, C.paper, .67, 46 + i);
    })), 498, 0, 462, 458);
    c.save();
    c.translate(x, 457);
    bloom(c, -16, 0, 281, 14, C.ink, .5, 29);
    c.scale(.69, .69 * (1 + .004 * sin(t * 1.78))); c.translate(-500, -702);
    walk(c, seconds);
    c.restore();
    c.save(); c.translate(480, 0); grass(c, t, 460); c.restore();
  }
  faded(c, k, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    const x = lerp(257, 480, enter);
    animalCell(c, x, 259, (332 + 93 * k) * 3.3 ** enter, { t });
  });
  const show = ease(t, p.nineteen, .52) * (1 - ease(enter, .02, .55));
  const x = lerp(758, 700, k);
  count(c, x, lerp(88, 115, k), show);
  for (const { row, col } of copies) {
    sample(c, x + col * lerp(61, 84, k), lerp(155, 196, k) + row * lerp(37, 81, k),
      lerp(.6, .86, k), show);
  }
  dashed(c, "M482 168Q480 259 451 259H323M482 407Q480 259 451 259",
    during(t, p.think, p.first + .32));
}

function water(c: Pen, t: number) {
  c.drawImage(cached("nuclear wash", () => plate(960, 540, q => {
    q.drawImage(ground("water"), 0, 0, 960, 540);
    const rand = brushRandom(732);
    for (let i = 0; i < 18; i++) {
      const x = rand() * 980, y = i % 2 ? 562 : -26;
      bloom(q, x, y, 62 + 148 * rand(), 46 + 117 * rand(), i % 3 ? C.machine : C.membrane, .18, 15 + i);
    }
    bloom(q, 501, 226, 462, 176, C.paper, .69, 76);
    bloom(q, 392, 321, 404, 170, C.paper, .38, 902);
    grain(q, new Path2D("M0 0H960V540H0Z"), .34);
  })), 0, 0);
  const shift = 4 * sin(t * .42);
  dnaThread(c, `M-61 454Q28 417 63 503T270 ${539 + shift}T587 588T1072 431`, 31, { t, alpha: .19 });
  dnaThread(c, `M422 -72C560 104 720 ${-74 + shift} 863 62S952 268 1051 113`, 22, { t, alpha: .13 });
  for (let i = 1; i < 65; i++) {
    const x = 480 + (456 + i % 9 * 7) * sin(i * 9.4 + i * i), y = 277 + 236 * cos(i * 1.6);
    dot(c, x + 7 * cos(i * 7 + t * .67), y + 9 * sin(1.1 * t + i), 1 + i % 6, wash(C.machine, .23));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.lineCap = c.lineJoin = "round";
  const inside = ease(t, p.first, .95);
  if (inside < 1) opening(c, t, p);
  faded(c, inside, () => {
    water(c, t);
    insertion(c, t, p);
  });
  say(c, tr("推测", "One possible explanation"), 480, 54,
    { size: 35, weight: 720, color: ink, alpha: ease(t, p.think) });
}

function copier(c: Pen, x: number, y: number, size: number, t: number, grip: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-PI / 2);
  machine(c, 0, 0, size, { t, shape: "claw", ink: mix(C.machine, C.membrane, .37), open: 1 - .92 * grip });
  c.restore();
}

function insertion(c: Pen, t: number, p: Plan) {
  const slip = ease(t, p.note, Math.max(.86, p.p53 - p.note + .46));
  const tool = ease(t, p.catch, .69), copy = ease(t, p.copy, Math.max(.73, p.dna - p.copy + .38));
  const land = ease(t, p.land, .96), flank = ease(t, p.sides, .63);
  const repeat = ease(t, p.repeat, 1.13);
  const title = { size: 31, weight: 650 };
  faded(c, 1 - ease(t, p.land, .66), () => {
    dnaThread(c, "M53 182H142M330 182H423M531 182Q694 159 876 181", 25, { t });
    // This second stretch of the resident DNA supplies the copying enzyme.
    line(c, "M426 182H528", ink, 37);
    line(c, "M426 182H528", C.machine, 30);
    line(c, "M429 173H526", wash(C.paper, .7), 4);
    block(c, 236, 182, 183);
    say(c, tr("p53 基因", "p53 gene"), 236, 119, title);
    faded(c, slip, () => {
      const y = 182 + 145 * slip;
      block(c, 236, y, 183, true);
      say(c, tr("RNA 纸条", "RNA note"), 236, y + 63, title);
    });
    faded(c, tool, () => {
      copier(c, 477, 182 + 123 * tool, 84 + 73 * tool, t, copy);
      say(c, tr("抄写机", "Copier"), 477, 119, title);
      line(c, "M354 327H398", ink, 4);
      faded(c, copy, () => line(c, "M556 327H611l-13-10M611 327l-13 10", ink, 4));
    });
  });
  const explanation = ease(t, p.catch, .62) * (1 - ease(t, p.later, .66));
  say(c, tr("细胞里自带的，这回没有病毒", "Already in the cell, no virus this time"), 480, 456,
    { size: 26, weight: 600, alpha: explanation });
  const x = lerp(737, 480, land), y = lerp(327, 262, land);
  faded(c, land * (1 - repeat), () => {
    for (const s of [-1, 1]) {
      dnaThread(c, `M${480 + s * 95} 262h${s * 300}`, 30, { t });
    }
    say(c, tr("邻近的 DNA", "Neighbouring DNA"), 480, 387, { ...title, alpha: flank });
  });
  faded(c, copy, () => {
    block(c, x, y, lerp(183, 90, repeat), false, flank);
    say(c, "DNA", x, y - 71, { ...title, alpha: 1 - repeat });
  });
  // The landing site becomes one of the nineteen, never a twentieth.
  const total = clamp((t - p.repeat - .52) / Math.max(1.87, p.reverse - p.repeat + .24));
  let n = 1;
  for (const { row, col } of copies) {
    if (row === 1 && col === 0) continue;
    const step = ease(total, (n++ - 1) * .05, .14);
    faded(c, step, () => block(c, 480 + 173 * col, 262 + 57 * (row - 1), 90 * (.58 + .42 * step), false, 1));
  }
  count(c, 480, 126, ease(total, .96, .04));
  faded(c, ease(t, p.guards, .68), () => {
    for (const x of [353, 607]) {
      machine(c, x, 452, 81, { t, shape: "double", ink: edge(C.machine) });
      for (const side of [-1, 1]) machine(c, x + side * 25, 469, 49, { t, shape: "double" });
    }
    say(c, "p53", 480, 456, title);
  });
}
