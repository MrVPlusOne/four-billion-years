import { tr } from "../../i18n";
import { arrow, C, label, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bead, protein, vesicleRim } from "../../sims/molecular-art";
import { bilayer, pumpBody } from "../../sims/crista";
import { songbird } from "../../sims/songbird";
import { BACK, COPY, STEP, marks as soupMarks } from "../../sims/byte-soup";
import { ellipse, note, washShape } from "./plate";

const ink = mix(C.ink, C.membrane, 0.16),
  blue = mix(C.membrane, C.ink, 0.23);
const rust = C.selfish,
  green = mix(C.ok, C.ink, 0.25),
  ochre = mix(C.energy, C.ink, 0.35);
const brass = C.energy,
  slate = C.machine,
  ivory = C.paper;
const pump = pumpBody(),
  membrane = bilayer(),
  bird = songbird();
const part = protein(slate),
  enzyme = protein(C.ok),
  proton = bead(C.proton),
  cell = vesicleRim();

export function duetDrawing(name: string, mark: string) {
  const canvas = plate(520, 296, (c) => {
    const cloud = new Path2D(
      "M29 96Q79 10 192 34C306 51 336 3 432 45Q517 87 487 185C460 282 364 243 252 273Q109 298 39 225Q-6 159 29 96Z",
    );
    c.save();
    c.clip(cloud);
    bloom(c, 137, 111, 189, 137, C.water, 0.84, 27);
    bloom(c, 346, 173, 204, 104, C.energy, 0.11, 53);
    grain(c, cloud, 0.18);
    c.restore();
    draw(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function shape(c: Pen, d: string, colour: string) {
  const p = new Path2D(d);
  fill(c, p, mix(colour, ivory, 0.46));
  grain(c, p, 0.55);
  line(c, p, mix(colour, ink, 0.72), 1.8);
}
function oval(c: Pen, x: number, y: number, w: number, h: number, colour: string) {
  washShape(c, ellipse(x, y, w, h), colour, x, y, w, h);
}
function circle(c: Pen, x: number, y: number, r: number, hue = rust) {
  line(c, ellipse(x, y, r), hue, 2.8);
}
function music(c: Pen, x: number, y: number, pitches: number[], hue: string, gap = 28, step = 13) {
  const n = pitches.length;
  for (let i = -2; i <= 2; i++) line(c, `M${x - 16} ${y + step * i}h${gap * (n - 1) + 32}`, wash(slate, 0.64), 1);
  pitches.forEach((p, i) => {
    const xx = x + gap * i,
      yy = y - p * step;
    fill(c, ellipse(xx, yy, 6.8, 5), hue);
    line(c, `M${xx + 6} ${yy}v-23`, hue, 1.9);
  });
}
function stars(c: Pen, x: number, y: number, w: number, h: number) {
  const rng = brushRandom(217);
  bloom(c, x, y, w, h, C.membrane, 0.17, 91);
  for (let i = 0; i < 118; i++) {
    const a = rng() * 6.28,
      r = Math.sqrt(rng());
    dot(c, x + w * r * Math.cos(a), y + h * r * Math.sin(a), 0.45 + rng(), wash(blue, 0.53));
  }
}
function star(c: Pen, x: number, y: number, r: number) {
  bloom(c, x, y, r * 2, r * 2, brass, 0.31, 22);
  for (let i = 0; i < 50; i++) {
    const a = (i * Math.PI) / 25,
      s = r * (1.25 + 0.55 * Math.sin(i * 2) ** 2);
    line(c, `M${x} ${y}l${s * Math.cos(a)} ${s * Math.sin(a)}`, ochre, 0.7);
  }
  oval(c, x, y, r, r, brass);
}
function cog(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 24; i++) {
    c.rotate(Math.PI / 12);
    line(c, `M0 ${r * 0.81}V${r * 1.09}`, ochre, 0.13 * r);
  }
  oval(c, 0, 0, r * 0.94, r * 0.94, brass);
  fill(c, ellipse(0, 0, r * 0.73), ivory);
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    line(c, `M0 0v${r * 0.76}`, ochre, 0.11 * r);
  }
  oval(c, 0, 0, r * 0.2, r * 0.2, slate);
  c.restore();
}
function watch(c: Pen, x: number, y: number, r: number, minute: number, hour = 10) {
  oval(c, x, y - r - 10, 11, 13, brass);
  oval(c, x, y, r, r, brass);
  fill(c, ellipse(x, y, r * 0.89), ivory);
  line(c, ellipse(x, y, r * 0.88), ink);
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 60; i++) {
    c.rotate(Math.PI / 30);
    line(c, `M0 ${r * 0.85}V${r * (i % 5 ? 0.79 : 0.7)}`, ink, i % 5 ? 0.8 : 2.8);
  }
  c.rotate((hour * Math.PI) / 6);
  line(c, `M0 0v${-0.51 * r}`, ink, 4);
  c.rotate(minute - (hour * Math.PI) / 6);
  line(c, `M0 ${0.12 * r}V${-0.66 * r}`, rust, 3);
  dot(c, 0, 0, 4, ink);
  c.restore();
}

function draw(c: Pen, name: string, m: string) {
  switch (name) {
    case "ice":
      return bank(c, m);
    case "worm":
      return lens(c, m);
    case "pump":
      return pumps(c, m);
    case "drawers":
      return drawers(c, m);
    case "watch":
      return timepiece(c, m);
    case "generations":
      return generations(c, m);
    case "synapse":
      return synapse(c, m);
    case "switches":
      return switches(c, m);
    case "reader":
      return reading(c, m);
    case "copying":
      return copying(c, m);
    case "factory":
      return factories(c, m);
    case "violin":
      return violin(c, m);
    case "pencil":
      return letters(c, m);
    case "score":
      return duet(c, m);
    case "codes":
      return code(c, m);
    case "branch":
      return weather(c, m);
    case "cabin":
      return cabin(c, m);
    case "engine":
      return engine(c, m);
    case "pages":
      return pages(c, m);
    case "bead":
      return beadWell(c, m);
    case "slices":
      return slices(c, m);
    case "fly":
      return fly(c, m);
    case "ticket":
      return ticket(c, m);
    case "quay":
      return quay(c, m);
    case "towers":
      return strait(c, m);
    case "cell":
      return partners(c, m);
    case "wire":
      return wire(c, m);
    case "foot":
      return messengers(c, m);
    case "distance":
      return distance(c, m);
    case "beat":
      return metronome(c, m);
    case "garden":
      return glass(c, m);
    case "reserve":
      return reserves(c, m);
    case "paper":
      return paper(c, m);
    case "horizon":
      return horizon(c, m);
    case "receiver":
      return receiver(c, m);
    case "calendar":
      return calendars(c, m);
    case "eyeplate":
      return eye(c, m);
    default:
      throw new Error("Unknown duet illustration " + name);
  }
}

function bank(c: Pen, m: string) {
  if (m === "opening" || m === "trip" || m === "seed") {
    watch(c, 155, 150, 97, 0.8);
    if (m === "seed") {
      washShape(c, new Path2D("M302 95Q405 26 441 92C458 136 354 145 302 95Z"), brass, 374, 98, 75, 39);
      line(c, "M310 96Q379 112 427 90", ochre);
      thread(c, 350, 183, 0.25);
      line(c, "M323 229v-9h100v9", ink);
      note(c, 373, 252, tr("芝麻和线虫", "Seed and worm"), ink, 18);
    } else note(c, 376, 154, m === "trip" ? tr("46,000 年", "46,000 years") : tr("四十亿年", "4 billion years"), blue, 26);
    return;
  }
  const cliff = new Path2D("M16 72Q57 48 97 65T212 60Q267 51 318 72L292 105L304 139L269 160L277 209L241 244L36 258Z");
  washShape(c, cliff, slate, 160, 156, 152, 111);
  c.save();
  c.clip(cliff);
  for (let i = 0; i < 22; i++) {
    const y = 62 + i * 8;
    line(c, `M8 ${y}q46 18 91 3t115 2t125 -9`, wash(i % 4 ? ink : ivory, 0.59), i % 4 ? 0.8 : 3.6);
  }
  c.restore();
  for (let i = 0; i < 6; i++) {
    const x = 45 + i * 39,
      y = 64 + Math.sin(i) * 6;
    line(c, `M${x} ${y}v-35m-8 14l8-11 9 11m-21 8 12-13 12 14m-28 5 16-11 15 12`, green, 1.6);
  }
  for (let i = 0; i < 12; i++) line(c, `M${266 + 11 * Math.sin(i)} ${222 + i * 4}q31 -4 83 0t134 0`, wash(blue, 0.6), 1);
  fill(c, ellipse(206, 194, 36, 12), ink);
  line(c, "M183 197l22 -8 21 5m-16-4 10-4m-21 9-7-6", brass, 2);
  line(c, "M326 73h10m-5 0v121m-5 0h10M247 194h75", blue);
  note(c, 398, 128, "≈ 40 m", ink, 23);
  if (m === "leaves") {
    circle(c, 205, 192, 43);
    note(c, 405, 182, tr("植物残片", "Plant scraps"), green);
  }
}

function thread(c: Pen, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const body = new Path2D(
    "M-107 14C-130-56-78-102-15-67C22-48 16 9 50 19C83 30 98 4 110-26C109 4 91 49 47 38C-5 27 7-36-27-51C-75-74-110-48-95 10Q-84 56-44 56C-15 56-6 46 17 62Q-3 59-25 70C-68 83-99 51-107 14Z",
  );
  washShape(c, body, "#8eb7b7", 1, 0, 115, 85);
  line(c, "M-31 62C-94 84-141-93-43-66C-3-55-6 10 37 26Q75 44 98 4", ink, 1.4);
  for (let i = 0; i < 8; i++) line(c, `M${-102 + i * 0.65} ${-16 + i * 5}l-5 2`, green, 0.9);
  c.restore();
}
function lens(c: Pen, m: string) {
  oval(c, 200, 148, 126, 126, m === "stillness" || m === "alive" ? slate : C.water);
  line(c, ellipse(200, 148, 119), ink, 1.3);
  const random = brushRandom(35);
  for (let i = 0; i < 60; i++) {
    const a = random() * 6.28,
      r = 112 * Math.sqrt(random());
    dot(c, 200 + Math.sin(a) * r, 148 + Math.cos(a) * r, 0.4 + random() * 2, wash(ochre, 0.44));
  }
  thread(c, 200, 150, 0.92);
  if (m === "young") {
    for (const i of [-1, 0, 1]) thread(c, 414, 142 + i * 73, 0.36);
  } else {
    line(c, "M350 73h100m-100-6v12m100-12v12", ink, 1.5);
    note(c, 400, 102, "< 1 mm", blue);
    if (m === "stillness" || m === "alive") {
      for (let i = 0; i < 6; i++) {
        c.save();
        c.translate(400, 185);
        c.rotate((i * Math.PI) / 3);
        line(c, "M0 0V-44M-9-35L0-26L9-35M-8-22L0-14L8-22", blue, 2.2);
        c.restore();
      }
    }
  }
}
function pumps(c: Pen, m: string) {
  c.drawImage(membrane, 29, 97, 462, 79);
  c.drawImage(pump, 134, 80, 157, 144);
  for (let i = 0; i < 9; i++) proton(c, 63 + i * 47, 55 + Math.sin(i * 1.65) * 15, 23);
  arrow(c, 196, 203, 196, 70, ink, 3);
  if (m === "leaking" || m === "still") {
    c.setLineDash(m === "still" ? [3, 10] : []);
    arrow(c, 367, 80, 367, 208, ochre, 3);
    c.setLineDash([]);
    if (m === "leaking") proton(c, 367, 223, 23);
  }
  note(c, 190, 253, tr("泵", "Pump"));
}
function drawers(c: Pen, m: string) {
  for (const i of [0, 1]) {
    c.save();
    c.translate(32 + 246 * i, 51);
    shape(c, "M0 151L23 0H185L208 151V192H0Z", ochre);
    shape(c, "M11 142L29 10H178L197 142Z", ivory);
    if (i) {
      c.save();
      c.translate(104, 78);
      c.rotate(-0.06);
      shape(c, "M-64-58H49L64-43V59H-64Z", "#f4ebca");
      line(c, "M49-58v15h15", ochre);
      for (let j = 0; j < 5; j++)
        note(c, 0, -36 + j * 19, ["GATCATT", "ACTAGCT", "TTGACTG", "CCAAGTG", "ACTGTAT"][j], ink, 16);
      c.restore();
    } else {
      line(c, "M104 10V142", ochre, 5);
      for (let j = 0; j < 24; j++) {
        const x = 39 + (j % 3) * 23 + (j >= 12 ? 84 : 0),
          y = 35 + Math.floor((j % 12) / 3) * 28;
        oval(c, x, y, 8, 8, j < 12 ? slate : rust);
      }
    }
    line(c, "M2 152H206M7 184H201", ink);
    oval(c, 104, 170, 14, 9, brass);
    if ((m === "watch" && !i) || (m === "page" && i)) circle(c, 104, 170, 24);
    c.restore();
  }
  note(c, 136, 29, tr("原子", "Atoms"));
  note(c, 382, 29, "DNA");
}
function timepiece(c: Pen, m: string) {
  if (m === "cogs") {
    shape(c, "M78 66L421 53L463 232L38 242Z", "#c7b59c");
    cog(c, 170, 147, 63);
    cog(c, 288, 121, 39);
    cog(c, 372, 177, 40);
    line(c, "M71 211L114 95M289 192l-28-38", ink, 3);
    return;
  }
  watch(c, 151, 150, 97, m === "later" || m === "cost" ? 2.6 : 0.53);
  cog(c, 357, 110, 60);
  cog(c, 424, 192, 40);
  cog(c, 329, 206, 34);
  if (m === "cost") {
    line(c, "M279 249H457", ink);
    for (let j = 0; j < 5; j++) oval(c, 302 + 32 * j, 247, 12, 5, brass);
  }
}
function synapse(c: Pen, m: string) {
  const pept = m === "peptide" || m === "distant";
  const end = new Path2D("M189 16H301C296 61 414 50 395 116Q250 154 102 116C88 64 195 61 189 16Z");
  washShape(c, end, slate, 249, 70, 148, 63);
  line(c, "M201 16q2 33-42 54M212 16q5 29-31 55M288 15Q275 47 330 70", ink, 1);
  for (const x of [153, 218, 283, 348]) {
    oval(c, x, 96, 21, 21, C.water);
    for (const i of [-1, 0, 1]) dot(c, x + i * 9, 98 - Math.abs(i) * 6, 4.6, brass);
  }
  const base = new Path2D("M56 221Q257 158 465 221L449 266Q245 236 71 266Z");
  washShape(c, base, C.membrane, 260, 226, 200, 42);
  for (let i = 0; i < 10; i++) {
    const x = 89 + i * 38,
      y = 210 + Math.pow(i - 4.5, 2) * 1.04;
    const marked = m === "batch" || (m === "half" && i % 2 === 0);
    part(c, x, y, 39, 48);
    if (marked) circle(c, x, y, 19);
  }
  if (pept) {
    for (const i of [0, 1, 2, 3, 4, 5]) dot(c, 322 + i * 12, 157 + 5 * Math.sin(i), 6.5, i % 2 ? ochre : green);
    if (m === "distant") arrow(c, 400, 158, 442, 196, green, 2);
  } else if (m === "slice" || m === "tune" || m === "gates") {
    for (let i = 0; i < 9; i++) dot(c, 155 + i * 23, 160 + 13 * Math.sin(i * 3.8), 4.8, ochre);
    if (m === "gates") circle(c, 240, 211, 28);
  }
}
function switches(c: Pen, m: string) {
  if (m === "cross") {
    for (let j = 0; j < 2; j++) {
      const y = j ? 205 : 92;
      for (let i = 0; i < 4; i++) {
        const folded = j || i === 0;
        const x = 102 + i * 102;
        part(c, x, y, 79);
        line(c, folded ? `M${x - 20} ${y - 14}h38l-38 14h38l-38 14h38` : `M${x - 18} ${y}q9-26 18 0t18 0`, folded ? rust : ivory, 3);
      }
    }
    arrow(c, 257, 134, 257, 164, ink);
    return;
  }
  const fresh = m === "new" || m === "shift";
  for (const i of [0, 1]) {
    const x = 142 + 235 * i;
    const hue = i ? ochre : blue;
    note(c, x, 37, i ? tr("乙", "B") : tr("甲", "A"), hue, 26);
    line(c, `M${x - 73} 214h146m-146 8h146`, hue, 2);
    for (let j = 0; j < 12; j++) line(c, `M${x - 68 + j * 12} 214v8`, hue, 1);
    for (let j = 0; j < (i ? 1 : 8); j++) {
      const dx = ((j % 4) - 1.5) * 35;
      const xx = i ? x : x + dx,
        yy = 86 + 49 * Math.floor(j / 4);
      part(c, xx, yy, 39);
      if (!i && (!fresh || (m === "new" && j > 4))) line(c, ellipse(xx, yy, 21), rust, 2.6);
    }
    if (i && m !== "relief") {
      line(c, "M208 125Q276 125 373 195M354 196H392", blue, 3);
      note(c, x, 257, tr("关", "Off"), rust);
    } else if (!i && fresh) {
      arrow(c, x, 204, x, 164, green, 2.5);
      note(c, x, 257, tr("开", "On"), green);
    }
  }
}
// Follow the same two dark strands into different copies. The letters stay
// in their columns, so a reader can check both new partners base by base.
function copying(c: Pen, m: string) {
  const paired = m === "original", copied = m === "copies";
  const letters = ["CAGTTGCA", "GTCAACGT"];
  function strand(y: number, row: number, fresh: boolean) {
    const edge = row ? 1 : -1, colour = fresh ? blue : ink;
    note(c, 65, y, fresh ? tr("新链", "New") : tr("原链", "Old"), colour);
    line(c, `M106 ${y + edge * 19}H474`, colour, 3);
    for (let i = 0; i < 8; i++) {
      const x = 128 + i * 46;
      const base = new Path2D();
      base.roundRect(x - 17, y - 16, 34, 32, [6, 6, 10, 10]);
      washShape(c, base, fresh ? C.membrane : C.machine, x, y, 17, 16);
      dot(c, x, y + edge * 19, 4, colour);
      note(c, x, y, letters[row][i], ink, 22);
    }
  }
  strand(paired ? 127 : 56, 0, false);
  strand(paired ? 169 : 240, 1, false);
  if (copied) {
    strand(98, 1, true);
    strand(198, 0, true);
  }
  if (paired || copied) {
    for (const y of paired ? [148] : [77, 219]) {
      for (let x = 128; x < 470; x += 46) line(c, `M${x} ${y - 5}v10`, ochre, 2);
    }
  } else {
    arrow(c, 266, 135, 266, 91, ink, 2.5);
    arrow(c, 266, 161, 266, 205, ink, 2.5);
  }
  if (paired) note(c, 260, 61, "DNA", ink, 28);
}
function reading(c: Pen, m: string) {
  if (m === "rna") {
    // The chain that carries the letters can itself fold into a working shape.
    line(c, "M46 145Q139 85 229 145", green, 4);
    for (let i = 0; i < 6; i++) {
      const t = i / 5, x = 46 + t * 183, y = 145 - t * (1 - t) * 120;
      dot(c, x, y, 5, green);
      note(c, x, y - 23, "ACGUGU"[i], ink);
    }
    arrow(c, 246, 138, 288, 138, ink, 2);
    line(c, "M306 173L343 136L343 93C316 41 394 39 367 93V122H411C468 89 480 161 412 147H367L328 192", green, 4);
    for (let i = 0; i < 4; i++) line(c, `M343 ${93 + i * 10}h24M${380 + 10 * i} 122v25`, ochre, 2.4);
    note(c, 140, 223, tr("一小段序列", "Part of the sequence"));
    note(c, 391, 223, tr("折起来的 RNA", "Folded RNA"));
    return;
  }
  if (m === "enzyme") {
    enzyme(c, 260, 146, 134);
    for (const y of [104, 183]) {
      for (let i = 0; i < 14; i++) {
        const x = 50 + i * 32;
        const wave = Math.sin(i * 1.3) * 11;
        dot(c, x, y + wave, 6, i % 3 ? blue : ochre);
        if (i < 13) line(c, `M${x} ${y + wave}l32 ${Math.sin((i + 1) * 1.3) * 11 - wave}`, ink);
      }
    }
    note(c, 260, 249, tr("抄写 RNA 的酶", "An enzyme that copies RNA"), green);
    return;
  }
  if (m === "delivery" || m === "egg" || m === "share") {
    const pair = m === "share";
    for (const x of pair ? [149, 371] : [260]) {
      cell(c, x, 149, 217);
      for (let j = 0; j < 9; j++) part(c, x + 65 * Math.cos(j * 2.4), 149 + Math.sin(j * 2.4) * (j + 1) * 8, 25);
    }
    if (m === "delivery") {
      part(c, 60, 135, 43);
      arrow(c, 85, 135, 171, 135, green, 2.5);
      note(c, 260, 276, tr("核糖体从外面送来", "Ribosomes supplied from outside"), ink, 18);
    }
    if (m === "egg") note(c, 260, 276, tr("卵子", "Egg cell"), ink, 18);
    return;
  }
  const top = new Path2D(),
    bottom = new Path2D();
  for (let i = 0; i < 20; i++) {
    const x = 65 + 20 * i;
    const y = 58 + 10 * Math.sin(i * 0.49);
    line(c, `M${x} ${y}v25`, i % 3 ? blue : ochre, 3);
    top.lineTo(x, y);
    bottom.lineTo(x, y + 25);
    dot(c, x, y, 4, ink);
    dot(c, x, y + 25, 4, ink);
  }
  line(c, top, blue, 2);
  line(c, bottom, blue, 2);
  note(c, 261, 22, "DNA", blue);
  if (m === "workshop") return note(c, 260, 175, "?", rust, 60);
  line(c, "M65 184Q190 152 301 181T467 177", green, 3);
  arrow(c, 140, 99, 140, 154, ink);
  note(c, 132, 212, tr("信使 RNA", "Messenger RNA"), green, 18);
  if (m !== "message") {
    part(c, 312, 185, 116, 91);
    enzyme(c, 317, 157, 91, 70);
    for (let i = 0; i < 9; i++) oval(c, 350 + i * 16, 141 + 12 * Math.sin(i * 0.94), 7, 7, i % 3 ? brass : slate);
    note(c, 323, 255, tr("核糖体", "Ribosome"));
  }
}

function plant(c: Pen, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  for (const left of [107, 134]) {
    shape(c, `M${left} 76l4-75h11l3 75Z`, rust);
    line(c, `M${left + 2} 7h14m-15 7h15`, ink, 2);
  }
  const wall = new Path2D("M0 127V67L53 37V66L105 37V66L155 37V127Z");
  washShape(c, wall, slate, 78, 82, 79, 46);
  for (let i = 0; i < 5; i++) {
    const left = 9 + i * 29;
    shape(c, `M${left} 81h20v26h-20Z`, ivory);
    line(c, `M${left + 10} 81v26m-10-13h20`, ink, 1);
  }
  line(c, "M-7 128H166M-2 133H150", ink, 2);
  c.restore();
}
function factories(c: Pen, m: string) {
  plant(c, 37, 48, 1.19);
  for (let i = 0; i < 12; i++) oval(c, 236 + 21 * i, 214, 9, 9, slate);
  line(c, "M223 202H480M222 226H480", ink, 2);
  if (m === "plans" || m === "ribbonroll") {
    shape(c, "M286 98Q349 75 430 96L446 190Q361 170 298 193Z", C.water);
    line(c, "M321 165v-42l22-11v12l25-14v12l23-12v54ZM308 173H411M327 131v26h22v-26Z", blue);
    if (m === "ribbonroll") arrow(c, 315, 85, 227, 85, rust);
  } else if (m === "secondplant") plant(c, 285, 69, 1);
  else {
    shape(c, "M285 173L298 148L337 143L362 116H410L433 145L461 153V180H285Z", C.ok);
    line(c, "M345 143L367 122H405L425 143ZM388 122V180", ink);
    for (const x of [320, 427]) {
      oval(c, x, 181, 19, 19, ink);
      dot(c, x, 181, 8, ivory);
    }
  }
}
function violin(c: Pen, m: string) {
  c.save();
  c.translate(35, 218);
  c.rotate(-0.32);
  const body = new Path2D(
    "M53 0C-12-17 0-121 82-91C119-82 101-37 153-58C178-104 239-76 231 0C239 76 178 104 153 58C101 37 119 82 82 91C0 121-12 17 53 0Z",
  );
  c.scale(0.94, 0.8);
  washShape(c, body, "#bd6737", 126, 0, 117, 102);
  line(c, "M88-43Q136-25 157-42M88 43Q136 25 157 42", ink, 4);
  shape(c, "M157-18L425-9V9L157 18Z", ink);
  for (const i of [-1, 1]) {
    line(c, `M90 ${43 * i}q-15 ${15 * i} 1 ${14 * i}M156 ${42 * i}q18 ${-8 * i} 6 ${-14 * i}`, ink, 2.5);
    for (const x of [412, 436]) oval(c, x, 22 * i, 9, 9, ochre);
  }
  shape(c, "M410-10Q477-24 470 2Q468 20 410 10Z", ochre);
  for (const i of [-3, -1, 1, 3]) line(c, `M57 ${5 * i}L423 ${2.4 * i}`, ivory, 1.5);
  line(c, "M110-24V24", ochre, 6);
  if (m === "crossings" || m === "lesson" || m === "touched") {
    const x = m === "lesson" ? 310 : 335;
    oval(c, x, -8, 10, 10, rust);
    if (m === "lesson") arrow(c, 319, -35, 346, -35, rust, 3);
  }
  c.restore();
  music(c, 81, 51, m === "lesson" ? [0, 1, 0, -1] : [0, 1, 0, 0], ink);
}
function pen(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.65);
  shape(c, "M0 0L27-10H152V10H27Z", brass);
  fill(c, "M0 0L13-5V5Z", ink);
  line(c, "M28-10L35-4L29 2L34 6L27 10M35-4H151M34 6H151M129-10V10M135-10V10", ink, 1.1);
  c.restore();
}
function letters(c: Pen, m: string) {
  shape(c, "M54 66L367 36L430 239L93 268Z", "#ede6d4");
  line(c, "M94 200Q142 116 154 95C145 174 183 225 208 169M111 157L173 141", ink, 4);
  if (m === "pencil") return pen(c, 208, 169);
  if (m === "flick") circle(c, 199, 177, 26);
  arrow(c, 232, 146, 278, 141, slate);
  if (m === "hundred") line(c, "M287 205Q356 148 343 96C362 150 351 236 421 196M300 181L391 129", ink, 4);
  else note(c, 332, 140, "A", ink, 84);
  note(c, 329, m === "hundred" ? 246 : 218, "× 100", blue);
}
function duet(c: Pen, m: string) {
  const pause = m === "rehearsal" || m === "entrance" || m === "wait";
  if (m === "seats" || m === "two") {
    for (let i = 0; i < 15; i++) {
      const x = 40 + (i % 5) * 91,
        y = 21 + Math.floor(i / 5) * 84;
      c.drawImage(bird, x, y, 83, 69);
      if (m === "two" && i % 3) dot(c, x + 61, y + 19, 5, i % 2 ? rust : blue);
    }
    return;
  }
  c.drawImage(bird, 361, 92, 143, 119);
  const raised = m === "higher" || m === "answer";
  const low = m === "testlow" || m === "list";
  const pitch = low ? -1 : raised ? 1 : 0;
  music(c, 48, 93, [0, 1, -1, pitch], blue, 42, 17);
  const known = m !== "practice" && m !== "higher" && m !== "numbers";
  const start = pause ? (m === "wait" ? 206 : 163) : 133;
  if (known) music(c, start, 198, [pitch, 1, 0, -1, 0], green, 31, 16);
  else note(c, 194, 192, "?", rust, 39);
  if (m === "testlow") {
    circle(c, 133, 214, 13);
    line(c, ellipse(133, 198, 7, 5), rust);
  }
  if (m === "settings" || m === "learnt" || m === "numbers") {
    for (const i of [0, 1, 2, 3]) {
      const y = 90 + i * 17;
      line(c, `M233 ${y}h91`, ink, 2);
      oval(c, m === "learnt" ? [253, 306, 263, 294][i] : 276, y, 6, 6, brass);
    }
  } else if (m === "answer" || m === "list") {
    arrow(c, 174, 120, 135, 158, rust, 2.5);
  } else if (pause) {
    line(c, "M175 136V244", slate);
    if (m === "wait") arrow(c, 177, 250, 208, 250, rust, 2.6);
  }
}
// The joined pair, its two pointers and the key, drawn like the figure that
// follows so the rule is on the board before anything runs.
function soupRules(c: Pen, m: string) {
  const key = m !== "legend";
  const pitch = key ? 34 : 42, y = key ? 66 : 150, x0 = 260 - 5 * pitch;
  const glyph = (g: number, x: number, gy: number, scale: number) => {
    c.save();
    c.translate(x, gy);
    c.scale(scale, scale);
    line(c, soupMarks[g], [COPY, STEP, BACK].includes(g) ? blue : slate, 2.2 / scale);
    c.restore();
  };
  [[5, COPY, STEP, 2, 4], [4, 2, 4, 5, 2]].forEach((strip, k) => {
    const x = x0 + k * 5 * pitch;
    shape(c, `M${x} ${y - pitch * 0.62}h${5 * pitch}v${pitch * 1.24}h${-5 * pitch}Z`, ivory);
    strip.forEach((g, i) => glyph(g, x + (i + 0.5) * pitch, y, pitch / 21));
    const tip = y - pitch * 0.72, px = x + pitch / 2;
    arrow(c, px, tip - 17, px, tip, ochre, 2);
    note(c, px, tip - 28, k ? tr("写", "write") : tr("读", "read"), ochre, key ? 16 : 19);
  });
  const base = y + pitch * 0.86;
  arrow(c, x0, base, x0 + 10 * pitch, base, slate, 1.6);
  dot(c, x0 + pitch / 2, base, 4, ink);
  if (!key) return note(c, x0 + pitch / 2 + 74, base + 21, tr("电脑走到的那一格", "the computer’s place"), ink, 16);
  const rows: [number[], string, string, string][] = [
    [[COPY], "keycopy", tr("抄", "copy"), tr("从读箭头抄到写箭头", "from read to write")],
    [[STEP], "keystep", tr("走", "step"), tr("两个箭头各右移一格", "both pointers move right")],
    [[BACK], "keyback", tr("回", "back"), tr("回到头一格，从头再来", "return to the first space")],
    [[2, 4, 5], "", tr("跳过", "skip"), tr("别的记号都不算指令", "every other mark")],
  ];
  rows.forEach(([glyphs, name, word, what], j) => {
    const ry = 140 + j * 36;
    if (m === name) {
      const row = new Path2D();
      row.roundRect(74, ry - 16, 372, 32, 8);
      fill(c, row, wash(brass, 0.34));
    }
    glyphs.forEach((g, i) => glyph(g, 98 + i * 21, ry, glyphs.length > 1 ? 1.05 : 1.5));
    const x = glyphs.length > 1 ? 162 : 124;
    label(c, word, x, ry, { size: 19, weight: 600, halo: false, color: ink });
    label(c, what, x + (glyphs.length > 1 ? 50 : 60) + (word.length > 2 ? 14 : 0), ry, { size: 16, halo: false, color: ink });
  });
}

