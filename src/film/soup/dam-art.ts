// The dam: a mountain valley cut open from the lake to the river, so that its
// gate, its pipe and its turbine can be watched at work.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ground, lerp, mix, wash } from "../kit";

const TURN = 2 * Math.PI;
/** The lake's level, the river's, and the upstream face of the wall. */
export const LAKE = 152, RIVER = 432, FACE = 420;
/** The middle of the turbine and how wide it is. */
export const WHEEL = { x: 615, y: 402, width: 110 };
/** The middle of the gate. */
export const GATE = { x: 436, y: 300 };

const stone = mix(mix(C.dead, C.energy, .18), C.paper, .5), rock = mix(mix(C.dead, C.proton, .3), C.ink, .18);
const lake = mix(C.membrane, C.ok, .16), pine = mix(C.ok, C.ink, .3), steel = C.machine;
const foam = mix(C.water, C.paper, .7);

const PIPE = "M420 300C505 300 505 402 566 402", PIPE_LENGTH = 185;
const DRAFT = "M615 424C615 474 690 463 872 463", DRAFT_LENGTH = 300;
const WALL = new Path2D("M420 118H500V162L864 480V560H420Z");
const BED = new Path2D("M-10 462C70 440 120 470 210 462S360 478 420 484V500H864C900 498 930 506 970 502V560H-10Z");
const LAKE_CUT = new Path2D(`M-10 ${LAKE}H420V520H-10Z`);
const RIVER_CUT = new Path2D(`M808 ${RIVER}H970V530H864V480Z`);

/** Pigment pooled in a silhouette, darker towards its lower right, with a crisp or a lost edge. */
export function washed(c: Pen, shape: Path2D, ink: string, [l, t, r, b]: [number, number, number, number], seed: number, o: { edge?: number; tooth?: number; pale?: number } = {}) {
  const { edge = 1.6, tooth = .5, pale = .42 } = o, w = r - l, h = b - t;
  fill(c, shape, mix(ink, C.paper, pale));
  c.save();
  c.clip(shape);
  const rand = brushRandom(seed * 97 + 5);
  for (let i = 0; i < 9; i++) {
    const u = rand(), v = rand();
    bloom(c, l + w * u, t + h * v, w * (.16 + .2 * rand()), h * (.14 + .2 * rand()), u + v > .95 ? mix(ink, C.ink, .35) : i % 3 ? ink : C.paper, .26, seed + i);
  }
  bloom(c, l + w * .8, t + h * .85, w * .45, h * .38, mix(ink, C.ink, .5), .3, seed + 11);
  grain(c, shape, tooth);
  c.restore();
  if (edge) line(c, shape, mix(ink, C.ink, .65), edge);
}

