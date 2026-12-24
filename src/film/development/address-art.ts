// The eight colours and the two wing shapes follow the course's Hox plate.
import { wing } from "../../sims/hox";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, lerp, mix, wash } from "../kit";

export const hues = [
  mix(C.membrane, C.ink, .48), C.membrane, mix(C.membrane, C.water, .38),
  mix(C.ok, C.ink, .28), mix(C.ok, C.paper, .26), C.energy,
  mix(C.proton, C.paper, .3), mix(C.proton, C.ink, .21),
];

const sepia = mix(C.proton, C.ink, .72), buff = mix(C.energy, C.paper, .56);
const russet = mix(C.proton, C.ink, .38);

export function gene(c: Pen, x: number, y: number, w: number, colour: string, on = 1) {
  const shape = new Path2D();
  shape.roundRect(x - w / 2, y - .26 * w, w, .52 * w, w * .13);
  const ink = mix(C.dead, colour, on);
  fill(c, shape, ink);
  line(c, shape, mix(ink, C.ink, .65), 1.45);
  line(c, `M${x - w * .25} ${y}h${w * .5}`, wash(C.ink, .35), w * .085);
  const u = x + w * lerp(-.25, .25, on);
  dot(c, u, y, w * .166, mix(C.ink, ink, .33));
  dot(c, u, y, w * .126, mix(C.dead, C.paper, on));
}

// Dorsal head and thorax proportions from Ina Siebert's D. melanogaster
// (iNaturalist photo 47565603, CC0). Open the wings to expose the tergites.
const head = new Path2D("M4 0Q2 -19 17 -36Q23 -60 56 -73Q85 -81 99 -65C110 -49 108 -22 99 0C108 22 110 49 99 65Q85 81 56 73Q23 60 17 36Q2 19 4 0Z");
const thorax = new Path2D("M96 0Q96 -42 128 -64C158 -92 238 -94 277 -68Q315 -53 328 0Q315 53 277 68C238 94 158 92 128 64Q96 42 96 0Z");
const belly = new Path2D("M278 0C272 -54 334 -84 417 -75C508 -68 571 -40 600 -5Q604 0 598 7C554 48 503 70 417 75C334 84 272 54 278 0Z");
const bounds = [0, 37, 70, 105, 144, 263, 365, 482, 606];
export const centres = bounds.slice(1).map((b, i) => (bounds[i] + b) / 2);

function body(c: Pen, painted: boolean, extra: boolean) {
  c.translate(8, 94);
  for (const part of [belly, thorax, head]) {
    c.save();
    c.clip(part);
    fill(c, part, buff);
    if (painted) {
      for (let i = 7; i >= 0; i--) {
        const x = bounds[i + 1], bend = i < 3 ? 0 : i === 3 ? -24 : 36;
        fill(c, `M-1 -91H${x - bend * .45}q${bend} 91 0 182H-1Z`, hues[extra && i === 5 ? 4 : i]);
      }
    }
    bloom(c, 273, 66, 421, 47, C.ink, .21, 16);
    bloom(c, 275, -42, 360, 34, C.card, .24, 23);
    bloom(c, 576, 3, 93, 66, sepia, .24, 14);
    grain(c, part, .51);
    if (part === belly) {
      for (let i = 0; i < 6; i++) {
        const x = 348 + i * 39;
        const seam = `M${x} -83q36 83 0 166`;
        fill(c, seam + "q22 -83 0 -166", wash(C.ink, .44));
        line(c, seam, wash(sepia, .74), 1.8);
        for (let j = -7; j <= 7; j++) {
          const y = j * 10, a = x + 9 - .0026 * y * y;
          line(c, `M${a} ${y}l14 ${j}`, wash(C.ink, .56), .95);
        }
      }
    }
    c.restore();
    line(c, part, sepia, 2);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    const eye = new Path2D("M17 36C21 61 69 87 93 69Q104 57 93 42C79 28 29 28 17 36Z");
    fill(c, eye, C.selfish);
    c.save();
    c.clip(eye);
    bloom(c, 46, 37, 46, 20, C.proton, .84, 43);
    bloom(c, 86, 67, 35, 24, sepia, .75, 28);
    for (let j = 0; j < 11; j++) for (let i = 0; i < 19; i++)
      dot(c, 15 + i * 4.7 + (j % 2) * 2, 31 + 4.2 * j, 1.4, wash(C.ink, .35));
    c.restore();
    line(c, eye, sepia, 1.7);
    line(c, "M116 29Q128 43 148 55Q223 72 256 46Q268 27 270 0M134 16Q164 28 235 20M270 58Q320 35 321 0M93 2L89 26M11 24L44 19", wash(C.ink, .57), 1.7);
    for (let i = 0; i < 19; i++) {
      const x = 128 + i * 9;
      line(c, `M${x} ${29 + Math.sin(i) * 3}q7 1 14 8M${x} ${48 + 7 * Math.sin(i / 6)}l9 8`, wash(C.ink, .57), 1.2);
    }
    c.restore();
  }
}

