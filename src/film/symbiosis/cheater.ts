// The same break in the red thread is visible in a parent, in the mixed cell,
// and among its descendants. Only after the question do we resolve the repeats.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { PER_CELL, redChance } from "../../sims/mitoline-model";
import { seeded } from "../../sims/random";
import { mitochondrion, nucleus } from "../cells";
import { edge, oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { atp } from "../membrane";
import { dna, dnaThread, machine } from "../molecules";
import type { Point } from "../molecules-art";

const { cos, sin, PI } = Math, turn = PI * 2;
const intact = mix(C.ok, C.ink, .22), broken = mix(C.selfish, C.ink, .15);

function plan(m: Moments) {
  const q = (zh: string, en: string) => m("yeast", zh, en);
  const a = (zh: string, en: string) => m("cheater", zh, en);
  return {
    begin: m("yeast"), yeast: q("酵母里", "In yeast"), damaged: q("坏掉的", "a broken kind"),
    dna: q("线粒体 DNA", "mitochondrial DNA"),
    lost: q("缺了一大截", "Most of it is missing"), fail: q("发不了电", "it can't make power"),
    meet: q("让它跟好的", "Put it in"), ask: q("后代里，哪一种多", "Among their descendants"),
    reveal: m("cheater"), win: a("后代里几乎全是它", "it takes over almost completely"),
    short: a("它只剩一小段", "All it has left"), mark: a("偏偏就带着", "but that stretch"),
    start: a("开始抄写的记号", "a mark that says"), repeat: a("又重复了好多遍", "and it's repeated"),
    copy: a("到处都可以开抄", "That may well give it"), useful: a("对细胞有没有用", "Being useful to the cell"),
    quick: a("跟抄得快不快", "and being quick to copy"), apart: a("是两回事", "are two different things"),
  };
}
type Plan = ReturnType<typeof plan>;

// A budding yeast has a thick wall outside the membrane. Open the waist of
// the pair at first contact, rounding off the shoulders as their walls unite.
function contour(join: number, gap: number) {
  const d = new Path2D(), side = lerp(gap + 336, 211, join);
  // The passage must be wide enough for the two crossing rings before
  // the poles approach each other.
  const open = 2 * Math.sqrt(join) - join;
  const waist = 187 * open, shoulder = lerp(gap + 168, 108, join);
  for (const s of [1, -1]) {
    if (s === 1 || gap) d.moveTo(s * gap, -s * waist);
    for (const top of [true, false]) {
      const v = s * (top ? -1 : 1);
      const a = s * (gap + 38 * join), b = v * (100 + 87 * open);
      const x = s * shoulder, y = v * (178 - 15 * join);
      const u = x - s * (94 - 24 * join), w = y + v * 34 * join;
      const h = x + s * (96 - 26 * join), k = y - v * 34 * join;
      if (top) {
        d.bezierCurveTo(a, b, u, w, x, y);
        d.bezierCurveTo(h, k, s * side, v * 95, s * side, 0);
      } else {
        d.bezierCurveTo(s * side, v * 95, h, k, x, y);
        d.bezierCurveTo(u, w, a, b, s * gap, s * waist);
      }
    }
    if (gap) d.closePath();
  }
  d.closePath();
  return d;
}

function wall(c: Pen, join: number, gap: number, tint = 0) {
  const d = contour(join, gap), width = lerp(gap + 336, 211, join);
  surface(c, d, width + 1, 190, mix(pale(C.membrane, .82), pale(C.selfish, .72), tint));
  c.save();
  c.clip(d);
  c.drawImage(cached("vacuoles", () => plate(800, 390, p => {
    for (const s of [-1, 1]) {
      bloom(p, 400 + s * 272, 102, 139, 79, C.paper, .56, 104);
      bloom(p, 400 + s * 230, 317, 184, 106, C.membrane, .14, 58);
      const rand = brushRandom(88 + s);
      for (let i = 0; i < 57; i++) {
        const r = 1.4 + 11 * rand() ** 4;
        const bubble = oval(400 + s * 389 * rand(), rand() * 390, r, .89 * r, rand());
        fill(p, bubble, wash(C.water, .49));
        line(p, bubble, wash(C.inkSoft, .31), .92);
      }
    }
  })), -width, -195, width * 2, 390);
  line(c, d, wash(C.ink, .11), 54);
  line(c, d, edge(C.membrane), 35);
  line(c, d, pale(C.membrane, .51), 31);
  line(c, d, edge(C.machine), 24);
  line(c, d, pale(C.energy, .65), 21);
  c.lineCap = "butt";
  c.setLineDash([.8, 4.5]);
  line(c, d, wash(C.ink, .33), 17);
  c.restore();
  rim(c, d, C.machine, 3);
}

// Other, budding cells, beyond the plane of focus.
function field(c: Pen, t: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const background = cached("yeast-field", () => plate(1040, 620, p => {
    const rand = brushRandom(437);
    for (const [x, y, r, a] of [[45, 119, 100, -.56], [490, 8, 54, .4], [947, 36, 97, 1.84],
      [44, 520, 130, .22], [570, 617, 75, .48], [1002, 508, 92, -.58]]) {
      p.save();
      p.translate(x, y);
      p.rotate(a);
      for (const size of [r, .44 * r]) {
        const d = oval(0, 0, size, 1.1 * size);
        p.save();
        p.clip(d);
        fill(p, d, pale(C.machine, .69));
        bloom(p, -size * .42, .74 * size, size, .58 * size, C.membrane, .45, 22);
        bloom(p, size * .3, -size * .43, .72 * size, .53 * size, C.paper, .7, 11);
        grain(p, d, .6);
        line(p, d, C.inkSoft, size * .14);
        line(p, d, C.water, size * .09);
        for (let i = 0; i < 32; i++) fill(p, oval(size * (2 * rand() - 1), size * (2 * rand() - 1), 1 + rand() * 3), wash(C.ink, .33));
        p.restore();
        p.translate(size * 1.36, 0);
      }
      p.restore();
    }
  }));
  faded(c, .29, () => c.drawImage(background, -40 + 14 * sin(t * .23), -40 + 12 * cos(t * .32), 1040, 620));
}

function ring(c: Pen, x: number, y: number, r: number, t: number, red: boolean, lost: number) {
  const colour = red ? C.selfish : C.ok, arc = red ? lost : 0;
  c.save();
  c.translate(x, y);
  c.rotate(.49 * sin(t * .67));
  c.scale(r, r * .91);
  const d = new Path2D();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72 - .5) * turn * (1 - .64 * arc), radius = 1 + .052 * sin(a * 3 + t) + .035 * cos(a * 5);
    d.lineTo(sin(a) * radius, -cos(a) * radius);
  }
  if (!arc) d.closePath();
  fill(c, d, wash(colour, .16));
  if (arc) {
    c.save();
    c.setLineDash([.14, .18]);
    line(c, oval(0, 0, 1), wash(C.ink, .32), .069);
    c.restore();
  }
  const w = .29 + .17 * arc;
  line(c, d, wash(C.paper, .89), w + .13);
  dnaThread(c, d, w, { t, ink: colour });
  line(c, d, wash(colour, .76), w * .59);
  c.restore();
}

