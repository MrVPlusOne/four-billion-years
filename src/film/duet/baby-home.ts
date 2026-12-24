// The cap and the blue stripe on the blanket go home with the family.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { margin } from "../development/tiny-palms";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { blanket, cot, medicine, morning, rail, watcher, windows } from "./baby-art";
import { apricot, ash, claret, cloth, night, ochre, silk } from "./wans-art";

const { sin, cos, PI } = Math;
const flesh = mix(apricot, ochre, .26), blue = mix(C.membrane, C.machine, .31);
const words = { color: C.paper, halo: false, weight: 630, size: 35 };

export function liver(c: Pen, x: number, y: number, size: number, light: number) {
  c.save(); c.translate(x, y); c.scale(size, size);
  const organ = "M-88 56C-121 -15 -97 -67 -29 -68Q24 -71 99 -35C112 -18 47 4 22 19L-12 16Q-56 31 -71 55Z";
  faded(c, light, () => bloom(c, 0, -7, 159, 124, C.energy, .69, 36));
  cloth(c, organ, mix(C.selfish, ochre, light), claret, -51, 24, 118, 63);
  line(c, "M-91 -6Q-82 -49 -41 -55Q-23 -60 2 -54M-10 -61Q-1 -26 -12 16", wash(silk, .74), 3.4);
  line(c, "M-17 -64Q-3 -21 -17 15", claret, 1.8);
  faded(c, light, () => {
    c.clip(new Path2D(organ));
    bloom(c, -27, -24, 95, 57, C.energy, .87, 74);
    for (let j = 0; j < 11; j++) dot(c, -75 + j * 13, -23 + 17 * sin(j * 4), 4, silk);
  });
  c.restore();
}

export function dose(c: Pen, t: number, enter: number) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  c.save(); c.scale(1.58, 1.58); c.translate(-502, -41);
  windows(c, t, 0, 0, 0, 0, enter);
  c.restore();
  c.save(); c.translate(842, 218); c.scale(.82, .82); c.translate(-240, -339);
  medicine(c, .82); c.restore();
  faded(c, enter, () => {
    dot(c, 320, 409, 18, C.energy);
    line(c, "M328 406L553 283", silk, 3);
    fill(c, oval(591, 238, 115), night); line(c, oval(591, 238, 115), silk, 3);
    c.save(); c.clip(oval(591, 238, 113));
    liver(c, 591, 248, .87, enter); c.restore();
    say(c, tr("肝脏", "Liver"), 591, 315, { ...words, size: 28 });
  });
  say(c, tr("二月底", "Late February"), 358, 91, words);
  say(c, tr("第一针", "First dose"), 842, 322, { ...words, size: 30, alpha: enter });
}

