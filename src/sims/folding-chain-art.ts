import { tr } from "../i18n";
import { bloom, disc, dot, grain, plate, type Pen } from "./illustration";
import { C, circle, label, legend, mix, wash, type Stage } from "./lib";
import { aligned, bend, chain, contacts, preference, stride, xOf, yOf, type Chain, type Pair } from "./folding-chain-model";
import data from "./folding-chain-data.json";

function fold(path: number[], sequence: string) {
  const pairs: Pair[] = [];
  contacts(path, sequence, pairs);
  return { path, pairs };
}
type Fold = ReturnType<typeof fold>;

// In the test chain bead 5 is the first oily bead. Its partners all
// lose that contact when the water-loving bead takes its place.
export function lostPartners(f: Fold) {
  return f.pairs.filter(([i]) => i === 4).map(([,j]) => j);
}

export const catalogues = data.map(({ sequence, counts, best }) => {
  const groups = new Map<string, Fold[]>();
  const folds = best.map(code => fold(aligned(code), sequence));
  for (const f of folds) {
    const key = f.pairs.join();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(f);
  }
  return { sequence, counts, folds, groups: [...groups.values()], max: counts.length - 1 };
});

// Two illustrative draws on opposite sides of the very same acceptance threshold.
const original = catalogues[0].sequence;
const pivot = 10;
const start = [
  [0, 0], [0, 1], [0, 2], [-1, 2], [-1, 1], [-1, 0], [-1, -1],
  [-1, -2], [0, -2], [1, -2], [1, -1], [2, -1], [3, -1], [4, -1],
].map(([x, y]) => x + stride * y);
const example = chain(start);
bend(example, original, preference, pivot, -1, 0);
const blocked = example.trial.slice();
bend(example, original, preference, pivot, 1, 0);
const joined = fold(example.path, original);
export const draws = [0.63, 0.06];
const replays = draws.map(draw => [preference, 0].map(bias => {
  const a = { ...example, trial: start.slice() };
  bend(a, original, bias, pivot, -1, draw);
  return a;
}));

