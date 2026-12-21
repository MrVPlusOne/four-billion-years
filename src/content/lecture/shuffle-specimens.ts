// Specimens for the Genetic Shuffle. Keep field marks in animal coordinates
// so the same individual can be recognised in a pedigree and a close-up.
import { tr } from "../../i18n";
import { C, mix, wash, arrow } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, hatch, line, type Pen } from "../../sims/illustration";
import { frontPaw } from "../../sims/paw-switch";
import { ellipse, note, washShape } from "./plate";

const ink = C.inkSoft, sepia = mix(C.ink, C.energy, .39), gold = C.energy;
const green = C.ok, olive = mix(green, gold, .38), blue = C.membrane;
const sand = mix(C.energy, C.paper, .47), rose = mix(C.proton, C.paper, .35);

function animal(c: Pen, x: number, y: number, scale: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const skin = mix(olive, C.ink, .48);
  const leg = (a: number, b: number, angle: number, flip: number, large: boolean) => {
    c.save(); c.translate(a, b); c.rotate(angle); c.scale(large ? 1.16 : .82, flip * (large ? 1 : .8));
    const foot = new Path2D("M-6 -5Q-22 -5 -36 21Q-42 29 -34 35L-11 51L-4 55L4 51L-7 43L-23 26Q-13 24 5 9");
    washShape(c, foot, skin, -17, 23, 20, 30);
    line(c, "M-9 5Q-28 17 -28 26M-33 28L-10 47", sand, 2);
    for (let j = -2; j <= 2; j++) {
      const end = 23 - 3.5 * j * j;
      const toe = `M-6 ${50 + j}q5 ${j * 2} ${end} ${j * 7}l5 ${j - 2}`;
      line(c, toe, sepia, 3.1);
      line(c, toe, sand, 1.15);
    }
    c.restore();
  };
  leg(264, 142, -.07, -1, true);
  leg(379, 126, -.38, -1, false);
  const skinLine = new Path2D("M16 121C78 43 118 170 193 149Q237 143 266 131C298 116 346 110 375 116L402 109Q423 88 449 97L485 108Q494 115 481 121L443 136Q427 144 409 134L382 139C347 155 295 172 264 161Q236 153 199 163C114 188 83 50 16 121Z");
  washShape(c, skinLine, skin, 267, 130, 225, 46);
  c.save(); c.clip(skinLine);
  const cuts = new Path2D();
  for (let j = 0; j < 16; j++) for (let i = 0; i < 73; i++) {
    const px = 75 + 5 * i + (j % 2) * 2;
    cuts.moveTo(px, 107 + j * 4 - (px - 270) * .19);
    cuts.quadraticCurveTo(px + 3, 112 + j * 4 - (px - 270) * .19, px + 5, 107 + j * 4 - (px - 270) * .19);
  }
  line(c, cuts, wash(C.ink, .44), .78);
  for (let i = -2; i <= 2; i++) {
    const stroke = `M54 95C108 103 120 ${174 + i * 3} 197 ${156 + i * 2}S328 ${133 + 9 * i} 374 ${127 + 5 * i}L440 ${113 + 5 * i}`;
    line(c, stroke, wash(C.ink, .76), 5.6);
    line(c, stroke, i % 2 ? sand : C.paper, i % 2 ? 3.1 : 2.1);
  }
  for (let i = 0; i < 15; i++) {
    const x = 273 + i * 7;
    dot(c, x, 156 - .15 * (x - 270) - (i % 2) * 3, 1.9, C.paper);
  }
  c.restore();
  leg(270, 150, .79, 1, true); leg(385, 133, -.82, 1, false);
  line(c, "M409 125Q440 126 485 115M417 126Q421 133 440 131M425 101L434 107L457 101M456 118L450 108L445 101M459 110L472 107", sepia, 1.5);
  dot(c, 441, 111, 8, C.ink); dot(c, 441, 111, 6.6, gold); dot(c, 442, 111, 4.8, C.ink);
  dot(c, 443, 109, 1.7, C.paper); dot(c, 472, 111, 1.8, ink);
  line(c, "M487 115l14 -2l8 -6M501 113l10 2", C.selfish, 1.5);
  c.restore();
}

