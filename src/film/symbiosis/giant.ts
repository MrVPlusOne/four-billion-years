// Keep the thread intact through the question. The cap that fills the left
// side when we move in becomes the starting point for the wave of DNA.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { blue, loop, oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { drift, habitat, thread } from "./giant-habitat";
import { repair } from "./giant-repair";

const { PI, sin, cos } = Math;
const gold = mix(C.energy, C.paper, .38), tide = mix(C.membrane, C.ok, .56);

export function paint(c: Pen, t: number, m: Moments) {
  const skin = m("skin", "细菌发电", "Bacteria make their power");
  const plans = m("skin", "有一种猜想是", "One idea is");
  const small = ease(t, skin - .09, .78), near = ease(t, plans + .22, .83);
  const zoom = ease(t, plans - .57, 1.52);
  if (small < 1) giant(c, t, m);
  if (near < 1) faded(c, small, () => lanterns(c, t, m, zoom));
  faded(c, near, () => repair(c, t, m));
  // Keep the loop's name with it through the move from cell to membrane.
  const why = m("skin", "那要这么多份", "But why all");
  const book = m("skin", "图纸就得", "so the plans");
  faded(c, during(t, why + .77, book + .22, .63), () => {
    const y = lerp(234, 370, zoom);
    const leader = `M623 ${y}l50 33h25`;
    line(c, leader, C.paper, 3.6);
    line(c, leader, blue, 1.6);
    say(c, "DNA", 742, y + 33, { size: 26, weight: 630 });
  });
}

function giant(c: Pen, t: number, m: Moments) {
  const question = m("giant", "这么大一只细菌", "How many complete copies");
  const eye = m("giant", "肉眼就看得见", "and you can see it");
  const answer = m("skin"), close = ease(t, Math.max(question - 1.15, eye + .46), 2.1);
  if (close < 1) habitat(c, t, m, close);
  if (!close) return;

  // As the stage slides back in, let the tip stay close to the left edge.
  const off = ease(t, answer - .1, .6), x = lerp(149, 431 - 208 * off, close);
  const y = lerp(259, 323 + 4 * sin(.73 * t), close);
  faded(c, close, () => {
    c.drawImage(ground("deep"), 0, 0, W, H);
    drift(c, t);
  });
  const width = lerp(6.3, 296, close);
  c.save();
  c.translate(x, y);
  if (close < 1) {
    const spine = new Path2D();
    spine.moveTo(0, 0);
    spine.bezierCurveTo(lerp(204, 300, close), lerp(-119, -147, close), lerp(444, 600, close), lerp(-120, -207, close),
      lerp(662, 900, close), lerp(-10, -180, close));
    thread(c, spine, width);
  }
  faded(c, ease(close, .54, .42), () => {
    if (close < 1) c.clip(outline(width * .5));
    c.drawImage(cached("section", section), -158, -382, 994, 543);
  });
  if (t > answer) genomes(c, t, m);
  c.restore();
  faded(c, ease(close, .78, .22) * (1 - off), () => {
    const p = new Path2D("M314 108C391 63 456 57 529 78");
    thread(c, p, 4);
    say(c, tr("2 厘米", "2 cm"), 422, 44, { size: 22, weight: 620, halo: false });
    line(c, "M313 116L295 230M351 99L433 145", wash(blue, .67), 1.45);
  });
  const count = ease(t, answer + .12, .56);
  say(c, tr("50 多万份 DNA", "500,000+ copies"), 56, 62,
    { size: 39, weight: 710, align: "left", color: C.ink, alpha: count, halo: false });
}

// Offset both faces of the tube from the same curve as the DNA pockets.
const arc = (x: number) => .0003 * x * x - .49 * x;
const angle = (x: number) => Math.atan(.0006 * x - .49);
function outline(r: number) {
  const p = new Path2D();
  for (let x = 900; x >= 0; x -= 6) p.lineTo(x - r * sin(angle(x)), arc(x) + r * cos(angle(x)));
  p.arc(0, 0, r, PI / 2 + angle(0), 1.5 * PI + angle(0));
  for (let x = 0; x <= 900; x += 6) p.lineTo(x + r * sin(angle(x)), arc(x) - r * cos(angle(x)));
  return p;
}

