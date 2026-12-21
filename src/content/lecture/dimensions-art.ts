import { plate as specimen } from "../../book";
import { tr } from "../../i18n";
import { capillarySection } from "../../sims/capillaries";
import { cellStamp } from "../../sims/cell-stamp";
import { bilayer, turbine } from "../../sims/crista";
import { bloom, brushRandom, dot, fill, hatch, line, plate, type Pen } from "../../sims/illustration";
import { arrow, C, mix, wash } from "../../sims/lib";
import { bead, protein, vesicleRim } from "../../sims/molecular-art";
import { mammalIllustrations } from "../../sims/scaling";
import { beetle } from "../../sims/trachea";
import { ellipse, note, washShape } from "./plate";

const blue = C.membrane,
  red = C.selfish,
  amber = C.energy,
  ink = C.ink;
const flesh = mix(C.proton, C.paper, 0.52),
  russet = mix(C.proton, ink, 0.4);
const oxygen = bead(blue),
  sugar = bead(amber),
  insulin = protein(C.ok),
  rim = vesicleRim();
const wingCases = beetle(),
  { portrait } = mammalIllustrations();
const mouse = portrait(1, false),
  elephant = portrait(5, false),
  shrew = portrait(0, false);
const tissue = cellStamp(flesh),
  tumour = cellStamp(mix(red, C.paper, 0.4));
const membrane = bilayer(),
  rotor = turbine();
const crossSection = capillarySection();

