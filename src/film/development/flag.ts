// Wolpert's paper slips open against the same two lines, wherever they stand.
import { tr } from "../../i18n";
import { BLUE, WHITE } from "../../sims/flag-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { rim } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";

const left = 48, pitch = 96;
const xAt = (i: number) => left + pitch * (i + .5);
const colours = [C.membrane, C.card, C.selfish];
const signal = mix(C.ok, C.machine, .4);
const dark = mix(signal, C.ink, .52);

// Recover the reflecting-wall curve of flag-model at any point, including
// between cells. BLUE / WHITE = cosh(2u) / cosh(u) for a third of the row.
const ratio = BLUE / WHITE;
const u = Math.acosh((ratio + Math.sqrt(ratio ** 2 + 8)) / 4);
const level = (x: number) => WHITE * Math.cosh(3 * u * (1 - (x - left) / (9 * pitch))) / Math.cosh(u);
const bandAt = (x: number) => level(x) >= BLUE ? 0 : level(x) >= WHITE ? 1 : 2;
// Spread out the low readings, as in the lecture's log-scale plot.
const height = (v: number) => 289 - 248 * Math.log(v / 2) / Math.log(level(left) / 2);
const cutoffs = [height(BLUE), height(WHITE)];
const yAt = (x: number) => height(level(Math.min(W - left, x)));
const project = (y: number, chart: number) => lerp(224, y, chart);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("flag", zh, en);
  const stripes = [at("蓝，白", "blue, white"), at("白，红", "white, and red"), at("红。每个", "and red.")];
  const note = at("只带着同样", "carries the same");
  return {
    start: m("flag"), lines: at("不止一条线", "more than one line"),
    year: at("一九六九年", "In nineteen sixty-nine"), author: at("沃尔珀特", "Lewis Wolpert"),
    row: at("排成一排", "A row of cells"), flag: at("法国国旗", "French flag"),
    stripes, note, flagEnd: Math.max(note + .43, stripes[2] + 2.3),
    read: [at("比第一个数浓", "If it's stronger"), at("没那么浓", "If it's weaker,"), at("再稀", "If it's weaker still")],
    lower: at("可比第二个数浓", "but still above"),
    turn: [at("变蓝", "turn blue"), at("变白", "turn white"), at("就变红", "turn red")],
    unseen: at("谁也不用看见", "Nobody has to see"), whole: at("旗就出来了", "and there it is"),
    pick: at("而且", "And whichever cell"), move: at("换哪个细胞", "whichever cell"),
    place: at("站到这个位置", "stand in a spot"),
    again: at("它都会变成", "that's the color"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  c.lineCap = c.lineJoin = "round";
  const row = ease(t, p.row, 1.48);
  const fold = Math.max(p.unseen + .32, p.turn[2] + 1.96);
  const whole = ease(t, fold + .24, Math.max(.67, p.whole - fold - .24)) * (1 - ease(t, p.pick, .55));
  const exchange = during(t, p.pick, p.again + .23, .62);
  const close = ease(t, p.again + .24, 1.5);
  // In the close view retain the full height of the two-mark comparison.
  const zoom = 1 + .35 * close, chart = 1 - .35 * close;
  camera(c, 480 / zoom, 270, zoom, () => {
    const k = lerp(1.92, 1, row) - .43 * whole;
    faded(c, 1 - whole * .7, () => slope(c, t, p, k, chart));
    const name = during(t, p.author, p.row + .52, .52);
    say(c, "1969", 687, 86, { size: 48, weight: 680, alpha: during(t, p.year, p.row + .52) });
    say(c, tr("沃尔珀特", "Lewis Wolpert"), 687, 144, { size: 34, weight: 600, alpha: name });
    faded(c, during(t, p.flag, p.flagEnd), () => tricolour(c, t, p));
    if (!row) return;
    const cy = 392 + (1 - row) * 264 - whole * 55 - close * 38;
    tissue(c, t, p, lerp(cy, 270, exchange), chart, whole, 1 - ease(t, fold, .53));
  });
}

function tissue(c: Pen, t: number, p: Plan, cy: number, chart: number, whole: number, open: number) {
  // Clear the neighbours above and below before crossing the row.
  const arrive = lerp(p.place, p.again, .68);
  const u = clamp((t - p.move) / (arrive - p.move));
  const travel = .5 - .5 * Math.cos(Math.PI * clamp((u - .17) / .66));
  const lift = 178 * ease(Math.min(u, 1 - u), 0, .24);
  const note = ease(t, p.note, .62);
  const lifted = ease(t, p.pick, .38);
  const turnAgain = ease(t, p.again + .12, .6);
  for (let i = 0; i < 9; i++) {
    const direction = i === 7 ? -1 : i === 1 ? 1 : 0;
    const again = i === 7 && u > 0;
    const x = xAt(i + 6 * direction * travel), y = cy + direction * lift;
    const band = bandAt(xAt(i));
    const ink = ease(t, p.turn[band], .46);
    const colour = mix(mix(neutral, colours[band], ink), colours[bandAt(x)], turnAgain);
    const up = again ? ease(t, arrive, p.again - arrive + .24)
      : i % 3 === 1 ? ease(t, p.read[band], band === 2 ? .46 : .6) * open : 0;
    const read = again ? ease(t, p.again - .27, .49)
      : ease(t, p.read[band] + (band === 2 ? .18 : .33), band === 2 ? .41 : .56);
    const track = i === 7 ? lifted : 0;
    cell(c, x, y, i, t, colour, track, whole);
    faded(c, Math.max(open, track), () => slip(c, x, y - whole * 27, chart, note, up, read, again ? turnAgain : ink));
  }
}

function slope(c: Pen, t: number, p: Plan, k: number, chart: number) {
  const yFor = (y: number) => project(41 + (y - 41) * k, chart);
  c.save();
  c.translate(0, yFor(0));
  c.scale(1, k * chart);
  const shape = new Path2D();
  for (let x = 0; x <= W; x += 3) shape.lineTo(x, yAt(x));
  const field = cached("gradient", () => plate(W, 300, q => {
    const mass = new Path2D(shape);
    mass.lineTo(W, 300);
    mass.lineTo(0, 300);
    q.clip(mass);
    fill(q, mass, wash(signal, .22));
    bloom(q, 29, 118, 274, 164, signal, .48, 53);
    bloom(q, 354, 240, 311, 106, signal, .34, 22);
    bloom(q, 93, 277, 220, 101, C.paper, .53, 17);
    bloom(q, 650, 260, 310, 41, signal, .21, 36);
    line(q, shape, wash(signal, .25), 15);
    bloom(q, 105, 98, 236, 99, signal, .24, 41);
    bloom(q, 581, 273, 218, 96, C.paper, .4, 143);
    grain(q, mass, .32);
    q.globalCompositeOperation = "destination-out";
    for (let x = 17; x < W + 128; x += 85)
      bloom(q, x, 333, 147, 54, C.paper, .92, x);
  }));
  c.drawImage(field, 0, 0, W, 300);
  line(c, shape, dark, 2.7 / Math.sqrt(k));
  c.restore();

  // Scatter under the curve. Packing the same number of marks into each
  // column would make the thinnest end look the most concentrated.
  const rand = brushRandom(887);
  for (let i = 0; i < 270; i++) {
    const u = W * rand() ** 1.25, v = 281 * rand();
    if (v < yAt(u) + 11) continue;
    const phase = i + t * (.8 + rand());
    const x = u + 7 * Math.cos(phase) + 2 * Math.sin(3.6 * phase);
    const y = yFor(v + 4 * Math.sin(phase + i) + 2 * Math.cos(2 * phase));
    dot(c, x, y, 1.55 + 2.25 * rand(), wash(dark, .26 + .38 * rand()));
  }
  for (let j = 0; j < 2; j++) {
    const y = yFor(cutoffs[j]), x = xAt(2.5 + j * 3);
    const show = ease(t, j ? p.lines : p.start + .28, .93);
    const high = j ? p.lower : p.read[0];
    const emphasis = during(t, high, p.turn[j] + .75) + (!j ? ease(t, p.again - .52, .48) : 0);
    const away = during(t, p.flag - .34, p.flagEnd + .2, .64);
    const d = `M24 ${y}H${24 + show * (912 - (!j ? 308 * away : 0))}`;
    faded(c, show, () => {
      line(c, d, wash(C.paper, .82), 4);
      line(c, d, C.inkSoft, 1.55 + 1.65 * emphasis);
      const reach = during(t, high, p.unseen + .82, .53);
      const down = `M${x} ${y}V303`;
      drawn(c, down, 303 - y, reach, C.paper, 4.5);
      drawn(c, down, 303 - y, reach, dark, 1.9);
    });
    faded(c, ease(show, .33 + j * .33, .14), () => {
      dot(c, x, y, 6.5 + 2 * emphasis, C.ink);
      dot(c, x, y, 3.7 + emphasis, C.paper);
    });
  }
}

// A swatch of cloth shows the task while the cells themselves are still blank.
function tricolour(c: Pen, t: number, p: Plan) {
  const wave = 7 * Math.sin(t * 1.7);
  c.save();
  c.translate(669, 44);
  c.scale(1.17, 1.17);
  const h = 98;
  const shape = new Path2D(`M0 0C60 -24 91 27 165 ${wave}v${h}C92 124 60 75 0 ${h}Z`);
  c.save();
  c.clip(shape);
  for (let j = 0; j < 3; j++) {
    c.fillStyle = mix(C.dead, colours[j], ease(t, p.stripes[j], .38));
    c.fillRect(j * 55, -15, 56, 140);
  }
  fill(c, "M35 -12Q52 43 36 120L75 120Q83 60 72 -11Z", wash(C.ink, .12));
  fill(c, "M112 -5Q102 57 110 115L130 115Q117 61 132 -5Z", wash(C.paper, .2));
  line(c, "M5 0V110M9 0V110", wash(C.ink, .58), .9);
  const cloth = cached("cloth", () => plate(165, 140, q => {
    bloom(q, 13, 41, 42, 84, C.paper, .24, 49);
    bloom(q, 140, 110, 78, 46, C.inkSoft, .13, 39);
    grain(q, new Path2D("M0 0H165V140H0Z"), .48);
  }));
  c.drawImage(cloth, 0, -15, 165, 140);
  c.restore();
  line(c, shape, C.inkSoft, 1.6);
  line(c, "M0 -7V132", C.ink, 3.6);
  dot(c, 0, -7, 4.7, C.ink);
  c.restore();
}

// Columnar cells in section, like the lecture's flag. Keep the exposed
// nucleus below the note so it can be followed through the transfer.
const neutral = mix(C.dead, C.machine, .28);
function cell(c: Pen, x: number, y: number, i: number, t: number, colour: string, lift: number, whole: number) {
  c.save();
  c.translate(x, y);
  const phase = i * 16.6 + t * .73;
  const b = 7 * Math.sin(i * 21) + 1.75 * Math.sin(phase);
  // Neighbours share an edge. On landing the new cell fits the old space.
  const shift = (j: number) => 4 * Math.cos(j * 33) + Math.sin(t + j);
  const fit = (x - xAt(i)) / pitch;
  const edge = (j: number) => lerp(shift(j), shift(j + Math.sign(fit) * 6), ease(Math.abs(fit), 5, 1));
  const l = -46 + edge(i), r = 46 + edge(i + 1);
  const body = new Path2D(`M${l} -51Q${l + 1} ${-77 + b} -8 ${-80 + b}
    Q${r - 1} ${-86 + b} ${r} -58C${r + 2} -19 ${87 - r} 18 ${89 - r} 49
    Q${92 - r} ${79 - b} 9 ${79 - b * .25} Q${-91 - l} 84 ${-90 - l} 52
    C${-90 - l} 23 ${l + 2} -21 ${l} -51Z`);
  c.save();
  c.scale(1, 1 + .68 * whole);
  fill(c, body, colour);
  c.save();
  c.clip(body);
  c.drawImage(cached(`cell-${i}`, () => cytoplasm(i)), -54, -92, 108, 184);
  line(c, body, wash(C.ink, .09), 11);
  c.restore();
  rim(c, body, colour, 2.6);
  line(c, `M${-86 - l} 32Q${-86 - l} 73 -11 74M${-82 - l} 42Q${-81 - l} 66 -18 69`, wash(C.ink, .54), .9);
  c.restore();
  const nx = 6 * Math.sin(3.73 * i) + 1.6 * Math.sin(phase), ny = 32 + b + 27 * whole;
  for (const side of [-1, 1]) {
    const v = phase + side * (i + 1.7);
    mitochondrion(c, side * (32 + 2 * Math.cos(v)), -14 + 21 * Math.sin(v), 13 + 3 * Math.cos(3 * i + side),
      { t: v, angle: 1.33 + .55 * Math.sin(v), alpha: .6 });
  }
  nucleus(c, nx, ny, 43 + b * .55, { t: t + 5 * i });
  faded(c, lift, () => {
    ring(c, nx, ny, 26, 27, 1, C.paper);
    ring(c, nx, ny, 29, 30, 1, C.ink);
  });
  c.restore();
}

// Paint the granules and pigment once per cell. They follow it across
// the row even when it changes colour.
function cytoplasm(i: number) {
  return plate(108, 184, q => {
    const seed = 31 + i * 29;
    const rand = brushRandom(seed * 851);
    bloom(q, 24 + 18 * rand(), 19 + 58 * rand(), 38 + 24 * rand(), 56, C.paper, .37, seed);
    bloom(q, 33, 27 + 17 * rand(), 39, 21, C.paper, .18, seed + 3);
    bloom(q, 76 + 24 * rand(), 126 + 31 * rand(), 59, 76, C.ink, .14, seed + 5);
    bloom(q, 23, 155 + 26 * rand(), 47, 31, C.machine, .17, seed + 7);
    for (let j = 0; j < 290; j++) {
      const x = 108 * rand(), y = 184 * rand();
      const r = j % 19 ? .22 + .6 * rand() : 1 + 1.4 * rand();
      dot(q, x, y, r, wash(j % 3 ? C.paper : C.ink, .08 + .19 * rand()));
    }
    grain(q, new Path2D("M0 0H108V184H0Z"), .6);
  });
}

// Each cell carries the same two marks. Opening one slip puts its marks
// exactly on the two rules. The local reading rises to meet the slope.
function slip(c: Pen, x: number, cy: number, chart: number, show: number, up: number, read: number, ink: number) {
  if (!show) return;
  c.save();
  c.translate(x, lerp(cy - 32, project(163, chart), up));
  c.rotate((1 - up) * .07 * Math.sin(Math.PI * (x - left) / (3 * pitch)));
  c.scale(show, show);
  const w = lerp(23, 34, up), h = lerp(27, 130 * chart, up), ear = lerp(13, 20, up);
  const sheet = new Path2D(`M${-w} ${-h}H${w - ear}L${w} ${ear - h}V${h}Q1 ${h - 3} ${-w} ${h}Z`);
  fill(c, sheet, C.paper);
  const at = (y: number) => (y - 163) * h / 130;
  const top = lerp(h - 1, at(yAt(x)), read);
  faded(c, up * read, () => {
    c.save();
    c.clip(sheet);
    c.beginPath();
    c.rect(-w, top, 2 * w, h - top);
    c.clip();
    const reading = cached("reading", () => plate(68, 260, q => {
      const strip = new Path2D("M0 0H68V260H0Z");
      fill(q, strip, mix(C.paper, signal, .78));
      bloom(q, 55, 215, 56, 80, dark, .21, 44);
      bloom(q, 15, 152, 34, 78, C.paper, .24, 52);
      grain(q, strip, .38);
    }));
    c.drawImage(reading, -w, -h, 2 * w, 2 * h);
    c.restore();
    line(c, `M${-w} ${top}H${w}`, dark, 3.6);
  });
  line(c, sheet, C.inkSoft, 1.55);
  const flap = `M${w - ear} ${-h}v${ear}h${ear}`;
  fill(c, flap, C.dead);
  line(c, flap, C.inkSoft, 1.6);
  for (const y of cutoffs) {
    const d = `M${-w * .64} ${at(y)}H${w * .64}`;
    line(c, d, C.paper, 7);
    line(c, d, C.ink, 3.3);
  }
  faded(c, up * read, () => {
    dot(c, 0, top, 8.5, C.paper);
    dot(c, 0, top, 6.4, dark);
  });
  c.restore();
  if (up <= .83 || !ink) return;
  const band = bandAt(x);
  const name = [tr("蓝", "Blue"), tr("白", "White"), tr("红", "Red")][band];
  say(c, name, x + 56, project(yAt(x), chart) - 10, {
    size: 26, weight: 680, align: "left", alpha: ink * ease(up, .83, .17),
    color: band === 1 ? C.ink : mix(colours[band], C.ink, .18),
  });
}
