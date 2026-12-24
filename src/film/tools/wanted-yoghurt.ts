import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { bacterium, petriDish, pipette } from "../cells";
import { loop, oval, pale, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, camera, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { blue, compare, incoming, milk, miniature, phage, pieces, portrait, red, repeat, strip } from "./wanted-art";
import { cutter } from "./cas9";
import { factory, serving } from "./wanted-dairy";

const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const y = (zh: string, en: string) => m("yoghurt", zh, en);
  return {
    year: y("二〇〇七年", "In two thousand and seven"),
    culture: y("做酸奶菌种的公司", "makes yogurt cultures"),
    bacteria: y("做酸奶要靠细菌", "Yogurt depends on bacteria"),
    virus: y("细菌一染上病毒", "and if a virus gets into them"),
    ruined: y("一大缸奶就毁了", "a whole vat of milk is ruined"),
    test: y("他们拿病毒", "They took a virus"),
    loose: y("去感染这些细菌", "and set it loose"),
    dead: y("绝大多数都死了", "Nearly all of them died"),
    few: y("活下来的那几个", "The few that lived"),
    list: y("名单上，多出来的", "had something new"),
    extra: y("多出来的", "something new"),
    same: y("正是刚才那种病毒", "and the letters came"),
    again: y("下次再碰上", "The next time"),
    safe: y("它们就不怕了", "they weren't bothered"),
    name: y("这份名单，有个名字", "This list has a name"),
    heard: y("你可能听说过", "you may have heard"),
    crispr: y("叫 CRISPR", "It's called CRISPR"),
  };
}
type Plan = ReturnType<typeof plan>;

// The cocci are a little longer along the chain than across it, with
// neighbouring cells still touching at the ends where they divided.
function coccus(c: Pen, t: number, x: number, y: number, a: number, d: number, burst = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  if (burst > .1) bacterium(c, 0, 0, d, {
    t, width: d, burst: .4 + .6 * burst, awake: 1 - burst, alpha: .88 * during(burst, .1, 1.13, .32),
  });
  faded(c, 1 - ease(burst, .08, .29), () => {
    const r = d * (.5 + .055 * burst);
    const cell = oval(0, 0, r * 1.04, r * .92);
    surface(c, cell, r * 1.06, r, pale(C.ok, .63));
    line(c, cell, mix(C.ok, C.ink, .43), 1.9);
    line(c, oval(0, 0, r * .89, r * .78), blue, 1.18);
    if (d > 42) faded(c, .65, () => loop(c, 0, 0, r * .73, r * .42, sin(t)));
  });
  c.restore();
}

function culture(c: Pen, t: number, p: Plan) {
  const age = t - p.year;
  const focus = ease(t, p.culture, 1.81);
  const span = p.test - p.virus;
  const dock = ease(t, p.virus, .24 * span);
  const inject = ease(t, p.virus + .19 * span, .12 * span);
  const burst = p.virus + .33 * span;
  const spoiled = ease(t, p.ruined, .84);
  factory(c, age, focus, spoiled);
  say(c, "2007", 797, 152, {
    size: 61, weight: 720, color: blue, alpha: during(t, p.year, p.culture + .24),
  });
  faded(c, focus, () => {
    const x = 674, y = 251;
    const lens = oval(x, y, 215);
    line(c, "M308 151L531 97M308 178L506 381", wash(blue, .64), 1.8);
    fill(c, lens, C.card);
    line(c, lens, blue, 2.4);
    line(c, oval(x, y, 209), C.machine, .76);
    c.save();
    c.clip(lens);
    c.translate(x, y);
    fill(c, oval(0, 0, 215), wash(C.energy, .26 * spoiled));
    for (let i = 0; i < 60; i++) {
      const px = 217 * sin(i * 47 + age * .026), py = 215 * cos(i * 2.21 + age * .041);
      const fat = oval(px, py, 2 + i % 11);
      fill(c, fat, wash(C.energy, .11));
      line(c, fat, wash(C.machine, .19), 1);
    }
    // One cell in the middle chain breaks first. Its progeny travel
    // outwards before any of the other chains begin to break.
    for (const [j, [u, v, n, d]] of [
      [-174, 36, 6, 58], [-156, -84, 4, 44], [-104, 130, 5, 49], [64, -154, 3, 47],
    ].entries()) {
      for (let i = 0; i < n; i++) {
        const px = u + i * d, py = v + 7 * sin(i + j + age * .75);
        const delay = j ? .17 + .083 * j + i * .026 : Math.abs(i - 3) * .079;
        const k = ease(t, burst + delay * span, .17 * span);
        coccus(c, age + i, px, py, .15 * cos(i + age), d, k);
      }
    }
    faded(c, dock * (1 - ease(t, burst, .29)), () => {
      phage(c, -33 * (1 - dock), lerp(-155, -38, dock), 99, 0, milk, age, inject);
      if (inject) dnaThread(c, `M0 5q-20 ${24 * inject} 7 ${42 * inject}`, 5, { t, ink: red });
    });
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4 + .14 * sin(5 * i), travel = ease(t, burst + (i % 3) * .043, .36 * span);
      const r = (144 + 54 * cos(3.9 * i)) * travel;
      faded(c, ease(travel, 0, .16) * (1 - .66 * ease(t, p.test - .38, .6)), () => {
        phage(c, r * cos(a), 33 + r * sin(a), 47, a - PI / 2, milk, age);
      });
    }
    c.restore();
    say(c, tr("细菌", "Bacteria"), x, 236, {
      size: 26, weight: 650, color: C.ink, alpha: during(t, p.bacteria, p.virus + .14),
    });
  });
}

