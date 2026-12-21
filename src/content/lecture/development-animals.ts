// Natural-history plates. Positions on the specimens carry the comparison:
// a graft, the next stripe, a pair of wings or a group of missing cells.
import { tr } from "../../i18n";
import { C, mix, wash, arrow } from "../../sims/lib";
import { dot, fill, grain, line, brushRandom, type Pen } from "../../sims/illustration";
import { wing } from "../../sims/hox";
import { egg } from "../../sims/organizer";
import { cellStamp } from "../../sims/cell-stamp";
import { ellipse, note, washShape } from "./plate";

const { ink, paper, energy: gold, selfish: red, membrane: blue } = C;
const sienna = mix(red, gold, 0.52),
  dark = mix(ink, blue, 0.3),
  flesh = mix(sienna, paper, 0.39);

function ring(c: Pen, x: number, y: number, w: number, h = w) {
  line(c, ellipse(x, y, w, h), paper, 6);
  line(c, ellipse(x, y, w, h), sienna, 3);
}

export function palm(c: Pen, mark: string) {
  const shape = new Path2D(
    "M207 283Q211 261 199 244C177 224 165 182 135 160C111 140 126 124 144 130Q166 138 188 164Q196 171 192 142L166 52C163 29 184 26 192 47L222 126Q228 139 230 122L225 27C225 4 250 4 253 25L262 119Q264 134 269 121L290 39C295 19 320 23 316 46L300 131Q297 147 305 135L342 77C356 59 375 72 364 93L329 163C319 208 315 229 294 248L294 283",
  );
  washShape(c, shape, flesh, 246, 152, 131, 144);
  line(
    c,
    "M187 164Q238 191 227 237M198 161Q233 167 248 190M232 152Q270 150 299 168M207 253Q239 261 275 254M214 267Q250 272 282 263M240 218Q269 205 297 207",
    sienna,
    1.5,
  );
  for (const [x, y, a] of [
    [150, 155, 0.83],
    [196, 97, 1.2],
    [245, 79, 1.49],
    [290, 91, 1.8],
    [335, 121, 2.1],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    line(c, "M-6 -8Q-3 0 -6 9M-3 -7Q0 0 -2 6M12 -7Q15 1 13 9", sienna, 1);
    c.restore();
  }
  if (mark === "thumb") ring(c, 169, 124, 23, 26);
  if (mark === "gap") ring(c, 215, 95, 14, 22);
  if (mark === "gaps")
    for (const [x, y] of [
      [163, 120],
      [215, 94],
      [273, 87],
      [321, 104],
    ])
      arrow(c, x - 3, y - 32, x + 3, y + 8, red, 3.3);
}

export function paw(c: Pen, mark: string) {
  const rand = brushRandom(216);
  const outline = new Path2D(
    "M201 281Q185 237 165 207Q119 161 160 106Q162 55 212 64Q253 20 299 56Q337 41 355 90C397 112 384 169 350 197Q328 233 324 278",
  );
  washShape(c, outline, mix(gold, paper, 0.6), 259, 166, 135, 125);
  c.save();
  c.clip(outline);
  for (let i = 0; i < 530; i++) {
    const x = 115 + rand() * 270,
      y = 32 + rand() * 250;
    line(c, `M${x} ${y}q${(x - 258) * 0.06} 7 ${(x - 258) * 0.04} 14`, wash(sienna, 0.36), 0.85);
  }
  c.restore();
  const pad = new Path2D(
    "M198 190Q201 173 222 166C234 158 230 130 259 132C284 131 281 157 301 165C341 177 316 229 287 214Q258 202 231 216Q190 224 198 190Z",
  );
  washShape(c, pad, mix(red, paper, 0.29), 257, 172, 70, 49);
  for (const [x, y, a] of [
    [120, 173, -0.8],
    [161, 116, -0.54],
    [209, 76, -0.22],
    [266, 62, 0.09],
    [321, 81, 0.36],
    [359, 133, 0.55],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    washShape(c, ellipse(0, 0, 28, 41), mix(paper, gold, 0.25), 0, 0, 28, 41);
    washShape(c, ellipse(0, 4, 18, 24), mix(red, paper, 0.23), 0, 4, 18, 24);
    line(c, "M-12 -26Q-1 -40 8 -27M-17 -25Q-3 -41 10 -31M-12 -10Q-6 -17 -1 -15", sienna, 1.1);
    c.restore();
  }
  ring(c, 161, 116, 34, 40);
  if (mark !== "extra") return;
  line(c, "M194 113L383 147M188 136L383 217", ink, 1.2);
  const lens = ellipse(435, 178, 66);
  fill(c, lens, paper);
  c.save();
  c.clip(lens);
  const plain = cellStamp(flesh),
    source = cellStamp(red);
  for (let j = -3; j <= 3; j++)
    for (let i = -3; i <= 3; i++) c.drawImage(i * i + j * j < 3 ? source : plain, 423 + 24 * i + (j % 2) * 12, 166 + j * 21, 25, 25);
  c.restore();
  line(c, lens, ink, 2.4);
}

export function paddle(c: Pen, mark: string) {
  const shape = new Path2D("M211 271Q212 239 174 209C32 121 118 39 251 36C414 26 484 143 340 212Q307 233 307 271");
  washShape(c, shape, flesh, 260, 148, 168, 126);
  const n = mark === "thin" ? 13 : mark === "seven" ? 7 : 5;
  const cell = cellStamp(mix(ink, blue, 0.62));
  c.save();
  c.clip(shape);
  if (mark === "gradient") {
    const grad = c.createLinearGradient(114, 0, 402, 0);
    grad.addColorStop(0, wash(red, 0.78));
    grad.addColorStop(1, wash(gold, 0.04));
    c.fillStyle = grad;
    c.fillRect(90, 34, 360, 240);
  }
  for (let i = 0; i < n && mark !== "paddle"; i++) {
    const a = -1 + (2 * i) / (n - 1);
    const endX = 260 + a * 144,
      endY = 54 + 62 * a * a;
    const dx = endX - 260,
      dy = endY - 238;
    c.save();
    c.translate(260, 238);
    c.rotate(Math.atan2(dx, -dy));
    const h = Math.hypot(dx, dy),
      r = 50 / n;
    if (mark === "cartilage") washShape(c, ellipse(0, -h * 0.66, r * 1.2, h * 0.36), blue, 0, -h * 0.66, r * 1.2, h * 0.36);
    else
      for (let j = h; j > h * 0.36; j -= r * 1.04)
        for (const x of [-0.59, 0.59]) c.drawImage(cell, (x - 0.62) * r, -j, r * 1.28, r * 1.28);
    c.restore();
  }
  c.restore();
  if (mark === "web") ring(c, 228, 88, 14, 22);
  if (mark === "gradient") arrow(c, 129, 24, 401, 24, red, 3);
}

export function newts(c: Pen, mark: string) {
  for (const x of [136, 384]) {
    c.drawImage(egg(x === 136), x - 91, 53, 182, 182);
    c.save();
    c.translate(x, 144);
    if (mark !== "patch" && mark !== "scale") {
      line(c, "M-77 -22Q-60 -72 -6 -76", ink, 7);
      line(c, "M-75 -18Q-56 -63 -5 -70", paper, 3);
      for (let i = 0; i < 5; i++) {
        c.rotate(0.198);
        line(c, "M-68 -31q9 1 11 9", C.machine, 1.4);
      }
    }
    c.restore();
  }
  if (mark === "scale") {
    line(c, "M45 249v13m0 -6H227m0 -7v13", ink, 2);
    note(c, 136, 280, "≈ 2 mm");
  }
  if (mark === "groove") arrow(c, 49, 35, 79, 78, red, 3);
  if (mark === "donor" || mark === "move") ring(c, 82, 89, 20);
  if (mark === "move") {
    line(c, "M95 107C167 271 277 284 372 238", sienna, 3);
    arrow(c, 352, 248, 376, 235, sienna, 3);
    washShape(c, ellipse(389, 224, 23, 13), gold, 389, 224, 23, 13);
    ring(c, 389, 224, 28, 19);
  }
}

export function twins(c: Pen, mark: string) {
  washShape(c, ellipse(239, 148, 152, 80), C.machine, 239, 148, 152, 80);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, 148);
    c.scale(1, side);
    const axis = new Path2D("M68 53C72 14 155 12 199 23Q346 36 462 108Q479 119 452 118C351 89 233 118 136 111Q54 111 68 53Z");
    washShape(c, axis, C.machine, 230, 71, 190, 53);
    line(c, "M146 88C225 99 318 62 455 111", dark, 6);
    for (let i = 0; i < 13; i++) {
      c.save();
      c.translate(148 + 18 * i, 67 - (i < 7 ? i : 14 - i) * 1.3);
      c.scale(1, 1 - i * 0.04);
      line(c, "M0 -19L10 -1L1 14M7 -19L17 -1L8 14", dark, 1.4);
      c.restore();
    }
    dot(c, 97, 81, 10, ink);
    dot(c, 94, 78, 3, paper);
    line(c, "M71 55Q89 45 111 52M87 93Q106 108 132 95", ink, 1.5);
    if (side === 1) line(c, "M144 39Q238 32 338 68", mix(gold, paper, 0.58), 7);
    c.restore();
  }
  if (mark === "joined") ring(c, 229, 148, 78, 26);
  else arrow(c, 42, 264, 84, 231, sienna, 3);
}

