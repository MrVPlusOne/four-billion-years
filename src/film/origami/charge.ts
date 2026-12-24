// Follow the bond down into the pocket, then follow the traffic over the pass.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { bead } from "../membrane-art";
import { pass } from "./pocket-pass";
import { enzyme, molecule, products } from "./pocket-reaction";
import { watch } from "./poses-art";
import { glide } from "./sickle-art";
import { contact, depths } from "./water-art";

export function paint(c: Pen, t: number, m: Moments) {
  const enter = ease(t, m("plus") + .18, .92), wide = ease(t, m("balance") - .2, .85);
  if (enter < 1) pass(c, t, m);
  if (wide < 1) {
    faded(c, enter, () => {
      c.drawImage(ground("water"), 0, 0, W, H);
      depths(c, t, .6);
    });
    pocket(c, t, m);
  }
  if (wide > 0) {
    faded(c, wide, () => c.drawImage(sky(), 0, 0, W, H));
    faded(c, wide, () => valleys(c, t, m));
  }
}

function pocket(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("plus", zh, en);
  const start = m("plus"), near = at("再凑近一点", "Go in closer");
  const ring = at("有一个环", "a ring of atoms"), group = at("环和二氧化碳", "and the carbon dioxide");
  const bond = at("中间的那根键", "hangs off it"), stretch = at("越拉越长", "As that bond stretches");
  const minus = at("负电", "negative charge"), beside = at("口袋里", "And right beside");
  const plus = at("正电荷", "a positive charge"), pull = at("互相拉住", "pull on each other");
  const steady = at("就稳当多了", "gets a lot steadier"), snap = at("键断了", "The bond breaks");
  const drift = at("二氧化碳飘走", "The carbon dioxide drifts"), lift = at("环也走了", "and the ring leaves");
  const empty = at("口袋空了出来", "The pocket is empty"), next = at("等着接下一个", "ready for the next");

  const close = glide(t, near, ring + .15), out = glide(t, snap, empty);
  const size = through(t, [start + .25, .68], [near, 2.25], [ring + .15, 4.25], [snap, 4.25], [empty, 2.45]);
  const x = 480 + 36 * (close - out);
  const y = through(t, [start + .25, 344.4], [near, 196], [ring + .15, 185], [snap, 185], [empty, 232]) + 2 * Math.sin(t * 1.5);
  const hold = glide(t, pull, Math.min(steady, snap - 1.6)), relax = ease(t, snap, .8);
  const grip = .5 + .5 * (1 - ease(t, start + .33, 1) + hold - relax);
  enzyme(c, x, y, size, grip);

  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const finger = 45 - 14 * grip;
  const coming = 1 - ease(t, start + .38, 1.43);
  const tug = glide(t, stretch, beside);
  const tremble = (1 - hold) * (.48 + .84 * tug);
  // Start the spring's recoil after the solid line has turned to dashes.
  const recoil = (.02 + .05 * Math.sin(18 * t)) * ease(tug, .77, .18);
  const strain = clamp(.94 * tug + .06 * hold + tremble * recoil);
  const dy = -73 * coming + tremble * Math.sin(17 * t) + 2 * hold;
  const dx = -27 * coming + tremble * Math.sin(12 * t);
  const cx = dx + 26 + 19 * strain, cy = dy - 8 * strain;

  // An ink mark migrates from the departing group to the carbon on the ring.
  // The tip of the arm is already there when the sign on it is revealed.
  const shift = glide(t, minus + .28, beside - .13);
  const nx = lerp(cx + 9 * (1 - strain), dx - 7, shift), ny = lerp(cy - 16, dy, shift) - 11 * Math.sin(Math.PI * shift);
  faded(c, hold * (1 - relax), () => contact(c, [nx, ny], [-2, finger], 20));
  faded(c, ease(t, plus, .48) * (1 - ease(t, snap + .45, .74)), () => {
    dot(c, -2, finger, 11, C.paper);
    bead(c, -2, finger, 9.9, C.membrane, "+");
  });

  if (t <= snap) {
    faded(c, ease(t, start + .4, .65), () => molecule(c, dx, dy, 1, 0, strain));
  } else {
    const gas = glide(t, drift, lift + 1.45), go = glide(t, lift, empty + .27);
    // Both clear the lip before turning outwards.
    products(c, -35 + 14 * go - 87 * go * go, 2 - 151 * go, 45 + 4 * relax + 125 * gas * gas,
      -6 - 6 * relax - 119 * gas, 1, Math.PI / 2 - .42 * relax - 1.92 * gas);
  }
  faded(c, during(t, minus, snap + .35, .35), () => {
    dot(c, nx, ny, 10.5, C.paper);
    bead(c, nx, ny, 9.5, C.ink, "-");
  });
  if (t >= next) {
    const a = glide(t, next, m("balance") + .38);
    molecule(c, -42 * (1 - a), -133 * (1 - a), 1, .37 * (1 - a));
  }
  c.restore();

  say(c, tr("环", "Ring"), x - 35 * size, y + 1, { size: 30, weight: 640, halo: false, alpha: during(t, ring, minus, .42) });
  faded(c, during(t, group, stretch + .12, .38), () => {
    line(c, `M${x + (cx + 19) * size} ${y + (cy - 24) * size}L737 63`, C.inkSoft, 1.8);
    say(c, "CO₂", 773, 60, { size: 30, weight: 650 });
  });
  faded(c, during(t, bond, minus, .38), () => {
    line(c, `M${x + (cx - 7) * size / 2} ${y + cy * size / 2 - 19}L550 94`, C.inkSoft, 1.8);
    say(c, tr("键", "Bond"), 550, 68, { size: 28, weight: 650 });
  });
  // A small copy of the pass. Its summit comes down with the two charges.
  faded(c, during(t, pull - .72, drift + .35, .55), () => {
    c.translate(760, 388);
    c.scale(.4, .4);
    c.translate(-480, -266);
    c.drawImage(cached("paper", () => plate(1160, 720, p => {
      for (const seed of [31, 5, 19]) bloom(p, 580, 379, 442, 243, C.paper, .85, seed);
    })), -100, -94, 1160, 720);
    const top = lerp(HIGH, LOW, hold);
    mountain(c, top, 1, true);
    const u = .5 + .5 * relax;
    bead(c, along(u), height(u, top) - 29, 29, C.energy);
  });
}

