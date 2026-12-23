// The paradox at the threshold: cells copy several billion letters for one mistake
// with a proofreading machine, and the machine's own instructions need that care.
import type { Pen } from "../../sims/illustration";
import { bloom, fill, grain, hatch, line, plate } from "../../sims/illustration";
import { FONT } from "../../sims/lib";
import type { Moments } from "../film";
import { C, W, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { tr } from "../../i18n";

const DNA = "ATGC", PAIRED = "TACG";
/** The same luck for the same place, every time: an even number from 0 to 1. */
const luck = (i: number, j = 0) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const letterAt = (i: number, j = 0) => Math.floor(luck(i, j) * 4);

let sheet: HTMLCanvasElement | undefined;
/** Lay a whole finished picture over the last one. Fading its marks one by one would show each through the next. */
export function blend(c: Pen, alpha: number, paint: (c: Pen) => void) {
  if (alpha >= 1) return paint(c);
  if (alpha <= 0) return;
  sheet ??= document.createElement("canvas");
  sheet.width = c.canvas.width;
  sheet.height = c.canvas.height;
  const over = sheet.getContext("2d")!;
  over.setTransform(c.getTransform());
  over.lineCap = over.lineJoin = "round";
  paint(over);
  faded(c, alpha, () => c.drawImage(sheet!, 0, 0, W, 540));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = {
    start: m("paradox", "今天的细胞", "Cells today"),
    coli: m("paradox", "大肠杆菌", "When E. coli"),
    many: m("paradox", "几十亿个字母", "several billion letters"),
    one: m("paradox", "平均才错一个", "about one of them wrong"),
    machine: m("paradox", "因为它有", "because it has"),
    long: m("paradox", "校对机器自己", "The instructions for that"),
    without: m("paradox", "没有机器", "Without the machinery"),
    careless: m("paradox", "就抄不准", "you can't copy them"),
    gone: m("paradox", "又留不住说明书", "you can't keep the instructions"),
    early: m("paradox", "最早的生命", "So how did early life"),
  };
  if (t < p.machine + .8) river(c, t, p);
  if (t >= p.machine + .1) blend(c, ease(t, p.machine + .1, .7), c => workshop(c, t, p));
}
type Plan = Record<"start" | "coli" | "many" | "one" | "machine" | "long" | "without" | "careless" | "gone" | "early", number>;

// A river of letters pours out of a bacterium towards the viewer. Depth runs
// from 1 at the bottom of the frame to FAR at the cell.
const FAR = 11, LANES = 27, GAP = .115, SPEED = .62;
const height = (z: number) => 138 + 425 / z;
const middle = (z: number) => 700 - 225 / z - 120 * Math.sin(z * .95 + .5) / z ** .8;
const lane = (n: number, z: number) => middle(z) + (n - (LANES - 1) / 2) * 41 / z;

const bed = () => cached("threshold-river", () => plate(W, 540, c => {
  c.drawImage(ground(), 0, 0, W, 540);
  const water = new Path2D();
  for (let z = .85; z <= FAR; z *= 1.03) water.lineTo(lane(-1.2, z), height(z));
  for (let z = FAR; z >= .85; z /= 1.03) water.lineTo(lane(LANES + .2, z), height(z));
  water.closePath();
  fill(c, water, mix(C.membrane, C.paper, .84));
  c.save();
  c.clip(water);
  bloom(c, 160, 520, 260, 90, C.membrane, .16, 5);
  bloom(c, 800, 500, 240, 120, C.membrane, .12, 13);
  bloom(c, 620, 240, 160, 60, C.membrane, .16, 23);
  grain(c, water, .5);
  c.restore();
  line(c, water, wash(C.membrane, .5), 1.4);
}));

const rod = () => cached("threshold-coli", () => plate(330, 150, c => {
  const body = new Path2D();
  body.roundRect(18, 22, 294, 104, 52);
  fill(c, body, mix(C.ok, C.paper, .72));
  c.save();
  c.clip(body);
  bloom(c, 120, 112, 150, 40, C.ok, .36, 8);
  bloom(c, 270, 92, 80, 50, C.ok, .3, 19);
  grain(c, body, .7);
  // The chromosome, one long loop crumpled into the middle.
  let d = "";
  for (let i = 0; i <= 420; i++) {
    const a = i * Math.PI / 210;
    const x = 165 + 74 * Math.cos(a) + 24 * Math.sin(13 * a) + 9 * Math.cos(29 * a), y = 74 + 20 * Math.sin(a) + 13 * Math.cos(17 * a) + 5 * Math.sin(31 * a);
    d += `${d ? "L" : "M"}${x} ${y}`;
  }
  line(c, d, wash(C.ink, .6), 1.1);
  c.restore();
  line(c, body, mix(C.ok, C.ink, .6), 2.6);
  const inner = new Path2D();
  inner.roundRect(24, 28, 282, 92, 46);
  line(c, inner, wash(mix(C.ok, C.ink, .5), .6), 1);
}));

function river(c: Pen, t: number, p: Plan) {
  c.drawImage(bed(), 0, 0, W, 540);
  // Tails first, so that the body and then the letters lie over them.
  for (let k = 0; k < 4; k++) {
    let d = "";
    for (let i = 0; i <= 40; i++) d += `${d ? "L" : "M"}${826 + i * 3.4} ${114 + k * 9 + (k - 1.5) * i * .5 + Math.min(1, i / 8) * 7 * Math.sin(i * .42 - t * 6 + k * .7)}`;
    line(c, d, wash(mix(C.ok, C.ink, .45), .8), 1.6);
  }
  c.drawImage(rod(), 540, 50, 330, 150);
  const moved = (t - p.start) * SPEED;
  const wrongRow = 8 * Math.round((2.4 + (p.one + .2 - p.start) * SPEED) / GAP / 8), wrongLane = 16;
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = Math.floor((FAR + moved) / GAP); i * GAP - moved > .8; i--) {
    const z = i * GAP - moved;
    // Far away the lines close up. The ones between fade in as they come near.
    const reach = i % 2 ? 1.45 : i % 4 ? 2.9 : i % 8 ? 5.4 : FAR, near = clamp((reach - z) / reach / .22);
    if (!near) continue;
    c.font = `600 ${36 / z}px ${FONT}`;
    const shown = near * (z > 4 ? .8 : 1);
    for (let n = 0; n < LANES; n++) {
      const x = lane(n, z), wrong = i === wrongRow && n === wrongLane;
      if (x < -30 || x > W + 30 || wrong && t > p.one) continue;
      c.globalAlpha = shown * (.68 + .32 * luck(i, n + 50));
      c.fillStyle = C.ink;
      c.fillText(DNA[letterAt(i, n)], x, height(z));
    }
  }
  c.restore();
  const z = wrongRow * GAP - moved;
  if (t > p.one && z > .7) {
    const k = ease(t, p.one, .4), s = 40 / z * lerp(1, 1.3, k), x = lane(wrongLane, z), y = height(z);
    faded(c, k, () => {
      c.beginPath();
      c.roundRect(x - s / 2, y - s / 2, s, s, s * .15);
      c.fillStyle = C.selfish;
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = C.ink;
      c.stroke();
      say(c, DNA[(letterAt(wrongRow, wrongLane) + 1) % 4], x, y + 1, { size: s * .8, weight: 700, color: C.paper, halo: false });
    });
  }
  say(c, tr("大肠杆菌", "E. coli"), 700, 48, { size: 22, weight: 600, alpha: ease(t, p.coli, .4) });
  // The numbers are gone before the next page of letters comes up under them.
  const kept = 1 - ease(t, p.machine - .1, .3), red = ease(t, p.one, .4) * kept;
  say(c, tr("几十亿", "several billion"), 262, 176, { size: 44, weight: 700, alpha: ease(t, p.many, .5) * kept });
  if (!red) return;
  say(c, "1", 262, 114, { size: 54, weight: 700, color: C.selfish, alpha: red });
  faded(c, red, () => line(c, "M96 146H428", C.ink, 3));
}