export function foldingArt(s: Stage) {
  const c = s.ctx;
  const gold = mix(C.oil, C.ink, 0.49);
  const oily = disc(C.oil, "hatched"), polar = disc(C.membrane, "open");
  const key = [
    { color: C.oil, stamp: oily, label: tr("怕水的油珠", "Oily") },
    { color: C.membrane, stamp: polar, label: tr("亲水珠", "Water-loving") },
  ];
  const water = plate(380, 340, b => {
    b.fillStyle = C.water;
    b.fillRect(0, 0, 380, 340);
    bloom(b, 40, 94, 130, 92, C.membrane, 0.07, 91);
    bloom(b, 350, 228, 140, 104, C.machine, 0.085, 44);
    const sheet = new Path2D();
    sheet.rect(0, 0, 380, 340);
    grain(b, sheet, 0.15);
  });
  const names = [tr("课文原链", "Original"), tr("对照链", "Test chain"), tr("换位后", "Swapped")];
  const xs = new Float64Array(14), ys = new Float64Array(14);
  const centre = (text: string, x: number, y: number, size = 13, weight: 400 | 600 | 700 = 600) =>
    label(c, text, x, y, { align: "center", size, weight, halo: false });

  function ground(name: string) {
    const { w, h } = s;
    c.lineJoin = c.lineCap = "round";
    c.drawImage(water, 0, 0, w, h);
    legend(c, key, 13, 18, w - 26);
    label(c, name, w - 13, 18, { align: "right", weight: 600, halo: false });
  }

  function ring(x: number, y: number, r: number, width = 1.5, color = C.ink) {
    circle(c, x, y, r);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function bead(x: number, y: number, r: number, oil: boolean, number = 0) {
    c.drawImage(oil ? oily : polar, x-r, y-r, 2*r, 2*r);
    if (!number) return;
    dot(c, x, y, Math.max(7, r * 0.77), oil ? C.oil : C.paper);
    centre(String(number), x, y, Math.max(11, Math.round(r * 0.92)), 700);
  }

  function cross(x: number, y: number, r: number) {
    c.strokeStyle = C.ink;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x-r, y-r); c.lineTo(x+r, y+r);
    c.moveTo(x+r, y-r); c.lineTo(x-r, y+r);
    c.stroke();
  }

  function lineUp(path: number[], x: number, y: number, pitch: number) {
    for (let i = 0; i < path.length; i++) {
      xs[i] = x + xOf(path[i]) * pitch;
      ys[i] = y + yOf(path[i]) * pitch;
    }
  }

  function backbone(ctx: Pen, width: number, color: string, first = 0) {
    ctx.beginPath();
    for (let i = first; i < 14; i++) ctx.lineTo(xs[i], ys[i]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function contact(i: number, j: number, width: number, color: string) {
    c.beginPath();
    c.moveTo(xs[i], ys[i]); c.lineTo(xs[j], ys[j]);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }

  function picture(sequence: string, r: number, pairs: Pair[], numbers: number[]) {
    backbone(c, 3.8, C.ink);
    backbone(c, 1.1, C.paper);
    for (const [i, j] of pairs) {
      contact(i, j, r * 1.15, wash(C.oil, 0.18));
      c.setLineDash([1.5, 3.8]);
      contact(i, j, 2.7, gold);
      c.setLineDash([]);
    }
    for (let i = 0; i < 14; i++) bead(xs[i], ys[i], r, sequence[i] === "1", numbers.includes(i) ? i+1 : 0);
  }

  // Only the free end moves. Even the rejected proposal turns about its hinge.
  function swing(angle: number) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let i = pivot + 1; i < 14; i++) {
      const dx = xs[i] - xs[pivot], dy = ys[i] - ys[pivot];
      xs[i] = xs[pivot] + cos * dx - sin * dy;
      ys[i] = ys[pivot] + sin * dx + cos * dy;
    }
  }

  function lesson(step: number, t: number) {
    const { w, h } = s;
    ground(names[0]);
    if (step > 2) return compare(step - 3, t);
    const pitch = Math.min(47, (h - 104) / 6, (w - 70) / 5);
    const r = pitch * 0.323, x = w/2 - 1.5*pitch, y = h/2 + pitch - 5;
    for (let i = -1; i <= 4; i++) for (let j = -4; j <= 2; j++)
      dot(c, x + i*pitch, y + j*pitch, 1.5, wash(C.ink, 0.22));
    lineUp(start, x, y, pitch);
    ring(xs[pivot], ys[pivot], r+4.5);
    if (step === 2) swing(Math.PI/2 * t);
    picture(original, r, step === 2 && t > 0.96 ? joined.pairs : [], step === 2 ? [1, 12] : []);
    if (step === 1) {
      if (t === 1) lineUp(blocked, x, y, pitch);
      else swing(-Math.PI/2 * t);
      c.setLineDash([3, 4]);
      backbone(c, 2, C.inkSoft, pivot);
      c.setLineDash([]);
      for (let i = pivot + 1; i < 14; i++) {
        dot(c, xs[i], ys[i], r, wash(C.paper, 0.72));
        ring(xs[i], ys[i], r+2, 1.7);
      }
      if (t === 1) cross(xs[11], ys[11], r * 0.5);
    }
    if (step === 0) {
      const a = xs[pivot], b = ys[pivot], radius = 2.55*pitch;
      c.strokeStyle = C.inkSoft;
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(a, b, radius, -0.22, -1.25, true);
      const endX = a + radius*Math.cos(1.25), endY = b - radius*Math.sin(1.25);
      c.moveTo(endX+5, endY+6); c.lineTo(endX, endY); c.lineTo(endX+8, endY-2);
      c.stroke();
    }
    centre([tr("每一节长一格", "One grid step per bond"), tr("撞上了，留在原处", "Occupied · stay put"),
      tr("油珠贴上了 1 对", "One oily contact")][step], w/2, h-24, 15);
  }

  function compare(which: number, t: number) {
    const { w, h } = s;
    const pitch = Math.min((w/2-30)/5, (h-178)/4, 39);
    const mid = (h-30)/2;
    for (let j = 0; j < 2; j++) {
      const x = w*(j ? 0.75 : 0.25), a = replays[which][j];
      const cutoff = j ? 1 : Math.exp(-preference);
      centre(j ? tr("无偏好", "No preference") : tr("偏爱抱团", "Oil favoured"), x, 52, 14);
      if (a.count) {
        lineUp(start, x-1.5*pitch, mid, pitch);
        c.setLineDash([2, 3]);
        backbone(c, 1.5, wash(C.inkSoft, 0.55), pivot);
        c.setLineDash([]);
        for (let i = pivot + 1; i < 14; i++) ring(xs[i], ys[i], pitch*0.315, 1.2, wash(C.inkSoft, 0.6));
      }
      lineUp(joined.path, x-1.5*pitch, mid, pitch);
      if (!a.count) swing(-Math.PI/2 * t);
      picture(original, pitch*0.315, a.count || t < 0.04 ? joined.pairs : [], []);
      const length = w*0.38, left = x-length/2, y = h-78;
      c.fillStyle = wash(C.ink, 0.14); c.fillRect(left, y, length, 8);
      c.fillStyle = gold; c.fillRect(left, y, length*cutoff, 8);
      centre(tr(`松开的机会 ${Math.round(cutoff*100)}%`, `${Math.round(cutoff*100)}% to break`), x, y-15, 12, 400);
      if (!t) continue;
      const point = left + draws[which]*length;
      dot(c, point, y+4, 5.5, C.paper);
      ring(point, y+4, 4.5, 2.5);
      if (t === 1) centre(a.count ? tr("没松开", "Held") : tr("松开了", "Broke"), x, y+31, 15);
    }
    if (t) centre(tr(`同一张签 · ${draws[which]*100}%`, `Same draw · ${draws[which]*100}%`), w/2, h-18, 13);
  }

  function ribbon(sequence: string, numbered: boolean, swap: number) {
    const pitch = Math.min((s.w-38)/13, 35), x = s.w/2 - 6.5*pitch;
    for (let i = 0; i < 14; i++) { xs[i] = x + pitch*i; ys[i] = 50; }
    backbone(c, 2, C.inkSoft);
    for (let i = 0; i < 14; i++) {
      const marked = numbered && (i === 1 || i === 4);
      const d = marked ? (i === 1 ? 1 : -1) : 0;
      const r = Math.min(9, pitch*0.34);
      if (marked) {
        ring(xs[i], 50, r+2.5, 1.2);
        centre(String(i+1), xs[i], 70, 12);
      }
      bead(xs[i] + d*swap*pitch*3, 50 + d*Math.sin(swap*Math.PI)*15, r, sequence[i] === "1");
    }
  }

  const traces = new Map<number, HTMLCanvasElement>();
  function gallery(index: number, selected: Fold, step: number, t: number) {
    const { w, h } = s;
    const { sequence, max, folds } = catalogues[index];
    const fixed = step === 7;
    ground(fixed ? tr("骨架不动", "Same fold") : names[index]);
    ribbon(sequence, index !== 0, fixed ? t : 0);
    const wide = index === 1;
    const pitch = wide ? Math.min((w-36)/10, (h-142)/7, 43) : Math.min((w-40)/5, (h-148)/4, 52);
    const x = w/2 - (wide ? 1 : 0.5)*pitch;
    const y = h/2 + 14 + (wide ? 2.5 : 1)*pitch;
    const r = Math.min(15, pitch*0.33);
    if (step >= 6 && !fixed && folds.length > 1) {
      let layer = traces.get(index);
      if (!layer || layer.width !== w*2 || layer.height !== h*2) {
        layer = plate(w, h, b => {
          for (const f of folds) {
            lineUp(f.path, x, y, pitch);
            backbone(b, 3.2, wash(C.machine, wide ? 0.09 : 0.26));
          }
        });
        traces.set(index, layer);
      }
      c.globalAlpha = t;
      c.drawImage(layer, 0, 0, w, h);
      c.globalAlpha = 1;
    }
    lineUp(selected.path, x, y, pitch);
    // Keep the one shared square legible even under the densest overlay.
    c.fillStyle = mix(C.paper, C.oil, 0.32);
    c.fillRect(x, y, pitch, pitch);
    const after = fixed && t >= 0.5;
    const shown = after ? fold(selected.path, catalogues[2].sequence) : selected;
    const numbered = index === 1 ? [1, 4, ...lostPartners(selected)] : index === 2 ? [1, 4] : [];
    picture(after ? catalogues[2].sequence : sequence, r, shown.pairs, numbered);
    if (after) for (const j of lostPartners(selected)) {
      cross((xs[4]+xs[j])/2, (ys[4]+ys[j])/2, 3.2);
    }
    const left = fixed ? tr("油珠接触", "Contacts") : tr(`最多 ${max} 对`, `Best · ${max} pairs`);
    const right = fixed ? tr(`${max} 对 → ${shown.pairs.length} 对`, `${max} → ${shown.pairs.length} pairs`)
      : step === 5 ? tr("这一种", "One example") : tr(`最稳折法 ${folds.length} 种`, `Best folds · ${folds.length}`);
    label(c, left, 14, h-22, { weight: 600, size: 14, halo: false });
    label(c, right, w-14, h-22, { align: "right", size: 16, weight: 700, halo: false });
  }

  function thumbnail(f: Fold) {
    return plate(42, 28, b => {
      const pitch = fit(f.path, 21, 14, 24, 5.8);
      backbone(b, 1.4, C.inkSoft);
      for (const [i,j] of f.pairs) {
        b.strokeStyle = gold;
        b.lineWidth = 1.8;
        b.beginPath(); b.moveTo(xs[i], ys[i]); b.lineTo(xs[j], ys[j]); b.stroke();
        dot(b, xs[i], ys[i], pitch*0.27, C.oil);
        dot(b, xs[j], ys[j], pitch*0.27, C.oil);
      }
    });
  }

  function fit(path: number[], x: number, y: number, span: number, cap: number) {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const p of path) {
      const a = xOf(p), b = yOf(p);
      left = Math.min(a, left); right = Math.max(a, right);
      top = Math.min(b, top); bottom = Math.max(b, bottom);
    }
    const pitch = Math.min(cap, span/Math.max(right-left, bottom-top));
    lineUp(path, x - (left+right)*pitch/2, y - (top+bottom)*pitch/2, pitch);
    return pitch;
  }

  function live(index: number, batch: Chain[], attempts: number) {
    const { w, h } = s, { sequence, max } = catalogues[index];
    ground(names[index]);
    const cols = w < 520 ? 6 : 8;
    const cell = Math.min((w-16)/cols, (h-122)/(24/cols));
    const r = cell * 0.456;
    let ever = 0, now = 0, sum = 0;
    for (let i = 0; i < batch.length; i++) {
      const a = batch[i];
      sum += a.count;
      const x = w/2 + (i%cols + 0.5 - cols/2)*cell, y = h/2 + 1 + (Math.floor(i/cols) + 0.5 - 12/cols)*cell;
      if (a.peak === max) {
        ever++;
        dot(c, x, y, r, C.paper);
        ring(x, y, r, 1.15, C.inkSoft);
        if (a.count === max) { now++; ring(x, y, r-2, 2.8); }
      }
      const pitch = fit(a.path, x, y, cell*0.59, cell*0.117);
      backbone(c, 1.25, C.inkSoft);
      for (let j = 0; j < 14; j++) {
        const oil = sequence[j] === "1";
        dot(c, xs[j], ys[j], pitch*0.35, oil ? C.oil : C.membrane);
        if (!oil) dot(c, xs[j], ys[j], pitch*0.16, C.water);
      }
    }
    const mean = (sum/24).toFixed(1);
    label(c, tr(`各试 ${attempts} 次`, `${attempts} tries each`), 12, 43, { size: 13, weight: 600, halo: false });
    label(c, tr(`平均 ${mean} 对`, `Mean · ${mean} pairs`), w-12, 43, { align: "right", size: 13, weight: 600, halo: false });
    ring(21, h-42, 7, 1.15);
    label(c, tr(`到过 ${ever} / 24`, `Ever ${ever} / 24`), 35, h-42, { size: 14, weight: 700, halo: false });
    ring(w/2+14, h-42, 7, 3);
    label(c, tr(`还在 ${now} / 24`, `Now ${now} / 24`), w/2+28, h-42, { size: 14, weight: 700, halo: false });
    centre(tr(`油珠贴满 ${max} 对就画圈`, `Ring at ${max} oily contacts`), w/2, h-16, 12, 400);
    return tr(`到过 ${ever} 条，还在 ${now} 条，平均 ${mean} 对`, `${ever} ever, ${now} now, mean ${mean} contacts`);
  }

  return { lesson, gallery, thumbnail, live };
}
