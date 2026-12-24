// A sharp fold in a pass full of mist. The same stretch of chain makes
// the same two bends in different orders. Neither route is an observation.
import { bloom, brushRandom, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chain, ribosome } from "../molecules";
import { ribbon, type Point } from "../molecules-art";
import { paint as relatives } from "./relatives";
import { model } from "./relatives-fold";
import { paint as recap } from "./recap";
import { depths } from "./water-art";

const { sin, cos, PI } = Math;
const jade = mix(C.membrane, C.ok, .47), stone = mix(C.ink, jade, .29);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("notpath", zh, en);
  return {
    start: m("notpath"), known: at("知道了谷底", "knowing where the bottom"),
    fog: at("还不等于", "doesn't mean"), down: at("一路滑下去", "how the chain gets there"),
    cell: at("在细胞里", "Inside a cell"), out: at("那条链子", "as it comes out"),
    first: at("先拐哪个弯", "which bend comes first"), next: at("再拐哪个弯", "and which comes next"),
    most: at("很多时候", "For most proteins"), unknown: at("还没有人", "nobody can say yet"),
    end: m.end("notpath"), recap: m("recap"),
  };
}
type Plan = ReturnType<typeof plan>;

// Distant ridges fade into the paper. Keep the line of the nearest slope
// dark all the way to the floor so the eye can find the low point.
function hills(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 333, 66, 620, 287, C.membrane, .17, 378);
  bloom(c, 609, 163, 420, 182, C.paper, .72, 381);
  const random = brushRandom(344);
  for (let i = 0; i < 4; i++) {
    const ridge = new Path2D();
    ridge.moveTo(0, H);
    let rough = 0;
    for (let x = 0; x <= W + 4; x += 4) {
      rough = rough * .78 + 9 * (random() - .5);
      const h = 87 + i * 67 + 39 * sin(x * .013 + i * 3.7) + 17 * sin(x * .033 - i * 1.4);
      ridge.lineTo(x, h + rough + 66 * sin(PI * x / W) - .42 * Math.abs(x - 480));
    }
    ridge.lineTo(W, H);
    fill(c, ridge, mix(C.paper, jade, .18 + .1 * i));
    c.save();
    c.clip(ridge);
    for (let j = 0; j < 20; j++) {
      const x = random() * W, y = random() * 310;
      c.save();
      c.translate(x, y);
      c.rotate((x - 480) * .0016);
      bloom(c, 0, 0, 29 + 83 * random(), 98 + 135 * random(), j % 3 ? C.paper : stone, .21, 31 + j);
      c.restore();
    }
    bloom(c, 465, 206 + 62 * i, 607, 97, C.paper, .87, 217 + i);
    grain(c, ridge, .44);
    c.restore();
  }
  bloom(c, 480, 389, 291, 300, C.paper, .96, 22);
  bloom(c, 532, 378, 247, 165, C.paper, .88, 234);
  bloom(c, 478, 462, 172, 61, C.energy, .21, 417);
}

const rim = "M-4 21Q43 40 69 112T145 183C194 185 177 302 245 321Q275 327 288 361C324 438 377 466 480 466C575 466 625 439 654 398Q679 343 729 334C767 323 774 227 824 216Q861 210 891 116T964 51";
function valley(c: Pen) {
  const wall = new Path2D(rim + "V544H-4Z");
  fill(c, wall, mix(jade, C.paper, .39));
  const random = brushRandom(1871);
  c.save();
  c.clip(wall);
  bloom(c, 151, 228, 301, 250, jade, .67, 39);
  bloom(c, 847, 420, 202, 404, stone, .61, 43);
  bloom(c, 23, 461, 221, 134, stone, .78, 64);
  for (let j = 0; j < 106; j++) {
    const x = W * random(), y = H * random();
    c.save();
    c.translate(x, y);
    c.rotate(.44 * Math.sign(480 - x) + .33 * sin(j));
    bloom(c, 0, 0, 7 + random() * 51, 57 + random() * 106, [stone, C.paper, jade][j % 3], .27, 711 + j);
    c.restore();
  }
  const cuts = new Path2D();
  for (let i = 0; i < 92; i++) {
    const x = random() * W, y = random() * H;
    const a = .29 * (x - 480), k = 44 + random() * 151;
    for (let j = 0; j < 6; j++) {
      cuts.moveTo(x + 4 * j, y);
      cuts.quadraticCurveTo(x + .56 * a, y + k * .59, x + a + j, y + k);
    }
  }
  hatch(c, wall, cuts, wash(C.ink, .25));
  bloom(c, 441, 564, 335, 105, C.water, .66, 1);
  grain(c, wall, .61);
  line(c, rim, wash(C.paper, .53), 13);
  c.restore();
  line(c, rim, stone, 3.2);
}

// The thin ends of each bank drift at a different pace from the valley.
function mist(c: Pen, t: number, strength: number) {
  const fog = cached("fog", () => plate(780, 246, p => {
    const rnd = brushRandom(379);
    for (let i = 0; i < 105; i++) {
      const x = 178 + 412 * rnd(), bank = sin(x * .012) * 24;
      const y = 112 + bank + 105 * (rnd() - .5);
      bloom(p, x, y, 27 + 117 * rnd(), 2 + 28 * rnd(), i % 3 ? C.paper : C.water, .23, 95 + i);
    }
  }));
  faded(c, strength, () => {
    for (const s of [-1, 1]) {
      const drift = 54 * sin(t * .35 + s * 1.8);
      c.save();
      c.translate(480 + s * (338 + drift), s < 0 ? 155 : 136);
      c.rotate(-s * .18);
      c.drawImage(fog, -423, -153, 846, 300);
      c.restore();
    }
  });
}

