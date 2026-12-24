import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, ground, lerp, mix, wash } from "../kit";
import { titleCard } from "../replicators/origin";
import { paint as prion } from "./prion";
import { model } from "./relatives-fold";
import { paint as sickle } from "./sickle";
import { bend } from "./scissors-art";

const { PI, cos, sin } = Math;
const jade = mix(C.ok, C.membrane, .58), honey = mix(C.proton, C.energy, .76);

// Cut to the very drawings that return later in the film. Sample the time
// between two phrases there, stretching it to the length of this glimpse.
export function promise(c: Pen, t: number, m: Moments) {
  const thread = m("promise", "就写在", "is written");
  const turn = m("promise", "该在哪里拐弯", "where to bend");
  const blood = m("promise", "血管", "blood vessels");
  const illness = m("promise", "一种没有基因的病", "how a disease");
  const ai = m("promise", "人工智能", "an artificial intelligence");
  const title = m("title");
  if (t < blood) {
    c.drawImage(ground("water"), 0, 0, W, H);
    const near = ease(t, thread + .32, Math.max(1.95, turn - thread - .46));
    bend(c, t, near, ease(t, turn, 1.45));
  } else if (t < illness) {
    const a = m("fibre", "镰刀卡在", "Sickles jam"), b = m("fibre", "疼得厉害", "and it hurts");
    sickle(c, lerp(a, b, (t - blood) / (illness - blood)), m);
  } else if (t < ai) {
    const a = m("prion", "叠了上去", "and joins the stack"), b = m("prion", "中间一断", "Then it snaps");
    prion(c, lerp(a, b, (t - illness) / (ai - illness)), m);
  } else {
    // Only the rotating specimen. The explanation and the name come much later.
    const push = ease(t, ai + .48, title - ai);
    camera(c, 480, 270 - 26 * push, 1 + .18 * push, () => {
      c.drawImage(display(), 0, 0, W, H);
      c.translate(480, 224);
      c.scale(.87, .87);
      c.translate(-480, -267);
      const later = title + 1;
      model(c, t, { clear: ai - 1.3, name: later, clues: later, learn: later, close: later, today: later });
    });
  }
}

const display = () => cached("origami-display", () => plate(W, H, c => {
  c.drawImage(ground("water"), 0, 0, W, H);
  bloom(c, 826, 53, 330, 497, C.machine, .34, 75);
  bloom(c, 47, 173, 361, 418, C.membrane, .26, 59);
  const desk = "M0 465H960V540H0Z";
  fill(c, desk, mix(C.machine, C.paper, .58));
  line(c, desk, C.inkSoft);
  const stand = "M422 425H538L545 497L647 505V513H313V505L415 497Z";
  fill(c, stand, C.machine);
  line(c, stand, C.ink, 2);
  line(c, "M315 505H645", C.paper, 1.5);
  const rim = new Path2D(), lcd = new Path2D();
  rim.roundRect(107, 12, 746, 440, 14);
  lcd.roundRect(123, 28, 714, 394, 3);
  fill(c, rim, mix(C.ink, C.machine, .26));
  line(c, rim, C.ink, 3);
  line(c, "M124 17H839", wash(C.paper, .59), 1.5);
  dot(c, 480, 437, 3, C.paper);
  fill(c, lcd, C.water);
  c.clip(lcd);
  bloom(c, 275, 84, 411, 221, C.paper, .9, 95);
  const grid = new Path2D();
  for (let x = 128; x < 845; x += 32) grid.addPath(new Path2D(`M${x} 26V428`));
  for (let y = 32; y < 425; y += 32) grid.addPath(new Path2D(`M119 ${y}H840`));
  line(c, grid, wash(C.membrane, .16), .9);
  grain(c, lcd, .11);
}));

const depths = () => cached("origami-indigo", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  c.fillStyle = wash(mix(C.ink, C.membrane, .19), .6);
  c.fillRect(0, 0, W, H);
  const rand = brushRandom(53);
  for (let j = 0; j < 36; j++) {
    const x = rand() * W, y = rand() * H;
    bloom(c, x, y, 110 + 230 * rand(), 80 + 145 * rand(), y < 270 ? (j % 3 ? jade : C.reporterA) : C.ink, .13, j + 1);
  }
  bloom(c, 395, -58, 237, 156, C.reporterA, .26, 93);
  bloom(c, 439, -30, 146, 102, C.water, .21, 28);
  for (let j = 0; j < 100; j++) {
    const x = 400 + 240 * (rand() - .5);
    fill(c, `M${x} -5l${rand()*85} 0L${x + (x-410)*3} 365Z`, wash(C.water, .016));
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .18);
}));

