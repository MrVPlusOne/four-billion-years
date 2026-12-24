// A scratch across the ridges, then a section parallel to the surface,
// down among the living keratinocytes.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { rim, stain } from "../cells-art";
import { keyline } from "../membrane-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const clay = mix(C.proton, C.machine, .36);
const peach = mix(C.proton, C.paper, .8);

const print = () => cached("fingerprint", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  const rand = brushRandom(39);
  for (let i = 0; i < 57; i++)
    bloom(c, rand() * W, rand() * H, 150 + rand() * 260, 60 + rand() * 180, i % 6 ? C.proton : C.machine,
      .038 + rand() * .05, 700 + i);
  // Each ridge loops back on itself. The pores follow its crest.
  c.save();
  c.translate(600, 264);
  c.rotate(-.22);
  for (let i = 0; i < 25; i++) {
    const r = 13 + i * 21, x = 33 + r * .24 + 2 * sin(i);
    const d = new Path2D(`M-760 ${-r + 65}C-420 ${-r - 101} -303 ${-r} ${x} ${-r}
      C${x + 1.64 * r} ${-r} ${x + 1.64 * r} ${r} ${x} ${r}
      C-317 ${r} -401 ${r - 80} -763 ${r + 47}`);
    line(c, d, wash(clay, .33), 16 + 2.2 * rand());
    line(c, d, wash(peach, .74), 10.5 + 2.6 * rand());
    c.save();
    c.setLineDash([.8, 21 + 2 * rand()]);
    line(c, d, wash(clay, .38), 3.1);
    c.restore();
    c.translate(0, -3);
    line(c, d, wash(C.paper, .39), 1.2 + 2 * rand());
    c.translate(0, 3);
  }
  c.restore();
  for (let i = 0; i < 23; i++) {
    bloom(c, 90 * rand(), rand() * H, rand() * 400, 60 + rand() * 100, i % 2 ? C.proton : peach, .17, 27 + i);
    bloom(c, W - 60 * rand(), rand() * H, rand() * 330, 50 + rand() * 100, i % 3 ? clay : peach, .09, 91 + i);
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .38);
}));

// A thin, tapered break in the ridges. Follow its axis into the tissue.
function scratch(c: Pen, part: number) {
  const left = new Path2D(), right = new Path2D(), seam: [number, number][] = [];
  for (let j = 0; j <= 90; j++) {
    const u = part * j / 90;
    const x = 542 - 125 * u + 4 * cos(8 * u) + .73 * sin(47 * u);
    const y = 65 + 397 * u;
    const w = (3.2 + .5 * cos(57 * u)) * sin(PI * u) * (1 + part);
    left.lineTo(x - w, y);
    right.lineTo(x + w, y);
    seam.push([x + w, y]);
  }
  line(c, left, wash(C.paper, .85), 4);
  line(c, right, wash(clay, .71), 5);
  for (const [x, y] of seam.reverse()) left.lineTo(x, y);
  fill(c, left, mix(C.ink, clay, .45));
}

const pitch = 136, rise = 101;
const growth = (u: number) => .5 - .5 * cos(PI * clamp(u));

