import { tr } from "../../i18n";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bead, protein } from "../../sims/molecular-art";
import { helix } from "../../sims/cell-illustration";
import { ribosomeWall } from "../../sims/ribosome-interior";
import { strand } from "../../sims/prion-stack";
import { ellipse, note, washShape } from "./plate";

const ink = C.inkSoft,
  blue = C.membrane,
  gold = C.oil,
  red = C.selfish,
  green = C.ok;
const oil = bead(gold, "hatched"),
  polar = bead(blue, "open"),
  ball = bead(C.machine);
const ribosome = ribosomeWall(),
  alpha = protein(C.machine),
  beta = protein(blue);
const normal = strand(0),
  flat = strand(1);
const chalk = mix(C.paper, blue, 0.25);
type Point = [number, number];

export function origamiDrawing(name: string, mark: string) {
  const tile = plate(520, 300, (c) => {
    const pool = new Path2D("M16 151Q20 35 140 29T352 20Q507 31 501 151T355 275Q233 294 97 266T16 151Z");
    c.save();
    c.clip(pool);
    bloom(c, 165, 103, 184, 130, blue, 0.12, 58);
    bloom(c, 337, 186, 192, 96, C.machine, 0.16, 719);
    grain(c, pool, 0.2);
    c.restore();
    switch (name) {
      case "scissors":
        return enzyme(c, mark);
      case "fasteners":
        return fasteners(c, mark);
      case "watch":
        return stopwatch(c, mark);
      case "joints":
        return joints(c, mark);
      case "water":
        return water(c, mark);
      case "funnel":
        return valley(c, mark);
      case "peanut":
        return peanut(c, mark);
      case "pass":
        return pass(c, mark);
      case "ring":
        return ring(c, mark);
      case "clock":
        return clocks(c, mark);
      case "disc":
        return vessel(c, mark);
      case "patch":
        return patch(c, mark);
      case "twins":
        return copies(c, mark);
      case "sheep":
        return sheep(c, mark);
      case "papers":
        return papers(c, mark);
      case "bumps":
        return fit(c, mark);
      case "pages":
        return book(c, mark);
      default:
        throw new Error("Missing Protein Origami illustration " + name);
    }
  });
  tile.className = "sketch";
  tile.setAttribute("aria-hidden", "true");
  return tile;
}

function ribbon(c: Pen, d: string, colour: string, width = 14) {
  line(c, d, C.paper, width + 4);
  line(c, d, mix(ink, colour, 0.27), width + 1);
  line(c, d, mix(C.paper, colour, 0.82), width - 2);
  c.save();
  c.translate(-1, -1);
  line(c, d, wash(C.paper, 0.56), width * 0.26);
  c.restore();
}

function beads(c: Pen, points: Point[], size: number, marked = -1) {
  line(c, "M" + points.join("L"), ink, size * 0.24);
  points.forEach(([x, y], i) => (i === marked ? oil : ball)(c, x, y, size));
}

function enzyme(c: Pen, mark: string) {
  if (mark === "opening") {
    c.save();
    c.translate(283, 22);
    c.scale(0.66, 0.73);
    ribosome(c, 0);
    c.restore();
    ribbon(c, "M21 229Q209 241 499 223", blue, 8);
    for (let i = 0; i < 17; i++) {
      const x = 44 + 27 * i;
      line(c, `M${x} 227v-12`, ink, 3);
    }
    ribbon(c, "M38 120C104 139 128 31 200 54S262 196 164 179S119 75 202 111S256 169 309 108", green);
    beads(
      c,
      [
        [306, 109],
        [326, 98],
        [350, 97],
        [374, 109],
        [397, 126],
        [407, 151],
        [398, 177],
      ],
      25,
    );
    arrow(c, 396, 205, 397, 190, red, 3);
    return;
  }
  if (mark === "tube") {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(112 + i * 148, 0);
      const glass = new Path2D("M-43 44V209C-43 271 43 271 43 209V44");
      washShape(c, glass, C.water, 0, 149, 46, 118);
      c.save();
      c.clip(glass);
      fill(c, "M-43 111Q0 120 43 111V274H-43Z", wash(blue, 0.12));
      line(c, "M-42 111Q0 120 42 111", blue, 1.6);
      for (let j = 0; j < 3; j++) {
        c.save();
        c.translate(0, 134 + j * 36);
        c.rotate(0.24 * Math.sin(i + j));
        ribbon(c, "M-32 3Q-22 -16 -8 1T14 -4Q25 -13 34 6", [green, C.machine, blue][j], 6);
        c.restore();
      }
      line(c, "M-34 60V192", C.card, 5);
      c.restore();
      washShape(c, ellipse(0, 44, 49, 8), C.water, 0, 44, 49, 8);
      c.restore();
    }
    return;
  }
  if (["open", "count", "uncut"].includes(mark)) {
    // Four rows of 31, joined at alternate ends. The broken strand in
    // the other view is RNA, never the backbone of this protein.
    const residues: Point[] = Array.from({ length: 124 }, (_, i) => {
      const j = Math.floor(i / 31);
      return [43 + 14.4 * (j % 2 ? 30 - (i % 31) : i % 31), 88 + j * 42 + 10 * Math.sin(i * 0.46)];
    });
    beads(c, residues, 14);
    for (const i of [11, 40, 118]) {
      const [x, y] = residues[i];
      oil(c, x, y, 18);
    }
    if (mark !== "open") note(c, 260, 258, tr("124 个氨基酸", "124 amino acids"));
    if (mark === "uncut") rna(c, false, 40);
    return;
  }
  const cut = mark === "snip";
  ribbon(c, "M71 173C51 214 126 242 146 199S70 129 112 88Q157 44 197 120", green, 22);
  ribbon(c, "M197 120C164 209 285 261 317 204S228 173 249 227S384 246 396 178", blue, 22);
  ribbon(c, "M396 178C440 146 397 77 356 105S350 203 400 184S473 81 390 64Q331 43 302 120", C.machine, 22);
  ribbon(c, "M302 120C360 203 233 238 150 178S88 154 97 116", green, 22);
  for (const [x, y, u, v] of [
    [195, 121, 232, 95],
    [248, 194, 254, 125],
    [306, 126, 281, 98],
  ]) {
    line(c, `M${x} ${y}L${u} ${v}`, ink, 7);
    oil(c, u, v, 19);
  }
  if (mark === "structure") return;
  if (mark === "sequence") note(c, 260, 32, tr("顺序 → 折法", "Sequence → fold"));
  else rna(c, cut, 70);
}

