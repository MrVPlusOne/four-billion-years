// Pomacanthus profile after PxHere 721907 (CC0), reflected and levelled.
// Juvenile livery. As on the site, the white bars come from Skin, with
// the reflecting edges omitted. The pigment along the fin rays is fixed.
import { duration, H, lengthAt, margin, midline, Skin, threshold, W } from "../../sims/angelfish-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, lerp, mix, simulation, wash } from "../kit";

const blue = C.membrane, aqua = C.reporterA, navy = mix(blue, C.ink, .68), ice = mix(aqua, C.water, .62);
const fin = new Path2D("M134 132C88 141 51 93 22 97Q17 96 14 102Q9 106 9 112Q4 120 5 126Q2 131 4 139Q1 145 4 150Q2 158 5 167Q4 174 8 184Q8 192 11 196Q12 206 17 211Q20 221 26 225Q31 236 40 236C62 234 87 185 134 194Z");
const flank = new Path2D("M117 134Q106 134 102 126C83 101 70 76 87 54Q107 24 136 15C169 6 277 2 313 2C386 0 474 16 511 47Q526 59 541 82L573 120Q581 131 587 129Q606 128 604 142L602 151Q619 147 620 157Q619 168 605 181Q579 218 559 223C532 246 493 269 448 287C398 305 357 304 309 310C222 321 123 313 98 277C72 245 89 199 116 192Q131 163 117 134Z");
const pelvic = "M441 277Q382 299 291 329C316 320 361 324 446 285Z";
const paddle = new Path2D("M466 145C440 134 397 154 381 179Q377 185 381 187Q377 194 385 196Q382 203 391 205Q391 211 401 213Q407 218 415 217Q421 222 431 215Q454 212 471 167Z");
const spine = "M464 97C493 119 476 163 516 212Q532 231 561 221Q541 234 489 236L502 225Q459 205 457 157";

function tail(c: Pen) {
  const r = brushRandom(67);
  fill(c, fin, mix(blue, C.water, .25));
  c.save(); c.clip(fin);
  bloom(c, 86, 165, 77, 60, navy, .97, 27);
  bloom(c, 45, 171, 49, 47, aqua, .6, 58);
  line(c, fin, C.energy, 10);
  for (let i = 0; i <= 34; i++) {
    const k = (i + r() * .4) / 34;
    line(c, `M126 ${141 + 43 * k}Q70 ${141 + 51 * k} -10 ${69 + 198 * k}`,
      wash(i % 3 ? navy : ice, .4 + .35 * r()), .64 + r() * .7);
  }
  grain(c, fin, .62);
  c.restore();
  line(c, fin, navy, 1.7);
}

// Both the spiny and soft parts of the dorsal fin follow the convex
// profile. Keep the narrow cyan margin and the light scales out of the
// same value range as the three white stripes.
function profile(c: Pen) {
  fill(c, pelvic, blue); line(c, pelvic, navy, 1.6);
  line(c, "M318 321Q391 308 425 293", aqua, 1.9);
  fill(c, flank, navy);
  c.save(); c.clip(flank);
  bloom(c, 301, 85, 274, 105, blue, .76, 9);
  bloom(c, 281, 177, 216, 104, navy, .98, 41);
  bloom(c, 171, 219, 207, 53, blue, .49, 28);
  bloom(c, 399, 256, 254, 62, C.ink, .95, 32);
  bloom(c, 321, 34, 206, 23, aqua, .5, 56);
  bloom(c, 445, 97, 66, 134, C.ink, .68, 82);
  const r = brushRandom(98);
  for (let i = 0; i < 100; i++) {
    const k = (i + .6 * r()) / 100;
    const tint = wash(i % 2 ? ice : C.ink, .12 + .4 * r());
    line(c, `M${117 + 330 * k} ${140 - 66 * Math.sin(k * 2)}Q${71 + 386 * k} ${116 - 87 * k} ${54 + 424 * k} ${-88 + 634 * (.48 - k)**2}`, tint, .91);
    line(c, `M${125 + 247 * k} ${189 + 65 * Math.sin(k * 2.3)}Q${84 + 277 * k} ${214 + 87 * k} ${38 + 362 * k} ${261 + 80 * k}`, tint, 1.07);
  }
  line(c, flank, aqua, 10);
  grain(c, flank, .52);
  c.restore();
}