function section() {
  return plate(994, 543, c => {
    c.translate(158, 382);
    const tube = outline(148);
    fill(c, tube, mix(C.card, C.water, .6));
    c.save();
    c.clip(tube);
    bloom(c, 31, 101, 189, 106, tide, .29, 98);
    bloom(c, 410, -12, 276, 84, C.membrane, .14, 8);
    bloom(c, 197, -158, 176, 83, C.paper, .96, 5);
    for (let i = 1; i <= 9; i++) line(c, tube, wash(blue, .041), i * 13);
    const cuts = new Path2D();
    for (let i = 0; i < 22; i++) {
      const r = 143 - i * 2.7;
      const a = 1.26 + i * .045;
      cuts.moveTo(r * cos(a), r * sin(a));
      cuts.arc(0, 0, r, a, 3.4 - .034 * i);
    }
    line(c, cuts, wash(blue, .25), .8);
    grain(c, tube, .28);
    c.restore();
    line(c, tube, blue, 2.5);
    line(c, outline(142), C.card, 2);
    line(c, outline(139), wash(blue, .61), 1.35);
  });
}

// DNA is confined to little membrane pockets at the periphery. The drawing
// samples that population, leaving the huge central vacuole clear.
function genomes(c: Pen, t: number, m: Moments) {
  const start = m("skin"), run = m("skin", "贴着边缘", "lined up along");
  const end = m("skin", "为什么", "Why so many");
  const rand = brushRandom(81631);
  for (const [r, pitch, size] of [[116, 45, 18], [81, 28, 10]]) {
    const cap = r * PI / 2;
    for (let i = -34; i <= 34; i++) {
      const s = Math.abs(i * pitch), side = i < 0 ? -1 : 1;
      const at = s < 78 ? lerp(start + .21, run, s / 90) : lerp(run, end - 1, (s - 78) / 826);
      const k = ease(t, at + (size < 12 ? .23 : 0), .39);
      const u = r + 11 * (rand() - .5) + .8 * sin(t + i), v = size * (.9 + .19 * rand());
      if (!k) continue;
      const x = Math.max(0, s - cap);
      const a = s <= cap ? angle(0) + PI + side * s / r : angle(x) - side * PI / 2;
      const px = x + u * cos(a), py = arc(x) + u * sin(a);
      const pouch = oval(px, py, v * 1.06, v * .94, a);
      faded(c, k, () => {
        dot(c, px, py, v * 1.48, wash(C.card, Math.sin(PI * k)));
        fill(c, pouch, mix(C.card, tide, .34 * k));
        line(c, pouch, blue, 1.35);
        c.translate(px, py);
        c.rotate(i * 1.2);
        c.scale(v, v);
        dnaThread(c, "M-.64 .07C-.94-.41-.21-.77.11-.55C.67-.55.99.34.36.49Q-.22.8-.64.07Z",
          .2, { ink: blue, t });
      });
    }
  }
}