/** A mountain range from its skyline, lit from the left and lost in mist at its foot. */
function range(c: Pen, sky: [number, number][], foot: number, ink: string, seed: number, snow = 0) {
  const rand = brushRandom(seed * 31 + 3), ridge: [number, number][] = [];
  sky.slice(1).forEach(([x, y], i) => {
    const [px, py] = sky[i];
    for (let j = 0; j < 9; j++) ridge.push([lerp(px, x, j / 9), lerp(py, y, j / 9) + (j ? 5 * (rand() - .5) : 0)]);
  });
  ridge.push(sky[sky.length - 1]);
  const shape = new Path2D();
  for (const p of ridge) shape.lineTo(...p);
  shape.lineTo(sky[sky.length - 1][0], foot);
  shape.lineTo(sky[0][0], foot);
  shape.closePath();
  const top = Math.min(...sky.map(p => p[1]));
  fill(c, shape, mix(ink, C.paper, .35));
  c.save();
  c.clip(shape);
  for (const [i, [x, y]] of sky.entries()) {
    // The far side of every summit lies in shade.
    const next = sky[i + 1];
    if (!next || next[1] < y) continue;
    fill(c, `M${x} ${y}L${next[0]} ${next[1]}V${foot}H${x + 26}L${x + 9} ${y + 46}L${x + 15} ${y + 24}Z`, wash(mix(ink, C.ink, .4), .3));
    if (!snow) continue;
    fill(c, `M${x} ${y - 3}L${x - snow} ${y + snow * .8}L${x - snow * .55} ${y + snow * .7}L${x - snow * .3} ${y + snow * 1.15}L${x - snow * .05} ${y + snow * .72}L${x + snow * .25} ${y + snow * 1.05}L${x + snow * .4} ${y + snow * .6}L${x + snow} ${y + snow * .8}Z`, mix(C.paper, C.water, .25));
    fill(c, `M${x} ${y - 3}L${x + 3} ${y + snow * .8}L${x + snow * .25} ${y + snow * 1.05}L${x + snow * .4} ${y + snow * .6}L${x + snow} ${y + snow * .8}Z`, wash(C.membrane, .3));
  }
  for (let i = 0; i < 16; i++) bloom(c, lerp(sky[0][0], sky[sky.length - 1][0], rand()), lerp(top, foot, rand()), 60, 24, i % 2 ? ink : C.paper, .22, seed + i);
  const cuts = new Path2D();
  for (let i = 0; i < ridge.length; i++) {
    const [x, y] = ridge[i], n = 12 + 26 * rand();
    cuts.moveTo(x + 1, y + 4);
    cuts.lineTo(x + n * .45, y + n);
  }
  line(c, cuts, wash(mix(ink, C.ink, .6), .42), .7);
  const mist = c.createLinearGradient(0, lerp(top, foot, .4), 0, foot);
  mist.addColorStop(0, wash(C.paper, 0));
  mist.addColorStop(1, wash(C.paper, .55));
  c.fillStyle = mist;
  c.fillRect(-20, top, W + 40, foot - top);
  grain(c, shape, .45);
  c.restore();
  const crest = new Path2D();
  for (const p of ridge) crest.lineTo(...p);
  line(c, crest, wash(mix(ink, C.ink, .6), .8), 1.1);
}

/** A stand of conifers along a line, each a stack of brush dabs. */
function pines(c: Pen, x0: number, y0: number, x1: number, y1: number, n: number, size: number, seed: number) {
  const rand = brushRandom(seed);
  for (let i = 0; i < n; i++) {
    const k = (i + rand()) / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + 3 * rand(), h = size * (.65 + .6 * rand());
    const ink = mix(mix(pine, C.membrane, .2 * rand()), C.paper, .24 * rand());
    let d = `M${x} ${y - h}`;
    for (let j = 1; j <= 5; j++) d += `L${x + h * .055 * j} ${y - h * (1 - j / 5.2)}l${-h * .028} ${-h * .015}`;
    for (let j = 5; j > 0; j--) d += `L${x - h * .055 * j} ${y - h * (1 - j / 5.2)}l${h * .028} ${-h * .015}`;
    fill(c, d + "Z", ink);
    line(c, `M${x + h * .03} ${y - h * .8}L${x + h * .15} ${y - 1}`, wash(C.ink, .3), h * .05);
  }
}