// The gill cover and the dark mask around the eye belong to the face,
// beyond the growing patch. Leave the spine below the gill distinct.
function details(c: Pen) {
  const r = brushRandom(817);
  c.save(); c.clip(flank);
  for (let row = -14; row <= 15; row++) {
    for (let i = 0; i < 42; i++) {
      const x = 121 + i * 8.6 + (row % 2) * 4.3 + r();
      const y = 146 + row * 7.6 + 17 * Math.sin(.019 * x) + r();
      if (r() < .35 || (x < 160 && Math.abs(y - 164) > 49)) continue;
      line(c, `M${x} ${y}q-7 3.7 -.3 7.2`, wash(row > 5 ? navy : ice, .11 + r() * .34), .6 + .7 * r());
    }
  }
  fill(c, "M420 9Q555 35 595 123L590 188L541 219Q515 209 492 132Q497 102 454 88Q481 50 420 9Z", wash(mix(blue, aqua, .25), .66));
  bloom(c, 529, 71, 86, 64, C.ink, .56, 52);
  bloom(c, 475, 46, 48, 36, blue, .58, 34);
  bloom(c, 521, 168, 31, 59, C.energy, .3, 54);
  fill(c, "M551 90Q508 108 522 166L544 223Q569 197 566 163L582 126Z", navy);
  line(c, "M551 98Q506 112 530 184 M458 89C506 103 469 151 520 216", aqua, 3.3);
  fill(c, "M575 118C557 151 512 132 548 217Q535 231 498 237L571 241L628 173L624 119Z", mix(blue, C.paper, .44));
  bloom(c, 560, 208, 58, 48, navy, .62, 82);
  bloom(c, 602, 148, 32, 45, C.energy, .33, 11);
  line(c, "M542 215Q522 161 558 141Q572 133 575 121M480 236Q546 228 557 213", aqua, 3);
  line(c, "M585 159Q600 153 603 149L615 150M591 164Q602 161 612 157M583 130Q580 135 590 145", navy, 1.76);
  line(c, "M603 158Q612 153 619 154M593 136L601 138", C.water, 1.24);
  dot(c, 575, 139, 2.2, navy);
  line(c, spine, C.ink, 4);
  line(c, "M489 236Q525 234 552 225M466 103Q489 125 481 148", ice, 1.7);
  for (let i = 0; i < 130; i++) {
    const x = 453 + r() * 79, y = 37 + (x - 450) * .65 + r() * 130;
    dot(c, x, y, .6 + r() * 1.25, wash(ice, .11 + .5 * r()));
  }
  const eyeX = 545, eyeY = 128;
  dot(c, eyeX, eyeY, 18, C.ink);
  dot(c, eyeX, eyeY, 14, C.energy);
  for (let i = 0; i < 42; i++) {
    const a = i * Math.PI / 21;
    line(c, `M${eyeX + Math.cos(a) * 11} ${eyeY + Math.sin(a) * 11}l${3 * Math.cos(a)} ${3 * Math.sin(a)}`, C.ink, .86);
  }
  dot(c, eyeX + 1, eyeY, 10.4, C.ink);
  dot(c, eyeX + 5, eyeY - 4, 2.6, C.paper);
  line(c, "M524 132Q533 99 561 113M527 142Q541 156 560 142", blue, 1.65);
  line(c, "M94 70Q110 28 161 16Q232 8 341 8 M103 274Q125 303 186 305Q257 316 377 300", ice, 1.55);
  grain(c, flank, .2);
  c.restore();
  line(c, flank, C.ink, 2);
}

function pectoral(c: Pen) {
  fill(c, paddle, wash(blue, .62));
  c.save(); c.clip(paddle);
  bloom(c, 379, 205, 49, 40, aqua, .69, 91);
  for (let i = 0; i <= 20; i++) {
    line(c, `M463 ${146 + i}Q426 ${147 + i * 2.8} ${365 + .138 * i * i} ${168 + i * 3.3}`,
      i % 3 ? navy : aqua, i % 3 ? .94 : 2);
  }
  grain(c, paddle, .48);
  c.restore();
  line(c, paddle, navy, 1.64);
}

const grow = simulation(0, 1, 1, () => new Skin(), skin => skin.advance());
const span = W - 2 * margin;
const column = (x: number) => 126 + 320 * (x + .5 - margin) / span;

