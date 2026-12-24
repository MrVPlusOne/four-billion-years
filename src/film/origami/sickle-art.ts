// The two views of the blood, before and after the visit to a single molecule.
import { css } from "../../sims/lib";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { oxygen } from "../membrane";
import { chain } from "../molecules";
import { lobe } from "../molecules-art";
import { bead } from "./water-art";

const { sin, cos, abs } = Math;
const rose = css("--cell"), rim = mix(C.selfish, C.ink, .57);

export function glide(t: number, from: number, to: number) {
  const u = clamp((t - from) / (to - from));
  return u * u * (3 - 2 * u);
}

// A little depth behind the section. Lose the colour only in the tissue
// downstream of the obstruction. Each nucleus keeps its place in the wash.
function tissue(dark: boolean) {
  return cached(dark ? "deprived" : "perfused", () => plate(960, 540, c => {
    const rng = brushRandom(675), stain = dark ? C.machine : rose;
    c.drawImage(ground(), 0, 0, 960, 540);
    bloom(c, 853, 278, 352, 300, stain, dark ? .54 : .34, 91);
    bloom(c, 639, 26, 304, 74, stain, .26, 72);
    bloom(c, 357, 409, 342, 170, rose, .35, 63);
    const area = new Path2D();
    area.rect(0, 0, 960, 540);
    grain(c, area, .28);
    for (let i = 0; i < 100; i++) {
      const x = i % 10 * 116 - 45 + 32 * rng(), y = Math.floor(i / 10) * 68 + 30 * rng() - 44;
      const ink = x < 523 ? rose : stain, edge = mix(ink, C.ink, .6);
      c.save();
      c.translate(x, y);
      c.rotate((x < 475 ? .1 : -.28) + .8 * (rng() - .5));
      c.scale(.81 + .29 * rng(), .84 + .27 * rng());
      const body = new Path2D("M-58 3Q-57-30-27-32Q13-40 47-22Q75-6 40 21Q7 41-36 29Q-62 24-58 3Z");
      fill(c, body, wash(ink, .25));
      line(c, body, wash(edge, .29), 1);
      bloom(c, -19, 7, 35, 20, ink, .25, 75 + i);
      fill(c, oval(-14, 3, 15, 9, -.21), wash(edge, .4));
      line(c, "M-25 10Q-8 17 1 3M-21 14Q-3 17 2 6", wash(edge, .47), .75);
      for (let j = 0; j < 16; j++) dot(c, 76 * rng() - 37, 34 * rng() - 17, .5 + rng(), wash(edge, .31));
      c.restore();
    }
  }));
}

/** Follow one cushion across the throat. At the end its centre is the lens centre. */
export function stream(c: Pen, t: number, x: number, ahead: number, zoom: number, dive: number) {
  c.drawImage(tissue(false), -.13 * (x + ahead + 1000), -62, 1200, 675);
  c.save();
  c.translate(480, 270);
  c.scale(zoom, zoom);
  c.rotate(-.105 * (1 - dive));
  c.translate(-x - ahead, 0);
  const width = (u: number) => 110 + 272 * glide(abs(3000 * u - 1500), 46, 370);
  capillary(c, u => [3000 * u - 1500, 0], width, { t: .63 * t });
  const plasma = cached("plasma", () => plate(960, 380, p => {
    bloom(p, 333, 116, 419, 82, C.membrane, .066, 31);
    bloom(p, 658, 234, 264, 108, C.paper, .37, 77);
    bloom(p, 514, 251, 468, 81, rose, .12, 23);
    const field = new Path2D();
    field.rect(0, 0, 960, 380);
    grain(p, field, .19);
  }));
  // Keep the pools inside the lumen as the throat passes the camera.
  const lumen = new Path2D();
  for (const side of [-1, 1]) for (let j = 0; j <= 112; j++) {
    const u = side < 0 ? j / 112 : 1 - j / 112;
    lumen.lineTo(3000 * u - 1500, side * (width(u) / 2 - 1));
  }
  c.save();
  c.clip(lumen);
  c.drawImage(plasma, x + ahead - 580, -240, 1160, 480);
  c.restore();
  for (let i = -2; i <= 2; i++) {
    const cx = x + 392 * i;
    if (abs(cx - x - ahead) > 480 / zoom + 230) continue;
    const folded = 1 - glide(abs(cx), 94, 396);
    const loose = (1 - folded) ** 1.8 * (1 - dive), roll = t * .99 + 4.5 * i;
    const y = loose * (39 * sin(roll * .72) + 12 * i);
    c.save();
    c.translate(cx, y);
    c.rotate(.35 * sin(.8 * roll + .5) * loose);
    c.scale(1, 1 - .39 * loose * cos(roll) ** 2);
    redBloodCell(c, 0, 0, 270, { t: roll, squeeze: folded });
    // The creased trailing edge flattens again as the cell emerges.
    faded(c, glide(folded, .62, 1), () => {
      line(c, "M-172 -15Q-112 -2-69 -17M-171 -8Q-115 4-77 -12", wash(rim, .66), 1.35);
      line(c, "M-173 -12Q-111 1-70 -15", wash(C.paper, .66), 2.2);
    });
    c.restore();
  }
  c.restore();
}