function rna(c: Pen, cut: boolean, y: number) {
  c.save();
  c.translate(0, y);
  const left = "M102 0C146 -24 171 12 207 3L";
  ribbon(c, cut ? left + "224 1" : left + "283 -6Q323 -16 359 1T453 -3", red, 7);
  if (cut) {
    ribbon(c, "M290 -12Q333 -22 362 -5T453 -9", red, 7);
    arrow(c, 246, -21, 222, -15, ink, 2);
    arrow(c, 265, -21, 287, -28, ink, 2);
  }
  note(c, 62, 0, "RNA", red);
  c.restore();
}

function fasteners(c: Pen, mark: string) {
  const n = ["pairs", "seven", "six", "five", "three", "one", "total"].indexOf(mark);
  const used = n <= 1 ? 0 : n <= 3 ? 2 : n === 4 ? 4 : 6;
  const x = (i: number) => 54 + i * 59;
  ribbon(c, "M40 161Q255 172 480 161", green, 15);
  for (let i = 0; i < 8; i++) {
    line(c, `M${x(i)} 160v-24`, ink, 4);
    oil(c, x(i), 134, 22);
    dot(c, x(i), 134, 4, ink);
    if (i % 2 === 0 && i < used) line(c, `M${x(i)} 128q29 -47 59 0`, ink, 4);
  }
  if (n > 0 && n !== 2) {
    for (let j = used + 1; j < 8; j++) {
      const h = 41 + (j - used) * 16;
      line(c, `M${x(used)} 121Q${(x(used) + x(j)) / 2} ${121 - h} ${x(j)} 121`, blue, 2.4);
    }
    line(c, ellipse(x(used), 134, 17), red, 2.2);
    note(c, 260, 230, ["", "7", "", "7 × 5", "7 × 5 × 3", "7 × 5 × 3 × 1", "7 × 5 × 3 × 1 = 105"][n], ink, 31);
  }
}

function dial(c: Pen, x: number, y: number, r: number) {
  washShape(c, ellipse(x, y - r - 12, 12, 8), gold, x, y - r - 12, 12, 8);
  washShape(c, ellipse(x, y, r), gold, x, y, r, r);
  fill(c, ellipse(x, y, r - 8), C.paper);
  line(c, ellipse(x, y, r - 8), ink);
  for (let i = 0; i < 60; i++) {
    c.save();
    c.translate(x, y);
    c.rotate((i * Math.PI) / 30);
    line(c, `M0 ${11 - r}v${i % 5 ? 4 : 10}`, ink, i % 5 ? 1 : 2);
    c.restore();
  }
  line(c, `M${x - 27} ${y + 23}L${x} ${y}V${y - r + 26}`, ink, 3);
  dot(c, x, y, 5, red);
}

function stopwatch(c: Pen, mark: string) {
  const timed = mark !== "watch" && mark !== "cage";
  if (timed) dial(c, 391, 141, 84);
  const x = timed ? 149 : 260;
  const path: Point[] = Array.from({ length: 20 }, (_, i) => {
    if (mark === "watch") return [50 + i * 22, 145 + 33 * Math.sin(i * 0.6)];
    if (i === 5) return [x, 142];
    const a = (i - 5) * 0.5,
      r = 45 + Math.abs(i - 5) * 4;
    return [x + r * Math.cos(a), 142 + r * Math.sin(a)];
  });
  beads(c, path, mark === "watch" ? 24 : 28, 5);
  if (mark === "cage") note(c, x, 258, tr("色氨酸笼", "Tryptophan cage"));
  if (mark === "blink") note(c, 390, 253, "≈ 4 µs", ink, 28);
  if (mark === "slow") note(c, 360, 253, tr("几秒，甚至更久", "Seconds or longer"));
}

