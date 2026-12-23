// What the leak shot paints outside the membrane: a French munitions works at dusk
// and one worker in it, a thermometer, the hole in the dam, and a car on the road.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, faded, ground, lerp, mix, say, wash } from "../kit";
import { washed } from "../soup/dam-art";

const TURN = 2 * Math.PI;
type Box = [left: number, top: number, right: number, bottom: number];
type Spot = [x: number, y: number];

/** The deep water outside the membrane, for a tile 1840 × 305 units wide. */
export const deep = () => cached("deep", () => plate(920, 152, p => {
  const ink = mix(C.membrane, C.ink, .28), all = new Path2D();
  all.rect(0, 0, 920, 152);
  fill(p, all, mix(ink, C.paper, .34));
  const rand = brushRandom(31);
  for (let i = 0; i < 26; i++) bloom(p, 920 * rand(), 20 + 120 * rand(), 60 + 90 * rand(), 16 + 28 * rand(), i % 3 ? ink : C.paper, i % 3 ? .2 : .08, 40 + i);
  grain(p, all, .35);
}));

// ---------- the munitions works ----------

const steel = C.machine, wood = mix(mix(C.energy, C.proton, .5), C.ink, .48), brick = mix(mix(C.proton, C.selfish, .4), C.ink, .22);
const powder = mix(C.energy, "#ffe24a", .45), dusk = mix(mix(C.machine, C.selfish, .16), C.ink, .32);
const skin = mix(mix(C.proton, C.energy, .5), C.paper, .56);

/** Where the worker's face is in the hall, how large the figure is drawn, and the pan of powder. */
export const WORKER = { x: 742, y: 232, scale: .42 }, PAN: Spot = [590, 384];

/** The hall as the frame sees it, painted again for a closer view so that it stays sharp. */
export function hall(c: Pen, near: boolean) {
  c.drawImage(cached("hall", () => plate(W, H, paintHall)), 0, 0, W, H);
  if (near) c.drawImage(cached("hall-near", () => plate(W, H, p => {
    p.scale(W / NEAR.w, W / NEAR.w);
    p.translate(-NEAR.x, -NEAR.y);
    paintHall(p);
  })), NEAR.x, NEAR.y, NEAR.w, NEAR.w * H / W);
}
const NEAR = { x: 480, y: 180, w: 440 };

function shell(p: Pen, x: number, y: number, h: number, filled: boolean) {
  const w = h * .15, d = new Path2D(`M${x - w} ${y}V${y - h * .52}C${x - w} ${y - h * .78} ${x - w * .5} ${y - h * .93} ${x - w * .3} ${y - h}H${x + w * .3}C${x + w * .5} ${y - h * .93} ${x + w} ${y - h * .78} ${x + w} ${y - h * .52}V${y}Z`);
  const wide = Math.min(2, .7 + h / 110);
  fill(p, d, mix(steel, C.paper, .34));
  p.save();
  p.clip(d);
  p.fillStyle = wash(mix(steel, C.ink, .55), .55);
  p.fillRect(x + w * .3, y - h, w, h);
  p.fillStyle = wash(C.paper, .4);
  p.fillRect(x - w * .62, y - h * .8, w * .3, h * .8);
  p.fillStyle = mix(C.proton, C.energy, .4);
  p.fillRect(x - w, y - h * .16, 2 * w, h * .055);
  if (filled) {
    p.fillStyle = powder;
    p.fillRect(x - w, y - h, 2 * w, h * .07);
  }
  p.restore();
  line(p, d, mix(steel, C.ink, .78), wide);
}

/** Someone at a bench: seen from the front, eyes on the shell between their hands. The bench is at y 0 and they are about 100 tall above it. */
function hand(p: Pen, x: number, y: number, s: number, who: number) {
  p.save();
  p.translate(x, y);
  p.scale(s, s);
  const coat = [mix(C.membrane, C.ink, .28), mix(C.dead, C.paper, .35), mix(C.ok, C.ink, .35), mix(steel, C.paper, .12)][who % 4], ink = mix(coat, C.ink, .7), w = 1.5 / s ** .5;
  const cloth = (d: string, base: string, box: Box, seed: number) => {
    washed(p, new Path2D(d), base, box, seed, { edge: 0, pale: .24, tooth: .4 });
    line(p, d, mix(base, C.ink, .7), w);
  };
  cloth("M-6-66H6V-50H-6Z", mix(skin, C.proton, .16), [-6, -66, 6, -50], 3);
  cloth("M-7-55C-18-53-26-49-28-40L-27 6H27L28-40C26-49 18-53 7-55Q0-48-7-55Z", coat, [-28, -55, 28, 6], 7 + who);
  shell(p, 0, 2, 40, true);
  // Each arm: shoulder, elbow, and a hand on the shell's nose.
  for (const k of [-1, 1]) {
    cloth(`M${k * 20}-50C${k * 30}-48 ${k * 35}-34 ${k * 36}-20C${k * 36}-12 ${k * 29}-9 ${k * 24}-13L${k * 9}-25L${k * 13}-33L${k * 25}-24L${k * 22}-38Z`, mix(coat, C.ink, .1), [-36, -50, 36, -9], 5 + who);
    cloth(`M${k * 13}-34C${k * 8}-37 ${k * 3}-35 ${k * 4}-30C${k * 5}-26 ${k * 8}-24 ${k * 10}-25Z`, skin, [-14, -37, 14, -24], 4);
  }
  const hair = [mix(wood, C.ink, .3), mix(wood, C.ink, .55), mix(wood, C.paper, .2), mix(C.ink, C.dead, .2)][(who * 3 + 1) % 4];
  if (who % 2 === 0) cloth("M-15-78C-17-98-9-103 0-103S17-98 15-78C15-70 12-66 8-64H-8C-12-66-15-70-15-78Z", hair, [-16, -103, 16, -64], 6);
  cloth("M-11.5-82C-12-70-7-61 0-61S12-70 11.5-82C11-92-11-92-11.5-82Z", skin, [-12, -92, 12, -61], 9);
  if (who % 2) {
    // A flat cap.
    cloth("M-11-83V-76M11-83V-76", hair, [-12, -84, 12, -76], 2);
    cloth("M-14-85C-16-97-7-101 2-101C11-101 17-95 14-85Q0-90-14-85Z", mix(coat, C.ink, .4), [-15, -101, 15, -85], 5);
    cloth("M-12-86Q0-92 12-86Q9-81 0-81T-12-86Z", mix(coat, C.ink, .55), [-12, -92, 12, -81], 5);
  } else cloth("M-13-80C-15-100-6-105 1-104C10-104 15-98 13-80C10-89 5-92 0-92S-10-89-13-80Z", who % 4 ? hair : mix(C.selfish, C.paper, .35), [-14, -105, 14, -80], 2);
  for (const k of [-1, 1]) line(p, `M${k * 2.6}-75.4q${k * 2.6} 1.6 ${k * 5} 0`, C.ink, w * .9);
  line(p, "M-2.6-66.4Q0-67 2.6-66.4", ink, w * .8);
  p.restore();
}

