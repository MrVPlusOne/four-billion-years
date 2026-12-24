import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { flame } from "../battery/peanut-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, lerp, mix, say, wash } from "../kit";
import { animal, ox } from "./heat-art";

const umber = mix(C.proton, C.ink, .38);
const weights = [.125, 2, 32, 512]; // Illustrative, not Kleiber's individual observations.
const mass = weights[1] / weights[0], energy = mass ** .75, surface = mass ** (2 / 3);

function plan(m: Moments) {
  const k = (zh: string, en: string) => m("kleiber", zh, en);
  return {
    date: k("一九三二年", "In nineteen thirty-two"), name: k("克莱伯", "Max Kleiber"),
    group: k("从老鼠到牛", "from rats to cattle"), side: k("放在一起看", "put them side by side"),
    first: k("一只动物", "If one animal"),
    heavy: k("十六倍", "sixteen times"), burn: k("一天烧掉的能量", "it burns only"),
    eight: k("只有八倍", "about eight times"), skin: k("要是光看散热的皮", "Going by skin alone"),
    less: k("连八倍都用不到", "you'd expect even less"), why: k("那为什么", "So why"),
    guess: k("有人猜", "Some think"), branch: k("血管一路分叉", "blood vessels branch"),
    reach: k("把东西送到全身", "carry things to every corner"), end: k("到底是不是", "Whether that's really it"),
    debate: k("到今天还在争", "still being argued about"),
  };
}
type Plan = ReturnType<typeof plan>;

function field(c: Pen, t: number, p: Plan) {
  const reveal = ease(t, p.group, Math.max(1.54, p.side - p.group));
  const baseline = 269 + 92 * (1 - reveal);
  c.drawImage(cached("hills", () => plate(960, 240, q => {
    const grass = mix(C.energy, C.ok, .68);
    const hill = new Path2D("M0 63Q154 21 329 83T623 74Q760 10 960 47V147L709 173L273 169L0 153Z");
    q.save(); q.clip(hill);
    bloom(q, 83, 35, 271, 111, C.membrane, .22, 17);
    bloom(q, 753, 65, 323, 80, C.machine, .22, 34);
    grain(q, hill, .48); q.restore();
    for (let i = 0; i < 8; i++) {
      bloom(q, i * 139, 158, 138, 26, grass, .19, 15 + i);
      bloom(q, i * 131, 176, 89, 30, C.energy, .13, 36 + i);
    }
  })), 0, baseline - 166, 960, 240);
  const perKilo = ease(t, Math.max(p.name + 1.64, p.group), .62);
  const date = ease(t, p.date), named = ease(t, p.name);
  say(c, "1932", 480 - 103 * named, 58, { size: 34, weight: 680, alpha: date * (1 - ease(perKilo, 0, .52)) });
  say(c, tr("克莱伯", "Max Kleiber"), 550, 58, { size: 30, weight: 600, color: umber, alpha: named * (1 - ease(perKilo, 0, .52)) });

  for (let i = 0; i < weights.length; i++) {
    const x = [116, 301, 514, 772][i];
    animal(c, t, i, x, baseline, [115, 133, 119, 283][i] * (1 + .085 * (1 - reveal)));
    const size = 105 * Math.sqrt((weights[i] / weights[0]) ** -.25);
    faded(c, ease(reveal, .58 + .06 * i, .24), () => flame(c, t + i * .75, x, 417, size * .71, size));
  }
  say(c, tr("每公斤", "Per kilo"), 480, 58, { size: 38, weight: 680, alpha: ease(perKilo, .47, .53) * (1 - ease(t, p.first - .94, .41)) });
}

function label(weight: number) {
  return weight < 1 ? tr(`${weight * 1000} 克`, `${weight * 1000} g`) : tr(`${weight} 公斤`, `${weight} kg`);
}

const fireX = (i: number) => 461 + i * 39 + (i >= 4 ? 16 : 0);

