// A section through the film. There is one place for each of the wandering
// molecules, including the extra ones needed on the outside of a tight curve.
import { makeWorld, step } from "../../sims/assembly-model";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, faded, lerp, mix, simulation, wash } from "../kit";
import { sun } from "../thumbnail-kit";
import { chance } from "./swarm-art";
import { deep, ice, jade, white } from "./jar-glass";
import { company, depths, inside, light, pulse } from "./jar-light";
import { smooth, type Motion } from "./jar-water";

const turn = Math.PI * 2, R = 174, half = 34;
const outside = 61, insideCount = 42, count = outside + insideCount;
interface Clock { crash: number; curl: number; wall: number; stop: number }

const head = (shade: number) => cached("blue-" + shade, () => plate(36, 36, c => {
  c.scale(.5, .5);
  const k = shade / 9;
  dot(c, 36, 36, 35, mix(deep, C.membrane, k));
  const rim = new Path2D();
  rim.arc(36, 36, 32, 0, turn);
  fill(c, rim, mix(C.membrane, jade, k));
  c.save();
  c.clip(rim);
  dot(c, 33, 30, 26, mix("#1599c6", ice, k));
  bloom(c, 46, 55, 18, 13, C.membrane, .5, 29);
  bloom(c, 14, 15, 22, 16, ice, .51, 3);
  grain(c, rim, .37);
  c.restore();
  fill(c, "M6 28Q17 1 46 10Q23 10 6 28", wash(white, .45 + .5 * k));
  line(c, "M41 65Q55 63 62 51", wash(ice, .77), 1.8);
}));

function lipid(c: Pen, x: number, y: number, a: number, r: number, length: number, lit: number, wave: number, packed = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const tails = new Path2D(), bend = r * wave * lerp(.99, .25, packed);
  for (const side of [-1, 1]) {
    const h = r * side * (.54 - .075 * packed);
    tails.moveTo(0, h);
    tails.bezierCurveTo(length * .55, h - bend, length * .66, h + bend * 1.6, length, h * (1.42 - .43 * packed));
  }
  line(c, tails, "#623117", .76 * r);
  line(c, tails, mix("#bc6121", "#ffce35", lit), .59 * r);
  line(c, tails, wash("#fff7ae", .22 + lit * .75), .25 * r);
  c.restore();
  c.drawImage(head(Math.round(9 * lit)), x - r, y - r, r * 2, r * 2);
}

// In the wide shot some members of the very same two rows are much nearer
// the glass. Each head has its own depth as well as its place in the current.
const wide = 2.49 / 8;
// First position and orientation of the chains nearest the glass, and their magnification.
const near: Record<number, [number, number, number, number]> = {
  2: [-136, 82, 1.36, 3.7], 6: [-126, -29, -1.14, 4.2],
  19: [-83, 49, -.9, 3.65], 30: [-18, 12, -.89, 4.55],
  39: [52, 45, -1.85, 3.52], 49: [130, 16, 2.87, 3.85],
  64: [-81, -74, .66, 3.12], 86: [47, -44, .4, 3.32], 100: [141, -50, .97, 2.35],
};
const depth = Array.from({ length: count }, (_, i) => near[i]?.[3] ?? .48 + 1.29 * chance(i + 73) ** 3);
const order = depth.map((_, i) => i).sort((a, b) => depth[a] - depth[b]);

const row = (i: number) => i < outside ? 1 : -1;
const place = (i: number) => (i < outside ? (i + .5) / outside : (i - outside + .5) / insideCount) - .5;
const side = 20, width = 88, height = 52;
const delta = (x: number, span: number) => x - span * Math.round(x / span);

// Before capture, use the course's four-bead chains, with the two tails
// painted side by side along the axis of each chain. Start each near the
// part of the water where it will join a growing patch.
const loose = simulation(0, 60, 117, rand => {
  const w = makeWorld("lipid", count, width, height, .73, rand);
  const x = new Float64Array(count), y = x.slice(), a = x.slice();
  for (let i = 0; i < count; i++) {
    x[i] = turn * R * place(i) * .83 + (rand() - .5) * 147;
    y[i] = row(i) * (27 + rand() * 207) + (rand() - .5) * 104;
    a[i] = -row(i) * Math.PI / 2 + (rand() - .5) * 5.2;
    if (near[i]) {
      const [u, v, dir] = near[i];
      x[i] = u / wide;
      y[i] = v / wide - 28;
      a[i] = dir;
    }
    for (let j = 0; j < 4; j++) {
      w.x[4 * i + j] = width / 2 + x[i] / side + Math.cos(a[i]) * j;
      w.y[4 * i + j] = height / 2 + y[i] / side + Math.sin(a[i]) * j;
    }
  }
  return { w, x, y, a, px: x.slice(), py: y.slice(), pa: a.slice() };
}, ({ w, x, y, a, px, py, pa }, tick, rand) => {
  px.set(x);
  py.set(y);
  pa.set(a);
  w.stickiness = .19 + .82 * smooth(tick, 50, 100);
  step(w, 5, rand);
  for (let i = 0; i < count; i++) {
    const h = 4 * i;
    x[i] += .63 * side * delta(w.x[h] - width / 2 - x[i] / side, width);
    y[i] += .63 * side * delta(w.y[h] - height / 2 - y[i] / side, height);
    const dir = Math.atan2(delta(w.y[h + 3] - w.y[h], height), delta(w.x[h + 3] - w.x[h], width));
    a[i] += .62 * delta(dir - a[i], turn);
  }
});