export function dimensionsDrawing(name: string, mark: string) {
  if (name === "griffin" && mark !== "bird") {
    const picture = new Image();
    picture.src = specimen("dragonfly");
    picture.alt = "";
    return picture;
  }
  const canvas = name === "capillaries" ? openings(mark) : plate(520, 290, (c) => {
    bloom(c, 220, 149, 230, 123, blue, 0.08, 96);
    bloom(c, 390, 130, 107, 119, amber, 0.09, 11);
    draw(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function openings(mark: string) {
  return plate(380, 268, c => {
    crossSection(c, 380, 268);
    if (mark === "mouths") {
      line(c, ellipse(280, 117, 80), red, 2);
      return;
    }
    const box = new Path2D();
    if (mark === "left" || mark === "right") box.roundRect(mark === "left" ? 26 : 228, 234, 104, 26, 8);
    else box.roundRect(16, mark === "total" ? 203 : 233, 348, 28, 9);
    line(c, box, red, 1.8);
  });
}

function washPath(c: Pen, path: string, colour: string, x: number, y: number, w: number, h: number) {
  washShape(c, new Path2D(path), colour, x, y, w, h);
}
function oval(c: Pen, x: number, y: number, rx: number, ry: number, colour: string) {
  washShape(c, ellipse(x, y, rx, ry), colour, x, y, rx, ry);
}
function tube(c: Pen, d: string, width: number, colour: string) {
  line(c, d, mix(ink, colour, 0.45), width + 3);
  line(c, d, mix(C.paper, colour, 0.49), width);
  line(c, d, wash(C.paper, 0.62), width * 0.42);
}
function field(c: Pen, x: number, y: number, n: number, specimen: HTMLCanvasElement, size: number) {
  for (let i = 0; i < n; i++) {
    const r = size * 0.5 * Math.sqrt(i),
      a = i * 2.4;
    c.drawImage(specimen, x + r * Math.cos(a) - size / 2, y + r * Math.sin(a) - size / 2, size, size);
  }
}

function draw(c: Pen, name: string, m: string) {
  switch (name) {
    case "street":
      return street(c);
    case "beetle":
      return insect(c, m);
    case "sections":
      for (const [x, percent] of [
        [137, 2],
        [383, 18],
      ]) {
        oval(c, x, 128, 91, 91, flesh);
        const r = 91 * Math.sqrt(percent / 100);
        oval(c, x, 128, r, r, blue);
        for (let i = 0; i < 32; i++) {
          const a = (i * Math.PI) / 16;
          line(
            c,
            "M" + (x + 78 * Math.cos(a)) + " " + (128 + 78 * Math.sin(a)) + "l" + 9 * Math.cos(a + 0.3) + " " + 9 * Math.sin(a + 0.3),
            russet,
            0.85
          );
        }
        note(c, x, 249, (x < 200 ? tr("小", "Small") : tr("大", "Large")) + " · " + percent + "%", blue, 23);
      }
      return;
    case "passage":
      return passage(c, m);
    case "griffin":
      washPath(
        c,
        "M18 49Q88 10 178 54L247 96Q276 72 312 100L345 88Q434 23 509 38L466 78L492 73L437 111L469 107L415 134L422 145L312 149L270 197L255 242L189 223L238 166L181 137L100 124L122 111L51 90L72 85Z",
        russet,
        255,
        123,
        230,
        110
      );
      for (const x of [100, 130, 160, 190, 345, 375, 405, 435]) line(c, `M263 132Q${x} 97 ${x} 65`, ink, 1);
      oval(c, 277, 117, 28, 21, C.paper);
      dot(c, 286, 111, 4, ink);
      fill(c, "M299 116Q323 116 314 135L297 128Z", amber);
      return;
    case "bones":
      return bones(c);
    case "cube":
      return blocks(c, m);
    case "exponent":
      return powers(c, m);
    case "network":
      return tree(c, m);
    case "pulse":
    case "wind":
      return mammals(c, name, m);
    case "lung":
      return lungs(c, m);
    case "alveolus":
      return crossing(c, m);
    case "cornea":
      return cornea(c);
    case "tumour":
      field(c, 256, 142, 68, tumour, 20);
      for (let i = 0; i < 9; i++) dot(c, 126 + i * 5, 135 + 25 * Math.sin(i), 3.5, C.machine);
      tube(c, "M69 24C112 114 25 171 88 266", 16, red);
      if (m === "sprout") tube(c, "M80 101C148 56 159 152 218 120T348 136", 10, red);
      if (m === "block") line(c, "M134 93L155 183M155 93L134 183", red, 6);
      return;
    case "cola":
      return cola(c, m);
    case "pancreas":
      return pancreas(c, m);
    case "transport":
      return doors(c, m);
    case "liver":
      return liver(c, m);
    case "casebook":
      return casebook(c, m);
    case "kidney":
      return kidney(c, m);
    case "infusion":
      return infusion(c, m);
    case "shower":
      return shower(c, m);
    case "nectar":
      return nectar(c, m);
    case "warmth":
      return warmth(c, m);
    case "foxes":
      return foxes(c, m);
    case "stone":
      return stone(c);
    case "invader":
      return invader(c, m);
    default:
      throw new Error("Missing dimensions plate " + name);
  }
}

function street(c: Pen) {
  for (const [x, y, w] of [
    [24, 223, 79],
    [360, 204, 127],
    [164, 176, 157],
  ]) {
    washPath(c, `M${x} ${y}h${w}V272H${x}Z`, C.machine, x + w / 2, y + 34, w / 2, 60);
    washPath(c, `M${x - 11} ${y}l${w / 2 + 11} ${-w * 0.3}L${x + w + 11} ${y}Z`, red, x + w / 2, y - 11, w / 2, 23);
    for (let i = 0; i < 3; i++) {
      const bx = x + w * (0.17 + i * 0.33);
      line(c, `M${bx - 6} ${y + 11}h12v18h-12ZM${bx} ${y + 11}v18`, ink, 1.35);
    }
  }
  for (const d of [
    "M234 79L178 91L127 215L111 228",
    "M256 80L306 58L353 151L361 145",
    "M264 82L344 99L415 157L430 157",
    "M236 84L196 127L147 257L127 266",
    "M259 86L327 112L343 236L354 246",
    "M267 83L384 69L440 134L462 139",
  ]) {
    line(c, d, ink, 5);
    line(c, d, russet, 2.5);
  }
  line(c, "M295 66L338 25L398 38M322 73L394 54L436 64", ink, 2.3);
  oval(c, 149, 76, 55, 38, russet);
  oval(c, 209, 81, 14, 12, russet);
  oval(c, 253, 78, 35, 21, russet);
  oval(c, 308, 78, 28, 26, russet);
  line(c, "M329 95L340 105L352 94M330 89L349 90L350 82M122 43Q104 70 124 109M149 39Q126 73 149 113M170 42Q154 79 179 107", ink, 2);
  dot(c, 317, 73, 6, ink);
  dot(c, 319, 71, 1.7, C.paper);
}

function insect(c: Pen, m: string) {
  if (m === "titan" || m === "rule") {
    // The ruler spans the beetle's body, excluding the long, jointed antennae.
    for (const side of [-1, 1]) {
      c.save();
      c.translate(0, 112);
      c.scale(1, side);
      const antenna = new Path2D();
      antenna.moveTo(127, 12);
      for (const [x, y] of [[104, 30], [88, 51], [96, 72], [122, 86], [151, 94], [184, 99], [218, 101], [254, 100], [290, 97]]) {
        antenna.lineTo(x, y);
        dot(c, x, y, 2.4, ink);
      }
      antenna.lineTo(326, 91);
      line(c, antenna, ink, 2);
      for (const leg of ["M186 16L145 60L86 72L59 87", "M225 25L240 70L192 87L182 85", "M250 24L329 68L410 89L435 84"]) {
        line(c, leg, ink, 6);
        line(c, leg, russet, 3);
      }
      washPath(c, "M141 4Q112 33 84 6Q112 16 120 0Z", ink, 113, 10, 29, 14);
      c.restore();
    }
    oval(c, 145, 112, 29, 23, russet);
    for (const y of [94, 130]) dot(c, 135, y, 6, ink);
    washPath(c, "M164 84L180 75L179 66L201 76L225 75V149L201 148L179 158L180 149L164 140Z", russet, 195, 112, 34, 44);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(0, 112);
      c.scale(1, side);
      washPath(c, "M217 0L216 41Q237 53 299 48C389 44 418 33 424 0Z", mix(russet, amber, .32), 320, 22, 104, 26);
      for (let i = 1; i < 8; i++) line(c, `M224 ${i * 5.4}Q336 ${i * 7.4} 417 ${i * 1.2}`, wash(ink, .54), 1);
      c.restore();
    }
    if (m === "rule") {
      line(c, "M84 224H424", ink, 2);
      for (let j = 0; j <= 17; j++) line(c, `M${84 + j * 20} 224v${j % 5 && j !== 17 ? 7 : 15}`, ink, 1.6);
      note(c, 254, 263, "≈ 17 cm");
    }
    return;
  }
  if (m === "apple") {
    washPath(c, "M164 91C102 51 70 103 89 161Q120 235 162 217C218 247 276 121 222 89Q193 70 164 91Z", red, 164, 151, 85, 80);
    line(c, "M162 99Q146 52 172 37", russet, 6);
    washPath(c, "M162 69Q180 30 237 50Q216 71 162 69Z", C.ok, 200, 55, 37, 14);
    note(c, 167, 251, "≈ 100 g");
    c.drawImage(wingCases, 299, 99, 155, 83);
    return;
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, 144);
    c.scale(1, side);
    for (const x of [177, 246, 315]) {
      const leg = `M${x} 49l${(x - 246) * 0.6} 48l${(x - 246) * 0.62} 20l-16 9`;
      tube(c, leg, 10, ink);
    }
    c.restore();
  }
  c.drawImage(wingCases, 76, 48, 360, 192);
  if (m === "specimen") return;
  for (const x of [177, 213, 246, 280, 315, 353]) {
    for (const sign of [-1, 1]) {
      const y = 144 + sign * (x === 353 ? 49 : 60);
      if (m !== "holes") {
        tube(c, `M${x} ${y}l6 ${-sign * 31}l-8 ${-sign * 14}`, 4, blue);
        line(c, `M${x + 6} ${y - sign * 31}l13 ${-sign * 12}`, blue, 2);
      }
      dot(c, x, y, 6, C.paper);
      dot(c, x, y, 4, ink);
    }
  }
  if (m === "film") {
    tube(c, "M315 204L356 241L399 261", 4, blue);
    line(c, ellipse(315, 204, 19), C.paper, 6);
    line(c, ellipse(315, 204, 19), red, 3);
    line(c, "M331 193L437 170H509", ink);
    note(c, 474, 147, tr("腿根", "Joint"));
  }
}

function passage(c: Pen, m: string) {
  const wide = m === "wide",
    media = m === "distance";
  const width = wide ? 82 : 38;
  const rng = brushRandom(26);
  for (let row = 0; row < 2; row++) {
    const y = row ? 206 : 70,
      x = row || media ? 466 : 254.5;
    tube(c, `M43 ${y}H${x}`, row ? width : 38, row || !media ? blue : C.machine);
    const steps = new Path2D();
    steps.moveTo(43, y);
    for (let xx = 44; xx < x; xx += 3) steps.lineTo(xx + rng() * 14 - 7, y + rng() * 26 - 13);
    line(c, steps, blue, 1.25);
    oxygen(c, x, y, 16);
    if (wide && row) for (const sign of [-1, 1]) for (let j = 0; j < 10; j++) oxygen(c, 48 + j * 41, y + sign * (22 + 6 * rng()), 12);
    if (media) note(c, 260, y + 43, row ? tr("空气", "Air") : tr("水", "Water"));
    else
      note(
        c,
        176,
        y - (wide && row ? 56 : 41),
        row ? tr("距离 × 2 · 时间 × 4", "Distance × 2 · Time × 4") : tr("距离 × 1 · 时间 × 1", "Distance × 1 · Time × 1"),
        ink,
        18
      );
  }
}

function bones(c: Pen) {
  for (const [y, width, height] of [
    [64, 130, 12],
    [189, 390, 52],
  ]) {
    c.save();
    c.translate(260, y);
    c.scale(width / 200, height / 20);
    const d = new Path2D("M-98 -1C-110 -18 -92 -24 -76 -13C-60 -4 67 -5 78 -12Q97 -24 100 -10L96 0Q110 21 82 15C54 4 -49 4 -81 14Q-108 24 -98 -1Z");
    washShape(c, d, mix(C.paper, russet, 0.42), 0, 0, 100, 17);
    for (let i = 0; i < 5; i++) line(c, `M-76 ${7 + i}Q-30 ${i - 2} 76 ${7 + i}`, wash(russet, 0.58), 0.56);
    c.restore();
    line(c, `M${260 - width / 2} ${y + height + 5}v8h${width}v-8`, C.machine);
    note(c, 260, y + height + 31, width === 130 ? "× 1" : "× 3");
  }
}

function blocks(c: Pen, m: string) {
  const block = (x: number, y: number, bottom: boolean) => {
    washPath(c, `M${x} ${y}h68v68h-68Z`, bottom ? C.machine : amber, x + 34, y + 34, 34, 34);
    washPath(c, `M${x} ${y}l36 -23h68l-36 23Z`, C.water, x + 52, y - 12, 52, 13);
    washPath(c, `M${x + 68} ${y}l36 -23v68l-36 23Z`, bottom ? blue : russet, x + 85, y + 22, 19, 50);
  };
  block(51, 169, true);
  if (m === "eight") return;
  for (let j = 0; j < (m === "floor" ? 1 : 2); j++)
    for (const k of [1, 0]) for (const i of [0, 1]) block(238 + 68 * i + 36 * k, 169 - 68 * j - 23 * k, j === 0);
  if (m === "load") for (const x of [257, 301, 345, 389]) arrow(c, x, 23, x, 64, red, 3);
  note(c, 103, 264, "1");
  note(c, 343, 264, m === "floor" ? "2 × 2 = 4" : "2 × 2 × 2 = 8");
}

function powers(c: Pen, m: string) {
  if (m === "kleiber") {
    c.drawImage(mouse, 16, 69, 183, 127);
    const hide = new Path2D(
      "M212 97Q260 71 319 81L385 82L408 69L447 84L460 115L478 129Q484 148 452 148L428 133L409 132L388 173L391 226H372L364 170L274 177L255 223H237L243 170Q206 153 212 97Z"
    );
    washPath(c, "M235 151L222 181L206 211L226 211L259 172ZM339 154L336 183L342 215H359L361 168Z", mix(russet, ink, .35), 284, 181, 81, 34);
    washShape(c, hide, russet, 334, 154, 121, 74);
    line(c, "M219 98Q197 130 204 186M213 162L204 189M439 89Q464 87 463 66M416 84Q391 81 397 59M401 98Q413 94 415 108Q392 117 387 104Z", ink, 3);
    dot(c, 439, 106, 4, ink);
    dot(c, 469, 136, 2, ink);
    for (const x of [235, 370]) line(c, `M${x} 224h21`, ink, 5);
    note(c, 259, 258, tr("1932 · 克莱伯", "Max Kleiber · 1932"));
    return;
  }
  const area = m === "area";
  const rows = area ? [8, 4] : [16, 8];
  for (const [i, n] of rows.entries()) {
    const y = 75 + 127 * i;
    note(c, 77, y, i ? (area ? tr("面积", "Area") : tr("能量", "Energy")) : tr("体重", "Mass"));
    const colour = i ? russet : blue;
    for (let j = 0; j < n; j++) {
      const x = 153 + 21 * j;
      if (i && area) washPath(c, `M${x - 9} ${y - 9}h18v18h-18Z`, C.machine, x, y, 9, 9);
      else if (i) sugar(c, x, y, 18);
      else {
        oval(c, x, y, 8, 9, C.machine);
        line(c, `M${x - 3} ${y - 7}q3 -10 6 0`, ink, 1.4);
      }
    }
    for (let a = 1; a < n; a *= 2) {
      line(c, `M${134 + 21 * a} ${y + 17}v5h${21 * a - 4}v-5`, colour, 1.5);
      note(c, 132 + 21 * a * 1.5, y + 43, String(2 * a), colour, 17);
    }
    note(c, 153, y - 34, "1", colour, 17);
  }
}

function tree(c: Pen, m: string) {
  if (m === "hose") {
    tube(c, "M36 185H190Q226 185 248 142", 35, blue);
    line(c, "M248 142Q369 -29 469 183", blue, 5);
    for (let j = 0; j < 7; j++) dot(c, 469 + j * 4, 187 + 8 * j, 3, blue);
    for (let j = 0; j < 3; j++) arrow(c, 72 + 45 * j, 185, 103 + 45 * j, 185, blue, 2.4);
    arrow(c, 220, 83, 235, 124, russet, 3);
    arrow(c, 303, 188, 267, 161, russet, 3);
    return;
  }
  for (let i = 0; i < 16; i++) c.drawImage(tissue, 433, 15 + i * 15, 16, 16);
  const fork = (x: number, y: number, h: number, level: number) => {
    if (!level) return;
    for (const side of [-1, 1]) {
      const dy = h * side;
      tube(c, `M${x} ${y}c29 0 32 ${dy} 74 ${dy}`, level * 2.2, red);
      fork(x + 74, y + dy, h / 2, level - 1);
    }
  };
  fork(123, 135, 60, 4);
  tube(c, "M44 135H123", 16, red);
  if (m === "long") {
    line(c, "M44 135H123C152 135 155 75 197 75C226 75 229 45 271 45C300 45 303 30 345 30C374 30 377 22.5 419 22.5", ink, 2.2);
    for (const x of [52, 70, 88, 106]) dot(c, x, 135, 3.7, red);
    line(c, ellipse(421, 23, 13), blue, 2.7);
  }
}

function mammals(c: Pen, name: string, m: string) {
  const wind = name === "wind";
  const height = wind ? 158 : 98;
  if (wind)
    for (let j = 0; j < 6; j++) {
      const y = 42 + j * 36;
      line(c, `M9 ${y}q90 -45 194 1t286 0`, wash(blue, 0.35), 2);
      arrow(c, 41, y - 11, 85, y - 17, blue, 1.6);
    }
  c.drawImage(mouse, 10, height - 48, 184, 128);
  c.drawImage(elephant, 198, height - 108, 304, 211);
  if (wind) {
    for (const x of [64, 97, 130, 302, 348, 394]) arrow(c, x, height - (x < 200 ? 15 : 65), x - 13, height - (x < 200 ? 63 : 94), russet, 2.4);
    return;
  }
  if (m === "allowance" || m === "people") {
    c.drawImage(portrait(3, false), 199, 132, 130, 94);
    note(
      c,
      260,
      258,
      m === "people" ? tr("人 · 20–30 亿", "Humans · 2–3 billion") : tr("哺乳动物平均约 7 亿", "Mammals · about 700 million on average"),
      ink,
      19
    );
    return;
  }
  for (const [x, rate] of [
    [118, 600],
    [374, 30],
  ]) {
    if (rate === 30 && m !== "both") continue;
    const path = new Path2D();
    path.moveTo(x - 101, 184);
    for (let j = 1; j <= 202; j++) {
      const t = j % (rate === 600 ? 10 : 200);
      path.lineTo(x - 101 + j, 184 + (t === 5 ? -15 : t === 6 ? 8 : 0));
    }
    line(c, path, red, 1.6);
    note(c, x, 218, tr(rate + " 次/分", rate + " /min"), red);
    note(c, x, 252, rate === 600 ? tr("2–3 年", "2–3 years") : tr("60–70 年", "60–70 years"));
  }
}

function lungs(c: Pen, m: string) {
  if (m === "sheet") {
    field(c, 113, 143, 36, tissue, 26);
    arrow(c, 205, 143, 249, 143, ink, 2.4);
    for (let j = 0; j < 12; j++) {
      const x = 272 + 19 * j;
      for (let i = 0; i < 3; i++) c.drawImage(tissue, x - 11, 113 + i * 19, 22, 22);
      if (j % 2) continue;
      for (const side of [-1, 1]) {
        oxygen(c, x, 143 + side * 88, 16);
        arrow(c, x, 143 + side * 74, x, 143 + side * 34, blue, 2);
      }
    }
    return;
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(260, 0);
    c.scale(side, 1);
    washPath(c, "M23 104C38 42 113 17 147 93Q188 154 175 238C167 273 93 223 47 242Q8 245 15 184Z", flesh, 91, 148, 90, 110);
    if (m !== "breath") {
      tube(c, "M0 64Q22 90 70 112", 14, C.machine);
      for (const sign of [-1, 1]) {
        tube(c, `M69 111q41 ${24 * sign} 55 ${52 * sign}`, 7, C.machine);
        for (const dx of [-1, 1]) {
          const x = 118 + dx * 26,
            y = 126 + sign * 68;
          tube(c, `M114 ${112 + sign * 38}L${x} ${y}`, 4, C.machine);
          field(c, x, y, 8, tissue, 10);
        }
      }
      tube(c, "M69 112Q34 151 62 189", 6, C.machine);
      field(c, 62, 189, 13, tissue, 11);
    }
    c.restore();
  }
  tube(c, "M260 12V70", 22, C.machine);
  for (let i = 0; i < 7; i++) line(c, `M249 ${12 + i * 8}q11 3 22 0`, ink, 1.1);
  if (m === "sacszoom") {
    line(c, ellipse(404, 194, 30), red, 2.6);
    note(c, 259, 267, tr("肺泡 · 约五亿个", "About 500 million air sacs"), ink, 20);
  }
}

function bloodCell(c: Pen, x: number, y: number) {
  oval(c, x, y, 29, 18, red);
  line(c, ellipse(x, y, 15, 7), mix(red, ink, 0.25), 1.4);
  for (let i = 0; i < 27; i++) {
    const a = (i * 2 * Math.PI) / 27;
    line(c, `M${x + 17 * Math.cos(a)} ${y + 9 * Math.sin(a)}l${10 * Math.cos(a)} ${7 * Math.sin(a)}`, wash(red, 0.6), 0.9);
  }
}

function crossing(c: Pen, m: string) {
  const last = m === "last" || m === "near";
  tube(c, "M38 211C167 188 177 224 266 211S382 193 477 209", 47, red);
  for (const x of [98, 215, 332, 437]) bloodCell(c, x, x === 215 ? 213 : 201);
  if (last) {
    for (let j = 0; j < 6; j++) c.drawImage(tissue, 33 + j * 76, 59 + (j % 2) * 15, 67, 67);
    arrow(c, 219, 187, 219, 135, blue, 2.8);
    if (m === "near") for (let j = 0; j < 4; j++) oxygen(c, 219 + 9 * Math.sin(j * 4), 180 - 21 * j, 13);
    note(c, 267, 263, tr("停留一两秒", "One or two seconds in transit"));
    return;
  }
  washPath(c, "M224 13L220 43C111 45 93 149 192 174Q294 206 367 148C419 86 340 36 280 42L279 13", C.water, 246, 103, 141, 91);
  for (let i = 0; i < 7; i++) oxygen(c, 185 + 23 * i, 97 + 20 * Math.sin(i * 3.6), 17);
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(250, 0);
    c.scale(sign, 1);
    tube(c, "M97 203Q202 72 91 50M134 198Q206 169 145 110", 5, red);
    c.restore();
  }
  if (m === "cross" || m === "bound") arrow(c, 220, 124, 215, 197, blue, 2.4);
  if (m === "bound") {
    oxygen(c, 215, 213, 15);
    arrow(c, 238, 263, 404, 263, red, 3);
  } else note(c, 254, 263, tr("肺泡旁的毛细血管", "Capillaries around an air sac"));
}

function cornea(c: Pen) {
  oval(c, 292, 142, 129, 124, C.paper);
  washPath(c, "M213 44C119 59 108 215 210 238Q142 140 213 44Z", blue, 178, 142, 66, 100);
  line(c, "M189 50C100 78 107 208 188 232", blue, 4);
  oval(c, 238, 143, 28, 64, C.water);
  for (const sign of [-1, 1]) {
    line(c, `M219 ${142 + sign * 25}L206 ${142 + sign * 90}`, C.ok, 9);
    line(c, `M395 ${142 + sign * 60}L459 ${142 + sign * 65}`, flesh, 14);
  }
  for (let i = 0; i < 3; i++) {
    oxygen(c, 60, 97 + 45 * i, 16);
    arrow(c, 80, 97 + 45 * i, 153, 97 + 45 * i, blue, 2.4);
  }
  note(c, 77, 42, tr("泪水", "Tears"), blue);
  line(c, "M85 59L132 93", ink);
  note(c, 101, 250, tr("角膜", "Cornea"));
  line(c, "M115 229L167 201", ink);
}

function cola(c: Pen, m: string) {
  c.save();
  c.translate(m === "cola" ? 260 : 124, 142);
  washPath(c, "M-52 -105Q0 -119 52 -105L63 -83V88L52 106Q0 120 -52 106L-63 88V-83Z", red, 0, 0, 66, 114);
  oval(c, 0, -103, 53, 13, C.machine);
  line(c, "M-59 -82Q-3 -65 61 -82M-60 87Q1 100 60 87M-46 -74V84", C.paper, 2);
  line(c, ellipse(6, -104, 16, 6), ink, 2.5);
  for (let j = 0; j < 9; j++) line(c, ellipse(27 * Math.cos(j * 5), j * 15 - 56, 4 + (j % 3)), C.paper, 1.7);
  c.restore();
  if (m === "cola") return;
  const spoon = (x: number, y: number, k: number) => {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    washPath(c, "M23 -5L117 -11Q141 -13 138 0Q141 11 118 10L25 5Z", C.machine, 76, 0, 62, 11);
    oval(c, 0, 0, 38, 24, C.machine);
    for (let j = 0; j < 26; j++) dot(c, 25 * Math.cos(1.8 * j) * Math.sqrt(j / 27), 15 * Math.sin(1.8 * j) * Math.sqrt(j / 27), 3.1, amber);
    c.restore();
  };
  if (m === "spoon") {
    spoon(277, 126, 1.42);
    note(c, 349, 205, "≈ 4 g");
  } else {
    for (let i = 0; i < 9; i++) spoon(243 + 141 * (i % 2), 40 + 43 * Math.floor(i / 2), 0.7);
    note(c, 381, 220, "≈ 35 g");
  }
}

function pancreas(c: Pen, m: string) {
  washPath(c, "M151 24V89Q146 53 99 67C45 93 132 177 68 199Q29 236 84 239C189 229 218 163 177 106L178 24Z", flesh, 123, 132, 86, 107);
  washPath(c, "M233 117Q279 109 270 141Q245 168 176 179C121 212 78 183 119 150Q141 131 159 140Z", amber, 182, 152, 92, 42);
  line(c, "M114 176Q163 154 251 132", russet, 2);
  for (let i = 0; i < 12; i++) dot(c, 132 + i * 10, 157 - 1.5 * i + Math.cos(i * 4) * 9, 3.4, C.ok);
  line(c, ellipse(181, 152, 20), ink, 2);
  line(c, "M198 140L315 70M199 168L314 203", ink, 1);
  oval(c, 378, 135, 88, 88, C.water);
  field(c, 378, 135, 38, tissue, 22);
  if (m === "release") {
    for (let i = 0; i < 4; i++) insulin(c, 407 + 19 * i, 162 + 24 * i, 22);
    arrow(c, 381, 185, 453, 262, C.ok, 2);
  } else note(c, 378, 255, tr("胰岛", "An islet"));
}

function door(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    washPath(c, "M6 -24Q19 -33 19 -3Q23 27 8 24Q4 13 8 0Z", C.machine, 12, 0, 9, 26);
    c.restore();
  }
  c.restore();
}

