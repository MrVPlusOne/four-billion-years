// What made the first protein? The question hangs in the middle of a loop.
// One strand, first legible and then folded, gives us a way out.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { machine, protein, slip } from "../molecules";
import { ribbon, type Point } from "../molecules-art";
import { bubbles, nightSea, underwater } from "../replicators/origin-art";
import { cradle, handover, inside } from "./heart-art";
import { relay } from "./heart-relay";

export function paint(c: Pen, t: number, m: Moments) {
  const think = m("origin"), guess = m("origin", "所以很多人猜", "So many scientists suspect");
  const again = m("origin", "但它的心", "But its heart"), back = m("relay");
  if (t < think) return inside(c, t, m);
  if (t >= back) {
    const dark = ease(t, back, .72);
    if (dark < 1) living(c, t, m, again);
    faded(c, dark, () => relay(c, t, m));
    return;
  }
  const then = ease(t, Math.max(guess, m("origin", "还能自己干活", "and it can also") + 2.57), .85), now = ease(t, again, 1.28);
  if (then < 1) {
    c.drawImage(ground("water"), 0, 0, W, H);
    const rna = m("origin", "可 RNA", "RNA, though"), change = ease(t, rna, .64);
    faded(c, 1 - change, () => loop(c, t, m));
    faded(c, change, () => tool(c, t, m));
  }
  if (then && now < 1) faded(c, then, () => ocean(c, t, m, guess));
  faded(c, now, () => living(c, t, m, again));
}

function loop(c: Pen, t: number, m: Moments) {
  const only = m("origin", "要是只有", "If only"), first = m("origin", "那第一个", "then who made");
  const who = m("origin", "是谁造的", "who made the first");
  const places: Point[] = [[480, 101], [729, 355], [231, 355]];
  const arrows = [
    "M594 99C680 110 730 177 733 251", "M616 397Q480 465 344 397", "M227 251C230 177 280 110 366 99",
  ];
  const heads = ["M716 233L733 253L747 230", "M355 420L342 396L369 393", "M343 87L368 99L348 118"];
  const start = m("origin");
  for (let i = 0; i < 3; i++) {
    const u = lerp(only, first, i / 3), k = ease(t, u, (first - only) / 3);
    const [x, y] = places[i];
    const arrive = i === 0 ? 1 : ease(t, u - .22, .52);
    if (i === 1) machine(c, x, y, 207 * arrive, { t, shape: "double", alpha: arrive });
    else {
      const lift = i ? 1 : ease(t, start + .36, only + .52 - start);
      protein(c, x, lerp(246, y, lift), lerp(415, 194, lift) * arrive, { t: t + i, alpha: arrive });
    }
    const ink = mix(C.machine, C.ink, .48);
    drawn(c, arrows[i], 302, k, ink, 4);
    faded(c, ease(k, .81, .19), () => line(c, heads[i], ink, 4));
  }
  const name = ease(t, only - .1) * (1 - ease(t, first, .46));
  say(c, tr("蛋白质", "Protein"), 480, 245, { size: 33, weight: 620, alpha: name });
  say(c, "?", 480, 282, { size: 132, weight: 650, color: C.ink, alpha: ease(t, Math.min(who, first + .42), .48) });
}

