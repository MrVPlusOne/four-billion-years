// The fetal gene, its product and the collection and return of the cells.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, petriDish } from "../cells";
import { C, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { cutter } from "./cas9";
import { dna, dnaThread, letter } from "../molecules";
import { lobe } from "../molecules-art";
import { glide, globin } from "../origami/sickle-art";

const { sin, cos, PI } = Math;
const leaf = mix(C.ok, C.ink, .38);
const guard = mix(C.selfish, C.ink, .1);

// A few folds of chromatin at the limits of the field.
export function nucleusWash(c: Pen) {
  const background = cached("chromatin", () => plate(960, 540, p => {
    p.drawImage(ground("water"), 0, 0, 960, 540);
    bloom(p, 94, 98, 238, 180, C.membrane, .14, 73);
    bloom(p, 456, 287, 367, 265, C.paper, .54, 28);
    bloom(p, 823, 490, 307, 125, C.membrane, .11, 14);
    dnaThread(p, "M-24 200C130 105 265 126 204 51S-34 82 44 112S112-39 372-49", 14, { alpha: .17 });
    dnaThread(p, "M678-39C635 97 993-63 925 85S1035 143 1016 73", 11, { alpha: .12 });
    dnaThread(p, "M-65 480C58 341 190 535 109 570S231 459 406 548S693 401 1023 537", 14, { alpha: .14 });
    grain(p, new Path2D("M0 0H960V540H0Z"), .15);
  }));
  c.drawImage(background, 0, 0, 960, 540);
}

// Keep the two alpha chains of the adult drawing. The gamma pair is
// green with an open centre, the mark used again at the race.
export function fetal(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  globin(c, 0, 0, size, 0, { spot: 0, release: 1 });
  c.scale(size / 100, size / 100);
  for (const side of [-1, 1]) {
    c.save();
    c.rotate(side < 0 ? PI : 0);
    lobe(c, "gamma", "M1-3Q1-16 9-17Q15-30 29-24Q45-28 46-13Q55-9 51 4Q52 19 39 19Q28 29 17 22Q3 22 4 10Q-2 6 1-3Z",
      [-2, -28, 54, 27], 17, C.ok, "M10-12Q27-10 24-1T39 13M25-21Q25-13 35-8T45 7M8 4Q14 5 16 14");
    c.restore();
  }
  dot(c, 0, 0, 12, leaf);
  dot(c, 0, 0, 9.5, C.paper);
  c.restore();
}

// The middle base of the coding strand of beta-globin, GAG to GTG.
// Its partner changes with it. A mismatched pair would be a different story.
export function wrongLetter(c: Pen, x: number, y: number, pitch: number, flip: number, wide: boolean) {
  const seq = wide ? "ACTCCTG-GGAGAAG" : "TG-GG";
  const r = pitch * seq.length * .5;
  dna(c, [[x - r, y], [x + r, y]], {
    seq, mark: i => ({ missing: wide && Math.abs(i - seq.length / 2 + .5) > 1 ? .53 * flip : 0 }),
  });
  c.save();
  c.translate(x, y);
  c.scale(Math.max(.001, Math.abs(cos(PI * flip))), 1);
  letter(c, 0, -.59 * pitch, pitch, { base: flip < .5 ? "A" : "T" });
  letter(c, 0, .59 * pitch, pitch, { base: flip < .5 ? "T" : "A", up: true });
  c.restore();
}

const geneShape = new Path2D("M-162-43Q-169-43-169-35V36Q-169 43-162 43H85V75L173 0L85-75V-43Z");
function pigment(on: boolean) {
  return cached(on ? "expressed" : "silent", () => plate(356, 162, c => {
    c.translate(178, 81);
    const ink = on ? C.ok : C.dead;
    fill(c, geneShape, mix(ink, C.paper, .32));
    c.save();
    c.clip(geneShape);
    bloom(c, 50, 17, 135, 68, ink, .9, 4);
    bloom(c, -95, -4, 136, 44, ink, .73, 27);
    bloom(c, -100, -41, 129, 27, C.paper, .62, 118);
    bloom(c, 89, 50, 167, 53, mix(ink, C.ink, .31), .58, 16);
    line(c, geneShape, wash(ink, .64), 12);
    const cuts = new Path2D();
    for (let j = -48; j <= 42; j++) {
      const x = j * 4, h = j % 3 * 1.6;
      cuts.moveTo(x, 44);
      cuts.lineTo(x + 9, 28 + h);
      if (!on) {
        cuts.moveTo(x, 46);
        cuts.lineTo(x + 57, -50);
      }
    }
    line(c, cuts, wash(C.ink, .39), .9);
    grain(c, geneShape, .88);
    c.restore();
    line(c, geneShape, mix(ink, C.ink, .63), 2.6);
  }));
}

export function gene(c: Pen, x: number, y: number, size: number, on: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 342, size / 342);
  if (on < 1) c.drawImage(pigment(false), -178, -81, 356, 162);
  faded(c, on, () => c.drawImage(pigment(true), -178, -81, 356, 162));
  c.restore();
}

