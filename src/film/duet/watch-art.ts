// A hunter-case watch, open on dark cloth. The lower half of the dial is
// pierced so one can see the wheels even while reading the time.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const { PI, sin, cos } = Math;
const tau = 2 * PI;
const gold = mix(C.energy, C.proton, .24), ochre = mix(gold, C.ink, .37);
const honey = mix(C.energy, C.paper, .57), bronze = mix(C.ink, C.proton, .31);
const midnight = mix(C.ink, C.membrane, .28), steel = mix(C.ink, C.machine, .4);
const silver = mix(C.water, C.machine, .32), ruby = mix(C.selfish, C.ink, .34);
const aperture = new Path2D("M-145-21A146.51 146.51 0 1 0 145-21C136-51 68-50 35-5Q0 35-35-5C-68-50-136-51-145-21Z");

export function timepiece(c: Pen, seconds: number, push: number, replacement: number) {
  c.save();
  c.translate(lerp(558, 480, push), lerp(290, 252, push));
  const scale = 1 + .24 * push;
  c.scale(scale, scale);
  c.drawImage(casework(), -558, -290, W, H);
  // Every release of the balance lets the train advance a little.
  const pulses = seconds * 2, step = (Math.floor(pulses) + ease(pulses % 1, 0, .19)) / 2;
  c.save();
  c.clip(aperture);
  train(c, step);
  balance(c, seconds);
  c.restore();
  line(c, aperture, bronze, 2);
  hands(c, step);
  // Lift the brass wheel off its axle. The silver wheel enters from
  // the other side while the escapement and the hands keep running.
  for (const silvered of [false, true]) {
    const travel = silvered ? 1 - ease(replacement, .39, .55) : ease(replacement, .04, .49);
    faded(c, 1 - ease(travel, .63, .37), () => {
      c.translate(-12 + (silvered ? 1 : -1) * 314 * travel, 82 - 44 * Math.sin(travel * PI));
      c.rotate(step * tau / 60 - .72 * travel);
      const d = 60 + 22 * Math.sin(PI * travel);
      c.drawImage(wheel(36, silvered), -d, -d, d * 2, d * 2);
    });
  }
  pin(c, -12, 82, 8);
  c.restore();
}

function stain(c: Pen, shape: Path2D, base: string, light: string, dark: string, size: number) {
  c.save();
  c.clip(shape);
  fill(c, shape, base);
  bloom(c, -.47 * size, -.61 * size, .93 * size, .68 * size, light, .71, 7);
  bloom(c, .22 * size, .93 * size, 1.2 * size, .82 * size, dark, .62, 9);
  bloom(c, .72 * size, -.47 * size, .61 * size, .53 * size, dark, .23, 39);
  grain(c, shape, base === C.paper ? .14 : .42);
  c.restore();
}

function rings(c: Pen, rules: [number, string, number][]) {
  for (const [r, ink, w] of rules) line(c, oval(0, 0, r), ink, w);
}

const casework = () => cached("case", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(140);
  for (let i = 0; i < 40; i++) {
    const x = W * rand(), y = H * rand();
    c.save();
    c.translate(x, y);
    c.rotate(-.73);
    bloom(c, 0, 0, 90 + 305 * rand(), 17 + 44 * rand(), [C.membrane, C.ink, C.machine][i % 3], .24, i + 4);
    c.restore();
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .22);
  c.translate(558, 290);
  crown(c);
  c.save();
  c.translate(-438, 0);
  lid(c);
  c.restore();
  for (let i = 0; i < 5; i++) {
    const y = -35 + i * 14;
    const hinge = new Path2D();
    hinge.roundRect(-239, y, 40, 14, 4);
    fill(c, hinge, i % 2 ? gold : ochre);
    line(c, hinge, bronze);
    line(c, `M-234 ${y + 2}h28`, honey, 2);
  }

  stain(c, oval(0, 0, 214), gold, honey, bronze, 210);
  rings(c, [[214, C.ink, 3], [210, honey, 1.8], [207, bronze, 1.5],
    [196, ochre, 2], [193, honey, 3], [191, bronze, 1.8]]);
  for (let i = 0; i < 260; i++) {
    c.rotate(tau / 260);
    line(c, "M-2-205l4 7", wash(bronze, .53), 1);
  }
  stain(c, oval(0, 0, 189), C.paper, C.card, mix(C.dead, C.paper, .52), 190);
  rings(c, [[189, bronze, 2], [178, steel, .9], [147, ochre, 1.2]]);
  for (let i = 0; i < 60; i++) {
    line(c, i % 5 ? "M0-186v5" : "M0-188v10", C.ink, i % 5 ? 1.35 : 3.9);
    c.rotate(tau / 60);
  }
  for (let i = 1; i <= 12; i++) {
    const a = i * tau / 12;
    say(c, String(i), 163 * sin(a), -163 * cos(a) + 1,
      { size: 23, weight: 660, color: midnight, serif: true, halo: false });
  }
  // A deep recess and two bridges under the wheels.
  line(c, aperture, honey, 5);
  stain(c, aperture, midnight, C.machine, C.ink, 144);
  c.clip(aperture);
  for (const d of [
    "M-159-41Q-130-8-82-16C-61-19-55 5-77 12C-126 31-80 72-31 77L-26 102Q-81 104-96 137L-161 75Z",
    "M-26 82C-27 56 73 61 71 21Q72 3 95 7Q128 16 155-20L126 100L32 154Q-23 132-26 82Z",
  ]) {
    const bridge = new Path2D(d);
    stain(c, bridge, ochre, honey, bronze, 124);
    line(c, bridge, bronze, 3);
  }
  for (const [x, y] of [[-126, 5], [-84, 101], [75, 95]]) pin(c, x, y, 7);
}));

