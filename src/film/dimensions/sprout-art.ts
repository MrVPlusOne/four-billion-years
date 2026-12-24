// The same piece of tissue in the two passes and beside the tumour.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, antigen, capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const rose = mix(C.selfish, C.paper, .55), wine = mix(C.selfish, C.ink, .57);
const serum = mix(C.water, rose, .19);
export const gold = mix(C.energy, C.paper, .37);

export function tissue(c: Pen) {
  const field = cached("interstitium", () => plate(960, 540, p => {
    p.drawImage(ground("night"), 0, 0, 960, 540);
    const rng = brushRandom(1356);
    bloom(p, 10, 158, 310, 271, C.machine, .46, 27);
    bloom(p, 816, 389, 296, 345, C.reporterA, .27, 13);
    bloom(p, 420, 375, 344, 172, C.ink, .52, 52);
    const cells = cached("distant", () => plate(140, 138, q => animalCell(q, 70, 69, 133, { cut: .62 })));
    for (let i = 0; i < 36; i++) {
      const y = Math.floor(i / 7) * 112 - 25 + 17 * rng();
      const x = (i % 7) * 169 + 72 * sin(i * .4) - 12;
      p.save();
      p.translate(x, y);
      p.rotate(.24 * sin(i) - .28);
      p.globalAlpha = (.09 + .1 * rng()) * (.48 + .52 * clamp(Math.abs(x - 480) / 390));
      p.drawImage(cells, -95, -58, 170 + rng() * 27, 105 + rng() * 25);
      p.restore();
    }
    for (let i = 0; i < 650; i++) dot(p, 960 * rng(), 540 * rng(), .5 + 1.6 * rng(), wash(C.water, rng() * .22));
    grain(p, new Path2D("M0 0H960V540H0Z"), .1);
  }));
  c.drawImage(field, -80, -60, 1120, 660);
}

// Capillaries from opposite edges of the field. Reflect everything, including
// the places at which a signal docks or a sprout takes root.
export function left(y: number) {
  return 127 + 26 * sin((y - 300) / 92);
}

export function mirror(c: Pen, right: boolean, paint: () => void) {
  c.save();
  if (right) { c.translate(960, 0); c.scale(-1, 1); }
  paint();
  c.restore();
}

export function vessel(c: Pen, right: boolean, pressure = 0) {
  mirror(c, right, () => {
    const tile = cached("parent", () => plate(232, 760, q => {
      capillary(q, u => [left(760 * u - 110), u * 760], 88);
      for (let i = 0; i < 8; i++) {
        const y = 96 * i + 17;
        bloom(q, left(y - 110), y, 29, 49, rose, .19, 52 + i);
      }
    }));
    c.drawImage(tile, 0, -110, 232, 760);
    const tube = new Path2D();
    for (let y = -90; y < 640; y += 4) tube.lineTo(left(y), y);
    line(c, tube, wash(right ? C.card : C.selfish, pressure * .82), 86);
  });
}

export function river(c: Pen, time: number, right: boolean, besideBranch = false) {
  mirror(c, right, () => {
    for (let j = -1; j < 7; j++) {
      const d = (time * 82 + (right ? 57 : 0)) % 113 + j * 113;
      const y = right ? d : 540 - d;
      const angle = PI / 2 - .26 * cos((y - 300) / 92) + .09 * sin(.1 * d);
      // Keep the inside lane open for cells turning into or out of the sprout.
      const split = besideBranch ? ease(y, 171, 124) : 0;
      const x = left(y) - 21 * split + sin(.04 * d) * 6 * (1 - split);
      redBloodCell(c, x, y, 82 - 23 * split, { t: time, angle, squeeze: .28 + .18 * split });
    }
  });
}

// The fine fingers belong to the leading endothelial cell. Its rounded,
// still-sealed end disappears as the two lumens become continuous.
function fingers(c: Pen, x: number, y: number, angle: number, t: number, k: number) {
  faded(c, k, () => {
    c.translate(x, y); c.rotate(angle);
    for (let i = -2; i <= 2; i++) {
      const v = i * 18 + 9 * sin(t * 1.8 + i);
      const u = 44 + 23 * k + cos(i * 8 + t) * 9;
      const mid = i * 13 + 13 * sin(i + t);
      const p = new Path2D(`M12 ${i * 11 - 5} Q46 ${mid - 1} ${u} ${v} Q46 ${mid + 1} 12 ${i * 11 + 5}Z`);
      fill(c, p, rose);
      line(c, p, wine, 1.3);
    }
  });
}

export type Route = (u: number) => [number, number];

function angleAt(path: Route, u: number) {
  const [x, y] = path(u - .001), [a, b] = path(u + .001);
  return Math.atan2(b - y, a - x);
}

export const bridge: Route = u => [127 + u * 706, 300 + 50 * sin(u * PI) + 9 * sin(u * PI * 4)];

// Cut along the inner face of each parent. A rounded tip can travel
// across a wall, but must never leave the appearance of a valve inside.
function between(offset: number) {
  const clip = new Path2D();
  for (let y = 130; y <= 470; y += 4) clip.lineTo(left(y) + offset, y);
  for (let y = 470; y >= 130; y -= 4) clip.lineTo(960 - left(y) - offset, y);
  clip.closePath();
  return clip;
}
const walls = between(45), opening = between(39);

