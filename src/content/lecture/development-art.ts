import { tr } from "../../i18n";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { cellStamp } from "../../sims/cell-stamp";
import { protein } from "../../sims/molecular-art";
import { ellipse, note, washShape } from "./plate";
import { ants, bird, fly, newts, paddle, palm, paw, twins, zebra } from "./development-animals";

const { ink, paper, energy: gold, membrane: blue, selfish: red, ok, machine } = C;
const navy = mix(ink, blue, 0.44),
  brown = mix(ink, gold, 0.58),
  pale = mix(paper, gold, 0.38);
const cell = cellStamp(mix(machine, paper, 0.47)),
  nucleus = cellStamp(blue);
const messenger = protein(blue),
  partner = protein(ok),
  other = protein(red);

export function developmentDrawing(name: string, mark: string) {
  const canvas = plate(520, 296, (c) => {
    const field = ellipse(260, 147, 251, 143);
    c.save();
    c.clip(field);
    bloom(c, 173, 138, 179, 123, blue, 0.11, 16);
    bloom(c, 349, 174, 143, 107, gold, 0.11, 71);
    grain(c, field, 0.22);
    c.restore();
    const plates: Record<string, (c: Pen, mark: string) => void> = {
      ants,
      bird,
      newts,
      paddle,
      palm,
      paw,
      twins,
      zebra,
      haltere: fly,
      receptor,
      notebook,
      neighbours,
      egg,
      flag,
      sand,
      ripples,
      arms,
      reef,
      pigment,
      segments,
      tree,
      eye,
      grip,
      eyes,
      worm,
      nervepair,
      inherit,
      divide,
      capillary,
    };
    plates[name](c, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function ring(c: Pen, x: number, y: number, w: number, h = w) {
  line(c, ellipse(x, y, w, h), paper, 6);
  line(c, ellipse(x, y, w, h), red, 2.8);
}

function receptor(c: Pen, mark: string) {
  const paired = ["partners", "fates"].includes(mark);
  const bound = !["receiver", "span", "receptors"].includes(mark);
  const tagged = bound && mark !== "bind";
  const inside = tagged && mark !== "tag";
  for (let i = 0; i < 38; i++) {
    const x = 38 + i * 12;
    line(c, `M${x - 2} 88l3 9 -3 11m5 0l3 -9 -3 -11`, brown, 1.3);
    for (const y of [86, 110]) dot(c, x, y, 5.6, blue);
  }
  note(c, 83, 56, "BMP", ink);
  for (const x of paired ? [150, 370] : [260]) {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(x + side * (bound ? 17 : 51), 95);
      c.scale(side, 1);
      const part = new Path2D("M-9 -32Q12 -31 0 -51C35 -52 28 -21 9 -21L9 26Q22 33 17 50L-7 47Q-15 33 -5 22Z");
      washShape(c, part, ok, 3, 0, 26, 52);
      c.restore();
    }
    dot(c, x, bound ? 48 : 25, 16, ink);
    dot(c, x - 5, bound ? 43 : 20, 4, machine);
    const ny = 224;
    washShape(c, ellipse(x, ny, paired ? 94 : 120, 46), mix(blue, paper, 0.68), x, ny, 108, 46);
    line(c, `M${x - 76} 244q17 -14 34 0t34 0t34 0t34 0t22 -2`, navy, 2.5);
    if (tagged) {
      const y = inside ? 215 : 154;
      messenger(c, x - 17, y, 44);
      dot(c, x - 33, y - 11, 10, gold);
      note(c, x - 33, y - 11, "P", ink, 14);
    }
    if (paired) {
      (x === 150 ? partner : other)(c, x + 19, 214, 41);
      if (mark === "fates") {
        line(c, `M${x - 24} 244h48`, x === 150 ? ok : red, 6);
        note(c, x, 280, x === 150 ? tr("皮肤", "Skin") : tr("凋亡", "Apoptosis"), ink, 20);
      }
    }
  }
  if (!paired) note(c, 439, 228, tr("细胞核", "Nucleus"), navy, 19);
  if (mark === "span" || mark === "receptors") ring(c, 210, 97, 32, 64);
  if (mark === "inside") arrow(c, 296, 145, 286, 194, brown, 3);
}

function notebook(c: Pen, mark: string) {
  const count = ["numbers", "trials", "alive", "axes", "paper"].indexOf(mark);
  const sheet = new Path2D("M201 24L449 38L437 273L180 252Z");
  washShape(c, sheet, mix(gold, paper, 0.8), 315, 151, 137, 129);
  for (let i = 0; i < 10; i++) line(c, `M207 ${57 + i * 20}l218 14`, wash(machine, 0.42), 1);
  washShape(c, ellipse(106, 166, 49), pale, 106, 166, 49, 49);
  line(c, "M69 149Q79 125 106 125M71 155Q89 132 109 133", ink, 2);
  washShape(c, new Path2D("M18 38L31 32L88 136Z"), machine, 53, 84, 30, 54);
  line(c, "M37 261Q166 206 118 132", ink, 1.8);
  if (count >= 0) {
    const labels = [tr("移植", "Grafts"), tr("存活", "Survivors"), tr("中轴迹象", "Signs of axis"), tr("详述", "Described")];
    for (let i = 0; i < count; i++) {
      note(c, 279, 72 + 48 * i, labels[i], ink, 19);
      note(c, 383, 76 + 48 * i, String([259, 73, 28, 6][i]), i === count - 1 ? red : navy, 26);
    }
  } else {
    note(c, 318, 86, "1924", navy, 31);
    note(c, 318, 141, "Hilde Mangold");
    note(c, 318, 178, "Hans Spemann");
    if (mark === "prize") note(c, 318, 225, "1935", brown, 24);
  }
}

function neighbours(c: Pen, mark: string) {
  const rand = brushRandom(31);
  for (let j = -1; j <= 1; j++)
    for (let i = -2; i <= 2; i++) {
      const x = 260 + 82 * i + j * 22,
        y = 146 + j * 76;
      c.drawImage(i || j ? cell : nucleus, x - 37, y - 37, 74, 74);
    }
  for (let i = 0; i < 10; i++) dot(c, 210 + rand() * 13, 120 + rand() * 52, 3.3, ink);
  if (mark !== "local") for (let i = 0; i < 15; i++) dot(c, 297 + rand() * 11, 120 + rand() * 50, 3.4, red);
  if (mark === "here") ring(c, 260, 146, 41);
}

// The horizontal scale stays fixed when the fold moves. The model's two
// curves have one cutoff. The measured fold has its own, separate marker.
function egg(c: Pen, mark: string) {
  const rand = brushRandom(71);
  const shell = new Path2D("M46 178C51 118 169 99 291 109C389 114 475 140 474 181C471 234 328 249 195 239Q48 232 46 178Z");
  washShape(c, shell, pale, 260, 169, 216, 78);
  const plain = ["flyegg", "regions", "nuclei"].includes(mark);
  const fold = ["crease", "third", "shift", "difference"].includes(mark);
  const graph = !plain && !fold && !["slope", "made", "spread"].includes(mark);
  c.save();
  c.clip(shell);
  if (mark !== "flyegg" && mark !== "regions") {
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 33; i++) {
        const x = 54 + 13 * i + rand() * 4,
          y = 117 + j * 22 + rand() * 4;
        dot(c, x, y, 4, machine);
        dot(c, x + 1, y, 2.4, navy);
      }
  }
  if (!plain && !fold) {
    for (let i = 0; i < 720 && mark !== "slope"; i++) {
      const x = 51 - (mark === "made" ? 12 : 99) * Math.log(rand());
      dot(c, x, 106 + rand() * 133, 2.65, blue);
    }
    for (let j = 0; j < 5; j++) line(c, `M65 ${143 + j * 15}q6 -8 11 0t11 0t11 0`, red, 2);
  }
  if (fold) {
    const x = ["crease", "third"].includes(mark) ? 189 : 247;
    if (x === 247) {
      c.setLineDash([5, 6]);
      line(c, "M189 103v145", machine, 2.5);
      c.setLineDash([]);
    }
    line(c, `M${x} 100q32 70 0 146`, brown, 10);
    line(c, `M${x} 100q26 70 0 146`, ink, 3);
  }
  c.restore();
  if (mark === "regions") {
    for (const [i, x] of [117, 226, 366].entries()) {
      note(c, x, 60, [tr("头", "Head"), tr("胸", "Thorax"), tr("腹", "Abdomen")][i]);
      arrow(c, x, 79, x, 153, navy, 2);
    }
  }
  if (mark === "slope" || mark === "made" || mark === "spread") {
    note(c, 152, 57, "bicoid RNA", red);
    arrow(c, 111, 76, 80, 137, red, 2);
  }
  if (fold) {
    const changed = mark === "shift" || mark === "difference";
    const x = changed ? 247 : 189;
    arrow(c, x, 57, x, 101, red, 2.8);
    note(c, x, 36, changed ? "< ½" : "≈ ⅓", red, 24);
  }
  if (graph) {
    const combined = ["overlap", "positions", "combos"].includes(mark);
    const curve = (scale: number, color: string) => {
      const path = new Path2D();
      for (let i = 0; i <= 428; i++) path.lineTo(46 + i, 99 - 46 * scale * Math.exp(-i / 103));
      line(c, path, color, 3.4);
    };
    line(c, "M46 7V99H474", ink, 1.4);
    curve(1, blue);
    if (mark === "cutoff" || mark === "high") {
      c.setLineDash([6, 4]);
      line(c, "M46 87.5H474", ink, 2);
      c.setLineDash([]);
      dot(c, 189, 87.5, 5, blue);
      arrow(c, 189, 94, 189, 144, blue, 2);
      if (mark === "high") {
        curve(2, red);
        dot(c, 260, 87.5, 5, red);
        arrow(c, 260, 94, 260, 144, red, 2);
      }
    }
    if (combined) {
      line(c, "M46 97C172 95 225 26 265 26S364 99 474 97", ok, 3);
      line(c, "M46 97Q393 98 474 19", red, 3);
      if (mark !== "overlap")
        for (const x of [148, 358]) {
          line(c, `M${x} 20V170`, ink, 1.9);
          if (mark === "combos")
            for (let i = 0; i < 4; i++) {
              c.fillStyle = [blue, ok, red, brown][i];
              c.globalAlpha = (x === 148 ? i < 2 : i >= 2) ? 1 : 0.17;
              c.fillRect(x - 42 + i * 22, 174, 19, 30);
              c.globalAlpha = 1;
            }
        }
    }
    if (["ruler", "nearby", "pool", "pooling"].includes(mark))
      ring(c, 260, 188, mark === "pooling" ? 43 : mark === "nearby" ? 17 : 10, 15);
  }
  line(c, "M46 251v12m0 -6H474m0 -6v12", ink, 1.7);
  note(c, 260, 279, "0.5 mm", navy, 20);
}

function flag(c: Pen, mark: string) {
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(i * 130, 0);
    const stripe = new Path2D("M65 58Q130 28 195 58V242Q130 212 65 242Z");
    if (i === 1) {
      c.translate(0, 300);
      c.scale(1, -1);
    }
    washShape(c, stripe, [blue, paper, red][i], 130, 145, 68, 120);
    if (mark === "colours") for (let j = 0; j < 4; j++) line(c, `M${81 + j * 32} 74v142`, wash(ink, 0.43), 1);
    c.restore();
  }
  line(c, "M64 31V276", brown, 6);
  dot(c, 64, 26, 9, gold);
}

function sand(c: Pen, mark: string) {
  const crystal = new Path2D("M70 94L118 67L180 80L209 141L174 211L99 227L49 186Z");
  washShape(c, crystal, gold, 127, 148, 87, 81);
  line(c, "M70 94L142 119L180 80M142 119L163 172L99 227M162 171L209 141M49 186L109 168L142 119", brown, 1.6);
  if (mark === "grain") return;
  const disc = ellipse(360, 145, 96, 85);
  washShape(c, disc, pale, 360, 145, 96, 85);
  c.save();
  c.clip(disc);
  for (let i = 0; i < 180; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * 7.1;
    c.drawImage(cell, 354 + r * Math.cos(a), 139 + 0.88 * r * Math.sin(a), 13, 13);
  }
  line(c, "M359 216Q365 171 359 137", red, 6);
  c.restore();
  note(c, 360, 259, "0.2–0.5 mm", navy);
}

function ripples(c: Pen, mark: string) {
  const rand = brushRandom(1952);
  const many = mark === "many",
    big = !["turing", "tiny"].includes(mark);
  const rows = many ? 16 : 6;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < 39; i++) {
      const x = 32 + i * 12,
        y = (many ? 52 : 101) + j * 12;
      const level = 0.43 + rand() * 0.12 + (big ? 0.43 : 0) * Math.sin(i * 0.69 + Math.sin(j * 0.56));
      dot(c, x, y, 5.5, mix(paper, blue, level));
    }
  if (!many)
    for (let i = 0; i < 2; i++) {
      const curve = new Path2D();
      for (let j = 0; j <= 152; j++) {
        const y = (i ? 211 : 62) + (i ? 1 : -1) * (big ? 28 : 3) * Math.sin(j * 0.1725);
        curve.lineTo(32 + j * 3, y);
      }
      if (!i || mark === "pair") line(c, curve, i ? brown : blue, 3.5);
    }
  if (mark === "pair") {
    note(c, 137, 266, tr("激活者", "Activator"), navy);
    note(c, 375, 266, tr("原料", "Supply"), brown);
  }
}