export function zebra(c: Pen, mark: string) {
  // Curved ink ribbons follow the shoulder and bend towards the rump.
  const hide = new Path2D(
    "M58 143Q42 132 56 112L89 60L85 32Q95 15 106 49L120 49Q127 12 137 24L136 49C177 49 193 97 246 91Q326 85 369 95C416 106 415 148 397 186L410 220L406 265L386 266L392 224L363 190L345 224L326 265H305L329 213L333 178Q266 198 220 180L211 219L232 264H211L192 224L186 197L166 260H145L166 204L167 159Q159 121 130 100L108 106L80 142Q70 151 58 143Z",
  );
  fill(c, "M121 56Q141 44 140 32L151 38L152 31L165 44L169 39L182 53L187 47L208 67L233 87L201 112Z", ink);
  washShape(c, hide, mix(C.machine, paper, 0.78), 227, 144, 180, 134);
  c.save();
  c.clip(hide);
  for (let i = 0; i < 16; i++) {
    const x = 115 + 20 * i,
      d = i < 5 ? 44 : i > 10 ? -43 : 0;
    fill(
      c,
      `M${x} 40q${d - 12} 42 ${d} 67Q${x + d + 28} 155 ${x + d - 8} 210Q${x + d + 42} 162 ${x + d + 10} 102Q${x + d - 2} 74 ${
        x + 10
      } 40Z`,
      dark,
    );
  }
  for (let i = 0; i < 7; i++) {
    line(c, `M116 ${47 + i * 8}l-57 ${-20 + i * 4}`, dark, 5);
    line(c, `M143 ${194 + i * 10}l88 5M311 ${201 + i * 9}l100 -5`, dark, 4);
  }
  fill(c, "M45 119L92 124L88 155H45ZM120 254H427V276H120Z", ink);
  grain(c, hide, 0.6);
  c.restore();
  line(c, "M393 110Q433 103 431 170Q429 193 445 208", ink, 5);
  fill(c, "M440 193Q472 208 454 233Q452 222 438 217Z", ink);
  dot(c, 96, 78, 6, ink);
  dot(c, 95, 76, 2, paper);
  dot(c, 63, 129, 3, paper);
  line(c, "M182 165Q205 174 217 155M339 169Q331 144 356 126M54 139L79 134", C.machine, 1.6);
  if (mark === "sources")
    for (let i = 0; i < 8; i++) {
      dot(c, 214 + i * 20, 115, 6, paper);
      dot(c, 214 + i * 20, 115, 4, red);
    }
  if (mark === "spacing" || mark === "later") {
    const n = mark === "later" ? 10 : 6;
    for (let i = 0; i < n; i++) line(c, `M${222 + i * 21} 40q-10 15 1 30`, ink, 7);
    note(c, 310, 20, "≈ 0.4 mm ?", dark);
  }
}

