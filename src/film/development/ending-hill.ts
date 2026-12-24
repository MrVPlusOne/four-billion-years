// An imagined section. Thatch above ground like a wood ant's mound, with
// the winding shafts and flattish lateral rooms seen in Tschinkel's casts
// of harvester ant nests (J. Insect Sci. 4:21, figs. 1 and 3). The scale
// changes at the surface. The ants and passageways are enlarged for clarity.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, nucleus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, ease, faded, ground, lerp, mix, wash } from "../kit";
import { trail } from "./ending-ants";

const { sin, cos, PI } = Math;
const ochre = mix(C.energy, C.proton, .48), straw = mix(C.energy, C.paper, .62);
const bark = mix(C.selfish, C.ink, .63), loam = mix(bark, C.ink, .61), earth = mix(ochre, bark, .64);
const pine = mix(C.ok, C.ink, .65), spruce = mix(C.ok, C.energy, .38), ice = mix(C.reporterA, C.water, .62);
const ridge = "M-14 231Q110 245 205 199C315 146 386 57 473 64C562 69 613 140 697 167Q844 232 982 218";
const hill = new Path2D(ridge + "V560H-14Z");

function wood() {
  return cached("wood", () => plate(W, H, c => {
    const rand = brushRandom(828);
    c.drawImage(ground("earth"), 0, 0, W, H);
    for (let i = 0; i < 86; i++) {
      const x = rand() * W, y = rand() * 200;
      bloom(c, x, y, 26 + 93 * rand(), 50 + 54 * rand(), [spruce, pine, C.energy, C.paper][i % 4], .16, i + 3);
    }
    for (const x of [139,355,732,596,196,56,916,814]) {
      const lean = rand() * 40 - 20, w = 10 + rand() * 29;
      c.save();
      c.translate(x, 0);
      const trunk = new Path2D(`M0 -5h${w}l${lean} 184l25 63h-88l22 -62Z`);
      fill(c, trunk, wash(pine, x === 56 || x === 814 ? .79 : .26));
      c.clip(trunk);
      for (let j = 0; j < 39; j++) {
        const y = rand() * 195;
        line(c, `M${rand() * w + y * lean / 220} ${y}l${lean * .13} ${rand() * 47}`, wash(j % 4 ? bark : straw, .23), 2.7);
      }
      grain(c, trunk, .4);
      c.restore();
    }
    bloom(c, 434, 39, 332, 140, straw, .56, 26);
    bloom(c, 545, 42, 201, 91, C.paper, .68, 16);
    for (let i = 0; i < 160; i++) {
      const x = rand() * W, y = 242 - 27 * rand(), h = rand() * 84;
      fill(c, `M${x} ${y}q-10 -28 ${h * (rand() - .5)} ${-h}Q${x - 5} ${y - 18} ${x + 7} ${y}`, wash(i % 2 ? spruce : pine, .59));
    }
    fill(c, hill, loam);
    c.save();
    c.clip(hill);
    bloom(c, 490, 130, 442, 220, earth, .99, 41);
    bloom(c, 612, 87, 213, 182, ochre, .65, 22);
    bloom(c, 447, 275, 246, 194, bark, .94, 37);
    for (let i = 0; i < 155; i++) {
      const y = 64 + rand() * H;
      bloom(c, rand() * W, y, 14 + rand() * 190, 8 + 25 * rand(), [C.ink, ochre, bark, C.energy][i % 4], .11, i + 4);
    }
    for (let i = 0; i < 4410; i++) {
      const x = W * rand(), y = H * rand();
      const r = 1 + 10 * rand() ** 6;
      fill(c, oval(x, y, r, r * .48, rand() - .4), wash(i % 4 ? C.ink : straw, .12 + rand() * .22));
    }
    for (const side of [-1, 1]) {
      c.save();
      c.translate(480 + side * 391, 214);
      c.scale(-side, 1);
      for (let i = 0; i < 28; i++) {
        const x = 180 * rand() - 72, y = rand() * 156;
        const root = `M${x} 0q-32 31 7 ${y}q48 52 1 113l${rand() * 78 - 44} 65`;
        line(c, root, wash(C.ink, .56), 3.8);
        line(c, root, wash(ochre, .51), 1.6);
      }
      c.restore();
    }
    line(c, ridge, wash(loam, .63), 69);
    grain(c, hill, .87);
    c.restore();
    for (let i = 0; i < 1820; i++) {
      const x = rand() * W;
      const y = 226 - 163 * Math.exp(-(((x - 467) / 218) ** 2)) + rand() * 32 - 7;
      const w = 5 + rand() * 25;
      const dy = (x - 472) * .0016 + rand() - .5;
      line(c, `M${x} ${y}l${w} ${dy * w}`, [bark, earth, loam, ochre, pine][i % 5], 1 + 3 * rand());
      if (i % 3 === 0) line(c, `M${x} ${y - 1}l${w} ${dy * w}`, wash(straw, .63), 1);
    }
  }));
}

