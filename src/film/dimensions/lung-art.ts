import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { artery, passenger } from "./blood-artery";
import { SAC, sac } from "../battery/scale-inside";
import { capillary, redBloodCell } from "../cells";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { oxygen } from "../membrane";
import type { Plan } from "./lung";

const red = mix(C.selfish, C.ink, .48), blue = mix(C.membrane, C.ink, .49);
type Point = [number, number];

// The same five air sacs as in the third film, here with the capillary
// bed visible. A window in the mesh leaves the air space open to view.
function cluster() {
  return cached("cluster", () => plate(576, 758, c => {
    c.translate(288, 602);
    c.scale(.64, .64);
    c.translate(-SAC.x, -SAC.y);
    sac(c, 1);
    c.translate(SAC.x, SAC.y);
    c.lineCap = "butt";
    line(c, "M0 -950V-774", red, 116);
    line(c, "M0 -950V-774", mix(C.selfish, C.paper, .5), 108);
    line(c, "M0 -950V-768", mix(C.membrane, C.paper, .86), 87);
    const sacs = [[-150,-420,140],[180,-420,146],[-250,-210,165],[262,-196,158],[0,0,200]];
    c.save();
    c.globalCompositeOperation = "source-atop";
    for (const [x, y, r] of sacs) {
      bloom(c, x + .32 * r, y + .61 * r, r * .93, r * .53, C.membrane, .28, r);
      bloom(c, x - .47 * r, y + .2 * r, r * .49, r, C.membrane, .15, r + 42);
      bloom(c, x, y - .18 * r, r * .64, r * .72, C.card, .53, r + 75);
    }
    grain(c, new Path2D("M-450 -950H450V220H-450Z"), .32);
    c.restore();
    c.lineCap = "round";
    const feed = "M-71 -996C-56 -614 -88 -551 -165 -542C-300 -514 -212 -397 -329 -348Q-460 -288 -386 -125Q-368 -87 -317 -66C-220 -29 -240 63 -169 108";
    const drain = "M68 -996C91 -609 46 -572 178 -560C275 -544 258 -385 333 -333C440 -263 430 -109 326 -66C239 -30 241 53 169 113";
    for (const [d, ink] of [[feed, mix(red, C.machine, .65)], [drain, C.selfish]] as const) {
      line(c, d, red, 24);
      line(c, d, ink, 18);
      line(c, d, wash(C.paper, .47), 5.5);
    }
    for (const [x, y, r] of sacs) {
      c.save();
      c.translate(x, y);
      c.scale(r / 100, r / 100);
      web(c, r);
      c.restore();
    }
    // The stems disappear into the air as the sacs unfurl.
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 10; i++) bloom(c, 0, -928, 223, 176, C.paper, .94, 53 + i);
  }));
}

// Join staggered rows of capillary loops. They crowd together where
// they turn away around the sac and spread apart on the face towards us.
function web(c: Pen, seed: number) {
  const rand = brushRandom(seed * 83);
  const loops = new Path2D(), rim = new Path2D(), cuts = new Path2D();
  const rows: Point[][] = [];
  for (let i = 0; i < 4; i++) {
    const row: Point[] = [];
    const path = i === 0 ? rim : loops;
    for (let j = 0; j < 25; j++) {
      const a = -3.72 + (j + .43 * (i % 2) + .24 * rand()) * .175;
      const r = [101,94,82,66][i] + (rand() - .5) * (4 + 3 * i);
      const pt: Point = [Math.cos(a) * r, -Math.sin(a) * r];
      row.push(pt);
    }
    path.moveTo(...row[0]);
    for (let j = 1; j < row.length; j++) {
      const [x, y] = row[j - 1], [a, b] = row[j];
      const [px, py] = row[Math.max(0, j - 2)], [nx, ny] = row[Math.min(row.length - 1, j + 1)];
      path.bezierCurveTo(x + (a - px) / 6, y + (b - py) / 6, a - (nx - x) / 6, b - (ny - y) / 6, a, b);
    }
    rows.push(row);
    if (!i) continue;
    for (let j = 0; j < 25; j++) {
      if ((j + i) % 2 && j && j < 24) continue;
      const [x, y] = rows[i - 1][j], [a, b] = row[j];
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo((x + a) / 2 + 7 * rand() - 3, (b + y) / 2, a, b);
    }
  }
  loops.addPath(cuts);
  for (const [p, w] of [[loops, 2.4], [rim, 4.3]] as const) {
    line(c, p, red, w + 1.1);
    line(c, p, mix(C.selfish, C.paper, .28), w);
    line(c, p, wash(C.paper, .55), .57);
  }
}

