// Follow a message from cold skin to the brown cell. One of the products
// of breaking down stored fat opens the gate we last saw close.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, neuron } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { crowd, leakGap, leakGate, leakSize, membrane, proton, riding, synthase, synthaseGap, synthaseSize } from "../membrane";
import { paint as nursery } from "./brownfat";
import { TARGET, brown, draught, ember, mitochondrion, tissue } from "./brownfat-art";
import { burrow } from "./warmup-burrow";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("cold", zh, en);
  const nerve = at("神经就把消息", "nerves bring the news");
  const arrives = at("细胞接到消息", "The cells start");
  const split = at("动手拆开", "breaking up the fat");
  const pieces = at("拆下来的碎片", "And the pieces");
  const fuel = at("既是燃料", "are fuel");
  const opens = at("又正好能打开", "and they're also");
  const cut = Math.max(split, pieces - 1.36);
  // Leave the open channel in view for a beat before going underground.
  const animal = Math.max(at("有些小动物", "Some small animals"), opens + 2.5);
  return {
    start: m("cold"), skin: at("皮肤一冷", "When the skin gets cold"),
    nerve, arrives, cut, pieces, fuel, opens, animal,
    inside: at("冬眠的时候", "get almost as cold"),
    cold: at("身体冷得", "when they hibernate"),
    heater: at("它们把自己", "And this is the heater"),
    wake: at("把自己重新暖醒", "warms them awake"),
    end: m.end("cold"),
  };
}
type Plan = ReturnType<typeof plan>;

// A section through the surface. Keep the strokes of air from the nursery.
function sense(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const cold = ease(t, p.skin, .92);
  c.drawImage(cached("skin", () => plate(W, H, q => {
    const body = new Path2D("M-4 118Q154 144 317 120T972 125V545H-4Z");
    fill(q, body, mix(C.paper, ember, .18));
    q.clip(body);
    bloom(q, 203, 204, 315, 126, C.proton, .16, 25);
    bloom(q, 730, 359, 520, 241, brown, .16, 31);
    grain(q, body, .32);
    for (let j = 0; j < 2; j++) for (let i = -1; i <= 10; i++) {
      const x = 38 + i * 98 + j * 47;
      animalCell(q, x, 138 + 32 * j + 6 * Math.sin(x / 99), 114, { shape: "skin", cut: j * .6 });
    }
  })), 0, 0, W, H);
  bloom(c, 105, 121, 330, 94, C.membrane, .41 * cold, 18);
  c.save();
  c.translate(-52, -22);
  c.scale(.8, .57);
  draught(c, t - p.skin + 1.35, cold);
  c.restore();
  const signal = clamp((t - p.nerve) / Math.max(.6, p.arrives - p.nerve - .22));
  faded(c, ease(t, p.nerve, .42), () => {
    neuron(c, 172, 291, 97, { t, length: 307, signal: signal < 1 ? signal : undefined });
    const hit = during(t, p.arrives - .48, p.arrives + .63, .32);
    bloom(c, 495, 291, 52, 74, ember, hit * .83, 52);
    const release = ease(t, p.arrives - .28, .53);
    dot(c, 481, 291, 11 * hit, C.energy);
    for (let i = -1; i <= 1; i++) {
      dot(c, 481 + 38 * release, 291 + i * (9 + 5 * release), 5.2 * hit, C.proton);
    }
  });
  const leave = 1 - ease(t, p.arrives, .45);
  say(c, tr("皮肤", "Skin"), 133, 94, { size: 25, weight: 600, alpha: leave });
  say(c, tr("神经", "Nerve"), 326, 342, { size: 25, weight: 600, alpha: leave * ease(t, p.nerve, .44) });
}

// Corners of the central cell in brownfat-art's tissue. The first large drop
// beside the nerve terminal and the mitochondrion below it stay in register
// as the other contents dissolve into the wash.
const cell = new Path2D();
const corners = [[709, 402], [465, 503], [249, 381], [278, 158], [468, 24], [684, 152]];
cell.moveTo(697, 277);
corners.forEach(([x, y], i) => {
  const [u, v] = corners[(i + 1) % corners.length];
  cell.arcTo(x, y, u, v, 58);
});
cell.closePath();

const X = 303.08, Y = 239.24;
const oilEdge = mix(C.oil, C.ink, .57);

function drop(c: Pen, x: number, y: number, r: number) {
  c.drawImage(cached("store", () => plate(200, 200, p => {
    const d = new Path2D();
    d.arc(100, 100, 96, 0, 7);
    fill(p, d, mix(C.oil, C.paper, .43));
    p.save();
    p.clip(d);
    bloom(p, 128, 136, 79, 68, C.oil, .58, 74);
    bloom(p, 35, 31, 89, 56, C.paper, .32, 31);
    grain(p, d, .5);
    p.restore();
    line(p, d, oilEdge, 3.7);
  })), x - r, y - r, 2 * r, 2 * r);
}

