// Count the partners of the first free snap. The four choices we keep
// happen to be the bridges of RNase A, in their order along the chain.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import data from "../../sims/ribonuclease.json";
import type { Moments } from "../film";
import { C, H, W, clamp, drawn, during, ease, faded, ground, lerp, mix, say } from "../kit";
import { aminoAcid } from "../molecules";
import { fibres } from "../molecules-art";
import { medal } from "../switches/mountain-art";
import { click, eye, pairs } from "./scissors-art";
import { depths } from "./water-art";

type Point = [number, number];
const { PI, cos, sin } = Math;
const blue = mix(C.membrane, C.ink, .29);
const sites = data.bridges.flatMap(b => b.pair).sort((a, b) => a - b);
const x = (i: number) => 116 + i * 104;
const base = 278;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("anfinsen", zh, en);
  const first = at("先拿起", "Pick up one");
  const next = at("接下来", "Then three");
  const last = at("最后两个", "the last two");
  const shut = at("扣好", "Close it");
  const total = at("一百零五。", "A hundred and five.");
  const pick = [first, at("再拿起", "Pick up another"), next + .23, last + .27];
  return {
    begin: m("anfinsen"), total, pick,
    reach: [at("它有七个", "and it has seven"), at("有五个", "and it has five"), pick[2], pick[3]],
    show: [at("七个搭档", "seven partners"), at("五个可以选", "five. Then"), at("三个", "three. And the last"), pick[3]],
    clasp: [shut, next - .06, last, at("扣在一起", "have each other")],
    read: [at("七乘五", "Seven times"), at("乘五", "five times"), at("乘三", "times three")],
    experiment: at("做这个实验", "The man behind"),
    name: at("安芬森", "Christian Anfinsen"),
    chain: at("他拆开的", "The chain he took apart"),
    beads: at("一百二十四", "a hundred and twenty-four"),
    fold: at("没有一颗", "not one of them"),
    there: at("该去哪里", "where to go"),
    prize: at("诺贝尔奖", "a Nobel Prize"),
  };
}
type Plan = ReturnType<typeof plan>;

// Keep the sites on the same cord as in the preceding shot. As one
// rises, the two stretches of the cord either side come up with it.
function cord(c: Pen, t: number, lift: number[], loose: number) {
  const path = new Path2D();
  for (let j = 0; j <= 240; j++) {
    const u = j / 240, px = 44 + u * 872;
    const wave = 10 * sin(13 * u + .9 * t) * (1 - ease(Math.min(u, 1 - u), 0, .09));
    const rise = lift.reduce((v, k, i) => v + k * (1 - ease(Math.abs(px - x(i)), 0, 104)), 0);
    path.lineTo(px, base + wave * (1 - .64 * loose) - 92 * rise);
  }
  line(c, path, C.ink, 19);
  line(c, path, C.machine, 15);
  line(c, path, mix(C.machine, C.paper, .35), 8);
  fibres(c, path, 15);
}

function arch(c: Pen, a: number, b: number, height: number, k: number, ink: string, width = 5.2, lift = 0) {
  const path = `M${x(a)} ${base - 92 * lift}C${x(a)} ${base + 1.33 * height} ${x(b)} ${base + 1.33 * height} ${x(b)} ${base}`;
  const length = x(b) - x(a) + 2 * Math.abs(height);
  drawn(c, path, length, k, C.paper, width + 7);
  drawn(c, path, length, k, ink, width);
}

// Each dashed thread ends at a different open eye. Trace from the
// lifted snap outwards, then let all but one of the threads disappear.
function possibilities(c: Pen, a: number, available: number[], lift: number, progress: number) {
  const y = base - 92 * lift;
  c.save();
  c.setLineDash([9, 8]);
  available.forEach((b, j) => {
    const u = j / 6;
    const path = new Path2D();
    path.moveTo(x(a), y);
    const dx = x(b) - x(a);
    const angle = -.22 - 1.26 * u, reach = 79 + 124 * u;
    path.bezierCurveTo(x(a) + reach * cos(angle), y + reach * sin(angle),
      x(b) - 18, base - 113 - 97 * u, x(b), base);
    c.save();
    c.beginPath();
    c.rect(x(a), 0, dx * clamp(progress * 1.35 - u * .35), H);
    c.clip();
    line(c, path, blue, 4);
    c.restore();
  });
  c.restore();
}

