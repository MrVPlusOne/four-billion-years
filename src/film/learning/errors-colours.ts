// A schematic fluorescence section. Random colours name the founders,
// then small groups of daughters inherit the same dye.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { blue, light, yellow } from "../switches/luck-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { antibody, antigen } from "./binding";

const tau = Math.PI * 2;
const night = mix(C.ink, C.membrane, .13);
// Combinations of the fluorescent reporters. The neutral counterstain
// at the end of the scale is visible before any family has been tagged.
const violet = mix(C.ok, C.machine, 2.5);
const dyes = [
  mix(night, mix(blue, light, .38), 1.16), mix(C.ink, C.energy, 1.24),
  mix(night, mix(violet, C.selfish, .5), 1.48), mix(violet, blue, .31),
  mix(C.ink, C.membrane, 2.1), mix(light, yellow, .53),
  mix(C.ink, C.proton, 1.24), mix(violet, C.paper, .32),
  mix(yellow, C.card, .32), light, mix(C.machine, C.water, .45),
];
const centres = [[241, 253], [711, 268]];

function plan(m: Moments) {
  const b = (zh: string, en: string) => m("colours", zh, en);
  return {
    start: m("colours"),
    year: b("二〇一六年", "In twenty sixteen"),
    mice: b("有人给小鼠的 B 细胞", "B cells in mice"),
    stain: b("随手染上颜色", "about ten different colors"),
    children: b("后代也跟着", "and its descendants"),
    weeks: b("几个星期以后", "Then they came back"),
    one: b("有的小团", "Some clusters"),
    single: b("几乎只剩一种颜色", "nearly all one color"),
    others: b("有的，还是", "Others were"),
    test: b("再一量", "And when they tested"),
    many: b("不止一家", "more than one family"),
    tighter: b("学会了抓得更紧", "learned to grip tighter"),
    so: b("所以", "So nobody"),
    beside: b("好几家", "Several families"),
  };
}
type Plan = ReturnType<typeof plan>;

export function colours(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const measure = ease(t, p.test, .72);
  const wide = ease(t, p.start + .24, p.year - p.start);
  camera(c, lerp(303, 480, wide), 270, lerp(1.61, 1, wide), () => {
    c.drawImage(cached("node", section), 0, 0, W, H);
    for (const i of [0, 1]) {
      const dim = i ? during(t, p.one, p.others + .43, .54) : during(t, p.others, p.test + .5);
      faded(c, (1 - .43 * dim) * (i ? 1 : 1 - measure), () => cluster(c, t, p, i));
    }
  });
  const style = { color: C.paper, halo: false, size: 24, weight: 600 };
  say(c, "2016", 480, 58, { ...style, size: 36, alpha: during(t, p.year, p.weeks) });
  say(c, tr("小鼠淋巴结", "Mouse lymph node"), 480, 95,
    { ...style, alpha: during(t, p.mice, p.weeks) });
  say(c, tr("几个星期后", "Weeks later"), 480, 54,
    { ...style, size: 27, alpha: ease(t, p.weeks, .54) * (1 - measure) });
  faded(c, measure, () => test(c, t, p));
  faded(c, ease(t, p.year), () => {
    const caption = tr("照实验画的", "Drawn after the experiment");
    const w = lang() === "en" ? 318 : 135;
    const strip = new Path2D();
    strip.roundRect(914 - w, 436, w, 35, 6);
    fill(c, strip, wash(night, .92));
    say(c, caption, 904, 453, { size: 21, weight: 600, halo: false, color: C.paper, align: "right" });
  });
}

// Curving fibres around the follicles, with a bed of counterstained
// nuclei right out to the margins of the field.
function section() {
  return plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    const random = brushRandom(3851);
    for (let i = 0; i < 34; i++) {
      bloom(c, W * random(), H * random(), 80 + random() * 162, 47 + random() * 120,
        i % 3 ? C.membrane : C.machine, .11, 61 + i);
    }
    for (const [x, y] of centres) {
      bloom(c, x, y, 232, 212, C.ink, .87, x);
      bloom(c, x, y, 210, 182, night, .84, y);
      for (let i = 0; i < 154; i++) {
        const a = tau * random(), r = 190 + 54 * random();
        const d = .07 + random() * .89;
        const path = new Path2D();
        path.ellipse(x, y, r * 1.05, r * .94, .1, a, a + d);
        line(c, path, wash(i % 3 ? C.water : C.reporterA, .04 + .14 * random()), .4 + 1.1 * random());
      }
    }
    for (let i = 0; i < 4900; i++) {
      const x = W * random(), y = H * random(), r = 1 + 6 * random();
      const edge = centres.some(([u, v]) => Math.hypot((x - u) * .96, (y - v) * 1.12) < 185);
      if (edge) continue;
      const shape = oval(x, y, r, r * (.52 + .46 * random()), random() * tau);
      fill(c, shape, wash(C.membrane, .08 + .3 * random()));
      line(c, shape, wash(C.water, .07 + .21 * random()), .76);
      dot(c, x, y, r * .36, wash(C.ink, .5));
    }
    for (const path of [
      "M-50 532C124 459 336 524 442 366S448 99 569 -33",
      "M440 370Q524 460 516 556M469 307Q493 176 589 102M503 436Q701 556 998 454",
      "M-44 89Q31 171 98 -30M33 147Q48 44 229 -20M911 -18C776 91 1000 148 924 289",
    ]) {
      line(c, path, wash(C.ink, .78), 12);
      line(c, path, wash(C.reporterA, .46), 8);
      line(c, path, night, 5.4);
    }
    bloom(c, 480, 56, 168, 82, night, .95, 42);
    grain(c, new Path2D("M0 0H960V540H0Z"), .51);
  });
}

