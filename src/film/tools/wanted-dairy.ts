// Enamel, steel and two different surfaces of milk. The stream from the
// outlet runs straight off the bottom of the frame. Yogurt holds a peak.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const steel = mix(C.machine, C.membrane, .3), dark = mix(steel, C.ink, .63);
const cream = mix(C.energy, C.card, .92), glaze = mix(C.membrane, C.ink, .21);
const pearl = mix(steel, C.card, .78);

function pipe(c: Pen, d: string, w: number) {
  line(c, d, dark, w + 3);
  line(c, d, pearl, w);
  line(c, d, wash(steel, .53), w * .63);
  c.save();
  c.translate(-.19 * w, -.16 * w);
  line(c, d, wash(C.card, .81), w * .19);
  c.restore();
}

const dairy = () => cached("dairy", () => plate(960, 540, c => {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 730, 93, 637, 313, C.membrane, .27, 81);
  bloom(c, 158, 364, 412, 192, C.machine, .31, 39);
  for (let x = 6; x < 1000; x += 118) {
    for (let y = -40; y < 301; y += 126) {
      c.fillStyle = wash(C.paper, .59);
      c.fillRect(x, y, 111, 118);
    }
  }
  faded(c, .3, () => {
    pipe(c, "M-20 51H686Q721 51 721 86V345M909 -30V349", 24);
    pipe(c, "M843 364V-27M-21 271H592V149Q592 123 564 123H-21", 11);
    for (const x of [-116, 766]) {
      c.save();
      c.translate(x, 0);
      const tank = "M0 187Q129 127 278 187V425Q139 465 0 425Z";
      fill(c, tank, pearl);
      line(c, tank, dark, 2);
      line(c, "M0 187Q124 216 278 187M0 407Q124 441 278 407M43 203V409", steel, 8);
      c.restore();
    }
  });
  fill(c, "M0 436H960V540H0Z", wash(steel, .24));
  line(c, "M0 436H960M0 469H960M0 522H960M215 436L3 540M512 436L625 540M830 436L1062 540", wash(steel, .45), 1.7);
}));

// Centred on x=280 in a 560 wide plate.
const vat = () => cached("vat", () => plate(560, 540, c => {
  const body = new Path2D("M53 164H508L506 385C507 462 64 465 55 382Z");
  for (const x of [108, 423]) {
    pipe(c, `M${x} 341v142`, 23);
    line(c, `M${x - 19} 485h38`, dark, 8);
  }
  pipe(c, "M80 -29V28Q80 58 113 58H210Q233 58 233 84V110", 34);
  line(c, "M210 108H256M56 11H104", dark, 8);
  fill(c, body, C.card);
  c.save();
  c.clip(body);
  bloom(c, 483, 348, 164, 289, steel, .53, 74);
  bloom(c, 172, 412, 336, 121, C.machine, .22, 75);
  bloom(c, 295, 184, 290, 165, C.water, .66, 72);
  line(c, "M60 182C72 257 490 265 507 180M56 368C70 451 489 451 508 363", wash(steel, .35), 16);
  for (let i = 0; i < 18; i++) {
    const x = 486 - i * 2.86;
    line(c, `M${x} ${216 + i * 1.2}v143`, wash(dark, .42 - .02 * i), .81);
  }
  grain(c, body, .51);
  c.restore();
  line(c, body, dark, 2);
  line(c, "M55 364C70 447 489 447 506 361", steel, 1.6);
  const mouth = oval(280, 164, 228, 64);
  fill(c, mouth, mix(steel, C.card, .4));
  line(c, mouth, dark, 2.1);
  line(c, oval(280, 164, 219, 57), C.water, 6);
  line(c, oval(280, 164, 215, 55), dark, 1.4);
  const milk = new Path2D("M66 167C98 109 462 108 494 167C485 236 77 236 66 167");
  fill(c, milk, cream);
  line(c, milk, wash(steel, .8), 1.2);
  for (const side of [-1, 1]) {
    const tab = oval(280 + side * 197, 291, 18, 27);
    fill(c, tab, pearl);
    line(c, tab, dark, 1.7);
    line(c, `M${280 + side * 197} 274v33`, steel, 5);
  }
  const port = oval(232, 373, 35, 38);
  fill(c, port, pearl);
  line(c, port, dark, 2);
  pipe(c, "M232 377Q232 394 202 397L156 402Q132 406 132 429", 24);
  line(c, "M114 427H150M193 393V363", dark, 7);
  for (let i = 0; i < 8; i++) dot(c, 232 + 30 * sin(i * PI / 4), 373 + 32 * cos(i * PI / 4), 2, dark);
}));

