// The same turns as in the preceding close-up. Let the two ends go free
// once, then let the stack catch them. The profile below is schematic.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { chain } from "../molecules";
import { fibres } from "../molecules-art";
import { pasture } from "./prion-art";
import { bath, depths, hold } from "./water-art";

type Point = [number, number];
const seq = "ANQTSLIVTNSQA";
const turns = [-194, -120, -61, -2, 45, 65, 65, 45, -2, -61, -120, -194];
const gap = 1.38;

// Turn links about their joints so that even as the ends fly apart the
// distance from one bead to the next never changes.
function pose(flat: number, loose = 0, t = 0) {
  const pts: Point[] = [[0, 0]];
  for (const [i, curl] of turns.entries()) {
    const pleat = i % 4 < 2 ? 32 : -32;
    const wave = 53 * Math.cos(i * .88 + t) - 15;
    const a = lerp(lerp(curl, pleat, flat), wave, loose) * Math.PI / 180;
    pts.push([pts[i][0] + Math.cos(a), pts[i][1] + Math.sin(a)]);
  }
  for (const axis of [0, 1]) {
    const values = pts.map(p => p[axis]);
    const mid = (Math.min(...values) + Math.max(...values)) / 2;
    for (const p of pts) p[axis] -= mid;
  }
  return pts;
}
const pleated = pose(1);

function strand(c: Pen, points: Point[], x: number, y: number, r: number, fold: number, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(r, r);
  const band = new Path2D();
  for (const p of points) band.lineTo(...p);
  const hue = mix(C.ok, C.machine, fold);
  line(c, band, mix(hue, C.ink, .61), 1.18);
  line(c, band, mix(hue, C.paper, .34), 1.08);
  line(c, band, mix(hue, C.paper, .14), .85);
  fibres(c, band, 1.08);
  chain(c, points, .442, { seq });
  c.restore();
}

// The lowest the chain can go without cutting through the face below.
function clearance(points: Point[]) {
  let d = gap;
  for (const [x, y] of points) for (const [u, v] of pleated) {
    const dx = x - u;
    if (Math.abs(dx) < 1.2) d = Math.max(d, y - v + Math.sqrt(1.44 - dx * dx));
  }
  return d;
}

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("alone", zh, en);
  return {
    cow: m("prion", "疯牛病", "mad cow disease"), start: m("alone"),
    fold: at("怎么折", "the way to fold"), alone: at("那说的是", "That was for"),
    water: at("一条链子自己", "a chain alone"), now: at("现在", "Now it has"),
    stack: at("一摞", "a whole stack"), trial: at("有一种样子", "There's a shape"),
    spring: at("单独待不住", "wouldn't last"), touch: at("可跟它们", "but packed"),
    packed: at("紧紧挨在一起", "in tight"), still: at("反而稳得很", "it's very steady"),
    ground: at("所以", "So the same"), two: at("两个去处", "two places"),
    rare: at("它轻易到不了", "it hardly ever"),
    help: at("除非", "Unless"), guide: at("有人带路", "somebody shows"),
  };
}
type Plan = ReturnType<typeof plan>;

const left = 235, right = 725, small = 23;