function arms(c: Pen, mark: string) {
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(66 + 77 * i, 148 + Math.sin(i * 2) * 5);
    const shoulder = i === 5 ? "Q37 -29 32 0" : "Q47 -32 69 -40L71 -24L31 -10";
    const coat = new Path2D("M-22 86L-30 -18Q-26 -38 0 -37L23 -34" + shoulder + "L27 86Z");
    washShape(c, coat, i % 2 ? machine : blue, 7, 30, 54, 70);
    washShape(c, ellipse(0, -60, 19, 25), pale, 0, -60, 19, 25);
    fill(c, "M-18 -56Q-27 -85 -5 -87Q23 -91 19 -57L10 -68L-11 -65Z", ink);
    dot(c, -8, -60, 1.6, ink);
    dot(c, 6, -60, 1.6, ink);
    line(c, "M0 -59l-3 6 3 1M-5 -47q5 2 9 -1", brown, 1);
    line(c, "M-12 -37L1 -17L11 -38M1 -17V73M-16 8L-13 80", navy, 1.5);
    c.restore();
  }
  for (let i = 0; i < 5; i++) washShape(c, ellipse(130 + i * 77, 112, 12, 6), gold, 130 + i * 77, 112, 12, 6);
  if (mark === "neighbour") ring(c, 248, 111, 63, 25);
}

