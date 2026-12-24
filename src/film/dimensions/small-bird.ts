// Mellisuga helenae. Profile and folded wing in the coordinates of Irene's
// photograph, colour fields of the male from Лариса Артемьева. Open primaries
// after dctphoto's hovering ruby-throat. All CC0, respectively
// https://www.inaturalist.org/photos/258810323
// https://www.inaturalist.org/photos/631702355 and /631702374
// https://www.inaturalist.org/photos/148763671
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { ember } from "../battery/brownfat-art";
import { oval } from "../cells-art";
import { C, cached, ease, faded, mix, wash } from "../kit";
import { heart } from "../replicators/giraffe-art";

const sea = mix(C.reporterA, C.ok, .17), jade = mix(C.reporterA, C.paper, .69);
const dark = mix(C.membrane, C.ink, .72), wine = mix(C.selfish, C.ink, .54);
const amber = mix(C.energy, C.paper, .43), plume = mix(C.ink, C.machine, .44);
const { sin, cos } = Math;

// Each little feather has a dark free edge and a pair of cuts along the shaft.
function gorget(c: Pen, shape: Path2D, red: boolean) {
  const rng = brushRandom(red ? 31 : 82);
  c.save();
  c.clip(shape);
  for (let row = 24; row >= 0; row--) {
    for (let col = 0; col < 14; col++) {
      const x = (red ? 287 : 481) + 25 * col + 12 * (row % 2) + rng() * 9;
      const y = (red ? 119 : 307) + 18 * row + 7 * sin(col) + rng() * 12;
      if (red && y > 440) continue;
      const shine = .5 + .5 * cos(.022 * x - y * .009) * sin(y * .037);
      const base = red ? mix(wine, C.selfish, shine) : mix(dark, sea, shine);
      const light = red ? mix(C.proton, amber, rng()) : mix(C.membrane, jade, rng());
      const ink = mix(base, light, rng() ** 3 * shine * .84);
      c.save();
      c.translate(x, y);
      c.rotate((red && x < 374 ? -.2 : -.56) + .24 * rng());
      fill(c, "M-15-24Q-21 3 1 8Q17 4 15-23Z", ink);
      line(c, "M-15-15Q-16 3 1 8Q11 7 14-7", wash(C.ink, .57), 2.4);
      line(c, "M-11-6Q-7 4 1 4M-8-9L-4 0M-3-11L1 1M3-10L4 0", wash(red ? amber : jade, rng() * .65), 1.3);
      c.restore();
    }
  }
  c.restore();
}

const body = new Path2D(`M370 369Q379 394 379 427C374 528 419 623 529 694
  L522 682L542 702L549 696Q583 734 635 730Q689 719 729 680L774 693
  C783 597 725 403 598 327L541 292Z`);
const head = new Path2D(`M292 225C349 194 397 136 476 127L466 133L515 150L499 152
  Q535 161 548 189L527 177L560 211L551 210Q579 234 599 329Q555 329 505 362
  Q471 377 421 413L428 400L391 412L396 393Q375 390 349 361L350 370L329 337L331 348
  Q314 284 289 251Z`);
const bill = new Path2D("M131 227Q159 215 195 220L298 225L357 219L330 257Q262 236 131 227Z");

function breast(c: Pen) {
  const tail = new Path2D("M654 611Q759 619 777 683L811 819Q789 825 744 796L691 741L633 708Z");
  fill(c, tail, dark);
  c.save();
  c.clip(tail);
  bloom(c, 739, 709, 64, 84, C.membrane, .93, 31);
  for (let j = 0; j < 7; j++) {
    const d = `M${654 + 20 * j} 633L${775 + 8 * j} 824`;
    line(c, d, dark, 8);
    line(c, d, wash(jade, .49), 2.1);
  }
  grain(c, tail, .59);
  c.restore();
  fill(c, body, C.paper);
  c.save();
  c.clip(body);
  bloom(c, 465, 428, 151, 143, C.machine, .46, 8);
  bloom(c, 622, 508, 192, 208, sea, .83, 4);
  bloom(c, 632, 596, 100, 150, dark, .71, 48);
  bloom(c, 466, 629, 117, 76, C.paper, .92, 223);
  const back = new Path2D("M504 302C460 445 562 420 574 552Q587 635 735 712L829 719L796 376L536 292Z");
  fill(c, back, C.membrane);
  gorget(c, back, false);
  bloom(c, 718, 589, 110, 166, C.membrane, .51, 3);
  bloom(c, 589, 388, 82, 65, jade, .32, 21);
  const rand = brushRandom(802);
  for (let i = 0; i < 2000; i++) {
    const x = 368 + rand() * 401, y = 323 + rand() * 417, dx = (y - 396) * .052 + rand() * 10;
    line(c, `M${x} ${y}q2 9 ${dx} ${11 + rand() * 20}`, wash(i % 3 ? C.paper : dark, .11 + rand() * .27), .8 + rand());
  }
  grain(c, body, .81);
  c.restore();
  line(c, body, wash(dark, .73), 2.3);
}

