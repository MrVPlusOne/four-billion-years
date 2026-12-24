// The same distance along the egg, the hillside and the two mounted embryos.
import { tr } from "../../i18n";
import { CELLS } from "../../sims/flag-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import { nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { protein, slip } from "../molecules";
import { LENGTH, dye, egg, embryo, folds, head, interior, section, specimen } from "./slope-art";

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("slope", zh, en);
  const r = (zh: string, en: string) => m("shift", zh, en);
  return {
    start: m("slope"), egg: s("这是一颗果蝇的卵", "This is a fruit fly's egg"),
    length: s("半毫米长", "half a millimeter"), front: s("妈妈在卵的这一头", "At this end"),
    recipe: s("留下了一份配方", "left the recipe"), protein: s("一种蛋白质", "a protein"),
    made: s("蛋白质在这里造出来", "The protein is made"), spread: s("往另一头散过去", "spreads toward"),
    thin: s("越远越稀", "gets thinner"), hill: s("卵里有了一道", "an invisible slope"),
    nuclei: s("卵里那么多个细胞核", "There are many nuclei"), read: s("只要看看", "Each one only"),
    far: s("就大致知道", "and it knows roughly"), cutoff: s("比这条线浓的", "Anywhere above"),
    head: s("去做头", "becomes the head"), ask: m("double", "要是妈妈放的", "What if the mother"),
    twice: m("double", "多了一倍", "twice as much"), shift: m("shift"),
    year: r("一九八八年", "In nineteen eighty-eight"), more: r("放得多", "When there's more"),
    further: r("浓的地方", "the protein stays strong"), above: r("过线的也就更多", "more of the egg"),
    nobody: r("谁也不知道", "Nobody in there"), check: r("大家都是先看", "They start by checking"),
    real: r("真的卵里", "In a real egg"), adjust: r("还有别的信号", "other signals"),
    shorter: r("所以头没有", "so the head didn't"), direction: r("可方向", "But it went"),
  };
}
type Plan = ReturnType<typeof plan>;

const left = (960 - LENGTH) / 2, centre = 193, base = 469, rise = 112;
const mount = { x: 171, y: 363, scale: .84 };
const blue = mix(dye, C.ink, .36), red = mix(C.selfish, C.ink, .23);

// The exponential and high cutoff of sims/flag.ts, drawn on a linear
// scale. The threshold stays put even as the second dose diffuses in.
const lambda = .25, original = 1 / 3, cutoff = Math.exp(-original / lambda);
const level = base - rise * cutoff;
const extra = (u: number, t: number, p: Plan) => ease(t, p.shift + u * 1.3, .88);
const high = (u: number, t: number, p: Plan) => Math.exp(-u / lambda) * (1 + extra(u, t, p));
const height = (u: number, t: number, p: Plan) => base - rise * high(u, t, p);

function boundary(t: number, p: Plan) {
  let a = original, b = original + lambda * Math.log(2);
  for (let i = 0; i < 16; i++) {
    const u = (a + b) / 2;
    if (high(u, t, p) > cutoff) a = u;
    else b = u;
  }
  return a;
}

function recipe(c: Pen, t: number, p: Plan) {
  const two = ease(t, p.twice, .68);
  const one = (y: number) => {
    const strand = (u: number): [number, number] => [39 + 85 * u, y - 4 * Math.sin(6 * u + .65 * t)];
    const strip = new Path2D();
    for (let i = 0; i <= 24; i++) strip.lineTo(...strand(i / 24));
    line(c, strip, wash(C.paper, .82), 13);
    slip(c, strand, { seq: "AUGGCUUAUGGAUACGCU", t });
  };
  faded(c, ease(t, p.recipe), () => {
    one(-12 * two);
    faded(c, two, () => one(13 + (1 - two) * 28));
  });
  // Show a few products at molecular scale before they become flecks.
  const out = ease(t, p.spread, 1.2);
  for (const [i, [dx, dy]] of [[87, -24], [51, 36], [26, -47]].entries()) {
    const a = i ? lerp(p.made, p.spread, (i - 1) * .43) : p.protein;
    const k = ease(t, a, .84);
    const x = 87 + k * dx + 68 * out + 2 * Math.sin(t * 2 + i);
    const y = k * dy + 2 * Math.sin(t * 2.4 + i);
    protein(c, x, y, (21 + 18 * k) * (1 - .82 * out), { t, alpha: during(t, a, p.spread + 1.2, .43) });
  }
}

