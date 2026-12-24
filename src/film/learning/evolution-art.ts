// A family in a lymph node, and the much older family beside it.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { outline } from "../battery/scale-body";
import { blue, edge, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { antibody, bCell } from "./binding";

const { sin, cos, PI } = Math;
type Point = [number, number];
const root: Point = [0, 386];
const tiers: Point[][] = [
  [root],
  [[-73, 290], [62, 286]],
  [[-141, 226], [-35, 188], [47, 201], [135, 223]],
  [[-179, 183], [-123, 157], [-71, 144], [-13, 133], [42, 139], [92, 154], [143, 154], [187, 179]],
  [[-193, 101], [-144, 69], [-94, 48], [-62, 93], [-27, 47], [15, 81],
    [66, 67], [102, 108], [149, 78], [193, 119]],
];
const parents = [[0, 0], [0, 0, 1, 1], [0, 0, 1, 1, 2, 2, 3, 3], [1, 1, 2, 2, 3, 3, 5, 5, 6, 6]];
const extinct = (tier: number, i: number) => tier === 3 && [0, 4, 7].includes(i);
const bark = mix(C.ink, C.energy, .34);

function limb(a: Point, b: Point) {
  const [x, y] = a, [u, v] = b;
  const path = new Path2D();
  path.moveTo(x, y);
  path.bezierCurveTo(x + (u - x) * .21, lerp(y, v, .55), lerp(x, u, .98), lerp(y, v, .34), u, v);
  return path;
}

// The trunks fork in the same places. The old tree has a much finer tracer
// of twigs beyond the last split that we can still follow with our eyes.
function oldTree() {
  return plate(550, 450, c => {
    c.translate(275, 43);
    const rng = brushRandom(97);
    const deep = mix(C.ok, C.ink, .42);
    const leaf = new Path2D("M0 0Q-12-11 1-26Q13-9 0 0Z");
    for (const [u, v] of [...tiers[3], ...tiers[4]]) {
      for (let i = 0; i < 21; i++) {
        const a = rng() * 2 * PI, r = Math.sqrt(rng());
        const x = u + 37 * r * cos(a), y = v + 29 * r * sin(a);
        bloom(c, x, y, 16 + 27 * rng(), 13 + 18 * rng(), [C.ok, C.energy, deep][i % 3], .135, 33 + i);
      }
    }
    const trunk = new Path2D("M-103 393C-38 381-16 372-23 333Q-24 318-47 307Q-13 303-5 314Q7 299 49 306Q10 319 16 344C22 376 51 379 95 390Q62 394 20 382L-23 400L-10 386Z");
    fill(c, trunk, bark);
    const fork: Point = [-3, 321];
    for (let j = 1; j < tiers.length; j++) {
      tiers[j].forEach((p, i) => {
        const a = j === 1 ? fork : tiers[j - 1][parents[j - 1][i]], path = limb(a, p);
        const w = 32 * .58 ** j, len = Math.hypot(p[0] - a[0], p[1] - a[1]);
        for (let n = 0; n < 12; n++) drawn(c, path, len * 1.1, 1 - n / 12, bark, w * (1 + .066 * n));
        for (let n = 0; n < 6; n++) {
          c.save();
          c.translate(w * (n - 3) * .114, 0);
          drawn(c, path, len * 1.09, .61 + n / 17, wash(n % 2 ? C.energy : C.ink, .4), w * .056);
          c.restore();
        }
        if (j < 3) return;
        for (let q = 0; q < 14; q++) {
          const angle = (rng() - .5) * 3.5, h = 16 + 38 * rng();
          const x = p[0] + h * sin(angle), y = p[1] - h * cos(angle);
          line(c, limb(p, [x, y]), bark, .85 + rng());
          for (let k = -1; k <= 1; k++) {
            c.save();
            c.translate(x, y);
            c.rotate(angle + k * 1.1);
            const scale = .38 + .47 * rng();
            c.scale(scale, scale);
            const colour = mix(deep, C.energy, .08 + .59 * rng() - .18 * y / 250);
            fill(c, leaf, wash(colour, .88));
            line(c, leaf, deep, .74);
            line(c, "M0 0Q-2-8 1-22", wash(C.paper, .59), .86);
            c.restore();
          }
        }
      });
    }
    c.save(); c.clip(trunk);
    bloom(c, -18, 355, 18, 51, C.energy, .24, 81);
    for (let i = 0; i < 19; i++) {
      const x = rng() * 34 - 17;
      line(c, `M${x * 4} 390Q${x - 8} 380 ${x} 341T${x * 4} 298`, wash(i % 3 ? C.ink : C.energy, .39), .5 + rng());
    }
    grain(c, trunk, .46);
    c.restore();
    bloom(c, 9, 393, 129, 7, bark, .16, 44);
  });
}

function family(c: Pen, t: number, divide: number, change: number, grow: number, weeks: number) {
  const age = (tier: number, i: number) => tier === 4 && [2, 3, 8, 9].includes(i) ? 2 + weeks : grow;
  for (let tier = 1; tier < tiers.length; tier++) {
    tiers[tier].forEach((p, i) => {
      const k = tier === 1 ? divide : ease(age(tier, i), tier - 2, 1);
      const a = tiers[tier - 1][parents[tier - 1][i]];
      const d = limb(a, p), length = Math.hypot(p[0] - a[0], p[1] - a[1]) * 1.15;
      const last = extinct(tier, i);
      const ink = last ? C.dead : C.membrane;
      const width = 10 - tier * 2;
      drawn(c, d, length, k, edge(ink), width + 1.6);
      drawn(c, d, length, k, mix(ink, C.water, .26), width);
      if (k === 1) dot(c, ...p, width * .88, edge(ink));
    });
  }
  const fork = ease(grow, 0, .86);
  bCell(c, ...root, lerp(110, 32, ease(divide, 0, .55)), { t });
  for (const [i, [x, y]] of tiers[1].entries()) {
    const r = lerp(77 * ease(divide, .25, .75), 23, fork), u = x * divide, v = lerp(root[1], y, divide);
    const tip = i && change > .5 ? "point" : "round";
    bCell(c, u, v, r, { t: t + i, tip, alpha: ease(divide, 0, .32) });
    faded(c, (1 - fork) * ease(divide, .72, .28), () => {
      const cy = v - r * 1.18;
      antibody(c, u, cy, 69 * divide, { t, tip });
      if (i) ring(c, u + 26.5, cy - 24, 14.5, 15.5, change, C.proton);
    });
  }
  for (let tier = 2; tier <= 4; tier++) tiers[tier].forEach(([x, y], i) => {
    const sprout = ease(age(tier, i), tier - 1.4, .4);
    const tip = i % 3 === 0 ? "step" : i % 3 === 1 ? "round" : "point";
    const size = tier === 4 ? 32 : lerp(43, 19, clamp(grow - tier + 1));
    const die = extinct(tier, i) ? ease(grow, 2.18, .59) : 0;
    bCell(c, x, y, size * (1 - die * .79), { t: t + i, tip, alpha: sprout * (1 - die) });
  });
}

// The viewer's silhouette from episode three. The hand is traced from the
// public-domain US Navy photograph by Brian Morales, 131111-N-YB753-253,
// reflected to put the left fingertips on the right side of the neck.
function touch(c: Pen, k: number) {
  c.save();
  c.translate(453 + 53 * (1 - k), 193 + 72 * (1 - k));
  c.rotate(.24 + (1 - k) * .27);
  c.scale(-.177, .177);
  c.translate(-603, -122);
  const hand = new Path2D(`M-552 1360C-449 821-241 353 34 191L151 135Q203 109 219 81
    Q247 54 354 48L415 34L496 22Q545 14 544 48Q600 53 578 79Q576 94 524 112
    L483 131Q528 120 568 110Q612 109 603 135Q603 156 544 168
    Q591 167 570 195Q566 209 527 222L423 264Q296 312 231 308L121 374
    Q-95 562-135 1360Z`);
  const shade = new Path2D("M72 315L231 277Q407 274 571 190Q487 249 348 296L229 308L116 379L39 502Z");
  fill(c, hand, mix(C.ink, C.membrane, .24));
  c.save(); c.clip(hand);
  fill(c, shade, wash(C.ink, .48));
  bloom(c, 291, 69, 342, 134, C.machine, .27, 33);
  bloom(c, -303, 669, 266, 460, C.membrane, .29, 84);
  grain(c, hand, .44);
  c.restore();
  line(c, hand, C.water, 8);
  line(c, "M545 48Q501 65 467 69L410 86M484 130Q457 131 442 142M550 167L501 185Q471 185 452 196", wash(C.water, .8), 6);
  c.restore();
}

function neck(c: Pen, t: number, hand: number, swelling: number) {
  c.save();
  c.translate(222, 262);
  c.scale(1.49, 1.49); c.translate(-438, -184);
  const body = outline(.5 + .4 * sin(2 * t));
  fill(c, body, mix(C.machine, C.membrane, .29));
  c.save(); c.clip(body);
  bloom(c, 461, 145, 79, 120, C.water, .25, 18);
  bloom(c, 365, 174, 76, 147, C.ink, .49, 7);
  bloom(c, 476, 350, 73, 108, C.membrane, .78, 33);
  grain(c, body, .64);
  c.restore();
  line(c, body, C.inkSoft, 1.5);
  line(c, "M397 264Q411 257 430 257", C.paper, 11);
  line(c, "M409 260L418 258", mix(C.energy, C.paper, .52), 8);
  touch(c, hand);
  dot(c, 446, 182, 4.7 + 3.5 * swelling, C.energy);
  line(c, oval(446, 182, 5.5 + 3.5 * swelling), C.paper, 1.55);
  c.restore();
  drawn(c, "M251 254Q394 276 545 236", 317, swelling, blue, 1.7);
  say(c, tr("淋巴结", "Lymph node"), 417, 277, { size: 22, alpha: swelling, weight: 620 });
}

export function trees(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("evolution", zh, en);
  const start = m("evolution"), mistake = at("会抄错", "They make mistakes");
  const scarce = at("位子又不够分", "there isn't room"), question = at("这不就是", "Doesn't that");
  const old = at("花了几十亿年", "The thing that took"), weeks = at("几个星期", "in a few weeks");
  const shot = at("打完疫苗", "When your lymph nodes"), node = at("淋巴结有点肿", "lymph nodes swell");
  const race = at("里面就在比", "there's a race"), win = m("lottery");
  const divide = ease(t, start, mistake - start + .17), change = ease(t, mistake, .56);
  const zoomOut = ease(t, scarce, question - scarce + .87);
  const inside = at("在你的脖子底下", "in your neck");
  const more = ease(t, inside, weeks - inside + .53);
  const compare = ease(t, question, old - question + .27), person = ease(t, shot, 1);
  const focus = ease(t, win, 1.65);
  const growth = 3 * clamp((t - scarce) / (old - scarce + .22));
  const cx = 480 + compare * 222, cy = lerp(386 - 112 * divide, 264, zoomOut);
  // The edges of the crowd from the preceding race recede as the
  // genealogy comes into view.
  faded(c, .43 * (1 - zoomOut), () => {
    for (const [x, y, r] of [[-37, 79, 242], [41, 471, 182], [937, 105, 186], [989, 435, 255]]) {
      bCell(c, x + 7 * sin(t + r), y + 7 * cos(t + x), r, { t: t + x, angle: .13 * sin(t + x) });
    }
  });
  faded(c, (1 - person) * ease(t, old, 1.15), () => {
    c.drawImage(cached("old-tree", oldTree), -3, 18, 474, 389);
    say(c, tr("几十亿年", "Billions of years"), 235, 449, { size: 34, weight: 650, color: bark });
  });
  const leave = 1 - ease(t, win, .73);
  faded(c, leave * person, () => neck(c, t, ease(t, shot, 1.34), ease(t, node, .9)));
  faded(c, leave, () => {
    c.translate(cx, 270);
    const s = lerp(2.61 - .71 * divide, 1, zoomOut);
    c.scale(s, s); c.translate(0, -cy);
    family(c, t, divide, change, growth, more);
  });
  faded(c, leave, () => {
    const term = at("进化吗", "evolution?");
    say(c, tr("进化", "Evolution"), cx, 449, { alpha: during(t, term, weeks, .61), size: 34, weight: 650, color: blue });
    say(c, tr("几个星期", "A few weeks"), cx, 449, { alpha: ease(t, weeks), size: 34, weight: 650, color: blue });
  });
  // Follow a descendant out of the crown. Leave the key untested as
  // the narrator asks whether winning says anything about its shape.
  const lift = ease(t, race, win - race);
  faded(c, lift, () => {
    const close = ease(t, m("lottery", "在电脑里比一比", "Let's try it"), 1.64);
    const x = lerp(cx + 47, 276 - 24 * close, focus), y = lerp(207, 257, lift);
    const r = 19 + lift * 68 + focus * (162 - 56 * close);
    bCell(c, x, y, r, { t, tip: "point" });
    faded(c, ease(focus, .57, .43), () => {
      const a = x + r * .64, b = 565 - 85 * close;
      line(c, `M${a} 243L${b} 99M${a} 262L${b} 397`, wash(blue, .61), 1.3);
      antibody(c, 711 - 68 * close, 260 + 4 * sin(t * 1.4), 309 + 24 * close, { t, tip: "point", angle: .095 + .42 * close });
    });
  });
}
