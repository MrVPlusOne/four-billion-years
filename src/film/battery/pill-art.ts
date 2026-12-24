// A drugstore counter. The box sits in the pool of light between the till
// and the calendar. When we come back it is gone.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, faded, ground, mix, say, wash } from "../kit";

const oak = mix(mix(C.proton, C.energy, .45), C.ink, .43);
const brass = mix(C.energy, oak, .51);
const warm = mix(C.energy, C.paper, .65);
const green = mix(mix(C.ok, C.membrane, .51), C.ink, .36);
const dark = mix(C.ink, oak, .22);

function box(x: number, y: number, w: number, h: number, r = 1) {
  const d = new Path2D();
  d.roundRect(x, y, w, h, r);
  return d;
}

function painted(c: Pen, d: Path2D, color: string, side: string, x: number, y: number, w: number, h: number, seed: number) {
  fill(c, d, color);
  c.save();
  c.clip(d);
  bloom(c, x + w * .8, y + h * .66, w * .54, h * .9, side, .46, seed);
  bloom(c, x + w * .1, y + h * .23, w * .47, h * .5, warm, .31, seed + 19);
  grain(c, d, .35);
  c.restore();
  line(c, d, mix(color, C.ink, .75), 1.6);
}

// Stoppered jars with a shoulder, a thick foot and an unprinted paper label.
function jar(c: Pen, x: number, y: number, s: number, tint: string, seed: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const bottle = new Path2D("M-18-116H18V-100C18-89 34-94 34-80V-7Q34 2 0 2T-34-7V-80C-34-94-18-89-18-100Z");
  painted(c, bottle, mix(tint, C.water, .33), dark, -34, -116, 68, 116, seed);
  fill(c, "M-32-70Q0-67 32-70V-9Q0-2-32-9Z", wash(tint, .8));
  line(c, "M-32-4Q0 2 32-4M-18-101H18", wash(warm, .63), 2);
  painted(c, box(-22, -125, 44, 15, 3), mix(tint, warm, .23), C.ink, -22, -125, 44, 15, seed + 4);
  line(c, "M-11-110V-99C-11-89-24-92-24-79V-19", wash(C.paper, .49), 5);
  line(c, "M-29-79V-17M23-84Q28-80 28-72V-14", wash(C.water, .6), 1.4);
  const label = "M-21-64Q2-62 23-64V-28Q2-24-21-28Z";
  fill(c, label, mix(warm, C.dead, .24));
  line(c, label, dark, 1.1);
  line(c, "M-17-59Q2-57 19-59M-17-34Q2-31 19-34", wash(oak, .7), 1);
  c.restore();
}

function register(c: Pen) {
  const enamel = mix(green, C.ink, .39);
  // A crank, the cast housing, and the little flags above the keys.
  line(c, "M266 214H295L328 139H351", dark, 12);
  line(c, "M266 211H293L326 136H351", brass, 5);
  painted(c, box(329, 128, 35, 20, 8), dark, C.ink, 330, 128, 35, 20, 9);
  const housing = new Path2D("M19 300V273Q60 252 54 182L51 134Q54 110 79 99H237Q262 104 266 135V197Q264 241 293 274V300Z");
  painted(c, housing, green, C.ink, 20, 100, 270, 200, 19);
  const top = new Path2D("M67 116Q76 110 76 94V66Q76 52 96 52H209Q230 52 230 66V94Q230 109 241 116Z");
  painted(c, top, brass, oak, 69, 55, 160, 59, 31);
  fill(c, box(88, 64, 130, 38, 5), dark);
  for (let i = 0; i < 4; i++) {
    const x = 94 + i * 30;
    fill(c, box(x, 71, 27, 24, 2), mix(warm, brass, .43));
    line(c, `M${x + 6} 74h15M${x + 5} 91h17`, wash(oak, .6), 1.4);
  }
  const rim = "M51 129H266M49 139H267M52 194H266M22 281H289";
  line(c, rim, dark, 8);
  line(c, rim, brass, 5);
  line(c, rim, wash(warm, .5), 1.6);
  for (const s of [-1, 1]) {
    c.save();
    c.translate(158, 165);
    c.scale(s, 1);
    line(c, "M12-4Q63-20 89-10C99 4 83 15 79 5Q78-2 84-2M16 8Q36-5 70-2", brass, 2);
    for (let i = 0; i < 7; i++) line(c, `M${22 + i * 7} -4l3 -5`, wash(warm, .6), .95);
    c.restore();
  }
  dot(c, 158, 165, 20, brass);
  dot(c, 158, 165, 15, enamel);
  dot(c, 158, 165, 8, brass);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
    const x = 72 + 24 * i + j * 3, y = 208 + j * 24;
    line(c, `M${x} ${y}v15`, dark, 6);
    const key = new Path2D();
    key.ellipse(x, y, 10, 7, 0, 0, 7);
    fill(c, key, i < 6 ? warm : oak);
    line(c, key, dark, 2);
    dot(c, x, y, 2, brass);
  }
  painted(c, box(4, 290, 302, 67, 7), oak, dark, 4, 290, 300, 67, 17);
  painted(c, box(15, 300, 280, 42, 5), enamel, dark, 15, 300, 280, 42, 76);
  line(c, box(22, 306, 266, 30, 3), brass, 1.4);
  line(c, "M118 316Q154 337 192 316", dark, 10);
  line(c, "M118 315Q154 336 192 315", brass, 6);
  for (const x of [118, 192]) dot(c, x, 315, 6, warm);
}

