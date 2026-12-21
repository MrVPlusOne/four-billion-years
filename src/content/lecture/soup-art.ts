// Small plates between live experiments. Use the material, pigments and
// original specimens from the article so an object can cross the cut.
import { plate as specimen } from "../../book";
import { tr } from "../../i18n";
import { arrow, C, label, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { bead, protein, vesicleRim } from "../../sims/molecular-art";

const sea = C.membrane, ochre = C.energy, rust = C.selfish;
const head = bead(sea, "open"), oxygen = bead(sea), hydrogen = bead("#d8ebe5");
const oil = bead(C.oil, "hatched"), green = bead(C.ok), red = bead(rust);
const rim = vesicleRim(), folded = protein(C.machine);
const dark = mix(C.ink, sea, .25);

export function soupDrawing(name: string, mark: string) {
  const image = name === "axon" ? "neuron" :
    name === "drop" && mark !== "rooms" ? "pollen" : "";
  if (image) {
    const picture = new Image();
    picture.src = specimen(image);
    picture.alt = "";
    return picture;
  }
  const canvas = plate(520, 280, c => draw(c, name, mark));
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function ellipse(x: number, y: number, w: number, h = w) {
  const path = new Path2D();
  path.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  return path;
}
function washShape(c: Pen, path: Path2D, ink: string, x: number, y: number, w: number, h: number) {
  c.save();
  c.clip(path);
  fill(c, path, mix(C.paper, ink, .36));
  bloom(c, x + w * .41, y + h * .52, w, h, ink, .73, 127);
  bloom(c, x - w * .36, y - h * .58, w, h * .58, C.paper, .64, 55);
  grain(c, path, .56);
  const strokes = new Path2D();
  for (let i = -w; i < w * 1.5; i += 4) {
    strokes.moveTo(x + i, y + h * 1.2);
    strokes.lineTo(x + i - h / 2, y + h * (.53 - .2 * i / w));
  }
  hatch(c, path, strokes, wash(dark, .43));
  c.restore();
  line(c, path, mix(dark, ink, .35), 1.65);
}
function note(c: Pen, x: number, y: number, value: string, color = C.ink) {
  label(c, value, x, y, { align: "center", size: 21, weight: 600, color, halo: false });
}
function molecule(c: Pen, x: number, y: number, a: number, r: number) {
  oxygen(c, x, y, r * 2);
  for (const offset of [-.91, .91]) {
    hydrogen(c, x + Math.cos(a + offset) * r, y + Math.sin(a + offset) * r, 1.22 * r);
  }
}
function drop(c: Pen, x: number, y: number, r: number, n: number) {
  rim(c, x, y, 2 * r);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = Math.sqrt(i / n) * r * .73;
    const px = x + d * Math.cos(a), py = y + d * Math.sin(a);
    if (i % 3) green(c, px, py, r * .23);
    else {
      c.drawImage(square, px - .094 * r, py - .094 * r, .188 * r, .188 * r);
    }
  }
}
const square = plate(18, 18, c => {
  washShape(c, new Path2D("M1 1H17V17H1Z"), rust, 9, 9, 8, 8);
  line(c, "M4 6H13", C.paper, 1.2);
});

function draw(c: Pen, name: string, mark: string) {
  const random = brushRandom(354);
  const field = new Path2D("M26 145Q19 50 115 38T306 23Q489 9 493 128T372 249Q269 273 119 245T26 145Z");
  c.save();
  c.clip(field);
  bloom(c, 185, 92, 218, 99, sea, .16, 23);
  bloom(c, 357, 191, 186, 93, C.machine, .13, 52);
  grain(c, field, .24);
  c.restore();
  switch (name) {
    case "soup": {
      // The same green circles and red squares first share open water.
      for (let i = 0; i < 4; i++) {
        const x = 87 + i * 115;
        if (mark === "rooms") drop(c, x, 139, 55, 10);
        else for (let j = 0; j < 10; j++) {
          const u = x + (random() - .5) * 87, v = 54 + random() * 165;
          if (j % 3) green(c, u, v, 17);
          else c.drawImage(square, u - 7, v - 7, 14, 14);
        }
      }
      return;
    }
    case "sand": {
      for (let i = 0; i < 31; i++) {
        const x = 92 + random() * 328, y = 144 + random() * 55;
        oil(c, x, y, 8 + random() * 12);
      }
      washShape(c, new Path2D("M221 90L231 49L293 60L308 101L273 136L232 118Z"), ochre, 264, 91, 47, 48);
      line(c, "M221 90L262 82L293 60M262 82L273 136M157 211v11h206v-11M260 211v11", dark, 1.8);
      note(c, 260, 249, "1 mm");
      return;
    }
    case "arrangement": {
      // Enlarge a cluster and a cross-section, then cut to the live example.
      const lipid = (x: number, y: number, a: number) => {
        c.save();
        c.translate(x, y); c.rotate(a);
        line(c, "M0 0L2 21L-1 43", dark, 8);
        line(c, "M0 0L2 21L-1 43", C.oil, 5);
        head(c, 0, 0, 14);
        c.restore();
      };
      for (let i = 0; i < 22; i++) {
        const a = i * Math.PI / 11;
        lipid(130 + 63 * Math.cos(a), 130 + 63 * Math.sin(a), a + Math.PI / 2);
      }
      for (let i = 0; i < 12; i++) {
        lipid(260 + 17 * i, 83, 0);
        lipid(260 + 17 * i, 177, Math.PI);
      }
      note(c, 130, 226, tr("小团", "Cluster"));
      note(c, 357, 226, tr("双层的片", "Double layer"));
      return;
    }
    case "gate": {
      for (let i = 0; i < 28; i++) {
        const x = 58 + i * 15;
        if (Math.abs(x - 260) < 49) continue;
        line(c, `M${x} 111v59`, C.oil, 8);
        head(c, x, 111, 13); head(c, x, 170, 13);
      }
      for (const side of [-1, 1]) folded(c, 260 + 41 * side, 140, 59, 112);
      for (const x of [98, 137, 179, 258, 351, 404]) red(c, x, 64 + 19 * random(), 15);
      red(c, 260, 152, 14);
      arrow(c, 260, 171, 260, 222, rust, 2.5);
      return;
    }
    case "lineage": {
      drop(c, 94, 133, 56, 13);
      arrow(c, 161, 133, 211, 133, dark, 2);
      for (let j = 0; j < 23; j++) {
        const x = 291 + 13 * Math.sqrt(j) * Math.cos(2.4 * j);
        const y = 133 + 13 * Math.sqrt(j) * Math.sin(2.4 * j);
        rim(c, x, y, 27);
        (mark === "defect" && j < 4 ? red : green)(c, x, y, 12);
      }
      arrow(c, 366, 133, 395, 133, dark, 2);
      for (let i = 0; i < 4; i++) {
        c.save(); c.translate(437 + (i % 2) * 34, 78 + i * 37); c.rotate(.7 * i);
        for (const side of [-1, 1]) for (const dx of [-6, 0, 6]) {
          line(c, `M${dx} 0l${dx} ${side * 9}l4 ${side * 7}`, dark, 1.5);
        }
        for (const x of [-9, 0, 11]) dot(c, x, 0, x === 11 ? 7 : 4.5, dark);
        c.restore();
      }
      return;
    }
    case "drop": case "rooms": case "droplets": {
      const separated = mark !== "rooms" || name === "drop";
      if (!separated) {
        drop(c, 260, 138, 117, 34);
        return;
      }
      for (const [i, x] of [87, 202, 317, 432].entries()) {
        drop(c, x, 139, 55, 8 + i * 2);
        if (name === "droplets" && (i === 1 || i === 3)) {
          for (let k = 0; k < 4; k++) red(c, x + (k - 1.5) * 13, 144, 12);
        }
        if (mark === "select" && i % 2 === 0) {
          line(c, ellipse(x, 139, 61), C.ok, 2);
          arrow(c, x, 67, x, 37, C.ok, 2.8);
        }
      }
      return;
    }
    case "charge": case "hydration": {
      const charged = name === "charge";
      if (charged) {
        red(c, 260, 141, 74);
        note(c, 260, 141, "+", C.paper);
      } else folded(c, 260, 140, 152);
      const count = charged ? 8 : 17;
      for (let i = 0; i < count; i++) {
        const a = i / count * 2 * Math.PI, r = charged ? 69 : 88 + 7 * Math.sin(3 * a);
        const x = 260 + r * Math.cos(a), y = 140 + r * Math.sin(a);
        molecule(c, x, y, charged ? a : i * 9, charged ? 17 : 10);
        if (mark === "shell") note(c, 260 + 50 * Math.cos(a), 140 + 50 * Math.sin(a), "−", dark);
      }
      if (mark === "arrival") {
        for (const side of [-1, 1]) {
          molecule(c, 260 + side * 187, 145, 1, 13);
          arrow(c, 260 + side * 162, 145, 260 + side * 104, 145, rust, 2.5);
        }
      }
      return;
    }
    case "crowded": {
      const shapes = [folded, protein(sea), protein(C.ok), protein(ochre)];
      c.save();
      c.clip(field);
      for (let y = 26; y < 280; y += 46) for (let x = 30; x < 500; x += 47) {
        const size = 23 + random() * 17;
        shapes[Math.floor(random() * 4)](c, x + random() * 13, y + random() * 15, size);
      }
      c.restore();
      return;
    }
    case "stones": case "meteor": return mineral(c, name === "meteor", mark);
    case "swimmer": {
      for (let i = 0; i < 4; i++) {
        c.save();
        c.translate(0, i * 6);
        line(c, "M210 128C174 81 151 199 116 150S68 101 34 142", mix(sea, C.ink, .36), 1.7);
        c.restore();
      }
      const body = new Path2D("M213 110Q233 84 278 86L367 92C458 101 434 209 366 201L241 190Q182 187 213 110Z");
      washShape(c, body, C.ok, 310, 145, 110, 56);
      line(c, "M235 125C281 195 312 80 355 153S386 111 357 142S251 106 266 165", dark, 2);
      for (let i = 0; i < 44; i++) dot(c, 238 + random() * 149, 104 + random() * 70, 1.5, dark);
      return;
    }
    case "walk": case "square": case "spread": return distance(c, name, mark);
    case "tissue": {
      if (mark === "capillary") {
        for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) {
          const x = 63 + 35 * i + (j % 2) * 13, y = 60 + 40 * j;
          rim(c, x, y, 36);
          green(c, x - 4, y, 12);
        }
        const channel = "M38 152C195 7 301 275 482 119";
        line(c, channel, dark, 42); line(c, channel, mix(C.paper, rust, .33), 38);
        for (let i = 0; i < 12; i++) {
          const t = (i + .5) / 12, u = 1 - t;
          red(c, 38*u**3 + 585*u*u*t + 903*u*t*t + 482*t**3, 152*u**3 + 21*u*u*t + 825*u*t*t + 119*t**3, 25);
        }
        for (const x of [150, 202]) arrow(c, x, 99, x, 50, sea, 2);
        for (const x of [352, 398]) arrow(c, x, 198, x, 242, sea, 2);
        return;
      }
      for (let i = 0; i < 155; i++) {
        const a = i * 2.4, r = 8.2 * Math.sqrt(i);
        const x = 260 + r * Math.cos(a), y = 140 + r * Math.sin(a);
        (mark === "core" && r < 46 ? beadGray : oxygen)(c, x, y, 17);
        dot(c, x + 2, y, 2.5, dark);
      }
      if (mark === "core") line(c, ellipse(260, 140, 49), rust, 2.4);
      return;
    }
    case "oil": case "oiljoin": return liquids(c, mark);
    case "bilayer": return bilayer(c, mark);
    case "stretch": case "divide": return growth(c, mark);
    case "dam": return dam(c, mark);
    case "energy": {
      const a = new Path2D("M95 150A120 120 0 0 1 325 68");
      const b = new Path2D("M419 130A120 120 0 0 1 189 212");
      line(c, a, sea, 3); line(c, b, ochre, 3);
      arrow(c, 312, 53, 326, 70, sea, 3); arrow(c, 203, 229, 189, 211, ochre, 3);
      for (const x of [133, 381]) {
        folded(c, x, 140, 77);
        for (let i = 0; i < (x < 200 ? 3 : 2); i++) oil(c, x - 18 + 17 * i, 143, 15);
        note(c, x, 198, x < 200 ? "ATP" : "ADP");
      }
      note(c, 258, 128, mark === "day" ? tr("一天", "Per day") : tr("此刻", "At once"));
      note(c, 258, 160, mark === "day" ? tr("≈ 体重", "≈ body mass") : "50–250 g", rust);
      return;
    }
    default: throw new Error("Missing illustration: " + name);
  }
}
const beadGray = bead(C.dead, "hatched");

