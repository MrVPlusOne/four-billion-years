// A sequence in lamplight. The slips in both piles use the same eight positions.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { bead } from "../membrane-art";

// The invented alignment from sims/fold-relatives. Give the two sizes at
// each site a spelling, so a W on one page stays a W on every other page.
export const family = [
  "11100000", "10101010", "01111001", "00110011",
  "11011100", "10010110", "01000101", "00001111",
];
export const letter = (i: number, j: number) => (family[i][j] === "1" ? "MWLYVILF" : "ASGSTAAG")[j];
const brass = mix(C.energy, C.ink, .38), pine = mix(C.ok, C.ink, .42);
const blue = mix(C.membrane, C.machine, .55);

function oval(c: Pen, x: number, y: number, w: number, h: number, ink: string) {
  const rim = new Path2D();
  rim.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  fill(c, rim, ink);
  line(c, rim, C.ink);
}

function washed(c: Pen, path: string, ink: string, x: number, y: number, w: number, h: number) {
  const shape = new Path2D(path);
  fill(c, shape, mix(ink, C.paper, .22));
  c.save();
  c.clip(shape);
  bloom(c, x - .34 * w, y - .5 * h, w, h, C.paper, .33, 71);
  bloom(c, x + .37 * w, y + .4 * h, w * .95, h, mix(ink, C.ink, .42), .63, 27);
  bloom(c, x + .12 * w, y + .3 * h, w * .24, h, ink, .46, 39);
  grain(c, shape, .77);
  c.restore();
  line(c, shape, C.ink, 2);
  return shape;
}

/** The light falls across the paper and just catches the near edge of the covered model. */
function study(c: Pen) {
  c.drawImage(ground("night"), 0, 0, W, H);
  bloom(c, 330, 150, 460, 175, C.machine, .17, 43);
  const table = new Path2D("M-20 296Q400 245 980 265V560H-20Z");
  fill(c, table, mix(C.dead, C.ink, .43));
  c.save();
  c.clip(table);
  bloom(c, 450, 371, 450, 127, C.energy, .26, 809);
  const rng = brushRandom(258);
  for (let i = 0; i < 92; i++) {
    const x = rng() * 1160 - 200, y = rng() * 335 + 247;
    line(c, `M${x} ${y}q${40 + rng() * 90} -5 ${70 + rng() * 250} -8`, wash(C.ink, rng() * .18), .8);
  }
  grain(c, table, .63);
  c.restore();
  // Light on the desk and in the air underneath the shade.
  c.save();
  c.translate(300, 368);
  c.scale(1, .36);
  const light = c.createRadialGradient(0, 0, 40, 0, 0, 490);
  light.addColorStop(0, wash(C.paper, .93));
  light.addColorStop(.6, wash(mix(C.energy, C.paper, .64), .7));
  light.addColorStop(1, wash(C.energy, 0));
  c.fillStyle = light;
  c.fillRect(-520, -260, 1040, 770);
  c.restore();
  const beam = c.createLinearGradient(0, 134, 0, 423);
  beam.addColorStop(0, wash(mix(C.paper, C.energy, .28), .63));
  beam.addColorStop(1, wash(C.paper, 0));
  c.fillStyle = beam;
  c.fill(new Path2D("M130 115L-70 430H739L386 115Z"));
  // Turned brass standard, joints and patinated green glass.
  washed(c, "M-24 373Q-17 337 46 331L58 302H89L99 331Q149 336 163 360L163 378Q92 415 -24 387Z", brass, 76, 364, 107, 46);
  oval(c, 65, 360, 96, 21, brass);
  line(c, "M-12 368Q50 391 147 365M-19 374Q50 397 155 370", C.inkSoft, 1);
  washed(c, "M37 357Q65 308 63 276V121H84V274Q84 321 107 354Q78 370 37 357Z", brass, 71, 227, 24, 144);
  for (const y of [132, 142, 269, 282, 314, 321]) oval(c, 73, y, y > 300 ? 23 : 16, 5, brass);
  line(c, "M68 156V256M59 340Q69 317 67 296", wash(C.paper, .75), 2);
  line(c, "M73 130V94Q73 82 88 82H189", C.ink, 19);
  line(c, "M73 130V94Q73 82 88 82H189", brass, 15);
  line(c, "M70 130V94Q70 78 88 78H169", wash(C.paper, .55), 2);
  const shade = washed(c, "M112 131Q110 96 129 49Q136 22 170 21Q261 11 350 23Q382 26 389 51L407 117Q412 139 391 143L138 146Q116 146 112 131Z", pine, 255, 86, 152, 77);
  const cuts = new Path2D();
  for (let j = 0; j < 10; j++) {
    cuts.moveTo(349 + 3 * j, 25 + j);
    cuts.quadraticCurveTo(377 + j * 2, 35, 388 + j * 2.8, 132);
  }
  hatch(c, shade, cuts, wash(C.ink, .66));
  line(c, "M138 94Q145 46 166 42Q218 31 305 36M143 102Q146 75 157 59", wash(C.paper, .55), 2);
  oval(c, 260, 129, 147, 21, mix(C.energy, C.paper, .49));
  oval(c, 260, 131, 134, 13, C.paper);
  for (const x of [121, 396]) {
    oval(c, x, 88, 10, 15, brass);
    oval(c, x - 2, 88, 4, 8, mix(brass, C.paper, .47));
  }
}

