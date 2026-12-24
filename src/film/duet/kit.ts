// Follow a dividing bubble and then see what has to be supplied from outside.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { flask, petriDish, pipette, testTube } from "../cells";
import { edge, oval, pale, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { ribosome, slip } from "../molecules";

const { PI, sin, cos } = Math;
const glide = (k: number) => .5 - .5 * cos(PI * clamp(k));
const amber = pale(C.energy, .56), blue = mix(C.machine, C.ink, .52);
const inks = [C.energy, C.reporterA, mix(C.selfish, C.machine, .29)];

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("cellkit", zh, en);
  return {
    start: m("cellkit"), try: at("有人正在试", "People are trying"),
    year: at("二〇二六年", "In twenty twenty-six"), team: at("有个团队说", "one team said"),
    mix: at("一样一样", "a set of ingredients"), sac: at("装进小泡里", "into tiny bubbles"),
    grow: at("小泡会长大", "and the bubbles grew"), split: at("会分裂", "and divided"),
    review: at("还没有经过", "haven't reviewed"),
    list: at("再看看进货单", "And take a look"), reader: at("那台读说明书的机器", "The machine that reads"),
    bring: at("还得从外面", "still has to be brought"), own: at("它自己", "The bubbles can't"),
  };
}
type Plan = ReturnType<typeof plan>;

function lab() {
  return cached("lab", () => plate(960, 540, c => {
    c.drawImage(ground("night"), 0, 0, 960, 540);
    const rand = brushRandom(418), pane = new Path2D("M0 0H680V274H0Z");
    c.save(); c.clip(pane);
    fill(c, pane, mix(blue, C.membrane, .19));
    bloom(c, 320, 228, 480, 123, C.reporterA, .48, 27);
    bloom(c, 109, 193, 373, 78, C.water, .38, 40);
    for (let i = 0; i < 80; i++) dot(c, 677 * rand(), 146 * rand(), .3 + rand(), wash(C.water, .55));
    fill(c, "M139 51A26 26 0 1 0 167 90A30 30 0 0 1 139 51", amber);
    for (let row = 0; row < 2; row++) {
      for (let x = -20; x < 680;) {
        const w = 28 + 66 * rand(), y = 112 + 67 * row + 79 * rand();
        c.fillStyle = mix(blue, C.ink, row ? .61 : .13);
        c.fillRect(x, y, w, 280 - y);
        c.fillRect(x + .28 * w, y - 8, .43 * w, 9);
        for (let a = x + 8; a < x + w - 6; a += 12) for (let b = y + 10; b < 270; b += 15) {
          if (rand() < (a > 288 && a < 665 ? .92 : .67)) continue;
          c.fillStyle = wash(rand() < .43 ? amber : C.water, rand() * .67 + .08);
          c.fillRect(a, b, 5, 7);
        }
        x += w;
      }
    }
    grain(c, pane, .28);
    c.restore();
    line(c, "M0 274H680V0M257 0V274M0 121H680", C.ink, 15);
    line(c, "M0 283H689V0M265 0V271M0 129H680", C.machine, 2);
    const bench = new Path2D("M0 305L960 290V540H0Z");
    fill(c, bench, blue);
    c.save(); c.clip(bench);
    bloom(c, 335, 334, 421, 57, C.machine, .63, 23);
    bloom(c, 508, 388, 298, 140, C.water, .19, 64);
    bloom(c, 770, 536, 522, 110, C.ink, .68, 34);
    for (let i = 0; i < 84; i++) line(c, `M${rand() * 930} ${300 + rand() * 240}l${12 + rand() * 145} -2`, wash(C.water, .12), .8);
    fill(c, "M106 297L215 297L414 540H220ZM228 297H263L487 540H446Z", wash(C.water, .09));
    line(c, oval(480, 447, 202, 46), wash(C.water, .19), 4);
    line(c, oval(480, 455, 201, 50), wash(C.water, .08), 7);
    grain(c, bench, .23);
    c.restore();
    line(c, bench, C.ink, 3);
  }));
}