const positions = [9, 2, 5, 6, 8];

function fusion(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.yeast, .63), threads = ease(t, p.damaged, .82), lost = ease(t, p.lost, .76);
  const f = clamp((t - p.meet) / (p.ask - p.meet));
  const gap = 51 * (1 - ease(f, 0, .28)), join = ease(f, .28, .7), shuffle = ease(f, .26, .74);
  const power = ease(t, p.fail, .38) * (1 - ease(f, .26, .16));
  const reach = (168 + gap) * (1 - join);
  c.save();
  c.translate(480, 256);
  faded(c, pair, () => {
    wall(c, join, gap);
    for (const s of [1, -1]) {
      const red = s === 1;
      const visible = 1 - ease(f, .32, .2) + (red ? 0 : ease(f, .78, .2));
      nucleus(c, s * reach, 0, 97 + 13 * join, { t, alpha: threads * .71 * visible * (1 - power) });
      for (let i = 0; i < 5; i++) {
        const slot = (positions[i] + (red ? 5 : 0)) % 10, u = t + slot * 3.7;
        const a = (i + .5) * turn / 5, b = (positions[i] + .5) * turn / 10;
        const x = s * (reach - lerp(103 * sin(a), 147 * sin(b), shuffle));
        const y = s * lerp(108 * cos(a), 124 * cos(b), shuffle) + 2.7 * sin(.84 * u);
        const pass = sin(shuffle * PI);
        faded(c, threads, () => ring(c, x + 3 * cos(u), y - (i === 1 ? s * 19 * pass : 0),
          35 - 5 * shuffle - 8 * pass, u, red, lost));
      }
    }
  });
  const pull = ease(t, p.begin + .32, p.yeast - p.begin + .37);
  mitochondrion(c, 219 * pull, 13 - 13 * pull, 746 - 491 * pull, { t, angle: -.19 + .025 * sin(t), alpha: 1 - threads });
  mitochondrion(c, -219, 0, 255, { t, angle: .17, alpha: pair * (1 - threads) });
  faded(c, power, () => {
    atp(c, -reach, 0, 20);
    faded(c, .8, () => atp(c, reach, 0, 20));
    const slash = `M${reach - 43} 27l86-54`;
    drawn(c, slash, 104, power, C.paper, 10);
    drawn(c, slash, 104, power, C.ink, 5.5);
  });
  c.restore();
}