// One traced pot: the first strip that copied itself, its copies, and the
// altered version whose copies later outnumber them.
function lineage(c: Pen, overtaken: boolean) {
  const strip = (x: number, y: number, hue: string) => {
    shape(c, `M${x - 38} ${y - 11}h76v22h-76Z`, ivory);
    for (let i = 0; i < 10; i++) {
      const h = 7 + 5 * Math.sin(i * (hue === green ? 2.1 : 3.3));
      line(c, `M${x - 31.5 + i * 7} ${y - h / 2}v${h}`, hue, 2.2);
    }
  };
  const altered = overtaken ? green : blue;
  const rows: [number, number, string, number][] = [[130, 138, blue, 260], [260, 138, blue, 260], [390, 138, altered, 260]];
  if (overtaken) rows.push([78, 222, blue, 130], [169, 222, green, 390], [260, 222, green, 390], [351, 222, green, 390], [442, 222, green, 390]);
  for (const [x, y, , from] of rows) line(c, `M${from} ${y - 69}L${x} ${y - 11}`, slate, 1.5);
  strip(260, 58, blue);
  for (const [x, y, hue] of rows) strip(x, y, hue);
  note(c, 399, 58, tr("头一段会抄自己的", "First self-copier"), blue, 16);
  if (overtaken) note(c, 430, 108, tr("改过的版本", "Altered version"), green, 16);
}

