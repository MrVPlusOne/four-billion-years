import { tr } from "../../i18n";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { bead, protein } from "../../sims/molecular-art";
import { carrierPlate, foldedCarrier, readingPlate, restingPlate } from "../../sims/ribosome-art";
import { ribosomeWall } from "../../sims/ribosome-interior";
import { glass } from "../../sims/dnacopies-bands";
import { predictions } from "../../sims/dnacopies-model";
import { mount as photograph } from "../../sims/tobacco";
import { ellipse, note, washShape } from "./plate";

const ink = C.inkSoft,
  blue = C.membrane,
  gold = C.energy,
  rust = C.selfish;
const green = mix(C.ok, ink, 0.25);
const part = protein(C.machine),
  acid = bead(C.ok),
  old = bead(C.inkSoft),
  light = bead(blue);
const shell = ribosomeWall();

export function lettersDrawing(name: string, mark: string) {
  // The long exposure has no controls. Show the article's actual print
  // without offering an empty experiment.
  if (name === "print") {
    const print = document.createElement("div");
    print.className = "sketch";
    photograph(print);
    return print;
  }
  const tile = plate(520, 300, (c) => {
    if (name === "lantern" && ["opening", "blink"].includes(mark)) return evening(c, mark === "blink");
    const field = new Path2D("M24 162Q8 42 143 31T320 25C442 20 512 68 495 178S338 274 212 279Q32 282 24 162Z");
    c.save();
    c.clip(field);
    bloom(c, 143, 107, 192, 118, C.membrane, 0.11, 95);
    bloom(c, 364, 202, 169, 112, C.machine, 0.14, 243);
    grain(c, field, 0.23);
    c.restore();
    switch (name) {
      case "lantern":
        return lantern(c, mark);
      case "camera":
        return camera(c, mark);
      case "insulin":
        return insulin(c, mark);
      case "dictionary":
        return book(c, mark);
      case "signal":
        return passage(c, mark);
      case "weight":
        return weight(c, mark);
      case "patchwork":
        return patchwork(c, mark === "half");
      case "tube":
        return tube(c, mark);
      case "copying":
        return copying(c, mark);
      case "beads":
        return beads(c, mark);
      case "message":
        return message(c, mark);
      case "errors":
        return errors(c, mark);
      case "frame":
        return frame(c, mark);
      case "alphabet":
        return alphabet(c, mark);
      case "loader":
        return loader(c, mark);
      case "branch":
        return branches(c, mark);
      case "shuffle":
        return tables(c, mark);
      case "landing":
        return landing(c, mark);
      case "strand":
        return chains(c, mark);
      case "section":
        return section(c, mark);
      case "roles":
        return roles(c, mark);
      default:
        throw new Error("Missing Four Letters plate " + name);
    }
  });
  tile.className = "sketch";
  tile.setAttribute("aria-hidden", "true");
  return tile;
}

function ribbon(c: Pen, d: string, w = 11) {
  line(c, d, ink, w);
  line(c, d, C.water, w - 3);
  c.save();
  c.setLineDash([1.2, 4]);
  c.lineCap = "butt";
  line(c, d, ink, w - 4.5);
  c.restore();
}

function strip(c: Pen, seq: string, x: number, y: number, pitch: number, active = -1, length = 1) {
  line(c, `M${x - 0.45 * pitch} ${y}h${(seq.length - 0.1) * pitch}`, ink, 3);
  for (let i = 0; i < seq.length; i++) {
    const on = i >= active && i < active + length;
    const size = pitch * 0.94;
    c.drawImage(on ? readingPlate : restingPlate, x + pitch * i - size / 2, y - size * 0.57, size, size * 1.14);
    note(c, x + pitch * i, y, seq[i], on ? C.card : C.ink, Math.min(25, pitch * 0.68));
  }
}

function chain(c: Pen, points: number[][], size = 24) {
  const cord = new Path2D();
  for (const [x, y] of points) cord.lineTo(x, y);
  line(c, cord, green, 4);
  for (const [x, y] of points) acid(c, x, y, size);
}

