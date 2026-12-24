// The dictionary in pieces. Follow CUU and its red bead from the cytoplasm
// to GAA on the slip, then watch exactly the same pair try to read GUA.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { crowd } from "../membrane";
import { aminoAcid, machine, porter, ribosome, slip } from "../molecules";
import { checking } from "./porters-checks";
import { reading, words } from "./porters-reader";

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  if (t >= m("misread")) return checking(c, t, m);
  if (t >= m("ribosome")) return reading(c, t, m);
  const dive = ease(t, m("porter") + 1.5, 2.4);
  if (dive < 1) {
    const zoom = 1 + 6 * dive * dive;
    camera(c, 480 + 116 * dive, 270 + 30 * dive, zoom, () => {
      animalCell(c, 480, 270, 540, { t, alpha: 1 - ease(dive, .63, .37) });
    });
  }
  faded(c, dive, () => dictionary(c, t, m));
}

const specks = crowd(913, 145, { x0: -20, x1: 980, y0: -20, y1: 560 });
const depths = crowd(973, 28, { x0: -40, x1: 1000, y0: -35, y1: 570 });
const deep = mix(C.ink, C.membrane, .68);

/** Further out of focus as our one porter comes into view. */
function cytoplasm(c: Pen, t: number, search: number, close: number) {
  c.drawImage(cached("pool", () => plate(960, 540, p => {
    const random = brushRandom(135);
    for (let i = 0; i < 64; i++) {
      const x = random() * 960, y = random() * 540;
      bloom(p, x, y, 20 + 140 * random(), 30 + 110 * random(), i % 5 ? deep : C.energy, .065, i + 23);
    }
    bloom(p, 470, 240, 326, 268, C.paper, .7, 123);
  })), 0, 0, 960, 540);
  for (const [i, [x, y]] of specks(t * .53).entries()) {
    dot(c, x, y, 1.6 + i % 5, wash(i % 3 ? deep : C.card, (.07 + i % 4 * .034) * (1 - .78 * close)));
  }
  for (const [i, [x, y]] of depths(t * .29).entries()) {
    const size = 42 + 38 * Math.cos(i * .88) ** 2, visible = (1 - close) * (.31 + .03 * (i % 6));
    faded(c, visible, () => {
      c.translate(x, y);
      c.rotate(i * 2.4 + .23 * Math.sin(t * .8 + i));
      if (i % 4) machine(c, 0, 0, size, { shape: i % 2 ? "claw" : "round", t: t + i });
      else ribosome(c, 0, 0, size, { seq: "CGUACUGAACGU", t });
    });
  }
  // A slow move past the machines in the foreground, into the space between them.
  const bodies = [[70, 70, 260], [234, 295, 135], [383, 115, 185], [470, 425, 178],
    [630, 218, 220], [748, 510, 326], [879, 36, 194], [24, 476, 225], [967, 328, 208]];
  bodies.forEach(([x, y, size], i) => {
    const z = 1 + (search * .74 + .44 * close) * size / 220;
    const a = 480 + z * (x - 480) + 11 * Math.sin(t * .48 + i);
    const b = 270 + z * (y - 270) + 9 * Math.cos(t * .52 + 3 * i);
    faded(c, (.55 + size / 830) * (1 - .72 * search) * (1 - .82 * close), () => {
      c.translate(a, b);
      c.rotate(i * 2.4 + .12 * Math.sin(t * .5));
      if (i % 3 === 1) ribosome(c, 0, size * .2, size * z, { seq: "AUGGCUUAUACU", t });
      else machine(c, 0, 0, size * z, { shape: i % 2 ? "round" : "double", t: t + i });
    });
  });
}