function closeUp(c: Pen, t: number, p: Plan, pull: number) {
  const curl = ease(t, p.fold, (p.alone - p.fold) * .76);
  const enter = ease(t, p.now, p.stack - p.now + 1);
  const align = ease(t, p.touch, Math.max(.63, p.packed - p.touch));
  const fold = ease(t, p.packed, Math.max(.85, p.still - p.packed - .16));
  const test = through(t, [p.trial, 0], [p.spring, 1], [p.spring + .14, 1], [p.touch, 0]);
  const points = pose(test + fold, 1 - curl, (t - p.start) * .95 + 3.4);
  const sway = Math.sin(t * 1.63), free = 1 - align;
  const r = lerp(lerp(67 + 15 * curl ** 2, 55, enter), small, pull);
  const x = lerp(480, right, pull), dx = free * (13 * sway - enter * 24);
  const rest = lerp(251, 150, enter) + 6 * Math.cos(t * 2.6);
  const floor = level(pleated, right, small, 0, 0);
  const y = lerp(lerp(rest, 150, align), floor, pull);
  const top = lerp(lerp(690, 370, enter), y + r * clearance(points), align);
  const angle = (.058 * sway - .21 * curl * (1 - enter)) * free;
  // Reveal the landscape through the same camera as the shrinking
  // strand. The right valley floor stays under it throughout the move.
  if (pull > .36) {
    c.save();
    c.translate(x, y);
    c.scale(r / small, r / small);
    c.translate(-right, -floor);
    valleys(c, t, p, pull);
    c.restore();
  }
  faded(c, 1 - ease(pull, .36, .51), () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    depths(c, t, .5);
    const beads = points.map(([u, v]): Point => [x + dx + r * u, y + r * v]);
    bath(c, t, beads, r * .7, .62 - .37 * enter);
  });
  // The top strand travels intact into the second valley.
  faded(c, 1 - ease(pull, .1, .41), () => {
    for (let i = 2; i >= 0; i--) {
      const sy = top + i * gap * r;
      if (sy < H + r * 1.2) strand(c, pleated, x, sy, r, 1);
    }
  });
  faded(c, 1 - .36 * pull, () => strand(c, points, x + dx, y, r, fold, angle));
  // Short blue clasps run out from the middle, in the gap between layers.
  if (fold > .95) pleated.forEach(([u, v], i) => {
    const px = x + r * u;
    const k = ease(t, p.still - .26 + Math.abs(i - 6) * .068, .35);
    hold(c, [px, y + r * (v + .42)], [px, top + r * (v - .42)], k * (1 - ease(pull, 0, .21)), 3.4);
  });
  const label = { size: 28, weight: 640, halo: true };
  say(c, tr("单独在水里", "Alone in water"), 480, 448, { ...label, alpha: during(t, p.water, p.now + .26) });
  say(c, tr("紧紧挨在一起", "Packed together"), 480, 48, { ...label, alpha: during(t, p.still - .2, p.ground + .83) });
}

const rock = mix(C.membrane, C.ok, .49), edge = mix(rock, C.ink, .64);

function stone() {
  return cached("slope", () => plate(W, H, c => {
    const area = new Path2D();
    area.rect(0, 0, W, H);
    fill(c, area, mix(C.paper, rock, .53));
    bloom(c, 507, 161, 191, 321, rock, .76, 48);
    bloom(c, 597, 321, 141, 231, C.ink, .43, 71);
    bloom(c, 347, 354, 135, 151, C.membrane, .46, 82);
    const rand = brushRandom(152);
    for (let j = 0; j < 61; j++) {
      const x = rand() * W, y = rand() * H, run = (x - 480) / 468;
      c.save();
      c.translate(x, y);
      c.rotate(-run);
      bloom(c, 0, 0, 17 + 24 * rand(), 49 + 103 * rand(), j % 2 ? C.ink : C.paper, .12, j + 13);
      c.restore();
    }
    const crags = new Path2D();
    for (let i = 0; i < 215; i++) {
      const x = rand() * W, y = 59 + rand() * 410, run = Math.sin((x - 480) * .014);
      crags.moveTo(x, y);
      crags.quadraticCurveTo(x + run * 28, y + 32, x + run * 32, y + 63);
    }
    line(c, crags, wash(edge, .36), .86);
    for (let j = 0; j < 26; j++) {
      bloom(c, 1040 * rand() - 40, 525 + rand() * 68, 115 + 125 * rand(), 83 + 46 * rand(), C.paper, .23, 33 + j);
    }
    grain(c, area, .58);
  }));
}

