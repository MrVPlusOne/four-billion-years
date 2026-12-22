import { tr } from "../../i18n";
import { C, arrow, mix, wash } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { helix } from "../../sims/cell-illustration";
import { cellStamp } from "../../sims/cell-stamp";
import { protein } from "../../sims/molecular-art";
import { dishPrint } from "../../sims/megaplate-print";
import { mito } from "../../sims/cell-kit";
import { ellipse, note, washShape } from "./plate";

const ink = mix(C.ink, C.membrane, 0.15),
  blue = C.membrane,
  red = C.selfish;
const amber = C.energy,
  grey = C.machine,
  flesh = mix(C.proton, C.paper, 0.66);
const reader = protein(grey),
  green = cellStamp(mix(C.water, C.ok, 0.49));

export function drawing(name: string, mark: string) {
  const board = plate(520, 290, (c) => {
    const field = new Path2D(
      "M21 112C37 29 155 19 261 29C408 0 492 51 493 163Q490 258 362 258Q250 277 93 248Q-4 215 21 112Z",
    );
    c.save();
    c.clip(field);
    bloom(c, 171, 132, 184, 121, grey, 0.15, 32);
    bloom(c, 371, 143, 161, 120, amber, 0.11, 16);
    grain(c, field, 0.28);
    c.restore();
    illustrate(c, name, mark);
  });
  board.className = "sketch";
  board.setAttribute("aria-hidden", "true");
  return board;
}

function illustrate(c: Pen, name: string, m: string) {
  switch (name) {
    case "message":
      return message(c, m);
    case "calendar":
      return calendar(c, m);
    case "nodes":
      return lymph(c, m);
    case "alarm":
      return sensor(c, m);
    case "spike":
      return spike(c, m);
    case "salt":
      return pans(c);
    case "archive":
      return archive(c, m);
    case "clock":
      return stopwatch(c, m);
    case "sickle":
      return vessel(c, m);
    case "marrow":
    case "family":
      return family(c, m);
    case "hospital":
      return patients(c, m);
    case "switch":
      return switches(c, m);
    case "dish":
    case "evidence":
      return dish(c, m);
    case "copies":
      return copies(c, m);
    case "meal":
      return meal(c, m);
    case "weight":
      return weight(c, m);
    case "objects":
      return objects(c);
    case "wash":
      return gel(c, m);
    case "cabinet":
      return medicine(c, m);
    case "milk":
      return milk(c, m);
    case "babies":
      return babies(c, m);
    case "pond":
      return soup(c, m);
    case "thread":
      return thread(c, m);
    default:
      throw new Error("Missing lecture picture " + name);
  }
}

function shape(c: Pen, path: string, colour: string) {
  const bounds = new Path2D(path);
  c.save();
  c.clip(bounds);
  fill(c, bounds, mix(C.paper, colour, 0.42));
  bloom(c, 166, 173, 291, 168, colour, 0.47, 43);
  bloom(c, 401, 69, 209, 164, C.paper, 0.72, 18);
  grain(c, bounds, 0.67);
  const lines = new Path2D();
  for (let x = -50; x < 600; x += 5) {
    lines.moveTo(x, 280);
    lines.quadraticCurveTo(x + 15, 229, x + 75, 159 + 24 * Math.cos(x / 28));
  }
  hatch(c, bounds, lines, wash(ink, 0.25));
  c.restore();
  line(c, bounds, mix(ink, colour, 0.29), 1.6);
}

function disc(c: Pen, x: number, y: number, a: number, b: number, colour: string) {
  washShape(c, ellipse(x, y, a, b), colour, x, y, a, b);
}

function box(c: Pen, x: number, y: number, w: number, h: number, colour: string) {
  const p = new Path2D();
  p.roundRect(x, y, w, h, Math.min(8, h / 3));
  washShape(c, p, colour, x + w / 2, y + h / 2, w / 2, h / 2);
}

