// The two banks, seen from directly above. Leave the open water pale enough
// to see even a single cross while the reeds run off the edge of the frame.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, ease, faded, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const pool = mix(C.membrane, C.ok, .38), rush = mix(C.ok, C.energy, .31);
const dark = mix(pool, C.ink, .56);

function leaf(c: Pen, x: number, y: number, r: number, turn: number, seed: number) {
  c.save();
  c.translate(x, y); c.rotate(turn); c.scale(r / 32, r / 32);
  const pad = new Path2D("M0 3 Q9 20 8 32 C26 38 39 11 32 -9 C28 -26 13 -31 -4 -30 C-25 -30 -38 -12 -33 11 C-30 27 -17 41 -3 32 Q-4 26 0 3Z");
  line(c, pad, wash(dark, .32), 5);
  fill(c, pad, mix(rush, C.paper, .23));
  c.save();
  c.clip(pad);
  bloom(c, 15, 21, 33, 26, C.ok, .63, seed);
  bloom(c, -21, -19, 27, 19, C.energy, .35, seed + 2);
  const veins = new Path2D();
  for (let i = -6; i <= 6; i++) {
    const a = i * .455;
    veins.moveTo(0, 3);
    veins.quadraticCurveTo(11 * sin(a - .23), 3 - 11 * cos(a - .23), 29 * sin(a), 3 - 29 * cos(a));
  }
  line(c, veins, wash(C.paper, .62), .88);
  grain(c, pad, .7);
  c.restore();
  line(c, pad, dark, 1.25);
  c.restore();
}

function reeds(c: Pen, x: number, y: number, size: number, seed: number) {
  const random = brushRandom(seed);
  c.save(); c.translate(x, y); c.scale(size, size);
  for (let i = 0; i < 15; i++) {
    const u = random() * 82 - 36, dx = random() * 225 - 82, h = random() * 156 + 78;
    const bend = dx * .24 - random() * 29, w = 6 + 17 * random();
    const blade = new Path2D(`M${u} 0 Q${u + bend - w} ${-h * .8} ${u + dx} ${-h} Q${u + bend + w} ${-h * .76} ${u + 7} 0 Z`);
    const tint = mix(rush, random() < .5 ? C.energy : dark, .63 * random());
    fill(c, blade, tint);
    line(c, blade, dark, 1);
    line(c, `M${u + 3} 0 Q${u + bend} ${-h * .78} ${u + dx} ${-h}`, wash(C.paper, .6), 1);
    grain(c, blade, .53);
  }
  c.restore();
}

function bank(c: Pen, side: number) {
  const random = brushRandom(351 + side), edge = new Path2D();
  c.translate(280, 268);
  const shore = (a: number) => {
    const r = 1 + .034 * cos(3 * a + side) + .024 * sin(6 * a + side) + .012 * sin(13 * a);
    return [216 * r * cos(a), 190 * r * sin(a)] as const;
  };
  for (let i = 0; i < 360; i++) edge.lineTo(...shore(i * PI / 180));
  edge.closePath();

  for (let i = 0; i < 38; i++) {
    const [x, y] = shore(i * PI / 19);
    bloom(c, x, y, 22 + 27 * random(), 14 + random() * 23, i % 4 ? rush : C.energy, .14, i + 3);
  }
  fill(c, edge, mix(C.water, pool, .2));
  c.save();
  c.clip(edge);
  for (let i = 0; i < 50; i++) {
    const [x, y] = shore(i * PI / 25);
    bloom(c, x, y, 32 + random() * 64, 27 + random() * 51, i % 5 ? pool : dark, .16, i + 78);
  }
  bloom(c, 10, -29, 150, 101, C.card, .47, 49);
  bloom(c, -33, 91, 158, 45, C.membrane, .1, 11);
  for (let i = 0; i < 14; i++) {
    const x = random() * 620 - 230;
    fill(c, `M${x} -220 h${random() * 60} l-300 440 h-5 Z`, wash(C.card, .065));
  }
  for (let i = 0; i < 1200; i++) {
    const [x, y] = shore(random() * 2 * PI), k = 1 - .38 * random() ** 2;
    dot(c, k * x, k * y, random() * 1.6, wash(i % 3 ? C.card : dark, .38));
  }
  for (let i = 0; i < 4; i++) {
    c.scale(.973, .972);
    c.setLineDash([13 + 4 * i, 8, 50, 22 + i * 17]);
    line(c, edge, wash(C.water, .63 - .13 * i), 1.55);
  }
  c.restore();
  grain(c, edge, .48);
  line(c, edge, wash(dark, .72), 1.45);
  for (let i = 0; i < 370; i++) {
    const a = random() * 2 * PI, [x, y] = shore(a), k = 1 + .17 * random() ** 2;
    const r = 1 + 4 * random() ** 3;
    const stone = oval(k * x, k * y, r, r * .67, a * 4);
    fill(c, stone, mix(i % 3 ? rush : C.dead, C.paper, .7 * random()));
    if (r > 3) line(c, stone, wash(C.ink, .52), .8);
  }
  c.scale(side, 1);
  leaf(c, -146, -116, 26, .62, 351);
  leaf(c, -108, -141, 16, -1.7, 42);
  leaf(c, -173, -98, 11, -.56, 57);
  leaf(c, 103, 141, 20, 1.68, 35);
  leaf(c, 129, 124, 12, .13, 18);
}