function mineral(c: Pen, meteor: boolean, mark: string) {
  c.save();
  c.translate(163, 138);
  if (mark === "specimen") {
    line(c, "M-67 98Q18 24 36 -104", dark, 2.4);
    for (let i = 0; i < 6; i++) {
      c.save(); c.translate(32 - i * 12, -86 + i * 27); c.rotate(i % 2 ? -.48 : 3.9);
      const leaf = new Path2D("M0 0Q28 -40 77 0Q49 35 0 0Z");
      washShape(c, leaf, ochre, 37, 0, 39, 20);
      line(c, "M0 0H70M25 0L48 -12M31 0L56 11", dark, 1.4);
      c.restore();
    }
    c.restore();
    return;
  }
  if (meteor) {
    for (let k = 0; k < 7; k++) line(c, `M${-80 + 14 * k} -116l50 84`, wash(ochre, .7), 1 + k / 2);
  }
  const outline = new Path2D("M-84 4L-69 -39L-38 -66L13 -72L64 -42L85 19L58 53L-7 70L-50 55Z");
  washShape(c, outline, meteor ? C.inkSoft : ochre, 0, 0, 87, 75);
  line(c, "M-69 -39L-31 -16L9 -50L13 -72M-31 -16L-20 25L-50 55M-20 25L47 19L64 -42M47 19L58 53", dark, 1.5);
  c.clip(outline);
  const rand = brushRandom(131);
  for (let i = 0; i < 140; i++) {
    const x = rand() * 160 - 80, y = rand() * 140 - 70;
    line(c, `M${x} ${y}l-4 7`, wash(C.ink, .39), .95);
  }
  c.restore();
  arrow(c, 267, 140, 307, 140, dark, 2.3);
  if (meteor) {
    for (const [x, y, r] of [[378, 103, 37], [415, 166, 28], [351, 185, 20]]) {
      if (mark === "extract") rim(c, x, y, r * 2);
      else oil(c, x, y, 15);
    }
  } else {
    for (let i = 0; i < 30; i++) {
      const x = 393 + (rand() - .5) * 128, y = 141 + (rand() - .5) * 157;
      oil(c, x, y, 7 + rand() * 9);
      line(c, `M${x} ${y}l-5 -9l8 -3l-12 -7`, wash(dark, .7), 1.1);
    }
  }
}

