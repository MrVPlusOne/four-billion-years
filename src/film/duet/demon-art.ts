// Brass, blued steel and the two kinds of gas in the thought experiment.
import { bloom, disc, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, mix, wash } from "../kit";

export const brass = mix(C.energy, C.proton, .3), straw = mix(C.energy, C.paper, .55);
export const bronze = mix(brass, C.ink, .53), steel = mix(C.machine, C.ink, .51);
const enamel = mix(C.machine, C.reporterA, .45), cream = mix(C.paper, straw, .48);
const { PI, cos, sin } = Math;

export function part(c: Pen, d: string | Path2D, pigment: string, width = 2, rim = C.ink) {
  fill(c, d, pigment);
  line(c, d, rim, width);
}

export function pin(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r + 1.1, C.ink);
  dot(c, x, y, r, straw);
  line(c, `M${x - r * .7} ${y + r * .32}l${1.4 * r} ${-.64 * r}`, bronze, .36 * r);
}

// At every scale the red disc has three long streaks, the open blue one just a stub.
// As in sims/demon, the streaks point back along the flight.
export function gas(c: Pen, x: number, y: number, fast: boolean, angle: number, r: number, spent = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r / 12, r / 12);
  const ink = fast ? C.selfish : C.membrane;
  const bead = cached(fast ? "fast" : "slow", () => disc(ink, fast ? "hatched" : "open"));
  line(c, fast ? "M-13 0H-46M-12 -6H-32M-12 6H-32" : "M-13 0H-21", wash(ink, 1 - spent), 2.3);
  dot(c, 0, 0, 13.3, C.card);
  c.drawImage(bead, -12, -12, 24, 24);
  faded(c, spent, () => {
    dot(c, 0, 0, 12, mix(C.selfish, C.membrane, .55));
    dot(c, -3, -4, 3.4, straw);
  });
  c.restore();
}

// Separate plates for the glass and the moving aperture. The opening
// fills the screen before we see the whole instrument.
function eyepiece() {
  return plate(432, 432, c => {
    c.translate(216, 216); c.scale(8, 8);
    const bezel = new Path2D();
    bezel.arc(0, 0, 25.7, 0, 2 * PI);
    fill(c, bezel, straw);
    c.save(); c.clip(bezel);
    bloom(c, 11, 7, 37, 24, brass, .88, 184);
    bloom(c, 14, 21, 29, 15, bronze, .71, 271);
    bloom(c, -12, -18, 19, 6, C.paper, .75, 134);
    grain(c, bezel, .45);
    c.restore();
    line(c, bezel, C.ink, 1.5);
    for (let j = 0; j < 29; j++) {
      const a = .41 + j / 12;
      line(c, `M${22 * cos(a)} ${22 * sin(a)}l${2.6 * cos(a)} ${2.6 * sin(a)}`, bronze, .57);
    }
    const glass = new Path2D();
    glass.arc(0, 0, 18, 0, 2 * PI);
    line(c, glass, bronze, 6.9);
    line(c, glass, cream, 4.7);
    line(c, glass, C.ink, 1.6);
    c.clip(glass);
    fill(c, glass, C.water);
    bloom(c, -8, 7, 24, 19, enamel, .28, 71);
    bloom(c, 7, -13, 11, 13, C.machine, .34, 89);
    grain(c, glass, .18);
    line(c, "M-16 -5Q-13 -16 0 -16M-15 -4Q-12 -13 -3 -14", C.paper, .6);
  });
}

function aperture() {
  return plate(288, 288, c => {
    c.translate(144, 144); c.scale(10, 10);
    const iris = new Path2D();
    iris.arc(0, 0, 12.1, 0, PI * 2);
    fill(c, iris, enamel);
    c.save(); c.clip(iris);
    bloom(c, 3, -8, 13, 15, steel, .82, 94);
    bloom(c, -4, 9, 10, 7, C.reporterA, .45, 125);
    for (let j = 0; j < 9; j++) {
      c.rotate(2 * PI / 9);
      line(c, "M12 3Q10 -1 4 -7", C.ink, .46);
      line(c, "M11.4 3.4Q9 -.9 4 -6", wash(C.paper, .41), .21);
      for (let i = 0; i < 4; i++) line(c, `M${10 - i * .42} 3l1.7 2.1`, wash(C.ink, .65), .11);
    }
    dot(c, 0, 0, 8.3, C.ink);
    bloom(c, 4, 5, 5, 4, enamel, .27, 66);
    grain(c, iris, .42);
    c.restore();
    line(c, iris, C.ink, 1.2);
  });
}

