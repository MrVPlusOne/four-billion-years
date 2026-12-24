// A sheet of renewing cells seen from above. One site in the lifetime
// model is one cell in this view, even when the camera pulls back.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { advance, DIVISIONS_PER_YEAR, makeTissue } from "../../sims/tissue-kit";
import { nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { dna, letter } from "../molecules";
import { divideSite } from "./division";
import { crumbs } from "./patrol-art";
import { segment } from "./siblings-art";

const red = mix(C.selfish, C.ink, .25);
const sea = mix(C.ok, C.membrane, .35);
const { sin, cos } = Math;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("turncoat", zh, en);
  const bit = at("管它什么时候停", "the bit about when to stop"), quiet = at("邻居都停了", "Its neighbors");
  return {
    start: m("turncoat"), cut: at("手划破了", "If you cut"), mend: at("就分裂", "they divide"),
    closed: at("补好了", "Once the cut"), stop: at("就停", "they stop"),
    death: at("该死的时候", "When it's time"), die: at("就自己死掉", "they die"),
    daily: at("每天", "tens of billions"), split: at("可每分裂一次", "But every time"),
    copy: at("都得把 DNA", "have to copy"), big: at("这么大的一家子", "in a family this big"),
    somebody: at("总会有谁", "somebody"), wrong: at("抄错一个字", "a letter wrong"),
    bit, leave: Math.max(bit + 1.94, quiet - .76),
    more: at("它还在分", "it's still dividing"), children: at("它的后代", "Its descendants"),
    inherited: at("也带着这个错", "carry the same mistake"), generations: at("一代一代下来", "as time goes on"),
    grow: at("就越来越多", "the kind that won't stop"), again: at("会复制", "They copy themselves"),
    second: at("会抄错", "they make mistakes"), compete: at("还要抢地方", "they compete"),
    evolution: at("这就是进化", "That's evolution"), end: m("eyelid"),
  };
}
type Plan = ReturnType<typeof plan>;

const cols = 19, rows = 15;
// Condition on two copying errors, at divisions 1 and 2268. The population
// samples and the final patch come from advance.
// Slow down for the first daughter and for the birth of the inner patch.
const stops = [0, 1, 126, 438, 554, 604, 748, 810, 856, 909, 1051, 1267, 1434, 1603,
  1767, 1859, 2088, 2267, 2268, 2436, 2454, 2732, 2881, 2998, 3068];
function history() {
  const tissue = makeTissue(cols, rows, 626876);
  return stops.map((stop, i) => {
    const from = stops[i - 1] ?? 0;
    const error = stop === 1 || stop === 2268;
    advance(tissue, (stop - from) / (cols * rows * DIVISIONS_PER_YEAR), error ? 1 : 0, 0);
    return tissue.hits.slice();
  });
}
const states = history(), origin = states[1].indexOf(1);
function site(i: number, j: number) {
  const x = (origin % cols + i + cols) % cols;
  const y = (Math.floor(origin / cols) + j + rows) % rows;
  return x + cols * y;
}

// Show the surviving branches of the time lapse. A snapshot can replace
// dozens of cells, including a daughter born and lost between two frames.
// Grow the final footprint only from an edge occupied in the preceding
// generation, favouring the sites reached earliest in the simulation.
function spread(hit: number, start: number, end: number) {
  const target = states[end], seed = states[start].indexOf(hit);
  const arrival = Array.from(target, (_, i) => states.findIndex(state => state[i] >= hit));
  const born = new Map([[seed, { step: start, edge: -1 }]]);
  for (let step = start + 1; step <= end; step++) {
    const pending = [];
    for (let n = 0; n < target.length; n++) {
      if (target[n] < hit || born.has(n)) continue;
      const y = Math.floor(n / cols) - Math.floor(origin / cols);
      const side = (y > rows / 2 ? y - rows : y) & 1;
      const left = n - 1 + side;
      const edge = [left + 1 - cols, n + 1, left + 1 + cols, left + cols, n - 1, left - cols]
        .findIndex(i => born.has((i + target.length) % target.length));
      if (edge >= 0) pending.push({ n, edge });
    }
    pending.sort((a, b) => arrival[a.n] - arrival[b.n]);
    const count = states[step].filter(h => h >= hit).length;
    for (const { n, edge } of pending.slice(0, Math.max(0, count - born.size))) born.set(n, { step, edge });
  }
  return born;
}
const second = stops.indexOf(2268);
const orange = spread(1, 1, states.length - 1), dark = spread(2, second, states.length - 1);

