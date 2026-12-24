// The animal seen from below, with the colours of its back showing through.
// Head, barbels, taper and pigment fields after Andrew Deacon's Xenopus laevis
// (iNaturalist observation 87413841, CC0), at an earlier, limbless stage.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, faded, ground, mix, wash } from "../kit";

const olive = mix(C.ok, C.energy, .43), sepia = mix(C.ink, C.energy, .26);
const reed = mix(C.ink, C.ok, .4), shoal = mix(C.reporterA, C.ok, .42);
const ivory = mix(C.energy, C.paper, .74);

const head = () => cached("xenopus", () => plate(326, 220, c => {
  c.translate(10, 110);
  const body = new Path2D("M0 0Q0 -24 14 -49Q40 -76 73 -84C95 -94 194 -88 221 -80Q245 -79 264 -58Q286 -43 308 -36Q264 0 308 36Q276 44 257 65Q239 88 206 89Q134 94 73 89Q39 85 14 51Q0 27 0 0Z");
  c.save();
  c.clip(body);
  fill(c, body, wash(ivory, .72));
  bloom(c, 192, 0, 156, 74, olive, .65, 96);
  bloom(c, 261, 6, 130, 54, sepia, .79, 40);
  bloom(c, 66, -57, 106, 36, C.energy, .46, 27);
  bloom(c, 130, 77, 130, 32, C.proton, .31, 2);
  bloom(c, 46, -14, 76, 51, C.paper, .7, 9);
  fill(c, "M16 -6Q60 0 92 -14T184 -29Q233 -31 308 -34V35Q230 33 148 22Q106 21 75 9Z", wash(sepia, .4));
  const rand = brushRandom(942);
  for (let i = 0; i < 3100; i++) {
    const x = 309 * rand(), y = 186 * (rand() - .5), spot = rand() ** 4;
    dot(c, x, y, .28 + 1.23 * spot, wash(i % 5 ? sepia : C.paper, .12 + .71 * rand()));
    if (spot > .86) line(c, `M${x - 2} ${y - 2}l2 2 -3 2m3 -2l3 1`, wash(sepia, .44), .7);
  }
  for (const d of [-1, 1]) {
    c.save();
    c.scale(1, d);
    const gill = "M47 19Q79 57 135 36Q165 20 186 85Q132 98 93 87Q47 83 47 19";
    fill(c, gill, wash(C.proton, .13));
    line(c, "M65 30Q96 50 120 42Q151 28 184 80M117 43Q135 52 143 70M160 55L158 76", wash(C.selfish, .63), 1.35);
    for (let i = 0; i < 10; i++) line(c, `M${87 + 4 * i} 44q-5 ${17 + 9 * rand()} 1 36`, wash(sepia, .38), .8);
    line(c, "M70 79Q76 61 91 41M19 45Q28 42 38 43", sepia, 1.4);
    dot(c, 20, 9, 5.3, wash(C.ink, .67));
    c.restore();
  }
  // A spiral of gut, pale on the side towards the light.
  bloom(c, 207, 1, 93, 76, ivory, .85, 19);
  fill(c, "M5 -4Q32 -2 72 -9L73 7Q35 1 5 4", wash(olive, .55));
  line(c, "M6 0Q42 -1 70 0", wash(sepia, .67), 2.8);
  const coil = "M60 0C108 -4 137 -60 211 -61C302 -63 303 63 209 64C116 65 98 -37 193 -43C276 -48 286 47 206 46C127 46 132 -25 198 -25C252 -26 260 29 205 28C156 28 158 -9 203 -7Q226 -7 220 11Q213 16 194 10";
  c.save();
  c.translate(13, 0);
  c.scale(.91, .91);
  line(c, coil, sepia, 17.6);
  line(c, coil, mix(C.proton, C.energy, .37), 14.5);
  line(c, coil, wash(ivory, .76), 8);
  line(c, coil, wash(C.ink, .23), 3.2);
  c.translate(0, -3);
  line(c, coil, wash(C.paper, .67), 2.3);
  c.restore();
  for (let j = 0; j < 9; j++) {
    const x = 260 + j * 4, w = 33 - j * 2;
    line(c, `M${x} ${-w}q8 ${w} 0 ${2 * w}`, wash(sepia, .24), .76);
  }
  grain(c, body, .53);
  c.restore();
  line(c, "M307 -36Q286 -43 264 -58Q245 -79 221 -80C194 -88 95 -94 73 -84Q40 -76 14 -49Q0 -24 0 0Q0 27 14 51Q39 85 73 89Q134 94 206 89Q239 88 257 65Q276 44 308 36", sepia, 1.85);
  for (const d of [-1, 1]) {
    c.save();
    c.translate(72, 81 * d);
    c.scale(1, d * .84);
    dot(c, 0, 0, 16, sepia);
    dot(c, 0, 0, 14.3, C.energy);
    for (let j = 0; j < 45; j++) {
      c.rotate(Math.PI * 2 / 45);
      line(c, `M0 9V${11.5 + 3.1 * rand()}`, wash(C.ink, rand()), 1);
    }
    dot(c, -2, 2, 10.8, C.ink);
    c.restore();
  }
  line(c, "M2 -20Q-2 0 2 20M5 -13Q2 0 5 14", sepia, 2.1);
}));