// The bright passages are the negative spaces in the cut. Run both
// entrances out into the air so the flow can be followed in one stroke.
const air = "M198 169C238 184 225 213 283 213S354 195 384 174Q414 148 462 144C515 140 515 91 533 39";
const roads = new Path2D(air + `
  M403 74C405 113 360 123 384 174S326 241 270 273Q213 303 269 345C306 369 242 389 272 433Q297 472 251 536
  M279 218C237 247 187 247 174 286Q153 336 196 354
  M451 143Q501 171 460 205C433 228 488 240 479 264C469 292 412 289 431 332S486 384 459 413Q408 472 477 552
  M479 264Q541 314 558 321Q598 347 555 382Q531 409 588 451
  M609 133C622 186 520 179 545 217Q560 241 603 216Q708 199 675 254C656 283 692 294 705 322C721 360 657 384 681 424Q708 467 667 516
  M672 235Q783 222 786 261Q785 294 752 289M550 178Q505 192 461 205
  M342 240Q403 248 412 267M690 298Q637 340 558 321`);
const rooms = [
  [462,140,51,13], [329,188,48,13], [555,183,42,11], [276,217,57,13],
  [628,217,53,14], [480,262,100,30], [185,281,55,14], [302,269,47,12], [747,272,59,17],
  [265,349,75,18], [436,333,44,13], [582,323,52,16], [701,357,60,15],
  [286,432,54,15], [449,416,52,17], [665,421,49,14], [593,453,41,11], [450,493,36,11],
];

function chamber(x: number, y: number, r: number, h: number) {
  const shape = new Path2D();
  for (let j = 0; j < 160; j++) {
    const a = j * PI / 80, d = 1 + .046 * sin(5 * a + x) + .023 * cos(9 * a + y);
    shape.lineTo(x + r * d * cos(a), y + h * d * sin(a) + h * .091 * sin(6 * a));
  }
  shape.closePath();
  return shape;
}
function section() {
  return cached("galleries", () => plate(W, H, c => {
    c.clip(hill);
    line(c, roads, wash(ochre, .46), 27);
    line(c, roads, C.ink, 16);
    line(c, roads, C.energy, 12);
    line(c, roads, straw, 8);
  }));
}

function chambers() {
  return cached("rooms", () => plate(W, H, c => {
    for (const [x,y,r,h] of rooms) {
      const room = chamber(x, y, r, h);
      c.save();
      line(c, room, wash(ochre, .49), 13);
      line(c, room, bark, 4);
      fill(c, room, ochre);
      c.clip(room);
      bloom(c, x - .37 * r, y + .45 * h, r, h, C.energy, .95, x);
      bloom(c, x, y - .11 * h, r, h, straw, .94, y);
      bloom(c, x + .25 * r, y, .52 * r, h * .75, C.paper, .85, 2 * x);
      grain(c, room, .41);
      c.restore();
    }
  }));
}

function travellers(c: Pen, t: number, roomsOpen: number) {
  for (const [x,y,r,h] of rooms) {
    const chosen = x === 480;
    faded(c, roomsOpen, () => {
      for (let j = 0; j < (chosen ? 6 : 3); j++) {
        const pace = t * .74 + (j % 2) * PI + x;
        const along = chosen ? (Math.floor(j / 2) - 1) * .43 + .22 * sin(pace + j * .28) : .5 * sin(pace + j * 1.55);
        c.save();
        c.translate(x + r * along, y + h * (.53 - (j % 2) * .73 + .073 * cos(j * 3 + t)));
        const z = chosen ? 1.31 : .94;
        c.scale(z * (cos(pace + j * (chosen ? .28 : 1.55)) > 0 ? 1 : -1), z);
        const step = .91 * sin(12 * t + j);
        fill(c, oval(-4.7, -1, 3.32, 2.37), loam);
        fill(c, oval(1, -.83, 2.99, 1.79), bark);
        fill(c, oval(5.2, .5, 1.99, 1.66, .81), loam);
        line(c, `M-3 0L0 -.6M6 -1l1 -1.5l3 .6M6.5 0l2 -.6l.6 2M0 0L-3 1l${-4 + step} 3M1 0l${.64 - step} 4M3 0v2l${2 + step} 2`, loam, .72);
        c.restore();
      }
    });
  }
}