function glassware(c: Pen, t: number) {
  flask(c, 123, 275, 246, { t, level: .41, colour: inks[1] });
  flask(c, -24, 325, 294, { t, level: .32, colour: C.machine });
  for (let i = 0; i < 3; i++) testTube(c, 763 + i * 62, 286, 201, { t, colour: inks[i], level: .66 - .08 * i });
  for (const y of [237, 342, 389]) {
    const support = `M716 ${y}h217v13H716Z`;
    fill(c, support, blue); line(c, support, C.ink, 2);
    line(c, `M718 ${y + 2}h211`, C.machine, 2.6);
  }
  line(c, "M724 241V393M923 242V395", C.ink, 8);
  line(c, "M726 241V393M925 242V395", C.machine, 1.8);
}

// The same three swatches are on the order sheet.
function drop(c: Pen, x: number, y: number, r: number, ink: string, pull: number) {
  if (r < .2) return;
  c.save();
  c.translate(x, y); c.scale(r / 20, r / 20);
  const peak = -20 - 13 * pull, tip = 14 * (1 - pull);
  const shape = new Path2D(`M0 ${peak}C${tip} -20 20 -8 20 1C20 26 -20 26 -20 1C-20 -8 ${-tip} -20 0 ${peak}Z`);
  surface(c, shape, 21, 34, pale(ink, .15), false);
  line(c, shape, edge(ink), 1.4);
  line(c, "M-13 6Q-16 0-10-8", pale(ink, .86), 2.4);
  c.restore();
}

function ingredients(c: Pen, t: number, p: Plan) {
  const approach = ease(t, p.start, p.try - p.start + 1);
  const lower = ease(t, p.try, 1.74), close = ease(t, p.team, p.mix - p.team + .42);
  const light = ease(t, p.try, .65);
  const span = p.sac - p.mix - .1;
  camera(c, 480, 270 + 16 * approach + 49 * close, 1 + .093 * approach + .966 * close, () => {
    c.drawImage(lab(), 0, 0, 960, 540);
    faded(c, light, () => {
      c.drawImage(cached("bench light", () => plate(960, 540, q => {
        bloom(q, 482, 136, 207, 261, C.ink, .44, 92);
        q.clip(new Path2D("M0 305L960 290V540H0Z"));
        bloom(q, 492, 389, 319, 96, C.energy, .34, 29);
        bloom(q, 437, 419, 290, 80, C.paper, .38, 3);
      })), 0, 0, 960, 540);
    });
    glassware(c, t);
    petriDish(c, 480, 373, 432, { t, tilt: .98, colour: mix(C.machine, C.energy, .39 * light) });
    inks.forEach((ink, i) => {
      const x = 480 + (i - 1) * 73;
      const u = clamp((t - p.mix) / span - .309 * i);
      const fall = clamp((u - .105) / .256);
      const size = 12.5 * ease(t, p.year + i * .29, 1.37);
      const tip = 228 * lower - 8 - 91 * ease(u, .32, .24);
      pipette(c, x, tip, 332, { t, angle: (i - 1) * .076, colour: ink, level: .6 - .35 * fall });
      const release = ease(u, .095, .072);
      const y = lerp(220 + 1.5 * size, 369, fall ** 2);
      const spread = ease(u, .351, .14);
      if (fall < 1) drop(c, x, lerp(tip + 1.5 * size, y, release), size, ink, 1 - release);
      if (fall < .96) return;
      const cx = lerp(x, 480 + (i - 1) * 47, ease(t, p.sac - .19, .61));
      const spot = oval(cx, 369, 11 + spread * 25, 7 + spread * 10);
      c.save(); c.clip(spot);
      fill(c, spot, wash(ink, .84 - .42 * spread));
      bloom(c, cx - 8, 367, 23, 11, ink, .51, i + 71);
      c.restore();
      const wave = ease(u, .36, .2);
      line(c, oval(x, 369, 14 + 50 * wave, 8 + 20 * wave), wash(C.paper, .9 * (1 - wave)), 1.1);
    });
  });
}