function evening(c: Pen, moved: boolean) {
  const sky = new Path2D("M11 174C16 33 104 36 223 19S503 28 505 169Q524 280 337 280L125 280Q5 275 11 174Z");
  c.save();
  c.clip(sky);
  fill(c, sky, mix(ink, C.ok, 0.2));
  bloom(c, 335, 65, 224, 153, blue, 0.44, 92);
  bloom(c, 162, 227, 238, 87, gold, 0.4, 67);
  const rng = brushRandom(987);
  for (let i = 0; i < 110; i++) {
    const x = rng() * 535,
      h = 25 + 118 * rng(),
      lean = 86 * (rng() - 0.5);
    const colour = mix(C.ink, C.ok, rng() * 0.74);
    fill(c, `M${x} 296q${lean * 0.1} ${-h * 0.7} ${lean} ${-h}q${-lean + 6} ${h * 0.41} ${-lean + 9} ${h}Z`, colour);
    if (i % 5) continue;
    c.save();
    c.translate(x + lean, 296 - h);
    c.rotate(lean / 82);
    line(c, "M0 26V-33", colour, 1.5);
    for (let j = 0; j < 8; j++) {
      const side = j % 2 ? 1 : -1;
      line(c, `M0 ${4 - 4 * j}l${side * 6} -11`, colour, 2.1);
    }
    c.restore();
  }
  grain(c, sky, 0.81);
  const x = moved ? 314 : 204,
    y = moved ? 94 : 129;
  bloom(c, x, y, 29, 24, gold, 0.78, 43);
  dot(c, x, y, 6, mix(gold, C.paper, 0.64));
  c.restore();
}

function lantern(c: Pen, mark: string) {
  const fuel = ["fuel", "ingredients", "enzyme"].includes(mark);
  c.save();
  c.translate(fuel ? 179 : 258, 141);
  c.rotate(-0.37);
  if (fuel) c.scale(0.86, 0.86);
  const night = mix(ink, C.ink, 0.7);
  bloom(c, 100, 12, 72, 59, gold, 0.44, 37);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    line(c, "M-100 -5Q-144 -22 -158 -57Q-162 -68 -174 -68", night, 2);
    for (let k = 0; k < 3; k++) {
      const x = -71 + k * 24;
      const leg = `M${x} 10l${k * 16 - 16} 34l${k * 31 - 35} 25l${12 - k * 21} 18l-9 4`;
      line(c, leg, night, 4.2);
      line(c, leg, C.machine, 1.25);
    }
    c.restore();
  }
  washShape(c, ellipse(-91, 0, 21, 24), night, -91, 0, 23, 26);
  for (const y of [-16, 16]) dot(c, -102, y, 7, C.ink);
  for (let i = 6; i >= 0; i--) {
    const x = -16 + 18 * i,
      h = 32 - Math.max(0, i - 3) * 4;
    washShape(c, ellipse(x, 2, 25, h), i >= 4 ? gold : night, x, 2, 25, h);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    c.rotate(-0.29);
    const wing = new Path2D("M-59 -14C-13 -42 71 -42 114 -23Q142 -8 115 0Q24 13 -59 -1Z");
    washShape(c, wing, C.machine, 33, -10, 97, 26);
    hatch(c, wing, new Path2D("M-47 -9Q28 -32 108 -21M-38 -12Q33 -18 121 -9M-24 -6Q31 -5 72 -10L107 -5M55 -16l40 -10"), ink);
    c.restore();
  }
  const collar = new Path2D("M-93 -16Q-80 -45 -47 -37Q-27 -10 -48 37Q-88 39 -93 -16Z");
  washShape(c, collar, rust, -63, 1, 31, 38);
  washShape(c, ellipse(-65, -1, 13, 24), night, -65, 0, 13, 24);
  c.restore();
  if (!fuel) return;
  note(c, 410, 76, "ATP", ink, 25);
  if (mark !== "fuel") {
    note(c, 410, 121, tr("氧气", "Oxygen"));
    note(c, 410, 163, tr("荧光素", "Luciferin"));
  }
  if (mark === "enzyme") {
    line(c, "M340 188H479", ink);
    part(c, 316, 224, 58);
    note(c, 413, 226, tr("荧光素酶", "Luciferase"));
  }
}

