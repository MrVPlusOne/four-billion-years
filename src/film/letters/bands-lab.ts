// A tube of reference DNA, then one sample per generation. Depth, never
// darkness of the whole band, tells how much heavy material is in a molecule.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, flask, pipette, testTube } from "../cells";
import { fission, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread, letter } from "../molecules";

const { cos, sin, PI } = Math;
const dark = mix(C.membrane, C.ink, .77), pale = mix(C.electron, C.paper, .68);
const edge = mix(C.membrane, C.ink, .55);
const bases = ["ATGC", "TACG"];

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
    faded(c, 1 - k, () => base(c, left + (i + .5) * pitch, y + dir * pitch * (.59 + k), row, i % 4, old, pitch));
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

function culture(c: Pen, t: number, fed: number, swapped: number, divide: number, ink: string) {
  pipette(c, 216, 64, 282, { colour: ink, t, angle: .36, level: .76 });
  flask(c, 216, 296, 411, { colour: ink, level: .52 + .09 * fed - .105 * sin(PI * swapped), t });
  // One drop at a time passes through the long neck of the flask.
  for (let j = 0; j < 3; j++) {
    const u = (t * .75 + j / 3) % 1, r = 4 + 4 * (j === 0 ? 1 : 0);
    const path = oval(216 + 6 * sin(5 * u + j), 72 + 219 * u * u, r, r * 1.33);
    fill(c, path, ink);
    line(c, path, edge);
  }
  const random = brushRandom(318);
  for (let i = 0; i < 22; i++) {
    const y = 329 + 132 * random(), x = 216 + (random() - .5) * (68 + .96 * (y - 308));
    bacterium(c, x + 5 * sin(t * .7 + i), y + 7 * cos(t + i), 22 + 10 * random(),
      { t, angle: random() * PI + .2 * cos(t + i), pinch: divide, cut: 0 });
  }
}

function closeUp(c: Pen, t: number, stain: number, divide: number, food: string, letters: number) {
  const circle = oval(654, 264, 227);
  c.save();
  c.clip(circle);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  // The bacteria at the rim are out of focus.
  for (const [x, y, a] of [[514, 99, -.71], [865, 182, .86], [629, 481, .36], [403, 365, 1.23]]) {
    bacterium(c, x, y + 9 * sin(t * .6 + x), 216, { angle: a, t, cut: .35, alpha: .34 * (1 - letters), pinch: divide });
  }
  const rand = brushRandom(73);
  for (let i = 0; i < 68; i++) {
    const x = 435 + 441 * rand(), y = 44 + 444 * rand();
    c.save();
    if (y > 224) c.globalAlpha *= 1 - .9 * letters;
    const path = oval(x + 8 * sin(i + t), y + 10 * cos(i + t * .6), 2 + 4 * rand());
    fill(c, path, food);
    line(c, path, wash(edge, .65), .9);
    c.restore();
  }
  c.translate(654, 264 - letters * 100);
  c.rotate(-.19 * (1 - letters));
  const size = lerp(350, 246, divide) - 32 * letters;
  bacterium(c, 0, 0, size, { t, cut: 0, pinch: divide, width: 161 - 28 * divide - 28 * letters });
  const { copy, gap } = fission(divide);
  const spread = size * (50 + 27 * divide + gap) / 200 * copy;
  const r = size * lerp(.31, .18, copy);
  for (const s of [-1, 1]) {
    const path = new Path2D();
    for (let j = 0; j <= 180; j++) {
      const a = j * PI / 90;
      path.lineTo(s * spread + r * (cos(a) + .12 * sin(5 * a + t)),
        (36 - 8 * copy - 6 * letters) * (sin(a) + .35 * sin(8 * a + t * s)));
    }
    path.closePath();
    dnaThread(c, path, 7 + 5 * stain - 5 * divide, { t, ink: mix(mix(pale, dark, stain), C.machine, divide), alpha: s > 0 ? copy : 1 });
  }
  c.restore();
  line(c, circle, edge, 2.3);
  line(c, oval(654, 264, 232), wash(edge, .5), .85);
}

