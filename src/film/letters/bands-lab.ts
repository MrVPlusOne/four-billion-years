// DNA stained by weight, the rotor that sorts it, and a tube with its bands.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { testTube } from "../cells";
import { oval } from "../cells-art";
import { C, cached, ease, faded, lerp, mix, say, wash } from "../kit";
import { letter } from "../molecules";

const { cos, sin, PI } = Math;
export const dark = mix(C.membrane, C.ink, .77), pale = mix(C.electron, C.paper, .68);
const edge = mix(C.membrane, C.ink, .55);
// These eight pairs read the same from either end, so that either side of the zipper can lie below.
const bases = ["ATGCGCAT", "TACGCGTA"];

// Keep the shape of each letter. For this experiment we stain by mass
// instead of by base. Two fine cuts in the dark stain survive in greyscale.
function stain(row: number, i: number, heavy: boolean) {
  return cached(`nitrogen-${row}-${i}-${heavy}`, () => plate(50, 84, p => {
    // Trace the actual tooth and socket with a narrow border of ink.
    const mask = plate(50, 84, q => {
      letter(q, 25, 42, 48, { up: !!row, base: bases[row][i] });
      q.globalCompositeOperation = "source-in";
      q.fillStyle = heavy ? dark : pale;
      q.fillRect(0, 0, 50, 84);
    });
    p.drawImage(mask, 0, 0, 50, 84);
    p.globalCompositeOperation = "source-atop";
    const body = new Path2D("M0 0H50V84H0Z");
    bloom(p, 12, 20, 19, 27, C.card, heavy ? .14 : .46, 5 + i);
    bloom(p, 42, 55, 39, 30, heavy ? C.ink : C.electron, .21, 42 + i);
    grain(p, body, .5);
    if (heavy) line(p, row ? "M6 57l14 11M5 63l8 6" : "M29 16l15 12M36 15l11 9", wash(C.paper, .68), 1.4);
    const q = mask.getContext("2d")!;
    q.globalCompositeOperation = "source-in";
    q.fillStyle = heavy ? C.ink : edge;
    q.fillRect(0, 0, 50, 84);
    p.globalCompositeOperation = "destination-over";
    for (const dx of [-1.3, 1.3]) for (const dy of [-1.3, 1.3]) p.drawImage(mask, dx, dy, 50, 84);
  }));
}

function base(c: Pen, x: number, y: number, row: number, i: number, heavy: boolean, pitch: number) {
  c.save();
  c.translate(x, y);
  c.scale(pitch / 48, pitch / 48);
  c.drawImage(stain(row, i, heavy), -25, -42, 50, 84);
  say(c, bases[row][i], 0, row ? 4 : -4, { size: 31, weight: 650, halo: false, color: heavy ? C.card : C.ink });
  c.restore();
}

/** Each of the model's four sections is represented by two letters. */
export function strand(c: Pen, x: number, y: number, width: number, pieces: boolean[], row: number, progress = 1) {
  const n = 8, pitch = width / n, dir = row ? 1 : -1;
  const left = x - width / 2;
  const raised = (i: number) => 1 - ease(progress, .4 * i / n, .6);
  for (let i = 0; i < n; i++) {
    const k = raised(i), old = pieces[row * 4 + Math.floor(i * 4 / n)];
    faded(c, 1 - k, () => base(c, left + (i + .5) * pitch, y + dir * pitch * (.59 + k), row, i, old, pitch));
  }
  const back = y + dir * pitch * 1.2, stock = pieces.slice(row * 4, row * 4 + 4);
  const extent = width * ease(progress, .32, .68);
  for (let i = 0; i < 4;) {
    const a = left + width * i / 4, old = stock[i];
    // Draw a continuous edge all the way to the next change of stain.
    do { i++; } while (i < 4 && stock[i] === old);
    const b = Math.min(left + width * i / 4, left + extent);
    if (b <= a) break;
    line(c, `M${a} ${back}H${b}`, edge, .28 * pitch + 1.6);
    line(c, `M${a} ${back}H${b}`, old ? dark : pale, .28 * pitch);
    line(c, `M${a} ${back - pitch * .05}H${b}`, wash(C.paper, .4), .053 * pitch);
  }
}