/** A bench across the hall with its row of workers behind it and shells on it. */
function bench(p: Pen, y: number, s: number, x0: number, x1: number, step: number, seed: number) {
  const n = Math.floor((x1 - x0) / step);
  for (let i = 0; i < n; i++) hand(p, x0 + step * (i + .5), y, s, i * 3 + seed);
  for (let i = 0; i <= n; i++) for (const d of [-9, 9]) if (x0 + step * i + d * s > x0) shell(p, x0 + step * i + d * s, y + 2 * s, 34 * s, i % 2 > 0);
  const top = new Path2D(`M${x0 - 30} ${y}H${x1}V${y + 9 * s}H${x0 - 30}Z`), front = new Path2D(`M${x0 - 30} ${y + 9 * s}H${x1 - 6 * s}V${y + 90 * s}H${x0 - 30}Z`);
  washed(p, front, mix(wood, C.ink, .4), [x0, y, x1, y + 90 * s], seed + 3, { edge: 1, pale: .16 });
  washed(p, top, wood, [x0, y, x1, y + 9 * s], seed + 5, { edge: 1.4, pale: .4 });
}

function paintHall(p: Pen) {
  const all = new Path2D();
  all.rect(0, 0, W, H);
  p.drawImage(ground("earth"), 0, 0, W, H);
  washed(p, all, dusk, [0, 0, W, H], 41, { edge: 0, pale: .34, tooth: .4 });
  // Tall windows, and the works outside against the last light.
  const panes = new Path2D(), bars = new Path2D();
  for (let i = 0; i < 5; i++) {
    const x = 28 + i * 150, w = 112;
    panes.addPath(new Path2D(`M${x} 250V96C${x} 58 ${x + w * .25} 44 ${x + w / 2} 44S${x + w} 58 ${x + w} 96V250Z`));
    for (const u of [.25, .5, .75]) bars.addPath(new Path2D(`M${x + w * u} 40V250`));
    for (const v of [100, 138, 176, 214]) bars.addPath(new Path2D(`M${x} ${v}H${x + w}`));
  }
  p.save();
  p.clip(panes);
  const sky = p.createLinearGradient(0, 40, 0, 250);
  for (const [k, ink] of [[0, mix(mix(C.membrane, C.selfish, .3), C.paper, .3)], [.45, mix(mix(C.selfish, C.proton, .5), C.paper, .5)], [.85, mix(C.energy, C.paper, .42)], [1, mix(C.energy, C.paper, .6)]] as const) sky.addColorStop(k, ink);
  p.fillStyle = sky;
  p.fillRect(0, 30, 800, 230);
  const rand = brushRandom(23), shade = mix(mix(C.ink, C.selfish, .2), C.membrane, .2);
  for (let i = 0; i < 14; i++) bloom(p, 780 * rand(), 60 + 120 * rand(), 60 + 70 * rand(), 5 + 9 * rand(), i % 2 ? C.paper : C.selfish, .3, i + 3);
  for (const [x, h, w] of [[70, 118, 15], [240, 148, 18], [286, 122, 15], [398, 104, 14], [545, 150, 19], [676, 126, 16]]) {
    // Smoke leans with the wind.
    for (let j = 0; j < 9; j++) bloom(p, x + 5 + j * 13, 250 - h - 8 - j * 7 - 4 * rand(), 10 + j * 4, 7 + j * 2.6, mix(shade, C.paper, .12 + j * .05), .62 - j * .05, 30 + j);
    fill(p, `M${x - w * .6} 252L${x - w * .4} ${250 - h}H${x + w * .4}L${x + w * .6} 252Z`, mix(shade, C.paper, .12));
    line(p, `M${x - w * .5} ${252 - h}H${x + w * .5}M${x - w * .46} ${264 - h}H${x + w * .46}`, shade, 2.4);
  }
  fill(p, "M0 250V222L34 206V222L68 206V222L102 206V226H190V214H330V228L364 210V228L398 210V228L432 210V226H600V216H720V230H790V252Z", mix(shade, C.paper, .1));
  p.restore();
  line(p, bars, mix(C.ink, dusk, .3), 2);
  line(p, panes, mix(C.ink, dusk, .1), 3.4);
  // The roof: a tie beam, struts, and lamps that hang from it.
  const beam = mix(C.ink, wood, .35);
  washed(p, new Path2D("M-10-10H970V26H-10Z"), beam, [0, 0, W, 26], 8, { edge: 1.6, pale: .1 });
  for (let i = 0; i < 7; i++) line(p, `M${i * 150 - 60} 26L${i * 150 - 6} -20`, beam, 9);
  for (const x of [159, 459]) {
    line(p, `M${x} 26V60`, C.ink, 1.6);
    const light = p.createRadialGradient(x, 76, 4, x, 76, 170);
    light.addColorStop(0, wash(mix(C.energy, C.paper, .5), .75));
    light.addColorStop(1, wash(C.energy, 0));
    p.fillStyle = light;
    p.fillRect(x - 170, -94, 340, 340);
    dot(p, x, 76, 6, mix(C.energy, C.paper, .8));
    washed(p, new Path2D(`M${x - 5} 60H${x + 5}L${x + 22} 74H${x - 22}Z`), mix(C.ok, C.ink, .5), [x - 22, 60, x + 22, 74], 3, { edge: 1.5, pale: .1 });
  }
  washed(p, new Path2D("M-10 266H970V560H-10Z"), mix(wood, C.dead, .4), [0, 266, W, 540], 27, { edge: 1.4, pale: .3 });
  bench(p, 296, .52, 6, 720, 68, 1);
  haze(p, 300, .13);
  bench(p, 342, .76, -34, 704, 98, 2);
  haze(p, 350, .11);
  bench(p, 408, 1.12, -60, 660, 140, 3);
  // The pan of powder at the end of the near bench.
  const [px, py] = PAN, heap = new Path2D(`M${px - 48} ${py + 10}C${px - 34} ${py - 4} ${px - 22} ${py - 22} ${px - 2} ${py - 27}C${px + 18} ${py - 25} ${px + 34} ${py - 5} ${px + 48} ${py + 10}Z`);
  washed(p, heap, powder, [px - 48, py - 27, px + 48, py + 10], 12, { edge: 0, pale: .16 });
  line(p, heap, mix(C.energy, C.ink, .55), 1.4);
  washed(p, new Path2D(`M${px - 56} ${py + 6}H${px + 56}L${px + 48} ${py + 27}H${px - 48}Z`), steel, [px - 56, py + 6, px + 56, py + 27], 4, { edge: 1.7, pale: .3 });
  // A pier of brick from floor to roof.
  const pier = new Path2D("M786 26H970V560H786Z");
  washed(p, pier, brick, [786, 26, 970, 540], 18, { edge: 2, pale: .34, tooth: .7 });
  const courses = new Path2D();
  for (let y = 26, j = 0; y < 560; y += 13, j++) {
    courses.moveTo(786, y);
    courses.lineTo(970, y);
    for (let x = 786 + (j % 2) * 17; x < 970; x += 34) {
      courses.moveTo(x, y);
      courses.lineTo(x, y + 13);
      if (rand() < .3) bloom(p, x + 17, y + 6.5, 15, 5, rand() < .5 ? C.ink : C.paper, .22, j + 3);
    }
  }
  hatch(p, pier, courses, wash(C.ink, .5));
  haze(p, 380, .07);
}

