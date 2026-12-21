import { tr } from "../../i18n";
import { channel, ion, K } from "../../sims/cable-art";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, hatch, line, plate, type Pen } from "../../sims/illustration";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bead, protein } from "../../sims/molecular-art";
import { ellipse, note, washShape } from "./plate";

const ink = C.ink, blue = C.membrane, red = C.selfish, gold = C.energy, green = C.ok;
const brown = mix(C.proton, ink, .46), flesh = mix(C.proton, C.paper, .56);
const slate = mix(blue, ink, .45), ochre = mix(gold, ink, .38);
const paints = [blue, red, green, gold, C.machine, C.proton];
const cells = paints.map(colour => cellStamp(mix(colour, C.paper, .36)));
const ligand = protein(gold), signal = bead(gold);
const random = (n: number) => brushRandom(1755 + n);

export function learningDrawing(name: string, mark: string) {
  const canvas = plate(520, 292, c => {
    bloom(c, 185, 150, 195, 114, blue, .08, 44);
    bloom(c, 387, 124, 135, 106, gold, .09, 33);
    draw(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function shape(c: Pen, path: string, colour: string, x: number, y: number, w: number, h: number) {
  washShape(c, new Path2D(path), colour, x, y, w, h);
}
function oval(c: Pen, x: number, y: number, w: number, h: number, colour: string) {
  washShape(c, ellipse(x, y, w, h), colour, x, y, w, h);
}
function stroke(c: Pen, d: string, colour: string, width: number) {
  line(c, d, mix(ink, colour, .34), width + 2.2);
  line(c, d, colour, width);
  line(c, d, wash(C.paper, .48), width * .32);
}
function cell(c: Pen, x: number, y: number, radius: number, i = 0) {
  c.drawImage(cells[i], x - radius, y - radius, radius * 2, radius * 2);
}
function circleAround(c: Pen, x: number, y: number, r: number) {
  line(c, ellipse(x, y, r), C.paper, 5);
  line(c, ellipse(x, y, r), red, 2.6);
}
function draw(c: Pen, name: string, m: string) {
  switch (name) {
    case "shelf": return shelf(c, m);
    case "ring": return chemistry(c, m);
    case "grip": return grip(c, m);
    case "mould": return mould(c, m);
    case "keys": return keys(c, m);
    case "bcell": return lineage(c, m);
    case "pages": return pages(c, m);
    case "chains": return chains(c, m);
    case "calendar": return calendar(c, m);
    case "node": return node(c, m);
    case "micrograph": return stained(c, m);
    case "script": return copying(c, m);
    case "checkpoint": return checkpoint(c, m);
    case "chest": return chest(c, m);
    case "album": return album(c, m);
    case "survivors": return survivors(c, m);
    case "dog": return dog(c, m);
    case "frog": return frog(c, m);
    case "bundle": return bundle(c, m);
    case "patch": return patch(c, m);
    case "fuse": return fuse(c);
    case "squid": return squid(c, m);
    case "calculator": return calculator(c, m);
    case "wrap": return wrap(c, m);
    case "synapse": return synapse(c, m);
    case "cortex": return cortex(c, m);
    case "addresses": return addresses(c, m);
    case "arbour": return arbour(c, m);
    case "hippocampus": return hippocampus(c, m);
    case "cut": return skin(c, m);
    default: throw new Error("Unknown learning plate: " + name);
  }
}

function rabbit(c: Pen, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const fur = mix(C.machine, C.paper, .57);
  oval(c, -94, 14, 20, 21, C.paper);
  shape(c, "M-71 45C-127 26 -88 -47 -35 -51Q-5 -55 27 -34L55 -54L63 -16Q75 6 57 24L66 42Q81 42 84 52H44L29 22Q15 36 -9 35L9 48Q12 57 -9 54Z", fur, -10, 0, 90, 56);
  shape(c, "M37 -44Q-16 -94 -10 -145C20 -153 42 -86 55 -62Z", fur, 26, -98, 35, 55);
  shape(c, "M52 -56Q27 -137 52 -165Q79 -153 67 -61Z", fur, 54, -112, 20, 55);
  shape(c, "M56 -69Q40 -130 53 -150Q70 -137 62 -77Z", flesh, 56, -113, 10, 40);
  shape(c, "M23 -37C20 -76 64 -85 86 -58L105 -34Q108 -20 85 -18Q34 -1 23 -37Z", fur, 63, -41, 39, 33);
  line(c, "M-57 42Q-80 23 -62 -1C-30 -26 -3 9 -26 34L-3 51M72 -22L93 -26M102 -35Q96 -29 104 -26", brown, 1.8);
  for (let i = 0; i < 6; i++) line(c, `M87 -28l30 ${i * 4 - 12}`, ink, .82);
  dot(c, 73, -50, 6.4, ink);
  dot(c, 75, -52, 2, C.paper);
  dot(c, 103, -34, 3.5, red);
  for (let j = 0; j < 25; j++) line(c, `M${-78 + j * 4} ${-19 + 11 * Math.cos(j)}l8 -11`, wash(brown, .44), .8);
  c.restore();
}

function shelf(c: Pen, m: string) {
  rabbit(c, 129, 186, .96);
  if (m === "opening" || m === "bug") {
    for (let i = 0; i < (m === "bug" ? 4 : 1); i++) {
      c.save();
      c.translate(316 + (i % 2) * 115, 94 + Math.floor(i / 2) * 100);
      c.rotate(i % 2 ? .33 : -.32);
      shape(c, "M-19 -17H19A17 17 0 0 1 19 17H-19A17 17 0 0 1 -19 -17Z", green, 0, 0, 37, 17);
      line(c, "M-22 3q10 -20 20 -4t20 -4M35 1q10 13 17 1t18 2", slate, 1.6);
      c.restore();
    }
    return;
  }
  for (const y of [118, 244]) {
    shape(c, `M260 ${y}h240v8H260Z`, brown, 380, y, 120, 8);
    for (let j = 0; j < 4; j++) {
      const x = 292 + j * 57;
      c.save();
      c.translate(x, y - 3);
      const d = "M-9 -72V-54L-21 -43V0H21V-43L9 -54V-72Z";
      shape(c, d, paints[(j + (y === 118 ? 0 : 2)) % 6], 0, -37, 22, 36);
      fill(c, "M-17 -36H17V-12H-17Z", C.paper);
      line(c, "M-10 -29H10M-9 -24H6M-7 -19H8", ink, 1.15);
      shape(c, "M-8 -69L-10 -81H10L8 -69Z", brown, 0, -76, 10, 8);
      c.restore();
    }
  }
  if (m === "synthetic") circleAround(c, 349, 202, 48);
}

// The six carbon sites stay fixed. The acid group moves, with the carrier
// always attached to the uppermost vertex.
function ring(c: Pen, x: number, y: number, r: number, position: number, carrier = true) {
  const X = (i: number) => x + r * Math.sin(i * Math.PI / 3);
  const Y = (i: number) => y - r * Math.cos(i * Math.PI / 3);
  for (let i = 0; i < 6; i++) {
    line(c, `M${X(i)} ${Y(i)}L${X(i + 1)} ${Y(i + 1)}`, slate, 3);
    dot(c, X(i), Y(i), r * .115, slate);
  }
  line(c, ellipse(x, y, r * .57), slate, 1.8);
  if (carrier) {
    line(c, `M${x} ${y - r}v${-r * .49}`, ink, 2.8);
    ligand(c, x, y - 1.79 * r, r * 1.31);
  }
  if (position) {
    const a = position * Math.PI / 3;
    const dx = Math.sin(a) * r * .57, dy = -Math.cos(a) * r * .57;
    line(c, `M${X(position)} ${Y(position)}l${dx} ${dy}`, brown, 3);
    oval(c, X(position) + dx, Y(position) + dy, .25 * r, .25 * r, red);
  }
}
function chemistry(c: Pen, m: string) {
  if (m === "variants") {
    for (let j = 1; j <= 3; j++) {
      const x = 161 * j - 63;
      ring(c, x, 140, 47, j);
      note(c, x, 257, [tr("隔壁", "Adjacent"), tr("隔一角", "One between"), tr("正对面", "Opposite")][j - 1], ink, 18);
    }
  } else if (m === "drop" || m === "antibodies") {
    oval(c, 260, 143, 181, 116, flesh);
    const rng = random(3);
    for (let i = 0; i < 22; i++) {
      const angle = rng() * 6.28, r = Math.sqrt(rng());
      const x = 260 + r * 155 * Math.cos(angle), y = 143 + r * 91 * Math.sin(angle);
      oval(c, x, y, 18, 12, red);
      line(c, ellipse(x, y, 10, 5), brown);
    }
    if (m === "antibodies") for (const x of [163, 260, 349]) antibody(c, x, 202 - (x === 260 ? 38 : 0), .64, blue);
  } else if (m === "blood" || m === "protein") {
    ligand(c, 200, 133, 205);
    line(c, "M271 151L325 164", ink, 3);
    c.save();
    c.translate(360, 165);
    c.rotate(-Math.PI / 2);
    ring(c, 0, 0, 32, 3, false);
    c.restore();
    if (m === "protein") {
      note(c, 190, 264, tr("蛋白质", "Protein"), ochre);
      note(c, 369, 93, tr("小分子", "Small molecule"), slate, 18);
    }
  } else ring(c, 260, 159, 61, 0, m === "top");
}
function antibody(c: Pen, x: number, y: number, size: number, colour: string, light = true) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    stroke(c, "M7 2V-57Q9 -66 19 -76L56 -113", colour, 11);
    if (light) stroke(c, "M36 -70L75 -109", gold, 10);
    line(c, "M55 -109L57 -119L64 -115", ink, 2);
    c.restore();
  }
  c.restore();
}
function grip(c: Pen, m: string) {
  ring(c, 248, 126, 48, m === "miss" ? 1 : 3);
  shape(c, "M128 241L185 145L207 151L224 173Q239 174 235 197Q247 231 262 201L268 172L290 152L310 145L383 241L331 271L276 222Q247 249 219 224L171 266Z", blue, 251, 209, 123, 65);
  if (m === "contacts" || m === "miss") {
    circleAround(c, 248, 201, 22);
    if (m === "miss") arrow(c, 382, 96, 329, 91, red, 2);
  }
  if (m === "self") note(c, 411, 58, tr("自身蛋白", "Self protein"), red, 19);
}
function mould(c: Pen, m: string) {
  ring(c, 263, 122, 49, 3);
  const flat = m !== "formed";
  const chain = flat ? "M62 223Q100 255 139 232T220 235T300 224T385 233T466 227" : "M67 234Q134 254 177 133Q197 113 215 150L229 178Q248 183 245 201Q264 242 282 199L299 168L318 149Q350 86 372 174T459 219";
  stroke(c, chain, blue, 13);
  if (!flat) circleAround(c, 263, 198, 24);
}
function key(c: Pen, x: number, y: number, variant: number) {
  c.save();
  c.translate(x, y);
  const bits = Array.from({length: 5}, (_, j) => (variant >> j) & 1);
  shape(c, "M-13 -6H68V7" + bits.map((_, k) => {
    const j = 4 - k;
    return `H${20 + 11 * j}V${bits[j] ? 20 : 11}h-9V7`;
  }).join("") + "H-13Z", gold, 30, 6, 43, 13);
  oval(c, -22, 0, 16, 16, gold);
  dot(c, -22, 0, 7, C.paper);
  c.restore();
}
function keys(c: Pen, m: string) {
  if (m === "both" || m === "lifetime") {
    for (const [x, y] of [[74, 104], [166, 103], [74, 195], [166, 195]]) bcell(c, x, y, 32, 0);
    arrow(c, 268, 146, 443, 146, slate, 10);
    for (const x of [277, 452]) cell(c, x, 146, 39, 2);
    return;
  }
  for (let j = 0; j < 9; j++) key(c, 83 + (j % 3) * 157, 57 + Math.floor(j / 3) * 82, 5 + j * 3);
  if (m === "choice") circleAround(c, 253, 143, 61);
  if (m === "estimate") note(c, 260, 270, tr("一千万至十亿种", "10 million to a billion"), slate);
  if (m === "pieces") for (let j = 0; j < 12; j++) dot(c, 95 + 30 * j, 266, 7, paints[j % 3]);
}
function bcell(c: Pen, x: number, y: number, radius: number, colour: number) {
  cell(c, x, y, radius, colour);
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 9; i++) {
    c.rotate(Math.PI * 2 / 9);
    antibody(c, 0, -radius * .84, radius / 230, paints[colour]);
  }
  c.restore();
}
function lineage(c: Pen, m: string) {
  if (m === "display" || m === "memory") bcell(c, 260, 144, 97, 0);
  else if (m === "two") {
    bcell(c, 137, 146, 79, 0);
    bcell(c, 382, 146, 79, 1);
  } else {
    bcell(c, 73, 149, 45, 0);
    for (const side of [-1, 1]) {
      const y = 149 + side * 68;
      arrow(c, 129, 149, 176, y, slate, 2.6);
      bcell(c, 220, y, 34, 0);
      if (m === "pair") continue;
      for (const k of [-1, 1]) {
        arrow(c, 266, y, 318, y + k * 32, blue, 2);
        bcell(c, 353, y + k * 32, 24, 0);
      }
    }
    if (m === "secrete") for (let j = 0; j < 8; j++) antibody(c, 422 + (j % 2) * 52, 68 + 53 * Math.floor(j / 2), .25, blue);
    if (m === "remember") for (const y of [48, 249]) circleAround(c, 353, y, 36);
  }
}
function chains(c: Pen, m: string) {
  const heavy = m === "heavy";
  antibody(c, 258, 247, 1.66, blue, !heavy);
  if (heavy || m === "light") {
    line(c, heavy ? "M141 180H213L243 206" : "M81 112H121L143 94", ink, 1.3);
    note(c, heavy ? 140 : 91, heavy ? 157 : 137, heavy ? tr("重链", "Heavy") : tr("轻链", "Light"), heavy ? slate : ochre);
  }
  if (m === "tip" || m === "bound" || m === "spare") {
    for (const x of [151, 365]) {
      circleAround(c, x, 60, 36);
      if (m !== "tip") ligand(c, x, 45, 32);
    }
  }
}

function pages(c: Pen, m: string) {
  const bar = (x: number, y: number, length: number, a?: number, b?: number) => {
    stroke(c, `M${x} ${y}h${length}`, C.water, 21);
    for (let k = 3; k < length; k += 6) line(c, `M${x + k} ${y - 6}v12`, slate, .85);
    if (a) stroke(c, `M${a} ${y}h40`, blue, 21);
    if (b) stroke(c, `M${b} ${y}h40`, gold, 21);
  };
  const apart = ["basel", "two", "apart", "pages", "cut", "join"].includes(m);
  const show = m !== "basel" && m !== "two";
  note(c, 260, 37, tr("胚胎", "Embryo"));
  if (apart) bar(57, 86, 406, show ? 126 : undefined, show ? 354 : undefined);
  else {
    bar(35, 86, 191, 121);
    bar(277, 86, 206, undefined, 354);
  }
  if (m === "basel") return;
  note(c, 260, 158, tr("造抗体的细胞", "Antibody-producing cell"), ink, 19);
  if (["two", "apart", "cuts"].includes(m)) {
    note(c, 260, 220, "?", brown, 42);
    return;
  }
  if (m === "cut" || m === "pages") {
    bar(57, 218, 116, 126);
    bar(348, 218, 115, undefined, 354);
    if (m === "cut") {
      stroke(c, "M195 228Q257 316 326 228", C.machine, 15);
      arrow(c, 166, 185, 226, 185, red, 2.6);
      arrow(c, 354, 185, 294, 185, red, 2.6);
    } else bar(185, 218, 150);
  } else {
    bar(183, 218, 154, 210, 261);
    if (m === "short") line(c, "M173 246v10H347v-10", red, 2);
  }
}
function virus(c: Pen, x: number, y: number, changed: boolean) {
  oval(c, x, y, 49, 49, C.machine);
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 14; i++) {
    c.rotate(2 * Math.PI / 14);
    line(c, "M0 42V64", ink, 2);
    if (changed) shape(c, "M-7 64L0 73L7 64L0 56Z", red, 0, 64, 7, 8);
    else dot(c, 0, 64, 6, blue);
  }
  line(c, "M-22 9Q-29 -25 -7 -17T8 13T31 -4M-23 22Q6 0 19 26", ink, 2);
  c.restore();
}
function calendar(c: Pen, m: string) {
  if (m === "flu" || m === "season" || m === "rehearsal") {
    virus(c, 127, 121, false);
    if (m !== "rehearsal") note(c, 127, 231, "1918");
    arrow(c, 206, 121, 300, 121, ink, 2.7);
    if (m === "season") {
      virus(c, 389, 121, true);
      note(c, 389, 231, tr("下一季", "Next season"));
    } else bcell(c, 386, 121, 53, 0);
    return;
  }
  if (m === "ratios" || m === "dose") {
    for (const [j, value] of [60, 250, 100].entries()) {
      const y = 50 + j * 78;
      rabbit(c, 60, y + 16, .31);
      line(c, `M121 ${y}h263`, wash(ink, .15), 2);
      stroke(c, `M121 ${y}h${value}`, blue, 14);
      note(c, 442, y, "≈ " + value + "×", slate, 20);
    }
    if (m === "dose") note(c, 267, 265, tr("高剂量组几乎没变", "Little change at the highest dose"), brown, 18);
    return;
  }
  rabbit(c, 145, 197, .97);
  if (m === "weeks") {
    for (const x of [307, 430]) {
      shape(c, `M${x - 19} 48v131a19 19 0 0 0 38 0V48Z`, C.water, x, 123, 20, 77);
      fill(c, `M${x - 16} 106v73a16 16 0 0 0 32 0v-73Z`, wash(red, .74));
      line(c, ellipse(x, 48, 23, 6), slate, 2);
      note(c, x, 237, x < 400 ? tr("第 2 周", "Week 2") : tr("第 8 周", "Week 8"));
    }
  } else {
    ligand(c, 376, 106, 95);
    antibody(c, 326, 246, 1, blue);
    if (m === "antigen") note(c, 379, 36, tr("抗原", "Antigen"), ochre);
  }
}
function node(c: Pen, m: string) {
  if (m === "scarce" || m === "few" || m === "many") {
    for (let j = 0; j < 4; j++) bcell(c, 85 + j * 117, 209, 42, j);
    for (let j = 0; j < (m === "many" ? 16 : 2); j++) ligand(c, 75 + (j % 8) * 51 + (m === "many" ? 0 : 164), 56 + 40 * Math.floor(j / 8), 34);
    return;
  }
  const d = "M63 11L64 82Q62 158 20 215L13 279H225L215 215Q172 160 172 82V11";
  shape(c, d, flesh, 118, 156, 113, 152);
  for (const x of [71, 161]) {
    line(c, `M${x} 33q-15 86 7 169`, green, 4);
    for (let k = 0; k < 4; k++) oval(c, x - 5, 67 + k * 37, 9, 13, green);
  }
  line(c, "M168 98L286 40M168 119L286 242", ink, 1.4);
  oval(c, 376, 142, 112, 114, C.water);
  const rng = random(41);
  for (let i = 0; i < 140; i++) {
    const a = rng() * 6.28, r = Math.sqrt(rng()) * 99;
    cell(c, 376 + r * Math.cos(a), 142 + r * Math.sin(a), 9, i % 3);
  }
  if (m === "centre") circleAround(c, 414, 102, 45);
}
function stained(c: Pen, m: string) {
  const rng = random(68);
  for (const x of [135, 384]) {
    oval(c, x, 128, 108, 105, slate);
    for (let j = 0; j < 170; j++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 96;
      const dx = x + r * Math.cos(a), dy = 128 + r * Math.sin(a);
      const f = m === "later" && x < 260 && j % 15 ? 2 : j % 6;
      cell(c, dx, dy, 9, f);
    }
  }
  note(c, 260, 265, tr("生发中心 · 染色示意", "Germinal centres · schematic"), ink, 18);
}
function copying(c: Pen, m: string) {
  const s = "AGCTTGCTATGAC";
  for (let row = 0; row < 2; row++) {
    const y = 78 + 133 * row;
    line(c, `M31 ${y + 23}H488`, blue, 2);
    for (let i = 0; i < s.length; i++) {
      const x = 50 + i * 35, change = row && i === 7 && m === "error";
      note(c, x, y, change ? "C" : s[i], change ? red : slate, 26);
      if (change) circleAround(c, x, y, 21);
    }
  }
  arrow(c, 258, 113, 258, 171, ink, 2);
}
function checkpoint(c: Pen, m: string) {
  bcell(c, 123, 141, 81, 0);
  cell(c, 396, 141, 80, 2);
  note(c, 123, 139, "B", ink, 35);
  note(c, 396, 139, "T", ink, 35);
  stroke(c, "M210 139h31v-17m0 17v17", blue, 8);
  ligand(c, 265, 139, 38);
  if (m === "help") {
    stroke(c, "M322 139h-25l-11 -13M297 139l-11 13", green, 8);
    arrow(c, 345, 218, 192, 218, green, 2.8);
  }
}
function chest(c: Pen, m: string) {
  shape(c, "M192 14V38Q185 57 114 68L85 103L94 267H363L372 103L340 68Q265 57 260 38V14", flesh, 230, 145, 142, 135);
  for (let i = 0; i < 6; i++) {
    const y = 82 + 17 * i;
    line(c, `M231 ${y}q-54 -30 -101 19M232 ${y}q59 -30 101 19`, wash(brown, .47), 2);
  }
  stroke(c, "M231 74V164", C.paper, 14);
  shape(c, "M168 223Q187 189 222 205Q282 172 306 202Q308 214 263 218Q169 262 168 223Z", gold, 228, 214, 70, 28);
  for (let i = 0; i < 7; i++) dot(c, 183 + 17 * i, 225 - 4 * i, 4, green);
  line(c, "M288 208H399", ink, 1.5);
  note(c, 443, 207, tr("胰岛", "Islets"), ochre);
  if (m === "thymus" || m === "both" || m === "diabetes") {
    for (const x of [216, 245]) oval(c, x, 110, 14, 28, blue);
    line(c, "M263 103H385", ink, 1.5);
    note(c, 436, 103, tr("胸腺", "Thymus"), slate);
    if (m === "both") for (let i = 0; i < 3; i++) dot(c, 220 + i * 10, 105 + i * 6, 4, green);
  }
  if (m === "damage") {
    for (let i = 0; i < 4; i++) cell(c, 196 + i * 24, 190 - 5 * i, 14, 1);
    line(c, "M219 185l39 47M264 181l-46 53", red, 3);
  }
}
function album(c: Pen, m: string) {
  shape(c, "M31 42Q134 20 260 52Q399 21 489 42V231Q381 213 260 246Q139 216 31 231Z", C.paper, 260, 140, 230, 123);
  line(c, "M260 52V245M42 51Q134 32 253 60M267 60Q396 29 479 51", brown, 1.5);
  if (m === "switch") note(c, 260, 20, "AIRE", slate);
  if (m === "samples") {
    for (let i = 0; i < 3; i++) {
      const x = 100 + i * 158;
      stroke(c, `M${x} 193v-53l-31 -21M${x} 140l31 -21`, blue, 12);
      oval(c, x, 115, 20, 11 + 4 * i, paints[i + 1]);
    }
    return;
  }
  shape(c, "M59 131Q137 58 224 131Q137 197 59 131Z", blue, 140, 131, 84, 39);
  oval(c, 140, 129, 24, 24, C.water);
  dot(c, 140, 129, 12, ink);
  note(c, 140, 202, tr("眼睛", "Eye"), slate, 17);
  if (m === "eye") return;
  for (const x of [329, 355]) oval(c, x, 107, 17, 27, flesh);
  note(c, 342, 160, tr("甲状腺", "Thyroid"), brown, 16);
  if (m !== "thyroid") {
    ligand(c, 431, 114, 50);
    note(c, 430, 177, tr("胰岛素", "Insulin"), green, 16);
  }
}
function survivors(c: Pen, m: string) {
  for (let j = 0; j < 32; j++) {
    const x = 67 + 55 * (j % 8), y = 65 + 53 * Math.floor(j / 8);
    const group = m !== "survivors" && j >= 24;
    oval(c, x, y, 18, 18, group ? gold : blue);
    if (m === "seven" && group && j < 31) note(c, x, y, "B", ink, 18);
    else antibody(c, x, y + 10, .17, slate);
  }
  note(c, 260, 269, m === "seven" ? tr("八人中七人检出 B 细胞", "Specific B cells in 7 of 8") : tr("32 人都有抗体", "Antibodies in all 32"), ink, 18);
}