function antibody(c: Pen, x: number, y: number, angle: number, scale = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  for (const [pen, w] of [
    [ink, 9],
    [amber, 5],
  ] as const) {
    line(c, "M0 23V0L-17-21M0 0L17-21", pen, w);
  }
  c.restore();
}

function wave(c: Pen, x: number, y: number, n: number, colour = red) {
  c.save();
  c.translate(x, y);
  for (let k = 0; k < n; k++) {
    line(c, `M${k * 23} 0q11.5 ${k % 2 ? 19 : -19} 23 0`, colour, 3);
  }
  c.restore();
}

function message(c: Pen, m: string) {
  if (m === "opening" || m === "recipe" || m === "borrowed" || m === "thread") {
    shape(
      c,
      "M24 201Q77 165 149 151L218 119Q246 117 241 136L213 161L285 168Q307 179 285 194L207 222Q173 245 110 229L48 255Z",
      flesh,
    );
    line(c, "M110 198Q139 191 166 207M91 205Q104 209 108 227M149 174Q184 177 198 190", grey);
    shape(c, "M158 49Q169 57 180 54L332 38L318 154L145 175Z", C.paper);
    for (const y of [82, 110, 138]) wave(c, 179, y, 5);
    disc(c, 417, 129, 60, 71, C.water);
    disc(c, 435, 104, 24, 23, grey);
    wave(c, 378, 150, 3);
    arrow(c, 328, 121, 347, 121, ink, 2);
    return;
  }
  if (m === "ready") {
    disc(c, 96, 133, 60, 60, C.water);
    line(c, ellipse(96, 133, 54), blue, 2);
    for (const y of [111, 134, 157]) wave(c, 61, y, 3);
    note(c, 96, 228, tr("小泡", "Bubble"), slate, 19);
    wave(c, 192, 138, 6);
    dot(c, 249, 129, 10, amber);
    line(c, ellipse(249, 129, 17), ink, 2);
    note(c, 260, 228, tr("改装的字母", "Modified letter"), slate, 19);
    shape(c, "M409 191V153Q355 128 383 102Q390 75 423 95Q456 72 466 106Q482 134 434 157V191Z", C.ok);
    for (const y of [148, 162]) {
      line(c, `M399 ${y}h47`, ink, 4);
      dot(c, 446, y, 5, amber);
    }
    note(c, 421, 228, tr("两颗销子", "Two pins"), slate, 19);
    return;
  }
  if (m === "sequence") {
    for (let j = 0; j < 4; j++) {
      const y = 68 + j * 49;
      wave(c, 79, y, 16);
      for (let i = 0; i < 16; i++) {
        const x = 90 + 23 * i;
        line(c, `M${x} ${y + (i % 2 ? 9 : -9)}v14`, grey, 1.7);
        dot(c, x, y + (i % 2 ? 23 : 5), 6, [blue, amber, C.ok, red][(i * 3 + j + ((i * j) % 5)) % 4]);
      }
    }
    return;
  }
  if (m === "partner") {
    disc(c, 260, 144, 160, 116, C.water);
    mito(c, 276, 142, 174, 87, -0.2);
    return;
  }
  const reverse = m === "reverse";
  disc(c, 126, 138, 92, 90, C.water);
  disc(c, 122, 133, 72, 66, mix(grey, C.water, 0.55));
  helix(c, 70, 134, 104, 10, ink);
  note(c, 125, 91, "DNA", ink, 20);
  if (m === "original") return;
  const translating = ["translation", "book", "chain"].includes(m);
  wave(c, 272, 143, 9);
  if (m !== "copyback" && m !== "vaccine") {
    if (reverse) arrow(c, 262, 141, 208, 141, red, 2.5);
    else arrow(c, 213, 141, 260, 141, blue, 2.5);
  }
  note(c, 376, 195, reverse ? "RNA" : "mRNA", red);
  if (translating || reverse) {
    reader(c, 374, 130, 81, 64);
    if (translating) {
      line(c, "M354 155v8h53v-8", ink, 1.7);
      for (let k = 0; k < 7; k++) dot(c, 361 + 13 * k, 105 - 40 * Math.sin(k * 0.37), 7, k % 2 ? amber : C.ok);
    }
  }
  if (m === "vaccine") {
    line(c, "M223 117l29 44m0-44l-29 44", red, 3);
    reader(c, 412, 132, 74, 55);
  }
}

