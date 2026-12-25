// The film's title, written over the bubbles of the shaken jar, and the first soup: dawn at the seaward lip of a volcanic spring.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { titleCard } from "../replicators/origin";
import { paint as jar } from "./jar";
import { afloat } from "./jar-wall";
import { paint as next } from "./swarm";

const sea = 174, sun = 610;
const night = mix(C.ink, C.membrane, .23), basalt = mix(C.ink, C.machine, .13);
const flame = mix(C.proton, C.energy, .48), straw = mix(C.energy, C.paper, .68);
const mist = mix(C.machine, C.water, .73), turquoise = mix(C.reporterA, C.ok, .25);

export function paint(c: Pen, t: number, m: Moments) {
  const hook = m("hook"), into = ease(t, hook - .55, INTO + .55);
  if (into > 0) throughRing(c, t, m, into);
  else jar(c, t, m);
  titleCard(c, t, m("title") - .35, m("hook"), tr("四十亿年", "Four Billion Years"), tr("第二集 · 一锅沸腾的汤", "Episode 2 · A Boiling Soup"));
}

/** How long after the next line begins the camera is through the ring. */
export const INTO = .9;

/** From the night in the jar into the daylight of the film: the camera falls into the ring, and what the ring holds is the next picture. */
function throughRing(c: Pen, t: number, m: Moments, into: number) {
  const { x, y, r } = afloat(t), zoom = 2 ** (3.75 * into), wide = r * zoom;
  const cx = lerp(x, W / 2, into), cy = lerp(y, H / 2, into);
  c.save();
  c.translate(cx, cy);
  c.scale(zoom, zoom);
  c.translate(-x, -y);
  jar(c, t, m);
  c.restore();
  // The picture fills the ring from the first moment and grows with it to the full frame.
  const size = clamp(2.8 * wide / H, .1, 1), centred = clamp(2 * size - 1);
  faded(c, ease(into, .04, .3), () => {
    c.beginPath();
    c.arc(cx, cy, wide, 0, 2 * Math.PI);
    c.clip();
    c.translate(lerp(cx, W / 2, centred), lerp(cy, H / 2, centred));
    c.scale(size, size);
    c.translate(-W / 2, -H / 2);
    next(c, Math.max(t, m("hook")), m);
  });
}

/** Four billion years ago. The voice says there was a soup, and here it is. */
export function firstSoup(c: Pen, t: number, m: Moments) {
  const at = m("bags"), to = m("bags", "里面的分子", "So back to that soup") + 1, age = t - at;
  // The far sea moves much less than the rim. Ease closer as the last large bubble rises.
  const push = ease(t, at - 2, to - at + 4), close = ease(t, to - 2.2, 2.8);
  camera(c, 480 + 6 * push, 270 + 6 * push + 22 * close, 1 + .04 * push + .08 * close, () => {
    c.drawImage(dawn(), 0, 0, W, 260);
    eruption(c, age);
    reflection(c, age, sea, 221, .3);
  });
  camera(c, 480 + 10 * push + 32 * close, 270 + 11 * push + 30 * close, 1 + .15 * push + .6 * close, () => {
    c.drawImage(spring(), 0, 0, W, H);
    reflection(c, age, 231, 369, 1);
    vapour(c, age, 246, 248, 182, 1);
    vapour(c, age, 670, 255, 289, 2);
    vapour(c, age, 439, 247, 119, 3);
    // A low veil drifts along the sill, between the vents and the open sea.
    for (let i = 0; i < 18; i++) {
      const x = i * 66 - 149 + age * 15, y = 191 + 12 * Math.cos(i * 31 + age * .73);
      faded(c, .23, () => c.drawImage(tuft(i % 3 ? C.paper : mist, i % 4), x, y, 193, 76));
    }
    boiling(c, age);
    vapour(c, age, 24, 373, 314, 4);
    vapour(c, age, 832, 374, 193, 5);
    c.drawImage(near(), 0, 364, W, 176);
  });
}

