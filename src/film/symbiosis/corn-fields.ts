// A view down the seed rows, then the same landscape at national scale.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, ground, mix, say, wash } from "../kit";
import { honey, umber } from "../replicators/corn-art";
import { grass, loop, pine, tuft } from "./corn-art";

const straw = mix(C.energy, C.paper, .56);
const russet = mix(C.selfish, umber, .38);
const { sin, cos, PI } = Math;
const rowX = (i: number, y: number) => 480 + 194 * i + (y - 270) * (.31 + .078 * i);
const head = "M0 1Q1-14-1-45M0-16Q-9-32-19-32M0-12Q7-27 17-31M0-23L11-39M0-21L-11-40M0-7Q-7-22-17-22";
function panicle(c: Pen) {
  line(c, head, umber, 5.5);
  line(c, head, straw, 3.5);
  c.setLineDash([.6, 2.7]);
  line(c, head, wash(honey, .58), 4.4);
  c.setLineDash([]);
}

function rows() {
  return cached("rows", () => plate(960, 540, c => {
    c.drawImage(ground("earth"), 0, 0, 960, 540);
    const rng = brushRandom(210);
    for (let row = -3; row <= 3; row++) {
      const far = rowX(row, -40), near = rowX(row, 580);
      const donor = Math.abs(row) > 1;
      const d = `M${far} -40L${near} 580`;
      line(c, d, wash(umber, .24), 155);
      line(c, d, wash(pine, .53), 116);
      for (let y = 0; y < 660; y += 17) {
        const x = rowX(row, y - 28);
        c.save();
        c.translate(x + 24 * (rng() - .5), y + 37);
        c.scale(.8, 1);
        tuft(c, 0, 0, 1.9 + rng() * .74, donor ? grass : mix(C.ok, C.ink, .12), 10 + Math.floor(8060 * rng()));
        c.restore();
      }
      if (!donor) continue;
      for (let y = 12; y < 615; y += 54) {
        c.save(); c.translate(rowX(row, y), y); c.rotate(-.3 + .22 * rng());
        panicle(c);
        c.restore();
      }
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .39);
  }));
}

// From this high up we see the hat brim and shoulders, with one
// sleeve reaching across. Place the wrist in field coordinates so the
// worker's sway doesn't pull the fingers off the stem.
function picker(c: Pen, x: number, y: number, stride: number, reach: number) {
  c.save(); c.translate(x - 47, y + 19);
  const angle = -.26 + .05 * sin(stride);
  c.rotate(angle);
  for (const s of [-1, 1]) {
    line(c, `M${s * 5} 14l${s * 2} ${14 + 7 * s * sin(stride)}`, C.ink, 10);
  }
  const shirt = "M-19 0Q-15-13 9-9L20-3L11 15L10 23Q0 28-10 21Z";
  fill(c, shirt, C.selfish); line(c, shirt, umber, 2);
  line(c, "M-15 0Q-21 12-16 20", C.selfish, 9);
  line(c, "M-9 5L-5 21M-4 17L-2 22M9 14L7 20M-19 9L-18 16", wash(umber, .68), 1.6);
  const u = 47 - 10 * reach, v = -19 - 28 * reach;
  const arm = `M12-3Q30 ${-3 - reach * 12} ${u * cos(angle) + v * sin(angle)} ${v * cos(angle) - u * sin(angle)}`;
  line(c, arm, umber, 11); line(c, arm, mix(honey, C.paper, .48), 7);
  line(c, `M12-3l17 ${-reach * 11}`, C.selfish, 11);
  const hat = new Path2D();
  hat.ellipse(0, -8, 19, 14.5, -.25, 0, 2 * PI);
  fill(c, hat, straw); line(c, hat, umber, 1.8);
  const stitching = new Path2D();
  stitching.ellipse(0, -8, 16, 12, -.25, 0, 2 * PI);
  line(c, stitching, wash(umber, .53), .77);
  dot(c, 0, -11, 11, umber); dot(c, 0, -13, 10, mix(C.energy, C.paper, .36));
  c.restore();
}