function veil(c: Pen) {
  // A linen cloth with the weave gathered into long folds.
  c.translate(191, 181);
  const cloth = washed(c, "M-168 112C-138 77 -149 33 -124 9Q-107 -7 -108 -48C-106 -96 -67 -84 -48 -109Q-12 -143 18 -122C54 -99 80 -120 97 -73Q103 -47 119 -30C141 -7 125 43 165 94Q179 122 141 116Q135 145 87 135C47 130 41 164 5 148Q-23 131 -43 138C-84 157 -89 114 -121 129Q-142 143 -168 112Z", blue, 4, 15, 151, 147);
  c.save();
  c.clip(cloth);
  for (const [x, y, dx] of [[-150, 120, 38], [-100, 143, 42], [-58, 145, 24], [7, 152, 9], [72, 142, -31], [135, 130, -43], [177, 133, -60]]) {
    const fold = new Path2D(`M${x - 21} ${y + 8}q${28 + dx} -46 ${dx + 21} -137q${-dx + 12} 97 ${31 - dx} 146Z`);
    fill(c, fold, wash(C.ink, .3));
    const cuts = new Path2D();
    for (let i = 0; i < 12; i++) {
      cuts.moveTo(x + 32 - i * 4, y + 8);
      cuts.quadraticCurveTo(x + dx * .8 - 5, y - 47, x + dx, y - 134);
    }
    hatch(c, fold, cuts, wash(C.ink, .73));
    line(c, `M${x - 23} ${y + 8}q${28 + dx} -46 ${dx + 23} -134`, wash(C.paper, .39));
  }
  line(c, "M-130 54Q-102 20 -104 -33Q-102 -84 -54 -93M-93 -26Q-89 -70 -61 -81M28 -74Q62 -73 102 -51", wash(C.paper, .61), 1.4);
  c.restore();
  line(c, "M-154 110Q-137 128 -115 118Q-96 110 -78 127M65 131Q96 121 116 129", C.ink, .9);
}

function calendar(c: Pen, t: number, begin: number, fifty: number) {
  const card = "M-87 -61Q-10 -63 86 -60L90 69Q19 65 -84 71Z";
  c.translate(515, 133);
  for (let i = 3; i >= 0; i--) {
    c.translate(0, i ? 2 : -6);
    fill(c, card, i ? C.dead : C.paper);
    line(c, card, C.ink);
  }
  const n = ease(t, fifty, .5);
  say(c, tr("50 年", "50 years"), 0, 17, { size: tr("zh", "en") === "zh" ? 46 : 35, weight: 720, alpha: n, halo: false });
  for (let j = 3; j >= 0; j--) {
    const flip = ease(t, lerp(begin, fifty, j / 3), .68);
    faded(c, 1 - flip, () => {
      c.translate(0, -41);
      c.rotate(.14 * flip);
      c.scale(1, 1 - 1.82 * flip);
      c.translate(0, 41);
      fill(c, card, C.paper);
      line(c, card, C.ink);
      for (let i = 0; i < 32; i++) {
        const k = i + j;
        c.fillStyle = k % 7 ? wash(C.ink, .55) : C.selfish;
        c.fillRect(-66 + 21 * (k % 7), -26 + 18 * Math.floor(k / 7), 11, 9);
      }
    });
  }
  fill(c, "M-88 -61H87V-37H-88Z", C.selfish);
  for (const x of [-60, 60]) {
    dot(c, x, -50, 6, C.ink);
    line(c, `M${x} -50q-2 -35 -12 -19`, C.dead, 5);
  }
}