function dog(c: Pen, m: string) {
  const head = new Path2D("M34 274Q104 204 88 137C51 40 182 12 238 72L263 114L332 134Q346 152 326 169L319 189Q305 209 250 198Q199 207 212 276Z");
  washShape(c, head, mix(gold, flesh, .69), 164, 165, 150, 124);
  shape(c, "M164 71Q116 37 83 101Q49 179 94 198Q134 207 140 150Z", brown, 121, 128, 49, 73);
  const hair = new Path2D();
  for (let i = 0; i < 68; i++) {
    const x = 75 + 21 * Math.sin(i) + (i % 10) * 11, y = 184 + 18 * Math.cos(i) + i;
    hair.moveTo(x, y); hair.lineTo(x - 14, y + 24);
  }
  hatch(c, head, hair, wash(brown, .52));
  oval(c, 222, 101, 13, 10, C.paper);
  dot(c, 226, 101, 8, ink);
  dot(c, 228, 99, 2, C.paper);
  fill(c, "M310 131Q334 121 341 138Q339 151 319 156Z", ink);
  line(c, "M221 158Q256 182 322 171M202 80Q218 69 236 77M126 75Q86 104 101 170", brown, 2.5);
  for (let i = 0; i < 8; i++) dot(c, 267 + 20 * Math.cos(i * 2.1), 136 + i * 4, 1.6, brown);
  if (m === "ear") {
    oval(c, 159, 68, 48, 23, flesh);
    arrow(c, 120, 127, 160, 83, blue, 3.5);
  }
  if (m === "saliva") for (const y of [209, 239]) {
    shape(c, `M305 ${y}q-16 23 0 23q16 0 0 -23`, blue, 305, y + 16, 9, 14);
  }
  oval(c, 432, 33, 10, 14, gold);
  shape(c, "M383 108Q400 95 402 62Q407 35 431 38Q463 38 465 84L482 108Z", gold, 433, 72, 46, 37);
  oval(c, 432, 109, 50, 9, ochre);
  dot(c, 431, 115, 7, brown);
  for (let i = 0; i < 3; i++) line(c, `M${338 + 13 * i} 51q-13 20 0 40`, blue, 2);
  if (m === "food") {
    for (let i = 0; i < 21; i++) oval(c, 388 + (i % 6) * 16, 212 - Math.floor(i / 6) * 10, 9, 9, brown);
    shape(c, "M364 211H490Q479 261 426 261Q381 263 364 211Z", blue, 427, 236, 66, 26);
  }
}

