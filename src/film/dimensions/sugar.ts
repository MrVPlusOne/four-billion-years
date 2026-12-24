// A red tree, one of its tiny branches, and the sugar carried there.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { glucose } from "../molecules";
import { air } from "../origami/race-art";
import { circulation, measures, pour, spoon } from "./sugar-art";
import { feedback, gates, timings } from "./sugar-insulin";

const blue = mix(C.membrane, C.ink, .38);
const brown = mix(C.energy, C.ink, .56);
const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("spoon", zh, en);
  const a = (zh: string, en: string) => m("cola", zh, en);
  const heap = a("三十五克糖", "thirty-five grams");
  return {
    start: m("spoon"), oxygen: s("氧气", "oxygen"), heat: s("和热", "and heat"), cells: s("里面的细胞", "the cells deep inside"),
    sugar: s("糖。", "Sugar,"), question: s("那血里", "So how much sugar"),
    asked: s("饭前", "Before a meal"), answer: m("cola"),
    four: a("四克左右", "Four grams"), can: a("可你喝", "But drink"),
    tip: a("一罐可乐", "a can of cola"), heap,
    rise: a("涨上去", "goes up"),
    dissolve: Math.max(heap + 1.53, a("血里的糖", "The sugar in your blood")),
    hour: a("过一两个小时", "an hour or two"), back: a("通常又回到", "it's usually back"),
    ...timings(m),
  };
}
type Plan = ReturnType<typeof plan>;

const paper = () => cached("morning", () => plate(960, 540, c => {
  c.drawImage(ground(), 0, 0, 960, 540);
  bloom(c, 160, 480, 324, 228, C.membrane, .16, 57);
  bloom(c, 45, 317, 186, 285, C.membrane, .1, 49);
  bloom(c, 423, 119, 377, 244, C.energy, .16, 4);
  bloom(c, 363, 161, 160, 171, C.card, .8, 32);
  for (let i = 0; i < 10; i++) bloom(c, i * 106, 481, 164, 5 + i, C.machine, .06, i + 66);
  bloom(c, 302, 480, 485, 31, C.membrane, .08, 16);
  const all = new Path2D(); all.rect(0, 0, 960, 540);
  grain(c, all, .045);
}));

function lens(c: Pen, t: number, p: Plan, body: number) {
  const see = 1 - ease(t, p.question, .72);
  const near = 1 - ease(t, p.sugar + .82, 1.77);
  const sugar = ease(t, p.sugar);
  faded(c, see, () => {
    const edge = oval(691 - 211 * near, 252 + 18 * near, 204 + 380 * near);
    const focus = body + 324;
    faded(c, 1 - near, () => {
      line(c, `M${focus} 199L536 118M${focus} 222L515 352`, wash(blue, .62), 1.3);
      line(c, oval(focus, 211, 13), C.paper, 4.8);
      line(c, oval(focus, 211, 13), blue, 1.6);
    });
    c.save(); c.clip(edge);
    c.drawImage(ground("water"), 0, 0, 960, 540);
    c.translate(691 - 211 * near, 252 + 18 * near);
    c.scale(1 + .86 * near, 1 + .86 * near);
    c.rotate(-.21 + .16 * near);
    faded(c, ease(t, p.cells, .75), () => {
      for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) {
        animalCell(c, i * 173 + s * 13, s * (160 + 4 * sin(i + t)), 178, { t: t + i, cut: .82 });
      }
    });
    capillary(c, u => [-390 + 780 * u, 0], 109, { t });
    const warm = ease(t, p.heat, .47) * (1 - sugar);
    for (let i = 0; i < 6; i++) {
      const x = (i * 151 + (t - p.start) * 53) % 906 - 453;
      const y = 6 * sin(t + i);
      redBloodCell(c, x, y, 92, { angle: .13 * cos(x * .014), t });
      faded(c, ease(t, p.oxygen, .43) * (1 - sugar * .87), () => air(c, x, y, 9.2, t + i));
      faded(c, warm, () => {
        const u = ((t - p.heat) * .85 + i * .35) % 1;
        for (const dx of [-12, 10]) {
          line(c, `M${x + dx} ${-62 - 27 * u}q-9 -8 0 -16t0 -16`, wash(C.proton, sin(PI * u)), 3);
        }
      });
      // Sugar stays in the gaps between red cells until it leaves the vessel.
      const exit = ease(t, p.sugar + 1.08 + i * .39, 1.14);
      const side = i % 2 ? -1 : 1;
      glucose(c, x + 76 + 5 * sin(t * 2 + i), side * (17 + 112 * exit + 6 * sin(t + i)), 37,
        { t, alpha: sugar * (1 - ease(exit, .89, .11)) });
      glucose(c, x + 75 + 5 * cos(t * 1.7), -side * (24 + 5 * sin(t + i)), 31, { t, alpha: sugar });
    }
    c.restore();
    line(c, edge, C.paper, 7);
    line(c, edge, blue, 1.7);
    faded(c, sugar * (1 - near), () => {
      glucose(c, 447, 439, 42, { t });
      say(c, tr("糖", "Sugar"), 480, 439, { size: 27, weight: 680, align: "left", color: brown });
    });
  });
}