// Turn the bonds of one continuous strand. Its arc length stays the same
// as its centre becomes a pocket for the two pieces from the first film.
function tool(c: Pen, t: number, m: Moments) {
  const fold = m("origin", "还能自己干活", "and it can also"), bend = ease(t, fold, 1.13);
  const pieces = ease(t, fold + .36, .75);
  const points: Point[] = [[0, 0]];
  for (let i = 1; i <= 100; i++) {
    const s = (i - .5) * 4, [x, y] = points[i - 1];
    const a = bend * through(s, [0, 0], [117, -1.59], [172, -1.72], [292, .9], [400, 2.24]);
    points.push([x + 4 * Math.cos(a), y + 4 * Math.sin(a)]);
  }
  const strand = (u: number): Point => {
    const s = Math.abs(2 * u - 1) * 100, i = Math.min(99, Math.floor(s));
    const [x, y] = points[i], [xx, yy] = points[i + 1];
    return [Math.sign(u - .5) * lerp(x, xx, s - i), lerp(y, yy, s - i) + Math.sin(t * 1.7 + u * 9) * 3];
  };
  c.translate(480, 270 + 126 * bend);
  const size = 1 + .52 * bend;
  c.scale(size, size);
  const curve = new Path2D();
  for (let i = 0; i <= 200; i++) curve.lineTo(...strand(i / 200));
  const bare = ease(bend, .03, .48);
  faded(c, bare, () => ribbon(c, curve, 35, true));
  slip(c, strand, { seq: "GGCAUAGUACGAUCAAGAUGCC", alpha: 1 - bare });
  say(c, "RNA", 0, lerp(-93, -210, bend), { size: 39 / size, weight: 680 });
  // A knob and its socket seat in the fold.
  const pair = ["M0-15V-6C9-10 14-5 14 0S9 10 0 6V15Q0 19-4 19H-19Q-31 19-31 0T-19-19H-4Q0-19 0-15Z",
    "M0-15V-6C9-10 14-5 14 0S9 10 0 6V15Q0 19 4 19H25Q36 19 36 0T25-19H4Q0-19 0-15Z"];
  for (const side of [-1, 1]) {
    faded(c, clamp(pieces * 4), () => {
      c.translate(side * 92 * (1 - pieces), lerp(-216, -55, pieces));
      c.rotate(.4 * side * (1 - pieces));
      c.scale(1.36, 1.36);
      const path = pair[side < 0 ? 0 : 1];
      fill(c, path, side < 0 ? mix(C.selfish, C.paper, .35) : C.paper);
      line(c, path, C.inkSoft, 1.6);
    });
  }
}

// Mineral chimneys at the foot of the light. Their fractured edges and
// dark deposits frame the faint, conjectural machine between them.
function vents() {
  return cached("vents", () => plate(W, H, c => {
    const rand = brushRandom(97);
    const dark = mix(C.ink, C.machine, .12);
    for (const [x, y, w, far] of [[844,135,73,1],[770,231,68,1],[275,301,92,1],[53,197,80,1],
      [146,119,122,0],[50,249,124,0],[220,327,86,0],[801,341,113,0],[933,191,169,0]]) {
      const h = H - y, shape = new Path2D(), base = far ? mix(C.ink, C.membrane, .32) : dark;
      for (const side of [-1, 1]) {
        for (let i = 0; i <= 45; i++) {
          const u = side < 0 ? 1 - i / 45 : i / 45;
          const width = .14 + .48 * u + 1.6 * u ** 6 + .08 * Math.sin(u * 18 + x) + .15 * rand();
          shape.lineTo(x + w * (side * width + .16 * Math.sin(u * 8)), y + (h + 8) * u);
        }
        // The lip joins the top of the ascending side to the descent.
        if (side < 0) for (let j = -4; j <= 4; j++) shape.lineTo(x + j * .03 * w, y - rand() * 8);
      }
      fill(c, shape, base);
      c.save();
      c.clip(shape);
      for (let i = 0; i < 26; i++) {
        const k = rand(), u = x + (rand() - .56) * w;
        bloom(c, u, y + k * h, w * (.11 + .25 * rand()), 8 + rand() * 42,
          i % 3 === 0 ? C.ink : i % 3 === 1 ? C.energy : C.membrane, i % 3 === 0 ? .45 : .12, i + 125);
      }
      for (let i = 0; i < 48; i++) {
        const a = x + (rand() - .5) * w, b = y + rand() * h;
        line(c, `M${a} ${b}l${rand() * 7 - 4} ${-6 - rand() * 45}`, wash(i % 4 ? C.ink : C.water, .16), rand() * 2.5);
      }
      grain(c, shape, .72);
      line(c, shape, wash(C.water, .22), 4);
      c.restore();
    }
  }));
}