function joints(c: Pen, mark: string) {
  const depth = mark === "joints" ? 0 : mark === "first" ? 1 : mark === "second" ? 2 : 3;
  const tree = (x: number, y: number, k: number) => {
    if (k < depth)
      for (const a of [-1, 0, 1]) {
        const u = x + 107,
          v = y + (a * 81) / 3 ** k;
        line(c, `M${x} ${y}L${u} ${v}`, mix(blue, ink, 0.23), 4 - k);
        tree(u, v, k + 1);
      }
    if (k < 3) ball(c, x, y, 23 - k * 5);
    else dot(c, x, y, 3.4, blue);
  };
  if (!depth) {
    beads(
      c,
      [
        [105, 151],
        [195, 151],
        [285, 151],
      ],
      36,
    );
    for (const dy of [-70, 0, 70]) arrow(c, 306, 151, 408, 151 + dy, ink, 3);
    return;
  }
  tree(51, 150, 0);
  const count = ["first", "second", "third"].indexOf(mark);
  if (count >= 0) return note(c, 443, 150, ["3", "9", "27"][count], ink, 34);
  fill(c, "M122 85H503V216H122Z", wash(C.paper, 0.94));
  const value = mark === "ten" ? "3¹⁰ = 59,049" : "3¹⁰⁰";
  note(c, 310, mark === "ten" || mark === "hundred" ? 149 : 126, value, ink, 35);
  if (mark === "digits") note(c, 310, 177, tr("48 位数", "48 digits"), blue, 26);
  if (mark === "ages") note(c, 310, 177, tr("每秒试一万亿种", "10¹² trials per second"), blue, 23);
}

function water(c: Pen, mark: string) {
  const close = mark === "surface" || mark === "tails";
  const centres = mark === "water" ? [] : mark === "oil" ? [260] : close ? [208, 312] : [138, 382];
  const random = brushRandom(6821);
  const drops: Point[] = [];
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 10; i++) {
      const x = 45 + i * 47 + random() * 14,
        y = 33 + j * 45 + random() * 12;
      if (centres.some((u) => Math.hypot(x - u, y - 151) < 73)) continue;
      for (const [a, b] of drops)
        if (Math.hypot(x - a, y - b) < 58) {
          c.setLineDash([4, 4]);
          line(c, `M${x} ${y}L${a} ${b}`, wash(blue, 0.58), 1.7);
          c.setLineDash([]);
        }
      drops.push([x, y]);
      c.save();
      c.translate(x, y);
      c.rotate(random() * 6);
      dot(c, 0, 0, 9, blue);
      dot(c, -9, -7, 5, chalk);
      dot(c, 9, -7, 5, chalk);
      line(c, ellipse(-9, -7, 5), ink, 1);
      line(c, ellipse(9, -7, 5), ink, 1);
      c.restore();
    }
  if (mark === "tails") {
    ribbon(c, "M79 177C80 31 429 2 441 171", green, 17);
    line(c, "M203 64L208 120M317 54L312 120", ink, 6);
  }
  for (const x of centres) oil(c, x, 151, 116);
  if (close) line(c, "M260 128V174", ink, 3);
}