function adipocyte(c: Pen, t: number, p: Plan) {
  const dive = ease(t, p.arrives - .12, Math.min(2.1, p.pieces - p.arrives - .83));
  const focus = ease(dive, .28, .69);
  faded(c, focus, () => c.drawImage(ground(), 0, 0, W, H));
  const z = lerp(.89, 2, dive), x = lerp(552, 213, dive), y = lerp(241, 150, dive);
  const separate = ease(t, p.cut, 1.1);
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  c.translate(-X, -Y);
  c.save();
  c.clip(cell);
  tissue(c);
  c.fillStyle = wash(mix(C.paper, brown, .11), focus * .94);
  c.fillRect(210, 0, 530, 540);
  c.restore();
  line(c, cell, mix(brown, C.ink, .62), 3.3);
  faded(c, focus, () => {
    mitochondrion(c, 338.6, 360, 85 + 29 * focus, .153, 2);
    mitochondrion(c, TARGET.x, TARGET.y, TARGET.length, TARGET.angle);
  });
  c.restore();
  faded(c, 1 - separate, () => drop(c, x + 28 * focus, y, lerp(22, 81, dive)));
  say(c, tr("褐色脂肪细胞", "Brown fat cell"), 715, 442, { size: 25, weight: 700, alpha: 1 - focus });
  say(c, tr("脂肪", "Fat"), x + 162, y, { size: 26, weight: 650, alpha: focus * (1 - separate) });
}

// Three fatty acid chains. The ends start joined on a short backbone.
// When the bonds part, carry exactly the same drawing to both destinations.
function chain(c: Pen, x: number, y: number, a: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const path = "M-35 0L-24-7L-12 2L1-6L12 4L25-4L35 3";
  line(c, path, C.paper, 19);
  line(c, path, oilEdge, 15);
  line(c, path, C.oil, 10);
  dot(c, -36, 0, 11, oilEdge);
  dot(c, -36, 0, 8.5, mix(C.oil, C.paper, .56));
  c.restore();
}

const gate = 604, wheel = 795, mid = 190, thick = 68;
const size = leakSize(thick);
const above = crowd(43, 16, { x0: 431, x1: 896, y0: 70, y1: 130 });

function gateWindow(c: Pen, t: number, p: Plan, opening: number) {
  const k = ease(t, p.pieces, Math.max(.8, p.opens - p.pieces - .15));
  if (k <= .01) return;
  const rim = new Path2D();
  rim.arc(lerp(740, 690, k), 253, 225 * k, 0, 7);
  c.save();
  c.clip(rim);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.fillStyle = wash(ember, .16);
  c.fillRect(420, 0, 500, mid);
  bloom(c, gate, mid + 94, 238, 225, ember, opening * .86, 47);
  membrane(c, { x0: 400, x1: 980, y: mid, thick, t, gaps: [leakGap(gate, thick), synthaseGap(wheel, thick)] });
  const turn = 2 / 3;
  synthase(c, wheel, mid, synthaseSize(thick), { turn, load: riding(turn) });
  leakGate(c, gate, mid, size, opening);
  for (const [x, y] of above(t)) proton(c, x, y, size * .07);
  for (let i = 0; i < 7; i++) {
    const u = clamp((t - p.opens - .51 - i * .38) / 1.33);
    const side = i % 2 ? 1 : -1;
    const dx = 51 * Math.max(0, 1 - u * 5) ** 2 + 67 * Math.max(0, (u - .67) * 3) ** 2;
    if (u > 0) faded(c, ease(u, 0, .11) * (1 - ease(u, .86, .14)), () =>
      proton(c, gate + side * dx, lerp(103, 388, u), size * .07));
  }
  c.restore();
  line(c, rim, C.paper, 8);
  line(c, rim, C.ink, 2.6);
}

function release(c: Pen, t: number, p: Plan) {
  const { cut } = p;
  const separate = ease(t, cut + .25, .93);
  const open = ease(t, p.opens + .46, .45);
  gateWindow(c, t, p, open);
  const fuel = ease(t, p.fuel, 1.25);
  bloom(c, 281, 391, 138, 81, C.energy, .5 * fuel, 14);
  faded(c, ease(t, cut - .39, .5), () => {
    faded(c, 1 - separate, () => {
      line(c, "M195 116V184M195 116H217M195 150H217M195 184H217", oilEdge, 9);
      line(c, "M195 116V184M195 116H217M195 150H217M195 184H217", C.oil, 4.5);
    });
    for (let i = 0; i < 2; i++) {
      const k = ease(t, p.fuel - .24 + .27 * i, 1.26);
      const x = lerp(254 + (i ? 82 : -29) * separate, 234 + 104 * i, k);
      const y = lerp(150 + 34 * i + 55 * separate, 389, k);
      faded(c, 1 - ease(k, .76, .24), () => chain(c, x, y, (i ? -.27 : .4) * separate + 1.1 * k));
    }
    const slip = ease(t, p.opens - .14, .78);
    const x = lerp(254 + 140 * separate, gate - 21 - open * .092 * size, slip);
    const y = lerp(116 - 14 * separate, mid - 10, slip);
    chain(c, x, y - 32 * Math.sin(slip * Math.PI), -.2 * separate + 1.73 * slip);
  });
  say(c, tr("燃料", "Fuel"), 285, 300, { size: 29, weight: 700, alpha: ease(t, p.fuel + .64, .44) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const skin = ease(t, p.skin, .52), winter = ease(t, p.animal, .68);
  if (skin < 1) {
    const close = ease(t, p.start, p.skin - p.start);
    camera(c, 480 + 66 * close, 270 - 31 * close, 1 + .15 * close, () => nursery(c, t, m));
  }
  if (winter < 1) faded(c, skin, () => {
    sense(c, t, p);
    faded(c, ease(t, p.nerve, .68), () => {
      adipocyte(c, t, p);
      release(c, t, p);
    });
  });
  faded(c, winter, () => burrow(c, t, p));
}
