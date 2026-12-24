// Pauling's proposal. The gold molecule is the lock. The blue chain takes
// an impression of its underside, then lifts away with the impression intact.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { edge, surface } from "../cells-art";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { chain } from "../molecules";
import type { Point } from "../molecules-art";

type Tip = "point" | "step";
const brass = mix(C.energy, C.proton, .36), wood = mix(C.proton, C.ink, .56);
const steel = mix(C.machine, C.ink, .45), blue = mix(C.membrane, C.ink, .48);
const { PI, cos, sin } = Math;

function desk() {
  return cached("bench", () => plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const rand = brushRandom(710);
    const oak = new Path2D("M0 0H960V540H0Z");
    fill(c, oak, mix(wood, brass, .35));
    bloom(c, 746, 64, 460, 147, C.energy, .56, 37);
    for (let i = 0; i < 360; i++) {
      const y = rand() * 630 - 80, dy = rand() * 11;
      line(c, `M-10 ${y}q284 ${dy + 28} 550 38t480 34`, wash(i % 3 ? C.ink : C.paper, rand() * .26), .35 + rand() ** 4 * 3);
    }
    grain(c, oak, .57);
    const leaf = new Path2D("M-10 33Q399 -3 976 -42V506Q631 527 34 583L-10 353Z");
    c.save();
    c.translate(12, 7);
    fill(c, leaf, mix(C.energy, C.paper, .56));
    line(c, leaf, wood, 1.7);
    c.restore();
    fill(c, leaf, C.paper);
    c.save();
    c.clip(leaf);
    bloom(c, 463, 111, 666, 439, C.energy, .102, 69);
    bloom(c, 78, 499, 406, 240, brass, .18, 112);
    bloom(c, 934, 431, 282, 527, C.proton, .1, 38);
    for (let i = 0; i < 11; i++) {
      const x = 840 + i * 9;
      fill(c, `M${x} -10h400v600H${x - 328}Z`, wash(wood, .012));
    }
    grain(c, leaf, .13);
    c.restore();
    line(c, leaf, wood, 1.55);
  }));
}

// The light shifts a little, even when the two impressions are held still.
function sunlight(c: Pen, t: number) {
  const sun = cached("sun", () => plate(960, 540, p => {
    for (let i = 0; i < 18; i++) {
      const x = 412 + 4 * i;
      fill(p, `M${x} 0h185l-297 540H${x - 310}Z`, wash(C.card, .008));
    }
  }));
  c.drawImage(sun, 80 * sin(.35 * t), 0, 960, 540);
}