function reef(c: Pen, mark: string) {
  const stopped = mark === "stopped";
  for (let i = 0; i < 2; i++) {
    const w = i ? 392 : 196,
      x = 260 - w / 2,
      y = i ? 163 : 30;
    const shape = new Path2D();
    shape.roundRect(x, y, w, 101, 19);
    washShape(c, shape, navy, 260, y + 50, w * 0.55, 66);
    c.save();
    c.clip(shape);
    for (let j = 0; j <= 4; j++) {
      if ((!i || stopped) && j % 2) continue;
      const a = x + 15 + ((w - 30) * j) / 4;
      line(c, `M${a} ${y - 4}q13 47 0 110`, paper, 10);
      if (mark === "branch" && i && j === 2) line(c, `M${a + 6} ${y + 45}q24 20 34 64`, paper, 9);
    }
    c.restore();
  }
  if (mark === "insert") for (const x of [175, 356]) arrow(c, x, 139, x, 178, gold, 3);
}

function pigment(c: Pen, mark: string) {
  if (mark === "distance" || mark === "living") {
    const band = new Path2D();
    band.roundRect(42, 67, 436, 175, 34);
    washShape(c, band, navy, 260, 156, 238, 103);
    c.save();
    c.clip(band);
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 23; i++) line(c, `M${36 + 21 * i + (j % 2) * 10} ${64 + j * 19}q11 19 22 0`, wash(paper, 0.55), 1);
    for (const x of [90, 201, 312, 423]) line(c, `M${x} 60q23 90 0 189`, paper, 14);
    c.restore();
    if (mark === "distance") {
      line(c, "M201 54v-9h111v9", ink, 2);
      note(c, 256, 24, "≈ 5 mm");
    }
    return;
  }
  const rand = brushRandom(13);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 6; i++) {
      const x = 60 + 78 * i + rand() * 12,
        y = 61 + j * 86 + rand() * 16;
      const color = j === 1 ? brown : navy;
      for (let k = 0; k < 10; k++) {
        c.save();
        c.translate(x, y);
        c.rotate(k * 0.628 + rand() * 0.25);
        line(c, `M0 0q10 -6 ${26 + rand() * 18} 3M17 0l8 -11`, color, 2.2);
        c.restore();
      }
      washShape(c, ellipse(x, y, 19, 15), color, x, y, 19, 15);
    }
  if (mark === "reach") {
    line(c, "M143 64Q196 134 292 97T377 150", paper, 9);
    line(c, "M143 64Q196 134 292 97T377 150", navy, 4);
    ring(c, 377, 149, 22);
  }
}

