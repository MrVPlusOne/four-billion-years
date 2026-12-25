// Why can a bacterium read a mammoth? Two machines at work, the same machine. Then the unbroken line of cells
// that handed it on, down to the cell each of us began as.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, lerp, say, wash } from "../kit";
import { chain, dna, ribosome } from "../molecules";
import type { Point } from "../molecules-art";
import { mother } from "./plates";
import { black } from "./tobacco-plant";
import { mammoth } from "./walk";

const { sin, cos, PI, exp, log, hypot } = Math;
const spoken = "MVLSDNDKTNVKATWSKVGDHASDYV";
const message = "AUGGUGCUGUCUGAUAACGACAAGACCAACGUCAAGGCCACC";
/** The small light in the painting: the cell that is to become someone. */
const light: Point = [455.6, 371];
/** How closely we look at that painting in the end. */
const view = 1.05;

const sea = () => cached("long-ago", () => plate(W, H, p => {
  const g = p.createLinearGradient(0, 0, 0, H);
  [["#1d4650", 0], ["#12323d", .3], ["#0a1d27", .7], ["#060f16", 1]].forEach(([ink, k]) => g.addColorStop(Number(k), String(ink)));
  p.fillStyle = g;
  p.fillRect(0, 0, W, H);
  const random = brushRandom(17), all = new Path2D();
  all.rect(0, 0, W, H);
  for (let i = 0; i < 34; i++) bloom(p, W * random(), H * random(), 80 + 190 * random(), 40 + 80 * random(), i % 3 ? C.membrane : black, i % 3 ? .06 : .16, i + 3);
  grain(p, all, .22);
}));

/** One machine at work. Both sides show the same turn of it at the same moment. */
function reader(c: Pen, t: number, x: number, y: number, size: number, start: number, tint: string, k: number) {
  const made = clamp((t - start) * 2.1 + 5, 0, spoken.length - 1);
  ribosome(c, x, y, size, { seq: message, t, codon: made * .42, inside: (p, { tunnel }) => {
    const count = Math.floor(made) + 1, points: Point[] = [], [ex, ey] = tunnel(1), s = size / 330;
    for (let j = count - 1; j >= 0; j--) {
      const d = made - j, free = d - 2.4;
      points.push(d < 2.4 ? tunnel(clamp(.25 + d / 2.4 * .75)) : [ex - 6 * free * s, ey - 25 * free * s * .82 + 13 * s * sin(.8 * free + t) * Math.min(1, free / 2)]);
    }
    chain(p, points, 15 * s, { seq: spoken.slice(0, count).split("").reverse().join(""), t });
  } });
  if (k > 0) faded(c, k, () => {
    c.globalCompositeOperation = "soft-light";
    dot(c, x, y - size * .24, size * .5, tint);
  });
}

function pairAtWork(c: Pen, t: number, start: number, one: number, small: number) {
  const meet = ease(t, one - .2, 1.5), spread = 1 - meet;
  c.drawImage(sea(), 0, 0, W, H);
  // Left the inside of a bacterium, right the body of a mammoth. The two worlds lie edge to edge.
  faded(c, spread, () => {
    c.save();
    c.beginPath();
    c.rect(0, 0, W / 2, H);
    c.clip();
    bacterium(c, 214, 270, 980, { t, cut: 0, width: 560, angle: -.08 });
    c.fillStyle = wash("#0d2a26", .74);
    c.fillRect(0, 0, W / 2, H);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(W / 2, 0, W / 2, H);
    c.clip();
    c.fillStyle = "#2a1210";
    c.fillRect(W / 2, 0, W / 2, H);
    c.translate(734 - 900 * .5, 300 - 520 * .5);
    c.scale(.5, .5);
    c.globalAlpha *= .4;
    mammoth(c, 0);
    c.restore();
    line(c, "M480 0V540", wash(black, .7), 5);
  });
  const glow = ease(t, one + .9, .8);
  faded(c, glow, () => {
    const g = c.createRadialGradient(480, 270, 0, 480, 270, 300);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, wash(C.energy, .5 * (1 - i / 10) ** 2));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  });
  for (const s of [-1, 1]) {
    if (s > 0 && meet === 1) continue;
    faded(c, s > 0 ? 1 - ease(meet, .75, .25) : 1, () => {
      // While the two worlds are apart, neither slip runs on into the other.
      if (spread > 0) {
        c.beginPath();
        c.rect(s < 0 ? -40 : lerp(-40, W / 2, spread), 0, lerp(W + 80, W / 2 + 40, spread), H);
        c.clip();
      }
      c.globalAlpha *= 1 - ease(small, .7, .3);
      reader(c, t, 480 + s * 242 * spread, lerp(400, 316, small), 262 * (1 - .93 * small), start, C.energy, .4 * glow);
    });
  }
}