function frog(c: Pen, m: string) {
  if (m === "diffuse") {
    const rng = random(56), d = new Path2D();
    let x = 48, y = 150;
    d.moveTo(x, y);
    for (let i = 0; i < 600; i++) {
      x = Math.max(35, x + (rng() - .4) * 13);
      y = Math.max(52, Math.min(208, y + (rng() - .5) * 21));
      d.lineTo(x, y);
    }
    line(c, d, blue, 1.25);
    signal(c, x, y, 16);
    line(c, "M33 231v9H488v-9", ink);
    note(c, 260, 265, "1 m");
    return;
  }

  shape(c, "M266 109Q305 43 368 66L437 105L407 114Q361 82 315 132Z", green, 342, 96, 82, 39);
  shape(c, "M440 98Q480 74 483 104L468 145L423 202Q410 201 408 179Z", flesh, 448, 146, 40, 66);
  stroke(c, "M36 98Q125 58 308 92Q351 80 388 93L449 123", gold, 6);
  line(c, "M279 107Q310 59 365 70M286 113Q303 94 323 95M345 109Q365 96 397 114", brown, 1.3);
  for (let i = 0; i < 8; i++) line(c, `M${462 + i * 2} 102L${414 + i * 2} 183`, wash(brown, .59), 1.2);
  stroke(c, "M416 191Q393 218 342 193", green, 9);
  for (let j = 0; j < 5; j++) {
    const dx = 287 + 20 * j, dy = 202 + 14 * j;
    stroke(c, `M345 192L${dx} ${dy}`, green, 2);
    dot(c, dx, dy, 3.2, brown);
  }
  if (m === "frog") return;
  for (const x of [235, 68]) {
    if (x === 68 && m === "near") continue;
    const short = x === 235, y = short ? 173 : 233;
    arrow(c, x, 19, x, short ? 75 : 83, red, 3);
    line(c, `M40 ${y}h${short ? 123 : 203}q8 -68 16 0h26`, slate, 2.4);
    line(c, `M${short ? 95 : 175} ${y + 12}h68`, brown, 6);
  }
  if (m === "difference") {
    arrow(c, 167, 260, 236, 260, red, 2.5);
    note(c, 206, 285, tr("多用的时间", "Extra time"), brown, 16);
  }
}