export function fly(c: Pen, mark: string) {
  function specimen(x: number, y: number, s: number, extra: boolean) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      for (const [u, v, w] of [
        [-58, -123, -166],
        [-34, -46, -91],
        [0, 67, 123],
      ]) {
        line(c, `M${u} 12L${v} 55L${w} 86l-4 8`, ink, 4.4);
        line(c, `M${u} 12L${v} 55L${w} 86`, sienna, 2);
        dot(c, v, 55, 3.6, ink);
      }
      line(c, "M-119 8Q-151 6 -164 34M-149 19l-16 -3M-151 22l-9 10", ink, 2);
      c.restore();
    }
    const abdomen = new Path2D("M-10 -31C33 -47 123 -26 148 0C123 26 33 47 -10 31Z");
    washShape(c, abdomen, gold, 63, 0, 86, 37);
    c.save();
    c.clip(abdomen);
    for (let i = 0; i < 6; i++) line(c, `M${5 + 22 * i} -40q26 36 0 80`, dark, 6);
    c.restore();
    washShape(c, ellipse(-44, 0, 56, 42), sienna, -44, 0, 56, 42);
    line(c, "M-68 -36Q-51 0 -68 36M-29 -37Q-12 0 -29 37M-78 -10L-26 -10M-78 10L-26 10", ink, 2);
    washShape(c, ellipse(-108, 0, 27, 33), gold, -108, 0, 27, 33);
    for (const side of [-1, 1]) {
      washShape(c, ellipse(-113, side * 21, 20, 16), red, -113, side * 21, 20, 16);
      for (let j = -2; j <= 2; j++)
        for (let i = -3; i <= 3; i++) if (i * i + j * j < 10) dot(c, -114 + i * 5, side * 21 + 5 * j, 1.25, dark);
      wing(c, -40, side * 32, side, 174, 64, 0.55);
      if (extra) wing(c, -7, side * 25, side, 168, 58, 0.26, true);
      else {
        line(c, `M-6 ${side * 26}l48 ${side * 18}`, ink, 5);
        line(c, `M-6 ${side * 26}l48 ${side * 18}`, gold, 3);
        washShape(c, ellipse(44, side * 44, 11, 7), gold, 44, side * 44, 11, 7);
        if (mark === "clubs" || mark === "third") ring(c, 44, side * 44, 17, 12);
      }
    }
    if (mark === "third") {
      note(c, -46, 1, "2", paper, 22);
      note(c, -6, 1, "3", paper, 22);
    }
    if (mark === "wingspan") for (const side of [-1, 1]) arrow(c, 158, side * 82, 102, side * 103, red, 3);
    c.restore();
  }
  if (mark === "both") {
    specimen(136, 131, 0.69, false);
    specimen(381, 131, 0.69, true);
    note(c, 136, 257, tr("正常", "Normal"));
    note(c, 381, 257, tr("第三节改变", "Changed third segment"));
  } else specimen(262, 148, 1.03, mark === "extra");
}

