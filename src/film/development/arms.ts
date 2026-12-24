// One arm, one patch of skin, one gap between stripes.
import { tr } from "../../i18n";
import { duration } from "../../sims/angelfish-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { angelfish, outline } from "./arms-angelfish";
import { zebra } from "./arms-zebra";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("arms", zh, en);
  const f = (zh: string, en: string) => m("angelfish", zh, en);
  const s = (zh: string, en: string) => m("newstripe", zh, en);
  return {
    spread: a("靠散开传话", "spreading doesn't"), big: a("一匹斑马", "A zebra is big"),
    yard: a("想象操场", "Imagine a line"), reach: a("每个人", "each with a hand"),
    across: a("队伍能横穿", "The line can cross"), arm: a("可谁的胳膊", "and nobody needs"),
    pattern: a("花纹也是这样", "It's the same"), spot: a("每一处", "Each spot"),
    patch: a("只管得着旁边", "only controls"), all: a("可到处都在", "But it's being drawn"),
    whole: a("就画满了", "the whole body"),
    fish: m("angelfish"), name: f("神仙鱼", "an angelfish"), twice: f("等它长到", "It grows until"),
    stripes: f("只有三道条纹", "just three stripes"),
    answer: m("newstripe"), grow: s("身子一长", "As the body grows"),
    gap: s("两道条纹中间", "a wide gap"), middle: s("空当的正中间", "The middle of that gap"),
    rise: s("就又冒出一道", "so a new stripe"),
    space: s("条纹隔多远", "The spacing"), count: s("有几道", "How many stripes"),
  };
}
type Plan = ReturnType<typeof plan>;

// A gentler acceleration on the two large changes of scale.
function travel(t: number, start: number, stop: number) {
  return .5 - .5 * Math.cos(Math.PI * clamp((t - start) / (stop - start)));
}

// A sunlit school court viewed straight down. The long shadows give a
// side view of the same row. The stripes in the clay are court markings.
function court() {
  return cached("court", () => plate(1140, 820, c => {
    c.translate(570, 410);
    const red = mix(C.selfish, C.paper, .46), green = mix(C.ok, C.paper, .54);
    const r = brushRandom(301);
    c.fillStyle = green; c.fillRect(-570, -410, 1140, 820);
    c.fillStyle = red; c.fillRect(-465, -276, 930, 552);
    const p = new Path2D();
    p.rect(-439, -245, 878, 490); p.moveTo(0, -245); p.lineTo(0, 245);
    p.moveTo(61, 0); p.arc(0, 0, 61, 0, Math.PI * 2);
    for (const side of [-1, 1]) {
      p.rect(side * 439, -80, -side * 170, 160);
      p.moveTo(side * 439, -204);
      p.bezierCurveTo(side * 97, -204, side * 97, 204, side * 439, 204);
    }
    line(c, p, wash(C.paper, .8), 2.4);
    for (let i = 0; i < 60; i++) {
      bloom(c, 974 * (r() - .5), 572 * (r() - .5), 46 + 121 * r(), 29 + 79 * r(),
        [C.ink, C.energy, C.paper][i % 3], .029 + .043 * r(), i + 1);
    }
    for (let i = 0; i < 620; i++) {
      const x = r() * 1050 - 525, y = r() * 616 - 308;
      line(c, `M${x} ${y}l${5 * r()} ${3 * r() - 1.5}`, wash(C.ink, .07 * r()), .96);
    }
    const whole = new Path2D(); whole.rect(-570, -410, 1140, 820);
    grain(c, whole, .31);
  }));
}

const tops = [C.membrane, C.paper, C.ok, C.energy, C.selfish, C.membrane, C.energy, C.paper, C.ok,
  C.selfish, C.paper, C.membrane, C.ok, C.energy, C.selfish];
const step = 59;
const shadow = mix(C.machine, C.ink, .5);