function valley(c: Pen, mark: string) {
  if (mark === "help" || mark === "loose") {
    if (mark === "help") {
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (0.83 + i * 0.135);
        alpha(c, 260 + 169 * Math.sin(a), 130 + 102 * Math.cos(a), 85);
      }
    }
    ribbon(c, "M93 93C177 54 110 188 197 161S205 79 251 85S364 165 283 181S249 116 322 111Q384 124 434 54", green, 13);
    return;
  }
  if (mark === "peak") {
    const hill = new Path2D("M25 241Q84 240 144 143Q174 110 195 134Q232 147 296 54Q334 14 365 74Q416 204 491 238Z");
    washShape(c, hill, green, 260, 146, 237, 102);
    c.save();
    c.clip(hill);
    for (let k = 0; k < 9; k++) line(c, `M${61 + k * 13} 242q56 -62 90 -54t100 -49t94 -15`, wash(ink, 0.32), 1.3);
    c.restore();
    for (const [x, y] of [
      [87, 176],
      [142, 131],
      [220, 108],
      [285, 51],
      [328, 24],
    ])
      polar(c, x, y, 23);
    arrow(c, 143, 81, 267, 37, ink, 2.5);
    return;
  }
  // The minor hollows interrupt the descending contours. The two marked
  // routes come down opposite slopes and finish on the same floor.
  const bowl = new Path2D("M39 79Q201 -23 481 79C428 168 332 271 259 270Q161 252 39 79Z");
  washShape(c, bowl, blue, 252, 147, 213, 119);
  c.save();
  c.clip(bowl);
  for (let i = 0; i < 18; i++) {
    const y = 50 + 10 * i;
    line(
      c,
      `M25 ${y}C80 ${y + 19} 131 ${y + 54} 178 ${y + 41}S222 ${y + 88} 288 ${y + 63}S391 ${y + 65} 489 ${y - 5}`,
      wash(ink, 0.37),
      1.3,
    );
  }
  c.restore();
  for (const [x, y] of [
    [131, 119],
    [339, 183],
    [193, 187],
    [386, 111],
  ]) {
    washShape(c, ellipse(x, y, 17, 7), C.machine, x, y, 17, 7);
    line(c, `M${x - 17} ${y + 5}q14 13 33 1`, C.paper);
  }
  if (mark === "pit") line(c, ellipse(131, 119, 32, 21), red, 2.5);
  if (["paths", "forces"].includes(mark)) {
    ribbon(c, "M85 75Q99 108 131 119T191 153T241 229", gold, 6);
    ribbon(c, "M424 73Q353 83 348 145T309 191T275 228", green, 6);
    arrow(c, 232, 211, 244, 230, ink, 2);
    arrow(c, 284, 211, 273, 230, ink, 2);
  }
  c.drawImage(normal, 214, 218, 92, 53);
  if (mark === "forces") {
    for (const [i, x] of [222, 295].entries()) {
      dot(c, x, 77, 19, C.paper);
      note(c, x, 76, i ? "−" : "+", blue, 30);
    }
    c.setLineDash([3, 4]);
    line(c, "M243 77h32", ink, 2);
    c.setLineDash([]);
  }
}

function peanut(c: Pen, mark: string) {
  const bowl = new Path2D("M44 142Q79 254 172 240Q260 236 278 142Z");
  washShape(c, bowl, blue, 162, 190, 116, 58);
  washShape(c, ellipse(161, 142, 117, 32), C.water, 161, 142, 117, 32);
  c.save();
  c.translate(161, 133);
  c.rotate(-0.23);
  const shell = new Path2D("M-82 -10C-64 -53 -35 -30 -10 -30S37 -51 65 -30C110 6 54 54 15 34S-53 63 -78 19Z");
  washShape(c, shell, gold, 0, 0, 82, 36);
  c.clip(shell);
  for (let i = -80; i < 90; i += 13) line(c, `M${i} -44q12 38 0 88`, wash(ink, 0.62), 1.5);
  for (let y = -28; y < 40; y += 11) line(c, `M-90 ${y}Q0 ${y * 0.35} 93 ${y}`, wash(ink, 0.57), 1.4);
  c.restore();
  if (mark === "peanut") {
    for (const [x, y] of [
      [314, 79],
      [404, 127],
      [330, 190],
      [444, 230],
    ]) {
      dot(c, x, y, 13, red);
      dot(c, x + 19, y - 8, 13, red);
      line(c, ellipse(x, y, 13), ink, 1);
    }
    note(c, 433, 71, "O₂");
    return;
  }
  for (let j = 0; j < 6; j++) oil(c, 325 + (j % 3) * 32, 74 + Math.floor(j / 3) * 28, 22);
  if (mark === "steps")
    for (let j = 0; j < 3; j++) {
      const x = 313 + 55 * j,
        y = 137 + j * 41;
      arrow(c, x - 12, y - 25, x + 10, y - 4);
      alpha(c, x + 17, y + 14, 56);
      oil(c, x + 13, y - 1, 18);
    }
}

function pass(c: Pen, mark: string) {
  if (mark === "strain" || mark === "stretch") {
    const apart = mark === "stretch";
    const x = apart ? 205 : 226,
      u = apart ? 303 : 280;
    line(c, `M84 140L${x} 140 M${u} 140L429 140`, ink, 6);
    if (apart) c.setLineDash([7, 7]);
    line(c, `M${x} 140H${u}`, ink, 7);
    c.setLineDash([]);
    ball(c, 84, 140, 55);
    oil(c, x, 140, 63);
    ball(c, u, 140, 63);
    oil(c, 429, 140, 55);
    if (apart) {
      arrow(c, 239, 198, 182, 198, red, 3);
      arrow(c, 273, 198, 330, 198, red, 3);
    }
    return;
  }
  const low = !["mountain", "ridge", "collisions"].includes(mark);
  const height = !low ? 49 : mark === "lower" || mark === "more" ? 92 : 135;
  const profile = (y: number) => new Path2D(`M54 184C166 184 167 ${y} 255 ${y}C346 ${y} 333 222 475 222`);
  const hill = profile(height);
  hill.lineTo(475, 243);
  hill.lineTo(54, 243);
  hill.closePath();
  washShape(c, hill, low ? blue : C.machine, 256, 157, 214, 98);
  if (low) {
    c.setLineDash([6, 6]);
    line(c, profile(49), ink, 2);
    c.setLineDash([]);
  }
  line(c, profile(height), low ? blue : ink, 4);
  arrow(c, 35, 237, 35, 29, ink, 2);
  note(c, 87, 26, tr("能量", "Energy"), ink, 18);
  note(c, 106, 267, tr("原料", "Starting material"), ink, 19);
  note(c, 431, 267, tr("产物", "Products"), ink, 19);
  oil(c, 76, 169, 29);
  oil(c, 448, 207, 29);
  if (mark === "ridge") {
    c.setLineDash([4, 5]);
    line(c, "M238 35h34", ink, 3);
    c.setLineDash([]);
    ball(c, 227, 35, 29);
    oil(c, 283, 35, 29);
  }
  if (mark === "catalyst") alpha(c, 254, 177, 115);
  if (mark === "more" || mark === "many") note(c, 255, 185, mark === "more" ? "× 10" : "× 100", ink, 34);
  if (mark === "reverse" || mark === "balance") arrow(c, 349, 109, 165, 109, blue, 3.5);
  if (mark === "balance") arrow(c, 165, 85, 349, 85, ink, 3.5);
}

