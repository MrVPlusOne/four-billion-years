// On the electron staircase the three contributions are unequal. Try them
// against the same opening, then put them behind one dam and draw from it.
import { dot, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import {
  SYNTHASE_ENTRY, SYNTHASE_EXIT, atp, crowd, electron, membrane, proton, pump, pumpGap, riding, synthase, synthaseGap,
} from "../membrane";
import { dam, washed } from "../soup/dam-art";
import { reservoir, staircase } from "./pump-art";
import { MOUTH, PUMPS, RP, SIZE, THICK, TURBINE, WHEEL, Y, along, piled, seat, stroke, type Spot } from "./pump-run";
import { scene } from "./spinach-art";

function moments(m: Moments) {
  const s = (zh: string, en: string) => m("savings", zh, en);
  return {
    step: s("电子每下一级", "Couldn't each step"),
    direct: s("直接造一个", "just make one ATP"),
    trouble: s("因为数目对不上", "The trouble is"),
    pumps: s("三座泵", "Each of the three pumps"),
    energy: s("从电子那里", "gets a different amount"),
    compare: s("都不是刚刚好", "and none of them"),
    fine: s("没关系", "It doesn't matter"),
    save: s("全都先存进", "It all goes"),
    need: s("那边什么时候要", "And when some is needed"),
    draw: s("再从这里取", "it comes out of there") - .28,
    coins: s("就像攒零钱", "It's like saving coins"),
    sizes: s("一枚一枚", "They come in different sizes"),
    pour: s("倒进同一个罐子", "but drop them all"),
    spend: s("就好花了", "and you can spend"),
    last: m.end("savings"),
    next: m("shaft"),
  };
}
type When = ReturnType<typeof moments>;
const stations = [1, 2, 3] as const;
const radii = [69, 21, 37];
const pool = crowd(46, 88, { x0: -20, x1: 980, y0: 8, y1: Y - THICK / 2 - 34 });
// Leave room beside the third slot for the support that hangs down from the ring.
const rotor = TURBINE + 32;
const wheelGap = synthaseGap(rotor, THICK);
const gaps = [...PUMPS.map(x => pumpGap(x, THICK)), wheelGap];

export function savings(c: Pen, t: number, m: Moments) {
  const w = moments(m);
  const water = 1 - ease(t, w.step - .83, .77);
  if (water > 0) dam(c, { t, gate: 1, reach: 2, flow: t * 206, turn: t * .43 });
  scene(c, 1 - water, p => machinery(p, t, w));
}

/** Use the same layout as the first view of the dam. In the last moments
 * the camera comes to rest where the following shot opens the machine. */
function machinery(c: Pen, t: number, w: When) {
  const close = ease(t, w.next - 1.71, 1.69);
  const test = ease(t, w.trouble, w.pumps + .08 - w.trouble);
  const y = through(t, [w.trouble, 272], [w.pumps + .08, 139], [w.save, 139], [w.need, 215],
    [w.coins + .24, 215], [w.sizes + .66, 340], [w.spend, 340], [w.next - .05, 184]);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.save();
  c.translate(lerp(rotor, 480, close), lerp(y, 135, close));
  const zoom = lerp(1, 500 / WHEEL, close);
  c.scale(zoom, zoom);
  c.translate(-rotor, -Y);

  const jar = during(t, w.coins + .26, w.spend + 1.12, .66);
  const drop = (i: number) => ease(t, w.pour + .15 * i, .58);
  const stored = (i: number) => ease(t, w.save + .2 * i + .65, .81);
  const total = (f: (i: number) => number) =>
    radii.reduce((sum, r, i) => sum + r * f(i), 0) / radii.reduce((a, b) => a + b);
  const paid = clamp((t - w.need) / (w.draw - w.need));
  const depth = .15 + .79 * total(stored) - .37 * paid + .4 * total(drop);
  // Extend the wash above its usual frame as the camera rises to see the jar.
  // Keep the surface, and the protons beneath it, at their original heights.
  c.save();
  const floor = piled(0, 0);
  c.translate(0, floor);
  c.scale(1, 1.25);
  c.translate(0, -floor);
  reservoir(c, depth * (1 - close) * (1 - .6 * jar), depth / 1.25, t);
  c.restore();
  pool(t).forEach(([x, y], i) => faded(c, clamp(90 * depth - i) * (1 - jar * .83), () =>
    proton(c, x, piled(y, depth), RP * (i % 3 ? 1 : .72))));
  const away = ease(close, .1, .75);
  if (away > 0) membrane(c, { x0: -180, x1: 1300, y: Y, thick: THICK, t, gaps: [wheelGap] });
  faded(c, 1 - away, () => membrane(c, { x0: -180, x1: 1300, y: Y, thick: THICK, t, gaps }));
  const direct = during(t, w.direct, w.trouble + .35, .45);
  const trying = ease(test, .58, .42) - ease(t, w.fine, .55);
  const earnings = (w.compare - w.energy) / 3;
  const position = clamp((t - w.energy) / earnings, 0, 3);
  const first = ease(t, w.step, w.direct - w.step + .4);
  const stairs = during(t, w.step - .3, w.trouble + .35, .4);
  staircase(c, stairs, { x: lerp(30, seat(0)[0], ease(first, 0, .56)), down: ease(first, .56, .44) });
  if (stairs > 0) faded(c, stairs, () =>
    electron(c, lerp(30, seat(0)[0], ease(first, 0, .56)), 60 + 40 * ease(first, .56, .44), 14));

  PUMPS.forEach((x, i) => {
    const on = clamp(position - i), load = ease(on, 0, .35);
    const deposit = t - w.save - i * .2;
    const jaw = stroke(1.23 * load + 1.76 * ease(deposit, .22, 1.1));
    faded(c, 1 - away, () => pump(c, x, Y, SIZE, { ...jaw, station: stations[i] }));
    const out = ease(deposit, .75, .68);
    const passenger = Y + MOUTH * (1 - jaw.proton) - 76 * out;
    faded(c, load * (1 - out), () => proton(c, x, passenger, RP));
    say(c, "?", x, Y + 113, { weight: 700, size: 36, alpha: direct });
    faded(c, ease(t, w.direct, .46) - ease(t, w.fine, .55), () => atp(c, x, Y + lerp(166, 306, test), 25));
    trial(c, t, w, i, trying, on);
  });
  // The electron reaches each seat in turn.
  faded(c, during(t, w.energy, w.compare + .55), () => {
    const places: Spot[] = [[42, Y], seat(0), seat(1), seat(2)];
    const i = Math.min(2, Math.floor(position));
    const [x, y] = along(places.slice(i, i + 2), ease(position - i, 0, .48));
    dot(c, x, y, 15, C.paper);
    electron(c, x, y, 12);
  });
  turbine(c, t, w, paid);
  faded(c, jar, () => savingJar(c, t, w, drop));
  c.restore();
}

const metal = mix(C.energy, C.ink, .66);
const coinFace = () => cached("coin", () => plate(160, 160, p => {
  const circle = (r: number) => {
    const face = new Path2D();
    face.arc(80, 80, r, 0, 2 * Math.PI);
    return face;
  };
  washed(p, circle(76), C.energy, [5, 5, 155, 155], 32, { edge: 3.7, pale: .19 });
  line(p, circle(63), metal, 1.8);
  line(p, circle(60), mix(C.energy, C.paper, .7), 2);
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24;
    dot(p, 80 + 69 * Math.sin(a), 80 + 69 * Math.cos(a), 1.7, metal);
  }
  // A sun stamped into the gold, with no face value.
  p.translate(80, 80);
  for (let i = 0; i < 12; i++) {
    p.rotate(Math.PI / 6);
    line(p, "M0 29V45", metal, 4.2);
  }
  dot(p, 0, 0, 20, mix(C.energy, C.paper, .5));
  p.strokeStyle = metal;
  p.lineWidth = 3.8;
  p.stroke();
}));
function coin(c: Pen, x: number, y: number, r: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const d = r * 80 / 76;
  c.drawImage(coinFace(), -d, -d, 2 * d, 2 * d);
  c.restore();
}