function calendar(c: Pen, m: string) {
  if (m === "mouse") {
    line(c, "M147 185C22 229 14 105 65 113Q94 115 77 144", red, 3);
    shape(
      c,
      "M110 178C81 75 242 62 302 97Q344 98 411 152Q381 183 297 186L328 201L280 201L261 189L160 193L189 206L117 205Z",
      grey,
    );
    disc(c, 306, 97, 32, 32, flesh);
    dot(c, 355, 132, 6, ink);
    dot(c, 408, 153, 6, red);
    line(c, "M198 141Q227 179 164 190M373 148l58-23M373 152l66-7M373 155l53 13", ink);
    return;
  }
  const pair: Record<string, string[]> = {
    posted: [tr("序列上网", "Published"), "11 Jan"],
    dates: [tr("定稿", "Design"), tr("第一针", "First shot")],
    january: ["11 Jan", "13 Jan"],
    march: ["13 Jan", "16 Mar"],
    headstart: ["?", "2020"],
    delay: ["1990", "2020"],
    kariko: ["1995", "…"],
    study: ["1995", "2005"],
    news: ["2005", "2020"],
    prize: ["2005", "2023"],
    years: [tr("呼吸道合胞病毒", "RSV"), "…"],
    early: ["2013", "…"],
    rsv: ["2013", "2023"],
    mers: ["2017", "2020"],
  };
  const translate = (v: string) =>
    v.replace(/(\d+) (Jan|Mar)/, (_, n, month) => tr((month === "Jan" ? "1" : "3") + " 月 " + n + " 日", v));
  const values = pair[m] ?? pair.dates;
  for (const [i, v] of values.entries()) {
    const x = 61 + 242 * i;
    box(c, x + 6, 78, 153, 138, grey);
    box(c, x, 70, 153, 138, C.paper);
    box(c, x, 70, 153, 35, red);
    for (const k of [23, 127]) line(c, `M${x + k} 55v26`, ink, 6);
    note(c, x + 76, 152, translate(v), ink, v === "呼吸道合胞病毒" ? 18 : v.length > 7 ? 22 : 26);
  }
  arrow(c, 229, 142, 288, 142, slate, 2);
  if (m === "march") note(c, 260, 245, tr("63 天", "63 days"), red);
}

const slate = mix(grey, C.ink, 0.42);

function lymph(c: Pen, m: string) {
  shape(
    c,
    "M114 146C48 55 195 7 309 48C438 67 474 195 381 236Q272 283 204 237Q138 209 185 166Q158 139 114 146Z",
    mix(red, C.paper, 0.52),
  );
  line(c, "M22 185Q104 181 169 144M30 199Q117 191 182 157M358 67L421 26M371 74L438 36", grey, 4);
  const rand = brushRandom(194);
  for (let j = 0; j < 21; j++) {
    const x = 244 + rand() * 122,
      y = 83 + rand() * 115;
    c.drawImage(green, x - 12, y - 12, 28, 28);
  }
  if (m === "traces") wave(c, 122, 107, 4);
  else for (let i = 0; i < 4; i++) antibody(c, 132 + 53 * i, 99 + i * 31, 0.7 - i * 0.3, 0.7);
}

function sensor(c: Pen, m: string) {
  wave(c, 124, 93, 12);
  if (m === "readers" || m === "quiet") {
    dot(c, 251, 83, 9, amber);
    line(c, ellipse(251, 83, 15), ink);
  }
  reader(c, 137, 166, 97, 76);
  note(c, 135, 231, tr("感受器", "Sensor"), slate);
  const range = m === "quiet" ? 1 : 3;
  for (let i = 0; i < range; i++) line(c, `M${193 + 10 * i} 143q14 23 0 46`, red, 3);
  reader(c, 375, 166, 110, 76);
  note(c, 374, 231, tr("核糖体", "Ribosome"), slate);
}

