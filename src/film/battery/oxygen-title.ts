// The third film's title: a cold morning on a stone stair, breath in the low sun,
// and far off a dam that holds dark water between two mountains.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, cached, camera, clamp, ease, faded, lerp, mix, wash } from "../kit";

type Spot = [number, number];

const CREAM = "#fff1cf", HAZE = "#b9c6c8", DEEP = "#1b3140", STONE = "#8b9499";
const SUN: Spot = [608, 134];
/** Where the walker stands, how large, and where the mouth is then. */
const FEET: Spot = [214, 340], MOUTH: Spot = [FEET[0] + 24, FEET[1] - 204];

function down(c: Pen, shape: Path2D, y0: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [k, ink] of stops) g.addColorStop(k, ink);
  c.fillStyle = g;
  c.fill(shape);
}

/** Paint the morning at `t`. The walker breathes out at each second in `out` and in from `inhale`, while the view closes on the face by `close`. */
export function morning(c: Pen, t: number, push: number, close: number, out: number[], inhale: number) {
  const face = (zoom: number, x: number, y: number, paint: () => void) =>
    camera(c, lerp(x, MOUTH[0] + 60 / (1 + close), close), lerp(y, MOUTH[1], close), zoom, paint);
  face(1.02 + .05 * push + .5 * close, 480, 266, () => {
    c.drawImage(far(), -30, -20, 1020, 580);
    glints(c, t);
    spill(c, t);
    mist(c, t);
  });
  face(1.02 + .1 * push + 1.5 * close, 480 - 8 * push, 266, () => {
    c.drawImage(near(), -30, 60, 1020, 500);
    c.drawImage(walker(), FEET[0] - 70, FEET[1] - 256, 140, 270);
    for (const from of out) breath(c, t - from);
    drawnIn(c, t - inhale);
  });
}

// ---------- far away ----------

/** A mountainside from a line of heights, with light on the side that faces the sun. */
function mountain(c: Pen, ridge: Spot[], foot: number, ink: string, haze: string, seed: number, snow: number, sunFrom: 1 | -1) {
  const rand = brushRandom(seed), shape = new Path2D(), top: Spot[] = [];
  for (let i = 1; i < ridge.length; i++) {
    const [a, b] = ridge[i - 1], [x, y] = ridge[i], n = Math.ceil(Math.hypot(x - a, y - b) / 7);
    for (let j = 0; j < n; j++) top.push([lerp(a, x, j / n), lerp(b, y, j / n) + 5.5 * (rand() - .5)]);
  }
  top.push(ridge[ridge.length - 1]);
  for (const p of top) shape.lineTo(...p);
  shape.lineTo(top[top.length - 1][0], foot);
  shape.lineTo(top[0][0], foot);
  shape.closePath();
  const high = Math.min(...top.map(p => p[1]));
  c.save();
  c.clip(shape);
  down(c, shape, high, foot, [[0, ink], [.62, mix(ink, haze, .4)], [1, haze]]);
  // Spurs run down and away from the summit. Each has a lit and a shaded flank.
  const summit = top.reduce((a, b) => b[1] < a[1] ? b : a);
  const height = (x: number) => top.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)[1];
  for (let i = 0; i < 74; i++) {
    const x = lerp(top[0][0], top[top.length - 1][0], rand()), ridgeY = height(x), y = ridgeY + (i < 30 ? 0 : (foot - ridgeY) * .7 * rand() ** 1.4), long = 34 + 66 * rand();
    const lean = clamp((x - summit[0]) * .32, -44, 44) + 26 * (rand() - .5), w = 8 + 16 * rand(), bend = 12 * (rand() - .5);
    const spine = `M${x} ${y}Q${x + lean * .3 + bend} ${y + long * .5} ${x + lean} ${y + long}`;
    const flank = (s: number) => new Path2D(`${spine}L${x + lean + s * w} ${y + long * .8}Q${x + lean * .4 + s * w * .7} ${y + long * .4} ${x} ${y}Z`);
    fill(c, flank(sunFrom), wash(CREAM, .1 + .14 * rand()));
    fill(c, flank(-sunFrom), wash(DEEP, .1 + .16 * rand()));
    line(c, spine, wash(DEEP, .3), .7);
    for (let j = 1; j < 6; j++) { const k = j / 6, u = x + lean * k * k + bend * k, v = y + long * k; line(c, `M${u} ${v}l${-sunFrom * w * .7 * k} ${7 + 5 * k}`, wash(DEEP, .22), .6); }
    // Snow lies in the gullies near the top.
    if (rand() < snow * (1.2 - 1.6 * (y - high) / (foot - high))) {
      const s = long * (.4 + .4 * rand()), k = s / long, u = x + lean * k * k + bend * k * .6;
      fill(c, new Path2D(`M${x - 4} ${y - 2}Q${x + lean * .2 + bend * .4 - 3} ${y + s * .5} ${u} ${y + s}L${u + sunFrom * w * .3} ${y + s * .66}L${u + sunFrom * w * .5} ${y + s * .72}Q${x + sunFrom * w * .6} ${y + s * .3} ${x + sunFrom * (5 + w * .2)} ${y - 1}Z`), wash("#fbf5e6", .86));
    }
  }
  bloom(c, top[0][0] + 90, foot, 200, 60, haze, .3, seed % 80 + 3);
  grain(c, shape, .5);
  c.restore();
  const crest = new Path2D();
  for (const p of top) crest.lineTo(...p);
  line(c, crest, wash(DEEP, .5), 1.1);
}