// Sample concentration per area, including the narrowing at both poles.
const dots = (seed: number) => {
  const rand = brushRandom(seed);
  return Array.from({ length: 560 }, () => {
    let u, y;
    do {
      u = -lambda * Math.log(1 - rand() * (1 - Math.exp(-1 / lambda)));
      y = rand() * 270 - 135;
    } while (y < section(u, -.93) || y > section(u, .93));
    return { u, y, a: rand() * 60, r: 1.35 + rand() * 2, delay: rand() };
  });
};
const clouds = [dots(22), dots(9)];

function spread(c: Pen, t: number, p: Plan) {
  const k = clamp((t - p.spread) / (p.hill - p.spread)), born = ease(t, p.spread - .6, 1);
  if (!born) return;
  c.save();
  c.clip(interior);
  const washout = c.createLinearGradient(0, 0, LENGTH, 0);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, density = high(u, t, p) * (1 - ease(u, k, .13));
    washout.addColorStop(u, wash(dye, .48 * density * born));
  }
  c.fillStyle = washout;
  c.fillRect(0, -140, LENGTH, 280);
  for (const [j, cloud] of clouds.entries()) {
    if (j && t <= p.shift) break;
    for (const { u, y, a, r, delay } of cloud) {
      const start = p.spread - .66 + delay * .94 + (p.hill - p.spread - .95) * u;
      const f = j ? extra(u, t, p) : ease(t, start, 1.09);
      if (!f) continue;
      const phase = t * (1.1 + .17 * r) + a;
      // Only the last part of a long journey resolves into individual
      // specks. The front advances faster than the local jostling.
      const dx = clamp(u * LENGTH - 91 - 32 * Math.sin(a), -76, (j ? 45 : 105) * (.5 + delay));
      const x = u * LENGTH - dx * (1 - f) + 6 * Math.sin(phase) + 2 * Math.cos(2.7 * phase);
      const v = y + 23 * Math.cos(2.3 * a) * (1 - f) + 6 * Math.cos(1.2 * phase) + 2 * Math.sin(phase * 2.1);
      dot(c, x, v, r, wash(r < 2.5 ? dye : blue, f * .85));
    }
  }
  c.restore();
}

const point = (i: number) => {
  const u = (i + .5) / CELLS;
  return { u, x: u * LENGTH, y: section(u, 1) - 28, top: section(u, -1) + 21 };
};
function readers(c: Pen, t: number, p: Plan, edge: number) {
  const on = ease(t, p.head, .57);
  faded(c, on, () => {
    c.clip(egg);
    c.fillStyle = wash(head, .18);
    c.fillRect(0, -140, edge, 280);
    line(c, `M${edge} -130V140`, C.paper, 5);
    line(c, `M${edge} -130V140`, red, 2.8);
  });
  faded(c, ease(t, p.nuclei, .72), () => {
    for (let i = 0; i < CELLS; i++) {
      const { x, y, top } = point(i);
      const inHead = on * ease(edge, x - 8, 16);
      for (const side of [-1, 1]) {
        const cy = side > 0 ? y : top;
        const size = (side > 0 ? 22 : 15) * (i === 0 || i === CELLS - 1 ? .8 : 1);
        const tint = mix(blue, head, inHead);
        dot(c, x, cy, size * .59, wash(C.paper, .8));
        nucleus(c, x, cy, size, { t: t + i });
        const spot = oval(x, cy, size * .49);
        fill(c, spot, wash(tint, .05 + .82 * inHead));
        line(c, spot, mix(blue, red, inHead), 1.3 + 1.6 * inHead);
      }
    }
  });
}

