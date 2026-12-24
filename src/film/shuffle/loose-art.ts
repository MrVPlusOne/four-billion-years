// Light, green and the small depression of the hilum after the peas at
// right in PxHere 1204685 (CC0). The moving outline belongs to the lesson.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { DRY, SEGMENTS, inherit } from "../../sims/pea-coat-model";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";

const fresh = mix(C.ok, C.energy, .38);
const deep = mix(C.ok, C.ink, .51);
const straw = mix(C.energy, C.paper, .57);
const umber = mix(fresh, C.ink, .64);
const sweet = inherit(false, false).inside;
const step = Math.PI * 2 / SEGMENTS;

// Underpainting and engraved cuts keep the same place on the skin. The
// light falls from the upper left, whichever way a pea has rolled.
function skin(dry: boolean, seed: number) {
  return plate(240, 240, c => {
    c.translate(120, 120);
    const rand = brushRandom(17471 + seed * 519);
    const body = new Path2D();
    body.rect(-120, -120, 240, 240);
    const green = dry ? mix(fresh, straw, .66) : mix(C.ok, C.paper, .03 + .08 * rand());
    const dark = dry ? mix(umber, C.energy, .24) : deep;
    fill(c, body, green);
    if (!dry) {
      c.globalCompositeOperation = "overlay";
      fill(c, body, C.energy);
      bloom(c, -24, -26, 71, 93, C.energy, .55, seed + 34);
      c.globalCompositeOperation = "source-over";
    }
    bloom(c, 41, 79, 113, 61, dark, .65, seed + 930);
    bloom(c, 85, 35, 42, 94, dark, .41, seed + 8);
    bloom(c, -54, -12, 96, 88, C.energy, .16, seed + 6);
    bloom(c, -32, -52, 58, 39, straw, .32, seed + 7);
    bloom(c, -24 - 24 * rand(), -49 - 12 * rand(), 17 + 8 * rand(), 11 + 5 * rand(), C.paper, .45, seed + 320);
    bloom(c, -63, 75, 61, 24, green, .39, seed + 50);
    grain(c, body, .57);
    for (let i = 0; i < 215; i++) {
      dot(c, 200 * rand() - 100, 200 * rand() - 100, .3 + 1.3 * rand(),
        wash(i % 3 ? straw : dark, .09 + .17 * rand()));
    }
    const cuts = new Path2D();
    for (let j = 0; j < 13; j++) {
      const a = -.3 + .08 * j + rand() * .1, r = 99 - j * 3.45;
      cuts.moveTo(r * Math.cos(a), r * Math.sin(a));
      cuts.arc(0, 0, r, a, 2.38 - j * .07 - rand() * .3);
    }
    line(c, cuts, wash(umber, .53), .89);
  });
}

function scar(c: Pen, seed: number) {
  c.save();
  c.rotate([.13, -.57, 1.57, 2.56, -1.35, .62][seed % 6]);
  c.translate([-71, -54, -72, -79, -82, -65][seed % 6], 0);
  fill(c, "M16-46C-12-29-20 9 13 42C-2 15 5-24 16-46Z", wash(deep, .24));
  fill(c, "M6-35Q-8-3 4 15L10 34Q-16 6 6-35Z", wash(umber, .65));
  const hilum = "M3-21Q-2-7 4 9Q10 24 3 21Q-6 16-7-3Q-7-22 3-21Z";
  fill(c, hilum, straw);
  line(c, hilum, umber, 1.35);
  line(c, "M-2-14Q-5 2 2 12", wash(umber, .65), 1.5);
  line(c, "M9-16Q4 2 13 17M-12-6Q-14 6-8 16", wash(C.paper, .48), 1.25);
  line(c, "M-13-11L-9-16M-12-17L-8-22M-9-23L-4-28M-6-28L-1-33", wash(umber, .7), .61);
  c.restore();
}

// Shade the troughs between the ridges of the contracted coat.
function creases(c: Pen, seed: number) {
  for (const i of [8, 18, 27, 36, 44, 52, 59]) {
    c.save();
    c.rotate(step * (i - seed * 11));
    c.translate(71, 0);
    c.rotate(.26 * Math.sin(i * seed));
    c.scale(.57 + .37 * Math.cos(i + seed), i % 2 ? 1 : -1);
    fill(c, "M12-17C-9-13-8 2-27 3S-57-14-72 0C-55-7-42 18-18 12Q-5 9 16 21Z", wash(umber, .46));
    line(c, "M8-3C-13-7-8 5-30 4S-53-10-64-3", wash(umber, .84), 2.4);
    fill(c, "M4-13Q-6-10-10-7Q-18-1-29-4Q-52-14-58-8Q-50-10-30-1Q-16 5-7-5Z", wash(C.paper, .64));
    line(c, "M-43 12Q-21 26-4 14M-26 22Q-9 23-1 18", wash(umber, .59), 1.1);
    c.restore();
  }
  c.save();
  c.rotate(seed * 1.27);
  fill(c, "M-44-39Q-34-13-14-16C20-20 2 19 43 12C9 26 9-8-7-6Q-41 1-44-39Z", wash(umber, .37));
  line(c, "M-36-25Q-30-11-14-13C14-16 9 25 41 12M-21-12Q-11-1-24 8", wash(umber, .71), 1.9);
  line(c, "M-29-22Q-19-18-10-20Q6-21 16 0", wash(straw, .94), 3.3);
  c.restore();
}

/** A fresh pea or the same one drying, resting on the same surface. */
export function pea(c: Pen, x: number, y: number, radius: number, seed: number, dry: number) {
  const frame = dry * DRY, f = Math.floor(frame);
  const a = sweet.rim(f, false), b = sweet.rim(Math.ceil(frame), false);
  const rim = Array.from(a, (_, j) => {
    const i = (j + 11 * seed) % SEGMENTS, angle = j * step;
    const r = 100 * lerp(a[i], b[i], frame - f) / sweet.wet;
    const d = r * (1 + .036 * Math.cos(3 * angle + seed) - .022 * Math.sin(5 * angle + seed * 7));
    return [d * Math.cos(angle), d * Math.sin(angle)] as const;
  });
  const body = new Path2D();
  const last = rim[SEGMENTS - 1];
  body.moveTo((last[0] + rim[0][0]) / 2, last[1] / 2);
  rim.forEach(([u, v], i) => {
    const [p, q] = rim[(i + 1) % SEGMENTS];
    body.quadraticCurveTo(u, v, (u + p) / 2, (v + q) / 2);
  });
  body.closePath();
  const r = rim.reduce((sum, [u, v]) => sum + Math.hypot(u, v), 0) / SEGMENTS;
  c.save();
  c.translate(x, y);
  c.scale(radius / 100, radius / 100);
  c.translate(0, 100 - Math.max(...rim.map(p => p[1])));
  c.save();
  c.clip(body);
  const stamp = (dry: boolean) => {
    const tile = cached(`seed-${seed % 6}-${dry}`, () => skin(dry, seed % 6));
    c.drawImage(tile, -1.2 * r, -1.2 * r, 2.4 * r, 2.4 * r);
  };
  stamp(false);
  faded(c, dry, () => stamp(true));
  line(c, body, wash(umber, .32), 10);
  line(c, body, wash(straw, .68), 4.3);
  faded(c, ease(dry, .52, .45), () => creases(c, seed));
  c.scale(r / 100, r / 100);
  if (seed % 7 < 6) scar(c, seed);
  c.restore();
  line(c, body, umber, Math.max(.87, 124 / radius));
  c.restore();
}