function generation(t: number, p: Plan) {
  const inherited = Math.min(p.generations, Math.max(p.children + 1.5, p.inherited));
  // Space the intervening samples evenly. Easing the entire time lapse
  // would run through most of the generations in a short, flickering burst.
  const count = (a: number, b: number) => clamp((t - a) / (b - a));
  return count(p.somebody, p.wrong + .45) + count(p.more, p.children)
    + 2 * count(inherited, p.generations + .3) + 9 * count(p.generations + .3, p.grow)
    + (second - 14) * count(p.grow, p.again) + count(p.second, p.compete)
    + (stops.length - 1 - second) * count(p.compete, p.evolution + .5);
}

// Neighbours share the same irregular corners. Keep straight runs along
// most of each boundary, rounding the three-way meeting places.
function noise(n: number) {
  const f = sin(21.731 * n + 19.8) * 41731.33;
  return (f - Math.floor(f)) * 2 - 1;
}
const mesh = Array.from({ length: 19 * 27 }, (_, n) => {
  const i = n % 27 - 13, j = Math.floor(n / 27) - 8;
  const col = i * 2 + (j & 1), row = j * 3;
  const point = (u: number, v: number) => {
    const a = u * 43 + v;
    return [u * 50 + 15 * noise(a) + 10 * sin(v * .41), v * 28.87 + 14 * noise(a + .2) + 11 * sin(u * .28 + v * .12)];
  };
  const corners = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]]
    .map(([u, v]) => point(col + u, row + v));
  const centre = (k: number) => corners.reduce((a, b) => a + b[k], 0) / 6;
  const x = centre(0), y = centre(1);
  const shape = new Path2D();
  for (let a = 0; a < 6; a++) {
    const [u, v] = corners[a], [b, d] = corners[(a + 1) % 6], [e, f] = corners[(a + 2) % 6];
    shape.lineTo(lerp(u, b, .76) - x, lerp(v, d, .76) - y);
    shape.quadraticCurveTo(b - x, d - y, lerp(b, e, .24) - x, lerp(d, f, .24) - y);
  }
  shape.closePath();
  const local = corners.map(([u, v]) => [u - x, v - y]);
  return { i, j, x, y, n, shape, corners: local, index: site(i, j) };
});
type Cell = typeof mesh[number];

// The camera follows the central copy of this site on the periodic sheet.
const secondHit = states[second].indexOf(2);
const founder = mesh.find(a => a.index === secondHit && Math.abs(a.i) < 8 && Math.abs(a.j) < 7)!;

function pigment(type: number, variant: number) {
  return cached(`pigment-${type}-${variant}`, () => plate(148, 148, q => {
    const hue = type ? C.selfish : sea;
    const tint = type === 2 ? mix(red, C.ink, .4)
      : type === 1 ? mix(C.selfish, C.energy, .57) : mix(sea, C.water, .66);
    const paper = new Path2D("M0 0H148V148H0Z");
    fill(q, paper, mix(tint, C.paper, type ? .05 : .04 + .36 * variant / 5));
    bloom(q, 42 + 11 * variant, 46 + 5 * variant, 52, 40, C.paper, .47, 9 + variant);
    bloom(q, 113 - 14 * variant, 101 + 3 * variant, 63, 42, hue, .29, 77 + variant);
    bloom(q, 116, 83, 34, 55, C.ink, .12, 87 + variant);
    for (let i = 0; i < 136; i++) {
      const x = 74 + 59 * noise(i + variant), y = 74 + 62 * noise(i + variant + 1.79);
      dot(q, x, y, .42 + 1.6 * sin(3.61 * i) ** 10, wash(i % 3 ? C.ink : C.card, .22));
    }
    grain(q, paper, .61);
  }));
}