function neuron(c: Pen, x: number, y: number, size: number, colour: string) {
  c.save(); c.translate(x, y); c.scale(size, size);
  for (let i = 0; i < 7; i++) {
    c.save(); c.rotate(.60 + i * .85);
    stroke(c, "M12 0Q40 0 48 -12L64 1", colour, 3.2);
    line(c, "M47 -11L52 -33L70 -42M52 -32L42 -48M63 0L85 -9M64 0L77 23L99 26M77 22L67 36", slate, 1.8);
    c.restore();
  }
  oval(c, 0, 0, 34, 31, colour);
  oval(c, -5, 0, 13, 12, C.water);
  dot(c, -9, 1, 4, slate);
  c.restore();
}
function bundle(c: Pen, m: string) {
  if (m === "axon") {
    stroke(c, "M143 148Q202 118 271 149T406 151", blue, 9);
    for (const y of [77, 119, 167, 212]) {
      stroke(c, `M403 152Q438 152 455 ${y}l28 4`, blue, 4);
      dot(c, 483, y + 4, 6, slate);
    }
    neuron(c, 115, 149, 1.02, blue);
    note(c, 113, 269, tr("细胞体", "Cell body"), slate, 19);
    note(c, 295, 106, tr("纤维", "Fibre"), slate, 19);
    return;
  }
  if (m === "thickness") {
    for (const [y, r] of [[80, 8], [184, 39]]) {
      stroke(c, `M73 ${y}H459`, blue, r * 2);
      oval(c, 73, y, r * .59, r, C.water);
      arrow(c, 149, y, 251 + r * 4, y, ink, 2);
    }
    return;
  }
  shape(c, "M123 41L375 20Q482 91 442 217L151 262Z", C.water, 274, 136, 187, 116);
  for (let i = 0; i < 16; i++) {
    const y = 51 + i * 13;
    stroke(c, `M173 ${y}Q283 ${y - 4} ${386 + 49 * Math.sin(i * .18)} ${y - 34}`, i % 3 ? blue : gold, 7);
  }
  oval(c, 138, 150, 94, 111, C.paper);
  for (let j = 0; j < 57; j++) {
    const a = 2.4 * j, r = 11.7 * Math.sqrt(j);
    oval(c, 138 + .92 * r * Math.cos(a), 150 + 1.09 * r * Math.sin(a), 7.8, 9.6, j % 3 ? blue : gold);
  }
}
function patch(c: Pen, m: string) {
  if (m === "budget") {
    for (const [x, amount] of [[141, .02], [374, .2]]) {
      oval(c, x, 128, 87, 87, C.water);
      c.beginPath(); c.moveTo(x, 128); c.arc(x, 128, 86, -Math.PI / 2, -Math.PI / 2 + amount * Math.PI * 2); c.closePath();
      c.fillStyle = brown; c.fill();
      note(c, x, 248, amount === .02 ? tr("体重约 2%", "≈ 2% of mass") : tr("静息用能约 20%", "≈ 20% at rest"), ink, 19);
    }
    return;
  }
  const pumping = m === "pump" || m === "cost";
  const opened = ["open", "more", "current", "next", "local"].includes(m);
  const leaking = ["rest", "leak", "resting"].includes(m);
  fill(c, "M27 58H495V142H27Z", wash(blue, .085));
  for (const y of [128, 155]) line(c, `M29 ${y}H490`, blue, 3);
  for (let i = 0; i < 29; i++) {
    const x = 33 + i * 16;
    dot(c, x, 132, 4, blue); dot(c, x, 151, 4, blue);
    line(c, `M${x} 133v16`, blue);
  }
  for (let j = 0; j < 13; j++) {
    const x = 65 + 31 * j;
    ion(c, x, 86 + 13 * Math.sin(j * 4), true);
    ion(c, x, 203 + 13 * Math.cos(j * 5), false);
  }
  for (const x of [154, 362]) {
    const na = !leaking && (x === 154 || !pumping);
    const open = pumping || leaking || (opened && (x === 154 || m === "next" || m === "more"));
    c.save(); c.translate(x, 141); c.scale(2.4, 2.4);
    channel(c, 0, 0, Number(open), na ? ochre : K);
    c.restore();
    if (open) {
      const out = pumping ? na : !na;
      arrow(c, x, out ? 194 : 93, x, out ? 85 : 193, na ? ochre : K, 3);
      ion(c, x, out ? 96 : 183, na);
    }
  }
  if (m === "current" || m === "next") arrow(c, 178, 187, 323, 187, brown, 3.5);
  note(c, 127, 29, tr("膜外 · 钠多", "Outside · more sodium"), ochre, 18);
  note(c, 376, 259, tr("膜内 · 钾多", "Inside · more potassium"), K, 18);
  if (m === "resting") note(c, 108, 259, "≈ −70 mV", slate);
  if (pumping) note(c, 365, 29, tr("泵消耗能量", "The pump uses energy"), brown, 17);
}
function fuse(c: Pen) {
  stroke(c, "M26 171Q220 155 490 172", gold, 11);
  line(c, "M139 164H378", ink, 12);
  for (const x of [141, 375]) {
    shape(c, `M${x} 165q-52 -34 -10 -85q0 38 19 29l12 -41q26 64 -21 97Z`, red, x, 123, 35, 54);
    arrow(c, x, 203, x + Math.sign(x - 250) * 74, 203, brown, 3);
  }
}
function squid(c: Pen, m: string) {
  if (m === "axon" || m === "wire") {
    stroke(c, "M117 134H410", flesh, 110);
    oval(c, 111, 134, 39, 56, C.water);
    line(c, ellipse(111, 134, 32, 49), blue, 3);
    line(c, "M469 79h12v110h-12", ink, 1.6);
    note(c, 406, 226, "0.5–1 mm");
    if (m === "wire") {
      stroke(c, "M25 134H265", C.machine, 5);
      note(c, 291, 54, tr("银丝电极", "Silver electrode"), slate);
      line(c, "M291 73L263 129", ink);
    }
    return;
  }
  shape(c, "M279 144L426 35Q443 107 482 141Q446 172 432 245Z", flesh, 393, 141, 104, 106);
  shape(c, "M210 108Q313 40 486 141Q316 217 213 176L178 154Z", mix(flesh, brown, .35), 341, 138, 130, 57);
  for (let i = 0; i < 10; i++) {
    const y = 55 + i * 21;
    stroke(c, `M186 ${124 + 4 * i}Q102 ${y - 44} 65 ${y}T21 ${y + 8}`, flesh, 3.3 + (i % 4));
  }
  oval(c, 198, 145, 55, 41, flesh);
  oval(c, 191, 133, 22, 19, C.paper);
  dot(c, 187, 134, 14, ink); dot(c, 182, 128, 4, C.paper);
  for (let i = 0; i < 45; i++) dot(c, 253 + i * 4.1, 145 + Math.sin(i * 5) * (44 - i * .8), 1.8, brown);
  arrow(c, 253, 219, 129, 251, blue, 3);
  arrow(c, 258, 54, 356, 54, ink, 3);
}
function calculator(c: Pen, m: string) {
  if (m === "currents") return patch(c, "open");
  if (m === "wave") {
    for (let j = 0; j < 2; j++) {
      const d = new Path2D(), rng = random(52);
      for (let i = 0; i < 400; i++) {
        const t = i - 115 - j * 4;
        const v = Math.exp(-t * t / 760) * 134 + (t > 0 ? 27 * Math.exp(-t / 49) - 32 * Math.exp(-((t - 102) ** 2) / 3900) : 0);
        d.lineTo(56 + i, 192 - v + j * (rng() * 6 - 2));
      }
      line(c, d, j ? brown : blue, j ? 1.9 : 4.6);
    }
    note(c, 260, 265, tr("波形比较示意", "Waveforms · schematic"), slate, 18);
    return;
  }
  shape(c, "M91 67L140 32H404L425 228H80Z", C.machine, 253, 128, 170, 93);
  shape(c, "M76 205H427V250H76Z", slate, 247, 225, 178, 24);
  for (let j = 0; j < 10; j++) {
    const x = 117 + j * 29;
    oval(c, x, 77, 13, 21, C.paper);
    note(c, x, 77, String((j * 7 + 1) % 10), ink, 16);
    for (let k = 0; k < 3; k++) oval(c, x, 119 + k * 32, 10, 9, k ? C.card : gold);
  }
  stroke(c, "M417 159L465 119L483 55", gold, 9);
  oval(c, 482, 54, 14, 21, brown);
}

