// Follow the bend in a string. At each change of scale the action stays at
// the centre of the frame, from a single residue out to the whole vessel.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { carbonDioxide } from "../membrane";
import { bead } from "../membrane-art";
import { chain, machine, protein, slip } from "../molecules";
import type { Point as P } from "./water-fold";
import { bead as polarBead, depths, thread } from "./water-art";
import { library } from "./recap-library";

const { cos, sin, PI } = Math;
const mid = W / 2;
// Representative stretches of the two proteins. The pocket and pleats
// stand for the folds of the whole molecules.
const letters = "KETAAAKFERQHMDSST"; // Opening of mature bovine RNase A.
const prion = "SNQNNFVHDCVNITIKQ";

function clock(m: Moments) {
  const at = (zh: string, en: string) => m("recap", zh, en);
  return {
    water: at("在水里", "Jostled about in water"),
    fold: at("自己折成", "it folded itself"), cut: at("一把剪刀", "scissors"),
    another: at("换一种", "A different string"), pocket: at("折出另一个口袋", "folds a different pocket"),
    work: at("几百万年的事", "and does in a blink"),
    blood: at("有的，换错", "In one of them"), change: at("换错一颗珠子", "a single wrong bead"),
    jam: at("血管就会堵", "can block a blood vessel"),
    stack: at("有的，连折错", "In another"), wrong: at("连折错的样子", "even a wrong fold"),
    spread: at("都能传下去", "can spread"), back: at("一条线变成", "Between a string"),
    machine: at("一台机器", "a machine"), type: at("一串字母", "a line of letters"),
    glass: at("和一杯水", "and some water"), finale: m("finale"),
  };
}
type Clock = ReturnType<typeof clock>;

export function paint(c: Pen, t: number, m: Moments) {
  const k = clock(m);
  c.lineJoin = c.lineCap = "round";
  if (t < k.finale + .9) {
    c.drawImage(ground("water"), 0, 0, W, H);
    const desk = ease(t, k.type, .9);
    faded(c, 1 - desk, () => depths(c, t, .63));
    faded(c, desk, () => c.drawImage(ground(), 0, 0, W, H));
    if (t < k.blood + .8) enzymes(c, t, k);
    if (t > k.blood && t < k.stack + .83) blood(c, t, k);
    if (t >= k.stack) copies(c, t, k);
  }
  faded(c, ease(t, k.finale, .9), () => library(c, t, m));
}

// Both arms turn from the middle out. Keeping the links at full length
// lets the tips curl under the pocket instead of vanishing into its sides.
const turns = [-.45, -1.29, -.54, .31, 1.13, 1.86, 2.46, 2.96];
function strand(t: number, fold: number, flat = 0): P[] {
  const y0 = 253 + 9 * sin(t) * (1 - fold);
  const points: P[] = [[mid, y0]];
  for (const s of [-1, 1]) {
    let x = mid, y = y0;
    turns.forEach((turn, i) => {
      const wobble = .24 * sin(i * 1.22 + s * t) + .1 * cos(2.8 * t + s * i);
      const loose = (1.06 * cos(.57 * i + .37) + wobble) * s * (1 - flat);
      const a = lerp(loose, turn, fold);
      const d = lerp(63 - 14 * flat, 70, fold);
      x += d * s * cos(a);
      y += d * sin(a);
      if (s > 0) points.push([x, y]);
      else points.unshift([x, y]);
    });
  }
  // Follow the span of the chain as the longer arm swings in.
  const xs = points.map(([x]) => x), shift = mid - (Math.max(...xs) + Math.min(...xs)) / 2;
  return points.map(([x, y]) => [x + shift, y]);
}

// A cut after U, as in the close view of the three side chains.
function snip(c: Pen, t: number, k: Clock) {
  const dock = ease(t, k.fold, k.cut - k.fold);
  const apart = ease(t, k.cut, .69);
  const y = 226 - 166 * (1 - dock) - 75 * apart + 3 * sin(1.9 * t);
  const seq = "AAGCGUACCUGA";
  const strip = (u: number, side = 0): P => [
    mid + 548 * (u - .5) + side * 119 * apart,
    y - (104 - 53 * apart) * cos(PI * u) ** 2,
  ];
  if (!apart) return slip(c, strip, { seq });
  for (const side of [-1, 1]) {
    c.save();
    // Trim the rounded ends so the new edges meet at the cut.
    c.beginPath();
    c.rect(mid + side * 119 * apart, 0, side * mid, H);
    c.clip();
    slip(c, u => strip(u / 2 + (side > 0 ? .5 : 0), side), { seq: side > 0 ? seq.slice(6) : seq.slice(0, 6) });
    c.restore();
  }
}