function prediction(c: Pen, k: number) {
  // A separate line in pencil: surface alone would buy about 6⅓ of
  // the eight flames, with the seventh only partly inked.
  say(c, tr("只看皮肤", "By skin alone"), 156, 440, { size: 27, weight: 630, color: C.inkSoft });
  const outline = new Path2D("M0 0Q-21 -3 -13 -25L-8 -19Q-11 -34 -3 -38L-1 -29Q7 -35 4 -45Q16 -36 10 -18L15 -23Q20 0 0 0Z");
  for (let i = 0; i < energy; i++) {
    c.save(); c.translate(fireX(i), 461);
    line(c, outline, wash(C.inkSoft, .82), 2.2);
    c.save();
    const clip = new Path2D();
    clip.rect(-18, -48, 36 * clamp(k * surface - i), 52);
    c.clip(clip);
    fill(c, outline, wash(C.machine, .62)); line(c, outline, C.ink, 2.4);
    c.restore(); c.restore();
  }
  say(c, "≈ 6.3×", 323, 440, { size: 34, weight: 690, alpha: k });
}

function pair(c: Pen, t: number, p: Plan) {
  const heavy = ease(t, p.heavy, .53), burn = ease(t, p.burn, .54), eight = ease(t, p.eight, .62);
  const skin = ease(t, p.skin, .65), guess = ease(t, p.guess + .18, 1.55);
  const away = 1 - ease(t, p.guess, .47);
  // One comparison all the way to the close-up of the cow.
  const base = 306 + 52 * (1 - burn);
  faded(c, away, () => {
    say(c, tr("整只动物，一天", "Whole animal, per day"), 480, 48, { size: 34, weight: 700 });
    animal(c, t, 2, 202, base, 99);
    const caption = 107;
    say(c, label(weights[2]), 202, caption, { size: 30, weight: 650, alpha: ease(t, p.first) });
    faded(c, heavy, () => {
      line(c, `M268 ${caption}h43M498 ${caption}h40l-9 -6m9 6l-9 6`, C.inkSoft, 1.8);
      say(c, tr("体重 ×16", "Mass ×16"), 404, caption, { size: 32, weight: 690 });
      say(c, label(weights[3]), 611, caption, { size: 30, weight: 650 });
    });
    const y = 393 - 14 * skin;
    faded(c, burn, () => flame(c, t, 202, y, 35, 56));
    for (let i = 0; i < energy; i++) {
      const k = ease(eight, i * .085, .395);
      flame(c, t + .32 * i, fireX(i), y, 35 * k, 56 * k);
    }
    say(c, "≈ 8×", 827, y - 26, { size: 38, color: umber, weight: 745, alpha: eight });
    faded(c, skin, () => prediction(c, ease(t, p.less, .82)));
    faded(c, ease(t, p.why, .58), () => {
      say(c, "?", 886, y - 26, { size: 42, weight: 650 });
      for (const i of [0, 1]) {
        const foot = 211 + 87 * i;
        animal(c, t, i, 796, foot, i ? 32 : 46);
        animal(c, t, i + 1, 874, foot, i ? 41 : 48);
      }
    });
  });
  animal(c, t, 3, 611 - 131 * guess, base + 171 * guess, lerp(250, 706, guess),
    () => faded(c, ease(t, p.branch, .78), () => vessels(c, t, p)));
}