export function pond(c: Pen, t: number, side: number, wide: number) {
  c.drawImage(cached("bank" + side, () => plate(560, 540, q => bank(q, side))), -280, -268, 560, 540);
  for (let i = 0; i < 12; i++) {
    const a = i * .9 + side, k = (t * .19 + .34 * i) % 1;
    const arc = new Path2D();
    arc.ellipse(cos(a) * 154, sin(a) * 138, 15 + 31 * k, 9 + 20 * k, .22, a - 1, a + .75);
    line(c, arc, wash(C.card, .66 * sin(k * PI)), 1.65);
  }
  // The reeds are close to the eye and leave the frame before the bank.
  faded(c, 1 - ease(wide, 0, .29), () => {
    c.drawImage(cached("reeds" + side, () => plate(760, 224, q => {
      q.translate(380, -54); q.scale(side, 1);
      reeds(q, -256, 326, 1, 318 + side);
      reeds(q, 192, 323, .75, 83 + side);
    })), -380, 54 + 155 * wide, 760, 224);
  });
}

// One tooth spans 30 degrees. A spring-loaded bolt rides the slope
// and drops behind the radial face, blocking any return.
const pitch = PI / 6;
const steel = mix(C.machine, C.ink, .34), brass = mix(C.energy, C.ink, .16);

function wheel(c: Pen) {
  c.translate(128, 128);
  const rim = new Path2D(), cuts = new Path2D();
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j <= 30; j++) {
      const a = (i + j / 30) * pitch, r = 120 - j * .8;
      rim.lineTo(r * cos(a), r * sin(a));
      if (j % 2 || j > 24) continue;
      cuts.moveTo(96 * cos(a), 96 * sin(a));
      cuts.lineTo((r - 4) * cos(a - .037), (r - 4) * sin(a - .037));
    }
  }
  rim.closePath();
  rim.moveTo(77, 0); rim.arc(0, 0, 77, 0, -2 * PI, true);
  fill(c, rim, mix(C.machine, C.paper, .4));
  c.save();
  c.clip(rim);
  bloom(c, 67, -34, 67, 127, steel, .73, 836);
  bloom(c, -75, 45, 98, 150, C.membrane, .35, 836);
  grain(c, rim, .77);
  c.restore();
  line(c, rim, C.ink, 2.1);
  hatch(c, rim, cuts, wash(C.ink, .75));
  line(c, oval(0, 0, 93), steel, 1.2);
  line(c, oval(0, 0, 81), steel, 1.3);
  for (let i = 0; i < 12; i++) {
    c.rotate(pitch);
    const r = i === 7 ? 5.6 : 3.45;
    dot(c, 87, 0, r, C.ink);
    dot(c, 87, 0, r - 1.3, i === 7 ? C.energy : C.paper);
  }
}

export function ratchet(c: Pen, turns: number) {
  const part = turns % 1;
  const angle = Math.min(1, part / .9);
  c.save();
  c.rotate((Math.floor(turns) + angle) * pitch);
  c.drawImage(cached("ratchet", () => plate(256, 256, wheel)), -128, -128, 256, 256);
  c.restore();
  // The face clears the bolt before the spring can push it home.
  const reach = 24 * (angle - ease(part, .9, .1));
  const coil = new Path2D();
  for (let i = 0; i <= 12; i++) {
    coil.lineTo(153 + reach + (48 - reach) * i / 12, -10 + (i % 2 ? 8 : -8));
  }
  line(c, coil, C.ink, 2.2);
  line(c, "M201 -27V7", steel, 5);
  c.save(); c.translate(reach, 0);
  const bolt = "M96 0L108 -20H155V0Z";
  fill(c, bolt, brass); line(c, bolt, C.ink, 2);
  line(c, "M111 -15H151", wash(C.paper, .66), 1.8);
  c.restore();
  const brace = "M129 -29H146V9H129Z";
  fill(c, brace, C.dead); line(c, brace, C.ink, 2);
  for (const y of [-25, 5]) dot(c, 137, y, 2.1, C.ink);
}
