// A line of music belongs to the whole passage. The window, the cell and
// even the current can all go away without taking the line with them.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { neuron, nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { machine } from "../molecules";
import { river, windowView } from "./river-art";
import { switchView } from "./river-switch";

const { sin, cos, PI } = Math;
const honey = mix(C.energy, C.proton, .29), chestnut = mix(C.proton, C.ink, .54);

function plan(t: number, m: Moments) {
  const a = (zh: string, en: string) => m("firstsong", zh, en);
  const b = (zh: string, en: string) => m("river", zh, en);
  const answer = m("river"), again = b("零件换了一批又一批", "The parts are swapped out");
  const song = b("歌还在", "and the song is still there");
  const half = Math.min(lerp(answer, again, .73), answer + .78);
  const freeze = b("它可以像那条虫", "It can stop"), thaw = b("还能不能接着做", "whether it can go on");
  // Hold the same instant for the current, snow, camera and score.
  const frozen = freeze + 1.38;
  const clock = Math.min(t, frozen) + Math.max(0, t - thaw);
  const ice = ease(t, freeze, frozen - freeze) * (1 - ease(t, thaw, 1.15));
  return {
    sing: a("你小时候", "There's a song"), now: a("今天还会唱", "and you can still sing"),
    brain: a("记着它的那些脑细胞", "The brain cells"), inside: a("可细胞里的零件呢", "But what about the parts"),
    mice: a("老鼠的脑子里", "in the brains of mice"), protein: a("大多数蛋白质", "For most kinds of protein"),
    answer, half, resume: Math.min(half + 2.18, song - .75), song,
    water: b("像一条河", "It's like a river"),
    clock, ice, pause: thaw - frozen,
    where: m("relief", "歌记在哪里", "where is the song"),
    example: m("relief", "看一个最小的例子", "Here's the smallest example"),
    two: m("relief", "两种蛋白质", "Take two kinds of protein"),
  };
}
type Plan = ReturnType<typeof plan>;

// A, D, E, A, F sharp. The five notes of the title theme. Let a single
// accent travel along the stave so the notes themselves stay readable.
function song(c: Pen, t: number, p: Plan, leave: number, head: number) {
  const clock = p.clock;
  const span = through(t, [p.where, 0], [p.example, 1], [p.two - .67, 1], [p.two + .81, 0]);
  const scale = 1 + .89 * span;
  const width = lerp(301, 411, leave) * scale;
  const wide = through(t, [p.brain, 0], [p.brain + 2, 1], [p.inside, 1], [p.inside + 2.25, 0],
    [p.song, 0], [p.song + 1.36, .45], [Math.max(p.song + 1.46, p.water) + 1.53, 0]);
  const x = lerp(429, 480 - width * .5, leave) + wide * 181 - 13 * ease(t, p.two, 1.23);
  const v = (u: number) => lerp(head + 1 - 71 * sin(u * 1.76), 79 + wide * 18, leave)
    + (4 * sin(clock * .91 - 5 * u) - 13 * sin(u * 4.7)) * scale + span * 180;
  const time = clock - p.sing, sweep = ease(t, p.sing, Math.min(1.68, p.now - p.sing));
  if (!sweep) return;
  const stave = (offset: number) => {
    const path = new Path2D();
    for (let i = 0; i <= 80; i++) {
      const u = sweep * i / 80;
      path.lineTo(x + u * width, v(u) + offset * scale);
    }
    return path;
  };
  const ribbon = stave(0);
  for (let i = 0; i < 7; i++) line(c, ribbon, wash(C.paper, .092), (34 + 4 * i) * scale);
  for (let i = -2; i <= 2; i++) line(c, stave(i * 8), wash(chestnut, .64), 1.3 * scale);
  for (const [i, height] of [3, 0, -1, -4, -2].entries()) {
    const u = .097 + i * .199, x0 = x + u * width;
    const pulse = .5 + .5 * cos(2 * PI * (time / 3.62 - i / 5));
    const lit = (1 - p.ice) * pulse ** 4;
    faded(c, ease(sweep, u - .06, .115), () => {
      const s = (1.13 + .44 * lit) * scale;
      c.translate(x0, v(u) + height * 4 * scale);
      c.scale(s, s);
      const colour = mix(chestnut, C.energy, lit), stem = "M7 -1V-30";
      line(c, stem, C.paper, 5.1);
      line(c, stem, colour, 2.85);
      const head = oval(0, 0, 8.8, 6.1, -.42);
      line(c, head, C.paper, 3.8);
      fill(c, head, colour);
    });
  }
}