function bracket(c: Pen, x: number, y: number, end: number, label: string, colour: string, size: number) {
  const middle = (x + end) / 2;
  const gap = 12 + say(c, label, middle, y, { size, color: colour, weight: 650 }) / 2;
  line(c, `M${x} ${y + 8}v-16m0 8H${middle - gap}M${middle + gap} ${y}H${end}m0 -8v16`, colour, 2);
}

function scene(c: Pen, t: number, p: Plan, edge: number) {
  const near = 1 - ease(t, p.start, p.egg - p.start + .58);
  const close = ease(t, p.front + .45, 1.56) * (1 - ease(t, p.spread, p.thin - p.spread + .65));
  const lift = ease(t, p.hill, 1.65);
  // The egg with two slips becomes the lower of the two specimens.
  const settle = ease(t, p.real, 1.67), tissue = ease(t, p.real + .23, 1.02);
  const zoom = lerp(1 + .92 * near + .62 * close, mount.scale, settle);
  const y = lerp(259 + 22 * near, centre, lift);
  c.save();
  c.translate(lerp(left - 226 * near, mount.x, settle), lerp(y, mount.y, settle));
  c.scale(zoom, zoom);
  if (tissue < 1) specimen(c, 1 - ease(t, p.front, 1.25));
  faded(c, 1 - tissue, () => {
    spread(c, t, p);
    readers(c, t, p, edge);
    recipe(c, t, p);
  });
  faded(c, tissue, () => embryo(c, 1));
  c.restore();

  faded(c, during(t, p.length, p.front + .5, .38), () =>
    bracket(c, left, 425, left + LENGTH, tr("0.5 毫米", "0.5 mm"), C.ink, 32));
  faded(c, during(t, p.recipe, p.spread + .17), () => {
    line(c, "M175 92V235", C.paper, 5);
    line(c, "M175 92V235", C.inkSoft, 1.9);
    dot(c, 175, 235, 3, C.ink);
    say(c, tr("配方", "Recipe"), 175, 66, { size: 26, weight: 600 });
  });
  faded(c, during(t, p.protein + .51, p.spread + .12), () => {
    line(c, "M438 144L382 197", blue, 2);
    say(c, tr("蛋白质", "Protein"), 450, 119, { size: 26, weight: 600, color: blue });
  });
  faded(c, during(t, p.nuclei, p.read + .72), () => {
    const { x, y } = point(14);
    line(c, `M${x + left} ${centre + y + 18}l30 56`, C.ink, 1.8);
    say(c, tr("细胞核", "Nuclei"), x + left + 37, centre + y + 74, { size: 23, weight: 600, align: "left" });
  });
  faded(c, during(t, p.head, p.real + .36), () => bracket(c, left, 46, left + edge, tr("头", "Head"), red, 29));
  faded(c, during(t, p.twice, p.shift + .26, .46), () => {
    line(c, "M111 214L91 291", C.paper, 5);
    line(c, "M111 214L91 291", C.ink, 2);
    say(c, tr("配方 ×2", "Recipe ×2"), 144, 319, { size: 30, weight: 650 });
  });
  say(c, "1988", 796, 55, { size: 38, weight: 600, alpha: during(t, p.year, p.more + .15) });
}

const hillside = () => cached("hillside", () => plate(LENGTH, 260, c => {
  const sheet = new Path2D();
  sheet.rect(0, 0, LENGTH, 260);
  fill(c, sheet, mix(dye, C.paper, .76));
  bloom(c, 20, 110, 218, 215, dye, .51, 8);
  bloom(c, 231, 134, 127, 125, C.membrane, .33, 2);
  bloom(c, 522, 249, 301, 45, dye, .31, 22);
  bloom(c, 67, 267, 251, 24, C.paper, .51, 18);
  grain(c, sheet, .6);
}));