function camera(c: Pen, mark: string) {
  const leaf = new Path2D("M0 0Q23 -29 45 -24C71 -28 86 -12 113 -2Q84 4 72 14Q49 32 0 0Z");
  line(c, "M373 214Q387 161 370 64", green, 6);
  for (let i = 0; i < 7; i++) {
    c.save();
    c.translate(375 + 6 * Math.sin(i * 0.7), 194 - i * 19);
    c.scale((i % 2 ? -1 : 1) * (1.1 - i * 0.068), 1 - i * 0.06);
    c.rotate(-0.12 - i * 0.13);
    washShape(c, leaf, C.ok, 56, -3, 60, 30);
    line(c, "M0 0Q51 -9 111 -2", green, 2);
    const veins = new Path2D();
    for (let j = 0; j < 9; j++)
      for (const side of [-1, 1]) {
        veins.moveTo(12 + 9 * j, -4);
        veins.quadraticCurveTo(24 + 9 * j, -4 + side * 5, 27 + 9 * j, -4 + side * 27);
      }
    hatch(c, leaf, veins, green);
    c.restore();
  }
  washShape(c, new Path2D("M326 205H424L411 271H340Z"), rust, 375, 238, 48, 35);
  line(c, "M323 204H427V214H323Z", ink, 2);
  line(c, "M109 164L48 275M112 164l69 111M109 162l4 95", ink, 8);
  const body = new Path2D("M39 170V83H69L80 64H119L137 82H155V170Z");
  washShape(c, body, C.machine, 96, 123, 59, 54);
  fill(c, "M149 96H219L225 88H237V166H225L219 157H149Z", ink);
  for (let i = 0; i < 12; i++) line(c, `M${163 + i * 5} 99v55`, C.paper, i % 3 ? 0.7 : 1.8);
  washShape(c, ellipse(236, 127, 8, 39), blue, 236, 127, 8, 39);
  line(c, "M45 97H143M44 156H144M89 67H118", ink, 3);
  if (mark === "instruction") {
    strip(c, "ATGCTTAC", 143, 36, 24, 0, 2);
    arrow(c, 255, 58, 323, 101, ink, 1.8);
  }
}

function bacterium(c: Pen, x: number, y: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  for (let i = 0; i < 4; i++) line(c, `M-44 ${7 * i - 12}q-12 20 -30 1t-23 14`, ink, 1.2);
  const body = new Path2D();
  body.roundRect(-54, -27, 108, 54, 27);
  washShape(c, body, C.ok, 0, 0, 54, 27);
  line(c, "M-25 -19H28Q46 -18 46 -2", C.paper, 2.2);
  line(c, "M-38 0q23 -21 36 3t23 -7q17 -7 14 7t-43 1t-30 -4Z", ink, 2);
  c.restore();
}

function insulin(c: Pen, mark: string) {
  const joined = mark === "joined";
  for (const side of [-1, 1]) {
    const y = 145 + side * (joined ? 22 : 60);
    bacterium(c, 112, 145 + side * 60, side * 0.24);
    arrow(c, 181, 145 + side * 60, 219, y, ink, 2);
    chain(
      c,
      Array.from({ length: side === 1 ? 11 : 8 }, (_, i) => [243 + 22 * i, y + 5 * Math.sin(i)]),
      19,
    );
  }
  if (joined) {
    for (const x of [265, 375]) line(c, `M${x} 132V157`, ink, 3);
    note(c, 350, 265, tr("胰岛素", "Insulin"));
  }
  note(c, 110, 265, tr("细菌", "Bacteria"));
}

function book(c: Pen, mark: string) {
  const changed = mark === "revised";
  for (const side of [-1, 1]) {
    c.save();
    c.translate(258, 141);
    c.scale(side, 1);
    const shape = new Path2D("M0 -94Q103 -123 198 -89L205 106Q88 78 0 106Z");
    washShape(c, shape, C.line, 100, 0, 100, 110);
    for (let i = 0; i < 12; i++) {
      const y = -74 + i * 14;
      line(c, `M17 ${y}Q109 ${y - 20} 183 ${y + 2}`, wash(ink, 0.54), 1.3);
    }
    for (const [x, y] of [
      [40, 45],
      [124, -45],
      [140, 65],
    ]) {
      fill(c, `M${x - 7} ${y - 11}h41v18h-41Z`, C.paper);
      line(c, `M${x - 5} ${y - 2}h34`, changed ? rust : blue, 7);
      if (changed) line(c, `M${x - 5} ${y + 5}h34`, ink, 1.6);
    }
    c.restore();
  }
  note(c, 260, 279, changed ? tr("每一处都跟着改", "Every occurrence changes") : tr("同一个词", "One common word"));
}

function passage(c: Pen, mark: string) {
  const whole = mark === "whole";
  for (let i = 0; i < 6; i++) {
    const y = 39 + i * 42;
    const active = i === 2 && mark !== "whole";
    if (!whole && !active) c.globalAlpha = 0.28;
    strip(c, "CTGCGTACCAAGTGACAG", 47, y, 25, active ? 3 : -1, active ? 2 : 0);
    c.globalAlpha = 1;
  }
  if (!whole) {
    line(c, "M109 94V139H164V94Z", blue, 2.5);
    arrow(c, 174, 100, 371, 100, ink, 2.3);
  }
}

