// Stay on the inside face of the glucose transporter. The same folded
// protein that meets each incoming sugar can also touch the signal maker.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { dna, glucose } from "../molecules";
import { lobe } from "../molecules-art";
import { blue, entrance, helper, signal } from "./lunch-art";

const { sin, cos, PI } = Math;
const wall = 186, gate = 144;
const slate = mix(C.machine, C.ink, .16);
const moving = mix(slate, C.membrane, .39);
const label = { size: 24, weight: 650 };

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("messenger", zh, en);
  return {
    glucose: at("葡萄糖少了", "the glucose is running low"),
    protein: at("有一个蛋白质", "There's a protein"),
    carry: at("本来是帮忙搬", "whose job is to help"),
    low: at("葡萄糖一少", "When there's not much"),
    idle: at("它闲了下来", "it's free"),
    nudge: at("就去碰一碰", "and it nudges"),
    make: at("信号就造出来了", "and that one starts"),
    watch: at("没有谁在盯着", "Nobody is watching"),
    think: at("也没有谁在想", "Nobody is thinking"),
    meet: at("一个碰一个", "One thing bumps"),
    news: at("消息就传到了", "and the news reaches"),
    dna: at("DNA 上", "the DNA"),
    end: m("verdict"),
  };
}
type Plan = ReturnType<typeof plan>;

function water(c: Pen, t: number) {
  c.drawImage(cached("section", () => plate(1160, 640, p => {
    p.drawImage(ground("water"), 0, 0, 1160, 640);
    bloom(p, 533, 254, 358, 232, C.paper, .67, 12);
    bloom(p, 959, 518, 310, 179, C.membrane, .15, 5);
    bloom(p, 312, 29, 107, 198, C.ok, .12, 43);
    // Let the two washes meet softly in the passage.
    const outside = plate(375, 640, q => {
      q.drawImage(ground(), 0, 0, 375, 640);
      const edge = q.createLinearGradient(wall + 35, 0, wall + 165, 0);
      edge.addColorStop(0, C.paper);
      edge.addColorStop(1, wash(C.paper, 0));
      q.globalCompositeOperation = "destination-in";
      q.fillStyle = edge;
      q.fillRect(0, 0, 375, 640);
    });
    p.drawImage(outside, 0, 0, 375, 640);
    bloom(p, 84, 256, 134, 221, C.energy, .09, 17);
  })), -100, -50, 1160, 640);
  const rng = brushRandom(836);
  for (let i = 0; i < 130; i++) {
    const x = rng() * 1050 - 45, y = rng() * 540;
    dot(c, x + 7 * cos(.53 * t + i), y + 5 * sin(.64 * t + i), .9 + 3 * rng() ** 2,
      wash(i % 3 ? C.card : C.machine, i % 3 ? .47 : .15));
  }
  c.save();
  c.translate(wall, gate);
  c.rotate(-PI / 2);
  membrane(c, { x0: -550, x1: 300, thick: 96, t, gaps: [[-63, 63]] });
  c.restore();
}

// Two pairs of lips open in succession, first to the meal, then to the cell.
function transporter(c: Pen, outer: number, inner: number) {
  c.save();
  c.translate(wall, gate);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    lobe(c, "sugar-wall", "M-56 38Q-40 24-9 37Q27 23 51 35C73 54 58 86 30 82Q7 99-19 82Q-56 91-56 63Z",
      [-59, 26, 64, 96], 39, C.machine, "M-19 82Q-9 74-17 52M32 82Q46 74 37 53");
    for (const lip of [-1, 1]) {
      c.save();
      c.scale(lip, 1);
      c.translate(0, 23 * (lip < 0 ? outer : inner));
      lobe(c, "sugar-lip", "M-6 32C-7 12 8 16 20 9C45-6 68 10 65 35Q62 53 39 47Q14 61-6 32Z",
        [-8, 0, 68, 53], 56, mix(C.machine, C.membrane, .19),
        "M7 41Q16 22 34 28T64 18M34 28Q42 36 39 47");
      c.restore();
    }
    c.restore();
  }
  c.restore();
}