function ring(c: Pen, mark: string) {
  const molecule = (x: number, y: number, scale: number, split: boolean) => {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    const hexagon = new Path2D("M-64 0L-32 -55H32L64 0L32 55H-32Z");
    washShape(c, hexagon, gold, 0, 0, 64, 55);
    for (let i = 0; i < 6; i++) oil(c, 64 * Math.cos((i * Math.PI) / 3), 64 * Math.sin((i * Math.PI) / 3), 24);
    const group = split ? 199 : 143;
    if (!split) line(c, "M77 0H143", ink, 7);
    else arrow(c, 103, 0, 151, 0, ink, 3);
    line(c, `M${group + 31} -38l-31 38 31 38`, ink, 5);
    ball(c, group, 0, 39);
    for (const side of [-1, 1]) {
      dot(c, group + 31, side * 38, 15, red);
      line(c, ellipse(group + 31, side * 38, 15), ink, 1.6);
    }
    c.restore();
  };
  if (mark === "batch" || mark === "half") {
    const half = mark === "half";
    for (let i = 0; i < 10; i++) molecule(40 + (i % 5) * 99, 89 + Math.floor(i / 5) * 112, 0.27, half && i >= 5);
    if (half) note(c, 260, 266, tr("一半", "Half"), ink);
    return;
  }
  molecule(177, 151, 1.09, mark === "split");
  note(c, mark === "split" ? 410 : 350, 239, "CO₂", red, 26);
  if (mark === "standin") note(c, 181, 51, tr("替身", "Stand-in"));
}

function clocks(c: Pen, mark: string) {
  if (mark === "heat") {
    for (const [i, x] of [100, 392].entries()) {
      const tube = new Path2D(`M${x - 12} 184v-115a12 12 0 0 1 24 0v115a27 27 0 1 1 -24 0Z`);
      washShape(c, tube, C.water, x, 152, 23, 91);
      const col = i ? blue : red;
      dot(c, x, 209, 19, col);
      line(c, `M${x} 200V${i ? 157 : 83}`, col, 9);
      for (let y = 78; y < 180; y += 11) line(c, `M${x + 12} ${y}h12`, ink);
      note(c, x, 261, i ? tr("室温", "Room temperature") : tr("高温", "Heat"), ink, 19);
    }
    arrow(c, 169, 143, 330, 143, ink, 3);
    return;
  }
  dial(c, 128, 153, 93);
  const answer = mark === "shorter" ? tr("650 万年", "6.5 million years") : tr("7,800 万年", "78 million years");
  const old = mark === "years" || mark === "factor";
  note(c, 359, 96, old ? "1995" : "2009", ink, 26);
  note(c, 359, 164, mark === "revised" ? "?" : mark === "factor" ? "≈ 10¹⁷ ×" : answer, blue, 26);
  if (mark !== "factor") note(c, 359, 218, tr("替身的半衰期", "Stand-in half-life"), ink, 20);
}

function disc(c: Pen, x: number, y: number, w: number, h: number, bent = false) {
  c.save();
  c.translate(x, y);
  c.scale(w / 86, h / 51);
  if (bent) {
    const sickle = new Path2D("M-87 18Q-14 -88 84 13Q15 -13 -24 17Q-51 35 -87 18Z");
    washShape(c, sickle, red, 0, 0, 86, 51);
    for (let i = 0; i < 5; i++) line(c, `M-67 ${14 + i}Q-5 ${i * 3 - 55} 57 0`, wash(ink, 0.5), 1.2);
  } else {
    washShape(c, ellipse(0, 0, 86, 51), red, 0, 0, 86, 51);
    bloom(c, 0, -4, 51, 23, C.paper, 0.85, 14);
    line(c, "M-47 -1C-31 -26 32 -27 47 -1M-38 3Q-12 -16 32 -5", mix(ink, red, 0.6), 1.4);
    line(c, "M-56 4Q3 47 61 3", wash(C.paper, 0.7), 2.8);
  }
  c.restore();
}