// Sample the signed activity on the curved flank, then sharpen the
// contour. A cool edge separates the white from the dark pigment.
function stripes(canvas: HTMLCanvasElement, skin: Skin) {
  if (canvas.width !== 720) {
    canvas.width = 720;
    canvas.height = 618;
  }
  const rim = mix(aqua, blue, .24).match(/[0-9]+/g)!.map(Number);
  const white = C.paper.slice(1).match(/../g)!.map(x => parseInt(x, 16));
  const q = canvas.getContext("2d")!, image = q.createImageData(canvas.width, canvas.height);
  let n = 0;
  for (let j = 0; j < canvas.height; j++) {
    const y = (H - 1) * j / canvas.height;
    const k = Math.floor(y) * W;
    const curve = 32 * ((j - 300) / 315) ** 2;
    for (let i = 0; i < canvas.width; i++) {
      const x = margin - .5 + (i / 2 - curve) * span / 320;
      if (x < margin - .5 || x > W - margin - .5) { n += 4; continue; }
      const a = k + Math.floor(x), u = skin.u;
      const activity = lerp(lerp(u[a], u[a + 1], x % 1), lerp(u[a + W], u[a + W + 1], x % 1), y % 1);
      const edge = clamp(.5 + (activity - threshold) / .14);
      image.data[n++] = lerp(rim[0], white[0], edge);
      image.data[n++] = lerp(rim[1], white[1], edge);
      image.data[n++] = lerp(rim[2], white[2], edge);
      image.data[n++] = 253 * clamp((activity - threshold + .115) / .095);
    }
  }
  q.putImageData(image, 0, 0);
  return canvas;
}

function centres(skin: Skin) {
  const row = W * midline, xs: number[] = [];
  for (let i = margin; i < W - margin; i++) {
    const j = i + row;
    if (skin.u[j] < threshold || skin.u[j] < skin.u[j - 1] || skin.u[j] < skin.u[j + 1]) continue;
    const l = skin.u[j - 1], r = skin.u[j + 1];
    xs.push(column(i + .5 * (r - l) / (2 * skin.u[j] - l - r)));
  }
  return xs;
}

function measure(c: Pen, skin: Skin, gap: number, middle: number, spacing: number) {
  const xs = centres(skin);
  const gold = mix(C.energy, C.paper, .27);
  const mark = (p: string) => {
    line(c, p, navy, 6.5);
    line(c, p, gold, 3.5);
  };
  if (xs.length === 3) faded(c, gap, () => {
    const [l, r] = xs;
    mark(`M${l} 138v25m0 -12H${r}m0 -13v25`);
    faded(c, middle, () => {
      const x = (l + r) * .5;
      dot(c, x, 151, 9, navy);
      dot(c, x, 151, 5, gold);
    });
  });
  if (xs.length === 5) faded(c, spacing, () => {
    mark(`M${xs[0]} 151H${xs[4]}` + xs.map(x => `M${x} 139v24`).join(""));
  });
}

export function outline(c: Pen, x: number, y: number, w: number) {
  c.save();
  c.translate(x, y); c.scale(w / 620, w / 620); c.translate(-311, -165);
  for (const shape of [fin, pelvic, flank]) {
    fill(c, shape, C.water);
    line(c, shape, C.membrane, 2.8);
  }
  line(c, spine, C.membrane, 1.65);
  dot(c, 545, 128, 14, C.membrane);
  dot(c, 547, 126, 6, C.water);
  c.restore();
}

/** The same specimen continues swimming into the question about its skin. */
export function angelfish(c: Pen, t: number, x: number, y: number, youngWidth: number,
  tick = duration, gap = 0, middle = 0, spacing = 0) {
  const skin = grow(tick).s;
  const scale = youngWidth * lengthAt(tick) / 620;
  c.save();
  c.translate(x, y); c.scale(scale, scale); c.translate(-311, -165);
  c.save(); c.translate(119, 162); c.scale(.94 + .06 * Math.cos(3.2 * t), 1);
  c.rotate(.059 * Math.sin(3.2 * t)); c.translate(-119, -162);
  c.drawImage(cached("tail", () => plate(136, 260, tail)), 0, 0, 136, 260);
  c.restore();
  c.drawImage(cached("body", () => plate(624, 334, profile)), 0, 0, 624, 334);
  c.save(); c.clip(flank);
  const mask = tick === 0 || tick === duration
    ? cached("bars" + tick, () => stripes(document.createElement("canvas"), skin))
    : stripes(cached("bars", () => document.createElement("canvas")), skin);
  c.drawImage(mask, 126, 5, 360, 309);
  c.restore();
  c.drawImage(cached("detail", () => plate(624, 334, details)), 0, 0, 624, 334);
  c.save(); c.translate(467, 155); c.rotate(.087 * Math.sin(3.2 * t + .8));
  c.translate(-467, -155);
  c.drawImage(cached("pectoral", () => plate(484, 230, pectoral)), 0, 0, 484, 230);
  c.restore();
  if (gap || spacing) measure(c, skin, gap, middle, spacing);
  c.restore();
}