function interior(c: Pen) {
  c.drawImage(ground("earth"), 0, 0, W, H);
  const rand = brushRandom(1933);
  painted(c, box(-3, -5, W + 6, 340), mix(oak, dark, .58), dark, 0, 0, W, 335, 14);
  for (const y of [144, 306]) {
    for (let i = -1; i < 13; i++) {
      const x = 34 + i * 86;
      jar(c, x, y, .66 + rand() * .44, [green, brass, oak, C.machine][Math.floor(rand() * 4)], i + y);
    }
    painted(c, box(-10, y + 3, 980, 18), oak, dark, 0, y, W, 17, 30);
    line(c, `M0 ${y + 5}H960`, wash(warm, .53), 2);
  }
  fill(c, box(0, 0, 960, 326), wash(dark, .47));
  // Polished wood, seen just above counter level.
  const top = box(-8, 324, 980, 230);
  painted(c, top, mix(oak, C.energy, .21), dark, 0, 320, W, 223, 15);
  for (let i = 0; i < 148; i++) {
    const x = rand() * 1110 - 150, y = 331 + rand() * 182;
    line(c, `M${x} ${y}q62 ${4 * rand() - 2} ${49 + 170 * rand()} ${4 * rand() - 2}`, wash(i % 3 ? dark : warm, .14), .5 + rand());
  }
  for (const y of [360, 407, 475, 512]) {
    line(c, `M0 ${y}H960`, wash(dark, .58), 1.6);
    line(c, `M0 ${y + 2}H960`, wash(warm, .3), 1.1);
  }
  painted(c, box(-10, 501, 980, 42), oak, dark, 0, 500, W, 42, 44);
  line(c, "M0 503H960M0 531H960", brass, 4);
  bloom(c, 139, 357, 193, 19, dark, .79, 36);
  register(c);
  jar(c, 770, 365, .86, green, 54);
  jar(c, 897, 381, 1.51, oak, 38);
  jar(c, 961, 406, 1.13, green, 22);
  // Shade of green glass, lower lip lit from within.
  const lamp = new Path2D("M359-8Q370 34 322 48Q311 54 325 65Q483 82 653 65Q670 54 653 48Q609 29 612-8Z");
  painted(c, lamp, green, dark, 330, -8, 290, 71, 24);
  for (let i = -5; i <= 5; i++) line(c, `M${485 + 23 * i} -6Q${485 + 24 * i} 31 ${485 + 30 * i} 55`, wash(warm, .38), 1.6);
  const lip = new Path2D();
  lip.ellipse(489, 60, 164, 13, 0, 0, 7);
  fill(c, lip, warm);
  line(c, lip, brass, 3);
  dot(c, 487, 64, 25, C.card);
  grain(c, top, .25);
}

