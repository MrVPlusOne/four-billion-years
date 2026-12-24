// Nine finds, eleven people. Then the other puzzle: how much of a broken
// molecule do you need, if you can look in many copies of it?
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { atp, dna, dnaThread } from "../molecules";
import { wood } from "./grave-wood";
import { sea } from "./grave-title";

function plan(m: Moments) {
  const g = (zh: string, en: string) => m("grave", zh, en);
  return {
    found: g("找到他们", "find them"), soil: g("骨头在土里", "And after"), years: g("七十多年", "seventy years"),
    dna: g("里面的 DNA", "the DNA in those bones"), broken: g("早就碎了", "was in pieces"),
    because: g("因为线粒体的 DNA", "Because a cell"), cell: g("一个细胞里", "a cell"),
    two: g("两份", "two copies"), hundreds: g("几百份", "hundreds"), thousands: g("几千份", "thousands"),
    shatter: g("就算每一份都碎了", "Even if every copy"), stretch: g("要找的那一小段", "the short stretch"),
    some: g("总还有几份", "is still whole"), whole: g("是完整的", "in some of them"),
    you: m("why"), down: m("why", "也是一路传下来的", "came down to you"),
    mothers: m("why", "妈妈的妈妈的妈妈", "from your mother's"), up: m("why", "一直往上", "all the way up"),
    pause: m("why", "可是，等一下", "But wait a minute"),
    power: m("why", "一个发电的小零件", "a little power plant"),
    own: m("why", "自己的 DNA", "DNA of its own"), title: m("title"),
  };
}
type Plan = ReturnType<typeof plan>;

const brown = mix(C.ink, C.proton, .37), blue = mix(C.membrane, C.ink, .3);
const { PI, cos, sin } = Math;
const turn = 2 * PI;
// Use the opening letters of the human mitochondrial reference sequence
// for the illustration, not a sequence assigned to any of the individuals.
const seq = "GATCACAGGTCTATCACCCTATTAACCACTCACG";

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const enter = Math.max(p.soil, p.found + 2);
  const earth = ease(t, enter, Math.max(.93, p.years + .62 - enter)), cell = ease(t, p.because, .77);
  const here = ease(t, p.you, .83), title = ease(t, p.title, .64);
  if (earth < 1) {
    const close = ease(t, p.soil, Math.max(1.75, p.years - p.soil + .8));
    camera(c, 480 + 34 * close, 270 + 22 * close, 1 + .17 * close, () => wood(c, t, m));
  }
  if (cell < 1) faded(c, earth, () => buried(c, t, p));
  if (here < 1) faded(c, cell, () => copies(c, t, p));
  if (title < 1) faded(c, here, () => inheritance(c, t, p));
  faded(c, title, () => sea(c, t, m));
}

const soil = () => cached("soil", () => plate(W, H, c => {
  const rnd = brushRandom(56);
  c.drawImage(ground("earth"), 0, 0, W, H);
  for (let i = 0; i < 121; i++) {
    const x = W * rnd(), y = H * rnd();
    const d = Math.hypot((x - 480) / 615, (y - 257) / 250);
    const ink = [C.dead, brown, C.energy, brown, C.ink][i % 5];
    bloom(c, x, y, 64 + 93 * rnd(), 29 + 62 * rnd(), ink, d > .97 ? .29 : .036, i + 45);
  }
  for (let i = 0; i < 1950; i++) {
    const y = H * rnd(), r = .45 + rnd() ** 6 * 6;
    const ink = i % 3 ? brown : C.paper;
    dot(c, W * rnd(), y, r, wash(ink, Math.abs(y - 265) * .0012));
  }
  // Hair roots and grit at the edges of a seam of pale earth.
  for (const [x, y, sign] of [[-10, -28, 1], [976, -35, -1], [870, -79, -1]]) {
    c.save(); c.translate(x, y); c.scale(sign, 1);
    fill(c, "M0 0Q34 42 95 67T158 131L146 111Q133 94 96 79T6 37Z", brown);
    for (let j = 0; j < 9; j++) {
      const u = 87 + rnd() * 52, v = u * .74;
      const path = new Path2D();
      path.moveTo(u, v);
      path.bezierCurveTo(u + 38, v + rnd() * 8, u + 21, v + rnd() * 47, u + rnd() * 71, v + 62 * rnd());
      line(c, path, wash(brown, .55), .65 + rnd() * 1.24);
    }
    c.restore();
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .52);
}));