// ---------- One cell after another ----------

const cell = () => cached("cell-of-the-line", () => plate(320, 320, p => {
  const d = new Path2D(), random = brushRandom(12);
  for (let i = 0; i <= 72; i++) {
    const a = i * PI / 36, r = 146 + 4 * sin(3 * a + 1) + 2.4 * sin(7 * a);
    d.lineTo(160 + r * cos(a), 160 + r * sin(a));
  }
  d.closePath();
  fill(p, d, "#1f4d57");
  p.save();
  p.clip(d);
  for (let i = 0; i < 12; i++) bloom(p, 320 * random(), 320 * random(), 50 + 60 * random(), 40 + 50 * random(), i % 2 ? "#5f9aa0" : "#0f2f3a", .34, i + 5);
  line(p, d, wash("#9fd0cf", .28), 26);
  line(p, d, wash("#c9e6e2", .42), 12);
  grain(p, d, .5);
  p.restore();
  line(p, d, "#0a1c24", 5.5);
  line(p, d, wash("#d6ece8", .85), 2);
}));
/** What such a cell is filled with, without its wall. */
const flesh = () => cached("flesh-of-the-line", () => plate(320, 320, p => {
  const random = brushRandom(12), all = new Path2D();
  all.rect(0, 0, 320, 320);
  p.fillStyle = "#1f4d57";
  p.fillRect(0, 0, 320, 320);
  for (let i = 0; i < 20; i++) bloom(p, 320 * random(), 320 * random(), 50 + 60 * random(), 40 + 50 * random(), i % 2 ? "#5f9aa0" : "#0f2f3a", .34, i + 5);
  grain(p, all, .5);
}));
/** One reading machine, small. */
const small = () => cached("small-machine", () => plate(150, 150, p => {
  ribosome(p, 75, 104, 126, { seq: "GCUGACAAG", t: 1, codon: 1 });
  p.globalCompositeOperation = "source-atop";
  p.fillStyle = wash(C.energy, .3);
  p.fillRect(0, 0, 150, 150);
}));
function little(c: Pen, x: number, y: number, r: number) {
  glow(c, x, y, r * 2.4, .6);
  c.drawImage(small(), x - 1.3 * r, y - 1.3 * r, 2.6 * r, 2.6 * r);
}
const glow = (c: Pen, x: number, y: number, r: number, k: number) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, wash(C.energy, k * (1 - i / 8) ** 2));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
};

/** A cell with its first few machines. As `open` runs to 1 they make room in the middle, as `store` does they join a crowd. */
function member(c: Pen, t: number, x: number, y: number, r: number, open = 0, store = 0) {
  c.imageSmoothingQuality = "high";
  c.drawImage(cell(), x - r * 1.09, y - r * 1.09, 2.18 * r, 2.18 * r);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, q = lerp(.68 * Math.sqrt((i + .4) / 7), .8, open);
    little(c, x + r * (q * cos(a) + .015 * sin(1.3 * t + i)), y + r * (q * sin(a) + .015 * cos(t + 2 * i)), lerp(.1, .045, store) * r);
  }
}

/** How far the wall of a cell is from its middle in direction `a`, for a cell of radius 1: the outline of the painted cell. */
const wall = (a: number) => .995 + .027 * sin(3 * a + 1) + .016 * sin(7 * a);
const step = 1.32, half = .76;

/** Which of its machines are old ones, and wear out. */
const worn = [1, 4, 5];

/** One division seen whole, from 0 to 1: a cell of radius `r` in the middle of the frame stretches along `axis`, narrows and parts.
 * As `renew` runs to 1 the old machines go dark and fall apart and new ones are built in their place.
 * Its machines double and half of them go each way. `fine` keeps the lines as thin as they were while we come closer. */
