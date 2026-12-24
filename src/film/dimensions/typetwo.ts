// Two views of the same muscle surface. A missing signal and a weak response.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { vesicleRim } from "../../sims/molecular-art";
import { animalCell, mitochondrion, tCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { glucose, machine } from "../molecules";
import { door } from "../switches/lunch-art";

const { cos, sin } = Math;
const bubble = vesicleRim();
const blue = mix(C.membrane, C.ink, .38);
const green = mix(C.ok, C.ink, .36), umber = mix(C.energy, C.ink, .42);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("typetwo", zh, en);
  return {
    one: at("一型糖尿病", "type one diabetes"),
    cells: at("放胰岛素的细胞", "the cells that make insulin"),
    attack: at("被他自己的免疫系统", "His own immune system"),
    lost: at("毁掉了", "destroyed them"),
    two: at("二型", "type two"),
    enough: at("胰岛素往往不缺", "there's often no shortage"),
    more: at("有时候比别人还多", "Sometimes there's even more"),
    loud: at("可喊得再响", "But however loud it calls"),
    muscle: at("肌肉也不怎么理了", "the muscles hardly listen"),
    same: at("听见同样的一声", "The same call"),
    few: at("只搬出来几扇门", "brings out only a few"),
    louder: at("胰腺只好喊得更响", "So the pancreas calls louder"),
    level: at("能补上的时候", "As long as it can keep up"),
    normal: at("一切看上去都正常", "everything looks normal"),
    slow: at("慢慢地", "But little by little"),
    behind: at("它补不上了", "it can fall behind"),
    high: at("血糖就越来越难降下来", "the sugar gets harder"),
    first: at("一种，是几乎没人喊", "In one kind"),
    calling: at("是喊了", "somebody calls"),
  };
}
type Plan = ReturnType<typeof plan>;

// The round secretory granules make these cells recognisable again far away.
function betaCell(dead: boolean) {
  return cached(dead ? "lost" : "beta", () => plate(300, 300, c => {
    if (dead) {
      c.filter = "grayscale(1) brightness(.56)";
      c.drawImage(betaCell(false), 0, 0, 300, 300);
      c.filter = "none";
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = wash(C.dead, .15);
      c.fillRect(0, 0, 300, 300);
      return;
    }
    c.translate(150, 150);
    animalCell(c, 0, 0, 278, { cut: .77 });
    const rng = brushRandom(32);
    const granules: [number, number, number][] = [];
    for (let i = 0; i < 80; i++) {
      const angle = i * 2.4, r = 57 + rng() * 59;
      const x = r * cos(angle), y = r * sin(angle) * .87;
      const size = 5.5 + 6 * rng();
      if (granules.some(([a, b, s]) => Math.hypot(a - x, b - y) < size + s + 3)) continue;
      granules.push([x, y, size]);
      dot(c, x, y, size, wash(C.paper, .92));
      line(c, oval(x, y, size), blue, 1.45);
      dot(c, x, y, size * .75, mix(C.membrane, C.card, .14));
    }
  }));
}

function islet(c: Pen, t: number, p: Plan, left: boolean) {
  const lost = left ? ease(t, p.lost, .62) : 0;
  const gone = left ? ease(t, p.lost + .55, .78) : 0;
  for (const [x, y, d, a] of [[20,-27,128,.8], [118,-35,132,-.56], [168,64,115,.28], [-19,55,122,-.47], [74,91,139,0]]) {
    c.save();
    c.imageSmoothingQuality = "medium";
    c.translate(x + 1.5 * cos(t * .7 + x), y + sin(t * .87 + x));
    c.rotate(a + .017 * sin(t * .6 + y));
    const w = d * (1 - .3 * lost) * (1 - gone);
    if (lost < 1) c.drawImage(betaCell(false), -w / 2, -w / 2, w, w);
    faded(c, lost, () => {
      if (w) c.drawImage(betaCell(true), -w / 2, -w / 2, w, w);
      // Bits of the shrinking cell pinch off.
      for (let i = 0; i < 7; i++) {
        const theta = i * 2.4 + x, r = d * (.32 + .13 * lost + .044 * sin(5 * i));
        const piece = oval(r * cos(theta), .85 * r * sin(theta), 3.7 + 1.9 * sin(i + y), 3.1, theta);
        fill(c, piece, mix(C.dead, C.ink, .35));
        line(c, piece, C.inkSoft, .65);
      }
    });
    c.restore();
  }
  if (!left) return;

  const arrive = ease(t, p.attack, Math.min(1.55, p.lost - p.attack));
  const leave = ease(t, p.lost + .33, .95);
  const approach = arrive - .52 * leave;
  faded(c, ease(t, p.attack, .48) * (1 - leave), () => {
    tCell(c, lerp(-220, -101, approach), 122 - 22 * approach + 1.7 * sin(t), 78, { t, angle: .3 * approach });
    tCell(c, lerp(259, 142, approach), 174 - 24 * approach + 2 * cos(t), 69, { t, angle: -.4 * approach });
  });
}

