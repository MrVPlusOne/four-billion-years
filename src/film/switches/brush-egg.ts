// A section through the pigmented frog egg, and the same egg seen from outside.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { cellStamp } from "../../sims/cell-stamp";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { tadpole } from "./nucleus-pond";

const umber = mix(C.ink, C.energy, .21), yolk = mix(C.energy, C.paper, .55);
const tau = Math.PI * 2;

const shell = (inside: boolean) => cached(inside ? "yolk" : "spawn", () => plate(440, 440, c => {
  c.translate(220, 220);
  const rim = oval(0, 0, 198), jelly = oval(0, 0, 213);
  fill(c, jelly, mix(C.water, C.paper, .32));
  line(c, jelly, C.machine, 1.6);
  line(c, rim, wash(C.membrane, .18), 15);
  c.save();
  c.clip(rim);
  fill(c, rim, yolk);
  bloom(c, 132, 99, 166, 106, C.energy, .39, 47);
  bloom(c, -87, 137, 181, 90, C.paper, .74, 784);
  const rand = brushRandom(88);
  if (inside) {
    bloom(c, -40, -61, 154, 201, C.paper, .83, 82);
    bloom(c, 144, -128, 87, 155, C.proton, .21, 17);
    for (let i = 0; i < 174; i++) {
      const x = rand() * 400 - 200, y = rand() * 400 - 200;
      const r = 1 + rand() ** 4 * 9;
      const granule = oval(x, y, r, r * .76, rand() * tau);
      fill(c, granule, wash(i % 3 ? C.energy : C.paper, .29));
      line(c, granule, wash(umber, .18), .61);
    }
  } else {
    fill(c, "M-202 -206H202V-15Q183 5 169 13Q20 87 -136 40Q-178 27 -202 -6Z", umber);
    for (let i = 0; i < 142; i++) {
      const x = rand() * 400 - 200;
      bloom(c, x, 52 - .0015 * x * x + 7 * rand(), 6 + rand() * 13, 4 + rand() * 18, umber, .25, i + 1);
    }
    bloom(c, 76, -90, 180, 148, C.ink, .62, 43);
    bloom(c, -121, -144, 136, 102, C.dead, .42, 121);
  }
  for (let i = 0; i < 3900; i++)
    dot(c, rand() * 398 - 199, rand() * 398 - 199, .28 + 2.4 * rand() ** 4, wash(i % 4 ? C.ink : yolk, rand() * (inside ? .13 : .49)));
  for (let i = 0; i < 15; i++) {
    const cut = new Path2D();
    cut.arc(0, 0, 195 - i * 3, -.06 + i * .027, 1.28 - .03 * i);
    line(c, cut, wash(umber, .42), .83);
  }
  grain(c, rim, inside ? .35 : .87);
  c.restore();
  line(c, rim, umber, 2.6);
}));

// Project the first two cleavage planes onto the near hemisphere. Both
// start at the animal pole. The third cut runs just above the equator.
function furrows(c: Pen, divisions: number) {
  const tilt = .78, s = Math.sin(tilt), h = Math.cos(tilt);
  const path = new Path2D();
  const trace = (progress: number, point: (k: number) => [number, number]) => {
    if (progress <= 0) return;
    path.moveTo(...point(0));
    for (let i = 1; i <= 80; i++) path.lineTo(...point(i / 80 * clamp(progress)));
  };
  for (let j = 0; j < 4; j++) {
    const a = .77 + j * Math.PI / 2;
    const end = Math.atan2(s, -h * Math.cos(a));
    trace(divisions - j % 2, k => {
      const r = 198 * Math.sin(k * end);
      return [r * Math.sin(a), s * r * Math.cos(a) - h * 198 * Math.cos(k * end)];
    });
  }
  for (const d of [-1, 1]) {
    trace(divisions - 2, k => {
      const a = k * Math.acos(-s * .24 / h);
      return [d * 192.5 * Math.sin(a), s * 192.5 * Math.cos(a) - 46 * h];
    });
  }
  // Ink the whole network together so the incisions meet at their forks.
  c.save();
  c.clip(oval(0, 0, 198));
  for (const width of [36, 23, 15]) line(c, path, wash(C.ink, .17), width);
  c.save();
  c.translate(-4.1, -3);
  line(c, path, wash(yolk, .52), 4.5);
  c.restore();
  line(c, path, C.ink, 8);
  line(c, path, C.paper, 3.3);
  c.restore();
}