/** A slot exactly as wide as one ATP. One coin lodges on its shoulders and
 * the others leave daylight on both sides. All three are taken back. */
function trial(c: Pen, t: number, w: When, i: number, k: number, on: number) {
  const x = PUMPS[i], r = radii[i], gap = 52.5, lip = Y + 210;
  const tryIt = ease(t, w.compare + i * .13, .58);
  const height = lip - Math.max(6, Math.sqrt(Math.max(0, r * r - gap * gap)));
  const give = ease(t, w.save + i * .2, .74);
  faded(c, k, () => {
    for (const side of [-1, 1]) {
      const path = `M${x + side * 74} ${lip}h${-side * (74 - gap)}v30`;
      line(c, path, C.ink, 9);
      line(c, path, mix(C.machine, C.paper, .3), 5);
    }
    faded(c, tryIt, () => {
      const ink = mix(C.selfish, C.ink, .28);
      line(c, `M${x - 14} ${lip + 47}h28m-28 8h28m-6-14l-16 20`, ink, 3.7);
    });
  });
  const release = ease(on, .37, .59);
  const from = lerp(Y + 158, height, tryIt);
  faded(c, release * (1 - ease(give, .64, .36)), () =>
    coin(c, x, lerp(lerp(Y + 85, from, release), Y + 47, give),
      r * (.65 + .35 * release) * (1 - .82 * give), .6 * give - .62 * release));
}