export function desert(c: Pen, mark: string) {
  if (mark === "lineage") {
    for (let i = 0; i < 4; i++) {
      animal(c, 15, 1 + i * 69, .41);
      if (i < 3) arrow(c, 151, 70 + 69 * i, 151, 106 + 69 * i, sepia, 2);
      note(c, 358, 54 + i * 69,
        [tr("曾外祖母", "Great-grandmother"), tr("外婆", "Grandmother"), tr("妈妈", "Mother"), tr("女儿", "Daughter")][i]);
    }
    return;
  }
  if (mark === "daughters" || mark === "family") {
    animal(c, 109, -14, .57);
    for (const x of [0, 248]) {
      const mid = x + 136;
      arrow(c, 257, 95, mid, 126, sepia, 1.8);
      animal(c, x + 29, 99, .42);
      if (mark === "family") {
        arrow(c, mid, 185, mid, 223, sepia, 1.8);
        animal(c, x + 49, 206, .33);
      } else {
        for (const j of [-1, 1]) washShape(c, ellipse(mid + 22 * j, 237, 17, 25), sand, mid + 22 * j, 237, 17, 25);
      }
    }
    return;
  }
  const terrain = new Path2D("M14 107Q36 35 154 47L257 34Q381 4 481 69L509 189Q516 245 407 265L149 270Q3 257 14 107Z");
  const rnd = brushRandom(204);
  c.save(); c.clip(terrain);
  bloom(c, 266, 108, 262, 140, blue, .17, 7);
  washShape(c, new Path2D("M0 102L62 77L120 70L150 39H206L219 58L249 65L261 81L406 43L559 122V304H0Z"), rose, 245, 144, 236, 97);
  washShape(c, new Path2D("M0 126Q127 80 256 106Q366 124 522 67V312H0Z"), sand, 233, 182, 200, 82);
  for (let i = 0; i < 120; i++) {
    const x = rnd() * 520, y = 108 + rnd() * 172;
    line(c, `M${x} ${y}l${3 + rnd() * 13} -1`, wash(sepia, .35), .9);
  }
  for (const [x, y, h] of [[70, 212, 55], [351, 97, 28], [455, 234, 38]]) {
    for (let j = -4; j <= 4; j++) {
      const dx = j * h * .27, dy = -h * (.49 + rnd() * .51);
      const leaf = new Path2D(`M${x} ${y}q${dx / 2 - 10} ${dy / 2} ${dx} ${dy}q0 17 ${-dx} ${-dy}Z`);
      fill(c, leaf, olive); line(c, leaf, sepia, 1);
    }
  }
  c.restore();
  if (mark === "zoo") {
    for (const [x, y] of [[150, 139], [335, 139], [233, 178]]) washShape(c, ellipse(x, y, 52, 75), sand, x, y, 52, 75);
    const hole = new Path2D("M189 157L207 150L219 128L238 143L261 136L265 152L281 168L253 183L230 179L214 197Z");
    fill(c, hole, sepia);
    const head = new Path2D("M216 174Q209 89 235 55Q273 34 316 61Q347 85 326 95L278 95L248 168Z");
    washShape(c, head, olive, 272, 92, 65, 69);
    line(c, "M265 80Q288 88 330 82M239 70Q225 110 237 144M234 101l18 9m-19 1l15 8m-20 3l17 6M324 85q20 13 35 8l17 -6m-17 6l19 4", ink, 2);
    dot(c, 269, 62, 8, sepia); dot(c, 268, 60, 2.5, C.paper); dot(c, 319, 73, 2, sepia);
    return;
  }
  animal(c, 2, 19, 1);
}

export function pea(c: Pen, x: number, y: number, r: number, wrinkled = false) {
  const rim = new Path2D();
  for (let i = 0; i <= 160; i++) {
    const a = i * Math.PI / 80;
    const radius = r * (wrinkled ? .92 + .068 * Math.sin(8 * a + 2) + .04 * Math.sin(13 * a) : 1 + .02 * Math.sin(5 * a));
    rim.lineTo(x + Math.cos(a) * radius, y + Math.sin(a) * radius);
  }
  rim.closePath();
  washShape(c, rim, olive, x, y, r, r);
  c.save(); c.clip(rim); c.translate(x, y); c.scale(r / 45, r / 45);
  if (wrinkled) {
    for (let i = 0; i < 7; i++) {
      c.rotate(.89);
      line(c, "M-7 48Q7 28 -1 22T5 9", wash(sepia, .77), 2.1);
      line(c, "M-11 48Q4 27 -4 23T2 9", wash(C.paper, .85), 2);
    }
  }
  line(c, "M-31 -10Q-37 5 -24 13", sand, 5);
  line(c, "M-31 -10Q-37 5 -24 13", sepia, 1);
  c.restore();
}