function segments(c: Pen, mark: string) {
  const active = mark !== "segments";
  const inks = [navy, blue, blue, ok, gold, gold, gold, red, red, red];
  for (let i = 9; i >= 0; i--) {
    const x = 78 + i * 40,
      y = 139 + Math.sin(i * 0.64) * 12;
    const h = 53 - Math.abs(i - 4) * 4;
    washShape(c, ellipse(x, y, 30, h), active ? inks[i] : pale, x, y, 30, h);
    line(c, `M${x} ${y - h + 8}q-31 ${h - 3} 0 ${2 * h - 16}`, wash(ink, 0.46), 1.1);
    if (active) {
      c.fillStyle = inks[i];
      c.fillRect(x - 16, 235, 32, 14);
      line(c, `M${x} ${y + h + 3}V230`, machine, 1);
    }
  }
  dot(c, 64, 135, 7, ink);
  dot(c, 62, 132, 2, paper);
  line(c, "M66 106Q35 57 21 91M74 104Q53 56 39 66", ink, 2);
  if (mark === "build") {
    washShape(c, new Path2D("M156 135C179 40 334 8 309 65Q294 96 156 135Z"), mix(blue, paper, 0.65), 239, 82, 88, 51);
    line(c, "M157 134L294 57M157 134Q209 68 276 45M157 134Q265 92 301 80", navy, 1.3);
  }
}