function code(c: Pen, m: string) {
  if (["legend", "rulebook", "keycopy", "keystep", "keyback"].includes(m)) return soupRules(c, m);
  if (m === "traced" || m === "overtaken") return lineage(c, m === "overtaken");
  const random = brushRandom(1948);
  const n = m === "ray" ? 80 : 64;
  const pair = m === "stir" || m === "split";
  const rows = pair ? 2 : m === "ray" ? 1 : 5;
  for (let j = 0; j < rows; j++) {
    const y = 145 + (j - (rows - 1) / 2) * (pair ? 86 : 46);
    const accent = m === "family" && j < 3;
    const inked = accent ? blue : slate;
    shape(c, `M45 ${y - 17}h438v34H45Z`, ivory);
    for (let i = 0; i < n; i++) {
      const x = 53 + (i * 424) / n;
      const h = 5 + Math.round(15 * (accent ? 0.52 + 0.45 * Math.sin(i * 3.3) : random()));
      line(c, `M${x} ${y - h / 2}v${h}`, inked, 2.4);
      for (const side of [-1, 1]) dot(c, x, y + 13 * side, 1.05, ink);
    }
    if (m === "split" && j === 1) circle(c, 308, y, 17);
  }
  if (pair) arrow(c, 309, 123, 309, 167, rust);
  if (m === "ray") note(c, 260, 213, tr("80 条指令", "80 instructions"), ink, 24);
  if (m === "pot") note(c, 260, 281, tr("每段 64 个字节", "64 bytes per strip"), ink, 20);
}