function distance(c: Pen, name: string, mark: string) {
  const rand = brushRandom(33);
  if (name === "spread") {
    c.setLineDash([5, 6]);
    line(c, "M260 35V243", dark, 2);
    c.setLineDash([]);
    for (let i = 0; i < 85; i++) {
      const x = (i < 76 ? 50 : 285) + 180 * rand(), y = 51 + 174 * rand();
      oxygen(c, x, y, 12);
    }
    if (mark === "cross") {
      for (const y of [66, 111, 148, 181, 214]) arrow(c, 219, y, 302, y, sea, 2.7);
      arrow(c, 306, 86, 220, 86, rust, 2.7);
    }
    return;
  }
  if (name === "walk") {
    let x = 68, y = 151;
    const route = new Path2D();
    route.moveTo(x, y);
    for (let i = 0; i < 54; i++) {
      const angle = rand() * Math.PI * 2;
      x += 4 + Math.cos(angle) * 24;
      y += Math.sin(angle) * 19;
      route.lineTo(x, y);
    }
    line(c, route, sea, 2.3);
    oxygen(c, 68, 151, 15);
    oxygen(c, x, y, 19);
    c.setLineDash([4, 5]);
    line(c, `M68 151L${x} ${y}`, dark, 1.8);
    c.setLineDash([]);
    if (mark === "four" || mark === "twice") {
      for (let i = 0; i < 4; i++) arrow(c, 68 + 93 * i, 222, 155 + 93 * i, 222, rust, 2.5);
      if (mark === "twice") note(c, 267, 252, tr("直走 × 4　乱走约 × 2", "Straight × 4    Random ≈ × 2"));
    }
    return;
  }
  const n = mark === "square" ? 2 : 10;
  const cell = 174 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const path = new Path2D();
    path.roundRect(265 + i * cell, 37 + j * cell, cell - 2, cell - 2, 2);
    washShape(c, path, sea, 265 + (i + .5) * cell, 37 + (j + .5) * cell, cell / 2, cell / 2);
  }
  for (let j = 0; j < n; j++) oil(c, 111, 37 + (j + .5) * cell, cell * .86);
  arrow(c, 172, 122, 233, 122, dark, 2.4);
  note(c, 111, 243, tr("距离", "Distance") + " × " + n);
  note(c, 354, 243, tr("时间", "Time") + " × " + (mark === "ten" ? "?" : n * n));
}

