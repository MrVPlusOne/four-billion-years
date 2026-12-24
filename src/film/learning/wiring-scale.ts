// Two views of the scale of the problem. The imagined library, then a
// single speck of cortex, seen from above and in serial sections.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { neuron } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, cached, clamp, drawn, during, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { letter } from "../molecules";
import { brain } from "../replicators/blindspot-art";

const marine = mix(C.membrane, C.ink, .41), rust = mix(C.proton, C.ink, .47);
const gold = mix(C.energy, C.paper, .5);
const teal = mix(C.reporterA, C.ink, .62);
const pink = css("--cell");

// The upper part of the tower recedes until even the individual books
// are lost in the sky. The clouds pass both in front of and behind it.
const mountains = () => cached("mountains", () => plate(545, H, p => {
  const rand = brushRandom(51);
  for (let i = 0; i < 26; i++)
    bloom(p, rand() * 325, rand() * 287, 193, 105, C.membrane, .19, i + 1);
  for (let j = 0; j < 4; j++) {
    const bank = new Path2D();
    bank.moveTo(-20, 232);
    for (let x = -20; x <= 539; x += 4)
      bank.lineTo(x, 241 + j * 41 + 18 * Math.cos(.028 * x + 2 * j) + 42 * Math.sin(.011 * x + 5 * j) + 6 * rand());
    bank.lineTo(545, 426);
    bank.lineTo(-20, 399);
    bank.closePath();
    fill(p, bank, mix(teal, C.paper, .71 - j * .08));
    p.save();
    p.clip(bank);
    for (let i = 0; i < 8; i++) bloom(p, 59 * i, 290 + j * 46, 94, 49, C.paper, .61, i * 6 + 2);
    grain(p, bank, .54);
    p.restore();
  }
  p.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 11; i++) {
    bloom(p, 88 * i, 500, 192, 110, C.paper, .93, i + 9);
    bloom(p, 628, 56 * i, 194, 132, C.paper, .97, i + 13);
  }
}));

const cloud = () => cached("cloud", () => plate(470, 157, p => {
  const rand = brushRandom(456);
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 31; i++) {
      const u = rand() * 2 - 1, v = (1 - u * u) * rand();
      const w = 10 + rand() * 42;
      const x = 235 + 173 * u, y = 105 - 52 * v - 9 * j;
      bloom(p, x, y, w, w * .52, [C.machine, C.water, C.paper][j], .42 + .17 * j, i + 19);
    }
  }
}));

const tower = () => cached("spines", () => plate(380, 420, p => {
  const rand = brushRandom(901);
  const colours = [marine, teal, rust, mix(C.ok, C.ink, .5), mix(C.machine, C.ink, .52)];
  for (let j = 0; j < 70; j++) {
    const s = 1 / (1 + j * .072), y = -74 + 482 * s;
    const h = 482 * (s - 1 / (1 + (j + 1) * .072));
    const w = (240 + 29 * rand()) * s, d = 54 * s, side = 18 * s * (2 * rand() - 1);
    const cloth = colours[Math.floor(5 * rand())], ink = mix(C.ink, C.paper, (1 - s) * .36);
    p.save();
    p.translate(190 - (w + d) / 2 + side, y);
    const back = new Path2D();
    back.roundRect(-2, -h - .8, w + 4, h + 1.2, 4 * s);
    fill(p, back, mix(cloth, C.paper, .46 * (1 - s)));
    line(p, back, ink, s * 1.8);
    const pages = `M${w} 0l${d} ${-6 * s}v${-h}l${-d} ${6 * s}Z`;
    fill(p, pages, gold);
    line(p, pages, ink, 1.5 * s);
    for (let k = 1; k <= 4; k++) line(p, `M${w} ${-h * k / 5}l${d} ${-6 * s}`, wash(ink, .55), .77 * s);
    p.clip(back);
    line(p, `M0 ${-h * .26}H${w}`, wash(C.ink, .25), .44 * h);
    for (const q of [10, 17, w / s - 22, w / s - 13]) line(p, `M${s * q} 0q${-s * 3} ${-.48 * h} 0 ${-h}`, gold, 2.5 * s);
    if (h > 7) {
      bloom(p, w * .3, -h, w * .51, h * .75, C.water, .21, j + 2);
      grain(p, back, .48);
      for (const edge of [.16, .84]) line(p, `M${w * .12} ${-h * edge}h${w * .74}`, wash(gold, .7), s);
      for (let k = -1; k < 2; k++) {
        dot(p, w / 2 + k * h * .86, -h / 2, h * .13, gold);
        line(p, `M${w / 2} ${-h / 2}h${k * h * .86}`, gold, h * .066);
      }
    }
    p.restore();
  }
}));