const far = () => cached("far", () => plate(1020, 580, c => {
  c.translate(30, 20);
  const all = new Path2D("M-30 -20H990V560H-30Z"), rand = brushRandom(31);
  down(c, all, -20, 250, [[0, "#4f7288"], [.4, "#91adb6"], [.72, "#e4cfb4"], [1, "#f7dfa9"]]);
  for (let i = 0; i < 16; i++) bloom(c, SUN[0], SUN[1] + 6, 330 - 18 * i, 128 - 7 * i, i < 7 ? "#f0b987" : CREAM, .1, 5 + i);
  // Long thin cloud, lit from below.
  for (const [x, y, w] of [[220, 34, 250], [742, 26, 210], [470, 64, 170], [880, 78, 130]]) {
    for (let i = 0; i < 46; i++) {
      const u = 2 * rand() - 1, v = rand();
      bloom(c, x + u * w, y + 9 * v + 6 * Math.sin(u * 5 + x), 26 + 34 * rand(), 3 + 5 * rand(), mix("#6e8b9b", "#fbdcb0", v), .24, 2 + i);
    }
  }
  dot(c, ...SUN, 31, "#fffaea");
  bloom(c, SUN[0] + 5, SUN[1] + 8, 26, 22, "#ffe3a0", .32, 6);
  grain(c, all, .3);

  mountain(c, [[-30, 168], [70, 128], [150, 150], [250, 118], [350, 160], [450, 142], [540, 176], [600, 166], [680, 180], [760, 140], [860, 158], [990, 120]], 262, "#8ba4af", "#d9cfba", 17, .35, 1);
  // The lake, dark and full, reaching back between the mountains.
  const lake = new Path2D("M430 199Q600 192 780 199L790 262H430Z");
  down(c, lake, 192, 256, [[0, "#3c5d6d"], [.35, "#17303f"], [1, "#0f2431"]]);
  c.save();
  c.clip(lake);
  for (let i = 0; i < 90; i++) {
    const x = 450 + 300 * rand(), y = 196 + 58 * rand();
    line(c, `M${x} ${y}h${8 + 24 * rand()}`, wash(i % 3 ? "#5b7f8e" : "#0b1c27", .3), .8);
  }
  grain(c, lake, .4);
  c.restore();
  // The dam: an arch that leans back into the water, with its face towards us.
  const wall = new Path2D("M470 250Q602 222 742 250L700 360H500Z");
  down(c, wall, 234, 356, [[0, "#e3dccb"], [.45, "#a9b0ae"], [1, "#5d747f"]]);
  c.save();
  c.clip(wall);
  bloom(c, 540, 300, 60, 60, DEEP, .4, 9);
  bloom(c, 668, 262, 60, 24, CREAM, .3, 4);
  for (let i = 0; i < 13; i++) {
    const u = i / 12, x = lerp(486, 722, u), x1 = lerp(540, 668, u);
    line(c, `M${x} 240Q${lerp(x, x1, .4)} 300 ${x1} 350`, wash(DEEP, .3), 1);
  }
  for (const k of [.28, .56]) line(c, `M480 ${246 + 100 * k}Q602 ${226 + 104 * k} 724 ${246 + 100 * k}`, wash(DEEP, .2), .8);
  grain(c, wall, .6);
  c.restore();
  line(c, "M470 250Q602 222 742 250", "#33495a", 6.5);
  line(c, "M470 248Q602 220 742 248", "#f8efdb", 3);
    mountain(c, [[-30, 210], [60, 150], [150, 92], [232, 56], [286, 40], [338, 74], [392, 118], [446, 172], [486, 214], [514, 250], [536, 292], [562, 332], [578, 360]], 420, "#4e6f83", "#7e97a0", 43, .8, 1);
  mountain(c, [[634, 362], [652, 326], [676, 284], [694, 242], [716, 206], [748, 158], [790, 106], [838, 66], [880, 44], [926, 78], [990, 110]], 420, "#3b5a6d", "#6c8792", 71, .8, -1);
  // The valley below lies in blue shadow, wooded, with the river going down it.
  const valley = new Path2D("M-30 372Q160 340 330 334T540 338Q580 350 606 352Q640 350 676 336Q760 322 850 326T990 330V560H-30Z");
  down(c, valley, 300, 540, [[0, "#3f5f6b"], [.35, "#24404c"], [1, "#132833"]]);
  c.save();
  c.clip(valley);
  for (let i = 0; i < 40; i++) bloom(c, W * rand(), 330 + 200 * rand(), 90, 26, i % 2 ? "#0f222c" : "#3d6068", .2, 3 + i);
  const river = new Path2D("M600 350Q604 362 592 374T612 408Q640 430 622 466T640 560H704Q664 516 668 474T640 410Q616 392 618 374T614 350Z");
  down(c, river, 344, 540, [[0, "#d8dccf"], [.3, "#8fa9ae"], [1, "#4a6b78"]]);
  grain(c, valley, .55);
  c.restore();
  const rows = Array.from({ length: 620 }, () => [990 * rand() - 20, 318 + 200 * rand() ** 1.2] as Spot).sort((a, b) => a[1] - b[1]);
  const { a, e, f } = c.getTransform();
  for (const [x, y] of rows) {
    const s = 5 + (y - 310) * .13;
    if (y < 340 && x > 500 && x < 700 || [-.7, 0, .7].some(d => c.isPointInPath(river, a * (x + d * s) + e, a * (y - 2) + f))) continue;
    const ink = mix(mix("#3c5c66", "#11242d", clamp((y - 318) / 130)), "#0c1a21", .3 * rand());
    fill(c, `M${x} ${y - 2.6 * s}L${x + .3 * s} ${y - 1.5 * s}L${x + .22 * s} ${y - 1.5 * s}L${x + .6 * s} ${y - .3 * s}L${x} ${y}L${x - .6 * s} ${y - .3 * s}L${x - .22 * s} ${y - 1.5 * s}L${x - .3 * s} ${y - 1.5 * s}Z`, ink);
  }
}));

