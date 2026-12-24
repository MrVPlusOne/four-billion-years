// After John Gray McKendrick, Life in Motion (1892), figs. 7, 13, 16 and 54.
// The lecture's simplified experiment, with a writing lever and smoked glass.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, ground, mix, wash } from "../kit";

const bronze = mix(C.energy, C.proton, .32), brown = mix(C.proton, C.ink, .64);
const gold = mix(bronze, C.paper, .48), iron = mix(C.machine, C.ink, .67);
const jade = mix(C.membrane, C.ok, .5);
const dark = mix(C.ink, C.membrane, .14);

function edged(c: Pen, d: string | Path2D, colour: string, ink = C.ink) {
  fill(c, d, colour);
  line(c, d, ink, 1.55);
}

function washForm(c: Pen, d: string, colour: string, x: number, y: number, w: number, h: number, shade: string) {
  const shape = new Path2D(d);
  fill(c, shape, colour);
  c.save(); c.clip(shape);
  bloom(c, x - .5 * w, y - h * .3, w * .84, h * 1.1, C.paper, .43, 69);
  bloom(c, x + .74 * w, y + .22 * h, .94 * w, h * 1.13, shade, .51, 11);
  bloom(c, x, y + h * .92, w * 1.2, h * .51, shade, .42, 87);
  grain(c, shape, .72);
  c.restore();
  line(c, shape, C.ink, 1.75);
}

function screw(c: Pen, x: number, y: number, r: number) {
  edged(c, oval(x, y, r), iron);
  edged(c, oval(x - 1, y - 1, r * .79), bronze, brown);
  line(c, oval(x - 1, y - 1, r * .57), gold, 1);
  line(c, `M${x - .59 * r} ${y + .31 * r}l${r} ${-.8 * r}`, brown, r * .21);
}

function pillar(c: Pen, x: number, y: number, foot: number) {
  c.save(); c.translate(x, 0);
  washForm(c, `M-10 ${y}q10 -5 20 0V${foot}h-20Z`, bronze, 0, y, 13, 340, brown);
  line(c, `M-5 ${y}V${foot}`, gold, 3.6);
  for (let i = 0; i < 4; i++) line(c, `M${2 + 2 * i} ${y}V${foot}`, wash(brown, .7), .8);
  edged(c, oval(0, y, 10, 3.5), gold, brown);
  c.translate(0, foot);
  edged(c, "M-36 -2Q-37 -10 0 -10Q36 -10 36 -2V5C32 16 -34 15 -36 5Z", iron);
  line(c, "M-35 -1Q-31 12 35 1", bronze, 2.3);
  edged(c, "M-25 -5Q-11 -9 -12 -28H12Q11 -10 25 -5C23 2 -22 3 -25 -5Z", bronze, brown);
  line(c, "M-17 -5Q-6 -8 -7 -26M-15 -28Q1 -22 15 -28", gold, 3.1);
  for (let i = 0; i < 4; i++) line(c, `M${2 + 2.3 * i} -23q0 11 ${2 + i * 2.5} 20`, wash(brown, .63), .9);
  line(c, "M-14 -31Q0 -26 14 -31M-14 -27Q0 -22 14 -27", brown, 2);
  c.restore();
}