function spike(c: Pen, m: string) {
  const particle = () => {
    disc(c, 155, 144, 87, 87, C.water);
    line(c, ellipse(155, 144, 83), blue, 2);
    for (let i = 0; i < 15; i++) {
      c.save();
      c.translate(155, 144);
      c.rotate((i * Math.PI * 2) / 15);
      line(c, "M87 0h17m0-8q-10 8 0 16", C.ok, 4);
      c.restore();
    }
  };
  particle();
  if (m === "surface") return;
  line(c, "M257 130L326 90M257 156L326 205", grey, 1.2);
  disc(c, 381, 147, 85, 91, C.paper);
  if (m === "changed") {
    line(c, "M380 205V80M364 115l16-35 16 35", C.ok, 9);
  } else {
    shape(c, "M368 198V161Q313 134 344 108Q349 87 381 105Q408 82 419 115Q437 143 392 164V198Z", C.ok);
    line(c, "M347 120Q392 111 377 158M398 109Q416 127 389 141", ink);
  }
}

function pans(c: Pen) {
  bloom(c, 264, 127, 227, 98, blue, 0.24, 21);
  shape(c, "M12 122L87 97L133 99L168 89L256 121L355 84L476 114L505 126V143H12Z", C.machine);
  for (let i = 0; i < 4; i++) {
    const y = 141 + 23 * i,
      x = 57 - 7 * i;
    shape(c, `M${x} ${y}h${404 + 14 * i}l14 20H${x - 17}Z`, i % 2 ? flesh : C.water);
  }
  for (const x of [80, 175, 310, 402]) line(c, `M${x} 136L${x + (x - 259) * 0.3} 237`, ink, 2);
  disc(c, 388, 61, 26, 26, amber);
}

function archive(c: Pen, m: string) {
  const colours = [red, amber, C.ok, grey];
  const strip = (y: number, n: number) => {
    helix(c, 38, y, 450, 9, ink);
    for (let i = 0; i < n; i++) {
      const x = 64 + i * 86;
      if (m !== "spaces") box(c, x, y - 17, 32, 34, blue);
      box(c, x + 33, y - 13, 46, 26, i === 4 ? grey : colours[i % 4]);
    }
  };
  strip(84, 4);
  if (m === "match" || m === "yoghurt" || m === "newentry") {
    line(c, m === "newentry" ? "M376 101L452 186" : "M376 101L376 176", red, 2);
    if (m === "newentry") strip(204, 5);
    else {
      wave(c, 300, 194, 7, grey);
      box(c, 352, 176, 46, 32, grey);
    }
  } else if (m === "name" || m === "turn") {
    reader(c, 329, 201, 111, 82);
    wave(c, 99, 210, 9);
    arrow(c, 182, 116, 188, 176, ink, 2);
  } else strip(202, 4);
}

function stopwatch(c: Pen, m: string) {
  c.save();
  c.translate(-52, 0);
  disc(c, 250, 155, 107, 107, grey);
  disc(c, 250, 155, 97, 97, C.paper);
  box(c, 231, 23, 38, 21, grey);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    line(
      c,
      `M${250 + 88 * Math.sin(a)} ${155 - 88 * Math.cos(a)}l${(i % 5 ? 4 : 9) * Math.sin(a)} ${
        -(i % 5 ? 4 : 9) * Math.cos(a)
      }`,
      ink,
      i % 5 ? 1 : 2,
    );
  }
  line(c, "M250 155L250 77", ink, 3.5);
  if (m === "elapsed") line(c, "M250 155L250 217", ink, 4);
  dot(c, 250, 155, 7, red);
  c.restore();
  if (m === "elapsed") note(c, 396, 154, tr("约 6 小时", "About 6 h"), red, 21);
}