function tree(c: Pen, mark: string) {
  const palette = [blue, blue, ok, ok, gold, gold, gold, brown, red, red, red, red, red];
  const human = [
    [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13],
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 13],
    [4, 5, 6, 8, 9, 10, 11, 12, 13],
    [1, 3, 4, 8, 9, 10, 11, 12, 13],
  ];
  const cluster = (positions: number[], x: number, y: number) => {
    line(c, `M${x - 5} ${y}h191`, ink, 1.8);
    for (const n of positions) {
      c.fillStyle = palette[n - 1];
      c.fillRect(x + (n - 1) * 14, y - 6, 11, 12);
    }
  };
  for (let i = 0; i < 4; i++) cluster(human[i], 65, 65 + i * 22);
  note(c, 154, 31, tr("人", "Human"));
  if (mark === "human") {
    note(c, 349, 98, "39", navy, 48);
    return;
  }
  note(c, 402, 31, tr("果蝇", "Fly"));
  // The fly has a gap between the Antennapedia and bithorax complexes.
  cluster([1, 2, 3, 4, 5, 9, 10, 11], 309, 96);
  line(c, "M154 145Q158 198 258 218Q405 171 405 122M258 218V266", brown, 4);
  note(c, 262, 202, "?", ink, 25);
  if (mark === "related") arrow(c, 247, 95, 296, 95, red, 2.8);
}

