import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, lerp, mix, ring, say, through, wash } from "../kit";
import { dnaThread } from "../molecules";
import { gene, hues } from "./address-art";

const egg = new Path2D(`M88 275C91 191 228 149 430 150C658 151 866 190 873 266
  C881 342 738 394 510 390C314 387 81 374 88 275Z`);
const tones = [C.membrane, C.ok, C.proton];
const at = (u: number) => 88 + 785 * u;
// The end signals have the e-folding length from flag.ts. The middle one
// represents an overlapping central domain. Read each in relative units.
const amount = (i: number, u: number) => i === 1 ? Math.exp(-18 * (u - .49) ** 2) : Math.exp(-4 * (i ? 1 - u : u));
const level = (i: number, u: number) => 129 - 85 * amount(i, u);

function glass(p: Pen) {
  const random = brushRandom(101);
  p.translate(0, -125);
  fill(p, egg, mix(C.paper, C.energy, .21));
  p.save();
  p.clip(egg);
  bloom(p, 683, 306, 289, 107, C.energy, .18, 5);
  bloom(p, 328, 204, 319, 92, C.card, .7, 17);
  bloom(p, 367, 379, 319, 52, C.ink, .18, 18);
  for (let i = 0; i < 2500; i++) {
    const x = 85 + 794 * random(), y = 147 + 246 * random();
    dot(p, x, y, .5 + random() ** 3 * 3.4, wash(i % 3 ? C.inkSoft : C.card, i % 3 ? .09 : .49));
  }
  grain(p, egg, .34);
  p.restore();
}

function shell(p: Pen) {
  p.translate(0, -125);
  p.save(); p.clip(egg);
  // The cortical nuclei just inside the shell follow the same four arcs.
  const arcs = [
    [88, 275, 91, 191, 228, 149, 430, 150], [430, 150, 658, 151, 866, 190, 873, 266],
    [873, 266, 881, 342, 738, 394, 510, 390], [510, 390, 314, 387, 81, 374, 88, 275],
  ];
  const random = brushRandom(12);
  for (const arc of arcs) {
    const near = arc[0] === 88 || arc[0] === 873;
    for (let i = 0; i < (near ? 21 : 26); i++) {
      const v = i / (near ? 21 : 26), u = 1 - v;
      const f = (j: number) => u ** 3 * arc[j] + 3 * v * u * u * arc[j + 2] + 3 * v * v * u * arc[j + 4] + v ** 3 * arc[j + 6];
      nucleus(p, 480 + .958 * (f(0) - 480), 270 + .87 * (f(1) - 270) + 3 * random(), 10 + random() * 3);
    }
  }
  line(p, egg, wash(C.card, .6), 13);
  line(p, egg, wash(C.ink, .39), 4);
  p.restore();
  line(p, egg, C.inkSoft, 1.8);
  line(p, "M113 222C165 165 323 142 481 146M861 307C831 356 697 403 490 395", wash(C.inkSoft, .58), 1.2);
  // The two dorsal respiratory filaments at the anterior pole.
  for (let i = 0; i < 2; i++) {
    const d = i ? "M149 200C112 177 61 188 34 245Q58 166 154 193Q161 199 149 200Z"
      : "M173 191C145 162 87 165 42 198Q87 149 173 180Q183 187 173 191Z";
    fill(p, d, mix(C.paper, C.energy, .45)); line(p, d, C.inkSoft, 1.6);
  }
}

function signal(p: Pen, i: number) {
  p.translate(0, -125);
  p.clip(egg);
  const tint = p.createLinearGradient(88, 0, 873, 0);
  for (let j = 0; j <= 80; j++) {
    const a = amount(i, j / 80);
    tint.addColorStop(j / 80, wash(tones[i], .88 * a ** .65));
  }
  p.fillStyle = tint; p.fill(egg);
  const random = brushRandom(314 + i);
  for (let j = 0; j < 27; j++) {
    const v = random();
    bloom(p, at(v), 152 + 232 * random(), 54 + 82 * random(), 22 + 55 * random(), tones[i], .24 * amount(i, v), j + 15);
  }
  grain(p, egg, .135);
}

