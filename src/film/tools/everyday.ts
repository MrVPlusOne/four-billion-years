// The same medicine, first at its target and then in the wrong company.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, bacterium, nucleus } from "../cells";
import { blue, edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { ribosome } from "../molecules";
import { ribbon } from "../molecules-art";
import { bacterialTarget, specimen } from "../symbiosis/deaf-machine";
import { drawer } from "./everyday-art";
import { capsid, soap } from "./everyday-soap";

const { sin, cos, PI } = Math;
const red = mix(C.selfish, C.proton, .28), rim = edge(red);
const name = { size: 30, weight: 650 };

function plan(m: Moments) {
  const d = (zh: string, en: string) => m("coldpills", zh, en);
  const miss = d("药找不到靶子", "So the drug");
  const gut = Math.max(d("反倒", "Instead"), miss + 2.15);
  const gone = d("杀掉一批", "it kills off");
  const remain = d("剩下来的", "the ones that are left");
  return {
    start: m("coldpills"), pill: d("抗生素", "antibiotics left"),
    ask: d("吃了", "Will they"), no: d("不能", "No."),
    cold: d("是病毒闹的", "caused by a virus"),
    action: d("抗生素对付的", "Antibiotics go after"),
    germ: d("是细菌自己的", "machines that belong"), example: d("比方说", "such as"),
    ribosome: d("细菌的核糖体", "their ribosomes"),
    back: d("病毒，自己", "A virus has no"), lack: d("自己一个", "no ribosomes"),
    make: d("造蛋白质", "It uses"), human: d("用的是你的", "yours."),
    miss, gut,
    // English says "kills off" before naming the gut. Give both languages
    // a look at the original neighbours before any of them disappear.
    gone: Math.max(gone, gut + 1.8), remain,
    last: d("那些不怕药的", "ones it couldn't kill"), end: m("milk"),
  };
}
type Plan = ReturnType<typeof plan>;

// Composite a whole scene at a time. This keeps a fading opaque shell
// from exposing the outlines of the cell behind it.
function dissolve(c: Pen, k: number, paint: (p: Pen) => void) {
  if (!k) return;
  if (k === 1) return paint(c);
  const image = cached("dissolve", () => plate(960, 540, () => {}));
  const p = image.getContext("2d")!;
  p.save(); paint(p); p.restore();
  faded(c, k, () => c.drawImage(image, 0, 0, 960, 540));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const open = ease(t, p.start, .53), no = ease(t, p.no, .66);
  if (open < 1) soap(c, t, m);
  if (no < 1) dissolve(c, open, q => drawer(q, t, p.start, p.pill, p.ask));
  const target = ease(t, Math.max(p.action, p.cold + 1.87), .5), back = ease(t, p.back + .16, .62);
  if (target < 1) dissolve(c, no, q => nose(q, t, p, false));
  if (back < 1) dissolve(c, target, q => bacteria(q, t, p));
  const gut = ease(t, p.gut, .62);
  if (gut < 1) dissolve(c, back, q => nose(q, t, p, true));
  dissolve(c, gut, q => meadow(q, t, p));
}

function bacteria(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const transfer = ease(t, p.germ - .14, .96);
  const show = ease(t, p.germ + .1, .73);
  const grip = ease(t, p.example, .74), zoom = ease(t, p.germ + .39, .7);
  const run = 3 * ease(t, p.germ, p.example - p.germ + .45);
  faded(c, show, () => {
    bacterialTarget(c, t, run, 0, 0);
    bindingSite(c, true, zoom, grip);
    say(c, tr("细菌的核糖体", "Bacterial ribosome"), 658, 47, { ...name, alpha: ease(t, p.ribosome, .42) });
  });
  const x = lerp(480, 701, transfer) - 70 * sin(PI * transfer);
  const y = lerp(200, 382, transfer) + 24 * sin(PI * transfer) + 3 * sin(t);
  // Follow one plug continuously from the wide shot into the lens.
  const scale = lerp(4.9, 1.74, transfer);
  littleDrug(c, lerp(x, 658, zoom), lerp(y, 269 + 1.97 * (17 - 51 * grip), zoom), lerp(scale, 1.97 * 1.74, zoom));
  say(c, tr("抗生素", "Antibiotic"), 480, 95, { ...name, color: rim, alpha: 1 - ease(transfer, 0, .54) });
}

// A cut through the shell reveals only the message. Part the shell and
// release the message before it threads through the host's machine.
function uncoat(c: Pen, x: number, y: number, age: number, cut: number, open: number, thread: number) {
  c.save(); c.translate(x, y);
  for (const side of [-1, 1]) {
    faded(c, 1 - thread, () => {
      c.translate(-41 * open, side * 48 * open);
      c.rotate(.28 + side * open * .52);
      c.beginPath(); c.rect(-120, 0, 240, side * 120); c.clip();
      capsid(c, 0, 0, 116, .12 * sin(age) - .28, true);
      faded(c, cut, () => {
        const inside = oval(0, 0, 85);
        fill(c, inside, C.water); line(c, inside, edge(C.machine), 2.8);
      });
    });
  }
  faded(c, cut, () => {
    const r = 1 + .55 * open;
    c.scale(r, r);
    const message = new Path2D("M-41-38C-5-63 66-46 52-25C39-6-66-39-58-5C-52 22 53-14 43 11C36 31-42 9-38 34Q-32 59 54 38");
    if (thread > 0) {
      // Pay out the end of the same folded slip to the edge of the
      // ribosome drawing. No seam where it used to lie in the shell.
      const ex = (445 - x) / r, ey = (329 - y) / r;
      message.quadraticCurveTo(54 + 32 * thread, 38 + 15 * thread,
        lerp(54, ex, thread), lerp(38, ey, thread));
    }
    ribbon(c, message, 12, true);
  });
  c.restore();
}

// Match the framing of the previous machine. The pocket on the lower
// subunit is shallower here. The chain keeps lengthening past the miss.
function nose(c: Pen, t: number, p: Plan, close: boolean) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const age = t - p.no;
  const release = close ? ease(t, p.make, .75) : 0;
  const show = close ? ease(t, p.make + .26, .73) : 0;
  // Beating cilia along the free edge of a nasal cell. Hide the roots
  // behind its membrane, so they move with the contour.
  const fringe = new Path2D();
  for (let i = 0; i < 51; i++) {
    const x = i * 10, y = 173 - x * .48;
    const sway = sin(age * 2.6 + i * .29);
    fringe.moveTo(x, y + 53);
    fringe.bezierCurveTo(x - 21, y, x - 42 + 15 * sway, y - 12, x - 33 + sway * 23, y - 66 - 5 * sin(i));
  }
  line(c, fringe, blue, 4.4);
  line(c, fringe, pale(C.membrane, .56), 2.3);
  animalCell(c, 480, 547, 1320, { t: age, cut: 0 });
  nucleus(c, -3, 531, 293, { t: age, alpha: .69 });
  for (const [x, y, size] of [[120, 223, 58], [753, 117, 47], [875, 474, 62], [329, 517, 49]]) {
    ribosome(c, x + 6 * sin(t + y), y + 6 * sin(.7 * t + x), size,
      { t: age + y, seq: "", alpha: .46 * (1 - show) });
  }
  const virus = close ? 1 : ease(t, p.cold, .53);
  const x = (close ? 251 : 457) + sin(t * .77) * 7, y = 251 + 6 * cos(t);
  const cut = close ? ease(t, p.lack, .78) : 0;
  faded(c, virus, () => {
    for (const [u, v, r] of [[792, 211, 65], [650, 402, 75], [187, 406, 39]]) {
      faded(c, (1 - show) * .55, () => capsid(c, u + 9 * sin(age + u), v + 6 * sin(t + v), r, .2 * age, true));
    }
    if (close) uncoat(c, x, y, age, cut, release, show);
    else capsid(c, x, y, 151, .12 * sin(age), true);
    say(c, tr("感冒病毒", "Cold virus"), x, close ? 98 : 449, { ...name, alpha: 1 - release });
  });
  if (!close) return;
  faded(c, show, () => {
    const advance = 5.86 * clamp((t - p.make) / (p.gut - p.make));
    specimen(c, t, 0, 0, 0, 0, advance, false, 1);
    say(c, tr("你的核糖体", "Your ribosome"), 658, 54, { ...name, alpha: during(t, p.human, p.gut + .14, .42) });
    const touch = ease(t, p.human, Math.max(.54, p.miss - p.human));
    bindingSite(c, false, ease(t, p.make + .22, .67), touch, ease(t, p.miss + .47, .78));
  });
}