// The hollow between the two lobes comes up under each ring. Its far
// lip folds down to let go. When there is no cargo the whole piece turns.
function carrier(c: Pen, x: number, y: number, turn: number, release: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  lobe(c, "transfer-base", "M-61 26Q-53 8-31 16Q-14 35 15 22Q33 6 53 18C76 38 48 63 28 59Q0 80-25 61Q-59 65-61 26Z",
    [-64, 8, 64, 72], 47, moving, "M-25 61Q-30 45-14 36M28 59Q17 43 23 29M-56 40Q-45 36-39 17");
  c.translate(34, 27);
  c.rotate(.89 * release);
  lobe(c, "transfer-tip", "M-12-4Q-2-14-7-30C-15-58 23-69 32-48Q53-39 37-17Q49 11 17 15Q-9 24-12-4Z",
    [-15, -62, 46, 21], 89, mix(moving, C.membrane, .21), "M37-17Q22-26 9-16M32-48Q13-45 11-32");
  c.restore();
}

// A cycle has one centre crossing. The ring slows in the cradle and
// leaves on the same side as the dipping lip.
function traffic(c: Pen, t: number, p: Plan, turn: number, touch: number) {
  const first = p.carry + .06, last = p.idle - .86;
  const interval = (last - first) / 3;
  const rings = [];
  let outer = 0, inner = 0, take = 0, release = 0;
  for (let i = 0; i < 4; i++) {
    const u = (t - first) / interval - i;
    if (u < -1.9 || u > 1.55) continue;
    const far = ease(-u, .2, .72), off = clamp(u - .52);
    const x = wall + (u < 0 ? u * (231 + 85 * clamp(1 + u / .44) ** 2)
      : 124 * sin(PI / 2 * clamp(u / .61)) + 212 * off ** 2 * (2 - off));
    const y = gate + far * (i % 2 ? 69 : -34) - 49 * off + 9 * sin(t + i) * far;
    outer = Math.max(outer, during(u, -.61, .17, .24));
    inner = Math.max(inner, during(u, -.15, .54, .22));
    take = Math.max(take, during(u, -.02, .94, .34));
    release = Math.max(release, during(u, .38, .96, .25));
    rings.push({ x, y, alpha: 1 - ease(u, 1, .51) });
  }
  transporter(c, outer, inner);
  const waiting = 1 - ease(t, p.protein, .83);
  const x = lerp(318 - 11 * take + 49 * waiting + 3 * sin(t * 2), 357, turn);
  const y = lerp(gate + 6 - 9 * take + 28 * waiting + 3 * cos(1.8 * t), 211, turn) + 6 * touch;
  carrier(c, x, y, .31 * waiting + .04 * sin(t * 2) * (1 - turn) + 1.16 * turn, release);
  for (const q of rings) glucose(c, q.x, q.y, 56, { t, alpha: q.alpha });
  say(c, tr("蛋白质", "Protein"), 324, 233, {
    size: 14, weight: 650, color: blue, alpha: during(t, p.protein + .57, p.low, .45),
  });
}

function cyclase(c: Pen, pressed: number, open: number) {
  c.save();
  c.translate(293, 359);
  lobe(c, "cyclase-stem", "M-76-31Q-67-54-48-49Q-30-68-18-41L6 29Q-5 61-38 47Q-63 62-74 32Q-88 8-76-31Z",
    [-83, -61, 10, 57], 162, slate, "M-74 32Q-56 20-62-1M-48-49Q-58-29-41-22");
  c.save();
  c.translate(0, 8 * pressed);
  c.rotate(-.13 * pressed);
  lobe(c, "cyclase-top", "M-36-4Q-58-30-29-57C-29-85 7-105 33-81Q55-90 72-63Q97-57 93-34Q99-16 71-15Q49-26 41-8Q3 24-36-4Z",
    [-51, -97, 99, 10], 141, C.machine, "M-29-57Q-3-61 3-40T38-30M33-81Q19-62 42-50T72-63");
  c.restore();
  c.rotate(.24 * open);
  lobe(c, "cyclase-lower", "M-48 4Q-28-22 4-13Q28-21 44 1Q52 21 78 12C113 8 113 60 85 65Q71 90 36 76Q13 90-6 67Q-45 66-43 42Q-61 28-48 4Z",
    [-56, -21, 109, 88], 38, mix(C.machine, C.paper, .14), "M-6 67Q3 48-3 37Q-6 20 22 16M36 76Q56 65 44 54T65 35M-43 42Q-21 32-29 14");
  c.restore();
}