function crown(c: Pen) {
  fill(c, head, wine);
  c.save();
  c.clip(head);
  gorget(c, head, true);
  bloom(c, 488, 141, 120, 64, C.selfish, .58, 3);
  bloom(c, 347, 298, 67, 54, wine, .68, 45);
  fill(c, "M298 226Q349 225 406 189Q499 163 544 206L561 271Q483 285 456 326L312 241Z", C.ink);
  bloom(c, 530, 239, 96, 40, C.machine, .51, 41);
  fill(c, "M341 251Q397 299 450 239L491 273L451 291Q394 303 367 288Z", wash(C.paper, .54));
  fill(c, "M445 213Q466 212 477 222L475 243L463 234L452 252L435 239Z", C.paper);
  const rand = brushRandom(834);
  for (let i = 0; i < 810; i++) {
    const x = 306 + rand() * 280, y = 161 + rand() * 179;
    const dy = .47 * (y - 216) - (x > 405 ? 2 : 12);
    line(c, `M${x} ${y}l${11 + rand() * 23} ${dy * .59}`, wash(i % 5 ? C.ink : amber, rand() * .34), rand() * 1.8);
  }
  grain(c, head, .75);
  c.restore();
  line(c, head, wine, 2.4);
  fill(c, bill, C.ink);
  line(c, "M144 225Q165 220 214 225L298 231M312 234L347 230", C.machine, 3);
  line(c, "M151 227Q235 232 318 248", wash(C.paper, .47), 1.8);
  line(c, "M190 228Q278 234 324 243", C.ink, 4);
}

function eye(c: Pen, sleep: number) {
  const blink = ease(sleep, 0, 1);
  line(c, "M388 222Q405 192 441 209", wash(C.paper, .63), 3);
  c.save();
  c.translate(417, 235);
  c.rotate(-.23);
  c.scale(1, 1 - .97 * blink);
  fill(c, oval(0, 0, 29, 24), mix(C.dead, wine, .64));
  fill(c, oval(1, 0, 25, 21), C.ink);
  fill(c, oval(5, -1, 17, 17), "black");
  dot(c, 11, -9, 5, C.card);
  dot(c, 3, -6, 1.9, C.paper);
  c.restore();
  line(c, "M386 240Q409 269 446 236", wash(C.paper, .44), 3.3);
  faded(c, blink, () => line(c, "M388 233Q411 256 448 221", C.ink, 8));
}

function folded(c: Pen) {
  const wing = new Path2D(`M526 358Q454 368 456 450Q465 528 509 571
    C578 679 674 787 719 793Q738 799 744 788L731 761L711 753Q689 727 684 685
    Q620 551 589 439Q582 375 526 358Z`);
  fill(c, wing, plume);
  c.save();
  c.clip(wing);
  bloom(c, 560, 521, 111, 149, C.ink, .85, 33);
  bloom(c, 689, 727, 68, 91, wine, .48, 9);
  for (let i = 0; i < 7; i++) {
    const d = `M${488 + i * 16} 467Q${533 + i * 14} 610 ${724 + i * 12} 800`;
    line(c, d, C.ink, 5);
    line(c, d, wash(C.dead, .65), 2);
  }
  gorget(c, new Path2D("M424 343L583 338L580 445Q555 478 498 496L445 472Z"), false);
  grain(c, wing, .65);
  c.restore();
  line(c, wing, dark, 3);
}

// A fan of long exposures about the shoulder. The darker marks linger
// near the ends of the stroke, avoiding discrete flaps at video speed.
function flight(c: Pen, t: number, far: boolean) {
  const wing = cached("flight", () => plate(462, 305, p => {
    p.translate(-470, -90);
    const d = new Path2D(`M483 352C558 340 600 288 671 252L900 105L909 112
      L870 143L869 152L842 172L838 184L809 206L810 216L762 250Q747 278 715 293
      Q709 316 682 320Q677 337 655 339L648 346Q515 425 483 352Z`);
    fill(p, d, mix(C.machine, C.paper, .69));
    p.save();
    p.clip(d);
    bloom(p, 537, 335, 135, 121, dark, .85, 6);
    bloom(p, 624, 344, 68, 58, sea, .72, 39);
    for (let i = 0; i < 11; i++) {
      const cuts = `M516 353Q674 ${248 + i * 12} 927 ${76 + i * 30}`;
      line(p, cuts, dark, 4.8);
      line(p, cuts, C.paper, 2);
    }
    grain(p, d, .52);
    p.restore();
    line(p, d, dark, 3);
    line(p, "M483 351Q557 339 671 252L899 107", dark, 7);
  }));
  const sweep = cached("sweep", () => plate(553, 570, p => {
    p.translate(32, 320);
    for (let i = 0; i < 48; i++) {
      p.save();
      p.rotate(.47 + .49 * cos(i * Math.PI / 47));
      faded(p, i === 47 ? .45 : .04, () => p.drawImage(wing, -15, -265, 462, 305));
      p.restore();
    }
  }));
  c.save();
  c.translate(far ? 569 : 511, far ? 369 : 418);
  if (far) c.scale(.61, .72);
  c.rotate(.063 * sin(t * 13) - (far ? .27 : 0));
  c.drawImage(sweep, -32, -320, 553, 570);
  c.restore();
}