// The aortic arch sends blood toward the head, back and legs. Trace
// progressively finer branches, then let the last strokes fade into paper.
function vessels(c: Pen, t: number, p: Plan) {
  const r = brushRandom(443);
  const washOut = ease(t, p.end, Math.max(1.65, p.debate - p.end + 1));
  c.drawImage(cached("tissue", () => plate(400, 274, q => {
    q.translate(-119, -85);
    fill(q, ox, wash(C.paper, .7));
    bloom(q, 330, 176, 109, 80, C.paper, .88, 78);
    bloom(q, 382, 228, 143, 94, C.paper, .83, 23);
    bloom(q, 261, 226, 51, 78, C.paper, .69, 45);
    bloom(q, 416, 259, 54, 95, C.proton, .23, 76);
    // Leave the face, horns, feet and pasture on the outside of the cut.
    q.globalCompositeOperation = "destination-out";
    bloom(q, 162, 144, 54, 81, C.paper, .52, 91);
    bloom(q, 206, 83, 131, 39, C.paper, .65, 39);
    bloom(q, 382, 383, 210, 66, C.paper, .99, 86);
  })), 119, 85, 400, 274);
  const start = p.branch;
  const span = Math.max(2.8, Math.min(p.end - start, p.reach - start + 2.62));
  const v = (t - start) / span;
  const red = mix(C.selfish, C.ink, .24), pulse = mix(C.selfish, C.paper, .68);
  function vessel(x: number, y: number, cx: number, cy: number, ex: number, ey: number,
    width: number, at: number, duration: number, ink: number) {
    if (v < at) return;
    const path = new Path2D();
    path.moveTo(x, y); path.quadraticCurveTo(cx, cy, ex, ey);
    const length = Math.hypot(cx - x, cy - y) + Math.hypot(ex - cx, ey - cy);
    const w = width * 1.42;
    drawn(c, path, length, (v - at) / duration, wash(red, ink), w);
    if (w < 2.2) return;
    // A pulse runs outward along each branch. The two daughters take it
    // up just as the moving mark arrives at their shared junction.
    const head = (v - at) % .34, tail = head - .033;
    if (tail >= duration) return;
    c.save();
    c.setLineDash([length * (Math.min(head, duration) - Math.max(tail, 0)) / duration, 2 * length]);
    c.lineDashOffset = -length * Math.max(tail, 0) / duration;
    line(c, path, wash(pulse, ink), w * .68);
    c.restore();
  }

  function fork(x: number, y: number, length: number, angle: number, width: number, at: number, depth: number) {
    const bend = (r() - .5) * .68;
    const ex = x + length * Math.cos(angle), ey = y + length * Math.sin(angle);
    const cx = x + length * .54 * Math.cos(angle + bend), cy = y + length * .54 * Math.sin(angle + bend);
    const ink = 1 - washOut * (depth <= 1 ? .86 : .27);
    vessel(x, y, cx, cy, ex, ey, width, at, .098, ink);
    if (depth <= 0) return;
    for (const sign of [-1, 1]) {
      fork(ex, ey, length * (.58 + .11 * r()), angle + sign * (.35 + .33 * r()), width * .73, at + .098, depth - 1);
    }
  }
  // New branches can start only where the arch has already been drawn.
  const arch = [
    [279, 232, 275, 219, .06], [268, 201, 268, 191, .12], [265, 155, 304, 148, .22],
    [324, 146, 345, 148, .29], [382, 151, 394, 155, .37], [408, 160, 417, 166, .41],
    [440, 178, 451, 194, .49],
  ];
  let x = 287, y = 247, at = 0;
  for (const [cx, cy, ex, ey, end] of arch) {
    vessel(x, y, cx, cy, ex, ey, 7, at, end - at, 1 - .31 * washOut);
    x = ex; y = ey; at = end;
  }
  const branches = [
    [1, 45, -3.05, 5, 4], [0, 45, 1.6, 5, 5], [2, 24, -1.72, 3.5, 4],
    [3, 54, 1.52, 4.7, 5], [3, 24, -1.13, 3.2, 4], [4, 18, -1, 3.9, 4],
    [5, 50, 1.72, 4.6, 5], [6, 56, 1.33, 6, 5], [6, 29, -.54, 3.6, 4],
  ];
  for (const [i, length, angle, width, depth] of branches) {
    const [, , x, y, at] = arch[i];
    fork(x, y, length, angle, width, at, depth);
  }
}

export function kleiber(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const pairUp = ease(t, p.first - .75, .91);
  faded(c, 1 - pairUp, () => field(c, t, p));
  faded(c, pairUp, () => pair(c, t, p));
}