function monitor(c: Pen, x: number, y: number, scale: number, song: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  shape(c, "M-35 94L-20 60H20L35 94ZM-59 94H59V100H-59Z", slate);
  shape(c, "M-110-72H110V72H-110Z", slate);
  shape(c, "M-100-63H100V62H-100Z", C.water);
  if (song) music(c, -67, 6, [0, 1, 0, -1, 0], blue, 33);
  else {
    for (let i = 0; i < 3; i++) {
      c.rotate((Math.PI * 2) / 3);
      line(c, "M-4-5C33-36 57 15 30 37Q48 3 16-4", blue, 4);
    }
  }
  c.restore();
}
function weather(c: Pen, m: string) {
  monitor(c, 154, 138, 1, m === "sing");
  if (m === "plug") {
    line(c, "M210 210C238 277 331 269 371 177", ink, 5);
    shape(c, "M349 177H398V143H349ZM361 143V116H367V143ZM383 143V116H389V143Z", slate);
  } else if (m === "sing") {
    c.drawImage(bird, 321, 80, 166, 138);
    arrow(c, 261, 99, 334, 99, green);
    arrow(c, 334, 197, 261, 197, blue);
  } else {
    line(c, "M481 258Q412 222 376 61M387 99L335 89M421 196L447 151", ochre, 6);
    for (const [x, y, a] of [
      [376, 64, -0.24],
      [338, 89, -1],
      [402, 149, -1],
      [445, 152, 0.31],
      [456, 220, 0.74],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      washShape(c, new Path2D("M0 0Q-36-32 0-62Q35-29 0 0Z"), green, 0, -31, 19, 32);
      line(c, "M0 0V-56M0-15l-11-14m11 6 9-14", green, 1);
      c.restore();
    }
  }
}
function roof(c: Pen, broken: boolean) {
  shape(c, "M92 122L258 34L428 122V252H92Z", C.water);
  shape(c, "M61 126L258 20L457 126L445 143L258 43L72 143Z", ochre);
  if (broken) {
    line(c, "M318 52l-11 14 16 5-12 6 7 9", rust, 5);
    for (let j = 0; j < 4; j++) oval(c, 319, 101 + 26 * j, 4, 7, blue);
  }
}
function liveBird(c: Pen, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.translate(-130, -150);
  line(c, "M36 216Q118 234 223 214M105 186l11 36-12 8m42-44 6 35-11 9", ink, 3);
  const body = new Path2D("M24 218L90 140Q101 104 143 104C153 43 223 68 209 115Q208 208 110 194L26 235L64 203Z");
  washShape(c, body, "#7aa79c", 123, 149, 95, 74);
  washShape(c, new Path2D("M163 134Q137 95 69 177Q123 192 163 134Z"), green, 118, 152, 52, 45);
  for (let i = 0; i < 7; i++) line(c, `M${85 + i * 4} 173q27 -3 53 ${-41 + i * 3}`, ink, 0.85);
  dot(c, 189, 93, 6, ink);
  dot(c, 191, 91, 1.9, ivory);
  shape(c, "M207 92L235 104H207Z", ochre);
  c.restore();
}
function generations(c: Pen, m: string) {
  note(c, 64, 85, tr("年轻时", "Young"), ink, 20);
  note(c, 64, 219, tr("老年", "Old age"), ink, 20);
  for (let i = 0; i < 6; i++) {
    const x = 147 + 64 * i;
    liveBird(c, x, 76, .29);
    for (let k = -1; k <= 1; k++) oval(c, x + k * 12, 117 - (k ? 0 : 6), 5, 3, brass);
    if (m === "young" || (i !== 1 && i !== 4)) continue;
    arrow(c, x, 135, x, 170, blue, 1.8);
    liveBird(c, x, 212, .33);
    if (m === "youngsters") {
      liveBird(c, x - 20, 259, .15);
      liveBird(c, x + 19, 259, .15);
    }
  }
  if (m === "young") note(c, 305, 219, "?", rust, 44);
}
function packing(c: Pen, m: string) {
  liveBird(c, 128, 99, .87);
  monitor(c, 382, 90, .82, true);
  line(c, "M254 37V264M25 190H226M274 190H491", wash(ink, .52), 1.3);
  const item = ["luggage", "food", "water", "air", "computer", "power", "chips", "speaker", "factory"].indexOf(m);
  if (item >= 1) {
    line(c, "M52 260L65 204", ochre, 2);
    for (let j = 0; j < 3; j++) {
      const x = 57 + j * 3, y = 242 - j * 12;
      shape(c, `M${x} ${y}q-15 -3 -12 -16q12 3 12 16Zm1 0q4 -12 19 -10q-4 10 -19 10Z`, brass);
    }
  }
  if (item >= 2) washShape(c, new Path2D("M126 205C123 218 109 226 109 239A17 17 0 0 0 143 239C143 226 129 218 126 205Z"), C.membrane, 126, 233, 17, 26);
  if (item >= 3) line(c, "M171 225H205a8 8 0 1 0-8-8M164 234H218a7 7 0 1 1-7 7M176 244H191a6 6 0 1 1-6 6", blue, 3);
  if (item >= 5) {
    shape(c, "M276 212H302V256H276ZM283 212V206H295V212Z", slate);
    fill(c, "M291 215L281 236H289L286 252L298 230H290Z", ochre);
  }
  if (item >= 6) {
    for (let i = 0; i < 4; i++) line(c, `M${331 + 7 * i} 211v46M319 ${223 + i * 7}h45`, ink, 2);
    shape(c, "M325 218H358V250H325Z", blue);
    line(c, "M331 224H352V244H331Z", ink);
  }
  if (item >= 7) {
    shape(c, "M378 226H386L400 212V254L386 242H378Z", slate);
    line(c, "M405 224Q413 234 405 243M410 218Q424 234 410 249", ink, 2);
  }
  if (item >= 8) plant(c, 433, 209, .35);
}
function cabin(c: Pen, m: string) {
  if (m === "roof" || m === "crew" || m === "repair") {
    roof(c, m !== "repair");
    c.drawImage(bird, 143, 115, 130, 108);
    if (m !== "roof") {
      cog(c, 377, 178, 30);
      cog(c, 333, 216, 20);
      if (m === "repair") line(c, "M289 62l36 20 12-23-35-19Z", blue, 2.7);
    }
  } else if (m === "plain" || m === "circle" || m === "network" || m === "forest") {
    monitor(c, 124, 121, 0.65, true);
    if (m === "circle") circle(c, 124, 126, 95, blue);
    else if (m !== "plain") {
      plant(c, 302, 63, 0.94);
      for (const y of [110, 152]) line(c, `M200 ${y}h105`, ink, 2);
      line(c, ellipse(262, 143, 248, 123), blue, 2.2);
      if (m === "forest") {
        cog(c, 293, 221, 26);
        cog(c, 345, 221, 21);
      }
    }
  } else if (m === "ship") {
    monitor(c, 172, 135, 0.97, true);
    line(c, "M243 208Q292 260 370 190", ink, 4);
    shape(c, "M338 72H415V206H338ZM359 64H394V72H359Z", slate);
    for (let i = 0; i < 4; i++) fill(c, `M347 ${85 + i * 29}h58v21h-58Z`, brass);
  } else if (m === "spare") {
    monitor(c, 140, 132, 0.93, true);
    monitor(c, 375, 132, 0.93, true);
    note(c, 258, 59, "?", rust, 39);
  } else if (m === "yesterday" || m === "ears") {
    c.drawImage(bird, 35, 72, 182, 152);
    if (m === "ears") {
      line(c, "M157 107l-42-18", green, 4);
      circle(c, 110, 87, 26);
      oval(c, 117, 89, 8, 12, green);
      for (let i = 0; i < 3; i++) oval(c, 327 + i * 48, 139, 17, 17, brass);
    } else {
      monitor(c, 375, 132, 0.93, true);
      note(c, 260, 59, "?", rust, 39);
    }
  } else packing(c, m);
}
function engine(c: Pen, m: string) {
  const sorted = m === "wheel" || m === "motor";
  const glass = new Path2D();
  glass.roundRect(37, 42, 447, 157, 27);
  washShape(c, glass, C.water, 260, 124, 234, 72);
  const random = brushRandom(598);
  for (let i = 0; i < 24; i++) {
    const right = i >= 12,
      fast = sorted ? right : i % 2 === 0;
    const x = 78 + (i % 4) * 42 + Number(right) * 228 + random() * 9;
    const y = 73 + Math.floor((i % 12) / 4) * 47 + random() * 8;
    dot(c, x, y, 7, fast ? brass : blue);
    line(c, `M${x - 9} ${y}h${fast ? -19 : -6}`, fast ? ochre : blue, 2);
  }
  line(c, "M260 42V98M260 146V199", ink, 5);
  if (m === "guard") {
    line(c, "M223 111Q260 77 297 111Q260 145 223 111Z", ink, 2.6);
    dot(c, 260, 111, 11, ink);
  }
  if (sorted) {
    note(c, 130, 234, tr("凉", "Cool"), blue);
    note(c, 386, 234, tr("热", "Hot"), rust);
    if (m === "motor") {
      cog(c, 260, 232, 38);
      arrow(c, 348, 232, 307, 232, rust);
      arrow(c, 215, 232, 170, 232, blue);
    }
  }
}
function pages(c: Pen, m: string) {
  // Keep the example from the last trial: the slow molecule was recorded as 0.
  oval(c, 82, 138, 36, 36, slate);
  note(c, 82, 138, "0", ink, 38);
  note(c, 82, 227, tr("旧记录", "Old record"), ink, 19);
  arrow(c, 129, 138, 173, 138, blue, 2.6);
  const count = m === "one" ? 1 : m === "more" ? 2 : 3;
  for (let i = 0; i < count; i++) {
    const x = 184 + i * 99;
    shape(c, `M${x} 75h64l22 22v102h-86Z`, ivory);
    shape(c, `M${x + 64} 75v22h22Z`, C.water);
    line(c, `M${x + 13} 165h60m-60 10h60m-60 10h45`, wash(blue, .63), 1);
    note(c, x + 43, 131, String(i % 2), blue, 40);
  }
  if (m === "none") line(c, "M181 68L472 206M471 68L179 205", rust, 5);
  else if (count === 1) note(c, 227, 227, tr("备份", "Copy"), blue, 19);
  else note(c, 184 + (count * 99 - 13) / 2, 227, tr("一次占一页", "One page per trial"), blue, 19);
}
function beadWell(c: Pen, m: string) {
  if (m === "chip") {
    shape(c, "M66 75H238V221H66Z", slate);
    shape(c, "M94 102H210V194H94Z", ivory);
    for (let i = 0; i < 9; i++) {
      for (const x of [49, 238]) line(c, `M${x} ${90 + i * 14}h17`, ochre, 4);
      for (const y of [55, 221]) line(c, `M${86 + i * 16} ${y}v20`, ochre, 4);
    }
    line(c, "M95 161h32l51-32M178 161h32", ink, 4);
    for (const x of [127, 178]) oval(c, x, 161, 5, 5, brass);
    note(c, 387, 139, "10⁻¹⁵ J", blue, 29);
    return;
  }
  line(c, "M37 80C71 257 177 265 232 118Q260 47 288 118C348 269 451 253 485 80", ink, 3);
  for (let j = 0; j < 5; j++) {
    c.save();
    c.translate(0, 4 + j * 3);
    line(c, "M62 159Q119 289 209 178M312 170Q390 289 462 157", wash(blue, 0.48), 0.85);
    c.restore();
  }
  oval(c, 132, 192, 19, 19, brass);
  if (m === "bead" || m === "measure") {
    c.setLineDash([4, 4]);
    circle(c, 391, 192, 18, ochre);
    c.setLineDash([]);
  }
  note(c, 132, 253, "0");
  note(c, 391, 253, "1");
  if (m === "cold" || m === "colder") {
    note(c, 260, 48, m === "cold" ? "300 K" : "30 K", blue, 30);
    line(c, `M106 70h${m === "cold" ? 308 : 31}`, ochre, 8);
  } else arrow(c, 370, 65, 144, 65, blue, 2.3);
}

function slices(c: Pen, m: string) {
  for (let i = 0; i < 7; i++) {
    const dx = i * 39;
    c.save();
    c.translate(36 + dx, 32 + 10 * i);
    shape(c, "M0 22L106 0L114 150L6 172Z", i === 6 ? C.water : ivory);
    line(c, "M21 31Q102 74 61 105T41 149M79 17Q28 49 65 71T98 131M61 105L86 92", blue, 1.6);
    c.restore();
  }
  if (m === "drives") {
    for (let i = 0; i < 8; i++) {
      const y = 86 + i * 18;
      shape(c, `M391 ${y}h97v14h-97Z`, slate);
      dot(c, 475, y + 7, 3, green);
    }
    note(c, 439, 54, "1.4 PB", ink, 23);
  } else {
    line(c, "M168 103L324 143L407 97", rust, 2);
    circle(c, 407, 97, 21);
  }
}

function fly(c: Pen, m: string) {
  c.save();
  c.translate(102, 122);
  for (const d of ["M97 27L139 62L203 93L226 91", "M72 28L58 75L91 107H112", "M55 19L2 49L-23 97H-54"]) line(c, d, ink, 3);
  c.save();
  c.translate(138, 17);
  c.rotate(0.19);
  oval(c, 0, 0, 74, 35, "#daa565");
  for (const x of [-16, 4, 23, 41, 55]) {
    const y = Math.sqrt(1 - (x / 74) ** 2) * 33;
    line(c, `M${x} ${-y}q14 ${y} 0 ${2 * y}`, ink, 5);
  }
  c.restore();
  oval(c, 72, 0, 50, 44, ochre);
  oval(c, 17, 6, 39, 38, brass);
  oval(c, 8, 3, 24, 29, rust);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) dot(c, -6 + j * 7, -13 + i * 6.5, 1.3, wash(ink, 0.55));
  line(c, "M-7-22l-23-25-8-13M1-27l-9-23 3-11M16 42l-33 18-11 28", ink, 3);
  const wing = new Path2D("M73-14Q98-99 236-94Q288-83 246-53Q185-14 73-14Z");
  washShape(c, wing, C.water, 172, -51, 98, 48);
  line(c, "M75-15Q130-69 261-78M84-17L240-55M151-33l10-30m29-7 15 24", slate, 1.6);
  oval(c, -33, 91, 14, 7, brass);
  c.restore();
  if (m === "fly" || m === "scent") {
    for (let i = 0; i < 4; i++) oval(c, 34 + i * 21, 236 + (i % 2) * 8, 7, 7, brass);
    if (m === "scent") for (let i = 0; i < 3; i++) line(c, `M${20 + i * 14} 179q17-18 0-47t0-43`, green, 1.6);
    return;
  }
  const moved = m === "once";
  // One strong link in each pair. Move the middle one to the other
  // route without changing the total number of strong links.
  for (const x of [391, 465]) {
    for (let i = 0; i < 3; i++) {
      const y = 41 + i * 66;
      const strong = (x === 391) !== (moved && i === 1);
      line(c, `M${x} ${y}v66`, strong ? blue : slate, strong ? 6 : 1.5);
      line(c, `M${x} ${y}L${856 - x} ${y + 66}`, wash(slate, 0.56), 1.2);
    }
  }
  for (const x of [391, 465]) for (let i = 0; i < 4; i++) oval(c, x, 41 + i * 66, 11, 11, x === 391 && (!moved || i < 2) ? brass : slate);
  if (moved) circle(c, 465, 140, 19);
  if (m === "dial") note(c, 241, 268, tr("每秒 100 次", "100 pulses/s"), blue, 19);
  if (m === "once") note(c, 255, 268, "1 / 100", rust, 25);
}
function saturn(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.32);
  for (const i of [1.7, 1.85, 2.05]) line(c, ellipse(0, 0, r * i, r * i * 0.22), ochre, 2.1);
  oval(c, 0, 0, r, r * 0.92, brass);
  for (const i of [-0.52, -0.32, -0.22, 0.03, 0.16, 0.49])
    line(c, `M${-0.76 * r} ${r * i}q${r * 0.67} ${r * 0.23} ${1.54 * r} 0`, wash(ochre, 0.64), 1.6);
  for (const i of [1.7, 1.85, 2.05]) {
    const front = new Path2D();
    front.ellipse(0, 0, r * i, r * i * 0.22, 0, 0, Math.PI);
    line(c, front, ivory, 4);
    line(c, front, ochre, 1.6);
  }
  c.restore();
}
function ticket(c: Pen, m: string) {
  stars(c, 261, 131, 222, 108);
  saturn(c, 392, 95, 53);
  const twice = m === "secret" || m === "departure";
  for (let i = 0; i < (twice ? 2 : 1); i++) {
    c.save();
    c.translate(m === "arrive" ? 214 : 92 + 114 * i, 116);
    washShape(c, new Path2D("M-41 56Q-43 16-15 12L-15-2C-49-32-3-76 23-43L29-22L36-12H26L23 1L7 3V16Q39 21 40 56Z"), slate, 0, 0, 43, 59);
    line(c, "M-31-20Q-53-15-39 5Q-12 13-11-24L13-41M-15 12Q-2 33 7 16", ink, 2.4);
    c.restore();
  }
  if (m === "vote") return note(c, 241, 235, "35%     /     40%", ink, 28);
  c.save();
  c.translate(267, 220);
  c.rotate(-0.07);
  shape(c, "M-165-33H163V-9Q143 0 163 9V33H-165V9Q-144 0-165-9Z", brass);
  c.setLineDash([4, 4]);
  line(c, "M88-32V32", ink);
  c.setLineDash([]);
  note(c, -39, 0, tr("地球   →   土星", "Earth    →    Saturn"), ink, 22);
  note(c, 123, 0, "1", ink, 23);
  c.restore();
}
function cup(c: Pen, melt: boolean) {
  oval(c, 262, 239, 130, 16, slate);
  line(c, "M329 129C440 83 421 203 316 213", ink, 21);
  line(c, "M329 129C440 83 421 203 316 213", ivory, 16);
  const vessel = new Path2D("M160 107Q164 196 202 233Q255 253 317 230Q350 177 354 107Z");
  washShape(c, vessel, "#c98153", 254, 170, 99, 79);
  for (const i of [0, 6, 35, 40]) line(c, `M${170 + i * 0.28} ${145 + i}q88 28 ${176 - i * 0.55} 0`, ivory, 2.3);
  oval(c, 257, 108, 97, 24, ivory);
  oval(c, 257, 112, 80, 14, C.water);
  if (!melt) {
    shape(c, "M218 102L223 71L264 65L279 83L264 112L232 117Z", C.water);
    line(c, "M222 74L240 89L278 82M240 89L232 117", blue, 1.6);
    saturn(c, 92, 67, 31);
  } else oval(c, 263, 113, 18, 5, blue);
}
function quay(c: Pen, m: string) {
  if (m === "laughter" || m === "archive" || m === "lost") {
    music(c, 76, 105, [0, 1, 0, -1, 0, 1, 1, 0, -1], blue, 45, 18);
    music(c, 76, 204, [0, 1, 0, -1, 0, 1, -1, 0, 1], green, 45, 18);
    if (m !== "laughter") {
      fill(c, ellipse(345, 201, 24, 49), ivory);
      note(c, 345, 201, "?", rust, 35);
    }
    if (m === "lost") circle(c, 345, 201, 35);
  } else if (m === "names" || m === "childname") {
    shape(c, "M76 24H444V266H76Z", ivory);
    for (let j = 0; j < (m === "names" ? 2 : 3); j++) {
      const y = 70 + 72 * j;
      note(c, 188, y, j < 2 ? tr("母亲的名字", "Mother’s name") : tr("孩子的名字", "Child’s name"), ink, 20);
      line(c, `M288 ${y + 9}H412`, blue);
    }
  } else {
    cup(c, m === "melt" || m === "spare");
    if (m === "form") music(c, 183, 45, [0, 1, 0, -1, 0], blue, 36, 12);
  }
}

