// The portraits on the page and their printing plates made of A, T, G and C.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { FONT } from "../../sims/lib";
import { bacterium } from "../cells";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { light, potted, shine } from "./tobacco-plant";
import { firefly } from "./tobacco-firefly";

// Back view traced from the CC0 photograph at https://pxhere.com/en/photo/223.
// The two small openings are the light between the elbows and the shirt.
const traveller = new Path2D(`
  M211 126L210 99L212 88L216 82L217 84L221 77L226 76L227 73L234 77L239 70L243 71
  Q250 63 267 70L276 72L282 80L284 78L291 91L289 94L293 99Q291 115 284 135
  C297 126 288 156 281 159L276 158Q262 181 272 196Q276 199 316 212
  Q342 221 344 243Q353 273 358 308L352 344L351 353L358 365L357 386L347 389
  C343 413 337 431 329 451L334 459Q329 474 322 472C316 491 331 515 326 542
  L323 548Q328 572 323 603L320 669L327 690Q324 749 332 799L329 812Q338 813 335 835
  Q349 839 345 860Q343 877 331 885Q310 894 290 888C287 871 274 860 277 828L283 813
  C274 765 268 734 274 704L268 655Q256 619 255 581L248 553L248 535L240 536
  L228 578L221 619L212 686Q211 756 206 796Q219 814 213 833Q201 840 203 857L201 885
  Q181 894 156 887L138 868Q128 842 155 831L152 819L154 813C142 784 150 745 153 705
  L163 651Q152 606 162 549Q155 528 166 500L170 465L160 462L160 454L167 450L133 391
  L121 388L122 364L128 349Q125 274 140 235Q145 220 179 209L217 181L214 152
  Q205 153 203 134Q202 123 211 126Z
  M167 359L166 382L174 405L175 383Z M310 378L311 399L315 384Z`);

function human(c: Pen, x: number, y: number, height: number, type: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(height / 830, height / 830);
  c.translate(-242, -480);
  const tint = mix(C.machine, C.membrane, .42);
  fill(c, traveller, type ? tint : C.ink);
  c.save();
  c.clip(traveller);
  bloom(c, 166, 206, 133, 431, type ? C.water : tint, .83, 17);
  bloom(c, 343, 378, 217, 285, C.membrane, .49, 86);
  bloom(c, 270, 86, 65, 74, type ? C.paper : C.machine, .74, 56);
  bloom(c, 280, 600, 120, 170, C.ink, .32, 33);
  grain(c, traveller, .79);
  c.restore();
  line(c, traveller, type ? C.water : C.ink, 3.2);
  c.restore();
}

// The insect in the opening has its meadow painted in. Cut out its profile
// at rest, using the same outlines for the printing plate and the field guide.
const wing = "M335 244C362 219 426 251 508 288Q609 338 662 384Q681 402 622 393Q560 372 484 334C430 313 357 297 344 270Z";
const thorax = "M211 300L201 292Q194 264 225 252Q254 241 275 237Q312 226 330 240L341 246L374 296L328 309Q290 341 260 317L228 307L211 320H190L207 312Z";
const abdomen = "M326 259Q397 251 497 307L655 389Q672 402 654 416Q634 442 541 401L515 397L486 383L461 380L435 367Q407 373 373 352L345 326Z";
const lamp = "M543 358Q603 391 655 396L665 403Q654 407 649 418Q631 437 588 420L548 405L539 396Q553 379 543 358Z";
const legs = new Path2D(`
  M334 299L331 337L296 324Q279 335 261 360l-8 1l-12 -4
  M370 318L400 341L432 365Q435 390 444 416l-5 5l-13 -6
  M408 326L460 370L476 404L510 412Q517 437 529 453l-9 1l-12 -7
  M319 295Q308 305 294 315Q297 337 311 377l-5 4l-12 -5l-4 2
  M371 309L347 343L370 354Q378 381 384 399l8 6l10 2l3 3
  M392 321L464 340Q487 358 492 387Q516 433 535 460l14 6l5 -2
  M211 296L189 280Q200 231 169 146M211 296L176 272Q153 206 110 166Q84 137 65 94`);

function beetle(c: Pen, type: boolean) {
  c.save();
  c.translate(725, -60);
  c.scale(-1, 1);
  line(c, legs, type ? C.water : C.ink, type ? 7 : 5.8);
  if (type) {
    fill(c, abdomen, mix(C.machine, C.water, .34));
    fill(c, lamp, light);
    fill(c, thorax, mix(C.energy, C.paper, .42));
    fill(c, wing, mix(C.membrane, C.water, .65));
    line(c, wing, C.paper, 4);
    dot(c, 230, 281, 21, C.ink);
    dot(c, 235, 277, 7, C.water);
  } else {
    const mask = new Path2D(wing + abdomen + thorax + lamp);
    line(c, mask, C.ink, 3);
    c.clip(mask);
    c.translate(362, 285);
    c.scale(1 / 1.21, 1 / 1.21);
    c.translate(-480, -270);
    firefly(c, 0, 0, .7);
  }
  c.restore();
}