// Same plug, same viewpoint. Only the bacterial subunit has a deep
// enough notch for the two teeth to seat against its centre.
function bindingSite(c: Pen, fits: boolean, focus: number, approach: number, withdraw = 0) {
  if (!focus) return;
  c.save();
  c.translate(658, 367 - 98 * focus);
  const radius = 57 + 132 * focus;
  const lens = oval(0, 0, radius);
  fill(c, lens, C.card);
  line(c, lens, blue, 3);
  line(c, oval(0, 0, radius + 5), wash(blue, .46), 1.4);
  c.clip(lens);
  c.scale(1 + .97 * focus, 1 + .97 * focus);
  c.translate(0, -39 * focus);
  const seat = fits ? "V-15H6V5H-8V-15H-31V26" : "V30H6V19H-8V30H-31V26";
  const notch = new Path2D(`M-79 -16Q-82 -38 -47 -33Q-8 -39 35 -34Q96 -39 73 8Q57 42 31 26${seat}Q-65 40 -79 -16Z`);
  fill(c, notch, mix(C.machine, C.membrane, .13));
  c.save(); c.clip(notch);
  bloom(c, -47, -26, 64, 28, C.paper, .36, 21);
  bloom(c, 37, 12, 48, 27, C.ink, .36, 24);
  grain(c, notch, .47);
  c.restore();
  line(c, notch, edge(C.machine), 2);
  line(c, `M41 21V${fits ? -22 : 12}H-40V22`, wash(C.paper, .65), 3);
  line(c, "M31 26" + seat, mix(C.energy, C.paper, .51), 3.2);
  // At the shallow pocket the tips stop short, then drop out of view.
  if (!fits) littleDrug(c, 0, 57 + 105 * (1 - approach + withdraw), 1.74);
  c.restore();
  const label = ease(focus, .69, .31) * (fits ? 1 : ease(approach - withdraw, .8, .2));
  faded(c, label, () => {
    const end = fits ? 258 + 100 * (1 - approach) : 360;
    const leader = `M478 429H534L${fits ? 577 : 600} ${end}H607`;
    line(c, leader, C.card, 6);
    line(c, leader, rim, 2);
    say(c, tr("抗生素", "Antibiotic"), 467, 429, { ...name, align: "right", color: rim });
  });
}