const valley = () => cached("valley", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  const sky = c.createLinearGradient(0, 0, 0, 150);
  for (const [k, ink] of [[0, mix(C.membrane, C.paper, .5)], [.6, mix(C.membrane, C.paper, .78)], [1, mix(C.energy, C.paper, .8)]] as const) sky.addColorStop(k, ink);
  c.fillStyle = sky;
  c.fillRect(0, 0, W, 300);
  const rand = brushRandom(19);
  for (let i = 0; i < 22; i++) bloom(c, W * rand(), 12 + 66 * rand(), 50 + 90 * rand(), 5 + 11 * rand(), C.paper, .5, i + 2);
  range(c, [[-20, 96], [60, 48], [120, 76], [196, 18], [262, 66], [330, 40], [420, 92], [505, 58], [590, 90], [690, 34], [770, 74], [850, 26], [980, 82]], 172, mix(C.membrane, C.machine, .5), 3, 25);
  range(c, [[-20, 74], [50, 92], [130, 112], [230, 96], [330, 124], [430, 112], [540, 128]], 158, mix(pine, C.membrane, .45), 5);
  // The far shore, and the flank of the valley that the wall leans on.
  pines(c, -6, 140, 540, 142, 90, 22, 77);
  const flank = new Path2D("M560 150C610 96 690 84 760 60S900 38 980 8V560H700Z");
  washed(c, flank, mix(C.ok, C.energy, .22), [560, 10, 980, 440], 9, { edge: 1.1, pale: .3 });
  const folds = new Path2D();
  for (let i = 0; i < 90; i++) {
    const x = 590 + 380 * rand(), y = 130 + 260 * rand();
    folds.addPath(new Path2D(`M${x} ${y}q${-6 - 8 * rand()} ${14 + 14 * rand()} ${-24 - 14 * rand()} ${26 + 26 * rand()}`));
  }
  hatch(c, flank, folds, wash(C.ink, .34));
  pines(c, 606, 128, 760, 72, 26, 30, 31);
  pines(c, 760, 78, 964, 24, 30, 38, 35);
  pines(c, 700, 158, 960, 88, 34, 40, 41);
  pines(c, 780, 226, 966, 176, 22, 50, 47);
  pines(c, 868, 306, 972, 276, 10, 64, 53);
  // The river leaves round the foot of the flank.
  const river = new Path2D(`M808 ${RIVER}C812 372 800 316 776 276C806 268 822 292 850 330S920 398 970 414V${RIVER}Z`);
  fill(c, river, mix(lake, C.paper, .5));
  c.save();
  c.clip(river);
  for (let i = 0; i < 26; i++) {
    const v = rand(), y = lerp(282, RIVER, v), x = lerp(790, 880, v) + 60 * (rand() - .5) * v;
    line(c, `M${x} ${y}q${10 * v} ${-2 * v} ${30 * v + 4} 0`, wash(i % 2 ? C.paper : C.ink, .5), .5 + v);
  }
  c.restore();
  line(c, river, wash(C.ink, .5), 1);
  // The lake lies open behind its cut face.
  const open = new Path2D(`M-10 141H556L420 ${LAKE}H-10Z`);
  fill(c, open, mix(lake, C.paper, .42));
  for (let i = 0; i < 70; i++) {
    const x = 540 * rand() - 20, y = 143 + 8 * rand();
    line(c, `M${x} ${y}h${8 + 34 * rand()}`, wash(i % 3 ? C.paper : C.ink, .4), .7);
  }
  // The wall runs back to the flank: its road and its downstream face.
  const face = new Path2D("M500 162L640 128L806 270L864 480Z");
  washed(c, face, mix(mix(stone, C.membrane, .2), C.ink, .16), [500, 128, 864, 480], 14, { edge: 1.4, pale: .1, tooth: .5 });
  const joints = new Path2D();
  for (let i = 1; i < 7; i++) joints.addPath(new Path2D(`M${lerp(500, 640, i / 7)} ${lerp(162, 128, i / 7)}L${lerp(864, 806, i / 7)} ${lerp(480, 270, i / 7)}`));
  for (let i = 1; i < 10; i++) joints.addPath(new Path2D(`M${lerp(500, 864, i / 10)} ${lerp(162, 480, i / 10)}L${lerp(640, 806, i / 10)} ${lerp(128, 270, i / 10)}`));
  hatch(c, face, joints, wash(C.ink, .38));
  washed(c, new Path2D("M420 118H500L626 106H574Z"), stone, [420, 106, 626, 118], 3, { edge: 1.2, pale: .6 });
  washed(c, new Path2D("M500 118L626 106L640 128L500 162Z"), stone, [500, 106, 640, 162], 6, { edge: 1.2, pale: .3 });

  for (const [cut, x0, x1, top, bottom, deep] of [[LAKE_CUT, 0, 420, LAKE, 486, .55], [RIVER_CUT, 800, 970, RIVER, 504, .2]] as const) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, mix(lake, C.paper, .5));
    g.addColorStop(.3, mix(lake, C.paper, .22));
    g.addColorStop(1, mix(lake, C.ink, deep));
    fill(c, cut, C.water);
    c.save();
    c.clip(cut);
    c.fillStyle = g;
    c.fillRect(x0 - 10, top, x1 - x0 + 20, bottom - top);
    for (let i = 0; i < 26; i++) {
      const v = rand();
      bloom(c, lerp(x0, x1, rand()), lerp(top, bottom, v), 40 + 90 * rand(), 12 + 26 * rand(), rand() < v ? mix(lake, C.ink, .5) : mix(lake, C.paper, .55), .16, i + 60);
    }
    grain(c, cut, .5);
    c.restore();
    line(c, `M${x0 - 10} ${top}H${x1}`, C.paper, 3.4);
    line(c, `M${x0 - 10} ${top}H${x1}`, mix(lake, C.ink, .5), 1.4);
  }
  washed(c, BED, rock, [0, 440, W, H], 21, { edge: 2, pale: .28, tooth: .9 });
  const strata = new Path2D();
  for (let i = 0; i < 150; i++) {
    const x = W * rand(), y = 446 + 96 * rand();
    strata.addPath(new Path2D(`M${x} ${y}q${18 * rand()} ${6 * rand()} ${16 + 40 * rand()} ${8 * rand() - 2}`));
  }
  hatch(c, BED, strata, wash(C.ink, .5));
  concrete(c);
}));