function legs(c: Pen) {
  const paths = [
    [[132, 32], [62, 90], [1, 89], [-49, 120]],
    [[211, 47], [211, 122], [157, 156], [96, 168]],
    [[249, 46], [277, 119], [367, 175], [439, 190]],
  ];
  for (const chain of paths) for (let j = 0; j < 3; j++) {
    const [x, y] = chain[j], [u, v] = chain[j + 1];
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v - y, u - x));
    const w = [6.3, 3.6, 2.2][j], d = Math.hypot(u - x, v - y);
    const tube = `M0 -2Q${d / 3} ${-2 * w} ${d} -2q4 2 0 4Q${d / 3} ${2 * w} 0 2Z`;
    fill(c, tube, mix(buff, russet, .35));
    line(c, tube, sepia, 1.65);
    dot(c, 0, 0, w * .74, sepia);
    line(c, `M3 -1Q${d * .44} ${-w * .7} ${d - 5} -1`, wash(C.paper, .69), 1.05);
    if (j === 2) line(c, `M${d} 0q6 3 8 -1M${d} 0q5 -4 8 -1`, sepia, 1.6);
    for (let i = 1; i <= 5; i++) {
      const x = i * d / 5;
      if (j === 2) line(c, `M${x} -2v4`, sepia, 2);
      line(c, `M${x - 6} ${w * .7}l9 5`, sepia, .96);
    }
    c.restore();
  }
}

// The leading edge is double and carries a row of short costal bristles.
function fan(c: Pen, x: number, y: number, angle: number, extra: boolean) {
  c.save();
  c.translate(x, y); c.rotate(angle);
  wing(c, 0, 0, 1, 365, 104, 0, extra);
  line(c, "M0 0C146 -25 365 -73 365 0", sepia, 2.15);
  line(c, "M113 -21Q137 -17 173 -4M176 -3L182 22M206 -6Q247 -10 301 -12", wash(sepia, .6), 1.32);
  for (let i = 0; i < 36; i++) {
    const k = i / 40, u = 1 - k;
    const x = 438 * k * u * u + 1095 * u * k * k + 365 * k ** 3;
    const y = -75 * k * u * u - 219 * k * k * u;
    line(c, `M${x} ${y}l3 -3`, wash(sepia, .62), .81);
  }
  c.restore();
}

/** 600 units along the axis. The genes wash into the cuticle under the same ink. */
export function fly(c: Pen, t: number, colour: number, extra = false, folded = 0) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    legs(c);
    if (extra) {
      fan(c, 205, 51, .77 + .013 * Math.sin(t * 2), false);
      fan(c, 274, 40, .26 + .013 * Math.sin(t * 2), true);
    } else {
      line(c, "M287 46Q298 66 316 89", sepia, 4);
      dot(c, 318, 90, 9, sepia);
      dot(c, 318, 90, 7.3, C.energy);
    }
    line(c, "M28 52L20 72M43 61L38 80M106 43L126 77M174 67L191 88M219 69L241 91M255 61L289 82M282 43L309 62", sepia, 1.65);
    c.restore();
  }
  if (colour < 1) c.drawImage(cached("umber", () => plate(620, 188, p => body(p, false, false))), -8, -94, 620, 188);
  if (colour > 0) {
    c.save();
    const x = lerp(-40, 640, colour);
    const g = cached(extra ? "duplicated" : "cuticle", () => plate(620, 188, p => body(p, true, extra)));
    c.beginPath(); c.rect(-8, -94, x + 8, 188); c.clip();
    c.drawImage(g, -8, -94, 620, 188);
    c.restore();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    // The translucent blades pivot over the dorsal plates.
    if (!extra) fan(c, 205, 51, lerp(.322, -.042, folded) + .013 * Math.sin(t * 2), false);
    c.rotate(.024 * Math.sin(t * 3));
    line(c, "M14 7L-6 15L-31 49", sepia, 2);
    for (let i = 0; i < 6; i++) line(c, `M${-6 - 4 * i} ${15 + 5.5 * i}l-11 1`, sepia, 1);
    dot(c, -3, 12, 6, sepia);
    c.restore();
  }
}