function count(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.begin + .44, 1.08);
  // Make room above the cord for the fan, then below for each solid link.
  const lower = 67 * open - 35 * ease(t, p.clasp[0], 1.43) - 32 * ease(t, p.clasp[1], 1.25);
  const lift = Array(8).fill(0), closed = Array(8).fill(1 - open);
  const pulse = p.read.map(at => during(t, at, at + .63, .29));
  pairs.forEach(([a, b], i) => {
    lift[a] = during(t, p.pick[i], p.clasp[i] + .41, i < 2 ? .57 : .32);
    closed[a] = closed[b] = 1 - open + ease(t, p.clasp[i] + .08, .39);
  });
  c.save();
  c.translate(0, lower);
  cord(c, t, lift, open);
  let free = Array.from({ length: 8 }, (_, i) => i);
  pairs.forEach(([a, b], i) => {
    const remaining = free.filter(v => v !== a);
    if (open < 1) arch(c, a, b, (i % 2 ? 1 : -1) * (72 + (b - a) * 12), 1 - open, C.ok);
    const k = ease(t, p.clasp[i], .46);
    const emphasis = pulse[i] ?? 0;
    if (k > 0) {
      arch(c, a, b, [92, 131, 170, 54][i], k, mix(C.ok, blue, emphasis), 5 + 4 * emphasis, lift[a]);
      click(c, x(b), base, 38, ease(t, p.clasp[i] + .19, .44));
    }
    const show = ease(t, p.show[i], [.61, .38, .32, .34][i]);
    const threads = ease(t, p.reach[i], [.87, .49, .41, .36][i]);
    if (threads > 0) faded(c, 1 - ease(t, p.clasp[i], .29), () => possibilities(c, a, remaining, lift[a], threads));
    free = remaining.filter(v => v !== b);
    for (const j of [a, b]) {
      const r = 28 + open * (5 - 8 * closed[j]) + 7 * lift[j] + 6 * emphasis;
      eye(c, x(j), base - 92 * lift[j], r, closed[j], true);
    }
    const number = { size: 58 + 8 * emphasis, weight: 700, halo: false, alpha: show };
    const px = 259 + 102 * i;
    if (i) say(c, "×", px - 51, 62 - lower, { ...number, size: 44, color: C.inkSoft });
    say(c, String(remaining.length), px, 62 - lower, { ...number, color: mix(C.ink, blue, Math.max(1 - k, emphasis)) });
  });
  c.restore();
  const answer = ease(t, p.total, .4);
  say(c, "=", 622, 62, { size: 48, weight: 630, alpha: answer, halo: false });
  say(c, "105", 716, 62, { size: 64, weight: 730, alpha: answer, color: blue, halo: false });
}

// Only the refolding half of the course model. The first frame in the
// stream is the crystal structure, so the deltas before it opens still count.
const n = 124;
const frames = (() => {
  const bytes = atob(data.delta), xyz = new Int16Array(n * 3);
  let pos = 0;
  const out: Float32Array[] = [];
  for (let f = 0; f < data.counts.length; f++) {
    for (let i = 0; i < xyz.length; i++) {
      const d = bytes.charCodeAt(pos++);
      xyz[i] = d === 128 ? bytes.charCodeAt(pos++) | bytes.charCodeAt(pos++) << 8 : xyz[i] + (d << 24 >> 24);
    }
    if (f >= data.open) out.push(Float32Array.from(xyz, v => v / data.scale));
  }
  return out;
})();

// Lay the whole chain out on paper first, one bead per equal length of curve.
const strand = (() => {
  const path: Point[] = [], arc = [0];
  for (let j = 0; j <= 1000; j++) {
    const u = j / 1000, a = 5 * PI * u;
    const px = 60 + 840 * u + 24 * sin(2 * a), py = 290 - 146 * cos(a) + 22 * sin(1.13 * a);
    if (j) arc.push(arc[j - 1] + Math.hypot(px - path[j - 1][0], py - path[j - 1][1]));
    path.push([px, py]);
  }
  return Array.from({ length: n }, (_, i) => path[arc.findIndex(v => v >= arc[1000] * (i / (n - 1)))]);
})();

