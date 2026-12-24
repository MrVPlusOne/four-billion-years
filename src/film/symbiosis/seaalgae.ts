// Four membranes in the dark. Find their counterparts in a sunlit sea.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { oval, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, ease, faded, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { underwater } from "../replicators/origin-art";
import { paint as beach } from "./hatena";
import { paint as relic } from "./relic";
import { alga, type Alga } from "./seaalgae-art";
import { breath, horizon } from "./seaalgae-shore";

const { sin, cos, PI } = Math;
const sea = mix(C.membrane, C.ok, .46);
const kelp = mix(C.ok, C.energy, .37);
const amber = mix(C.energy, C.proton, .26);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("seaalgae", zh, en);
  return {
    start: m("seaalgae"), water: at("今天海里", "Many of the algae"),
    open: at("也是这么来的", "came about this way"),
    first: at("一个套着一个", "one inside another"),
    second: at("再套着一个", "inside another."),
    loss: at("丢了一层", "lost a layer"),
    count: at("还剩三层", "and you can still count"), three: at("三层膜", "three."),
    air: at("你吸进去的", "A good part"), gas: at("氧气", "oxygen"),
    source: at("就是它们", "comes from them"), end: m.end("seaalgae"), next: m("hatena"),
  };
}
type Plan = ReturnType<typeof plan>;

// A pill-shaped section. Keep the gap between successive envelopes wide
// enough to point to each one. One whole lipid bilayer counts as one skin.
function shell(i: number) {
  const r = 78 + 41 * i, a = 91 + 19 * i, w = a + r;
  const path = new Path2D();
  path.roundRect(-w, -r, 2 * w, 2 * r, r);
  return { path, r, w, a };
}

function skin(i: number) {
  const { path, a, r, w } = shell(i);
  return cached("skin" + i, () => plate(2 * w + 24, 2 * r + 24, c => {
    c.translate(w + 12, r + 12);
    const half = PI * r + 2 * a;
    line(c, path, mix(C.ink, sea, .4), 16);
    membrane(c, {
      x0: 0, x1: 2 * half, t: i, thick: 13,
      along(s) {
        const side = s < half ? 1 : -1, u = s < half ? s : s - half;
        const theta = (u - 2 * a) / r;
        const nx = u < 2 * a ? 0 : sin(theta), ny = u < 2 * a ? -1 : -cos(theta);
        const x = Math.min(u, 2 * a) - a + nx * r;
        return { x: side * x, y: side * ny * r, nx: side * nx, ny: side * ny };
      },
    });
    line(c, path, wash(i < 2 ? C.ink : i === 2 ? C.ok : C.membrane, .22), 12);
  }));
}

function wrap(c: Pen, i: number, closed: number) {
  if (closed <= 0) return;
  const { r, w } = shell(i);
  c.save();
  if (closed < 1) {
    const cut = new Path2D();
    cut.moveTo(0, 0);
    cut.ellipse(0, 0, w * 2, r * 2, 0, PI * (1 - closed), PI * (1 + closed));
    c.clip(cut);
  }
  c.drawImage(skin(i), -w - 12, -r - 12, 2 * w + 24, 2 * r + 24);
  c.restore();
}

// Most peridinin dinoflagellates have bands of three thylakoids,
// unlike the tall green grana of a land plant.
function sunlight() {
  return cached("bands", () => plate(340, 158, c => {
    c.translate(170, 79);
    const { path } = shell(0);
    c.clip(path);
    fill(c, path, mix(C.paper, C.energy, .37));
    bloom(c, -66, 39, 117, 62, kelp, .85, 9);
    bloom(c, 110, 40, 97, 58, amber, .83, 5);
    bloom(c, 32, -49, 98, 39, C.ok, .38, 31);
    for (let j = -1; j <= 1; j++) {
      const w = 136 - 19 * Math.abs(j);
      for (let i = -1; i <= 1; i++) {
        const y = j * 37 + 8 * i;
        const band = `M${-w} ${y}c65 -16 ${w * 1.38} 13 ${w * 2} -4`;
        line(c, band, mix(C.ink, C.ok, .45), 6.8);
        line(c, band, kelp, 3.6);
        line(c, band, wash(C.paper, .67), 1.4);
      }
    }
    const rand = brushRandom(67);
    for (let i = 0; i < 320; i++) dot(c, rand() * 335 - 167, rand() * 156 - 78, .4 + 1.2 * rand(), wash(C.ink, .24));
    grain(c, path, .73);
  }));
}