function washDown(c: Pen, top: number, bottom: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, top, 0, bottom);
  for (const [k, ink] of stops) g.addColorStop(k, ink);
  c.fillStyle = g;
  c.fillRect(0, top, W, bottom - top);
}

const dawn = () => cached("dawn", () => plate(W, 260, c => {
  const rand = brushRandom(72);
  c.drawImage(ground("night"), 0, 0, W, H);
  washDown(c, 0, sea, [[0, wash(night, .45)], [.52, C.machine], [.93, mix(C.proton, C.paper, .41)], [1, straw]]);
  for (let i = 0; i < 27; i++) {
    bloom(c, sun, sea, 431 - 15 * i, 199 - 6 * i, i < 15 ? C.proton : straw, .1, i + 9);
  }
  grain(c, new Path2D("M0 0H960V174H0Z"), .35);
  // Low, broken banks of cloud. Just their ragged undersides catch the light.
  for (const [x, y, w, h] of [[153, -7, 483, 83], [872, -14, 244, 110], [334, 66, 155, 39], [4, 81, 135, 52]]) {
    for (let i = 0; i < 200; i++) {
      const u = rand() * 2 - 1, v = rand();
      const edge = h * Math.sqrt(1 - u * u) * (.86 + .18 * Math.sin(7 * u + x) + .09 * Math.cos(16 * u + y));
      const size = (.14 + .26 * rand()) * edge;
      const ink = mix(mix(C.machine, flame, .58), night, clamp(.94 - v ** 4));
      bloom(c, x + w * u, y + edge * (v - .23), 9 + size * 1.52, 2 + size * .76, ink, .2 + .42 * rand(), i + 39);
    }
  }
  faded(c, .9, () => {
    c.globalCompositeOperation = "screen";
    c.drawImage(tuft(flame, 2), sun - 231, -21, 462, 318);
  });
  dot(c, sun, 148, 55, mix(straw, C.paper, .86));
  for (let i = 0; i < 58; i++) {
    const u = rand(), y = i % 3 ? 146 : 158, x = i % 3 ? 798 - 206 * u : 446 + 141 * u;
    bloom(c, x, y + 4 * rand(), 12 + 62 * rand(), 1 + 5 * (1 - u), mix(C.machine, flame, u), .18, i + 20);
  }
  // Headlands through ash haze, and the island behind the spring.
  fill(c, "M0 118L37 134L59 132L85 141L200 155L307 149L357 156L380 153L411 159L452 152L473 157L499 156L572 175H0Z M658 175L738 152L776 148L836 125L960 102V175Z", wash(C.machine, .52));
  const cone = new Path2D("M0 174L57 154L88 140L95 141L122 127L155 103L179 78L189 75L200 78L215 76L229 92L238 96Q260 121 294 135L342 154L410 168L452 175Z");
  c.save();
  c.clip(cone);
  washDown(c, 72, sea, [[0, basalt], [.65, night], [1, mix(C.machine, C.dead, .32)]]);
  for (let i = 0; i < 43; i++) bloom(c, 331 * rand(), 96 + 77 * rand(), 48, 25, i % 2 ? C.ink : C.machine, .2, i + 1);
  for (let i = 0; i < 74; i++) {
    const slope = rand() * 2 - 1, x = 198 + slope * 22;
    const ink = slope > 0 ? straw : C.ink;
    line(c, `M${x} ${75 + 12 * rand()}q${slope * 48} ${58 + 18 * rand()} ${slope * 252} 103`, wash(ink, .06 + .29 * rand()), .5 + rand());
  }
  grain(c, cone, .54);
  const lava = "M199 76L205 89L204 92L213 99L218 111L224 114L229 121L244 129L249 138L270 149 M213 99L212 112L217 121";
  line(c, lava, wash(C.proton, .66), 3.3);
  line(c, lava, mix(flame, C.paper, .33), 1.15);
  c.restore();
  line(c, "M179 78L189 75L200 78L215 76", straw, 1.6);
  washDown(c, sea, 260, [[0, mix(C.machine, straw, .46)], [.23, night], [1, basalt]]);
  for (let i = 0; i < 450; i++) {
    const x = rand() * W, y = sea + 43 * rand();
    line(c, `M${x} ${y}q9 ${-rand() * 2} ${10 + rand() * 39} 0`, wash(i % 3 ? mist : night, rand() * .45), .85);
  }
  grain(c, new Path2D("M0 174H960V259H0Z"), .34);
}));

