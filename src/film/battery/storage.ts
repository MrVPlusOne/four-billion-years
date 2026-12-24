// Two reasons for going back through the same door. Measure the second across
// the two faces of the membrane, then pull those faces a metre apart.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus } from "../cells";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { crowd, leakGap, leakGate, leakSize, membrane, proton } from "../membrane";
import { tag } from "./pump-art";
import { scene } from "./spinach-art";
import { masonry, meter, storm } from "./storage-art";
import { savings } from "./storage-savings";

function moments(m: Moments) {
  const f = (zh: string, en: string) => m("forces", zh, en);
  return {
    hurry: f("急着要回来", "in a hurry"),
    push: f("一股是挤", "One is crowding"),
    more: f("外面多", "more outside"),
    less: f("里面少", "than inside"),
    spread: f("它就往里散", "so they spread inward"),
    other: f("另一股", "The other"),
    electric: f("是电", "electricity"),
    plus: f("外面偏正", "The outside is a little positive"),
    minus: f("里面偏负", "the inside a little negative"),
    gather: f("带正电的质子", "and that pulls"),
    pull: f("就被往里拉", "a positive proton"),
    volts: f("这点电压", "The voltage"),
    small: f("还不到五分之一伏", "less than a fifth"),
    thin: f("可膜太薄了", "But the membrane"),
    stretch: f("照这个比例放大", "Scale it up"),
    metre: f("隔着一米", "a meter thick"),
    million: f("三千万伏", "thirty million volts"),
    flash: f("跟闪电差不多", "That's the kind of voltage"),
    each: f("你的每一个", "And it's like that"),
    next: m("savings"),
  };
}
type When = ReturnType<typeof moments>;

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m), back = Math.max(w.flash + 1.85, w.each);
  const wide = ease(t, back, .68), dam = ease(t, w.next, .75);
  if (wide < 1) forces(c, t, w);
  if (wide > 0 && dam < 1) scene(c, wide, p => cell(p, t, ease(t, back, 2.05)));
  scene(c, dam, p => savings(p, t, m));
}

const X = 511, Y = 252, THICK = 150, GATE = leakSize(THICK), R = .07 * GATE;
const above = crowd(83, 76, { x0: -20, x1: 980, y0: -20, y1: 136 });
const below = crowd(56, 4, { x0: -15, x1: 980, y0: 407, y1: 545 });
const rust = mix(C.proton, C.ink, .31), blue = mix(C.membrane, C.ink, .29);

/** The signs are a small excess of charge just at the wall. */
function sign(c: Pen, x: number, y: number, side: number, r = 14) {
  const path = `M${x - r} ${y}h${2 * r}` + (side < 0 ? `m${-r} ${-r}v${2 * r}` : "");
  line(c, path, C.paper, .7 * r);
  line(c, path, side < 0 ? rust : blue, .39 * r);
}

