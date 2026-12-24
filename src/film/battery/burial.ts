// Follow what becomes of an equal share of organic matter and oxygen.
// The red pair either goes back into a living cell or stays in the water.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { oxygen } from "../membrane";
import { coast, geologist, mud, strata, water } from "./ironage-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("burial", zh, en);
  return {
    start: m("burial"),
    others: at("还有别的", "and it wasn't"),
    die: at("蓝细菌死了", "When those cyanobacteria died"),
    eat: at("被别的生物吃掉", "other living things ate them"),
    chew: at("要拆到底", "And taking them all"),
    use: at("又得用掉氧气", "used the oxygen up again"),
    out: at("放出来一份", "One portion out"),
    back: at("用掉一份", "one portion back in"),
    zero: at("刚好抵消", "and nothing left over"),
    unless: at("除非", "Unless"),
    sink: at("它们沉到海底", "They sank"),
    mud: at("埋进了泥里", "and were buried"),
    each: at("每埋掉一份", "And for every bit"),
    left: at("就省下来一份氧", "a bit of oxygen"),
    sky: m("sky"),
  };
}

type Plan = ReturnType<typeof plan>;
const { sin, cos, PI } = Math;

// The same cell and mucilaginous sheath as the adjoining iron-age sea.
const bend = (i: number, t: number) => 2 * sin(.46 * i + t * .43) + .32 * cos(i);
const teal = mix(C.ok, C.reporterA, .52), deep = mix(teal, C.ink, .64);
const cell = () => cached("cyanobacterium", () => plate(48, 48, c => {
  const wall = new Path2D("M4 23Q4 4 24 3Q44 3 44 23Q45 45 24 45Q4 45 4 23Z");
  fill(c, wall, mix(teal, C.paper, .42));
  c.save();
  c.clip(wall);
  bloom(c, 16, 29, 21, 15, teal, .8, 27);
  bloom(c, 8, 36, 18, 17, deep, .55, 6);
  grain(c, wall, .72);
  line(c, "M13 14Q22 6 34 13M10 25Q10 38 24 39M14 25Q15 36 28 35", deep, 1.15);
  for (let i = 0; i < 8; i++) dot(c, 24 + 11 * sin(i * 4), 23 + 8 * cos(i * 5), 1.3, wash(deep, .67));
  c.restore();
  line(c, wall, deep, 2);
}));

function filament(c: Pen, t: number, x: number, y: number, r: number, n: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const thread = new Path2D();
  for (let i = 0; i < n; i++) {
    const u = -1.66 * r * i, v = r * bend(i, t);
    thread.lineTo(u, v);
    c.drawImage(cell(), u - r, v - r, 2 * r, 2 * r);
  }
  line(c, thread, wash(teal, .17), r * 2.39);
  c.restore();
}

function mats(c: Pen, t: number) {
  c.drawImage(cached("mat", () => plate(380, 265, p => {
    const rock = new Path2D("M0 44Q44 38 81 99Q111 142 186 117T306 186L379 265H0Z");
    fill(p, rock, deep);
    const rng = brushRandom(111);
    for (let i = 0; i < 47; i++) {
      const x = 303 * rng(), y = 57 + .45 * x + 67 * rng();
      bloom(p, x, y, 31 + 36 * rng(), 25 + 21 * rng(), i % 3 ? teal : C.ok, .54, i + 8);
    }
    grain(p, rock, .87);
    for (let i = 0; i < 23; i++) {
      const x = 302 * rng(), y = 42 + .46 * x + 81 * rng();
      filament(p, i, x, y, 4 + rng() * 5, 12, rng() - .3);
    }
  })), 0, 271, 380, 265);
  faded(c, .49, () => filament(c, -t, 213, 304, 10, 16, .37));
  filament(c, t, 464 + 7 * sin(t), 257, 24, 14, 0);
  filament(c, t + 3, 259, 392, 13, 12, -.34);
}

// The outcrop recedes along exactly the same bedding plane on which it appeared.
function rock(c: Pen, t: number, m: Moments, p: Plan) {
  const back = ease(t, p.start + .32, p.others - p.start + .45);
  if (back === 1) return;
  const now = 1 - ease(t, p.start + .12, .68);
  faded(c, now, () => c.drawImage(ground(), 0, 0, W, H));
  c.save();
  c.clip(new Path2D(`M0 ${lerp(-31, H + 22, back)}q200 14 391 0t569 0V540H0Z`));
  c.drawImage(strata(), 0, 0, W, H);
  c.restore();
  faded(c, now, () => {
    geologist(c, t - m("iron", "很多大铁矿", "Many of the world"));
    say(c, tr("今天", "Today"), 806, 86, { size: 31, weight: 600, halo: false });
  });
}