function vessel(c: Pen, mark: string) {
  if (["squeeze", "pain"].includes(mark)) {
    for (const s of [-1, 1]) {
      c.save();
      c.translate(0, 150);
      c.scale(1, s);
      const wall = new Path2D("M19 86C153 88 166 34 243 34S347 88 500 83L500 116Q386 126 336 96Q240 46 157 97Q69 122 19 115Z");
      washShape(c, wall, C.machine, 260, 82, 240, 43);
      for (const [x, y] of [
        [68, 97],
        [158, 77],
        [237, 52],
        [323, 70],
        [430, 96],
      ]) {
        washShape(c, ellipse(x, y, 17, 6), blue, x, y, 17, 6);
      }
      c.restore();
    }
    disc(c, 84, 149, 57, 40);
    if (mark === "squeeze") {
      disc(c, 252, 149, 77, 25);
      disc(c, 415, 149, 60, 39);
      arrow(c, 331, 136, 366, 136, ink, 2.6);
    } else {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(143 + i * 32, 160 - 8 * i);
        c.rotate((i - 1) * 0.93);
        disc(c, 0, 0, 52, 40, true);
        c.restore();
      }
      note(c, 398, 147, tr("缺氧", "Low oxygen"), red);
    }
    return;
  }
  if (["capillary", "cargo"].includes(mark)) {
    disc(c, 260, 150, 181, 103);
    if (mark === "cargo") {
      for (let j = -3; j <= 3; j++)
        for (let i = -6; i <= 6; i++) {
          if (i * i + 3 * j * j > 42) continue;
          alpha(c, 253 + i * 22, 147 + j * 20, 22);
          beta(c, 260 + i * 22, 153 + j * 20, 19);
        }
    }
    return;
  }
  for (const [i, [x, y]] of [
    [204, 98],
    [316, 200],
    [204, 200],
    [316, 98],
  ].entries()) {
    (i < 2 ? alpha : beta)(c, x, y, 148);
    note(c, x, y, i < 2 ? "α" : "β", C.paper, 26);
    if (mark === "air") {
      for (const dx of [-7, 7]) {
        dot(c, x + dx, y + 25, 8, blue);
        line(c, ellipse(x + dx, y + 25, 8), C.paper, 1.8);
      }
    }
  }
  if (mark === "beta") {
    line(c, ellipse(316, 98, 29), C.paper, 3);
    arrow(c, 436, 61, 348, 89, ink, 2.6);
    note(c, 442, 40, tr("贝塔链", "Beta chain"), ink, 19);
  }
}

function patch(c: Pen, mark: string) {
  if (mark === "meet") {
    for (const x of [173, 347]) {
      alpha(c, x - 29, 115, 121);
      beta(c, x + 32, 113, 123);
      beta(c, x - 37, 184, 132);
      alpha(c, x + 33, 185, 122);
    }
    oil(c, 255, 147, 36);
    line(c, ellipse(260, 147, 30), ink, 2.1);
    line(c, "M260 177V232", ink);
    note(c, 260, 255, tr("油性接触", "An oily contact"));
    return;
  }
  const changed = mark === "valine";
  for (const [row, y] of [86, 215].entries()) {
    if (row && !changed) break;
    const x = 66;
    beads(
      c,
      Array.from({ length: 8 }, (_, i) => [x + 54 * i, y]),
      40,
      row ? 5 : -1,
    );
    if (!row) {
      polar(c, x + 270, y, 42);
      note(c, x + 270, y, "−", ink, 23);
    }
    line(c, ellipse(x + 270, y, 28), row ? red : blue, 2.5);
    note(c, 336, y + 48, row ? tr("缬氨酸", "Valine") : tr("谷氨酸", "Glutamate"));
    if (!row) for (let i = 0; i < 8; i++) note(c, x + 54 * i, 41, String(i + 1), i === 5 ? red : ink, 19);
  }
}

function copies(c: Pen, mark: string) {
  if (mark === "folds") {
    // The sequence stays the same. Only the fold passes from copy to copy.
    for (let i = 0; i < 3; i++) {
      const x = 102 + i * 158;
      c.drawImage(normal, x - 62, 37, 124, 72);
      c.drawImage(flat, x - 65, 154, 130, 75);
      arrow(c, x, 119, x, 149, ink, 2);
      if (i < 2) arrow(c, x + 57, 193, x + 99, 193, blue, 3);
    }
    note(c, 260, 253, tr("相同的氨基酸顺序", "The same amino acid sequence"));
    return;
  }
  helix(c, 63, 58, 394, 21, blue);
  for (let i = 0; i < 3; i++) {
    const x = 112 + 148 * i;
    arrow(c, x, 98, x, 133, ink, 2);
    c.drawImage(mark === "odd" && i === 2 ? flat : normal, x - 65, 147, 130, 75);
    for (let j = 0; j < 8; j++) (j === 2 || j === 6 ? oil : ball)(c, x - 49 + 14 * j, 243, 14);
  }
}