// Project a doubles court from the side, with the far tramline foreshortened.
function court(u: number, v: number): Point {
  return [480 + (u - .5) * (570 + 130 * v) + (v - .5) * 217, 267 + (v - .5) * 248 - (u - .5) * (97 + 61 * v)];
}

function courtShape() {
  const shape = new Path2D();
  for (const [u, v] of [[0,0],[1,0],[1,1],[0,1]]) shape.lineTo(...court(u, v));
  shape.closePath();
  return shape;
}

function sheet() {
  return cached("lining", () => plate(W, H, c => {
    const cloth = courtShape();
    fill(c, cloth, mix(C.paper, C.membrane, .16));
    c.save();
    c.clip(cloth);
    bloom(c, 442, 307, 321, 191, C.membrane, .21, 35);
    bloom(c, 213, 215, 200, 175, C.selfish, .26, 7);
    bloom(c, 764, 360, 324, 183, C.selfish, .21, 16);
    const rand = brushRandom(53);
    for (let i = 0; i < 800; i++) {
      const [x, y] = court(rand(), rand());
      const patch = new Path2D();
      patch.ellipse(x, y, 11 + rand() * 9, 7 + rand() * 7, -.2, 0, 7);
      fill(c, patch, wash(C.paper, .12));
      line(c, patch, wash(C.selfish, .14), 1);
    }
    grain(c, cloth, .25);
    c.restore();
    line(c, cloth, red, 2.1);
  }));
}

function markings() {
  return cached("court", () => plate(W, H, c => {
    const field = courtShape();
    const teal = mix(C.ok, C.membrane, .35);
    fill(c, field, teal);
    c.save();
    c.clip(field);
    bloom(c, 238, 226, 347, 216, C.water, .25, 13);
    bloom(c, 670, 273, 284, 205, C.ink, .29, 21);
    bloom(c, 653, 118, 190, 94, C.ok, .52, 34);
    grain(c, field, .47);
    c.restore();
    const rules = new Path2D(field);
    for (const d of [0, 1]) {
      const service = .5 + (2 * d - 1) * 1.98 / 13.4;
      for (const u of [service, Math.abs(d - .76 / 13.4)]) {
        rules.moveTo(...court(u, 0)); rules.lineTo(...court(u, 1));
      }
      const v = Math.abs(d - .46 / 6.1);
      rules.moveTo(...court(0, v)); rules.lineTo(...court(1, v));
      rules.moveTo(...court(d, .5)); rules.lineTo(...court(service, .5));
    }
    line(c, rules, C.card, 3);
    line(c, field, blue, 1.3);

    const net = (u: number, v: number): Point => {
      const [x, y] = court(.5, u);
      return [x, y - (81 - 4 * Math.sin(Math.PI * u)) + 40 * v];
    };
    const mesh = new Path2D();
    for (let i = 0; i <= 45; i++) {
      mesh.moveTo(...net(i / 45, 0)); mesh.lineTo(...net(i / 45, 1));
    }
    for (let i = 0; i <= 7; i++) {
      mesh.moveTo(...net(0, i / 7)); mesh.quadraticCurveTo(480, 194 + 40 * i / 7, ...net(1, i / 7));
    }
    line(c, mesh, C.ink, 1.16);
    for (const u of [0, 1]) {
      const [x,y] = court(.5, u);
      line(c, `M${x} ${y}v-81`, C.ink, 6);
      dot(c, x, y, 4.6, C.ink);
    }
    line(c, "M371.5 62Q480 194 588.5 310", C.ink, 5.5);
    line(c, "M371.5 62Q480 194 588.5 310", C.card, 3.3);
  }));
}

function shuttle(c: Pen) {
  c.save();
  c.translate(165, 406);
  c.rotate(-.78);
  for (let i = -4; i <= 4; i++) {
    c.save();
    c.translate(i * 3, -8);
    c.rotate(.083 * i);
    const feather = "M0 1V-31C-6 -34 -10 -59 -6 -69L0 -76Q14 -63 4 -32L0 -30";
    fill(c, feather, i < 0 ? C.water : C.card);
    line(c, feather, C.inkSoft, 1.3);
    line(c, "M0 -14V-68M0 -49L5 -56M0 -57L4 -63", C.machine, 1.2);
    c.restore();
  }
  line(c, "M-19 -25Q0 -20 19 -25M-22 -35Q0 -30 22 -35", blue, 2.3);
  const cork = "M-15 -11H15V0C15 21 -15 21 -15 0Z";
  fill(c, cork, mix(C.paper, C.energy, .24));
  line(c, cork, C.ink, 1.8);
  line(c, "M-13 -6H13", C.ink, 6);
  c.restore();
}

