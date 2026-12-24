// A millimetre of tissue. A body metres thick. Back to one cell, waiting.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oxygenProfile } from "../../sims/oxygen-field";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";
import { endCard } from "../replicators/finale";
import { molecules, water } from "../replicators/finale-art";
import { child } from "./ending-child";
import { walk } from "./elephant-art";

const { sin, cos, PI } = Math;
const honey = mix(C.energy, C.proton, .4), slate = mix(C.membrane, C.ink, .47);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("finale", zh, en);
  return {
    start: m("finale"), big: a("身体一大", "once a body gets big"),
    air: a("氧气光靠自己散开", "Oxygen drifting on its own"), body: a("在你的身体里", "inside a body like yours"),
    distance: a("走不了一毫米", "before it has gone a millimeter"), used: a("就用完了", "is used up"),
    elephant: a("那么大的一头大象", "So in something the size of an elephant"),
    inside: a("怎么让最里面的细胞", "how does a cell deep inside"),
    breathe: a("也喘得上气", "ever get to breathe"), next: a("下一集", "Next time"),
    // The shared card opens its title half a second into the water shot.
    card: a("从小鼠到大象", "Mice and Elephants") - .5, out: m.end("end"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t >= p.card) return endCard(c, t, p.card, p.out, tr("从小鼠到大象", "Mice and Elephants"),
    () => waiting(c, t, p));
  const open = ease(t, p.elephant, .62);
  const dive = glide(t, p.inside, Math.max(p.inside + 2.35, p.breathe + .63));
  if (open && dive < .85) savanna(c, t - p.elephant, dive);
  faded(c, 1 - open, () => tissue(c, t, p));
  if (dive > .27) inside(c, t, p, dive);
  const dawn = ease(t, p.start, 1.64);
  if (dawn < 1) {
    const age = p.start - m("recap", "最后", "And in the end");
    const asleep = cached("last breath", () => plate(W, H, q => child(q, age)));
    faded(c, 1 - dawn, () => c.drawImage(asleep, 0, 0, W, H));
  }
}

// A gentler acceleration when many small neighbours pass the lens.
function glide(t: number, from: number, to: number) {
  return .5 - .5 * cos(PI * clamp((t - from) / (to - from)));
}

// The same tissue at the two ends of the shot. Neighbours use the shared cell
// painter on dry plates, to keep the live organelles of the cell in focus distinct.
function neighbour(c: Pen, x: number, y: number, size: number, i: number, alpha: number) {
  if (x + size < 0 || x - size > W || y + size < 0 || y - size > H || alpha < .003) return;
  const image = cached("hepatocyte-" + i, () => plate(158, 158, q =>
    animalCell(q, 79, 79, 150, { shape: "liver", cut: .69, angle: .07 * sin(i * 8), t: i * 2.4 })));
  const tile = size > 55 ? image : cached("distant-" + i, () => plate(34, 34, q => {
    q.imageSmoothingQuality = "high";
    q.drawImage(image, 0, 0, 34, 34);
  }));
  const d = size * 158 / 150;
  faded(c, alpha, () => c.drawImage(tile, x - d / 2, y - d / 2, d, d));
}

// A representative dose. Its molecules are enlarged. Where they are used
// follows the uptake in a supplied slab, in mm and s, as in sims/oxygen.ts.
function absorption() {
  const slab = oxygenProfile("sheet", 1, .002, .04, .04);
  for (let i = 0; i < 600; i++) slab.step(.22);
  let total = 0;
  const uptake = slab.c.reverse().map(v => total += v / (.04 + v));
  return Array.from({ length: 7 }, (_, i) => {
    const q = ((i * 2) % 7 + .5) / 7;
    return uptake.findIndex(v => v / total >= q) / (uptake.length - 1);
  });
}
const depths = absorption();
const edge = 207, mm = 672;