function key(c: Pen, t: number, p: Plan) {
  const fade = 1 - ease(t, p.reveal, .45), threads = ease(t, p.damaged, .82);
  const join = ease(t, p.meet, p.ask - p.meet);
  say(c, tr("酵母", "Yeast"), 480, 47, { size: 27, weight: 640, alpha: ease(t, p.yeast, .4) * (1 - ease(t, p.dna - .4, .4)) });
  say(c, tr("线粒体 DNA", "Mitochondrial DNA"), 480, 47, { size: 26, weight: 640, alpha: ease(t, p.dna, .48) * fade });
  for (const s of [-1, 1]) {
    const x = 480 + s * (219 - 124 * join);
    faded(c, fade * threads, () => {
      ring(c, x - 48, s > 0 ? 465 : 459, 12, 0, s > 0, ease(t, p.lost, .76));
      say(c, s < 0 ? tr("完整", "Intact") : tr("坏的", "Broken"), x + 15, 459,
        { size: 23, color: s < 0 ? intact : broken, weight: 670 });
    });
  }
}

// Use only the within-cell sampling rule of the course model. This is an
// illustration of near takeover, separate from the later population trial.
const generations = (() => {
  const rnd = seeded(928), cells = [[PER_CELL / 2]];
  for (let g = 1; g <= 3; g++) {
    cells.push(cells[g - 1].flatMap(n => [0, 1].map(() =>
      Array.from({ length: PER_CELL }, () => rnd() < redChance(n)).filter(Boolean).length)));
  }
  return cells;
})();

// At each split the first cell stays in view. Its bud grows from the side
// facing its own destination, so the two have a common wall as it emerges.
const clusters: Point[][] = [
  [[0, 0]],
  [[-220, -19], [214, 22]],
  [[-147, -119], [-179, 109], [171, 116], [142, -106]],
  [[-98, -99], [-318, -134], [-129, 127], [-350, 87],
    [104, 106], [318, 149], [114, -122], [342, -70]],
];
const size = [1, .94, .56, .493];
const tilt = (g: number, i: number) => .46 * sin(i * 2.6 + g * 3.1);
// Give the five red positions at the end of the merger ranks 0 to 4.
// Keep as many copies in place as possible as their proportions change.
const rank = [0, 1, 7, 3, 4, 6, 8, 2, 5, 9];