function weight(c: Pen, mark: string) {
  const pair = ["AGCTTG", "TCGAAC"];
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 56;
    line(c, `M${x} 84V140`, ink, 2);
    for (const row of [0, 1]) {
      const y = 84 + row * 56;
      if (i !== 5) line(c, `M${x} ${y}h56`, ink, 5);
      old(c, x, y, 42);
      note(c, x, y, pair[row][i], C.paper);
    }
  }
  note(c, 260, 34, tr("原来的两条链", "Both original strands"));
  if (mark === "new") {
    for (let i = 0; i < 4; i++) {
      light(c, 176 + i * 56, 218, 42);
      note(c, 176 + i * 56, 218, "ATGC"[i], C.paper);
    }
    note(c, 260, 266, tr("新材料 · 轻", "New material · light"), blue);
  }
}

// Enlarge the third tube's prediction. Each segment is a stretch of DNA,
// with the same dark, hatched originals as in the little diagrams above it.
function patchwork(c: Pen, fraction: boolean) {
  function piece(x: number, y: number, heavy: boolean, w: number) {
    const edge = new Path2D();
    const h = heavy ? 18 : 10;
    edge.roundRect(x, y - h / 2, w, h, 3);
    fill(c, edge, heavy ? C.ink : C.electron);
    if (!heavy) return;
    const cuts = new Path2D();
    for (let i = 4; i < w; i += 5) {
      cuts.moveTo(x + i, y - 7);
      cuts.lineTo(x + i - 2, y + 7);
    }
    hatch(c, edge, cuts, wash(C.paper, 0.72));
  }
  for (const [i, copy] of predictions[2][1].copies.entries()) {
    const y = 72 + i * 110;
    const lane = new Path2D();
    lane.roundRect(25, y - 44, 470, 88, 14);
    fill(c, lane, C.water);
    grain(c, lane, .16);
    line(c, lane, C.line);
    for (let j = 0; j < 24; j++) line(c, `M${54 + j * 15} ${y - 21}v42`, C.machine, 1.5);
    copy.pieces.forEach((heavy, j) => piece(47 + (j % 4) * 90, y + (j < 4 ? -21 : 21), heavy, 89));
    if (fraction) note(c, 451, y, "½", C.ink, 34);
  }
  piece(79, 263, true, 46);
  note(c, 184, 263, tr("旧材料", "Old"), ink);
  piece(293, 263, false, 46);
  note(c, 398, 263, tr("新材料", "New"), ink);
}

function tube(c: Pen, mark: string) {
  const mid = mark === "middle" || mark === "empty";
  c.save();
  c.translate(179, -146);
  c.scale(1.37, 1.37);
  glass(c, 0);
  if (mark !== "tube") {
    const depth = mid ? 222 : 280;
    for (let i = -9; i <= 9; i++) {
      c.fillStyle = wash(C.ink, 0.91 * Math.exp((-i * i) / 21));
      c.fillRect(-21.5, depth + i, 43, 1.05);
    }
  }
  c.restore();
  for (const [i, name] of [tr("轻", "Light"), tr("居中", "Middle"), tr("重", "Heavy")].entries()) {
    const y = 79 + 79 * i;
    note(c, 82, y, name);
    line(c, `M121 ${y}h22`, ink, 1.5);
    if ((i === 1 && mid) || (i === 2 && mark === "heavy")) {
      arrow(c, 273, y, 218, y, blue, 2.7);
      note(c, 364, y, mid ? tr("只有一条带", "A single band") : tr("原来的 DNA", "Original DNA"));
    } else if (i !== 1 && mark === "empty") {
      note(c, 353, y, tr("这里是空的", "No band here"), ink, 19);
      line(c, `M218 ${y}h44`, C.machine, 1.6);
    }
  }
  if (mark === "tube") {
    arrow(c, 307, 50, 307, 251, C.machine, 3);
    note(c, 398, 150, tr("密度增加", "Denser"), ink);
  }
}

function copying(c: Pen, mark: string) {
  strip(c, "AGCTTG", 99, 79, 64);
  const mistaken = mark === "mistake";
  const copy = mark === "enzyme" ? "TCG" : mark === "match" ? "TCGA" : mistaken ? "TCGAG" : "TCGAA";
  for (let i = 0; i < copy.length; i++) line(c, `M${99 + i * 64} 113v35`, ink, 2);
  strip(c, copy, 99, 177, 64, copy.length === 3 ? -1 : copy.length - 1);
  if (mark === "enzyme") {
    for (const [i, x] of [84, 238, 342, 436].entries()) {
      const y = [252, 259, 234, 198][i];
      light(c, x, y, 40);
      note(c, x, y, "GTAC"[i], C.paper);
    }
  } else {
    if (mistaken) line(c, "M334 149l42 56m-42 0l42 -56", rust, 3.4);
    const x = 116 + copy.length * 64;
    part(c, x, 200, 102);
    note(c, x, 270, tr("复制酶", "Copying enzyme"), ink, 18);
    if (mark === "fixed") {
      old(c, 316, 249, 34);
      note(c, 316, 249, "G", C.paper, 17);
    }
  }
}