function rotor() {
  return cached("centrifuge", () => plate(490, 490, p => {
    p.translate(245, 245);
    const drum = oval(0, 0, 238);
    fill(p, drum, mix(C.machine, C.paper, .48));
    p.save();
    p.clip(drum);
    bloom(p, -89, -96, 161, 110, C.paper, .59, 63);
    bloom(p, 142, 154, 202, 151, C.ink, .43, 18);
    grain(p, drum, .78);
    const cuts = new Path2D();
    for (let i = 0; i < 124; i++) {
      const a = .1 + i * .019;
      cuts.moveTo(222 * cos(a), 222 * sin(a));
      cuts.lineTo(237 * cos(a), 237 * sin(a));
    }
    hatch(p, drum, cuts, wash(C.ink, .45));
    p.restore();
    line(p, drum, edge, 2);
    for (const r of [232, 222, 210, 194, 187, 63, 59]) line(p, oval(0, 0, r), edge, r === 210 ? 17 : 1.6);
    line(p, oval(0, 0, 210), wash(C.paper, .37), 2.6);
    for (let i = 0; i < 8; i++) {
      p.rotate(PI / 4);
      const slot = new Path2D();
      slot.roundRect(-27, 72, 54, 107, 25);
      fill(p, slot, dark);
      line(p, slot, C.ink, 2.1);
      line(p, oval(0, 116, 22, 38), C.machine, 5);
      testTube(p, 0, 124, 113, { level: .62, colour: pale });
      const cap = oval(0, 77, 18, 12);
      fill(p, cap, C.machine);
      line(p, cap, C.ink);
      line(p, oval(0, 77, 12, 8), C.water);
      line(p, "M-3 227H3", edge, 2);
    }
    const nut = new Path2D("M-35 0L-17-30H17L35 0L17 30H-17Z");
    fill(p, nut, dark);
    line(p, nut, C.ink, 2);
    line(p, oval(0, 0, 14), C.machine, 8);
    dot(p, 0, 0, 7, C.ink);
  }));
}

/** The rotor from above, at rest until second `spin`. */
export function centrifuge(c: Pen, t: number, spin: number) {
  c.save();
  c.translate(480, 264);
  const time = Math.max(0, t - spin);
  const angle = 3.4 * (time - .6 * (1 - Math.exp(-time / .6)));
  c.rotate(angle);
  c.drawImage(rotor(), -245, -245, 490, 490);
  // A short exposure keeps the repeated slots from flickering at speed.
  faded(c, .39 * ease(time, .25, .88), () => {
    c.rotate(-.036);
    c.drawImage(rotor(), -245, -245, 490, 490);
  });
  c.restore();
  faded(c, .76 * ease(time, .4), () => {
    const strokes = new Path2D();
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4 + angle * .43, r = 118 + 6 * i;
      strokes.moveTo(480 + r * cos(a), 264 + r * sin(a));
      strokes.arc(480, 264, r, a, a + .3 + (i % 3) * .15);
    }
    line(c, strokes, C.paper, 2);
  });
}

export const depth = (fraction: number) => 147 + 240 * fraction;

export function tube(c: Pen, x: number, t: number) {
  c.save();
  c.translate(x, 276);
  c.scale(1.39, 1);
  testTube(c, 0, 0, 432, { t, level: .98, colour: mix(C.water, C.membrane, .14) });
  c.restore();
}

// Trace a whole suspension into a band. Its scatter narrows, then diffusion
// leaves a shallow bell-shaped profile like the one in the course figure.
export function gather(c: Pen, t: number, x: number, fraction: number, k: number) {
  const rand = brushRandom(241 + 16 * fraction), level = depth(fraction);
  faded(c, (1 - .84 * k) * .72, () => {
    for (let i = 0; i < 124; i++) {
      const px = x + 129 * (rand() - .5) + 2.1 * sin(1.3 * t + i);
      const initial = 117 + 315 * rand();
      const target = level + 10 * (rand() + rand() - 1);
      const py = lerp(initial, target, k) + 2.5 * sin(1.7 * t + 8 * i);
      dot(c, px, py, 1.7 + rand() * 1.2, fraction === 1 ? dark : edge);
    }
  });
  faded(c, ease(k, .31, .69), () => {
    c.beginPath();
    c.rect(x - 68, 107, 136, 337);
    c.clip();
    const spread = 30 + 145 * (1 - k);
    const density = c.createLinearGradient(x, level - spread, x, level + spread);
    for (let i = -24; i <= 24; i++) {
      density.addColorStop(.5 + i / 48, wash(dark, .94 * Math.exp(-i * i / 55)));
    }
    c.fillStyle = density;
    c.fillRect(x - 67, level - spread, 134, 2 * spread);
  });
}