export function assembly(c: Pen, t: number, k: Clock, motion: Motion, z: number, enter: number) {
  const back = smooth(t, k.wall, k.stop - .19), shut = k.wall - .62;
  const reveal = smooth(t, k.crash - .34, k.curl + .68);
  // The glass travels past faster than the lipids. Stay on the same 103
  // molecules through both changes of scale, from the jar to the patch.
  const scale = 2 ** ((z - 6) / 2) * lerp(2.49, .91, reveal) * lerp(1, 1.1, smooth(t, k.curl + .78, shut)) * lerp(1, .56, back);
  c.scale(scale * 2 ** -z, scale * 2 ** -z);
  faded(c, enter, () => depths(c, t, scale, z, back));
  if (back > 0) {
    c.save();
    c.scale(1 / scale, 1 / scale);
    company(c, t, back);
    c.restore();
  }
  const bend = smooth(t, k.curl - .42, shut);
  const grow = (t - k.crash) / (k.curl + .71 - k.crash);
  const swing = -.17 + .054 * Math.sin(2.68 * t) + .095 * Math.sin(1.5 * t) * (1 - bend);
  const floating = smooth(z, 1.7, 5.7);
  c.translate(11 * Math.sin(1.8 * t) - 31 * back, 8 * Math.cos(1.7 * t) - back * (176 - 12 * Math.sin(.95 * t)));
  c.rotate(swing * floating);
  const after = t - shut;
  const rebound = 1 + (after > 0 ? .069 * Math.sin(after * 11) * Math.exp(-3.2 * after) : 0);
  c.scale(rebound, 1 / rebound);
  wall(c, t, bend, grow, after, k.crash, motion, z);
}

// The ends of a patch are measured along the finished wall. The middle
// pairs meet first, each little raft drifting and tipping independently.
const patches = [
  // Left and right, first contact, sideways drift, lift, turn.
  [-.50, -.31, .55, -34, -11, .33],
  [-.31, -.17, .31, -9, 51, -.16],
  [-.17, -.05, .07, -17, -40, .38],
  [-.05, .079, -.03, 1, 43, -.34],
  [.079, .22, .15, 21, -39, .22],
  [.22, .354, .35, 48, 24, -.27],
  [.354, .50, .49, 11, 7, .48],
];