export function dictionary(c: Pen, t: number, m: Moments, pickedUp = false) {
  const at = (zh: string, en: string) => m("porter", zh, en);
  const many = at("是一群搬运工", "A crowd of porters"), name = at("叫转运", "called transfer");
  const foot = at("它的一头", "At one end"), bead = at("另一头", "At the other end");
  const strip = at("这一头的字母", "When the letters"), meet = at("对上了纸条", "match the slip");
  const land = at("那一头的珠子", "the bead at the other end");
  const next = at("哪个搬运工", "Special proteins"), protein = at("专门的蛋白质", "proteins recognize");
  const load = at("来装", "load it"), book = at("字典是有的", "So the dictionary");
  const pieces = at("只是拆散了", "It's in pieces"), fit = at("一对一对", "they all fit");
  const show = ease(t, many, .68), close = ease(t, name - .5, foot - name + .55);
  const gather = ease(t, book, pieces - book + .68), settle = ease(t, pieces, fit - pieces);
  const search = ease(t, m("porter") + 3.8, many - m("porter") - 2.7);
  faded(c, 1 - gather * .8, () => cytoplasm(c, t, search, close));
  const change = ease(t, next, .97);
  // The outer two ranks are too far away for type. The five nearest pairs
  // are big enough to read each way, from the bead or from the word.
  for (let i = words.length - 1; i >= 0; i--) {
    if (i === 1) continue;
    const far = i >= 5, j = (i - 5) % 11, phase = 2.4 * i + .14 * t, angle = phase + Math.sin(i * 15) * .3;
    const d = (far ? .54 + .28 * Math.sin(i * 27) : .56) + .36 * close;
    const x = 480 + 560 * d * Math.cos(angle), y = 265 + 335 * d * Math.sin(angle);
    const pitch = lerp(far ? 9 : 25, far ? 9 : 31, gather);
    const a = lerp(x, far ? 80 + j * 80 : 132 + i * 174, gather);
    const b = lerp(y, far ? (i < 16 ? 78 : 461) : 329, gather);
    const visible = lerp((far ? .86 : 1) * (1 - .9 * close), far ? .76 : 1, gather);
    faded(c, visible * show, () => {
      c.translate(a, b);
      c.rotate((1 - gather) * Math.cos(i + t * .8) * .66);
      porter(c, 0, 0, pitch, { ...words[i], tip: [pitch * 1.1, -pitch * 5.55], t: t + i });
      slip(c, [[-1.5 * pitch, 1.18 * pitch], [1.5 * pitch, 1.18 * pitch]], { seq: words[i].word, alpha: settle });
    });
  }

  // Ink and paper must change together. Halfway between palettes they coincide.
  const dock = ease(t, meet, .54), glint = Number(during(t, meet + .27, next, .42) >= .5);
  const fall = ease(t, land, .85);
  const x = 480 - 262 * change, y = 332 + 49 * dock, pitch = lerp(25, 46, close);
  const tipX = x + pitch * lerp(1.94, .9, fall), tipY = y - pitch * 5.55;
  faded(c, show * (1 - change), () => {
    const ribbonY = 435 + (1 - ease(t, strip, .76)) * 166;
    slip(c, [[x - 4.86 * 46, ribbonY], [x + 4.86 * 46, ribbonY]], {
      seq: "AUGGAAGGC", grouped: 1, mark: i => i >= 3 && i < 6 ? { highlight: glint } : undefined,
    });
    porter(c, x, y, pitch, { ...words[1], t, tip: [tipX, tipY], mark: () => ({ highlight: glint }) });
    faded(c, during(t, name, strip, .45), () => {
      line(c, `M612 244H576L${x + 6} ${y - pitch * 1.14}`, C.inkSoft, 1.65);
      say(c, tr("转运 RNA", "Transfer RNA"), 630, 244, { size: 31, weight: 650, align: "left" });
    });
    faded(c, 1 - ease(t, bead, .4), () => ring(c, x, y, 87, 51, ease(t, foot, .55), deep));
    faded(c, 1 - ease(t, strip, .45), () => ring(c, tipX, tipY, 57, 50, ease(t, bead, .55), deep));
    faded(c, 1 - change, () => ring(c, tipX, tipY, 56, 51, ease(t, land + .84, .5), deep));
  });

  // The close-up takes over CUU in place while the other pairs fade.
  if (change <= 0 || pickedUp) return;
  // An empty copy recognisable by the same three letters. The protein brings
  // the matching bead over to the free end, opens, and drifts off without it.
  const p = lerp(49, 31, gather), u = lerp(740 - change * 283, 306, gather), v = lerp(400, 329, gather);
  const tx = u + p * 1.1, ty = v - p * 5.55;
  const grasp = Math.max(protein, load - 1.4);
  const bring = ease(t, grasp, load - grasp + .38);
  const away = ease(t, load + .39, .8);
  faded(c, change, () => {
    const a = 201 * (1 - bring), b = 52 * (1 - bring);
    faded(c, ease(t, protein, .48) * (1 - away), () => {
      c.translate(tx + a + 67 + away * 157, ty + b - away * 28);
      c.rotate(-Math.PI / 2);
      machine(c, 0, 0, 196, { t, open: .25 + .75 * away });
    });
    porter(c, u, v, p, { anticodon: "CUU", t, tip: [tx, ty] });
    aminoAcid(c, tx + a, ty + b, p * .88, { kind: "E", alpha: ease(t, protein, .4) });
    faded(c, during(t, protein, load + .84), () => {
      line(c, `M670 300L${tx + a + 74 + away * 92} ${ty + b + 72}`, C.inkSoft, 1.65);
      say(c, tr("蛋白质", "Protein"), 670, 323, { size: 26, weight: 650 });
    });
    slip(c, [[u - 1.5 * p, v + 1.18 * p], [u + 1.5 * p, v + 1.18 * p]], { seq: "GAA", alpha: settle });
  });
}