/** The cut face of the wall, with the pipe, the wheel's chamber and the way out hollowed from it. */
function concrete(c: Pen) {
  const rand = brushRandom(88);
  washed(c, WALL, stone, [420, 118, 864, 540], 33, { edge: 0, pale: .66, tooth: .22 });
  c.save();
  c.clip(WALL);
  for (let i = 0; i < 520; i++) {
    const x = 420 + 440 * rand(), y = 120 + 420 * rand(), r = .7 + 2 * rand() ** 2;
    dot(c, x, y, r, wash(i % 3 ? mix(stone, C.ink, .5) : C.paper, .5));
  }
  for (let y = 150; y < 500; y += 33) line(c, `M420 ${y}H880`, wash(C.ink, .16), .9);
  c.restore();
  line(c, WALL, mix(stone, C.ink, .78), 2.6);
  const dark = mix(steel, C.ink, .5), bare = mix(C.paper, steel, .3);
  const hollow = (width: number, ink: string) => {
    for (const d of [PIPE, DRAFT]) line(c, d, ink, width);
    line(c, "M615 300V400", ink, width * .42);
    c.beginPath();
    c.roundRect(615 - 66 - (width - 48) / 2, 368 - (width - 48) / 2, 132 + width - 48, 66 + width - 48, 14);
    c.roundRect(615 - 50 - (width - 48) / 2, 268 - (width - 48) / 2, 100 + width - 48, 54 + width - 48, 8);
    c.fillStyle = ink;
    c.fill();
  };
  c.save();
  c.clip(WALL);
  c.lineCap = "butt";
  hollow(56, dark);
  hollow(48, bare);
  c.restore();
  // The gate's slot, up to a winch on the crest.
  c.fillStyle = dark;
  c.fillRect(429, 160, 14, 118);
  c.fillStyle = bare;
  c.fillRect(431, 162, 10, 116);
  washed(c, new Path2D("M423 118V96H452V118Z"), steel, [423, 96, 452, 118], 4, { edge: 1.6 });
}

/** Water in a pipe: deep at its sides, with fine streaks that run along it. `flow` counts the units gone by. */
function current(c: Pen, d: string, length: number, upTo: number, flow: number) {
  const path = new Path2D(d);
  c.save();
  c.setLineDash([length * upTo, 999]);
  for (const [w, ink] of [[47, mix(lake, C.ink, .2)], [38, mix(lake, C.paper, .06)], [24, mix(lake, C.paper, .2)]] as const) line(c, path, ink, w);
  c.lineCap = "round";
  if (upTo >= 1) for (let i = 0; i < 9; i++) {
    const off = (i - 4) * 4.6, dash = 14 + (i * 37) % 31;
    c.save();
    c.translate(off * .3, off);
    c.setLineDash([dash, 74 - dash, dash * .4, 40]);
    c.lineDashOffset = -flow * (1.12 - .012 * (i - 4) ** 2) - i * 47;
    line(c, path, wash(foam, i % 3 ? .55 : .85), i % 3 ? .9 : 1.5);
    c.restore();
  }
  c.restore();
}

export interface Working {
  /** Film seconds, for the lake's drifting light. */
  t: number;
  /** The gate, from 0 shut to 1 lifted clear. */
  gate: number;
  /** How far the water has come: 0 at the gate, 1 at the turbine, 2 out in the river. */
  reach: number;
  /** Units of water that have run through, for its streaks. */
  flow: number;
  /** Full turns of the turbine. */
  turn: number;
}