// The profile from pocket-pass, with more room at each foot for a crowd.
const HIGH = 138, LOW = 288, floor = [396, 426];
const jade = mix(C.membrane, C.ok, .47), ink = mix(C.membrane, C.ink, .66);
const along = (u: number) => lerp(290, 670, u);
const valley = (side: number) => lerp(204, 756, side);
const height = (u: number, top: number) => lerp(floor[Number(u > .5)], top, Math.sin(Math.PI * u) ** 2);

function sky() {
  return cached("sky", () => plate(W, H, p => {
    p.drawImage(ground(), 0, 0, W, H);
    bloom(p, 636, 17, 510, 190, C.membrane, .11, 55);
    const rand = brushRandom(601);
    for (let i = 0; i < 3; i++) {
      const ridge = new Path2D();
      ridge.moveTo(-1, H);
      for (let x = -1; x <= W + 3; x += 3) {
        ridge.lineTo(x, 239 + 58 * i - 46 * Math.cos(.011 * x + i * 1.9) + 9 * Math.sin(.046 * x + i) + 8 * rand());
      }
      ridge.lineTo(W, H);
      fill(p, ridge, mix(C.paper, jade, .13 + i * .06));
      p.save();
      p.clip(ridge);
      bloom(p, 531, 303 + 49 * i, 650, 120, C.paper, .69, 44);
      grain(p, ridge, .28);
      p.restore();
    }
  }));
}

function slope() {
  return cached("slope", () => plate(W, H, p => {
    const area = new Path2D();
    area.rect(0, 0, W, H);
    fill(p, area, mix(jade, C.paper, .54));
    bloom(p, 525, 285, 204, 224, jade, .83, 15);
    bloom(p, 376, 331, 132, 183, C.membrane, .44, 81);
    bloom(p, 724, 438, 283, 211, C.ink, .52, 39);
    const cuts = new Path2D(), rand = brushRandom(198);
    for (let i = 0; i < 180; i++) {
      const x = W * rand(), y = 121 + 345 * rand(), d = .34 * (x - 480);
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo(x + d * .2, y + 59, x + d, y + 115);
      if (i % 3) continue;
      p.save();
      p.translate(x, y);
      p.rotate(-d / 138);
      bloom(p, 0, 0, 14 + 47 * rand(), 49 + 103 * rand(), i % 2 ? C.paper : C.ink, .16, i + 12);
      p.restore();
    }
    line(p, cuts, wash(C.ink, .2), .85);
    bloom(p, 352, 515, 517, 96, C.water, .93, 48);
    bloom(p, 851, 516, 420, 88, C.paper, .71, 64);
    grain(p, area, .68);
  }));
}