function eye(c: Pen, mark: string) {
  const result = ["facets", "compound", "squid"].includes(mark);
  if (!result) {
    const head = new Path2D("M55 191Q73 160 95 135Q121 71 186 96Q238 112 244 205Q144 250 55 191Z");
    washShape(c, head, machine, 153, 161, 104, 73);
    washShape(c, ellipse(185, 93, 36, 40), machine, 185, 93, 36, 40);
    washShape(c, ellipse(184, 94, 24, 28), mix(red, paper, 0.66), 184, 94, 24, 28);
    dot(c, 127, 148, 14, ink);
    dot(c, 124, 143, 5, paper);
    dot(c, 55, 190, 7, red);
    line(c, "M85 180L26 158M85 185L18 185M85 190L23 213M69 199L90 202", ink, 1.5);
    note(c, 137, 257, tr("小鼠", "Mouse"));
    if (mark !== "leg") {
      note(c, 361, 152, "Pax6", navy, 39);
      return;
    }
    arrow(c, 222, 137, 314, 137, red, 3);
    note(c, 264, 110, "Pax6", navy);
  }
  c.save();
  c.translate(result ? 38 : 302, 0);
  for (const [x, y, angle, len, r] of [
    [51, 100, -0.8, 78, 16],
    [106, 125, 1.27, 145, 13],
    [154, 202, 0.38, 65, 8],
    [191, 221, 0.94, 27, 5],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    washShape(c, ellipse(0, 0, len * 0.53, r), gold, 0, 0, len * 0.53, r);
    for (let j = 0; j < 7; j++) line(c, `M${((j - 3) * len) / 9} ${r * 0.79}l-5 10`, ink, 1);
    c.restore();
  }
  if (result) {
    washShape(c, ellipse(118, 144, 28, 22), red, 118, 144, 28, 22);
    for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) if (i * i + j * j < 7) dot(c, 118 + i * 8, 144 + j * 7, 2.4, ink);
    line(c, "M141 130L274 60M141 157L273 234", ink, 1.3);
    const lens = ellipse(333, 145, 100);
    washShape(c, lens, red, 333, 145, 100, 100);
    c.save();
    c.clip(lens);
    for (let j = -6; j <= 6; j++)
      for (let i = -5; i <= 5; i++) {
        const x = 333 + i * 22 + (j % 2) * 11,
          y = 145 + j * 19;
        fill(c, ellipse(x, y, 10.5), mix(red, paper, 0.23));
        line(c, ellipse(x, y, 10.5), ink, 1.4);
        dot(c, x + 1, y + 2, 6, mix(red, ink, 0.41));
        dot(c, x - 3, y - 3, 2.5, paper);
      }
    c.restore();
    if (mark === "squid") note(c, 107, 259, tr("乌贼 Pax6", "Squid Pax6"), navy);
  }
  c.restore();
}

function grip(c: Pen, mark: string) {
  for (const x of [145, 375]) {
    note(c, x, 36, x === 145 ? tr("小鼠", "Mouse") : tr("果蝇", "Fly"));
    (x === 145 ? partner : other)(c, x, 106, 99);
    const finger = new Path2D(`M${x - 38} 123q17 -25 53 -14q28 10 14 48l-6 28 -17 -6 -6 -26 -18 28 -20 -5Z`);
    washShape(c, finger, blue, x, 145, 47, 47);
    for (let i = 0; i < 14; i++) {
      const a = x - 91 + 14 * i,
        d = Math.sin(i * 0.74) * 15;
      line(c, `M${a} ${193 - d}v${2 * d}`, brown, 3.8);
      dot(c, a, 193 - d, 5, navy);
      dot(c, a, 193 + d, 5, red);
    }
    if (mark === "binding") ring(c, x, 154, 55, 48);
  }
  note(c, 260, 258, tr("果蝇的 DNA", "Fly DNA"), navy);
}

