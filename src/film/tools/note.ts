// Follow the gold strip, keeping the machine on the same side of it each time.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { spike, virus } from "../cells";
import type { Moments } from "../film";
import { C, W, H, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { chain, dna, ribosome, slip } from "../molecules";
import type { Point } from "../molecules-art";
import { bubble, cell, lamp, vial } from "./note-cell";
import { laboratory } from "./note-lab";

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("slip", zh, en);
  const a = (zh: string, en: string) => m("alarm", zh, en);
  const k = (zh: string, en: string) => m("kariko", zh, en);
  return {
    make: s("细胞平时", "To make a protein"),
    template: s("照着 DNA", "from its DNA"),
    copy: s("抄一张纸条", "the instructions from"),
    name: s("叫信使 RNA", "called messenger RNA"),
    read: s("机器读着", "A machine reads"),
    beads: s("把一颗颗珠子", "and builds the protein"),
    vaccine: s("疫苗送进去的", "What the vaccine"),
    recipe: s("上面只写着", "with instructions"),
    spike: s("病毒表面", "a spike on"),
    wrap: s("纸条装在", "The slip is packed"),
    swallow: s("细胞把油泡", "The cell swallows"),
    break: s("油泡破开", "the bubble breaks"),
    out: s("纸条就漏", "and the slip gets out"),
    simple: m("alarm"), years: a("可很多年", "but for years"),
    enter: a("纸条一进去", "As soon as the slip"),
    bell: a("细胞就拉响", "the cell sounded"),
    few: a("那根刺", "and hardly made"),
    found: a("后来", "Then two people"),
    quieter: a("让警报不那么响", "to turn the alarm down"),
    ask: a("他们改动了什么", "What did they change"),
    answer: m("kariko"), own: k("细胞自己的 RNA", "In a cell's own RNA"),
    some: k("有些字母上", "some of the letters"),
    change: k("一点小改动", "little changes"),
    choose: k("把纸条上的", "So take one"),
    replace: k("全换成改过的", "and use a changed"),
    check: k("细胞一看", "To the cell"),
    quiet: k("警报就小多了", "The alarm gets"),
    again: k("机器照样", "and the machine"),
    lab: k("研究这件事", "Katalin Karikó"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.lineCap = c.lineJoin = "round";
  if (t < p.lab + .82) {
    c.drawImage(ground("water"), 0, 0, W, H);
    if (t < p.vaccine + 1) lesson(c, t, p);
    if (t >= p.vaccine && t < p.ask) delivery(c, t, p);
    if (t >= p.found) question(c, t, p);
  }
  if (t >= p.lab) laboratory(c, t, m);
}

// A few illustrative codons, with one matching bead per triplet.
const ordinary = "AUGGCUACUGGUAACCCUGAGUCU", peptide = "MATGNPES";
const note = ordinary.slice(0, 12);
const blue = mix(C.membrane, C.ink, .35);
const green = mix(C.ok, C.ink, .32);

function lesson(c: Pen, t: number, p: Plan) {
  const unwind = ease(t, p.make, p.copy - p.make);
  const rna = ease(t, p.copy, Math.max(.85, p.name - p.copy));
  const read = ease(t, p.read, 1);
  const next = ease(t, p.vaccine, 1);
  const y = lerp(259, 148, unwind);
  const width = lerp(1440, 792, unwind);
  const seq = ordinary.replaceAll("U", "T");
  faded(c, 1 - read, () => {
    dna(c, u => [480 + width * (u - .5), y + (1 - unwind) * (105 * Math.cos(6.5 * u - .4 * t) - 76 * (u - .5))],
      { seq, t: t - p.make, twist: 1 - unwind, mark: i => ({ highlight: clamp(1.3 - Math.abs(rna * seq.length - i)) * Math.sin(rna * Math.PI) }) });
    say(c, "DNA", 480, 58, { size: 30, weight: 650, alpha: ease(t, p.template) });
  });
  const pitch = lerp(33, 22, read), length = pitch * (24 + 7 * .36 * read);
  const base = 480 - length / 2 - 103 * ease(t, p.beads, p.vaccine - p.beads - 1.22);
  const row = lerp(240, 339 + read * 64, rna);
  if (rna > 0) faded(c, 1 - next, () => {
    slip(c, [[base, row], [base + length, row]], {
      seq: ordinary, grouped: read, mark: i => ({ missing: 1 - clamp(rna * 24 - i) }),
    });
    say(c, tr("信使 RNA", "Messenger RNA"), 480, row + 77,
      { size: 32, weight: 640, alpha: during(t, p.name, p.read + .4) });
    const n = 8 * clamp((t - p.beads) / Math.max(1.2, p.vaccine - p.beads - 1.22));
    const step = Math.min(7, n + .3 * (ease(n % 1, 0, 1) - n % 1));
    const x = base + (3.18 + 3.36 * step) * pitch;
    faded(c, read, () => {
      reader(c, t, x, row, pitch / .072, n, 1 - read);
      say(c, tr("蛋白质", "Protein"), x - 336, 141,
        { size: 28, weight: 650, alpha: ease(n, 6, 1.3) });
    });
  });
}

function reader(c: Pen, t: number, x: number, y: number, size: number, n: number, open = 0) {
  ribosome(c, x, y, size, {
    t, seq: "", open,
    inside(c, { tunnel }) {
      const [u, v] = tunnel(.96);
      const r = .048 * size, points: Point[] = [];
      for (let i = 0; i < Math.ceil(n); i++) {
        const d = (n - i - .5) * 2.02;
        points.push([u - r * (.87 * d - .7 * Math.sin(d * .46)),
          v - r * (.36 * d + .94 * Math.sin(d * .59) + .3 * Math.sin(.54 * d + t))]);
      }
      chain(c, points, r, { seq: peptide, t });
    },
  });
}

// The same fragment curls inside its carrier, then straightens on release.
function curl(c: Pen, t: number, x: number, y: number, width: number, bend: number) {
  slip(c, u => [x + width * (u - .5), y + bend * Math.sin(u * 6.3 + .3 * Math.sin(t))], { seq: note, t });
}

function delivery(c: Pen, t: number, p: Plan) {
  const appear = ease(t, p.vaccine, 1), aside = ease(t, p.recipe, p.spike - p.recipe);
  const pack = ease(t, p.wrap, 1.15);
  const approach = ease(t, p.wrap + 1, Math.max(1.3, p.swallow - p.wrap - .6));
  const take = ease(t, p.swallow, p.break - p.swallow);
  const burst = ease(t, p.break, Math.max(.72, p.out - p.break));
  const gone = ease(t, p.out + .1, 1);
  const free = ease(t, p.out, 1);
  const stretch = ease(t, p.out + .78, Math.max(.9, p.simple - p.out - .92));
  const early = ease(t, p.years, .54), enter = ease(t, p.enter, Math.max(.6, p.bell - p.enter));
  const sound = ease(t, p.bell, .65), quiet = ease(t, p.quieter, .85);
  const body = ease(t, p.wrap + .95, 1.12);
  const by = lerp(258, 151, approach) + 158 * take + 23 * burst;
  // The wrapping membrane follows the bubble, meeting its oil layer
  // as the neck closes. There is only one exit for the strip.
  const radius = lerp(179, 104, approach) + 30 * ease(take, .58, .42);
  if (body) faded(c, body, () => cell(c, t, { by, take, approach }));
  faded(c, during(t, p.spike, p.wrap + .49, .5), () => {
    virus(c, 810, 268, 380, { t });
    const focus = ease(t, p.spike + .25, .74);
    ring(c, 598, 268, 46, 38, focus, green);
    faded(c, focus, () => line(c, "M524 170L571 231", green, 1.8));
    say(c, tr("刺", "Spike"), 502, 143, { size: 28, weight: 680, color: green, alpha: focus });
  });
  // The torn shell drifts left as the strip exits to the right. Wait
  // until its trailing end clears the opening to enlarge the letters.
  faded(c, pack * (1 - gone), () => bubble(c, t, 480 - 178 * free, by, radius, burst, pack));
  const x = 480 - 203 * aside * (1 - pack) + 72 * (free - enter);
  const length = lerp(lerp(697, 423, aside), radius * 1.41, pack);
  const y = lerp(lerp(300, 247, appear), by, pack) + (364 - by) * free + 15 * enter;
  const move = ease(t, p.enter + .24, Math.max(.68, p.bell - p.enter));
  faded(c, enter, () => reader(c, t, 308 + move * 101, y, 218, 1.1 * move, 1 - .8 * move));
  faded(c, appear, () => {
    curl(c, t, x, y, lerp(length, 451 + 106 * enter, stretch),
      lerp(lerp(65, 41, aside), radius * .205, pack) * (1 - stretch) + 19 * stretch * (1 - enter));
    say(c, tr("疫苗里的纸条", "The vaccine’s note"), x, 423,
      { size: 27, weight: 620, alpha: during(t, p.vaccine + .69, p.wrap + .21) });
  });
  faded(c, early, () => {
    say(c, tr("从前的纸条", "The early slips"), 269, 62, { size: 26, weight: 640 });
    lamp(c, t, 206, 234, sound * (1 - .91 * quiet));
    lamp(c, t, 755, 234, sound * (1 - .91 * quiet));
    say(c, tr("警报", "Alarm"), 206, 314, { size: 30, weight: 680, color: C.selfish, alpha: sound });
    const few = ease(t, p.few, .69);
    spike(c, 566, 145, 122 * few, { t, alpha: few });
  });
}

// All three objects get the same stage until the choices have gone.
function question(c: Pen, t: number, p: Plan) {
  const tray = ease(t, p.quieter + .12, p.ask - p.quieter - .14);
  const reply = ease(t, p.answer, 1.27);
  const scale = 1.5 - .5 * ease(t, p.ask, .7);
  const own = ease(t, p.own, 1.15);
  const back = ease(t, p.check + .28, .84);
  const y = lerp(252, 376, own);
  faded(c, tray, () => {
    c.drawImage(ground(), 0, 0, W, H);
    faded(c, 1 - ease(t, p.answer - .15, .44), () => {
      bubble(c, t, 480 - 170 * scale, 252 + 4 * Math.sin(t), 61 * scale, 0);
      vial(c, 480 + 164 * scale, 252, .92 * scale);
    });
    faded(c, own * (1 - back), () => {
      strand(c, t, "GGUAACCGUACA", 158, p.some, p.change + .55, false);
      const label = { size: 27, weight: 640, color: blue };
      say(c, tr("细胞自己的 RNA", "The cell’s own RNA"), 480, 53, label);
      say(c, tr("疫苗里的纸条", "The vaccine’s note"), 480, 263, label);
      say(c, tr("改过的 U", "Changed U"), 480, 461, {
        size: 30, color: green, weight: 680, alpha: ease(t, p.replace, .47),
      });
    });
    if (reply < 1) {
      c.save();
      c.translate(480, y);
      c.rotate((1 - reply) * -.61);
      const length = lerp(165 * scale, 734, reply);
      slip(c, u => [length * (u - .5), (1 - reply) * scale * 17 * Math.sin(6.28 * u + .3 * Math.sin(t))],
        { seq: note });
      c.restore();
      return;
    }
    faded(c, ease(back, .52, .48), () => compare(c, t, p));
    const x = lerp(480, 711, back);
    c.save();
    c.translate(x, y + back * 27);
    c.scale(1 - .51 * back, 1 - .51 * back);
    c.translate(-480, 0);
    strand(c, t, note, 0, p.replace, p.check, true);
    c.restore();
  });
}

function compare(c: Pen, t: number, p: Plan) {
  const quiet = ease(t, p.quiet, .48);
  const read = clamp((t - p.again - .32) / .88);
  line(c, "M480 52V458", wash(blue, .29), 2);
  const words = { size: 30, weight: 670 };
  say(c, tr("从前的纸条", "The early slips"), 249, 55, words);
  say(c, tr("改过的 U", "Changed U"), 711, 55, { ...words, color: green });
  lamp(c, t, 249, 142, 1);
  lamp(c, t, 711, 142, 1 - .97 * quiet);
  spike(c, 249, 296, 114, { t });
  reader(c, t, 170, 403, 116, 0);
  // Let each product rise from the reader before fanning out into its slot.
  const x = 711 - 128 * Math.cos(Math.PI * read);
  faded(c, ease(t, p.again, .4), () => reader(c, t, x, 403, 116, 0));
  for (let i = -2; i <= 2; i++) {
    const show = ease(t, p.again + .33 + (i + 2) * .17, .42);
    spike(c, 711 + (64 + 16 * show) * i, 330 - 34 * show, 114 * show, { t: t + i, alpha: show });
  }
  slip(c, [[69, 403], [429, 403]], { seq: note });
}

function strand(c: Pen, t: number, seq: string, y: number, from: number, to: number, all: boolean) {
  slip(c, [[113, y], [847, y]], { seq });
  for (const [i, base] of [...seq].entries()) {
    if (all ? base !== "U" : ![2, 6, 8].includes(i)) continue;
    const x = 113 + (i + .5) * 734 / seq.length;
    const change = ease(t, lerp(from, to - .46, i / 12), .48);
    if (change) tag(c, x, y - 38 - 18 * (1 - change), change);
  }
}

// A small distinguishing mark. Keep the letter readable underneath it.
function tag(c: Pen, x: number, y: number, k: number) {
  faded(c, k, () => {
    line(c, `M${x} ${y + 8}v-22`, green, 5);
    dot(c, x, y - 15, 16, green);
    dot(c, x, y - 15, 12, C.ok);
    dot(c, x - 2, y - 18, 3, C.paper);
  });
}