export function bird(c: Pen, mark: string) {
  if (mark === "webbed") {
    const web = new Path2D("M115 213Q200 185 260 255Q322 179 411 204L281 72L236 66Z");
    washShape(c, web, flesh, 260, 162, 147, 90);
    for (let i = -6; i <= 6; i++) line(c, `M260 68l${21 * i} 136`, wash(sienna, 0.5), 1.2);
  }
  for (const [x, y] of [
    [110, 225],
    [261, 259],
    [403, 211],
    [158, 58],
    [276, 24],
  ]) {
    const d = `M256 93Q${x * 0.5 + 132} ${y * 0.55 + 27} ${x} ${y}`;
    line(c, d, ink, 22);
    line(c, d, gold, 18);
    line(c, d, flesh, 10);
    if (y > 30) line(c, `M${x} ${y}q${(x - 255) * 0.1} 7 ${(x - 255) * 0.13} 17`, ink, 3);
    for (let i = 2; i < 9; i++) {
      const a = i / 10;
      c.save();
      c.translate(256 * (1 - a) + x * a, 93 * (1 - a) + y * a - 6);
      c.rotate(Math.atan2(y - 93, x - 256));
      line(c, "M0 -6q-3 5 0 11", sienna, 1.55);
      c.restore();
    }
  }
  washShape(c, ellipse(257, 91, 32, 27), gold, 257, 91, 32, 27);
}

export function ants(c: Pen) {
  const mound = new Path2D("M21 187C64 178 115 39 215 71Q326 100 331 187L331 267H21Z");
  washShape(c, mound, mix(flesh, gold, 0.23), 163, 165, 151, 102);
  c.save();
  c.clip(mound);
  const paths = "M170 62Q200 99 156 133T133 212L240 262M94 245Q102 196 199 199Q276 207 244 143L193 106M317 171Q219 184 232 220";
  line(c, paths, ink, 12);
  line(c, paths, paper, 9);
  for (const [x, y] of [
    [169, 115],
    [139, 172],
    [243, 137],
    [114, 233],
    [256, 216],
    [200, 199],
  ])
    washShape(c, ellipse(x, y, 24, 9), paper, x, y, 24, 9);
  c.restore();
  function ant(x: number, y: number, s: number) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    line(
      c,
      "M-26 3L-46 18L-62 40M-3 4L-6 28L-26 42M9 4L28 25L43 39M14 1L34 17L65 32M-13 3L-33 24L-37 40M-29 2L-51 12L-76 31M-52 -8L-78 -37L-96 -32M-48 -13L-65 -45L-92 -49",
      ink,
      2.5,
    );
    for (const [x, y, r] of [
      [-48, -3, 19],
      [-17, 2, 14],
      [3, -1, 9],
      [36, -6, 26],
    ])
      washShape(c, ellipse(x, y, r, r * 0.8), mix(sienna, ink, 0.64), x, y, r, r * 0.8);
    c.restore();
  }
  ant(408, 138, 1.25);
  ant(141, 171, 0.17);
  ant(110, 234, 0.16);
  ant(236, 136, 0.17);
}