// A spool with a passage for DNA and a thin transcript trailing behind.
// Its single turquoise outline stays distinct from the two jaws of Cas9.
export function reader(c: Pen, x: number, y: number, width: number, t: number, copied: number) {
  const teal = "#17887e", rim = mix(teal, C.ink, .56);
  c.save();
  c.translate(x, y);
  c.scale(width / 100, width / 100);
  if (copied) {
    const end = -19 - 112 * copied;
    const strand = `M-15 -17C-32 -56 -58 -64 ${end} ${-53 + sin(t * 2) * 6}`;
    line(c, strand, rim, 5);
    line(c, strand, C.energy, 3.4);
  }
  lobe(c, "gene-reader", "M-41-14Q-41-34-22-37L-4-46Q13-50 27-34L47-10Q55 1 44 14L19 36Q-4 48-27 30Q-50 21-41 9L-8 9Q9 0-8-11Z",
    [-47, -50, 53, 45], 92, teal, "M-31-22Q-9-33 10-20Q26-3 8 13M-14 24Q10 32 33 3");
  dot(c, 25, -2, 7, rim); dot(c, 25, -2, 4, C.card);
  c.restore();
}

export function blocker(c: Pen, x: number, y: number, width: number) {
  c.save();
  c.translate(x, y);
  c.scale(width / 160, width / 160);
  for (const side of [-1, 1]) {
    const x = side * 53;
    line(c, `M${x} -82V-3m-14 0h28`, C.ink, 13);
    line(c, `M${x} -80V-5m-12 0h24`, guard, 8);
  }
  const board = new Path2D("M-78-89H78V-48H-78Z");
  fill(c, board, C.card);
  c.save();
  c.clip(board);
  for (let i = -2; i <= 2; i++) line(c, `M${i * 43 - 19} -42l37-54`, guard, 17);
  c.restore();
  line(c, board, C.ink, 2.8);
  c.restore();
}

function step(c: Pen, x: number, y: number, n: number) {
  dot(c, x, y, 32, C.paper);
  dot(c, x, y, 28, leaf);
  say(c, String(n), x, y, { size: 36, weight: 720, color: C.card, halo: false });
}

// The marrow and the dish stay on the same sides of the frame. Reverse
// the path of the same three cells for their return.
export function collect(c: Pen, t: number, progress: number, returning: boolean) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const bone = cached("bone", () => plate(406, 540, p => {
    const edge = new Path2D("M117 553Q150 337 91 253C-40 180 66 14 156 67Q191 93 230 66C333 14 405 174 306 240Q253 293 273 552Z");
    fill(p, edge, mix(C.card, C.energy, .15));
    p.save();
    p.clip(edge);
    bloom(p, 65, 122, 82, 98, C.card, .97, 42);
    bloom(p, 309, 300, 89, 189, C.proton, .34, 73);
    const marrow = new Path2D("M153 558Q176 330 129 231Q80 182 110 131Q129 107 171 129Q204 148 243 122Q296 98 306 166Q307 201 264 238Q217 319 235 558Z");
    fill(p, marrow, mix(C.selfish, C.card, .35));
    p.save(); p.clip(marrow);
    bloom(p, 177, 192, 126, 219, C.selfish, .56, 39);
    for (let i = 0; i < 160; i++) {
      const a = 200 + 109 * sin(i * 21), b = 99 + i * 2.94;
      dot(p, a, b, 4 + i % 7, wash(i % 3 ? C.card : guard, .45));
    }
    p.restore();
    line(p, marrow, mix(guard, C.energy, .45), 4);
    grain(p, edge, .54);
    p.restore();
    line(p, edge, mix(C.energy, C.ink, .65), 3);
  }));
  c.drawImage(bone, 0, 0, 406, 540);
  petriDish(c, 693, 276, 470, { t, colour: C.membrane, tilt: .48 });
  const s = returning ? -1 : 1;
  const arrow = `M${409 - 65 * s} 166h${125 * s}l${-18 * s} -15m${18 * s} 15l${-18 * s} 15`;
  line(c, arrow, leaf, 4);
  step(c, 407, 101, returning ? 3 : 1);
  for (const [i, [x, y, a, b, size]] of [[156, 179, 621, 213, 113], [192, 324, 633, 346, 91], [232, 205, 778, 277, 157]].entries()) {
    const u = glide(progress, .04 * (2 - i), .96 - .03 * i);
    animalCell(c, lerp(x, a, u), lerp(y, b, u) - 20 * sin(PI * u) + 4 * sin(i + t), lerp(70, size, u), { t: t + i, angle: .7 * i });
  }
  say(c, tr("造血细胞", "Blood-making cells"), 706, 71, { size: 32, weight: 650 });
}

