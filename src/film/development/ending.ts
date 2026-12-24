// A room becomes a ring of cells. Follow one of them back to the beginning.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { rows } from "../../sims/turing-model";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { IRIS, iris } from "../replicators/blindspot-art";
import { eye } from "../origami/poses-art";
import { paint as newt } from "./newt";
import { twins } from "./newt-art";
import { nest } from "./ending-hill";
import { child } from "./ending-child";
import { dye, section } from "./slope-art";
import { margin, palm } from "./tiny-palms";

const { sin, cos, PI } = Math;
const ice = mix(C.water, C.reporterA, .25);
const straw = mix(C.energy, C.paper, .64), coral = mix(C.proton, C.paper, .57);

function plan(m: Moments) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  return {
    start: m("recap"), two: r("变两个", "becomes two"), four: r("变四个", "become four"),
    multiply: r("要是每回", "and just"), count: r("四十五回", "forty-five"),
    total: r("超过三十万亿", "more than thirty trillion"), none: r("没有人拿着图纸", "Nobody holds"),
    newt: r("开头那只蝾螈", "There wasn't one"), patch: r("一小块细胞", "One little patch"),
    sent: r("传了几句话", "sent a few messages"), nearby: r("旁边的细胞", "and the cells around"),
    build: r("就自己动起手来", "did the building"),
    slope: r("有的细胞，看看", "Some cells check"), stripes: r("有的跟邻居", "Some keep"),
    hear: r("有的听到", "Some hear"), here: r("在这里", "make an eye"),
    eye: r("造一只眼睛", "make an eye here"), hand: r("有的收到信号", "Some get a signal"),
    leave: r("悄悄退了场", "and quietly"), end: r("最后", "And in the end"),
    you: r("就有了你", "there's you"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t < p.start + .4) return nest(c, t, m);
  const stars = ease(t, p.multiply + .8, p.total - p.multiply - .51);
  const gather = ease(t, p.slope, .83);
  const recall = ease(t, p.newt, .94) * (1 - gather);
  const close = ease(t, Math.max(p.leave + 2, p.you - .09), .76);
  c.drawImage(ground("night"), 0, 0, W, H);
  faded(c, 1 - stars, () => generations(c, t, p));
  faded(c, stars * (1 - close), () => {
    if (recall < 1) galaxy(c, t - p.start, gather);
    faded(c, recall, () => secondBody(c, t, m, p));
    if (gather) memories(c, t, p, gather);
  });
  numbers(c, t, p);
  faded(c, close, () => child(c, t - p.end));
}

function secondBody(c: Pen, t: number, m: Moments, p: Plan) {
  // Revisit the graft after the tools have left, before the veil comes in.
  // In the opening shot it sits 120 units from the centre at a tilt of .64.
  const x = 480 - 1.17 * 120 * sin(.64), y = 270 + 1.17 * (120 * cos(.64) - 9);
  const grow = ease(t, p.nearby, p.build - p.nearby + .78);
  const reveal = ease(t, p.nearby, .83);
  const focus = ease(t, p.newt + .9, Math.min(3.4, p.patch - p.newt));
  if (reveal < 1) camera(c, lerp(480, x, .71 * focus), lerp(270, y, .71 * focus), 1 + .44 * focus, () => {
    // Hold the fully labelled frame until the ring takes over.
    newt(c, m("graft") + 1.86 + .46 * ease(t, p.patch - .5, .5), m);
    c.beginPath();
    c.arc(480, 270 - 9 * 1.17, 179 * 1.17, 0, 2 * PI);
    c.clip();
    for (let i = 0; i < 3; i++) {
      const wave = clamp((t - p.sent - .39 * i) / 1.14);
      const circle = new Path2D();
      circle.arc(x, y, 28 + 116 * wave, 0, 2 * PI);
      line(c, circle, wash(straw, .94 * sin(PI * wave)), 3.8);
    }
    const spot = new Path2D();
    spot.ellipse(x, y, 45, 28, .64, 0, 2 * PI);
    line(c, spot, wash(straw, during(t, p.patch, p.sent + .48)), 3);
  });
  faded(c, reveal, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    c.translate(480, 270);
    c.scale(.65 + .35 * grow, .65 + .35 * grow);
    c.translate(-480, -270);
    twins(c, t, m);
  });
}