/** Yellow dust that hangs over a bench. */
function haze(p: Pen, y: number, k: number) {
  const rand = brushRandom(Math.round(y));
  for (let i = 0; i < 9; i++) bloom(p, 720 * rand(), y - 40 + 50 * rand(), 90 + 90 * rand(), 16 + 26 * rand(), mix(powder, C.paper, .25), k, i + 4);
}

/** What stands nearest to us: crates that hide the worker's legs, and finished shells in a row. */
export function foreground(c: Pen) {
  c.drawImage(cached("foreground", () => plate(W, 180, p => {
    p.translate(0, -360);
    const box = (x: number, y: number, w: number, h: number, seed: number) => {
      washed(p, new Path2D(`M${x} ${y}H${x + w}V${y + h}H${x}Z`), wood, [x, y, x + w, y + h], seed, { edge: 2, pale: .3 });
      for (let i = 1; i < 4; i++) line(p, `M${x} ${y + h * i / 4}h${w}`, mix(wood, C.ink, .6), 1.2);
      for (const u of [.12, .88]) washed(p, new Path2D(`M${x + w * u - 7} ${y}h14v${h}h-14Z`), mix(wood, C.paper, .16), [x + w * u - 7, y, x + w * u + 7, y + h], seed + 2, { edge: 1.3, pale: .3 });
    };
    box(664, 396, 190, 84, 5);
    box(838, 430, 150, 60, 8);
    box(640, 478, 340, 90, 11);
    for (let i = 0; i < 10; i++) shell(p, 30 + i * 66, 566, 116, i % 3 !== 1);
  })), 0, 360, W, 180);
}

/** Yellow motes that drift through the hall, `k` of them. */
export function motes(c: Pen, t: number, k: number) {
  for (let i = 0; i < 150; i++) {
    const a = clamp(150 * k - i);
    if (a <= 0) break;
    const x = ((i * 137.5 + t * (5 + i % 7)) % 1000 + 1000) % 1000 - 20, y = 130 + ((i * 61.8 - t * (2 + i % 5) * 1.1) % 300 + 300) % 300 + 5 * Math.sin(t + i);
    dot(c, x, y, .8 + (i % 4) * .45, wash(powder, .8 * a));
  }
  // It smokes up from the pan.
  for (let i = 0; i < 26; i++) {
    const u = (t * .22 + i * .618) % 1;
    dot(c, PAN[0] + 34 * Math.sin(i * 7) + 46 * u * Math.sin(i * 3), PAN[1] - 14 - 90 * u, 1 + 7 * u, wash(powder, k * .3 * (1 - u)));
  }
}

// ---------- one worker ----------

export interface Look {
  /** From well fed (0) to skin and bone (1). */
  thin: number;
  /** Sweat on the face and in the shirt. */
  sweat: number;
  /** Eyes from half open (0) to shut (1), and the head sinks. */
  shut: number;
  /** A flush under the skin. */
  fever: number;
}