const wall = 322, sites = [-190, -114, -38, 38, 114, 190];
// In the small comparison all six doors reach the membrane. Leave
// space on either side of the insulin receptor for the inner pair.
const healthySites = [-212, -140, -68, 68, 140, 212];

function fibre() {
  return cached("fibre", () => plate(500, 230, c => {
    c.fillStyle = C.water;
    c.fillRect(0, 0, 500, 230);
    c.globalAlpha = .57;
    animalCell(c, 250, 136, 928, { shape: "muscle", cut: 0 });
    c.globalAlpha = 1;
    bloom(c, 194, 38, 378, 129, C.water, .92, 25);
    bloom(c, 423, 59, 165, 122, C.paper, .46, 6);
    bloom(c, 376, 172, 152, 66, C.selfish, .13, 71);
    bloom(c, 122, 108, 109, 101, C.membrane, .1, 11);
    grain(c, new Path2D("M0 0H500V230H0Z"), .43);
    mitochondrion(c, 98, 218, 117, { angle: -.11, alpha: .72 });
    mitochondrion(c, 388, 206, 89, { angle: .04, alpha: .72 });
  }));
}

// The fork accepts insulin. Sugar takes a different route, through a door
// which starts out in the wall of an intracellular vesicle.
function receptor(c: Pen, t: number, bound: number) {
  line(c, "M0 307v34", C.ink, 16);
  line(c, "M0 307v34", C.machine, 13);
  machine(c, 0, wall - 18, 64, { t, open: 1 - .83 * bound });
  machine(c, 0, wall + 14, 37, { t, shape: "double" });
}

// Trace a call down the receptor. Even the louder call barely carries
// into the cell. Its last ripple dies out above the waiting vesicles.
function response(c: Pen, t: number, p: Plan) {
  for (const at of [p.loud, p.same, p.louder, p.calling]) {
    const u = t - at;
    if (u < 0 || u > 1.55) continue;
    const reach = 47 * ease(u, .38, 1.15);
    faded(c, during(u, 0, 1.4, .48), () => {
      line(c, `M0 291V${291 + 53 * ease(u, 0, .57)}`, C.paper, 5.6);
      line(c, `M0 291V${291 + 53 * ease(u, 0, .57)}`, blue, 3.7);
    });
    faded(c, during(u, .42, 1.52, .35), () => {
      for (const r of [reach, reach - 14]) {
        if (r < 0) continue;
        line(c, `M${-r} 353q${r} ${r} ${2 * r} 0`, blue, 2.9);
      }
    });
  }
}

function transporter(c: Pen, x: number, y: number, rise: number) {
  c.save();
  c.translate(x, y + 27);
  c.rotate((1 - rise) * .22 * sin(x * .34));
  c.translate(0, -27);
  const merge = ease(rise, .6, .4);
  faded(c, 1 - merge, () => {
    c.scale(1 + .2 * merge, 1 - merge * .8);
    dot(c, 0, 27, 29, wash(C.water, .9));
    bubble(c, 0, 27, 60);
  });
  faded(c, ease(rise, .86, .14), () => {
    c.drawImage(cached("passage", () => plate(36, 60, g => {
      bloom(g, 18, 28, 20, 25, C.water, 1, 5);
      bloom(g, 17, 22, 18, 21, C.water, .86, 15);
      bloom(g, 24, 40, 13, 18, C.membrane, .13, 18);
      grain(g, new Path2D("M0 0H36V60H0Z"), .17);
    })), -18, -30, 36, 60);
  });
  c.rotate(Math.PI / 2);
  door(c, 0, 0, 52, .05 + rise);
  c.restore();
}

function muscle(c: Pen, t: number, p: Plan, left: boolean, healthy = false) {
  const positions = healthy ? healthySites : sites;
  const above = (x: number) => {
    if (healthy) return ease(t, p.same, .82);
    if (left || Math.abs(x) !== 114) return 0;
    const up = ease(t, p.few + (x > 0 ? .34 : 0), 1);
    return up;
  };
  const gaps: [number, number][] = [[-4, 4]];
  for (const x of positions) {
    const w = 27 * ease(above(x), .81, .19);
    if (w) gaps.push([x - w, x + w]);
  }
  c.drawImage(fibre(), -250, wall - 4, 500, 230);
  membrane(c, { x0: -250, x1: 250, y: wall, thick: 33, t, gaps });
  receptor(c, t, left ? 0 : ease(t, p.enough + 1.38, .5));
  for (const x of positions) {
    const up = above(x);
    transporter(c, x, lerp(411 + 9 * sin(x) + 2 * sin(t + x), wall, up), up);
  }
}

