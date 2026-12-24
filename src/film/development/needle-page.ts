// Pencil studies after the course's two-backed newt. Each study shows a
// different extent of duplication, from a second fold to two distinct heads.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, W, H, cached, drawn, faded, mix, say, wash } from "../kit";

const ink = mix(C.ink, C.dead, .17);
const paperWhite = mix(C.paper, C.card, .18);
const graphite = wash(C.ink, .61);
const tilt = [-.08, .12, -.13, .13, -.08, .06];
// A short extra fold can stop well before the head.
const profiles = {
  long: "M-63 -10C-84 -11 -97 -14 -95 -32C-92 -48 -74 -55 -55 -54C-23 -53 37 -55 65 -47Q87 -42 105 -61C109 -48 97 -33 79 -29C56 -23 51 -14 39 -10Q-21 10 -63 -10Z",
  short: "M-64 -11C-84 -11 -92 -34 -78 -44Q-62 -59 -39 -56C-15 -54 33 -51 59 -43Q68 -39 82 -43Q88 -31 71 -26Q48 -20 38 -10Q-21 10 -64 -11Z",
  fold: "M-62 -18C-55 -38 -33 -58 8 -53Q42 -50 65 -37Q81 -31 75 -28Q68 -21 48 -20Q-10 4 -62 -18Z",
  partial: "M-45 -19C-19 -50 29 -46 48 -40Q77 -35 67 -29Q62 -23 47 -20Q5 -7 -45 -19Z",
};
const primary = ["long", "short", "long", "short", "short", "long"] as const;
const secondary = ["long", "fold", "short", "partial", "partial", "long"] as const;
type Shape = keyof typeof profiles;

function back(c: Pen, seed: number, shape: Shape, second = false) {
  const dark = mix(C.machine, C.ink, .43);
  const skin = new Path2D(profiles[shape]);
  fill(c, skin, mix(paperWhite, C.dead, .34));
  c.save();
  c.clip(skin);
  bloom(c, -47, -27, 44, 39, dark, .32, 23);
  bloom(c, 18, -47, 74, 12, dark, .66, seed);
  bloom(c, 42, -18, 55, 12, C.paper, .63, 39);
  grain(c, skin, .72);
  const rng = brushRandom(126 + seed);
  for (let i = 0; i < 944; i++) {
    const x = -95 + 199 * rng(), y = -54 + 51 * rng() ** 1.5;
    dot(c, x, y, .17 + .76 * rng() ** 2, graphite);
  }
  const cuts = new Path2D();
  for (let i = 0; i < 71; i++) {
    const x = i * 3 - 98, d = 8 + rng() * 10;
    cuts.moveTo(x, -56);
    cuts.quadraticCurveTo(x + 2, -50, x + 9, -55 + d);
    if (x < -55 || x > 43) {
      cuts.moveTo(x + 3, -3); cuts.lineTo(x - 1, -10 - 8 * rng());
    }
  }
  hatch(c, skin, cuts, graphite);
  const axis = shape === "partial" ? "M-45 -25Q-12 -46 59 -35" : "M-56 -44C-19 -47 32 -46 64 -40Q83 -35 103 -52";
  line(c, axis, ink, 4.5);
  line(c, axis, second ? C.paper : C.dead, 2.3);
  line(c, "M-52 -39C-10 -42 36 -39 63 -35Q87 -30 100 -47", graphite, .9);
  for (let i = 0; i < 16; i++) {
    c.save();
    c.translate(-41 + 7.05 * i, -39.4 + .033 * i * i);
    c.scale(1, 1 - .039 * i);
    line(c, "M0 0Q-1 4 4 10L0 20M2 0Q3 5 6 10L3 18", graphite, .89);
    c.restore();
  }
  if (shape === "long" || shape === "short") {
    if (shape === "short") c.translate(7, -3);
    line(c, "M-83 -44Q-70 -52 -54 -46M-57 -38Q-45 -29 -51 -17M-55 -39Q-40 -29 -48 -15", graphite, 1.1);
    for (let i = 0; i < 4; i++) line(c, `M${-62 + i * 2} -35q9 9 3 17`, graphite, .78);
    line(c, "M-86 -23Q-77 -21 -69 -24M-83 -20Q-76 -18 -66 -23M-85 -35Q-80 -46 -66 -41", graphite, 1);
    const eye = oval(-75, -33, 6.3, 5.7, -.38);
    fill(c, eye, shape === "long" ? ink : C.dead);
    line(c, eye, ink, 1.2);
    line(c, "M-79 -34Q-77 -39 -72 -36", C.paper, 1);
    dot(c, -75, -33, 3.3, shape === "long" ? C.ink : graphite);
    dot(c, -89, -31, 1, C.ink);
  }
  c.restore();
}