export function pod(c: Pen, mark: string) {
  if (mark === "fresh") {
    washShape(c, ellipse(260, 154, 186, 116), C.water, 260, 154, 186, 116);
    line(c, ellipse(260, 154, 151, 86), blue, 1.35);
    for (let i = 0; i < 26; i++) {
      const a = 2.4 * i, d = 24 * Math.sqrt(i);
      pea(c, 260 + d * Math.cos(a), 150 + d * .65 * Math.sin(a), 22);
    }
    return;
  }
  const fresh = mark === "green";
  const skin = fresh ? green : sand;
  const shell = new Path2D("M19 180C23 125 92 111 173 114C270 116 378 90 454 81Q504 102 464 153C402 220 129 239 19 180Z");
  washShape(c, shell, skin, 255, 168, 231, 65);
  const strokes = new Path2D();
  for (let i = 0; i < 86; i++) {
    const x = 24 + i * 5.3;
    strokes.moveTo(x, 230); strokes.quadraticCurveTo(x + 12, 206, x + 23, 127);
  }
  hatch(c, shell, strokes, wash(sepia, .58));
  line(c, "M19 180Q9 181 5 194M23 180C106 225 388 206 459 146M458 88Q484 71 498 54L511 66L475 106", sepia, 3);
  for (let i = 0; i < 6; i++) {
    const x = 85 + 69 * i, y = 162 - 1.4 * (i - 1) ** 2 - 3 * i;
    pea(c, x, y, 33, !fresh && (i === 2 || i === 5));
    if (mark === "round" && i === 1 || mark === "wrinkled" && i === 2) line(c, ellipse(x, y, 39), C.ink, 3);
  }
}

export function flower(c: Pen, mark: string) {
  const violet = mix(C.machine, blue, .3);
  line(c, "M126 279Q130 165 216 156Q316 153 355 79Q386 34 450 71Q465 91 439 97Q417 96 428 81", ink, 5);
  line(c, "M126 279Q130 165 216 156T355 79", green, 3);
  for (const dx of [-1, 1]) {
    c.save(); c.translate(139, 228); c.scale(dx, 1);
    const leaf = new Path2D("M0 0Q45 -91 117 -65Q100 1 0 0Z");
    washShape(c, leaf, green, 55, -35, 55, 43);
    line(c, "M0 0Q48 -40 117 -65M26 -19L41 -52M39 -26L77 -20M67 -42L73 -61", ink, 1.05);
    c.restore();
  }
  for (const d of [
    "M208 145C128 130 94 -4 209 36Q273 10 291 86Q306 144 208 145Z",
    "M210 145C243 81 358 76 345 134Q331 188 210 145Z",
    "M207 146C234 137 312 119 323 171Q284 217 207 146Z",
  ]) washShape(c, new Path2D(d), violet, 231, 110, 116, 70);
  for (let i = 0; i < 14; i++) line(c, `M212 129L${157 + 9 * i} ${51 + (i - 7) ** 2 * .54}`, wash(violet, .67), 1);
  if (mark === "flower") return;
  line(c, "M305 147L378 113M295 170L379 232", ink, 1.1);
  washShape(c, ellipse(423, 173, 78), C.paper, 423, 173, 78, 78);
  for (let i = 0; i < 4; i++) {
    line(c, `M${382 + i * 8} 224Q${358 + 11 * i} 173 ${389 + i * 8} ${145 + i * 6}`, green, 2.7);
    washShape(c, ellipse(390 + i * 8, 145 + 6 * i, 5, 10), gold, 390 + i * 8, 145 + 6 * i, 5, 10);
  }
  line(c, "M449 228Q431 178 453 140", green, 8);
  for (let i = 0; i < 8; i++) dot(c, 419 + 4 * i, 135 + (i % 3) * 4, 3.2, gold);
  arrow(c, 418, 122, 449, 126, sepia, 1.6);
}

function worm(c: Pen, x: number, y: number, scale: number, side = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale * side);
  const skin = new Path2D("M-118 17C-119 -28 -55 -78 7 -13C74 63 110 15 118 -11C125 -33 128 -26 125 -9C109 69 36 49 -12 0C-55 -48 -104 -23 -118 17Z");
  washShape(c, skin, sand, 0, 0, 118, 43);
  line(c, "M-110 -3C-75 -60 -28 -28 -3 -4Q69 69 113 11", sepia, 1.2);
  for (let i = -3; i <= 4; i++) dot(c, -5 + i * 6, 1 + i * 5.8, 2.5, olive);
  c.restore();
}