function generations(c: Pen, t: number, p: Plan) {
  // The split drawing has seven mitochondria in each lobe. Blend into
  // the fuller daughter drawings at rest, before the next furrow starts.
  const first = ease(t, p.four - .53, .53), second = ease(t, p.multiply - .23, .49);
  if (first < 1) {
    const divide = ease(t, p.two, Math.min(.67, (p.four - p.two) * .6));
    animalCell(c, 480, 270, 394 - divide * 32, { t, divide });
  }
  if (second < 1) daughters(c, first, q => {
    const divide = ease(t, p.four, Math.min(.65, (p.multiply - p.four) * .6));
    for (const s of [-1, 1]) animalCell(q, 480 + (143 - 23 * divide) * s, 270, 249, { t, divide, angle: PI / 2 });
  });
  const elapsed = (t - p.multiply - .26) / (p.total - p.multiply - .26);
  daughters(c, second, q => multiply(q, t, elapsed));
}

function daughters(c: Pen, alpha: number, paint: (q: Pen) => void) {
  if (!alpha) return;
  if (alpha === 1) return paint(c);
  const layer = cached("daughters", () => plate(W, H, () => {}));
  const q = layer.getContext("2d")!;
  q.drawImage(ground("night"), 0, 0, W, H);
  paint(q);
  faded(c, alpha, () => c.drawImage(layer, 0, 0, W, H));
}

function multiply(c: Pen, t: number, elapsed: number) {
  // Each generation starts at the centres of the two lobes of its parent.
  const points = [[-120,-98],[120,-98],[-120,98],[120,98]];
  const steps = [0, .23, .42, .57, .69, .79, .87, .94, 1];
  let size = 169, alpha = 1;
  for (let j = 0; j < steps.length - 1; j++) {
    const span = steps[j + 1] - steps[j];
    const rest = j < 3 ? span * .32 : 0;
    const k = ease(elapsed, steps[j], span - rest);
    const next = rest ? ease(elapsed, steps[j + 1] - rest, rest) : Number(k === 1);
    const angle = j % 2 * PI / 2;
    const width = size * (1 - .08 * k);
    const burst = ease(elapsed, .17, .8);
    const stamp = cached("small cell", () => cellStamp(ice));
    if (next < 1 || j === steps.length - 2) daughters(c, alpha, q => {
      for (const [x,y] of points) {
        const u = 480 + x * (1 + 1.47 * burst) + burst * 32 * sin(x * .08 + y * .07);
        const v = 270 + y * (1 + .74 * burst) - burst * .43 * x;
        if (j < 3) animalCell(q, u, v, width, { t, angle, divide: k, cut: 1 - .71 * burst });
        else {
          const d = width * (1 - k * .33);
          for (const side of [-1,1]) {
            const r = width * .395 * k * side;
            q.drawImage(stamp, u + r * cos(angle) - d / 2, v + r * sin(angle) - d / 2, d, d);
          }
        }
      }
    });
    if (!next || j === steps.length - 2) break;
    alpha = next;
    const n = points.length;
    for (let i = 0; i < n; i++) {
      const [x,y] = points[i], r = width * .395;
      points[i] = [x - r * cos(angle), y - r * sin(angle)];
      points.push([x + r * cos(angle), y + r * sin(angle)]);
    }
    size = width * .68;
  }
}