function atBottom(c: Pen, t: number, p: Plan) {
  const known = ease(t, p.known, 1.72), obscure = ease(t, p.fog, 1.74);
  const enter = ease(t, p.cell, 1.18);
  c.drawImage(cached("hills", () => plate(W, H, hills)), 0, 0, W, H);
  c.drawImage(cached("valley", () => plate(W, H, valley)), 0, 0, W, H);
  mist(c, t, .24 + .76 * obscure);
  const size = .93 - .24 * known;
  c.save();
  c.translate(480, 221 + 104 * known);
  c.scale(size, size);
  c.translate(-480, -262);
  // Keep just the slowly turning ubiquitin ribbon from the AlphaFold shot.
  const later = p.recap;
  model(c, p.start + .63 * (t - p.start), {
    clear: p.start - 1.77, name: later, clues: later, learn: later, close: later, today: later,
  });
  c.restore();
  faded(c, ease(t, p.down, 1.47) * (1 - enter), () => mist(c, t + 8, .68));
}

// First seventeen residues of the ubiquitin model. Travel from the mouth
// towards the older end, keeping each residue attached to the same neighbours.
const beads = "MQIFVKTLTGKTITLEV";
const spacing = 32, anchor: Point = [91, 306], size = 349;
const mouth: Point = [anchor[0] + .78 * size, anchor[1] - .15 * size];
const release = (p: Plan) => p.first - .29;

function growing(c: Pen, t: number, p: Plan) {
  const pull = clamp((t - p.out) / (release(p) - p.out));
  const length = 4 + 12 * (.91 * pull + .09 * ease(pull, 0, 1));
  c.save();
  c.translate(...anchor);
  c.rotate(PI / 2);
  ribbon(c, "M-380 26Q-275-12-128 0H140Q239 0 320 36", 22, true);
  ribosome(c, 0, 0, size, { t, seq: "", inside: (_, { tunnel }) => {
    if (t >= release(p)) return;
    const path: Point[] = [];
    const [a, b] = tunnel(1);
    for (let j = 0; j <= Math.ceil(length); j++) {
      const k = length - j;
      if (k < 0) path.push(tunnel(1 + .13 * k));
      else path.push([a + wave(k, t), b - spacing * k]);
    }
    c.save();
    c.rotate(-PI / 2);
    chain(c, path.map(([x, y]) => [-y, x]), 16.8, { seq: beads });
    c.restore();
  } });
  c.restore();
}

const wave = (i: number, t: number) => (28 * sin(i * .49 + .5) + 9 * sin(i * .9 + t * 1.73)) * clamp(i * .45);

// First one turn, then the other. The two possible histories are mirror
// images in time only: the bends end at exactly the same residues.
function histories(c: Pen, t: number, p: Plan) {
  const split = ease(t, release(p), .94);
  const first = ease(t, p.first, Math.min(.83, .73 * (p.next - p.first)));
  const second = ease(t, p.next, .97);
  const uncertain = ease(t, p.unknown, .81);
  const pitch = lerp(spacing, 43, split);
  const bend = [.46, 1.22, 1, -1, -1.22, -.46];
  const turns: { point: Point; dir: number; n: number }[] = [];
  for (const side of [-1, 1]) {
    const front = side < 0 ? first : second, back = side < 0 ? second : first;
    const path: Point[] = [[0, 0]];
    let x = 0, y = 0;
    for (let j = 0; j < 16; j++) {
      const a = (bend[j - 2] ?? 0) * back - (bend[j - 10] ?? 0) * front;
      x += pitch * cos(a);
      y += pitch * sin(a);
      path.unshift([x, y]);
    }
    const start = lerp(mouth[0], 480 - x / 2, split);
    const points: Point[] = path.map(([x, y], i) => [
      start + x, mouth[1] + y + side * split * 103 + wave(16 - i, t) * (1 - .89 * split),
    ]);
    chain(c, points, pitch * .524, { seq: beads });
    turns.push({ point: points[3], dir: 1, n: side < 0 ? 1 : 2 },
      { point: points[11], dir: -1, n: side < 0 ? 2 : 1 });
  }
  // Veil the chain as a whole, so its thread never shows through a bead.
  faded(c, .15 * split + .2 * uncertain, () => c.drawImage(ground("water"), 0, 0, W, H));
  // Keep the first bend marked even after the second is in place.
  for (const { point: [u, v], dir, n } of turns) {
    faded(c, ease(n === 1 ? first : second, .61, .39), () => {
      line(c, `M${u + 28 * dir} ${v}q${33 * dir} 2 ${51 * dir} ${23 * dir}`, C.inkSoft, 2.1);
      say(c, String(n), u + 101 * dir, v + 31 * dir, { size: 38, weight: 660, halo: false });
    });
  }
  say(c, "?", 480, 251, { size: 73, weight: 620, serif: true, alpha: ease(t, p.most, .78), halo: false });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const open = ease(t, p.start + .14, .93), cell = ease(t, p.cell, .97);
  if (cell < 1) atBottom(c, t, p);
  if (open < 1) faded(c, 1 - open, () => relatives(c, t, m));
  if (!cell) return;
  faded(c, cell, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    depths(c, t, .63);
    mist(c, t, .75);
  });
  const question = ease(t, release(p), .65);
  faded(c, ease(t, p.cell + .33, .69) * (1 - question), () => growing(c, t, p));
  if (t >= release(p)) histories(c, t, p);
  faded(c, ease(t, p.end - .18, p.recap - p.end + .16), () => recap(c, t, m));
}