export function detassel(c: Pen, t: number, m: Moments) {
  const start = m("corn", "得派人", "send people");
  const pull = m("corn", "把它自己的穗子", "pulling off");
  const change = m("corn", "用上这一种", "With this kind");
  const bare = ease(t, change, .85);
  const walk = clamp((t - start) / (pull - start));
  c.drawImage(rows(), 0, 0, 960, 540);
  for (let row = -1; row <= 1; row++) {
    const hand = 209 + row * 34, step = 84;
    // Walk down the middle of the bare aisle. The tassels grow
    // within arm's reach along the near edge of the row on the right.
    const tasselX = (v: number) => rowX(row - .5, v + 19) + 47;
    const delay = .11 * (row + 1);
    const pluck = clamp((t - pull - delay) / (change - pull - delay)) * 3;
    const phase = pluck % 1;
    const release = .5 - .5 * cos(PI * clamp((phase - .45) / .55));
    const grip = ease(phase, 0, .41) * (1 - release);
    const advance = Math.min(2, Math.floor(pluck) + release);
    const distance = (walk - 1) * 1.5 + advance;
    const y = hand + distance * step;
    for (let i = 0; i < 3; i++) {
      const v = hand + i * step;
      const k = clamp(pluck - i);
      const lifted = ease(k, 0, .41), drop = ease(k, .45, .45);
      const x = tasselX(v);
      faded(c, 1 - drop, () => {
        c.translate(x - 10 * lifted + 46 * drop, v - lifted * 28 + 46 * drop);
        c.rotate(-.2 + .94 * lifted + 1.8 * drop);
        c.scale(1.2, 1.2);
        panicle(c);
      });
    }
    faded(c, (1 - bare) * ease(t, start), () => picker(c, tasselX(y), y, distance * 4 * PI, grip));
    // The pollen rows along either side stay intact in both cases.
    if (bare > 0) {
      for (let i = 0; i < 76; i++) {
        const u = (t * .33 + i * .618) % 1;
        const y = (i * 47 % 550) + 9 * sin(t + i);
        dot(c, rowX(row - 1, y) + u * 220, y, 2, wash(straw, bare * sin(u * PI)));
      }
    }
  }
}

// Contiguous US, Natural Earth 1:110m (public domain), Albers projection.
const coast = new Path2D(`M119,103 177,118 228,127 339,136 357,136 357,131 360,131 365,140 388,146 395,144 407,147 392,157 386,165 395,162 401,166 422,153
419,160 431,165 448,160 461,168 432,175 424,189 426,190 433,181 427,208 433,229 441,225 444,218 439,196 446,181 448,185 451,172
466,178 468,190 464,199 471,192 475,193 479,206 471,224 483,226 506,211 512,202 510,197 530,193 536,187 533,181 544,167 574,159
582,145 582,134 586,123 589,125 594,121 599,124 605,141 615,150 591,173 589,192 594,198 598,197 596,192 600,194 600,198 574,211
567,217 580,211 584,212 571,220 565,221 565,219 563,224 566,224 566,233 561,245 554,239 561,252 556,270 556,260 550,256 546,245
550,259 543,258 550,261 553,273 556,274 563,291 558,302 548,308 543,317 533,324 532,329 522,339 513,355 512,365 537,412 537,434
525,430 520,428 505,409 502,404 504,395 489,379 484,377 472,384 458,376 422,382 428,393 425,395 409,396 400,390 390,392 382,389
365,394 337,415 334,421 336,441 332,441 314,434 309,418 302,411 293,393 286,388 276,387 268,397 259,393 254,388 248,373 234,357
215,355 214,360 183,356 145,333 146,331 120,328 119,321 109,305 89,292 90,285 84,269 81,246 74,228 76,217 73,209 81,188
81,177 97,144 101,127 101,109 103,107 114,115 115,128 118,125 119,103Z`);

function farmland(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  fill(c, coast, mix(C.paper, C.energy, .14));
  c.save(); c.clip(coast);
  bloom(c, 201, 322, 154, 141, umber, .19, 44);
  bloom(c, 437, 212, 210, 167, C.ok, .18, 6);
  bloom(c, 498, 353, 94, 88, C.energy, .18, 4);
  const rng = brushRandom(1284);
  for (let i = 0; i < 290; i++) {
    const x = 115 + 120 * rng(), y = 90 + 292 * rng();
    line(c, `M${x} ${y}l${rng() * 12} ${rng() * 19}`, wash(umber, .12), 1);
  }
  line(c, "M378 167C384 195 414 209 396 233Q384 249 411 274C428 307 374 340 411 390", wash(C.membrane, .58), 2.1);
  grain(c, coast, .57);
  c.restore();
  line(c, coast, umber, 2.2);
}