function brood(c: Pen, t: number, p: Plan) {
  const full = Math.max(p.win, Math.min(p.win + .58, p.short - 1.5));
  const age = 3 * clamp((t - p.reveal) / (full - p.reveal));
  const gen = Math.min(Math.floor(age), 2), grow = .42 * (age - gen) + .58 * ease(age, gen, 1);
  generations[gen + 1].forEach((n, i) => {
    const parent = Math.floor(i / 2), bud = i % 2;
    const [u, v] = clusters[gen][parent], [x, y] = clusters[gen + 1][i];
    const [mx, my] = clusters[gen + 1][i - bud];
    const out = bud ? size[gen] * (gen === 1 ? 179 : 205) / Math.hypot(x - mx, y - my) : 0;
    const r = lerp(bud ? 0 : size[gen], size[gen + 1], grow);
    if (r < .02) return;
    c.save();
    c.translate(480 + lerp(u + out * (x - mx), x, grow), 256 + lerp(v + out * (y - my), y, grow));
    c.scale(r, r);
    c.rotate(lerp(tilt(gen, parent), tilt(gen + 1, i), grow));
    const old = generations[gen][parent];
    wall(c, 1, 0, (lerp(old, n, grow) - 5) / 5);
    nucleus(c, 0, 0, 110, { t, alpha: .71 });
    for (let k = 0; k < PER_CELL; k++) {
      const a = (k + .5) * turn / PER_CELL, u = t + k * 3.7 + lerp(parent, i, grow);
      const was = rank[k] < old, red = rank[k] < n;
      const scale = was === red || bud ? 1 : Math.abs(grow * 2 - 1);
      if (scale > .01) ring(c, 147 * sin(a) + 3 * cos(u), -124 * cos(a) + 2.7 * sin(.84 * u),
        30 * scale, u, grow < .5 && !bud ? was : red, 1);
    }
    c.restore();
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t >= p.short + .82) return closeUp(c, t, p);
  field(c, t);
  if (t < p.reveal) fusion(c, t, p);
  else brood(c, t, p);
  if (t < p.reveal + .45) key(c, t, p);
  faded(c, ease(t, p.short, .82), () => closeUp(c, t, p));
}

// Follow one surviving piece up close. As we draw back it becomes the top
// arc of the red loop. The same sequence occurs just once on the green one.
const piece = "ACCTGATGACTGGTA";
const segments = 7;
const long = piece + "GCATACCAAGTTGCCTCGAGTCACGACGTAGTACCTCGAATTAAGCGTCGAATCGCGATTTAGCAGTGCTCACGTAATCCGTACCAGTAA";

function pin(c: Pen, x: number, y: number, angle: number, size: number, light = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  const d = "M-9-10L0-20L9-10V10L0 18L-9 10Z";
  line(c, d, C.paper, 4);
  fill(c, d, mix(C.ink, C.energy, light));
  fill(c, oval(0, -3, 4.4), mix(C.paper, C.ink, light));
  c.restore();
}

function template(c: Pen, t: number, p: Plan, red: boolean, back: number) {
  const ink = red ? C.selfish : C.ok, x = red ? lerp(480, 690, back) : 245;
  const y = red ? lerp(256, 251, back) : 251;
  const r = red ? lerp(665, 121, back) : 141;
  const point = (u: number, extra = 0): Point => {
    const a = turn * u;
    const v = r + extra + 3 * sin(3 * a + .57 * t) + 2.4 * sin(5 * a + .3 * t);
    return [x + v * sin(a), y - v * cos(a) + (red ? r - 121 * back : 0)];
  };
  const path = (from: number, to: number, extra: number) => {
    const d = new Path2D();
    for (let i = 0; i <= 112; i++) d.lineTo(...point(lerp(from, to, i / 112), extra));
    return d;
  };
  const section = 1 / segments, a = -.5 * section;
  const scale = r * turn / long.length;
  const show = ease(t, p.mark, .49), progress = clamp((t - p.repeat) / (p.copy - p.repeat));
  const active = ease(t, p.copy, .37);
  const light = active * (1 - ease(t, p.copy + .96, .57));
  if (!red) dna(c, u => point(u + a), { seq: long, strands: [ink, ink] });
  for (let i = 0; i < segments; i++) {
    const start = a + i * section;
    const k = !i || !red ? 1 : ease(progress, .46 + (i - 1) * .064, .22);
    faded(c, k, () => {
      if (red) dna(c, u => point(start + u * section), { seq: piece, strands: [ink, ink] });
      for (const side of [-1, 1]) {
        const space = red ? .004 * back : 0;
        const band = path(start + space, start + section - space, side * 1.25 * scale);
        const weight = lerp(.33, .68, red ? back : 1);
        line(c, band, edge(ink), scale * weight);
        line(c, band, ink, scale * weight * .69);
      }
      if (red || !i) faded(c, show, () => {
        const view = red ? back : 1;
        pin(c, ...point(i * section, lerp(95, 29, view)), turn * i * section, lerp(1.57, .72, view), light);
      });
    });
  }

  // The green copy must go all the way around. At the same speed, each
  // of the other heads can copy a whole repeat in a fraction of that time.
  const travel = clamp((t - p.copy - .29) / (p.apart - p.copy - .29));
  const distance = red ? Math.min(1, travel * segments) : travel;
  const rise = ease(travel, .14, .29);
  if (active) for (let i = 0; i < (red ? segments : 1); i++) {
    const u = i * section, end = u + distance * (red ? section : 1), mid = turn * (u + section / 2);
    faded(c, active, () => {
      // Bend the two ends of each repeat back towards one another.
      // Each daughter keeps its own start mark as the loop closes.
      const tip = (k: number): Point => {
        const [a, b] = point(lerp(u, end, k), 55);
        if (!red || !rise) return [a, b];
        const angle = mid + (k - .5) * turn + .12 * sin(t * .77 + i * 4);
        const reach = 190 + 3 * sin(i * 5 + t * .81);
        return [lerp(a, x + reach * sin(mid) + 25 * sin(angle), rise),
          lerp(b, y - reach * cos(mid) - 25 * cos(angle), rise)];
      };
      const copy = new Path2D();
      for (let j = 0; j <= 144; j++) copy.lineTo(...tip(j / 144));
      if (red ? rise === 1 : distance === 1) copy.closePath();
      dnaThread(c, copy, red ? 10 : 14, { ink, t });
      line(c, copy, ink, red ? 4 : 6);
      pin(c, ...tip(0), turn * u + (red ? PI * section * rise : 0), .52);
    });
    const done = red ? ease(travel, .14, .083) : ease(distance, .91, .09);
    const pos = point(end, 51);
    faded(c, active * (1 - done), () => {
      c.translate(...pos);
      c.rotate(turn * end);
      machine(c, 0, 0, 43, { t, shape: "double" });
    });
  }
}

function closeUp(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("yeast-close-up", () => plate(W, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    bloom(q, 133, 412, 343, 199, C.ok, .091, 78);
    bloom(q, 858, 150, 294, 213, C.selfish, .1, 31);
    bloom(q, 251, 229, 185, 144, C.paper, .86, 24);
    bloom(q, 705, 269, 169, 132, C.paper, .75, 88);
    const paper = new Path2D();
    paper.rect(0, 0, W, H);
    grain(q, paper, .17);
  })), 0, 0, W, H);
  const back = ease(t, p.repeat, Math.min(1.53, p.copy - p.repeat));
  const mark = ease(t, p.mark, .47), power = ease(t, p.useful, .55);
  faded(c, ease(back, .49, .51), () => template(c, t, p, false, back));
  template(c, t, p, true, back);
  const style = { weight: 670, size: 27 };
  faded(c, 1 - ease(back, 0, .34), () => {
    say(c, tr("剩下的一小段", "One short stretch left"), 480, 417, { ...style, color: broken });
    drawn(c, "M480 115V134", 19, mark, C.ink, 2.6);
    say(c, tr("开始抄写", "Start copying here"), 480, 94, { ...style, size: 32, alpha: ease(t, p.start) });
  });
  faded(c, ease(back, .65, .35), () => {
    say(c, tr("完整", "Intact"), 245, 250 - 51 * power, { ...style, color: intact });
    say(c, tr("坏的", "Broken"), 690, 250 - 23 * power, { ...style, color: broken });
    faded(c, power, () => {
      atp(c, 245, 251, 21);
      say(c, tr("帮细胞发电", "Helps make power"), 245, 301, { ...style, size: 22 });
    });
    say(c, tr("抄得快", "Copies fast"), 690, 282, { ...style, size: 22, alpha: ease(t, p.quick) });
  });
}
