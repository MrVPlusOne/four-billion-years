// Three memories of the journey. The iris gives way to the spindle.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, plate, type Pen } from "../../sims/illustration";
import { mitochondrion } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { dna } from "../molecules";
import { IRIS, iris } from "../replicators/blindspot-art";
import { titleCard } from "../replicators/origin";
import { timepiece } from "./watch-art";

const { PI, sin, cos } = Math;

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("thingorevent", zh, en);
  const start = m("thingorevent"), life = at("生命是怎么", "we've followed");
  const question = at("可它到底", "But is it"), tick = at("一件事", "something that happens");
  const far = at("要猜它还能走多远", "If you want to guess");
  const change = at("什么可以换掉", "what can be replaced"), keep = at("什么非得留下来", "what has to stay");
  const title = m("title"), end = m("drawers");

  const still = ease(t, question, .5);
  if (still < 1) {
    echoes(c, t, start, life, question);
    // Dissolve the complete object, including the wheels below the enamel.
    faded(c, still, () => {
      const image = cached("still", () => plate(W, H, p => timepiece(p, 0, 0, 0)));
      c.drawImage(image, 0, 0, W, H);
    });
    return;
  }
  const night = ease(t, title - .76, 1.31);
  if (night < 1) {
    const push = ease(t, far, Math.min(change - far + .4, 3.75));
    timepiece(c, Math.max(0, t - tick), push, ease(t, change, Math.min(title - change - 1, keep - change + 1.22)));
  }
  if (!night) return;
  heavens(c, t - title, night);
  titleCard(c, t, title, end,
    tr("四十亿年 · 番外篇", "Four Billion Years · Bonus Episode"),
    tr("接下来的四十亿年", "The Next Four Billion Years"));
}

function echoes(c: Pen, t: number, start: number, life: number, question: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const wide = ease(t, start, Math.min(1.5, life - start + .32));
  faded(c, ease(t, start, .7), () => {
    dna(c, [[48, 259], [302, 259]], { seq: "AGCT", twist: .37, t });
  });
  const eye = cached("first film", () => plate(470, 470, p => {
    p.translate(235, 235);
    p.scale(230 / IRIS, 230 / IRIS);
    iris(p, 139);
  }));
  const r = 122 + 9 * wide;
  c.drawImage(eye, 466 - r, 259 - r, 2 * r, 2 * r);
  mitochondrion(c, 758, 257, 276, { t, angle: -.42 + .06 * sin(t), alpha: ease(t, lerp(start, life, .43), .75) });
  faded(c, ease(t, question, .5), () => c.drawImage(ground("night"), 0, 0, W, H));
}

const cold = mix(C.reporterA, C.water, .57), honey = mix(C.energy, C.paper, .46);
const depths = mix(C.ink, C.membrane, .22);
const sky = () => cached("star field", () => plate(W, H, c => {
  const rand = brushRandom(279);
  c.drawImage(ground("night"), 0, 0, W, H);
  fill(c, "M0 0H960V540H0Z", wash(depths, .31));
  for (let i = 0; i < 71; i++) {
    const x = rand() * W;
    bloom(c, x, 353 - .32 * x + 155 * (rand() - .5), 55 + rand() * 150, 33 + rand() * 77,
      [C.machine, C.membrane, C.ink][i % 3], .17, i + 81);
  }
  for (let i = 0; i < 2510; i++) {
    const x = rand() * W, y = rand() * H;
    dot(c, x, y, .29 + 1.54 * rand() ** 8, wash(i % 5 ? C.water : honey, (.19 + .64 * rand()) * clamp(1.4 - y / H)));
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .15);
}));

// Work in the plane of the disc. Dense blue knots follow the outer edge
// of the dust lanes, with a warmer population in the bulge.
const spiral = () => cached("spiral", () => plate(720, 720, c => {
  const rand = brushRandom(7681);
  c.translate(360, 360);
  const layers = [
    { count: 233, width: 60, spread: 1, tone: C.membrane },
    { count: 310, width: 26, spread: .44 },
    { count: 177, width: 13, spread: .2, offset: -.46, tone: mix(C.ink, C.selfish, .23) },
    { count: 12960, width: 0, spread: .57 },
    { count: 4320, width: 0, spread: PI },
  ];
  for (const { count, width, spread, offset = 0, tone } of layers) {
    for (let i = 0; i < count; i++) {
      const d = rand(), r = d * 310, edge = clamp((1 - d) * 3);
      const arm = (i % 2) * PI + 3.2 * Math.log(d + .14);
      const a = arm + (rand() + rand() - 1) * spread + offset;
      const x = r * cos(a), y = r * sin(a);
      const hue = d < .19 ? honey : i % 3 ? cold : C.water;
      if (!width) {
        dot(c, x, y, .37 + 1.63 * rand() ** 7, wash(hue, (.26 + .7 * rand()) * edge));
        continue;
      }
      const size = width * (.44 + .82 * rand());
      c.save();
      c.translate(x, y);
      c.rotate(a + 1.2);
      bloom(c, 0, 0, size * 1.5, size * .65, tone ?? (i % 7 ? hue : C.proton), .29 * edge, 21 + i);
      c.restore();
    }
  }
  for (let i = 0; i < 18; i++) {
    const r = 78 * .86 ** i;
    bloom(c, 0, 0, r, r, i < 3 ? C.energy : i < 8 ? honey : C.card, .37, i + 1);
  }
  grain(c, oval(0, 0, 304), .21);
}));

function heavens(c: Pen, age: number, opacity: number) {
  const push = ease(age, -1.1, 7.8);
  faded(c, opacity, () => {
    c.drawImage(sky(), 0, 0, W, H);
    c.translate(480, lerp(252, 171, ease(age, -.29, 1.72)));
    c.rotate(-.31);
    c.scale(1, .47);
    c.rotate(-.04 + age * .042);
    const r = 456 + 68 * push;
    c.drawImage(spiral(), -r, -r, 2 * r, 2 * r);
  });
}