/** The stand the answer waits on. */
export function tray(c: Pen) {
  oval(c, 749, 421, 181, 43, mix(brass, C.ink, .24));
  oval(c, 749, 411, 182, 43, brass);
  oval(c, 749, 410, 171, 37, C.inkSoft);
}

/** The cloth over the answer, `lift` from 0 to 1 as it is pulled away. */
export function cover(c: Pen, lift: number) {
  const art = cached("veil", () => plate(382, 361, veil)), n = 60;
  if (lift <= 0) return c.drawImage(art, 558, 111, 382, 361);
  // Pulled up by its top: what is held goes first and narrow, the hem swings after it.
  if (lift < 1) faded(c, 1, () => c.drawImage(plate(W, H, p => {
    for (let i = 0; i < n; i++) {
      const v = i / n, late = Math.max(0, lift - .35 * v) / (1 - .35 * v), up = 560 * late ** 1.6, wide = 1 - .55 * Math.sin(Math.PI * Math.min(1, late * 1.2)) * (1 - .4 * v);
      p.drawImage(art, 0, v * art.height, art.width, art.height / n * 1.5, 749 + 90 * late * late + 16 * lift * Math.sin(7 * v - 9 * lift) - 191 * wide, 111 + 361 * v - up, 382 * wide, 361 / n * 1.5);
    }
  }), 0, 0, W, H));
}

/** The puzzle under the lamp. With the cloth off, only the empty stand is there. */
export function desk(c: Pen, t: number, m: Moments, covered = true) {
  const letters = m("guess", "给你一串字母", "a string of letters"), order = m("guess", "珠子的次序", "order of the beads");
  const guess = m("guess", "你能猜出", "Could you"), years = m("guess", "这道题", "People were stuck");
  const fifty = m("guess", "五十年", "fifty years");
  c.drawImage(cached("study", () => plate(W, H, study)), 0, 0, W, H);
  c.save();
  c.translate(370, 135);
  c.rotate(.082 * Math.sin(2.25 * t));
  line(c, "M0 0V98", C.ink, 2.6);
  for (let j = 1; j < 18; j++) dot(c, 0, j * 5.5, 2.1, mix(C.energy, C.paper, .5));
  oval(c, 0, 102, 5, 9, brass);
  c.restore();
  for (let i = 0; i < 36; i++) dot(c, 166 + i * 6 + 22 * Math.sin(i * 2 + t * .5), 172 + (i * 73 + t * 9) % 113, 1, wash(C.paper, .4));
  tray(c);
  if (covered) {
    cover(c, 0);
    say(c, "?", 753, 245, { size: 98, weight: 700, serif: true, color: C.paper, halo: false, alpha: ease(t, guess) });
  }
  const page = "M104 317L551 309L563 450Q319 465 81 453Z";
  const clue = m("guess", "藏在一个", "in an unexpected place");
  for (let i = 3; i > 0; i--) {
    const lift = ease(t, clue + (3 - i) * .19, 1.14);
    faded(c, lift, () => {
      c.translate(270, 375);
      c.rotate(-.042 * i * lift);
      c.translate(-270, -375 + i * 6 * lift);
      fill(c, page, mix(C.paper, C.dead, .17 * i));
      line(c, page, C.inkSoft, 1.3);
    });
  }
  fill(c, page, C.paper);
  line(c, page, C.inkSoft);
  const read = ease(t, letters, 1.2);
  const flat = ease(t, m("guess", "不许真的去折", "You can't fold"), .7);
  const row = (j: number) => 418 + 8 * Math.sin(j * .92 + 2.1 * t) * (1 - flat);
  for (let j = 0; j < 8; j++) {
    const x = 137 + 55 * j, k = ease(t, order + .088 * j, .42);
    say(c, letter(0, j), x, 360, { size: 40, weight: 640, halo: false, alpha: ease(read, j / 10, .25) });
    if (j) line(c, `M${x - 55} ${row(j - 1)}L${x} ${row(j)}`, wash(C.ink, k), 3);
  }
  for (let j = 0; j < 8; j++) {
    faded(c, ease(t, order + .088 * j, .42), () => bead(c, 137 + 55 * j, row(j), family[0][j] === "1" ? 22 : 11, C.machine));
  }
  if (covered) faded(c, ease(t, years, .42), () => calendar(c, t, years + .25, fifty));
}