function eyes(c: Pen, mark: string) {
  for (const x of [137, 383]) {
    const human = x < 250;
    note(c, x, 29, human ? tr("人", "Human") : tr("章鱼", "Octopus"));
    const ball = ellipse(x, 150, 98, 88);
    washShape(c, ball, mix(paper, blue, 0.22), x, 150, 97, 88);
    washShape(c, ellipse(x - 52, 150, 25, 45), paper, x - 52, 150, 25, 45);
    for (const y of [130, 150, 170]) arrow(c, x - 119, y, x - 80, y, gold, 2.2);
    for (let i = -4; i <= 4; i++) {
      c.save();
      c.translate(x, 150);
      c.rotate(i * 0.195);
      line(c, "M61 0H89", brown, 7);
      dot(c, human ? 60 : 89, 0, 5, navy);
      if (mark === "wiring") line(c, human ? "M60 0Q45 0 48 18" : "M89 0Q101 3 98 17", blue, 3.2);
      c.restore();
    }
    if (mark === "wiring") {
      line(c, human ? `M${x + 48} 137Q${x + 45} 184 ${x + 60} 191l44 35` : `M${x + 98} 155q-4 41 -31 66l26 22`, blue, 6);
    } else note(c, x, 265, mark === "again" ? "Pax6 ?" : "Pax6", navy);
  }
}

