// The two entrances from episode six, this time staying in the blue state.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { roadblock } from "../molecules";

const sides = [-1, 1] as const;
type Side = typeof sides[number];
const orange = mix(C.proton, C.energy, .24);
const paintOf = (s: Side) => s < 0 ? C.membrane : orange;
const dark = (s: Side) => mix(paintOf(s), C.ink, .43);

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("relief", zh, en);
  return {
    example: s("看一个最小的例子", "Here's the smallest example"),
    two: s("两种蛋白质", "Take two kinds of protein"), blue: s("一种画成蓝的", "a blue one"),
    orange: s("一种画成橙的", "an orange one"), block: s("各自拦着", "Each stops the other"),
    now: s("现在，蓝的多", "Right now"), few: s("橙的就造不出几个", "so hardly any orange"),
    free: s("没几个橙的拦着", "And with hardly any orange"),
    fresh: s("新的蓝的", "new blue keeps coming"), shifts: s("换了几班", "A few shifts later"),
    marked: s("最早那批蓝的", "not one of the first blue ones"), gone: s("一个也找不到了", "is left"),
    changed: s("人换了", "The workers have changed"), same: s("谁拦着谁", "Which side is holding"),
    arrive: s("只要新来的", "As long as the new ones arrive"),
    before: s("赶在旧的走完以前接上班", "before the old ones are gone"),
    last: s("这个安排", "the arrangement can outlive"), end: m.end("relief"),
  };
}
type Plan = ReturnType<typeof plan>;

const first = mix(C.membrane, C.ink, .52), fresh = mix(C.reporterA, C.water, .13);
const wood = mix(C.energy, C.ink, .57);
// Leave room on the floor in front of both doorways for the handover.
const gate = 226, rail = 247, blueDoor = 480 - gate, floor = 382;
const glide = (u: number) => .5 - .5 * Math.cos(Math.PI * clamp(u));

// Mark the original batch and its key alike, so the change of shift
// can be followed even without distinguishing the two blues.
function stripes(c: Pen, size: number) {
  c.save();
  c.scale(size / 100, size / 100);
  line(c, "M-25 10L-10-21M7 10L22-21", C.paper, 10);
  c.restore();
}

function repressor(c: Pen, s: Side, x: number, y: number, size: number, t: number, angle: number, old = false) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.scale(s < 0 ? 1.05 : .91, s < 0 ? .93 : 1.09);
  roadblock(c, 0, size * .34, size, { t, ink: s > 0 ? orange : old ? first : fresh });
  if (old) stripes(c, size);
  c.restore();
}

// Each door carries the colour of its product. The opposite protein
// holds a wooden bar across the whole opening.
function workshop(c: Pen, side: Side, held: number, x: number, y: number, scale: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const frame = cached("workshop-" + side, () => plate(348, 224, q => {
    const ink = paintOf(side), edge = dark(side);
    q.translate(174, 124);
    const wall = new Path2D("M-144 92V-39Q-143-99 0-109Q143-99 144-39V92Z");
    fill(q, wall, mix(ink, C.paper, .41));
    q.save(); q.clip(wall);
    bloom(q, -83, 61, 76, 131, edge, .54, 8);
    bloom(q, 81, 11, 141, 74, C.paper, .37, 20);
    for (let j = 0; j < 12; j++) line(q, `M-144 ${j * 16 - 109}h288`, wash(edge, .28), 1.7);
    grain(q, wall, .46); q.restore();
    line(q, wall, edge, 3.2);
    line(q, "M-153-44Q-142-105 0-111Q142-105 153-44", wood, 15);
    line(q, "M-153-48Q-142-108 0-115Q142-108 153-48", C.energy, 4);
    line(q, "M-159 92H159", wood, 10);
    const opening = new Path2D("M-87 86V-27Q-86-64 0-68Q86-64 87-27V86Z");
    fill(q, opening, C.ink); line(q, opening, edge, 8);
    q.clip(opening); bloom(q, 0, 69, 87, 112, C.energy, .87, 123);
    grain(q, opening, .22);
  }));
  c.drawImage(frame, -174, -124, 348, 224);
  for (const s of sides) {
    c.save(); c.scale(s, 1); c.translate(86, 0);
    c.scale(.15 + .85 * held, 1);
    const door = "M-86-65Q-2-62 0-24V87H-86Z";
    fill(c, door, paintOf(side)); line(c, door, dark(side), 3);
    for (let i = 1; i < 5; i++) line(c, `M${-i*17} -39V83`, wash(C.paper, .35), 2);
    c.restore();
  }
  faded(c, held, () => {
    c.translate(0, 22 * (1 - held));
    const bar = "M-114 43H114V64H-114Z";
    fill(c, bar, mix(C.energy, C.paper, .52)); line(c, bar, C.ink, 3);
    line(c, "M-108 58H108", wood, 3);
    for (const x of [-99, 99]) dot(c, x, 53, 5, C.ink);
  });
  c.restore();
}