/** The whole valley at one moment, in the frame's own coordinates. */
export function dam(c: Pen, { t, gate, reach, flow, turn }: Working) {
  c.drawImage(valley(), 0, 0, W, H);
  // Light drifts on the lake. Once the gate is up, water is drawn towards it.
  c.save();
  c.clip(LAKE_CUT);
  for (let i = 0; i < 26; i++) {
    const v = ((i * .618) % 1) ** 1.2, y = LAKE + 12 + 300 * v, x = ((i * 173 + t * (5 + i % 4)) % 470) - 40;
    line(c, `M${x} ${y}q14 ${-3 * Math.sin(t + i)} ${26 + i % 5 * 7} 0`, wash(foam, .34 * (1 - .6 * v)), 1.3);
  }
  if (gate > 0) for (let i = 0; i < 16; i++) {
    const a = Math.PI + (i % 8 - 3.5) * .33, far = 1 - (flow / 210 + i * .377) % 1, r = 24 + 130 * far;
    const x = 418 + r * Math.cos(a), y = 300 + r * Math.sin(a), l = 9 + 14 * (1 - far);
    line(c, `M${x} ${y}l${-l * Math.cos(a)} ${-l * Math.sin(a)}`, wash(foam, .8 * gate * (1 - far) * clamp(8 * far)), 2);
  }
  c.restore();

  const down = clamp(reach), out = clamp(reach - 1);
  c.save();
  c.lineCap = "butt";
  if (down > 0) {
    current(c, PIPE, PIPE_LENGTH, down, flow);
    if (down < 1) {
      // The front of the rush is all foam.
      const u = down, [x, y] = [420, 505, 505, 566].map((x, i) => [x, [300, 300, 402, 402][i]]).reduce((s, p, i) => {
        const b = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3][i];
        return [s[0] + b * p[0], s[1] + b * p[1]];
      }, [0, 0]);
      for (let i = 0; i < 26; i++) dot(c, x + 13 * Math.sin(i * 7 + t * 9), y + 20 * Math.sin(i * 3.1 + t * 5), 3 + i % 4 * 1.6, wash(foam, .75));
    }
  }
  if (out > 0) {
    c.fillStyle = mix(lake, C.paper, .06);
    c.globalAlpha *= clamp(out * 4);
    c.beginPath();
    c.roundRect(549, 368, 132, 66, 14);
    c.fill();
    c.restore();
    c.save();
    c.lineCap = "butt";
    c.clip(WALL);
    current(c, DRAFT, DRAFT_LENGTH, out, flow);
  }
  c.restore();
  if (out > .8) {
    const k = clamp((out - .8) * 5);
    for (let i = 0; i < 110; i++) {
      const u = (flow / 260 + i * .618) % 1, r = (1.4 + i % 5 * 1.1) * (1 - .4 * u);
      dot(c, 846 + 118 * u, RIVER + 4 + 50 * (1 - .7 * u) * Math.abs(Math.sin(i * 5)) - 7 * Math.sin(u * Math.PI) * Math.abs(Math.sin(i * 2 + t * 3)), r, wash(foam, .8 * k * (1 - u)));
    }
  }

  generator(c, 615, 295, turn);
  runner(c, WHEEL.x, WHEEL.y, WHEEL.width, turn);

  // The gate slides up in its slot, on a rod.
  const lift = 52 * gate;
  line(c, `M436 118V${274 - lift}`, mix(steel, C.ink, .55), 3);
  c.drawImage(cached("gate", () => plate(24, 60, p => {
    const slab = new Path2D("M4 4H20V56H4Z");
    washed(p, slab, mix(steel, C.ink, .1), [4, 4, 20, 56], 5, { edge: 2, pale: .15 });
    line(p, "M4 17H20M4 30H20M4 43H20", wash(C.ink, .6), 1.4);
  })), GATE.x - 12, 270 - lift, 24, 60);
}

