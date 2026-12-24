// Margins and curl after NHGRI's public-domain fluorescence micrograph.
// https://commons.wikimedia.org/wiki/File:Enlarged_c_elegans.jpg
// Taper at the mouth after Izmi Gigavista's CC0 light micrograph.
// https://commons.wikimedia.org/wiki/File:Arthrobotrys_triple_ring.jpg
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const { sin, cos, PI } = Math;
const sea = mix(C.membrane, C.ok, .47), deep = mix(sea, C.ink, .59);
const total = 1090, deaths = 131;

// One station about every four units down the body, from lip to tail.
// Take the samples once. The two animals bend separately but each light
// stays at its own station and distance across the tube.
function trace() {
  const axis = document.createElementNS("http://www.w3.org/2000/svg", "path");
  axis.setAttribute("d", `M451 448C359 430 192 461 158 341
    C124 233 270 168 335 144C410 116 480 155 561 197
    C642 243 620 350 643 492`);
  const n = 300, length = axis.getTotalLength();
  let area = 0;
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, { x, y } = axis.getPointAtLength(length * u);
    const w = (46 + 3 * sin(u * 8 - 2)) * (1 - .66 * Math.exp(-u * 12))
      * (1 - .22 * u ** 4) * (1 - Math.exp((u - 1) * 17));
    area += w;
    return { x, y, w, area, u };
  });
}
const axis = trace();

// A tally over development, not an anatomical atlas. Space the lights by
// area. Each later light separates from an already visible one nearby.
function lights() {
  const rng = brushRandom(271);
  function candidate() {
    const target = axis.at(-1)!.area * (.008 + .986 * rng());
    const station = axis.findIndex(p => p.area >= target);
    const h = (rng() - .5) * 1.65;
    const { x, y, w, u } = axis[station];
    const a = axis[station - 2], b = axis[station + 2];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const px = x - w * h * sin(angle), py = y + w * h * cos(angle);
    return { station, h, u, w, px, py };
  }
  const positions: ReturnType<typeof candidate>[] = [];
  while (positions.length < total) {
    const p = candidate();
    if (positions.some(q => (p.px - q.px) ** 2 + (p.py - q.py) ** 2 < 6.64 ** 2)) continue;
    positions.push(p);
  }
  const cells = positions.map(({ u, w, h, station }, i) => {
    // Distinctive little groups, so the same absences can be recognised.
    const distance = Math.min(...[[.088,-.21],[.185,.31],[.22,.21],[.323,-.27],
      [.445,.31],[.599,-.27],[.636,-.3],[.819,.16]].map(
      ([a,b]) => Math.hypot((a - u) * 851, (b - h) * w)));
    const generation = i % 4 === 0 ? 0 : i % 2 === 0 ? 1 : 2;
    return { station, h, distance, generation, r: 2.23 + .83 * rng(), order: rng(), dies: false };
  });
  for (const cell of [...cells].sort((a,b) => a.distance - b.distance).slice(0, deaths)) cell.dies = true;
  return cells.map(cell => {
    let parent = cell, best = Infinity;
    if (cell.generation) for (const other of cells) {
      if (other.generation >= cell.generation || Math.abs(other.station - cell.station) > 21) continue;
      const d = Math.hypot((cell.station - other.station) * 4, (cell.h - other.h) * axis[cell.station].w);
      if (d < best) { parent = other; best = d; }
    }
    return { ...cell, parent };
  });
}
const cells = lights();

function pigment() {
  return plate(116, 108, c => {
    bloom(c, 53, 54, 51, 54, sea, .39, 105);
    bloom(c, 60, 81, 53, 23, deep, .41, 52);
    bloom(c, 68, 22, 37, 13, C.water, .55, 12);
    c.globalCompositeOperation = "source-atop";
    grain(c, oval(58, 54, 88), .87);
  });
}