function buried(c: Pen, t: number, p: Plan) {
  const decay = ease(t, p.broken, 1.08);
  camera(c, 480, 270, 1 + .073 * ease(t, p.soil, 5.7), () => c.drawImage(soil(), 0, 0, W, H));
  const strand = ease(t, p.dna, .87);
  say(c, tr("七十多年", "70+ years"), 480, 197 - strand * 109,
    { size: 58 - 18 * strand, weight: 690, alpha: ease(t, p.years), color: brown });
  // The same twist on both sides of every cut, until the pieces drift apart.
  const pitch = 31, clock = t - p.dna;
  let first = 0;
  faded(c, ease(t, p.dna, .42), () => {
    for (const [n, dx, dy, a] of [[5, -62, 22, .48], [4, -25, -64, -.64], [5, -26, 81, -.56],
      [4, -28, -65, .39], [5, 8, 83, .4], [4, 34, -48, -.59], [3, 13, 109, -.74], [4, 52, 15, .56]]) {
      const x = 480 + (first + n / 2 - seq.length / 2) * pitch;
      const k = ease(t, p.broken + .25 * sin(first) ** 2, 1.03);
      c.save();
      c.translate(x + k * dx, 262 + k * dy + decay * 4 * sin(first + clock));
      c.rotate(a * k + decay * .07 * sin(1.7 * clock + x));
      // The short pieces settle with their letters facing us.
      const twist = 1 - .63 * k;
      const phase = (first + n / 2) * turn / 10.5 + .47 * clock;
      const face = Math.round(((first + n / 2) * turn / 10.5 + .47 * (p.broken - p.dna)) / PI) * PI;
      dna(c, [[-pitch * n / 2, 0], [pitch * n / 2, 0]], {
        seq: seq.slice(first, first + n), twist,
        t: lerp(phase, face, k) / (.78 * twist),
      });
      c.restore();
      first += n;
    }
  });
}

// Open a cell for the comparison. Keep one particular mitochondrion in
// view when the same cutaway comes back for the viewer's own maternal line.
function section(c: Pen, x: number, y: number, size: number, t: number, peel: number, focus: "left" | "right") {
  animalCell(c, x, y, size, { cut: 0, t });
  faded(c, 1 - peel, () => {
    nucleus(c, x, y, .38 * size, { t });
    for (let i = 0; i < 14; i++) {
      if (i === (focus === "left" ? 0 : 7)) continue;
      const a = turn * i / 14 + .023 * sin(i + t * .54);
      const r = size * (.331 + .018 * sin(i * 7));
      mitochondrion(c, x - r * cos(a), y + r * sin(a), size * (.134 + .012 * sin(i * 4)), {
        t: t + i, angle: .68 - a + .54 * sin(i * 41 + t * .39),
      });
    }
  });
}