export function feeding(c: Pen, t: number, m: Moments) {
  const food = m("heavy", "他们先给细菌", "First they fed");
  const heavy = m("heavy", "重一点", "slightly heavier");
  const stain = m("heavy", "养到", "until all");
  const light = m("heavy", "突然换成", "they switched");
  const copy = m("heavy", "等它们", "and waited");
  const old = m("heavy", "旧的字母重", "old letters");
  const fresh = m("heavy", "新的字母轻", "new ones");
  const switched = ease(t, light, .61), pinch = ease(t, copy, old - copy - .2);
  const detail = ease(t, food - .36, .78), letters = ease(t, old - .6, .85);
  const fed = ease(t, heavy, .8);
  const ink = mix(mix(C.water, dark, fed), pale, switched);
  culture(c, t, fed, switched, pinch, ink);
  faded(c, 1 - detail, () => {
    say(c, "1958", 635, 251, { size: 84, weight: 550, serif: true });
  });
  faded(c, detail, () => {
    line(c, "M280 379L476 115M280 391L524 454", wash(edge, .65), 1.2);
    closeUp(c, t, ease(t, stain, 1.24), pinch, ink, letters);
  });
  for (let i = 0; i < 2; i++) {
    const word = i ? tr("轻", "light") : tr("重", "heavy");
    const start = i ? light : heavy;
    faded(c, during(t, start, i ? old : light + .32), () => {
      say(c, word, 133, 206, { size: 26, weight: 650, align: "right" });
      line(c, "M143 206H185", edge, 1.6);
    });
    faded(c, ease(t, i ? fresh : old), () => {
      const y = 265 + i * 86;
      for (let j = 0; j < 4; j++) base(c, 624 + j * 57, y, 0, j, !i, 50);
      say(c, i ? tr("新 · 轻", "new · light") : tr("旧 · 重", "old · heavy"), 585, y, { size: 21, weight: 650, align: "right" });
    });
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

function centrifuge(c: Pen, t: number, spin: number) {
  c.save();
  c.translate(295, 264);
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
      strokes.moveTo(295 + r * cos(a), 264 + r * sin(a));
      strokes.arc(295, 264, r, a, a + .3 + (i % 3) * .15);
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

export function heights(c: Pen, x: number, fraction: number) {
  const y = depth(fraction);
  line(c, `M${x - 113} ${y}h48`, C.inkSoft, 2);
  say(c, fraction ? tr("重", "heavy") : tr("轻", "light"), x - 127, y, { size: 27, weight: 650, align: "right" });
}

export function reference(c: Pen, t: number, m: Moments) {
  const spin = m("heavy", "放进机器", "Spin the DNA");
  const low = m("heavy", "重的 DNA", "heavy kind"), high = m("heavy", "轻的浮得高", "light kind");
  const ask = m("bands", "抄完一遍以后", "After one round");
  const show = ease(t, m("bands"), 1.5), clear = ease(t, ask - .68, .6);
  const x = lerp(786, 489, show);
  faded(c, 1 - ease(t, m("bands"), .6), () => centrifuge(c, t, spin));
  tube(c, x, t);
  for (const f of [1, 0]) {
    const at = f ? low : high;
    faded(c, 1 - clear, () => {
      gather(c, t, x, f, ease(t, at, 1.24));
      faded(c, ease(t, m("bands") + .51, 1), () => {
        const y = depth(f);
        line(c, `M${x + 70} ${y}H${x + 133}`, C.machine, 1.6);
        const pieces = Array(8).fill(!!f);
        for (const row of [0, 1]) strand(c, x + 263, y, 238, pieces, row);
      });
    });
    faded(c, ease(t, at, .48), () => heights(c, x, f));
  }
}