// Each section is printed flat, then set in perspective between two successive
// folds of the paper. Pigment gathers along the creases and the long edge.
function paper(light: boolean, which: number) {
  return cached(`origami-${light}-${which}`, () => plate(100, 80, c => {
    const rand = brushRandom(1939 + which * 571);
    const rect = new Path2D("M0 0H100V80H0Z");
    const ink = light ? honey : jade, edge = mix(ink, C.ink, light ? .4 : .65);
    fill(c, rect, mix(ink, C.paper, light ? .7 : .28));
    for (let i = 0; i < 11; i++) {
      bloom(c, 100*rand(), 80*rand(), 45, 36, i % 3 ? ink : C.paper, .23, 73+i);
    }
    bloom(c, 90, 81, 81, 37, edge, .21, 24);
    for (let i = 0; i < 49; i++) {
      const x = 107 * rand();
      line(c, `M${x} 80l${-5 * rand()} ${-15 * rand()}`, wash(edge, .46), .6);
    }
    line(c, "M0 3H100 M0 77H100", wash(C.paper, .76), 1.1);
    grain(c, rect, .5);
    line(c, rect, wash(edge, .54), 1.7);
  }));
}

type Vertex = [number, number, number];
function bow(c: Pen, t: number) {
  const k = clamp((t - .03) / 3.8);
  const angle = -.085 + .065 * sin(.67 * t);
  const points = Array.from({ length: 37 }, (_, i) => {
    const u = (i - 18) / 8, v = Math.abs(u);
    const a = 2 * PI * u + .23 * t;
    const fold = ease(k, .13 * v, .67);
    const radius = (112 - v * 6) * fold;
    const x = u * lerp(453, 158, fold), y = radius * sin(a) + (1-fold) * 25 * sin(4 * u + t);
    const z = radius * cos(a);
    const w = lerp(.04, 1.34, fold);
    const edge = (side: number): Vertex => [x + side * 43 * sin(w), y + side * 43 * cos(w) * lerp(-1, -cos(a), fold), z + side * 43 * cos(w) * sin(a) * fold];
    return [edge(-1), edge(1)];
  });
  const facets = points.slice(1).map(([q, b], i) => {
    const [p, a] = points[i];
    const depth = (p[2] + q[2] + a[2] + b[2]) / 4;
    return { p, q, a, b, depth, i };
  });
  c.save();
  c.translate(480, 168 + 4 * cos(t));
  c.rotate(angle);
  for (const { p, q, a, b, depth, i } of facets.sort((a, b) => a.depth - b.depth)) {
    const face = new Path2D(`M${p[0]} ${p[1]}L${q[0]} ${q[1]}L${b[0]} ${b[1]}L${a[0]} ${a[1]}Z`);
    const dx = (q[0]+b[0]-p[0]-a[0])/2, dy = (q[1]+b[1]-p[1]-a[1])/2;
    const ux = (b[0]+a[0]-p[0]-q[0])/2, uy = (b[1]+a[1]-p[1]-q[1])/2;
    const light = dx * uy < ux * dy;
    const stock = paper(light, i % 7);
    fill(c, face, light ? honey : jade);
    c.save();
    c.clip(face);
    const mx = (p[0]+a[0]+q[0]+b[0])/4, my = (p[1]+a[1]+q[1]+b[1])/4;
    c.transform(dx/100, dy/100, ux/80, uy/80, mx, my);
    c.drawImage(stock, -60, -41, 120, 82);
    c.restore();
    fill(c, face, wash(C.ink, clamp(.18 - depth/396, 0, .42)));
    line(c, face, wash(C.ink, .71), 1.25);
    line(c, `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, wash(C.ink, .83), 1.66);
    line(c, `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`, wash(C.paper, .73), 1.55);
  }
  c.restore();
}

export function title(c: Pen, t: number, at: number, end: number) {
  c.drawImage(depths(), 0, 0, W, H);
  const rand = brushRandom(124);
  for (let i = 0; i < 123; i++) {
    const x = rand() * W, y = 10 + rand()*505;
    dot(c, x + 9 * sin(.7 * t + i), y + 14 * cos(.5 * t + x), .5 + rand() * 1.6, wash(C.paper, rand() * .36));
  }
  bow(c, t - at);
  titleCard(c, t, at, end, tr("四十亿年 · 第 5 集", "Four Billion Years · Episode 5"), tr("蛋白质的折纸术", "Protein Origami"));
}
