// Water thrown against the shoulders of the jar. Draw the two edges of the
// meniscus separately. Light catches the far edge, then breaks on the near one.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, lerp, wash } from "../kit";
import { deep, ice, jade, white } from "./jar-glass";
import { night } from "../thumbnail-kit";

const pool = () => cached("pool", () => plate(213, 223, c => {
  c.scale(.5, .5);
  c.translate(213, 200);
  c.fillStyle = "#0c4d72";
  c.fillRect(-213, -200, 426, 446);
  bloom(c, -23, -104, 175, 94, jade, .75, 9);
  bloom(c, -67, -9, 214, 102, deep, .87, 13);
  bloom(c, -131, 141, 78, 111, C.membrane, .62, 5);
  bloom(c, 37, 106, 160, 123, night, .59, 18);
  bloom(c, 99, 143, 154, 111, jade, .32, 11);
  grain(c, new Path2D("M-213 -200H213V246H-213Z"), .2);
}));

export const smooth = (t: number, a: number, b: number) => {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};

// A short downstroke, long rebound, then a second pair and two diminishing
// throws. The water carries on after the hand and glass have changed direction.
const strokes = [[0, 0], [.228, -.163], [.54, .187], [.792, -.215], [1.105, .164], [1.396, -.098], [1.697, .046], [1.89, 0]];
export function swing(age: number) {
  const i = strokes.findIndex(([at]) => at > age);
  if (i < 1) return 0;
  const [a, x] = strokes[i - 1], [b, y] = strokes[i];
  return lerp(x, y, .5 - .5 * Math.cos(Math.PI * (age - a) / (b - a)));
}

export function shake(t: number, start: number, look: number, tilt: number) {
  const age = (t - start) * 1.89 / clamp(look - start, 1.65, 2.1);
  const angle = swing(age), slip = 1.16 * swing(age - .029) - angle;
  const press = strokes.reduce((p, [at, a]) => p + Math.abs(a) * 5 * Math.exp(-(((age - at - .018) / .083) ** 2)), 0);
  const force = smooth(age, 0, .31) * Math.exp(-1.89 * Math.max(0, age - 1.18));
  const surge = swing(age - .098);
  const wave = 11 * age - 1.99;
  const slope = -Math.tan(tilt) - 2.35 * surge + .004 * Math.sin(3.1 * t);
  const height = (x: number) => {
    const chop = Math.sin(.043 * x + wave) + .62 * Math.cos(.062 * x - 1.2 * wave) + .23 * Math.sin(.113 * x - wave);
    const swell = Math.cos(x * .018 - t * 3.8);
    return -102 + x * slope + .94 * swell + force * (17 * chop + 26 * Math.cos(.016 * x + wave * .74));
  };
  return { age, angle, slip, press, force, surge, height };
}

export type Motion = ReturnType<typeof shake>;