function core(c: Pen, x: number, y: number, hits: number, show: number) {
  if (!hits) {
    const tile = cached("skin-nucleus", () => plate(84, 84, q => nucleus(q, 42, 42, 80)));
    c.drawImage(tile, x - 21, y - 19, 42, 38);
    return;
  }
  const ink = hits === 1 ? red : C.paper;
  const shell = oval(x, y, 22, 21);
  fill(c, shell, hits === 1 ? mix(C.paper, C.energy, .16) : red);
  line(c, shell, ink, 2.1);
  faded(c, show, () => say(c, "G", x, y - .5, { size: 29, color: ink, halo: false, weight: 720 }));
  faded(c, 1 - show, () => {
    if (hits === 1) dot(c, x, y, 10, ink);
    else for (const s of [-1, 1]) dot(c, x + s * 8, y - s * 5, 6.6, ink);
  });
}

function cell(c: Pen, t: number, a: Cell, type: number, show: number, dx = 0, dy = 0, size = 1) {
  const { n, shape } = a;
  const ink = type ? red : mix(sea, C.ink, .25);
  c.save(); c.clip(shape);
  c.drawImage(pigment(type, (7 * n + (n >> 2)) % 6), -74, -74, 148, 148);
  line(c, shape, wash(ink, .16), 13);
  c.restore();
  line(c, shape, ink, type ? 4 : 2.4);
  line(c, shape, wash(C.paper, .87), 1.23);
  c.save(); c.translate(dx, dy); c.scale(size, size);
  c.translate(4 * noise(n), 3 * noise(n + .38));
  if (!type) {
    c.rotate(2 * noise(n + .26)); c.scale(.96 + .19 * noise(n + .4), .92 + .12 * noise(n + .05));
  }
  core(c, 1.35 * sin(t * .95 + n), 1.2 * cos(t + n), type, show);
  c.restore();
}

function shrink(c: Pen, a: Cell, k: number, t: number) {
  c.save(); c.clip(a.shape);
  c.drawImage(cached("empty site", () => plate(154, 154, q => {
    const space = new Path2D("M0 0H154V154H0Z");
    fill(q, space, mix(sea, C.ink, .52));
    bloom(q, 63, 54, 56, 49, C.machine, .77, 6);
    bloom(q, 118, 83, 51, 43, sea, .55, 13);
    for (let i = 0; i < 102; i++) dot(q, i * 47 % 154, i * 89 % 154, 1.61, wash(C.paper, .17));
    grain(q, space, .87);
  })), -77, -77, 154, 154);
  c.restore();
  faded(c, 1 - ease(k, .4, .56), () => {
    const d = 1 - .68 * k;
    c.scale(d, d); cell(c, t, a, 0, 0);
    fill(c, a.shape, wash(C.dead, .9 * k));
  });
  crumbs(c, 0, 0, 98, ease(k, .33, .67));
}

// The incision crosses cells as well as their boundaries. Its two lips
// pull apart along a diagonal, exposing fibres below the living layer.
function wound(c: Pen, open: number, mend: number) {
  if (!open || mend >= 1) return;
  const tile = cached("incision", () => plate(184, 530, q => {
    q.translate(92, 265);
    const rim = new Path2D(`M-4 -251C-6 -190 -42 -171 -34 -138Q-51 -53 -47 -34
      Q-56 23 -39 62Q-45 87 -32 115Q-31 171 7 256Q-1 212 27 152Q30 118 44 86
      L39 64Q57 23 46 -32Q55 -65 37 -109Q28 -190 -4 -251Z`);
    fill(q, rim, mix(C.proton, C.paper, .55));
    q.save(); q.clip(rim);
    line(q, "M-9 -227C22 -98 -26 112 7 218", wash(C.proton, .75), 51);
    for (let i = 0; i < 28; i++) {
      const x = 21 * noise(i), y = i * 13 - 180;
      bloom(q, x, y, 33, 69, i % 3 ? red : C.ink, .28, 51 + i);
    }
    line(q, rim, wash(C.paper, .72), 12);
    for (let i = 0; i < 89; i++) {
      const x = 53 * noise(i + 2), y = 234 * noise(i + 5);
      line(q, `M${x} ${y}q${17 * noise(i)} 16 ${9 * noise(i)} 48`, wash(C.paper, .45), .82);
    }
    grain(q, rim, .93); q.restore();
    line(q, rim, mix(red, C.ink, .42), 2.8);
  }));
  c.save(); c.rotate(-.52);
  const width = 184 * (1 - mend) * open;
  c.drawImage(tile, -width / 2, -265, width, 530 * open);
  c.restore();
}