function liquids(c: Pen, mark: string) {
  const together = mark === "join";
  const centers = Array.from({ length: 6 }, (_, i) => together ?
    [236 + i % 3 * 25 + Math.floor(i / 3) * 12, 129 + Math.floor(i / 3) * 23] :
    [134 + i % 3 * 126, 85 + Math.floor(i / 3) * 111]);
  const rand = brushRandom(22);
  for (let i = 0; i < 13; i++) for (let j = 0; j < 7; j++) {
    const x = 52 + i * 34 + 6 * rand(), y = 32 + j * 35 + 7 * rand();
    if (centers.some(([u, v]) => Math.hypot(x - u, y - v) < 26)) continue;
    if (mark === "hands" && i % 2 && i < 12 && !centers.some(([u, v]) => Math.hypot(x + 24 - u, y - v) < 30)) {
      c.setLineDash([3, 3]);
      line(c, `M${x} ${y}h34`, dark, 1.5);
      c.setLineDash([]);
    }
    molecule(c, x, y, rand() * Math.PI * 2, 8.6);
  }
  for (const [x, y] of centers) oil(c, x, y, 27);
  if (together) line(c, ellipse(267, 141, 64, 43), rust, 2);
  else if (mark === "surface") for (const [x, y] of centers) line(c, ellipse(x, y, 33), rust, 1.6);
}