function tower(c: Pen, x: number, y: number, broken: boolean) {
  c.save();
  c.translate(x, y);
  line(c, "M-28 0L0-128L28 0M-15-60L18-50L-24-21L27-4M24-18L-21-43L10-72L-7-90L5-103", ink, 2.4);
  line(c, "M0-123V-165M-27-149H27M-18-158H18M-37-139H37", ink, 3);
  line(c, broken ? "M0-146Q51-129 43-96l-8 6M47-74l-4 6Q26-42 47-2" : "M0-146Q54-125 43-85T47-2", blue, 2.7);
  if (broken) circle(c, 41, -81, 20);
  c.restore();
}
function strait(c: Pen, m: string) {
  for (let i = 0; i < 18; i++) line(c, `M${19 + Math.sin(i) * 10} ${201 + i * 4}q52 -6 114 0t119 0t123 0t109 0`, wash(blue, 0.55), 0.8);
  for (const x of [94, 406]) {
    const d = new Path2D(`M${x - 88} 225q37-57 92-41t91 43q-78 24-183-2Z`);
    washShape(c, d, green, x, 216, 81, 37);
    tower(c, x, 194, x === 406 && (m === "broken" || m === "decisions" || m === "noboat"));
    c.drawImage(bird, x - 74, 156, 56, 47);
  }
  if (m === "boat" || m === "newisland" || m === "noboat") {
    shape(c, "M180 221H337L311 250H209Z", ochre);
    c.drawImage(bird, 208, 171, 58, 49);
    cog(c, 286, 199, 16);
    if (m !== "boat") {
      washShape(c, new Path2D("M214 286q24-17 50-14t43 15q-44 9-93-1Z"), green, 260, 281, 46, 9);
      note(c, 366, 280, tr("新岛", "New island"), green, 17);
      arrow(c, 260, 252, 260, 268, green, 2.4);
    }
  } else if (m === "screw" || m === "three") {
    circle(c, 403, 57, 22);
    cog(c, 267, 114, 34);
  } else if (m !== "broken" && m !== "decisions") {
    music(c, 178, 84, [1, 0, -1, 1, 0], blue, 38);
    arrow(c, 167, 142, 336, 142, green, 2.5);
  }
}
function partners(c: Pen, m: string) {
  cell(c, 250, 146, 278);
  oval(c, 202, 140, 53, 53, slate);
  const n = m === "crowd" ? 11 : 3;
  for (let i = 0; i < n; i++) {
    const x = i < 3 ? 303 : 145 + (i % 4) * 63,
      y = i < 3 ? 84 + i * 60 : 89 + Math.floor((i - 3) / 4) * 108;
    c.save();
    c.translate(x, y);
    c.rotate(0.75 * Math.sin(i * 0.84));
    oval(c, 0, 0, 38, 20, brass);
    line(c, "M-30 0Q-25-22-19 4T-9-4T2 4T13-3T25 5", ochre, 2.4);
    c.restore();
  }
  if (m === "terms") {
    arrow(c, 237, 103, 267, 89, green, 2.5);
    arrow(c, 280, 184, 244, 160, ochre, 2.5);
    note(c, 428, 209, "ATP", ochre);
  }
  if (m === "checks") circle(c, 250, 146, 135, rust);
}
function wire(c: Pen, m: string) {
  if (m === "supper" || m === "grandma") {
    oval(c, 254, 148, 218, 111, ochre);
    oval(c, 254, 148, 182, 86, ivory);
    for (let i = 0; i < 37; i++) {
      const x = 142 + (i % 10) * 25,
        y = 102 + Math.floor(i / 10) * 31;
      dot(c, x, y, 5, i === 36 ? rust : blue);
      if (i === 36 && m === "grandma") circle(c, x, y, 13);
    }
    note(c, 405, 189, "37", rust);
  } else {
    stars(c, 258, 126, 240, 108);
    star(c, 419, 91, 22);
    tower(c, 91, 241, false);
    line(c, "M141 108Q334-13 399 81", ochre, 1.7);
    if (m === "waking") watch(c, 269, 169, 82, 0, 3);
    else music(c, 216, 155, [0, 1, -1, 1], blue, 35);
  }
}