/** A turbine wheel from the side: curved blades between two rims, its shaft upwards. */
function runner(c: Pen, x: number, y: number, width: number, turn: number) {
  const a = turn * TURN, r = width / 2 - 3, ink = mix(steel, C.ink, .72), n = 11;
  c.save();
  c.translate(x, y);
  // Two bands wind round the shaft, so that its turning shows.
  c.save();
  c.beginPath();
  c.rect(-8, -112, 16, 88);
  fill(c, "M-8-112H8V-20H-8Z", mix(steel, C.paper, .35));
  c.clip();
  for (let i = -1; i < 6; i++) {
    const s = ((i + turn * 2) % 6 + 6) % 6 * 22 - 128;
    line(c, `M-10 ${s + 9}L10 ${s - 9}`, mix(steel, C.ink, .4), 6);
  }
  c.restore();
  line(c, "M-8-112V-22M8-112V-22", ink, 2);
  const back = new Path2D();
  back.ellipse(0, -22, r, 7, 0, 0, TURN);
  back.ellipse(0, 22, r * .8, 6, 0, 0, TURN);
  fill(c, new Path2D(`M${-r}-22L${-r * .8} 22H${r * .8}L${r}-22Z`), wash(mix(steel, C.ink, .55), .55));
  const blades = Array.from({ length: n }, (_, i) => {
    const b = a + i * TURN / n;
    return { b, z: Math.cos(b) };
  }).sort((p, q) => p.z - q.z);
  for (const { b, z } of blades) {
    // The foot of a blade trails its top.
    const edge = (lag: number) => {
      let d = "";
      for (let j = 0; j <= 8; j++) {
        const u = j / 8, w = b - .75 * u * u - lag;
        d += `${j ? "L" : "M"}${-r * lerp(1, .8, u) * Math.sin(w)} ${lerp(-22, 22, u) + 6 * Math.cos(w)}`;
      }
      return d;
    };
    const front = edge(0), rear = edge(.3).split(/(?=[ML])/).reverse().join("").replace(/[ML]/g, "L");
    const blade = new Path2D(front + rear + "Z");
    fill(c, blade, mix(mix(steel, C.ink, .45), C.paper, z > 0 ? .28 + .5 * z : 0));
    line(c, blade, ink, z > 0 ? 1.6 : .8);
  }
  for (const [cy, rx, ry, h] of [[-26, r + 2, 7.5, 8], [20, r * .8 + 2, 6.5, 5]]) {
    const band = new Path2D(`M${-rx} ${cy}A${rx} ${ry} 0 0 0 ${rx} ${cy}V${cy + h}A${rx} ${ry} 0 0 1 ${-rx} ${cy + h}Z`);
    fill(c, band, mix(steel, C.paper, .3));
    line(c, band, ink, 1.6);
  }
  const top = new Path2D();
  top.ellipse(0, -26, r + 2, 7.5, 0, 0, TURN);
  fill(c, top, mix(steel, C.paper, .52));
  line(c, top, ink, 1.6);
  fill(c, "M-8-44H8V-27Q0-23-8-27Z", mix(steel, C.paper, .35));
  line(c, "M-8-44V-27Q0-23 8-27V-44", ink, 1.8);
  c.restore();
}

/** What the wheel drives: a drum of magnets turning between two coils. */
function generator(c: Pen, x: number, y: number, turn: number) {
  const ink = mix(steel, C.ink, .7);
  c.save();
  c.translate(x, y);
  const drum = new Path2D("M-28-20H28V20H-28Z");
  fill(c, drum, mix(steel, C.ink, .2));
  c.save();
  c.clip(drum);
  for (let i = 0; i < 10; i++) {
    const b = turn * TURN + i * TURN / 10;
    if (Math.cos(b) < 0) continue;
    const w = 9 * Math.cos(b);
    c.fillStyle = i % 2 ? mix(steel, C.paper, .62) : mix(steel, C.paper, .3);
    c.fillRect(-28 * Math.sin(b) - w / 2, -20, w, 40);
  }
  c.restore();
  line(c, drum, ink, 1.8);
  for (const s of [-1, 1]) {
    const coil = new Path2D(`M${s * 32}-22H${s * 46}V22H${s * 32}Z`);
    fill(c, coil, mix(C.energy, C.paper, .2));
    for (let i = -18; i < 22; i += 5) line(c, `M${s * 32} ${i}H${s * 46}`, wash(C.ink, .5), 1);
    line(c, coil, ink, 1.8);
  }
  c.restore();
}