function beads(c: Pen, mark: string) {
  if (mark === "beads") {
    strip(c, "ACGTAACGTGA", 65, 152, 39);
    return;
  }
  const folded = mark === "pocket" || mark === "early";
  const path = folded
    ? [
        [65, 132],
        [74, 95],
        [103, 72],
        [141, 79],
        [157, 112],
        [159, 149],
        [186, 176],
        [224, 178],
        [249, 148],
        [251, 110],
        [266, 75],
        [306, 70],
        [334, 96],
      ]
    : Array.from({ length: 13 }, (_, i) => [44 + i * 36, 149 + 19 * Math.sin(i * 0.84)]);
  chain(c, path, 34);
  if (folded) {
    const substrate = new Path2D("M176 109l20 -19 29 7 11 28 -15 26 -29 1 -15 -17Z");
    washShape(c, substrate, gold, 205, 120, 31, 31);
    note(c, 203, 223, tr("荧光素", "Luciferin"));
    line(c, "M206 201V151", ink, 1.4);
    if (mark === "early") {
      c.save();
      c.translate(314, 31);
      c.scale(0.54, 0.64);
      shell(c, 0);
      c.restore();
      chain(
        c,
        [
          [334, 96],
          [364, 119],
          [390, 142],
          [412, 173],
        ],
        28,
      );
      strip(c, "UAGCACG", 344, 210, 23);
    }
  } else {
    note(c, 260, 56, tr("氨基酸", "Amino acid"));
    line(c, "M260 77v35", ink, 1.7);
    line(c, ellipse(260, 131, 23), ink, 2.1);
  }
}

function message(c: Pen, mark: string) {
  if (mark === "reader" || mark === "spaces") {
    c.save();
    c.translate(127, 5);
    c.scale(0.79, 0.8);
    shell(c, 0);
    c.restore();
    strip(c, "AUGGCUUAUGGAUAA", 36, 219, 32);
    note(c, 260, 127, tr("核糖体", "Ribosome"));
    if (mark === "spaces") note(c, 260, 283, tr("信使 RNA", "Messenger RNA"));
    return;
  }
  note(c, 260, 40, "DNA");
  strip(c, "ATGGCTTATGGA", 62, 90, 36, mark === "alphabet" ? 1 : -1);
  if (mark === "message") return;
  arrow(c, 260, 127, 260, 167, ink, 2.2);
  strip(c, "AUGGCUUAUGGA", 62, 201, 36, mark === "alphabet" ? 1 : -1);
  note(c, 260, 258, tr("信使 RNA", "Messenger RNA"));
}

function errors(c: Pen, mark: string) {
  if (mark === "detective") {
    c.save();
    c.translate(270, 209);
    c.scale(1.65, 1.65);
    bacterium(c, 0, 0, 0);
    c.restore();
    c.save();
    c.translate(244, 55);
    c.rotate(-0.13);
    const head = new Path2D("M-33 -18L-1 -36L33 -19V20L0 37L-33 19Z");
    washShape(c, head, blue, 0, 0, 35, 37);
    line(c, "M-32 -18L0 1L32 -18M0 1V36", ink, 1.2);
    ribbon(c, "M0 38V88", 13);
    line(c, "M-12 88H12M-9 88l-20 -16 -20 38M9 88l24 -19 23 53M7 88l10 -10 12 39", ink, 2);
    c.restore();
    note(c, 387, 52, tr("病毒", "Virus"));
    note(c, 261, 277, tr("细菌", "Bacterium"));
    return;
  }
  const rows = mark === "recovery" ? 3 : mark === "single" ? 1 : 2;
  for (let i = 0; i < rows; i++) {
    const y = 76 + i * 78;
    const signs = i === 0 ? "+" : i === 1 ? "+−" : "+++";
    ribbon(c, `M49 ${y}H334`, 14);
    for (let j = 0; j < signs.length; j++) {
      const x = 111 + j * 75;
      dot(c, x, y, 18, C.paper);
      line(c, ellipse(x, y, 18), ink, 1.5);
      note(c, x, y, signs[j], signs[j] === "+" ? rust : blue, 25);
    }
    note(c, 416, y, i === 0 ? tr("失灵", "Off") : tr("有时恢复", "Can work"), ink, 19);
  }
}