function forces(c: Pen, t: number, w: When) {
  const gauge = ease(t, w.volts, .85), slim = ease(t, w.thin, w.stretch - w.thin);
  const dusk = ease(t, w.stretch, 1.12);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.fillStyle = wash(C.membrane, .16);
  c.fillRect(0, 0, W, Y);
  faded(c, gauge, () => c.drawImage(ground(), 0, 0, W, H));
  faded(c, dusk, () => storm(c, ease(t, w.flash, .32)));

  const wall = through(t, [w.thin, THICK], [w.stretch, 68],
    [lerp(w.stretch, w.million, .3), 167], [lerp(w.stretch, w.million, .62), 243], [w.million, 322]);
  const half = wall / 2, reach = lerp(W + 40, 440, gauge);
  if (t > w.stretch) c.drawImage(masonry(), 0, Y - half + 10, 440, wall - 20);
  // The two blue rows keep their shape and spacing as the material between
  // them stretches. No sideways sweep of a hundred repeating lipid heads.
  const zoom = lerp(1, 68 / THICK, slim);
  for (const side of [-1, 1]) {
    c.save();
    c.beginPath();
    const lip = Math.min(half, zoom * THICK / 2);
    c.rect(0, Y + side * (half - lip), reach, side * (lip + 10));
    c.clip();
    c.translate(215, Y + side * (half - lip));
    c.scale(zoom, zoom);
    c.translate(-215, -Y);
    membrane(c, { x0: -330, x1: 1010, y: Y, thick: THICK, t, gaps: gauge < 1 ? [leakGap(X, THICK)] : [] });
    c.restore();
  }
  // The voltmeter takes the place of the channel. Its probes touch the two
  // faces of the same piece of membrane.
  faded(c, 1 - gauge, () => {
    particles(c, t, w);
    const open = ease(t, w.less, .52);
    leakGate(c, X, Y, GATE, open);
    throughGate(c, t, w);
  });
  for (const side of [-1, 1]) {
    const on = ease(t, side < 0 ? w.plus : w.minus, .55);
    for (const x of [58, 144, 230, 316, 402, 620, 706, 792, 878]) {
      const opacity = x > X ? 1 - gauge : x > 300 ? 1 - gauge + dusk : 1;
      faded(c, on * opacity, () => sign(c, x, Y + side * (half + 29), side));
    }
  }
  names(c, t, w);
  measure(c, t, w, half, gauge, slim, dusk);
}

/** The confused motion persists even when the crowd presses up to the wall. */
function particles(c: Pen, t: number, w: When) {
  const hurry = ease(t, w.hurry, 1.7), press = ease(t, w.push, 1.3), clear = ease(t, w.other, .94);
  const label = during(t, w.more, w.volts);
  above(t).forEach(([x, y], i) => {
    const px = x + (X - x) * (.07 * hurry + .05 * press) * (1 - clear);
    const room = clamp((Math.abs(px - X) - 46) / 70);
    const front = lerp(128 + 14 * hurry + 14 * press, 111, clear) - 29 * (1 - room);
    const push = .44 * press * (1 - clear);
    const depth = (y + 20) / 156;
    const py = lerp(-12, front, lerp(depth, 1 - (1 - depth) ** 2.5, push));
    const near = Math.max(Math.abs(px - 824) - 66, Math.abs(py - 75) - 22);
    faded(c, 1 - label * (1 - ease(near, -6, 24)), () => proton(c, px, py, R * (i % 4 === 0 ? .7 : 1)));
  });
  for (const [x, y] of below(t)) proton(c, x, y, R);
}

function throughGate(c: Pen, t: number, w: When) {
  // Some of the same crowd emerge on separate, diverging paths.
  for (const [i, dx] of [-107, 75, 0].entries()) {
    const at = w.spread + i * .38, out = 1 - (1 - clamp((t - at - .72) / 1.11)) ** 2;
    const queue = ease(t, w.push + i * .16, 1.45);
    const gather = ease(t, at - .5, .5);
    const x = X + (1 - gather) * (i - 1) * lerp(95, 37, queue) + dx * out;
    const transit = clamp((t - at) / .82);
    const y = lerp(74 + i * 4, 133 - 33 * i, queue) + 33 * i * gather +
      232 * (.48 * transit + .52 * ease(transit, 0, 1)) + (i === 2 ? 147 : 71) * out;
    faded(c, 1 - .6 * ease(t, w.other + .5, .7), () => proton(c, x + 2 * Math.sin(t * 3 + i), y, R));
  }
  const ready = ease(t, w.gather, .72), pull = ease(t, w.pull, .97);
  const x = X + (1 - ready) * (6 + 4 * Math.sin(t * 3.2)), y = lerp(83, 193, ready) + 236 * pull;
  faded(c, ease(t, w.other, .54), () => {
    const way = "M511 212V397m-17-18 17 22 17-22", k = ease(t, w.pull - .2, .65);
    drawn(c, way, 250, k, C.paper, 13);
    drawn(c, way, 250, k, blue, 6);
    dot(c, x, y, R + 3, C.paper);
    proton(c, x, y, R);
  });
}