// Leave the finished count still for a breath, even in the shorter English clause.
function pullback(p: Plan) {
  return Math.max(p.air, p.count + 2.46);
}

// Follow the ancestral alga inside the new host. Its nucleus disappears
// as it shrinks around the plastid, like the course's nesting figure.
function nested(c: Pen, t: number, p: Plan) {
  const first = ease(t, p.first, .86);
  const second = ease(t, p.second, .87);
  const shrink = ease(t, p.second, .62);
  const gone = ease(t, p.loss, .76);
  const close = ease(t, p.loss + .43, .55);
  const pale = mix(C.water, C.membrane, .11);
  const { path } = shell(3);
  const sx = lerp(1, 289 / 349, close), sy = lerp(1, 160 / 201, close);
  const span = first * (1 - shrink);
  // The host pocket stays outside the alga throughout the contraction.
  if (second > 0) {
    c.save();
    c.translate(-44 * span, 0);
    c.scale(sx + .11 * span, sy);
    faded(c, second, () => surface(c, path, 352, 205, pale, false));
    wrap(c, 3, second);
    c.restore();
  }
  c.save();
  c.translate(-39 * span, 0);
  c.scale(1 + .123 * span, 1);
  faded(c, first * (1 - gone), () => {
    surface(c, shell(2).path, 300, 161, mix(C.paper, kelp, .26), false);
    nucleus(c, -239, 0, 68 * span, { t, alpha: 1 - shrink });
  });
  wrap(c, 2, first * (1 - gone));
  c.restore();
  surface(c, shell(1).path, 234, 127, mix(C.paper, C.energy, .17), false);
  c.drawImage(sunlight(), -170, -79, 340, 158);
  wrap(c, 0, 1);
  wrap(c, 1, 1);
  const show = 1 - ease(t, pullback(p), .34);
  for (let i = 0; i < 3; i++) {
    const at = p.count + Math.min(.32, (p.three - p.count) / 2) * i;
    const seen = ease(t, at, .3);
    faded(c, seen * show, () => {
      const { w } = shell(i);
      dot(c, w, 0, 26, C.paper);
      line(c, oval(w, 0, 26), C.ink, 2);
      say(c, String(i + 1), w, -1, { size: 38, weight: 740, halo: false });
    });
  }
}

type Drifter = [Alga, x: number, y: number, scale: number, angle: number];
const specimens: Drifter[] = [
  ["disk", 165, 220, .88, -.41], ["needle", 252, 449, .84, -.32],
  ["chalk", 885, 326, .78, .38], ["needle", 844, 102, .65, -.64],
  ["disk", 688, 592, .75, .47], ["chalk", -28, 469, .81, -.4],
];
function float(c: Pen, t: number, [kind, x, y, k, tilt]: Drifter, phase: number) {
  c.save();
  c.translate(x + 13 * sin(t * .48 + phase), y + 15 * cos(t * .39 + phase));
  c.rotate(tilt + .12 * sin(t * .47 + phase));
  c.scale(k, k);
  alga(c, kind, t);
  c.restore();
}

