// A feeding animal, its intestinal wall, and the food-facing end of a single cell.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { animalCell, mitochondrion, nucleus, pipette } from "../cells";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { egg } from "./brush-egg";
import { pond, tadpole } from "./nucleus-pond";

const { sin, cos } = Math;
const umber = mix(C.ink, C.energy, .25);

function morsel(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, umber);
  dot(c, x, y, r * .8, C.energy);
}

// The mouth is the origin. Food follows the first bend of the gut coil.
function feeding(c: Pen, t: number) {
  for (let i = 0; i < 9; i++) {
    const u = (t * .32 + i / 9 + 1) % 1;
    // In nucleus-pond the first bend is a cubic, scaled by .91.
    const run = 434 * u - 229, a = clamp((run - 67.6) / 137.41);
    const x = run < 67.6 ? run : 13 + .91 * (60 + a * (144 + a * (-57 + 64 * a)));
    const y = .91 * a * (-12 + a * (-156 + 107 * a)) + clamp(-x / 92) * 83 * sin(2.38 * i + t);
    faded(c, during(u, 0, 1, .1), () => morsel(c, x, y, lerp(7, 4.4, ease(x, -33, 33))));
  }
}

function swimmer(c: Pen, age: number, dive: number, beside: number, feed: boolean) {
  pond(c, age);
  c.save();
  const x = (feed ? 419 : 374) - 28 * age;
  c.translate(lerp(x, 480, dive), 267 + 12 * sin(age * 1.7) * (1 - dive));
  c.rotate((.1 + .055 * cos(age)) * (1 - dive));
  const z = (.89 + .18 * beside) * 5 ** dive;
  c.scale(z, z);
  c.translate(-204, 0);
  tadpole(c, .64 * age);
  if (feed) feeding(c, age);
  c.restore();
}

// The shared gut silhouette in hundredths of its height. At this scale
// the fingers of the brush have to admit a particle between neighbours.
const base = (x: number) => -42 + x * x / 242;
const tops = Array.from({ length: 23 }, (_, i) => {
  const x = 1.9 * (i - 11);
  return { x, y: base(x), h: 7.4 + .56 * cos(i * 5.6) + .32 * sin(i * 23) };
});

function border(c: Pen, t: number, zoom: number) {
  const pen = lerp(.31, .11, zoom);
  const body = mix(C.water, C.membrane, .21);
  for (const [i, { x, y, h }] of tops.entries()) {
    const bend = .11 * sin(.89 * t + i * .63) + .1 * cos(i * .82);
    c.save();
    c.translate(x, y);
    c.transform(1, 0, bend / h, 1, 0, 0);
    const hair = new Path2D(`M-.68 .18Q-.5 -.22 -.55 -2L-.53 ${.61 - h}c.02 -.86 1.06 -.94 1.08 -.04Q.6 -2.4 .53 -1.8Q.5 -.36 .72 .12`);
    fill(c, hair, body);
    line(c, hair, blue, pen);
    if (zoom > .35) for (let n = 0; n < 9; n++) {
      const v = -h + .36 + n * .18;
      line(c, `M.12 ${v}l.33 -.12`, wash(blue, .39), .032);
    }
    const root = 2.1 + .85 * sin(i * 2.3);
    line(c, `M.22 ${.36 - h}Q.3 -1 0 ${root}`, wash(C.membrane, .49), .19);
    line(c, `M.02 ${.18 - h}Q.07 -.8 -.19 ${root + .36}`, wash(blue, .45), .048);
    line(c, `M-.26 ${.43 - h}Q-.23 -3 -.19 ${1.8 + .6 * cos(i)}`, wash(blue, .44), .06);
    c.restore();
  }
}

function absorb(c: Pen, t: number, zoom: number) {
  for (let i = 0; i < 21; i++) {
    const u = ((.23 + .029 * sin(i * 3.7)) * t + i * .281) % 1;
    const { x, y } = tops[i];
    const drift = (3 * sin(i * 11 + t) + 2 * cos(i + 2 * t)) * (1 - ease(u, .01, .4));
    const px = x + .95 + drift - .95 * ease(u, .53, .09)
      + (sin(i + 4 * t) * 1.6 - x * .12) * ease(u, .71, .24);
    const py = y - 25 + 38 * u;
    const r = lerp(1.38, .35, zoom);
    faded(c, during(u, 0, 1, .17), () => morsel(c, px, py, r));
  }
}

/** The nucleus travels on its own so it can be followed right into the egg. */
export function gut(c: Pen, t: number, x: number, y: number, unit: number, zoom: number, showNucleus: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(unit, unit);
  c.save();
  c.clip(new Path2D("M-22 -40Q0 -44 22 -40V50H-22Z"));
  animalCell(c, 0, 0, 100, { shape: "gut", cut: 0 });
  for (const [u, v, angle] of [[-10,-27,-.8],[8,-22,.8],[-8,-9,.36],[-10,34,-1.1],[10,33,.8]])
    mitochondrion(c, u, v + .6 * sin(t + u), 11, { angle, t });
  if (showNucleus) nucleus(c, 0, 13, 23, { t });
  c.restore();
  border(c, t, zoom);
  c.restore();
}