function row(c: Pen, t: number, p: Plan) {
  const wide = travel(t, p.across, p.arm + .16);
  const close = 1 - wide;
  const focus = during(t, p.arm, p.pattern + .24, .64);
  const scale = 3.15 ** close;
  c.save();
  c.translate(480, 247 + 24 * wide); c.scale(scale, scale); c.rotate(-.23);
  c.translate(32 * close, -6);
  c.drawImage(court(), -570, -410, 1140, 820);
  const people = tops.map((shirt, i) => ({
    shirt,
    x: (i - 7) * step,
    y: Math.sin(i * 2.3) * 2 + .8 * Math.cos(t * 1.54 + i * 1.6),
    reach: i === tops.length - 1 ? 0 : ease(t, p.reach + .17 * (1 + Math.sin(i * 4)), 1.04),
  }));
  // Heads and shoulders only, small enough for one whole court to fit.
  const shade = new Path2D();
  for (const { x, y, reach } of people) {
    const u = x - 33, v = y + 64;
    shade.addPath(new Path2D("M-9 -5L1 -25Q2 -33 8 -38L29 -70L37 -65L17 -34L12 -19L33 -59L41 -57L22 -17L14 1Q10 7 3 7L2 10Q7 20 -5 22Q-17 21 -14 10L-10 6Z"),
      new DOMMatrix().translate(u, v));
    shade.moveTo(u, v - 5);
    shade.lineTo(u + 28 * reach, v + 2);
    shade.lineTo(u + step * reach, v - 3);
    shade.lineTo(u + step * reach, v + 5);
    shade.lineTo(u + 27 * reach, v + 9);
    shade.lineTo(u, v + 5);
    shade.closePath();
  }
  fill(c, shade, wash(shadow, .29));
  for (const [i, { x, y, shirt }] of people.entries()) {
    c.save(); c.translate(x, y); c.rotate(-.59);
    const rim = mix(shirt, C.ink, .66);
    for (const side of [-1, 1]) {
      const shoe = `M-3 ${side * 9}q1 ${side * 5} 17 1q5 ${-side * 4} -3 ${-side * 5}h-11Z`;
      fill(c, shoe, C.paper); line(c, shoe, shadow, .82);
    }
    const tee = new Path2D("M-9 -10Q-11 -17 -5 -20Q3 -23 6 -18L8 -14Q11 -5 8 14Q7 22 0 21Q-7 21 -9 13Q-13 1 -9 -10Z");
    fill(c, tee, shirt); line(c, tee, rim, .82);
    c.save();
    c.clip(tee);
    bloom(c, -5, 0, 9, 20, rim, .51, i + 1);
    bloom(c, 6, -10, 8, 11, C.paper, .27, 2);
    c.restore();
    line(c, "M-7 -12Q-13 1 -7 13", wash(rim, .55), 3.6);
    line(c, "M-6 -16Q-2 -13 6 -14M-7 13Q-3 11 4 13", wash(rim, .52), 1.14);
    line(c, "M2 -17L5 -11M-2 18L-4 13", wash(C.paper, .55), 1.3);
    c.save();
    c.translate(2.6, .5 * Math.sin(2 * t + i));
    c.rotate(.18 * Math.sin(t + i * 3));
    const hair = i % 4 ? C.ink : mix(C.ink, C.proton, .31);
    if (i % 3 === 1) dot(c, -9, -2, 4.6, hair);
    dot(c, 2, 0, 8.8, mix(C.proton, C.paper, .47));
    fill(c, "M-9 1C-10 -5 -6 -9 1 -9Q7 -9 9 -5L8 -4L8 3L9 5C3 13 -9 8 -9 1Z", hair);
    if (i % 5 === 2) {
      fill(c, "M4 -7Q19 -10 15 6Q10 10 4 7Z", C.membrane);
      dot(c, 0, 0, 9.1, mix(C.membrane, C.paper, .29));
      line(c, "M4 -7Q10 0 4 7M-9 0H7", wash(C.paper, .62), .81);
    } else {
      line(c, "M-6 -4Q1 -10 6 -4M-3 -3Q2 -7 6 -1M-7 2Q-5 7 0 7", wash(C.paper, .26), .65);
    }
    c.restore(); c.restore();
  }
  // The hand goes over the next sleeve, never underneath it.
  for (let i = people.length - 2; i >= 0; i--) {
    const { x, y, reach, shirt } = people[i];
    // Each person turns a little. The reaching shoulder and the
    // shoulder that takes a hand are now on opposite sides of the head.
    const h = lerp(22, -14 + people[i + 1].y - y, reach);
    const ex = lerp(14, step - 11, reach);
    const elbowX = lerp(11, 38, reach);
    const elbowY = 22 + 12 * Math.sin(Math.PI * reach) - 11 * reach;
    const path = `M9 14L${elbowX - 4} ${elbowY}Q${elbowX} ${elbowY} ${elbowX + 2} ${elbowY - 3}L${ex} ${h + 2}`;
    c.save(); c.translate(x, y);
    const skin = mix(C.proton, C.paper, [.54, .37, .26, .46][i % 4]);
    line(c, path, C.inkSoft, 8.6);
    line(c, path, skin, 6.96);
    line(c, path, wash(C.paper, .21), 2.6);
    c.save(); c.translate(9, 14);
    c.rotate(Math.atan2(elbowY - 14, elbowX - 9));
    c.scale(.53 + .47 * reach, 1);
    const sleeve = "M-5 -4Q-1 -7 14 -5L14 5Q-5 8 -5 3Z";
    fill(c, sleeve, shirt); line(c, sleeve, mix(shirt, C.ink, .71), .85);
    line(c, "M12 -4V4M1 -4L6 -3", wash(C.paper, .58), 1.33);
    c.restore();
    c.translate(ex, h); c.rotate(-.44 - .64 * reach);
    fill(c, "M-5 -3Q0 -5 4 -4Q7 -3 7 1Q6 4 -5 3Z", skin);
    line(c, "M-4 -3Q0 -5 4 -4Q7 -3 7 1Q6 4 -4 3", C.inkSoft, .7);
    line(c, "M2 -2H6M2 .3H6", wash(C.ink, .54), .55);
    c.restore();
  }
  faded(c, focus, () => {
    const arm = "M-59 31V42H0V31";
    drawn(c, arm, 82, focus, C.ink, 7.5);
    drawn(c, arm, 82, focus, mix(C.energy, C.paper, .41), 4.1);
  });
  c.restore();
}