function relay(c: Pen, t: number, p: Plan, touch: number, wide: number) {
  const send = p.make, catchAt = p.meet + .28;
  const wave = Math.max(0, (t - send) / 1.04);
  cyclase(c, touch, touch * (.4 + .6 * sin(PI * wave) ** 2));
  const caught = ease(t, catchAt - .71, .71);
  const dock = ease(t, p.news - .31, Math.min(1.15, p.dna - p.news + .45));
  const hx = lerp(688 + 9 * cos(t * 1.3), 642, dock);
  const hy = lerp(250 + 8 * sin(t), 405, dock);
  faded(c, ease(wide, 0, .39), () => {
    entrance(c, 839, 428, 0);
    dna(c, u => {
      const x = 388 + 681 * u;
      return [x, 428 + .0055 * Math.max(565 - x, 0) ** 2];
    }, { seq: "GAGTCTACGATCGTATGCTAATGGCTTATG", twist: 1, t: t * .18 });
    helper(c, hx, hy, 187, t, caught, 0);
  });
  // Follow one signal all the way into the recess on the blue helper.
  // Its neighbours diffuse away from the same opening.
  const u = clamp((t - send) / (catchAt - send));
  // Clear the mouth of the enzyme before drifting up towards the helper.
  const rise = u * u * (2 - u);
  faded(c, ease(t, send, .43) * (1 - ease(caught, .95, .05)), () => {
    signal(c, lerp(365, hx, u) + (55 + 10 * sin(2.7 * t)) * sin(PI * u),
      lerp(362, hy - 86, rise) - (159 + 6 * cos(3.4 * t)) * sin(PI * rise), 47);
  });
  const drift = [[518, 306, 48], [552, 104, 48], [481, 159, 48], [447, 236, 35]];
  for (const [i, [x, y, bow]] of drift.entries()) {
    const age = wave - i - 1, k = 1 - Math.exp(-.91 * Math.max(0, age));
    faded(c, ease(age, 0, .41), () => signal(c, lerp(371, x + 9 * sin(t + i), k) + bow * sin(PI * k),
      lerp(360, y + 10 * cos(1.6 * t + i), k), 37));
  }
  say(c, tr("信号", "Signal"), 463, 385, { ...label, alpha: during(t, send + .29, p.think, .5) });
  say(c, tr("帮手", "Helper"), 848, 180, { ...label, color: blue, alpha: during(t, p.think, p.news, .45) });
  say(c, "DNA", 844, 338, { ...label, color: blue, alpha: during(t, p.news, p.end, .39) });
}

/** The last sugar leaves the carrier free to touch its neighbour. */
export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const turn = ease(t, p.nudge, Math.min(1.37, p.make - p.nudge - .3));
  const touch = ease(turn, .83, .17);
  const down = ease(t, p.low + .13, p.nudge - p.low + .94);
  const wide = ease(t, p.watch - 1, p.meet - p.watch + .24);
  const z = lerp(lerp(2.08, 1.34, down), 1, wide);
  camera(c, lerp(lerp(239, 262, down), 480, wide), lerp(lerp(145, 263, down), 270, wide), z, () => {
    water(c, t);
    // The last few rings outside. The question holds on the empty gate.
    for (const [i, [x, y]] of [[51, 151], [86, 213], [86, 90]].entries()) {
      const gone = ease(t, p.glucose + .46 * i, .85);
      glucose(c, x - 27 * gone + 6 * sin(t + i), y + 16 * gone + 5 * cos(t + i), 57, { t, alpha: 1 - gone });
    }
    say(c, tr("葡萄糖", "Glucose"), 64, 48, { size: 14, weight: 650, alpha: during(t, p.glucose, p.glucose + 1.58) });
    traffic(c, t, p, turn, touch);
    faded(c, ease(down, 0, .16), () => relay(c, t, p, touch, wide));
  });
}