function wall(c: Pen, t: number, x: number, y: number, unit: number, zoom: number, neighbors: number) {
  for (let i = -3; i <= 3; i++) {
    if (!i || Math.abs(i) * unit * 44 > 540 + 22 * unit) continue;
    const u = x + 44 * unit * i, v = y + 2 * unit * i * i;
    animalCell(c, u, v, 100 * unit, { shape: "gut", t: t + i, angle: i * .04, alpha: .4 * neighbors });
  }
  gut(c, t, x, y, unit, zoom, false);
  c.save();
  c.translate(x, y);
  c.scale(unit, unit);
  absorb(c, t, zoom);
  c.restore();
}

export function worker(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("brush", zh, en);
  const start = m("brush"), look = b("看它朝着食物", "Look at the side");
  const bristles = b("一排细细的毛", "a row of fine bristles"), food = b("专门吸收养分", "soak up food");
  const fed = b("这只蝌蚪", "The tadpole it came from"), work = b("所以，它是个", "So this was");
  const move = b("它的核", "Move its nucleus"), put = b("换了一个地方", "somewhere else");
  const build = b("就从头造出", "and it built"), whole = b("一整只蝌蚪", "a whole tadpole");
  const lining = ease(t, look - 1, .8), emerge = ease(t, whole, .65);
  if (lining < 1) swimmer(c, t - start, ease(t, start + .86, look - start - .84), 0, true);
  if (emerge >= 1) return swimmer(c, t - whole, 0, 0, false);
  if (lining === 0) return;
  const close = ease(t, look, bristles - look + .24), back = ease(t, fed - 1.19, 1.72);
  const zoom = close * (1 - back), beside = during(t, fed - .25, work + 1, .86);
  const left = ease(t, work + .19, 1.19), alone = ease(t, fed - .63, 1.18);
  const x = lerp(480 + 209 * alone, 240, left), unit = 4 * 6.45 ** zoom * (1 - .12 * beside);
  const y = lerp(126 - 18 * beside, 345, zoom) + 42 * unit;
  faded(c, lining, () => c.drawImage(ground(), 0, 0, 960, 540));
  faded(c, beside, () => swimmer(c, t - fed + .12, 0, 1, true));

  const placed = ease(t, put, build - put), release = ease(t, move, put - move);
  const clear = ease(t, put + .22, .8), center = ease(t, put + .54, 1.25);
  const ex = 664 - 184 * center, ey = 262;
  faded(c, lining * (1 - clear), () => {
    if (beside > 0) {
      const r = 227 + 553 * (1 - beside), circle = oval(x, 265, r);
      const u = 419 - (t - fed + .12) * 28, v = 267 + 12 * sin((t - fed + .12) * 1.7);
      const tie = `M${u} ${v}L${x} 265`;
      line(c, tie, C.paper, 5);
      line(c, tie, blue, 1.65);
      dot(c, u, v, 6, C.paper);
      dot(c, u, v, 4, blue);
      fill(c, circle, C.paper);
      line(c, circle, C.paper, 7);
      line(c, circle, blue, 2.5);
      c.clip(circle);
    }
    wall(c, t, x, y, unit, zoom, 1 - alone);
    say(c, tr("肠细胞", "Gut cell"), 99, 257, { size: 23, weight: 650, alpha: during(t, work + 1.17, move + .97) });
    faded(c, during(t, bristles, Math.min(food, fed - 1.22)), () =>
      ring(c, 482, 246, 134, 120, ease(t, bristles, .76)));
  });
  faded(c, ease(t, work + 1.02, .73), () => {
    const divides = through(t, [build, 0], [lerp(build, whole, .61), 1], [whole + .12, 2]);
    egg(c, ex, ey, 205, divides);
  });
  const nx = lerp(lerp(x, 410, release), ex - 6, placed);
  const ny = lerp(lerp(y + unit * 13, 158, release), ey - 46, placed) - 66 * sin(placed * Math.PI);
  const radius = lerp(11.5 * unit, 32, placed);
  if (zoom < .41) faded(c, lining * (1 - ease(t, build, .43)), () => {
    const approach = ease(t, move - .81, .78), retreat = ease(t, build - .09, .6);
    if (approach > 0) {
      const angle = .74 - 1.25 * placed, offset = radius * .91 + 546 * (1 - approach + retreat);
      pipette(c, nx + sin(angle) * offset, ny - cos(angle) * offset, 1350, { angle, level: 0 });
    }
    nucleus(c, nx, ny, radius * 2, { t });
  });
  faded(c, emerge, () => swimmer(c, t - whole, 0, 0, false));
}