function refold(c: Pen, t: number, p: Plan, spread: number) {
  const into = ease(t, p.fold, 1.36);
  const progress = ease(t, p.fold + .85, Math.max(1.8, p.there - p.fold + .48));
  const frame = (frames.length - 1) * progress;
  const a = frames[Math.floor(frame)], b = frames[Math.ceil(frame)];
  const coord = (i: number) => lerp(a[i], b[i], frame % 1);
  const yaw = .12 * sin(t * .7), pitch = .36 + .08 * cos(t * .53);
  // The long loop at the bottom tucks in late. Wait for it before
  // approaching the fold so it stays above the subtitle strip.
  const close = ease(progress, .12, .58);
  const scale = lerp(6.8, 11.8, close);
  const anchors = [1, ...sites, n];
  const px = [44, ...sites.map((_, i) => x(i)), 916];
  const pts = strand.map(([lx, ly], i) => {
    const j = anchors.findIndex(site => site > i);
    const flat = j ? lerp(px[j - 1], px[j], (i + 1 - anchors[j - 1]) / (anchors[j] - anchors[j - 1])) : px[0];
    const x = coord(i * 3), y = coord(i * 3 + 1), z = coord(i * 3 + 2);
    const u = y * cos(yaw) + z * sin(yaw), v = z * cos(yaw) - y * sin(yaw);
    const wave = i * .22 + t * 1.27;
    return {
      x: lerp(lerp(flat, lx + 6 * sin(wave), spread), 658 + u * scale, into),
      y: lerp(lerp(base, ly + 7 * cos(wave * .76), spread), 237 + 27 * close + (x * cos(pitch) + v * sin(pitch)) * scale, into),
      z: (x * sin(pitch) - v * cos(pitch)) * into,
    };
  });
  const path = new Path2D();
  for (const pt of pts) path.lineTo(pt.x, pt.y);
  const r = lerp(7.5, 1.43 * scale, into);
  line(c, path, C.ink, r * .63);
  line(c, path, C.machine, r * .35);
  const order = pts.map((_, i) => i).sort((a, b) => pts[a].z - pts[b].z);
  for (const i of order) {
    const { x, y, z } = pts[i];
    if (!sites.includes(i + 1)) aminoAcid(c, x, y, r * (1 + z / 120), { kind: " " });
  }
  pairs.forEach(([i, j], index) => {
    const a = pts[sites[i] - 1], b = pts[sites[j] - 1];
    const k = ease(progress, .48 + .085 * index, .17);
    if (k > 0) {
      const link = `M${a.x} ${a.y}L${b.x} ${b.y}`;
      faded(c, k, () => {
        line(c, link, C.paper, 12);
        line(c, link, C.ok, 6);
      });
    }
    for (const point of [a, b])
      eye(c, point.x, point.y, lerp(25, r * 1.23, spread), 1 - spread + k, true);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const start = Math.max(p.total + 1.92, p.experiment);
  const water = ease(t, start, .86);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, water, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    depths(c, t, .53);
  });
  if (water < 1) faded(c, 1 - water, () => count(c, t, p));
  if (!water) return;
  const spread = ease(t, start + .37, Math.max(1.5, p.chain - start + .85));
  faded(c, water, () => refold(c, t, p, spread));
  const beside = ease(t, p.fold + .32, 1.48);
  const prize = ease(t, p.prize, .5);
  const words = { align: "left", size: 34, weight: 670, halo: false } as const;
  say(c, tr("安芬森", "Christian Anfinsen"), 54, 67 + 128 * beside, { ...words, alpha: ease(t, p.name) });
  say(c, tr("124 颗珠子", "124 beads"), 890, 67, {
    ...words, color: blue, align: "right", alpha: during(t, p.beads, p.fold + 1.45, .55),
  });
  faded(c, prize, () => {
    medal(c, 119, 297);
    say(c, "1972", 199, 296, { ...words, size: 46, color: mix(C.energy, C.ink, .6) });
  });
}