function specimen(c: Pen, t: number, growth: number, extinguish: number, compare: number) {
  const curve = axis.map(({ x, y, w, u }) => {
    const wave = 12 * u - .87 * t, size = 7 + 23 * Math.abs(2 * u - 1) ** 6;
    return { x: x + size * sin(wave), y: y + size * .62 * cos(wave), w };
  });
  const body = curve.map(({ x, y, w }, i) => {
    const a = curve[Math.max(0, i - 2)], b = curve[Math.min(curve.length - 1, i + 2)];
    const theta = Math.atan2(b.y - a.y, b.x - a.x);
    return { x, y, w, theta, nx: -w * sin(theta), ny: w * cos(theta) };
  });
  function point(i: number, h: number): [number, number] {
    const { x, y, nx, ny } = body[i];
    return [x + h * nx, y + h * ny];
  }
  function band(lo: number, hi: number, start = 0, end = body.length - 1) {
    const path = new Path2D();
    for (let i = start; i <= end; i++) path.lineTo(...point(i, lo));
    for (let i = end; i >= start; i--) path.lineTo(...point(i, hi));
    if (start === 0 && hi === 1) {
      const { x, y, w, theta } = body[0];
      path.arc(x, y, w, theta + PI / 2, theta + 1.5 * PI);
    }
    path.closePath();
    return path;
  }
  const skin = band(-1, 1), stain = ease(growth, 0, .32);
  fill(c, skin, wash(sea, .18));
  c.save();
  c.clip(skin);
  const tile = cached("tube", pigment);
  for (let i = 3; i < body.length; i += 13) {
    const p = body[i];
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.theta);
    c.drawImage(tile, -58, -p.w * 1.1, 116, p.w * 2.2);
    c.restore();
  }
  // The pharyngeal bulbs, gut and eggs show through the cuticle before
  // the count. Eggs are outside the tally of body cells.
  const gut = new Path2D(), lumen = new Path2D();
  for (const side of [1, -1]) for (let j = 0; j <= 222; j++) {
    const i = side > 0 ? 49 + j : 271 - j;
    const centre = -.11 + .052 * sin(i * .091) + .34 * ease(i, 237, 34);
    const w = .28 * (.46 + .54 * ease(i, 49, 23)) * (1 - .95 * ease(i, 245, 26));
    gut.lineTo(...point(i, centre + w * side));
    lumen.lineTo(...point(i, centre + w * .21 * side));
  }
  fill(c, gut, wash(C.energy, .45));
  line(c, gut, wash(deep, .67), 1.2);
  fill(c, lumen, wash(deep, .78));
  const throat = new Path2D();
  for (const side of [1, -1]) for (let j = 0; j <= 49; j++) {
    const i = side > 0 ? j : 49 - j;
    const width = .17 + .21 * Math.exp(-(((i - 16) / 7) ** 2)) + .34 * Math.exp(-(((i - 42) / 4) ** 2));
    throat.lineTo(...point(i, side * width - .09));
  }
  fill(c, throat, mix(sea, C.paper, .54));
  line(c, throat, deep, 1.6);
  fill(c, band(-.14, -.03, 0, 49), deep);
  const head = body[0];
  line(c, `M${head.x} ${head.y}l${-head.w * cos(head.theta)} ${-head.w * sin(head.theta)}`, deep, 2.1);
  const rng = brushRandom(726);
  for (let j = 0; j < 920; j++) {
    const i = Math.floor(rng() * 285) + 6, d = rng() * 1.44 - .72;
    dot(c, ...point(i, d), .39 + rng() ** 4 * (i > 50 ? 3.18 : 1.19), wash(j % 3 ? C.water : deep, .5));
  }
  for (const i of [121, 137, 153, 169]) {
    const p = body[i], d = .16 + .21 * sin(i);
    const shell = oval(...point(i, d), 28, 16, p.theta + .24 * sin(i));
    fill(c, shell, mix(C.energy, C.paper, .66));
    line(c, shell, deep, 1.6);
    dot(c, ...point(i, d), 8, wash(C.energy, .7));
    dot(c, ...point(i + 1, d + .019), 3.7, wash(deep, .58));
  }
  fill(c, band(-.96, .96), wash(blue, .75 * stain));
  fill(c, band(-.91, -.85), wash(C.card, .81));
  fill(c, band(.74, .92), wash(blue, .47));
  const cuts = new Path2D();
  for (let i = 2; i < body.length - 1; i++) {
    cuts.moveTo(...point(i, .79));
    cuts.lineTo(...point(i + 1, .98));
  }
  line(c, cuts, wash(C.paper, .69), .85);
  c.restore();
  line(c, skin, deep, 2.3);
  line(c, skin, wash(C.water, .6), .73);
  if (!growth) return;

  const light = C.card, dim = mix(light, sea, .16 * compare);
  for (const cell of cells) {
    const { station, h, parent, generation, order, dies, r } = cell;
    const k = ease(growth, .27 * generation + .22 * order, .24);
    if (!k) continue;
    const [x, y] = point(station, h);
    const [a, b] = point(parent.station, parent.h);
    const gone = dies ? ease(extinguish, .42 * order, .58) : 0;
    if (gone) {
      const size = r * (1 + gone * .41);
      dot(c, x, y, size, C.ink);
      line(c, oval(x, y, size), wash(C.dead, gone * .87), .89);
    }
    if (gone < 1) dot(c, lerp(a, x, k), lerp(b, y, k), r * k * (1 - gone), dies ? light : dim);
  }
}

