// From one carton to a hundred thousand people, and back to one.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { tiny } from "../replicators/island-art";
import { thermometer } from "./leak-art";
import { PATCH, Y, ember, leaking, scene, waft } from "./leak-scene";
import { angleOf, floor, needle, scaleBody } from "./scale-bathroom";
import { counter } from "./pill-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("dietpill", zh, en);
  const many = at("就超过了十万", "over a hundred thousand");
  const tooMuch = at("可只要多吃一点", "But take a bit too much");
  const single = Math.max(many + 1.91, tooMuch + .18);
  return {
    single, many, tooMuch,
    start: m("dietpill"),
    year: at("一九三三年", "In nineteen thirty-three"),
    name: at("斯坦福大学", "Stanford University"),
    chemical: at("拿这种化学品", "gave this chemical"),
    weight: at("减肥", "lose weight"),
    worked: at("真的管用", "And it worked"),
    estimate: at("据估计", "by one estimate"),
    heat: at("热就停不下来", "the heat won't stop"),
    died: at("有人就这样", "Some of them died"),
    years: at("几年以后", "A few years later"),
    gone: at("它被赶出了药店", "it was gone from the drugstores"),
  };
}
type Plan = ReturnType<typeof plan>;

function store(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.chemical, p.worked - p.chemical);
  const z = 1 + .07 * ease(t, p.start, 4) + .08 * close - .11 * ease(t, p.years, 2.6);
  camera(c, 480, 270 + 10 * close, z, () => counter(c, t, ease(t, p.year) * (1 - ease(t, p.years, .36)), ease(t, p.name), ease(t, p.gone, .75)));
}

function weigh(c: Pen, t: number, p: Plan) {
  const down = ease(t, p.worked, .94);
  camera(c, 480, 192, 1.93 + .11 * ease(t, p.weight, 1.5), () => {
    floor(c);
    scaleBody(c);
    const before = angleOf(81);
    needle(c, lerp(before, angleOf(72), down), before, down);
  });
}

// Twenty columns, ten rows. Each printer's block holds 25 × 20 marks.
// Leave the paper blank down the middle: the number never covers a dot.
const X = 391, Y0 = 178;
const warm = mix(C.paper, C.energy, .41);
const block = (i: number) => cached(`crowd-${i}`, () => plate(44, 33, c => {
  const rand = brushRandom(170 + i * 73);
  const hue = mix(C.membrane, C.ink, .47 + .38 * rand());
  for (let y = 0; y < 20; y++) for (let x = 0; x < 25; x++) {
    dot(c, .9 + x * 1.76, .85 + y * 1.64, .55 + rand() * .2, hue);
  }
}));

function multitude(c: Pen, t: number, p: Plan) {
  const select = ease(t, p.tooMuch, p.single + .57 - p.tooMuch);
  const recede = ease(t, p.single, .82);
  // First show the shape of the marks while they are large enough to read.
  const print = ease(t, p.estimate + .43, Math.max(.65, p.many - p.estimate - .43));
  faded(c, 1 - ease(print, .02, .42), () => {
    const people = new Path2D();
    const h = 59 * (1 - .16 * print);
    for (let row = -5; row <= 5; row++) for (let i = -21; i <= 21; i++) {
      tiny(people, X + i * h * .67, Y0 + h * (.5 + row * 1.27), h);
    }
    fill(c, people, mix(C.membrane, C.ink, .6));
  });
  for (let i = 0; i < 200 && recede < 1; i++) {
    const col = i % 20, row = Math.floor(i / 20);
    const progress = .56 * Math.abs(col - 9.5) / 9.5 + .44 * Math.abs(row - 4.5) / 4.5;
    faded(c, ease(print, .11 + progress * .6, .28) * (1 - recede), () =>
      c.drawImage(block(i % 11), 14 + col * 46.75, 8 + row * 35 + (row >= 5 ? 176 : 0), 44, 33));
  }
  const number = ease(t, p.many, .35) * (1 - ease(t, p.single, .36));
  say(c, tr("超过 100,000 人", "Over 100,000 people"), 480, 268, { size: 62, weight: 700, alpha: number, halo: false });
  faded(c, ease(t, p.tooMuch, .28) * (1 - ease(t, p.single + .08, .38)), () => {
    dot(c, X, Y0, 2 + 29 * select, C.ink);
  });
}