export function onPage(i: number) {
  return { x: 220 + 257 * (i % 3), y: i < 3 ? 189 : 366 };
}

export function drawing(c: Pen, x: number, y: number, i: number, scale: number, inked = 1) {
  const sketch = cached("study-" + i, () => plate(244, 164, q => {
    q.translate(122, 82);
    q.rotate(tilt[i]);
    const yolk = oval(-4, 1, 70, 39);
    const lower = new DOMMatrix().translate([0, 6, -4, -1, 11, 1][i], [1, 7, 3, 12, 11, 1][i])
      .scale([.95, .83, -.87, .93, -.76, -.98][i], -[.95, .71, .86, .77, .75, .96][i]);
    // Lay the whole contour down first, so no line separates the two bellies.
    const outline = new Path2D(profiles[primary[i]]);
    outline.addPath(yolk);
    outline.addPath(new Path2D(profiles[secondary[i]]), lower);
    line(q, outline, ink, 3.07);
    fill(q, yolk, mix(paperWhite, C.dead, .29));
    q.save(); q.clip(yolk);
    bloom(q, 49, 4, 61, 32, C.ink, .19, 11);
    grain(q, yolk, .77);
    const rng = brushRandom(141 + i);
    for (let j = 0; j < 277; j++) dot(q, -74 + rng() * 146, 76 * rng() - 38, .25 + .37 * rng(), graphite);
    q.restore();
    back(q, 32 + i, primary[i]);
    q.transform(lower.a, 0, 0, lower.d, lower.e, lower.f);
    back(q, 318 + i, secondary[i], true);
  }));
  c.save();
  c.translate(x, y); c.scale(scale, scale);
  if (inked < 1) {
    c.save(); c.rotate(tilt[i]);
    drawn(c, profiles[primary[i]], 412, inked * 1.55, graphite, 1.7);
    c.restore();
    // A first, light pass. Stipple and the darker cuts follow the contour.
    faded(c, inked * .58, () => c.drawImage(sketch, -122, -82, 244, 164));
    const u = 294 * inked - 145;
    c.clip(new Path2D(`M-122 -82H${u + 21}l-4 42l-10 28l5 29l-24 65H-122Z`));
  }
  c.drawImage(sketch, -122, -82, 244, 164);
  c.restore();
}

// Rows of broken type continue below the illustrations and onto the desk.
export function printLines(c: Pen, x: number, y: number, w: number, rows: number) {
  const rand = brushRandom(311);
  for (let i = 0; i < rows; i++) {
    let u = x + (i % 8 ? 0 : 19);
    const to = x + w * (i % 8 === 7 ? .62 : 1);
    while (u < to - 8) {
      const n = 5 + rand() * 36;
      line(c, `M${u} ${y + i * 12}h${Math.min(n, to - u)}`, wash(ink, .34 + rand() * .31), 2.6);
      u += n + 6;
    }
  }
}

export function paper(c: Pen, thesis: number) {
  c.drawImage(cached("paper", () => plate(W, H, q => {
    const board = new Path2D("M0 0H960V540H0Z");
    fill(q, board, mix(C.ink, C.proton, .34));
    bloom(q, 898, 98, 197, 347, C.energy, .25, 11);
    grain(q, board, .39);
    for (let i = 0; i < 2; i++) {
      const page = new Path2D(i ? "M76 -12L878 -14L883 555H70Z" : "M88 -12L908 -18L862 580H42Z");
      fill(q, page, i ? paperWhite : C.line);
      line(q, page, ink, 1.7);
      grain(q, page, .12);
    }
    q.save(); q.translate(884, 227); q.rotate(-.135);
    fill(q, "M0 0L-11 51H11Z", mix(C.paper, C.energy, .48));
    fill(q, "M0 0L-4 15H3Z", C.ink);
    fill(q, "M-11 51L-5 48L4 51L11 49V360H-11Z", mix(C.energy, C.selfish, .46));
    fill(q, "M3 51L11 49V360H3Z", wash(C.ink, .5));
    line(q, "M-6 51V360", wash(C.paper, .72), 2);
    line(q, "M-11 360V51L0 0L11 49V360", ink, 1.6);
    q.restore();
    line(q, "M121 99H836", graphite, 1.3);
    printLines(q, 126, 478, 702, 6);
  })), 0, 0, W, H);
  say(c, tr("希尔德·曼戈尔德", "Hilde Mangold"), 480, 61, { size: 35, weight: 630, halo: false, alpha: thesis });
}