function erythrocyte(c: Pen, x: number, y: number, r: number, bent = false) {
  if (!bent) {
    disc(c, x, y, r, r * 0.63, red);
    line(c, ellipse(x, y, r * 0.53, r * 0.26), mix(ink, red, 0.7), 1.6);
    return;
  }
  c.save();
  c.translate(x, y);
  c.scale(r / 48, r / 48);
  const cell = new Path2D("M-47 27C-25-47 35-43 48 25Q5-19-47 27Z");
  washShape(c, cell, red, 0, -3, 48, 31);
  line(c, "M-30 3Q-3-32 33 2M-32 7Q-1-27 31 5", ink, 2);
  c.restore();
}

function vessel(c: Pen, m: string) {
  const bent = ["fibre", "blockage"].includes(m);
  if (m === "sickle" || m === "fibre") {
    erythrocyte(c, 137, 143, 81);
    arrow(c, 232, 145, 283, 145, slate, 2);
    erythrocyte(c, 384, 143, 87, bent);
    for (let i = 0; i < 11; i++) dot(c, 102 + ((i * 13) % 66), 127 + ((i * 19) % 37), 4, ink);
    if (bent) line(c, "M330 142Q385 68 434 137", ink, 3);
    else for (let i = 0; i < 11; i++) dot(c, 352 + ((i * 13) % 69), 121 + ((i * 19) % 43), 4, ink);
    return;
  }
  shape(c, "M21 79Q159 73 219 112Q271 144 366 97L497 79V211L374 194Q307 151 229 179Q121 226 21 209Z", flesh);
  for (const x of [72, 142, 382, 452]) erythrocyte(c, x, 144, 29);
  erythrocyte(c, 265, 137, 45, bent);
  if (bent) erythrocyte(c, 218, 151, 42, true);
  else arrow(c, 194, 145, 213, 145);
}

function family(c: Pen, m: string) {
  if (m === "body" || m === "conflict") {
    // One cell, then neighbours, then an outline taking shape.
    c.drawImage(green, 27, 111, 66, 66);
    arrow(c, 98, 144, 132, 144);
    for (let i = 0; i < 7; i++) {
      const angle = (i * Math.PI) / 3;
      const r = i ? 34 : 0;
      c.drawImage(green, 177 + r * Math.cos(angle), 125 + r * Math.sin(angle), 38, 38);
    }
    arrow(c, 254, 144, 288, 144);
    const outline = "M386 46C326 42 290 120 323 181Q342 229 411 231Q462 231 477 200Q418 223 403 177Q385 146 408 128C462 89 433 46 386 46Z";
    shape(c, outline, flesh);
    line(c, "M354 88Q316 144 355 190Q380 220 423 222M342 134l-16 3m18 8-16 5m20 5-15 8m22 3-14 9", ink);
    disc(c, 396, 84, 12, 12, grey);
    if (m === "conflict") {
      for (const [x, y] of [[346, 136], [358, 147], [347, 157], [370, 135], [360, 126]]) disc(c, x, y, 8, 8, red);
    }
    return;
  }
  c.drawImage(green, 228, 7, 64, 64);
  const single = m === "marrow" || m === "bloodline";
  for (let i = 0; i < 2; i++) {
    if (single && i) break;
    const x = single ? 260 : 134 + 252 * i;
    arrow(c, 257, 76, x, 131, ink, 2);
    if (!i) {
      for (let j = 0; j < 3; j++) erythrocyte(c, x + 53 * (j - 1), 169, 24);
      note(c, x, 237, tr("血细胞", "Blood cells"), slate);
    } else {
      for (let j = 0; j < 3; j++) {
        const u = x + 49 * (j - 1);
        disc(c, u, 159, 11, 17, grey);
        line(c, `M${u} 176q16 11 2 20t-7 20`, ink);
      }
      note(c, x, 246, tr("生殖细胞", "Germ cells"), slate);
    }
    if (!i && m === "edit") line(c, ellipse(x, 170, 97, 50), red, 2.4);
  }
}