// Back view, hand traced from the CC0 photograph at pxhere.com/en/photo/223.
// The two small lozenges are daylight between elbows and shirt.
const figure = new Path2D(`M134 119Q126 69 171 67Q219 66 204 120
  Q214 119 202 143L195 148Q180 168 190 182Q193 190 230 199Q254 206 257 239
  L270 293L264 321L270 340L268 358L260 363Q255 392 245 414L246 428
  L237 438Q231 449 239 489L236 514Q242 535 236 577L233 611Q242 637 240 677
  L244 733L242 745Q253 755 247 769Q265 782 254 808Q245 828 209 825
  Q199 808 201 778L206 755Q191 698 195 636L188 596L182 545L167 495
  L158 500L144 560L134 625L129 730Q142 750 133 770L126 781L125 820
  Q84 834 66 805Q56 776 82 769L77 750Q81 685 93 623L83 542L88 511
  L85 491L94 435L86 429L91 406L63 363L51 359L57 327Q56 245 70 218
  Q77 205 106 197L139 174L138 150Q127 149 126 130Q126 118 134 119Z
  M96 332L93 358L101 377L101 357Z M221 350L225 370L228 355Z`);
const person = () => cached("back view", () => plate(248, 778, c => {
  c.translate(-36, -54);
  fill(c, figure, mix(C.ink, C.machine, .21));
  c.clip(figure);
  bloom(c, 91, 352, 112, 370, C.membrane, .56, 84);
  bloom(c, 113, 120, 95, 120, C.machine, .52, 73);
  grain(c, figure, .87);
}));

function fever(c: Pen, t: number, p: Plan, m: Moments) {
  const rise = ease(t, p.heat, p.died - p.heat), hot = .62 * rise + .38 * ease(t, p.died, p.years - p.died);
  const grow = ease(t, p.single + .06, .84), size = .55 * grow;
  const cy = lerp(Y0, 252, grow);
  const x = X, y = cy - 61;
  const light = c.createRadialGradient(x, y, 12, x, y, 86 + 405 * hot);
  for (const [position, color, a] of [[0, C.energy, .78], [.29, ember, .62], [.61, C.selfish, .36], [1, C.proton, 0]] as const) {
    light.addColorStop(position, wash(color, a * hot));
  }
  c.fillStyle = light;
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(x, cy);
  c.scale(size, size);
  c.translate(-160, -445);
  c.drawImage(person(), 36, 54, 248, 778);
  c.clip(figure);
  const core = c.createRadialGradient(162, 312, 0, 162, 312, 115 + 525 * hot);
  core.addColorStop(0, wash(warm, .98));
  core.addColorStop(.23, wash(ember, .97));
  core.addColorStop(.62, wash(C.selfish, .86));
  core.addColorStop(1, wash(C.selfish, 0));
  c.globalAlpha *= ease(t, p.heat);
  c.fillStyle = core;
  c.fillRect(30, 50, 260, 790);
  c.restore();
  for (let i = 0; i < 6; i++) {
    const u = (t * .48 + i * .62) % 1;
    faded(c, Math.sin(Math.PI * u) * hot, () => waft(c, x + (i < 3 ? -1 : 1) * (73 + 13 * (i % 3)), 258 - u * 167, 82, t + i, 5));
  }

  faded(c, ease(t, p.tooMuch + .87), () => {
    const degrees = through(t, [p.heat, 37], [p.died, 40.6], [p.years + .28, 42]);
    thermometer(c, 93, 76, degrees);
    const ink = mix(C.selfish, C.ink, .22);
    say(c, `${degrees.toFixed(1)} °C`, 152, 218, { size: 36, weight: 700, align: "left", color: ink });
    if (tr("", "e")) say(c, `${Math.round(degrees * 1.8 + 32)} °F`, 153, 258, { size: 26, weight: 600, align: "left", color: ink });
  });
  // Look back through the same round window as in the factory.
  const lens = ease(t, p.heat, .88), r = 184 * lens;
  if (r < 1) return;
  const cx = lerp(x, 717, lens), cyLens = lerp(y, 254, lens);
  line(c, `M${x} ${y}L${cx} ${cyLens}`, C.ink, 2);
  dot(c, x, y, 5, C.ink);
  const rim = new Path2D();
  rim.arc(cx, cyLens, r, 0, 7);
  c.save();
  c.clip(rim);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.translate(cx - 480, cyLens - 270);
  camera(c, PATCH, Y, 1.48, () => scene(c, t, leaking(m), { pumps: 0, heat: hot }));
  c.restore();
  line(c, rim, C.paper, 7);
  line(c, rim, C.ink, 2.6);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const dial = ease(t, p.weight, .52), crowd = ease(t, p.estimate, .45), back = ease(t, p.years, .8);
  if (!dial || back === 1) return store(c, t, p);
  if (dial < 1) store(c, t, p);
  if (crowd < 1) faded(c, dial, () => weigh(c, t, p));
  faded(c, crowd, () => {
    c.drawImage(ground(), 0, 0, W, H);
    if (t < p.single + .82) multitude(c, t, p);
    if (t > p.single + .06) fever(c, t, p, m);
  });
  faded(c, back, () => store(c, t, p));
}