function crown(c: Pen) {
  const bow = new Path2D("M-16-239C-71-247-38-283 0-282C38-282 71-247 16-239");
  line(c, bow, bronze, 13);
  line(c, bow, gold, 9);
  line(c, bow, honey, 2);
  // Alternate links turn edge-on as the chain lies in a curve.
  let x = 20, y = -281;
  for (let i = 0; i < 21; i++) {
    const a = .04 + .52 * sin(i * .32);
    const link = oval(x, y, 17, i % 2 ? 3.2 : 9, a);
    line(c, link, bronze, 8);
    line(c, link, gold, 4.5);
    line(c, link, honey, 1.6);
    x += 25 * cos(a);
    y += 25 * sin(a);
  }
  const knob = new Path2D("M-14-206L-11-233C-46-247-16-259 0-257C16-259 46-247 11-233L14-206Z");
  fill(c, knob, gold);
  line(c, knob, bronze, 2);
  for (let i = -5; i <= 5; i++) {
    line(c, `M${i * 3.1}-252q${i * 2.3} 7 0 15`, bronze, 1.6);
  }
  line(c, "M-18-231H18M-17-220H17", bronze, 5);
  line(c, "M-17-232H17M-16-221H16", honey, 2.3);
  line(c, "M-5-228V-217", honey, 3);
}

function lid(c: Pen) {
  stain(c, oval(0, 0, 213), ochre, gold, bronze, 212);
  rings(c, [[213, bronze, 3], [209, honey, 2], [203, bronze, 2], [192, honey, 2]]);
  stain(c, oval(0, 0, 188), mix(bronze, steel, .5), ochre, C.ink, 188);
  rings(c, [[188, bronze, 4], [175, ochre, 2], [167, wash(honey, .54), 1]]);
  // An engine-turned pattern in the inside of the cover.
  for (let i = 0; i < 54; i++) {
    c.rotate(tau / 54);
    line(c, oval(0, -87, 19, 77, .18), wash(honey, .21), .78);
    line(c, "M0-199v4M-2-183l4 5", wash(honey, .73), 1.2);
  }
  dot(c, 0, 0, 34, bronze);
  rings(c, [[34, ochre, 2], [29, gold, .86]]);
}