// Side view after the wood mouse in PxHere 478487 (CC0).
const mouseBody = new Path2D(`M302 266Q304 259 310 256Q308 248 315 238L331 225Q346 211 373 195
  Q390 190 412 194Q442 198 465 194C510 186 557 185 590 195Q633 201 657 237
  Q667 251 663 263L651 271Q638 278 637 269Q623 289 598 293
  C562 304 493 300 449 294Q422 301 401 285Q396 279 356 278L347 277Q333 283 322 278Q308 282 302 266Z`);
const rose = mix(C.selfish, C.paper, .58);
function fieldMouse(c: Pen) {
  const random = brushRandom(315);
  c.translate(-240, -149);
  const tail = "M650 252C700 269 706 300 677 314C641 331 561 304 488 319C550 299 647 327 675 309C694 296 684 277 650 262Z";
  fill(c, tail, rose); line(c, tail, sepia, 1.1);
  line(c, "M665 262C701 281 694 303 676 311Q656 323 614 317", wash(C.paper, .66), 1.35);
  const far = "M371 200Q375 158 402 158C425 157 424 181 410 196Z";
  fill(c, far, rose); line(c, far, sepia, .9);
  bloom(c, 399, 175, 17, 13, sepia, .42, 9);
  fill(c, "M420 277Q411 297 400 300L382 304Q377 299 392 298L401 294L407 277Z", russet);
  const feet = `M642 259Q642 270 632 283L606 305Q596 308 592 311L594 305Q588 301 584 304L576 309Q576 304 585 299L599 301Q616 287 629 266Z
    M433 284Q427 303 418 307L407 308Q396 304 390 309Q391 302 402 300L408 298L413 281Z`;
  fill(c, feet, rose);
  fill(c, "M633 276L643 265L632 283L606 305L592 310L598 304L610 299Z M417 296L427 298L418 307L405 308Z", wash(russet, .43));
  line(c, feet, sepia, .87);
  for (const [x, y] of [[397, 305], [403, 306], [411, 307], [585, 302], [601, 304]]) {
    const toe = `M${x} ${y}q-5 -2 -9 5`;
    line(c, toe, sepia, 3.4);
    line(c, toe, rose, 2.2);
    line(c, `M${x - 9} ${y + 5}l-3 2`, sepia, .7);
  }
  c.save();
  c.clip(mouseBody);
  fill(c, mouseBody, mix(C.proton, C.energy, .45));
  bloom(c, 547, 202, 150, 38, sepia, .52, 12);
  bloom(c, 543, 274, 158, 32, russet, .81, 6);
  bloom(c, 389, 258, 36, 21, russet, .74, 4);
  bloom(c, 365, 229, 46, 19, sepia, .6, 18);
  bloom(c, 383, 222, 22, 34, sepia, .69, 24);
  bloom(c, 427, 226, 67, 41, C.paper, .35, 5);
  bloom(c, 516, 294, 169, 22, C.paper, .87, 7);
  fill(c, "M385 280Q460 295 545 288L665 279V310H385Z", wash(sepia, .64));
  for (let i = 0; i < 4550; i++) {
    const x = 302 + random() * 364, y = 187 + random() * 115;
    const dy = (x < 390 ? -5 : x < 549 ? -1 : 6) + 7 * random();
    line(c, `M${x} ${y}q4 ${dy * .45 - 2} ${4 + 13 * random()} ${dy}`, wash(i % 4 ? sepia : C.card, .065 + random() * .32), .5);
  }
  grain(c, mouseBody, .41);
  c.restore();
  line(c, mouseBody, wash(sepia, .75), .95);
  for (let j = 0; j < 250; j++) {
    const u = random(), x = 417 + u * 184, y = 290 + 8 * Math.sin(u * 3.3) + random() * 3;
    line(c, `M${x} ${y - 8}q5 6 6 ${6 + random() * 6}`, wash(j % 4 ? sepia : C.paper, .32), .53);
  }
  const ear = new Path2D("M376 216C370 211 371 185 388 175C413 160 427 195 406 216Q396 230 383 226");
  fill(c, ear, rose);
  c.save(); c.clip(ear);
  bloom(c, 405, 190, 23, 27, russet, .88, 1);
  bloom(c, 381, 199, 15, 9, C.paper, .67, 32);
  fill(c, "M412 177Q426 193 406 216L393 215Q412 204 412 177", wash(sepia, .72));
  line(c, "M379 197Q394 190 401 199M382 204Q386 199 393 201", wash(C.paper, .65), 1.24);
  fill(c, "M377 222Q383 196 398 201Q388 213 403 219L396 227Q387 227 390 216Z", sepia);
  line(c, "M375 203Q397 187 394 204Q389 220 403 213", rose, 2.5);
  grain(c, ear, .46);
  c.restore(); line(c, ear, sepia, 1.15);
  line(c, "M372 196Q391 163 406 176M331 234Q343 220 355 231", buff, 1.4);
  const eye = "M333 239C334 226 348 224 352 232Q359 242 347 246Q333 249 333 239Z";
  fill(c, eye, C.ink); line(c, eye, sepia, 1.6);
  line(c, "M333 237Q339 226 347 229", wash(C.paper, .61), .89);
  dot(c, 341, 233, 1.64, C.card);
  dot(c, 346, 234, .76, C.paper);
  fill(c, "M302 271Q297 264 309 257Q316 264 309 273Z", mix(C.selfish, rose, .45));
  line(c, "M309 274Q319 278 328 272", sepia, 1.5);
  for (let i = 0; i < 14; i++) {
    const y = 260 + 13 * random(), x = 315 + 11 * random();
    dot(c, x, y, .66, sepia);
    line(c, `M${x} ${y}q-15 ${i - 7} ${-21 - 32 * random()} ${(i - 7) * 4}`, wash(sepia, .62), .53);
  }
}

