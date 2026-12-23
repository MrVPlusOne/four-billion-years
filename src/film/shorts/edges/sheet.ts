// The hole and the edge of the picture are the two free rims of the same sheet.
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../../sims/illustration";
import { density } from "../../../sims/lib";
import type { Moments } from "../../film";
import { cached, clamp, faded, lerp, mix, wash } from "../../kit";
import { deep, finish, head, ice, row, tails, tau, water, white } from "../art/edge";
import { TH, TW } from "../tall";

const { sin, cos, sqrt, exp, abs, hypot, PI } = Math;
const W = 330, H = W * TH / TW;
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const ramp = (v: number, a: number, b: number) => smooth((v - a) / (b - a));
const bell = (v: number) => exp(-v * v);
const power = (x: number, y: number) => (x ** 32 + y ** 32) ** (1 / 32);

function motion(time: number, m: Moments) {
  const t = Math.min(time, m("inside") - .5);
  const gold = m("heal", "金色的", "The gold"), hide = m("heal", "它躲着水", "It hides");
  const until = m("heal", "一直躲到", "until none"), snap = m("heal", "看不见", "showing") + .08;
  const pull = m.end("look"), silence = (t - pull) / (m("inside") - .5 - pull);
  // First the gold rim comes in along the frame's own edge while she points at it,
  // then the whole rectangle is held at arm's length.
  const back = ramp(t, m("look", "就在你眼前", "You're looking") + .1, pull - .15), away = ramp(silence, .266, .42);
  const pause = silence - .09;
  const fold = ramp(pause, .35, .84);
  const shut = ramp(pause, .784, .85);
  const clear = ramp(silence, .936, 1);
  const mend = ramp(t, m("heal", "口子", "a hole"), gold + .35);
  const opening = 1 - .27 * mend - .396 * ramp(t, hide, until + .13)
    - .094 * ramp(t, until, snap - .12) - .24 * ramp(t, snap - .21, snap);
  const push = ramp(t, gold - .3, hide + .35) * (1 - ramp(t, snap, m("look") + .9));
  const age = t - snap;
  const watch = m("tear", "你看", "Watch");
  const pluck = ramp(t, watch, watch + .43) * (1 - ramp(t, watch + .43, m("heal", "口子", "a hole")));
  const swell = (1 - back) * (1 - clamp(opening));
  const close = 1 + (.34 + .32 * ramp(t, hide, until)) * push + .073 * swell * sin(t * 1.54) + .035 * sin(1.45 * t);
  const near = lerp(close, .714, back) - .041 * ramp(silence, .09, .325);
  const zoom = lerp(near, .51, away);
  return {
    t, opening: Math.max(0, opening), mend, back, away, fold, shut, clear, pause, age, pluck, zoom,
    shine: ramp(t, gold, gold + .46) * (1 - ramp(t, hide, until)),
    cx: 270 - (10 + 11 * sin(.97 * t)) * (1 - back),
    cy: 480 - 50 * away - (1 - back) * (33 + 15 * sin(.73 * t) + 19 * push),
  };
}
type Motion = ReturnType<typeof motion>;

const random = brushRandom(43177);
function lipid(x: number, y: number, rim: boolean) {
  const q = rim ? 1 : power(x / W, y / H);
  const u = x / (W * q), v = y / (H * q);
  // Equal areas of the rectangle have equal angles on the closed sphere.
  const angle = abs(u) > abs(v)
    ? PI * (v / u / 4 + (u < 0 ? 1 : 0))
    : PI * (.5 - u / v / 4 + (v < 0 ? 1 : 0));
  return {
    x, y, q, u, v, angle, area: q, rim, a: Math.atan2(y, x), r: hypot(x, y),
    phase: tau * random(), j: random(), size: .93 + .14 * random(), id: Math.floor(random() * 9000),
  };
}
type Lipid = ReturnType<typeof lipid>;