// Only the gold working edge takes the impression.
function lock(tip: Tip) {
  return cached("lock-" + tip, () => plate(420, 532, c => {
    c.translate(210, 450);
    const arch = new Path2D("M-110 -220V-324C-110 -479 110 -477 110 -324V-224H59V-324C58 -410 -60 -406 -60 -324V-220Z");
    fill(c, arch, mix(C.machine, C.paper, .42));
    c.save();
    c.clip(arch);
    bloom(c, 79, -326, 120, 175, steel, .81, 6);
    bloom(c, -59, -291, 35, 120, C.ink, .62, 18);
    bloom(c, -66, -431, 68, 102, C.paper, .8, 31);
    grain(c, arch, .6);
    c.restore();
    const hatchings = new Path2D();
    for (let i = 0; i < 13; i++) {
      hatchings.moveTo(60 + i * 3.6, -242);
      hatchings.quadraticCurveTo(65 + i * 3.6, -340, 57 + i * 3.6, -355 - i * 2.7);
    }
    hatch(c, arch, hatchings, wash(C.ink, .68));
    line(c, arch, C.ink, 3.1);
    line(c, "M-99 -283V-322Q-100 -402 -27 -424M-14 -425Q69 -433 92 -356", wash(C.paper, .84), 4.6);
    line(c, "M-75 -281V-322C-75 -421 77 -432 77 -322V-274", wash(C.ink, .75), 1.6);
    const bump = tip === "point" ? "H-80L0 56L80 0" : "H-70V53H10V24H70V0";
    const body = new Path2D("M-120 0" + bump + "H120Q190-50 160-130C210-240 70-320-20-280C-140-320-240-190-170-120Q-190-40-120 0Z");
    surface(c, body, 205, 302, mix(C.energy, C.paper, .26), false);
    line(c, body, edge(C.energy), 3);
    c.save();
    c.globalCompositeOperation = "source-atop";
    bloom(c, 64, -68, 99, 91, brass, .71, 21);
    bloom(c, 162, -135, 42, 154, wood, .55, 46);
    bloom(c, -62, -207, 123, 68, C.energy, .4, 106);
    const rand = brushRandom(tip === "point" ? 56 : 49);
    for (let i = 0; i < 350; i++) {
      const x = rand() * 377 - 188, y = -rand() * 286;
      line(c, `M${x} ${y}l${rand() ** 2 * 24} ${rand() * -5}`, wash(i % 3 ? wood : C.paper, rand() * .32), .38 + rand() * 1.15);
    }
    c.restore();
    // Engrave a second line just inside the working edge of the lock.
    const rim = tip === "point" ? "H-77L0 44L77 -10H116" : "H-79V44H1V15H61V-10H116";
    line(c, "M-163 -93Q-160 -38 -116 -10" + rim + "Q161 -43 156 -107", wash(wood, .82), 2.65);
    line(c, "M-151 -54Q-140 -28 -118 -15M-142 -48Q-134 -31 -116 -20", wash(wood, .6), 1.2);
    line(c, "M-162 -129Q-212 -195 -135 -252Q-83 -292 -20 -268", wash(C.paper, .72), 3.1);
    for (const x of [-115, 115]) {
      dot(c, x, -93, 11, wood);
      dot(c, x, -94, 9, mix(brass, C.paper, .36));
      line(c, `M${x - 7} -90l14 -8`, wood, 2.8);
    }
  }));
}

// Bend a fixed length of the chain into the bow. Turning the tangent of
// each short link keeps the end moving as the rest comes to a stop.
function handle(t: number, curl: number, y: number) {
  const path = new Path2D(), pts: Point[] = [];
  let x = -245;
  for (let i = 0; i <= 80; i++) {
    path.lineTo(x, y);
    if (i % 8 === 4) pts.unshift([x, y]);
    const u = (i + .5) / 80;
    const a = lerp(.91 * sin(8 * u) + .41 * sin(t * 1.5) * sin(5 * u), PI / 2 - 2 * PI * u, curl);
    x -= 4.2 * cos(a);
    y += 4.2 * sin(a);
  }
  return { path, pts };
}

// The stroke making the loop and the silhouette of the blade share a wash.
function pigment(c: Pen) {
  const tile = cached("clay", () => plate(875, 400, c => {
    c.translate(335, 50);
    const field = new Path2D("M-335 -50H540V350H-335Z");
    const rand = brushRandom(390);
    fill(c, field, mix(C.membrane, C.paper, .27));
    bloom(c, -96, 211, 205, 83, C.membrane, .54, 4);
    bloom(c, -147, 107, 134, 91, C.paper, .32, 11);
    bloom(c, 171, 103, 178, 149, C.paper, .42, 84);
    bloom(c, 330, 166, 147, 112, C.membrane, .58, 44);
    bloom(c, 468, 235, 107, 203, blue, .67, 11);
    bloom(c, 226, 282, 221, 92, blue, .53, 93);
    for (let i = 0; i < 390; i++) {
      const x = rand() * 875 - 335, y = rand() * 400 - 50;
      bloom(c, x, y, rand() ** 3 * 24 + 2, rand() * 9 + 2, i % 3 ? blue : C.paper, rand() * .17, 1 + i);
    }
    grain(c, field, .69);
  }));
  const pattern = c.createPattern(tile, "no-repeat")!;
  pattern.setTransform(new DOMMatrix().translate(-602, -180).scale(875 / tile.width));
  return pattern;
}