function kitchen(c: Pen, t: number, p: Plan) {
  c.drawImage(paper(), 0, 0, 960, 540);
  const ready = ease(t, p.question, p.asked - p.question);
  const answer = ease(t, p.answer + .45, .55);
  const cola = ease(t, p.can, .82);
  const move = ease(t, p.sugar + .82, 1.77);
  // The choices slide in after the breath before “Before a meal”.
  // Cancel the stage translation in both directions to keep her feet planted.
  const room = ease(t, p.asked + .62, .7) * (1 - ease(t, p.answer - .1, .6));
  const x = 205 - move * 261 + 212 * room;
  circulation(c, x, t);
  lens(c, t, p, x);
  if (t < p.question) return;
  c.save();
  c.translate(212 * room, 0);
  faded(c, ready * (1 - ease(t, p.answer, .38)), () => {
    c.translate(-212, 0);
    measures(c);
  });
  const inBlood = ease(t, p.dissolve, .5);
  const grams = tr("约 4 克", "≈ 4 g");
  const reading = { size: 40, weight: 720, color: brown };
  faded(c, ready * (1 - inBlood), () => {
    // Carry the small spoon past the feet in the foreground before lifting it.
    const x = 49 + 509 * ease(t, p.answer, .86) - 100 * cola;
    const y = 416 + 97 * ease(t, p.answer, .36) - 255 * answer + 12 * cola;
    spoon(c, x, y, .256 + .714 * answer - .30 * cola, answer, .14 * (1 - answer) - .24 * cola);
    say(c, grams, x, y + 82, { ...reading, alpha: ease(t, p.four, .42) });
  });
  c.restore();
  faded(c, ease(t, p.can + .38, .43) * (1 - inBlood), () => {
    const from = Math.max(p.can + .72, p.tip);
    const progress = clamp((t - from) / (p.heap + .38 - from));
    pour(c, t, ease(t, p.can + .36, from - p.can + .08), progress, inBlood);
  });
  say(c, tr("35 克", "35 g"), 735, 437, {
    size: 51, weight: 720, color: brown, alpha: ease(t, p.heap, .35) * (1 - inBlood),
  });
  faded(c, ease(t, p.hour, .44), () => {
    const u = clamp((t - p.hour) / (p.back + .72 - p.hour));
    // Two hours pass, from four o'clock to six.
    const hours = 4 + 2 * u;
    c.save();
    c.translate(506, 103);
    dot(c, 0, 0, 54, C.paper);
    line(c, oval(0, 0, 54), C.ink, 4);
    for (let i = 0; i < 12; i++) {
      line(c, i % 3 ? "M0-48V-44" : "M0-48V-39", C.ink, 2.8);
      c.rotate(PI / 6);
    }
    const minute = 2 * PI * hours, hour = minute / 12;
    line(c, `M0 0L${39 * sin(minute)} ${-39 * cos(minute)}`, C.ink, 4.5);
    line(c, `M0 0L${27 * sin(hour)} ${-27 * cos(hour)}`, C.ink, 6.7);
    dot(c, 0, 0, 5, C.proton);
    c.restore();
    say(c, tr("1–2 小时", "1–2 h"), 506, 187, { size: 30, weight: 660 });
  });
  faded(c, ease(t, p.back, .62), () => {
    spoon(c, 476, 437, .68, 1, .11);
    say(c, tr("1× = 4 克", "1× = 4 g"), 821, 435, { ...reading, size: 34 });
  });
}