// Each pair of neighbours shares its two corners, even on the hairpins.
// The row grows outwards, starting on the floor of the original chamber.
function lining(c: Pen, t: number, k: number) {
  const n = 32;
  const angle = (i: number) => {
    const a = i * PI * 2 / n;
    return a - .108 * sin(2 * a);
  };
  function point(i: number, d: number): [number, number] {
    const a = angle(i);
    return [480 + (99 + d) * sin(a), 262 + (30 + d) * cos(a) + 2 * sin(6 * a)];
  }
  for (let i = 0; i < n; i++) {
    const a = angle(i), f = ease(k, .52 * Math.abs(sin(a / 2)), .48);
    if (f < .005) continue;
    const [x,y] = point(i, 20);
    c.save();
    c.translate(x - (1 - f) * 26 * sin(a), y - (1 - f) * 28 * cos(a));
    c.scale(f, f);
    c.translate(-x, -y);
    const cell = new Path2D();
    cell.moveTo(...point(i - .5, 0));
    cell.quadraticCurveTo(...point(i, -2.1), ...point(i + .5, 0));
    cell.lineTo(...point(i + .5, 30));
    cell.bezierCurveTo(...point(i + .5, 38), ...point(i - .5, 38), ...point(i - .5, 30));
    cell.closePath();
    fill(c, cell, mix(C.water, C.reporterA, .28 + .09 * cos(i * 13)));
    c.save();
    c.clip(cell);
    bloom(c, x, y, 11, 16, C.membrane, .25, i + 5);
    bloom(c, ...point(i, 7), 12, 8, C.paper, .68, i + 21);
    for (let j = 0; j < 16; j++) dot(c, ...point(i + .42 * sin(7 * j), 3 + j * .69), .66, wash(C.membrane, .72));
    c.restore();
    line(c, cell, mix(C.ink, C.membrane, .33), .89);
    nucleus(c, ...point(i, 21 + .9 * sin(t + i)), 9.5 + 1.5 * Math.abs(cos(a)), { t: t + i });
    c.restore();
  }
}

export function nest(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("anthill", zh, en);
  const up = a("蚁丘就起来了", "and up goes"), road = a("有路", "with roads");
  const room = a("有房间", "and rooms"), wind = a("还通风", "and fresh air");
  const body = a("你的身体", "Your body"), workers = a("盖房子的", "the builders");
  const building = a("和房子本身", "the building"), same = a("是同一群细胞", "the same cells");
  const hillIn = ease(t, up, .83), open = ease(t, road, .7);
  const zoom = ease(t, body + .12, workers - body - .07);
  const forms = ease(t, workers, Math.max(.9, same - workers));
  const tissue = ease(t, building, .94), one = ease(t, m("recap") - .63, 1);
  if (hillIn < 1) trail(c, t, m);
  if (hillIn === 0) return;
  camera(c, 480, 270 - zoom * 8 + one * 38, 1 + zoom * 2.1, () => {
    faded(c, hillIn, () => c.drawImage(wood(), 0, 0, W, H));
    faded(c, open, () => c.drawImage(section(), 0, 0, W, H));
    faded(c, ease(t, room, .5), () => c.drawImage(chambers(), 0, 0, W, H));
    faded(c, open * (1 - forms), () => travellers(c, t - up, ease(t, room, .56)));
    faded(c, ease(t, wind, .49) * (1 - zoom), () => {
      const breeze = "M136 152Q189 155 210 179M147 142Q198 148 211 166M528 47Q544 14 588 26M541 57Q547 33 595 34";
      line(c, breeze, wash(C.card, .78), 4.5);
      line(c, breeze, C.membrane, 1.6);
      c.setLineDash([19, 12]);
      c.lineDashOffset = -104 * (t - wind);
      line(c, air, C.card, 6.3);
      line(c, air, C.membrane, 3.6);
    });
    faded(c, tissue, () => {
      c.drawImage(ground("night"), 0, 0, W, H);
      bloom(c, 485, 257, 178, 140, C.membrane, .38, 54);
      const lumen = oval(480, 262, 102, 33);
      fill(c, lumen, ice);
      c.clip(lumen);
      bloom(c, 462, 253, 77, 24, C.paper, .71, 5);
      for (let i = 0; i < 60; i++) {
        const u = 480 + sin(9 * i) * 82 * cos(i * 3.91) + 3 * sin(t + i);
        dot(c, u, 262 + sin(i * 7.16) * 19 + cos(t + i), .52 + .43 * sin(i), wash(C.card, .7));
      }
    });
    if (forms) lining(c, t, forms);
  });
  faded(c, one, () => {
    c.drawImage(ground("night"), 0, 0, W, H);
    animalCell(c, 480, 270 + (1 - one) * 104, lerp(75, 394, one), { t });
  });
}