/** A limb of varying width along a bent line through `points`. */
function limb(points: Spot[], widths: number[]) {
  const n = 18, left: Spot[] = [], right: Spot[] = [], last = points.length - 1;
  const at = (u: number): Spot => {
    // Straight bones with a rounded joint between them.
    const i = Math.min(last - 1, Math.floor(u * last)), f = u * last - i, [a, b] = [points[i], points[i + 1]];
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  };
  for (let i = 0; i <= n; i++) {
    const u = i / n, e = .06, [x, y] = at(u).map((v, k) => (v * 2 + at(clamp(u - e))[k] + at(clamp(u + e))[k]) / 4);
    const [ax, ay] = at(clamp(u - .12)), [bx, by] = at(clamp(u + .12)), l = Math.hypot(bx - ax, by - ay);
    const j = Math.min(last - 1, Math.floor(u * last)), w = lerp(widths[j], widths[j + 1], u * last - j) / 2;
    left.push([x - (by - ay) / l * w, y + (bx - ax) / l * w]);
    right.unshift([x + (by - ay) / l * w, y - (bx - ax) / l * w]);
  }
  return new Path2D(`M${[...left, ...right].map(p => p.join(" ")).join("L")}Z`);
}

/**
 * The worker from the front, a shoulder against the pier: the face is centred on (0, 0)
 * and 108 tall, the belt is at y 322. Everything follows from `look`, so it can change slowly.
 */