// Match the silhouette in symbiosis/deaf-machine so we can follow the
// same two teeth on the way to (and away from) the binding site.
const dose = () => cached("antibiotic", () => plate(280, 305, c => {
  c.scale(5, 5); c.translate(28, 15);
  const d = "M-16 11V-3Q-16-9-11-9H-6V1H4V-11H10Q16-11 16-5V11L25 16L24 31L10 38L1 34L-11 42L-25 35L-26 20Z";
  fill(c, d, red);
  c.save(); c.clip(new Path2D(d));
  bloom(c, -13, 1, 18, 31, C.paper, .47, 32);
  bloom(c, 20, 39, 23, 21, rim, .54, 62);
  c.restore();
  grain(c, new Path2D(d), .54);
  line(c, "M-16 16L-7 20L-5 30M5 31L10 34L20 28M-20 32L-12 36", wash(C.paper, .65), .94);
  line(c, d, rim, 1.63);
  line(c, "M-16 11L-3 17L1 34M-3 17L8 8L16 11M8 8V1", rim, 1.06);
}));

function littleDrug(c: Pen, x: number, y: number, s: number) {
  c.drawImage(dose(), x - 28 * s, y - 15 * s, 56 * s, 61 * s);
}

const mucosa = () => cached("gut", () => plate(960, 540, c => {
  c.drawImage(ground(), 0, 0, 960, 540);
  const rand = brushRandom(321);
  bloom(c, 630, 299, 659, 204, C.energy, .11, 73);
  bloom(c, 144, 391, 271, 222, C.ok, .15, 82);
  for (let i = 0; i < 450; i++) dot(c, rand() * 960, rand() * 492 + 67, rand() ** 3 * 2.6, wash(C.ink, .22));
  for (let i = -1; i < 9; i++) {
    const x = i * 126 + 42, y = 595 - 24 * cos(x / 88);
    animalCell(c, x, y, 285, { t: i, shape: "gut", angle: .06 * sin(x / 88), alpha: .67 });
  }
}));