const regulator = (cut: boolean) => cached(cut ? "damaged" : "regulator", () => plate(154, 90, c => {
  const ink = cut ? C.dead : C.membrane;
  const button = new Path2D();
  button.roundRect(3, 3, 148, 84, 16);
  fill(c, button, mix(ink, C.paper, .43));
  c.save();
  c.clip(button);
  bloom(c, 66, 72, 122, 61, ink, .95, 37);
  bloom(c, 145, 14, 60, 51, ink, .63, 69);
  grain(c, button, .89);
  c.restore();
  line(c, button, mix(C.ink, ink, .43), 3);
  for (let i = -3; i <= 3; i++) {
    const x = 77 + 18 * i;
    line(c, `M${x} 20v50`, wash(C.ink, .74), 9);
    line(c, `M${x - .6} 20v49`, mix(C.paper, C.water, .2), 6);
  }
}));

// This is a different stretch of DNA. Cut the control of the blocker,
// leaving the fetal gene and the original spelling alone.
export function edit(c: Pen, t: number, close: number, snip: number, fewer: number, name: number) {
  nucleusWash(c);
  const x = 273, y = 317;
  const lift = glide(snip, 0, .49), nick = glide(snip, .08, .48);
  const apart = nick * (1 - glide(snip, .64, 1));
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x + side * 43 * apart, y + side * 16 * apart);
    c.scale(1.32, 1.32);
    const end = side < 0 ? -275 : 205;
    dna(c, [[Math.min(0, end), 0], [Math.max(0, end), 0]], { seq: "GACATGTGAGTCGCTAGCTGGTA", twist: 1, t });
    const cut = `M${9 * nick} -45l${-19 * nick} 40l${12 * nick} 6l${-15 * nick} 44`;
    const piece = new Path2D(cut + `H${side * 79}V-45Z`);
    c.save();
    c.clip(piece);
    c.drawImage(regulator(false), -77, -45, 154, 90);
    faded(c, nick, () => c.drawImage(regulator(true), -77, -45, 154, 90));
    c.restore();
    line(c, cut, wash(C.paper, nick), 10);
    line(c, cut, wash(C.ink, nick), 2.6);
    c.restore();
  }
  step(c, 143, 443, 2);
  faded(c, 1 - lift, () => cutter(c, x, 106 + 50 * close - 115 * lift, 408, {
    bite: close * (1 - lift),
  }));
  const route = "M412 248Q469 145 592 144M572 133L592 144L573 157";
  faded(c, 1 - fewer, () => {
    line(c, route, C.paper, 7);
    line(c, route, C.inkSoft, 3.2);
  });
  say(c, tr("开关", "Switch"), x, y + 126, { size: 32, weight: 650, alpha: name });
  for (const [i, [a, b, size]] of [[677, 182, 128], [834, 211, 127], [678, 353, 144], [822, 379, 121]].entries()) {
    const gone = i === 2 ? 0 : ease(fewer, i * .06, .57);
    const drift = i === 2 ? 62 * glide(fewer, .23, .82) : 34 * gone;
    faded(c, 1 - gone, () => blocker(c, a + 7 * sin(t + i) + drift, b + 5 * cos(t + i) - 41 * gone, size));
  }
  say(c, tr("路障", "Roadblock"), 759, 443, { size: 30, weight: 620 });
}

// Fade at the paper level. Otherwise a translucent change of scene
// shows the brush strokes beneath each cell through its opaque surface.
export function dissolve(c: Pen, k: number, paint: (p: Pen) => void) {
  if (k <= 0) return;
  if (k >= 1) return paint(c);
  const sheet = cached("therapy-wash", () => plate(960, 540, () => {}));
  const p = sheet.getContext("2d")!;
  p.clearRect(0, 0, 960, 540);
  paint(p);
  faded(c, k, () => c.drawImage(sheet, 0, 0, 960, 540));
}