// A brushful of light or dark pigment, frayed at the edges.
const tuft = (ink: string, seed: number) => cached(`tuft-${ink}-${seed}`, () => plate(128, 128, c => {
  const rand = brushRandom(seed + 90);
  for (let i = 0; i < 23; i++) {
    const a = rand() * 6.28, r = 33 * rand(), s = 6 + (37 - r) * rand() * .65;
    bloom(c, 64 + r * Math.cos(a), 64 + r * Math.sin(a), s, s * .88, ink, .28, i + seed + 9);
  }
}));

function eruption(c: Pen, t: number) {
  for (let i = 0; i < 54; i++) {
    const u = (t / 10 + .618 * i) % 1, r = 21 + 85 * u;
    const x = 197 + 236 * u * u + r * .3 * Math.sin(i * 12);
    faded(c, .75 * clamp(12 * u) * (1 - u), () => {
      const y = 76 - 81 * u ** .69;
      c.drawImage(tuft(i % 3 ? basalt : C.machine, i % 4), x - r, y - r, r * 2, r * 2);
    });
  }
  faded(c, .78 + .16 * Math.sin(t * 4.5), () => {
    c.globalCompositeOperation = "screen";
    c.drawImage(tuft(C.proton, 1), 148, 31, 98, 79);
    c.drawImage(tuft(flame, 3), 166 + 3 * Math.sin(t * 3), 46, 62, 56);
  });
  for (let i = 0; i < 27; i++) {
    const u = (t * .5 + .618 * i) % 1;
    dot(c, 196 + 24 * u * Math.sin(i * 8), 76 - (67 + 47 * Math.cos(i * 5)) * u * (1 - u), .5 + i % 3 * .35, wash(straw, 1 - u));
  }
}

// The folded edge of a plume, denser along one side of the curl.
const curl = (ink: string, seed: number) => cached(`curl-${ink}-${seed}`, () => plate(120, 200, c => {
  const rand = brushRandom(62 + seed);
  for (let i = 0; i < 300; i++) {
    const v = rand(), side = rand() ** 2, s = Math.sin(v * Math.PI);
    const x = 49 + 19 * Math.sin(7 * v + seed) + 27 * side;
    bloom(c, x + 9 * rand(), 181 - 165 * v, 3 + 12 * rand(), 11 + 9 * rand(), ink, s * (.18 - .13 * side), i + 7);
  }
}));

function vapour(c: Pen, t: number, x: number, y: number, height: number, seed: number) {
  const rand = brushRandom(23 * seed), ink = seed === 2 || seed === 3 ? straw : mist;
  for (let i = 0; i < 34; i++) {
    const u = (t / (6 + rand() * 5) + i * .618) % 1;
    const r = height * (.12 + .35 * u + rand() * .19);
    const dx = .68 * u ** 1.7 + .11 * Math.sin(8 * u + seed + t * .51) + .48 * (rand() - .5);
    faded(c, .44 * clamp(u * 13) * (1 - u) ** 1.1, () => {
      c.translate(x + height * dx, y - height * u);
      c.rotate(.16 + .81 * u + .45 * Math.sin(i * 7 + u * 4));
      c.scale(i % 2 ? 1 : -1, 1);
      c.drawImage(curl(i % 3 ? ink : C.paper, i % 3), -r * .69, -r, 1.38 * r, 2 * r);
    });
  }
}