// One hundred representative plots, not a claim about individual counties.
function plots(c: Pen, share: number, spread: number) {
  const rng = brushRandom(793);
  let n = 0;
  for (const [row, count] of [3, 6, 8, 12, 14, 17, 13, 8, 6, 5, 4, 4].entries()) {
    const left = [351, 315, 302, 278, 278, 273, 292, 362, 390, 406, 419, 413][row];
    for (let col = 0; col < count; col++) {
      const x = left + 13.6 * col, y = 173 + 14 * row;
      const same = (37 * n++ + 5) % 100 < 86;
      const lit = same ? ease(share, rng() * .55, .39) : 0;
      const brown = same ? ease(spread, .72 * (11 - row) / 11 + .11 * rng(), .17) : 0;
      const base = mix(C.paper, C.dead, .26);
      const green = mix(C.ok, grass, rng() * .68);
      const colour = mix(mix(base, green, lit), mix(umber, C.proton, rng() * .5), brown);
      c.save(); c.translate(x, y);
      c.fillStyle = colour; c.fillRect(0, 0, 12.8, 13.1);
      c.translate(6.4, 6.6); c.rotate(.5 * PI * (col % 2));
      line(c, "M-4-5V5M0-5V5M4-5V5", wash(C.paper, .24), .85);
      c.restore();
    }
  }
}

export function country(c: Pen, t: number, m: Moments, loss = false) {
  const share = ease(t, m("corn", "超过八成五", "more than eighty-five"), 1.82);
  const start = m("blight", "从南到北", "and field after field");
  const year = m("blight", "那一年", "That year");
  const spread = loss ? clamp((t - start) / (year - start + .31)) : 0;
  const harvest = ease(t, year);
  const lost = ease(t, m("blight", "少收了", "lost about"), .76);
  c.drawImage(cached("map", () => plate(960, 540, farmland)), 0, 0, 960, 540);
  plots(c, share, spread);
  const x = 764;
  say(c, "1970", 124, 60, { size: 38, weight: 700, halo: false });
  if (!loss) {
    say(c, tr("美国的杂交玉米", "U.S. hybrid corn"), x, 116, {
      size: 27, weight: 640, alpha: ease(t, m("corn", "美国的杂交玉米", "hybrid corn in America")),
    });
    say(c, "> 85%", x, 202, { size: 65, weight: 710, color: pine, alpha: ease(share, 0, .19) });
    faded(c, ease(t, m("corn", "带的都是同一种", "carried the very same")), () => {
      mitochondrion(c, x, 333, 228, { t });
      loop(c, x - 76, 328, 13, 1);
      say(c, tr("同一种线粒体", "Same mitochondria"), x, 427, { size: 23, weight: 620 });
    });
    return;
  }
  faded(c, 1 - harvest, () => {
    const y = 393 - 224 * spread;
    line(c, `M691 408V${y}m-11 17l11-17 11 17`, russet, 4.5);
    say(c, tr("南", "South"), 691, 440, { size: 24 });
    say(c, tr("北", "North"), 691, 132, { size: 24 });
  });
  faded(c, harvest, () => {
    say(c, tr("全美玉米收成", "U.S. corn harvest"), x, 161, { size: 27, weight: 630 });
    const w = 267, l = x - w / 2;
    c.fillStyle = mix(C.selfish, C.paper, .76); c.fillRect(l, 215, w, 52);
    c.fillStyle = C.energy; c.fillRect(l, 215, w * (1 - .15 * lost), 52);
    c.strokeStyle = umber; c.lineWidth = 1.8; c.strokeRect(l, 215, w, 52);
    faded(c, lost, () => {
      c.beginPath(); c.rect(l + w * (1 - .15 * lost), 216, w * .15 * lost, 50);
      c.clip();
      for (let i = 0; i < 10; i++) line(c, `M${x + 84 + i * 5.6} 268l10 -54`, russet, 1.5);
    });
    faded(c, lost, () => {
      say(c, "≈ −15%", x, 341, { size: 59, weight: 720, color: russet });
    });
  });
}