function doors(c: Pen, m: string) {
  const bound = ["bind", "moving", "insert", "enter", "resistance"].includes(m);
  const count = m === "insert" || m === "enter" ? 3 : m === "resistance" ? 1 : 0;
  c.drawImage(membrane, 20, 81, 480, 77);
  for (let j = 0; j < 10; j++) sugar(c, 149 + j * 36, 53 + 17 * Math.sin(3.5 * j), 16);
  line(c, "M97 161V84L76 63M97 84L118 63", ink, 11);
  line(c, "M97 161V84L76 63M97 84L118 63", C.machine, 7);
  if (bound) {
    insulin(c, 97, 53, 36);
    arrow(c, 98, 172, 150, 198, C.ok, 2.4);
  }
  for (let i = 0; i < 3; i++) {
    const x = 198 + 116 * i,
      y = m === "moving" ? 181 : 223;
    if (i < count) {
      door(c, x, 124);
      if (m === "insert") continue;
      arrow(c, x, 80, x, 181, russet, 2);
      sugar(c, x, 130, 11);
      sugar(c, x + 4, 211, 19);
    } else {
      rim(c, x, y, 89);
      door(c, x, y - 41);
    }
  }
  if (m === "absent") note(c, 92, 32, tr("缺胰岛素", "Little insulin"), red, 18);
  else if (bound || m === "receptor") {
    note(c, 75, 225, tr("受体", "Receptor"), ink, 17);
    line(c, "M75 208L93 161", ink, 1.4);
  } else note(c, 75, 225, tr("细胞内", "Inside"), ink, 17);
}