function profile(t: number, p: Plan) {
  const path = new Path2D();
  for (let i = 0; i <= LENGTH; i += 3) path.lineTo(i, height(i / LENGTH, t, p));
  return path;
}

function reading(c: Pen, t: number, p: Plan, i: number, at: number, until: number) {
  const { x, y, u } = point(i), v = height(u, t, p);
  const ink = t < p.cutoff ? blue : v < level ? red : C.ink;
  faded(c, during(t, at, until, .43), () => {
    const k = ease(t, at + .17, .54);
    line(c, oval(x, centre + y, 17), C.paper, 7);
    line(c, oval(x, centre + y, 17), ink, 3.7);
    c.setLineDash([5, 5]);
    line(c, `M${x} ${y + centre + 18}V${lerp(y + centre + 18, v, k)}`, ink, 2.4);
    c.setLineDash([]);
    faded(c, k, () => {
      line(c, `M${x} ${base}V${v}`, ink, 4);
      dot(c, x, v, 9, C.paper);
      dot(c, x, v, 6.4, ink);
    });
  });
}

function chart(c: Pen, t: number, p: Plan, edge: number) {
  const show = ease(t, p.hill + .2, 1.51), cross = ease(t, p.cutoff, .82);
  if (!show) return;
  c.save();
  c.translate(left, 0);
  const curve = profile(t, p), area = new Path2D(curve);
  area.lineTo(LENGTH, base);
  area.lineTo(0, base);
  faded(c, show, () => {
    line(c, `M0 ${base}H${LENGTH}`, C.inkSoft, 1.4);
    c.save();
    c.clip(area);
    c.drawImage(hillside(), 0, base - 260, LENGTH, 260);
    c.fillStyle = wash(head, cross * .61);
    c.fillRect(0, 0, edge, level);
    c.restore();
    line(c, curve, blue, 3.5);
  });
  for (const [j, i] of [3, 8, 14].entries())
    reading(c, t, p, i, p.read + .33 * j, i === 8 ? p.cutoff : p.far + 1.64);
  faded(c, during(t, p.far, p.cutoff), () => {
    const { x: distance, y, top } = point(8);
    const x = distance * ease(t, p.far, .84);
    faded(c, ease(t, p.far + .57, .51), () => {
      const guide = `M${distance} 46V${centre + top - 11}M${distance} ${centre + top + 11}V${centre + y - 18}`;
      c.setLineDash([5, 6]);
      line(c, guide, C.paper, 4);
      line(c, guide, blue, 2);
      c.setLineDash([]);
    });
    line(c, `M0 53v-14m0 7H${x}m0-7v14`, blue, 2.3);
    dot(c, x, 46, 5, blue);
  });
  const ref = original * LENGTH;
  faded(c, during(t, p.shift, p.check, .51), () => {
    c.setLineDash([6, 6]);
    line(c, profile(p.shift, p), wash(C.ink, .75), 1.8);
    line(c, `M${ref} 64V${level}`, C.ink, 2.3);
    c.setLineDash([]);
    faded(c, ease(edge - ref, 34, 32), () => arrow(c, ref + 8, 345, edge - 8, 345, red, 4.3));
  });
  drawn(c, `M0 ${level}H${LENGTH}`, LENGTH, cross, red, 2.7);
  faded(c, ease(t, p.cutoff + .35, .46), () => {
    c.setLineDash([6, 6]);
    line(c, `M${edge} ${level}V${section(edge / LENGTH, 1) + centre}`, red, 2.5);
    c.setLineDash([]);
    dot(c, edge, level, 10, C.paper);
    dot(c, edge, level, 6.9, red);
  });
  faded(c, during(t, p.more, p.above + .64, .48), () => {
    const x = edge * ease(t, p.further, p.above - p.further);
    dot(c, x, height(x / LENGTH, t, p), 11, C.paper);
    dot(c, x, height(x / LENGTH, t, p), 7.6, red);
  });
  faded(c, during(t, p.above, p.nobody + .12), () => {
    for (let i = 8; i < 12; i++) {
      const { x, y } = point(i);
      line(c, oval(x, centre + y, 16), red, 2.7);
    }
  });
  reading(c, t, p, 9, p.check, p.real);
  reading(c, t, p, 17, p.check + .56, p.real);
  c.restore();
}