function names(c: Pen, t: number, w: When) {
  const first = 1 - ease(t, w.push - .45, .45);
  faded(c, first, () => line(c, "M181 340V397", C.ink, 2));
  tag(c, tr("线粒体内膜", "Inner membrane"), 181, 410, first, { size: 30 });
  tag(c, tr("挤", "Crowding"), 173, 421, during(t, w.push, w.other), { size: 42 });
  tag(c, tr("电", "Electricity"), 173, 421, during(t, w.electric, w.volts + .15), { size: 42 });
  tag(c, tr("外面", "Outside"), 824, 75, during(t, w.more, w.volts), { ink: rust, size: 28 });
  tag(c, tr("里面", "Inside"), 824, 421, during(t, w.less, w.volts), { ink: blue, size: 28 });
}

function measure(c: Pen, t: number, w: When, half: number, gauge: number, slim: number, dusk: number) {
  faded(c, gauge - dusk, () => meter(c, Y, half, ease(t, w.volts + .65, .72)));
  say(c, tr("不到 0.2 伏", "under 0.2 volts"), 706, 414, {
    size: 41, weight: 700, alpha: ease(t, w.small, .4) - dusk, halo: false,
  });
  faded(c, slim, () => {
    const path = `M453 ${Y - half}h21v${half * 2}h-21`;
    line(c, path, mix(C.ink, C.paper, dusk), 3);
    const one = ease(t, Math.max(w.metre, w.million - .24), .45);
    say(c, tr("5 纳米", "5 nm"), 478, Y + half + 29, { size: 25, weight: 600, alpha: 1 - dusk });
    say(c, tr("1 米", "1 m"), 495, Y, { align: "left", size: 33, weight: 700, color: C.paper, alpha: one, halo: false });
  });
  // A constant field of 0.15 V over 5 nm. Count in powers of a thousand,
  // leaving the last reading hidden until the voice arrives there.
  const steps = [tr("30 伏", "30 volts"), tr("3 万伏", "30,000 volts"), tr("三千万伏", "30 million volts")];
  const at = [lerp(w.stretch, w.million, .23), lerp(w.stretch, w.million, .59), w.million];
  steps.forEach((text, i) => say(c, text, 220, Y, {
    weight: 700, size: Number(tr("58", "47")), halo: false,
    alpha: ease(t, at[i], .35) - (i < 2 ? ease(t, at[i + 1] - .26, .26) : 0),
  }));
}

/** Pull back from one fold. Each pair straddles a membrane, even in the last, wide view. */
function cell(c: Pen, t: number, far: number) {
  c.drawImage(ground(), 0, 0, W, H);
  camera(c, 480, 270, 3.8 ** (1 - far), () => {
    animalCell(c, 480, 279, 954, { t, cut: 0 });
    nucleus(c, 235, 300, 225, { t });
    const bodies = [[480,270,196,-.14],[375,101,160,.15],[589,120,133,-.41],[771,196,177,.45],
      [680,397,182,-.34],[455,433,167,.34],[115,150,112,-.55],[239,473,122,-.2],[855,356,125,1.05]];
    bodies.forEach(([x, y, size, tilt], i) => {
      c.save();
      c.translate(x, y + 2 * Math.sin(t + i));
      const angle = tilt + .028 * Math.sin(t * 1.72 + i);
      c.rotate(angle);
      mitochondrion(c, 0, 0, size, { t: t + i });
      // The positive side is in the last crista, the negative in the matrix beside it.
      for (const side of [-1, 1]) {
        c.save();
        c.translate((side < 0 ? .243 : .384) * size, -.06 * size);
        c.rotate(-angle);
        sign(c, 0, 0, side, .047 * size);
        c.restore();
      }
      c.restore();
    });
  });
}