export function account(c: Pen, t: number, m: Moments, letters: number, count: number, show: number) {
  const age = t - m("rule");
  const many = m("rule", "差了几十万倍", "hundreds of thousands");
  const each = m("rule", "每一个", "would each");
  const address = m("rule", "十几个字母的地址", "an address");
  const reveal = Math.min(each, count + 1.03);
  const read = ease(t, reveal, .44);
  const more = ease(t, Math.max(address, reveal + 3.44), .5);
  faded(c, 1 - read, () => {
    c.drawImage(mountains(), 0, 0, 545, H);
    c.drawImage(cloud(), -135 + 4 * age, 43, 486, 175);
    c.save();
    const stack = ease(age, .22, 1.63);
    const crop = new Path2D();
    crop.rect(0, (1 - stack) * 424, 480, 435);
    c.clip(crop);
    c.drawImage(tower(), 59, -10, 380, 427);
    c.restore();
    c.drawImage(cloud(), 138 + 3 * age, 68, 340, 105);
    c.drawImage(cloud(), -159 + 5 * age, 140, 392, 145);
    say(c, tr("接线图", "Wiring diagram"), 252, 445, { size: 28, weight: 670, color: marine, alpha: stack });
    faded(c, during(t, many, count + .42, .52), () => {
      const w = say(c, tr("几十万倍", "Hundreds of thousands"), 680, 61, {
        size: lang() === "zh" ? 54 : 34, weight: 750, color: rust, serif: true,
      });
      if (lang() === "en") say(c, "of times as much", 680, 99, { size: 30, weight: 650, serif: true, color: rust });
      faded(c, ease(stack, .82, .18), () => {
        const pointer = `M${662 - w / 2} 61H284m11 -8l-11 8 11 8`;
        line(c, pointer, C.paper, 5.5);
        line(c, pointer, rust, 2.2);
      });
    });
    say(c, tr("30 亿个字母", "3 billion letters"), 684, 434, {
      size: 36, color: marine, weight: 680, alpha: (1 - show) * ease(t, letters, .4),
    });
  });
  faded(c, 1 - read, () => say(c, tr("100 万亿个突触", "100 trillion synapses"), 655, 70,
    { size: 38, weight: 700, color: marine, alpha: ease(t, count + .28, .46) }));
  faded(c, show, () => {
    c.translate(-185 * read, -20 * read - 66 * more);
    neuron(c, 535, 186, 44, { length: 132, angle: .19, t });
    neuron(c, 744, 213, 52, { length: 135, angle: -.41, t });
    const picked = ease(t, reveal, .53);
    ring(c, 665, 211, 20, 20, picked, rust);
    drawn(c, "M665 233V310", 77, picked * (1 - more), C.paper, 5);
    drawn(c, "M665 233V310", 77, picked * (1 - more), rust, 1.8);
  });
  faded(c, read, () => {
    // A sample address. Only show the other entries after it has been read.
    const bases = "CTGAGCATAACTGTCCA";
    const row = (y: number, pitch: number, offset: number) => {
      c.save();
      c.translate(480, y);
      c.scale(.83, 1);
      for (let i = 0; i < bases.length; i++)
        letter(c, (i - 8) * pitch, 0, pitch, { base: bases[(i + offset) % bases.length] });
      c.restore();
    };
    row(345 - more * 74, 60 - 32 * more, 0);
    say(c, tr("一个地址", "One address"), 480, 437,
      { size: 32, weight: 650, color: rust, alpha: 1 - more });
    faded(c, ease(more, .62, .38), () => {
      for (let j = 1; j <= 4; j++) row(271 + 44 * j, 28, 3 * j);
    });
  });
}