function eater(c: Pen, t: number, x: number, y: number, a: number, size: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const ink = mix(C.membrane, C.ink, .29);
  const tail = new Path2D();
  for (let j = 0; j <= 40; j++)
    tail.lineTo(size * .47 + j, j * .19 * sin(5 * t - j * .18));
  line(c, tail, mix(ink, C.ink, .48), 1.65);
  bacterium(c, 0, 0, size, { t, colour: ink, width: size * .52, bend: .3, cut: .72 });
  c.restore();
}

// A dead cell loses its colour, shrinks and breaks up at the feeding rod's tip.
function morsel(c: Pen, x: number, y: number, r: number, dead: number, eaten = 0) {
  const radius = r * (1 - eaten);
  c.drawImage(cell(), x - radius, y - radius, radius * 2, radius * 2);
  dot(c, x, y, .84 * radius, wash(C.dead, .54 * dead));
  if (eaten <= 0 || eaten >= 1) return;
  for (let i = 0; i < 18; i++) {
    const u = clamp(eaten * 1.8 - .8 * (i / 18)), a = i * 2.4;
    const dx = lerp(.79 * r * cos(a), r, u), dy = (1 - u) * .81 * r * sin(a);
    dot(c, x + dx, y + dy, (2 + sin(i)) * sin(PI * u), i % 3 ? deep : teal);
  }
}

// The last pair traces its own route, leaving the two halves visible for the tally.
function balance(c: Pen, t: number, p: Plan) {
  const path = (d: string, tip: string, length: number, k: number) => {
    drawn(c, d, length, k, wash(C.paper, .86), 7);
    drawn(c, d, length, k, C.ink, 2.8);
    faded(c, ease(k, .85, .15), () => {
      line(c, tip, wash(C.paper, .86), 7);
      line(c, tip, C.ink, 2.8);
    });
  };
  path("M242 201Q325 78 444 64", "M425 54L444 64L430 81", 258, ease(t, p.out, p.back - p.out));
  path("M531 63Q620 77 650 189", "M630 177L650 189L659 168", 194, ease(t, p.back, p.zero - p.back));
  const words = { size: 34, weight: 680 };
  say(c, tr("放出 1", "1 out"), 231, 72, { ...words, alpha: ease(t, p.out) });
  say(c, tr("用掉 1", "1 used"), 730, 72, { ...words, alpha: ease(t, p.back) });
  say(c, tr("剩下 0", "0 left"), 482, 145, { size: 46, weight: 700, alpha: ease(t, p.zero) });
}