function mountain(c: Pen, top: number, ghost: number, small = false) {
  const ridge = (summit: number) => {
    const path = new Path2D(small ? "M122 391Q160 396 290 396" : "M0 305C54 305 42 396 109 396H290");
    for (let i = 1; i <= 144; i++) path.lineTo(along(i / 144), height(i / 144, summit));
    if (small) path.quadraticCurveTo(794, 426, 838, 420);
    else {
      path.lineTo(851, 426);
      path.bezierCurveTo(918, 426, 906, 305, 960, 305);
    }
    return path;
  };
  const outline = ridge(top), area = new Path2D(outline);
  if (small) area.bezierCurveTo(689, 481, 221, 448, 122, 391);
  else {
    area.lineTo(W, H);
    area.lineTo(0, H);
  }
  c.save();
  c.clip(area);
  c.drawImage(slope(), 0, 0, W, H);
  line(c, outline, wash(C.paper, .54), 14);
  c.restore();
  line(c, outline, ink, small ? 5 : 3);
  faded(c, ghost * clamp((top - HIGH) / 40), () => {
    c.setLineDash(small ? [12, 12] : [7, 9]);
    line(c, ridge(HIGH), wash(ink, .7), small ? 5 : 3);
  });
}

// A two-state collision model. Count collisions energetic enough to escape
// the left valley. The right is deeper by kT log 2, so half of those suffice
// there. Lowering the summit by five such steps speeds BOTH rates up 32-fold.
// Use the same collision draws on the two clocks, including the long wait.
const initial = [25, 5], flight = 17;
const gain = 2 ** ((LOW - HIGH) / (floor[1] - floor[0]));
function crossings(interval: number) {
  const random = brushRandom(1269);
  for (let i = 0; i < 4; i++) random();
  const population = [...initial];
  const trips = [];
  for (let i = 0; i < 62; i++) {
    const from = Number(random() * (population[0] + population[1]) >= population[0]);
    if (from && random() >= .5) continue;
    population[from]--;
    population[1 - from]++;
    const start = i === 0 ? -gain : (i - 1) * interval;
    trips.push({ from, start, end: start + flight, source: 0, target: 0 });
  }
  // Match departures and landings to the topmost ball then in each heap.
  const piles = [...initial];
  const changes = trips.flatMap(a => [
    { at: a.start, move: () => a.source = --piles[a.from] },
    { at: a.end, move: () => a.target = piles[1 - a.from]++ },
  ]);
  changes.sort((a, b) => a.at - b.at).forEach(e => e.move());
  return { trips, end: trips.at(-1)!.end };
}
const fast = crossings(1), slow = crossings(gain);

function place(side: number, i: number, t: number, ratio: number) {
  const col = i % 5, row = Math.floor(i / 5), phase = i * 71 + side * 53;
  return [valley(side) + (col - 2) * 34 + (row % 2 - .5) * 12 + 1.8 * Math.sin(t * 5 + phase),
    406 + (floor[side] - 406) * ratio - 18 - row * 31 + 1.4 * Math.sin(4 * t + phase)];
}