function messengers(c: Pen, m: string) {
  if (m === "delay" || m === "ouch") {
    const limb = new Path2D(
      "M156 11Q126 67 162 157L144 194Q127 245 196 233Q263 211 329 225C407 240 433 202 380 196Q301 181 238 135L256 16",
    );
    washShape(c, limb, "#df9874", 248, 118, 139, 112);
    line(c, "M178 12L203 153Q262 205 341 207M331 212l-74-6Q186 206 185 156L164 26", blue, 3.3);
    arrow(c, 195, 123, 183, 63, blue, 3);
    arrow(c, 228, 47, 217, 123, rust, 3);
    shape(c, "M303 270L327 227L348 270Z", slate);
    if (m === "ouch") circle(c, 326, 223, 28);
    return;
  }
  // Portraits are enlarged independently. The measurements below are
  // conduction speeds, not the relative dimensions of the silhouettes.
  const elephant = new Path2D(
    "M48 134C21 34 131 22 203 53Q245 29 266 69L281 162Q294 191 304 157Q315 218 277 205Q266 200 250 111L230 123L221 201H184L177 143Q133 170 95 141L84 201H48Q63 151 48 134Z",
  );
  washShape(c, elephant, slate, 159, 119, 131, 87);
  line(c, "M49 89Q33 119 31 169L23 187M96 135L99 192h19l6-42M217 147L226 193H244L237 127M264 122l-8 3m12 10-8 3m12 12-9 2", ink, 2);
  washShape(c, new Path2D("M213 59C163 13 131 89 196 136Q212 140 224 99Z"), slate, 194, 91, 37, 46);
  dot(c, 241, 77, 3.8, ink);
  const shrew = new Path2D("M341 168Q344 115 415 133L453 161L499 178L450 186L436 190L445 201H420L406 189L376 187L381 202H362L354 183Z");
  washShape(c, shrew, ochre, 408, 165, 80, 35);
  line(c, "M352 178Q300 168 319 221M421 149q-16-28-21-3Q401 158 416 159M448 173l36-10m-35 14 33 11", ink, 1.7);
  dot(c, 439, 157, 3.4, ink);
  note(c, 157, 249, "70 m/s", blue, 25);
  note(c, 413, 249, "42 m/s", blue, 25);
}
function distance(c: Pen, m: string) {
  stars(c, 260, 141, 224, 126);
  if (m === "galaxy") {
    const rng = brushRandom(260);
    for (let i = 0; i < 1080; i++) {
      const r = 195 * Math.sqrt(rng()),
        a = r * 0.022 + Math.floor(rng() * 3) * 2.094 + rng() * 0.34;
      dot(c, 258 + r * Math.cos(a), 132 + 0.46 * r * Math.sin(a) + rng() * 7, rng() * 1.9, i % 4 ? blue : ochre);
    }
    arrow(c, 56, 237, 465, 237, ink);
    note(c, 260, 263, tr("约 10 万光年", "About 100,000 light-years"));
  } else {
    if (m === "light") {
      oval(c, 253, 147, 94, 94, C.membrane);
      line(c, ellipse(253, 147, 94, 21), ochre, 3.5);
      line(c, ellipse(253, 147, 35, 94), wash(ink, 0.58), 1);
    } else {
      star(c, 94, 138, 38);
      if (m === "nearstar") star(c, 423, 138, 27);
      else oval(c, 423, 138, 21, 21, blue);
      arrow(c, 155, 138, 378, 138, ochre, 3);
      note(c, 265, 220, m === "nearstar" ? tr("四年多", "Over four years") : tr("八分多钟", "Over eight minutes"));
    }
  }
}
function metronome(c: Pen, m: string) {
  c.drawImage(bird, 21, 80, 104, 87);
  c.save();
  c.translate(502, 80);
  c.scale(-1, 1);
  c.drawImage(bird, 0, 0, 104, 87);
  c.restore();
  shape(c, "M198 190L241 28H277L321 190Z", ochre);
  shape(c, "M239 146L251 39H267L280 146Z", ivory);
  for (let j = 0; j < 14; j++) line(c, `M250 ${46 + j * 7}h${j % 3 ? 8 : 14}`, ink);
  c.save();
  c.translate(259, 168);
  c.rotate(m === "late" ? 0.37 : -0.42);
  line(c, "M0 8V-151", ink, 3.2);
  const y = m === "slower" || m === "late" ? -116 : -53;
  shape(c, `M-10 ${y - 10}h20v20h-20Z`, slate);
  c.restore();
  oval(c, 259, 168, 8, 8, brass);
  watch(c, 376, 52, 25, 0.8);
  arrow(c, 78, 215, 443, 215, ochre, 2.7);
  if (m === "late" || m === "roundtrip") arrow(c, 443, 239, 78, 239, blue, 2.7);
  if (m === "proxy") c.drawImage(bird, 122, 122, 70, 59);
  note(c, 263, 270, tr("相隔一万光年", "10,000 light-years apart"), ink, 20);
}
function glass(c: Pen, m: string) {
  const roof = new Path2D("M43 199L93 90L179 38H327L427 81L479 202Z");
  washShape(c, roof, C.water, 268, 125, 227, 96);
  for (let i = 0; i < 5; i++) {
    const x = 155 + i * 49;
    shape(c, `M${x} 192v-66q-30 4-36-38q33 2 36 38q10-37 34-23q-9 25-34 28Z`, green);
    line(c, `M${x} 187v-59l-25-28m25 33 24-23`, green);
  }
  shape(c, "M46 199Q254 148 476 199L469 238H52Z", ochre);
  for (let i = 0; i < 8; i++) line(c, `M${45 + i * 62} 199L${177 + i * 21.4} 38`, wash(blue, 0.73), 1.45);
  line(c, "M96 90L426 82M66 149L453 142", blue, 1.8);
  if (m === "wall" || m === "concrete") {
    note(c, 233, 218, "CO₂", ink, 23);
    arrow(c, 270, 212, 397, 180, blue, 2.2);
    if (m === "concrete") circle(c, 433, 176, 30);
  }
  if (m === "oxygen") note(c, 258, 266, "O₂    21%  →  14%", rust, 24);
}
function reserves(c: Pen, m: string) {
  stars(c, 260, 125, 225, 105);
  star(c, 121, 112, 50);
  for (let i = 0; i < 9; i++) {
    const x = 51 + 46 * i,
      y = 225;
    if (m !== "ration" || i < 4) oval(c, x, y, 17, 12, brass);
    else line(c, ellipse(x, y, 17, 12), slate);
  }
  if (m === "hours") note(c, 348, 107, tr("约几个小时", "A few hours"), ink, 26);
  else {
    for (let i = 0; i < 5; i++) {
      const x = 245 + i * 49,
        w = m === "winter" || m === "ration" ? 16 : 20 - 3.4 * i;
      line(c, `M${x} 147v-58`, slate);
      oval(c, x, 133, w, w, blue);
    }
  }
}
function paper(c: Pen, m: string) {
  if (m === "shed" || m === "colder") {
    const cold = m === "colder";
    watch(c, 137, 153, 78, cold ? 2.4 : 0.52);
    shape(c, "M300 121H432V229H300Z", cold ? blue : slate);
    line(c, "M318 153h96M318 175h96M318 197h58", ink, 2);
    for (let j = 0; j < (cold ? 1 : 3); j++) line(c, `M${334 + j * 32} 108q13-6 0-15t0-18`, rust, 2);
    note(c, 452, 96, "z", ink, 24);
    note(c, 470, 73, "z", ink, 18);
    return;
  }
  if (m === "sleep" || m === "four") {
    watch(c, 161, 153, 91, 0.52);
    if (m === "four") pen(c, 293, 201);
    else for (let j = 0; j < 10; j++) for (let k = 0; k < 10; k++) dot(c, 308 + j * 17, 74 + k * 17, 6, j === 0 && k < 2 ? slate : ochre);
    return;
  }
  if (m === "missing") {
    shape(c, "M71 42L419 31L453 253L85 265Z", ivory);
    for (let i = 1; i <= 5; i++) {
      note(c, 117, 46 + i * 36, String(i), i === 5 ? rust : ink);
      if (i < 5) line(c, `M150 ${46 + i * 36}h${230 - i * 14}`, blue, 3);
    }
    pen(c, 306, 227);
    return;
  }
  const count = m === "halfpage" ? 1 : m === "quarter" ? 2 : m === "eighth" ? 3 : 0;
  const width = 390 / 2 ** count;
  shape(c, `M${455 - width} 46H455V234H${455 - width}Z`, brass);
  for (let i = 0; i < count; i++) {
    const s = 390 / 2 ** (i + 1),
      x = 455 - 2 * s - 11;
    c.save();
    c.translate(x, 52 + i * 3);
    c.rotate(-0.055);
    shape(c, `M0 0H${s - 8}l5 26-5 5 4 58-5 15 5 21-4 63H0Z`, ivory);
    c.restore();
  }
  if (count) note(c, 260, 268, `1 / ${2 ** count}`, ink, 22);
}
function horizon(c: Pen, m: string) {
  stars(c, 216, 138, 175, 116);
  if (m === "forever") {
    note(c, 165, 144, tr("永远", "Forever"), ink, 33);
    pen(c, 260, 157);
  } else if (m === "fridge") {
    shape(c, "M317 58H448V228H317Z", slate);
    line(c, "M317 122H448M332 94V112M332 135V159", ink, 3);
    for (let j = 0; j < 3; j++) line(c, `M${359 + j * 21} 46q13-6 0-15t0-18`, rust, 2);
  } else if (m === "warm") {
    shape(c, "M378 183V53Q390 30 402 53V183Q434 232 390 244Q347 235 378 183Z", ivory);
    for (let i = 0; i < 12; i++) line(c, `M404 ${56 + i * 11}h${i % 2 ? 10 : 18}`, ink);
    dot(c, 390, 211, 22, rust);
    line(c, "M390 200V172", rust, 7);
    note(c, 259, 239, "> 0 K", ink);
  } else {
    c.setLineDash([5, 6]);
    circle(c, 223, 137, 117, blue);
    c.setLineDash([]);
    star(c, 217, 131, 15);
    star(c, 442, 115, 12);
    arrow(c, 417, 115, 366, 115, ochre, 3);
    arrow(c, 269, 165, 323, 165, blue, 2.4);
  }
}
function receiver(c: Pen, m: string) {
  stars(c, 250, 140, 229, 123);
  if (m === "laststar") star(c, 399, 85, 19);
  c.drawImage(bird, 54, 84, 178, 148);
  shape(c, "M311 137L290 239H377L345 137Z", slate);
  const dish = new Path2D("M263 72Q262 204 417 154Q325 140 263 72Z");
  washShape(c, dish, C.membrane, 339, 125, 74, 47);
  line(c, "M303 142L369 60L372 157", ink, 2.2);
  dot(c, 369, 60, 7, m === "on" ? green : ink);
  if (m === "on")
    for (const r of [23, 36, 49]) {
      const a = new Path2D();
      a.arc(369, 60, r, -2, -0.25);
      line(c, a, green, 3);
    }
  if (m === "sung") music(c, 65, 67, [0, 1, 0, -1, 0], blue, 33);
  for (let i = 0; i < 2; i++) {
    const x = 226 + i * 36;
    if ((i === 0 && !["on", "sung"].includes(m)) || m === "laststar" || m === "darksky") oval(c, x, 260, 13, 9, brass);
    else line(c, ellipse(x, 260, 13, 9), slate, 1);
  }
}
function calendars(c: Pen, m: string) {
  if (m === "child" || m === "milk") {
    shape(c, "M62 222Q98 121 160 65Q225 102 244 187L163 253Z", C.water);
    oval(c, 161, 101, 46, 45, "#ebae92");
    line(c, "M139 99q6 7 12 0M171 99q6 7 12 0M155 123q7 4 12 0M95 167Q155 166 215 124M85 186Q135 185 226 146", ink, 2);
    if (m === "child") note(c, 359, 132, "KJ", blue, 42);
    else {
      part(c, 402, 156, 119);
      for (const y of [95, 152, 209]) {
        oval(c, 300, y, 11, 11, blue);
        for (let i = 0; i < 3; i++) oval(c, 300 + 12 * Math.sin(2 * i), y + 12 * Math.cos(2 * i), 4, 4, ivory);
      }
      line(c, "M321 152h21m-12-13v26", rust, 3);
      note(c, 300, 257, tr("氨", "Ammonia"), rust, 19);
      note(c, 412, 257, tr("酶", "Enzyme"), blue, 19);
    }
    return;
  }
  for (const i of [0, 1]) {
    const x = 49 + i * 242;
    shape(c, `M${x} 70h178v165h-178Z`, slate);
    shape(c, `M${x - 5} 65h178v163h-178Z`, ivory);
    fill(c, `M${x - 5} 65h178v40h-178Z`, i ? rust : blue);
    for (const j of [24, 140]) oval(c, x + j, 59, 6, 16, ochre);
    note(c, x + 84, 85, i ? tr("病房", "Ward") : tr("实验室", "Lab"), ivory, 19);
    for (let j = 0; j < 28; j++) dot(c, x + 22 + (j % 7) * 21, 132 + Math.floor(j / 7) * 22, 3.7, slate);
    if (m === "yes" || (m === "labday" && !i) || m === "wardday" || m === "months")
      circle(c, x + (m === "yes" ? 22 : 85), m === "yes" ? 132 : 176, 10, rust);
    if ((m === "labday" && !i) || (m === "wardday" && i)) shape(c, `M${x + 119} 229l54-49-8 41Z`, brass);
  }
  if (m === "months") note(c, 260, 268, tr("约七个月大", "About seven months old"), ink, 19);
}
function eye(c: Pen, m: string) {
  const globe = new Path2D("M95 144C97 16 283-24 348 80Q400 149 347 225C256 324 98 260 95 144Z");
  washShape(c, globe, C.water, 230, 146, 147, 124);
  oval(c, 133, 148, 21, 64, slate);
  line(c, "M139 65Q251-20 340 86Q368 130 354 170M345 197Q283 304 155 228", blue, 10);
  line(c, "M136 58Q255-30 347 82Q379 132 360 175M352 202Q282 318 150 236", ink, 1.8);
  line(c, "M203 60Q364 38 342 179Q387 201 465 202M205 235Q292 272 338 183Q388 221 461 223", ochre, 7);
  for (let i = 0; i < 5; i++) line(c, `M344 ${181 + i * 2}Q378 ${201 + i * 4} 466 ${204 + i * 4}`, ink, 1);
  if (m !== "detour") {
    dot(c, 42, 79, 11, rust);
    line(c, "M42 79L134 107L345 184M42 79L132 169L345 184", rust, 1.6);
    circle(c, 347, 184, 24);
  } else arrow(c, 394, 165, 458, 165, ochre, 3);
}