// Extra insulin means more copies of the same protein. One stays in the
// fork and the others drift past, never through the sugar doors.
function calls(c: Pen, t: number, p: Plan, summary: boolean) {
  const u = ease(t, p.enough, 1.76);
  const insulin = (x: number, y: number, size: number) =>
    machine(c, x, y, size, { t, shape: "double", ink: C.membrane });
  faded(c, ease(t, p.enough, .42), () => {
    insulin(lerp(65, 0, u), lerp(139, wall - 44, u), 36);
    if (summary) return;
    insulin(-214, 108, 34);
    say(c, tr("胰岛素", "Insulin"), -189, 108, { size: 23, weight: 650, color: blue, align: "left" });
  });

  // The middle of the islet releases a second copy just after the one
  // we follow. Keep the outer streams clear of the moving sugar.
  const streams = [[-52, 93, p.enough], [-4, 103, p.more], [41, 133, p.enough + .9], [87, 137, p.more]];
  for (const [j, [x0, y0, start]] of streams.entries()) {
    for (let i = 0; i < (summary ? 1 : 3); i++) {
      const k = (t - start - j * .1) / 4.35 - i / 3;
      if (k < 0) continue;
      const f = k % 1;
      const x = lerp(x0, (j - 1.5) * 45, f) + 7 * sin(t * 1.1 + 7 * j + 4 * f);
      const y = lerp(y0, j === 0 || j === 3 ? 276 : 236, f) + 4 * sin(t + 9 * j);
      const amount = i < 2 ? 1 : ease(t, p.louder, .85) - ease(t, p.behind, 1.6);
      faded(c, amount * during(f, 0, 1, .13), () => insulin(x, y, 28 + 2 * cos(j + i)));
    }
  }
  response(c, t, p);
}

// A ring waits at each door until the vesicle meets the surface. Its
// successor takes its place as the first one moves into the muscle.
function uptake(c: Pen, t: number, p: Plan, x: number) {
  const start = p.few + (x < 0 ? .92 : 1.26), interval = 2.32;
  const k = Math.max(0, (t - start) / interval);
  const i = Math.floor(k);
  for (const step of [i, i + 1]) {
    const u = k - step;
    const travel = clamp(u / .73), arrive = ease(u, -.68, .68);
    const y = lerp(200, 257, arrive) + 178 * travel;
    const dx = 6 * sin(t + x) * (1 - during(y, 270, 365, 25));
    glucose(c, x + dx, y, 26 - 5 * during(y, 270, 378, 28), {
      t: t + step, alpha: ease(u, -.67, .23) * (1 - ease(u, .54, .19)),
    });
  }
}

function sugar(c: Pen, t: number, p: Plan, left: boolean) {
  const rings = [
    [-210,187], [-162,223], [-207,277], [160,179], [210,223], [164,271],
    [-104,162], [-158,278], [129,156], [163,224], [-163,165], [213,278], [211,151], [-211,230],
  ];
  if (left) rings.push([-14,204], [58,242], [-62,261], [27,166], [-109,221]);
  rings.forEach(([x, y], i) => {
    const alpha = left || i < 6 ? 1 : ease(t, p.high + .11 * (i - 6), .66);
    glucose(c, x + 7 * sin(t * .77 + i * 9), y + 7 * cos(t + i * 6.9), 28 + 2 * sin(i), { t: t + i, alpha });
  });
  for (const x of [-114, 114]) {
    if (left) glucose(c, x + 5 * sin(t + x), 274 + 3 * cos(t), 27, { t });
    else uptake(c, t, p, x);
  }
}