// Colour is a map along the trunk. Keep it off the eye, ears and limbs.
export function mouse(c: Pen, t: number, x: number, y: number, scale: number, mapped: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale * (1 + .006 * Math.sin(3.4 * t)));
  c.drawImage(cached("mouse", () => plate(470, 181, fieldMouse)), -240, -96, 470, 181);
  c.translate(-480, -245);
  faded(c, .72 * mapped, () => {
    c.clip(mouseBody);
    const spans = [417, 436, 457, 478, 502, 543, 583, 618, 680];
    c.clip(new Path2D("M421 178Q414 232 398 239Q401 258 424 266Q458 280 538 280Q618 284 648 264L675 250V180Z"));
    for (let i = 7; i >= 0; i--) {
      const a = spans[i], b = spans[i + 1];
      const band = `M${a} 180q-17 54 1 110L${b + 1} 290q-17 -56 -1 -110Z`;
      fill(c, band, hues[i]);
      line(c, band, wash(C.paper, .86), 1.1);
    }
  });
  c.restore();
}

// Smaller child on the right in PxHere 826386 (CC0), cropped to the coat.
// As in the family portraits, complete the hidden shoulder from the opposite one.
function coat(c: Pen, mapped: boolean) {
  const hat = new Path2D("M88 160L101 114L111 78Q115 63 132 57Q163 41 182 50Q216 54 221 80L224 117L211 176Q190 150 88 173Z");
  const hair = "M91 160Q137 133 214 167L208 195Q202 222 190 202L183 223L163 216Q133 231 103 203Z";
  const wool = new Path2D(`M100 195Q137 225 187 206Q234 225 264 262L274 345Q287 384 278 462L278 495
    L249 502L244 479L239 512Q183 534 74 515L74 485L23 495Q7 474 21 410L24 358Q26 285 49 237Z`);
  // Mittens and hem from the same crop. The trousers continue below the frame.
  const trousers = "M76 500L242 505Q230 562 213 590L70 590Z";
  fill(c, trousers, C.inkSoft);
  line(c, "M113 573Q124 538 153 530Q170 556 160 582M91 532Q108 556 146 540M164 537Q183 546 215 533", C.ink, 3);
  const mitts = "M25 471L73 458L81 516L74 529L75 559Q48 561 28 539L21 518Z M241 481L279 481L275 548Q266 568 237 559Q220 551 228 532Z";
  fill(c, mitts, mix(C.machine, C.ink, .43));
  line(c, mitts, C.ink, 2);
  line(c, "M22 505L76 506M237 512L278 516", buff, 5);
  fill(c, wool, C.paper);
  c.save(); c.clip(wool);
  for (let i = 0; i < 8; i++) {
    const y = 190 + i * 41;
    const band = `M0 ${y}q164 24 299 8v42q-135 16 -299 -8Z`;
    fill(c, band, mapped ? hues[i] : mix(C.machine, C.paper, .57));
    line(c, band, wash(C.paper, .75), 2.5);
  }
  fill(c, "M44 256Q77 280 84 352L79 450L90 486L48 468L24 473Q60 452 69 410Q83 309 44 256M263 260Q213 302 235 428L218 403L244 476L268 480L254 433Q224 364 263 260", wash(C.ink, .27));
  fill(c, "M85 290Q126 303 212 309L238 313L222 293L168 282Z M79 445Q138 490 245 463L235 520L66 520Z", wash(C.ink, .16));
  bloom(c, 114, 315, 66, 149, C.paper, .27, 4);
  for (let x = 24; x < 290; x += 6) {
    line(c, `M${x} 489l-1 36`, wash(C.ink, .53), 1.3);
    line(c, `M${x} 295l3 5 3 -5`, wash(C.paper, .74), 2.3);
  }
  grain(c, wool, .38);
  c.restore();
  line(c, wool, sepia, 2.6);
  line(c, "M62 268Q85 307 76 378L80 445L72 484M249 292Q224 332 244 468M100 453Q127 467 155 466M219 445L233 456", wash(C.ink, .71), 2.1);
  fill(c, hair, sepia); line(c, hair, sepia, 2.5);
  for (let i = 0; i < 29; i++) {
    const x = 100 + i * 3.6;
    line(c, `M${x} 152q-7 39 ${6 * Math.sin(i)} ${57 + 8 * Math.cos(i * .3)}`, i % 3 ? wash(C.ink, .76) : wash(buff, .36), 2);
  }
  line(c, "M102 210Q136 240 194 220", C.ink, 5);
  fill(c, hat, mix(C.membrane, C.ink, .5));
  c.save(); c.clip(hat);
  for (let i = 0; i < 5; i++) line(c, `M83 ${90 + 19 * i}q71 -33 149 -1`, buff, 7);
  bloom(c, 216, 127, 43, 101, C.ink, .54, 9);
  grain(c, hat, .87);
  c.restore();
  line(c, hat, sepia, 2.7);
  for (let x = 47; x <= 256; x += 8) {
    line(c, `M${x} 335l3 5 3 -5M${x} 327l3 5 3 -5`, wash(C.paper, .51), 1.28);
  }
  bloom(c, 140, 33, 26, 22, russet, 1, 37);
  bloom(c, 141, 27, 22, 22, C.energy, 1, 47);
  bloom(c, 132, 22, 12, 10, buff, .8, 57);
  const rand = brushRandom(64);
  for (let i = 0; i < 211; i++) {
    const a = rand() * Math.PI * 2, r = 3 + 21 * rand();
    const x = 140 + r * Math.cos(a), y = 30 + r * Math.sin(a);
    line(c, `M${x} ${y}q4 7 ${7 * Math.cos(a)} ${8 * Math.sin(a)}`, wash(i % 2 ? C.paper : russet, .49), 1.25);
  }
}

export function child(c: Pen, t: number, mapped: number) {
  c.save(); c.translate(768, 508); c.rotate(.005 * Math.sin(1.2 * t));
  if (mapped < 1)
    c.drawImage(cached("wool", () => plate(300, 590, p => coat(p, false))), -142, -488, 284, 559);
  if (mapped > 0) {
    c.beginPath(); c.rect(-142, -488, 284, lerp(179, 559, mapped)); c.clip();
    c.drawImage(cached("coat", () => plate(300, 590, p => coat(p, true))), -142, -488, 284, 559);
  }
  c.restore();
}