function coral(c: Pen, r: () => number, x: number, y: number, angle: number, size: number, ink: string) {
  const h = size * (.72 + .48 * r());
  const u = x + Math.sin(angle) * h, v = y - Math.cos(angle) * h;
  line(c, `M${x} ${y}Q${x} ${y - h * .45} ${u} ${v}`, ink, size * .27);
  if (size < 16) {
    dot(c, u, v, size * .12, wash(C.paper, .68));
    return;
  }
  for (const s of [-1, 1]) coral(c, r, u, v, .68 * angle + s * (.23 + .58 * r()), size * .73, ink);
}

function reef(c: Pen, t: number) {
  c.drawImage(cached("reef", () => plate(W, H, q => {
    q.drawImage(ground("water"), 0, 0, W, H);
    bloom(q, 121, 484, 473, 228, C.reporterA, .23, 2);
    bloom(q, 891, 414, 387, 321, C.membrane, .16, 42);
    bloom(q, 457, 1, 589, 118, C.paper, .46, 77);
    const r = brushRandom(30);
    for (let i = 0; i < 36; i++) {
      const a = r(), x = i % 2 ? 880 + 165 * a : 86 - 165 * a;
      const y = 495 - r() * 248 * a;
      const h = 21 + 113 * a, w = (i % 2 ? -1 : 1) * (17 + 33 * r());
      fill(q, `M${x} 560Q${x + w} ${y} ${x + w * .7} ${y - h}Q${x + w * 1.6} ${y} ${x + 21} 560`,
        wash(i % 3 ? C.reporterA : C.membrane, .057 + .1 * r()));
    }
    for (let i = 0; i < 11; i++) {
      const x = i % 2 ? r() * 210 - 70 : 790 + r() * 210;
      coral(q, r, x, 568, r() - .5, 32 + r() * 37, wash(C.membrane, .15));
    }
    for (const x of [-2, 37, 103, 864, 935, 980]) {
      coral(q, r, x, 561, .43 - .86 * r(), 28 + 36 * r(), mix(C.water, C.proton, .56));
    }
    const water = new Path2D(); water.rect(0, 0, W, H); grain(q, water, .09);
  })), 0, 0, W, H);
  const r = brushRandom(34);
  for (let i = 0; i < 66; i++) {
    dot(c, (W * r() + t * 3) % W, H * r() + 6 * Math.sin(t * .65 + i), r() * 2, wash(C.card, .64));
  }
}