function casing() {
  return plate(480, 420, c => {
    c.scale(3, 3);
    c.translate(80, 78);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      // Two swept brass horns, chased along the curl.
      const horn = new Path2D("M35 -23Q56 -17 70 -51C71 -26 66 -10 46 -3Z");
      part(c, horn, straw);
      fill(c, "M68 -40Q63 -14 40 -14L46 -4Q65 -12 68 -40", brass);
      const cuts = new Path2D();
      for (let i = 0; i < 9; i++) {
        cuts.moveTo(47 + 3 * i, -16 - i * i * .29);
        cuts.lineTo(54 + 2.6 * i, -7 - i * i * .33);
      }
      hatch(c, horn, cuts, bronze);
      part(c, "M47 -8L59 -8Q64 1 59 10L46 10Z", brass);
      line(c, "M56 -7V8", bronze, 1.4);
      c.restore();
    }
    const bell = new Path2D("M-51 -4C-50 -32 -32 -42 -5 -43Q47 -46 52 -5L48 15Q33 39 0 40Q-40 38 -49 12Z");
    fill(c, bell, mix(enamel, C.paper, .45));
    c.save(); c.clip(bell);
    bloom(c, 19, -3, 57, 60, enamel, .93, 45);
    bloom(c, 17, 21, 81, 36, steel, .89, 593);
    bloom(c, -28, -28, 19, 11, C.card, .46, 31);
    grain(c, bell, .52); c.restore();
    line(c, bell, C.ink, 2);
    line(c, "M-40 -23Q-9 -34 37 -25M-30 24Q-2 41 30 24", C.ink, 1.2);
    line(c, "M-35 -25Q-9 -34 33 -27", wash(cream, .62), 1.4);
    for (let i = -4; i <= 4; i++) {
      if (i) dot(c, i * 7.5, -33 + .33 * i * i, 1, C.ink);
      line(c, `M${i * 4} ${26 - .17 * i * i}l1 -3`, C.ink, 1.3);
    }
    part(c, "M-9 -44H9L11 -40H-11Z", straw, 1.4);
    pin(c, 0, -34, 3.5);
  });
}

/** The two lenses swivel together on their gimbal. The stem fits over the gate. */
export function imp(c: Pen, x: number, y: number, size: number, gaze: number, tilt: number, blink: number) {
  c.save();
  c.translate(x, y); c.scale(size, size);
  part(c, "M-27 57L-22 50L-12 47V18H12V47L22 50L27 57Z", bronze);
  line(c, "M-17 51H17M-11 46H11", straw, 2);
  c.translate(0, 39); c.rotate(tilt); c.translate(0, -39);
  c.drawImage(cached("goggles", casing), -80, -78, 160, 140);
  for (const lens of [-25, 25]) {
    c.save();
    c.translate(lens, 0);
    c.drawImage(cached("bezel", eyepiece), -27, -27, 54, 54);
    const glass = new Path2D();
    glass.arc(0, 0, 17.5, 0, 2 * PI);
    c.clip(glass);
    c.save();
    c.translate(6 * gaze - lens * .05, 3);
    c.rotate(.35 * gaze);
    c.drawImage(cached("iris", aperture), -14.4, -14.4, 28.8, 28.8);
    c.rotate(-.35 * gaze);
    dot(c, -3 - 1.8 * gaze, -4, 2.5, C.water);
    line(c, "M-7 -6Q-5 -9 -1 -9.4", wash(C.paper, .79), .56);
    c.restore();
    const lid = -19 + blink * 38;
    part(c, `M-20 -22H20V${lid}q-20 -3 -40 0Z`, brass, 1.4);
    c.restore();
  }
  part(c, "M-4 -4Q0 -6 4 -4L3 5H-3Z", straw, 1.4);
  pin(c, 0, 0, 1.5);
  c.restore();
}

export const port = 305;