function liver(c: Pen, m: string) {
  const give = ["give", "fasting", "low"].includes(m);
  washPath(c, "M42 88Q104 27 233 73Q270 84 279 107L216 135Q206 157 169 153L72 213Q30 239 35 169Z", red, 150, 125, 118, 86);
  line(c, "M195 64Q187 102 212 140M66 115Q114 75 166 86", russet, 2);
  tube(c, "M403 24Q347 145 411 254", 52, red);
  for (let j = 0; j < 10; j++) {
    const x = 397 - 23 * Math.sin(j * 0.35);
    sugar(c, x + Math.cos(j * 3) * 12, 32 + j * 24, 13);
  }
  for (let j = 0; j < 3; j++) {
    const end = give ? 3 : 6;
    for (let i = 0; i < end; i++) {
      const x = 94 + 18 * i,
        y = 120 + i * (j - 1) * 8;
      if (i > 0) line(c, `M${x - 18} ${y - (j - 1) * 8}L${x} ${y}`, ink, 1.3);
      sugar(c, x, y, 14);
    }
  }
  if (give) arrow(c, 228, 143, 333, 143, red, 3);
  else arrow(c, 333, 143, 228, 143, C.ok, 3);
  for (let j = 0; j < 3; j++) sugar(c, 258 + 26 * j, 128, 13);
  note(c, 127, 254, tr("肝脏", "Liver"));
  note(c, 301, 238, tr("血液", "Blood"), red, 17);
  line(c, "M320 217L369 200", ink);
  note(c, 293, 54, give ? tr("放糖", "Release") : tr("存糖", "Store"), give ? red : C.ok);
}