function enzymes(c: Pen, t: number, k: Clock) {
  const fold = ease(t, k.water, k.cut - k.water - .12);
  const skin = ease(t, k.cut - .91, .59), swap = ease(t, k.another, .93);
  const open = ease(t, k.pocket, Math.min(1, k.work - k.pocket));
  const leave = ease(t, k.blood, .78);
  const bob = 3 * sin(t * 2);
  if (skin < 1) chain(c, strand(t, fold), 30 + 4 * fold, { seq: letters, alpha: 1 - skin });
  const squeeze = during(t, k.cut - .31, k.cut + .44, .36);
  faded(c, skin * (1 - swap), () => {
    c.translate(mid, 273 + bob);
    c.scale(1 - .079 * squeeze, 1 + .041 * squeeze);
    protein(c, 0, 0, 508, { t });
  });
  faded(c, during(t, k.fold - .23, k.another + .52, .55), () => snip(c, t, k));
  if (swap <= 0) return;
  const y = 280 + 34 * open + bob;
  machine(c, mid, y + leave * 150, 450, { t: t * .45, open: .88 * open, alpha: swap * (1 - leave) });
  // One incoming stream, two outgoing. Show the two fragments moving
  // apart at the lip before the next molecule settles in the cleft.
  const beat = .64, now = t - k.work;
  for (let i = 0; i < (k.blood - k.work) / beat; i++) {
    const age = now - i * beat;
    if (Math.abs(age) > 1.35) continue;
    const u = (Math.abs(age) / 1.35) ** 1.24, rise = sin(1.53 * u);
    const x = mid + 555 * u * Math.sign(age);
    const h = y - 20 - 186 * sin(1.56 * (1 - (1 - u) ** 2.65));
    faded(c, (1 - leave) * open * (1 - ease(u, .88, .12)), () => {
      const split = age > 0 ? rise : 0;
      if (age < 0) line(c, `M${x - 10} ${h}h34`, C.ink, 5);
      c.save();
      c.translate(x - 32, h + split * 21);
      c.rotate(.85 * age);
      const ring = "M24 0L12 21H-12L-24 0L-12-21H12Z";
      fill(c, ring, mix(C.energy, C.paper, .8));
      line(c, ring, mix(C.energy, C.ink, .55), 5);
      for (let j = 0; j < 6; j++) {
        bead(c, 24, 0, 7.8, C.energy);
        c.rotate(PI / 3);
      }
      c.restore();
      if (age >= 0) carbonDioxide(c, x + 28, h - 64 * split, 10, { angle: PI / 2 - 2.4 * split });
      else {
        for (const side of [-1, 1]) bead(c, x + 28 + 10 * rise, h + 15 * side, 10, C.selfish);
        bead(c, x + 28, h, 9.8, mix(C.ink, C.dead, .35));
      }
    });
  }
}

// The sixth residue of the mature beta chain. Widen the field until
// the sickled cell spans the throat and its neighbours have to stop.
function blood(c: Pen, t: number, k: Clock) {
  const there = ease(t, k.blood, .58), mistake = ease(t, k.change, .5);
  const out = ease(t, k.jam - .69, .83), jam = ease(t, k.jam - .58, .78);
  const away = ease(t, k.stack, .78);
  const x = 371 + 117 * jam;
  const route = (u: number): P => [-70 + 1100 * u, 256 + 34 * sin((.5 - u) * 5)];
  faded(c, out * (1 - away), () => {
    capillary(c, route, u => 245 - 137 * ease(u, .43, .23) + 59 * ease(u, .74, .29), { t: t * .54 });
    for (let j = 0; j < 3; j++) {
      const cx = 397 - 216 * j - (1 - ease(t, k.jam - .44 + j * .08, 1)) * (248 + 28 * j);
      redBloodCell(c, cx, route((cx + 70) / 1100)[1], 214, { t: t + j, angle: -.18 + .1 * j });
    }
    redBloodCell(c, x, 259 - 20.5 * jam, 194, { t, sickle: jam, angle: -.12 + 1.22 * jam });
  });
  faded(c, there * (1 - jam), () => {
    c.translate(lerp(mid, x, out), 252);
    const scale = 1 - .88 * out;
    c.scale(scale, scale);
    const pts = Array.from({ length: 11 }, (_, i): P => {
      const d = i - 5;
      return [d * 108, 90 * sin(.72 * d + .16 * sin(t * 3)) - 21];
    });
    const cord = new Path2D();
    for (const p of pts) cord.lineTo(...p);
    thread(c, cord, 17);
    pts.forEach(([u, v], i) => {
      if (i !== 5) return bead(c, u, v, 43, mix(C.machine, C.paper, .32));
      const r = 67 + 11 * sin(PI * mistake);
      polarBead(c, u, v, r, false);
      faded(c, mistake, () => polarBead(c, u, v, r, true));
    });
  });
}