export function lining(c: Pen, t: number, p: Plan, tilt: number) {
  const settle = ease(t, p.flat, .72);
  const open = ease(t, p.flat + .34, Math.max(1.36, p.court - p.flat - .36));
  const lines = ease(t, p.court, .44) * (1 - ease(tilt, 0, .53));
  faded(c, 1 - settle, () => {
    for (const [x, y, scale, turn, alpha] of [[63,132,.52,-.38,.21],[673,96,.51,.47,.15],
      [119,392,.73,.32,.38],[679,347,.73,-.41,.15]]) {
      faded(c, alpha, () => {
        c.translate(x, y); c.scale(scale, scale); c.rotate(turn);
        c.drawImage(cluster(), -288, -602, 576, 758);
      });
    }
  });
  faded(c, ease(open, 0, .05), () => {
    c.translate(480, 267 - 37 * tilt);
    c.transform(1 + .96 * tilt, .024 * tilt, -.93 * tilt, 1 - .884 * tilt, 0, 0);
    c.translate(-480, -267);
    // The leading fold uncurls as it travels. The exposed lining behind
    // it stays in the very same perspective as the court.
    const fold = new Path2D();
    fold.moveTo(...court(0, 0));
    const [x, y] = court(open, 0), [u, v] = court(open, 1);
    fold.lineTo(x, y);
    const bend = 45 * Math.sin(Math.PI * open);
    const edge = new Path2D();
    edge.moveTo(x, y);
    for (let i = 0; i < 4; i++) {
      const mid = (i + .5) / 4;
      for (const path of [fold, edge]) path.quadraticCurveTo(
        lerp(x, u, mid) + bend, lerp(y, v, mid) - bend * .5, ...court(open, (i + 1) / 4));
    }
    fold.lineTo(...court(0, 1)); fold.closePath();
    c.save(); c.clip(fold);
    c.drawImage(sheet(), 0, 0, W, H);
    c.restore();
    faded(c, Math.sin(Math.PI * open), () => {
      line(c, edge, red, 14);
      line(c, edge, mix(C.selfish, C.paper, .42), 10);
      line(c, edge, C.paper, 3);
    });
    faded(c, lines, () => c.drawImage(markings(), 0, 0, W, H));
  });
  faded(c, lines, () => shuttle(c));
  faded(c, 1 - ease(open, .03, .39), () => {
    const [x, y] = court(open, .5);
    c.translate(lerp(390, x, settle), lerp(346, y + 42, settle));
    const scale = .92 * (1 + .029 * Math.sin(t * 2 + 390));
    c.scale(scale * (1 - .67 * settle), scale * (1 - .55 * settle));
    c.drawImage(cluster(), -288, -602, 576, 758);
  });
  const u = ease(t, p.ends, 1.28);
  faded(c, 1 - settle, () => oxygen(c, 390 + 7 * Math.sin(t), lerp(194, 354, u) + 5 * Math.cos(t * 2), 16,
    { angle: .5 * Math.cos(2 * t), star: true }));

  faded(c, during(t, p.millions, p.flat + .6, .31), () => {
    say(c, tr("约 5 亿个", "≈ 500 million"), 771, 189, { size: 38, weight: 690 });
    say(c, tr("肺泡", "Air sacs"), 771, 239, { size: 31, weight: 610 });
  });
}

// The air–blood interface follows the top edge of this capillary.
const level = (x: number) => 357 + 28 * Math.cos((x - 480) / 218);
const vessel = (u: number): Point => [u * 1300 - 170, level(u * 1300 - 170)];