function stainedCell(dye: number, form: number) {
  return cached(`stain-${dye}-${form}`, () => plate(44, 44, c => {
    const colour = dyes[dye], deep = mix(colour, C.ink, .56);
    const random = brushRandom(363 + form * 23);
    const outline = new Path2D();
    for (let i = 0; i < 72; i++) {
      const a = tau * i / 72;
      const r = 18.6 + 1.32 * Math.sin(3 * a + form) + .85 * Math.cos(5 * a - form) + 1.3 * (random() - .5);
      outline.lineTo(22 + r * Math.cos(a), 22 + r * Math.sin(a));
    }
    outline.closePath();
    fill(c, outline, colour);
    c.save();
    c.clip(outline);
    bloom(c, 27, 31, 22, 15, deep, .84, 179);
    bloom(c, 16, 7, 9, 14, C.paper, .49, 19);
    c.save();
    c.translate(4 * random() - 2, 4 * random() - 2);
    const core = new Path2D("M9 22Q8 13 19 10C30 7 36 18 34 25Q31 36 21 34Q9 34 9 22Z");
    fill(c, core, mix(colour, night, .43 + .05 * form));
    line(c, core, wash(night, .54), 1.5);
    line(c, "M11 23Q13 32 22 32M13 23Q14 29 20 30", wash(night, .4), .74);
    bloom(c, 24, 28, 11, 9, colour, .48, 71 + form);
    c.restore();
    grain(c, outline, .89);
    for (let j = 0; j < 15; j++) {
      const a = j * 2.4, r = 2 + 14 * random();
      dot(c, 22 + Math.cos(a) * r, 22 + Math.sin(a) * r, .54 + 1.4 * random(), j % 3 ? deep : colour);
    }
    line(c, "M7 19Q8 11 17 8M23 37Q31 37 35 29", mix(colour, C.card, .36), 1.13);
    c.restore();
    line(c, outline, night, 1.77);
  }));
}

function colony(i: number) {
  const random = brushRandom(343 + 741 * i);
  // Spiral packing broken up by local offsets and an uneven follicle edge.
  const sites = Array.from({ length: 253 }, (_, j) => {
    const a = j * 2.39996 + .7 * i, d = Math.sqrt((j + .4) / 253);
    const r = d * (184 + 8 * Math.sin(3 * a) + 6 * Math.cos(5 * a + i));
    const x = r * 1.05 * Math.cos(a) + 7 * (random() - .5);
    const y = r * .94 * Math.sin(a) + 7 * (random() - .5);
    return { x, y, form: j % 4, angle: random() * tau, size: 23 + 7 * random(), time: random() };
  });
  // Seed well-spaced founders in random order so the daughter groups
  // have different sizes and boundaries.
  const founders: (typeof sites[number] & { dye: number })[] = [];
  for (const s of sites.slice().sort((a, b) => a.time - b.time)) {
    if (founders.every(f => Math.hypot(f.x - s.x, f.y - s.y) > 31)) {
      founders.push({ ...s, time: random(), dye: Math.floor(10 * random()) });
    }
  }
  const nearest = (x: number, y: number) => founders.reduce((a, b) =>
    Math.hypot(x - b.x, y - b.y) < Math.hypot(x - a.x, y - a.y) ? b : a);
  return sites.map(s => {
    const parent = nearest(s.x, s.y);
    const distance = Math.hypot(s.x + 47, s.y - 21);
    // One clone expands throughout the first centre. In the neighbouring
    // centre, several patches grow, leaving a mosaic of lineages.
    const late = i ? nearest(s.x * .58, s.y * .58).dye : random() > .066 ? 0 : parent.dye;
    return { ...s, parent, late, change: .61 * distance / 260 + .25 * random() };
  });
}
const clusters = [colony(0), colony(1)];