function bench(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 23, 258, 331, 292, jade, .11, 37);
  bloom(c, 565, 392, 392, 191, bronze, .13, 52);
  const oak = mix(C.proton, C.dead, .59);
  washForm(c, "M-20 411L980 399V559H-20Z", oak, 565, 446, 575, 66, brown);
  const rand = brushRandom(1850);
  for (let i = 0; i < 115; i++) {
    const x = 1270 * rand() - 300, y = 411 + rand() * 132;
    line(c, `M${x} ${y}q95 ${-7 * rand()} ${57 + rand() * 419} -4`, wash(i % 3 ? brown : gold, .33), .65 + rand());
  }
  line(c, "M-8 483L998 474M-9 491L982 482", brown, 2);
  line(c, "M0 485L960 477", gold, 2);
  washForm(c, "M200 447L227 421H978V485H200Z", brown, 448, 448, 522, 30, C.ink);
  fill(c, "M201 447L227 421H968V447Z", wash(oak, .7));
  line(c, "M201 448H969M205 452H967M203 479H972", wash(gold, .72), 1.6);
  for (let i = 0; i < 36; i++) {
    line(c, `M${194 + rand() * 761} ${456 + 20 * rand()}q56 -3 151 -1`, wash(C.ink, .42), .73);
  }
  for (const x of [225, 497, 922]) screw(c, x, 466, 8);
  pillar(c, 267, 391, 434);
  pillar(c, 506, 28, 433);
  // The clamp grips the femur, leaving the muscle free to shorten.
  edged(c, "M469 58H529V111L470 107L463 99V71Z", iron);
  line(c, "M470 64H527M470 103H527", bronze, 3);
  washForm(c, "M478 54H515V115H478Z", bronze, 492, 83, 21, 36, brown);
  fill(c, "M481 56H488V113H481Z", gold);
  for (let i = 0; i < 6; i++) line(c, `M${499 + i * 2.6} 57V111`, wash(brown, .75), .82);
  line(c, "M479 58H515M479 111H515", brown);
  screw(c, 501, 85, 18);
  // The recording plate seen through its stationary brass guides.
  washForm(c, "M547 66H990V433H547Z", dark, 803, 265, 248, 226, C.ink);
  fill(c, "M548 66H970V432H548Z", wash(dark, .67));
  for (let j = 0; j < 54; j++) {
    line(c, `M${549 + 341 * rand()} ${70 + 350 * rand()}h${28 + 85 * rand()}`, wash(C.water, .045), .7);
  }
  for (const y of [61, 429]) {
    c.save(); c.translate(541, y);
    edged(c, "M-5 -8H450V9H-5Z", iron);
    line(c, "M-3 -4H440M-3 5H448", bronze, 2);
    line(c, "M13 -2H448", gold, 1);
    screw(c, 12, 0, 7); screw(c, 388, 0, 7);
    c.restore();
  }
  line(c, "M551 72V418", C.machine, 1.4);
  cell(c);
}

function cell(c: Pen) {
  // A pair of immersed plates wired separately to the two points of the probe.
  washForm(c, "M29 255C14 247 31 231 92 231C154 231 170 246 154 255L152 432C149 459 33 459 31 432Z",
    C.water, 88, 352, 64, 116, jade);
  edged(c, oval(92, 247, 67, 14), mix(C.water, jade, .19), iron);
  for (const x of [59, 122]) {
    c.save(); c.translate(x, 0);
    washForm(c, "M-11 214H10L12 416Q1 421 -11 414Z", x < 80 ? C.machine : mix(C.proton, brown, .26),
      0, 302, 12, 108, C.ink);
    line(c, "M-7 226V410M6 229V405", wash(C.paper, .64), 1.4);
    edged(c, "M-8 196H8V216H-8Z", bronze);
    edged(c, "M-13 200Q0 195 13 200V209Q0 214 -13 209Z", iron, brown);
    line(c, "M-9 200V209M-6 200V209M-3 200V209M6 200V209", gold);
    c.restore();
  }
  const liquid = new Path2D("M35 293C38 277 147 277 149 293L147 429C141 449 39 448 36 430Z");
  fill(c, liquid, wash(jade, .29));
  c.save(); c.clip(liquid);
  bloom(c, 88, 416, 64, 119, C.membrane, .26, 44);
  grain(c, liquid, .52); c.restore();
  line(c, oval(92, 294, 57, 11), wash(iron, .74));
  line(c, "M27 250C39 267 140 268 157 250M32 259C55 273 132 271 153 259M31 425C39 449 144 450 151 425", iron);
  line(c, "M39 272L41 397M43 405V422M141 302L140 413", wash(C.card, .8), 4);
  line(c, "M29 247C40 259 125 266 150 252M49 435Q87 451 137 435", C.water, 2.8);
  for (let i = 0; i < 10; i++) line(c, `M134 ${311 + 11 * i}l12 -6`, wash(iron, .56), .8);
}