function section(c: Pen, t: number, p: Plan, x: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  const blood = ease(t, p.blood, .65);
  c.save();
  if (blood === 0) {
    const above = new Path2D("M-10 -10H970");
    for (let i = 970; i >= -10; i -= 5) above.lineTo(i, level(i) - 117);
    c.clip(above);
  }
  capillary(c, vessel, 239, { t });
  c.restore();
  const air = new Path2D("M-10 -10H970V160");
  for (let i = 970; i >= -10; i -= 5) air.lineTo(i, level(i) - 160);
  air.closePath();
  line(c, air, red, 4);
  line(c, air, mix(C.selfish, C.paper, .64), 1.7);
  const rand = brushRandom(483);
  for (let i = 0; i < 31; i++) {
    const a = rand() * W;
    if (a > 333 && a < 666 || a > 147 && a < 333 && i % 3) continue;
    const r = 6 + 6 * rand();
    const b = rand() * (a > 147 && a < 333 ? 69 : level(a) - 196);
    faded(c, .19 + .4 * rand(), () => oxygen(c, a + 16 * Math.cos(t + i), b + 12 * Math.sin(t * 1.49 + i), r, { angle: i + t * .53 }));
  }
  for (const i of [-3,-2,-1,1,2,3]) {
    const a = x + 296 * i + 16 * Math.sin(i * 7.5);
    redBloodCell(c, a, level(a), 248, { t: t + i, angle: .15 * Math.cos(i * 3 + t), squeeze: .23, alpha: blood });
  }
  faded(c, 1 - blood, () => {
    const below = new Path2D("M-10 560H970");
    for (let i = 970; i >= -10; i -= 5) below.lineTo(i, level(i) - 117);
    c.clip(below);
    c.drawImage(ground(), 0, 0, W, H);
  });
  say(c, tr("薄壁", "Thin wall"), 263, 136, { size: 26, weight: 620, alpha: during(t, p.wall + .63, p.cross + .12) });
  faded(c, during(t, p.wall + .63, p.cross + .12), () => line(c, "M268 160L320 237", C.ink, 1.7));
}

/** Follow the same red cell at both scales. The star crosses the tissue
 * first, then travels the last short stretch into the passing cell. */
export function ride(c: Pen, t: number, p: Plan) {
  const cross = ease(t, p.cross, p.board - p.cross);
  const board = ease(t, p.board, Math.min(.69, p.pump - p.board));
  const pan = clamp((t - p.pump + .28) / (p.off - p.pump + .25));
  const pull = pan * pan * (3 - 2 * pan);
  const u = clamp((t - p.off + .1) / (p.end - p.off + .1));
  const exit = u * u * (2 - u);
  const time = t - p.end;
  const cx = 475 + 71 * (t - p.board), cy = level(cx);
  // Let the capillary recede before tracking left, so the starred cell
  // never runs back through the one immediately behind it.
  const heart = ease(pan, .09, .36);
  if (heart < 1) section(c, t, p, cx);
  const [a, b] = passenger(time, exit);
  const slide = clamp((pan - .23) / .77);
  const x = lerp(cx, a, slide * slide * (3 - 2 * slide)), y = lerp(cy, b, pull);
  const downstream = ease(exit, .82, .18);
  const disc = lerp(44, 54, downstream), size = lerp(248, disc, pull);
  faded(c, heart, () => {
    c.drawImage(ground(), 0, 0, W, H);
    // Keep the contracting chamber centred under the shrinking disc.
    c.translate(x, y);
    c.scale(size / disc, size / disc);
    c.translate(-a, -b);
    artery(c, time, 0, exit);
  });
  if (time >= 0) return;
  redBloodCell(c, x, y, size, { t: time, squeeze: .23 * (1 - pull),
    angle: .09 * Math.sin(t) * (1 - pull), alpha: ease(t, p.blood, .65) });
  const ox = lerp(462 + 13 * Math.cos(t * 3), x, board);
  const oy = lerp(lerp(93 + 6 * Math.sin(t * 2), 287, cross), y, board);
  faded(c, during(t, p.cross, p.board + .06), () => {
    line(c, `M555 113L${ox + 33} ${oy - 20 * cross}`, red, 1.6);
    say(c, tr("氧气", "Oxygen"), 562, 105, { size: 26, weight: 660, color: red, align: "left" });
  });
  const r = lerp(25 - 5 * Math.sin(cross * Math.PI), 8.5 + 1.5 * downstream, pull);
  const angle = .38 * Math.sin(t * 3) * (1 - board);
  for (const d of [-1, 1]) dot(c, ox + .82 * d * r * Math.cos(angle), oy + .82 * d * r * Math.sin(angle), 1.18 * r, C.paper);
  oxygen(c, ox, oy, r, { star: true, angle });
}