function worm(c: Pen, mark: string) {
  const path = "M49 97C81 25 171 19 242 75S400 148 470 52";
  line(c, path, ink, 29);
  line(c, path, pale, 26);
  line(c, path, brown, 5);
  for (let i = 0; i < 30; i++) {
    const x = 61 + 13 * i,
      y = 76 - 38 * Math.sin((x - 61) / 64);
    dot(c, x, y, 2.4, navy);
  }
  if (mark === "worm") {
    note(c, 260, 210, "C. elegans · 1 mm", navy, 25);
    return;
  }
  const after = mark !== "lineage";
  note(c, 89, 164, tr("家谱示意", "Lineage sketch"), navy, 17);
  for (let i = 0; i < 3; i++) {
    const n = 2 ** i;
    for (let j = 0; j < n; j++) {
      const x = 181 + (284 * (j + 0.5)) / n,
        y = 147 + i * 46,
        d = 71 / n;
      line(c, `M${x} ${y}v14h${d}v30m${-2 * d} 0v-30h${d}`, ink, 1.7);
      c.drawImage(cell, x - 9, y - 9, 18, 18);
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = 181 + (284 * (i + 0.5)) / 8;
    if (after && i === 5) line(c, `M${x - 7} 275l14 14m0 -14l-14 14`, red, 3);
    else c.drawImage(cell, x - 9, 273, 18, 18);
  }
  if (after) note(c, 89, 209, "131 / 1,090", red, 22);
  else note(c, 89, 209, "1 mm", navy);
}

function nervepair(c: Pen, mark: string) {
  if (mark === "tail") {
    washShape(c, new Path2D("M157 116C243 142 344 23 480 114C356 93 337 271 151 185Z"), machine, 305, 152, 173, 58);
    line(c, "M170 148Q291 143 331 117T455 103", navy, 6);
    washShape(c, ellipse(129, 148, 87, 62), navy, 129, 148, 87, 62);
    dot(c, 76, 126, 15, ink);
    dot(c, 72, 121, 5, paper);
    ring(c, 337, 130, 109, 64);
    return;
  }
  for (const y of [65, 229]) c.drawImage(cell, 404, y - 42, 84, 84);
  for (let i = 0; i < 3; i++) {
    const y = 65 + 83 * i,
      miss = i === 1,
      short = miss || mark === "connections";
    c.save();
    c.translate(90, y);
    if (miss && ["lost", "kept"].includes(mark)) {
      if (mark === "lost") for (let i = 0; i < 8; i++) dot(c, Math.sin(i * 2.4) * 18, Math.cos(i * 2.4) * 19, 5, red);
      c.restore();
      continue;
    }
    const d = short ? 196 : 312;
    line(c, `M14 0q73 -22 131 0T${d} 0l13 -13m-13 13l14 14`, navy, 3.6);
    for (let j = -2; j <= 2; j++) line(c, `M-11 0L-40 ${j * 15}l-17 -5m17 5l-9 10`, navy, 2.2);
    washShape(c, ellipse(0, 0, 28, 20), blue, 0, 0, 28, 20);
    dot(c, -4, 0, 9, ink);
    if (!short && mark !== "touch") {
      arrow(c, 285, -18, 197, -18, brown, 3);
      for (let j = 0; j < 5; j++) dot(c, 67 + 52 * j, Math.sin(j * 2) * 8, 6, gold);
    }
    c.restore();
  }
}

function inherit(c: Pen, mark: string) {
  const cheat = mark === "cheat" || mark === "end";
  line(c, "M260 51V90Q135 81 135 149M260 90Q385 81 385 149", ink, 3);
  for (const [x, y] of [
    [260, 54],
    [135, 150],
    [385, 150],
  ]) {
    c.drawImage(cell, x - 30, y - 30, 60, 60);
    line(c, `M${x - 5} ${y - 7}l12 15m-12 0 12 -15`, gold, 3.8);
  }
  note(c, 135, 206, tr("指间细胞", "Web cell"), navy);
  note(c, 385, 206, tr("生殖细胞", "Germ cell"), navy);
  if (mark === "trace") arrow(c, 164, 119, 231, 62, red, 3);
  if (mark === "ancestor") ring(c, 260, 54, 35);
  if (cheat) {
    for (let i = 0; i < 9; i++) c.drawImage(nucleus, 76 + (i % 5) * 26, 221 + Math.floor(i / 5) * 26, 26, 26);
    if (mark === "end") line(c, "M59 275L211 222M66 226L208 277", red, 3);
  } else if (["common", "pass"].includes(mark)) {
    line(c, "M123 233l24 24m0 -24l-24 24", red, 4);
    if (mark === "pass") {
      arrow(c, 384, 221, 384, 241, ok, 3);
      c.drawImage(cell, 367, 244, 34, 34);
    }
  }
}

function divide(c: Pen, mark: string) {
  const generations = mark === "rounds" ? 1 : mark === "two" ? 2 : 3;
  for (let i = 0; i < generations; i++) {
    for (let j = 0; j < 2 ** i; j++) c.drawImage(cell, 65 + i * 135 + (j % 2) * 47, 104 + (j >> 1) * 47, 47, 47);
    if (i + 1 < generations) arrow(c, i ? 300 : 129, 127, i ? 329 : 189, 127, navy, 2.6);
  }
  if (mark === "ten" || mark === "many") {
    note(c, 260, 240, mark === "ten" ? "2¹⁰ = 1,024" : tr("2⁴⁵ ≈ 35 万亿", "2⁴⁵ ≈ 35 trillion"), navy, 30);
  }
}

function capillary(c: Pen, mark: string) {
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) c.drawImage(cell, 21 + i * 39 + (j % 2) * 15, 28 + 40 * j, 39, 39);
  function vessel(d: string) {
    line(c, d, brown, 40);
    line(c, d, mix(red, paper, 0.45), 36);
    line(c, d, red, 25);
  }
  vessel("M33 74Q200 49 246 82T487 62");
  if (mark === "close") vessel("M178 62Q208 155 314 180T490 184");
  for (let i = 0; i < 11; i++) {
    const x = 49 + i * 42,
      y = [72, 67, 64, 66, 70, 81, 90, 96, 94, 85, 71][i];
    fill(c, ellipse(x, y, 14, 8), red);
    line(c, ellipse(x, y, 14, 8), paper, 1.5);
    line(c, ellipse(x, y, 7, 3), brown, 1.7);
  }
  for (const x of mark === "close" ? [103, 315, 421] : [103, 209, 315, 421]) arrow(c, x, 111, x + 9, 150, blue, 2.7);
  if (mark === "close") for (let i = 0; i < 3; i++) arrow(c, 281 + i * 70, 213, 293 + i * 70, 241, blue, 2.7);
  if (mark === "far") ring(c, 373, 243, 77, 27);
}