function glints(c: Pen, t: number) {
  const rand = brushRandom(9);
  for (let i = 0; i < 70; i++) {
    const v = rand(), x = SUN[0] + (rand() + rand() - 1) * (16 + 34 * v), y = 201 + 30 * v, w = 4 + 13 * rand();
    line(c, `M${x - w / 2} ${y}h${w}`, wash(CREAM, .25 + .5 * (.5 + .5 * Math.sin(t * (1 + rand()) + i * 2.1))), .8 + v);
  }
}

/** Two jets leave the foot of the dam and drift off as spray. */
function spill(c: Pen, t: number) {
  const rand = brushRandom(13);
  for (const x of [588, 622]) for (let i = 0; i < 60; i++) {
    const u = (rand() + t * (.7 + .3 * rand())) % 1, off = (rand() - .5) * (3 + 17 * u);
    dot(c, x + (x - 605) * .5 * u + off, 316 + 40 * u * u + 6 * (rand() - .5), 1 + 2.4 * u, wash("#fbfaf2", .62 * (1 - u) + .1));
  }
}

/** A soft tuft of vapour. */
const tuft = (ink: string, seed: number) => cached(`tuft-${ink}-${seed}`, () => plate(100, 100, c => {
  const rand = brushRandom(seed + 90);
  for (let i = 0; i < 26; i++) {
    const a = 7 * rand(), d = 24 * rand(), s = 7 + (28 - d) * .75 * rand();
    bloom(c, 50 + d * Math.cos(a), 50 + d * Math.sin(a), s, s * .9, ink, .15, seed + i + 4);
  }
}));