// Beyond eight cells, follow the tissue painting in sims/organizer. Keep the
// egg's light and dark poles so it remains recognisable during the time lapse.
function tissue(cells: number) {
  return cached("tissue" + cells, () => plate(440, 440, c => {
    c.drawImage(shell(false), 0, 0, 440, 440);
    c.translate(220, 220);
    const rim = oval(0, 0, 198);
    c.clip(rim);
    const cap = cellStamp(mix(umber, C.machine, .34)), pale = cellStamp(yolk);
    for (let i = 0; i < cells; i++) {
      const d = Math.sqrt((i + .5) / cells);
      const a = i * 2.4 + .015 * Math.sin(i * 9.31);
      const x = 199 * d * Math.cos(a), y = 199 * d * Math.sin(a);
      const size = (434 - 81 * d ** 5) / Math.sqrt(cells);
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(1 - .29 * d ** 4, 1);
      c.drawImage(y < 53 - .0016 * x * x ? cap : pale, -size / 2, -size / 2, size, size);
      c.restore();
    }
    bloom(c, -92, -146, 140, 85, C.paper, .25, 88);
    bloom(c, 121, 123, 131, 92, umber, .31, 22);
    grain(c, rim, .8);
    line(c, rim, umber, 4);
  }));
}

/** Keep the egg envelope at a fixed diameter throughout cleavage. */
export function egg(c: Pen, x: number, y: number, r: number, divisions = 0, inside = 0) {
  c.save();
  c.translate(x, y);
  c.scale(r / 213, r / 213);
  const show = (tile: HTMLCanvasElement) => c.drawImage(tile, -220, -220, 440, 440);
  if (inside < 1 && divisions < 4) show(shell(false));
  faded(c, inside, () => show(shell(true)));
  if (divisions > 0 && divisions < 4) furrows(c, divisions);
  if (divisions < 5) faded(c, ease(divisions, 3, 1), () => show(tissue(37)));
  faded(c, ease(divisions, 4, 1), () => show(tissue(376)));
  c.restore();
}

// As in the opening, exactly ten of the 33 × 22 eggs. The other stages
// illustrate possible stopping points, not a tally of the causes of failure.
const hatched = [2, 8, 15, 24, 30, 5, 10, 16, 22, 28].map((col, j) =>
  col + 33 * [3, 7, 2, 5, 8, 17, 13, 15, 19, 14][j]);
const examples = [345, 346, 347];
const spawn = Array.from({ length: 726 }, (_, i) => ({
  x: 353 + 18.5 * (i % 33 - 16), y: 273 + 17.4 * (Math.floor(i / 33) - 10),
  stage: (i * 17 + Math.floor(i / 33) * 13) % 5,
  stagger: .5 + .49 * Math.sin(i * 71.3),
}));

/** The field stays still as three examples in the middle come closer. */
export function clutch(c: Pen, t: number, select: number, early: number, failed: number, focus: number) {
  faded(c, 1 - ease(select, .44, .56), () => {
    for (const [i, { x, y, stage, stagger }] of spawn.entries()) {
      if (examples.includes(i) || hatched.includes(i)) continue;
      const gone = clamp(3 * select - stagger);
      const stamp = cached("stage" + stage, () => plate(30, 30, p => egg(p, 15, 15, 14, stage)));
      faded(c, 1 - .76 * gone, () => c.drawImage(stamp, x - 8, y - 8, 16, 16));
    }
    const digits = { size: 43, weight: 650 };
    say(c, "716", 353, 51, digits);
    say(c, "10", 802, 51, digits);
    for (let j = 0; j < hatched.length; j++) {
      c.save();
      c.translate(706 + j % 2 * 106 + 5 * Math.sin(t + j), 122 + Math.floor(j / 2) * 76 + 5 * Math.cos(t + j));
      c.rotate(.16 * Math.sin(j * 4 + t));
      c.scale(.105, .105);
      tadpole(c, t * .56 + j, true);
      c.restore();
    }
  });
  for (const [j, i] of examples.entries()) {
    const side = j - 1, r = lerp(8, 134, select);
    const x = lerp(spawn[i].x, 480 + side * 302, select), y = lerp(spawn[i].y, 264, select);
    const alpha = side ? (1 - focus) * (1 - failed * .78) : 1;
    faded(c, alpha, () => egg(c, x, y, side ? r : lerp(r, 225, focus), Math.max(0, side) * 2 * early));
  }
}