function casebook(c: Pen, m: string) {
  washPath(c, "M66 29Q162 7 253 38Q347 12 445 26L461 249Q354 238 257 266Q163 239 60 253Z", C.paper, 260, 146, 199, 118);
  line(c, "M253 38L257 266M71 41Q171 16 244 47M267 47Q358 22 438 39", russet, 1.8);
  for (let i = 0; i < 9; i++) line(c, `M86 ${66 + i * 20}q69 -9 146 1M278 ${66 + i * 20}q69 -9 149 -5`, wash(C.machine, 0.46), 1.1);
  note(c, 162, 78, "L. T.", ink, 26);
  note(c, 162, 130, tr("14 岁", "14 years"));
  note(c, 162, 184, "< 30 kg", red);
  note(c, 350, 70, "1922", ink, 24);
  if (m === "leonard") {
    for (let j = 0; j < 13; j++) sugar(c, 309 + (j % 5) * 22, 117 + Math.floor(j / 5) * 30, 17);
  } else {
    note(c, 350, 121, tr("1 月 11 日", "11 January"));
    if (m !== "january") note(c, 350, 170, tr("1 月 23 日", "23 January"), C.ok);
    if (m === "years") note(c, 350, 212, tr("又活了 13 年", "13 more years"), C.ok, 19);
  }
}