const chains = [
  // First member of each of the first two chains survives.
  [480, 267, 4, .22], [643, 162, 4, .5], [351, 161, 4, -.29],
  [281, 253, 3, -.87], [497, 402, 5, -.38], [703, 278, 4, -.52],
  [281, 341, 5, .46], [122, 280, 5, .1], [188, 184, 3, .94],
  [496, 184, 4, .27], [344, 273, 4, -.06], [665, 302, 4, 1.1],
  [309, 112, 2, .15], [406, 351, 3, -.07], [795, 314, 2, .55],
];

function dish(c: Pen, t: number, p: Plan) {
  const age = t - p.test;
  const drop = ease(t, p.loose, .79), close = ease(t, p.few + .23, 1.11);
  const light = ease(t, p.few, .46);
  c.drawImage(ground(), 0, 0, 960, 540);
  camera(c, 480, 267, 1 + 4.8 * close * close, () => {
    petriDish(c, 480, 280, 822, { t: age, tilt: .65, inside: () => {
      for (const [j, [u, v, n, a]] of chains.entries()) {
        const spacing = j === 0 ? 37 : 30;
        let x = u, y = v;
        for (let i = 0; i < n; i++) {
          const angle = a + .23 * sin(i + j + age * .39);
          const live = j < 2 && i === 0;
          const k = live ? 0 : ease(t, p.dead + .51 * Math.abs(sin(j * .34 + i * .14)), 1.13);
          if (i || j) coccus(c, age + i + j, x, y, angle, spacing, k);
          if (live) faded(c, 1 - close, () => ring(c, x, y, 31, 32, light, blue));
          x += spacing * cos(angle);
          y += spacing * sin(angle);
        }
      }
    } });
    const lift = ease(t, p.loose + .27, .73);
    pipette(c, 480 + 51 * lift, 72 - 111 * lift, 455, { t: age, level: .5 - .4 * drop, angle: .27, colour: red });
    faded(c, 1 - drop, () => {
      dot(c, 480, 95 + 181 * drop, 21, wash(red, .3));
      line(c, oval(480, 95 + 181 * drop, 21), red, 1.4);
    });
    faded(c, ease(t, p.loose, .53) * (1 - ease(t, p.dead + .23, .66)), () => {
      for (const [j, [x, y]] of chains.entries()) {
        phage(c, lerp(480, x, drop), lerp(95, y - 37, drop), 48, .12 * cos(age + j), milk, age);
      }
    });
  });
}

// Draw the survivor just once. The dish falls away behind it as we move
// through the wall to the row of letters carried on the lower bend.
function survivor(c: Pen, t: number, p: Plan) {
  const age = t - p.test;
  const lift = ease(t, p.few + .23, 1.11);
  const ready = Math.max(p.few + 1.42, p.list);
  const open = ease(t, p.few + .68, ready - p.few - .62);
  const size = lerp(38 * (1 + 4.8 * lift * lift), 1081, open);
  if (!open) return coccus(c, age, 480, 267, .22 + .23 * sin(age * .39), size / 1.04);
  const read = ease(t, ready - .23, .5);
  const wallWidth = Math.min(17, size * .04);
  c.save();
  c.translate(480 + 207 * open, 267);
  c.rotate((.22 + .23 * sin(age * .39)) * (1 - open));
  const body = oval(0, 0, size / 2, size * (.442 + .076 * open));
  surface(c, body, size / 2, size * .52, pale(C.ok, .63 + .17 * open), false);
  line(c, body, mix(C.ok, C.ink, .29), wallWidth);
  line(c, oval(0, 0, size / 2 - wallWidth, size * (.442 + .076 * open) - wallWidth), blue, wallWidth * .38);
  faded(c, 1 - read, () => {
    c.scale(size / 100, size / 100);
    dnaThread(c, "M-39 6C-48-15-18-31-11-12S9-2 6-16S-8-8 14-11S36-4 30 9Q-6 5-39 6Z", 1.12, { t: age });
  });
  c.restore();
  if (read) record(c, t, p, read);
}