const seed = () => cached("sesame", () => plate(260, 141, p => {
  const shape = new Path2D("M13 93Q13 55 71 30C128 5 192 17 241 43Q251 51 231 65C177 118 72 146 25 118Q15 112 13 93Z");
  fill(p, shape, mix(gold, C.paper, .56));
  p.save();
  p.clip(shape);
  bloom(p, 163, 109, 136, 41, rust, .38, 71);
  bloom(p, 63, 82, 56, 33, C.paper, .65, 18);
  bloom(p, 12, 64, 34, 56, C.energy, .4, 13);
  line(p, "M239 51Q140 34 48 96Q149 37 219 58", wash(rust, .48), 2.3);
  const cuts = new Path2D();
  for (let i = 0; i < 44; i++) {
    cuts.moveTo(7 + i * 4, 108 - 12 * Math.cos(i / 11));
    cuts.quadraticCurveTo(17 + i * 4, 122, 38 + i * 4, 135);
  }
  hatch(p, shape, cuts, wash(rust, .53));
  grain(p, shape, .69);
  p.restore();
  line(p, shape, rust, 1.7);
}));

// A few representative sections out of more than five thousand. The
// position of each profile changes a little from one section to the next.
function section(index: number, imaged: boolean) {
  return cached(`section-${index}-${imaged}`, () => plate(150, 204, p => {
    const face = new Path2D("M3 15L134 3Q146 22 145 45L142 175Q136 190 116 190L10 201Q3 169 3 126Z");
    const ink = imaged ? marine : rust;
    fill(p, face, mix(imaged ? C.machine : pink, C.paper, .49));
    p.save();
    p.clip(face);
    const rand = brushRandom(7123);
    bloom(p, 124, 172, 86, 58, ink, .26, 14);
    bloom(p, 13, 51, 63, 71, C.paper, .52, 48);
    for (let i = 0; i < 260; i++) {
      const x = 147 * rand() + 5 * Math.sin(index * .23 + i);
      const y = 211 * rand() + 6 * Math.cos(index * .24 - i);
      const r = 1.5 + 11 * rand() ** 6;
      const profile = oval(x, y, r, r * (.47 + .54 * rand()), 5 * rand() + .07 * index);
      fill(p, profile, wash(i % 2 ? ink : C.water, .41));
      if (imaged) line(p, profile, wash(C.ink, .78), .72);
    }
    grain(p, face, .36);
    p.restore();
    line(p, face, ink, 1.7);
  }));
}