function tissue(c: Pen, t: number, p: Plan) {
  const widen = glide(t, p.big, p.air + .16);
  const scale = Math.min(p.used, p.distance);
  const retreat = glide(t, p.air + .16, scale);
  const size = (396 * (146 / 396) ** widen) * (21.4 / 146) ** retreat;
  const left = lerp(282, edge, widen), y = 267 + 24 * retreat;
  const start = ease(t, p.start + .3, 1.55);
  c.drawImage(ground("paper"), 0, 0, W, H);
  const rand = brushRandom(7271);
  for (let col = 0; col < 44; col++) {
    const x = left + (.5 + .843 * col) * size;
    for (let row = -7; row <= 7; row++) {
      if (!col && !row) continue;
      const u = x + .042 * size * (rand() - .5);
      const v = y + (.95 * (row + .5 * (col % 2)) + .037 * (rand() - .5)) * size;
      const mist = 1 - ease(Math.abs(v - y), 93 + rand() * 25, 78);
      const depth = .69 + .27 * rand() - .47 * ease(u - left, 20, 293);
      neighbour(c, u, v, size, (col + row + 8) % 4, start * depth * lerp(1, mist, retreat));
    }
  }
  animalCell(c, left + size / 2, y, size, { shape: "liver", t: t - p.start, alpha: 1 - .13 * retreat });
  const named = ease(t, p.air, .52);
  // English mentions uptake before it gives the distance.
  const used = Math.max(p.used, p.distance + 1.14);
  faded(c, named, () => {
    const k = glide(t, p.air + .2, lerp(p.body, used, .92));
    depths.forEach((depth, i) => {
      const a = i * 2.4, dt = t - p.air;
      const drift = 12 * sin(3.7 * dt + a) + 5 * cos(6.5 * dt + i);
      const u = lerp(i % 2 ? 145 : 66, left + depth * mm + 9, k) + drift;
      const v = y + (i - 3) * 41 + 7 * cos(3.1 * dt + i) + 4 * sin(5 * dt + a);
      const r = lerp(13 + (i % 3) * 2, 10.5, retreat);
      const spent = ease(t, used - .12 + 4.3 * depth, .6);
      faded(c, 1 - spent, () => oxygen(c, u, v, r * (1 - .55 * spent), { angle: a + .48 * sin(3 * dt + a) }));
    });
    say(c, tr("氧气", "Oxygen"), 109, 83, { size: 31, weight: 650, color: mix(C.ink, C.selfish, .66), alpha: 1 - ease(t, used, .6) });
  });
  faded(c, ease(t, scale, .46) * (1 - ease(t, p.elephant - .19, .37)), () => {
    line(c, `M${edge} 114V83H469M617 83H${edge+mm}V114`, C.ink, 2.5);
    say(c, tr("1 毫米", "1 mm"), edge + mm / 2, 81, { size: 39, weight: 650 });
  });
}

// Long planes of colour recede into the mist. The near grasses and the far
// trees travel at different speeds as we keep pace with the animal.
function thorn(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const ink = mix(slate, C.dead, .36);
  fill(c, "M-6 5Q2-36-16-60L-66-96L-11-65L-22-110L-4-67L4-50L39-95L19-60L84-99L16-51Q1-27 7 5Z", ink);
  const rand = brushRandom(76);
  for (let i = 0; i < 97; i++) {
    const u = rand() * 193 - 88;
    bloom(c, u, -100 + .0013 * u * u + 17 * rand(), 7 + 14 * rand(), 6 + 3 * rand(), ink, .51, 21 + i);
  }
  c.restore();
}

function valley() {
  return plate(1140, H, c => {
    c.drawImage(ground("paper"), 0, 0, 1140, H);
    bloom(c, 127, 41, 557, 177, C.membrane, .17, 14);
    bloom(c, 580, 156, 491, 195, C.energy, .22, 25);
    bloom(c, 935, 178, 255, 197, C.proton, .23, 36);
    bloom(c, 949, 117, 139, 139, C.energy, .17, 62);
    dot(c, 943, 138, 63, mix(C.paper, C.energy, .08));
    const sun = new Path2D();
    sun.arc(943, 138, 63, 0, 2 * PI);
    grain(c, sun, .12);
    const rand = brushRandom(15);
    for (let i = 0; i < 3; i++) {
      const path = new Path2D("M0 544");
      for (let x = 0; x <= 1140; x += 4) {
        path.lineTo(x, 213 + 47 * i + 59 * sin(x / 263 + 2.1 * i - 1.8)
          + 22 * cos(x / 87 - i) + 6 * sin(x / 39) + 4 * rand());
      }
      path.lineTo(1140, 544);
      if (!i) fill(c, path, mix(C.paper, honey, .16));
      fill(c, path, wash(slate, .17 + .05 * i));
      c.save();
      c.clip(path);
      for (let j = 0; j < 11; j++) bloom(c, rand() * 1176, 241 + 64 * i + rand() * 91, 214, 66, C.paper, .26, j + 46);
      grain(c, path, .26);
      c.restore();
    }
    thorn(c, 150, 368, .84);
    thorn(c, 34, 360, .42);
    thorn(c, 1024, 377, .55);
    for (let i = 0; i < 14; i++) bloom(c, i * 90, 385 + 32 * rand(), 179, 52, C.paper, .64, i + 11);
    bloom(c, 841, 484, 555, 92, honey, .58, 82);
    bloom(c, 255, 492, 434, 75, C.energy, .52, 44);
    bloom(c, 535, 511, 757, 64, C.ink, .36, 51);
  });
}