// Broken strokes across the water. Long ones near the eye, hairlines at sea.
function reflection(c: Pen, t: number, y0: number, y1: number, scale: number) {
  const rand = brushRandom(y0);
  for (let i = 0; i < 380; i++) {
    const depth = rand(), side = rand() + rand() - 1;
    const x = sun + side * (82 + 128 * depth * scale), y = lerp(y0, y1, depth);
    const w = (7 + rand() * 58) * scale, wave = Math.sin(t * (1.1 + rand()) + i * 2.3);
    const a = (.55 + .38 * wave) * (1 - depth ** 2) * (1 - Math.abs(side));
    line(c, `M${x - w / 2} ${y + wave * 1.8 * scale}q${w * .4} ${-scale * rand() * 4} ${w} 0`, wash(i % 3 ? C.paper : straw, a), .8 + scale * rand() * 2.6);
  }
}

// Lava blocks, split along the cooling joints. The sun only finds a few facets.
function crag(c: Pen, x: number, y: number, w: number, h: number, seed: number) {
  const rand = brushRandom(seed * 11431), ridge = new Path2D();
  const tilt = rand() - .5;
  ridge.moveTo(x, y);
  for (let i = 1; i < 26; i++) {
    const u = i / 26, v = Math.min(1, u * (2.6 + tilt), (1 - u) * (4 - 3 * tilt));
    const cut = .84 + .07 * Math.sin(i * .73 + seed) + .18 * (rand() - .5) + tilt * (u - .5);
    ridge.lineTo(x + w * u, y - h * v * cut);
  }
  ridge.lineTo(x + w, y);
  fill(c, ridge, basalt);
  c.save();
  c.clip(ridge);
  for (let i = 0; i < 12; i++) {
    const px = x + w * rand(), py = y - h * (.28 + rand() * .76);
    const dx = h * (.24 * Math.sin(i) + tilt), width = w * (.04 + .11 * rand());
    bloom(c, px, py, w * .22, h * .51, i % 3 ? C.ink : C.machine, .29, seed + i);
    const facet = new Path2D(`M${px} ${py}l${width} ${-h * .22}l${dx} ${h * .82}l${-width} ${h * .32}Z`);
    const lit = rand() < .32;
    fill(c, facet, wash(lit ? C.dead : C.ink, .21));
    for (let j = 0; j < width; j += 3.3) {
      const start = py - h * .22 * j / width, reach = .15 + .68 * rand();
      line(c, `M${px + j} ${start}l${dx * reach} ${h * reach}`, wash(lit ? straw : C.ink, rand() * .41), .7);
    }
    line(c, `M${px} ${py}l${width} ${-h * .22}`, wash(straw, rand() * .43), 1);
  }
  c.globalCompositeOperation = "multiply";
  fill(c, ridge, wash(night, .55));
  c.globalCompositeOperation = "source-over";
  grain(c, ridge, .42);
  c.restore();
  line(c, ridge, wash(straw, .27), .81);
}

// Each layer of minerals follows the scalloped waterline.
function terrace(c: Pen) {
  const rand = brushRandom(386);
  const ledge = [[-4, 318], [42, 313], [101, 306], [124, 298], [123, 292], [83, 286], [77, 275],
    [132, 259], [188, 255], [237, 249], [294, 249], [311, 244], [272, 241], [280, 236],
    [420, 230], [480, 227], [557, 230], [712, 226], [809, 230], [844, 235], [842, 239],
    [805, 243], [803, 247], [884, 254], [910, 264], [964, 272]];
  const lip = new Path2D();
  for (let i = 1; i < ledge.length; i++) {
    const [x, y] = ledge[i - 1], [ex, ey] = ledge[i];
    for (let j = 0; j < 24; j++) {
      const k = j / 24, d = Math.sin(k * Math.PI);
      lip.lineTo(lerp(x, ex, k) + d * 4 * rand(), lerp(y, ey, k) + d * (1.2 * Math.sin(2 * i) + 1.7 * rand()));
    }
  }
  const rim = new Path2D("M-5 208L54 201L148 215L251 211L305 217L483 213L595 221L788 212L872 218L964 199V548H-5Z");
  c.clip(rim);
  fill(c, rim, mix(C.ink, C.proton, .31));
  for (let i = 0; i < 135; i++) bloom(c, W * rand(), 217 + 92 * rand(), 68, 11, i % 2 ? straw : night, .27, i + 3);
  for (let j = 0; j < 18; j++) {
    c.save();
    c.translate(-j * .95, -j * (.54 + .52 * rand()));
    line(c, lip, wash(j % 4 ? straw : night, .13 + rand() * .31), .6 + rand());
    c.restore();
  }
  grain(c, rim, .7);
  line(c, lip, straw, 1.34);
  const pool = new Path2D(lip);
  pool.lineTo(995, 575);
  pool.lineTo(-35, 575);
  c.clip(pool);
  return pool;
}