// Keep every survivor in its original place as the green rods disappear.
// Each grows a second DNA loop, pinches, and parts in the newly open space.
const survivors = [[190, 182, -.46], [491, 304, .19], [768, 195, .65]];
const neighbours = [
  [9, 177, 136, 1.14], [97, 84, 149, -.42], [256, 78, 101, .18],
  [362, 168, 167, 1.05], [509, 129, 114, -.34], [640, 169, 146, -1.15],
  [784, 71, 109, .27], [934, 130, 193, -.76], [920, 254, 114, .25],
  [78, 308, 161, -.85], [211, 354, 174, .38], [302, 283, 124, -.57],
  [422, 386, 117, .12], [562, 389, 112, -.35], [650, 307, 157, -1.02],
  [794, 365, 127, .7], [943, 392, 168, -.54], [506, 220, 121, .14],
];

function meadow(c: Pen, t: number, p: Plan) {
  c.drawImage(mucosa(), 0, 0, 960, 540);
  const age = t - p.gut;
  neighbours.forEach(([x, y, size, angle], i) => {
    const delay = .23 * (1 + sin(7.54 * i));
    const down = ease(t, p.gone - .86 + delay, .81);
    const k = ease(t, p.gone + delay, .9);
    const v = y + 5 * sin(age + i);
    faded(c, 1 - k, () => {
      bacterium(c, x, v, size, { t: age + i, angle, cut: .58, awake: 1 - k, bend: .35 * sin(i) });
      faded(c, down, () => {
        c.translate(x + 17 * (1 - down), v - 102 * (1 - down));
        c.rotate(angle);
        littleDrug(c, size * .25, -9, .51);
      });
    });
  });
  survivors.forEach(([x, y, angle], i) => {
    const begin = p.remain + .18 * i, finish = p.end - 1.54;
    const k = clamp((t - begin) / Math.max(1.28, finish - begin));
    const size = lerp(153, 200, ease(k, 0, .78));
    // A little of the same dose reaches the survivors, too.
    const off = ease(t, p.gone + .12 * i, .83);
    const down = ease(t, p.gone - .68 + .12 * i, .69);
    faded(c, down * (1 - off), () => {
      c.translate(x - 41 + 23 * off, y - 37 - 58 * (1 - down) - 25 * off);
      c.rotate(PI + off);
      littleDrug(c, 0, 0, .58);
    });
    bacterium(c, x, y + 5 * cos(age + i), size, {
      colour: mix(C.energy, C.proton, .67), t: age + x, width: 88, cut: .74, angle, pinch: ease(k, .04, .96),
    });
  });
  say(c, tr("肠道里的细菌", "Gut bacteria"), 482, 43, {
    ...name, alpha: during(t, p.gut + .42, p.remain, .5), color: blue,
  });
  say(c, tr("耐药的细菌", "Resistant bacteria"), 482, 43, {
    ...name, alpha: ease(t, p.last, .46), color: edge(C.proton),
  });
}