const seats = [[-32,-12], [-23,-24], [-10,-30], [5,-29], [20,-25], [29,-14], [40,0],
  [27,12], [19,26], [4,31], [-12,29], [-28,23], [-32,6], [19,0]];
const pigment = [C.reporterA, C.proton, C.ok, C.machine];

// At the limit of resolution most of the other molecules are only flecks.
// Split them into cohorts so each small field changes on its own clock.
function field(i: number, fresh: boolean) {
  return cached(`cell-field-${i}-${fresh}`, () => plate(150, 150, c => {
    c.scale(1 / 3, 1 / 3);
    const random = brushRandom(263 + 829 * i + (fresh ? 117 : 0));
    for (let j = 0; j < 160; j++) {
      const a = random() * 2 * PI, r = Math.sqrt(.19 + .81 * random());
      const x = 218 + 171 * r * cos(a), y = 227 + 155 * r * sin(a);
      dot(c, x, y, .72 + 2.6 * random(), wash(pigment[j % 4], .21 + .34 * random()));
    }
  }));
}

const original = mix(C.proton, C.selfish, .4), freshInk = mix(C.membrane, C.reporterA, .38);
function molecule(c: Pen, i: number, t: number, size: number, ink: string) {
  machine(c, 0, 0, size, { t, ink, shape: (["double", "claw", "round"] as const)[i % 3] });
}

function parts(c: Pen, t: number, p: Plan, x: number, y: number, size: number, show: number) {
  // Exactly seven of the fourteen have changed for the entire time
  // the half-life caption is visible. Only then replace the others.
  const first = clamp((t - p.answer) / (p.half - p.answer));
  const last = clamp((t - p.resume) / (p.song + .3 - p.resume));
  const changes = seats.map((_, i) => {
    const order = (i * 5) % seats.length;
    return clamp(((order < 7 ? first : last) - (order % 7) * .104) / .37);
  });
  c.save(); c.translate(x, y); c.scale(size / 100, size / 100);
  for (const i of seats.keys()) {
    const k = ease(changes[i], 0, 1);
    faded(c, show * (1 - k), () => c.drawImage(field(i, false), -50, -50, 100, 100));
    faded(c, show * k, () => c.drawImage(field(i, true), -50, -50, 100, 100));
  }
  nucleus(c, -5, 1, lerp(42, 32, show), { t });
  for (const [i, [u,v]] of seats.entries()) {
    const k = changes[i];
    const a = i * 2.29 + .17 * sin(t * 1.85 + i);
    const px = u + .6 * cos(i + 2.5 * t), py = v + .54 * sin(2 * i + 2.35 * t);
    const old = 1 - ease(k, .04, .68), fresh = ease(k, .31, .69);
    faded(c, show * old, () => {
      c.translate(px - 4 * (1 - old), py - 8 * (1 - old));
      c.rotate(a);
      molecule(c, i, t, 13.1 * (.52 + .48 * old), original);
    });
    faded(c, show * fresh, () => {
      c.translate(px + 4 * (1 - fresh), py + 9 * (1 - fresh));
      c.rotate(a);
      molecule(c, i, t, 13.1 * (.52 + .48 * fresh), freshInk);
    });
  }
  c.restore();
}