function tobacco(c: Pen) {
  c.save();
  c.translate(-8, 16);
  c.scale(.54, .54);
  c.translate(-386, -35);
  potted(c);
  c.restore();
  const clay = mix(C.proton, C.paper, .35);
  const pot = new Path2D("M96 208Q140 196 184 208L170 277Q140 288 110 277Z");
  fill(c, pot, clay);
  c.save();
  c.clip(pot);
  bloom(c, 161, 236, 23, 66, C.ink, .34, 44);
  bloom(c, 119, 228, 27, 51, C.paper, .48, 7);
  grain(c, pot, .76);
  c.restore();
  line(c, pot, C.ink, 1.8);
  fill(c, "M98 206Q140 194 181 206Q140 221 98 206Z", mix(C.ink, C.proton, .23));
  line(c, "M141 190L141 208", mix(C.ok, C.ink, .44), 6);
  const lip = "M91 203Q140 211 189 203V219Q140 229 91 219Z";
  fill(c, lip, clay);
  line(c, lip, C.ink, 1.8);
}

export function portraits(c: Pen, t: number, at: number[]) {
  const appear = (i: number, show: () => void) => faded(c, i ? ease(t, at[i], .55) : 1, () => {
    c.translate(0, (1 - ease(t, at[i], .75)) * 14);
    show();
  });
  appear(0, () => bacterium(c, 130, 253 + 4 * Math.cos(t), 241, { angle: -1.13 + .044 * Math.sin(t), t }));
  appear(1, () => c.drawImage(cached("pot", () => plate(290, 298, tobacco)), 195, 103, 290, 298));
  appear(2, () => {
    c.translate(473, 108);
    c.scale(.43, .43);
    c.drawImage(cached("insect", () => plate(700, 440, q => beetle(q, false))), 0, 0, 700, 440);
    shine(c, 121, 342, 155, light, .61 + .28 * Math.sin(t * 3));
  });
  appear(3, () => c.drawImage(cached("human", () => plate(170, 396, q => human(q, 85, 198, 372, false))), 745, 56, 170, 396));
}

// Leave a pale layer of pigment below the type so the fine legs and antennae
// read as continuous strokes even when the letters are too small to read.
function insectType() {
  const type = plate(700, 440, c => {
    c.fillStyle = wash(C.paper, .17);
    c.fillRect(0, 0, 700, 440);
    const rand = brushRandom(273);
    c.font = `800 11px ${FONT}`;
    c.fillStyle = C.paper;
    for (let y = 9; y < 450; y += 10) {
      for (let x = -rand() * 8; x < 700; x += 8.2) c.fillText("ATGC"[Math.floor(4 * rand())], x, y);
    }
  });
  return plate(700, 440, c => {
    beetle(c, true);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(type, 0, 0, 700, 440);
  });
}

const figure = new Path2D();
figure.addPath(traveller, new DOMMatrix().translate(780, 261).scale(442 / 830).translate(-242, -480));

// Set this type live. The camera will come close enough to see just a few
// letters, and the same rows must hold their place and stay sharp.
function humanType(c: Pen, t: number, start: number) {
  const rand = brushRandom(105);
  c.save();
  c.clip(figure);
  const { a, d, e, f } = c.getTransform();
  c.font = `800 10px ${FONT}`;
  const colour = c.createLinearGradient(761, 26, 808, 501);
  colour.addColorStop(0, C.paper);
  colour.addColorStop(.32, C.water);
  colour.addColorStop(.69, mix(C.membrane, C.water, .62));
  colour.addColorStop(1, C.water);
  c.fillStyle = colour;
  const alpha = c.globalAlpha;
  for (let y = 41; y < 494; y += 9) {
    const delay = (y - 41) / 452;
    const open = ease(t, start + .36 * delay, .44);
    for (let x = 703 + 7 * rand(); x < 853; x += 7.55) {
      const letter = "ATGC"[Math.floor(rand() * 4)];
      if (!open || x * a + e > c.canvas.width || (x + 10) * a + e < 0 ||
        y * d + f < 0 || (y - 10) * d + f > c.canvas.height) continue;
      c.globalAlpha = alpha * open * (.87 + .13 * Math.sin(.048 * x + .04 * y));
      c.fillText(letter, x, y);
    }
  }
  c.restore();
}

export function printed(c: Pen, t: number, fly: number, you: number) {
  const over = ease(t, you - .56, 1.46);
  c.save();
  c.translate(lerp(480, 341, over), 259);
  const scale = lerp(1.15, .94, over);
  c.scale(scale, scale);
  c.translate(-350, -220);
  shine(c, 120, 342, 148, light, (.46 + .1 * Math.sin(3 * t)) * ease(t, fly, .66));
  faded(c, ease(t, fly, .68), () => c.drawImage(cached("printed-fly", insectType), 0, 0, 700, 440));
  c.restore();

  if (t < you) return;
  const zoom = Math.abs(c.getTransform().a) / devicePixelRatio;
  faded(c, .22 * ease(t, you + .17, .74) * clamp(3 - zoom), () =>
    c.drawImage(cached("printed-human", () => plate(200, 472, q => human(q, 100, 236, 442, true))), 680, 25, 200, 472));
  humanType(c, t, you + .09);
}