// Copies approach from below. Each makes the same bends only when it
// reaches the previous one. Keep the last strand to tell the story again.
function copies(c: Pen, t: number, k: Clock) {
  const release = ease(t, k.back, 1.03);
  const fold = ease(t, k.machine, .84);
  const print = ease(t, k.type, .91);
  const skin = ease(t, k.machine + .45, .48) * (1 - print);
  const shape = strand(t, fold * (1 - print), print);
  for (let row = 0; row < 4; row++) {
    const start = row ? lerp(k.wrong, k.spread, (row - 1) / 2) : k.stack;
    const set = ease(t, start, .55);
    const appear = ease(t, row ? start - .47 : k.stack, .57);
    const alpha = appear * (row === 3 ? 1 : 1 - ease(t, k.back, .59));
    if (alpha <= 0) continue;
    const path: P[] = shape.map(([x, y], i) => {
      const a = (i - 8) * .62;
      const px = mid + lerp(34, 39, set) * (i - 8);
      const py = 124 + 82 * row + (1 - set) * (64 + 33 * sin(a + t)) + set * (i % 2 ? 17 : -17);
      return row === 3 ? [lerp(px, x, release), lerp(py, y, release)] : [px, py];
    });
    if (row) faded(c, set * (1 - ease(t, k.back, .42)), () => {
      c.setLineDash([4, 6]);
      for (let i = 1; i < path.length; i += 3) {
        const [x, y] = path[i];
        line(c, `M${x} ${y - 16}v-50`, C.inkSoft, 2.8);
      }
    });
    chain(c, path, 22, { seq: prion, alpha: alpha * (1 - release) });
    if (row !== 3) continue;
    if (!print) chain(c, path, lerp(22, 30, release), { seq: letters, alpha: release * (1 - skin) });
    if (skin > 0) protein(c, mid, 268, 495, { t, alpha: skin });
    if (print > 0) lettering(c, t, print, k.glass, path);
  }
}

// One letter under each residue. Make room before the water appears.
function lettering(c: Pen, t: number, print: number, glass: number, path: P[]) {
  const water = ease(t, glass - .57, .92);
  const x0 = lerp(mid, 318, water), gap = 49 - 17.4 * water;
  const row: P[] = path.map(([x, y], i) => [
    lerp(x, x0 + (i - 8) * gap, print),
    lerp(y, 213 + 6 * sin(i * .44 + t), print),
  ]);
  chain(c, row, gap * .47, { seq: letters, alpha: print });
  row.forEach(([x], i) => {
    say(c, letters[i], x, 295, { size: gap * .89, weight: 650, alpha: ease(print, .69, .31), halo: false });
  });
  const there = ease(t, glass, .69);
  faded(c, there, () => {
    c.translate(753, 254 + (1 - there) * 35);
    tumbler(c, t);
  });
}

const blue = mix(C.membrane, C.ink, .43);
function tumbler(c: Pen, t: number) {
  const glass = cached("tumbler", () => plate(326, 408, p => {
    p.translate(163, 204);
    const edge = new Path2D("M-134-156L-110 153C-108 193 108 194 110 153L134-156");
    const liquid = new Path2D("M-124-82L-104 138C-98 178 98 177 104 138L124-82Z");
    fill(p, edge, mix(C.water, C.card, .68));
    fill(p, oval(0, -156, 134, 30), mix(C.water, C.card, .68));
    fill(p, liquid, mix(C.membrane, C.water, .19));
    p.save();
    p.clip(liquid);
    bloom(p, 63, 92, 82, 117, C.membrane, .32, 43);
    bloom(p, -107, 13, 65, 164, C.membrane, .53, 5);
    bloom(p, -40, -23, 104, 94, C.card, .44, 121);
    bloom(p, 3, 141, 109, 47, C.membrane, .33, 8);
    fill(p, "M-111-97L-88 146L-78 147L-89-110ZM-75-104L-62 183H-54L-64-104ZM88-100L66 164L90 158L110-118Z", wash(C.card, .59));
    grain(p, liquid, .35);
    p.restore();
    fill(p, "M-114-133L-103-128L-84 132L-92 128ZM104-128L117-134L104 26L101-24Z", wash(C.card, .87));
    line(p, edge, blue, 2.6);
    line(p, liquid, wash(blue, .64), 1.5);
    line(p, "M121-145L98 139Q95 158 39 161M-124-143L-110 39M-106 146C-79 179 71 180 106 146", blue, 1.4);
    for (let i = 0; i < 6; i++) line(p, `M${102 - i * 4} ${64 + i * 8}l-5 45`, wash(blue, .63), .95);
    for (const [rx, ry] of [[134, 30], [129, 26]]) line(p, oval(0, -156, rx, ry), blue, 1.8);
    const surface = oval(0, -82, 124, 24);
    fill(p, surface, mix(C.water, C.membrane, .13));
    line(p, surface, blue, 1.85);
    line(p, "M-107-84C-90-106 89-113 113-83M-92-78Q-67-61-9-65", C.card, 3.9);
  }));
  c.drawImage(glass, -163, -204, 326, 408);
  for (let i = 0; i < 9; i++) {
    const u = (t * .14 + .381 * i) % 1;
    const x = 79 * sin(i * 5) + 3 * sin(t * 2 + i), y = 145 - 207 * u, r = 2 + i % 4;
    faded(c, .7 * sin(PI * u), () => {
      line(c, oval(x, y, r, r), blue, 1.3);
      dot(c, x - .32 * r, y - .35 * r, .46 * r, C.card);
    });
  }
}
