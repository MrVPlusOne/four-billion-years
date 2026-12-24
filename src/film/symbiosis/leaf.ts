// An echo of the gulp in "arms". This time we stay with the green cell.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { beam, photon } from "../battery/light-art";
import { bacterium, chloroplast, mitochondrion, nucleus } from "../cells";
import { oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, say, wash } from "../kit";
import { canopy } from "./leaf-canopy";
import { paulinella } from "./leaf-paulinella";

const { sin, cos } = Math;
type Point = [number, number];

export function paint(c: Pen, t: number, m: Moments) {
  const showLeaf = m("leaf", "你看到的每一片绿叶", "Look at any green leaf");
  const pond = ease(t, m("again", "有一种单细胞", "There's a tiny single-celled"), .8);
  const leaf = ease(t, showLeaf + .59, .65);
  if (leaf < 1) gulp(c, t, m, showLeaf);
  if (pond < 1) faded(c, leaf, () => canopy(c, t, m, showLeaf));
  faded(c, pond, () => paulinella(c, t, m));
}

// Both lips grow from the same contour. Their inner surfaces meet to
// make the pocket. Its two halves then move inside as a separate loop.
function contour(reach: number, shut: number, drawIn: number, t: number) {
  const shape = new Path2D();
  for (const s of [-1, 1]) {
    const wave = sin(t * .73 + s) * 5;
    const point = (x: number, y: number, u: number, v: number, a: number, b: number): Point =>
      [x + reach * (u - x) + shut * (a - u), s * (y + reach * (v - y) + shut * (b - v))];
    const p: Point[] = [
      [-266, 0], [-260, s * 118], [-175, s * (201 + wave)], [-24, s * (201 + wave - 12 * reach)],
      point(97,201, 128,183, 149,185), point(156,158, 208,127, 348,166), point(199,113, 327,127, 415,102),
      point(215,96, 381,127, 444,74), point(228,81, 409,114, 450,40), point(235,64, 420,100, 450,0),
    ];
    if (shut < 1) {
      p.push(
        point(239,54, 435,79, 450,0), point(242,47, 421,60, 415,0), point(243,39, 401,66, 415,0),
        point(244,35, 381,72, 415,41), point(244,31, 359,78, 372,76), point(245,25, 320,78, 320,76),
        point(246,18, 260,78, 268,76), point(246,9, 225,50, 225,41), point(246,0, 225,0, 225,0),
      );
      // Bow out round the poles of the inclined rod before turning in.
      const arch = s * 92 * reach * (1 - reach);
      p[6][1] += .7 * arch;
      for (let i = 7; i <= 16; i++) p[i][1] += arch;
    } else {
      const end: Point[] = [[124,202], [185,151], [217,118], [243,91], [266,54], [266,0]];
      end.forEach(([x, y], i) => {
        const [u, v] = p[i + 4];
        p[i + 4] = [lerp(u, x, drawIn), lerp(v, s * y, drawIn)];
      });
    }
    if (s === 1) p.reverse();
    else shape.moveTo(...p[0]);
    for (let i = 1; i < p.length; i += 3) shape.bezierCurveTo(...p[i], ...p[i + 1], ...p[i + 2]);
  }
  shape.closePath();
  return shape;
}

function water(c: Pen, t: number) {
  c.drawImage(cached("shallows", () => plate(W, H, p => {
    p.drawImage(ground("water"), 0, 0, W, H);
    bloom(p, 822, 58, 386, 261, C.paper, .9, 42);
    bloom(p, 106, 523, 397, 185, C.membrane, .25, 99);
    bloom(p, 894, 443, 216, 123, C.ok, .13, 2);
  })), 0, 0, W, H);
  const r = brushRandom(441);
  for (let i = 0; i < 72; i++) {
    const x = W * r() + 10 * cos(.27 * t + i), y = H * r() + 7 * sin(.52 * t - i);
    dot(c, x, y, .7 + 4 * r() ** 4, wash(i % 3 ? C.membrane : C.card, .11 + .25 * r()));
  }
}

