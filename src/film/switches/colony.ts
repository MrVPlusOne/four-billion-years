// What became of the cells in the dish below the mountain? Follow the few
// amber islands among the spindles, then one island down two different paths.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, neuron, nucleus, petriDish, pipette } from "../cells";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { ball, name, tissue } from "./mountain-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("colony", zh, en);
  const drug = at("新的药", "try out a new drug");
  return {
    start: m("colony"), few: at("改了行的那几团", "The ones that did"),
    named: at("诱导多能干细胞", "induced pluripotent stem cells"),
    today: at("今天", "Today"), sample: at("取一点皮肤", "take a little skin"),
    cells: at("就能得到", "get cells like these"), grow: at("再把它们养成", "and grow them"),
    nerve: at("神经", "nerve"), muscle: at("养成会跳", "or into heart muscle"),
    compare: at("有些病", "For some illnesses"), trouble: at("一步步来的", "how the trouble starts"),
    drug, drop: drug + clamp(m("fifty") - 1.85 - drug, .95, 1.18),
  };
}
type Plan = ReturnType<typeof plan>;

const amber = mix(C.energy, C.proton, .27);
const red = mix(C.selfish, C.proton, .38);
const medium = mix(C.water, C.membrane, .19);
const medicine = mix(C.ok, C.reporterA, .46);
const glide = (t: number, a: number, b: number) => .5 - .5 * Math.cos(Math.PI * clamp((t - a) / (b - a)));

function spindle(c: Pen, x: number, y: number, w: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  tissue(c, "skin", 0, 0, w);
  c.restore();
}

// Neighbours run in roughly the same direction, like strands in a piece of silk.
function field() {
  return plate(740, 740, c => {
    const rand = brushRandom(278);
    petriDish(c, 370, 370, 732, { colour: C.membrane, inside: () => {
      for (let row = -47; row <= 47; row++) {
        for (let col = -16; col <= 16; col++) {
          const x = 22 * col + 16 * (rand() - .5) + 8 * (row % 2);
          const y = 7.5 * row + 5 * (rand() - .5);
          const a = x / 63 + y / 72, b = x / 48 - y / 98;
          c.globalAlpha = .49 + .43 * rand();
          spindle(c, 370 + x, 370 + y + 23 * Math.sin(a) + 14 * Math.sin(b),
            24 + 15 * rand(), .23 + .38 * Math.cos(a) + .29 * Math.cos(b) + .48 * (rand() - .5));
        }
      }
    } });
  });
}

// Much smaller cells packed edge to edge, with large, closely spaced nuclei.
function packed() {
  return plate(320, 320, c => {
    const rand = brushRandom(8211);
    c.fillStyle = C.energy;
    c.fillRect(0, 0, 320, 320);
    // Warp the shared corners, so neighbouring cells fit without cutting
    // into one another's nuclei.
    const corners = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]];
    for (let i = 0; i <= 17; i++) {
      for (let j = -1; j <= 15; j++) {
        let x = 0, y = 0;
        const body = new Path2D();
        for (const [dx, dy] of corners) {
          const u = 2 * j + i % 2 + dx, v = 3 * i + dy;
          const a = 11 * u + 4.8 * Math.sin(.34 * v) + 2.25 * Math.cos(19.4 * v + 7 * u);
          const b = 6.4 * v + 4 * Math.cos(.42 * u) + 2.25 * Math.sin(31 * u + 12.1 * v);
          body.lineTo(a, b);
          x += a / 6; y += b / 6;
        }
        body.closePath();
        fill(c, body, mix(amber, C.paper, .08 + .45 * rand()));
        line(c, body, mix(C.ink, amber, .58), .9);
        const core = oval(x, y, 5.8 + rand(), 4.7 + 1.4 * rand(), rand() * 3);
        fill(c, core, mix(C.machine, C.paper, .4 + rand() * .51));
        line(c, core, blue, .92);
        dot(c, x - 2 + rand() * 4, y - 1, 1.5, blue);
      }
    }
    bloom(c, 79, 43, 144, 94, C.paper, .27, 55);
    bloom(c, 245, 246, 155, 92, C.proton, .21, 43);
    grain(c, oval(160, 160, 238), .6);
  });
}