// Reuse the CC0 back views from the ward (PxHere 223 and 697812).
// The same floor continues through the doorway into the light.
export function leave(c: Pen, walk: number) {
  morning(c, 1);
  fill(c, "M422 44H893V423H422Z", ash);
  const door = new Path2D("M438 59H878V423H438Z");
  fill(c, door, silk);
  c.save(); c.clip(door);
  bloom(c, 640, 248, 270, 244, C.card, 1, 15);
  for (let i = 0; i < 19; i++)
    bloom(c, 435 + 28 * i, 363 + 19 * sin(i * 9), 84, 75, C.ok, .13, 419 + i);
  fill(c, "M438 419L579 365H939L878 419Z", wash(silk, .62));
  c.restore();
  line(c, "M427 422V49H884V423", night, 7);
  fill(c, "M438 419L18 540H713L878 419Z", wash(silk, .72));
  c.save(); c.translate(-85, -116); c.scale(1.38, 1.38);
  cot(c); rail(c); c.restore();
  for (const s of [-1, 1]) {
    const k = s < 0 ? walk : clamp((walk - .054) / .946);
    const beat = 6 * k;
    const centre = (depth: number) => 653 + s * (96 - 21 * depth);
    const size = (depth: number) => (s > 0 ? 1.05 : 1.16) * (1 - .24 * depth);
    const floor = (depth: number) => 472 - 78 * depth;
    const x = centre(k) - 3 * s * sin(PI * beat), scale = size(k);
    const top = floor(k) - scale * (308 - 2.2 * cos(2 * PI * beat));
    fill(c, oval(centre(k) - 30, floor(k), 72 * scale, 9), wash(night, .22));
    c.save(); c.translate(x, top); c.scale(scale, scale);
    for (const side of [-1, 1]) {
      // Project the footprints independently of the moving coat. One
      // shoe is fixed in the doorway while the opposite heel lifts.
      const offset = s === side ? 0 : 1;
      const from = 2 * Math.floor((beat - offset) / 2) + offset;
      const u = clamp(beat - from), lift = sin(PI * u) ** 2;
      const depth = lerp(clamp((from - 1) / 6), clamp((from + 1) / 6), .5 - .5 * cos(PI * u));
      const ratio = size(depth) / scale;
      const a = (centre(depth) - x) / scale + side * (18 * ratio - 4 * lift);
      const groundY = (floor(depth) - top) / scale;
      const b = groundY - ratio * (12 + 14 * lift);
      const knee = side * (19 + 4 * lift), bend = (179 + b) / 2 - 5 * lift;
      fill(c, oval(a, groundY, 18 * ratio, 3 * ratio), wash(night, .4 - .27 * lift));
      const trouser = `M${side * 17} 179L${knee} ${bend}L${a} ${b}`;
      line(c, trouser, night, 25);
      line(c, trouser, wash(ash, .38), 19);
      line(c, `M${knee - 7} 208L${knee - 9} ${bend}L${a - 8} ${b - 12}l8 -4`, wash(silk, .36), 1.3);
      c.save(); c.translate(a, b); c.scale(ratio, ratio); c.rotate(-side * lift * .18);
      const shoe = "M-13 -7Q-5 -12 8 -9Q13 -7 14 4L13 11Q6 16 -13 11Z";
      cloth(c, shoe, claret, night, 1, 2, 13, 11);
      const heel = 7 - 10 * lift;
      fill(c, `M-12 ${heel}q12 -4 25 0V10Q4 15 -12 10Z`, night);
      line(c, `M-12 ${heel}q12 -3 25 0`, ash, 2);
      c.restore();
    }
    c.save(); c.beginPath(); c.rect(-60, -4, 120, 207); c.clip();
    watcher(c, 0, 0, 1, s > 0);
    c.restore();
    if (s > 0) {
      c.save(); c.translate(-59, 68); c.rotate(1.38); c.scale(.78, .78); c.translate(-164, -297);
      blanket(c); c.restore();
      const sleeve = "M-30 82Q-39 136 -34 164Q-42 175 -58 173";
      line(c, sleeve, night, 23); line(c, sleeve, ash, 21);
      fill(c, oval(-63, 173, 10, 7, -.12), flesh);
      line(c, "M-70 172l9 -1M-70 175l8 -1", claret, .92);
      line(c, "M-39 80Q-49 134 -42 163Q-47 167 -58 165", wash(silk, .73), 2.6);
    }
    c.restore();
  }
  say(c, tr("六月", "June"), 240, 120, { ...words, color: night, halo: true });
}