function nerve(c: Pen, t: number, p: Plan, leave: number, head: number) {
  const focus = ease(t, p.inside, 2.25) * (1 - ease(t, p.song, 1.65));
  const visible = ease(t, p.sing, .65);
  const x = lerp(347, lerp(319, 471, focus), leave) - 156 * ease(t, p.answer - .09, .62) * focus;
  const y = lerp(head - 13, 288 - 18 * focus, leave);
  const size = lerp(14, lerp(133, 427, focus), leave);
  const show = ease(focus, .22, .77);
  const beat = (t - p.sing) * .49;
  const wave = beat - Math.floor(beat);
  const pulse = 1 - .35 * sin(2 * PI * wave);
  const glow = cached("soma-light", () => plate(330, 330, c => {
    bloom(c, 165, 165, 111, 96, C.energy, .38, 73);
    bloom(c, 165, 165, 74, 81, C.card, .68, 42);
    bloom(c, 165, 165, 66, 58, honey, .73, 13);
  }));
  faded(c, visible, () => {
    const r = (1.4 + .17 * pulse) * size;
    c.drawImage(glow, x - r, y - r, r * 2, r * 2);
    neuron(c, x, y, size, { t, length: lerp(37, 532, leave) * (1 + 2 * focus), signal: wave, cut: 1 - leave });
    faded(c, .28 * leave * pulse, () => c.drawImage(glow, x - size, y - size, size * 2, size * 2));
    faded(c, leave, () => {
      if (show) parts(c, t, p, x, y, size, show);
      else nucleus(c, x - .05 * size, y + size * .01, size * .42, { t });
    });
  });
  const caption = during(t, p.mice, p.water, .51);
  const labelX = 476 - 156 * ease(t, p.answer, .62);
  faded(c, caption, () => {
    line(c, `M${labelX - 98} 461h196`, wash(C.paper, .93), 39);
    say(c, tr("小鼠大脑", "Mouse brain"), labelX, 461, { size: 27, weight: 680 });
  });
  // The key appears with the answer, never on the question side.
  faded(c, during(t, p.answer + .29, p.water, .36), () => {
    for (const [i, ink] of [original, freshInk].entries()) {
      const y = 149 + 77 * i;
      line(c, `M584 ${y}H881`, wash(C.paper, .95), 71);
      c.save(); c.translate(594, y); molecule(c, 0, t, 62, ink); c.restore();
      say(c, i ? tr("新换的", "New ones") : tr("原来的", "The original ones"),
        641, y, { size: 30, weight: 650, align: "left" });
    }
  });
  faded(c, during(t, p.half, p.resume, .31), () => {
    line(c, "M593 359H864", wash(C.paper, .94), 130);
    say(c, tr("换掉一半", "Half replaced"), 729, 335, { size: 30, weight: 620 });
    say(c, tr("几天到两个星期", "Days, up to two weeks"), 729, 389,
      { size: 31, color: chestnut, weight: 720 });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(t, m);
  document.querySelector("#film > .question:nth-of-type(2)")?.querySelectorAll<HTMLElement>("li, b")
    .forEach(item => { item.style.fontSize = "28px"; });
  const leave = ease(t, p.brain, 2.05);
  const water = ease(t, p.water, 1.21);
  const example = ease(t, p.where, 1.41);
  let head = 225;
  c.drawImage(ground("water"), 0, 0, W, H);
  if (water < 1) {
    faded(c, 1 - ease(leave, .07, .82), () => {
      head = windowView(c, t, ease(t, p.now, .93));
    });
    faded(c, 1 - water, () => nerve(c, t, p, leave, head));
  }
  faded(c, water * (1 - example), () => {
    river(c, p.clock, p.ice, clamp((p.clock - p.water) / (p.where - p.water - p.pause)));
  });
  if (t >= p.example) switchView(c, t, m);
  song(c, t, p, leave, head);
}