// The two curves at the shoulders are the first .46 and .53 of the
// antigen's flanks, cut at those parameters to hug them exactly.
function blade(tip: Tip, wave: (x: number) => number, bend: number, press: number) {
  const pt = (x: number, y: number): Point => [x, y + wave(x)];
  const d = new Path2D();
  d.moveTo(...pt(-245, 10));
  d.bezierCurveTo(...pt(-201, 10), ...pt(-183, -75 * bend), ...pt(-165.356, -45.264 * bend));
  d.quadraticCurveTo(...pt(-152.2, -18.4 * bend), ...pt(-120, 0));
  if (press === 0) {
    for (let x = -116; x < 120; x += 4) d.lineTo(x, wave(x));
  } else if (tip === "point") {
    d.lineTo(-80, 0); d.lineTo(0, 56 * press); d.lineTo(80, 0);
  } else {
    d.lineTo(-70, 0); d.lineTo(-70, 53 * press); d.lineTo(10, 53 * press);
    d.lineTo(10, 24 * press); d.lineTo(70, 24 * press); d.lineTo(70, 0);
  }
  d.lineTo(...pt(120, 0));
  d.quadraticCurveTo(...pt(157.1, -26.5 * bend), ...pt(166.11, -61.427 * bend));
  d.bezierCurveTo(...pt(177, -95 * bend), ...pt(227, -77 * bend), ...pt(226, 29 - 70 * bend));
  // Leave material under the deepest part of the impression.
  const base = 66 + 22 * bend + 16 * press;
  d.bezierCurveTo(...pt(224, 64 - 32 * bend), ...pt(172, base), ...pt(120, base));
  for (let x = 116; x >= -128; x -= 4) d.lineTo(...pt(x, base));
  d.bezierCurveTo(...pt(-173, base), ...pt(-190, 60), ...pt(-245, 60));
  return d;
}

function engrave(c: Pen) {
  line(c, oval(-298.5, 35, 64), wash(blue, .7), 2.6);
  line(c, oval(-298.5, 35, 40), wash(blue, .82), 2);
  const cuts = new Path2D();
  for (let i = 0; i < 10; i++) {
    const r = 76 - i * 2.7;
    cuts.moveTo(-298.5 + r, 35);
    cuts.arc(-298.5, 35, r, 0, 2.55 - i * .13);
  }
  line(c, cuts, wash(C.ink, .74), .88);
  line(c, "M-363 22Q-347 -40 -290 -30", wash(C.paper, .56), 3.1);
}

function ribbon(c: Pen, tip: Tip, t: number, still: number, bend: number, press: number, hard: number) {
  const wave = (x: number) => (1 - still) * (33 * sin(x / 73 + t * 1.36) + 13 * cos(x / 44 - t));
  const bow = handle(t, bend, 35 + wave(-245));
  const d = blade(tip, wave, bend, press);
  line(c, bow.path, blue, 55);
  line(c, d, blue, 5);
  const paint = pigment(c);
  c.strokeStyle = paint;
  c.lineWidth = 50;
  c.stroke(bow.path);
  faded(c, hard * ease(bend, .94, .06), () => engrave(c));
  c.save();
  c.clip(d);
  c.fillStyle = paint;
  c.fill(d);
  const cuts = new Path2D();
  for (let i = 0; i < 9; i++) {
    cuts.moveTo(47 + 12 * i, 63 - i * 3.8);
    cuts.quadraticCurveTo(205, 67 - i * 6, 220 - i * 2.9, -13 - 5 * i);
  }
  faded(c, hard, () => {
    line(c, d, wash(blue, .28), 14);
    line(c, cuts, wash(C.ink, .78), .78);
    const rim = tip === "point" ? "H-83L0 67L83 9" : "H-79V62H19V33H79V9";
    line(c, "M-154 -16Q-144 -4 -121 9" + rim + "H122Q161 -19 174 -53", wash(C.paper, .63), 2.1);
  });
  c.restore();
  // The same three links yield under either shape.
  const bent: Point[] = [
    [-226, 2], [-191, 21], [-154, 13], [-116, 0], [-76, 0], [-38, 0], [0, 0], [35, 0],
    [70, 0], [105, 0], [140, 3], [174, 13], [192, 39], [196, 68],
  ];
  const rise = tip === "step" ? [-50, -50, -23] : [-26, -52, -26];
  bent.forEach(([end, turn], i) => {
    const x = lerp(-227 + 32.5 * i, end, bend);
    bow.pts.push([x, 32 + wave(x) - bend * turn - press * (rise[i - 5] ?? 0)]);
  });
  chain(c, bow.pts, 16.6, { seq: "STNQAGTPSNGCHATYCPNQHSTY", alpha: 1 - hard });
  faded(c, hard, () => {
    for (const x of [-237, -221, -204]) {
      const band = new Path2D(`M${x} 6q4 -5 10 -1q7 30 0 61h-10q6 -30 0 -60Z`);
      fill(c, band, mix(C.membrane, C.paper, .46));
      line(c, band, blue, 2.3);
    }
  });
}