function lawn() {
  return cached("summer", () => plate(960, 540, c => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    const rand = brushRandom(112);
    const tree = mix(C.ok, ash, .55), grass = mix(C.ok, C.energy, .41);
    bloom(c, 589, 85, 462, 296, silk, .91, 72);
    for (let i = 0; i < 90; i++) {
      const x = 972 * rand(), y = 198 - Math.abs(x - 528) * .27 + 77 * rand();
      bloom(c, x, y, 114, 151, i % 3 ? tree : grass, .18, i + 4);
      dot(c, x, y - 49, rand() * 19, wash(silk, .25));
    }
    const slope = new Path2D("M0 252Q233 211 543 282T960 237V540H0Z");
    fill(c, slope, grass);
    c.save(); c.clip(slope);
    for (let i = 0; i < 45; i++) bloom(c, 962 * rand(), 280 + 256 * rand(), 234, 58,
      i % 3 ? tree : silk, .37, i + 8);
    for (let i = 0; i < 2700; i++) {
      const x = rand() * 970, y = 227 + rand() * 351, h = 2 + rand() ** 3 * (y - 173) * .07;
      line(c, `M${x} ${y}l${h * (rand() - .24)} ${-h}`, wash(i % 2 ? night : silk, .13 + rand() * .31), 1.14);
      if (i % 24 === 0) dot(c, x, y - h, 1 + 3 * rand(), wash(i % 3 ? C.paper : C.energy, .85));
    }
    c.restore();
    bloom(c, 570, 136, 304, 224, silk, .83, 10);
    dot(c, 546, 113, 48, silk);
    grain(c, new Path2D("M0 0H960V540H0Z"), .41);
  }));
}

// The child's head, shoulders and lifted arm follow the smaller figure
// in PxHere 750554 (CC0), as traced in tools/patients-art. The feet
// hidden by the water in that photograph are completed for the walk.
const child = () => cached("first steps", () => plate(204, 294, q => {
  q.translate(-59, -390);
  const head = "M121 483Q110 472 116 446Q110 420 126 417L143 421L153 413L168 419Q182 421 188 438L190 452Q203 468 195 470L189 472Q190 495 176 497L172 528L119 523Z";
  cloth(q, head, flesh, claret, 133, 480, 51, 61);
  const hair = "M118 482Q107 471 112 445Q105 420 126 416L141 417L153 412L169 416Q184 419 189 439L183 448Q171 462 161 460L158 477Z";
  cloth(q, hair, claret, night, 127, 457, 39, 37);
  line(q, "M123 428Q136 417 163 421M150 429Q169 425 181 437", wash(silk, .59), 3);
  line(q, "M166 471Q158 456 153 467T161 481M184 458l4 -1", claret, 2.8);
  const suit = "M93 556Q80 549 83 532L96 510Q117 505 121 490L171 500L176 523L172 542Q180 585 179 598Q192 605 179 609L178 648Q135 664 82 645L82 625Q96 560 93 556Z";
  cloth(q, suit, ochre, claret, 84, 622, 96, 62);
  fill(q, "M98 510Q153 546 174 517L171 500Q143 510 121 490Z", silk);
  line(q, "M116 517Q112 556 127 579M97 607Q136 623 176 604M101 636Q150 653 173 636", wash(silk, .7), 3);
  for (let j = 0; j < 11; j++) dot(q, 114 + j * 6, 590 + 5 * sin(j), 2.6, silk);
}));

function leg(c: Pen, side: number, step: number, hips: number) {
  const u = ((step + (side > 0 ? 1 : 0)) % 2) / 2;
  // A planted foot stays at a fixed world position for half a stride.
  const lift = u < .5 ? 0 : sin(PI * (2 * u - 1));
  const dx = 40 - 160 * u + 160 * ease(u, .5, .5);
  const x = dx + side * 14, y = -17 - 33 * lift + side * 4;
  const reach = Math.hypot(dx, y - hips);
  const bend = Math.sqrt(Math.max(0, 72 ** 2 - reach ** 2 / 4));
  const kx = side * 14 + .5 * dx + bend * (y - hips) / reach;
  const ky = (y + hips) / 2 - bend * dx / reach;
  const shade = side < 0 ? mix(flesh, claret, .29) : flesh;
  const path = `M${side * 14} ${hips}L${kx} ${ky}L${x} ${y}`;
  line(c, path, claret, 32); line(c, path, shade, 29);
  line(c, `M${side * 14} ${hips}L${kx} ${ky}`, blue, 39);
  c.save(); c.translate(x, y); c.rotate(.38 * lift);
  const foot = "M-11 -9Q-16 6 -11 12Q-7 16 8 13Q17 12 26 15Q41 16 40 8Q40 3 30 3Q19 2 11 -7";
  fill(c, foot, shade); line(c, foot, claret, 1.7);
  line(c, "M32 13Q36 8 30 6M25 13Q30 9 25 6M20 12L20 8", claret, 1.25);
  line(c, "M-10 0Q-12 8 -6 10M12 -5L22 2", wash(silk, .74), 2);
  c.restore();
}