function patients(c: Pen, m: string) {
  for (let i = 0; i < 29; i++) {
    const x = 58 + (i % 10) * 45,
      y = 51 + 63 * Math.floor(i / 10);
    const inked = m === "outcome" && i < 28;
    const colour = inked ? C.ok : grey;
    disc(c, x, y, 9, 10, colour);
    const torso = new Path2D(`M${x - 14} ${y + 39}v-14q1-13 14-13t14 13v14Z`);
    washShape(c, torso, colour, x, y + 25, 15, 15);
  }
  if (m === "outcome") note(c, 260, 251, tr("28 位，至少连续一年", "28 people · at least one year"), ink, 21);
  else if (m === "limits") note(c, 260, 251, tr("没有对照组", "No comparison group"), ink);
}

function switches(c: Pen, m: string) {
  for (let i = 0; i < 2; i++) {
    const y = 93 + 108 * i;
    helix(c, 48, y, 424, 12, ink);
    box(c, 81, y - 14, 57, 28, i ? C.ok : grey);
    box(c, 235, y - 18, 183, 36, m === "milk" || i ? blue : grey);
    if (m !== "milk") box(c, 326, y - 12, 17, 24, C.paper);
    if (!i) reader(c, 219, y - 15, 58, 54);
    else arrow(c, 151, y - 33, 218, y - 33, ink, 2);
  }
}

function dish(c: Pen, m: string) {
  dishPrint(c, m === "ten" ? "steps" : "opening");
  if (m === "middle" || m === "bands") {
    arrow(c, 76, 18, 224, 18, slate, 2);
    arrow(c, 444, 18, 296, 18, slate, 2);
    note(c, 260, 270, tr("抗生素浓度向中间升高", "More antibiotic towards the centre"), slate, 19);
    if (m === "middle") {
      line(c, "M235 38h50v210h-50Z", C.paper, 3);
      note(c, 260, 17, "3000×", red, 20);
    }
  }
  if (m === "ten") {
    line(c, ellipse(260, 144, 36, 64), C.paper, 5);
    line(c, ellipse(260, 144, 36, 64), red, 2.7);
    note(c, 260, 271, tr("约十天后 · 示意", "About ten days later · schematic"), slate, 19);
  }
  if (m === "measure" || m === "lineage") {
    disc(c, 251, 141, 75, 75, C.paper);
    line(c, "M201 144Q211 67 250 102Q290 63 311 137L260 171Q210 196 201 144Z", ink, 2);
    note(c, 230, 126, tr("甲", "A"), slate);
    note(c, 274, 123, tr("乙", "B"), slate);
    note(c, 253, 182, "?", red, 34);
    line(c, "M307 193L372 245", ink, 12);
  }
  if (m === "size") note(c, 260, 271, tr("1.2 米 × 60 厘米", "1.2 m × 60 cm"), slate);
}

function copies(c: Pen, m: string) {
  const random = brushRandom(321);
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 10; k++) {
      const x = 48 + k * 45 + random() * 15,
        y = 48 + j * 43 + random() * 13;
      const different = (k === 2 && j === 3) || (k === 7 && j === 1);
      const colour = different ? red : blue;
      c.save();
      if ((m === "combination" && !different) || m === "control") c.globalAlpha = 0.18;
      disc(c, x, y, 14, 14, colour);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        dot(c, x + 16 * Math.cos(a), y + 16 * Math.sin(a), 2, colour);
      }
      c.restore();
    }
}

