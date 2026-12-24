// The fly egg from the lecture, seen from above its cortical layer.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { randn } from "../../sims/lib";
import { nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { watch } from "../origami/poses-art";

const ink = mix(C.membrane, C.ink, .55);
const umber = mix(C.energy, C.ink, .68);
const shell = new Path2D("M58 258C68 131 290 86 540 107C735 121 905 177 902 262C895 374 611 417 351 394Q62 374 58 258Z");
const step = 16; // 1.9% of the distance between the poles.

// Schematic pooling model. Distances along the gradient are in units of
// one nuclear spacing. The jitter is illustrative.
// Each nucleus has a noisy estimate of position. Average it with its six
// nearest neighbours in the plane of the cortex, then apply the same cutoff.
function cortex() {
  const rng = brushRandom(27);
  const points = Array.from({ length: 31 * 55 }, (_, i) => {
    const row = Math.floor(i / 55) - 15, col = i % 55 - 27;
    const u = col - .5 + Math.abs(row % 2) * .5 + .13 * (rng() - .5);
    const v = row * .86 + .12 * (rng() - .5);
    const estimate = u + 1.95 * randn(rng);
    const x = 480 + step * u;
    const y = 251 + 145 * Math.sin(v * step / 145) + 16 * (u / 26) ** 2;
    return { x, y, u, v, estimate, row, col, mean: 0 };
  });
  const centre = points.find(p => !p.row && !p.col)!;
  const next = points[points.indexOf(centre) + 1];
  const around = (p: typeof centre) =>
    points.filter(q => (p.u - q.u) ** 2 + (p.v - q.v) ** 2 < 1.45);
  for (const p of points) {
    const group = around(p);
    p.mean = group.reduce((sum, q) => sum + q.estimate, 0) / group.length;
  }
  return { points, centre, next, neighbours: around(centre).filter(p => p !== centre) };
}
const { points, centre, next, neighbours } = cortex();

function yolk() {
  return plate(W, H, c => {
    fill(c, shell, mix(C.paper, C.energy, .27));
    c.save();
    c.clip(shell);
    bloom(c, 156, 240, 240, 172, C.membrane, .66, 17);
    bloom(c, 330, 170, 242, 190, C.membrane, .28, 16);
    bloom(c, 810, 327, 314, 116, C.energy, .39, 75);
    bloom(c, 436, 370, 423, 67, umber, .26, 59);
    bloom(c, 514, 180, 311, 106, C.paper, .45, 71);
    line(c, shell, wash(umber, .11), 123);
    line(c, shell, wash(umber, .13), 73);
    line(c, shell, wash(C.membrane, .09), 48);
    grain(c, shell, .27);
    c.restore();
  });
}

function chorion() {
  return plate(W, H, c => {
    c.save();
    c.clip(shell);
    bloom(c, 283, 155, 157, 53, C.paper, .18, 35);
    bloom(c, 367, 391, 301, 61, umber, .12, 53);
    line(c, shell, wash(umber, .28), 37);
    line(c, shell, mix(C.energy, C.paper, .67), 19);
    line(c, shell, umber, 12);
    line(c, shell, mix(C.paper, C.energy, .42), 10);
    line(c, shell, wash(C.card, .7), 6);
    c.restore();
    line(c, shell, umber, 2.8);
    const cuts = new Path2D();
    for (let i = 0; i < 3; i++) {
      cuts.moveTo(74 + i * 4, 236 + i * 3);
      cuts.quadraticCurveTo(100, 156 + i * 8, 244 - i * 29, 131 + i * 11);
      cuts.moveTo(613 + i * 35, 385 - i * 11);
      cuts.quadraticCurveTo(814 - i * 8, 369 - i * 6, 867 - i * 6, 306);
    }
    line(c, cuts, wash(umber, .67), 1.25);
  });
}

function plan(m: Moments) {
  const b = (zh: string, en: string) => m("pooling", zh, en);
  return {
    measure: b("有人量过", "It's been measured"), middle: b("在卵的中间", "In the middle"),
    signal: b("光看这一种蛋白质", "going by this one protein"),
    knows: b("细胞核就认得出", "a nucleus knows"),
    error: b("误差只有", "to within"), percent: b("百分之一", "one or two percent"),
    pair: b("也就是两个", "That's about the distance"), alone: b("可要是", "But if it had"),
    late: b("时间根本不够", "there wouldn't be enough time"), guess: b("所以人们猜", "So people suspect"),
    group: b("挨在一起", "a few neighbors"), compare: b("会互相", "compare their answers"),
    decide: b("再一起", "and then decide"), end: m("tiny"),
  };
}
type Plan = ReturnType<typeof plan>;

// A gentler peak speed than cubic ease-in/out keeps the lattice readable
// as the field of view changes by more than a factor of ten.
function travel(t: number, start: number, duration: number) {
  const k = clamp((t - start) / duration);
  return k * k * (3 - 2 * k);
}

export function pooling(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  // Pull back while the messages meet, leaving the uneven border in view
  // before the nuclei make their joint decision.
  const retreat = p.compare - .35;
  const out = travel(t, retreat, Math.max(2, p.decide - retreat + .1));
  const close = travel(t, p.pair - .61, 2.21) * (1 - out);
  const zoom = 11.4 ** close;
  const chosen = ease(t, p.knows);
  const pair = ease(t, p.pair);
  const alone = ease(t, p.alone);
  const together = ease(t, p.group);
  const average = ease(t, p.decide, Math.min(.8, Math.max(.42, p.end - p.decide - 1.54)));
  const compare = ease(t, p.compare, .52);
  const track = ease(t, p.alone, 1.55);
  const centreY = 251 + (4.3 - 3.1 * track) * close;
  const centreX = lerp(480, centre.x, close * track);
  const sample = nearby(t - p.alone);
  const quiet = 1 - 1.7 * close * (1 - close);
  camera(c, centreX, centreY, zoom, () => {
    c.drawImage(cached("egg", yolk), 0, 0, W, H);
    c.save();
    c.clip(shell);
    fill(c, shell, wash(C.paper, .42 * close));
    motes(c, t, ease(t, p.signal) * (1 - .82 * ease(t, p.alone)), close);
    // Use the shared nucleus at its small scale in the wide view. Shrinking
    // the close-up chromatin into ten pixels makes it sparkle as we move.
    const stamp = cached("nucleus", () => plate(14, 14, q => nucleus(q, 7, 7, 13)));
    const detail = cached("chromatin", () => plate(96, 96, q => nucleus(q, 48, 48, 91)));
    c.imageSmoothingQuality = "high";
    for (const q of points) {
      if (Math.abs(q.x - centreX) * zoom > 550 || Math.abs(q.y - centreY) * zoom > 350) continue;
      const h = Math.cos(q.v * step / 145);
      const neighbour = neighbours.includes(q);
      const focus = q === centre ? chosen : q === next ? pair * (1 - alone) + together : neighbour ? together : 0;
      const size = (9.56 + .42 * Math.sin(q.x)) * (.55 + .45 * h);
      const light = quiet * lerp(.49 + .34 * h, .15, close) + focus * .85;
      const active = alone * (1 - .9 * close + .9 * focus * close);
      const reading = 1 - ease(lerp(q.estimate, q.mean, average), -.22, .44);
      const dark = q === centre ? lerp(sample.colour, reading, together) : reading;
      const field = active * dark * (1 - ease(close, .11, .45));
      if (field > 0) dot(c, q.x, q.y, 10 * (.55 + .45 * h), wash(C.membrane, field * .74));
      faded(c, light, () => {
        if (neighbour || q === centre) {
          nucleus(c, q.x, q.y, size * .94, { t: t + q.x, angle: q.x });
        } else {
          c.drawImage(zoom < 2 ? stamp : detail, q.x - size / 2, q.y - size / 2, size, size);
        }
        if (active > 0) {
          const body = oval(q.x, q.y, size * .46);
          fill(c, body, wash(mix(C.card, C.membrane, dark), active * (.74 - .23 * close)));
          line(c, body, wash(ink, active), .63 - .31 * close);
        }
      });
    }
    c.restore();
    c.drawImage(cached("chorion", chorion), 0, 0, W, H);
    const mark = ease(t, p.middle) * (1 - together) * (1 - .73 * alone);
    faded(c, mark, () => {
      const r = lerp(21, 8 - 1.35 * close, chosen);
      const ring = oval(centre.x, centre.y, r);
      line(c, ring, C.paper, 7 / zoom);
      line(c, ring, C.selfish, 4 / zoom);
    });
    faded(c, pair * (1 - alone), () => {
      line(c, oval(next.x, next.y, 6.65), C.paper, 7 / zoom);
      line(c, oval(next.x, next.y, 6.65), C.selfish, 4 / zoom);
    });
    faded(c, alone * (1 - together), () => {
      for (const d of sample.dots) {
        dot(c, d.x, d.y, .64, C.paper);
        dot(c, d.x, d.y, .51, ink);
      }
    });
    faded(c, together * (1 - out), () => links(c, compare));
  });
  ruler(c, t, p, zoom, close, centreX);
  faded(c, ease(t, p.late) * (1 - ease(t, p.guess, .42)), () =>
    watch(c, 761, 224, .56, clamp((t - p.late) / (p.guess - p.late))));
  faded(c, ease(t, p.guess + .42, .45), () => {
    const x = 621 + 158 * close, y = 58 + 61 * close;
    bloom(c, x, y, 124, 37, C.paper, .94, 128);
    say(c, tr("一种猜想", "A hypothesis"), x, y, { size: 25, weight: 620 });
    const leader = `M${x - 91} ${y}h-18L${480 + 113 * close} ${112 + 88 * close}`;
    faded(c, together, () => {
      line(c, leader, C.paper, 4);
      line(c, leader, ink, 1.55);
    });
  });
}

// The moving dots contribute more the nearer they come. The soft
// sampling edge keeps the reading from jumping at a single crossing.
function nearby(t: number) {
  let count = 0;
  const dots = Array.from({ length: 14 }, (_, i) => {
    const a = i * 2.244 + .072 * Math.sin(i + 2.6 * t);
    const r = 7.12 + 1.5 * Math.sin(9 * i * i + (1.35 + i % 5 * .39) * t) + .38 * Math.cos(17 * i + 3.5 * t);
    count += 1 - ease(r, 5.5, 2.3);
    return { x: centre.x + r * Math.cos(a), y: centre.y + r * Math.sin(a) };
  });
  return { dots, colour: ease(count, 3.6, 3.6) };
}

/** Return to the protein gradient before following its diffusion. */
export function gradient(c: Pen, t: number) {
  c.drawImage(cached("egg", yolk), 0, 19, W, H);
  c.save();
  c.translate(0, 19);
  c.clip(shell);
  motes(c, t, 1, 0);
  c.restore();
  c.drawImage(cached("chorion", chorion), 0, 19, W, H);
}

function motes(c: Pen, t: number, show: number, close: number) {
  const rng = brushRandom(79);
  const colour = wash(ink, .12 + show * (.78 - .66 * close));
  for (let i = 0; i < 820; i++) {
    const x = 67 - 218 * Math.log(rng()) + 4 * Math.sin(i + t * 2);
    const y = 105 + 285 * rng() + 4 * Math.cos(7 * i + t * 2.2);
    dot(c, x, y, .72 + rng() + show * (.69 - .96 * close), colour);
  }
}

function ruler(c: Pen, t: number, p: Plan, zoom: number, close: number, centreX: number) {
  const small = ease(t, p.error, .93);
  const x = (u: number) => 480 + (u - centreX) * zoom;
  const l = lerp(58, x(centre.x), small), r = lerp(902, x(next.x), small);
  const y = 420 - 60 * close;
  const visible = 1 - ease(t, p.alone);
  faded(c, ease(t, p.measure) * visible, () => {
    const brace = `M${l} ${y - 9}v18m0 -9H${r}m0 -9v18`;
    line(c, brace, C.paper, 7);
    line(c, brace, C.ink, 2.6);
    say(c, "0.5 mm", 480, y + 33, { size: 24, weight: 630, alpha: 1 - ease(t, p.error, .43) });
    const lead = ease(t, p.knows + .38, .84);
    const guide = (q: typeof centre, k: number) => {
      const top = 270 + (q.y - 251 + 8 - 5.65 * close) * zoom;
      const path = `M${x(q.x)} ${top}V${y - 10}`;
      drawn(c, path, 145, k, wash(C.paper, .8), 4.6);
      drawn(c, path, 145, k, C.selfish, 2);
    };
    guide(centre, lead);
    guide(next, small);
    faded(c, close, () => bloom(c, 480, y + 51, 154, 39, C.paper, .85, 93));
    say(c, tr("误差 1–2%", "Error 1–2%"), 480, y + lerp(34, 51, close), {
      size: 37, weight: 680, alpha: ease(t, p.percent),
    });
  });
}

function links(c: Pen, k: number) {
  for (const q of neighbours) {
    const a = lerp(q.x, centre.x, .35), b = lerp(q.y, centre.y, .35);
    const x = lerp(q.x, centre.x, .65), y = lerp(q.y, centre.y, .65);
    const path = `M${a} ${b}L${x} ${y}`;
    line(c, path, C.paper, 1.04);
    line(c, path, wash(ink, .46), .49);
    drawn(c, path, 5.3, k, ink, .51);
    dot(c, lerp(a, x, k), lerp(b, y, k), .62, C.selfish);
  }
}