function vessel() {
  return plate(880, 372, c => {
    c.translate(-40, -130);
    for (const x of [100, 790]) {
      c.save(); c.translate(x, 449);
      part(c, "M0 0H70L62 39H10Z", bronze, 2.5);
      part(c, "M4 31H66V40H4Z", straw);
      c.restore();
    }
    const rim = new Path2D();
    rim.roundRect(54, 145, 852, 320, 49);
    fill(c, rim, mix(C.machine, C.paper, .48));
    c.save(); c.clip(rim);
    bloom(c, 560, 146, 590, 81, C.machine, .66, 23);
    bloom(c, 625, 388, 708, 186, steel, .69, 407);
    bloom(c, 191, 421, 326, 138, C.machine, .4, 470);
    grain(c, rim, .88);
    const cuts = new Path2D();
    for (let i = 0; i < 210; i++) {
      cuts.moveTo(60 + i * 4, 465);
      cuts.lineTo(68 + i * 4, 453);
    }
    hatch(c, rim, cuts, steel);
    c.restore();
    line(c, rim, C.ink, 3);
    line(c, "M60 386V199Q59 152 105 152H856", wash(C.card, .68), 2.4);
    const glass = new Path2D();
    glass.roundRect(78, 167, 804, 276, 31);
    line(c, glass, C.ink, 10); line(c, glass, straw, 6);
    fill(c, glass, C.paper);
    c.save(); c.clip(glass);
    for (const x of [195, 710]) {
      bloom(c, x, 387, 315, 154, C.machine, .14, x);
      bloom(c, x + 39, 204, 258, 91, enamel, .07, 2 * x);
    }
    grain(c, glass, .115); c.restore();
    line(c, glass, C.ink, 2.2);
    line(c, "M85 292V206Q85 175 113 175H267M876 325V405Q876 437 844 437H720", C.machine, 1.3);
    for (const x of [102, 254, 408, 552, 706, 858]) for (const y of [155, 454]) pin(c, x, y, 4.7);
    for (const x of [66, 894]) for (const y of [208, 303, 402]) pin(c, x, y, 5);
  });
}

export function chamber(c: Pen, hot: number, cold: number) {
  c.drawImage(cached("tank", vessel), 40, 130, 880, 372);
  for (const right of [true, false]) faded(c, right ? hot : cold, () => {
    const ink = right ? C.selfish : C.membrane;
    const tint = cached(right ? "warm" : "cool", () => plate(402, 274, p => {
      const shape = new Path2D();
      shape.roundRect(0, 0, 402, 274, right ? [0, 30, 30, 0] : [30, 0, 0, 30]);
      p.clip(shape);
      fill(p, shape, wash(ink, .07));
      bloom(p, 143, 76, 296, 145, right ? C.proton : ink, .21, 538);
      bloom(p, 268, 203, 314, 134, ink, .23, 808);
      bloom(p, 376, 174, 82, 305, ink, .17, 14);
      grain(p, shape, .27);
    }));
    c.drawImage(tint, right ? 480 : 78, 168, 402, 274);
  });
}

export function gate(c: Pen, lift: number) {
  c.save(); c.translate(480, port);
  c.translate(0, -69 * lift);
  part(c, "M-8 -45H8V34H-8Z", brass);
  line(c, "M-4 -42V28", straw, 3);
  part(c, "M-11 26H11V33H-11Z", bronze);
  c.translate(0, 69 * lift);
  for (const d of [-1, 1]) {
    c.save(); c.scale(1, d);
    part(c, "M-13 35H13V140H-13Z", C.machine);
    line(c, "M-8 38V139", mix(C.machine, C.paper, .63), 5);
    line(c, "M8 38V139", steel, 4);
    part(c, "M-17 34H17V46H-17Z", straw);
    line(c, "M-16 43H16", bronze, 3);
    for (let y = 52; y < 135; y += 6) line(c, `M6 ${y}l6 -4`, C.ink, .9);
    c.restore();
  }
  // Show the demon pulling the shutter through the crank.
  const angle = .29 - 2.14 * lift;
  const crank = `M0 -149L-26 ${-119 - 19 * lift}L${14 * cos(angle)} ${-79 + 14 * sin(angle)}`;
  line(c, crank, C.ink, 9); line(c, crank, brass, 5);
  pin(c, -26, -119 - 19 * lift, 5);
  c.translate(0, -79); c.rotate(angle);
  dot(c, 0, 0, 20, C.ink); dot(c, 0, 0, 18.4, bronze);
  for (let i = 0; i < 6; i++) {
    c.rotate(PI / 3);
    line(c, "M0 0V-18", straw, 4);
  }
  pin(c, 0, 0, 7);
  dot(c, 14, 0, 4, C.paper);
  c.restore();
}