function frame(c: Pen, mark: string) {
  const extra = mark === "inserted" || mark === "three" ? 1 : mark === "two" ? 2 : mark === "aligned" || mark === "codon" ? 3 : 0;
  const ref = "AUGGCUUAUGGA";
  const shift = mark === "offset" || mark === "start";
  // Track the same three original letters through all three insertions.
  for (const row of [0, 1]) {
    const seq = [...ref].map((v, i) => ({ v, i }));
    if (row) for (let j = 0; j < extra; j++) seq.splice(3 + j * 3, 0, { v: "UAC"[j], i: -1 });
    const y = row ? 203 : 77;
    for (let j = 0; mark !== "bare" && j < Math.ceil(seq.length / 3); j++) {
      const offset = row && mark === "offset" ? 32 : 0;
      const loop = new Path2D();
      loop.roundRect(20 + 96 * j + offset, y - 30, 93, 60, 17);
      line(c, loop, ink, 1.9);
    }
    seq.forEach(({ v, i }, j) => {
      const x = 36 + j * 32;
      const colour = i >= 9;
      c.drawImage(colour ? readingPlate : restingPlate, x - 13, y - 17, 26, 34);
      note(c, x, y, v, colour ? C.paper : i === -1 ? rust : ink, 20);
      if (i === -1) arrow(c, x, y - 61, x, y - 35, rust, 2.4);
    });
  }
  const caption = shift ? tr("起点挪一格", "One place over") : tr("同一段纸带", "Two identical strips");
  note(c, 260, 268, extra ? `+ ${extra}` : mark === "start" ? tr("同一起点", "Same starting point") : caption);
}

function alphabet(c: Pen, mark: string) {
  if (mark === "initials" || mark === "endings") {
    const first = mark === "initials";
    for (const [j, letter] of [..."UCAG"].entries()) {
      const x = 74 + j * 124;
      const word = first ? letter + "·" : "UC" + letter;
      strip(c, word, x - (first ? 18 : 36), 139, 36, first ? 0 : 2);
    }
    note(c, 260, 213, first ? tr("第一格有四种选法", "Four ways to start") : tr("以 UC 开头的四种写法", "Four words starting with UC"));
    return;
  }
  const count = mark === "count" ? 1 : 4;
  const stops = mark === "stops";
  for (let group = 0; group < count; group++) {
    const x = count === 1 ? 163 : 14 + group * 127;
    const size = count === 1 ? 44 : 24;
    for (let i = 0; i < 16; i++) {
      const a = x + (size + 5) * (i % 4);
      const b = (count === 1 ? 32 : 87) + (size + 5) * Math.floor(i / 4);
      const special = (group === 2 && [2, 3].includes(i)) || (group === 3 && i === 2);
      const stop = stops && special;
      const box = new Path2D();
      box.roundRect(a, b, size, size, 4);
      fill(c, box, stop ? ink : mix(C.paper, C.ok, 0.17));
      line(c, box, stop ? ink : green, 1.1);
      if (stop) note(c, a + 12, b + 12, "■", C.paper, 17);
      else if (mark === "count") note(c, a + 22, b + 22, "UCAG"[Math.floor(i / 4)] + "UCAG"[i % 4], ink, 18);
      else if (!special && (mark === "stopwords" || stops)) acid(c, a + 12, b + 12, 17);
    }
    if (count === 4) note(c, x + 56, 55, "· · " + "UCAG"[group], ink, 22);
  }
  note(
    c,
    260,
    252,
    stops ? tr("61 个叫来氨基酸，3 个终止", "61 for amino acids, 3 stops") : count === 1 ? "4 × 4 = 16" : "4 × 4 × 4 = 64",
    ink,
    22,
  );
}

function carrier(c: Pen, x: number, y: number, triplet: string, loaded: boolean) {
  foldedCarrier(c, x, y - 26, x + 12, y - 108, 1.85);
  for (let j = 0; j < 3; j++) {
    const a = x + 31 * (j - 1);
    c.drawImage(carrierPlate, a - 15, y - 20, 30, 36);
    note(c, a, y - 2, triplet[j], blue, 19);
  }
  if (loaded) {
    line(c, `M${x + 12} ${y - 105}v-16`, blue, 5);
    acid(c, x + 12, y - 130, 34);
  }
}