function bilayer(c: Pen, mark: string) {
  const closed = mark === "round";
  for (const side of [-1, 1]) for (let i = 0; i < (closed ? 44 : 22); i++) {
    c.save();
    c.translate(260, 140);
    if (closed) c.rotate(i * Math.PI / 22);
    c.translate(closed ? 0 : (i - 10.5) * 17, closed ? 84 : 0);
    for (const x of [-2, 2]) {
      const tail = `M${x} ${side * 25}l2 ${-11 * side}l-3 ${-10 * side}`;
      line(c, tail, dark, 4.3);
      line(c, tail, C.oil, 2.7);
    }
    head(c, 0, side * 25, closed ? 9 : 14);
    c.restore();
  }
  if (mark === "rim") {
    for (const x of [80, 440]) line(c, ellipse(x, 140, 15, 35), rust, 2.5);
  }
  if (!closed) {
    note(c, 260, 59, tr("水", "Water"), sea);
    note(c, 260, 221, tr("水", "Water"), sea);
    line(c, "M50 109v62m-6 -62h12m-12 62h12", dark, 1.5);
    note(c, 61, 199, "5 nm");
  }
}

function growth(c: Pen, mark: string) {
  if (mark === "tension" || mark === "taut") {
    const big = mark === "taut";
    rim(c, 155, 142, big ? 201 : 155);
    rim(c, 377, 142, big ? 124 : 155);
    for (let i = 0; i < 4; i++) line(c, `M110 ${115 + i * 17}q14 -18 27 0t26 0t27 0`, rust, 3);
    arrow(c, 280, 118, 235, 118, sea, big ? 4 : 2);
    arrow(c, 238, 165, 280, 165, sea, 2);
    for (let i = 0; i < 7; i++) head(c, 273 + i * 4, 135 + i % 2 * 12, 8);
    return;
  }
  if (mark === "stretch") {
    rim(c, 260, 140, 157);
    for (let i = 0; i < 22; i++) {
      const a = i * Math.PI / 11;
      head(c, 260 + 113 * Math.cos(a), 140 + 101 * Math.sin(a), 10);
    }
  } else if (mark === "closed") {
    for (const [i, x] of [94, 208, 320, 430].entries()) rim(c, x, i % 2 ? 159 : 120, 98);
  } else {
    for (const r of [27, 32]) {
      const path = new Path2D();
      path.roundRect(82 - r, 140 - r, 356 + r * 2, r * 2, r);
      line(c, path, sea, 2);
    }
    for (let i = 0; i <= 58; i++) for (const side of [-1, 1]) {
      line(c, `M${86 + i * 6} ${140 + side * 27}v${side * 5}`, dark, 1.15);
    }
    if (mark === "divide") for (const x of [156, 260, 364]) {
      for (const sign of [-1, 1]) arrow(c, x, 140 + sign * 73, x, 140 + sign * 36, rust, 2.6);
    }
  }
}