export function worker(c: Pen, t: number, { thin: u, sweat, shut, fever }: Look) {
  const flesh = mix(mix(skin, C.selfish, .16 * fever), mix(C.energy, C.dead, .5), .16 * u), pen = 2;
  const shirt = mix(mix(C.dead, C.paper, .52), C.membrane, .1), wet = mix(mix(shirt, C.membrane, .25), C.ink, .3), trousers = mix(steel, C.ink, .5), cap = mix(mix(steel, wood, .4), C.ink, .35), hair = mix(wood, C.ink, .55);
  const breath = Math.sin(t * lerp(1.7, 3.4, fever)), chest = 1 + .012 * breath;
  const cloth = (d: Path2D | string, base: string, box: Box, seed: number, pale = .28) => {
    const path = typeof d === "string" ? new Path2D(d) : d;
    washed(c, path, base, box, seed, { edge: 0, pale, tooth: .45 });
    line(c, path, mix(base, C.ink, .72), pen);
    return path;
  };
  const S = lerp(95, 76, u), B = lerp(86, 56, u), A = lerp(84, 45, u);
  c.save();
  // The trousers, held by braces and too wide by now.
  cloth(`M${-A - 3} 318C${-A - 8} 380 ${-A - 6} 430 ${-A} 480H${A}C${A + 6} 430 ${A + 8} 380 ${A + 3} 318Z`, trousers, [-A, 318, A, 480], 7);
  // Arms hang from the shoulders: a sleeve rolled at the elbow, then the forearm and the hand.
  for (const s of [-1, 1]) {
    const shoulder: Spot = [s * (S - 14), 98], elbow: Spot = [s * (S + 9), 204], wrist: Spot = [s * (S + 2), 296];
    cloth(limb([elbow, [s * (S + 7), 250], wrist], [lerp(32, 20, u), lerp(29, 17, u), lerp(20, 13, u)]), flesh, [s * (S + 5) - 18, 190, s * (S + 5) + 18, 300], 5);
    const [hx, hy] = wrist;
    cloth(`M${hx - s * 9} ${hy - 4}C${hx - s * 15} ${hy + 10} ${hx - s * 17} ${hy + 22} ${hx - s * 15} ${hy + 31}C${hx - s * 11} ${hy + 33} ${hx - s * 10} ${hy + 27} ${hx - s * 8} ${hy + 22}L${hx - s * 6} ${hy + 46}C${hx - s * 2} ${hy + 51} ${hx + s * 7} ${hy + 49} ${hx + s * 9} ${hy + 42}C${hx + s * 13} ${hy + 26} ${hx + s * 12} ${hy + 10} ${hx + s * 8} ${hy - 4}Z`, mix(flesh, powder, .22), [hx - 16, hy, hx + 16, hy + 48], 3);
    for (const f of [-1, 3]) line(c, `M${hx + s * f} ${hy + 28}L${hx + s * f} ${hy + 46}`, mix(flesh, C.ink, .55), 1.2);
    cloth(limb([shoulder, [s * (S + 1), 150], elbow], [lerp(47, 33, u), lerp(43, 29, u), lerp(40, 30, u)]), mix(shirt, C.ink, .06), [s * S - 24, 80, s * S + 24, 210], 6);
    line(c, limb([[s * (S + 6), 192], [s * (S + 9), 201], [s * (S + 9), 210]], [lerp(39, 32, u), lerp(40, 33, u), lerp(39, 32, u)]), mix(shirt, C.ink, .7), 1.6);
  }
  // Neck and chest in the open collar.
  const n = lerp(21, 14.5, u);
  cloth(`M${-n} 24C${-n + 1} 50 ${-n - 4} 66 ${-S + 28} 80L0 142L${S - 28} 80C${n + 4} 66 ${n - 1} 50 ${n} 24Z`, mix(flesh, C.proton, .1), [-40, 30, 40, 130], 11);
  bloom(c, 0, 58, n, 12, mix(flesh, C.ink, .6), .4, 3);
  for (const s of [-1, 1]) {
    // Cords of the neck and collarbones stand out as the flesh goes.
    line(c, `M${s * n * .7} 48Q${s * n * .45} 70 ${s * 4} 84`, wash(mix(flesh, C.ink, .6), .25 + .6 * u), 1.6);
    line(c, `M${s * 5} 88Q${s * 20} 80 ${s * 40} 82`, wash(mix(flesh, C.ink, .6), .3 + .6 * u), 1.8);
  }
  const k = chest;
  const front = new Path2D(`M${-n - 3} 62C${-S * .55} 72 ${-S + 8} 76 ${-S} 98C${-S + 2} 130 ${-B * k} 160 ${-B * k + 3} 210C${-B + 3} 250 ${-A - 4} 285 ${-A - 5} 324Q0 334 ${A + 5} 324C${A + 4} 285 ${B - 3} 250 ${B * k - 3} 210C${B * k} 160 ${S - 2} 130 ${S} 98C${S - 8} 76 ${S * .55} 72 ${n + 3} 62L3 146H-3Z`);
  cloth(front, shirt, [-S, 62, S, 326], 14, .34);
  c.save();
  c.clip(front);
  if (sweat > 0) for (const [x, y, rx, ry] of [[0, 168, 40, 70], [-S + 6, 146, 30, 50], [S - 6, 146, 30, 50], [-10, 262, 34, 34]]) bloom(c, x, y, rx * (.5 + .5 * sweat), ry * (.5 + .5 * sweat), wet, .95 * sweat, 6 + rx);
  // Folds: the shirt was cut for a heavier body.
  const folds = new Path2D();
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) folds.addPath(new Path2D(`M${s * (A + 6)} ${322 - i * 17}Q${s * (A - 14)} ${300 - i * 18} ${s * (A - 26 - 5 * i)} ${262 - i * 17}`));
  line(c, folds, wash(mix(shirt, C.ink, .7), .18 + .5 * u), 1.4);
  line(c, "M0 146V330", mix(shirt, C.ink, .55), 1.6);
  for (const y of [172, 210, 248, 286]) dot(c, 5, y, 2.4, mix(shirt, C.ink, .5));
  for (const s of [-1, 1]) {
    line(c, `M${s * lerp(50, 42, u)} 66C${s * lerp(46, 37, u)} 150 ${s * lerp(40, 28, u)} 240 ${s * lerp(38, 27, u)} 330`, mix(wood, C.ink, .55), 13);
    line(c, `M${s * lerp(50, 42, u)} 66C${s * lerp(46, 37, u)} 150 ${s * lerp(40, 28, u)} 240 ${s * lerp(38, 27, u)} 330`, wood, 9.6);
  }
  c.restore();
  for (const s of [-1, 1]) cloth(`M${s * (n + 1)} 52C${s * (n + 12)} 60 ${s * (n + 22)} 72 ${s * (n + 24)} 84L${s * (n + 6)} 104L${s * 7} 138C${s * 8} 108 ${s * (n - 2)} 84 ${s * (n + 1)} 52Z`, mix(shirt, C.paper, .3), [-50, 52, 50, 138], 4, .3);

  // The head leans towards the pier.
  c.translate(0, 46);
  c.rotate(.12 + .1 * shut + .006 * breath);
  c.translate(0, -46 + 9 * shut);
  const J = lerp(42, 30, u), jaw = lerp(33, 20, u);
  for (const s of [-1, 1]) {
    cloth(`M${s * 35}-10C${s * 47}-17 ${s * 48} 14 ${s * 34} 16Z`, flesh, [-46, -14, 46, 16], 3);
    cloth(`M${s * 38}-32L${s * 40}-6L${s * 33} 2L${s * 31}-30Z`, hair, [-40, -32, 40, 2], 2, .1);
  }
  const face = cloth(`M-37-16C-39 4 ${-J} 18 ${-jaw} 38C${-jaw * .72} 52-9 58 0 58S${jaw * .72} 52 ${jaw} 38C${J} 18 39 4 37-16C35-46-35-46-37-16Z`, flesh, [-38, -44, 38, 58], 10, .22);
  c.save();
  c.clip(face);
  for (const s of [-1, 1]) {
    bloom(c, s * 22, 14, 11, 8, C.selfish, .16 + .34 * fever, 5 + s);
    bloom(c, s * 28, 28, 8, 17, mix(flesh, C.ink, .62), .5 * u, 7);
    bloom(c, s * 15.5, 2, 12, 9, mix(flesh, mix(C.ink, C.selfish, .3), .6), .12 + .42 * u, 4);
  }
  bloom(c, 0, -20, 38, 12, mix(flesh, C.ink, .6), .4, 8);
  c.restore();
  const edge = mix(flesh, C.ink, .72);
  for (const s of [-1, 1]) {
    if (shut < .8) {
      // Lids half down over tired eyes.
      faded(c, 1 - shut, () => {
        fill(c, `M${s * 15 - 7.5} 0Q${s * 15} ${-3.5} ${s * 15 + 7.5} 0Q${s * 15} 6 ${s * 15 - 7.5} 0Z`, mix(C.card, flesh, .2));
        c.save();
        c.clip(new Path2D(`M${s * 15 - 7.5} -.6Q${s * 15} ${-3.8} ${s * 15 + 7.5} -.6V6H${s * 15 - 7.5}Z`));
        dot(c, s * 15 - 1, 1.2, 3.5, C.ink);
        c.restore();
        line(c, `M${s * 15 - 8.5} .4Q${s * 15} ${-4.4} ${s * 15 + 8.5} .4`, C.ink, 2.4);
      });
    }
    faded(c, shut, () => line(c, `M${s * 15 - 8.5} 1Q${s * 15} 6.4 ${s * 15 + 8.5} 1`, C.ink, 2.4));
    line(c, `M${s * 7} ${lerp(-11.5, -13.5, u)}Q${s * 15} ${lerp(-15, -14, u)} ${s * 26} ${lerp(-10.5, -8, u)}`, mix(hair, C.ink, .2), 3.2);
    line(c, `M${s * 9} 9.5Q${s * 15} 13 ${s * 22} 9`, wash(edge, .25 + .5 * u), 1.3);
    line(c, `M${s * 11} 22Q${s * 17} 29 ${s * 16} 38`, wash(edge, .2 + .5 * u), 1.4);
  }
  line(c, "M2 1C5 10 8 14 6 18Q1 22-5 18", edge, 1.8);
  line(c, `M-9.5 36Q0 ${lerp(37.5, 32.5, u)} 9.5 36`, mix(mix(C.selfish, flesh, .4), C.ink, .35), 2.6);
  line(c, "M-4 41.5Q0 43 4 41.5", wash(edge, .5), 1.2);
  cloth("M-45-24C-52-54-26-69 2-68C34-69 54-52 46-24C30-36-30-36-45-24Z", cap, [-48, -68, 48, -24], 9, .2);
  cloth("M-39-26C-26-38 26-38 39-26C34-13-34-13-39-26Z", mix(cap, C.ink, .28), [-39, -36, 39, -16], 6, .12);
  // Drops gather at the temples, run down and fall.
  for (const [i, [x0, y0, x1, y1]] of ([[-33, -8, -26, 38], [33, -10, 26, 40], [-8, -15, -3, -5], [-24, 34, -10, 62], [12, -15, 4, -4], [23, 36, 9, 64]] as const).entries()) {
    const v = (t * .34 + i * .383) % 1, d = v ** 1.8;
    faded(c, clamp(sweat * 6 - i) * clamp(v / .15) * clamp((1 - v) / .12), () => drop(c, lerp(x0, x1, d), lerp(y0, y1, d), 3.4));
  }
  c.restore();
}