function kidney(c: Pen, m: string) {
  washPath(c, "M162 24C27 10 14 263 151 259C225 251 201 187 179 168Q140 137 186 112Q235 60 162 24Z", red, 131, 141, 83, 121);
  for (let i = 0; i < 6; i++) line(c, `M165 ${56 + i * 5}Q${59 + i * 6} ${101 + i * 6} ${109 + i * 6} 218`, russet, 1.4);
  tube(c, "M172 142Q312 121 280 68T395 56Q488 84 433 268", 35, blue);
  tube(c, "M191 105Q326 171 297 249", 20, red);
  for (const [x, y] of [
    [281, 75],
    [293, 50],
    [318, 44],
    [343, 43],
    [368, 49],
    [394, 55],
    [419, 68],
  ])
    sugar(c, x, y, 13);
  arrow(c, 334, 78, 305, 163, russet, 2.5);
  if (m === "spill") {
    for (let i = 0; i < 6; i++) {
      sugar(c, 444 + 9 * Math.sin(i * 0.7), 124 + i * 24, 14);
      dot(c, 436 + 9 * Math.sin(i * 0.7), 134 + i * 24, 4, blue);
    }
    arrow(c, 399, 145, 391, 236, blue, 3);
    note(c, 343, 271, tr("水和糖", "Water + glucose"), blue, 17);
  }
}