// Midpoint is the fasting level, rightmost tick twice that. The can's 35 g is the intake, never the amount
// simultaneously circulating. Use the same needle again at the close.
function gauge(c: Pen, x: number, y: number, r: number, level: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 180, r / 180);
  c.drawImage(cached("dial", () => plate(384, 255, p => {
    p.translate(192, 191);
    const arc = (r: number, a: number, b: number) => {
      const d = new Path2D();
      d.arc(0, 0, r, a - PI / 2, b - PI / 2);
      return d;
    };
    const face = arc(180, -1.41, 1.41);
    face.lineTo(72, 46); face.quadraticCurveTo(0, 58, -72, 46); face.closePath();
    fill(p, face, C.card); p.save(); p.clip(face);
    bloom(p, 150, -117, 131, 96, C.energy, .28, 42);
    bloom(p, -100, -80, 83, 104, C.membrane, .2, 68);
    bloom(p, 7, 62, 170, 82, C.machine, .22, 96);
    grain(p, face, .17); p.restore();
    line(p, face, C.ink, 2.3);
    line(p, arc(173, -1.36, 1.36), C.inkSoft, 1);
    p.lineCap = "butt";
    line(p, arc(144, -.19, .19), mix(C.ok, C.card, .24), 42);
    line(p, arc(144, -.13, .13), mix(C.ok, C.card, .51), 42);
    p.lineCap = "round";
    for (let i = -12; i <= 12; i++) {
      p.save(); p.rotate(.106 * i);
      line(p, i % 3 ? "M0 -161V-152" : "M0 -161V-140", C.ink, i % 3 ? 1.75 : 3.8);
      p.restore();
    }
  })), -192, -191, 384, 255);
  c.save(); c.rotate(.636 * level);
  const pointer = "M-6 8L-1-150Q0-157 1-150L6 8Z";
  fill(c, pointer, C.selfish); line(c, pointer, mix(C.selfish, C.ink, .33), 1.5);
  dot(c, 0, 0, 12, C.ink); dot(c, 0, 0, 7, C.energy);
  c.restore();
  c.restore();
  faded(c, scale, () => {
    say(c, "1×", x, y - r - 19, { size: 31, weight: 680 });
    say(c, "2×", x + r + 17, y - .32 * r, { size: 31, weight: 680, align: "left" });
  });
  const size = r * .14;
  say(c, tr("血糖", "Blood sugar"), x, y + r * .18, {
    size: Math.max(20, size), weight: 660, halo: false, alpha: ease(size, 16, 3),
  });
}

// Reveal more of the same vessel to the left. The fine hatching stays
// fixed as the picture of the person dissolves into the magnified view.
const branch = (short: boolean) => cached(short ? "branch" : "vessel", () => plate(960, 160, c => {
  capillary(c, u => [960 * u, 80], 105);
  if (!short) return;
  c.globalCompositeOperation = "destination-in";
  const fade = c.createLinearGradient(390, 0, 519, 0);
  fade.addColorStop(0, wash(C.paper, 0));
  fade.addColorStop(1, C.paper);
  c.fillStyle = fade;
  c.fillRect(0, 0, 960, 160);
}));

function stream(c: Pen, t: number, p: Plan, near: number, y: number) {
  faded(c, near, () => c.drawImage(branch(false), 0, y - 80, 960, 160));
  if (near < 1) c.drawImage(branch(true), 0, y - 80, 960, 160);
  // One red cell between alternate pairs of glucose columns, in the
  // same current. Leave clear plasma above and below each cell.
  for (let i = 0; i < 7; i++) {
    const x = ((160 * i + 98 + 48 * (t - p.take)) % 1120 + 1120) % 1120 - 60;
    const alpha = .65 * lerp(ease(x, 390, 130), 1, near);
    redBloodCell(c, x, y + 2 * sin(i + t), 64, { angle: .12 * sin(x * .012), t, alpha });
  }
}

