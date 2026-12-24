// A row of cells in section. As in the course's provirus figure, bring two
// membranes together first, then widen the neck. Each nucleus stays in sight.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus, redBloodCell, spike, virus } from "../cells";
import { oval, rim, surface } from "../cells-art";
import { C, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { word } from "../membrane-art";

export const inks = [C.ok, C.membrane, mix(C.selfish, C.membrane, .58), C.proton];

// Tint prints of the very same protein. Each colour follows one capture.
export function syncytin(c: Pen, x: number, y: number, size: number, t: number, ink = C.ok, angle = 0) {
  if (ink === C.ok) return spike(c, x, y, size, { t, angle });
  const print = cached("syncytin-" + ink, () => plate(85, 120, p => {
    spike(p, 42.5, 114, 131);
    p.globalCompositeOperation = "source-atop";
    p.fillStyle = wash(ink, .81);
    p.fillRect(0, 0, 85, 120);
  }));
  c.save();
  c.translate(x, y);
  c.rotate(angle + .035 * Math.sin(1.91 * t));
  c.scale(size / 131, size / 131);
  c.drawImage(print, -42.5, -114, 85, 120);
  c.restore();
}

/** Ends and seams of a row, in units of a half cell. A seam runs from
 * 0 (separate) through .36 (touching) to 1 (flat). */
export function layer(c: Pen, x: number, y: number, span: number, t: number, seams: number[], ink = C.ok, show = 0) {
  const n = seams.length + 1, step = 200;
  const mid = (i: number) => (i - (n - 1) / 2) * step;
  const join = (i: number) => seams[i] ?? 0;
  const gap = (i: number) => 20 * (1 - ease(join(i), 0, .36));
  const neck = (i: number) => ease(join(i), .36, .64);
  const d = new Path2D();
  c.save();
  c.translate(x, y);
  c.scale(span / (step * n), span / (step * n));
  // Flatten into the sheet without squashing the nucleus.
  const h = (i: number, s: number) =>
    78 - 17 * Math.max(neck(i - 1), neck(i)) + 5 * Math.sin(1.6 * i + s + t * .64);
  // A fused group has a single outline. Follow the upper edge to
  // the next gap, then come back along the lower edge.
  for (let i = 0; i < n;) {
    const left = i;
    while (gap(i) === 0) i++;
    const right = i++;
    d.moveTo(mid(left) - 100 + gap(left - 1), 0);
    for (const s of [1, -1]) {
      const edge = (k: number) => -s * neck(k) * (h(k, s) + h(k + 1, s)) * .5;
      for (let j = left; j <= right; j++) {
        const u = s > 0 ? j : right - j + left;
        const a = s > 0 ? u - 1 : u, b = s > 0 ? u : u - 1;
        const l = mid(u) - s * (100 - gap(a)), r = mid(u) + s * (100 - gap(b));
        const v = -s * h(u, s);
        d.bezierCurveTo(l + s * neck(a) * 39, lerp(.77 * v, edge(a), neck(a)), mid(u) - s * 55, v, mid(u), v);
        d.bezierCurveTo(mid(u) + s * 55, v, r - s * neck(b) * 39, lerp(.77 * v, edge(b), neck(b)), r, edge(b));
      }
    }
    d.closePath();
  }
  surface(c, d, step * n / 2, 84, mix(C.water, C.membrane, .21));
  rim(c, d, C.membrane, 4);
  // Cytoplasm can now pass through the vanishing boundaries.
  c.save();
  c.clip(d);
  for (let i = 0; i < 32 * n; i++) {
    const px = Math.sin(i * 4.8) * n * 100 + 23 * Math.cos(t * .8 + i);
    const py = 43 * Math.sin(8.16 * i) + 4 * Math.sin(t + i * 3.4);
    dot(c, px, py, 1 + i % 4 * .44, wash(i % 3 ? C.inkSoft : C.paper, .26));
  }
  c.restore();
  for (let i = 0; i < n; i++) {
    const xx = mid(i);
    nucleus(c, xx + 6 * Math.cos(i * 9 + t * .56), 6 * Math.sin(i * 6.9 + t * .55), 65, { t: t + i, angle: i * 1.8 });
    if (i < n - 1) faded(c, show * (1 - ease(join(i), .16, .25)), () => {
      syncytin(c, xx + 100 - gap(i), 0, 46, t, ink, Math.PI / 2);
    });
  }
  c.restore();
}

function plasma(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const rand = brushRandom(35);
  for (let i = 0; i < 41; i++) {
    const y = i % 2 ? rand() * 189 : 332 + rand() * 208;
    bloom(c, rand() * 960, y, rand() * 137 + 79, 40 + rand() * 71, i % 3 ? C.selfish : C.energy, .063, 17 + i);
  }
  const wall = new Path2D("M-20 329C215 300 351 349 529 323S779 313 987 328v17Q787 321 529 341C350 365 211 323-20 344Z");
  fill(c, wall, mix(C.machine, C.paper, .65));
  line(c, wall, C.inkSoft, 1.6);
  for (let i = 0; i < 4; i++) {
    const x = 54 + 236 * i;
    fill(c, oval(x, [330, 338, 332, 323][i], 29, 8, .11 * Math.sin(i * 8)), C.machine);
  }
  grain(c, new Path2D("M0 0H960V540H0Z"), .14);
}

export function blood(c: Pen, t: number, child: number, mother: number, names: number) {
  c.drawImage(cached("plasma", () => plate(960, 540, plasma)), 0, 0, 960, 540);
  for (const s of [-1, 1]) {
    faded(c, s < 0 ? mother : child, () => {
      for (let i = 0; i < 16; i++) {
        const far = i < 9;
        const phase = i * 2.49, v = (far ? 25 : 56) * s;
        const x = ((i * (far ? 129 : 166) + t * v) % 1160 + 1160) % 1160 - 100;
        const y = (s < 0 ? 101 : 438) + 31 * Math.sin(phase + t * .38);
        redBloodCell(c, x, y, (far ? 57 : 104) + 13 * Math.sin(i * 6.7), {
          t, angle: .6 * Math.cos(phase + t * .46), alpha: far ? .3 : .9, squeeze: .15 + .12 * Math.sin(i + t),
        });
      }
      const x = s < 0 ? 683 : 267, y = s < 0 ? 110 : 417;
      faded(c, names, () => {
        for (let i = 0; i < 11; i++) fill(c, oval(x, y, 146 - i * 5, 60 - 3 * i), wash(C.paper, .27));
        say(c, s < 0 ? tr("妈妈的血", "Mother’s blood") : tr("你的血", "Your blood"), x, y, { size: 30, weight: 650 });
      });
    });
  }
}

// The old envelope and the cell now share one edge. Lay lipids by
// distance along the arc and both lips so the crown stays put as it opens.
export function pore(c: Pen, t: number, x: number, y: number, r: number, floor: number, hole: number) {
  const arc = r * (Math.PI - Math.asin(hole / r)), height = Math.sqrt(r * r - hole * hole);
  const neck = floor - y - height, bend = hole * .29;
  membrane(c, {
    x0: -arc - neck, x1: arc + neck, thick: 20, t, along: s => {
      if (Math.abs(s) <= arc) {
        const nx = Math.sin(s / r), ny = -Math.cos(s / r);
        return { x: x + r * nx, y: y + r * ny, nx, ny };
      }
      const u = (Math.abs(s) - arc) / neck, side = Math.sign(s);
      const dx = 3 * bend * (2 * u - 1), dy = neck * (1 - u) * (1 + 3 * u);
      const length = Math.hypot(dx, dy);
      return {
        x: x + side * (hole - 3 * bend * u * (1 - u)), y: y + height + neck * (u + u * u - u * u * u),
        nx: side * dy / length, ny: -dx / length,
      };
    }
  });
}

export function fusionEdge(path: Path2D, x: number, y: number, r: number, floor: number, hole: number) {
  const edge = y + Math.sqrt(r * r - hole * hole);
  const bend = hole * .29, shoulder = edge + (floor - edge) / 3;
  const left = x - hole, right = x + hole;
  path.bezierCurveTo(left + bend, floor, left + bend, shoulder, left, edge);
  const a = Math.asin(hole / r);
  path.arc(x, y, r, Math.PI / 2 + a, Math.PI * 2.5 - a);
  path.bezierCurveTo(right - bend, shoulder, right - bend, floor, right, floor);
}

// In the cutaway the bottom spike meets the cell. Once the pore opens,
// the envelope becomes part of its surface and the RNA slips through.
export function entry(c: Pen, t: number, approach: number, open: number, enter: number) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const r = 116, x = 480, y = 166 + approach * 44, floor = 364;
  const hole = open * 80;
  const left = x - hole, right = x + hole;
  const path = new Path2D();
  path.moveTo(-10, floor);
  path.bezierCurveTo(208, floor + 12, left - 63, floor - 3, left, floor);
  if (open > 0) fusionEdge(path, x, y, r, floor, hole);
  path.bezierCurveTo(right + 61, floor + 3, 744, floor - 11, 978, floor);
  const bath = new Path2D(path);
  bath.lineTo(978, 550);
  bath.lineTo(-10, 550);
  fill(c, bath, mix(C.water, C.membrane, .19));
  c.save();
  c.clip(bath);
  c.drawImage(cached("cell-water", () => plate(960, 540, p => {
    bloom(p, 352, 489, 365, 125, C.membrane, .18, 218);
    bloom(p, 752, 456, 317, 152, C.water, .73, 62);
    grain(p, new Path2D("M0 0H960V540H0Z"), .22);
  })), 0, 0, 960, 540);
  c.restore();
  line(c, path, C.inkSoft, 8);
  line(c, path, C.water, 3);
  membrane(c, { x0: -20, x1: 980, y: floor, thick: 20, t, gaps: [[left, right]] });
  const through = ease(open, 0, .32);
  faded(c, 1 - through, () => virus(c, x, y, 2 * r, { t, cut: 1 }));
  faded(c, through, () => {
    pore(c, t, x, y, r, floor, hole);
    for (let i = 2; i <= 14; i++) {
      const a = i * Math.PI / 8;
      spike(c, x - r * Math.sin(a), y + r * Math.cos(a), 56, { t: t + i, angle: a + Math.PI });
    }
    // Coordinates of the lettered loop visible inside cells.ts's virus.
    const points = [[-16, -22], [1, -25], [19, -22], [26, -9], [8, -8], [-10, -9], [-27, -3],
    [-22, 12], [-2, 10], [15, 7], [25, 17], [10, 25], [-8, 28]];
    const strand = new Path2D();
    // The loop narrows to clear both sides of the pore.
    const squeeze = Math.sin(enter * Math.PI), scale = 1 - .17 * enter;
    const dots = points.map(([u, v], i) => {
      const px = x + u * (2.32 * scale - .73 * squeeze) + 2.3 * Math.sin(t + i);
      const py = y + v * (2.32 * scale + .28 * squeeze) + 210 * enter + 2 * Math.sin(t + i * .66);
      strand.lineTo(px, py);
      return { px, py };
    });
    line(c, strand, C.ink, 3.3);
    dots.forEach(({ px, py }, i) => {
      fill(c, oval(px, py, 13 * scale), C.water);
      line(c, oval(px, py, 13 * scale), C.inkSoft, 1.6);
      word(c, "AUCGUACCAUGUC"[i], px, py + 1, 20.5 * scale, C.ink);
    });
  });
  say(c, tr("病毒", "Virus"), 238, 157, { size: 30, weight: 630 });
  say(c, tr("细胞", "Cell"), 732, 436, { size: 30, weight: 630 });
}