// The instructions are one long thread of letters, folded into lines like a page.
const COLS = 22, LINES = 12, CELL = 14, PITCH = 23, PAGE = { x: 58, y: 128 };
const HOME: [number, number] = [748, 254], HUB: [number, number] = [494, 254], HOOP = 100;
/** Where the first wrong letter goes in, counted along the top line. */
const SLIP = 8;

const machine = () => cached("threshold-machine", () => plate(340, 320, c => {
  const body = new Path2D("M58 96C40 44 92 12 144 26C176 4 246 6 274 40C318 54 328 98 312 128C334 158 330 214 304 238C296 288 232 314 184 296C132 318 66 300 52 252C18 230 14 182 34 152C22 130 32 106 58 96Z");
  const edge = mix(C.machine, C.ink, .66);
  fill(c, body, mix(C.machine, C.paper, .42));
  c.save();
  c.clip(body);
  bloom(c, 110, 280, 170, 70, C.machine, .8, 7);
  bloom(c, 280, 90, 90, 80, C.machine, .6, 31);
  bloom(c, 270, 280, 110, 60, edge, .3, 53);
  grain(c, body, .8);
  const folds = new Path2D();
  for (let i = 0; i < 9; i++) {
    folds.moveTo(196 + i * 11, 20 + i * 2);
    folds.quadraticCurveTo(236 + i * 9, 52, 232 + i * 10, 92);
    folds.moveTo(60 + i * 12, 300);
    folds.quadraticCurveTo(66 + i * 12, 268, 96 + i * 13, 244);
  }
  hatch(c, body, folds, wash(edge, .6));
  // The groove the strands run through.
  const groove = new Path2D("M0 104C60 92 280 92 340 104V226C280 238 60 238 0 226Z");
  fill(c, groove, mix(C.machine, C.paper, .66));
  grain(c, groove, .25);
  line(c, groove, edge, 2.6);
  c.restore();
  line(c, body, edge, 3);
}));