function water() {
  return cached("night water", () => plate(960, 540, c => {
    c.drawImage(ground("night"), 0, 0, 960, 540);
    const rand = brushRandom(1227);
    for (let i = 0; i < 15; i++) bloom(c, 960 * rand(), 540 * rand(), 70 + 196 * rand(), 70 + 91 * rand(),
      i % 4 ? C.reporterA : C.machine, .058 + rand() * .1, i + 17);
    grain(c, new Path2D("M0 0H960V540H0Z"), .17);
  }));
}

// Two circular caps joined by a smaller arc curving the other way. Follow
// one side from the top of the waist, round the pole and back to the waist.
// When the neck shuts, this very same contour is the whole daughter.
function contour(r: number, pinch: number, gap: number, side: number) {
  const d = r * pinch, roll = .4 * r * (1 - pinch) ** .85;
  const a = Math.asin(d / (r + roll)), shoulder = PI / 2 + a;
  const lip = a * roll, length = lip + shoulder * r;
  return (u: number) => {
    const s = (u < .5 ? u : 1 - u) * 2 * length, sign = u < .5 ? -1 : 1;
    const waist = s < lip;
    const angle = waist ? PI / 2 + s / roll : shoulder - (s - lip) / r;
    const nx = side * cos(angle), ny = sign * sin(angle);
    const x = side * gap + (waist ? -roll * nx : side * d + r * nx);
    const y = waist ? sign * (r + roll) * cos(a) - roll * ny : r * ny;
    return { x, y, nx, ny };
  };
}

// The wash spans both lobes until they separate. After the break each
// daughter carries away its half of the painting, down to the grain.
function cytoplasm() {
  return cached("cytoplasm", () => plate(840, 420, q => {
    q.fillStyle = pale(C.reporterA, .69);
    q.fillRect(0, 0, 840, 420);
    const rand = brushRandom(542);
    for (let i = 0; i < 39; i++) {
      const ink = [C.paper, C.reporterA, C.energy, C.water, C.membrane][i % 5];
      bloom(q, 840 * rand(), 420 * rand(), 47 + 104 * rand(), 28 + 86 * rand(), ink, .09 + .19 * rand(), i + 2);
    }
    bloom(q, 380, 134, 235, 121, C.paper, .56, 44);
    bloom(q, 191, 343, 289, 110, C.reporterA, .37, 52);
    grain(q, new Path2D("M0 0H840V420H0Z"), .32);
  }));
}

function mixture(c: Pen, t: number, side: number, r: number, pinch: number, spread: number) {
  const rand = brushRandom(492 + side);
  for (let i = 0; i < 72; i++) {
    const u = rand(), ink = inks[i % 3], v = 2 * rand() - 1;
    const phase = 2 * PI * rand() + t * (.4 + .72 * rand());
    const x = side * (u * (1 + pinch) - pinch);
    const y = v * Math.sqrt(1 - x * x);
    const px = lerp((i % 3 - 1) * 92 + 58 * (u - .5), r * x, spread) + 10 * sin(phase);
    const py = lerp(19 * v, r * y, spread) + 12 * cos(phase);
    const size = 1.2 + 7.7 * rand() ** 4;
    dot(c, px, py, size, wash(edge(ink), .86));
    if (size > 3) dot(c, px, py, size - 1.1, pale(ink, .13));
  }
}