// Two rows in the plasma. At the word "in", the extra rings in
// columns 6, 8 and 10 arrive at the doors, whichever language was timed.
function sugar(c: Pen, t: number, p: Plan, near: number, y: number, level: number) {
  // Wrap at the edge after the intake. A ring still leaving the pile
  // always heads to its chosen destination, even across the wrap point.
  const drift = 48 * (Math.max(t, p.hour) - p.take);
  for (let i = 0; i < 28; i++) {
    const col = i % 14, lower = i >= 14;
    // Fourteen grains at rest and seven extra at the top of the dial.
    // Six of these travel into the muscle through three gates.
    if (col % 2 === 0 && ![6, 8, 10].includes(col) && !(lower && col === 2)) continue;
    const offset = 80 * col + drift + 58;
    const x = ((offset % 1120) + 1120) % 1120 - 60 + 48 * Math.min(0, t - p.hour) + 2 * sin(t + i);
    const v = y + (lower ? 1 : -1) * (33 + 1.5 * cos(t + i));
    const edge = lerp(ease(x, 390, 118), 1, near);
    if (!(i % 2) && t < p.hour) {
      const u = ease((t - p.dissolve) / (p.hour - p.dissolve), (i % 7 + Number(lower)) * .078, .44);
      glucose(c, lerp(735 + 5 * sin(i), x, u), lerp(374 - (i % 3) * 12, v, u), 15 + u * 17,
        { t: t + i, alpha: ease(u, 0, .24) * edge });
      continue;
    }
    const gate = col % 2 ? undefined : gates[(col - 6) / 2];
    if (gate && t >= p.take && t < p.other + .75) {
      const u = clamp((t - p.take - (col - 6) * .021 - (lower ? 0 : .28)) / (lower ? .87 : 1.02));
      const travel = (ease(u, 0, 1) + 4 * u) / 5;
      const dx = (lower ? 1 : -1) * (32 + 4 * sin(t + i)) * ease(travel, .73, .27);
      glucose(c, lerp(x, gate, ease(u, 0, .36)) + dx, lerp(v, lower ? 434 : 416, travel), 32,
        { t: t + i, alpha: 1 - ease(t, p.other + .12, .6) });
      continue;
    }
    const a = i % 4 === 1 ? 1 : i % 2 ? 1 + level : level;
    glucose(c, x, v, 32, { t: t + i, alpha: clamp(a) * edge });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const near = ease(t, p.pancreas, 1.62);
  const end = ease(t, p.high - .44, 1.52);
  const close = near * (1 - ease(t, p.secrete, p.muscle - p.secrete));
  const level = through(t, [p.rise, 0], [p.hour, 1], [p.back + .53, 0],
    [p.excess, 0], [p.secrete + .25, 1], [p.take, 1], [p.low, 0], [p.other, -1],
    [p.give, -1], [p.high - .22, 0], [p.high, 0], [p.down, 1], [p.down + .74, 0],
    [p.little, 0], [p.up, -1], [p.up + .76, 0]);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - ease(t, p.pancreas, .8), () => kitchen(c, t, p));
  faded(c, near * (1 - end), () => c.drawImage(ground("water"), 0, 0, 960, 540));
  // Follow insulin down to the muscle. At full magnification the
  // blood fills the top half and the outside face of the cell is level.
  const zoom = ease(t, p.muscle, 1.56) * (1 - ease(t, p.low, 1.56));
  camera(c, 480 + 61 * zoom, 270 + 66 * zoom, 1 + .36 * zoom, () => {
    const show = ease(t, p.dissolve, .58);
    const y = lerp(305, 218, near) + 156 * close;
    const wide = 1 - ease(zoom, .09, .34);
    faded(c, show * (1 - end), () => {
      stream(c, t, p, near, y);
      // Once the doors are in place the rings must pass over the membrane.
      const crossing = t >= p.take && t < p.other + .75;
      if (!crossing) sugar(c, t, p, near, y, level);
      faded(c, ease(t, p.pancreas, .89), () => feedback(c, t, p, close, wide));
      if (crossing) sugar(c, t, p, near, y, level);
    });
    faded(c, ease(t, p.dissolve, .4) * wide, () => {
      const x = 704 + 99 * near, y = 201 - 96 * near + 82 * close;
      gauge(c, lerp(x, 480, end), lerp(y, 355, end), lerp(137 - 34 * near + 15 * close, 298, end), level, 1 - ease(near, 0, .25));
    });
  });
}