function parting(c: Pen, t: number, k: number, r: number, axis: number, turn: number, fine: number, first: boolean, renew = 0) {
  // Cassini's ovals: one round shape while a < 1, two drops touching at a = 1.
  const a = lerp(.05, 1, clamp(k / .7)), b = r * lerp(1, Math.sqrt(PI / 2), a), apart = ease(k, .68, .32);
  const reach = lerp(1.03 * b, step * r, apart) * a, small_ = half * r;
  const shapes: Path2D[] = [];
  if (k < .7) {
    const d = new Path2D();
    for (let i = 0; i < 160; i++) {
      const u = i * PI / 80, q = b * Math.sqrt(Math.max(0, a * a * cos(2 * u) + Math.sqrt(Math.max(0, 1 - a ** 4 * sin(2 * u) ** 2)))) * lerp(wall(u + axis), 1, ease(k, 0, .3));
      d.lineTo(q * cos(u + axis), q * sin(u + axis));
    }
    d.closePath();
    shapes.push(d);
  } else for (const s of [0, PI]) {
    // Each drop rounds itself off about its own middle.
    const d = new Path2D(), x = reach * cos(axis + s), y = reach * sin(axis + s), round = ease(k, .7, .12);
    for (let i = 0; i < 90; i++) {
      const u = PI / 4 * (i / 45 - 1), q = r * Math.sqrt(PI / 2) * Math.SQRT2 * Math.sqrt(Math.max(0, cos(2 * u)));
      const [px, py] = [q * cos(u) - 1.03 * r * Math.sqrt(PI / 2), q * sin(u)], v = axis + s + Math.atan2(py, px), far = lerp(hypot(px, py), small_ * wall(v), round);
      d.lineTo(x + far * cos(v), y + far * sin(v));
    }
    d.closePath();
    shapes.push(d);
  }
  c.save();
  c.translate(480, 300);
  for (const [n, d] of shapes.entries()) {
    c.save();
    c.clip(d);
    const art = (x: number, y: number, w: number) => c.drawImage(flesh(), x - 1.1 * w, y - 1.1 * w, 2.2 * w, 2.2 * w);
    art(0, 0, r * lerp(1, 1.7, ease(k, 0, .7)));
    faded(c, ease(k, .7, .25), () => art(reach * cos(axis + PI * n), reach * sin(axis + PI * n), small_ * lerp(1.9, 1, ease(k, .7, .3))));
    line(c, d, wash("#9fd0cf", .3), 26 * fine);
    line(c, d, wash("#c9e6e2", .42), 12 * fine);
    c.restore();
    line(c, d, "#0a1c24", 5.5 * fine);
    line(c, d, wash("#d6ece8", .85), 2 * fine);
  }
  // The new machines are built among the old ones. Each half gets some of both.
  const home = lerp(b * hypot(1, a) - 1.04 * small_, reach, apart);
  for (const n of [0, 1]) for (let i = 0; i < 7; i++) {
    const side = (n + i) % 2 ? PI : 0, q = .68 * Math.sqrt((i + .4) / 7), m = ease(k, .12, .52), u = 2.4 * i + turn;
    const x = lerp(r * q * cos(u + 1.2 * n), home * cos(axis + side) + small_ * q * cos(u + spin), m);
    const y = lerp(r * q * sin(u + 1.2 * n), home * sin(axis + side) + small_ * q * sin(u + spin), m);
    const own = !n && worn.includes(i) ? clamp(1.3 * renew - .15 * worn.indexOf(i)) : 0, old = own < .5, px = x + .012 * r * sin(1.3 * t + i), py = y + .012 * r * cos(t + 2 * i), size = lerp(.1, .1 * half, k) * r;
    if (!own) faded(c, n && !first ? ease(k, 0, .25) : 1, () => little(c, px, py, size));
    else faded(c, old ? 1 - ease(own, .22, .26) : ease(own, .52, .2), () => {
      if (old) c.filter = `saturate(${1 - .9 * ease(own, 0, .15)}) brightness(${1 - .5 * ease(own, 0, .2)})`;
      else glow(c, px, py, 6 * size, .9 * sin(PI * ease(own, .5, .5)));
      little(c, px, py + (old ? .5 * size * ease(own, .2, .3) : 0), size * (old ? 1 : lerp(.4, 1, ease(own, .52, .3))));
    });
  }
  c.restore();
}

/** How many times we see every cell divide, and how much its machines have turned about by then each time. */
const rounds = 4, spin = .7;
/** The cell we follow in the end: which way its line went each time. */
const chosen = [0, 1, 1, 0];
const born = (n: number, round: number) => .5 + .5 * sin(12.9 * n + 4.1 * round);