export function factory(c: Pen, t: number, aside: number, thin: number) {
  c.drawImage(dairy(), 0, 0, 960, 540);
  c.save();
  c.translate(lerp(180, -7, aside), 0);
  c.drawImage(vat(), 0, 0, 560, 540);
  const sour = mix(cream, C.energy, .49);
  faded(c, thin, () => {
    fill(c, "M66 167C98 109 462 108 494 167C485 236 77 236 66 167", sour);
    const spots = brushRandom(51);
    for (let i = 0; i < 108; i++) {
      const a = PI * 2 * spots(), r = Math.sqrt(spots());
      const patch = oval(277 + 189 * r * cos(a), 165 + 32 * r * sin(a), 5 + 14 * spots(), 2 + 3 * spots());
      fill(c, patch, wash(i % 3 ? C.card : steel, .51));
    }
  });
  c.fillStyle = mix(C.card, sour, thin);
  c.fillRect(223, 112, 20, 50);
  line(c, "M223 112V162M243 112V162", pearl, 1.1);
  for (let i = 0; i < 3; i++) {
    const u = (t * .56 + i / 3) % 1;
    line(c, oval(233, 162, 11 + 104 * u, 2 + 22 * u), wash(steel, .51 * (1 - u)), 1.6);
  }
  const r = brushRandom(671);
  for (let i = 0; i < 54; i++) {
    const a = 2 * PI * r(), d = 12 + 26 * r() + 4 * sin(i + t * 3);
    const bubble = oval(233 + cos(a) * d, 162 + .34 * d * sin(a), 1 + r() * 3, 1 + r() * 2);
    fill(c, bubble, C.card);
    line(c, bubble, wash(steel, .52), .6);
  }
  c.save();
  c.translate(193, 360);
  c.rotate(thin * .5);
  line(c, "M-24 0H24", C.selfish, 8);
  c.restore();
  faded(c, thin, () => {
    const stream = new Path2D("M121 431Q125 466 124 550H139Q137 500 143 431Z");
    fill(c, stream, sour);
    line(c, stream, wash(steel, .62), 1.3);
    line(c, `M128 ${436 + t * 115 % 128}v16`, pearl, 2.5);
  });
  c.restore();
}