function copies(c: Pen, t: number, p: Plan) {
  const push = ease(t, p.cell, Math.max(1.65, p.two - p.cell));
  const pair = ease(t, p.two, .52), many = ease(t, p.hundreds, .54);
  const smash = ease(t, p.shatter, .93);
  const closer = Math.max(p.shatter + .86, p.thousands + 1.91);
  // Keep the same three rings under the lens throughout the move. A
  // constant ratio of scales avoids a fast sweep over the repeated rings.
  const u = clamp((t - closer) / Math.max(2.25, p.some - closer));
  const move = u * u * (3 - 2 * u), zoom = 10.3 ** move, mid = 675 - 195 * (1 - move) / zoom;
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, .51 * smash, () => c.drawImage(soil(), 0, 0, W, H));
  camera(c, mid, lerp(270, 241, move), zoom, () => {
    const x = lerp(480, 229, push), size = lerp(483, 914, push);
    faded(c, 1 - pair, () => section(c, x, 262, size, t, pair, "right"));
    mitochondrion(c, lerp(x + .331 * size, 675, pair), 262, lerp(size * .158, 365, pair),
      { t, angle: -.33, alpha: 1 - many });
    if (mid - 480 / zoom < x + .2 * size) faded(c, pair, () => {
      nucleus(c, x, 262, size * .38, { t });
      fill(c, oval(x, 262, 144), mix(C.machine, C.water, .87));
      for (const side of [-1, 1]) nuclearStrand(c, x, 262 + 53 * side, t, side, smash);
    });
    faded(c, many, () => field(c, t, p, move, zoom, mid));
  });

  faded(c, pair * (1 - ease(t, closer - .07, .42)), () => {
    say(c, tr("细胞核 DNA", "Nuclear DNA"), 229, 53, { size: 24, weight: 620 });
    say(c, tr("2 份", "2 copies"), 229, 455, { size: 35, weight: 700 });
    say(c, tr("线粒体 DNA", "Mitochondrial DNA"), 675, 53, { size: 24, weight: 620 });
    const k = ease(t, p.thousands, .42);
    const first = tr("几百", "Hundreds"), rest = tr("、几千份", " or thousands");
    const style = { size: 32, weight: 700, color: brown, align: "left" } as const;
    const measure = (word: string) => say(c, word, 0, 0, { ...style, alpha: 0 });
    const left = 675 - (measure(first) + k * measure(rest)) / 2;
    const span = say(c, first, left, 455, { ...style, alpha: many });
    say(c, rest, left + span, 455, { ...style, alpha: k });
  });
}

function nuclearStrand(c: Pen, x: number, y: number, t: number, side: number, k: number) {
  const path = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = 4.65 * i + side;
    for (let j = 0; j <= 12; j++) {
      const u = (i + (j / 12) * (1 - .48 * k)) / 10;
      const px = x + 219 * (u - .5) - 5 * sin(22 * u) + k * 3 * sin(a);
      const py = y + side * (23 * sin(u * 13 + .31 * sin(t)) + 12 * sin(u * 23 + side) + k * (17 * cos(a) + .64 * j * sin(a)));
      if (!j) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
  }
  dnaThread(c, path, 8.5, { t, alpha: 1 - k * .42 });
}

// Make the upper arc the same short stretch in every copy. The cuts
// elsewhere always open the ring. Only a few escape a cut in that arc.
const fieldOfRings = (() => {
  const rnd = brushRandom(148);
  const rings = [];
  for (let row = -7; row <= 7; row++) for (let col = -10; col <= 10; col++) {
    if ((col / 10) ** 2 + (row / 7.06) ** 2 > 1) continue;
    const x = 675 + 23.5 * col + 8 * sin(row * 2.61) + 3 * (rnd() - .5);
    const y = 256 + 22 * row + 2 * sin(col * 1.31) + 2 * (rnd() - .5);
    const whole = (row === 0 && Math.abs(col) === 1) || (row === -1 && col === 0);
    rings.push({ x, y, whole, r: 7.46 + 1.36 * rnd(), phase: rnd() * turn, cut: rnd() - .5 });
  }
  return rings;
})();

function field(c: Pen, t: number, p: Plan, move: number, zoom: number, mid: number) {
  const search = ease(t, p.stretch, .67), found = ease(t, p.some, .6);
  const read = ease(t, p.some, Math.min(1.14, p.whole - p.some + .21));
  const arc = 1.17;
  for (const { x, y, r, whole, phase, cut } of fieldOfRings) {
    if (Math.abs(x - mid) > 480 / zoom + 17 || Math.abs(y - lerp(270, 241, move)) > 270 / zoom + 17) continue;
    const k = ease(t, p.shatter + .24 * cos(phase) ** 2, .89);
    const angle = .29 * sin(phase + t * .39);
    c.save();
    c.translate(x + .42 * cos(t + phase), y + .42 * sin(phase + t * .8));
    c.rotate(angle * (whole ? 1 - read : 1));
    const pigment = new Path2D(), target = new Path2D();
    function piece(a: number, b: number, match = false) {
      const d = .5 * (a + b);
      const u = k * 1.35 * sin(d), v = -k * 1.34 * cos(d);
      const gap = k * .21;
      const path = new Path2D();
      path.ellipse(u, v, r, r * .96, 0, a + gap - PI / 2, b - gap - PI / 2);
      if (!match || !whole || !read) pigment.addPath(path);
      if (match) target.addPath(path);
    }
    if (whole) piece(-arc, arc, true);
    else {
      piece(-arc, cut * .64, true);
      piece(cut * .64, arc, true);
    }
    const a = 2.42 + cut * .65, b = 3.85 + .33 * sin(phase);
    piece(arc, a);
    piece(a, b);
    piece(b, turn - arc);
    const appear = ease(t, p.hundreds + Math.hypot(x - 675, y - 255) * .0019 + .17 * sin(phase), .52);
    const show = 1 - .43 * search - (whole ? 0 : .4 * found);
    line(c, pigment, wash(C.inkSoft, appear * show), 1.75 - .45 * move);
    if (search) {
      const intensity = whole ? search * (1 - read) : search * (1 - .82 * found);
      line(c, target, wash(C.membrane, intensity), 2.45);
      if (whole && read) {
        // The three arcs open out to show the same run of paired letters.
        dna(c, u => {
          const a = (u - .5) * 1.92;
          return [lerp(r * sin(a), (u - .5) * 18, read), lerp(-1.34 - r * .96 * cos(a), -7.8, read)];
        }, { seq: seq.slice(13, 19), mark: () => ({ highlight: 1 }), alpha: read });
      }
    }
    c.restore();
  }
}