function curve(c: Pen, i: number, k: number) {
  const d = new Path2D();
  for (let j = 0; j <= 140; j++) {
    const u = i === 2 ? 1 - j / 140 : j / 140;
    d.lineTo(at(u), level(i, u));
  }
  drawn(c, d, 879, k, tones[i], 3.7);
}

function probe(c: Pen, u: number, read: number, address: number) {
  const x = at(u);
  line(c, `M${x} 39V405`, wash(C.paper, .8), 6);
  line(c, `M${x} 39V405`, C.ink, 1.8);
  for (let i = 0; i < 3; i++) {
    const y = level(i, u);
    dot(c, x, y, 7.9, C.paper); dot(c, x, y, 5.9, tones[i]);
  }
  fill(c, `M${x - 9} 399h18l-9 11Z`, C.ink);
  faded(c, read, () => reading(c, u, 439));
  say(c, tr("门牌号", "Address"), x + 144, 441, { size: 26, weight: 610, align: "left", alpha: address });
}

function reading(c: Pen, u: number, y: number) {
  for (let i = 0; i < 3; i++) {
    const x = at(u) + (i - 1) * 71;
    line(c, `M${x - 26} ${y + 26}h52`, tones[i], 5);
    say(c, String(Math.round(100 * amount(i, u))), x, y, { size: 38, color: mix(tones[i], C.ink, .34), weight: 690 });
  }
}

const cuts = Array.from({ length: 14 }, (_, i) => 166 + i * 47);
const arch = (x: number) => `M${x} 140q${(x - 462) * .24} 138 0 272`;

// Broad overlapping fields → alternate stripes → every stripe. Keep the
// same centre lines as each stripe sharpens into a segment boundary.
function bands(c: Pen, gap: number, seven: number, fine: number, identity: number) {
  c.save(); c.clip(egg);
  faded(c, gap * (1 - seven * .67) * (1 - fine), () => {
    for (const [i, x] of [210, 358, 513, 733].entries()) {
      const wide = 132 - seven * 56;
      const tint = c.createLinearGradient(x - wide, 0, x + wide, 0);
      const ink = [hues[1], hues[3], hues[5], hues[7]][i];
      for (const k of [0, .2, .8, 1]) tint.addColorStop(k, wash(ink, k && k < 1 ? .92 : .04));
      c.fillStyle = tint; c.fillRect(x - wide, 137, 2 * wide, 268);
    }
  });
  faded(c, identity, () => c.drawImage(cached("territories", () => plate(800, 251, p => {
    p.translate(-80, -145);
    fill(p, egg, hues[0]);
    const colours = [0, 1, 2, 3, 4, 5, 5, 6, 6, 6, 7, 7, 7, 7];
    cuts.forEach((x, j) => fill(p, arch(x) + "H890V140Z", hues[colours[j]]));
  })), 80, 145, 800, 251));
  cuts.forEach((x, j) => {
    faded(c, j % 2 ? fine : seven, () => {
      const w = lerp(j % 2 ? 11 : 24, 11, fine);
      line(c, arch(x), wash(C.ink, .17), w + 3);
      line(c, arch(x), mix(hues[0], C.paper, identity), lerp(w, 3, identity));
    });
  });
  faded(c, gap, () => c.drawImage(cached("stipple", () => plate(800, 251, p => {
    p.translate(-80, -145);
    p.clip(egg);
    bloom(p, 419, 207, 346, 73, C.card, .26, 54);
    bloom(p, 566, 360, 354, 57, C.ink, .21, 32);
    grain(p, egg, .46);
  })), 80, 145, 800, 251));
  c.restore();
}