// Cut neighbouring pieces on the same fault lines. A second print of
// the key inks those lines inside the blue clay before it gives way.
function fragments(tip: Tip) {
  const rng = brushRandom(tip === "point" ? 26031 : 78192);
  const grid = Array.from({ length: 9 }, (_, j) => Array.from({ length: 25 }, (_, i): Point =>
    [i * 27.5 - 405 + 31 * (rng() - .5), j * 30 - 120 + 31 * (rng() - .5)]));
  const pieces = [];
  for (let i = 0; i < 24; i += 2) for (let j = 0; j < 8; j += 2) {
    const shape = new Path2D();
    for (const [dx, dy] of [[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1]]) shape.lineTo(...grid[j + dy][i + dx]);
    shape.closePath();
    const [x, y] = grid[j + 1][i + 1];
    pieces.push({ shape, x, y, delay: rng() * .14, vx: (rng() - .5) * 232, spin: (rng() - .5) * 7, floor: 88 + 43 * rng() });
  }
  return pieces;
}

const chips = { point: fragments("point"), step: fragments("step") };

function key(tip: Tip, cracked = false) {
  return cached("key-" + tip + cracked, () => plate(660, 240, c => {
    c.translate(405, 120);
    ribbon(c, tip, 0, 1, 1, 1, 1);
    if (!cracked) return;
    c.globalCompositeOperation = "source-atop";
    for (const piece of chips[tip]) line(c, piece.shape, blue, 3.5);
  }));
}

function crumble(c: Pen, tip: Tip, age: number) {
  if (age < .16) {
    c.drawImage(key(tip), -405, -120, 660, 240);
    faded(c, ease(age, 0, .16), () => c.drawImage(key(tip, true), -405, -120, 660, 240));
    return;
  }
  const broken = key(tip, true);
  for (const { shape, x, y, delay, vx, spin, floor } of chips[tip]) {
    const dt = Math.max(0, age - .16 - delay);
    const hit = Math.sqrt(Math.max(0, floor - y) / 680);
    const flight = Math.min(dt, hit);
    const bounce = Math.max(0, (dt - hit) * (.17 - (dt - hit)) * 900);
    c.save();
    c.translate(x + flight * vx, y + 680 * flight ** 2 - bounce);
    c.rotate(flight * spin);
    c.translate(-x, -y);
    c.clip(shape);
    c.drawImage(broken, -405, -120, 660, 240);
    c.restore();
  }
  const rng = brushRandom(tip === "point" ? 657 : 1193);
  faded(c, ease(age, .24, .23), () => {
    for (let i = 0; i < 92; i++) {
      const x = -350 + 520 * rng(), y = 113 + 49 * rng(), r = 1 + 5 * rng() ** 3;
      const dt = Math.min(Math.sqrt((y - 26) / 630), Math.max(0, age - .23 - .21 * rng()));
      const u = x + (rng() - .5) * 390 * dt, v = 26 + 630 * dt * dt;
      fill(c, `M${u} ${v}l${r} ${-r * 1.5}l${r} ${1.8 * r}Z`, wash(blue, .5 + rng() * .46));
    }
  });
}