function drop(c: Pen, x: number, y: number, r: number) {
  const d = `M${x} ${y - 1.9 * r}C${x + r * .5} ${y - r} ${x + r} ${y - r * .3} ${x + r} ${y + r * .2}A${r} ${r} 0 0 1 ${x - r} ${y + r * .2}C${x - r} ${y - r * .3} ${x - r * .5} ${y - r} ${x} ${y - 1.9 * r}Z`;
  fill(c, d, mix(C.membrane, C.paper, .62));
  line(c, d, mix(C.membrane, C.ink, .4), 1.5);
  line(c, `M${x - r * .4} ${y + r * .4}Q${x - r * .5} ${y - r * .2} ${x - r * .1} ${y - r * .7}`, C.card, 1.3);
}

/** A fever thermometer, 36 to 42 °C, its bulb at (x, y + 330). */
export function thermometer(c: Pen, x: number, y: number, degrees: number) {
  const foot = 292, at = (d: number) => y + lerp(foot, 22, (d - 36) / 6), red = C.selfish;
  const glass = new Path2D(`M${x - 13} ${y + 304}V${y + 8}A13 13 0 0 1 ${x + 13} ${y + 8}V${y + 304}A26 26 0 1 1 ${x - 13} ${y + 304}Z`);
  fill(c, glass, mix(C.paper, C.water, .4));
  c.save();
  c.clip(glass);
  bloom(c, x + 9, y + 170, 8, 180, mix(C.membrane, C.ink, .2), .25, 5);
  c.restore();
  dot(c, x, y + 327, 18, red);
  c.fillStyle = red;
  c.fillRect(x - 6, at(degrees), 12, y + 327 - at(degrees));
  line(c, `M${x - 7} ${y + 334}A10 10 0 0 1 ${x - 9} ${y + 320}`, wash(C.paper, .8), 3);
  line(c, glass, C.ink, 2.6);
  for (let d = 36; d <= 42.01; d += .5) {
    const whole = Math.abs(d - Math.round(d)) < .1;
    line(c, `M${x + 13} ${at(d)}h${whole ? 14 : 8}`, C.ink, whole ? 2.2 : 1.4);
    if (whole && d % 2 < .1) say(c, String(Math.round(d)), x + 34, at(d) + 1, { size: 21, weight: 600, align: "left", halo: false });
  }
}

// ---------- the hole in the dam ----------

