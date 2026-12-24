// Photinus pyralis in profile. Outline and colour masses after the CC0
// photographs by kirstie3 and schoenitz on iNaturalist (685594975, 43529290).
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, faded, ground, lerp, mix, wash } from "../kit";
import { black, light, shine } from "./tobacco-plant";

const straw = mix(C.energy, C.paper, .55), moss = mix(C.ok, C.energy, .23);
const dusk = mix(black, C.machine, .34), moon = mix(C.water, C.membrane, .34);
const amber = mix(C.proton, C.energy, .51);

function meadow(c: Pen) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  bloom(c, 352, 108, 524, 263, moon, .41, 505);
  bloom(c, 166, 190, 245, 224, C.ok, .32, 43);
  bloom(c, 590, 206, 186, 161, C.membrane, .49, 17);
  bloom(c, 753, 484, 292, 143, moss, .39, 112);
  const r = brushRandom(112);
  for (let i = 0; i < 45; i++) {
    const x = r() * 1010, reach = 340 * (r() - .5), h = 77 + 258 * r();
    fill(c, `M${x} 561q${reach * .16} ${-h * .57} ${reach} ${-h}q${-reach * .67} ${h * .5} ${14 - reach} ${h}Z`, wash(i % 3 ? black : moss, .19));
  }
  const all = new Path2D();
  all.rect(0, 0, 960, 540);
  grain(c, all, .19);
  fill(c, "M0 165Q130 344 162 540H118Q117 384 0 165M960 182Q876 316 847 480Q901 298 960 244Z", wash(black, .53));
  bloom(c, 229, 514, 392, 132, black, .68, 104);
}

const grass = new Path2D("M-145 290C145 308 474 423 853 583L820 644C521 493 173 334-145 290Z");
const lantern = new Path2D("M543 358Q603 391 655 396L665 403Q654 407 649 418Q631 437 588 420L548 405L539 396Q553 379 543 358Z");

function perch(c: Pen) {
  fill(c, grass, mix(C.ok, black, .45));
  c.save();
  c.clip(grass);
  bloom(c, 300, 371, 208, 45, moss, .7, 11);
  bloom(c, 542, 466, 183, 61, black, .59, 7);
  grain(c, grass, .47);
  for (let i = 0; i < 9; i++) line(c, `M-145 290C145 308 474 ${423 + 5 * i} 853 ${583 + 7 * i}`, wash(i % 2 ? straw : black, .28), .9);
  c.restore();
  line(c, "M-145 290C145 308 474 423 853 583", mix(moss, C.paper, .27), 2.4);
  const hairs = new Path2D();
  for (let i = 0; i < 57; i++) {
    const x = 21 + i * 13, y = 310 + .166 * x + .000245 * x * x;
    hairs.moveTo(x, y);
    hairs.lineTo(x - 5, y - 5 - i % 4);
  }
  line(c, hairs, wash(straw, .68), .72);
}