const spring = () => cached("spring", () => plate(W, H, c => {
  const rand = brushRandom(1307);
  crag(c, -155, 231, 303, 82, 22);
  crag(c, 762, 227, 364, 133, 6);
  for (let i = 0; i < 48; i++) {
    const x = W * rand(), h = (12 + 56 * Math.abs(x / 480 - 1) ** 2) * (.35 + .65 * rand());
    crag(c, x - 79, 221 + 9 * rand(), 121 + 58 * rand(), h, i + 15);
  }
  const pool = terrace(c);
  washDown(c, 221, H, [[0, mist], [.08, mix(turquoise, C.inkSoft, .43)], [.42, night], [1, C.ink]]);
  for (let i = 0; i < 165; i++) {
    const x = W * rand(), y = 226 + 314 * rand();
    const ink = x > 499 && x < 703 && y < 313 ? flame : i % 3 ? C.ink : turquoise;
    bloom(c, x, y, 29 + rand() * 105, 7 + rand() * 21, ink, .22, i + 18);
  }
  for (let i = 0; i < 950; i++) {
    const x = W * rand(), y = 226 + 314 * rand(), w = 17 + rand() * 89;
    line(c, `M${x} ${y}q${w * .37} ${-rand() * 10} ${w} 0`, wash(i % 2 ? C.ink : mist, .06 + rand() * .13), rand() * 1.65);
  }
  grain(c, pool, .37);
  line(c, pool, wash(turquoise, .37), 21);
  line(c, pool, wash(straw, .41), 4);
}));

const near = () => cached("near", () => plate(W, 176, c => {
  crag(c, -171, 165, 314, 152, 13);
  crag(c, 46, 197, 229, 79, 94);
  crag(c, 823, 155, 237, 111, 58);
  crag(c, 689, 200, 403, 79, 6);
  crag(c, -106, 217, 282, 117, 51);
}));

// The curved film catches a compressed image of sky and shore, bright on the sunward side.
const crown = () => cached("crown", () => plate(120, 72, c => {
  const shape = new Path2D("M1 57C11 51 13 5 54 5C99 1 105 49 119 56Q71 68 1 57Z");
  c.save();
  c.clip(shape);
  fill(c, shape, wash(night, .62));
  bloom(c, 69, 38, 61, 31, turquoise, .45, 3);
  bloom(c, 72, 27, 36, 20, straw, .34, 8);
  bloom(c, 90, 14, 45, 25, straw, .46, 1);
  fill(c, "M1 59Q18 27 37 29L44 25L56 30L64 29Q92 32 119 52Q76 36 62 38T1 59", wash(night, .77));
  fill(c, "M13 38Q41 -12 95 20Q40 2 13 38", wash(C.water, .68));
  fill(c, "M8 57Q69 63 108 45Q103 60 57 65Z", wash(straw, .63));
  const rand = brushRandom(74);
  for (let i = 0; i < 36; i++) {
    const x = 21 + rand() * 86, y = 29 + (x - 49) ** 2 * .003 + rand() * 23;
    line(c, `M${x} ${y}l${rand() * 20} ${rand() * 1.5}`, wash(i % 2 ? C.water : night, .39), 1.27);
  }
  grain(c, shape, .38);
  c.restore();
  line(c, shape, wash(night, .82), 2.5);
  line(c, shape, straw, 1.4);
  line(c, "M49 6Q82 -1 97 26", C.paper, 2.4);
  line(c, "M71 13Q85 17 91 26 M94 34L95 37", straw, 2.2);
}));