const pond = mix(C.membrane, C.ok, .16), foam = mix(C.water, C.paper, .7);
/** Where the hole comes out on the downstream face of the wall. */
export const SPOUT: Spot = [574, 226];
const CRACK = "M421 222L444 214L463 228L488 219L510 231L536 222L574 227M463 228L472 243L468 256M510 231L516 211L528 203";
/** Over `dam()`: a crack through the wall that weeps, and from `burst` seconds on a hole with the lake pouring out. */
export function breach(c: Pen, t: number, crack: number, burst: number) {
  c.save();
  c.lineCap = c.lineJoin = "round";
  if (crack > 0 && burst <= 0) {
    c.setLineDash([crack * 260, 999]);
    line(c, CRACK, wash(C.paper, .6), 5.5);
    line(c, CRACK, C.ink, 2.6);
    c.setLineDash([]);
    if (crack > .7) for (let i = 0; i < 5; i++) {
      const v = (t * .55 + i / 5) % 1;
      drop(c, SPOUT[0] + 6 + 120 * v, SPOUT[1] + 4 + 106 * v - 4, 3.4 * clamp(v * 6));
    }
  }
  if (burst > 0) {
    const k = clamp(burst / .28), r = lerp(4, 19, k);
    const mouth = new Path2D(`M419 ${226 - r * 1.2}L446 ${224 - r * .8}L470 ${226 - r * 1.05}L498 ${224 - r * .8}L526 ${227 - r}L${SPOUT[0] - 14 - r * .3} ${226 - r * .9}L${SPOUT[0] + 20} ${226 + r}L540 ${226 + r * .85}L512 ${228 + r * 1.05}L484 ${226 + r * .8}L452 ${228 + r}L419 ${226 + r * 1.2}Z`);
    line(c, mouth, mix(C.ink, C.dead, .2), 6);
    fill(c, mouth, mix(pond, C.ink, .12));
    c.save();
    c.clip(mouth);
    for (let i = 0; i < 9; i++) {
      c.setLineDash([26 + i * 5 % 17, 30]);
      c.lineDashOffset = -t * 330 - i * 31;
      line(c, `M400 ${226 + (i - 4) * 4}H610`, wash(i % 2 ? foam : mix(pond, C.paper, .3), .8), 2);
    }
    c.restore();
    c.setLineDash([]);
    line(c, "M446 208L438 190L446 176M526 208L534 190L528 178M484 244L478 262L488 276M540 246L548 262", mix(C.ink, C.dead, .2), 2.4);
    // The jet: thrown out level, then it falls to the river.
    const fly = (s: number, off: number): Spot => [SPOUT[0] - 22 + 280 * s, SPOUT[1] + off * (1 - .25 * s) + 14 * s + 190 * s * s];
    const reach = clamp(burst / .5), edge = (off: number) => Array.from({ length: 25 }, (_, i) => fly(reach * i / 24, off + 2.4 * Math.sin(i * .9 - t * 15 + off)));
    const lip = (off: number) => edge(off).map(p => p.join(" ")).join("L"), jet = new Path2D(`M${lip(-16)}L${[...edge(19)].reverse().map(p => p.join(" ")).join("L")}Z`);
    fill(c, jet, mix(pond, C.paper, .3));
    c.save();
    c.clip(jet);
    for (let i = 0; i < 13; i++) {
      c.setLineDash([22 + i * 7 % 23, 18 + i * 5 % 19]);
      c.lineDashOffset = -t * 420 - i * 47;
      line(c, `M${Array.from({ length: 25 }, (_, j) => fly(j / 24, (i - 6) * 3).join(" ")).join("L")}`, wash(i % 3 ? foam : mix(pond, C.ink, .3), .85), i % 3 ? 2.6 : 1.6);
    }
    c.restore();
    line(c, `M${lip(-16)}M${lip(19)}`, mix(pond, C.ink, .5), 1.8);
    for (let i = 0; i < 90; i++) {
      const v = (t * 1.5 + i * .618) % 1, s = v * reach, [x, y] = fly(s, 0), a = i * 2.4;
      dot(c, x + (10 + 30 * v) * Math.cos(a), y + (12 + 16 * v) * Math.sin(a), 1.4 + i % 4 * .9, wash(foam, .85 * (1 - v)));
    }
    if (reach >= 1) for (let i = 0; i < 70; i++) {
      const v = (t * 1.3 + i * .377) % 1, a = -Math.PI * ((i * .618) % 1), r = 14 + 60 * v;
      dot(c, 832 + r * Math.cos(a) * 1.1, 436 + r * .75 * Math.sin(a) + 26 * v * v, 5 * (1 - v) + 1.6, wash(foam, .9 * (1 - v)));
    }
    // Bits of the wall go with it at first.
    if (burst < 1.3) for (let i = 0; i < 12; i++) {
      const [x, y] = fly(burst * (.75 + .04 * i), 24 * Math.sin(i * 5) - 30 * burst * (i % 3));
      c.save();
      c.translate(x, y);
      c.rotate(burst * (3 + i % 4) + i);
      const s = 3.5 + i % 4 * 2;
      fill(c, `M${-s} ${-s * .7}L${s} ${-s}L${s * .8} ${s}L${-s * .9} ${s * .6}Z`, mix(C.dead, C.paper, .4));
      line(c, `M${-s} ${-s * .7}L${s} ${-s}L${s * .8} ${s}L${-s * .9} ${s * .6}Z`, C.ink, 1.5);
      c.restore();
    }
  }
  c.restore();
}

// ---------- the car ----------

/** A level road: nothing but the leak slows the car. */
const ROAD = 398;
export function country(c: Pen) {
  c.drawImage(cached("country", () => plate(700, H, p => {
    p.drawImage(ground(), 0, 0, W, H);
    const sky = new Path2D();
    sky.rect(0, 0, 700, H);
    fill(p, sky, mix(C.membrane, C.paper, .74));
    const rand = brushRandom(9);
    for (let i = 0; i < 12; i++) bloom(p, 700 * rand(), 30 + 190 * rand(), 70 + 90 * rand(), 9 + 16 * rand(), C.paper, .5, i + 2);
    const far = new Path2D("M0 330C80 290 150 282 230 306S360 250 460 262S620 300 700 270V540H0Z");
    washed(p, far, mix(mix(C.ok, C.membrane, .4), C.paper, .3), [0, 100, 700, 540], 5, { edge: 1.2, pale: .4 });
    const near = new Path2D(`M-10 ${ROAD}H710V560H-10Z`);
    washed(p, near, mix(C.ok, C.energy, .28), [0, 200, 700, 540], 13, { edge: 0, pale: .26 });
    const grass = new Path2D();
    for (let i = 0; i < 190; i++) {
      const x = 700 * rand(), y = ROAD + 34 + 260 * rand() ** 1.4;
      grass.addPath(new Path2D(`M${x} ${y}q2-7 ${5 * rand() - 2}-12M${x + 4} ${y}q2-5 5-9`));
    }
    hatch(p, near, grass, wash(mix(C.ok, C.ink, .6), .7));
    const road = `M-10 ${ROAD + 9}H710`;
    line(p, road, mix(wood, C.ink, .4), 25);
    line(p, road, mix(mix(C.energy, C.dead, .5), C.paper, .5), 21);
    grain(p, sky, .3);
  })), 0, 0, 700, H);
}