// The same back view as the mother at the door (PxHere 697812, CC0).
// Her far sleeve passes behind the child. The nearer one comes forward.
function seated(c: Pen, lean: number) {
  fill(c, oval(781, 442, 146, 25, .02), wash(night, .32));
  const knee = "M854 387L757 321Q712 293 686 329L648 420L678 434L726 377Q740 411 781 438Q854 465 865 414Z";
  cloth(c, knee, ash, night, 730, 378, 87, 71);
  cloth(c, "M669 405Q678 405 684 419L671 436Q636 446 621 430Q624 419 644 416Z", night, ash, 652, 424, 44, 12);
  line(c, "M629 431Q649 439 670 432M701 331Q725 312 741 334", wash(silk, .68), 2);
  cloth(c, "M745 362Q724 341 696 353Q657 376 680 400Q709 434 799 453Q884 469 898 414Q903 389 867 368Z",
    mix(blue, night, .56), night, 817, 427, 88, 24);
  line(c, "M690 372Q710 357 739 382L786 415M700 403Q764 440 850 442", wash(C.water, .4), 2.7);
  c.save();
  c.translate(823, 393); c.rotate(-.10 - .08 * lean);
  c.translate(-823, -393);
  // Bun, neck, then the folded back of the jacket.
  c.save(); c.translate(796, 59); c.rotate(-.18); c.scale(2.62, 2.62);
  const head = "M-13 51L-13 38Q-17 39-17 32C-22 13-13 12-10 10Q-14 0-6 0Q6 1 2 10Q14 12 11 32Q12 38 9 38L8 52Z";
  cloth(c, head, claret, night, 4, 29, 24, 34);
  cloth(c, "M-17 31C-22 13-13 12-10 10Q-14 0-6 0Q6 1 2 10Q15 13 11 32Q2 44-17 31Z", night, claret, -8, 15, 13, 16);
  line(c, "M-17 22Q-16 12-7 11M-10 7Q-10 1 -4 2M-12 30Q0 39 9 31", wash(silk, .59), .85);
  c.restore();
  const back = "M776 171Q797 181 826 163Q869 176 884 220L889 284Q878 327 900 376L903 410Q828 421 765 397L744 351Q752 317 738 262Q723 199 776 171Z";
  cloth(c, back, blue, night, 780, 357, 123, 126);
  fill(c, "M763 186Q801 199 831 168L826 159Q794 175 774 163Z", silk);
  line(c, "M768 195Q810 208 837 173M849 212Q876 227 872 273M755 368Q787 388 885 381M776 394L839 401", wash(C.water, .49), 3);
  line(c, "M770 310Q799 270 814 240M831 305Q826 366 883 388M779 368Q794 379 819 373", wash(night, .44), 2.7);
  c.restore();
}

// The same adult palm (PxHere 941160, CC0) simplified at the size
// of the outstretched hand. The closed wrist ends inside the cuff.
const openHand = new Path2D(`M-11 45Q-7 22 -9 16Q-12 10 -12 4
  Q-13 -6 -17 -11L-21 -18C-22 -21 -19 -23 -17 -20L-11 -11Q-7 -7 -7 -12
  L-8 -29C-8 -33 -3 -33 -3 -29L-2 -14Q-1 -9 1 -14
  L4 -32C5 -37 10 -36 9 -31L6 -13Q6 -10 8 -14
  L13 -28C15 -33 20 -31 18 -25L14 -12Q11 -4 14 0
  Q20 -8 25 -7C29 -7 29 -4 26 -3Q21 1 18 7Q15 11 9 16Q6 19 9 45Z`);

