// Enter both daughters at once. One copying machine lands on the marked
// stretch of DNA and begins a transcript while its twin drifts away.
import { tr } from "../../i18n";
import { helix } from "../../sims/cell-illustration";
import { brushRandom, dot, fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { flesh, sheet } from "../membrane-art";
import { hit, water } from "../soup/swarm-art";
import { light, radiance } from "./luck-art";

const entrance = -54, track = 61;

/** A band of blue at the binding site, with the same bent arrow in both views. */
export function gene(c: Pen, x: number, y: number, half: number, dark = false) {
  c.save();
  c.translate(x, y);
  const spot = new Path2D();
  spot.roundRect(-51, -24, 102, 48, 9);
  const ink = dark ? C.water : C.ink;
  const edge = dark ? mix(C.membrane, C.water, .69) : C.membrane;
  fill(c, spot, dark ? C.membrane : mix(C.membrane, C.paper, .69));
  line(c, spot, edge, 2.5);
  const arrow = "M-9 24V45H23M14 36L23 45L14 54";
  if (dark) line(c, arrow, wash(C.ink, .6), 6);
  line(c, arrow, edge, 3.5);
  helix(c, -half, 0, half * 2, 15, ink);
  c.restore();
}

// The two slate jaws of the lactose-switch figure, seen close up. The
// contour follows the groove so the template stays visible between them.
export function machine(c: Pen, x: number, y: number, tilt: number, grip: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  const hinge = "M-54 -21C-74 -6 -75 14 -49 31L-26 14L-41 -14Z";
  fill(c, hinge, mix(C.machine, C.ink, .32));
  line(c, hinge, C.ink, 2);
  const top = new Path2D("M-65 -18C-64 -43 -45 -45 -33 -43C-21 -68 3 -66 16 -54C44 -63 69 -49 69 -26Q65 -3 48 0Q25 7 17 -4Q1 -14 -11 -6C-24 4 -54 2 -65 -18Z");
  const bottom = new Path2D("M-61 14Q-54 -3 -27 3Q-5 -6 11 4C28 -6 49 -3 62 16C65 36 45 46 26 40C11 53 -9 54 -22 41Q-59 42 -61 14Z");
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(0, sign * (10 - 6 * grip));
    sheet(c, sign < 0 ? "upper" : "lower", [-80, -75, 80, 65], (p, pen) => {
      flesh(p, pen, sign < 0 ? top : bottom, [-71, -68, 71, 55], { grit: 5.8, seed: 145 + sign, ink: C.machine });
      const fold = sign < 0 ? "M-33 -43Q-12 -34 -21 -21M13 -51C38 -45 31 -22 46 -19" : "M-20 39Q0 31 -8 17M25 39Q12 25 22 14";
      line(p, fold, wash(C.ink, .67), pen(1.6));
    });
    c.restore();
  }
  c.restore();
}

// Six successive kicks, each in a random direction. The same paths can be
// played against narration of either length.
function walk(seed: number) {
  const random = brushRandom(seed);
  random();
  let x = 16, y = -82;
  const kicks = Array.from({ length: 6 }, () => {
    const angle = 2 * Math.PI * random(), dx = Math.cos(angle), dy = Math.sin(angle);
    const kick = { x, y, dx, dy };
    x += 52 * dx;
    y += 52 * dy;
    return kick;
  });
  return { kicks, x, y, binds: Math.abs(x - entrance) < 45 && Math.abs(y - track) < 15 };
}
const paths = [walk(1217), walk(3938)];

function collisions(c: Pen, path: ReturnType<typeof walk>, u: number) {
  for (const [i, { x, y, dx, dy }] of path.kicks.entries()) {
    const dt = u - i;
    if (dt < -.92 || dt > .75) continue;
    const r = 70 + 105 * Math.abs(dt);
    faded(c, clamp(2.5 * (.78 - Math.abs(dt))), () => {
      water(c, x - dx * r, y - dy * r, 25, i * 47 + dt * 3);
      if (dt >= 0) hit(c, x - dx * 63, y - dy * 63, Math.atan2(-dy, -dx), 28, clamp(dt / .61));
    });
  }
}