function aquarium(c: Pen, t: number, p: Plan) {
  reef(c, t);
  const compare = ease(t, p.twice, .72);
  const back = travel(t, p.answer + .24, p.grow + .47);
  const young = 164, center = 345;
  const x = lerp(center, 480, back), centre = lerp(183, 253, back) + 2 * Math.cos(t * 1.6);
  const size = lerp(young, 403, back);
  const show = 1 - ease(t, p.answer - .48, .44);
  const measure = (cx: number, multiple: number) => {
    const w = young * multiple;
    const y = multiple === 1 ? 104 : 412;
    line(c, `M${cx - w / 2} ${y - 8}v16m0 -8H${cx - 30}M${cx + 30} ${y}H${cx + w / 2}m0 -8v16`, C.inkSoft, 1.9);
    say(c, multiple + "×", cx, y, { size: 30, weight: 660, halo: false });
  };
  faded(c, show, () => {
    say(c, tr("神仙鱼", "Angelfish"), 566, 137, { size: 24, weight: 600, alpha: ease(t, p.name) });
    say(c, tr("白条纹 3 道", "3 white stripes"), 566, 173, { size: 30, weight: 620, alpha: ease(t, p.stripes) });
    faded(c, ease(t, p.name), () => measure(center, 1));
    faded(c, compare, () => {
      outline(c, 520, 297, young * 2);
      measure(520, 2);
    });
  });
  // Run at a steady rate through insertion. The new bars first break
  // the surface at the back and both reach the midline by frame 213.
  const filled = p.space + .46;
  const tick = t < p.rise ? through(t, [p.grow, 0], [p.middle, 93], [p.rise, 114])
    : t < filled ? lerp(114, 234, (t - p.rise) / (filled - p.rise))
    : through(t, [filled, 234], [p.count, duration]);
  angelfish(c, t, x, centre, size, tick,
    during(t, lerp(p.grow, p.gap, .48), p.rise + .2), ease(t, p.middle), during(t, filled, p.count + .23));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const water = ease(t, p.fish, .83);
  const court = during(t, p.yard, p.pattern + .72, .72);
  if (water < 1 && court < 1) {
    const early = t < p.pattern;
    const pull = early ? travel(t, p.big - .14, p.yard - .56) : travel(t, p.patch, p.all);
    const coat = early ? 1 : travel(t, p.all, p.whole + .55);
    const from = early ? p.spread : p.spot;
    zebra(c, t, 1.34 * 2.27 ** (1 - pull), coat,
      ease(t, from, 1.4), during(t, early ? from : p.pattern + .55, early ? p.big + .76 : p.all, .6));
  }
  faded(c, court, () => row(c, t, p));
  faded(c, water, () => aquarium(c, t, p));
}
