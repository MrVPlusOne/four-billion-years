// The large pair under the lens and the small cells on the sheet use the
// same printing plates. Dots belong to the lifetime model, never to lesions.
import { C, arrow, label, mix, stepDots, type Stage } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate } from "./illustration";
import { cells, indexAt, layout, LESION, STRIPED } from "./tissue-patch";
import { tr } from "../i18n";

const SIDE = 60;
const edge = indexAt(1, 0), neighbour = indexAt(2, 0);
const far = layout("far"), ring = layout("ring");
const bare = layout("ring"), grown = far.slice(), smaller = ring.slice();
const stripes = cells.filter((_, i) => ring[i] === STRIPED);
for (const { q, r } of stripes) bare[indexAt(q, r)] = 0;
grown[neighbour] = LESION;
smaller[edge] = STRIPED;

function stamps() {
  const body = new Path2D("M0 -29 Q4 -29 21 -17 Q25 -14 25 -9 L25 10 Q25 15 20 18 L5 27 Q0 30 -5 27 L-20 18 Q-25 15 -25 10 L-25 -10 Q-25 -15 -20 -18 Q-4 -29 0 -29Z");
  const cuts = new Path2D("M-23 -4 L-7 -26 M-23 9 L2 -25 M-21 18 L11 -25 M-14 24 L19 -21 M-4 25 L25 -13 M4 26 L25 -3 M12 25 L25 7");
  const colours = [mix(C.ok, C.water, 0.79), mix(C.selfish, C.paper, 0.83), mix(C.selfish, C.ink, 0.18)];
  return plate(SIDE * 5, SIDE * 3, c => {
    colours.forEach((colour, type) => {
      const ink = mix(type ? C.selfish : C.ok, C.ink, type ? 0.34 : 0.15);
      for (let i = 0; i < 5; i++) {
        c.save();
        c.translate((i + 0.5) * SIDE, (type + 0.5) * SIDE);
        fill(c, body, colour);
        c.save();
        c.clip(body);
        bloom(c, -11, 13 + i, 24, 17, type ? C.selfish : C.ok, type === STRIPED ? 0.15 : 0.27, 7 + i);
        bloom(c, 8 + i, -14, 23, 13, C.paper, type === LESION ? 0.15 : 0.46, 55 + i);
        grain(c, body, 0.65);
        c.restore();
        line(c, body, type ? ink : mix(ink, C.paper, 0.46), 2.1);
        if (type === STRIPED) {
          hatch(c, body, cuts, ink);
          line(c, "M-14 6 L0 -13 M-8 12 L8 -10 M0 15 L13 -3", ink, 3.6);
        } else if (type === LESION) {
          c.scale(0.78, 0.78);
          line(c, body, mix(C.paper, C.selfish, 0.22), 3.6);
          c.scale(0.83, 0.83);
          line(c, body, ink, 3.5);
        } else {
          c.translate(2.3 * Math.cos(2 * i), 2.9 * Math.sin(3 * i));
          c.rotate(i * 2.8);
          const nucleus = new Path2D();
          nucleus.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2);
          fill(c, nucleus, mix(C.ok, C.paper, 0.47));
          line(c, nucleus, mix(C.ok, C.paper, 0.28), 1.6);
          dot(c, 3, -2, 2.2, ink);
        }
        c.restore();
      }
    });
  });
}