function loader(c: Pen, mark: string) {
  const editing = mark === "edit" || mark === "snip";
  const free = mark === "snip";
  const enzyme = new Path2D(
    "M181 85Q188 27 256 41Q307 10 344 60Q414 46 415 107C472 110 476 189 429 200Q401 255 350 220C345 250 300 236 285 209Q253 243 224 206Q258 193 247 166Q226 143 249 122L249 84Q237 72 225 82Q204 53 192 87Z",
  );
  if (mark !== "loading") {
    washShape(c, enzyme, C.machine, 321, 142, 150, 112);
    line(c, "M265 67Q294 43 316 72M321 86Q378 61 391 115T425 161M270 185Q281 144 303 183", ink, 1.55);
    if (mark === "edit" || mark === "snip") {
      line(c, "M207 118H247V83H223", rust, 2.5);
      note(c, 345, 118, tr("第二个凹槽", "Editing pocket"), ink, 18);
      line(c, "M255 102l22 10", ink, 1.5);
    }
    note(c, 374, 266, tr("装货的酶", "Loading enzyme"), ink, 19);
    line(c, "M368 246L365 205", ink, 1.5);
  }
  const x = editing ? 228 : 209;
  carrier(c, x - 12, 232, "UAC", false);
  if (!free) line(c, `M${x} 126L${x} 101`, blue, 5);
  if (editing) {
    const a = free ? 100 : x,
      b = free ? 60 : 104;
    const wrong = new Path2D();
    wrong.roundRect(a - 15, b - 15, 30, 30, 7);
    washShape(c, wrong, rust, a, b, 15, 15);
    if (free) arrow(c, 192, 94, 130, 70, rust, 2.2);
  } else acid(c, x, 93, 33);
  note(c, 106, 271, tr("转运 RNA", "Transfer RNA"), blue, 19);
  line(c, "M105 248L144 211", blue, 1.5);
}

function branches(c: Pen, mark: string) {
  const two = mark === "shorter" || mark === "reach";
  for (let i = 0; i < (two ? 2 : 1); i++) {
    const x = two ? 136 + 246 * i : 260;
    const h = i ? 82 : 128;
    const name = i ? tr("天冬氨酸", "Aspartate") : tr("谷氨酸", "Glutamate");
    note(c, x, 31, name, ink, 22);
    line(c, `M${x - 95} 77h190`, green, 5);
    for (let j = -1; j <= 1; j++) acid(c, x + j * 70, 77, 31);
    if (mark === "charge") continue;
    line(c, `M${x} 90l18 22 -35 26` + (i ? "" : " 35 24 -35 24"), ink, 4);
    for (let j = 0; j < (i ? 1 : 2); j++) {
      dot(c, x + (j ? 18 : -17), 138 + 24 * j, 7, ink);
    }
    const y = 77 + h;
    if (mark !== "backbone") {
      light(c, x - 17, y, 35);
      note(c, x - 17, y, "−", C.card, 27);
    }
    if (!two) {
      note(c, 124, 149, tr("侧链", "Side chain"), ink, 20);
      line(c, "M180 149L231 141", ink);
    }
  }
  if (mark === "reach") {
    for (const x of [119, 365]) {
      old(c, x, 249, 33);
      note(c, x, 249, "+", C.paper, 24);
      c.save();
      c.setLineDash([3, 4]);
      line(c, `M${x} 230V${x === 119 ? 222 : 178}`, ink, 2);
      c.restore();
    }
  }
  if (mark === "charge") strip(c, "GAA", 212, 203, 48);
}

function tables(c: Pen, mark: string) {
  const rng = brushRandom(713);
  const score = mark === "rarity";
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(57 + 81 * i, 55 + 5 * i);
    c.rotate((i - 2) * 0.11);
    const page = new Path2D("M0 0H139V153H0Z");
    fill(c, page, C.paper);
    line(c, page, ink, 1.4);
    for (let j = 0; j < 64; j++) {
      const x = 14 + 16 * (j % 8),
        y = 14 + 16 * Math.floor(j / 8);
      const colour = [blue, ink, C.ok, C.machine][Math.floor(4 * rng())];
      line(c, `M${x - 5} ${y}h10`, colour, 6);
    }
    line(c, "M9 137H130", ink);
    c.restore();
  }
  note(c, 260, 261, score ? tr("约 1 / 1,000,000", "About 1 in 1,000,000") : tr("随机打乱 · 1,000,000 张", "1,000,000 shuffled codes"), ink, 23);
}