function bubbles(c: Pen, t: number, p: Plan, inspect: number) {
  const seal = glide((t - p.sac) / 1.03), grow = glide((t - p.grow) / (p.split - p.grow + .09));
  const pinch = glide((t - p.split) / 1.59), apart = glide((t - p.split - 1.59) / .83);
  const spread = ease(t, p.sac + .18, 1.2);
  // The volume of the two overlapping spheres, relative to one sphere.
  // Conserve the water through the split, up to the small rounding at the neck.
  const volume = 1 + 1.5 * pinch - .5 * pinch ** 3;
  const r = lerp((128 + 81 * grow) / Math.cbrt(volume), 181, inspect);
  const gap = apart * (54 + 4 * sin(t));
  const thick = lerp(17 + 6 * grow, 32, inspect);
  const origin = (r * pinch + gap) * inspect;
  c.save();
  c.translate(-origin, 96 * (1 - seal) + 3 * sin(t) * (1 - inspect));
  c.rotate(-.065 * grow * (1 - inspect));
  const right = contour(r, pinch, gap, 1), left = contour(r, pinch, gap, -1);
  const halves = pinch === 1 ? [[1], [-1]] : [[1, -1]];
  for (const sides of halves) faded(c, sides[0] < 0 ? 1 - ease(inspect, .11, .44) : 1, () => {
    const length = 156 * .185 * thick, end = sides.length * length;
    const way = (s: number) => {
      const u = s / length;
      return sides[0] < 0 ? left(1 - u) : u <= 1 ? right(u) : left(2 - u);
    };
    const outline = new Path2D();
    for (let i = 0; i <= 480; i++) {
      const { x, y } = way(i / 480 * end);
      outline.lineTo(x, y);
    }
    outline.closePath();
    c.save();
    c.clip(outline);
    faded(c, seal, () => {
      c.drawImage(cytoplasm(), -2 * r + sides[0] * gap, -r, 4 * r, 2 * r);
      line(c, outline, wash(C.membrane, .16), .34 * r);
      line(c, outline, wash(C.reporterA, .31), .23 * r);
      // Fine cuts in the wash follow the two outer curves as the waist narrows.
      for (const side of sides) for (let i = 0; i < 6; i++) {
        const path = new Path2D(), inset = thick * .6 + 3.2 * i;
        const arc = side > 0 ? right : left;
        for (let j = 0; j <= 48; j++) {
          const { x, y, nx, ny } = arc(.48 + .029 * i + j * (.006 - .00094 * i));
          path.lineTo(x - nx * inset, y - ny * inset);
        }
        line(c, path, wash(blue, .58 - i * .056), .86);
      }
    });
    for (const side of sides) faded(c, 1 - inspect * .87, () => {
      c.translate(side * (r * pinch + gap), 0);
      mixture(c, t, side, r - thick / 2 - 25, pinch, spread);
    });
    c.restore();
    // Each wall has thickness. While they touch, neither should be
    // painted on top of the water or the lipids belonging to the other.
    if (sides.length === 1 && gap < thick) {
      c.beginPath(); c.rect(0, -2 * r, sides[0] * 3 * r, 4 * r); c.clip();
    }
    // Leave the mouth open above the three meeting drops.
    // In the enlarged right daughter the arc begins and ends on the
    // left. Leave that side open until the pipette has withdrawn.
    const mouth = ease(t, p.bring, .57) * (1 - ease(t, p.own + .57, .57));
    const free = (1 - seal) * length + mouth * length * .123;
    membrane(c, { x0: 0, x1: end, thick, t, along: way, gaps: free ? [[0, free], [end - free, end]] : [] });
  });
  c.restore();
}

// The shopping list stays beside the demonstration while the last
// item travels from the page into the open lipid envelope.
const readerX = 334;