function reach(c: Pen, near: boolean, lean: number) {
  const x = near ? 675 - 48 * lean : 632 - 17 * lean;
  const y = near ? 299 - 22 * lean : 173 + 11 * lean;
  const sleeve = near ? blue : mix(blue, night, .37);
  const path = near
    ? `M${815 - 16 * lean} 223Q${802 - 28 * lean} 297 ${x + 87} ${y + 7}Q${x + 53} ${y} ${x + 30} ${y}`
    : `M${761 - 19 * lean} 211C714 231 ${x + 66} ${y + 4} ${x + 29} ${y}`;
  c.save(); c.translate(x, y); c.rotate(near ? -1.41 : -1.72); c.scale(near ? -1 : 1, 1);
  fill(c, openHand, flesh); line(c, openHand, claret, 1.5);
  c.restore();
  c.save();
  c.clip(new Path2D(`M${x + 29} ${y - 26}q10 26 0 52L929 369V96H${x + 29}Z`));
  line(c, path, night, 48); line(c, path, sleeve, 45);
  line(c, path, wash(C.water, .23), 26);
  line(c, `M${x + 39} ${y - 19}q10 23 0 39`, wash(silk, .77), 2.7);
  c.restore();
}

// Use the child's traced outline at wrist scale. Keep the fingers
// round and the wrist continuous with the arm at this distance.
const smallHand = margin(1);
function childHand(c: Pen, skin: string, near: boolean) {
  c.scale(near ? -.077 : .077, .075); c.translate(0, -149);
  c.beginPath(); c.rect(-320, -410, 660, 553); c.clip();
  line(c, smallHand, claret, 54);
  line(c, smallHand, skin, 23);
  fill(c, smallHand, skin);
  if (!near) line(c, "M-88 -10Q-34 -34 45 -61M57 -42Q10 -2 16 75", wash(claret, .46), 12);
}

export function steps(c: Pen, t: number, walk: number) {
  c.drawImage(lawn(), 0, 0, 960, 540);
  c.lineCap = c.lineJoin = "round";
  const step = 6 * walk, x = 136 + 64 * step, cycle = step * PI;
  const hips = -145 + 5 * cos(cycle * 2) + 2 * sin(3 * t);
  const close = ease(walk, .75, .25);
  reach(c, false, close);
  seated(c, close);
  fill(c, oval(x - 51, 451, 131, 15), wash(night, .24));
  c.save(); c.translate(x, 447); c.scale(.8, .8);
  for (const side of [-1, 1]) leg(c, side, step, hips);
  c.translate(0, hips);
  c.rotate(.044 * sin(cycle));
  const arm = (near: boolean) => {
    const skin = near ? flesh : apricot;
    const shoulder = near ? -22 : 28;
    const elbow = near ? 22 : 74;
    const bend = near ? -59 + 3 * sin(cycle) : -114;
    const x = near ? 70 + 5 * sin(cycle) + 4 * close : 98 - 7 * close;
    const y = near ? -69 + 4 * cos(cycle) : -161 + 6 * sin(cycle) + 10 * close;
    const path = `M${shoulder} -106L${elbow} ${bend}L${x} ${y}`;
    line(c, path, claret, 24); line(c, path, skin, 21);
    const sleeve = `M${shoulder} -106l${.53 * (elbow - shoulder)} ${.53 * (bend + 106)}`;
    line(c, sleeve, claret, 36); line(c, sleeve, ochre, 33);
    c.save(); c.translate(x, y); c.rotate(Math.atan2(x - elbow, bend - y));
    childHand(c, skin, near);
    c.restore();
  };
  arm(false);
  c.drawImage(child(), -74, -244, 204, 294);
  arm(true);
  c.restore();
  reach(c, true, close);
}