// A travelling wave of curvature. Integrating the tangent keeps the tail's
// length and its segment spacing constant through the turn.
function tail(c: Pen, t: number, small: boolean) {
  let x = 278, y = 0;
  const n = small ? 36 : 100;
  const vertebrae = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const a = u * (.69 * Math.sin(6 * u - 4.7 * t) + .29 * Math.sin(3 * u - t)) + .18 * Math.sin(5 * u);
    const dx = Math.cos(a), dy = Math.sin(a);
    if (i) { x += 614 * dx / n; y += 614 * dy / n; }
    const w = (1 - u) ** .77;
    return { x, y, dx, dy, w, fin: w * (43 + 58 * Math.sin(Math.PI * u)) };
  });
  const band = (r: number, fin = false) => {
    const p = new Path2D();
    for (let j = 0; j <= n * 2; j++) {
      const v = vertebrae[j <= n ? j : n * 2 - j];
      const d = (j <= n ? -1 : 1) * r * (fin ? v.fin : v.w);
      p.lineTo(v.x - d * v.dy, v.y + d * v.dx);
    }
    p.closePath();
    return p;
  };
  const veil = band(1, true), muscle = band(38);
  fill(c, veil, wash(ivory, .32));
  line(c, veil, wash(sepia, .74), 1.4);
  fill(c, band(.91, true), wash(olive, .16));
  fill(c, muscle, mix(olive, sepia, .39));
  line(c, muscle, sepia, 1.75);
  fill(c, band(25), wash(sepia, .41));
  fill(c, band(7), wash(C.ink, .66));
  line(c, band(2), wash(ivory, .66), 1.35);
  if (small) return;
  const rand = brushRandom(40);
  for (let i = 1; i < n - 2; i++) {
    const { x, y, dx, dy, w, fin } = vertebrae[i];
    c.save();
    c.transform(dx, dy, -dy, dx, x, y);
    if (i % 2) {
      line(c, `M0 ${-36 * w}l${-10 * w} ${36 * w}L0 ${36 * w}`, wash(ivory, .57), 1.25);
      line(c, `M2 ${-36 * w}l${-10 * w} ${36 * w}L2 ${36 * w}`, wash(C.ink, .57), .86);
    }
    for (const d of [-1, 1]) {
      line(c, `M0 ${d * w * 38}q5 ${d * (fin - 38 * w) / 2} 12 ${d * (fin - 38 * w) * (.68 + .28 * rand())}`, wash(sepia, .3), .66);
      for (let j = 0; j < 6; j++) dot(c, 7 * rand(), d * rand() * w * 43, .3 + rand(), wash(C.ink, .42));
    }
    c.restore();
  }
}

/** Nose at (0, 0), gut at (204, 0), looking left, about 890 units long. */
export function tadpole(c: Pen, t: number, small = false) {
  tail(c, t, small);
  c.drawImage(head(), -10, -110, 326, 220);
  for (const d of [-1, 1]) {
    const sway = 17 * Math.sin(t * 3 + d);
    const feeler = `M13 ${d * 49}C-45 ${d * 70} ${100 + sway} ${d * 174} 218 ${d * (181 + sway)}`;
    line(c, feeler, wash(ivory, .7), 3);
    line(c, feeler, sepia, 1.1);
  }
}

function leaves(c: Pen, x: number, base: number, height: number, bend: number, ink: string, seed: number) {
  const rand = brushRandom(seed);
  c.save();
  c.translate(x, base);
  const stem = new Path2D();
  for (let i = 0; i < 27; i++) {
    const k = i / 26, u = bend * k * k, v = -height * k;
    stem.lineTo(u, v);
    for (const side of [-1, 1]) {
      c.save();
      c.translate(u, v);
      c.rotate(Math.atan(2 * k * bend / height) + side * (.51 + rand() * 1.1));
      const len = (1.35 - k) * (33 + rand() * 41), w = 7 + rand() * 17;
      const leaf = new Path2D(`M0 1Q${w} ${-len * .45} 0 ${-len}Q${-w} ${-len * .6} 0 1`);
      fill(c, leaf, ink);
      line(c, `M0 0Q-2 ${-len * .6} 0 ${-len}`, wash(ivory, .33), 1.2);
      grain(c, leaf, .45);
      c.restore();
    }
  }
  line(c, stem, ink, 4);
  c.restore();
}

const pool = (deep: boolean) => cached("pool" + deep, () => plate(960, 540, c => {
  c.drawImage(ground(deep ? "night" : "water"), 0, 0, 960, 540);
  const rand = brushRandom(239);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 960, y = rand() * 620 - 80;
    bloom(c, x, y, 60 + rand() * 177, 20 + rand() * 102, deep ? (y < 225 ? shoal : reed) : shoal, deep ? .24 : .061, i + 5);
  }
  for (let i = 0; i < 44; i++) {
    const x = rand() * 1050;
    fill(c, `M${x} -10l${16 + rand() * 123} 0 -320 ${150 + rand() * 250}Z`, wash(C.paper, .022 + rand() * .056));
  }
  faded(c, .22, () => {
    leaves(c, 878, 553, 388, -74, reed, 66);
    leaves(c, 615, 607, 179, 78, reed, 35);
    leaves(c, 184, 563, 237, -97, reed, 67);
  });
  grain(c, new Path2D("M0 0H960V540H0Z"), .24);
  leaves(c, 30, 581, 317, 55, deep ? C.ink : reed, 58);
  leaves(c, 754, 605, 252, 203, deep ? C.ink : reed, 74);
  leaves(c, 1045, 600, 370, -132, reed, 76);
}));

export function pond(c: Pen, t: number, deep = false) {
  c.drawImage(pool(deep), 0, 0, 960, 540);
  for (let i = 0; i < 97; i++) {
    const x = (i * 237 + 8 * t) % 990 - 15, y = (i * 1237 + 3 * t + 5 * Math.sin(i * t * .013)) % 560 - 10;
    dot(c, x, y, .7 + (i % 7) * .32, wash(C.paper, .44));
  }
}