export function worms(c: Pen, mark: string) {
  if (mark === "worm" || mark === "selfing" || mark === "mate" || mark === "limit") {
    worm(c, 241, 139, 1.78);
    if (mark === "mate") worm(c, 268, 202, 1.18, -1);
    if (mark === "selfing") {
      line(c, "M182 106Q151 210 250 159", ink, 2);
      arrow(c, 227, 168, 250, 159, ink, 2);
    }
    if (mark === "limit") {
      for (let i = 0; i < 8; i++) dot(c, 235 + 3 * i, 130 + 2 * i, 3.5, C.selfish);
    }
    return;
  }
  const frozen = mark === "control" || mark === "held";
  for (const [i, y] of [95, 222].entries()) {
    if (i && frozen) continue;
    const tested = !i || mark !== "survival";
    worm(c, 103, y, .65);
    if (i) worm(c, 103, y + 14, .5, -1);
    note(c, 104, y + 47, !i ? tr("自体受精", "Selfing") : tr("能交配", "Can mate"));
    if (!tested) continue;
    for (let j = 0; j < 4; j++) {
      const x = 212 + j * 26;
      line(c, `M${x} ${y - 9}l8 16`, sepia, 10);
      line(c, `M${x} ${y - 9}l8 16`, C.selfish, 7);
    }
    arrow(c, 316, y, 352, y, ink, 2);
    if (mark === "held") { note(c, 424, y, "?", ink, 33); continue; }
    if (i || frozen) worm(c, 425, y, .48);
    else line(c, "M407 79L443 111M443 79L407 111", C.selfish, 4);
    note(c, 424, y + 47, i || frozen ? tr("存活", "Survived") : tr("全部灭绝", "All extinct"));
  }
  note(c, 260, 28, frozen ? tr("细菌不随线虫演化", "Bacteria held fixed") : tr("双方都演化", "Both sides evolve"));
}

export function snail(c: Pen) {
  const body = new Path2D("M107 211Q128 186 209 176L308 145Q344 106 401 141Q428 178 394 190Q413 197 419 214Q274 231 107 211Z");
  washShape(c, body, olive, 269, 176, 148, 44);
  for (const [x, y] of [[381, 137], [359, 134]]) {
    line(c, `M${x} ${y}q27 -28 69 -52`, ink, 4);
    dot(c, x + 4, y + 2, 4, C.ink);
  }
  // A high, tapering shell with successive whorls, as in Potamopyrgus.
  c.save(); c.translate(271, 143); c.rotate(-.84);
  for (let j = 5; j >= 0; j--) {
    const r = 74 * .72 ** j, y = -141 * (1 - .70 ** j);
    const shape = ellipse(0, y, r, .74 * r);
    washShape(c, shape, sepia, 0, y, r, .74 * r);
    for (let i = -6; i < 7; i++) {
      const x = i * r / 7;
      const a = Math.sqrt(r * r - x * x) * .7;
      line(c, `M${x} ${y - a}q${r / 4} ${a} 0 ${2 * a}`, wash(sand, .73), 1.1);
    }
  }
  c.restore();
  for (let i = 0; i < 6; i++) line(c, `M${91 - i * 4} ${228 + 5 * i}q157 14 317 1`, wash(blue, .4), 1.1);
}

export function seedlings(c: Pen, mark: string) {
  const seedBag = mark === "soil";
  const both = mark === "means" || mark === "between" || mark === "group";
  if (seedBag) {
    const packet = new Path2D("M198 12L322 19L318 111L194 103Z");
    washShape(c, packet, sand, 256, 61, 62, 50);
    line(c, "M198 30L321 36M201 99L311 105", sepia, 1.2);
    for (let i = 0; i < 8; i++) pea(c, 218 + (i % 4) * 25, 54 + 23 * Math.floor(i / 4), 9);
    for (const side of [-1, 1]) arrow(c, 257 + side * 58, 81, 257 + side * 104, 156, ink, 2);
  }
  for (const i of [0, 1]) {
    const x = 134 + i * 252;
    const active = seedBag || both || i === Number(mark === "rich");
    c.save(); c.globalAlpha = active ? 1 : .28;
    const pot = new Path2D(`M${x - 100} 199h200l-21 57h-158Z`);
    washShape(c, pot, rose, x, 226, 102, 32);
    const bed = ellipse(x, 199, 104, 10);
    washShape(c, bed, i ? sepia : sand, x, 199, 104, 10);
    note(c, x, 235, i ? tr("肥土", "Rich soil") : tr("贫土", "Poor soil"));
    if (!seedBag) {
      const heights = i ? [126, 159, 120, 142, 133] : [53, 77, 41, 66, 53];
      for (const [j, h] of heights.entries()) {
        const left = x - 81 + 40 * j;
        const top = 199 - h;
        line(c, `M${left} 198Q${left - 6} ${top + 35} ${left} ${top}`, ink, 4.8);
        line(c, `M${left} 198Q${left - 6} ${top + 35} ${left} ${top}`, green, 2.8);
        for (let k = 0; k < Math.floor(h / 27); k++) {
          c.save(); c.translate(left - 1, top + 19 + k * 24); c.scale(k % 2 ? -1 : 1, 1);
          const leaf = new Path2D("M0 0Q-1 -19 21 -19Q19 -1 0 0Z");
          washShape(c, leaf, green, 10, -10, 11, 11);
          line(c, "M0 0L19 -18", ink, .85); c.restore();
        }
      }
      if (both) {
        const y = 199 - heights.reduce((a, b) => a + b, 0) / heights.length;
        c.setLineDash([7, 5]); line(c, `M${x - 110} ${y}h220`, C.ink, 2.8); c.setLineDash([]);
      }
    }
    c.restore();
  }
  if (both) {
    line(c, "M244 141H277M244 63H277M260 63V141M253 70L260 63L267 70M253 134L260 141L267 134", C.ink, 2.2);
    note(c, 260, 282, tr("虚线为平均高度", "Dashed lines show means"));
  }
}