// The margin advances over new cells. The individual cells don't inflate.
function colony(c: Pen, x: number, y: number, radius: number, grown: number, angle = 0) {
  if (grown <= 0) return;
  c.save(); c.translate(x, y); c.rotate(angle);
  c.scale(radius / 146, radius / 146);
  const edge = new Path2D();
  for (let i = 0; i <= 100; i++) {
    const a = i * Math.PI / 50;
    const r = grown * (144 + 7 * Math.sin(3 * a) + 4 * Math.cos(5 * a) + 2 * Math.sin(9 * a));
    edge.lineTo(r * Math.cos(a), r * .91 * Math.sin(a));
  }
  edge.closePath();
  line(c, edge, C.paper, 8);
  line(c, edge, blue, 5);
  fill(c, edge, amber);
  c.clip(edge);
  c.drawImage(cached("packed", packed), -160, -160, 320, 320);
  line(c, edge, C.energy, 5);
  c.restore();
}

function firstDish(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const wide = glide(t, p.start, p.few), close = glide(t, p.few + .47, p.named + .1);
  const z = 2.23 ** (1 - wide + close);
  camera(c, 480, 270 - 22 * close, z, () => {
    c.drawImage(cached("field", field), 110, -100, 740, 740);
    const spots = [[652, 180, 31], [320, 317, 30], [282, 77, 26], [561, 450, 29]];
    spots.forEach(([x, y, r], i) => {
      colony(c, x, y, r, ease(t, p.few + .12 * i, 1.35 + .11 * i), i * 2.4);
    });
    c.fillStyle = wash(C.water, .51 * close);
    c.fillRect(0, -10, 960, 560);
    colony(c, 480, 226, 71, ease(t, p.few, 1.32));
  });
  name(c, tr("诱导多能干细胞", "Induced pluripotent stem cells"), 480, 435, ease(t, p.named, .42), 33);
}

// A section only a few cells deep. The sample comes from the fibrous layer
// beneath the flattened surface cells.
function skin() {
  return plate(372, 302, c => {
    const rand = brushRandom(91);
    const cut = new Path2D("M-6 28Q78 0 177 14T346 13Q355 67 346 145T357 262Q233 298 98 279T-6 286Z");
    fill(c, cut, mix(C.paper, red, .18));
    c.save(); c.clip(cut);
    bloom(c, 269, 130, 235, 99, C.proton, .2, 42);
    bloom(c, 56, 271, 168, 120, red, .24, 3);
    for (let i = 0; i < 195; i++) {
      const x = rand() * 432 - 96, y = 85 + rand() * 218;
      line(c, `M${x} ${y}q41 ${rand() * 66 - 30} 124 ${rand() * 69 - 35}`, wash(i % 3 ? C.paper : red, .35), 1 + rand() * 3);
    }
    for (let j = 0; j < 3; j++) for (let i = -1; i < 6; i++) {
      const x = i * 83 + 41 * (j % 2);
      animalCell(c, x, 22 + 30 * j - 8 * Math.sin(x / 67), 99, { shape: "skin", cut: j * .45 });
    }
    for (const [x, y, a] of [[34, 127, .23], [154, 122, .02], [271, 139, .46], [88, 193, .07],
      [7, 256, .67], [179, 238, .39], [311, 250, -.09]]) spindle(c, x, y, 136, a);
    grain(c, cut, .36);
    c.restore();
    line(c, cut, C.inkSoft, 1.8);
  });
}

function sample(c: Pen, t: number, p: Plan) {
  const take = glide(t, p.sample, p.cells);
  const change = ease(t, p.cells, .86);
  const fork = glide(t, p.grow - .76, p.grow + .53);
  const x = lerp(678, 480, fork), y = lerp(252, 117, fork), d = lerp(408, 204, fork);
  faded(c, 1 - ease(t, p.grow - .38, .57), () => {
    c.drawImage(cached("section", skin), 0, 91, 372, 302);
    name(c, tr("皮肤", "Skin"), 179, 435, ease(t, p.sample, .38));
  });
  petriDish(c, x, y, d, { t, colour: medium });
  const rand = brushRandom(951);
  faded(c, ease(take, .37, .63), () => {
    c.clip(oval(x, y, .457 * d));
    for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) {
      if (!i && !j) continue;
      const u = .32 * j + .09 * (rand() - .5), v = .133 * i + .06 * (rand() - .5);
      spindle(c, x + u * d, y + v * d + Math.sin(t + i), d * (.24 + .1 * rand()), .65 * rand() - .16);
    }
  });
  faded(c, 1 - ease(fork, 0, .18), () => drawn(c, "M360 213Q420 183 469 193l-12 -11 12 11 -15 5", 160, glide(take, .46, .83), blue, 2.8));
  faded(c, 1 - change, () => spindle(c, lerp(257, x, take), lerp(284, y, take) - 87 * Math.sin(Math.PI * take), 147, .15));
  colony(c, x, y, d * .29, change);
}