function mist(c: Pen, t: number) {
  for (let i = 0; i < 22; i++) {
    const x = (i * 67.3 + t * (5 + i % 4)) % 1160 - 100, y = 346 + 22 * Math.sin(i * 2.2) + (i % 3) * 12, w = 170 + 60 * (i % 3);
    faded(c, .24, () => c.drawImage(tuft(HAZE, i % 4), x - w / 2, y - 26, w, 52));
  }
}

// ---------- close by ----------

const TREAD = 58, RISE = 27, LANDING: Spot = [286, 340];

const near = () => cached("near", () => plate(1020, 500, c => {
  c.translate(30, -60);
  const rand = brushRandom(53), step = (i: number): Spot => [LANDING[0] + TREAD * i, LANDING[1] + RISE * i];
  const hill = new Path2D(`M-30 318Q40 324 96 338L${LANDING[0]} ${LANDING[1]}`), n = 9;
  for (let i = 0; i < n; i++) { const [x, y] = step(i); hill.lineTo(x, y + RISE); hill.lineTo(x + TREAD, y + RISE); }
  hill.lineTo(990, 580);
  hill.lineTo(-30, 580);
  hill.closePath();
  down(c, hill, 320, 560, [[0, "#3a4a4c"], [.4, "#20323a"], [1, "#101f28"]]);
  c.save();
  c.clip(hill);
  // Rough stones in the side of the stair.
  for (let i = 0; i < 150; i++) {
    const x = 1000 * rand() - 20, y = 350 + 200 * rand(), w = 24 + 34 * rand(), h = 14 + 14 * rand(), p = new Path2D();
    p.roundRect(x, y, w, h, 6);
    fill(c, p, wash(i % 3 ? "#4b5f66" : "#0c1920", .26));
    line(c, p, wash("#0a151b", .5), 1.1);
  }
  grain(c, hill, .7);
  c.restore();
  // The landing and the steps going down from it. Their risers face the sun.
  const slab = (x0: number, x1: number, y: number, lit: string) => {
    const top = new Path2D(`M${x0 - 16} ${y - 11}H${x1 - 16}L${x1} ${y}V${y + 5}H${x0}Z`);
    down(c, top, y - 11, y + 5, [[0, lit], [.66, mix(lit, STONE, .4)], [.7, "#3d4c53"], [1, "#2a3840"]]);
    grain(c, top, .5);
    line(c, top, wash("#101c23", .8), 1.3);
  };
  for (let i = 0; i < n; i++) {
    const [x, y] = step(i), riser = new Path2D(`M${x} ${y + 4}L${x - 15} ${y - 6}V${y + RISE - 10}L${x} ${y + RISE}Z`);
    slab(x, x + TREAD, y + RISE, mix("#c9c4b4", "#4a5c64", clamp(i / 6)));
    fill(c, riser, mix("#f0d9ae", "#5a6a6e", clamp(i / 6)));
    grain(c, riser, .4);
    line(c, riser, wash("#101c23", .8), 1.2);
  }
  slab(86, LANDING[0], LANDING[1], "#cfc8b6");
  for (const x of [146, 212]) line(c, `M${x - 16} 329L${x} 340V345`, wash("#101c23", .6), 1.2);
  // Frosted grass.
  for (let i = 0; i < 330; i++) {
    const u = rand(), x = -30 + 130 * u + (i % 5 ? 0 : 20), y = 322 + 18 * u + 26 * rand() ** 2, s = 9 + 17 * rand(), lean = 9 * (rand() - .2);
    line(c, `M${x} ${y + 5}Q${x + lean * .2} ${y - s * .6} ${x + lean} ${y - s}`, i % 3 ? wash(mix("#c9d3cd", "#1f3238", rand()), .85) : wash(CREAM, .7), .9 + .7 * rand());
  }
}));