function sheep(c: Pen, mark: string) {
  if (mark === "brain") {
    const brain = new Path2D(
      "M101 185C51 169 67 99 108 93Q124 35 196 49Q249 12 322 55Q389 48 417 109C471 151 416 223 343 214Q328 232 334 266L302 268L271 208Q212 242 184 210Q119 232 101 185Z",
    );
    washShape(c, brain, red, 260, 151, 185, 110);
    c.save();
    c.clip(brain);
    for (let i = 0; i < 10; i++) {
      const d = `M${87 + i * 35} 22q-38 60 3 89t-4 69q-22 23 13 68`;
      line(c, d, ink, 7);
      line(c, d, mix(red, C.paper, 0.51), 4);
    }
    c.restore();
    for (let i = 0; i < 4; i++) c.drawImage(flat, 217, 94 + i * 14, 105, 58);
    return;
  }
  for (const x of [117, 156, 240, 268]) {
    ribbon(c, `M${x} 181l-5 39 4 26`, C.machine, 12);
    line(c, `M${x - 1} 249h10`, ink, 7);
  }
  const wool = new Path2D(
    "M65 123Q43 98 75 81Q79 47 119 61Q148 31 172 51Q210 29 230 57Q277 38 290 86Q326 115 293 142Q308 180 263 182Q240 213 204 199Q161 216 137 197Q102 208 80 177Q38 169 65 123Z",
  );
  washShape(c, wool, C.dead, 182, 131, 126, 86);
  c.save();
  c.clip(wool);
  const rand = brushRandom(91);
  for (let i = 0; i < 155; i++)
    line(c, `M${48 + rand() * 254} ${44 + rand() * 170}q-11 -13 4 -16t8 11q-3 6 -9 0`, wash(ink, 0.38), 1);
  c.restore();
  for (const s of [-1, 1]) {
    c.save();
    c.translate(298, 78);
    c.scale(s, 1);
    washShape(c, new Path2D("M13 0Q55 -18 64 -1Q41 16 18 9Z"), C.machine, 37, 1, 25, 15);
    c.restore();
  }
  washShape(c, new Path2D("M261 87Q269 48 315 69Q344 83 327 137Q317 162 293 148Q265 135 261 87Z"), C.machine, 301, 108, 40, 48);
  for (const x of [285, 317]) dot(c, x, 94, 4, ink);
  line(c, "M299 130l9 5 7 -6M308 135v7", ink, 2);
  if (mark === "prion") for (let i = 0; i < 4; i++) c.drawImage(flat, 368, 97 + i * 16, 116, 65);
}

function papers(c: Pen, mark: string) {
  if (mark === "tree") {
    helix(c, 181, 48, 158, 17, blue);
    line(c, "M260 71V97H96V139M260 97H424V139M96 139H55V183M96 139H171V183M424 139H349V183M424 139H465V183", ink, 3);
    for (const x of [55, 171, 349, 465]) {
      c.drawImage(normal, x - 47, 187, 94, 54);
      oil(c, x, 251, 15);
    }
    return;
  }
  if (mark === "strip") {
    note(c, 260, 124, "M  A  F  T  K  L  S  V", ink, 31);
    note(c, 260, 195, "?", blue, 42);
    return;
  }
  const variants = ["MAFTKLSV", "MVFTKLSA", "MAFSRLSV", "MVFSRLSA", "MAFTKLSV", "MVFTKISA"];
  const aligned = ["columns", "linked", "structure"].includes(mark);
  for (const side of [0, 1]) {
    if (!side && mark === "structure") {
      c.save();
      c.translate(8, 64);
      c.scale(0.5, 0.5);
      enzyme(c, "structure");
      c.restore();
      note(c, 137, 278, tr("实测结构示意", "Measured fold (sketch)"), ink, 18);
      continue;
    }
    const x = side ? 382 : 137;
    c.save();
    c.translate(x, 146);
    if (!aligned) c.rotate(side ? 0.046 : -0.054);
    for (let i = side ? 4 : 9; i >= 0; i--) {
      const sheet = new Path2D();
      sheet.rect(-104 - i * 1.1, -103 + i * 3, 208, 185);
      fill(c, sheet, i ? mix(C.paper, C.dead, 0.22) : C.paper);
      line(c, sheet, ink, i ? 1 : 2);
    }
    if (mark !== "desk" && (!side || mark !== "same")) {
      for (const [j, seq] of variants.entries()) {
        for (let k = 0; k < 8; k++) {
          const px = -83 + 23.6 * k,
            py = -80 + j * 28;
          const letter = side ? seq[k] : variants[0][k];
          if ((mark === "linked" || mark === "structure") && (k === 1 || k === 7)) fill(c, ellipse(px, py, 11, 13), wash(blue, 0.19));
          note(c, px, py, letter, letter !== variants[0][k] ? red : ink, 18);
        }
      }
    }
    c.restore();
    if (mark !== "desk" && (!side || mark !== "same"))
      note(c, x, 278, side ? tr("几千行", "A few thousand") : tr("一万行", "10,000 copies"), ink, 19);
  }
}