function meal(c: Pen, m: string) {
  disc(c, 136, 138, 99, 99, C.paper);
  line(c, ellipse(136, 138, 84), blue);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    disc(c, 135 + 45 * Math.cos(a), 140 + 42 * Math.sin(a), 26, 19, i % 3 ? C.ok : amber);
  }
  line(c, "M260 65v158M249 65v35q12 16 23 0V65", slate, 3);
  if (m === "appetite") return;
  for (let i = 0; i < 10; i++) {
    const x = 320 + (i % 5) * 34,
      y = 92 + 55 * Math.floor(i / 5);
    if ((m === "minutes" || m === "incoming") && i % 2 === 0) c.globalAlpha = 0.17;
    disc(c, x, y, 11, 11, blue);
    c.globalAlpha = 1;
    if (m !== "meal") line(c, ellipse(x, y, 15), ink);
    if (m === "incoming") disc(c, x, 187 + 26 * Math.floor(i / 5), 10, 10, C.ok);
  }
  note(c, 388, 239, "GLP-1", ink);
}

function weight(c: Pen, m: string) {
  const x = [73, 256, 448],
    y = [67, 218, 120];
  const first = m === "baseline",
    second = m === "low";
  const n = first ? 1 : second ? 2 : 3;
  for (let i = 0; i < n; i++) {
    if (i) {
      c.save();
      c.setLineDash([6, 5]);
      line(c, `M${x[i - 1]} ${y[i - 1]}L${x[i]} ${y[i]}`, i === 1 ? blue : red, 3);
      c.restore();
    }
    dot(c, x[i], y[i], 7, ink);
    note(c, x[i], y[i] - 25, ["100", "83", "94"][i], ink, 25);
    note(c, x[i], 263, [tr("第一针", "Start"), tr("停针", "Stop"), tr("一年后", "A year later")][i], slate, 18);
  }
  if (m === "coaching") {
    line(c, "M256 72V171", slate, 1.5);
    note(c, 256, 51, tr("辅导也停了", "Coaching ended too"), slate, 18);
  }
  if (m === "reference" || m === "together" || m === "coaching") {
    line(c, "M82 67H449V107", blue, 2);
    note(c, 391, 90, "−6%", blue);
  } else if (n === 3) note(c, 375, 188, "+11", red);
}

function bottle(c: Pen, x: number, y: number) {
  box(c, x - 26, y - 41, 52, 86, mix(C.water, blue, 0.23));
  box(c, x - 15, y - 52, 30, 12, grey);
  line(c, `M${x} ${y - 52}v-12h26l7 5`, slate, 5);
  box(c, x - 20, y - 21, 40, 38, C.paper);
  line(c, `M${x} ${y - 13}v21m-10-11h20`, C.ok, 5);
}

function glass(c: Pen, x: number, y: number) {
  const path = new Path2D(`M${x - 36} ${y - 49}l9 94h54l9-94Z`);
  washShape(c, path, C.water, x, y, 36, 48);
  fill(c, `M${x - 31} ${y - 24}l7 66h48l7-66Z`, C.card);
  line(c, ellipse(x, y - 23, 32, 6), grey);
  line(c, ellipse(x, y - 49, 36, 7), slate);
  line(c, `M${x - 21} ${y - 14}l6 42`, C.water, 3);
}

function infant(c: Pen, x: number, y: number) {
  disc(c, x, y + 20, 39, 56, C.water);
  disc(c, x, y - 17, 30, 31, flesh);
  line(c, `M${x - 17} ${y - 20}q5 5 10 0m14 0q4 5 10 0M${x - 3} ${y - 8}q4 3 8 0`, slate, 1.8);
  line(c, `M${x - 35} ${y + 4}l62 34m-57-2l56-30`, grey, 2);
  line(c, `M${x - 4} ${y - 47}q-12 -9 1 -12t4 10`, ink);
}

function packet(c: Pen, x: number, y: number) {
  box(c, x - 35, y - 43, 70, 94, grey);
  for (let k = 0; k < 4; k++)
    for (const left of [-1, 1]) disc(c, x + left * 14, y - 28 + k * 21, 10, 8, k === 1 ? C.dead : C.paper);
}

function objects(c: Pen) {
  bottle(c, 61, 139);
  packet(c, 160, 141);
  glass(c, 258, 140);
  erythrocyte(c, 353, 142, 37, true);
  infant(c, 448, 137);
}