function inheritance(c: Pen, t: number, p: Plan) {
  const push = ease(t, p.pause, Math.max(1.86, p.power - p.pause + .48));
  const at = t - p.you, size = 446, x = 490 + 130 * ease(t, p.down - .5, 1.71), y = 236;
  const u = x - .331 * size, v = y + 2.6 * sin(at * .7);
  c.drawImage(ground("deep"), 0, 0, W, H);
  faded(c, 1 - push, () => c.drawImage(ground(), 0, 0, W, H));
  const w = lerp(size * .177, 754, push), a = lerp(-.61, -.18, push);
  const cx = lerp(u, 478, push), cy = lerp(v, 269, push);
  faded(c, 1 - ease(push, .006, .35), () => {
    // Keep the surrounding cell centred on the chosen organelle as we approach.
    c.translate(cx, cy);
    const scale = w / (size * .177);
    c.scale(scale, scale);
    section(c, x - u, y - v, size, t, 0, "left");
  });
  faded(c, 1 - ease(t, p.pause, .53), () => {
    const wire = "M280 -5V215Q280 236 303 236H467";
    const k = ease(t, p.down, 1.53);
    const gold = mix(C.energy, C.ink, .34);
    drawn(c, wire, 423, k, gold, 6);
    drawn(c, wire, 423, k, C.energy, 3.5);
    const names = [tr("妈妈", "Mother"), tr("外婆", "Grandmother"), tr("外婆的妈妈", "Great-grandmother")];
    for (let i = 0; i < 3; i++) {
      const h = 229 - 82 * i;
      const label = ease(t, lerp(p.mothers, p.up, i / 3), .41);
      faded(c, ease(k, .05 + .21 * (2 - i), .16), () => {
        dot(c, 280, h, 18, gold);
        dot(c, 280, h, 16.3, mix(C.energy, C.paper, .27));
        line(c, oval(280, h, 10, 5.2, -.52), C.inkSoft, 2.2);
      });
      say(c, names[i], 247, h, { size: 20, weight: 620, align: "right", alpha: label, halo: false });
    }
    say(c, tr("你", "You"), x, 456, { size: 29, weight: 680 });
  });
  const energy = ease(t, p.power, .96), read = ease(t, p.own, .52);
  faded(c, ease(t, p.power, .44) * (1 - .29 * read), () => {
    atp(c, 686 + 73 * energy, 361 + 82 * energy, 22);
  });
  mitochondrion(c, cx, cy, w, { t: at, angle: a });
  faded(c, read, () => {
    const dy = w * .0068 * (-3.5 + 1.2 * sin(at));
    const rx = cx - w * .3344 * cos(a) - dy * sin(a), ry = cy - w * .3344 * sin(a) + dy * cos(a);
    drawn(c, `M${rx - 21} ${ry - 33}L146 172H93`, 211, read, blue, 2.6);
    dot(c, rx - 21, ry - 33, 5, blue);
    say(c, "DNA", 119, 142, { size: 34, weight: 720, color: blue });
  });
}