function traffic(c: Pen, t: number, run: ReturnType<typeof crossings>, now: number, top: number, marks: number, ratio = 1) {
  const piles = [...initial];
  for (const trip of run.trips) {
    const { from, start, end, source, target } = trip;
    if (now < start) break;
    piles[from]--;
    if (now >= end) {
      piles[1 - from]++;
      continue;
    }
    const [x, y] = place(from, source, t, ratio), [a, b] = place(1 - from, target, t, ratio);
    const u = (now - start) / flight, s = Math.cos(Math.PI * u), v = (1 - s) / 2;
    const apex = top - lerp(58, from ? 37 : 122, (top - HIGH) / (LOW - HIGH)) + 9 * Math.sin(34 * start);
    const centre = lerp(valley(from), valley(1 - from), v);
    const px = lerp(centre, lerp(x, a, v), s ** 4), py = lerp(lerp(y, b, v), apex, Math.sin(u * Math.PI));
    const r = 17 - 4 * Math.sin(Math.PI * u);
    bead(c, px, py, r, from ? C.membrane : C.energy);
    faded(c, ease(u, .84, .16), () => bead(c, px, py, r, from ? C.energy : C.membrane));
  }
  piles.forEach((count, side) => {
    for (let i = 0; i < count; i++) {
      const [x, y] = place(side, i, t, ratio);
      bead(c, x, y, 17, side ? C.membrane : C.energy);
    }
    const x = valley(side), y = 406 + (floor[side] - 406) * ratio - 31 * Math.ceil(count / 5) - 18;
    faded(c, marks, () => {
      const ruler = `M${x - 98} ${y}h196`, color = mix(side ? C.membrane : C.energy, C.ink, .51);
      line(c, ruler, C.paper, 12);
      line(c, ruler, color, 5);
      dot(c, x - 98, y, 7, color);
      dot(c, x + 98, y, 7, color);
    });
  });
}

function valleys(c: Pen, t: number, m: Moments) {
  const beat = (zh: string, en: string) => m("balance", zh, en);
  const start = m("balance"), lower = beat("山顶低了", "With the top lowered");
  const across = beat("从左边翻到右边", "it's quicker to cross"), back = beat("从右边翻回左边", "And it's just as much quicker");
  const end = beat("最后", "In the end"), same = beat("跟没有它", "as there would have been");
  const ages = beat("本来要很久", "that would have lasted forever"), blink = beat("一眨眼", "and makes it short");
  const drop = ease(t, lower, .85), top = lerp(HIGH, LOW, drop);
  const split = glide(t, end + .1, same + .48), marks = ease(t, same + .4, .65);
  const now = t < across ? lerp(-gain, 0, clamp((t - start - .42) / (across - start - .42)))
    : fast.end * clamp((t - across) / (end + .65 - across));

  const zoom = 1 - .5 * split, rise = 1 - .14 * split;
  for (const [side, run] of [fast, slow].entries()) {
    if (side && !split) continue;
    const peak = side ? HIGH : top;
    c.save();
    c.translate(480 + 240 * split - side * 960 * zoom, 406 + 22 * split);
    c.scale(zoom, rise);
    c.translate(-480, -406);
    mountain(c, peak, 1 - ease(t, across, .7));
    c.translate(0, 406);
    c.scale(1, zoom / rise);
    c.translate(0, -406);
    traffic(c, t, run, side ? run.end : now, peak, marks, rise / zoom);
    c.restore();
  }
  for (const [i, cue] of [across, back].entries()) faded(c, during(t, cue, end + .46, .45), () => {
    c.translate(480, 95 + i * 109);
    if (i) c.scale(-1, 1);
    const edge = mix(i ? C.membrane : C.energy, C.ink, .44);
    drawn(c, "M-128 23Q0 -23 128 23L109 5M128 23L103 31", 324, ease(t, cue, .69), edge, 5);
  });
  const words = [tr("无酶", "Without enzyme"), tr("有酶", "With enzyme")];
  say(c, drop < .5 ? words[0] : words[1], 161, 74, { size: 26, weight: 650, alpha: (1 - ease(t, end, .5)) * Math.abs(2 * drop - 1) });
  for (let i = 0; i < 2; i++) {
    const x = 240 + 480 * i, cue = i ? blink : ages;
    const move = glide(t, cue, cue + .46), appear = glide(t, cue + .26, cue + .63);
    say(c, words[i], x + 72 * move, 128 - 40 * move, { size: 29, weight: 650, alpha: ease(split, .4, .6) });
    faded(c, appear, () => {
      watch(c, x - 126, 116, .375, i ? .086 * appear : Math.max(0, t - ages) * .84, !i);
      say(c, i ? tr("一眨眼", "A blink") : tr("很久", "Ages"), x + 72, 143, { size: 39, weight: 700, color: ink });
    });
  }
}