function ocean(c: Pen, t: number, m: Moments, from: number) {
  const early = m("origin", "在很早很早", "very early on"), work = m("origin", "许多活", "a lot of the work");
  const unseen = m("origin", "没有人见过", "No one has ever seen");
  const dive = ease(t, early + .85, Math.max(2, work - early - .75)), top = lerp(592, -393, dive);
  if (top > -40) nightSea(c, t, from - 4.7, dive);
  underwater(c, t, top);
  faded(c, ease(dive, .53, .47), () => {
    c.translate(0, 140 * (1 - dive));
    c.drawImage(vents(), 0, 0, W, H);
    bubbles(c, t * .51, top, .41);
    const cloud = cached("vent-smoke", () => plate(146, 104, p => {
      bloom(p, 72, 52, 54, 39, C.ink, .48, 33);
      bloom(p, 80, 38, 40, 20, C.machine, .35, 43);
    }));
    for (const [x, y, size] of [[146, 119, 1], [799, 341, .64]]) {
      for (let i = 0; i < 32; i++) {
        const a = (t * .17 + i / 32) % 1, r = size * (22 + 108 * a);
        const dx = size * (a * 52 + 13 * Math.sin(i * 4.6 + a * 6));
        faded(c, .74 * (1 - a), () => c.drawImage(cloud, x + dx - r / 2, y - a * 214 * size - r * .36, r, r * .72));
      }
    }
  });
  const appear = ease(t, work, 1.23);
  faded(c, appear, () => {
    c.translate(482 + Math.sin(t) * 9, 276 + Math.cos(.9 * t) * 7);
    c.rotate(.06 * Math.sin(t * .72));
    const size = lerp(5.4, 8, ease(t, work, 3.1));
    c.scale(size, size);
    c.translate(0, 45);
    faded(c, .29, () => ribbon(c, cradle, 4.4, true));
    // An interrupted outline marks the part we can only imagine.
    c.drawImage(cached("possible-fold", () => plate(528, 320, p => {
      p.scale(8, 8);
      p.translate(33, 66);
      p.lineCap = "butt";
      p.setLineDash([.38, 1.1]);
      line(p, cradle, mix(C.energy, C.paper, .84), 4.87);
      p.setLineDash([]);
      p.globalCompositeOperation = "destination-out";
      line(p, cradle, C.ink, 3.98);
    })), -33, -66, 66, 40);
  });
  say(c, "?", 485, 359, { color: C.paper, size: 68, halo: false, alpha: ease(t, unseen, .64) });
}

function living(c: Pen, t: number, m: Moments, again: number) {
  const join = m("origin", "接着珠子", "joining beads");
  const show = ease(t, again, 1.45);
  c.drawImage(ground("water"), 0, 0, W, H);
  animalCell(c, 194, 268, 490, { t });
  const x = lerp(481, 683, show), y = 260;
  const lens = new Path2D();
  lens.arc(x, y, 223, 0, 2 * Math.PI);
  const source: Point = [395, 235];
  const angle = Math.atan2(y - source[1], x - source[0]);
  const arc = Math.acos(clamp(223 / Math.hypot(x - source[0], y - source[1])));
  const edges = new Path2D();
  for (const a of [angle - arc, angle + arc]) {
    edges.moveTo(...source);
    edges.lineTo(x - 223 * Math.cos(a), y - 223 * Math.sin(a));
  }
  line(c, edges, C.paper, 5);
  line(c, edges, C.ink, 1.65);
  dot(c, ...source, 7, C.paper);
  dot(c, ...source, 4, C.ink);
  c.save();
  c.clip(lens);
  c.translate(x, y);
  c.scale(7.9, 7.9);
  c.translate(0, 40);
  handover(c, t, ease(t, join - .82, .92), ease(t, join, .56), 1);
  c.restore();
  line(c, lens, C.paper, 8);
  line(c, lens, C.ink, 2.5);
}
