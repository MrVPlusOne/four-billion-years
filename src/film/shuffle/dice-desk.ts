// A pinwheel calculator of the kind in use in 1918. Its setting levers
// ride on the barrel. The counter and the accumulator sit on a carriage.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, say, wash } from "../kit";
import { brass, brown, wood } from "./dice-art";

const enamel = mix(C.ink, C.machine, .18), bronze = mix(brass, C.machine, .34);
const nickel = mix(C.machine, C.paper, .52);
const rng = brushRandom(391);
const settings = Array.from({ length: 9 }, () => Math.floor(9 * rng()));
// One revolution adds the nine lever settings to the empty accumulator.
const registers = [
  { x: 23, digits: [0, 0, 0, 0, 0, 0, 1] },
  { x: 183, digits: [0, 0, 0, 0, ...settings] },
];

function casework(c: Pen, x: number, y: number, w: number, h: number, ink: string, radius = 5) {
  const shape = new Path2D();
  shape.roundRect(x, y, w, h, radius);
  fill(c, shape, ink);
  c.save(); c.clip(shape);
  bloom(c, x + w * .22, y + h * .24, w * .47, .64 * h, C.paper, .16, 21);
  bloom(c, x + w * .66, y + h * .86, w * .69, h * .83, C.ink, .68, 44);
  grain(c, shape, .57);
  c.restore();
  line(c, shape, C.ink, 2.5);
  line(c, `M${x + radius} ${y + 2}h${w - 2 * radius}`, wash(C.paper, .63), 1.15);
}

function screw(c: Pen, x: number, y: number, r = 4.5) {
  dot(c, x, y, r + 1, C.ink);
  dot(c, x, y, r, bronze);
  line(c, `M${x - .73 * r} ${y + .53 * r}l${1.42 * r} ${-1.06 * r}`, C.ink, 1.5);
}

function machine() {
  return cached("pinwheel", () => plate(554, 365, c => {
    casework(c, 22, 40, 439, 310, brown, 14);
    casework(c, 26, 35, 432, 301, mix(brown, brass, .34), 14);
    casework(c, 44, 45, 395, 273, enamel, 26);
    casework(c, 51, 163, 379, 77, C.machine, 12);
    casework(c, 73, 31, 354, 186, enamel, 18);
    casework(c, 88, 18, 316, 193, C.machine, 19);
    // The left cheek, decorated with a brass pinwheel.
    casework(c, 83, 18, 73, 185, enamel, 14);
    dot(c, 119, 103, 26, bronze);
    dot(c, 119, 103, 24, enamel);
    for (let j = 0; j < 16; j++) {
      c.save(); c.translate(119, 103); c.rotate(j * Math.PI / 8);
      line(c, "M0 -20V-9L3 -15", bronze, 1.4);
      c.restore();
    }
    screw(c, 119, 103, 6);
    casework(c, 158, 20, 238, 185, enamel, 9);
    for (let j = 0; j < 9; j++) {
      const x = 172 + j * 26.2;
      line(c, `M${x - 11} 29v165`, wash(bronze, .83), 1.3);
      line(c, `M${x} 43v130`, C.machine, 11);
      line(c, `M${x} 43v130`, C.ink, 9);
      for (let k = 0; k < 10; k++)
        line(c, `M${x + 6} ${43 + 14.3 * k}h${k % 3 ? 3 : 6}`, nickel, 1.3);
      const y = 43 + settings[j] * 14.3;
      casework(c, x - 6, y - 4, 12, 19, bronze, 3);
      casework(c, x - 9, y - 4, 18, 10, nickel, 3);
    }
    for (const x of [99, 141, 413]) {
      screw(c, x, 43); screw(c, x, 179);
    }
    casework(c, 4, 200, 465, 92, enamel, 10);
    casework(c, 19, 216, 153, 49, C.machine);
    casework(c, 178, 216, 274, 49, C.machine);
    for (const { x: from, digits } of registers) {
      for (let j = 0; j < digits.length; j++) {
        const x = from + j * 20.5;
        casework(c, x, 221, 19, 39, enamel, 4);
        line(c, `M${x + 4} 229h11M${x + 4} 253h11`, wash(nickel, .5), .9);
      }
    }
    for (let i = 0; i < 6; i++)
      line(c, `M58 ${297 + i * 3}H408`, wash(i % 2 ? C.paper : C.ink, .43), 1.4);
    for (const x of [34, 448]) screw(c, x, 324);
    casework(c, 211, 278, 90, 12, bronze, 4);
    casework(c, 232, 278, 46, 31, enamel, 7);
    line(c, "M240 292H270M240 296H270", bronze, 1.5);
    casework(c, 422, 84, 58, 43, nickel);
    casework(c, 448, 77, 22, 55, enamel, 8);
    screw(c, 472, 106, 15);
  }));
}

export function desk(c: Pen) {
  c.drawImage(cached("desk", () => plate(1200, 700, q => {
    q.translate(0, 700); q.rotate(-Math.PI / 2);
    q.drawImage(wood(700, 1200), 0, 0, 700, 1200);
  })), -120, -80, 1200, 700);
}

export function calculator(c: Pen, turn: number) {
  c.save(); c.translate(246, 255); c.rotate(-.124); c.scale(.92, .92);
  c.drawImage(machine(), -251, -180, 554, 365);
  for (const { x, digits } of registers) {
    digits.forEach((digit, i) => {
      const pos = digit * turn, n = Math.floor(pos);
      c.save();
      c.translate(x + i * 20.5 + 9.5 - 251, 241 - 180);
      const window = new Path2D();
      window.rect(-8, -11, 16, 22);
      c.clip(window);
      for (const d of [n, n + 1]) {
        say(c, String(d), 0, 23 * (d - pos), { size: 22, weight: 620, color: d ? C.paper : nickel, halo: false });
      }
      c.restore();
    });
  }
  c.translate(221, -74);
  c.save(); c.rotate(.16 + turn * Math.PI * 2);
  const handle = "M-11 1Q0 -26 11 1L8 94Q2 111 -7 94Z";
  fill(c, handle, bronze); line(c, handle, C.ink, 2.4);
  line(c, "M-7 4L-4 81", nickel, 2.3);
  screw(c, 0, 0, 6);
  c.translate(0, 96); c.rotate(-.16 - turn * Math.PI * 2);
  line(c, "M0 0H38", C.ink, 14);
  line(c, "M0 0H38", nickel, 10);
  const knob = "M21 0Q21 -12 32 -11C61 -9 66 -20 84 -10Q95 -2 84 10C66 21 58 9 32 12Q21 12 21 0Z";
  fill(c, knob, enamel); line(c, knob, C.ink, 2);
  line(c, "M33 -5Q51 -4 77 -9", C.machine, 3);
  c.restore(); c.restore();
}

export function pen(c: Pen) {
  c.save(); c.translate(811, 411); c.rotate(-.33);
  line(c, "M0 0V294", C.ink, 22);
  line(c, "M0 0V294", C.machine, 17);
  line(c, "M-4 13V291", nickel, 2.2);
  const nib = "M-8 0L-10 -20L0 -53L10 -20L8 0Z";
  fill(c, nib, brass); line(c, nib, C.ink, 1.7);
  line(c, "M0 -52V-24M-8 -18L-5 -6H5L8 -18", brown, 1.4);
  dot(c, 0, -23, 2.2, C.ink);
  line(c, "M-10 3H10M-10 8H10", brass, 3);
  c.restore();
}