function tissueCell(c: Pen, a: Cell, t: number, time: number, show: number) {
  const one = orange.get(a.index), two = dark.get(a.index);
  const next = two && time > two.step - 1 ? two : one;
  if (!next || time <= next.step - 1) return cell(c, t, a, 0, show);
  const type = next === two ? 2 : 1;
  if (time >= next.step) return cell(c, t, a, type, show);
  const before = one && time >= one.step ? 1 : 0;
  const k = .5 - .5 * cos(Math.PI * (time - next.step + 1));
  if (next.edge < 0) {
    // A copying error changes the marked cell itself.
    cell(c, t, a, before, show);
    faded(c, k, () => cell(c, t, a, type, show));
    return;
  }
  divideSite(c, a.shape, a.corners, next.edge, k, (daughter, x, y, size) =>
    cell(c, t, a, daughter ? type : before, show, x, y, size));
}

function field(c: Pen, t: number, p: Plan) {
  const pull = clamp((t - p.inherited) / (p.grow - p.inherited - .07));
  const wide = .5 - .5 * cos(Math.PI * pull);
  const retreat = ease(t, p.leave - .14, p.more - p.leave + .16);
  const near = ease(t, p.split, p.copy - p.split + .55) - retreat;
  const loss = during(t, p.death, p.split + .9, 1.58);
  const scale = lerp(1.06, .528, wide) + .12 * loss + near * 3.2 + .53 * retreat * (1 - wide);
  const gx = through(t, [p.start, 0], [p.death, 0], [p.die, -100], [p.daily + .25, -100], [p.split + .9, 0],
    [p.more, 0], [p.children, 48], [p.inherited, 48], [p.grow, 105]);
  const gy = 23 * wide + 45 * during(t, p.inherited, p.grow, 1.63);
  const time = generation(t, p), show = 1 - ease(wide, .51, .33);
  const dying = clamp((t - p.die) / 1.45);
  c.save();
  c.translate(480, 270); c.scale(scale, scale); c.translate(-gx, -gy);
  for (const a of mesh) {
    const { x, y, i, j } = a;
    if (Math.abs(x - gx) > 480 / scale + 80 || Math.abs(y - gy) > 270 / scale + 80) continue;
    c.save(); c.translate(x, y);
    const lip = Math.abs(j) <= 2 && i === Math.floor(j / 2);
    const first = i === -1 && !j;
    const fade = first ? dying : !lip && Math.abs(noise(a.n)) > .78
      ? ease(t, p.daily - .28 + .72 * Math.abs(noise(a.n + .8)), 1.03) : 0;
    // Stay empty until the view has gone all the way inside the DNA.
    const start = p.mend + .16 * (2 - Math.abs(j));
    const mend = clamp((t - start) / (p.closed - p.mend + .23));
    if (fade && t < p.big) shrink(c, a, fade, t);
    else if (lip && mend > 0 && t < p.big) {
      // The two daughters share the repaired site until the camera
      // leaves the surface. Neither one displaces the other.
      divideSite(c, a.shape, a.corners, j % 2 ? 1 : 4, .5 * mend,
        (_, dx, dy, size) => cell(c, t, a, 0, 0, dx, dy, size));
    } else tissueCell(c, a, t, time, show);
    c.restore();
  }

  const heal = Math.max(p.cut + 1.14, p.mend + .26);
  wound(c, ease(t, p.cut, .42), ease(t, heal, Math.max(.69, p.closed + .37 - heal)));
  const inner = during(t, p.second - .27, p.evolution + .42, .51);
  faded(c, inner, () => {
    const grow = ease(t, p.compete, p.evolution - p.compete);
    const x = lerp(founder.x, 129, grow), y = lerp(founder.y, 104, grow), r = 69 + 124 * grow;
    line(c, oval(x, y, r, r * .93), C.paper, 9);
    line(c, oval(x, y, r, r * .93), red, 4);
    faded(c, 1 - ease(grow, 0, .9), () => {
      fill(c, oval(founder.x, founder.y, 44), C.paper);
      const changed = ease(t, p.second, .35);
      for (const [base, alpha] of [["C", 1 - changed], ["T", changed]] as const)
        say(c, base, founder.x, founder.y, { size: 63, weight: 720, color: red, alpha, halo: false });
    });
  });
  c.restore();
}