function almanac(c: Pen) {
  const page = box(658, 60, 208, 191, 4);
  painted(c, page, C.paper, warm, 658, 60, 234, 191, 23);
  fill(c, box(660, 61, 205, 58), mix(C.selfish, C.ink, .27));
  for (const x of [678, 845]) {
    dot(c, x, 73, 6, dark);
    line(c, `M${x} 73v-16q0-12 6-12t6 16`, dark, 6);
    line(c, `M${x} 71v-15q0-11 6-11`, brass, 3);
  }
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
    if (7 * j + i > 30) continue;
    fill(c, box(674 + 26 * i, 168 + 15 * j, 17, 9), wash(i ? C.machine : C.selfish, .53));
  }
}

function carton(c: Pen) {
  const red = mix(C.selfish, oak, .32);
  fill(c, "M390 393L558 405L608 375L459 361Z", wash(dark, .53));
  const front = new Path2D("M417 204L549 212V404L417 394Z");
  painted(c, front, mix(C.paper, warm, .25), warm, 417, 204, 132, 200, 77);
  painted(c, new Path2D("M549 212L587 196V383L549 404Z"), mix(C.paper, oak, .44), oak, 549, 200, 39, 209, 33);
  painted(c, new Path2D("M417 204L458 191L587 196L549 212Z"), C.paper, warm, 417, 191, 170, 20, 4);
  fill(c, "M418 222L548 230V260L418 252ZM418 354L548 363V388L418 379Z", red);
  fill(c, "M550 230L586 214V244L550 260ZM550 363L586 343V368L550 388Z", mix(red, dark, .39));
  line(c, "M426 271L540 278M426 337L540 345M427 342L540 350", brass, 1.8);
  // Folded flap, unlettered stock.
  line(c, "M421 210L541 217M452 198L559 202M560 271V333M565 268V330", wash(oak, .6), 1.3);
  for (const [x, y, a] of [[356, 414, -.31], [471, 428, .15], [589, 419, -.25]]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    bloom(c, -3, 12, 57, 10, dark, .59, 48);
    painted(c, box(-46, -15, 92, 30, 15), C.paper, warm, -46, -15, 92, 30, 81);
    painted(c, new Path2D("M2-16H-33A16 16 0 0 0-33 16H2Q-5 0 2-16Z"), red, dark, -47, -16, 49, 32, 4);
    line(c, "M6-13Q0 0 6 14", mix(oak, dark, .28), 1);
    c.restore();
  }
}

export function counter(c: Pen, t: number, year: number, name: number, gone: number) {
  c.drawImage(cached("counter", () => plate(W, H, interior)), 0, 0, W, H);
  const lamp = c.createRadialGradient(484, 68, 26, 484, 68, 477);
  lamp.addColorStop(0, wash(warm, .83));
  lamp.addColorStop(.36, wash(C.energy, .34));
  lamp.addColorStop(1, wash(warm, 0));
  c.fillStyle = lamp;
  c.fillRect(0, 0, W, H);
  bloom(c, 475, 406, 298, 82, warm, .49, 29);
  faded(c, year, () => {
    c.drawImage(cached("calendar", () => plate(248, 220, p => {
      p.translate(-650, -39);
      almanac(p);
    })), 650, 39, 248, 220);
    say(c, "1933", 762, 92, { size: 37, weight: 700, color: C.paper, halo: false });
    say(c, "Stanford", 762, 142, { size: 32, weight: 700, serif: true, halo: false, alpha: name });
  });
  if (gone) {
    fill(c, box(0, 0, W, H), wash(mix(C.machine, C.ink, .38), .42 * gone));
  }
  const rand = brushRandom(791);
  for (let i = 0; i < 64; i++) {
    const x = 484 + (rand() - .5) * 397 + 11 * Math.sin(.7 * t + i), u = (rand() + t * .039) % 1;
    dot(c, x, 92 + 340 * u, .6 + rand() * 1.5, wash(warm, (.45 + .36 * gone) * Math.sin(Math.PI * u)));
  }
  faded(c, 1 - gone, () => c.drawImage(cached("medicine", () => plate(384, 310, p => {
    p.translate(-280, -180);
    carton(p);
  })), 280, 180, 384, 310));
}