function record(c: Pen, t: number, p: Plan, read: number) {
  const age = t - p.test;
  const fresh = ease(t, Math.max(p.few + 1.66, p.extra), .61);
  const reveal = ease(t, p.same, .69);
  const span = p.name - p.again;
  const back = ease(t, p.again, span * .21);
  const push = ease(t, p.again + .14 * span, .26 * span);
  const found = ease(t, p.again + .36 * span, .2 * span);
  const cut = Math.max(p.safe, p.again + .56 * span);
  const stop = ease(t, cut + .09, .41);
  const exit = ease(t, cut + .36, .46);
  const x = 539, y = 333, pitch = 40;
  faded(c, read, () => {
    // Look past the older portraits to one fresh entry, then enlarge
    // the letters. No row of small type has to rush across the screen.
    faded(c, (1 - reveal) * (1 - .5 * fresh), () => {
      portrait(c, 402, 165, .84, 0);
      portrait(c, 694, 165, .84, 2);
    });
    faded(c, 1 - fresh, () => {
      for (const [i, piece] of [repeat, pieces[0], repeat, pieces[2], repeat].entries()) {
        miniature(c, 548 + (i - 2) * 146, y, 146, 48, piece);
      }
    });
    faded(c, fresh, () => {
      strip(c, x - pitch * 5, y, pitch, repeat);
      strip(c, x + pitch * 5, y, pitch, repeat);
      dnaThread(c, `M${x + pitch * 7} ${y}q79 -45 174 4`, 12, { t });
      strip(c, x, y - 73 * (1 - fresh), pitch, milk);
    });
    say(c, tr("通缉名单", "Wanted list"), x, 446, { size: 30, weight: 650, color: blue });
  });
  // First compare the isolated sequences. Then let the phage meet the
  // living cell again. Its DNA enters, but that thread comes apart.
  const reference = reveal * (1 - back);
  faded(c, reference, () => {
    phage(c, 85, 142, 149, -PI / 2, milk, age, .28);
    say(c, tr("病毒的 DNA", "Viral DNA"), x, 48, { size: 25, weight: 650, color: red });
    incoming(c, age, x, 142, pitch, milk, 129);
    strip(c, x, 142, pitch, milk);
    compare(c, x, 142, y, pitch, milk, ease(t, p.same + .28, .92));
  });
  if (!back) return;
  const wall = 153, at = 188;
  faded(c, back * (1 - exit), () => {
    phage(c, wall - 60 - 138 * (1 - back) - 80 * exit, at - 85 * exit,
      131, -PI / 2 - exit * .41, milk, age, push);
    const center = lerp(wall - 120, x, push);
    c.save();
    c.beginPath(); c.rect(wall, 0, 810, 540); c.clip();
    for (const side of [-1, 1]) {
      const end = center + side * (120 + 63 * stop);
      const v = at + side * 30 * stop;
      const half = { ...milk, seq: side < 0 ? milk.seq.slice(0, 3) : milk.seq.slice(3) };
      strip(c, end - side * 60, v, pitch, half);
      const to = side < 0 ? wall : end + 188;
      dnaThread(c, `M${end} ${v}Q${(end + to) / 2} ${v + 27 * sin(age)} ${to} ${v}`, 11, { t: age, ink: red });
    }
    c.restore();
    faded(c, 1 - stop, () => compare(c, x, at, y, pitch, milk, found));
    faded(c, found, () => cutter(c, x, at - 93 - 32 * stop, 259, { bite: during(t, cut - .16, cut + .41, .22) }));
  });
  ring(c, x, y, 133, 56, found, blue);
}

function finish(c: Pen, t: number, p: Plan) {
  const lift = ease(t, p.name + .29, p.heard - p.name + .6);
  c.drawImage(ground(), 0, 0, 960, 540);
  serving(c, lift);
  const x = 232, y = 235 - 66 * lift, step = 72;
  for (const [i, piece] of [repeat, milk, repeat, pieces[0], repeat].entries()) {
    miniature(c, x + (i - 2) * step, y, step, 44, piece);
  }
  say(c, tr("通缉名单", "Wanted list"), x, y + 65, { size: 30, weight: 640, color: blue });
  say(c, "CRISPR", x, 331, { size: 67, weight: 730, color: red, alpha: ease(t, p.crispr, .45) });
}

export function yoghurt(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const test = ease(t, p.test, .64);
  const zoom = ease(t, p.few + .62, .79);
  const bowl = ease(t, p.name + .25, .76);
  const living = ease(t, lerp(p.safe, p.name, .56), p.name - lerp(p.safe, p.name, .56) + .25);
  if (test < 1) culture(c, t, p);
  if (zoom < 1) faded(c, test, () => dish(c, t, p));
  if (bowl < 1) {
    faded(c, zoom, () => c.drawImage(ground("water"), 0, 0, 960, 540));
    faded(c, test * (1 - living), () => survivor(c, t, p));
    faded(c, living, () => {
      coccus(c, t, 480, 263 + 5 * sin(t * 3), .07, 386 + 42 * (1 - living));
      for (const [i, piece] of [repeat, milk, repeat, pieces[0], repeat].entries()) {
        miniature(c, 480 + (i - 2) * 52, 314 + 5 * sin(t * 3), 52, 33, piece);
      }
    });
  }
  faded(c, bowl, () => finish(c, t, p));
}