function infusion(c: Pen, m: string) {
  line(c, "M111 13V35M57 14H165M61 12V267", C.machine, 5);
  washPath(c, "M87 42Q112 26 139 42L145 146L113 170L80 146Z", C.water, 112, 100, 37, 70);
  fill(c, "M85 81H139L143 145L113 167L82 145Z", wash(amber, 0.48));
  tube(c, "M113 170V222Q124 261 201 246", 4, C.machine);
  for (let j = 0; j < 4; j++) sugar(c, 113, 177 + j * 14, 7);
  // Until the bet, show only the input and the sampling schedule.
  if (m !== "traces" && m !== "insulin" && m !== "rhythm") {
    for (let j = 0; j < 8; j++) sugar(c, 216 + j * 33, 39, 14);
    if (m === "steady") return;
    note(c, 331, 89, tr("8 位健康成年人", "8 healthy adults"));
    if (m === "adults") return;
    note(c, 331, 141, tr("匀速输入 24 小时", "Constant rate · 24 h"), russet);
    if (m === "day") return;
    for (let j = 0; j < 13; j++) line(c, `M${205 + j * 21} 185v${j % 4 === 0 ? 20 : 10}`, ink, 2);
    note(c, 331, 231, tr("每 15 分钟测一次", "Every 15 minutes"), ink, 18);
    return;
  }
  // The periods are measured averages. The two sketches aren't patient traces.
  for (let j = 0; j < 2; j++) {
    const path = new Path2D(),
      y = 78 + j * 118;
    for (let x = 0; x < 286; x++) path.lineTo(188 + x, y - 22 * Math.cos((2 * Math.PI * (x - 17)) / (j ? 142 : 72)));
    line(c, path, j ? russet : blue, 2.7);
    note(c, 332, y - 42, j ? tr("血糖", "Blood sugar") : tr("胰岛素分泌", "Insulin release"), ink, 19);
    if (m === "rhythm" || (!j && m === "insulin")) note(c, 332, y + 41, j ? "≈ 208 min" : "≈ 106 min", j ? russet : blue, 19);
  }
  note(c, 324, 270, tr("节拍示意", "Illustrative rhythms"), C.inkSoft, 16);
}

function shower(c: Pen, m: string) {
  const hot = m === "scald";
  const colour = hot ? red : blue;
  tube(c, "M92 250V46Q92 26 112 26H362Q385 26 385 78", 16, C.machine);
  line(c, "M92 169V50Q92 26 112 26H362Q385 26 385 78", colour, 4);
  washPath(c, "M323 121Q384 30 446 121L443 133H327Z", C.machine, 385, 101, 58, 33);
  for (let j = -4; j <= 4; j++)
    for (let i = 1; i <= 6; i++) {
      const y = 125 + 20 * i + 6 * Math.cos(j + i);
      line(c, `M${385 + j * (12 + 2 * i)} ${y}l${j} 10`, colour, 2.5);
    }
  oval(c, 92, 180, 43, 43, C.paper);
  oval(c, 92, 180, 22, 22, C.machine);
  line(c, "M49 149Q62 125 92 126", blue, 5);
  line(c, "M92 126Q122 125 135 149", red, 5);
  line(c, hot ? "M92 180L57 146" : "M92 180L126 146", ink, 7);
  arrow(c, 171, 44, 237, 44, ink, 2);
  note(c, 226, 183, tr("还得等一等", "A delay"), ink, 18);
}

function nectar(c: Pen, m: string) {
  if (m === "night") {
    bloom(c, 260, 134, 169, 90, ink, 0.46, 37);
    washPath(c, "M116 33A34 34 0 1 0 147 78A31 31 0 0 1 116 33Z", amber, 114, 68, 34, 34);
    line(c, "M34 253Q242 214 485 130", russet, 5);
    line(c, "M343 144L342 169L333 175M354 148L352 168L346 173", ink, 2.4);
  } else if (m === "insect") {
    c.save();
    c.translate(80, 119);
    for (let j = 0; j < 8; j++) {
      c.rotate(Math.PI / 4);
      oval(c, 0, 51, 20, 49, amber);
    }
    c.restore();
    c.drawImage(wingCases, 45, 101, 72, 38);
  } else {
    c.drawImage(shrew, 4, 49, 239, 166);
    note(c, 126, 230, "≈ 1.8 g");
    if (m === "shrew") return;
    note(c, 373, 230, "≈ 2 g");
  }
  c.save();
  c.translate(368, 121);
  if (m === "night") c.rotate(0.42);
  washPath(c, "M11 34L92 77L78 49L26 11Z", blue, 44, 40, 47, 35);
  washPath(c, "M-24 -17C-42 37 14 46 57 42Q31 -4 3 -19Z", C.ok, 14, 11, 47, 33);
  washPath(c, m === "night" ? "M-4 -9Q44 18 51 35Q5 27 -4 -9Z" : "M-5 1Q45 -95 105 -91Q76 -16 8 10Z", C.machine, 41, -24, 60, 69);
  if (m !== "night") for (let j = 0; j < 8; j++) line(c, `M4 1Q${34 + j * 4} -20 ${99 - j * 9} ${-83 + j * 4}`, wash(ink, 0.59), 1.1);
  oval(c, -24, -21, 23, 22, C.ok);
  line(c, "M-44 -23Q-94 -18 -128 -1", ink, 3.4);
  dot(c, -34, -27, 5, ink);
  dot(c, -35, -28, 1.5, C.paper);
  line(c, "M-36 -4Q-23 18 -7 17", red, 7);
  c.restore();
}