// Count in short lengths of filament, both here and in the bed below.
// The three cells of each length disintegrate successively, from the end
// touching the rod. Its leading pole follows that receding end.
function feeding(c: Pen, t: number, p: Plan) {
  const r = 26, pitch = 1.66 * r;
  const tx = (i: number) => 292 + pitch * (9 - i) + 5 * sin(t);
  const ty = (i: number) => 191 + 20 * bend(i, t - p.die - 3);
  faded(c, 1 - ease(t, p.unless + .46, 1.44), () => {
    const stem = new Path2D();
    for (let i = 18; i >= -1; i--) {
      if (i < 8 && t >= p.die || i < 11 && t >= p.out + .38) break;
      stem.lineTo(tx(i), ty(i));
      if (i >= 11) morsel(c, tx(i), ty(i), r, 0);
    }
    line(c, stem, wash(teal, .17), r * 2.39);
  });
  faded(c, during(t, p.out, p.unless + .36, .35), () => balance(c, t, p));
  for (let i = 0; i < 4; i++) {
    const last = i === 3, loose = last ? p.out + .38 : p.die;
    const bite = [p.eat + 1.03, p.chew + .64, p.use + .72, p.zero][i];
    const drift = ease(t, loose, last ? bite - loose - .35 : p.eat + .65 - loose);
    const eat = clamp((t - bite + .42) / .79);
    const x = lerp(tx(i * 3), [746, 593, 450, 651][i], drift);
    const y = lerp(ty(i * 3), [196, 295, 223, 247][i] + 6 * sin(t + i), drift);
    const tilt = [.17, -.19, -.09, .13][i] + .1 * cos(t + i);
    if (eat < 1) {
      const strand = new Path2D();
      for (let j = -1; j <= 1; j++) {
        const part = ease(3 * eat, 1 - j, 1);
        if (part === 1) continue;
        const px = x + j * pitch;
        const py = lerp(ty(i * 3 - j), y + tilt * pitch * j + 3 * j * j, drift);
        morsel(c, px, py, r, ease(t, loose), part);
        strand.lineTo(px, py);
      }
      line(c, strand, wash(teal, .17 * drift * (1 - eat)), r * 2.36);
    }

    // The last eater turns away. The next filament sinks past its tail.
    const arrive = last ? p.out : p.eat + i * .29;
    const reach = ease(t, arrive, bite - arrive - .38);
    const go = last ? ease(t, p.unless, p.sink - p.unless) : ease(t, bite + .26, 1.97);
    const a = tilt * .76;
    const leave = last ? 276 * go + 166 * ease(t, p.sink + .72, 1.4) : 315 * go;
    const ex = lerp([936, 848, 626, 873][i], x + 104 - 128 * eat, reach) + leave;
    const ey = lerp([142, 309, 151, 310][i], y + (97 - eat * 85) * a, reach)
      + (i % 2 ? 1 : -1) * 51 * sin(go * PI) + (last ? 36 * go : 0);
    faded(c, during(t, arrive, last ? p.sink + 2.28 : bite + 1.77, .53), () =>
      eater(c, t + i, ex, ey, a + (i % 2 ? -1 : 1) * PI * go, last ? 86 : 72));

    const release = last ? p.out : p.others + .12 + .23 * i;
    const out = ease(t, release, last ? p.back - release : .95);
    const back = ease(t, last ? p.back : bite - 1.14, last ? p.zero - p.back : 1.04);
    const peak = last ? 487 : 712 - 136 * i;
    const ox = lerp(lerp(tx(i * 3), peak, out), ex - 9, back);
    const oy = lerp(lerp(ty(i * 3), 61 + 7 * sin(i + t), out), ey - 6, back)
      - (last ? 167 : 50) * (out * (1 - out) + back * (1 - back));
    const used = ease(t, bite - .29, .46);
    faded(c, ease(t, release, .43) * (1 - used), () =>
      oxygen(c, ox, oy, 19 - 12 * used, { angle: -.35 + sin(t * 1.6 + i) * .47 + back }));
  }
}

const bed = (x: number) => 378 + 10 * sin(x * .01) + 4 * sin(x * .028);
const clay = mix(C.dead, C.energy, .25), shale = mix(C.machine, C.ink, .42);

// Three thin washes of sediment. Look through the cut face to see what was enclosed.
function sediment(c: Pen, t: number, cover: (i: number) => number) {
  const texture = cached("mud layers", () => plate(W, 172, q => {
    const rng = brushRandom(106), rect = new Path2D("M0 0H960V172H0Z");
    fill(q, rect, mix(clay, C.paper, .23));
    for (let i = 0; i < 90; i++)
      bloom(q, W * rng(), 172 * rng(), 26 + 68 * rng(), 4 + 18 * rng(), i % 3 ? shale : C.paper, .3, i + 3);
    for (let i = 0; i < 2550; i++)
      dot(q, W * rng(), 172 * rng(), .35 + 1.75 * rng() ** 2, wash(i % 3 ? C.ink : C.paper, .36));
    grain(q, rect, .61);
  }));
  // The loose silt above the iron deposit is where the filaments come to rest.
  const floor = new Path2D();
  for (let x = 0; x <= W; x += 3) floor.lineTo(x, bed(x));
  const below = new Path2D(floor);
  below.lineTo(W, H);
  below.lineTo(0, H);
  c.save();
  c.clip(below);
  c.translate(0, -54);
  mud(c);
  c.restore();
  const foot = new Path2D(floor);
  const seam = new Path2D();
  for (let x = W; x >= 0; x -= 3) {
    const y = 414 + 7 * sin(x * .011 + 2) + 3 * cos(x * .04);
    foot.lineTo(x, y);
    seam.lineTo(x, y);
  }
  c.save();
  c.clip(foot);
  c.drawImage(texture, 0, 254, W, 172);
  fill(c, foot, wash(shale, .43));
  c.restore();
  line(c, seam, mix(shale, C.selfish, .38), 6);
  line(c, seam, wash(C.ink, .72), 1.4);
  line(c, floor, C.inkSoft, 1.9);
  if (t < cover(0) - 1.15) return;
  const portion = (x: number) => clamp((x - 325) / 128, 0, 4);
  const height = (x: number, j: number) => {
    const h = [45, 63, 81][j] + 3 * sin(x * .021 + j * 4) + 1.4 * cos(x * .052 - j);
    return bed(x) - h * ease(t, cover(portion(x)) - .68 + .27 * j, .84);
  };
  const rng = brushRandom(275);
  for (let i = 0; i < 370; i++) {
    const x = W * rng(), radius = .7 + 2 * rng(), u = (t - cover(portion(x)) + 1.15 - 1.03 * rng()) / .77;
    if (u < 0 || u > 1) continue;
    dot(c, x + 4 * sin(6 * u + i), bed(x) - 127 + 112 * u, radius, wash(shale, .67 * sin(u * PI)));
  }
  for (let j = 2; j >= 0; j--) {
    const edge = new Path2D();
    for (let x = 0; x <= W; x += 3) edge.lineTo(x, height(x, j));
    const band = new Path2D(edge);
    for (let x = W; x >= 0; x -= 3) band.lineTo(x, bed(x) + 1);
    c.save();
    c.clip(band);
    c.drawImage(texture, 0, 254, W, 172);
    fill(c, band, wash(j % 2 ? C.paper : shale, .28));
    c.restore();
    line(c, edge, wash(C.paper, .7), 4);
    line(c, edge, wash(C.ink, .83), 1.75);
  }
}