function wrap(c: Pen, m: string) {
  if (m === "speed" || m === "speeds") {
    for (const y of [76, 205]) {
      const thick = y === 76;
      stroke(c, `M75 ${y}H279`, blue, thick ? 55 : 3);
      note(c, 173, y + 60, thick ? tr("乌贼", "Squid") : tr("人", "Human"));
      if (m === "speeds") note(c, 399, y, thick ? "≈ 25 m/s" : "≈ 100 m/s", slate);
    }
    return;
  }
  stroke(c, "M37 140H490", blue, 25);
  for (let j = 0; j < 4; j++) {
    if (m === "damaged" && j === 2) {
      cell(c, 322, 66, 41, 1);
      arrow(c, 324, 111, 327, 125, red, 2);
      continue;
    }
    const x = 55 + j * 108;
    shape(c, `M${x} 95q-22 45 0 90h77q24 -45 0 -90Z`, gold, x + 39, 140, 48, 49);
    oval(c, x, 140, 13, 45, C.water);
    for (let i = 0; i < 5; i++) line(c, ellipse(x, 140, 5 + i * 2, 16 + i * 7), ochre, 1.2);
    for (let i = 1; i < 7; i++) line(c, `M${x + i * 11} 99q21 40 0 81`, wash(brown, .52), 1);
  }
  if (m === "damaged") note(c, 325, 228, tr("绝缘受损", "Damaged myelin"), brown);
  else {
    line(c, "M114 65L102 125M236 218L146 157", ink, 1.6);
    note(c, 119, 44, tr("层层细胞膜", "Layers of membrane"), ochre, 18);
    note(c, 244, 239, tr("缺口", "Gap"), slate, 18);
  }
}
function synapse(c: Pen, m: string) {
  const extra = m === "extra" || m === "strong";
  const incoming = m === "spill" || m === "bind" || m === "strong";
  shape(c, "M214 10V41C119 45 72 116 139 134Q255 150 385 134C443 117 411 48 308 41V10", C.water, 264, 79, 155, 68);
  shape(c, "M44 274Q76 183 142 189Q258 176 379 189Q453 195 482 274", flesh, 258, 235, 213, 56);
  line(c, "M78 218Q137 174 381 196L419 211", slate, 2.2);
  for (const x of [175, 241, 313, 364]) {
    const y = x === 241 ? (incoming ? 120 : 103) : x === 364 ? 98 : 83;
    oval(c, x, y, 21, 21, C.paper);
    if (incoming && x === 241) continue;
    for (let j = 0; j < 5; j++) signal(c, x + 10 * Math.sin(j * 2.4), y + 10 * Math.cos(j * 2.4), 9);
  }
  for (const x of extra ? [168, 210, 252, 294, 336] : [168, 252, 336]) {
    c.save(); c.translate(x, 188); c.scale(1.52, 1.52);
    channel(c, 0, 0, m === "strong" || m === "bind" ? 1 : 0, slate);
    c.restore();
    if (m === "strong" || m === "bind") signal(c, x, 164, 14);
  }
  // The stronger synapse sees the same five molecules. Two that used to
  // diffuse past unoccupied membrane now have receptors of their own.
  if (m === "bind") for (const x of [210, 294]) signal(c, x, 154, 14);
  if (m === "spill") for (let i = 0; i < 5; i++) signal(c, 240 + 17 * Math.sin(i * 3.6) * i, 129 + i * 9, 12);
  if (incoming) arrow(c, 82, 88, 82, 185, brown, 3);
  note(c, 101, 32, tr("发送", "Send"), slate, 18);
  note(c, 271, 249, tr("接收", "Receive"), brown, 18);
}
function cortex(c: Pen, m: string) {
  const sliced = m !== "cube";
  const n = sliced ? 15 : 1;
  for (let j = 0; j < n; j++) {
    const y = 188 - j * 10;
    const h = sliced ? 6 : 123;
    const x = 146 + j * 4;
    shape(c, `M${x} ${y}l102 32l95 -51l-102 -33Z`, C.water, x + 98, y - 22, 98, 51);
    if (!sliced) {
      shape(c, `M${x} ${y}v-${h}l102 32v${h}Z`, flesh, x + 51, y - 52, 56, 77);
      shape(c, `M${x + 102} ${y + 32}v-${h}l95 -51v${h}Z`, C.machine, x + 136, y - 38, 53, 81);
      shape(c, `M${x} ${y - h}l102 32l95 -51l-102 -33Z`, flesh, x + 98, y - h - 22, 102, 50);
    } else {
      line(c, `M${x} ${y}l102 32l95 -51`, brown, 2.2);
    }
  }
  note(c, 115, 148, "1 mm", slate, 18);
  note(c, 236, 260, m === "contacts" ? tr("约 1.5 亿个突触", "≈ 150 million synapses") :
    m === "cells" ? tr("约 5.7 万个细胞", "≈ 57,000 cells") : "1 mm³", ink, 20);
}