export function fragment(c: Pen, t: number, m: Moments, start: number) {
  const at = (zh: string, en: string) => m("rule", zh, en);
  const tiny = at("取了芝麻大", "the size of a sesame");
  const cut = at("切成五千多片", "cut it into");
  const camera = at("拍下来", "photographed");
  const join = at("再拼回去", "put it back together");
  const one = at("光这么一点地方", "In that one speck");
  const count = at("一亿五千万", "a hundred and fifty million");
  const shift = 210 * (1 - ease(t, start + .31, Math.min(2.55, tiny - start + .56)));
  const lift = ease(t, tiny, Math.min(1.44, cut - tiny));
  const apart = ease(t, cut, Math.min(1.34, camera + .12 - cut));
  const back = ease(t, join, Math.min(1.48, one + .22 - join));
  const stack = ease(t, cut, 1.56);
  faded(c, 1 - stack, () => {
    c.save();
    c.translate(40 + shift, 51);
    c.scale(.64, .64);
    brain(c);
    c.restore();
    c.drawImage(seed(), 349 + shift, 186, 10, 6);
    ring(c, 354 + shift, 189, 13, 13, lift, rust);
    for (const side of [-1, 1])
      drawn(c, `M${367 + shift} 189L602 ${233 + side * 146}`, 330, lift, rust, 1.7);
    faded(c, lift, () => {
      const lens = oval(686, 233, 169);
      fill(c, lens, C.water); line(c, lens, marine, 2.7);
      c.drawImage(seed(), 570, 238, 225, 122);
      say(c, tr("芝麻", "Sesame seed"), 684, 373, { size: 22, weight: 600 });
    });
  });

  const spread = apart * (1 - back);
  const trace = ease(t, one, 1.55);
  const x = lerp(354 + shift, 686, lift) - stack * 206 - 221 * trace;
  const y = lerp(189, 160, lift) + 88 * stack - 32 * back;
  const zoom = (.018 + .43 * lift + .68 * stack) * (1 - .09 * back);
  const dx = 12 + 55 * spread;

  faded(c, lift, () => {
    c.translate(x, y);
    c.scale(zoom, zoom);
    for (let i = 8; i >= 0; i--) {
      const u = (i - 4) * dx, v = (4 - i) * 9;
      const scan = clamp((t - camera) / Math.max(.6, join - camera));
      const photo = ease(scan, .062 * i, .5);
      const w = 1 - .51 * spread;
      c.save();
      c.translate(u, v);
      c.transform(w, .42 * w, 0, 1, 0, 0);
      c.drawImage(section(i, false), -75, -102, 150, 204);
      if (photo > 0) {
        c.beginPath();
        c.rect(-75, -102, 150, 204 * photo);
        c.clip();
        c.drawImage(section(i, true), -75, -102, 150, 204);
        if (photo < .99) line(c, `M-72 ${-102 + 204 * photo}h140`, C.paper, 7);
      }
      c.restore();
    }
  });
  // Look back inside the speck. This is the same kind of close-up as
  // the opening synapse. Gold marks the ends of individual fibres.
  faded(c, trace, () => {
    const view = oval(x + 402 * trace, 214, 169 * trace);
    const source = oval(x - 32, 229, 30);
    for (const d of [-1, 1]) {
      const edge = `M${x - 29} ${229 + d * 29}L${x + 402 * trace - 45 * trace} ${214 + d * 163 * trace}`;
      line(c, edge, C.paper, 4.6);
      line(c, edge, marine, 1.7);
    }
    line(c, source, C.paper, 6);
    line(c, source, marine, 2);
    c.save();
    c.clip(view);
    fill(c, view, C.water);
    c.translate(x + 402 * trace, 214);
    c.scale(trace, trace);
    c.drawImage(tissue(), -170, -170, 340, 340);
    for (const [i, [u, v, size, a, length]] of fibres.entries()) {
      for (const side of [-1, 0, 1]) {
        const dx = length - .06 * size * Math.abs(side), dy = side * size * .6;
        const x = u + Math.cos(a) * dx - Math.sin(a) * dy;
        const y = v + Math.sin(a) * dx + Math.cos(a) * dy;
        dot(c, x, y, 6, rust);
        dot(c, x, y, 4 + Math.sin(2 * t + i + side), C.energy);
      }
    }
    c.restore();
    line(c, view, marine, 2.6);
  });
  say(c, tr("5,000 多片", "Over 5,000 slices"), 480, 445, {
    size: 37, weight: 670, color: marine, alpha: during(t, cut + .66, one + .6),
  });
  say(c, tr("1 亿 5 千万个突触", "150 million synapses"), 480, 435,
    { size: 49, weight: 720, color: marine, alpha: ease(t, count, .4) });
}

const fibres = [
  [-131, -49, 43, .33, 104], [43, 28, 49, -.82, 120], [-59, 104, 38, -.55, 100],
  [148, -65, 36, -2.81, 104], [-47, -162, 42, 1.15, 91], [41, 174, 39, -1.36, 95],
  [138, 99, 41, -2.58, 73], [-174, 37, 46, .25, 85], [-4, -51, 32, 1.9, 103],
];
const tissue = () => cached("cortex", () => plate(340, 340, p => {
  p.translate(170, 170);
  const rand = brushRandom(101);
  for (let i = 0; i < 21; i++) {
    const x = 354 * rand() - 177, y = 354 * rand() - 177;
    bloom(p, x, y, 108, 78, i % 3 ? C.membrane : pink, .085, 47 + i);
    neuron(p, x, y, 18 + rand() * 10, { angle: 6 * rand(), alpha: .29, cut: 0 });
  }
  for (const [u, v, size, angle, length] of fibres)
    neuron(p, u, v, size, { angle, length });
}));