// Workers file out through the left half of the opening. Fill the
// outer places first, keeping a clear lane in front of the threshold.
const pool = [59, 449, 137, 371, 215, 293];
function workers(c: Pen, t: number, p: Plan) {
  for (const [i, x] of pool.entries()) {
    const arrive = ease(t, p.now + .12 * i, .55);
    const px = x + 3 * Math.sin(t * 2 + i), py = 452 + 4 * Math.cos(t + i);
    const start = lerp(p.fresh, p.gone - 1.05, i / 5);
    const replace = ease(t, start + .55, .49);
    const later = lerp(p.changed, p.last + .42, i / 5);
    const retire = ease(t, later + .55, .49);
    const angle = .17 * Math.cos(.74 * t + i);
    faded(c, arrive * (1 - replace), () =>
      repressor(c, -1, px, py + 11 * replace, 58, t + i, angle, true));
    for (const at of [start, later]) {
      const u = clamp((t - at) / 1.29);
      const k = at === start ? 1 - retire : 1;
      faded(c, ease(u, 0, .2) * k, () => {
        const v = glide((u - .32) / .68);
        const y = lerp(rail + 7, floor, glide(u / .58)) + (py - floor) * glide((u - .76) / .24);
        repressor(c, -1, lerp(blueDoor - 34, px, v), y, 58, t + i, angle);
      });
    }
  }
  repressor(c, 1, 844 + 4 * Math.cos(t), 446 + 5 * Math.sin(t), 65, t, -.32);
}

function doors(c: Pen, t: number, p: Plan) {
  const beat = (t - p.block) / (p.now - p.block);
  // See the first bar go across in close-up. The orange workshop then
  // recedes to make room for the same action in the opposite direction.
  const cross = ease(beat, 0, .34), pair = ease(beat, .5, .5);
  const x = lerp(510, 480 + gate, pair), y = lerp(311, rail, pair);
  const scale = lerp(1.51, 1, pair);
  faded(c, ease(beat, .025, .22), () =>
    workshop(c, 1, ease(beat, .15, .21), x, y, scale));
  faded(c, 1 - ease(beat, 0, .16), () => repressor(c, 1, 677, 250, 184, t, 0));

  const otherX = lerp(171, 480 - gate, pair);
  const release = ease(t, p.now + .55, .64);
  const leave = ease(t, p.now + .5, 1.02);
  faded(c, ease(beat, .61, .3), () => {
    workshop(c, -1, ease(beat, .75, .25) * (1 - release), otherX, rail, .73 + .27 * pair);
    const land = ease(beat, .63, .37);
    faded(c, 1 - leave, () => repressor(c, 1, otherX,
      lerp(rail + 168, rail, land) + 126 * leave, 106 * (1 - .37 * leave), t, -.32 * (1 - land)));
  });

  const guardX = lerp(283, x, cross), guardY = lerp(250, y, cross);
  const size = lerp(184, 106 * scale, cross);
  // Keep a guard on the orange workshop through each change of shift.
  const changes = [[p.shifts, p.gone], [p.changed, p.same + 1], [p.arrive, p.last], [p.last, p.end]];
  const shift = changes.reduce((sum, [a, b]) => sum + clamp((t - a) / (b - a)), 0);
  // A separate stream takes the right half of the same doorway.
  // Move down past the sill, across the floor, then up to the bar.
  const phase = shift % 1, stand = glide((phase - .68) / .29);
  faded(c, 1 - stand, () => repressor(c, -1,
    guardX + 119 * glide((phase - .64) / .23), guardY + 133 * glide((phase - .75) / .24),
    size - 37 * stand, t, .21 * stand, shift < 1));
  faded(c, ease(phase, 0, .13), () => {
    const crossFloor = glide((phase - .2) / .59), settle = glide((phase - .68) / .32);
    const px = lerp(blueDoor + 34, 480 + gate, crossFloor);
    const py = lerp(rail + 7, floor, glide(phase / .31)) - (floor - rail) * settle;
    repressor(c, -1, px, py, 58 + 48 * glide((phase - .52) / .46), t, .16 * (1 - settle));
  });
}

export function switchView(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  say(c, tr("最小的例子", "The smallest example"), 31, 37, {
    size: 23, weight: 630, align: "left", alpha: ease(t, p.example, .61),
  });
  for (const s of sides) {
    faded(c, during(t, s < 0 ? p.blue : p.orange, p.block + .28), () => {
      say(c, s < 0 ? tr("蓝色蛋白质", "Blue protein") : tr("橙色蛋白质", "Orange protein"),
        480 + s * 197, 405, { size: 30, weight: 670, color: dark(s) });
    });
  }
  faded(c, ease(t, p.two + .13), () => doors(c, t, p));
  faded(c, ease(t, p.now, .54), () => workers(c, t, p));
  faded(c, during(t, p.free, p.gone + 1.16, .49), () => {
    for (const [i, ink] of [first, fresh].entries()) {
      const y = 46 + i * 49;
      dot(c, 712, y, 18, ink);
      if (!i) {
        c.save(); c.translate(712, y + 2);
        stripes(c, 44);
        c.restore();
      }
      say(c, i ? tr("新换的", "New ones") : tr("原来的", "The original ones"),
        738, y, { size: 23, weight: 640, align: "left" });
    }
  });
}