// Two wells. Contact stabilises the second pose and lowers the pass.
function height(x: number, guide: number) {
  const bottom = x < 480 ? 394 : lerp(269, 451, guide);
  const high = x < left || x > right ? 153 : lerp(94, 334, guide);
  const distance = Math.abs(x - (x < 480 ? left : right));
  const floor = x < 480 ? 10 : 72;
  const s = clamp((distance - floor) / (480 - left - floor));
  return lerp(bottom, high, Math.sin(s * Math.PI / 2) ** 3);
}

// Rest on the first bead that meets the slope, including when the two
// loose ends stick out over the steeper sides of the valley.
function level(points: Point[], x: number, r: number, angle: number, guide: number) {
  const sin = Math.sin(angle), cos = Math.cos(angle);
  return Math.min(...points.map(([u, v]) => {
    const site = x + r * (u * cos - v * sin);
    const floor = Math.min(height(site - .4 * r, guide), height(site + .4 * r, guide));
    return floor - r * (u * sin + v * cos + .66);
  }));
}

function valleys(c: Pen, t: number, p: Plan, pull: number) {
  const guide = ease(t, p.help, .72);
  const u = clamp((t - lerp(p.help, p.guide, .28)) / 1.01);
  const travel = clamp(u / .83);
  const go = travel * travel * (3 - 2 * travel);
  const descent = u * u * (3 - 2 * u);
  c.save();
  c.scale(1, 1.27);
  pasture(c, t, p.ground, p.ground - 1, Infinity);
  c.restore();
  const ridge = new Path2D();
  for (let x = -2; x < W + 3; x += 2) ridge.lineTo(x, height(x, guide));
  const cut = new Path2D(ridge);
  cut.lineTo(W + 2, H);
  cut.lineTo(-2, H);
  c.save();
  c.clip(cut);
  c.drawImage(stone(), 0, 0, W, H);
  line(c, ridge, wash(C.paper, .65), 16);
  c.restore();
  line(c, ridge, edge, 3.2);

  const light = ease(t, p.two, .58);
  // Roll part-way up, slip back. Only when the neighbour is there can
  // the chain follow the pass to the other bottom.
  const bump = through(t, [p.rare, 0], [lerp(p.rare, p.help, .44), 1], [p.help, 0]);
  const x = lerp(left + 86 * bump, right, go);
  const flat = ease(u, .35, .49);
  const r = small, y = level(pleated, right, r, 0, guide) - gap * r;
  const points = pose(flat);
  const angle = -1.29 * bump + .046 * Math.cos(4 * t) * (1 - go);
  const bottom = level(points, x, r, angle, guide);
  const chainY = Math.min(bottom, lerp(bottom, y - gap * r, go) - 68 * Math.sin(Math.PI * descent));
  faded(c, ease(pull, .37, .46), () => {
    if (pull === 1) faded(c, .64 + .36 * guide, () => strand(c, pleated, right, y + gap * r, r, 1));
    faded(c, guide, () => strand(c, pleated, right, y, r, 1));
    if (go > .2) {
      const path = "M235 345C321 345 362 271 451 267Q519 263 565 302";
      drawn(c, path, 363, clamp((go - .2) / .79), edge, 3);
      faded(c, ease(go, .92, .08), () => line(c, "M549 303L565 302L561 285", edge, 3));
    }
    strand(c, points, x, chainY, r, flat, angle);
    const label = { size: 27, weight: 640, alpha: light };
    say(c, tr("单独在水里", "Alone in water"), left, 106, label);
    say(c, tr("另一种折法", "The other fold"), right, 106, label);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const u = clamp((t - p.ground) / (p.two - p.ground));
  const pull = u * u * (3 - 2 * u);
  if (pull < 1) closeUp(c, t, p, pull);
  else valleys(c, t, p, 1);
  faded(c, 1 - ease(t, p.start + .32, .85), () => pasture(c, t, p.cow, m("prusiner"), Infinity));
}