function note(c: Pen, text: string, x: number, y: number, size: number, alpha: number) {
  faded(c, alpha, () => {
    const width = say(c, text, x, y, { size, weight: 660, alpha: 0 });
    c.drawImage(cached("paper", () => plate(428, 112, q => {
      for (let i = 0; i < 5; i++) bloom(q, 77 + 68 * i, 57, 67, 42, C.paper, 1, 5 + i);
    })), x - width * .74 - 30, y - size * 1.49, width * 1.48 + 60, size * 2.98);
    say(c, text, x, y, { size, weight: 660, halo: false });
  });
}

// Compare the same strand in the two double helices, as on the two branches.
function miscopy(c: Pen, t: number, p: Plan) {
  const pitch = 100, x = 250, y = 137, lower = 317;
  const bit = ease(t, p.bit, .4);
  const zoom = ease(t, p.leave, 1.15);
  c.save();
  c.translate(480, 270);
  c.scale(1 - .83 * zoom, 1 - .83 * zoom);
  c.translate(-480 - 120 * zoom, -270 - 47 * zoom);
  const strip = (seq: string, v: number, ink: string) => dna(c, [[x, v + .6 * pitch], [x + pitch * 5, v + .6 * pitch]], {
    seq, strands: [ink, null],
  });
  strip(segment, y, C.inkSoft);
  const words = 1 - ease(zoom, 0, .43);
  say(c, tr("原来", "Original"), 144, y, { size: 28, weight: 640, alpha: words });
  const copy = ease(t, p.copy, .65);
  faded(c, copy, () => {
    say(c, tr("副本", "Copy"), 144, lower, { size: 28, weight: 640, alpha: words });
    strip("-----", lower, C.membrane);
  });
  for (let i = 0; i < 5; i++) {
    const start = lerp(p.copy + .24, p.big, i / 2);
    const k = ease(t, i < 3 ? start : i === 3 ? p.wrong : p.wrong + .44, .57);
    const u = x + pitch * (i + .5);
    letter(c, u, lerp(y, lower, k), pitch, { base: i === 3 ? "G" : segment[i], alpha: k });
  }
  const mark = ease(t, p.wrong + .28, .67);
  ring(c, x + 350, y, 52, 63, mark, red);
  ring(c, x + 350, lower + 6, 54, 69, mark, red);
  faded(c, bit * words, () => {
    line(c, "M250 407V416H750V407", red, 2.6);
    say(c, tr("什么时候停", "When to stop"), 500, 449, { size: 28, weight: 680, color: red });
  });
  c.restore();
}

export function turncoat(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const close = during(t, p.split + .32, p.leave + .95, .96);
  c.drawImage(ground(), 0, 0, 960, 540);
  if (close < 1) field(c, t, p);
  note(c, tr("停止分裂", "Division stops"), 723, 107, 28, during(t, p.stop, p.die + .18, .32));
  note(c, tr("每天几百亿个", "Tens of billions a day"), 494, 87, 34, during(t, p.daily, p.split + .4));
  faded(c, close, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    miscopy(c, t, p);
  });
  note(c, tr("进化", "Evolution"), 157, 391, 37, during(t, p.evolution, p.end, .6));
}
