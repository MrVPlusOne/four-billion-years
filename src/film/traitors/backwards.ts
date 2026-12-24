// Keep the two names in the same place. Once the direction reverses,
// follow the red piece from a single strand down one branch of a family.
import { tr } from "../../i18n";
import { helix } from "../../sims/cell-illustration";
import { bloom, fill, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, virus } from "../cells";
import { fission, oval, stain } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { protein } from "../molecules";
import { lobe } from "../molecules-art";
import { portrait } from "../shuffle/hidden-art";
import { egg, swimmer } from "../symbiosis/mothers-art";
import { fossils } from "./backwards-fossil";

const red = mix(C.selfish, C.ink, .19), slate = mix(C.machine, C.ink, .45);
const small = { size: 24, weight: 620 }, name = { size: 33, weight: 680 };
function plan(m: Moments) {
  const b = (zh: string, en: string) => m("backwards", zh, en);
  const i = (zh: string, en: string) => m("inherited", zh, en);
  return {
    start: m("backwards"), normal: b("平时", "Normally"), original: b("先照着", "a cell copies"),
    copy: b("抄出一张", "onto a slip"), build: b("再照着", "and works"),
    virus: b("这种病毒", "This virus"), rna: b("带来的", "carries its letters"),
    machine: b("它还自带", "And it brings"), back: b("能反过来", "one that copies backward"),
    dna: b("抄出 DNA", "into DNA"),
    then: b("然后", "Then it splices"), piece: b("把这一段", "that piece"), join: b("插进", "right into"),
    wide: b("从这时候起", "From then on"), split: b("细胞每分裂", "every time"),
    both: b("替它也抄", "for the virus too"),
    skin: m("inherited"), stop: i("到你为止", "it ends with you"), other: i("可要是碰巧", "But if"),
    sperm: i("精子", "sperm"), egg: i("卵子", "eggs"),
    child: i("传给孩子，", "passed on"), grandchildren: i("再传给", "and to the child's"),
    ask: i("有多少是这样来的", "how much of your own DNA"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const family = ease(t, p.skin, .84);
  const survey = ease(t, p.ask - .82, .82);
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, family, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, 1 - family, () => {
    const normal = ease(t, p.normal, .8), turn = ease(t, p.virus + .4, .5);
    faded(c, 1 - normal, () => {
      const near = ease(t, p.start, p.normal - p.start);
      for (const [u, v, d] of [[52, 53, 210], [815, 52, 119], [907, 482, 292], [160, 407, 88]])
        virus(c, u + 15 * Math.sin(t + d), v, d, { t, alpha: .21 });
      virus(c, 480, 264 + 4 * Math.cos(t), 256 + 90 * near, { t, angle: .24 * near });
    });
    const join = ease(t, p.then, .68);
    faded(c, normal * (1 - join), () => flow(c, t, p, turn));
    faded(c, join, () => insert(c, t, p, 1));
  });
  faded(c, family * (1 - survey), () => inheritance(c, t, p));
  faded(c, survey, () => fossils(c, t, m));
}

// Ease into each pass without racing over the middle bases.
function traverse(t: number, from: number, to: number) {
  const u = clamp((t - from) / (to - from));
  return .75 * u + .25 * ease(u, 0, 1);
}

// Hold the two words still. Only the direction of copying reverses.
function flow(c: Pen, t: number, p: Plan, turn: number) {
  const forward = ease(t, p.copy, .68) * (1 - turn), back = ease(t, p.back, .76);
  const dnaShown = ease(t, p.original) * (1 - turn) + ease(t, Math.min(p.dna, p.back + .69), .5);
  const rnaShown = forward + ease(t, p.rna);
  const style = { size: 52, weight: 700, align: "right" } as const;
  say(c, tr("平时", "Normally"), 480, 60, { ...name, alpha: 1 - ease(turn, 0, .48) });
  say(c, tr("这种病毒", "This virus"), 480, 60, { ...name, alpha: ease(turn, .49, .51) });
  say(c, "DNA", 432, 153, { ...style, color: slate, alpha: .52 + .48 * dnaShown });
  say(c, "RNA", 432, 391, { ...style, color: red, alpha: .52 + .48 * rnaShown });
  const bases = "AUGG";
  for (let i = 0; i < 4; i++) {
    const x = 511 + 63 * i;
    for (const isDNA of [true, false]) {
      const y = isDNA ? 153 : 391, ink = isDNA ? slate : red;
      faded(c, isDNA ? dnaShown : rnaShown, () => {
        fill(c, oval(x, y, 28, 34), mix(C.paper, ink, .14));
        line(c, oval(x, y, 28, 34), ink, 1.8);
        say(c, (isDNA ? "ATGG" : bases)[i], x, y, { size: 36, weight: 630, color: ink });
      });
    }
  }
  for (const up of [false, true]) {
    const u = up ? back : forward;
    faded(c, u, () => {
      c.translate(480, up ? 336 : 206);
      c.scale(1, up ? -1 : 1);
      const y = 128 * u;
      line(c, `M0 0V${y}l-19-22M0 ${y}l19-22`, up ? red : slate, 9);
    });
  }
  faded(c, ease(t, p.build) * (1 - turn), () => protein(c, 820, 391, 137, { t, folded: .95 }));
  virus(c, 147, 386, 129, { t, alpha: turn });
  faded(c, ease(t, p.machine), () => enzyme(c, 612, 267, 1.08));
}

function enzyme(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(-k, k);
  lobe(c, "reverse-copy", "M-45 0Q-51-26-29-29Q-19-48 3-35Q26-42 38-19L16-10L9 3L45 10Q51 38 16 35Q-3 48-19 32Q-48 32-45 0Z",
    [-49, -40, 48, 43], 71, C.machine, "M-31-9Q-25-26-12-19Q0-35 19-26M-25 16Q-15 6-3 19Q9 32 29 22");
  c.restore();
}

function stretch(c: Pen, x: number, y: number, w: number, ink: string) {
  c.save();
  c.translate(x, y);
  c.scale(w / 80, w / 80);
  helix(c, -40, 0, 80, 8, ink);
  c.restore();
}

function chromosome(c: Pen, x: number, y: number, w: number, { drop = 1, gap = 1, alpha = 1 } = {}) {
  const d = w / 3;
  for (const s of [-1, 1]) stretch(c, x + s * d * (.5 + gap * .5), y, d, slate);
  faded(c, alpha, () => {
    const v = y - d * .64 * (1 - drop);
    fill(c, oval(x, v, d * .55, d * .2), wash(C.selfish, .2));
    stretch(c, x, v, d, C.selfish);
  });
}

function insert(c: Pen, t: number, p: Plan, alpha: number) {
  const pull = ease(t, p.wide, 1.47);
  const open = ease(t, p.piece, p.join - p.piece + .44);
  const drop = ease(t, p.join, .96);
  const start = Math.max(p.wide + 1.35, p.split);
  const copied = traverse(t, start + .37, start + 1.29);
  const split = ease(t, start + 1.18, Math.max(1.26, p.both - start - .84));
  const { k, gap, copy } = fission(split);
  const d = 569, spread = (50 + 24 * k + gap) * copy * d / 200;
  const y = 333 - 82 * pull;
  const w = lerp(864, 377 - 76 * ease(t, start, .67), pull);
  const offset = 36 * ease(t, start, .6) * (1 - ease(spread, 99, 91));
  animalCell(c, 480, y, d + 435 * (1 - pull), { t, divide: split, alpha: pull, cut: .83 });
  // First copy the entire chromosome. Keep the two rows apart until
  // the nuclei are far enough out that each copy can sit on its own.
  faded(c, pull, () => {
    const lens = new Path2D();
    for (const s of [-1, 1]) lens.addPath(oval(480 + s * spread, y + s * offset, w * .552, w * .203));
    line(c, lens, slate, 4);
    fill(c, lens, mix(C.water, C.paper, .6));
    c.clip(lens);
    c.translate(480, y);
    faded(c, .42, () => stain(c, w * .58 + spread, w * .22 + offset, false));
  });
  faded(c, ease(t, p.then + .54, .54), () =>
    chromosome(c, 480 - spread, y - offset, w, { drop, gap: open, alpha }));
  if (copied) {
    c.save();
    c.beginPath();
    c.rect(480 + spread - w * .51, 0, w * copied * 1.02, H);
    c.clip();
    chromosome(c, 480 + spread, y + offset, w);
    c.restore();
  }
  const both = ease(t, p.both + .16, .55);
  for (const s of [-1, 1]) ring(c, 480 + s * spread, y, 64, 29, both, red);
  faded(c, 1 - ease(pull, 0, .49), () => {
    say(c, tr("病毒的 DNA", "Viral DNA"), 480, 80 + 184 * drop, { ...small, color: red, alpha });
    say(c, tr("细胞的 DNA", "Cell DNA"), 203, 410, { ...small, alpha: ease(t, p.piece) });
    for (const s of [-1, 1]) {
      const x = 480 + 144 * s;
      const join = ease(drop, .65, .35);
      faded(c, join, () => line(c, `M${x} 318l-8 13 16 4-8 13`, red, 3.6));
    }
  });
}

function inheritance(c: Pen, t: number, p: Plan) {
  const other = ease(t, p.other, .82);
  faded(c, 1 - other, () => {
    const stop = ease(t, p.stop, .57);
    for (let row = -1; row <= 1; row++) for (let i = -1; i <= 1; i++) {
      const x = 480 + 446 * i + 213 * row, y = 217 + 199 * row + 9 * Math.sin(i * 4 + row);
      if (x < -220 || x > 1180) continue;
      animalCell(c, x, y, 459 + i * 11, { t: t + i, shape: "skin", alpha: i || row ? .21 : 1 });
    }
    fill(c, oval(480, 217, 183, 62), C.paper);
    chromosome(c, 480, 217, 331);
    const paper = cached("skin-label", () => plate(354, 137, q => {
      bloom(q, 177, 68, 151, 47, C.paper, 1, 321);
      bloom(q, 177, 68, 122, 32, C.paper, .93, 441);
    }));
    faded(c, stop, () => c.drawImage(paper, 303, 363, 354, 137));
    say(c, tr("皮肤", "Skin"), 480, 81, { ...name, alpha: ease(t, p.skin + .8) });
    drawn(c, "M480 287V384", 97, stop, red, 4);
    drawn(c, "M429 384H531", 102, ease(stop, .49, .51), red, 7);
    say(c, tr("到你为止", "Ends with you"), 480, 431, { ...small, alpha: stop });
  });
  faded(c, other, () => family(c, t, p));
}

function family(c: Pen, t: number, p: Plan) {
  const sperm = ease(t, p.sperm, .55), ovum = ease(t, p.egg, .55);
  const rise = ease(t, p.child + .4, .67), next = ease(t, Math.max(p.grandchildren, p.child + 1.55), .81);
  faded(c, 1 - sperm, () => {
    animalCell(c, 480, 257, 442, { t });
    fill(c, oval(480, 257, 171, 75), C.paper);
    chromosome(c, 480, 257, 310);
  });
  faded(c, sperm * (1 - rise), () => {
    // Fold the tail back under the enlarged head to keep its beat in view.
    const beat = 17 * Math.sin(t * 3.1);
    const tail = `M209 257C140 304 51 308 79 ${383 + beat}
      C106 ${453 + beat} 288 ${313 - beat} 375 ${428 + beat}`;
    line(c, tail, slate, 9);
    line(c, tail, C.water, 4);
    c.save(); c.translate(202, 261); c.rotate(2.57); c.scale(.88, .88);
    c.save(); c.translate(195, 0);
    swimmer(c, t, 0, 1);
    c.restore();
    fill(c, oval(-101, 0, 69, 24), C.paper);
    chromosome(c, -101, 0, 116);
    c.restore();
    say(c, tr("精子", "Sperm"), 287, 76, name);
    say(c, tr("或者", "or"), 455, 252, { ...small, alpha: ovum });
    say(c, tr("卵子", "Egg"), 704, 76, { ...name, alpha: ovum });
  });
  faded(c, ovum * (1 - rise), () => {
    c.save(); c.translate(704, 278); c.scale(.45, .45);
    egg(c, t, 0, 0, 0);
    c.restore();
    fill(c, oval(704, 278, 149, 57), C.paper);
    chromosome(c, 704, 278, 260);
  });
  faded(c, rise, () => {
    const x = 480 - 278 * next, y = 100 + 43 * next;
    portrait(c, "long", x, y, 240 - 60 * next);
    chromosome(c, x, 365, 298 - 66 * next);
    say(c, tr("孩子", "Child"), x, 444, name);
  });
  faded(c, next, () => {
    drawn(c, "M337 259H384Q411 259 411 222V182H478M411 232V337H478", 360, next, slate, 4);
    for (const i of [0, 1]) {
      const y = 178 + 160 * i;
      portrait(c, i ? "short" : "child", 551, y - 65, 125);
      chromosome(c, 763, y, 241, i ? { gap: 0, alpha: 0 } : {});
    }
    say(c, tr("孙辈", "Grandchildren"), 680, 444, name);
  });
}