// A golden-angle spiral puts one pair of heads in each equal increment
// of area. Opening the hole adds area at the centre without changing IDs.
const lipids: Lipid[] = [];
for (let i = 0; ; i++) {
  const r = 6.81 * sqrt(i + .31), a = i * PI * (3 - sqrt(5));
  if (r > hypot(W, H)) break;
  const x = r * cos(a), y = r * sin(a);
  if (power(x / (W - 8), y / (H - 8)) <= 1) lipids.push(lipid(x, y, false));
}
const border = (a: number) => {
  const r = 1 / power(cos(a), sin(a));
  return [W * r * cos(a), H * r * sin(a)];
};
row(border, 10.6, .5, (a, i) => {
  const [x, y] = border(a);
  const b = lipid(x, y, true);
  b.area = 1 + i * ((sqrt(5) - 1) / 2) % 1;
  lipids.push(b);
});

// As the free edge shrinks, its closely packed heads fan back out onto
// the face. Their order around the rim is interleaved in the new ranks.
const byArea = lipids.slice().sort((a, b) => a.area - b.area);
byArea.forEach((b, i) => { b.area = sqrt((i + .5) / byArea.length); });

function tear(a: number, s: Motion) {
  const { opening: k, t, mend } = s;
  const u = cos(a), v = sin(a), long = k ** 1.7;
  const rip = (31 * cos(a + .88) ** 94 + 13 * sin(a - .65) ** 150) * long;
  const tip = 76 * v ** 22 * long;
  const rough = 11 * sin(5 * a + 2) + 9 * cos(9 * a) + 7 * sin(15 * a) + 5 * cos(23 * a);
  const tug = 8 * sin(6 * a + 2.3 * t) + 5 * sin(12 * a - 4.6 * t) + 3.6 * sin(29 * a + 5.3 * t);
  const pinch = 1 - ramp(k, .28, .56);
  const star = pinch * (20 * sin(a * 5 - .7) - 4.5 * cos(10 * a - 1.4));
  const alive = ramp(k, 0, .19);
  const twitch = s.pluck * ((cos(a + 1.19) ** 8) * 25 + 7 * sin(3 * a));
  const r = k * 211 + rip + alive * ((rough * k + tug) * (1 - .75 * pinch) + star) - twitch;
  const thick = (32 - 12 * v + 6.5 * cos(4 * a) + 3.5 * sin(9 * a + t * 2)
    + 7 * s.shine) * ramp(k, .08, .56);
  const lean = (39 * long + tip) * v;
  return { x: u * r - lean, y: v * (r + tip + 25 * k), u, v, thick, alive,
    slip: sin(8 * a + 4 * t) * (2 + 6 * mend) * alive * (1 - .77 * pinch) };
}

function luster(x: number, y: number, t: number) {
  const h = .33 * cos(.007 * x + .008 * y + .76 * t + 1.6)
    + .14 * sin(.018 * y - .013 * x - t) + .074 * sin(.04 * x + .033 * y + t);
  return .48 + h * .85 + .31 * bell((y + x * .45 + 260 - 72 * sin(t)) / 63);
}

function sway(b: Lipid, s: Motion, edge = 0) {
  const t = s.t, k = (1 - s.back) * (1 - .85 * edge);
  return {
    x: k * (4.7 * sin(2 * t + .016 * b.y + .011 * b.x) + 2 * cos(.023 * b.x - t)) + 1.3 * cos(b.phase + 6 * t),
    y: k * 4.6 * sin(.01 * b.x - t * 1.72) + 1.4 * sin(b.phase + 5 * t),
  };
}