function lanterns(c: Pen, t: number, m: Moments, zoom: number) {
  const s = (zh: string, en: string) => m("skin", zh, en);
  const membrane = s("靠的是一层膜", "in a membrane"), outside = s("这层膜就是", "that's their outer skin");
  const grow = s("身子长宽高", "Make the body"), four = s("皮只大到", "and the skin gets");
  const eight = s("肚子却大到", "but the inside"), share = s("摊到每", "So each bit");
  const half = s("电就少了", "only half as much"), why = s("那要这么多份", "But why all");
  const move = ease(t, Math.max(outside, grow - 1.25), 1.5);
  const k = ease(t, grow, four - grow + .28), factor = 1 + k;
  const light = ease(t, membrane, .95), compare = ease(t, share, half - share + .45);
  const dim = ease(t, why + .42, .85);
  c.drawImage(ground("night"), 0, 0, W, H);
  drift(c, t);
  const y = 256, x = lerp(480, 180, move), r = lerp(175, 94, move);
  faded(c, 1 - dim, () => roundCell(c, t, x, y, r, light, 1));
  faded(c, light * (1 - move), () => {
    const d = r * Math.SQRT1_2;
    c.translate(x + d, y + 2.2 * sin(t) - d);
    line(c, "M0 0L85 -52h29", C.paper, 1.45);
    say(c, tr("发电的膜", "Membrane"), 128, -52, { color: gold, size: 26, align: "left", halo: false });
  });

  const enter = ease(t, grow, .59), cx = 682 - 202 * dim, radius = 94 * factor + 27 * dim;
  faded(c, enter, () => {
    // For a sphere, the membrane area per unit volume falls as 1 / diameter.
    roundCell(c, t, cx, y, radius, 1, lerp(1, 1 / factor, compare), dim, zoom);
    faded(c, (1 - ease(t, four, .58)) * enter, () => {
      for (const a of [-.21, PI / 2 - .21]) {
        line(c, oval(cx, y, radius, radius * .33, a), wash(blue, .69), 1.7);
      }
      line(c, `M${cx - radius} ${y}h${2 * radius}`, blue, 1.9);
    });
    say(c, tr("直径 ×2", "Diameter ×2"), 682, 42,
      { size: 23, weight: 640, halo: false, color: C.paper, alpha: 1 - ease(t, four + 1.1) });
  });
  faded(c, 1 - dim, () => {
    const fact = (at: number, name: string, value: string, v: number, colour: string, path: string) => {
      const show = ease(t, at, .53);
      faded(c, show, () => {
        drawn(c, path, 188, show, colour, 1.65);
        say(c, name, 369, v, { size: 24, color: colour, halo: false, weight: 570 });
        say(c, value, 369, v + 51, { size: 52, weight: 670, color: colour, halo: false });
      });
    };
    fact(four, tr("外皮面积", "Skin area"), "×4", 63, gold, "M441 101H489L544 119");
    fact(eight, tr("体积", "Volume"), "×8", 211, C.paper, "M420 252L553 253");
    fact(half, tr("每单位体积的电", "Power per unit volume"), "½", 379, gold, "M426 429H506L574 344");
  });
}

// The sphere uses the same pigment and membrane faces as the rod-shaped
// bacteria. Radial washes show the light contributed by the working skin.
function roundCell(c: Pen, t: number, x: number, y: number, radius: number, light: number, power: number, dna = 0, zoom = 0) {
  // Move up to the top of the cell and follow the DNA loop into the close-up.
  const r = radius + 1230 * zoom ** 2;
  const cy = r + lerp(y - radius + 2.2 * sin(t), 145, zoom);
  c.save();
  c.translate(x, cy);
  const body = oval(0, 0, r);
  c.drawImage(cached("round", () => plate(440, 440, p => {
    p.translate(220, 220);
    surface(p, oval(0, 0, 220), 220, 220, pale(tide, .35));
  })), -r, -r, 2 * r, 2 * r);
  faded(c, light, () => {
    const shade = mix(C.ink, blue, .24);
    fill(c, body, wash(shade, 1.55 * (1 - power)));
    fill(c, body, wash(gold, .78 * power));
    for (let i = 12; i >= 1; i--) line(c, body, wash(C.energy, .042), i * radius * .039);
    for (let i = 0; i < 29; i++) {
      const a = i * PI * 2 / 29, d = (t * .29 + i * .383) % 1;
      const rr = r * (1 - .85 * d);
      dot(c, rr * cos(a), rr * sin(a), 2 + .018 * r, wash(C.card, power * sin(d * PI) * .71 * (1 - dna)));
    }
    line(c, body, C.energy, 13);
    line(c, body, gold, 7);
  });
  rim(c, oval(0, 0, r + 7), C.membrane, 2.6);
  rim(c, oval(0, 0, r - 7), C.membrane, 2.6);
  faded(c, lerp(.27, 1, dna), () => {
    c.translate(0, lerp(y - dna * radius * .19, 362, zoom) - cy);
    const unit = lerp(radius / 48, 4, zoom);
    c.scale(unit, unit);
    loop(c, 0, 0, lerp(29, 33, zoom), lerp(21, 17, zoom), t * .56);
  });
  c.restore();
}