// Seen from above, the cells press flat against their neighbours. As a
// cell reaches across the cut its outer edge stays put. Only the two
// new faces in the middle draw in to form the furrow.
function skinCell(c: Pen, x: number, t: number, divide: number, red: number, vertical = false) {
  c.save();
  c.translate(x, 0);
  const half = pitch * .5 - 1.4, w = half + pitch * .5 * divide;
  const neck = growth((divide - .43) / .48), h = lerp(52, half * rise / pitch, red);
  // Swap the tangents with the division axis so a daughter keeps her outline.
  const along = vertical ? .22 : .34, across = vertical ? .34 : .22;
  const body = new Path2D();
  for (const s of [-1, 1]) {
    const tip = s * 1.4 * ease(divide, .91, .09), lip = (s * w + tip) * neck * .5;
    const inner = lerp(tip, lip, along), outer = lerp(s * w, lip, along);
    if (s === -1 || tip !== 0) body.moveTo(tip, -s * h * (1 - neck));
    for (const side of [-s, s]) {
      const y = side * h;
      if (side === -s) {
        body.bezierCurveTo(tip, y * (1 - across * neck), inner, y, lip, y);
        body.bezierCurveTo(outer, y, s * w, y * (1 - across), s * w, 0);
      } else {
        body.bezierCurveTo(s * w, y * (1 - across), outer, y, lip, y);
        body.bezierCurveTo(inner, y, tip, y * (1 - across * neck), tip, y * (1 - neck));
      }
    }
  }
  const healthy = mix(C.paper, C.ok, .17 + .45 * sin(PI * divide) + .056 * cos(t * .62));
  // Only the furrow turns. Paint the wash and the contents in tissue coordinates.
  const outline = new Path2D();
  outline.addPath(body, vertical ? new DOMMatrix([0, rise / pitch, -half / h, 0, 0, 0]) : undefined);
  fill(c, outline, mix(healthy, C.selfish, red * .9));
  rim(c, outline, mix(C.membrane, C.selfish, red), 2.4);
  c.clip(outline);
  line(c, outline, wash(keyline, .085), (h + 2) * .22);
  const copied = growth((divide - .03) / .51);
  const space = copied * (w + 1.4) * .5;
  const xOffset = vertical ? 0 : space, yOffset = vertical ? space * rise / pitch : 0;
  // Each daughter already carries its own highlights before the rim separates.
  faded(c, 1 - neck, () => stain(c, (vertical ? half : w) + 2, (vertical ? w * rise / pitch : h) + 2));
  for (const s of [-1, 1]) faded(c, neck, () => {
    c.translate(s * xOffset, s * yOffset);
    stain(c, half + 2, h + 2);
  });
  for (const s of [-1, 1]) {
    c.save();
    const cx = xOffset * s;
    c.translate(0, yOffset * s);
    organelles(c, t, cx, s, 1);
    // The inner copies become visible as the two nuclei part.
    if (divide > .5) organelles(c, t, cx, -s, growth((divide - .5) / .41));
    const drift = 4 * sin(.47 * t);
    nucleus(c, cx + drift, 6 * cos(.83 * t), 44 - 9 * sin(PI * divide), {
      t, angle: .8 * sin(t * .23), alpha: s < 0 ? 1 : ease(divide, .1, .27),
    });
    c.restore();
  }
  c.restore();
}

function organelles(c: Pen, t: number, centre: number, side: number, alpha: number) {
  for (let j = 0; j < 3; j++) {
    const angle = .41 * t + j * 2 + side;
    const x = centre + side * ((j === 1 ? 40 : 33) + 3 * cos(angle));
    const y = (j - 1) * 22 + 3 * sin(angle);
    mitochondrion(c, x, y, 15, { angle, t, alpha });
  }
}

function tissue(c: Pen, t: number, m: Moments, cut: number) {
  const start = m("finale", "旁边的细胞就分裂", "the cells nearby divide");
  const close = m("finale", "把口子补上", "and close the gap");
  const closed = m("finale", "补好了", "Once it's closed");
  const stop = m("finale", "就停", "they stop");
  const one = m("finale", "有一个不肯停呢", "one of them doesn't");
  const isolate = ease(t, one + .22, 1.56);
  const opening = ease(t, cut + .58, 1.21);
  c.drawImage(ground("night"), 0, 0, W, H);
  const zoom = 1.05 + .51 * ease(t, close, stop - close + .12);
  const red = ease(t, one, .78);
  camera(c, 480, 265, zoom, () => {
    c.translate(480, 265);
    c.rotate(.29 * (1 - isolate));
    const offset = opening * .5 * pitch;
    fill(c, "M-680-470H680V470H-680Z", wash(C.proton, .17));
    if (isolate < 1) for (let row = -4; row <= 4; row++) {
      if (Math.abs(row * rise) > 413 / zoom + rise) continue;
      const age = .48 * (t - start) + row * 4.5;
      const from = lerp(start, close, .07 + Math.abs(row) * .16);
      const spread = growth((t - from) / (closed - from - .13));
      const pressure = row === 0 ? isolate * pitch * .5 : 0;
      c.save();
      c.globalAlpha *= 1 - isolate;
      c.translate(27 * sin(row * 2.41), row * rise);
      c.transform(1, 0, -.16 * cos(row), 1, 0, 0);
      // Alternate which side supplies the new cell. Keep the central
      // daughter in place for the viewer to follow into the next division.
      const near = row % 2 ? 1 : -1, at = pitch * .5 + offset + pressure;
      neighbours(c, age, at, near, row);
      const split = spread < 1 ? spread : 0;
      skinCell(c, near * (at - .5 * pitch * split), age, split, 0);
      if (spread === 1 && (row || t < one)) skinCell(c, 0, age, 0, 0);
      c.restore();
    }
    if (t >= one) {
      c.transform(1, 0, -.16 * (1 - isolate), 1, 0, 0);
      clone(c, t, m, one, .48 * (t - start), red);
    }
  });
}