function kitten(c: Pen) {
  const fur = mix(gold, C.paper, .59);
  const head = new Path2D("M37 154Q39 114 50 100Q35 53 46 24Q72 28 113 65Q140 58 171 68Q205 31 231 32Q240 56 224 106Q254 175 224 210Q194 247 136 249Q34 230 37 154Z");
  washShape(c, head, fur, 139, 145, 103, 111);
  for (const sign of [-1, 1]) {
    c.save(); c.translate(140, 0); c.scale(sign, 1);
    const ear = new Path2D("M53 78L85 43L79 98Z");
    washShape(c, ear, rose, 73, 74, 17, 28);
    for (let j = 0; j < 6; j++) {
      line(c, `M${74 - j * 3} ${66 + j * 4}l19 -11`, sepia, .9);
      line(c, `M${66 + j * 4} ${162 + j * 6}l15 12`, sepia, .98);
    }
    fill(c, "M25 72Q24 94 9 121L17 75Z M49 78L25 111L34 73Z M94 113L67 127L87 106Z M94 145L74 158L96 151Z", sepia);
    const eye = new Path2D("M19 141Q42 116 70 130Q59 162 19 141Z");
    washShape(c, eye, green, 47, 136, 27, 14);
    fill(c, ellipse(45, 137, 4, 11), C.ink); dot(c, 40, 133, 3.5, C.paper);
    bloom(c, 21, 189, 34, 24, C.paper, .88, 142);
    for (let i = 0; i < 5; i++) {
      dot(c, 20 + i * 3, 187 + 5 * (i % 2), 1.3, ink);
      line(c, `M${23 + i * 4} ${186 + i * 3}Q87 ${164 + i * 10} 124 ${175 + i * 11}`, sepia, 1.2);
    }
    line(c, "M0 182Q14 211 31 199M11 148L4 172", sepia, 1.45); c.restore();
  }
  const nose = new Path2D("M125 175Q137 167 155 175L140 187Z");
  washShape(c, nose, rose, 140, 178, 16, 10);
  line(c, "M130 206Q140 212 150 206", sepia, 1.35);
}

export function cat(c: Pen, mark: string) {
  if (mark === "onecell" || mark === "axes") {
    const egg = ellipse(260, 143, 97, 95);
    washShape(c, egg, C.water, 260, 143, 97, 95);
    line(c, ellipse(260, 143, 89, 87), blue, 2);
    const rnd = brushRandom(27);
    for (let i = 0; i < 155; i++) {
      const t = rnd() * Math.PI * 2, d = 30 + rnd() * 54;
      dot(c, 260 + d * Math.cos(t), 143 + d * Math.sin(t), 1.8 * rnd() + .5, wash(blue, .52));
    }
    washShape(c, ellipse(260, 143, 29), C.machine, 260, 143, 29, 29);
    line(c, "M239 147q15 -30 25 -13t-8 22t8 -30q21 6 3 32", sepia, 1.5);
    if (mark === "axes") {
      for (const x of [117, 403]) note(c, x, 140, "?", ink, 45);
    }
    return;
  }
  if (mark === "usual" || mark === "six") {
    for (let i = 0; i < 2; i++) {
      c.save(); if (i && mark === "usual") c.globalAlpha = .32;
      c.drawImage(frontPaw(Boolean(i)), 34 + i * 240, 23, 204, 226);
      c.restore();
      if (!i || mark === "six") note(c, 137 + i * 240, 271, i ? tr("六趾", "Six toes") : tr("五趾", "Five toes"));
    }
    return;
  }
  kitten(c);
  c.drawImage(frontPaw(true), 281, 33, 210, 233);
}
