// Follow the leading edge of a cell. The two lips meet, sealing off
// a separate pocket of water, which is drawn back with its contents.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import { animalCell, bacterium, mitochondrion, nucleus } from "../cells";
import { edge, oval, pale, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { bead } from "../membrane-art";
import { atp, glucose } from "../molecules";

type Point = [number, number];
const { sin, cos } = Math;

export function arms(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("arms", zh, en);
  const scaffold = at("在身子里搭一副架子", "a framework inside");
  const down = at("能拆", "can be taken down"), up = at("能装", "put up again");
  const shape = at("能变形", "change shape");
  const reach = at("细胞就能伸出", "it can reach out");
  const close = at("把别的细胞", "close its mouth");
  const sip = at("细菌大多", "Most bacteria"), gulp = at("它却能", "This one swallows");
  const hunt = at("这就多了", "That was a whole new way");
  const order = at("这副架子到底", "Whether the framework");
  const unsure = at("还没有定论", "nobody knows");
  const green = at("可下一桩大事", "But the next big thing");
  const bite = at("靠的就是这一口", "with a gulp");

  const firstReach = ease(t, reach, Math.max(1, close - reach));
  const firstClose = ease(t, close, clamp(sip - close - .9, .65, 1.65));
  const lastReach = ease(t, green, Math.min(1.45, bite - green));
  const lastClose = ease(t, bite, clamp(m("lost") - bite - 1.5, .53, 1));
  const pull = ease(t, gulp, Math.min(hunt - gulp, 1.66));
  const fold = firstReach - pull + lastReach, shut = firstClose - pull + lastClose;
  const sealed = (firstClose === 1 && pull < 1) || lastClose === 1;
  const pair = during(t, sip - .28, hunt + 1.65, 1.62);
  const far = ease(t, shape, 1.92);
  const detail = during(t, scaffold - .57, reach + .15, 1.64);
  const zoom = 1.12 - far * .1 + detail * .4 - pair * .26 + .45 * ease(t, unsure, 2.8);
  const x = through(t, [m("arms"), 480], [scaffold, 488], [down, 373], [reach, 375],
    [sip - .28, 368], [sip + 1.34, 212], [hunt, 212], [hunt + 1.65, 453],
    [unsure, 453], [green + .84, 155]);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.save();
  const y = 261 + 3 * sin(t * .64);
  c.translate(x, y);
  c.scale(zoom, zoom);
  // The near bank goes out of view as we come in for the last bite.
  animalCell(c, -471, 211, 532, { t: .2 * t, alpha: .22 });
  animalCell(c, -307, -343, 361, { t: .21 * t + 4, alpha: .19 });

  const membrane = outline(t, fold, shut, sealed);
  surface(c, membrane, 465, 214, pale(C.membrane, .72));
  c.save();
  c.clip(membrane);
  const built = ease(t, scaffold, Math.min(down - scaffold, 1.58));
  const shed = ease(t, down, .95), add = ease(t, up, 1.1);
  const bend = ease(t, shape, 1.24);
  const highlight = during(t, order, unsure + .58, .62);
  scaffoldRods(c, t, { fold, shut, built, shed, add, bend, highlight });
  nucleus(c, -88, 4, 158, { t: .48 * t });
  for (const [u,v,a] of [[-116,-117,-.27],[-186,66,1.1],[-66,141,.38],[42,-141,-.3],[-3,87,-.61],[-192,-56,-1.02]]) {
    const lift = u === 42 ? 8 * sin(t * .8) : 0;
    mitochondrion(c, u, v + 3 * sin(t + u) + lift, 59, { t: t + u, angle: a + .09 * sin(t + u) });
  }
  for (let j = 0; j < 3; j++) {
    const k = clamp((t - m("arms") - .2 - .94 * j) / 2.12);
    faded(c, during(k, 0, 1, .18), () => atp(c, 54 + k * 99, -109 + k * 138, 16));
  }
  c.restore();
  rim(c, membrane, C.membrane, 4.55);

  const prey = ease(t, shape + .46, 1.7);
  const first = prey * (1 - ease(t, unsure - .3, 1.6));
  faded(c, first, () => {
    const u = 320 - pull * 223, v = 68 * pull;
    if (firstClose === 1) vesicle(c, u, v);
    bacterium(c, u + (1 - prey) * 134, v + 4 * sin(1.2 * t), 122, {
      t, width: 56, colour: C.proton, angle: -.43 + .13 * sin(.89 * t) + pull * .8,
    });
  });
  const second = ease(t, unsure, Math.max(1.53, green - unsure + .36));
  faded(c, second, () => {
    if (lastClose === 1) vesicle(c, 320, 0);
    bacterium(c, 320 + (1 - second) * 148, 4 * sin(t) - (1 - second) * 53, 124,
      { t, width: 67, colour: C.ok, angle: .39 + .13 * sin(.8 * t) });
  });
  c.restore();

  faded(c, ease(pair, .45, .54), () => {
    sipSugar(c, t, sip);
    const style = { size: 26, weight: 650 };
    say(c, tr("一口一口地吸", "One sip at a time"), 753, 443, style);
    say(c, tr("一口吞下", "One gulp"), 284, 443, { ...style, alpha: ease(t, gulp) });
  });
  // The timing of the two innovations is unknown. Point out both
  // in the same living cell, without staging either one happening first.
  faded(c, during(t, order, unsure + .35), () => {
    const label = { size: 25, weight: 650 };
    const chain = `M690 149L${x + 133 * zoom} ${y - 83 * zoom}`;
    const guest = `M259 104L${x - 130 * zoom} ${y - 129 * zoom}`;
    for (const path of [chain, guest]) {
      line(c, path, C.paper, 5.5);
      line(c, path, C.inkSoft, 1.8);
    }
    say(c, tr("细胞骨架", "Framework"), 706, 149, { ...label, align: "left" });
    say(c, tr("线粒体", "Mitochondrion"), 245, 104, { ...label, align: "right" });
  });
}

// Trace the outside of each fold outwards and its lining back. At
// contact the two linings become the two halves of the vesicle instead.
function outline(t: number, fold: number, shut: number, sealed: boolean) {
  const shape = new Path2D();
  const lip = (s: number, reverse: boolean) => {
    const wave = sin(.92 * t + 2 * s) * (1 - shut);
    // Corresponding control points at rest, reaching and sealed. Both
    // sides share a vertical tangent where the two membranes part.
    const point = (x: number, y: number, u: number, v: number, a: number, b: number): Point =>
      [x + fold * (u - x) + shut * (a - u), s * (y + fold * (v - y) + shut * (b - v))];
    const points: Point[] = [
      [-253 + 21 * fold, 0], [-248, s * 130], [-163, s * (205 + wave * 8)], [-28, s * (198 + wave * 4 - fold * 12)],
      point(49,194, 95,178, 112,174), point(96,179, 183,116, 308,147), point(141,145, 296,118, 382,99),
      point(162,129, 347,119, 415,78), point(181,108, 393,133, 438,46), point(194,86, 400,101, 438,0),
    ];
    if (sealed) {
      // While the closed bulb flattens its tip moves back to the old pole.
      points[7] = [lerp(198,415, shut), s * lerp(102,78, shut)];
      points[8] = [lerp(218,438, shut), s * lerp(64,46, shut)];
      points[9] = [218 + 220 * shut, 0];
    } else points.push(
      point(202,72, 406,74, 438,0), point(210,54, 384,65, 404,0), point(214,36, 365,69, 404,0),
      point(215,30, 351,72, 404,40), point(216,25, 334,75, 367,72), point(217,19, 316,74, 320,72),
      point(218,13, 269,72, 273,72), point(218,7, 236,53, 236,40), point(218,0, 236,0, 236,0),
    );
    if (reverse) points.reverse();
    if (!reverse) shape.moveTo(...points[0]);
    for (let i = 1; i < points.length; i += 3)
      shape.bezierCurveTo(...points[i], ...points[i + 1], ...points[i + 2]);
  };
  lip(-1, false);
  lip(1, true);
  shape.closePath();
  return shape;
}

function vesicle(c: Pen, x: number, y: number) {
  const p = oval(x, y, 84, 72);
  fill(c, p, C.water);
  line(c, p, wash(C.membrane, .22), 11);
  rim(c, p, C.membrane, 3.2);
}

interface Scaffold {
  fold: number;
  shut: number;
  built: number;
  shed: number;
  add: number;
  bend: number;
  highlight: number;
}

function scaffoldRods(c: Pen, t: number, state: Scaffold) {
  const { built, shed, add, bend, fold, shut, highlight } = state;
  // Finer branches rooted beside the nucleus.
  faded(c, built * (.6 + .4 * highlight), () => {
    for (const s of [-1, 1]) {
      c.save();
      c.scale(1, s);
      c.rotate(.031 * sin(t * .72 + s));
      for (const path of [
        "M-89 78Q-92 117-49 176M-75 134L-105 158",
        "M-135 48Q-120 93-183 115M-150 93L-212 74",
        "M-61 63Q-16 129 53 159M-5 123L-6 169",
        "M-33 54Q60 68 127 135M80 98L93 135",
      ]) {
        drawn(c, path, 199, built, edge(C.machine), 5.3);
        drawn(c, path, 199, built, pale(C.machine, .58), 2.5);
      }
      c.restore();
    }
  });
  for (const s of [-1, 1]) {
    const end = lerp(-28, 116 + 64 * add + 192 * fold + 88 * shut, built);
    const tail = -28 + shed * 80;
    // The units stay put. Only those joining or departing leave the rod.
    // Beyond the rim of the prey the rod curls round the new pocket.
    const centre = (d: number): Point => {
      const h = 54 + 4 * sin(t + s) + 21 * bend - 17 * sin(d * .02 + .8 * bend);
      const arc = Math.max(0, d - 320) / 98;
      const height = lerp(h, 96, ease(d, 109, 180));
      const x = Math.min(d, 320) + (101 - 34 * shut * (1 - shut)) * sin(arc);
      return [x, s * (height * lerp(1, cos(arc), shut) - 15 * (1 - fold) * ease(d, 117, 78))];
    };
    faded(c, built * add * .64, () => {
      const [x,y] = centre(Math.min(end - 19, 309));
      const brace = `M-48 ${s * 123}Q64 ${s * (143 + bend * 16)} ${x} ${y}`;
      line(c, brace, edge(C.machine), 6);
      line(c, brace, pale(C.machine), 2.8);
    });
    for (let j = 0; j < 66; j++) {
      const d = -28 + j * 8;
      const off = clamp((tail - d) / 48), on = clamp((d - end) / 42);
      const k = off + on;
      if (k >= 1) continue;
      const [x,y] = centre(d);
      const free = (off - on) * s * (36 + 24 * cos(7 * j + t));
      const shade = k > .1 ? C.machine : mix(C.machine, C.membrane, .37);
      const alpha = off ? during(shed, 0, 1, .22) : during(built, 0, 1) + during(add, 0, 1);
      faded(c, built * (1 - k ** 2) * lerp(1, alpha, ease(k, .02, .14)), () =>
        bead(c, x + k * 10 * sin(2 * j), y + free + (j % 2 ? 2.3 : -2.3), 6.8, shade));
    }
  }
}

function sipSugar(c: Pen, t: number, sip: number) {
  const x = 758, y = 259 + sin(t * 1.44) * 3;
  bacterium(c, x, y, 272, { colour: C.proton, t, width: 143 });
  // A narrow, protein-lined passage through the wall.
  c.save();
  c.translate(x, y - 65 - 1.6 * sin(t));
  c.fillStyle = C.water;
  c.fillRect(-16, -9, 32, 21);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const flank = "M14-12Q22-20 28-11Q32-4 26 3Q31 15 22 17Q12 20 13 9Z";
    fill(c, flank, pale(C.machine, .36));
    line(c, flank, edge(C.machine), 1.7);
    line(c, "M17-8Q21-3 17 5", C.paper, 2);
    c.restore();
  }
  c.restore();
  for (let j = 0; j < 8; j++) {
    const k = clamp((t - sip + .76 - j * .69) / 2.44);
    const drift = 18 * sin(t * 2 + j) * (1 - ease(k, .22, .4));
    glucose(c, x + drift, y - 200 + k * 189, 25, { t, alpha: during(k, 0, 1, .19) });
  }
}