// Underglaze brushwork, bending with the porcelain.
const bowl = () => cached("porcelain", () => plate(550, 336, c => {
  const foot = oval(275, 308, 95, 18);
  fill(c, foot, pearl);
  line(c, foot, glaze, 5);
  const side = new Path2D("M14 94C28 390 519 394 536 94Z");
  fill(c, side, C.card);
  c.save();
  c.clip(side);
  bloom(c, 420, 285, 258, 188, C.membrane, .29, 67);
  bloom(c, 497, 219, 106, 160, steel, .38, 22);
  bloom(c, 92, 142, 180, 163, C.paper, .57, 13);
  for (const y of [113, 121, 202, 289]) {
    line(c, `M13 ${y}c40 111 489 111 524 0`, glaze, y === 121 ? 5 : 2.5);
  }
  for (let i = -5; i <= 5; i++) {
    const a = i * .201;
    c.save();
    c.translate(275 + 247 * sin(a), 149 + 95 * cos(a));
    c.rotate(-.37 * a);
    c.scale(.91 * cos(a), .96);
    fill(c, "M0 22Q-18 3 0-23Q18 3 0 22M0 19Q-19 18-21-5Q-9-3 0 19M0 19Q19 18 21-5Q9-3 0 19", glaze);
    line(c, "M0 16V-12", C.water, 1);
    c.restore();
  }
  grain(c, side, .65);
  c.restore();
  line(c, side, dark, 2.4);
  const top = oval(275, 95, 261, 86);
  fill(c, top, pearl);
  line(c, top, glaze, 6);
  line(c, oval(275, 95, 252, 80), C.paper, 7);
  line(c, oval(275, 95, 248, 78), steel, 1.6);
  const curds = new Path2D("M35 113C54 86 96 87 130 65C167 39 207 63 241 53C305 28 314 48 369 61C421 54 476 79 514 114C450 195 82 192 35 113Z");
  fill(c, curds, cream);
  line(c, curds, steel, 1.3);
  c.save();
  c.clip(curds);
  bloom(c, 391, 146, 169, 36, steel, .21, 108);
  bloom(c, 129, 114, 99, 33, C.card, .88, 173);
  for (const curl of [
    "M67 124C120 74 178 135 238 69Q220 115 181 118T67 124",
    "M150 145C254 75 319 181 425 105Q357 170 282 147T150 145",
    "M223 110Q272 51 357 84Q292 74 223 110",
    "M360 76Q403 60 458 110Q396 77 360 76",
  ]) {
    fill(c, curl, mix(cream, steel, .22));
    line(c, curl, wash(steel, .28), 1.2);
  }
  c.restore();
  grain(c, curds, .21);
}));

const spoon = () => cached("spoonful", () => plate(408, 213, c => {
  const handle = new Path2D("M159 147C214 142 313 36 375 9C408-2 408 27 385 36Q297 68 181 164Z");
  fill(c, handle, pearl);
  line(c, handle, dark, 2);
  line(c, "M197 144Q327 52 386 23", steel, 5);
  line(c, "M268 86Q365 20 382 15", C.card, 3);
  const scoop = "M9 154C46 217 169 212 205 138Q86 119 9 154Z";
  fill(c, scoop, steel);
  line(c, scoop, dark, 2);
  line(c, "M32 168Q81 208 164 169", pearl, 4);
  const bite = new Path2D("M12 153C27 110 45 122 72 104Q106 76 126 87Q133 100 161 99Q189 103 202 137C170 170 49 175 12 153Z");
  fill(c, bite, cream);
  line(c, bite, dark, 1.9);
  fill(c, "M40 145Q101 115 117 93Q126 131 40 145M94 150Q163 137 168 113Q171 149 94 150", pearl);
  grain(c, bite, .27);
}));

const linen = () => cached("linen", () => plate(960, 540, c => {
  const napkin = new Path2D("M229 551L525 371Q536 365 558 367L971 428V551Z");
  fill(c, napkin, mix(C.reporterA, C.paper, .79));
  c.save();
  c.clip(napkin);
  for (let i = 0; i < 21; i++) {
    const y = 312 + i * 23, x = i * 64;
    const colour = wash(C.membrane, i % 3 ? .12 : .24);
    line(c, `M121 ${y}l912 108M${x} 359l-307 195`, colour, i % 3 ? 3 : 11);
  }
  bloom(c, 674, 456, 206, 65, C.ink, .23, 34);
  grain(c, napkin, .46);
  c.restore();
  line(c, napkin, wash(C.machine, .67), 1.3);
}));

export function serving(c: Pen, lift: number) {
  c.save();
  c.drawImage(linen(), 0, 0, 960, 540);
  c.translate(414, 181);
  c.scale(.964, .964);
  c.drawImage(bowl(), 0, 0, 550, 336);
  c.translate(113 + lift * 18, -44 - 129 * lift);
  c.rotate(-.11 * (1 - lift));
  c.drawImage(spoon(), 0, 0, 408, 213);
  c.restore();
}