// Teeth have one common pitch. Cut the gaps between spokes right
// through the paint, so the same bridges can be seen behind either wheel.
function wheel(n: number, silvered: boolean) {
  const r = n * 1.5, d = r + 6;
  return cached(`wheel-${n}-${silvered}`, () => plate(2 * d, 2 * d, c => {
    c.translate(d, d);
    const rim = new Path2D();
    for (let i = 0; i < n; i++) {
      for (const [offset, h] of [[-.32, -2.8], [-.15, 2.4], [.15, 2.4], [.32, -2.8]]) {
        const a = (i + offset) * tau / n;
        rim.lineTo((r + h) * cos(a), (r + h) * sin(a));
      }
    }
    rim.closePath();
    const spokes = silvered ? 4 : 5;
    // The outer rim runs clockwise. Reverse the windows for nonzero fill.
    for (let i = 0; i < spokes; i++) {
      const a = i * tau / spokes, b = a + tau / spokes;
      rim.moveTo(10 * cos(a + .32), 10 * sin(a + .32));
      rim.arc(0, 0, 10, a + .32, b - .32);
      rim.arc(0, 0, r - 9, b - 2.6 / r, a + 2.6 / r, true);
      rim.closePath();
    }
    const metal = silvered ? silver : honey;
    stain(c, rim, silvered ? silver : gold, silvered ? C.card : honey, silvered ? C.machine : ochre, r);
    line(c, rim, C.ink, 1.45);
    rings(c, [[r - 4, bronze, .9], [r - 6.1, metal, 1.4]]);
  }));
}

function pin(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, bronze);
  dot(c, x, y, r - 1.4, silver);
  line(c, `M${x - r * .48} ${y + r * .38}l${r * .96} ${-r * .76}`, midnight, 2.1);
}

function train(c: Pen, step: number) {
  // A tooth on one wheel faces a space on its neighbour. The signed
  // distance to that contact, in teeth, must be opposite on the two rims.
  let x = -12, y = 82, turn = step * tau / 60;
  const draw = (n: number, silvered: boolean) => {
    const d = n * 1.5 + 6;
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.drawImage(wheel(n, silvered), -d, -d, d * 2, d * 2);
    c.restore();
  };
  const mesh = (a: number, n: number, next: number) => {
    x += 1.5 * (n + next) * cos(a);
    y += 1.5 * (n + next) * sin(a);
    turn = a + PI + (PI - n * (turn - a)) / next;
  };
  pin(c, x, y, 8);
  mesh(PI + .34, 36, 22);
  draw(22, true);
  pin(c, x, y, 7);
  mesh(-1.3, 22, 16);
  draw(16, false);
  pin(c, x, y, 6);
}

function balance(c: Pen, seconds: number) {
  c.save();
  c.translate(86, 22);
  const swing = 1.14 * sin(seconds * tau);
  const spring = new Path2D();
  for (let i = 0; i <= 320; i++) {
    const k = i / 320, r = 7 + k * 35, a = k * tau * 5 + (1 - k) * swing;
    spring.lineTo(r * cos(a), r * sin(a));
  }
  line(c, spring, C.ink, 3.4);
  line(c, spring, silver, 1.58);
  // The outer stud stays fixed while the inner end follows the spindle.
  dot(c, 42, 0, 2.8, bronze);
  dot(c, 42, 0, 1.7, honey);
  c.rotate(swing - .32);
  rings(c, [[49, bronze, 10], [49, gold, 6.8], [51, honey, 1.35]]);
  line(c, "M0-47V47", bronze, 11);
  line(c, "M0-49V49", honey, 7);
  for (let i = 0; i < 8; i++) {
    c.rotate(tau / 8);
    dot(c, 0, -49, 3, bronze);
    dot(c, 0, -49, 1.45, silver);
  }
  dot(c, 0, 0, 11, bronze);
  dot(c, 0, 0, 9, honey);
  dot(c, 0, 0, 6, ruby);
  c.restore();
}

function hands(c: Pen, seconds: number) {
  const time = 10 * 3600 + 9 * 60 + 56 + seconds;
  for (const [length, period, w] of [[111, 43200, 7], [141, 3600, 5]]) {
    c.save();
    c.rotate(tau * time / period);
    const hand = new Path2D(`M0 ${-length}Q${-w * 3} ${42 - length} ${-w} ${57 - length}L${-w * .66} 0H${w * .66}L${w} ${57 - length}Q${w * 3} ${42 - length} 0 ${-length}Z`);
    line(c, hand, C.paper, 5);
    fill(c, hand, midnight);
    line(c, hand, C.ink);
    dot(c, 0, 36 - length, w * .74, C.paper);
    c.restore();
  }
  c.save();
  c.rotate(tau * time / 60);
  const hand = "M0-177L2.5-144L3.7 15H-3.7L-2.5-144Z";
  line(c, hand, C.paper, 3.8);
  fill(c, hand, C.selfish);
  line(c, oval(0, 18, 4.8), C.selfish, 3.4);
  dot(c, 0, 0, 13, bronze);
  dot(c, 0, 0, 10, gold);
  pin(c, 0, 0, 7);
  c.restore();
}