function beetle(c: Pen) {
  // Three pairs of jointed legs. The back row is dark under the thorax.
  const legs = [
    "M334 299L331 337L296 324Q279 335 261 360l-8 1l-12 -4",
    "M370 318L400 341L432 365Q435 390 444 416l-5 5l-13 -6",
    "M408 326L460 370L476 404L510 412Q517 437 529 453l-9 1l-12 -7",
    "M319 295Q308 305 294 315Q297 337 311 377l-5 4l-12 -5l-4 2",
    "M371 309L347 343L370 354Q378 381 384 399l8 6l10 2l3 3",
    "M392 321L464 340Q487 358 492 387Q516 433 535 460l14 6l5 -2",
  ];
  function leg(d: string, near: boolean) {
    line(c, d, black, near ? 6.5 : 5);
    line(c, d, near ? mix(amber, black, .57) : dusk, near ? 3 : 2);
    if (near) line(c, d, wash(straw, .46), .89);
  }
  for (const d of legs.slice(0, 3)) leg(d, false);
  const abdomen = new Path2D("M326 259Q397 251 497 307L655 389Q672 402 654 416Q634 442 541 401L515 397L486 383L461 380L435 367Q407 373 373 352L345 326Z");
  fill(c, abdomen, black);
  c.save();
  c.clip(abdomen);
  bloom(c, 477, 368, 168, 42, amber, .42, 151);
  bloom(c, 394, 347, 131, 34, black, .64, 31);
  grain(c, abdomen, .55);
  for (let i = 0; i < 5; i++) {
    const x = 420 + 30 * i;
    line(c, `M${x} 291q22 64 -3 117`, black, 4);
    line(c, `M${x + 3} 291q22 64 -3 117`, wash(straw, .5), 1.5);
  }
  c.restore();
  fill(c, lantern, mix(straw, moss, .34));
  grain(c, lantern, .54);
  line(c, "M602 383Q610 406 592 421M645 396Q651 413 631 427", wash(black, .57), 2.4);
  line(c, "M654 405Q640 428 617 427L586 419", straw, 2);
  const thorax = new Path2D("M349 274Q336 327 290 326Q260 324 239 302L225 261L311 254Z");
  fill(c, thorax, mix(amber, black, .56));
  c.save();
  c.clip(thorax);
  bloom(c, 280, 309, 25, 18, straw, .63, 31);
  bloom(c, 318, 298, 26, 18, black, .47, 12);
  grain(c, thorax, .46);
  c.restore();
  line(c, thorax, black, 1.7);
  fill(c, "M212 297L207 312L190 318L212 318L226 309L240 309L260 317L234 299Z", black);
  line(c, "M226 305L211 320L206 329", black, 3);
  line(c, "M230 304L250 312L259 323", dusk, 3);
  dot(c, 231, 282, 31, black);
  dot(c, 228, 281, 22, mix(black, C.membrane, .18));
  for (let x = -18; x <= 18; x += 3) {
    for (let y = -18; y <= 18; y += 3) {
      if (x * x + y * y < 351) dot(c, 228 + x, 281 + y + (x % 2), .81, wash(moon, .18));
    }
  }
  fill(c, "M214 270Q219 258 233 266Q233 279 214 270", wash(moon, .73));
  line(c, "M208 293Q218 307 238 301", dusk, 3);
  for (const d of legs.slice(3)) leg(d, true);
  const thighs = new Path2D("M387 322Q415 321 466 336Q477 344 465 345Q410 343 387 322M295 321Q290 317 303 301Q322 282 323 296Q314 310 295 321M350 343Q342 340 359 316Q371 302 373 315Q362 333 350 343");
  fill(c, thighs, mix(amber, black, .53));
  line(c, thighs, black, 1.5);
  line(c, "M394 323L461 338M299 312L314 295M353 333L367 316", wash(straw, .63), 1.33);
  for (const [x, y] of [[294, 316], [350, 342], [465, 341], [492, 388], [370, 355]]) {
    dot(c, x, y, 4, black);
    dot(c, x, y - 1.3, 2.1, mix(amber, black, .47));
  }

  const wing = new Path2D("M335 244C362 219 426 251 508 288Q609 338 662 384Q681 402 622 393Q560 372 484 334C430 313 357 297 344 270Z");
  fill(c, wing, dusk);
  c.save();
  c.clip(wing);
  bloom(c, 438, 277, 123, 33, C.machine, .88, 14);
  bloom(c, 541, 303, 123, 23, moon, .58, 24);
  bloom(c, 413, 314, 151, 33, black, .77, 71);
  grain(c, wing, .9);
  const cuts = new Path2D();
  for (let i = 0; i < 19; i++) {
    cuts.moveTo(329, 236 + 2.5 * i);
    cuts.quadraticCurveTo(488, 254 + 3 * i, 664, 383 + 1.04 * i);
  }
  hatch(c, wing, cuts, wash(black, .43));
  const r = brushRandom(986), hairs = new Path2D();
  for (let i = 0; i < 1200; i++) {
    const x = 333 + r() * 323, y = 239 + .46 * (x - 335) + (r() - .42) * 76;
    hairs.moveTo(x, y);
    hairs.lineTo(x + 3.6, y + .8 + 2 * r());
  }
  line(c, hairs, wash(C.water, .34), .73);
  c.restore();
  line(c, wing, black, 2);
  line(c, "M337 245C362 219 426 251 508 288Q604 336 662 384", mix(moon, straw, .35), 3);
  line(c, "M345 271C369 298 429 308 484 334Q581 381 622 392Q645 398 663 393", straw, 4.3);
  const hood = new Path2D("M225 252Q254 241 275 237Q312 226 330 240Q343 254 346 270Q317 273 299 295L256 285Q250 261 225 252Z");
  fill(c, hood, amber);
  c.save();
  c.clip(hood);
  fill(c, "M226 255L269 230L339 229L321 257L272 269Z", black);
  bloom(c, 290, 267, 42, 22, C.selfish, 1, 54);
  bloom(c, 302, 257, 26, 14, mix(C.selfish, C.paper, .52), .76, 11);
  grain(c, hood, .51);
  c.restore();
  line(c, hood, black, 2);
  line(c, "M228 254Q279 231 311 236M328 244Q338 249 343 268Q309 266 289 289", straw, 3.3);
}

function antenna(c: Pen, d: string, angle: number, pitch: number) {
  c.save();
  c.translate(211, 296);
  c.rotate(angle);
  c.translate(-211, -296);
  line(c, d, black, 2);
  c.setLineDash([pitch - 4, 4]);
  line(c, d, black, 4.6);
  line(c, d, wash(moon, .23), .9);
  c.restore();
}

/** Close on the ventral light organ, leaving room below the stem for the two ingredients. */
export function firefly(c: Pen, t: number, close: number, pulse: number) {
  c.drawImage(cached("meadow", () => plate(960, 540, meadow)), 0, 0, 960, 540);
  camera(c, lerp(362, 423, close), lerp(285, 377, close), lerp(1.21, 1.48, close), () => {
    c.translate(0, 2.4 * Math.sin(.97 * t));
    c.drawImage(cached("perch", () => plate(1020, 500, p => {
      p.translate(130, -150);
      perch(p);
      beetle(p);
    })), -130, 150, 1020, 500);
    antenna(c, "M211 296L189 280Q200 231 169 146", .089 * Math.sin(2 * t), 15.3);
    antenna(c, "M211 296L176 272Q153 206 110 166Q84 137 65 94", .065 * Math.sin(2.8 * t), 23.7);
    const sun = mix(light, C.energy, .21);
    shine(c, 604, 402, 159, sun, .58 * pulse);
    faded(c, pulse, () => {
      fill(c, lantern, light);
      shine(c, 603, 406, 63, C.paper, .94);
      line(c, "M602 383Q610 406 592 421M645 396Q651 413 631 427", wash(moss, .59), 1.4);
      line(c, "M552 468Q609 489 663 511", wash(light, .63), 2.3);
    });
  });
}