function nerves(c: Pen, t: number, grow: number) {
  for (const [x, y, size, angle] of [[-54, -52, 52, .15], [52, 46, 51, -3.06]]) {
    c.save();
    c.clip(oval(x, y, size * (.48 + 3.3 * grow)));
    neuron(c, x, y, size, { t, length: size * 3.1, angle });
    c.restore();
  }
}

// Joined rows of cardiac muscle. The fibres turn at the junctions and each
// cell has a central nucleus, unlike the long skeletal muscle on the mountain.
function myocardium(patient: boolean) {
  return plate(330, 212, c => {
    c.translate(165, 106);
    const rand = brushRandom(patient ? 475 : 192);
    const ends = [91, 123, 132, 128, 108];
    const phase = patient ? .51 : -.32;
    const seam = (i: number, x: number) => i * 35 + 8 * Math.sin(.024 * x + i + phase) + 4 * Math.sin(.046 * x - i);
    for (let i = -2; i <= 2; i++) {
      const a = -ends[i + 2], b = ends[2 - i], join = 41 * Math.sin(i * 4.5 + phase);
      const point = (x: number, u: number) => lerp(seam(i - .5, x), seam(i + .5, x), u);
      const shape = new Path2D();
      // Some free ends of the tissue fork.
      for (const s of [1, -1]) {
        const end = s > 0 ? b : a;
        for (let n = 0; n <= 48; n++) {
          const x = lerp(s > 0 ? a : b, end, n / 48);
          shape.lineTo(x, point(x, (1 - s) / 2));
        }
        const y = point(end, .5), reach = s * (7 + 16 * rand());
        shape.quadraticCurveTo(end + reach, y - s * 14, end + reach, y - s * 6);
        if ((i + s) % 2) shape.quadraticCurveTo(end - s * 16, y - s * 4, end + reach * .57, y + s * 11);
        shape.quadraticCurveTo(end + reach * .82, y + s * 16, end, point(end, (1 + s) / 2));
      }
      shape.closePath();
      fill(c, shape, mix(red, C.paper, .37 + .14 * rand()));
      c.save(); c.clip(shape);
      bloom(c, a + 55, point(a, .8), 132, 31, C.selfish, .73, i + 13);
      bloom(c, b - 10, point(b, .1), 108, 27, C.paper, .54, i + 6);
      const disc = new Path2D();
      for (let k = 0; k <= 12; k++) disc.lineTo(join + rand() * 5, point(join, k / 12));
      line(c, disc, wash(C.ink, .74), 3.4);
      for (let x = a - 19; x < b + 16; x += 5.3 + rand()) {
        const y = point(x, 0);
        line(c, `M${x} ${y - 4}q${5 + 3 * Math.sin(x / 37)} 21 1 54`, wash(C.ink, .46), 1.25);
      }
      for (let k = 0; k < 9; k++) {
        const strand = new Path2D();
        for (let n = 0; n <= 36; n++) {
          const x = lerp(a - 25, b + 25, n / 36);
          strand.lineTo(x, point(x, (k + .5) / 9) + .7 * Math.sin(x / 9));
        }
        line(c, strand, wash(C.paper, k % 3 ? .22 : .46), k % 3 ? 1.1 : 1.6);
      }
      grain(c, shape, .57);
      c.restore();
      line(c, shape, mix(red, C.ink, .63), 1.5);
      for (const end of [a, b]) {
        const x = lerp(end, join, .37 + rand() * .22);
        c.save(); c.translate(x, point(x, .5)); c.scale(1.56, 1);
        nucleus(c, 0, 0, 14);
        c.restore();
      }
    }
  });
}

// The lines record the very same contractions as the sheets in the dishes.
// A premature twitch, then a long pause. The two rhythms agree after the drop.
function contraction(t: number, patient: boolean, p: Plan) {
  const beat = (age: number) => glide(age, 0, .15) * (1 - glide(age, .15, .46));
  const u = t - p.drop - .06;
  const rhythm = u - .78 * Math.floor(u / .78);
  if (!patient || t < p.trouble || u >= 0) return beat(rhythm);
  const pair = u - 1.56 * Math.floor(u / 1.56);
  return lerp(beat(rhythm), beat(pair) + .57 * beat(pair - .39), ease(t, p.trouble, .31));
}