/** Someone stopped at the top of the stair, hands in pockets, looking out. Feet at the bottom middle. */
const walker = () => cached("walker", () => plate(140, 270, c => {
  c.translate(70, 256);
  const ink = "#14202a", coat = "#3b5268", trousers = "#26323c", wool = "#b5472f", hat = "#d8c9a4", skin = "#e8b991", hair = "#1a2029";
  const piece = (d: string, colour: string, o: { dark?: Spot[]; light?: number; grit?: number; w?: number } = {}) => {
    const p = new Path2D(d);
    line(c, p, ink, 2 * (o.w ?? 1.5));
    fill(c, p, colour);
    c.save();
    c.clip(p);
    for (const [i, [x, y]] of (o.dark ?? []).entries()) bloom(c, x, y, 15, 34, ink, .42, 5 + i);
    // The low sun catches whatever faces it.
    c.translate(-1.6, .4);
    line(c, p, wash(CREAM, o.light ?? .55), 3);
    c.restore();
    grain(c, p, o.grit ?? .4);
    return p;
  };
  // Farther leg, then the nearer.
  piece("M4 -88L22 -86C23 -60 21 -40 20 -12L9 -12C8 -40 4 -60 4 -88Z", mix(trousers, ink, .3), { light: .3 });
  piece("M8 -14L21 -14C22 -8 31 -7 33 -3Q34 0 31 0H8Z", "#4a3528", { light: .4 });
  piece("M-16 -88L8 -88C8 -62 5 -42 4 -12L-9 -12C-11 -40 -17 -60 -16 -88Z", trousers, { dark: [[-12, -50]], light: .5 });
  piece("M-10 -14L4 -14C5 -8 14 -7 16 -3Q17 0 14 0H-10Z", "#5d4231");
  // Hair behind the neck, then the coat.
  piece("M-13 -192C-22 -188 -25 -172 -25 -156C-25 -132 -25 -104 -27 -76Q0 -68 26 -77C25 -98 25 -118 23 -138C23 -158 22 -180 11 -191Z", coat, { dark: [[-20, -150], [-19, -106], [-12, -84]], light: .75, w: 1.7 });
  line(c, "M15 -184C19 -150 18 -110 19 -78", wash(ink, .7), 1.2);
  for (const y of [-158, -138, -118]) dot(c, 15.6, y, 1.6, ink);
  // Its sleeve: from the near shoulder to the pocket.
  piece("M-12 -180C-18 -172 -20 -150 -19 -132C-18 -122 -14 -118 -8 -114L8 -103L13 -114L-2 -126C-3 -140 2 -160 1 -172C0 -180 -6 -184 -12 -180Z", mix(coat, C.paper, .07), { dark: [[-18, -140]], light: .4 });
  line(c, "M2 -117L15 -101", ink, 2.2);
  // Face, hair, hat.
  piece("M-8 -232L16 -230C17.5 -225 18.5 -222 18 -218.500C19.500 -215 23 -210.500 23.500 -208.500Q23 -206.500 19 -206C19.500 -204.500 21 -203.800 20.800 -202.600Q20.500 -201.800 18.800 -201.500Q20.800 -200.500 20.300 -198.800C19.500 -197 19 -196.800 19 -195C19.500 -191 16 -188.500 11 -188.500L8 -180H-8Z", skin, { light: .7, w: 1.2 });
  c.save();
  bloom(c, 11, -204, 5, 4, "#c9614a", .32, 4);
  line(c, "M12.500 -213.500Q15 -211.800 17 -213", ink, 1.2);
  line(c, "M11.500 -219Q14.500 -221 17 -219.500", wash(hair, .8), 1);
  line(c, "M18.800 -201.500L15.500 -201.300", wash("#7a2f25", .8), .9);
  c.restore();
  piece("M-19 -226C-24 -212 -24 -200 -21 -188Q-10 -183 1 -187C4 -196 3 -206 6 -214C9 -220 11 -224 11 -230Z", hair, { light: .16, w: 1.2 });
  for (let i = 0; i < 6; i++) line(c, `M${-14 + 3.6 * i} -224C${-19 + 3.6 * i} -210 ${-18 + 3 * i} -200 ${-17 + 3 * i} -188`, wash("#5f7686", .5), .7);
  piece("M-20 -224C-23 -240 -12 -250 0 -250C12 -250 19 -240 18 -226Q-1 -231 -20 -224Z", hat, { dark: [[-18, -232]], light: .8, w: 1.4 });
  piece("M-22 -228Q-1 -236 19.500 -229L19 -220.500Q-1 -226.500 -21.500 -218.500Z", mix(hat, C.ink, .1), { light: .8, w: 1.4 });
  for (let i = 0; i < 10; i++) line(c, `M${-18 + 4 * i} ${-228 - 3 * Math.sin(i / 3)}l.4 7`, wash(ink, .4), .8);
  // Scarf, with its end lifted by the air.
  piece("M-15 -186C-28 -184 -38 -172 -50 -170L-47 -157C-36 -158 -24 -168 -12 -174Z", mix(wool, ink, .12), { light: .3 });
  for (let i = 0; i < 5; i++) line(c, `M${-49.500 + i * .5} ${-169 + i * 2.6}l-7 ${1.500 - i * .3}`, mix(wool, ink, .2), 1.4);
  piece("M-17 -192Q0 -186 17 -193C20 -188 20 -180 16 -177Q0 -170 -16 -177C-20 -181 -20 -188 -17 -192Z", wool, { dark: [[-12, -176]], light: .7 });
  line(c, "M-15 -184Q1 -178 17 -186", wash(ink, .5), 1.1);
}));