// The common vessel opens into two daughters. The inner wall is continuous
// round the spur so that no seam crosses the stream at the bifurcation.
function forkPlate() {
  return cached("fork", () => plate(960, 540, c => {
    const top = "M-20 116C159 108 289 166 428 153S702 43 990 7";
    const bottom = "M-20 417C153 432 263 364 422 376S698 504 990 520";
    const spur = "M990 118C765 155 530 244 530 264S777 381 990 410";
    const walls = [
      [top, "L990-29C721-2 540 102 428 111S185 65-20 72Z"],
      [bottom, "L990 556C709 545 553 424 425 417S171 478-20 464Z"],
      [spur, "L990 375C774 339 605 285 605 264S787 187 990 153Z"],
    ];
    const lumen = new Path2D(top + "L990 118C765 155 530 244 530 264S777 381 990 410L990 520C698 504 581 388 422 376S153 432-20 417Z");
    fill(c, lumen, mix(C.water, rose, .1));
    c.save();
    c.clip(lumen);
    bloom(c, 201, 325, 342, 127, rose, .19, 43);
    bloom(c, 310, 159, 264, 86, C.membrane, .12, 23);
    grain(c, lumen, .18);
    c.restore();
    const rng = brushRandom(391);
    for (const [path, back] of walls) {
      const wall = new Path2D(path + back);
      fill(c, wall, mix(rose, C.paper, .28));
      c.save();
      c.clip(wall);
      for (let i = 0; i < 15; i++) bloom(c, rng() * 960, rng() * 540, 163, 109, C.selfish, .19, 151 + i);
      line(c, path, wash(C.selfish, .33), 31);
      grain(c, wall, .58);
      line(c, path, mix(rose, C.paper, .6), 12);
      for (let i = 0; i < 142; i++) {
        const x = i * 7;
        line(c, `M${x} 0q-38 94 4 172t0 182t10 216`, wash(rim, .25), .85);
      }
      c.restore();
      line(c, wall, rim, 1.6);
      line(c, path, rim, 2.3);
    }
    for (const [x, y, a] of [[97,102,.08],[344,133,.04],[563,100,-.32],[823,22,-.25],
      [36,440,-.03],[229,410,-.22],[482,406,.24],[752,493,.29],[667,215,-.36],[802,354,.26],[931,146,-.2]]) {
      fill(c, oval(x, y, 29, 7, a), wash(rim, .77));
      for (let i = -3; i <= 3; i++) dot(c, x + 6 * i, y + 6 * i * a + 4 * rng() - 2, 1.5, wash(C.paper, .4));
    }
  }));
}

/** A blocked capillary in the question, then the very same fork in focus. */
export function fork(c: Pen, t: number, approach: number, dusk: number, mystery: boolean) {
  c.drawImage(tissue(false), 0, 0, 960, 540);
  faded(c, dusk, () => c.drawImage(tissue(true), 0, 0, 960, 540));
  c.drawImage(forkPlate(), 0, 0, 960, 540);
  const push = 1.4 * sin(t * 3.3), jam = glide(approach, .28, 1);
  // Two last cells clear the fork. Neither branch receives another.
  for (const side of [-1, 1]) {
    const x = 692 + approach * 460 + side * 71, u = x - 620;
    const y = 265 + side * (105 + .36 * u - .00033 * u * u);
    if (x < 1110) redBloodCell(c, x, y, 172, { t, angle: side * (.36 - .00066 * u), squeeze: .85 });
  }
  if (mystery) {
    redBloodCell(c, 30 - 373 * (1 - jam) + push, 264, 249, { t, angle: .24 });
    redBloodCell(c, 254 - 282 * (1 - jam) + push, 271, 192, { t, angle: -.4 });
    redBloodCell(c, 438 - 189 * (1 - approach), 265, 187, { t, angle: .41 });
    // Light scatters in the section. Only the stalled column is visible.
    faded(c, .39, () => c.drawImage(ground(), 0, 0, 960, 540));
    return;
  }
  // The leading crescent rolls against the roof before its lower point
  // catches. Those behind can advance only until they touch its back.
  const turn = sin(Math.PI * approach);
  redBloodCell(c, 21 - 306 * (1 - approach) + push, 264, 238, { t, angle: .24 });
  redBloodCell(c, 239 - 272 * (1 - approach) + push, 257, 217, { t, sickle: 1, angle: -.65 });
  redBloodCell(c, 442 - 218 * (1 - approach), 249 - 5 * turn, 194, {
    sickle: 1, angle: lerp(-.29, -1.2, approach) + .15 * turn,
  });
  faded(c, 1 - dusk, () => {
    for (let i = 0; i < 8; i++) {
      const x = 684 + i * 36, y = 267 + (i % 2 ? 1 : -1) * (x - 633) * .22;
      oxygen(c, x + 6 * sin(t + i), y + 7 * cos(1.3 * t + i), 5, { angle: t * .48 + i });
    }
  });
}