function ripple(c: Pen, r: number, k: number, i: number) {
  if (k > 1) return;
  const w = r * (.78 + 3.51 * k), a = clamp(k * 12) * (1 - k);
  const wave = new Path2D();
  for (let j = 0; j <= 85; j++) {
    const u = j * .07 + i + .5 + r;
    const radius = w * (1 + .014 * Math.cos(u * 8 + i) + .02 * Math.sin(u * 5 - k * 7));
    wave.lineTo(radius * Math.cos(u), radius * .17 * Math.sin(u));
  }
  line(c, wave, wash(night, a * .9), r * .095);
  line(c, wave, wash(i ? mist : straw, a * .74), .67 + r * .021);
}

function bubble(c: Pen, age: number, r: number) {
  const burst = age - .88;
  if (burst < .11) {
    const w = r * ease(age, 0, .59) ** .5;
    const h = w * (.5 + .47 * ease(age, .3, .51) + .065 * Math.cos(age * 14 + r)) * (1 - ease(burst, 0, .11));
    // Break up its reflection where the surface heaves.
    for (let i = 0; i < 6; i++) {
      const y = h * (.1 + .056 * i), x = w * (.9 - .09 * i), dx = w * .16 * Math.sin(i * 7 + age * 8);
      line(c, `M${-x + dx} ${y}q${x} ${h * .11} ${2 * x} 0`, wash(i === 2 ? straw : night, .55 - .07 * i), .5 + r * .066);
    }
    c.drawImage(crown(), -w * 1.07, -h * 1.1, w * 2.14, h * 1.44);
  }
  if (burst < 0 || burst > .64) return;
  const rand = brushRandom(r + 21);
  for (let j = 0; j < 19; j++) {
    const u = burst / (.32 + rand() * .32), side = rand() * 2 - 1;
    const x = r * side * (.83 + u * 1.26), h = Math.sqrt(1 - side * side);
    const y = -r * h * (1 - u) * (.62 + u * (1 + 3 * rand()));
    const size = r * (.015 + .037 * rand());
    if (u >= 1) continue;
    const a = clamp(7 * (1 - u));
    dot(c, x, y, size * 1.4, wash(turquoise, a * .78));
    dot(c, x, y - size * .5, size, wash(C.paper, a));
  }
}

// Each group wells up from a different fissure in the spring bed.
const vents = [
  [375, 260, 6, 1.1], [393, 261, 12, .53], [411, 265, 7, .18],
  [629, 270, 10, 1.12], [658, 270, 23, .9], [680, 275, 9, .1], [645, 279, 7, .3],
  [293, 291, 16, 1.2], [311, 296, 9, 1.09], [330, 306, 28, .27], [370, 311, 12, 1.31],
  [434, 291, 11, .6], [462, 304, 24, 1.21], [522, 315, 46, .32], [574, 318, 18, 1.43], [485, 324, 11, .2],
  [812, 338, 14, 1.13], [787, 351, 29, .65], [185, 356, 9, .8], [152, 369, 31, 1.1],
  [706, 505, 40, .97], [753, 523, 27, .29], [302, 517, 19, .72], [251, 534, 41, .11],
].map(([x, y, r, offset]) => ({ x, y, r, offset, cycle: 1.54 + r * .011 }));

function boiling(c: Pen, t: number) {
  // Paint all the disturbed water before the crowns standing above it.
  for (const { x, y, r, offset, cycle } of vents) {
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 3; i++) ripple(c, r, ((t + offset + cycle - .5 - .23 * i) % cycle) / 1.32, i);
    c.restore();
  }
  for (const { x, y, r, offset, cycle } of vents) {
    c.save();
    c.translate(x, y);
    if (x > sun) c.scale(-1, 1);
    bubble(c, (t + offset) % cycle, r);
    c.restore();
  }
}