/** One cell becomes two, all of these two, and again. Then we come close to one of them: the cell that `egg` is about. */
function generations(c: Pen, t: number, split: number, on: number, more: number, egg: number) {
  // The two of the first division stay a while: their machines wear out and are built anew. Then it goes fast.
  const begun = split - .3, slow = on - .15 - begun, quick = (egg - 1.9 - more) / (rounds - 1);
  const n = t < on - .15 ? 0 : Math.min(rounds, 1 + Math.max(0, Math.floor((t - more) / quick))), long = n ? quick : slow;
  const from = n ? more + (n - 1) * quick : begun, waits = n === 1 && t < more;
  const all: { x: number; y: number; n: number; line: boolean }[] = [{ x: 480, y: 300, n: 1, line: true }];
  const axis = (own: number, round: number) => round % 2 * PI / 2 + .1 + .3 * sin(7.3 * own + 2 * round);
  for (let round = 0; round < n; round++) for (const { x, y, n: own, line } of all.splice(0)) for (const s of [0, 1]) {
    const a = axis(own, round) + s * PI, far = 150 * half ** round * step;
    all.push({ x: x + far * cos(a), y: y + far * sin(a), n: 2 * own + s, line: line && chosen[round] === s });
  }
  // Back a little as they fill the frame, and down to one.
  const r = 150 * half ** n, wide = lerp(1, .84, ease(t, more, 3 * quick)), k = ease(t, egg - 1.9, 1.5), close = 1 / half ** rounds;
  const zoom = exp(lerp(log(wide), log(close), k)), go = (1 / wide - 1 / zoom) / (1 / wide - 1 / close), it = all.find(q => q.line)!;
  const random = brushRandom(77);
  camera(c, lerp(480, it.x, go), lerp(300, it.y, go) - 30 / zoom, zoom, () => {
    for (let i = 0; i < 90; i++) dot(c, 1300 * random() - 170 + 5 * sin(.4 * t + i), 760 * random() - 110 + 9 * sin(.3 * t + 2 * i), 1 + 1.7 * random(), wash("#bfe0dc", .1 + .14 * random()));
    for (const q of all) {
      c.save();
      c.translate(q.x - 480, q.y - 300);
      // They do not all start at the same moment.
      if (n === rounds) member(c, t, 480, 300, r);
      else parting(c, t, clamp((t - from - .16 * long * (n && born(q.n, n))) / (n ? .84 * long : long)), r, axis(q.n, n), (n - rounds) * spin, r / 150, !n, waits ? clamp((t - on) / (more - on)) : 0);
      c.restore();
    }
  });
}

export function handed(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("why", zh, en), start = m("why");
  const one = at("来自同一个祖先", "come from the same"), since = at("从那时候起", "Ever since"), split = at("一个细胞分成", "one cell became");
  const on = at("旧的会坏", "Old ones wear"), egg = at("你一开始", "You began"), letters = at("字，爸爸妈妈", "Your letters");
  const both = at("爸爸妈妈都给了", "came from both"), inside = at("可最早替你", "But the first machines"), given = at("是妈妈给的", "came from your mother");
  const down = ease(t, since - .3, .9);
  if (down < 1) pairAtWork(c, t, start, one, ease(t, since - 1.2, 1.3));
  if (!down) return;
  faded(c, down, () => {
    c.drawImage(sea(), 0, 0, W, H);
    glow(c, 480, 60, 330, .13);
    const still = ease(t, egg - .7, 1.5), pull = ease(t, given - 1, 2.7), z = exp(lerp(log(24), log(view), pull));
    const wide = lerp(150, 200, still);
    if (still < 1) faded(c, 1 - ease(still, 0, .25), () => generations(c, t, split, on, at("一代传一代", "Generation after") - .1, egg));
    const painted = 1 - ease(z, 5, 5), x = lerp(480, 480 + (light[0] - 480) * view, pull), y = lerp(lerp(300, 286, still), 270 + (light[1] - 272) * view, pull);
    faded(c, painted, () => camera(c, light[0] - (x - W / 2) / z, light[1] - (y - H / 2) / z, z, () => c.drawImage(mother, 0, 0, W, H)));
    const r = wide * z / 24;
    faded(c, clamp((z - 1.8) / 2), () => {
      if (!still) return;
      member(c, t, x, y, r, ease(t, letters - 1, 1.2), ease(t, inside - .3, 1.3));
      // Its letters: half of them were hers, half came from outside.
      const mine = ease(t, letters - .1, .6), his = ease(t, both - .5, 1.1), quiet = 1 - ease(t, inside - .3, .8);
      for (const [k, side, name] of [[mine, -1, tr("妈妈", "mother")], [his, 1, tr("爸爸", "father")]] as const) faded(c, k * quiet, () => {
        const s = r / 200, u = x + (side > 0 ? 420 * (1 - his) : 0) * s, v = y + 50 * side * s;
        dna(c, [[u - 104 * s, v], [u + 104 * s, v]], { seq: side > 0 ? "GACTTGCATC" : "GACTAGCATC", t });
        say(c, name, x + side * 292 * s, v, { size: 32 * s, weight: 650, halo: false, color: C.paper });
      });
      // She had put in a whole store of machines.
      const many = ease(t, inside - .3, 1.3), random = brushRandom(8);
      if (many) for (let i = 7; i < 110; i++) {
        const a = i * 2.4, q = .9 * Math.sqrt((i + .2) / 110), own = 9 * random();
        faded(c, clamp(3 * many - 2 * i / 110), () => little(c, x + r * (q * cos(a) + .015 * sin(1.4 * t + own)), y + r * (q * sin(a) + .015 * cos(1.2 * t + own)), .045 * r));
      }
    });
    if (pull) glow(c, x, y, lerp(120, 34 + 3 * sin(2 * t), pull), .75 * ease(pull, .3, .6));
  });
}