// A half-turn eases the long, free end through a broad arc without
// whipping it round at the midpoint.
function curl(t: number, start: number, end: number) {
  return (1 - cos(PI * clamp((t - start) / (end - start)))) / 2;
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("clay", zh, en);
  const start = m("clay"), name = at("鲍林", "Linus Pauling"), idea = at("很漂亮的猜想", "a beautiful idea");
  const soft = at("抗体", "Suppose an antibody"), loose = at("软软的链子", "a soft, loose chain");
  const meet = at("碰到什么", "Whatever it meets"), fold = at("就贴着它折起来", "it folds itself around");
  const clay = at("像一块软泥", "like clay"), push = at("按在锁上", "pressed into a lock");
  const first = at("先有锁", "First the lock"), then = at("再照着", "and then a key");
  const fit = at("压出钥匙来", "molded to fit"), sounds = at("这个想法", "It sounds");
  const wrong = at("错了", "wrong");
  const u = t - start;
  c.drawImage(desk(), 0, 0, 960, 540);
  const lettering = { weight: 680, align: "left", halo: false } as const;
  const show = 1 - ease(t, soft, .54);
  say(c, "1940", 118, 209, { ...lettering, size: 64, alpha: ease(u, 0) * show });
  say(c, tr("鲍林", "Linus Pauling"), 118, 282, { ...lettering, size: 41, alpha: ease(t, name, .45) * show });

  const centre = ease(t, idea + .29, soft + .67 - idea);
  const touch = ease(t, meet, fold - meet);
  const bend = curl(t, fold, clay + .17);
  const press = ease(t, clay, push - clay + .34);
  const set = lerp(clay, push, .65), solid = ease(t, set, push - set + .36);
  const clear = ease(t, push + .48, Math.max(.68, first - push - .48));
  const pair = ease(t, first - .25, Math.max(1.65, then - first + .57));
  const scale = lerp(.92 + .07 * centre, .62, pair);
  const x = lerp(lerp(643, 591, centre), 288, pair);
  const y = lerp(lerp(449, 255, centre) + 32 * press - 43 * clear, 299, pair);
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate((.14 + .024 * sin(u * 1.25)) * (1 - centre));
  c.drawImage(lock("point"), -210, -450, 420, 532);
  faded(c, ease(t, soft), () => {
    const gap = 56 * (1 - press) + (1 - touch) * (94 + 6 * sin(u * 2) + 73 * (1 - ease(t, soft, loose - soft))) + 125 * clear;
    c.translate(0, gap);
    if (solid < 1) ribbon(c, "point", u, touch, bend, press, solid);
    else crumble(c, "point", t - wrong);
  });
  c.restore();

  const appear = ease(t, first, then - first + .27);
  const second = ease(t, then, fit - then);
  const roll = curl(t, fit, sounds);
  const close = ease(t, fit, sounds - fit);
  const fired = ease(t, lerp(fit, sounds, .5), (sounds - fit) * .48);
  const lift = ease(t, sounds, .77);
  faded(c, appear, () => {
    c.translate(782 + 188 * (1 - appear), 299);
    c.scale(.62, .62);
    c.drawImage(lock("step"), -210, -450, 420, 532);
    faded(c, ease(t, then, .43), () => {
      c.translate(0, 53 * (1 - close) + 112 * (1 - second) + 125 * lift);
      if (roll < 1) ribbon(c, "step", u, second, roll, close, fired);
      else crumble(c, "step", t - wrong);
    });
  });
  sunlight(c, u);
}