/** One jaw of the cutter, hinged at (0, 0) with its cutting tip hanging below on the right. */
const jaw = () => cached("threshold-jaw", () => plate(60, 90, c => {
  const b = new Path2D("M38 6C50 8 52 20 42 26C26 36 26 52 48 78C20 76 4 56 8 34C11 16 24 4 38 6Z");
  fill(c, b, mix(C.machine, C.ink, .12));
  grain(c, b, .7);
  line(c, b, mix(C.machine, C.ink, .75), 2.4);
  line(c, "M40 15h.1", mix(C.machine, C.ink, .75), 5);
}));

/** The machine's cutter, for a machine at (0, 0): its jaws lowered by `reach` and shut by `bite`. */
function cutter(c: Pen, reach: number, bite: number) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(0, -120 + 34 * reach);
    c.scale(side, 1);
    c.rotate(.42 - .42 * bite);
    c.drawImage(jaw(), -44, -14, 60, 90);
    c.restore();
  }
}

const FAR_ZOOM = .5;
/** Where the camera ends: the loop on the far side of a gap, early life on the near side. */
const LOOKOUT: [number, number] = [HUB[0] - 244 / FAR_ZOOM, HUB[1] + 18 / FAR_ZOOM];

function workshop(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, W, 540);
  const u = t - p.machine - .3;
  // Along the strand: forward, one mistake, stop, back, cut, mend, on again.
  const head = u < 1 ? 4.4 + Math.max(0, u) * (SLIP - 3.6) : u < 1.3 ? SLIP + .8
    : u < 2.35 ? lerp(SLIP + .8, SLIP, ease(u, 1.3, .3)) : SLIP + (u - 2.35) * 3;
  const pull = ease(t, p.long + .3, 1.8), leave = ease(t, p.early - .1, 2.4);
  const zoom = 3.7 * (1.06 / 3.7) ** pull * (FAR_ZOOM / 1.06) ** leave;
  const x = lerp(lerp(PAGE.x + (lerp(SLIP, head, .5) + .5) * CELL, 470, pull), LOOKOUT[0], leave);
  const y = lerp(lerp(PAGE.y - 4, 256, pull), LOOKOUT[1], leave);
  const noMachine = ease(t, p.without + .1, .7), broken = ease(t, p.careless, .6);
  const errors = clamp((t - p.careless) / 1.2), fallen = clamp((t - p.gone) / 1.7);
  const waver = Math.sin(t * 2.2);
  camera(c, x, y, zoom, () => {
    if (leave) {
      c.save();
      c.translate(...LOOKOUT);
      c.scale(1 / FAR_ZOOM, 1 / FAR_ZOOM);
      c.translate(-480, -270);
      c.globalAlpha = clamp(leave * 4);
      c.drawImage(chasm(), 0, 0, W, 540);
      first(c, t, p);
      c.restore();
    }
    thread(c, fallen * (.72 + .14 * waver * leave));
    letters(c, 1, LINES, lerp(.5, 1, pull), errors, fallen);
    // The machine keeps its size on screen while the page shrinks away behind it.
    // On its way to its own place it travels steadily across the screen, not across the shrinking page.
    const k = ease(pull, .1, .9), seen = (from: number, to: number, middle: number) => middle + lerp((from - middle) * zoom, (to - middle) * 1.06, k) / zoom;
    const [mx, my] = pull < 1 ? [seen(PAGE.x + (head + .5) * CELL, HOME[0], x), seen(PAGE.y - 7.5, HOME[1], y)] : HOME;
    const size = .257 * (.78 / .257) ** pull;
    const shake = u > 1 && u < 1.3 ? Math.sin(u * 70) * .5 : 0;
    const body = (paint: () => void) => faded(c, 1 - noMachine * (.72 - .16 * waver * leave), () => {
      c.save();
      c.translate(mx + shake, my + 3 * pull * Math.sin(t * 1.7));
      c.scale(size, size);
      paint();
      c.restore();
    });
    body(() => c.drawImage(machine(), -172, -165, 340, 320));
    letters(c, 0, 1, 1, errors, fallen);
    if (pull < 1) faded(c, 1 - pull * 1.4, () => copying(c, u, head));
    body(() => cutter(c, ease(u, 1.35, .25) * (1 - ease(u, 1.85, .4)), ease(u, 1.62, .12) * (1 - ease(u, 2.2, .3))));
    hoop(c, t, ease(t, p.long + 1.7, .7), fallen, -1);
    hoop(c, t, ease(t, p.long + 2.2, .7), broken, 1);
    const names = ease(t, p.long + 1.6, .5) * (1 - clamp(leave * 6));
    say(c, tr("校对机器的说明书", "the machine's instructions"), 212, 94, { size: 22, weight: 600, alpha: names });
    say(c, tr("校对机器", "proofreading machine"), HOME[0], 94, { size: 22, weight: 600, alpha: names });
    say(c, tr("造出", "builds"), HUB[0], HUB[1] - HOOP - 24, { size: 21, weight: 700, alpha: ease(t, p.long + 2, .4) * (1 - ease(fallen, 0, 1)) });
    say(c, tr("抄准", "copies it exactly"), HUB[0], HUB[1] + HOOP + 26, { size: 21, weight: 700, alpha: ease(t, p.long + 2.5, .4) * (1 - broken) });
  });
  // Why the new row is not the same as the old one.
  say(c, tr("A 配 T，G 配 C", "A pairs with T, G with C"), 300, 84, { size: 34, weight: 700, alpha: ease(u, .1, .4) * (1 - ease(pull, 0, .25)) });
  if (!leave) return;
  say(c, "?", 394, 196 + 3 * waver, { size: 150, weight: 700, serif: true, halo: false, alpha: ease(t, p.early + 1.9, .7), color: C.ink });
}