function strip(c: Pen, t: number, x: number, patient: boolean, p: Plan) {
  const path = new Path2D();
  for (let i = 0; i <= 290; i++) {
    const u = t - (290 - i) / 144;
    const y = 422 - 31 * contraction(u, patient, p);
    path.lineTo(i + x - 145, y);
    if (i === 290) dot(c, x + 145, y, 4.6, C.ink);
  }
  line(c, path, mix(red, C.ink, .37), 3.1);
}

function dose(c: Pen, t: number, p: Plan) {
  const fall = clamp(1 + (t - p.drop) / .36);
  const inView = ease(t, p.drug, .51) * (1 - ease(t, p.drop - .18, .5));
  const tip = 108 * inView - 16;
  if (inView > 0) pipette(c, 766, tip, 364, { t, angle: .51, colour: medicine, level: .74 - .34 * fall });
  const r = 17 * ease(t, p.drug + .35, .43) * (1 - ease(t, p.drop, .12));
  if (!r) return;
  const y = lerp(tip + 1.5 * r, 213, fall * fall);
  const drop = new Path2D(`M766 ${y - 1.6 * r}C${766 - r * 2.34} ${y + r} ${766 + r * 2.34} ${y + r} 766 ${y - 1.6 * r}Z`);
  fill(c, drop, medicine); line(c, drop, C.paper, 5); line(c, drop, blue, 2);
}

function muscle(c: Pen, t: number, p: Plan, right: boolean, alpha: number) {
  const strength = contraction(t, right, p);
  faded(c, alpha, () => {
    c.rotate(right ? -.37 : -.29);
    c.scale(1 - .21 * strength, 1 + .08 * strength);
    c.drawImage(cached(right ? "patient" : "healthy", () => myocardium(right)), -165, -106, 330, 212);
  });
  const wave = clamp((t - p.drop) / .82);
  if (!right || wave <= 0 || wave >= 1) return;
  const ring = oval(42, 4, wave * 208);
  fill(c, ring, wash(medicine, .29 * (1 - wave)));
  line(c, ring, wash(C.paper, 1 - wave), 5);
  line(c, ring, wash(medicine, 1 - wave), 2.4);
}

function paths(c: Pen, t: number, p: Plan) {
  const compare = ease(t, Math.max(p.compare + .3, p.muscle + 2.43), .83);
  faded(c, 1 - compare, () => sample(c, t, p));
  for (const side of [-1, 1]) {
    const right = side > 0;
    const start = right ? p.muscle : p.grow + .35, land = right ? p.muscle + .63 : p.nerve;
    const arrive = right ? start : p.grow - .27;
    if (t < arrive) continue;
    const u = glide(t, start, land), grow = ease(t, land, right ? .5 : .86);
    const path = `M${480 + side * 106} 101q${side * 55} -20 ${side * 99} 11l${-side * 7} -14 ${side * 7} 14 ${-side * 16} 1`;
    faded(c, 1 - compare, () => drawn(c, path, 164, u, amber, 3.4));
    const x = 480 + side * lerp(261, 244, compare), y = lerp(271, 209, compare), d = lerp(318, 353, compare);
    const inside = () => {
      c.translate(x, y);
      c.scale(d / 353, d / 353);
      if (!right) faded(c, ease(t, land, .37) * (1 - ease(compare, 0, .5)), () => nerves(c, t, grow));
      muscle(c, t, p, right, right ? grow : ease(compare, .5, .5));
    };
    petriDish(c, x, y, d, { t, colour: medium, inside, alpha: ease(t, arrive, .48) });
    faded(c, ease(t, start, .24) * (1 - ease(t, land, .41)), () => {
      const a = 1 - u;
      ball(c, 480 + side * (2 * a * u * 247 + u * u * 261), a * a * 117 + 2 * a * u * 41 + u * u * 271, 23, side * u, t);
    });
    const label = right ? tr("心肌", "Heart muscle") : tr("神经细胞", "Nerve cells");
    say(c, label, x, 455, { size: 26, weight: 650, alpha: ease(t, land, .38) * (1 - ease(compare, 0, .42)) });
    faded(c, ease(compare, .54, .46), () => {
      strip(c, t, x, right, p);
      const from = right ? tr("来自患者", "From a patient") : tr("来自健康人", "From a healthy person");
      say(c, from, x, 454, { size: 25, weight: 640 });
    });
  }
  if (t > p.drug) dose(c, t, p);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), today = ease(t, Math.max(p.today + .21, p.named + 1.96), .65);
  if (today < 1) firstDish(c, t, p);
  faded(c, today, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    paths(c, t, p);
  });
}