function flats(c: Pen, s: Motion) {
  const { t, opening: k, zoom, age } = s;
  c.save();
  c.translate(s.cx, s.cy);
  c.scale(zoom, zoom);
  const skin = new Path2D();
  skin.rect(-W - 15, -H - 15, 2 * W + 30, 2 * H + 30);
  if (k > 0) {
    const hole = new Path2D();
    for (let i = 0; i < 360; i++) {
      const p = tear(i * tau / 360, s);
      hole.lineTo(p.x + p.u * 5, p.y + p.v * 5);
    }
    hole.closePath();
    skin.addPath(hole);
  }
  c.fillStyle = "#10394d";
  c.fill(skin, "evenodd");

  const field = [], fringe = [];
  for (const b of lipids) {
    const { r, phase, j, a } = b;
    const p = tear(a, s);
    const spread = 211 * k + p.thick;
    const d = hypot(r, spread) - spread;
    const edge = exp(-d / 96);
    const wave = (r - age * 360) / 33;
    const ripple = ramp(age, -.02, .11) * exp(-r / 340) * (bell(wave) - .43 * bell(wave + 1.47));
    const leap = (1 - smooth(d / 68)) * p.alive;
    const shift = p.thick + d + 12 * ripple + leap * (p.slip + 2.8 * sin(phase + t * 9));
    const dx = p.x - 211 * k * p.u, dy = p.y - 211 * k * p.v;
    const drift = sway(b, s, leap);
    const x = (211 * k + shift) * p.u + dx * edge + drift.x + leap * 3 * sin(phase + t * 7);
    const y = (211 * k + shift) * p.v + dy * edge + drift.y + leap * 2.1 * cos(phase + t * 12);
    if (abs(x) > 320 / zoom + 54 || abs(y) > 560 / zoom + 60) continue;
    const crest = bell((d - 28 - 16 * sin(6 * a + t)) / 31);
    const hollow = bell((d - 83 - 26 * cos(5 * a - t * .77)) / 40);
    const light = luster(x, y, t) + .23 * (j - .5) + p.alive * (.32 * crest - .23 * hollow)
      + .27 * bell((age - .46) / .55) * bell(r / 223) + .65 * ripple;
    const radius = (10.15 + 1.4 * p.v * k) * b.size;
    field.push({ x, y, radius, light, b });
    if (d > 29 || k <= .01) continue;
    const twist = (1 - ramp(d, 11, 29)) * (5.9 * sin(phase + 9 * t) + 1.9 * cos(phase * 3 + t * 19)) * p.alive;
    const oil = .71 - .36 * cos(a + .22) + .16 * sin(10 * a + t) + .14 * (j - .5) + s.shine * .24;
    const width = 2 * p.thick * (1 - ramp(d, 11, 29));
    const bx = x - width * p.u + p.v * twist, by = y - width * p.v - p.u * twist;
    const ex = (x + bx) / 2 - twist * p.v, ey = (y + by) / 2 + twist * p.u;
    fringe.push({ x, y, bx, by, ex, ey, oil, b, radius, twist, d, p });
  }
  // A burnt-orange wash in the gaps between the two combs of oil.
  const oil = new Path2D();
  for (const { bx, by, ex, ey, x, y } of fringe) {
    oil.moveTo(bx, by);
    oil.quadraticCurveTo(ex, ey, x, y);
  }
  line(c, oil, "#9b4d1b", 18);
  // A few heads have slipped and are turning their chains out into the water.
  for (const f of fringe.reverse()) {
    const { bx, by, ex, ey, radius, b, d, p, twist } = f;
    const shade = f.oil - .24 * smooth(d / 26);
    tails(c, bx, by, ex, ey, radius, shade, b.id);
    tails(c, f.x, f.y, ex, ey, radius, shade, b.id + 7);
    const slip = smooth((b.j - .80) / .12) * (1 - ramp(d, 5, 18)) * p.alive;
    const reach = slip * (25 + 10 * sin(t * 5 + b.phase));
    if (slip > 0) tails(c, bx, by, bx - reach * p.u - twist * p.v, by - reach * p.v + twist * p.u,
      radius * .86, f.oil, b.id);
    head(c, bx, by, radius * .89, .58 - .28 * p.u + b.j * .17 - .19 * smooth(d / 15), b.id);
  }
  for (const { x, y, radius, light, b } of field) head(c, x, y, radius, light, b.id);
  c.restore();
  const p = tear(-2.49 + .09 * sin(1.8 * t), s);
  const x = s.cx + p.x * zoom, y = s.cy + p.y * zoom;
  const exposed = ramp(k, .17, .72);
  pool(c, ice, x - 32, y - 67, 180, 141, .41 * exposed);
  pool(c, "#ffb231", x, y, 122, 85, (.39 + .24 * s.shine) * exposed);
  pool(c, ice, 385, 681 + 41 * sin(t), 147, 196, .31 * exposed);
}