export function hummingbird(c: Pen, t: number, flying: number, asleep: number, beat: number, showHeart: number) {
  c.save();
  c.translate(-530, -710);
  faded(c, flying, () => flight(c, t, true));
  const claws = "M565 672Q561 700 528 706Q504 711 492 731Q516 710 545 720Q574 728 558 751M513 711Q554 715 548 739";
  faded(c, 1 - flying, () => {
    line(c, claws, C.ink, 10);
    line(c, claws, C.machine, 4.2);
  });
  faded(c, flying, () => {
    line(c, "M511 666Q510 700 531 702L523 688M542 683Q553 715 569 703L559 696", C.ink, 8);
  });
  const breath = sin(beat * 1.6) * .013;
  c.save();
  c.translate(559, 668);
  c.scale(1 + breath, 1 + breath);
  c.translate(-559, -668);
  c.drawImage(cached("body", () => plate(475, 550, p => { p.translate(-350, -283); breast(p); })), 350, 283, 475, 550);
  // The blue back catches turquoise light as the bird pitches to feed.
  c.save();
  c.clip(body);
  c.globalCompositeOperation = "screen";
  c.drawImage(cached("sheen", () => plate(185, 211, p => {
    bloom(p, 96, 97, 82, 89, C.reporterA, .58, 140);
    bloom(p, 88, 121, 63, 71, C.ok, .37, 4);
  })), 568, 338 + 65 * sin(2.4 * t) * flying, 185, 211);
  c.restore();
  fill(c, body, wash(C.membrane, asleep * .47));
  c.restore();
  c.save();
  c.translate(493 + 12 * asleep, 301 + 32 * asleep);
  c.rotate(-.16 * flying - .19 * asleep + .018 * cos(t * 3) * (1 - asleep));
  c.translate(-493, -301);
  c.drawImage(cached("crown", () => plate(506, 307, p => { p.translate(-111, -113); crown(p); })), 111, 113, 506, 307);
  fill(c, head, wash(C.membrane, asleep * .4));
  line(c, "M139 226Q177 217 299 226Q411 141 474 127", wash(C.water, asleep * .68), 2.1);
  eye(c, Math.max(asleep, cos(t * 1.4) ** 480));
  c.restore();
  faded(c, 1 - flying, () => c.drawImage(cached("fold", () => plate(320, 469, p => {
    p.translate(-438, -336);
    folded(p);
  })), 438, 336, 320, 469));
  faded(c, flying, () => {
    flight(c, t, false);
    c.drawImage(cached("coverts", () => plate(150, 123, p => {
      p.translate(-457, -343);
      const d = new Path2D("M466 426C469 376 531 355 568 352L579 374Q540 388 511 449L492 437Z");
      fill(p, d, sea);
      gorget(p, d, false);
      grain(p, d, .61);
    })), 457, 343, 150, 123);
  });
  faded(c, showHeart, () => {
    const throb = Math.exp(-8 * sin(beat * Math.PI) ** 2);
    fill(c, oval(450, 472, 74 + 21 * throb), wash(C.paper, .31 + .24 * throb));
    heart(c, 450, 472, 117 + 26 * throb, beat / 1.05);
  });
  c.restore();
}

// In the bird and the child, heat has the same direction and colour.
// A fast bright tongue leaves a broader, thinning wash behind it.
export function escaping(c: Pen, t: number, x: number, y: number, rx: number, ry: number, intensity: number) {
  faded(c, intensity, () => {
    const plume = cached("heat", () => plate(46, 94, p => {
      const g = p.createLinearGradient(0, 0, 0, 94);
      g.addColorStop(0, C.proton);
      g.addColorStop(.48, ember);
      g.addColorStop(1, wash(C.energy, 0));
      const d = "M24 91C-4 51 42 44 19 2C58 38 11 51 24 91Z";
      line(p, d, wash(C.paper, .57), 4);
      p.fillStyle = g;
      p.fill(new Path2D(d));
      line(p, "M24 73Q23 50 32 42", wash(C.energy, .76), 2);
    }));
    for (let i = 0; i < 14; i++) {
      const k = (t * .72 + i * .361) % 1, a = i * Math.PI / 7;
      c.save();
      c.translate(x + (rx - 16 + 137 * k) * cos(a), y + (ry - 16 + 137 * k) * sin(a));
      c.rotate(a + Math.PI / 2 + .11 * sin(5 * k + i));
      c.scale(.91, .73 + .21 * cos(i * 5));
      faded(c, sin(k * Math.PI), () => c.drawImage(plume, -23, -48, 46, 94));
      c.restore();
    }
  });
}