/** The free end of the new RNA curls up behind the advancing machine. */
function transcript(c: Pen, x: number, amount: number, t: number) {
  if (amount < .01) return;
  const coil = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const u = amount * i / 120;
    const wave = 10 * Math.sin(20 * u - t * 1.5);
    coil.lineTo(x - 30 - 147 * u + wave, track - 32 - 136 * u - wave);
  }
  line(c, coil, C.water, 9);
  line(c, coil, C.ink, 4.5);
}

/** Two neighbouring fields of view, enlarged from the two lit rods. */
export function copying(c: Pen, t: number, m: Moments, zoom: number) {
  const machineAt = m("noise", "抄写的机器", "The copying machine");
  const waterAt = m("noise", "水撞来撞去", "knocked about");
  const chance = m("noise", "碰巧撞上入口", "and hits the entrance");
  const copyingAt = m("noise", "这一只已经抄上了", "In this one");
  const waiting = m("noise", "那一只", "That one");
  const land = chance + .79, after = ease(t, land, .45);
  const u = 5.9 * (t - waterAt - .1) / (land - waterAt - .1);
  const copy = ease(t, copyingAt, Math.max(1.55, waiting - copyingAt));
  paths.forEach((path, i) => {
    const cx = 240 + i * 480;
    c.save();
    c.translate(cx, 258);
    const lens = new Path2D();
    lens.ellipse(0, 0, 223, lerp(90, 222, zoom), 0, 0, Math.PI * 2);
    line(c, lens, mix(C.ink, light, i ? .33 : .91), 12);
    line(c, lens, C.ink, 4);
    c.clip(lens);
    c.scale(.57 + .43 * zoom, .57 + .43 * zoom);
    c.drawImage(ground("water"), -480, -270, 960, 540);
    const rand = brushRandom(414 + i);
    faded(c, ease(t, waterAt, .42) * .38, () => {
      for (let j = 0; j < 46; j++) {
        const x = 460 * rand() - 230, y = 450 * rand() - 225;
        if (y > 18 && y < 185) continue;
        water(c, x + Math.sin(j + 3.3 * t) * 14, y + Math.sin(7 * j - 2.6 * t) * 20, 10 + 5 * rand(), 42 * j + t);
      }
    });
    gene(c, entrance, track, 295);
    // What is copied is soon made into light. In the other cell there is nothing to make it from.
    if (path.binds) for (let j = 0; j < 7; j++) {
      const k = ease(t, copyingAt + 1.1 + .32 * j, .7), a = 2.4 * j;
      if (k > 0) {
        radiance(c, -118 + 34 * Math.cos(a) * k, -92 + 30 * Math.sin(a) * k + 3 * Math.sin(t + j), 26 * k, 26 * k, light, .7);
        dot(c, -118 + 34 * Math.cos(a) * k, -92 + 30 * Math.sin(a) * k + 3 * Math.sin(t + j), 8 * k, mix(C.water, light, .55));
      }
    }
    say(c, tr("入口", "Start"), entrance, track + 90, { size: 26, weight: 650, color: C.membrane, halo: false, alpha: ease(zoom, .72, .28) });
    faded(c, ease(t, machineAt, .46), () => {
      const k = clamp(Math.floor(u), 0, 5), kick = path.kicks[k], step = 52 * ease(u, k, .88);
      const dx = kick.x + step * kick.dx, dy = kick.y + step * kick.dy;
      const away = t - land;
      const x = path.binds ? lerp(dx, entrance + 160 * copy, after) : lerp(dx, path.x - 44 - 38 * Math.sin(away * 1.9), ease(t, land, 1.05));
      const y = path.binds ? lerp(dy, track, after) : lerp(dy, -48 - 27 * Math.sin(away * 2.4), ease(t, land, .8));
      const swing = (1 - Number(path.binds) * after) * (.17 * Math.sin(t * 5 + i) + .05 * Math.sin(12 * t));
      faded(c, ease(t, waterAt, .17), () => collisions(c, path, u));
      if (path.binds) transcript(c, x, copy, t);
      machine(c, x, y, swing, path.binds ? after : 0);
    });
    c.restore();
  });
}