function landing(c: Pen, mark: string) {
  const loose = mark === "loose";
  for (let i = 0; i < 2; i++) {
    const x = 137 + 244 * i;
    strip(c, "GCU", x - 31, 222, 31, 0, 3);
    const y = i === 1 && loose ? 149 : 179;
    carrier(c, x, y, i ? "CCA" : "CGA", true);
    for (let j = -1; j <= 1; j++) {
      if (i && j === 0) {
        if (!loose) line(c, `M${x - 5} 197l10 10m0 -10l-10 10`, rust, 2.5);
      } else if (!(i && loose)) line(c, `M${x + 31 * j} 193v12`, ink, 2);
    }
    if (mark !== "slot") note(c, x, 273, i ? tr("错配", "Near-match") : tr("正配", "Match"), ink, 19);
  }
  if (loose) arrow(c, 461, 174, 461, 100, ink, 2.3);
}

function chains(c: Pen, mark: string) {
  // One chain of four hundred positions. Contrast a clean copy with four
  // scattered mistakes at the hypothetical rate of one per hundred.
  const chainPath = new Path2D();
  const points = Array.from({ length: 400 }, (_, i) => {
    const row = Math.floor(i / 40),
      col = row % 2 ? 39 - (i % 40) : i % 40;
    const x = 46 + 11 * col,
      y = 37 + 20 * row + 3 * Math.sin(0.7 * col + row);
    chainPath.lineTo(x, y);
    return [x, y];
  });
  line(c, chainPath, green, 1.5);
  for (const [i, [x, y]] of points.entries()) {
    if (mark === "frequent" && [34, 110, 287, 364].includes(i)) {
      fill(c, `M${x - 5} ${y - 5}h10v10h-10Z`, rust);
      line(c, ellipse(x, y, 8), ink, 1.6);
    } else acid(c, x, y, 9);
  }
  if (mark === "intact") strip(c, "AUGGCUUAUGGAUAA", 64, 261, 28);
  else note(c, 260, 264, tr("一条链 · 400 颗", "One chain · 400 amino acids"), ink, 19);
}

function section(c: Pen, mark: string) {
  c.save();
  c.translate(3, 35);
  c.scale(0.66, 0.66);
  shell(c, 0);
  c.restore();
  line(c, ellipse(115, 118, 20), ink, 2.3);
  c.save();
  c.setLineDash([4, 5]);
  line(c, "M118 98L312 46M119 138L302 235", ink, 1.5);
  c.restore();
  const lens = ellipse(365, 144, 122);
  fill(c, lens, C.water);
  c.save();
  c.clip(lens);
  bloom(c, 313, 88, 122, 100, blue, 0.12, 45);
  ribbon(c, "M235 190Q326 200 304 147T360 68Q423 53 422 111T470 162Q445 200 430 177T387 210T332 239T298 268", 14);
  if (mark === "support") {
    for (let i = 0; i < 9; i++) {
      const theta = (i * 2 * Math.PI) / 9;
      part(c, 365 + 119 * Math.cos(theta), 144 + 119 * Math.sin(theta), 55);
    }
  }
  if (mark !== "map") {
    for (let i = 0; i < 2; i++) {
      const x = 342 + i * 44;
      ribbon(c, `M${x + (i ? 15 : -15)} 264L${x} 147`, 9);
      acid(c, x, 139, 34);
    }
    line(c, ellipse(364, 139, 10), rust, 2.6);
  }
  c.restore();
  line(c, lens, ink, 2.1);
  note(c, 108, 26, tr("大亚基", "Large subunit"), ink, 18);
  note(c, 108, 280, tr("小亚基", "Small subunit"), ink, 18);
}

function roles(c: Pen, mark: string) {
  strip(c, "AUGGCUUAUGGAUAA", 52, 215, 30, 3, 3);
  note(c, 260, 265, tr("信使 RNA", "Messenger RNA"), ink, 19);
  if (mark === "world") return;
  for (const x of [142, 172, 202]) line(c, `M${x} 188v13`, blue, 2);
  carrier(c, 172, 172, "CGA", true);
  note(c, 74, 45, tr("转运 RNA", "Transfer RNA"), blue, 18);
  line(c, "M76 61L105 94", blue, 1.6);
  if (mark === "carrier") return;
  ribbon(c, "M240 7Q211 21 234 57T250 85Q269 72 262 41Q287 18 318 34C371 75 319 120 401 118T459 66Q457 44 426 55T411 93", 15);
  note(c, 365, 159, tr("核糖体 RNA", "Ribosomal RNA"), ink, 19);
}