function addresses(c: Pen, m: string) {
  if (m === "address" || m === "network") {
    neuron(c, 104, 142, .78, blue);
    for (let i = 0; i < 4; i++) {
      const y = 41 + 69 * i;
      neuron(c, 406, y, .36, green);
      line(c, `M130 142C230 142 243 ${y} 375 ${y}`, i === 1 ? brown : C.machine, i === 1 ? 4 : 1.4);
    }
    if (m === "network") circleAround(c, 406, 110, 37);
    return;
  }
  const letters = "ACGT";
  if (m === "letters" || m === "pairs") {
    for (let i = 0; i < 4; i++) {
      const x = 83 + i * 118;
      oval(c, x, 47, 26, 25, paints[i]);
      note(c, x, 47, letters[i], ink);
      if (m !== "pairs") continue;
      for (let j = 0; j < 4; j++) note(c, x, 108 + j * 43, letters[i] + letters[j], slate);
    }
    return;
  }
  const n = m === "eighteen" ? 18 : 19;
  const total = m === "multiply" || m === "total" || m === "copies";
  for (let i = 0; i < n; i++) {
    const x = 51 + i * 23, j = (i * 7 + (i % 3)) % 4;
    if (i === 18) circleAround(c, x, 53, 17);
    note(c, x, 53, letters[j], paints[j] === gold ? ochre : mix(ink, paints[j], .61), 18);
  }
  line(c, `M40 79v8h${n * 23}v-8`, ink);
  note(c, 259, 119, tr(n + " 个字母", n + " letters"));
  if (!total) {
    note(c, 260, 180, n === 18 ? tr("4¹⁸ ≈ 687 亿", "4¹⁸ ≈ 68.7 billion") : tr("4¹⁹ ≈ 2,749 亿", "4¹⁹ ≈ 275 billion"), slate, 25);
    note(c, 260, 242, tr("需要 860 亿个地址", "86 billion addresses needed"), brown, 20);
  } else {
    note(c, 260, 175, m === "multiply" ? "19 × 10¹⁴" : "19 × 10¹⁴ = 1.9 × 10¹⁵", slate, 24);
    if (m === "copies") note(c, 260, 234, "1.9 × 10¹⁵ ÷ (3 × 10⁹) ≈ 630,000", brown, 21);
  }
}
function arbour(c: Pen, m: string) {
  neuron(c, 94, 147, .74, blue);
  for (let i = 0; i < 5; i++) {
    const y = 36 + 55 * i;
    neuron(c, 422, y, .31, green);
    if (m === "rules" || m === "prune" && i % 2) continue;
    const path = `M119 147C250 148 238 ${y} 391 ${y}`;
    stroke(c, path, blue, m === "adjust" && i === 1 ? 8 : 2.4);
    dot(c, 390, y, 4.1, brown);
  }
}
function hippocampus(c: Pen, m: string) {
  rabbit(c, 110, 192, .84);
  oval(c, 169, 143, 21, 11, red);
  line(c, "M183 134L255 57M184 153L257 231", brown, 1.3);
  if (m === "hippocampus") {
    oval(c, 365, 144, 108, 97, flesh);
    stroke(c, "M323 186C398 248 446 94 372 97C333 93 335 132 363 133", red, 16);
    return;
  }
  for (let j = 0; j < (m === "strong" ? 2 : 1); j++) {
    const y = 114 + j * 108;
    line(c, `M263 ${y}h27v-24h4v24h36`, slate, 2);
    if (m === "burst") for (let k = 1; k <= 6; k++) line(c, `M${294 + k * 6} ${y}v-34`, slate, 2);
    line(c, `M355 ${y}h25q22 ${j ? -125 : -42} 50 0h51`, brown, 3);
  }
  note(c, 296, 48, tr("刺激", "Stimulus"), slate, 17);
  note(c, 418, 48, tr("反应", "Response"), brown, 17);
}
function skin(c: Pen, m: string) {
  const open = m === "wound" || m === "divide";
  const path = "M20 218V106Q20 61 72 61H205" + (open ? "L236 68L256 136L279 65" : "H279") + "H430C523 61 523 218 430 218Z";
  shape(c, path, flesh, 253, 137, 238, 85);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) {
    if (open && i === 6 && j < 2) continue;
    const near = Math.abs(i - 6) < 2;
    cell(c, 54 + i * 33, 93 + 39 * j, 17, near && m !== "wound" ? 2 : 5);
  }
  if (m === "divide") for (const x of [216, 284]) arrow(c, x, 36, 256, 47, green, 2.6);
  if (m === "extra") for (let i = 0; i < 23; i++) {
    const r = Math.sqrt(i) * 13;
    cell(c, 258 + r * Math.cos(2.4 * i), 86 + r * Math.sin(2.4 * i), 14, 2);
  }
}