function plankton(c: Pen, t: number, p: Plan, rise: number, surfaceY: number) {
  const age = t - p.start;
  const enter = ease(t, p.open, p.first - p.open + .47);
  const leave = ease(t, pullback(p), 1.57);
  const close = enter * (1 - leave);
  const wide = 1 - ease(close, .07, .7);
  const x = lerp(560 + 9 * sin(age * .6), 480, close);
  const y = lerp(299 + 11 * cos(age * .64), 264, close);
  const theta = (.17 + .09 * sin(age * .64)) * (1 - close);

  // A distant layer comes into focus as we pull away from the one cell.
  faded(c, wide, () => {
    const rng = brushRandom(976);
    for (let i = 0; i < 47; i++) {
      const d = rng(), u = W * rng(), v = 80 + 475 * rng();
      const kind = specimens[i % specimens.length][0];
      const size = .045 + .25 * d;
      faded(c, .08 + .3 * d + .33 * rise, () =>
        float(c, age, [kind, u, lerp(v, surfaceY + (v - 2) * .41, rise), size * (1 - .38 * rise), i], i));
    }
  });
  const k = (1 + 4.8 * close) * (1 - .65 * rise);
  c.save();
  c.translate(480, 270 + 185 * rise);
  c.scale(k, k);
  c.translate(-lerp(480, x, close), -lerp(270, y, close));
  faded(c, wide, () => specimens.forEach((cell, i) => float(c, age, cell, 1.62 * i)));
  c.translate(x, y);
  c.rotate(theta);
  faded(c, 1 - ease(close, .57, .38), () => alga(c, "horns", age));
  c.restore();

  const open = ease(close, .21, .65);
  faded(c, open, () => {
    c.translate(480 + (x - 480) * (1 - close) * k, 270 + 185 * rise + (y - 270) * (1 - close) * k);
    c.rotate(theta);
    c.scale(close * (1 - .65 * rise), close * (1 - .65 * rise));
    // Through the plates into amber cytoplasm. Leave the host in view at the edges.
    const cell = oval(0, 0, 536, 364, .07);
    surface(c, cell, 540, 372, mix(C.paper, amber, .43));
    line(c, cell, mix(C.ink, amber, .22), 4);
    nucleus(c, -386, -174 + 3 * sin(age), 87, { t: age });
    mitochondrion(c, 357, -146, 92, { angle: .72, t: age });
    mitochondrion(c, -334, 191, 94, { angle: .37, t: age });
    nested(c, t, p);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), age = t - p.start;
  const water = ease(t, p.water - .16, 1.04);
  const rise = ease(t, p.gas + .12, 1.62);
  const top = lerp(-19, 336, rise);
  if (water < 1) {
    // Pull back from the ribosome to the previous shot’s unlabelled
    // view of all four membranes, before it retraces their history.
    const back = ease(t, p.start, p.water - p.start + .46);
    const at = m("relic", "四层膜", "four membranes");
    camera(c, lerp(484, 404, back), lerp(267, 263, back), lerp(3.73, 1.23, back),
      () => relic(c, at, m));
  }
  faded(c, water, () => {
    const inhale = ease(t, p.source + .15, p.end - p.source + .06);
    const ashore = ease(t, p.next - .76, .76);
    if (rise > 0) {
      // Use the opening frame of the next shot as the sky above the water.
      c.save();
      c.translate(0, top - 336);
      beach(c, p.next, m);
      c.restore();
    }
    if (ashore === 1) return;
    c.save();
    c.globalAlpha *= 1 - ashore;
    horizon(c, top, rise, inhale);
    underwater(c, age, top);
    const rand = brushRandom(19);
    for (let i = 0; i < 173; i++) {
      const u = rand() * W + 9 * sin(age + i);
      const v = top + 19 + rand() * H + 5 * sin(age * .54 + i);
      dot(c, u, v, .33 + 1.8 * rand(), wash(C.water, .2 + .31 * rand()));
    }
    c.save();
    c.beginPath();
    c.rect(0, top + 14, W, H - top);
    c.clip();
    plankton(c, t, p, rise, top);
    c.restore();
    const air = ease(t, p.gas, .48);
    faded(c, air, () => breath(c, t - p.gas, top, rise, inhale));
    c.restore();
  });
}