function cluster(green: boolean) {
  return cached(green ? "round" : "angular", () => plate(220, 220, c => {
    c.translate(110, 110);
    const ink = green ? "#6bff4b" : "#e85039", lit = green ? "#f6ffa1" : "#ffc66b";
    const shadow = green ? "#053930" : "#5e1523";
    const rand = brushRandom(green ? 561 : 191);
    const parts = green
      ? [[13, -22, 13], [-21, 6, 15], [12, 16, 18], [1, -4, 19], [22, -4, 10], [-13, -18, 9]]
      : [[-16, -2, 14], [17, 4, 13], [0, 12, 11], [2, -9, 17], [-15, -16, 8]];
    if (green) for (let i = 0; i < 11; i++) bloom(c, 0, 0, 88 - i * 6, 83 - i * 6, ink, .052, 13 + i);
    for (const [dx, dy, r] of parts) {
      c.save();
      c.translate(dx, dy);
      const disk = new Path2D();
      if (green) disk.arc(0, 0, r, 0, tau);
      else for (let h = 0; h < 6; h++) disk.lineTo(r * cos(h * PI / 3 + dx), r * sin(h * PI / 3 + dx));
      disk.closePath();
      line(c, disk, shadow, 3.2);
      c.clip(disk);
      dot(c, 0, 0, r, mix(shadow, ink, .74));
      bloom(c, -.17 * r, -.21 * r, .87 * r, .93 * r, ink, .97, r + 1);
      bloom(c, -.32 * r, -.41 * r, .59 * r, .55 * r, lit, .92, r);
      bloom(c, .4 * r, .57 * r, r, r * .32, shadow, .23, r + 4);
      for (let h = 0; h < 6; h++) {
        const cut = new Path2D();
        cut.arc(-.12 * r, -.21 * r, r * (.74 + h * .065), rand() * .64, .93 + rand());
        line(c, cut, wash(shadow, .46), .54);
      }
      grain(c, disk, .52);
      c.scale(r, r);
      line(c, "M-.89 -.23Q-.71 -.98 .17 -.91M.48 .75Q.76 .6 .87 .26", wash(lit, .85), .068);
      line(c, "M-.72 -.31Q-.57 -.67 -.29 -.68", white, .11);
      dot(c, -.18, -.70, .064, white);
      c.restore();
    }
  }));
}

function molecule(c: Pen, green: boolean, x: number, y: number, r: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.drawImage(cluster(green), -3 * r, -3 * r, 6 * r, 6 * r);
  c.restore();
}

// Full-frame washes stay fixed on the glass. Bake at screen resolution,
// reserving the finer plates for the little things the camera moves past.
function screen(c: Pen, key: string, paint: (g: Pen) => void) {
  const k = c.canvas.width / (TW * density());
  return cached(key, () => plate(TW * k, TH * k, g => {
    g.scale(k, k);
    paint(g);
  }));
}

function waterColumn(c: Pen, s: Motion) {
  c.drawImage(screen(c, "deep", water), 0, 0, TW, TH);
  const { t } = s;
  const rand = brushRandom(915);
  for (let i = 0; i < 95; i++) {
    const x = rand() * TW + 13 * sin(i + .86 * t), y = rand() * TH + 21 * sin(i + .45 * t);
    dot(c, x, y, .48 + 1.5 * rand() ** 3, wash(ice, .1 + .54 * rand()));
  }
  const behind = [[184, 438], [318, 345], [262, 552], [375, 471], [167, 606]];
  faded(c, .82 * (1 - smooth(s.age)), () => behind.forEach(([x, y], i) => {
    molecule(c, i % 2 === 0, x + 27 * sin(t * .77 + i), y + 45 * sin(t * .46 + 2 * i),
      (i === 0 ? 18 : 11) + sin(t + i) * 2, .5 * sin(t + i));
  }));
}

type Point = [number, number, number];
type Mark = { z: number; draw(): void };

const caught = [
  [-37, -79, -92, 257], [60, -47, 578, 176], [-87, 4, -48, 516],
  [-30, 64, 154, 1020], [65, 75, 601, 737], [11, 4, 585, 484],
];