/** The page itself. `blank` is how far it has faded to an empty outline. */
function thread(c: Pen, blank: number) {
  const right = PAGE.x + COLS * CELL, bend = PITCH / 2;
  let d = `M${PAGE.x} ${PAGE.y}`;
  for (let r = 0; r < LINES; r++) {
    const y = PAGE.y + r * PITCH, back = r % 2;
    d += `H${back ? PAGE.x : right}`;
    if (r < LINES - 1) d += `A${bend} ${bend} 0 0 ${back ? 0 : 1} ${back ? PAGE.x : right} ${y + PITCH}`;
  }
  c.save();
  c.lineCap = "butt";
  line(c, d, mix(mix(C.membrane, C.ink, .35), C.paper, blank), 17);
  line(c, d, mix(C.membrane, C.paper, lerp(.84, .97, blank)), 15.6);
  c.restore();
}

/** Lines of the page. `errors` turns some letters wrong, and `fallen` drops them all off the thread. */
function letters(c: Pen, from: number, to: number, alpha: number, errors: number, fallen: number) {
  const base = c.globalAlpha * alpha;
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `600 12.4px ${FONT}`;
  for (let r = from; r < to; r++) for (let i = 0; i < COLS; i++) {
    const own = luck(i + 3, r + 9), wrong = own < errors * .4;
    const drop = clamp(fallen * 2 - luck(i, r + 40));
    if (drop >= 1) continue;
    c.save();
    c.globalAlpha = base * (1 - drop);
    c.translate(PAGE.x + (i + .5) * CELL + drop * 26 * (own - .5), PAGE.y + r * PITCH + 80 * drop * drop);
    c.rotate(drop * 3 * (own - .5));
    if (wrong) {
      c.fillStyle = C.selfish;
      c.beginPath();
      c.roundRect(-6.6, -7, 13.2, 14, 2);
      c.fill();
    }
    c.fillStyle = wrong ? C.paper : C.ink;
    c.fillText(DNA[(letterAt(i, r) + Number(wrong)) % 4], 0, .7);
    c.restore();
  }
  c.restore();
}