function study(c: Pen, t: number, p: Plan, left: boolean) {
  const detail = left ? 0 : ease(t, p.loud, 1.8);
  const move = left ? 0 : ease(t, p.enough, 1.75);
  const scale = lerp(1.53, .944, move);
  c.save();
  c.translate(404 - 89 * detail, 201 - 133 * move);
  c.scale(scale, scale);
  c.save();
  c.translate(0, 27 * move);
  c.scale(1 - .34 * move, 1 - .34 * move);
  faded(c, left ? 1 : ease(t, p.two + .26, .55), () => islet(c, t, p, left));
  c.restore();
  if (!left) {
    faded(c, ease(move, .68, .32), () => {
      muscle(c, t, p, false);
      calls(c, t, p, false);
      sugar(c, t, p, false);
    });
  }
  c.restore();
  say(c, left ? tr("一型", "Type 1") : tr("二型", "Type 2"), 58, 63,
    { size: 42, weight: 700, align: "left", alpha: left ? ease(t, p.one) : 1 });
  if (left) {
    say(c, tr("放胰岛素的细胞", "Insulin-making cells"), 58, 121, {
      size: 23, weight: 650, align: "left", alpha: during(t, p.cells, p.lost + .2),
    });
    say(c, tr("免疫细胞", "Immune cell"), 194, 450,
      { size: 24, weight: 600, alpha: during(t, p.attack + .72, p.lost + .3) });
    return;
  }
  say(c, tr("肌肉细胞", "Muscle cell"), 315, 421,
    { size: 24, weight: 640, alpha: ease(t, p.muscle) });
  faded(c, detail, () => {
    say(c, tr("健康的肌肉", "Healthy muscle"), 772, 237, { size: 24, weight: 650 });
    c.translate(772, 355);
    c.scale(.59, .59); c.translate(0, -wall);
    muscle(c, t, p, false, true);
    machine(c, 0, wall - 44, 36, { t, shape: "double", ink: C.membrane });
    for (const x of healthySites) {
      const u = (Math.max(0, t - p.same - .73) * .55 + .11 * sin(x)) % 1;
      glucose(c, x, wall - 68 + 209 * u, 31, { t, alpha: 1 - ease(u, .68, .29) });
    }
  });
}

function comparison(c: Pen, t: number, p: Plan) {
  for (const left of [true, false]) {
    const x = left ? 245 : 715;
    c.save();
    c.translate(x, 0);
    c.scale(.89, .89);
    c.translate(0, 105);
    c.save();
    c.scale(.82, .82);
    islet(c, t, p, left);
    c.restore();
    muscle(c, t, p, left);
    if (!left) calls(c, t, p, true);
    c.restore();
    say(c, left ? tr("一型", "Type 1") : tr("二型", "Type 2"), x - 125, 75,
      { size: 39, weight: 700 });
  }
}

// A long-term trend. Keep the gold line and green normal band of the
// meal model, but give this qualitative comparison no numerical scale.
function trend(c: Pen, t: number, p: Plan) {
  c.save(); c.translate(148, -46); c.scale(1.29, 1.22);
  c.drawImage(cached("normal", () => plate(373, 81, g => {
    const band = new Path2D("M0 0H373V81H0Z");
    fill(g, band, mix(C.ok, C.paper, .83));
    bloom(g, 136, 18, 175, 57, C.ok, .14, 18);
    bloom(g, 284, 78, 106, 59, C.ok, .12, 55);
    grain(g, band, .34);
  })), 64, 294, 373, 81);
  line(c, "M64 140V397H438l-12-7M438 397l-12 7", C.inkSoft, 2);
  say(c, tr("几年", "Years"), 436, 425, { size: 21, align: "right" });
  glucose(c, 78, 85, 40);
  say(c, tr("二型的血糖", "Blood sugar in type 2"), 114, 85, { size: 30, weight: 680, align: "left", color: umber });
  say(c, tr("正常", "Normal"), 79, 354, { size: 22, weight: 650, align: "left", color: green, halo: false, alpha: ease(t, p.normal) });
  const flat = clamp((t - p.level - .35) / (p.behind - p.level - .35));
  const lift = clamp((t - p.behind) / (p.first - p.behind));
  const path = new Path2D();
  const end = 174 * flat + 188 * lift;
  const y = (x: number) => {
    const k = clamp((x - 174) / 188);
    return 321 + 3 * sin(x / 19) - 157 * k * k * (2 - k);
  };
  for (let x = 0; x < end; x++) path.lineTo(64 + x, y(x));
  path.lineTo(64 + end, y(end));
  line(c, path, umber, 6.2);
  line(c, path, C.energy, 3.5);
  dot(c, 64 + end, y(end), 7, umber);
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const graph = ease(t, p.level, .76);
  const both = ease(t, p.first, .78);
  c.lineCap = c.lineJoin = "round";
  c.drawImage(ground(), 0, 0, W, H);
  // Clear the destroyed islet before the second case introduces healthy cells.
  faded(c, 1 - ease(t, p.two - .5, .5), () => study(c, t, p, true));
  faded(c, ease(t, p.two, .54) * (1 - graph), () => study(c, t, p, false));
  faded(c, graph * (1 - both), () => trend(c, t, p));
  faded(c, both, () => comparison(c, t, p));
}