function list(c: Pen, reader: number, travel: number) {
  c.drawImage(cached("list", () => plate(370, 486, q => {
    const page = new Path2D("M14 22L352 15L357 461L10 470Z");
    fill(q, page, C.paper); line(q, page, C.ink, 2);
    q.clip(page);
    bloom(q, 25, 434, 106, 172, C.energy, .12, 72);
    bloom(q, 314, 3, 180, 99, C.machine, .17, 32);
    grain(q, page, .27);
    line(q, "M39 99H325M39 103H325", blue, 1.7);
    for (let j = 0; j < 12; j++) {
      const x = 38 + j * 26;
      dot(q, x, 28, 5, C.ink);
      line(q, `M${x} 27l-4 -20`, C.machine, 4);
    }
    inks.forEach((ink, i) => {
      const y = 137 + i * 63;
      drop(q, 131, y, 16, ink, .81);
      line(q, `M170 ${y}h${126 - 23 * i}`, wash(C.machine, .7), 4);
      line(q, `M39 ${y + 30}h283`, wash(blue, .34), 1.1);
    });
    for (let i = 0; i < 4; i++) {
      const y = i === 3 ? 374 : 137 + i * 63;
      line(q, `M53 ${y - 11}h22v22H53Z`, blue, 1.7);
      if (i < 3) line(q, `M56 ${y - 2}l7 9 20-26`, edge(C.ok), 4);
    }
  })), 41, 1, 370, 442);
  say(c, tr("进货单", "Shopping list"), 222, 66, { size: 33, weight: 660, halo: false });
  faded(c, reader, () => {
    say(c, tr("核糖体", "Ribosome"), 114, 393, { size: 31, weight: 630, halo: false, align: "left" });
    ribosome(c, readerX, 373, 89, { seq: "", alpha: .27 * travel });
    drawn(c, "M97 341l7 9 20-26", 46, ease(travel, .66, .34), edge(C.ok), 4);
  });
}

function shopping(c: Pen, t: number, p: Plan, inspect: number) {
  const reader = ease(t, p.reader, .45);
  const travel = clamp((t - p.bring - .39) / Math.max(1.5, p.own - p.bring - .39));
  const lift = glide(travel / .37), cross = glide((travel - .32) / .68);
  faded(c, ease(inspect, .29, .53), () => {
    c.translate(-79 * (1 - inspect), 0);
    list(c, reader, travel);
  });
  faded(c, reader, () => {
    const x = readerX + 81 * lift + 271 * cross;
    const y = 364 - 88 * lift + 21 * ease(cross, .72, .28);
    const withdraw = ease(t, Math.max(p.own, p.bring + 1.89), .77);
    const size = lerp(117, 182, lift);
    const tip = x - .47 * size + 4 - 343 * withdraw;
    faded(c, ease(t, p.bring - .04, .43) * (1 - ease(withdraw, .54, .46)), () => {
      c.save(); c.translate(tip, y - .23 * size); c.scale(1, 1.65);
      pipette(c, -135 * (1 - ease(t, p.bring, .42)), 0, 402, { t, angle: -PI / 2, colour: C.reporterA });
      c.restore();
    });
    ribosome(c, x, y, size, { seq: "", t, open: .22 * cross * (1 - withdraw) });
    faded(c, ease(t, p.own, .59), () => {
      const step = ease(t, p.own + .47, .92);
      slip(c, [[576 - 25 * step, 297], [837 - 25 * step, 297]], { seq: "AUGGCUUAU", grouped: 1, t });
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const view = ease(t, p.sac, .56);
  const inspect = ease(t, p.list, Math.min(1.66, p.reader - p.list));
  if (view < 1) ingredients(c, t, p);
  faded(c, view, () => {
    c.drawImage(water(), 0, 0, W, H);
    c.translate(480 + 210 * inspect, 247 - 8 * inspect);
    const rand = brushRandom(430);
    for (let i = 0; i < 212; i++) {
      dot(c, 1440 * (rand() - .5) + 7 * sin(t * .6 + i), 540 * (rand() - .5) + 9 * cos(t * .7 + i),
        .4 + 2.2 * rand() ** 4, wash(C.water, .09 + .37 * rand()));
    }
    bubbles(c, t, p, inspect);
  });
  if (inspect) shopping(c, t, p, inspect);
  const cited = ease(t, p.year, .37);
  faded(c, cited, () => {
    const report = ease(t, p.review - .15, .52);
    const width = 69 + 199 * report;
    line(c, `M${480 - width} 462H${480 + width}`, wash(C.ink, .84), 45);
    say(c, tr("2026 年", "2026"), 480, 462, {
      size: 30, color: C.paper, halo: false, weight: 620, alpha: 1 - ease(report, 0, .4),
    });
    say(c, tr("2026 年，预印本，未经评审", "2026 preprint, not yet reviewed"), 480, 462, {
      size: 30, color: C.paper, halo: false, weight: 620, alpha: ease(report, .4, .6),
    });
  });
}