// The leading edge of each slip is visible. As the stack fans out, the
// printed rows separate without changing order.
function stack(c: Pen) {
  c.translate(208, 54);
  const rnd = brushRandom(41);
  for (let i = 23; i >= 1; i--) {
    const y = 311 + i * 1.3, x = Math.cos(i) * 5, w = 187 + 5 * rnd();
    const edge = new Path2D(`M${x - w} ${y - 93}h${2 * w}l7 91q-178 ${rnd() * 9} ${-2 * w - 3} 2Z`);
    fill(c, edge, mix(C.paper, C.dead, rnd() * .7));
    line(c, edge, C.inkSoft, .86);
  }
  for (let i = 7; i >= 0; i--) {
    const x = rnd() * 8 - 4, y = 41 * i;
    const slip = new Path2D(`M${x - 193} ${y + 22}l6 -70q166 4 373 -1l9 69q-177 ${5 * rnd()} -388 2Z`);
    fill(c, slip, mix(C.card, C.paper, .67));
    c.save();
    c.clip(slip);
    bloom(c, -180, y + 12, 130, 40, C.energy, .07, 61 + i);
    bloom(c, 185, y + 15, 110, 40, C.machine, .13, 81 + i);
    grain(c, slip, .14);
    c.restore();
    line(c, slip, mix(C.dead, C.ink, .43), 1.4);
    line(c, `M${x - 192} ${y + 19}q86 1 120 2M${x + 119} ${y + 20}l66 -1`, wash(C.dead, .52), 1.1);
  }
  fill(c, "M159 -48L191 -15Q156 -11 159 -48", C.line);
  line(c, "M159 -48Q153 -11 191 -15L159 -48", C.inkSoft, 1.1);
}

export function tabletop(c: Pen) {
  c.drawImage(ground("earth"), 0, 0, W, H);
  bloom(c, 798, 532, 585, 252, brass, .13, 56);
  bloom(c, 14, 206, 317, 319, C.dead, .16, 73);
  const rand = brushRandom(113);
  for (let i = 0; i < 120; i++) {
    const x = rand() * 1220 - 310, y = rand() * 548;
    line(c, `M${x} ${y}q${rand() * 62 + 50} -6 ${rand() * 203 + 115} -6`, wash(brass, rand() * .13), .9);
  }
}

/** During the bet, the stage moves the whole desk 212 units left. */
export function papers(c: Pen, t: number, m: Moments, spread: number, print: (i: number, j: number, x: number, y: number, size: number) => void) {
  const appear = ease(t, m("cousins") - .08, .68);
  const writing = m("cousins", "写的都是", "with the letters");
  const one = m("cousins", "这一摞", "This one"), two = m("cousins", "那一摞", "That one");
  const change = m("cousins", "各有各的小改动", "with small changes");
  for (const side of [-1, 1]) {
    const first = side < 0, chosen = ease(t, first ? one : two, .64);
    const meet = first ? 0 : spread;
    const gone = first ? ease(t, m("facing") + .53, .54) : spread;
    const x = lerp(480 + side * 217, 515, meet);
    const y = 104 + 47 * (1 - appear) - 12 * chosen + 1.6 * Math.sin(t * .88) * (1 - spread);
    const pitch = lerp(43, 97, meet);
    const top = lerp(y, 88, meet), spacing = lerp(41, 108, meet);
    const size = lerp(30, 46, meet);
    faded(c, (1 - gone) * appear, () => {
      c.translate(x, top);
      c.scale(pitch / 43, spacing / 41);
      c.drawImage(cached("paper stack", () => plate(416, 413, stack)), -208, -54, 416, 413);
    });
    const amount = first ? m("cousins", "一万份", "ten thousand") : m("cousins", "几千种", "thousands of");
    say(c, first ? tr("一万份", "10,000 copies") : tr("几千份", "Thousands"), x, 458, {
      size: 31, weight: 650, alpha: ease(t, amount) * (1 - gone) * (1 - ease(meet, 0, .29)), halo: false,
    });
    for (let i = 0; i < family.length; i++) {
      const row = top + spacing * i;
      const show = i ? (first ? one : lerp(two, change - .66, .39)) : writing;
      const on = ease(t, show + i * .068, .45);
      for (let j = 0; j < 8; j++) {
        const col = x + pitch * (j - 3.5);
        if (first) say(c, letter(0, j), col, row, { size, weight: 600, halo: false, alpha: on * (1 - gone) });
        else faded(c, on * (i < 4 ? 1 : 1 - ease(meet, 0, .3)), () => print(i, j, col, row, size));
      }
    }
  }
}