export function patchArt(s: Stage) {
  const { ctx: c } = s;
  const tiles = stamps();
  let ground: HTMLCanvasElement | undefined;
  let pitch = 0, centre = 0;
  const x = (q: number, r: number) => s.w / 2 + pitch * (q + r / 2);
  const y = (r: number) => centre + pitch * r * Math.sqrt(0.75);
  const ordinary = tr("普通", "Ordinary"), mutant = tr("斜纹", "Striped"), red = tr("红斑", "Patch");
  const key = (type: number, text: string, left: number) => {
    stamp(type, left + 9, 16, 17);
    label(c, text, left + 22, 16, { weight: type === LESION ? 600 : 400 });
  };

  function stamp(type: number, cx: number, cy: number, spacing: number, i = 0, ctx = c) {
    const side = spacing * SIDE / 52, source = SIDE * 2;
    const variant = (i * 7 + (i >>> 2)) % 5;
    ctx.drawImage(tiles, variant * source, type * source, source, source, cx - side / 2, cy - side / 2, side, side);
  }

  function sheet(a: Uint8Array, bottom: number, cursor = -1) {
    const { w } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, s.h);
    pitch = Math.min((w - 24) / 19, (bottom - 38) / 16.8);
    centre = (bottom + 32) / 2;
    if (!ground || ground.width !== w * 2 || ground.height !== bottom * 2) {
      ground = plate(w, bottom, ctx => {
        cells.forEach(({ q, r }, i) => stamp(0, x(q, r), y(r), pitch, i, ctx));
      });
    }
    c.drawImage(ground, 0, 0, w, bottom);
    let count = 0;
    for (let i = 0; i < cells.length; i++) {
      if (!a[i]) continue;
      const { q, r } = cells[i];
      stamp(a[i], x(q, r), y(r), pitch, i);
      if (a[i] === LESION) count++;
    }
    const span = Math.min(w - 20, 390), start = (w - span) / 2;
    key(0, ordinary, start);
    key(STRIPED, mutant, start + span * 0.32);
    const size = w < 360 ? `Patch · ${count}` : count === 1 ? "Patch · 1 cell" : `Patch · ${count} cells`;
    key(LESION, tr(`红斑 · ${count} 格`, size), start + span * 0.62);
    if (cursor >= 0) {
      const { q, r } = cells[cursor];
      const outline = new Path2D();
      outline.arc(x(q, r), y(r), pitch * 0.65, 0, 2 * Math.PI);
      line(c, outline, C.paper, 4);
      line(c, outline, C.ink, 2);
    }
    return count;
  }

  function lesson(step: number, p: number) {
    const { w, h } = s;
    const mid = w / 2, bottom = h - 108;
    const towards = step >= 2;
    const moving = step === 2 && p < 1;
    const before = towards ? STRIPED : 0;
    const divides = step === 1 || step === 3;
    // Rewind to the identical seven-cell patch for the other crossing.
    const start = towards ? ring : far;
    const end = towards ? smaller : grown;
    sheet(moving ? bare : divides && p > 0.85 ? end : start, bottom);
    if (moving) {
      for (const { q, r } of stripes) {
        stamp(STRIPED, x(q + 6 * (1 - p), r), y(r), pitch);
      }
    }
    const box = new Path2D();
    box.roundRect(x(0.42, 0), centre - pitch * 0.65, pitch * 2.16, pitch * 1.3, 4);
    line(c, box, C.paper, 4);
    line(c, box, C.ink, 1.6);
    const by = h - 56, gap = 54;
    const left = mid - gap / 2, right = mid + gap / 2;
    stamp(LESION, left, by, gap);
    stamp(before, right, by, gap);
    if (divides) {
      const sign = towards ? -1 : 1;
      const from = towards ? right : left;
      stamp(towards ? STRIPED : LESION, from + sign * p * gap, by, (0.47 + p * 0.53) * gap);
      arrow(c, from, by - 36, from + sign * gap, by - 36, C.ink, 2);
    }
    label(c, tr("右边界", "Right edge"), left - 39, by, { align: "right", weight: 600 });
    const change = step === 1 ? "7 → 8" : step === 3 ? "7 → 6" : "7";
    label(c, red, right + 39, by - 9);
    label(c, change, right + 39, by + 10, { size: 15, weight: 600 });
    stepDots(c, step + 1, 4, mid, h - 11);
  }

  function hit(px: number, py: number) {
    const r = Math.round((py - centre) / (pitch * Math.sqrt(0.75)));
    const q = Math.round((px - s.w / 2) / pitch - r / 2);
    return indexAt(q, r);
  }

  return { sheet, lesson, hit };
}