function buried(c: Pen, t: number, p: Plan, cover: (i: number) => number) {
  let count = 0;
  for (let i = 0; i < 5; i++) {
    const at = cover(i), down = ease(t, p.sink - .54 + i * .19, at - p.sink + .04 - i * .19);
    // At the instant the count ticks up, the pair is halfway to the surface.
    const seal = ease(t, at - .64, .7), rise = ease(t, at - .34, .68);
    const home = 325 + 128 * i, depth = bed(home);
    const x = lerp(358 + 109 * i + 8 * sin(t + i), home, down);
    const y = lerp(182 + 21 * sin(i * 1.52 + t * .6), depth - 17, down) + seal * 1.5;
    const size = lerp(21.5, 21, down);
    const slope = .1 * cos(home * .01) + .112 * cos(home * .028);
    c.save();
    c.translate(x, y);
    c.rotate(lerp(.37 * cos(i * 1.52 + t * .6) + .16 * sin(t * 2 + i), slope, down));
    c.scale(1, 1 - .18 * seal);
    for (let j = -1; j <= 1; j++)
      morsel(c, j * 1.66 * size, (j * j - .5) * (4 - down * 2), size, .6 * down);
    line(c, `M${-1.66 * size} 1Q0 -4 ${1.66 * size} 1`, wash(deep, .14 + .13 * seal), size * 2.28);
    c.restore();
    if (t >= at) count++;
    const out = ease(t, p.unless + .38 + .12 * i, .83);
    const ox = lerp(x, home + 5 * cos(t + 4 * i), out);
    const oy = lerp(y, lerp(101 + 10 * sin(t + i * 4), 51 + 4 * sin(t * 1.3 + i), rise), out);
    faded(c, out, () => {
      const r = 17, bubble = new Path2D();
      bubble.arc(ox, oy, r * 2.39, 0, 7);
      faded(c, ease(t, at - .2, .4), () => {
        fill(c, bubble, wash(C.water, .43));
        line(c, bubble, C.paper, 2);
      });
      oxygen(c, ox, oy, r, { angle: i + .43 * sin(t * 1.5 + i) });
    });
  }
  const name = (text: string, y: number) => {
    say(c, text, 200, y, { size: 26, weight: 650, align: "right" });
    say(c, String(count), 234, y - 2, { size: 46, weight: 700 });
  };
  faded(c, during(t, cover(0) - .08, p.sky, .43), () => {
    name(tr("埋下", "Buried"), bed(170) - 16);
    name(tr("剩下的氧", "Oxygen left"), 58);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const last = Math.min(p.left + .3, p.sky - 2.61);
  const cover = (i: number) => lerp(lerp(p.mud, p.each, .68), last, i / 4);
  const close = ease(t, p.each, p.sky - p.each);
  const surface = through(t, [p.zero, 57], [p.unless, 105], [p.sink + .5, 39]);
  c.save();
  c.translate(0, surface);
  coast(c, t, 0);
  water(c, t);
  c.save();
  const k = lerp(.48, 1, close);
  c.translate(0, 329 * (1 - k) - 44 * during(t, p.mud, p.sky, 1.35));
  c.scale(k, k);
  faded(c, .62 + .38 * close, () => mats(c, t));
  c.restore();
  sediment(c, t, cover);
  if (t < p.sink + 2.28) feeding(c, t, p);
  faded(c, ease(t, p.unless + .15, .8), () => buried(c, t, p, cover));
  c.restore();
  rock(c, t, m, p);
}