/** The new strand growing over the top line, seen through the machine. */
function copying(c: Pen, u: number, head: number) {
  const y = PAGE.y - 15.4, at = (i: number) => PAGE.x + (i + .5) * CELL;
  const last = u < 2.3 ? Math.min(head, SLIP - .5 + (u > .85 && u < 1.75 ? 1 : 0)) : head;
  const strand = new Path2D();
  strand.rect(PAGE.x - 40, y - 7.4, at(Math.min(COLS - 1, last)) + 5.8 - PAGE.x + 40, 14.8);
  fill(c, strand, C.paper);
  line(c, strand, C.inkSoft, .6);
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `600 12.4px ${FONT}`;
  for (let i = 0; i < COLS; i++) {
    // Each letter drops in as the machine reaches its place. The mended one waits for the cut.
    const here = i < SLIP ? (i + .5 - 4.4) / (SLIP - 3.6) : i === SLIP ? 1.95 : 2.35 + (i - SLIP - .5) / 3;
    const k = ease(u, here - .22, .24);
    if (!k) continue;
    c.globalAlpha = k;
    c.fillStyle = C.ink;
    c.fillText(PAIRED[letterAt(i)], at(i), y + .7 - 14 * (1 - k));
  }
  c.restore();
  const wrong = ease(u, .78, .22), cut = ease(u, 1.72, .5);
  if (wrong && cut < 1) {
    c.save();
    c.globalAlpha *= wrong * (1 - cut * cut);
    c.translate(at(SLIP) - 20 * cut, y - 2 - 14 * (1 - wrong) - 34 * cut);
    c.rotate(-.16 - 1.2 * cut);
    c.fillStyle = C.selfish;
    c.beginPath();
    c.roundRect(-7, -7.4, 14, 14.8, 2);
    c.fill();
    c.strokeStyle = C.ink;
    c.lineWidth = .5;
    c.stroke();
    c.restore();
    c.save();
    c.globalAlpha *= wrong * (1 - cut * cut);
    c.translate(at(SLIP) - 20 * cut, y - 2 - 14 * (1 - wrong) - 34 * cut);
    c.rotate(-.16 - 1.2 * cut);
    say(c, PAIRED[(letterAt(SLIP) + 1) % 4], 0, .7, { size: 12.4, weight: 700, color: C.paper, halo: false });
    c.restore();
  }
}

/** One of the two arrows that chase each other: over the top to the machine (-1), or back underneath (1). */
function hoop(c: Pen, t: number, k: number, broken: number, side: -1 | 1) {
  if (!k) return;
  const from = side < 0 ? Math.PI * 1.1 : Math.PI * .1, sweep = Math.PI * .8;
  const at = (a: number): [number, number] => [HUB[0] + HOOP * Math.cos(a), HUB[1] + HOOP * Math.sin(a)];
  const point = (q: number) => at(from + sweep * q);
  const [x0, y0] = point(0), [x1, y1] = point(1);
  const d = `M${x0} ${y0}A${HOOP} ${HOOP} 0 0 1 ${x1} ${y1}`;
  const ink = side < 0 ? mix(C.membrane, C.ink, .2) : mix(C.machine, C.ink, .2);
  const tip = (alpha: number) => faded(c, alpha, () => {
    c.save();
    c.translate(x1, y1);
    c.rotate(from + sweep + Math.PI / 2 - .12);
    line(c, "M-19-14L4 0L-19 14", ink, 7);
    c.restore();
  });
  faded(c, 1 - broken, () => {
    drawn(c, d, HOOP * sweep, k, ink, 7);
    tip(ease(k, .85, .15));
    if (k < 1) return;
    const [x, y] = point((t * .55 + (side + 1) / 4) % 1);
    c.beginPath();
    c.arc(x, y, 7.5, 0, 7);
    c.fillStyle = C.paper;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = ink;
    c.stroke();
  });
  if (broken) faded(c, broken * .55, () => {
    c.save();
    c.setLineDash([2, 13]);
    line(c, d, ink, 6);
    c.restore();
    tip(1);
  });
}