function cargo(c: Pen, s: Motion, marks: Mark[]) {
  caught.forEach(([x, y, fromX, fromY], i) => {
    const { t, pause } = s;
    // The one below the sheet has the longest way to drift. Let it pass
    // over the near lip before the lip lifts above the others.
    const k = i === 3 ? ramp(pause, .172, .562) : ramp(pause, .13 + .032 * (i % 4), .53 + .039 * (i % 4));
    const drift = 1 - ramp(pause, .69, .91);
    const px = lerp(fromX, 270 + x, k) + drift * (19 * sin(2 * t + i) + 39 * sin(k * PI) * cos(i));
    const py = lerp(fromY, 430 + y, k) + drift * (26 * sin(1.8 * t + i) + 50 * sin(k * PI) * sin(i));
    const z = (i === 3 ? 390 : 225) * (1 - ramp(pause, .53, .639)) + 22 * cos(i * 4.3);
    marks.push({ z, draw: () => molecule(c, i !== 5, px, py, 21 + 3 * sin(i) + 3 * drift, .63 * sin(1.5 * t + i)) });
  });
}

// q² becomes the fraction of the sheet inside a loop on the sphere.
// It is sin²(half the angle from the back pole), avoiding crowding at the poles.
function cup(s: Motion) {
  const { back, fold: f, pause } = s;
  const round = ramp(f, .018, .67), even = ramp(f, .37, .9);
  const turn = ramp(pause, .348, .627) * (1 - ramp(pause, .683, .852));
  const roll = -.236 * turn, tilt = .83 * turn;
  const cr = cos(roll), sr = sin(roll), ct = cos(tilt), st = sin(tilt);
  const breadth = 1 - ramp(pause, .67, .86);
  const A = lerp(W, 566 + 91 * breadth, ramp(pause, .465, .68));
  const B = lerp(H + 29 * back * (1 - s.away), 566 + 404 * breadth, ramp(pause, .435, .68));
  const depth = (283 + 82 * breadth) * ramp(pause, .355, .659);
  const lift = 99 * sin(PI * ramp(pause, .35, .601));
  const arc = PI / 2 * (.875 * ramp(pause, .36, .76) + .125 * s.shut);
  const bend = sin(arc);
  const rotate = (x: number, y: number, z: number): Point => {
    const h = ct * y - st * z;
    return [cr * x - sr * h, sr * x + cr * h, st * y + ct * z];
  };

  // Map the square onto a disc before computing depth. This gives the
  // interior a continuous slope even while the lip still has four corners.
  function surface(q: number, u: number, v: number, a: number): Point {
    const x = q * u, y = q * v;
    const dx = lerp(x * sqrt(1 - .5 * y * y), q * cos(a), even);
    const dy = lerp(y * sqrt(1 - .5 * x * x), q * sin(a), even);
    const area = dx * dx + dy * dy, radius = sqrt(1 - area * bend * bend);
    const flare = Math.max(y, 0) ** 6 * turn;
    return [
      A * lerp(x, dx, round) * radius,
      B * lerp(y, dy, round) * (radius + .062 * flare),
      depth * (2 * area - 1) + lift * (x * y) ** 4 - 45 * flare,
    ];
  }

  function place(b: Lipid) {
    const { u, v, angle } = b;
    const q = lerp(b.q, b.area, ramp(pause, .61, .859));
    const point = surface(q, u, v, angle);
    const centre = rotate(...point);
    // Cross the along-row and across-row tangents. Immediately at the free
    // lip, turn the chains so we can see between the two leaflets.
    const h = .0001, da = h * 4 / PI * Math.max(u * u, v * v);
    const along = surface(q, u - da * v ** 31, v + da * u ** 31, angle + h);
    const across = surface(q - h, u, v, angle);
    const [tx, ty, tz] = along.map((value, i) => value - point[i]);
    const [dx, dy, dz] = across.map((value, i) => (point[i] - value) / h);
    const lip = ramp(q, .91, 1) * back * (1 - ramp(f, .14, .64));
    const n = rotate(ty * (dz + 540 * lip) - tz * dy, tz * dx - tx * (dz + 540 * lip),
      (tx * dy - ty * dx) * (1 - lip));
    const len = hypot(...n);
    const normal = n.map(value => value / len);
    return { centre, normal, q, b, force: [0, 0, 0] };
  }
  return place;
}

