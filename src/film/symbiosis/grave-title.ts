import { tr } from "../../i18n";
import { blobPath } from "../../sims/cell-kit";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { hostSurface } from "../../sims/symbiosis-art";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, ease, faded, lerp, mix, wash } from "../kit";
import { titleCard } from "../replicators/origin";
import { underwater } from "../replicators/origin-art";

const teal = mix(C.membrane, C.ok, .48), ice = mix(C.water, teal, .24);
const bed = () => cached("silt", () => plate(W, H, c => {
  const rand = brushRandom(312);
  for (let j = 0; j < 3; j++) {
    const floor = new Path2D("M-10 570");
    const rise = (u: number) => 385 + 81 * j + (30 + j * 24) * Math.sin(u / 162 - 1.2)
      - 94 * Math.cos(u / 154) - 31 * Math.sin(u / 79 + j) + 9 * Math.sin(u / 27);
    for (let i = -1; i <= 98; i++) floor.lineTo(i * 10, rise(i * 10) - 16 * rand());
    floor.lineTo(975, 570); floor.closePath();
    c.save(); c.clip(floor);
    c.fillStyle = wash(mix(C.ink, C.membrane, .12), .59);
    c.fill(floor);
    for (let i = 0; i < 750; i++) {
      const x = W * rand(), y = rise(x) + 109 * rand() ** 3 - 15, r = 1.5 + 16 * rand() ** 4;
      const ink = i % 3 ? C.ink : teal;
      bloom(c, x, y, r * 1.54, r, ink, .58, i + 1);
      if (i % 4 === 0) line(c, `M${x - r} ${y}q${r} ${-r * 1.5} ${r * 1.8} ${-r * .46}`, wash(ice, .31), .85);
    }
    grain(c, floor, .61);
    c.restore();
  }
}));

// The thin, branching protrusions of the archaeon reach across the gap.
const arms = [
  "M0 0C54 -17 106 43 153 12S198 -16 221 -7M153 12Q177 7 185 39T231 68",
  "M0 0C32 32 68 -2 93 3S143 30 172 18M93 3Q111 -3 129 -27T164 -42",
  "M0 0C28 23 69 -44 103 -11S137 21 151 7M103 -11Q121 -18 135 -54",
].map(d => new Path2D(d));

function host(c: Pen, x: number, y: number, age: number) {
  c.save(); c.translate(x, y);
  for (let i = 0; i < 13; i++) {
    const a = -.24 + .482 * i + .109 * Math.sin(9 * i);
    const w = (.75 + .19 * Math.cos(2.64 * i)) * (1 - .72 * Math.max(0, Math.sin(a)) ** 2);
    c.save();
    c.rotate(a); c.translate(79, 0);
    c.rotate(.117 * Math.sin(age * .82 + i * 7.6));
    c.scale(w, i % 2 ? -.91 : .96);
    const d = arms[i % 3];
    line(c, d, mix(C.ink, teal, .64), 11);
    line(c, d, mix(C.membrane, ice, .46), 8.8);
    line(c, d, ice, 5.4);
    line(c, d, C.paper, 1.9);
    c.restore();
  }
  blobPath(c, 0, 0, 111, .078, .26 * age);
  hostSurface(c, 0, 0, 111);
  // Seen from the outside. Leave the guest's chromosome hidden until its reveal.
  c.clip();
  c.drawImage(cached("host", () => plate(260, 260, p => {
    const rnd = brushRandom(726);
    for (let i = 0; i < 40; i++) {
      const a = 2.4 * i, r = 108 * Math.sqrt(rnd());
      bloom(p, 130 + r * Math.cos(a), 130 + r * Math.sin(a), 16 + 39 * rnd(), 20 + 41 * rnd(),
        i % 3 ? teal : C.machine, .042 + .056 * rnd(), i + 7);
    }
    bloom(p, 82, 72, 98, 69, C.paper, .31, 81);
    bloom(p, 196, 181, 89, 74, teal, .26, 53);
  })), -130, -130, 260, 260);
  c.restore();
}

export function sea(c: Pen, t: number, m: Moments) {
  const age = t - m("title"), close = ease(t, m("title") - 1.2, 8);
  underwater(c, age, -404);
  camera(c, 480, 232, 1 + .08 * close, () => {
    c.drawImage(bed(), 0, 0, W, H);
    const rnd = brushRandom(1579);
    for (let i = 0; i < 280; i++) {
      const r = .4 + 2.8 * rnd() ** 4;
      const x = W * rnd() - age * r + 5 * Math.sin(i + age * .61);
      const y = ((H + 16) * rnd() + age * (2 + r)) % (H + 16) - 8;
      dot(c, x, y, r, wash(ice, .12 + rnd() * .38));
    }
    host(c, lerp(304, 336, close), 161 + 8 * Math.sin(age * .58), age);
    bacterium(c, lerp(730, 667, close), 159 + 12 * Math.cos(age * .72), 264, {
      t: age * .74, angle: -.42 + .13 * Math.sin(age * .66), width: 146, bend: .24, cut: 0,
    });
  });
  faded(c, .14, () => {
    c.fillStyle = C.ink; c.fillRect(0, 0, W, H);
  });
  titleCard(c, t, m("title"), m("ring"), tr("四十亿年 · 第 7 集", "Four Billion Years · Episode 7"), tr("大合并", "The Great Merger"));
}