const into = (ps: Spot[]) => ps.map(([x, y]): Spot => [rotor + x * WHEEL, Y + y * WHEEL]);
const entry = into([[-.22, -.47], ...SYNTHASE_ENTRY]);
const exit = into([...SYNTHASE_EXIT, [-.27, .39]]);

/** A turn draws eight protons and gives three equal tokens. The next
 * passage takes this machine apart to show how each third works. */
function turbine(c: Pen, t: number, w: When, paid: number) {
  const turns = paid + Math.max(0, t - w.pour - .5) * .28;
  synthase(c, rotor, Y, WHEEL, { turn: turns, load: riding(turns) });
  for (let i = Math.max(0, Math.floor(8 * turns) - 1); i < 8 * turns; i++) {
    const u = 8 * turns - i;
    const drift = i === 7 ? u + Math.max(0, t - w.draw) * 3 : u;
    faded(c, during(drift, 0, 1.65, .37), () => {
      proton(c, ...along(entry, drift / 1.65), RP * .87);
      proton(c, ...along(exit, drift / 1.65), RP * .87);
    });
  }
  for (let i = 0; i < 3; i++) {
    const u = t - lerp(w.need, w.draw, (i + 1) / 3), out = 1 - (1 - clamp(u / (1.3 - .34 * i))) ** 2;
    const x = lerp(rotor - 56, 588 - (2 - i) * 152, out);
    faded(c, ease(u, 0, .22) - ease(t, w.coins + .5, .52), () =>
      atp(c, x, Y + 214 + 3 * Math.sin(t + i), 27 * (.6 + .4 * out)));
  }
  const spend = ease(t, w.spend + .16, .63);
  faded(c, spend * (1 - ease(t, w.last - .27, .5)), () =>
    atp(c, rotor - 55 - spend * 176, Y + 124, 25));
}

/** The rim lies across the rising water, so the same reservoir serves as
 * the jar. The deposits retain their relative sizes. */
function savingJar(c: Pen, t: number, w: When, drop: (i: number) => number) {
  const glass = mix(C.membrane, C.ink, .36);
  c.translate(0, -17);
  const shape = "M101 105V124C101 139 67 141 67 162V193Q67 224 102 224H649Q686 224 686 193V162C686 141 654 139 654 124V105Z";
  fill(c, shape, wash(C.water, .8));
  c.save();
  c.clip(new Path2D(shape));
  const level = 192 - 34 * drop(0) - 11 * drop(1) - 17 * drop(2);
  const water = new Path2D();
  water.moveTo(60, 230);
  for (let x = 60; x <= 696; x += 4) water.lineTo(x, level + 1.7 * Math.sin(x / 25 + 2 * t) + Math.sin(x / 9 - t * 2));
  water.lineTo(696, 230);
  c.save();
  c.clip(water);
  c.drawImage(ground("deep"), 0, 65, 720, 185);
  fill(c, water, wash(C.membrane, .23));
  c.restore();
  line(c, water, C.paper, 3.5);
  line(c, water, glass, 1.4);
  c.restore();
  line(c, shape, C.paper, 8);
  line(c, shape, glass, 3.1);
  line(c, "M85 156Q78 179 85 203M106 214H646M666 201V166", wash(C.paper, .85), 4);
  const rim = new Path2D();
  rim.ellipse(377, 104, 288, 14, 0, 0, 2 * Math.PI);
  fill(c, rim, wash(C.water, .37));
  line(c, rim, glass, 3.5);
  PUMPS.forEach((x, i) => {
    const k = drop(i), r = radii[i] * .66;
    const lift = ease(t, w.sizes - .55 + .2 * i, .82);
    const y = lerp(lerp(221, 32, lift), 211 - r, k);
    faded(c, lift, () => coin(c, x, y, r, i - lift + 1.8 * k));
  });
  line(c, "M89 104C98 122 656 122 665 104", C.paper, 7);
  line(c, "M89 104C98 122 656 122 665 104", glass, 2.5);
}