// Lateral diffusion. Bending stretches some neighbourhoods and pinches
// others. Relax close pairs in their tangent planes, with the rim held in
// place until it starts to close. Each frame starts at its material points.
const neighbours = Array.from({ length: 27 }, (_, i) => i % 3 - 1
  + 64 * (Math.floor(i / 3) % 3 - 1) + 4096 * (Math.floor(i / 9) - 1));
function spread(points: ReturnType<ReturnType<typeof cup>>[], s: Motion, pitch: number) {
  const move = ramp(s.pause, .37, .53);
  if (!move) return;
  const first = new Int32Array(64 ** 3), next = new Int32Array(points.length);
  for (let pass = 0; pass < 20; pass++) {
    // Equalise density over several heads first, then pack close neighbours.
    const reach = lerp(27, pitch, ramp(pass, 5, 16));
    const step = .145 * move * (pitch / reach) ** 2;
    first.fill(-1);
    for (let i = 0; i < points.length; i++) {
      const p = points[i], [x, y, z] = p.centre;
      const cell = (Math.floor(x / 28) + 32) + 64 * (Math.floor(y / 28) + 32) + 4096 * (Math.floor(z / 28) + 32);
      for (const offset of neighbours) {
        for (let j = first[cell + offset]; j >= 0; j = next[j]) {
          const other = points[j];
          const dx = x - other.centre[0], dy = y - other.centre[1], dz = z - other.centre[2];
          const r2 = dx * dx + dy * dy + dz * dz;
          if (r2 > reach * reach) continue;
          const force = step * (reach / sqrt(r2 + .36) - 1);
          p.force[0] += dx * force; p.force[1] += dy * force; p.force[2] += dz * force;
          other.force[0] -= dx * force; other.force[1] -= dy * force; other.force[2] -= dz * force;
        }
      }
      next[i] = first[cell];
      first[cell] = i;
    }
    for (const { centre, normal, force, b } of points) {
      const along = normal[0] * force[0] + normal[1] * force[1] + normal[2] * force[2];
      const weight = b.rim ? ramp(s.pause, .63, .86) : 1;
      for (let k = 0; k < 3; k++) {
        centre[k] += weight * (force[k] - normal[k] * along);
        force[k] = 0;
      }
    }
  }
}

// Track the same two patches of reflected light as the lip rolls over.
const west = lipid(-W, -.37 * H, true);
const south = lipid(-.56 * W, H, true);

function bendSheet(c: Pen, s: Motion) {
  const { t, back, fold, zoom, pause, shut } = s;
  const marks: Mark[] = [];
  const place = cup(s);
  const points = lipids.map(place);
  const stretch = ramp(pause, .38, .582) * (1 - ramp(pause, .668, .84));
  spread(points, s, 18 + 5 * stretch);
  const distance = 1650;
  const shine = ramp(pause, .33, .57);
  const pulse = bell((pause - .865) / .017);
  // Small differences in head height keep a whole row from swapping
  // overlap at once as the sheet tips out of the plane of the screen.
  const relief = 6 * ramp(pause, .3, .405) * (1 - ramp(pause, .555, .672));
  const projection = (x: number, y: number, z: number) => {
    const k = zoom * (1 + pulse * .029 - stretch * .093) / (1 - z * back / distance);
    return { x: s.cx + x * k, y: s.cy + y * k, k };
  };
  for (const { centre, normal, q, b } of points) {
    const { phase, j, rim } = b;
    const [nx, ny, nz] = normal;
    const drift = sway(b, s);
    centre[0] += drift.x;
    centre[1] += drift.y;
    const mid = projection(...centre);
    const thick = (31 + 7 * stretch + 1.5 * sin(t * 6 + phase) * q ** 16) * back;
    for (const side of [-1, 1]) {
      const d = side * thick;
      const z = centre[2] + nz * (d + relief * sin(phase));
      const { x, y, k } = projection(centre[0] + d * nx, centre[1] + d * ny, z);
      if (x < -55 || x > TW + 55 || y < -55 || y > TH + 55) continue;
      const rimStretch = ramp(q, .72, .93) * (1 - ramp(q, .97, 1)) * ramp(pause, .57, .72) * (1 - shut);
      const r = k * (10.15 + 1.4 * fold + side * 1.05 * fold + 3.1 * stretch + 1.8 * rimStretch) * b.size;
      const light = side * (-.81 * nx - .51 * ny + .35 * nz);
      const shade = (side > 0 ? .31 + .61 * light : .106 + .35 * light) + .44 * q ** 16 * (1 - shut)
        + .066 * sin(.028 * x + y * .049) + .16 * (j - .5);
      const flat = luster(centre[0], centre[1], t) + .23 * (j - .5);
      const level = lerp(flat, shade, shine) + .25 * back * q ** 9 * (1 - shine);
      const oil = .8 + .24 * sin(b.angle) - .31 * cos(b.angle) + .14 * sin(4 * b.angle + t);
      const slip = 3 * (1 - shut) * sin(phase + 7 * t);
      marks.push({ z: z + b.r * .053 * (1 - shine), draw() {
        if (rim && shut < 1) {
          tails(c, x, y, lerp(mid.x, x, shut) - ny * slip, lerp(mid.y, y, shut) + nx * slip, r, oil, b.id);
        }
        head(c, x, y, r, level, b.id);
      } });
    }
  }
  cargo(c, s, marks);
  marks.sort((a, b) => a.z - b.z);
  for (const mark of marks) mark.draw();
  const light = ramp(pause, .34, .58) * (1 - ramp(pause, .7, .81));
  if (light > 0) {
    const left = projection(...place(west).centre);
    const lower = projection(...place(south).centre);
    pool(c, ice, left.x, left.y, 94, 175, .43 * light);
    pool(c, "#ffb231", lower.x, lower.y, 126, 83, .45 * light);
  }
}