// Both switches read the three samples at this one address.
function switches(c: Pen, t: number, u: number, first: number, next: number) {
  const x = at(u), on = ease(t, first, .56), more = ease(t, next, .58);
  const run = ease(t, next - .32, .88);
  const y = 447;
  line(c, `M${x} 390V405`, C.ink, 2.3);
  dnaThread(c, `M${x - 112} 450q27 -3 61 -3h240`, 7, { t });
  for (const j of [0, 1]) {
    const pos = x + 128 * j;
    for (let i = 0; i < 3; i++) {
      const v = amount(i, u), left = pos - 40 + i * 29;
      line(c, `M${left} 411h22`, C.line, 6);
      line(c, `M${left} 411h${22 * v}`, tones[i], 6);
    }
    gene(c, pos, y, 89, hues[3], on);
  }
  faded(c, run, () => {
    line(c, `M${x - 61} 447h-64m9 -9l-10 9 10 9`, C.ink, 3);
    dnaThread(c, "M85 447h204", 7, { t });
    for (const j of [0, 1]) gene(c, 138 + 95 * j, y, 71, hues[0], more);
  });
}

export function embryo(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("combination", zh, en);
  const slope = b("还是靠坡", "By slopes again"), more = b("不止一道", "more than one");
  const start = b("有的这头浓", "some strong at this end"), far = b("有的那头浓", "some strong at that end");
  const places = b("每个地方", "Every place"), unique = b("都不一样", "of numbers");
  const address = b("就像一个门牌号", "like a street address");
  const read = b("读到这个号码", "This address"), first = b("就打开这几个开关", "turns on these few switches");
  const then = b("再由它们", "and they"), next = b("去打开后面的开关", "turn on the next ones");
  const step = b("一级一级传下去", "Step by step"), end = b("每一节，就认准", "every segment");
  const gap = ease(t, then, .69), seven = ease(t, next + .1, .47);
  // "Step by step" is much shorter in English. Let the seven stripes
  // settle first, and keep all fourteen seams through the colour change.
  const insert = Math.max(step + .11, next + 2.07);
  const fine = ease(t, insert, .49);
  const identity = ease(t, Math.max(insert + 1.48, end + .33), .71);
  const show = [ease(t, slope, 1.2), ease(t, more, 1), ease(t, b("叠着好几道", "one on top of another"), 1.1)];
  const scan = through(t, [far, .16], [places + .09, .76], [places + 1, .76], [unique, .431]);
  const settle = ease(t, read, Math.min(.57, first - read));
  const widen = .045 * (1 - show[0] + identity);
  c.save();
  c.translate(480, 263 + 8 * Math.sin((t - m("combination")) * .72) * (1 - show[0]));
  c.scale(1 + widen, 1 + widen);
  c.translate(-480, -270);
  c.drawImage(cached("yolk", () => plate(960, 275, glass)), 0, 125, 960, 275);
  for (let i = 0; i < 3; i++) {
    faded(c, show[i] * (1 - .91 * gap), () => {
      c.drawImage(cached("signal" + i, () => plate(960, 275, p => signal(p, i))), 0, 125, 960, 275);
    });
    faded(c, 1 - settle, () => curve(c, i, show[i]));
  }
  faded(c, 1 - gap, () => {
    const r = brushRandom(858);
    c.clip(egg);
    for (let j = 0; j < 710; j++) {
      const v = r(), y = 149 + r() * 258, threshold = r(), i = j % 3;
      if (threshold > amount(i, v)) continue;
      const x = at(v) + 5 * Math.sin(j + .73 * t);
      dot(c, x, y + 4 * Math.cos(j * 2 + .86 * t), 2.7, wash(mix(tones[i], C.ink, .38), .76 * show[i]));
    }
  });
  bands(c, gap, seven, fine, identity);
  c.drawImage(cached("chorion", () => plate(960, 275, shell)), 0, 125, 960, 275);
  ring(c, 477, 165, 23, 22, ease(t, m("combination") + .48, 1) * (1 - show[0]), C.inkSoft);
  const sample = ease(t, start - .18, .51) * (1 - settle);
  faded(c, sample, () => probe(c, scan, ease(t, start), ease(t, address)));
  // Keep the address over the same point while the switches below respond.
  faded(c, settle * (1 - seven), () => {
    const x = at(scan);
    reading(c, scan, 81);
    line(c, `M${x} 120v35`, C.ink, 1.9);
    dot(c, x, 159, 4, C.ink);
  });
  faded(c, ease(t, read + .24, .48) * (1 - fine), () => switches(c, t, scan, first, next));
  c.restore();
}