function numbers(c: Pen, t: number, p: Plan) {
  const style = { size: 42, weight: 685, halo: false, align: "left" } as const;
  const away = p.none + 1.22;
  faded(c, during(t, p.count, away, .49), () => {
    const veil = c.createRadialGradient(103, 73, 96, 103, 73, 363);
    veil.addColorStop(0, wash(C.ink, .78));
    veil.addColorStop(1, wash(C.ink, 0));
    c.fillStyle = veil;
    c.fillRect(0, 0, 480, 440);
  });
  say(c, tr("45 次翻倍", "45 doublings"), 60, 68, {
    ...style, alpha: during(t, p.count, away, .49), color: C.paper,
  });
  say(c, tr("超过 30 万亿", "Over 30 trillion"), 60, 128, {
    ...style, size: 48, color: straw, alpha: during(t, p.total, away, .49),
  });
}

function spiral() {
  return cached("spiral", () => plate(1280, 780, c => {
    c.translate(640, 390);
    c.rotate(-.35);
    c.scale(1, .59);
    const rand = brushRandom(873), inks = [C.water, ice, C.card, straw, C.energy];
    for (let i = 0; i < 18900; i++) {
      const r = 675 * rand() ** 1.35, a = PI * (i % 2) + 4.8 * (r / 500) ** .69 + (rand() - .5) * (1.4 * rand() + .19);
      const x = r * cos(a) + (rand() - .5) * 140, y = r * sin(a) + (rand() - .5) * 121;
      if (i < 390) {
        const w = 18 + rand() * 116;
        bloom(c, x, y, w, w * .88, [C.membrane, C.reporterA, C.water, C.machine, C.ink][i % 5], rand() * .19, i + 4);
      } else {
        const ink = r < 90 ? straw : inks[i % 5];
        dot(c, x, y, .4 + 2.2 * rand() ** 4, wash(ink, (.21 + rand() * .74) * clamp((680 - r) / 250)));
      }
    }
    bloom(c, 2, 1, 94, 78, straw, .36, 19);
    bloom(c, -4, -6, 33, 35, C.card, .55, 13);
    grain(c, new Path2D("M-650-640H650V640H-650Z"), .16);
  }));
}

function galaxy(c: Pen, age: number, gather: number) {
  c.save();
  c.translate(543 - 63 * gather, 295 - 28 * gather);
  c.rotate((age - 8) * .034);
  const s = .98 + gather * .62;
  c.scale(s, s);
  faded(c, 1 - .74 * gather, () => c.drawImage(spiral(), -640, -390, 1280, 780));
  const rand = brushRandom(238);
  const stamps = [cached("blue cell", () => cellStamp(ice)), cached("light cell", () => cellStamp(straw))];
  for (let i = 0; i < 640; i++) {
    const a = i * 6.41 + .08 * age;
    const x = 1290 * (rand() - .5) + 4 * sin(a), y = 793 * (rand() - .5) + 4 * cos(a);
    const d = .74 + 11 * rand() ** 7;
    faded(c, (.73 + .24 * sin(a + age)) * (1 - gather * .81), () => {
      if (d < 4) dot(c, x, y, d * .52, ice);
      else c.drawImage(stamps[i % 2], x - d / 2, y - d / 2, d, d);
    });
  }
  c.restore();
}

// Replay the middle row of the course's Turing experiment. Carry the
// same cells from a concentration gradient into alternating dark bands.
const bands = (() => {
  const field = rows()[1];
  for (let i = 0; i < 1200; i++) field.advance(16);
  const peak = Math.max(...field.u), trough = Math.min(...field.u);
  return field.u.map(value => (value - trough) / (peak - trough));
})();