function wall(c: Pen, t: number, bend: number, grow: number, after: number, crash: number, motion: Motion, z: number) {
  const curvature = Math.max(.0001, bend), radius = R / curvature;
  const sweep = curvature * turn;
  const base = radius * (1 - Math.cos(sweep * clamp(grow) * .5)) * .5;
  // s runs from one free lip (-.5), round the belly (0), to the other lip (.5).
  // Preserve arc length while bending. At closure the two ends of every wave meet.
  const at = (s: number, h = 0) => {
    const u = sweep * s, a = turn * s;
    const ripple = (1 - .84 * bend) * (12 * Math.sin(3 * a + 6 * t) + 4 * Math.cos(5 * a - 5.7 * t));
    const d = h + ripple + 2.5 * Math.cos(2 * a - 4 * t);
    return { x: (radius + d) * Math.sin(u), y: base - 2 * radius * Math.sin(u / 2) ** 2 + d * Math.cos(u), u };
  };
  if (after > 0) {
    const pond = new Path2D();
    for (let j = -70; j <= 70; j++) {
      const p = at(j / 140, -half);
      pond.lineTo(p.x, p.y);
    }
    const gleam = smooth(after, 0, .96);
    light(c, 0, 0, R * 1.99, jade, gleam * .6);
    c.save();
    c.clip(pond);
    inside(c, R - half + 8, after);
    c.restore();
  }
  const rafts = patches.map(([left, right, first, dx, dy, turn]) => {
    const centre = (left + right) / 2, width = (right - left) / 2;
    const origin = at(centre), age = grow - first;
    const apart = 1 - smooth(age, .27, .6);
    const angle = apart * (turn + .13 * Math.sin(t * 8 + dy));
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const point = (f: number, h = 0) => {
      const p = at(f, h);
      const x = p.x - origin.x, y = p.y - origin.y;
      return {
        x: origin.x + dx * apart + x * cos - y * sin,
        y: origin.y + dy * apart + x * sin + y * cos,
        u: p.u - angle,
      };
    };
    return { right, centre, width, age, point };
  });

  const free = grow < 1.18 ? loose(t - crash + 1.77) : null;
  const { age, surge, force, height } = motion;
  const spin = Math.PI * 2 * smooth(age, 0, 2.12);
  const far = 1 - smooth(z, .25, 5.93);
  const molecules = order.map(i => {
    const f = place(i), face = row(i), j = chance(i + 167);
    const patch = rafts.find(p => f <= p.right)!;
    const since = patch.age - .17 * Math.abs(f - patch.centre) / patch.width - .086 * j;
    const join = smooth(since, -.19, .16);
    const ripple = Math.sin(9 * t + i * 1.63), settle = 1 - smooth(since, .1, .56);
    const p = patch.point(f + settle * .007 * Math.sin(2.4 * i), face * (half + (1.1 + 9 * settle) * ripple));
    let { x, y } = p, a = -face * Math.PI / 2 - p.u + .32 * settle * Math.sin(i * 5 + t * 6);
    // A few arrive head first, roll over and fall into place tail first.
    if (i % 13 === 8) {
      const wrong = 1 - smooth(since, .03, .31), turn = wrong * Math.PI * face;
      x += (18 - 64 * wrong) * Math.cos(a) - 18 * Math.cos(a + turn);
      y += (18 - 64 * wrong) * Math.sin(a) - 18 * Math.sin(a + turn);
      a += turn;
    }
    if (free && join < 1) {
      const { s, part } = free;
      x = lerp(lerp(s.px[i], s.x[i], part), x, join);
      y = lerp(lerp(s.py[i], s.y[i], part), y, join);
      a = lerp(lerp(s.pa[i], s.a[i], part), a, join);
    }
    const lit = clamp(.8 + .16 * Math.cos(7 * i) - .18 * Math.sin(p.u) - .17 * Math.cos(p.u));
    const size = depth[i] ** (1 - z / 6);
    const r = lerp(10.6 * size, .53 * turn * (R + face * half * bend) / (face > 0 ? outside : insideCount), join);
    const length = lerp(39 * size, half + ripple, join);
    if (far > 0) {
      const phase = spin * (1 + .18 * Math.sin(i)) + .059 * Math.sin(1.36 * t + i) + force * .16 * Math.cos(4 * t + i);
      const u = x * Math.cos(phase) - 1.52 * y * Math.sin(phase);
      const v = y * Math.cos(phase) + .653 * x * Math.sin(phase);
      x = lerp(x, u + 22 * Math.sin(t * 1.38 + i) + 183 * surge, far);
      y = lerp(y, v + 28 + 24 * Math.sin(1.85 * t + 3 * i) + force * 71 * Math.sin(11 * age + j), far);
      a += far * (.37 * Math.sin(2 * t + i) + force * (i % 2 ? 1 : -1) * 2.8);
      const edge = r + Math.max(height(x * wide), height((x + length * Math.cos(a)) * wide) - wide * length * Math.sin(a)) / wide;
      y = lerp(y, .5 * (edge + y + Math.hypot(35, y - edge)), far);
    }
    const alpha = lerp(1, clamp(.04 + .34 * depth[i]), far);
    // Pool the oil around each pair of tails. A short patch ends at its
    // last molecule and follows every ragged turn of the joining edge.
    const packed = smooth(since, .09, .33);
    if (packed) {
      const oil = new Path2D();
      oil.moveTo(x + .3 * r * Math.cos(a), y + .3 * r * Math.sin(a));
      oil.lineTo(x + length * Math.cos(a), y + length * Math.sin(a));
      line(c, oil, wash("#a65918", packed), 2.07 * r);
    }
    return { i, x, y, a: a + .037 * ripple, r, length, lit, alpha, join };
  });

  for (const { i, x, y, a, r, length, lit, alpha, join } of molecules) {
    faded(c, alpha, () => lipid(c, x, y, a, r, length, lit, Math.sin(i + 8 * t), join));
  }
  if (after > 0) {
    light(c, -133, -115, 138, ice, .44 * smooth(after, .77, 1.06));
    light(c, 142, 96, 101, sun, .45 * smooth(after, .26, .57));
  }
  if (after > 0 && after < 1.21) {
    const wave = smooth(after, 0, .12) * (1 - smooth(after, .95, 1.21));
    pulse(c, turn * smooth(after, -.12, 1.16), wave);
  }
}

/** Where the closed ring floats on the screen once the camera has drawn back, and how wide the water inside it is. */
export function afloat(t: number) {
  const scale = .91 * 1.1 * .56;
  return {
    x: W / 2 + scale * (11 * Math.sin(1.8 * t) - 31),
    y: H / 2 + scale * (8 * Math.cos(1.7 * t) - 176 + 12 * Math.sin(.95 * t)),
    r: scale * (R - half + 3),
  };
}