// Like the course's haemoglobin figure, the two beta chains face one
// another. Enlarge just the site in profile on the right and its receptor
// on the left. Other copies of the substitution are out of view.
const alphaInk = mix(C.machine, C.paper, .48), betaInk = mix(C.machine, C.membrane, .29);
const alphaShape = "M-25 4Q-28-9-18-12Q-10-27 6-20Q13-21 16-13Q27-11 23 4Q26 16 12 16Q2 26-11 19Q-26 17-25 4Z";
const betaShape = "M-23-2Q-23-13-15-14Q-11-26 3-22Q18-26 18-13Q27-10 24 2Q26 17 13 17Q9 26-5 21Q-22 21-19 10Q-26 6-23-2Z";
const alphaFold = "M-21 9Q-12 10-11 0T-2-14M-8 16Q0 14-2 6T5-4Q15-5 14-13M18 11Q9 14 7 4";
const betaFold = "M-16-11Q-20-3-8 0T1 12Q0 19 9 19M-8-18Q-13-10-3-8T6 2Q4 10 14 9M9-18Q6-9 13-7T19 2";

// Only the short stretches visible on the outside. A blank on the shared
// bead chain leaves the residue neutral, reserving colour for position six.
const alphaTrace: [number, number][] = [[-16,-4],[-20,5],[-15,13],[-6,16],[4,17],[13,13],[20,6],[18,-4],[10,-10]];
const betaTrace: [number, number][] = [[-18,-7],[-16,-17],[-6,-22],[5,-21],[16,-14],[27,0],
  [15,13],[4,20],[-7,15],[-12,5],[-4,-4],[5,1]];

interface Globin {
  open?: number;
  // 0 carries four oxygen molecules, 1 has released them.
  release?: number;
  separate?: number;
  trace?: number;
  detail?: number;
  exchange?: number;
  spot?: number;
}

export function globin(c: Pen, x: number, y: number, size: number, angle: number, o: Globin) {
  const { open = 0, release = 0, separate = 0, detail = 0, exchange = 1, spot = 1 } = o;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size / 100, size / 100);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * (6 - 6 * open), side * (25 + separate * 9));
    if (side < 0) c.rotate(Math.PI);
    lobe(c, "globin-a", alphaShape, [-27,-23,26,23], 71, alphaInk, alphaFold);
    if (separate) chain(c, alphaTrace, 4.4, { seq: " ".repeat(alphaTrace.length), alpha: separate });
    c.restore();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * (25 + separate * 9), 0);
    if (side < 0) c.rotate(Math.PI);
    // A crescent of recessed slate, with a clean cut through to the water.
    const pocket = side < 0 && open > 0;
    if (pocket) {
      const mouth = oval(26, 0, 11.2 * open, 10.8);
      const cut = new Path2D(mouth);
      cut.rect(-40, -40, 80, 80);
      c.save();
      c.clip(cut, "evenodd");
    }
    lobe(c, "globin-b", betaShape, [-25,-25,26,24], 18, betaInk, betaFold);
    if (pocket) {
      c.restore();
      const lip = new Path2D();
      lip.ellipse(26, 0, 11.2 * open, 10.8, 0, Math.PI * .5, Math.PI * 1.5);
      line(c, lip, C.ink, 4.3 * open);
      line(c, lip, mix(betaInk, C.paper, .53), 2.7 * open);
      line(c, lip, C.paper, .77 * open);
    }
    const trace = side < 0 ? separate : o.trace ?? 0;
    // Once coloured, residue six is painted separately. Leave the two
    // links empty between the departing blue bead and the arriving gold.
    if (trace && side > 0 && spot === 1) {
      const rest = oval(27, 0, 6.6);
      rest.rect(-40, -40, 80, 80);
      c.clip(rest, "evenodd");
    }
    if (trace) chain(c, betaTrace, 4.7 + 1.1 * detail, { seq: " ".repeat(betaTrace.length), alpha: trace });
    c.restore();
  }
  if (release < 1) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const r = 25 + 9 * separate, d = glide(release, i * .072, .78 + i * .072);
      const px = cos(a) * r + sin(a) * 6 + d * 85 * cos(a + .94);
      const py = sin(a) * r + d * 85 * sin(a + .94);
      faded(c, (1 - ease(d, .52, .48)) * (1 - detail), () => {
        fill(c, oval(px, py, 9.6, 5.7, a - .55 + 2 * d), wash(C.paper, .83));
        oxygen(c, px, py, 4.75, { angle: a - .55 + 2 * d });
      });
    }
  }
  c.translate(9 * separate, 0);
  faded(c, spot, () => {
    const r = 8.2 + 1.7 * detail;
    const site = (dy: number, oily: boolean) => {
      dot(c, 52, dy, r + .84, C.paper);
      bead(c, 52, dy, r, oily);
    };
    faded(c, 1 - ease(exchange, .16, .38), () => site(-26 * exchange, false));
    faded(c, ease(exchange, .4, .35), () => site(27 * (1 - exchange), true));
  });
  c.restore();
}