/** A little car of the time on the road, `x` along it, its wheels turned with the way it has come. `gas` is how hard it puffs. */
export function car(c: Pen, x: number, t: number, gas: number) {
  c.save();
  c.translate(x, ROAD + 2);
  c.scale(1.5, 1.5);
  // More gas, more smoke.
  for (let i = 0; i < 9; i++) {
    const u = (t * .7 + i / 9) % 1, r = (4 + 17 * u) * (.55 + .6 * gas);
    dot(c, -66 - 62 * u, -12 - 26 * u * u + 3 * Math.sin(i * 4), r, wash(mix(C.dead, C.ink, .55), .85 * (1 - u) * (.45 + .55 * gas)));
  }
  c.translate(0, .9 * Math.sin(t * (22 + 16 * gas)) * (.4 + .6 * gas));
  const paint = mix(C.selfish, C.ink, .12), ink = mix(C.ink, paint, .15);
  const body = (d: string, base: string, box: Box, seed: number, pale = .2) => {
    washed(c, new Path2D(d), base, box, seed, { edge: 0, pale, tooth: .4 });
    line(c, d, ink, 1.8);
  };
  // The driver leans over the wheel.
  body("M-17-46C-18-60-10-66-2-65C6-64 9-55 9-44Z", mix(C.membrane, C.ink, .25), [-18, -66, 9, -44], 5);
  body("M-6-79C-7-70-3-65 3-65C9-65 12-69 11-75L14-77L11-79C10-84 6-86 2-86C-3-86-6-83-6-79Z", skin, [-7, -86, 14, -65], 3);
  body("M-8-79C-9-88-3-91 3-90C9-90 12-86 12-81L18-79C14-77 6-81-8-79Z", mix(wood, C.ink, .3), [-9, -91, 18, -78], 4);
  dot(c, 8, -76.5, 1.2, C.ink);
  body("M-6-66C-14-68-26-62-34-66C-30-58-18-58-4-61Z", mix(C.energy, C.paper, .1), [-34, -68, -4, -58], 2);
  line(c, "M0-57L22-52", mix(C.ink, C.membrane, .4), 6);
  line(c, "M19-60L26-44M22-52L34-34", ink, 2.6);
  // Tub, bonnet, radiator, mudguards.
  body("M-52-20C-54-34-50-44-42-46H14L20-38L30-40V-14H-50Z", paint, [-54, -46, 30, -14], 8);
  body("M28-41L60-37V-14H28Z", paint, [28, -41, 60, -14], 9);
  body("M59-40H66V-12H59Z", mix(C.energy, C.dead, .3), [59, -40, 66, -12], 2);
  line(c, "M34-34V-20M39-34V-20M44-33V-20M49-33V-20", ink, 1.4);
  line(c, "M26-41V-62M26-62L32-62", ink, 1.8);
  dot(c, 68, -34, 4.6, ink);
  dot(c, 69, -34, 3, mix(C.energy, C.paper, .4));
  for (const wx of [-36, 48]) {
    body(`M${wx - 21}-10C${wx - 18}-31 ${wx + 18}-31 ${wx + 21}-10L${wx + 17}-10C${wx + 14}-25 ${wx - 14}-25 ${wx - 17}-10Z`, mix(C.ink, C.membrane, .2), [wx - 21, -31, wx + 21, -10], 2);
    line(c, new Path2D(`M${wx - 14.5}-7a14.5 14.5 0 1 0 29 0a14.5 14.5 0 1 0-29 0`), ink, 5);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI / 5 + x / 1.5 / 14.5;
      line(c, `M${wx - 12 * Math.cos(a)} ${-7 - 12 * Math.sin(a)}L${wx + 12 * Math.cos(a)} ${-7 + 12 * Math.sin(a)}`, mix(C.energy, C.ink, .3), 1.7);
    }
    dot(c, wx, -7, 3.4, ink);
  }
  c.restore();
}

/** A round look at the driver's foot: a boot that presses a pedal down, `k` from resting to the floor. */
export function pedal(c: Pen, x: number, y: number, r: number, k: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  const all = new Path2D();
  all.arc(0, 0, 100, 0, TURN);
  fill(c, all, mix(C.paper, wood, .16));
  c.save();
  c.clip(all);
  const floor = new Path2D("M-120 58H34L112-20V120H-120Z");
  washed(c, floor, wood, [-100, -20, 110, 110], 6, { edge: 2.2, pale: .4 });
  hatch(c, floor, new Path2D("M-120 76H60L120 16M-120 94H70L120 44"), mix(wood, C.ink, .5));
  const a = lerp(-.74, -.24, k);
  c.translate(-44, 54);
  // The pedal turns with the sole that lies on it.
  c.save();
  c.rotate(a);
  const plateX = 62;
  line(c, `M${plateX + 16} 6L${plateX + 30} 38`, C.ink, 9);
  line(c, `M${plateX + 16} 6L${plateX + 30} 38`, mix(steel, C.paper, .2), 5.4);
  washed(c, new Path2D(`M${plateX - 10} 1H${plateX + 42}V10H${plateX - 10}Z`), steel, [plateX - 10, 1, plateX + 42, 10], 4, { edge: 2.4, pale: .2 });
  c.restore();
  const ankle: Spot = [Math.cos(a) * 16 + Math.sin(a) * 34, Math.sin(a) * 16 - Math.cos(a) * 34];
  const leg = limb([[-52, -190], [lerp(-52, ankle[0], .55), lerp(-190, ankle[1], .55)], ankle], [58, 46, 36]);
  washed(c, leg, mix(C.membrane, C.ink, .34), [-90, -190, 20, ankle[1]], 7, { edge: 2.2, pale: .24 });
  c.rotate(a);
  const boot = "M-4 0V-14C-8-26-4-38-4-50L34-52C36-42 40-34 52-30C70-26 92-24 98-12C101-6 100-2 98 0Z";
  washed(c, new Path2D(boot), mix(wood, C.ink, .4), [-6, -52, 100, 0], 5, { edge: 2.4, pale: .2 });
  line(c, "M-5-1H99", C.ink, 5);
  line(c, "M36-44L46-50M42-37L53-43M50-32L60-38", mix(wood, C.paper, .5), 2.4);
  c.restore();
  line(c, all, C.ink, 3);
  c.restore();
}

/** The paper that lies over the right of the frame, its left edge soft. `x` is where it is whole. */
export function sidePaper(c: Pen, x: number, k: number) {
  const soft = 90;
  faded(c, k, () => c.drawImage(cached(`side-${x}`, () => plate(W - x + soft, H, p => {
    p.drawImage(ground(), soft - x, 0, W, H);
    const g = p.createLinearGradient(0, 0, soft, 0);
    g.addColorStop(0, "#0000");
    g.addColorStop(1, "#000");
    p.globalCompositeOperation = "destination-in";
    p.fillStyle = g;
    p.fillRect(0, 0, W, H);
  })), x - soft, 0, W - x + soft, H));
}