function section(c: Pen, s: Motion) {
  c.drawImage(cached("vesicle", () => plate(400, 400, g => {
    g.translate(200, 200);
    dot(g, 0, 0, 166, deep);
    g.save();
    g.clip();
    for (let i = 0; i < 8; i++) {
      bloom(g, -68, -12, 213 - i * 16, 205 - i * 12, "#14788b", .12, 97 + i);
      bloom(g, 60, 87, 143 - i * 9, 150 - i * 10, "#1399ae", .07, 59 + i);
    }
    g.restore();
    const count = 143;
    for (let i = 0; i < count; i++) {
      const a = i * tau / count, u = cos(a), v = sin(a);
      tails(g, 166 * u, 166 * v, 154 * u, 154 * v, 4.2, .74 - .24 * u, i);
    }
    for (let i = 0; i < count; i++) {
      const a = i * tau / count, u = cos(a), v = sin(a);
      const shade = .63 - .27 * u - .19 * v + .15 * sin(4 * a);
      head(g, 166 * u, 166 * v, 4.3, shade, i);
      head(g, 154 * u, 154 * v, 4.1, .93 - .35 * shade, i);
    }
  })), 70, 230, 400, 400);
  const marks: Mark[] = [];
  cargo(c, s, marks);
  for (const mark of marks) mark.draw();
}

function pool(c: Pen, ink: string, x: number, y: number, w: number, h: number, alpha: number) {
  if (alpha <= 0) return;
  const pigment = cached(ink, () => plate(140, 140, g => {
    for (let i = 0; i < 9; i++) bloom(g, 70, 70, 54 - 5 * i, 52 - 5 * i, ink, .114, 17 + i);
  }));
  faded(c, alpha, () => {
    c.globalCompositeOperation = "screen";
    c.drawImage(pigment, x - w, y - h, 2 * w, 2 * h);
  });
}

/** From an open bilayer through closure to the still section under the next shot. */
export function sheet(c: Pen, t: number, m: Moments) {
  const s = motion(t, m);
  waterColumn(c, s);
  if (s.back === 0) flats(c, s);
  else if (s.clear === 0) bendSheet(c, s);
  else {
    section(c, s);
    if (s.clear < 1) {
      const veil = screen(c, "veil", () => {});
      const g = veil.getContext("2d")!;
      g.clearRect(0, 0, TW, TH);
      bendSheet(g, s);
      faded(c, 1 - s.clear, () => c.drawImage(veil, 0, 0, TW, TH));
    }
  }
  c.drawImage(screen(c, "finish", finish), 0, 0, TW, TH);
}