// Walls are painted before the lumen, so the opening into either parent
// stays clear. The pigment and endothelial nuclei stay put as the tip grows.
export function branch(c: Pen, t: number, path: Route, end: number, joins: boolean, pressure = 0) {
  if (end <= 0) return;
  c.save();
  c.clip(walls);
  const p = new Path2D();
  for (let i = 0; i < end * 128; i++) p.lineTo(...path(i / 128));
  p.lineTo(...path(end));
  const endCap = joins ? 1 - ease(end, .81, .11) : 1;
  const [x, y] = path(end);
  fingers(c, x, y, angleAt(path, end), t, endCap * ease(end, 0, .15));
  c.lineCap = "round";
  line(c, p, wine, 75);
  line(c, p, rose, 71);
  line(c, p, mix(rose, C.paper, .45), 65);
  line(c, p, wine, 56);
  c.restore();
  c.save();
  c.clip(opening);
  c.lineCap = "round";
  line(c, p, serum, 52);
  const tile = cached("serum", () => plate(360, 192, q => {
    bloom(q, 190, 94, 113, 67, C.selfish, .13, 95);
    bloom(q, 88, 96, 74, 80, C.paper, .61, 65);
    grain(q, new Path2D("M0 0H360V192H0Z"), .16);
  }));
  const washInTube = c.createPattern(tile, "repeat")!;
  washInTube.setTransform(new DOMMatrix().scale(360 / tile.width));
  c.strokeStyle = washInTube;
  c.stroke(p);
  if (pressure > 0) {
    const g = c.createLinearGradient(181, 0, 779, 0);
    g.addColorStop(0, wash(C.selfish, .82 * pressure));
    g.addColorStop(1, wash(C.card, .82 * pressure));
    c.strokeStyle = g;
    c.stroke(p);
  }
  const spacing = joins ? .052 : .206;
  for (let j = 0; j < 15; j++) {
    const u = (joins ? .118 : .46) + j * spacing;
    if (u > end) break;
    const [a, b] = path(u);
    faded(c, ease(end - u, 0, .03), () => {
      c.translate(a, b); c.rotate(angleAt(path, u));
      c.scale(1, j % 2 ? 1 : -1);
      fill(c, oval(0, 31, 8 + 2 * sin(j * 21), 2.1), wash(wine, .82));
      line(c, "M-13 31Q-4 26 8 29M12 32l7 -3M16 33l9 -4M20 34l8 -4M24 35l7 -4", wash(wine, .51), .74);
      line(c, "M-6 31Q-4 30 1 30", wash(C.paper, .62), .75);
    });
  }
  c.restore();
}

// One unbroken route, up the left parent and down the right one.
// Round each bend over 64 units, preserving the tangent at both ends.
const crossing: Route = u => {
  const right = u > .5, s = 706 * (right ? 1 - u : u);
  if (s >= 52) return bridge(u);
  const turn = clamp((s + 12) / 64);
  const along = 20 + 32 * turn ** 2;
  const [, y] = bridge(right ? 1 - along / 706 : along / 706);
  const down = y + along - s;
  const x = 127 + along + (left(down) - 127) * (1 - turn) ** 2;
  return [right ? 960 - x : x, down];
};

export function driftingBlood(c: Pen, distance: number) {
  for (let i = Math.max(0, Math.ceil(distance - 12)); i < distance + 4; i++) {
    const u = (distance - i) / 8;
    redBloodCell(c, ...crossing(u), 62, { angle: angleAt(crossing, u), squeeze: .46 });
  }
}

// A gold ligand with a pointed face. Its binding face is at (x,y).
export function signal(c: Pen, x: number, y: number, size: number, angle: number, t: number) {
  antigen(c, x, y, size, { t, angle, tip: "point" });
}

export function receive(c: Pen, t: number, sent: number, received: number, grow: number, x: number, y: number) {
  const meet = clamp((t - sent) / (received - sent));
  const fade = 1 - ease(t, grow, .74);
  const dest = 196;
  faded(c, fade, () => {
    for (let i = 0; i < 11; i++) {
      const u = clamp((t - sent - .13 * i) / (received - sent) * (.42 + .37 * sin(i * 15) ** 2));
      const v = sin(7 * i) * 110;
      faded(c, .78 * ease(u, 0, .18) * (1 - ease(u, .73, .27)), () =>
        signal(c, lerp(x + 24, dest, u) + 11 * sin(i + 7 * u), lerp(y, 294, u) + v * (.54 + .6 * u),
          9 + 6 * sin(i) ** 2, PI / 2 + .55 * cos(t + i), t));
    }
    const listen = ease(t, sent + .37, .71);
    faded(c, listen, () => {
      const socket = "M173 300L202 300M191 280V291L201 300L191 309V320";
      line(c, socket, C.ink, 12);
      line(c, socket, mix(C.machine, C.paper, .59), 8);
      line(c, socket, wash(gold, ease(meet, .93, .07)), 7);
    });
    faded(c, ease(meet, 0, .19), () => {
      const a = lerp(x, dest, meet), b = lerp(y, 300, meet) - 31 * sin(meet * PI);
      signal(c, a, b, 34, PI / 2 + .32 * sin(meet * 8) * (1 - meet), t);
    });
  });
}
