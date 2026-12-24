// A second source for the very same call. Revisit the gap between source
// and vessel at molecular scale to see how one type of drug intercepts it.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { deskLamp } from "../battery/spinach-art";
import { animalCell, antibody } from "../cells";
import { lobes, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { desk, pen } from "../shuffle/dice-desk";
import { branch, gold, mirror, receive, river, signal, tissue, vessel } from "./sprout-art";

const { sin, cos, PI } = Math;
function plan(m: Moments) {
  const a = (zh: string, en: string) => m("tumour", zh, en);
  return {
    clump: a("一团癌细胞", "a clump of cancer cells"),
    tiny: a("才长到零点几毫米", "less than a millimeter"), gasp: a("里面的细胞", "the ones inside"),
    year: a("一九七一年", "In nineteen seventy-one"), name: a("福克曼", "Judah Folkman"),
    ask: a("它要是也会喊呢", "what if a tumor"), doubt: a("当时没有几个人信", "Not many people"),
    later: a("后来查出来", "Later,"), call: a("喊的正是", "send out exactly"),
    hear: a("血管听见了", "And the vessels hear it"),
    grow: a("就老老实实地", "and dutifully grow"), drug: a("今天有些抗癌药", "Some cancer drugs"),
    stop: a("就是专门拦住", "They stop that call"), end: m.end("tumour"),
  };
}
type Plan = ReturnType<typeof plan>;

// Crowd the cells against one another. The outermost ones keep their
// colour while those with the longest path to oxygen darken first.
function cluster(c: Pen, t: number, dark: number) {
  const rng = brushRandom(119);
  const cell = cached("tumour cell", () => plate(104, 104, p => {
    animalCell(p, 52, 52, 100, { cut: .8 });
    p.translate(52, 52);
    const body = lobes(50, 45, 0, 0, 3.2, true);
    fill(p, body, wash(C.selfish, .57));
    p.save(); p.clip(body);
    bloom(p, 24, 26, 44, 32, C.selfish, .69, 32);
    bloom(p, -24, -23, 28, 23, C.paper, .24, 236);
    grain(p, body, .2);
    p.restore();
    line(p, body, mix(C.selfish, C.ink, .68), 2.7);
    line(p, body, wash(C.paper, .62), .83);
  }));
  const body = lobes(50, 45, 0, 0, 3.2, true);
  for (let i = 66; i >= 0; i--) {
    const theta = i * 2.4 + (rng() - .5) * .106;
    const pulse = sin(2.1 * t + i * 2.3);
    const r = 18 * Math.sqrt(i) + (rng() - .5) * 12 + pulse * 1.5;
    const d = 44 + rng() * 21 + 2 * pulse;
    const x = 480 + 1.1 * r * cos(theta), y = 239 + r * sin(theta);
    c.save(); c.translate(x, y); c.rotate(PI * rng());
    c.drawImage(cell, -d / 2, -d / 2, d, d);
    c.scale(d / 104, d / 104);
    fill(c, body, wash(C.ink, clamp(1.39 * dark - r / 109) * (.75 + .063 * pulse)));
    c.restore();
  }
}

function mass(c: Pen, t: number, p: Plan) {
  const spread = ease(t, p.clump, 1.38);
  const k = during(t, p.tiny, p.year + .2);
  tissue(c);
  for (const side of [false, true]) vessel(c, side);
  camera(c, 480, 254, .62 + .38 * spread, () => cluster(c, t, ease(t, p.gasp, 1.27)));
  faded(c, k, () => {
    line(c, "M295 422v12M295 428H665M665 422v12", C.paper, 1.9);
    say(c, tr("零点几毫米", "< 1 mm"), 480, 458, { color: C.paper, size: 26, weight: 680, halo: false });
  });
  for (const side of [false, true]) {
    mirror(c, side, () => {
      const lag = side ? .32 : 0;
      receive(c, t, p.call + lag, p.hear + .41 + lag, p.grow + lag, 326, 236);
      const grow = ease(t, p.grow + lag, Math.max(1, p.drug - p.grow - lag - .36));
      const reach = side ? 159 : 149;
      branch(c, t, u => [127 + reach * u, 300 + (side ? 16 : -35) * u + 9 * sin(5 * u)], grow, false);
    });
    river(c, t, side);
  }
}

function history(c: Pen, t: number, p: Plan) {
  const on = ease(t, p.year + .14, .79), idea = ease(t, p.ask, p.doubt - p.ask);
  desk(c);
  const pool = c.createRadialGradient(277, 236, 60, 277, 236, 618);
  pool.addColorStop(0, wash(C.ink, .73 - .64 * on));
  pool.addColorStop(1, wash(C.ink, .81));
  c.fillStyle = pool; c.fillRect(0, 0, 960, 540);
  c.save(); c.translate(157, 168); c.scale(1.27, 1.27);
  deskLamp(c, on);
  line(c, "M-91 0H91M-44-97H44", mix(C.energy, C.ink, .58), 3);
  line(c, "M32 2V54", C.inkSoft, 1.3);
  fill(c, oval(32, 53, 3, 6), mix(C.energy, C.ink, .53));
  c.restore();
  const paper = cached("sketch", () => plate(665, 530, q => {
    q.translate(328, 261);
    for (let i = 2; i >= 0; i--) {
      q.save(); q.rotate([-.033, .057, -.097][i]);
      const page = new Path2D("M-295 -221H295V220Q115 214-295 221Z");
      fill(q, page, mix(C.paper, C.dead, .28 * i)); line(q, page, C.inkSoft, 1.7);
      q.clip(page);
      bloom(q, -215, -129, 202, 196, C.energy, .12, 52);
      bloom(q, 183, 183, 191, 145, C.machine, .11, 20);
      grain(q, page, .12); q.restore();
    }
  }));
  c.drawImage(paper, 266, 7, 665, 530);
  say(c, "1971", 591, 110, { size: 58, weight: 690, halo: false });
  say(c, tr("福克曼", "Judah Folkman"), 591, 166, {
    size: 31, weight: 620, halo: false, alpha: ease(t, p.name),
  });
  line(c, "M392 207L796 195", wash(C.inkSoft, .56), 1.3);
  const ink = mix(C.selfish, C.ink, .43);
  const cells = ease(t, p.name - .29, 1.2);
  for (let i = 0; i < 19; i++) {
    const r = 19 * Math.sqrt(i), a = i * 2.4;
    const x = 688 + r * cos(a), y = 332 + r * sin(a);
    const u = ease(cells, i * .041, .26);
    faded(c, u, () => {
      fill(c, oval(x, y, 19, 16, a), mix(C.paper, C.selfish, .35 - .16 * i / 18));
      line(c, oval(x, y, 19, 16, a), ink, 1.6);
      fill(c, oval(x + 1, y, 7, 6, a), wash(ink, .66));
      line(c, `M${x - 13} ${y + 6}q6 10 17 6`, ink, 1);
    });
  }
  drawn(c, "M390 253C457 275 427 317 428 339Q425 397 379 434", 236, on, ink, 2.6);
  drawn(c, "M421 244C471 267 460 287 458 321", 122, on, ink, 2.6);
  drawn(c, "M456 353Q453 407 414 437", 121, on, ink, 2.6);
  faded(c, on, () => {
    for (const [x, y, a] of [[438, 270, .91], [447, 304, 1.65], [443, 338, 1.57], [438, 372, 1.8], [423, 406, 2.14]]) {
      const disc = oval(x, y, 13, 8, a);
      fill(c, disc, wash(C.selfish, .37)); line(c, disc, ink, 1.2);
      line(c, oval(x, y, 7, 3, a), wash(ink, .64), .9);
    }
  });
  drawn(c, "M458 321Q483 297 526 319Q495 321 456 353", 169, idea, ink, 2.4);
  for (let i = 0; i < 3; i++) {
    const k = ease(t, p.ask + .29 * i, .71);
    faded(c, k, () => signal(c, 598 - i * 30, 297 + 21 * (i % 2) + sin(t + i), 12, PI / 2, t));
  }
  say(c, "?", 551, 390, { size: 53, weight: 620, halo: false, alpha: idea });
  c.save(); c.translate(20, 14); pen(c); c.restore();
}

function intercept(c: Pen, t: number, p: Plan) {
  tissue(c);
  vessel(c, false);
  river(c, t, false);
  c.save(); c.translate(948, 268); c.scale(1.55, 1.55); c.translate(-480, -239);
  cluster(c, t, 1);
  c.restore();
  const come = ease(t, p.drug + .37, p.stop - p.drug + .3);
  const catchIt = ease(t, p.stop - .38, 1.16);
  const scale = 216, hinge = 347, v = 264 + 6 * sin(t);
  const angle = .83, arm = .73 + .052 * sin(t * 1.4 + 1);
  const x = hinge + scale * (.07 * cos(angle) + .03 * sin(angle) + .51 * sin(angle + arm));
  const y = v + scale * (.07 * sin(angle) - .03 * cos(angle) - .51 * cos(angle + arm));
  antibody(c, hinge - 67 * (1 - come), v + 177 * (1 - come), scale,
    { tip: "point", t, angle, alpha: come });
  signal(c, lerp(603, x, catchIt), lerp(224, y, catchIt), scale * .24, angle + arm, t);
  faded(c, 1 - ease(t, p.end - .15, .66), () => {
    say(c, tr("抗癌药", "Cancer drug"), 344, 88, {
      color: C.paper, weight: 610, size: 26, alpha: come, halo: false,
    });
    say(c, tr("信号", "Signal"), lerp(618, x + 30, catchIt), 154, {
      color: gold, weight: 610, size: 24, halo: false,
    });
  });
}

export function tumour(c: Pen, t: number, m: Moments) {
  const p = plan(m), paper = during(t, p.year, p.later + .83, .73), drug = ease(t, p.drug, .74);
  if (paper < 1 && drug < 1) mass(c, t, p);
  faded(c, paper, () => history(c, t, p));
  faded(c, drug, () => intercept(c, t, p));
}