/** Heat passes through the engine from the red side to the blue side. */
export function engine(c: Pen, a: number) {
  c.save(); c.translate(480, port + 42);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    const pipe = "M43 0H89M89 -33V33";
    line(c, pipe, C.ink, 17);
    line(c, pipe, side > 0 ? C.selfish : C.membrane, 12);
    line(c, "M53 -3H86", wash(C.paper, .6), 2);
    c.restore();
  }
  for (const [r, ink] of [[69, C.ink], [66, straw], [61, bronze], [58, steel], [53, C.ink]] as const)
    dot(c, 0, 0, r, ink);
  c.rotate(a);
  for (let i = 0; i < 7; i++) {
    c.rotate(PI * 2 / 7);
    part(c, "M0 0C18 -6 27 -30 12 -49Q-1 -53 -13 -49C9 -38 13 -16 0 0Z", i === 2 ? brass : straw);
    line(c, "M14 -45Q21 -24 8 -13", bronze, 1.4);
  }
  pin(c, 0, 0, 15);
  c.restore();
}

// The pear-shaped incandescent bulb from the reading-frame experiment.
export function lamp(c: Pen, x: number, y: number, s: number, lit: number, t: number) {
  c.save(); c.translate(x, y); c.scale(s, s);
  faded(c, lit, () => {
    c.drawImage(cached("lamp-light", () => plate(410, 380, p => {
      bloom(p, 205, 190, 138, 130, C.energy, .22, 17);
      bloom(p, 213, 182, 106, 94, C.energy, .58, 97);
      bloom(p, 198, 180, 79, 83, straw, .68, 84);
      p.globalCompositeOperation = "source-atop";
      const all = new Path2D();
      all.rect(0, 0, 410, 380);
      grain(p, all, .43);
    })), -205, -190, 410, 380);
    for (let j = -4; j <= 4; j++) {
      const a = j * PI / 6.7, r = 108 + 6 * sin(.6 * t + 13 * j);
      line(c, `M${78 * sin(a)} ${-78 * cos(a)}L${r * sin(a)} ${-r * cos(a)}`, straw, 4);
    }
  });
  const bulb = new Path2D("M-24 78C-22 44 -62 48 -62 -7C-62 -87 62 -87 62 -7C62 44 22 44 24 78Z");
  part(c, bulb, mix(mix(C.water, C.machine, .3), straw, lit), 2.8);
  c.save(); c.clip(bulb);
  c.drawImage(cached("bulb", () => plate(132, 162, p => {
    p.translate(66, 74);
    bloom(p, 36, 36, 56, 60, bronze, .33, 31);
    bloom(p, -19, -28, 41, 43, C.paper, .58, 32);
    grain(p, bulb, .33);
  })), -66, -74, 132, 162);
  line(c, "M-51 -14Q-43 -46 -14 -53", C.paper, 4.5);
  for (let i = 0; i < 8; i++) line(c, `M${10 + 4 * i} 61q6 -26 26 -42`, wash(steel, .48), 1.1);
  c.restore();
  line(c, "M-10 77L-21 -5L-10 6L0 -7L11 5L21 -5L10 77", bronze, 3);
  faded(c, lit, () => {
    line(c, "M-21 -5L-10 6L0 -7L11 5L21 -5", C.energy, 12);
    line(c, "M-21 -5L-10 6L0 -7L11 5L21 -5", C.card, 6);
  });
  part(c, "M-25 73H25V99L9 111H-9L-25 99Z", C.machine, 2.5);
  for (let i = 0; i < 3; i++) line(c, `M-24 ${82 + i * 9}l48 -6`, C.ink, 3);
  part(c, "M-34 115V108Q-26 99 -14 99H14Q26 99 34 108V115Z", straw);
  c.restore();
}