function pattern(c: Pen, t: number, p: Plan, gather: number) {
  const slope = ease(t, p.slope, .61), stripes = ease(t, p.stripes, .68);
  const pack = ease(t, p.hear, p.here - p.hear + .36);
  const rand = brushRandom(538);
  const palette = Array.from({ length: 13 }, (_, i) =>
    cached("colony" + i, () => cellStamp(mix(straw, mix(dye, C.ink, .66), i / 12))));
  for (let i = 0; i < bands.length; i++) {
    const u = (i + .5) / bands.length, d = 2 * u - 1;
    const v = lerp(Math.exp(-u / .25), bands[i], stripes);
    const height = section(u, 1) - section(u, 0);
    for (let j = -15; j <= 15; j++) {
      if (Math.abs(j * 8.3) > height) continue;
      // The nearest cells drift into the pupil's rim, the outer cells
      // out to the edge of the iris. Neighbours stay close on the way in.
      const a = Math.atan2(j * .067, d) + (rand() - .5) * .17;
      const s = clamp(Math.hypot(d, j * .067) + (rand() - .5) * .13);
      const dx = (rand() - .5) * 152, dy = (rand() - .5) * 226;
      const x = 480 + d * 401 + 4 * (j % 2) + 2.3 * sin(j * .17 + t * .8);
      const y = 255 + 8.3 * j + section(u, 0) + (rand() - .5) * 3;
      const size = lerp(2 + rand() * 3, 9.9, gather) * (1 - pack * (.35 + rand() * .35));
      const index = Math.round(12 * lerp(Math.sqrt(v), v, stripes) * slope);
      const r = lerp(48, 147, s);
      const cx = lerp(x + dx * (1 - gather), 456 + r * cos(a), pack);
      const cy = lerp(y + dy * (1 - gather), 258 + r * sin(a), pack);
      c.drawImage(palette[index], cx - size / 2, cy - size / 2, size, size);
    }
  }
}

function memories(c: Pen, t: number, p: Plan, gather: number) {
  const reveal = ease(t, p.here, .44), opened = ease(t, p.eye, .43);
  // Open on “make” in English. The hand follows on the next sentence.
  const hand = ease(t, p.hand, Math.min(.8, p.leave - p.hand));
  faded(c, gather * (1 - reveal), () => pattern(c, t, p, gather));
  faded(c, reveal * (1 - ease(hand, 0, .76)), () => {
    c.translate(480, 260);
    c.scale(1.66, 1.66);
    c.rotate(.16);
    eye(c, 0, 0, .76 * (1 - opened));
    // The window reflection in the eye study cuts across the iris rim.
    // Restore its fibres under the reflection for this dark setting.
    faded(c, opened, () => {
      c.scale(.46, .46);
      c.translate(-31, 2);
      c.beginPath(); c.rect(133, -20, 66, 103); c.clip();
      const patch = cached("iris edge", () => plate(400, 400, q => {
        q.translate(200, 200); q.scale(193 / IRIS, 193 / IRIS);
        iris(q, 132);
      }));
      c.drawImage(patch, -200, -200, 400, 400);
    });
  });
  faded(c, ease(hand, .24, .76), () => {
    c.translate(447, 367);
    c.rotate(.19);
    c.scale(.98, .98);
    web(c, t, p);
    palm(c, false, 1);
  });
}

// The space between the digits is occupied at first. Let the cells in
// that space dwindle inwards from the free margin, exposing the four gaps.
function web(c: Pen, t: number, p: Plan) {
  const bridge = new Path2D("M-211 -135Q-192 -199 -93 -273Q46 -369 174 -267Q248 -166 232 -25L0 39Z");
  const shrink = ease(t, p.leave, .53);
  if (shrink === 1) return;
  c.save();
  c.clip(bridge);
  fill(c, bridge, wash(coral, .94 * (1 - shrink)));
  const stamp = cached("web cells", () => cellStamp(coral));
  const rand = brushRandom(42);
  for (let j = -26; j < 2; j++) {
    for (let i = -16; i < 19; i++) {
      const x = 14 * i + rand() * 3 + 7 * (j % 2), y = 12 * j + 3 * rand();
      const d = 17 * (1 - ease(t, p.leave + .27 * (y + 300) / 340 + rand() * .06, .2));
      c.drawImage(stamp, x - d / 2, y - d / 2, d, d);
    }
  }
  c.restore();
  line(c, margin(1), wash(straw, .57 * shrink), 4);
}