function grass() {
  return plate(1470, 189, c => {
    const rand = brushRandom(151);
    for (let i = 0; i < 32; i++) {
      bloom(c, i * 48, 144 + rand() * 15, 111, 31, i % 3 ? C.ink : C.energy, .27, i + 68);
    }
    for (let i = 0; i < 378; i++) {
      const x = 1470 * rand(), y = 105 + 94 * rand();
      const ink = mix(i % 6 ? C.ink : C.proton, C.energy, .16 + .58 * rand());
      const high = 17 + 64 * rand() ** 3;
      for (let j = 0; j < 7; j++) {
        const w = 44 * (rand() - .31), h = high * (.4 + .65 * rand());
        const a = x + w * .32;
        fill(c, `M${x} ${y}Q${a} ${y-h*.75} ${x+w} ${y-h}Q${a+2} ${y-h*.75} ${x+2} ${y}Z`, wash(ink, .52));
        if (j === 1) {
          line(c, `M${x} ${y}Q${a} ${y-h*.75} ${x+w} ${y-h}`, wash(ink, .61), .86);
          line(c, `M${x+w} ${y-h}l${w*.32} -11`, wash(ink, .76), 2.1);
        }
      }
    }
  });
}

function savanna(c: Pen, seconds: number, dive: number) {
  const moved = 36 * seconds, sky = cached("valley", valley);
  const x = 485 + 16 * (seconds - 1.6), y = 229;
  camera(c, lerp(480, x, dive), lerp(270, y, dive), 9 ** dive, () => {
    c.drawImage(sky, -74 - moved * .17, 0, 1140, H);
    c.save();
    c.translate(x, y);
    c.scale(.745, .745);
    c.translate(-445, -354);
    bloom(c, 486, 693, 343, 23, C.ink, .54, 37);
    walk(c, seconds);
    c.restore();
    const mist = cached("mist", () => plate(1350, 160, q => {
      for (let i = 0; i < 13; i++) bloom(q, i * 106, 84 + 16 * sin(i * 5), 222, 33 + 12 * cos(2 * i), C.paper, .22, i + 73);
    }));
    c.drawImage(mist, -130 - moved * .38, 328, 1350, 160);
    faded(c, .3, () => c.drawImage(mist, -560 + moved * .2, 239, 953, 184));
    c.drawImage(cached("grass", grass), -30 - moved * 1.45, 393, 1470, 189);
  });
}

function inside(c: Pen, t: number, p: Plan, dive: number) {
  const dark = glide(dive, .27, .85), sea = glide(t, p.next, p.card - .16);
  faded(c, dark, () => c.drawImage(ground("night"), 0, 0, W, H));
  const size = 378 * 17 ** (dive - 1);
  const rand = brushRandom(272);
  if (sea < 1) for (let i = -12; i <= 12; i++) {
    for (let j = -8; j <= 8; j++) {
      if (!i && !j) continue;
      const x = 480 + .843 * size * i, y = 269 + .95 * size * (j + .5 * (Math.abs(i) % 2));
      neighbour(c, x, y, size, (i + j + 20) % 4, dark * (.08 + .16 * rand()) * (1 - sea));
    }
  }
  faded(c, sea, () => {
    water(c, t);
    molecules(c, t);
  });
  faded(c, dark, () => waiting(c, t, p, size));
}

function waiting(c: Pen, t: number, p: Plan, size = 378) {
  const away = ease(t, p.next + .38, p.card - p.next + .82);
  const pulse = .6 + .14 * cos((t - p.breathe) * 2.58);
  animalCell(c, 480, lerp(269, 272, away), lerp(size, 94, away), { shape: "liver", t: t - p.start, alpha: pulse });
}