function dam(c: Pen, mark: string) {
  const membrane = mark === "battery" || mark === "protons";
  if (membrane) {
    for (let i = 0; i < 32; i++) {
      const x = 41 + i * 14;
      if (Math.abs(x - 260) < 43) continue;
      line(c, `M${x} 127v27`, C.oil, 7);
      for (const y of [125, 156]) head(c, x, y, 12);
    }
    const rand = brushRandom(75);
    for (let i = 0; i < 42; i++) red(c, 51 + rand() * 414, (i < 38 ? 27 : 183) + rand() * 73, 10);
    for (const y of [33, 182]) arrow(c, 260, y, 260, y + 60, rust, 3);
  } else {
    for (const [lo, hi, y] of [[27, 242, 55], [283, 493, 182]]) {
      const shape = new Path2D(`M${lo} ${y}H${hi}V229H${lo}Z`);
      washShape(c, shape, sea, (lo + hi) / 2, (229 + y) / 2, (hi - lo) / 2, (229 - y) / 2);
      for (let i = 1; i < 9; i++) line(c, `M${lo + i * 20} ${y + 9}q7 -4 12 0`, C.paper, 1);
    }
    washShape(c, new Path2D("M241 29H275L306 232H231Z"), C.inkSoft, 261, 125, 45, 121);
    if (mark === "flow") {
      line(c, "M129 116H192Q204 116 222 140L274 192Q286 203 304 203H394", dark, 14);
      line(c, "M129 116H192Q204 116 222 140L274 192Q286 203 304 203H394", C.water, 10);
      arrow(c, 337, 203, 397, 203, sea, 3);
    }
  }
  c.save();
  c.translate(260, 142);
  washShape(c, ellipse(0, 0, 44), C.oil, 0, 0, 44, 44);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    line(c, "M0 -6Q-15 -18 0 -37", dark, 4.5);
    line(c, "M1 -6Q-11 -18 1 -37", C.paper, 2);
  }
  dot(c, 0, 0, 8, dark);
  c.restore();
}