function polarity(c: Pen) {
  edged(c, "M50 330Q91 337 131 330V371Q91 379 50 371Z", mix(C.paper, gold, .15), brown);
  line(c, "M62 351H80M100 351H118M109 342V360", C.ink, 3.2);
}

// The contour of fig. 7 turned through a quarter turn. The tendon is pale
// where the fibres converge, and the nerve enters high on the medial side.
function preparation(c: Pen) {
  const calf = "M443 96Q449 122 468 147C489 170 493 221 473 284Q464 312 455 345Q450 361 441 357Q435 356 439 338Q448 310 445 296C424 260 408 207 423 143Q428 118 431 100Z";
  washForm(c, calf, mix(C.proton, C.paper, .48), 451, 205, 46, 123, mix(C.selfish, brown, .38));
  c.clip(new Path2D(calf));
  const rand = brushRandom(194);
  for (let i = 0; i < 34; i++) {
    const u = i / 33;
    line(c, `M${430 + 18 * u} ${106 + rand() * 33}Q${399 + 121 * u} ${182 + rand() * 26} ${448 + 13 * u} ${291 + rand() * 21}`,
      wash(i % 4 ? brown : C.paper, .27 + rand() * .31), .67 + .42 * rand());
  }
  fill(c, "M431 99C440 149 432 218 446 288C439 212 457 164 441 96ZM444 293Q448 309 439 339Q435 355 441 357Q450 361 455 345L469 295Q460 317 457 314L457 267L451 312Z", wash(C.paper, .83));
  line(c, "M444 119C451 167 437 221 449 272M443 290Q451 313 440 339M456 319Q461 313 466 298", wash(brown, .77), 1.25);
  line(c, "M421 184Q416 214 429 243M425 165L421 177M442 339L440 346", C.paper, 2);
  dot(c, 445, 350, 3, brown);
}

export const near = 355, far = 178;
const strand = "M142 183Q149 175 159 175C224 175 247 161 309 167S386 183 423 160Q433 153 443 164";

function nerve(c: Pen) {
  c.lineCap = "round";
  const cream = mix(C.paper, gold, .16);
  for (const branch of ["M160 175Q152 170 141 167", "M218 171Q207 160 198 161", "M391 171Q420 175 437 204M423 185L427 216", "M431 158Q456 167 460 193M447 169L468 172M440 162L445 182"]) {
    line(c, branch, brown, 5.2); line(c, branch, cream, 3.4);
  }
  line(c, strand, brown, 14);
  line(c, strand, cream, 11);
  line(c, strand, wash(gold, .66), 6.3);
  c.translate(0, -2.1);
  line(c, strand, wash(C.paper, .83), 2.3);
  c.translate(0, 5);
  line(c, strand, wash(brown, .71), .96);
  line(c, "M160 172Q183 172 206 170M246 165Q274 161 316 165M365 167Q398 173 416 160", wash(brown, .67), .75);
}

export function fibre(c: Pen) {
  c.drawImage(cached("nerve", () => plate(393, 99, q => {
    q.translate(-87, -127); nerve(q);
  })), 87, 127, 393, 99);
}