export function worms(c: Pen, t: number, m: Moments) {
  const q = (zh: string, en: string) => m("worm", zh, en);
  const mm = q("只有一毫米长", "one millimeter"), both = q("雌雄同体", "male and female");
  const grow = q("长大的时候", "grows up"), number = q("一千零九十", "one thousand");
  const ask = q("有多少个", "How many of them"), answer = m("samefamily");
  const every = m("samefamily", "而且每条虫子", "And in nearly every worm");
  const same = m("samefamily", "差不多都是同样的", "it's the same hundred");
  const growth = clamp((t - grow) / (number - grow + .68));
  const room = ease(t, number, ask - number), opening = ease(t, answer + .55, 1.95);
  const scale = .96 + .12 * (1 - ease(t, both, grow - both)) + .14 * ease(growth, 0, .89) - .3 * room - .09 * opening;
  const centre = 480 - 26 * room * (1 - opening);
  const twin = ease(t, every, 1.05);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  for (const second of [false, true]) {
    const x = second ? 713 : centre - 233 * opening;
    const gone = ease(t, second ? same : answer + .28, .67);
    faded(c, second ? twin : 1, () => {
      c.save();
      c.translate(x, 254);
      c.scale(scale, scale);
      c.translate(-382, -290);
      specimen(c, t - m("worm") + (second ? .82 : 0), growth, gone, ease(t, answer + .4, .85));
      c.restore();
      faded(c, gone, () => {
        say(c, String(deaths), x, 250, { color: deep, size: 58, weight: 700, halo: false });
        say(c, tr("个细胞死去", "cells die"), x, 295, { color: deep, size: 23, weight: 640, halo: false });
      });
    });
  }
  const start = m("worm");
  say(c, tr("秀丽隐杆线虫", "C. elegans"), 480, 229, { size: 24, weight: 620, color: deep, alpha: during(t, start, grow + .5) });
  say(c, tr("1 毫米", "1 mm"), 480, 271, { size: 43, weight: 700, color: deep, halo: false, alpha: during(t, mm, grow + .5) });
  say(c, tr("雌雄同体", "Male and female"), 480, 315, { size: 22, weight: 580, alpha: during(t, both, grow + .5) });
  say(c, tr("1090", "1,090"), centre, 271, { size: 58, weight: 700, color: deep, halo: false, alpha: during(t, number, answer + .47) });
}