function gel(c: Pen, m: string) {
  if (m === "rinse") {
    box(c, 68, 137, 110, 57, C.water);
    line(c, "M75 150h95m-87 29h75", blue);
    note(c, 124, 165, tr("肥皂", "Soap"), ink, 19);
    for (const [x, y, r] of [[97, 118, 9], [122, 97, 15], [146, 128, 8]]) disc(c, x, y, r, r, C.water);
  } else bottle(c, 124, 145);
  for (const [k, x] of [278, 413].entries()) {
    disc(c, x, 143, 48, 48, grey);
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * i) / 7;
      dot(c, x + 48 * Math.cos(a), 143 + 48 * Math.sin(a), 4, slate);
    }
    if ((m === "soap" || m === "rinse") && !k) line(c, ellipse(x, 143, 57), blue, 5);
    note(c, x, 226, k ? tr("诺如", "Norovirus") : tr("新冠", "COVID"), ink, 19);
  }
}

function medicine(c: Pen, m: string) {
  packet(c, 109, 147);
  if (m === "cold") {
    note(c, 319, 138, "?", slate, 69);
    return;
  }
  reader(c, 335, 121, 147, 112);
  wave(c, 236, 137, 9, red);
  note(c, 333, 217, tr("细菌的核糖体", "Bacterial ribosome"), ink);
}

function milk(c: Pen, m: string) {
  if (m === "milkanswer") {
    switches(c, "milk");
    return;
  }
  glass(c, 143, 141);
  for (let i = 0; i < 3; i++) {
    disc(c, 291 + 34 * i, 102 + 42 * i, 17, 17, blue);
    disc(c, 322 + 34 * i, 102 + 42 * i, 17, 17, amber);
  }
}

function babies(c: Pen, m: string) {
  for (const [k, x] of [147, 373].entries()) {
    infant(c, x, 140);
    if (m === "both" || m === "loan" || (m === "mother" && !k))
      for (const i of [-1, 1]) antibody(c, x + i * 69, 110 + 9 * i, i * 0.52, 0.66);
    note(c, x, 251, k ? tr("乙", "Leo") : tr("甲", "Mia"), slate);
  }
}

function soup(c: Pen, m: string) {
  const rand = brushRandom(373);
  const enclosed = m === "membrane" || m === "gradient";
  if (enclosed) disc(c, 264, 145, 124, 124, C.water);
  for (let i = 0; i < 33; i++) {
    const a = i * 2.4,
      dist = 18 * Math.sqrt(i);
    const x = enclosed ? 264 + dist * Math.cos(a) : 42 + 432 * rand();
    const y = enclosed ? 145 + dist * Math.sin(a) : 32 + 222 * rand();
    if (i % 5 === 0) {
      c.fillStyle = red;
      c.fillRect(x - 7, y - 7, 14, 14);
    } else dot(c, x, y, 7, C.ok);
  }
  if (m === "gradient") for (let i = 0; i < 17; i++) dot(c, 140 + i * 15, 18 + 20 * Math.sin(0.6 * i), 6, C.proton);
}

function thread(c: Pen, m: string) {
  const curve = "M46 142C117 7 188 142 258 142S400 277 471 142";
  line(c, curve, C.paper, 8);
  line(c, curve, red, 3);
  for (let i = 0; i < 8; i++) {
    const t = i / 7,
      x = 46 + t * 425;
    const u = (i < 4 ? t : 1 - t) * 2;
    const y = 142 + (i < 4 ? -1 : 1) * 405 * u * (1 - u) ** 2;
    if (i === 0) disc(c, x, y, 22, 19, C.water);
    else if (i === 7) infant(c, x - 14, y - 31);
    else c.drawImage(green, x - 14, y - 14, 28, 28);
  }
  if (m === "future") {
    line(c, "M476 85q12-12 15-25", red, 2);
    note(c, 493, 37, "?", slate, 38);
  }
}