// A rigid lever about the pin at x=267. The hook and pen move in the
// ratio of their distances from this pin. The nib runs in a vertical guide.
export const nib = 899, base = 313;
export function apparatus(c: Pen, t: number, lift: number) {
  c.drawImage(cached("bench", () => plate(W, H, bench)), 0, 0, W, H);
  for (let j = 0; j < 12; j++) {
    const f = (t * .14 + j * .381) % 1;
    const x = (j % 2 ? 74 : 109) + Math.sin(j * 23) * 4 + 1.8 * Math.cos(t + j);
    line(c, oval(x, 424 - f * 122, 1.3 + (j % 3) * .54), wash(C.water, .79 * Math.sin(f * Math.PI)), 1.2);
  }
  polarity(c);
  const raised = lift * (445 - 267) / (nib - 267);
  c.drawImage(cached("calf", () => plate(100, 278, q => {
    q.translate(-400, -90); preparation(q);
  })), 400 - raised * .11, 90, 100 + raised * .22, 278 - raised * 278 / 260);
  c.drawImage(cached("joint", () => plate(90, 66, q => {
    q.translate(-392, -60);
    washForm(q, "M478 75C451 76 449 71 440 70C421 65 392 73 397 86Q399 94 414 103Q420 107 424 123Q430 113 441 111Q443 110 449 124C447 103 452 93 478 92Z",
      mix(C.paper, gold, .19), 429, 81, 43, 31, C.dead);
    line(q, "M445 73Q430 80 441 111M451 91Q451 85 478 87M399 84Q404 90 418 91", brown);
    for (let i = 0; i < 8; i++) {
      line(q, `M${403 + i * 4} ${89 + i}q3 5 7 6`, wash(brown, .46), .86);
      line(q, `M${454 + i * 2.6} 78q4 2 1 7`, wash(brown, .46), .75);
    }
  })), 392, 60, 90, 66);
  fibre(c);
  line(c, `M445 ${350 - raised}c-11 -1 -10 13 0 14v38`, iron, 3);
  line(c, `M446 ${365 - raised}v33`, bronze, 1);
}

export function lever(c: Pen, lift: number, height: number) {
  const y = 402 - lift;
  const arm = `M182 ${402 + 85 * lift / (nib - 267)}L${nib} ${y}`;
  line(c, arm, iron, 9); line(c, arm, bronze, 5); line(c, arm, gold, 1.15);
  c.save(); c.translate(267, 402); c.rotate(-Math.atan(lift / (nib - 267)));
  edged(c, "M-76 -16Q-54 -19 -39 -16V16Q-54 20 -76 16Z", iron);
  edged(c, oval(-76, 0, 5, 16), bronze);
  line(c, "M-65 -15V16M-61 -15V16M-47 -15V16", gold, 1.5);
  screw(c, 0, 0, 15);
  c.restore();
  screw(c, 445, 402 - (445 - 267) * lift / (nib - 267), 7);
  c.save(); c.translate(nib, y);
  c.scale(1, (402 - height) / 89);
  edged(c, "M-4 3V-65L0 -89L4 -65V3Z", gold);
  line(c, "M-4 -62H4M-4 -57H4M0 -82V-68", brown, 2);
  fill(c, "M-3 -51H3V-12H-3Z", iron);
  c.scale(1, 89 / (402 - height));
  screw(c, 0, 0, 8);
  c.restore();
}

export function probe(c: Pen, x: number, y: number) {
  for (const side of [-1, 1]) {
    const end = x + side * 10, top = side > 0 ? 15 : 28;
    const arch = side > 0 ? "M59 199C43 66 101 15 151 15" : "M122 199C103 119 118 28 151 28";
    const path = arch + `C${.78 * end + 33} ${top} ${end} ${top} ${end} ${y - 80}`;
    line(c, path, iron, 4.8); line(c, path, side > 0 ? C.machine : C.proton, 2);
  }
  c.save(); c.translate(x, y);
  for (const side of [-1, 1]) {
    const u = side * 10;
    line(c, `M${u} -89V0`, C.ink, 5);
    line(c, `M${u} -87V-2`, C.dead, 2.2);
    dot(c, u, 0, 3.7, iron);
    edged(c, `M${u - 6} -89h12v19h-12Z`, bronze);
    line(c, `M${u - 3} -86v13`, gold, 2);
  }
  edged(c, "M-22 -75Q0 -78 22 -75V-45Q0 -42 -22 -45Z", iron);
  line(c, "M-21 -70H21M-21 -50H21", bronze, 2);
  for (let j = 0; j < 5; j++) line(c, `M-18 ${-66 + 3 * j}h7m22 0h7`, C.machine, .7);
  screw(c, 0, -60, 8);
  c.restore();
}