/** One breath, `age` seconds after it began to leave: it shoots out, slows, spreads and hangs in the light. */
function breath(c: Pen, age: number) {
  if (age < 0 || age > 5.500) return;
  const rand = brushRandom(77);
  for (let i = 0; i < 70; i++) {
    const born = i / 70 * 1.4, a = age - born, up = rand(), wide = rand(), spin = rand();
    if (a <= 0) continue;
    const go = 1 - Math.exp(-a * 1.35), x = MOUTH[0] + 1 + (96 + 84 * wide) * go + 8 * a, y = MOUTH[1] + 7 * go - (40 * up - 10) * go * go - 5 * a + 4 * Math.sin(a * 1.6 + i);
    const r = 3 + (13 + 17 * spin) * go + 3 * a;
    faded(c, .8 * clamp(a * 9) * Math.exp(-a * .62), () => {
      c.translate(x, y);
      c.rotate(spin * 6 + .25 * a);
      c.drawImage(tuft(i % 3 ? "#fffbef" : "#ffeccb", i % 4), -r, -r, 2 * r, 2 * r);
    });
  }
}

/** Air going in at the nose. */
function drawnIn(c: Pen, age: number) {
  if (age < 0) return;
  const rand = brushRandom(21), [x, y] = [MOUTH[0] - .5, MOUTH[1] - 4];
  for (let i = 0; i < 60; i++) {
    const u = age * 1.05 + rand() * .9 - .75, a = -.42 + .8 * rand(), d = 80 + 120 * rand();
    if (u <= 0 || u >= 1) continue;
    const at = (k: number): Spot => { const q = (1 - clamp(k)) ** 1.6; return [x + d * q * Math.cos(a * q), y + d * q * Math.sin(a * q)]; };
    const p = new Path2D();
    for (let j = 0; j < 7; j++) p.lineTo(...at(u - .034 * j));
    c.lineCap = "round";
    line(c, p, wash("#f4fbfc", .5 * clamp(u * 5) * ease(age, 0, .3)), .6 + 1.6 * (1 - u));
  }
}