export function slosh(c: Pen, t: number, motion: Motion) {
  const { age, force, height } = motion;
  const back = new Path2D(), front = new Path2D(), foam = new Path2D();
  for (let x = -214; x <= 214; x += 2) {
    const y = height(x), d = 1 - (x / 214) ** 2;
    back.lineTo(x, y);
    front.lineTo(x, y + d * (28 + 12 * force * Math.sin(x * .085 - 11 * age)));
    foam.lineTo(x, y + 3 + (1 + 7 * force) * Math.sin(x * .081 + age * 12 * force));
  }
  const water = new Path2D(back);
  water.lineTo(214, 240);
  water.lineTo(-214, 240);
  c.save();
  c.clip(water);
  c.drawImage(pool(), -213, -200, 426, 446);
  line(c, back, wash(jade, .35), 62);
  line(c, back, wash(ice, .44), 23);
  line(c, front, wash(jade, .26), 9);
  line(c, foam, wash(white, .56), 1.8);
  c.restore();
  line(c, back, ice, 3.3);
  line(c, front, wash(ice, .87), 2.5);
  if (force < .001) return;
  c.save();
  c.globalAlpha *= smooth(force, 0, .4);
  // A crest breaking off the high side of the sheet.
  const rand = brushRandom(74);
  for (let i = 0; i < 12; i++) {
    const x = -164 + i * 29 + 12 * Math.sin(age * 9 + i);
    const h = (1.3 + Math.sin(age * 15 + i)) * (2 + force * 15);
    const dx = 13 * Math.cos(9 * age + i), y = height(x);
    c.save();
    c.translate(x, y + 5);
    c.globalAlpha *= smooth(h, 6, 15);
    fill(c, `M-12 0 Q-2 -2 ${dx} ${-h} Q${dx + 4} ${-h * 1.3} ${dx + 8} ${-h * .8} Q${dx + 1} ${-h} 4 2Z`, wash(ice, .81));
    dot(c, dx + 5, -h * 1.3 - 2, 1 + force * 2.5 * rand(), white);
    c.restore();
  }
  for (let i = 0; i < 212; i++) {
    const x = (rand() - .5) * 390 + 14 * Math.sin(t * 4 + i);
    const y = height(x) + (rand() - .33) * (18 + 94 * force) + 12 * Math.cos(t * 6 + i);
    const r = (.5 + 4.2 * rand() ** 4) * (.62 + force);
    dot(c, x, y, r, wash(ice, .31));
    dot(c, x - r * .23, y - r * .43, r * .51, wash(white, .89));
  }
  c.restore();
}

const air = () => cached("air", () => plate(132, 132, c => {
  c.translate(66, 66);
  dot(c, 0, 0, 61, wash(ice, .09));
  const edge = new Path2D();
  edge.arc(0, 0, 61, 0, Math.PI * 2);
  line(c, edge, wash(jade, .58), 2);
  c.clip(edge);
  bloom(c, -34, -47, 40, 29, ice, .38, 3);
  bloom(c, 17, -6, 58, 43, deep, .64, 4);
  bloom(c, 35, 45, 32, 25, jade, .68, 14);
  fill(c, "M-59 3Q-55 -54 -4 -58Q-43 -50 -59 3M0 60Q53 50 60 2Q60 51 0 60", ice);
  fill(c, "M-45 -19Q-32 -49 -9 -45L-24 -37L-23 -34L-34 -31ZM-43 -14L-36 -24L-41 -10Z", white);
  line(c, "M-22 53Q9 66 39 38M-55 -8Q-53 -17 -47 -23", wash(white, .88), 1.5);
  grain(c, edge, .13);
}));

export function spray(c: Pen, t: number, motion: Motion, z: number) {
  const { age, force, height } = motion, rand = brushRandom(47), airBubble = air();
  const bubble = (x: number, y: number, r: number, alpha: number) => {
    const reach = 670 * 2 ** -z + r;
    if (Math.abs(x) > reach || Math.abs(y) > reach) return;
    faded(c, alpha, () => c.drawImage(airBubble, x - r, y - r, 2 * r, 2 * r));
  };
  for (let i = 0; i < 183; i++) {
    const a = rand() * 6.28 + (1 - Math.exp(-Math.max(0, age) * 1.7)) * (2 + 4 * rand());
    const d = Math.sqrt(rand()), r = .8 + 9 * rand() ** 5;
    const x = d * Math.cos(a) * 187 + 9 * Math.sin(t * 3 + i);
    const y = 49 + d * Math.sin(a) * 136 + 27 * force * Math.cos(11 * age + d) - (5 + r * 1.1) * t;
    const alpha = i < 35 ? .82 : .92 * smooth(age, 0, .38);
    bubble(x, y, r, alpha * smooth(y, height(x) - 8, height(x) + 14) * (1 - smooth(z, 2.3, 4.6)));
  }
  // Air from the last stroke goes right past the eye as the scale changes.
  for (const [x, y, r] of [[-32, -3, 19], [24, 10, 10], [-9, 14, 7.5], [8, -8, 4.7], [5, 4, 2], [-6, -3, 2.4]]) {
    const near = 1 + .09 * z * z;
    bubble(x * near, (y + 6 * (5 - z)) * near, r * near, .92 * smooth(age, .58, 1.22) * (1 - smooth(z, 5.3, 6)));
  }
}