function specimens(c: Pen, t: number, p: Plan, edge: number) {
  const { x, scale } = mount;
  const [a, b] = folds.map(u => x + u * LENGTH * scale);
  const estimate = x + edge * scale;
  const detail = during(t, p.shorter, p.direction + .48, .46);
  faded(c, (1 - detail) * ease(t, Math.max(p.adjust, p.real + 1.13), .87), () => {
    c.save();
    c.translate(x, 137);
    c.scale(scale, scale);
    embryo(c, 0);
    c.restore();
    for (const [tip, y, label] of [[a, 137, "×1"], [b, mount.y, "×2"]] as const) {
      say(c, label, 99, y, { size: 36, weight: 650 });
      arrow(c, tip - 45, y - 88, tip - 6, y - 40, C.paper, 7);
      arrow(c, tip - 45, y - 88, tip - 6, y - 40, red, 3.5);
    }
  });
  // Enlarge the same patch of the lower specimen, at the same scale
  // in both directions. The solid mark follows the centre of the fold.
  faded(c, detail, () => {
    const mid = (b + estimate) / 2, zoom = 5.7;
    const actual = 480 + zoom * (b - mid), predicted = 480 + zoom * (estimate - mid);
    const window = new Path2D();
    window.rect(234, 98, 492, 134);
    c.save();
    c.clip(window);
    c.translate(480 + (x - mid) * zoom, 165);
    c.scale(zoom * scale, zoom * scale);
    embryo(c, 1);
    c.restore();
    line(c, window, C.ink, 1.8);
    c.save();
    c.setLineDash([4, 5]);
    line(c, `M234 232L${mid - 246 / zoom} 336M726 232L${mid + 246 / zoom} 336`, C.inkSoft, 1.5);
    c.restore();
    for (const [pos, colour, label] of [[actual, red, tr("实际的沟", "Actual fold")],
      [predicted, C.ink, tr("算出来的", "Predicted")]] as const) {
      const side = pos < 480 ? -1 : 1;
      const mark = `M${pos} 79V232`;
      line(c, mark, C.paper, 8);
      c.save();
      if (side > 0) c.setLineDash([8, 5]);
      line(c, mark, colour, 4);
      c.restore();
      say(c, label, pos + 35 * side, 59, { size: 26, weight: 640, color: colour });
    }
    const frame = new Path2D();
    frame.rect(mid - 246 / zoom, 336, 492 / zoom, 134 / zoom);
    line(c, frame, C.paper, 6);
    line(c, frame, C.ink, 2);
    say(c, "×2", 99, mount.y, { size: 36, weight: 650 });
  });
  faded(c, ease(t, p.direction, .61), () => {
    c.setLineDash([6, 6]);
    line(c, `M${a} 147V437`, C.paper, 5);
    line(c, `M${a} 147V437`, C.ink, 2.8);
    c.setLineDash([]);
    arrow(c, a + 5, 367, b - 11, 367, C.paper, 8);
    arrow(c, a + 5, 367, b - 11, 367, red, 4);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), edge = LENGTH * boundary(t, p);
  c.drawImage(ground(), 0, 0, 960, 540);
  // The stage slides the world left with the question. Keep the source
  // in place and let just the tail pass behind the choices.
  const room = ease(t, p.ask, .7) * (1 - ease(t, p.shift - .1, .6));
  c.translate(212 * room, 0);
  scene(c, t, p, edge);
  faded(c, 1 - ease(t, p.real - .2, .61), () => chart(c, t, p, edge));
  if (t >= p.real) specimens(c, t, p, edge);
}