function cluster(c: Pen, t: number, p: Plan, i: number) {
  const [cx, cy] = centres[i];
  const weeks = ease(t, p.weeks, p.single - p.weeks + .51);
  for (const s of clusters[i]) {
    const f = s.parent, a = s.angle;
    const stain = ease(t, lerp(p.stain, p.children - .61, f.time), .55);
    const split = ease(t, p.children + f.time * .46, .94);
    const founder = s.x === f.x;
    if (!founder && !split) continue;
    const change = s.late === f.dye ? 0 : ease(weeks, s.change, .205);
    const r = lerp(founder ? 43 : 0, s.size, split) * (1 - .76 * Math.sin(Math.PI * change));
    const x = cx + lerp(f.x, s.x, split) + 1.1 * Math.cos(t + a);
    const y = cy + lerp(f.y, s.y, split) + Math.sin(.81 * t + a);
    c.save();
    c.translate(x, y);
    c.rotate(a + .12 * Math.sin(t * .63 + a));
    c.scale(1.04, .96);
    const show = (dye: number) => c.drawImage(stainedCell(dye, s.form), -r / 2, -r / 2, r, r);
    if (stain < 1) faded(c, .8, () => show(10));
    faded(c, stain, () => show(change > .5 ? s.late : f.dye));
    c.restore();
  }
}

// Sample three distinct fluorescent patches near the facing edge.
const samples = [8, 0, 3].map((dye, i) => {
  const y = 148 + 128 * i;
  const score = (s: typeof clusters[0][number]) => Math.hypot(s.x + 128, centres[1][1] + s.y - y);
  const source = clusters[1].filter(s => s.late === dye).reduce((a, b) => score(a) < score(b) ? a : b);
  return { source, y };
});

// Compare the same gentle pull before and after. The antigen leaves the
// first antibody behind. In the second test the antibody comes up with it.
function test(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("test", () => plate(610, H, q => {
    q.drawImage(ground(), 0, 0, W, H);
    q.globalCompositeOperation = "destination-out";
    for (let j = 0; j < 9; j++) bloom(q, 640, 75 * j, 146, 123, C.paper, .99, 68 + j);
  })), 0, 0, 610, H);
  const style = { size: 23, weight: 650 };
  say(c, tr("起初", "At first"), 107, 47, style);
  say(c, tr("几周后", "Weeks later"), 295, 47, style);
  for (let i = 0; i < 3; i++) {
    const { source, y } = samples[i];
    const show = ease(t, (i ? p.many : p.test) + .24 * i, .63);
    const x0 = centres[1][0] + source.x, y0 = centres[1][1] + source.y;
    const u = lerp(x0, 432, show), v = lerp(y0, y, show), r = 14 + 16 * show;
    const pigment = dyes[source.late];
    faded(c, show, () => {
      const pointer = `M${x0} ${y0}L${u} ${v}`;
      line(c, pointer, C.ink, 3.6);
      line(c, pointer, pigment, 1.8);
      line(c, oval(x0, y0, 15), C.ink, 4);
      line(c, oval(x0, y0, 15), C.paper, 1.7);
      dot(c, u, v, r, C.ink);
      c.drawImage(stainedCell(source.late, source.form), u - r, v - r, 2 * r, 2 * r);
      const pull = throughPull(t, p, i);
      for (const j of [0, 1]) {
        const x = j ? 240 : 77, size = 86;
        const a = .73 + .052 * Math.sin(t * 1.4 + 1);
        const lift = 21 * pull, travel = 53 * pull;
        const cx = x + (j ? travel : 0), cy = y + 5 - (j ? lift : 0);
        antibody(c, cx, cy, size, { t, tip: "step" });
        const ax = x + travel + size * (.07 + .51 * Math.sin(a));
        const ay = y + 5 - lift - size * (.03 + .51 * Math.cos(a));
        antigen(c, ax, ay, .24 * size, { tip: "step", angle: a, t });
        faded(c, pull, () => {
          line(c, `M${x - 27} ${y + 57}h96`, C.dead, 3);
          line(c, `M${x - 27} ${y + 57}h${j ? 96 : 21}`, j ? C.ok : C.inkSoft, 6);
        });
        dot(c, cx, cy + 26, 10, C.ink);
        dot(c, cx, cy + 26, 8, pigment);
      }
    });
  }
}

function throughPull(t: number, p: Plan, i: number) {
  const lift = ease(t, p.tighter + i * .28, .67);
  const lower = ease(t, p.so + .86, .76);
  return lift - lower + ease(t, p.beside + i * .19, .76);
}