function gulp(c: Pen, t: number, m: Moments, showLeaf: number) {
  const at = (zh: string, en: string) => m("leaf", zh, en);
  const age = at("十几亿年前", "Well over a billion years ago");
  const power = at("已经有了线粒体", "already had mitochondria");
  const eat = at("又吞下", "swallowed a bacterium");
  const sun = at("会晒太阳", "could live on sunlight");
  const stay = at("也没有消化", "And it didn't digest");
  const children = at("它的后代", "Its descendants");
  const name = at("叫叶绿体", "called chloroplasts");
  const open = ease(t, m("leaf"), age - m("leaf") + .41);
  const bite = clamp((t - eat) / (stay - eat));
  const reach = ease(bite, .08, .55), shut = ease(bite, .63, .36);
  const travel = children - stay + .41;
  const drawIn = ease(t, stay, travel);
  const close = ease(t, stay + .21, name - stay + .33);
  const divide = ease(t, children, name - children + .32);
  const pullBack = ease(t, showLeaf + .54, 1.05);
  const zoom = 1.16 - .06 * open + .89 * close - 1.38 * pullBack;
  const x = lerp(485 - 143 * open, 480 - 98 * zoom, close);
  const y = 261 + 4 * sin(.69 * t) - 11 * reach - 21 * close;
  water(c, t);
  c.save();
  c.translate(x, y);
  c.scale(zoom, zoom);
  const shape = contour(reach, shut, drawIn, t);
  surface(c, shape, 451, 220, pale(C.membrane, .69));
  rim(c, shape, C.membrane, 5.4);
  nucleus(c, -79 - 30 * drawIn, 3, 159, { t: t * .38 });
  const light = during(t, power, eat + .45, .54);
  const lit = cached("light", () => plate(128, 86, p => {
    bloom(p, 64, 42, 49, 28, C.energy, .34, 13);
    bloom(p, 64, 42, 46, 22, C.energy, .63, 31);
  }));
  for (const [u, v, angle] of [[-122,-123,-.19],[-200,46,1.1],[-61,137,.35],[39,-137,-.34],
    [-200,-48,-1.18],[51,122,-.54],[159,-68,.82],[165,47,-1.12]]) {
    const a = angle + .1 * sin(t * .76 + u);
    // Make room before the pocket reaches these two mitochondria.
    const drift = u > 110 ? ease(t, stay, .63 * travel) : 0;
    const px = u + 4 * sin(.41 * t + v) - 25 * drift;
    const py = v + 4 * cos(t * .65 + u) + (v > 0 ? 78 : -55) * drift;
    faded(c, .19 + .81 * light, () => {
      c.translate(px, py); c.rotate(a);
      c.drawImage(lit, -64, -43, 128, 86);
    });
    mitochondrion(c, px, py, 69, { t: t + v, angle: a });
  }
  const green = ease(t, eat, .47);
  const u = 320 + 78 * (1 - ease(bite, 0, .53)) - 222 * drawIn, v = 4 * sin(t * .88);
  if (shut === 1) faded(c, 1 - ease(drawIn, .34, .66), () => {
    const pocket = oval(u, 0, 95, 76);
    fill(c, pocket, C.water);
    line(c, pocket, wash(C.membrane, .21), 11);
    rim(c, pocket, C.membrane, 3.1);
  });
  faded(c, during(t, sun, stay + .58, .52), () => {
    c.translate(0, -300);
    beam(c, u, 300 + v - 24, 43, 1);
    photon(c, u, 300 + v - 24, 16, (t - sun) / .94);
  });
  const angle = (.34 + .07 * sin(t)) * (1 - drawIn) - .11 * drawIn;
  const change = ease(t, children, .64);
  bacterium(c, u, v, 146, { t, width: 78, cut: .67, colour: C.ok, angle, alpha: green * (1 - change) });
  chloroplast(c, u, v, 146, { t, divide, angle, alpha: change });
  c.restore();
  say(c, tr("十几亿年前", "Over a billion years ago"), 726, 89, {
    size: 29, weight: 650, alpha: during(t, age, eat + .28),
  });
  say(c, tr("蓝细菌", "Cyanobacterium"), 767, 455, {
    size: 27, weight: 650, alpha: during(t, at("蓝细菌", "a bacterium"), stay + 1.39, .31),
  });
  say(c, tr("叶绿体", "Chloroplasts"), 480, 90, {
    size: 36, weight: 700, alpha: during(t, name, showLeaf + 1.07, .27),
  });
}