const chasm = () => cached("threshold-chasm", () => plate(W, 540, c => {
  const near = new Path2D("M-20 336C60 330 130 340 196 334C236 331 270 331 286 338C304 347 291 364 294 386C298 414 276 430 281 458C285 486 268 500 272 560H-20Z");
  const far = new Path2D("M980 330C880 338 790 328 690 334C610 338 556 330 512 336C492 343 503 362 499 384C495 408 514 430 510 458C507 482 524 504 520 560H980Z");
  const earth = mix(C.energy, C.ink, .46), haze = mix(C.membrane, C.ink, .25);
  // Ridges far off, and the drop between the two edges.
  const ridge = new Path2D("M-20 330C70 300 130 262 210 284C290 306 330 330 400 322C480 312 540 250 640 262C740 274 800 236 980 270V560H-20Z");
  fill(c, ridge, mix(haze, C.paper, .87));
  c.save();
  c.clip(ridge);
  bloom(c, 640, 300, 260, 44, haze, .1, 41);
  bloom(c, 190, 310, 200, 34, haze, .1, 45);
  bloom(c, 395, 520, 190, 130, haze, .3, 5);
  bloom(c, 395, 560, 160, 90, haze, .4, 9);
  grain(c, ridge, .3);
  c.restore();
  for (const [side, x, face, wall] of [[near, 140, 290, 1], [far, 760, 503, -1]] as const) {
    fill(c, side, mix(earth, C.paper, .7));
    c.save();
    c.clip(side);
    bloom(c, x, 344, 330, 18, C.ok, .3, 6);
    bloom(c, x + 60 * wall, 440, 230, 50, earth, .3, 16);
    bloom(c, x + 120 * wall, 500, 200, 80, earth, .34, 26);
    grain(c, side, .7);
    const cuts = new Path2D();
    for (let i = 0; i < 40; i++) {
      const y = 350 + i * 4.8, long = 18 + 44 * luck(i, 3);
      cuts.moveTo(face + 12 * wall, y);
      cuts.quadraticCurveTo(face - long * .5 * wall, y + 2, face - long * wall, y + 11);
    }
    hatch(c, side, cuts, wash(C.ink, .55));
    c.restore();
    line(c, side, mix(earth, C.ink, .65), 2.4);
  }
}));

/** The first copier: a handful of letters, creeping up to the edge and looking across. */
const SMALL = [2, 1, 0, 0, 2, 1, 2, 0, 1];
function first(c: Pen, t: number, p: Plan) {
  const reach = lerp(48, 142, ease(t, p.early + .7, 2.4)) + 3 * Math.sin(t * 1.3), y = 316;
  const spot = (i: number): [number, number] => {
    const over = Math.max(0, i - 6) * ease(t, p.early + 2.6, .8);
    return [reach + i * 18, y + 3.4 * Math.sin(i * .9 - t * 3) - over * (5 + 3 * Math.sin(t * 1.6))];
  };
  let d = "";
  SMALL.forEach((_, i) => d += `${i ? "L" : "M"}${spot(i).join(" ")}`);
  line(c, d, mix(C.membrane, C.ink, .35), 25);
  line(c, d, mix(C.membrane, C.paper, .8), 22.4);
  SMALL.forEach((l, i) => say(c, "AUGC"[l], ...spot(i), { size: 17.5, weight: 700, halo: false }));
  say(c, tr("最早的生命", "early life"), reach + 72, y - 36, { size: 24, weight: 700, alpha: ease(t, p.early + 1, .5) });
}