function warmth(c: Pen, m: string) {
  if (m === "baby") {
    washPath(c, "M182 91C156 155 201 233 262 265C338 250 374 154 331 88Q263 32 182 91Z", blue, 260, 174, 86, 97);
    oval(c, 257, 99, 65, 62, flesh);
    line(c, "M220 100Q231 111 243 101M274 101Q286 111 297 100M248 127Q258 134 270 126M237 45Q267 67 275 43", russet, 2.4);
    line(c, "M195 150Q261 169 309 227M321 148Q284 156 213 215", blue, 4);
    for (const x of [164, 355]) for (const y of [101, 166, 210]) arrow(c, x, y, x + (x < 260 ? -49 : 49), y - 16, russet, 2.4);
    return;
  }
  c.drawImage(membrane, 45, 101, 432, 73);
  rotor(c, 166, 141, 0);
  tube(c, "M355 111V174", 25, C.machine);
  for (let j = 0; j < 11; j++) dot(c, 94 + 32 * j, 79 + 17 * Math.cos(j), 6, C.proton);
  arrow(c, 355, 87, 355, 200, C.proton, 3);
  for (let i = 0; i < 3; i++) line(c, `M${333 + 20 * i} 258q15 -8 0 -20t0 -21`, C.proton, 3);
  note(c, 165, 253, tr("涡轮", "Turbine"));
}

function foxes(c: Pen, m: string) {
  for (const [x, desert] of [
    [135, 0],
    [385, 1],
  ]) {
    if (!desert && m === "stone") continue;
    if (desert && m === "foxes") continue;
    const coat = desert ? mix(amber, flesh, 0.58) : mix(C.paper, C.machine, 0.35);
    c.save();
    c.translate(x, 164);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      const ear = desert ? "M29 -33Q28 -96 105 -143C119 -77 109 -24 71 3Z" : "M29 -44Q39 -88 63 -88Q94 -82 77 -24Z";
      washPath(c, ear, coat, 68, -69, 44, 81);
      const inside = desert ? "M43 -30Q43 -68 98 -123Q110 -53 71 -16Z" : "M41 -44Q63 -112 70 -35Z";
      washPath(c, inside, flesh, 68, -64, 32, 54);
      for (let i = 0; i < 6; i++) line(c, `M${48 + 4 * i} -34l${6 + i} ${-14 - i * 2}`, russet, 0.85);
      c.restore();
    }
    const head = new Path2D(
      "M-88 27Q-71 10 -76 -14Q-72 -67 -5 -62L12 -66L7 -61Q77 -61 76 -8L92 28L70 22L76 32L56 29Q20 51 10 71L-10 71Q-30 46 -67 30L-81 33L-70 23Z"
    );
    washShape(c, head, coat, 0, 0, 83, 65);
    const fur = new Path2D(),
      rng = brushRandom(26);
    for (let j = 0; j < 380; j++) {
      const dx = rng() * 178 - 89,
        dy = rng() * 125 - 60;
      fur.moveTo(dx, dy);
      fur.lineTo(dx * 1.12, dy + dy * 0.12 + 3);
    }
    hatch(c, head, fur, wash(russet, 0.42));
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      fill(c, "M10 14Q43 36 71 13Q37 34 8 64Z", wash(C.paper, 0.89));
      fill(c, "M17 0Q31 -8 49 -10Q30 11 17 0", ink);
      dot(c, 32, -3, 2, C.paper);
      for (let j = 0; j < 4; j++) line(c, `M17 ${40 + j * 3}q30 ${j * 3 - 14} 59 ${j * 5 - 10}`, ink, 0.78);
      c.restore();
    }
    fill(c, "M-13 54Q-1 49 13 54Q0 79 -13 54Z", ink);
    note(c, 0, 103, desert ? tr("耳廓狐", "Fennec fox") : tr("北极狐", "Arctic fox"));
    c.restore();
  }
  if (m === "stone") for (let i = 0; i < 4; i++) line(c, `M${133 + i * 20} ${89 - i * 10}q${27 + i * 6} ${23 + i * 6} 0 ${56 + i * 15}`, russet, 2);
}

function stone(c: Pen) {
  washPath(
    c,
    "M426 34Q368 19 342 80L345 110L318 150Q316 157 337 157L340 208Q348 218 389 215L382 262H475L462 192C534 129 493 34 426 34Z",
    flesh,
    410,
    141,
    84,
    113
  );
  line(c, "M352 94Q368 79 391 95M351 107Q367 95 379 109M341 176L363 181M428 111Q470 79 452 140Q444 163 428 148", ink, 2.1);
  dot(c, 359, 105, 4, ink);
  washPath(c, "M174 103L204 83L243 99L251 128L235 150L197 155L166 129Z", C.machine, 204, 120, 40, 36);
  for (let i = 0; i < 5; i++) line(c, `M${19 + i * 13} ${106 + i * 7}l${126 - i * 14} -4`, ink, 1.6);
}

function invader(c: Pen, m: string) {
  const n = m === "many" ? 7 : m === "split" ? 2 : 1;
  tube(c, "M34 100C151 15 275 149 474 52", 50, red);
  for (const x of [85, 188, 290, 399]) bloodCell(c, x, x === 85 ? 79 : x === 188 ? 84 : 92);
  for (let i = 0; i < n; i++) {
    c.save();
    c.translate(260 + (i % 2 === 0 ? -1 : 1) * Math.ceil(i / 2) * 63, 189 + 26 * Math.sin(i * 4));
    c.rotate(i * 1.76 + 0.33);
    washPath(c, "M-20 -16H20A16 16 0 0 1 20 16H-20A16 16 0 0 1 -20 -16Z", C.ok, 0, 0, 35, 16);
    line(c, "M-24 4Q-16 -12 -8 0T8 0T24 -5M-36 0q-18 10 -23 -1t-21 2", ink, 1.7);
    c.restore();
  }
}