// Each generation starts at its parents' final positions. In alternate
// generations the furrow runs across the rows, keeping the colony central.
function clone(c: Pen, t: number, m: Moments, one: number, age: number, red: number) {
  const end = m("end");
  const first = growth((t - one - .83) / 1.76);
  const second = growth((t - Math.max(end - .6, one + 2.6)) / 3.05);
  const third = growth((t - end - 3.17) / 3.75);
  const fourth = growth((t - end - 7.77) / 5.87);
  const scale = 1 - first * .2 - second * .19 - third * .07 - fourth * .16;
  c.scale(scale, scale);
  if (first < 1) return skinCell(c, 0, age, first, red);
  const vertical = (x: number, y: number, k: number) => {
    c.save(); c.translate(x, y);
    skinCell(c, 0, age, k, 1, true);
    c.restore();
  };
  for (const side of [-1, 1]) {
    if (second < 1) {
      vertical(side * pitch / 2, 0, second);
      continue;
    }
    for (const row of [-1, 1]) {
      const x = side * pitch * (1 + third) / 2;
      if (third < 1) {
        c.save(); c.translate(0, row * rise / 2);
        skinCell(c, x, age, third, 1);
        c.restore();
      } else for (const dx of [-1, 1]) vertical(x + dx * pitch / 2, row * rise * (1 + fourth) / 2, fourth);
    }
  }
}

function neighbours(c: Pen, age: number, at: number, near: number, row: number) {
  for (const side of [-1, 1]) {
    for (let j = side === near ? 1 : 0; j < 5; j++) {
      const phase = side * j * 4.67 + row;
      c.save();
      c.translate(side * (at + pitch * j), 3.5 * sin(phase));
      c.transform(1, .07 * sin(phase), .1 * cos(phase), 1, 0, 0);
      skinCell(c, 0, phase + age + side * 3, 0, 0);
      c.restore();
    }
  }
}

export function repair(c: Pen, t: number, m: Moments) {
  const finger = m("finale", "都得靠身上的细胞", "depends on your cells");
  const cut = m("finale", "手指划破了", "Cut your finger");
  const inwards = ease(t, cut + .7, .83);
  if (inwards) tissue(c, t, m, cut);
  faded(c, 1 - inwards, () => {
    c.drawImage(ground(), 0, 0, W, H);
    const approach = ease(t, finger, Math.max(1.6, cut - finger + .28));
    camera(c, 480, 265, 1 + .18 * approach + .68 * inwards, () => {
      const tip = new Path2D("M-240 100C57 103 231 96 395 70C586 41 808 69 837 223C868 393 724 461 556 464Q387 462 290 441L-240 449Z");
      fill(c, tip, peach);
      c.save(); c.clip(tip);
      c.drawImage(print(), -114, 38, 974, 455);
      line(c, tip, wash(clay, .31), 34);
      line(c, tip, wash(C.paper, .49), 16);
      for (const x of [191, 215, 274]) {
        line(c, `M${x} 90q85 135 8 357`, wash(clay, .54), 5);
        line(c, `M${x + 5} 90q85 135 8 357`, wash(C.paper, .6), 3);
      }
      if (t > cut) {
        c.translate(0, 82); c.scale(1, .68);
        scratch(c, clamp((t - cut) / .56));
      }
      c.restore();
      line(c, tip, clay, 3);
    });
  });
}