function fit(c: Pen, mark: string) {
  if (mark === "unknown") {
    beads(
      c,
      Array.from({ length: 8 }, (_, i) => [61 + 57 * i, 160]),
      41,
    );
    for (let i = 0; i < 8; i++) note(c, 61 + 57 * i, 112, String(i + 1), ink, 20);
    note(c, 260, 221, "?  ↔  ?", blue, 25);
    return;
  }
  for (const [i, y] of [84, 215].entries()) {
    for (const s of [-1, 1]) {
      c.save();
      c.translate(260 + s * (i ? 9 : 0), y);
      c.scale(s, 1);
      const lobe = new Path2D(`M22 -43Q85 -69 154 -30Q192 8 148 35Q74 58 22 43C30 18 ${i ? 90 : -84} 1 22 -43Z`);
      washShape(c, lobe, s < 0 ? C.machine : blue, 86, 0, 87, 49);
      c.restore();
    }
    if (!i) line(c, "M246 63l28 28M274 63l-28 28", red, 4);
    else arrow(c, 243, y, 276, y, ink, 2);
  }
}

function book(c: Pen, mark: string) {
  const liver = mark === "liver",
    nerve = mark === "nerve" || mark === "ending";
  if (mark === "choice") {
    const cover = new Path2D("M65 49L208 35L225 213L81 229Q58 229 58 210L43 73Q42 52 65 49Z");
    washShape(c, cover, green, 135, 131, 91, 92);
    line(c, "M66 50L81 228M74 49L89 227", ink, 2);
    line(c, "M90 76L189 66L198 164L100 174Z", C.paper, 2);
    note(c, 145, 120, "?", C.paper, 45);
    const torn = new Path2D(
      "M313 40L456 63L431 224L289 200L303 186L296 174L308 162L300 151L310 136L301 122L318 112L306 98L318 78L308 67Z",
    );
    washShape(c, torn, C.dead, 378, 123, 80, 92);
    for (let i = 0; i < 10; i++) line(c, `M${337 - i * 2} ${70 + i * 12}l87 14`, wash(ink, 0.65), 2);
    line(c, "M287 37l-22 150 13 -12 -5 -14 10 -10 -6 -9 8 -11 -5 -15 13 -10 -9 -14 11 -15 -8 -14Z", ink, 2);
    note(c, 134, 264, tr("合着？", "Still closed?"));
    note(c, 376, 264, tr("撕掉了？", "Torn out?"));
    return;
  }
  c.save();
  if (liver || nerve) {
    c.translate(-16, 41);
    c.scale(0.69, 0.69);
  }
  for (const s of [-1, 1]) {
    c.save();
    c.translate(260, 154);
    c.scale(s, 1);
    const page = new Path2D("M0 -88Q70 -127 195 -95V91Q73 61 0 102Z");
    for (let i = 3; i >= 0; i--) {
      c.save();
      c.translate(i * 3, i * 4);
      fill(c, page, i ? chalk : C.paper);
      line(c, page, ink, 1.7);
      c.restore();
    }
    for (let j = 0; j < 12; j++) {
      const y = -71 + 12 * j;
      if (s > 0 && j === 4 && liver) line(c, `M20 ${y}Q89 ${y - 25} 175 ${y - 9}`, wash(gold, 0.62), 12);
      line(c, `M20 ${y}Q89 ${y - 25} 175 ${y - 9}`, wash(ink, 0.47), 1.8);
    }
    c.restore();
  }
  c.restore();
  if (liver) {
    washShape(c, new Path2D("M341 114L391 71L460 82L494 144L453 211L367 201Z"), green, 417, 143, 77, 71);
    washShape(c, ellipse(399, 137, 26), C.machine, 399, 137, 26, 26);
    for (const x of [380, 415, 450]) alpha(c, x, 237, 32);
    note(c, 412, 270, tr("白蛋白", "Albumin"));
  }
  if (nerve) {
    const paths = [
      "M380 94l-28 -29 7 -28M352 65l-28 -3",
      "M383 103l39 -55 27 -10M410 69l-6 -38",
      "M374 103l-28 26 -15 45M346 129l-29 4",
      "M387 119Q426 148 421 201L450 263M422 200l-11 60M428 163l51 8",
    ];
    for (const path of paths) ribbon(c, path, blue, 8);
    washShape(c, ellipse(382, 100, 30, 28), blue, 382, 100, 30, 28);
    dot(c, 382, 100, 12, ink);
    for (const y of [150, 189, 224]) oil(c, 421, y, 14);
  }
}
