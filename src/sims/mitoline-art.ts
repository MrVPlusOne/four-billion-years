import { C, Stage, circle, easeInOut as ease, label, legend, mix, stepDots, wash } from "./lib";
import { disc, line, plate, type Pen } from "./illustration";
import { capsulePath, lerp } from "./cell-kit";
import { hostSurface } from "./symbiosis-art";
import { tr } from "../i18n";
import { CELLS, Copy, Experiment, PER_CELL, Runs, TRIALS, fitness, redChance } from "./mitoline-model";

interface Cell { x: number; y: number; r: number }

const redCopy = disc(C.selfish);
const greenCopy = plate(36, 18, c => {
  capsulePath(c, 18, 9, 34, 16, 0);
  c.fillStyle = C.ok; c.fill();
  c.strokeStyle = mix(C.ok, C.ink, 0.5); c.lineWidth = 1.6; c.stroke();
  line(c, "M6 9Q6 5 10 5C13 5 10 11 14 11S15 5 19 5S20 13 24 13S25 6 30 9", C.paper, 2);
});

const center = { align: "center", halo: false } as const;
const title = { ...center, size: 14, weight: 600 } as const;

function rule(c: Pen, x: number, y: number, end: number, color = C.line, width = 1) {
  c.strokeStyle = color; c.lineWidth = width;
  c.beginPath(); c.moveTo(x, y); c.lineTo(end, y); c.stroke();
}

function outline(c: Pen, cell: Cell, color = C.ink) {
  circle(c, cell.x, cell.y, cell.r + 3);
  c.strokeStyle = color; c.lineWidth = 2; c.stroke();
}

function position(cell: Cell, k: number) {
  const angle = (k + 0.5) / PER_CELL * 2 * Math.PI;
  return { x: cell.x + Math.sin(angle) * cell.r * 0.66, y: cell.y - Math.cos(angle) * cell.r * 0.66, angle };
}

function rod(c: Pen, x: number, y: number, r: number, angle: number, red: boolean) {
  if (r < 26) {
    if (red) circle(c, x, y, r * 0.168);
    else capsulePath(c, x, y, r * 0.33, r * 0.14, angle);
    c.fillStyle = red ? C.selfish : C.ok; c.fill();
    return;
  }
  c.save(); c.translate(x, y); c.rotate(angle);
  if (red) c.drawImage(redCopy, -r * 0.165, -r * 0.165, r * 0.33, r * 0.33);
  else c.drawImage(greenCopy, -r * 0.18, -r * 0.09, r * 0.36, r * 0.18);
  c.restore();
}

function vessel(c: Pen, cell: Cell) {
  const { x, y, r } = cell;
  circle(c, x, y, r);
  if (r >= 30) hostSurface(c, x, y, r);
  else {
    c.fillStyle = C.water; c.fill();
    c.strokeStyle = C.membrane; c.lineWidth = 1.25; c.stroke();
  }
}

// Small samples recur in the rows and along the spine of the distribution.
const stamps = Array.from({ length: PER_CELL + 1 }, (_, n) => plate(44, 44, c => {
  specimen(c, { x: 22, y: 22, r: 20 }, n);
}));

function specimen(c: Pen, cell: Cell, n: number, hideRed = false) {
  vessel(c, cell);
  for (let k = hideRed ? n : 0; k < PER_CELL; k++) {
    const p = position(cell, k);
    rod(c, p.x, p.y, cell.r, p.angle, k < n);
  }
}

function small(c: Pen, cell: Cell, n: number) {
  const d = cell.r * 1.1;
  c.drawImage(stamps[n], cell.x - d, cell.y - d, d * 2, d * 2);
}

function strand(c: Pen, from: Cell, to: Cell, color: string, weight: number, progress = 1) {
  const top = from.y + from.r, bottom = to.y - to.r;
  c.strokeStyle = color; c.lineWidth = weight;
  c.beginPath(); c.moveTo(from.x, top);
  c.lineTo(lerp(from.x, to.x, progress), lerp(top, bottom, progress));
  c.stroke();
}

function transfer(c: Pen, copy: Copy, from: Cell, to: Cell, k: number, progress: number) {
  const a = position(from, copy.slot), b = position(to, k);
  const r = lerp(from.r, to.r, progress);
  const x = lerp(a.x, b.x, progress) + (k < 5 ? 1 : -1) * r * 0.4 * Math.sin(progress * Math.PI);
  const y = lerp(a.y, b.y, progress);
  if (copy.red && r > 40) {
    circle(c, x, y, r * 0.218);
    c.fillStyle = C.paper; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = C.selfish; c.stroke();
  }
  rod(c, x, y, r, lerp(a.angle, b.angle, progress), copy.red);
}

export function closeUp(s: Stage, pair: Runs[], step: number, t: number, total: number) {
  const { ctx: c, w } = s;
  const both = step !== 2;
  const child = pair[both ? 0 : 1].trace[0];
  const short = s.h < 500;
  const r = Math.min(short ? 54 : 76, w * 0.183), y = short ? 127 : 155;
  const mom = { x: w * 0.75, y, r }, dad = { x: w * 0.25, y, r };
  const baby = { x: w / 2, y: short ? 256 : 364, r: Math.min(short ? 59 : 82, w * 0.24) };
  legend(c, [
    { color: C.selfish, label: tr("自私的", "Selfish") },
    { color: C.ok, shape: "line", label: tr("普通的", "Ordinary") },
  ], 14, 21, w - 28);
  stepDots(c, step + 1, total, w - 61, 21);
  label(c, step === 0 ? tr("父亲", "Father") : both ? tr("父亲传来 5 颗", "5 from father") : tr("父亲传来 0 颗", "0 from father"), dad.x, 56, title);
  label(c, step === 0 ? tr("母亲", "Mother") : both ? tr("母亲传来 5 颗", "5 from mother") : tr("母亲传来 10 颗", "10 from mother"), mom.x, 56, title);
  c.setLineDash([4, 5]);
  if (both) strand(c, dad, baby, C.machine, 1.6);
  strand(c, mom, baby, C.membrane, 1.6);
  c.setLineDash([]);
  c.save();
  if (!both) c.globalAlpha = 1 - 0.52 * ease(t * 2);
  specimen(c, dad, pair[0].cells[pair[0].trace[0][5].parent]);
  c.restore();
  specimen(c, mom, pair[0].cells[child[0].parent]);
  vessel(c, baby);
  if (both) {
    c.strokeStyle = C.machine; c.lineWidth = 1; c.setLineDash([3, 3]);
    c.beginPath(); c.moveTo(baby.x, baby.y - baby.r + 5); c.lineTo(baby.x, baby.y + baby.r - 5); c.stroke();
    c.setLineDash([]);
  }
  label(c, tr("孩子", "Child"), w / 2, s.h - 29, title);
  if (!step) return;
  child.forEach((copy, k) => {
    const start = copy.red ? 0.48 : (k % 5) * 0.05 + (!both && k >= 5 ? 0.34 : 0);
    transfer(c, copy, both && k >= 5 ? dad : mom, baby, k, ease((t - start) / (copy.red ? 0.52 : 0.35)));
  });
}

// Move only the surplus dots. Keeping the others in place lets the reader
// check that it is still the same ten, even when the split is uneven.
export function transfers(before: Uint8Array, after: Uint8Array) {
  function surplus(a: Uint8Array, b: Uint8Array) {
    const slots = [];
    for (let i = 0; i < a.length; i++) {
      for (let k = b[i]; k < a[i]; k++) slots.push({ i, k });
    }
    return slots;
  }
  const to = surplus(after, before);
  return surplus(before, after).map((from, i) => ({ from, to: to[i] }));
}

export function table(s: Stage, arms: Experiment[], step: number, t: number, moves: ReturnType<typeof transfers>, showChance: boolean) {
  const { ctx: c, w } = s;
  const key = [
    { color: C.selfish, label: tr("自私", "Selfish") },
    { color: C.ok, shape: "line" as const, label: tr("普通", "Ordinary") },
  ];
  if (step > 3) key.push({ color: C.ink, shape: "line", label: tr("当母亲的相对机会", "Chance as mother") });
  legend(c, key, 12, 19, w - 20);
  const short = s.h < 500;
  rule(c, 12, short ? 188 : 254, w - 12);
  // Keep A stationary while the reader redistributes B. The rare tall
  // spike at zero is capped and labelled with its full count beside it.
  const peak = TRIALS / 4;
  arms.forEach((arm, index) => {
    const top = short ? 37 + index * 163 : 48 + index * 222;
    const pitch = (w - 22) / 10, r = Math.min(21, pitch * 0.421);
    const parent = (i: number) => ({ x: 11 + pitch * (i + 0.5), y: top + (short ? 36 : 51), r });
    const heading = !index ? tr("甲 · 每家一颗", "A · One per family")
      : tr(`乙 · 分给 ${arm.families} 家`, `B · In ${arm.families} ${arm.families === 1 ? "family" : "families"}`);
    label(c, heading, 12, top + 5, { size: 14, weight: 600 });
    const result = step === 6 ? tr(`孩子里有 ${arm.first} 颗红的`, `${arm.first} red in offspring`)
      : step === 7 ? tr(`预计占 ${(arm.expected * 100).toFixed(1)}%`, `Expected ${(arm.expected * 100).toFixed(1)}%`)
      : tr("红点 10 / 100", "10 red of 100");
    label(c, result, w - 12, top + 5, { size: 13, align: "right", color: C.selfish, weight: 600 });
    const moving = index === 1 && moves.length > 0 && t < 1;
    arm.cells.forEach((n, i) => {
      const cell = parent(i);
      if (moving && moves.some(m => m.to.i === i)) {
        specimen(c, cell, n, true);
        for (let k = 0; k < n; k++) {
          if (moves.some(m => m.to.i === i && m.to.k === k)) continue;
          const p = position(cell, k);
          rod(c, p.x, p.y, r, p.angle, true);
        }
      } else small(c, cell, n);
      if (step === 3) return;
      const y = cell.y + r + 7, half = r * 0.83;
      const weight = lerp(1, fitness(n), step === 4 ? ease(t) : 1);
      rule(c, cell.x - half, y, cell.x + half, C.line, 3);
      rule(c, cell.x - half, y, cell.x - half + 2 * half * weight, C.ink, 3);
    });
    if (moving) {
      const p = ease(t);
      for (const { from, to } of moves) {
        const a = position(parent(from.i), from.k), b = position(parent(to.i), to.k);
        rod(c, lerp(a.x, b.x, p), lerp(a.y, b.y, p) - 17 * Math.sin(p * Math.PI), r, 0, true);
      }
    }
    if (step <= 4) {
      const n = arm.cells[0];
      const zoom = short ? { x: 52, y: top + 104, r: 32 } : { x: 60, y: top + 143, r: 40 };
      const src = parent(0);
      strand(c, { ...src, r: r + 11 }, zoom, C.inkSoft, 1);
      specimen(c, zoom, n);
      const first = step === 3 || !showChance ? (index ? tr("十颗全挤在这一家。", "All ten in one family.") : tr("家家都混着一颗红的。", "One in each family."))
        : tr(`传出红点的机会 ${(100 * redChance(n)).toFixed(1)}%`, `Red per copy · ${(100 * redChance(n)).toFixed(1)}%`);
      const second = step === 3 ? (index ? tr("其余九家都是绿的。", "Nine families have none.") : tr("每颗红的都有九个对手。", "Nine green rivals each."))
        : index ? tr("当母亲的机会只剩一成。", "Odds vs all-green · 1 to 10") : tr("当母亲的机会家家相同。", "Equal odds for all ten.");
      label(c, first, zoom.x + zoom.r + 16, zoom.y - 13, { size: 13, weight: 600 });
      label(c, second, zoom.x + zoom.r + 16, zoom.y + 14);
    } else if (step === 7) {
      histogram(s, arm, top + (short ? 64 : 93), peak, moves.length ? 1 : t);
    } else {
      const mom = parent(arm.trace[0][0].parent);
      outline(c, mom);
      if (step === 5) {
        const child = { x: w / 2, y: top + (short ? 100 : 144), r: short ? 29 : 36 };
        strand(c, { ...mom, r: r + 10 }, child, C.ink, 2.5, ease(t * 3));
        vessel(c, child);
        arm.trace[0].forEach((copy, k) => {
          const p = ease((t - 0.2 - k * 0.045) / 0.39);
          if (p > 0) transfer(c, copy, mom, child, k, p);
        });
        label(c, tr("第一个孩子", "First child"), w / 2, top + (short ? 142 : 195), center);
      } else {
        for (let i = 9; i >= 0; i--) {
          const from = parent(arm.trace[i][0].parent);
          const child = { ...parent(i), y: top + (short ? 102 : 148) };
          const p = i ? ease(2.8 * t - 1.1 - i * 0.075) : 1;
          if (!i) {
            const pull = ease(2 * t);
            child.x = lerp(w / 2, child.x, pull);
            child.r = lerp(short ? 29 : 36, child.r, pull);
          }
          strand(c, { ...from, r: r + 10 }, child, i ? wash(C.membrane, 0.42) : C.ink, i ? 1.2 : 2.5, p);
          c.globalAlpha = p;
          small(c, child, arm.children[i]);
          if (!i) outline(c, child);
          c.globalAlpha = 1;
        }
        const n = arm.trace.filter(row => row[0].parent === 0).length;
        label(c, tr(`第一家这次当了 ${n} 回母亲`, `First family · offspring ${n}`), w / 2, top + (short ? 138 : 189), center);
      }
    }
  });
}

function histogram(s: Stage, arm: Experiment, y: number, peak: number, t: number) {
  const { ctx: c, w } = s;
  const dx = (w - 52) / 41;
  const x = (n: number) => 18 + dx * n;
  const base = y + (s.h < 500 ? 44 : 66);
  rule(c, 12, base, w - 15);
  for (let i = 0; i <= 41; i++) {
    const count = i !== 41 ? arm.hist[i] : arm.tail;
    if (!count) continue;
    const height = (base - y - 4) * Math.min(1, count / peak) * ease(t);
    c.fillStyle = C.membrane;
    c.fillRect(x(i) - dx * 0.4, base - height, dx * 0.8, height);
    if (count > peak && t === 1) {
      const tip = x(i);
      line(c, `M${tip - 5} ${y + 8}l5 -7l5 7`, C.membrane, 2);
    }
  }
  for (const n of [10, arm.expected * 100]) {
    c.setLineDash(n === 10 ? [3, 3] : []);
    c.strokeStyle = n === 10 ? C.ink : C.selfish;
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(x(n), y); c.lineTo(x(n), base); c.stroke();
  }
  for (const i of [0, 10, 20, 30, 41]) label(c, i === 41 ? ">40" : String(i), x(i), base + 12, center);
  label(c, tr(`头一回有 ${arm.first} 颗红的`, `First draw · ${arm.first} red`), w - 12, y + 8, { align: "right", weight: 600 });
  const hits = arm.hist[0];
  label(c, tr(`零颗 · ${hits} / ${TRIALS} 次`, `Zero · ${hits} of ${TRIALS} trials`), w - 12, y + 27, { align: "right" });
  label(c, tr("红点数 · 柱高是次数，虚线是起点，红线是期望", "Trials by red count · dashed start, solid mean"), w / 2, base + 35, center);
}

// The two populations face the same scale. Each half-row is a 40 px target.
export const ROW_TOP = 51;
export const ROW_HEIGHT = 40;
export function distribution(s: Stage, pair: Runs[], many: boolean, previous: number[][], t: number, focus: number) {
  const { ctx: c, w } = s;
  const mid = w / 2, gap = 31, width = mid - gap - 40;
  const height = (s.h - ROW_TOP - 11) / 11;
  label(c, many ? tr("红点/局", "Red/run") : tr("红点/家", "Red/family"), mid, 28, center);
  pair.forEach((arm, side) => {
    const sign = side ? 1 : -1;
    const align = side ? "right" : "left";
    const x = side ? w - 12 : 12;
    const data = many ? arm.hist : arm.bins;
    label(c, side ? tr("只从母亲传", "Mother only") : tr("双亲各半", "Half from each"), x, 15, { ...title, align });
    const n = many ? arm.totals.reduce((sum, k) => sum + Number(k > 180), 0) : arm.totals[0];
    const result = many ? tr(`${n} 局红点过半`, `Majority in ${n}/${TRIALS}`)
      : tr(`红点 ${n} / 360`, `${n} red of 360`);
    label(c, result, x, 36, { align, color: C.selfish, weight: 600 });
    const base = mid + sign * gap;
    for (let i = 0; i <= 10; i++) {
      const y = ROW_TOP + (i + 0.5) * height;
      if (!side) {
        rule(c, 12, y - height / 2, w - 12);
        if (many) {
          label(c, i ? `${(i - 1) * CELLS + 1}–${i * CELLS}` : "0", mid, y, { ...center, size: 11 });
        } else {
          small(c, { x: mid + 8, y, r: Math.min(15, height * 0.4) }, i);
          label(c, String(i), mid - 17, y, { ...center, weight: 600 });
        }
      }
      if (focus === side * 11 + i) {
        c.fillStyle = C.water;
        c.fillRect(base, y - height / 2 + 2, sign * (width + 30), height - 4);
        rule(c, base, y + height / 2 - 3, base + sign * (width + 30), C.ink, 2);
      }
      const count = lerp(previous[side][i], data[i], ease(t));
      if (!count && !data[i]) continue;
      const len = width * count / (many ? TRIALS : CELLS);
      c.fillStyle = C.membrane;
      c.fillRect(base, y - 7, sign * len, 14);
      if (!many) {
        c.fillStyle = wash(C.paper, 0.76);
        for (let j = 1; j < count; j++) c.fillRect(base + sign * width * j / CELLS, y - 7, sign * 0.9, 14);
      }
      if (data[i]) label(c, String(data[i]), base + sign * (len + 5), y,
        { align: side ? "left" : "right", size: 13, weight: 600, halo: false });
    }
  });
}

export function descendants(s: Stage, arm: Runs, id: number, t: number) {
  const { ctx: c, w } = s;
  const children = arm.trace.map((copies, i) => ({ copies, i })).filter(child => child.copies.some(copy => copy.parent === id));
  const parent = { x: w / 2, y: s.h < 500 ? 90 : 110, r: s.h < 500 ? 45 : 60 };
  const mode = arm.mode === "both" ? tr("双亲各半", "Half from each") : tr("只从母亲传", "Mother only");
  label(c, tr(`${mode} · 第 ${id + 1} 家`, `${mode} · Family ${id + 1}`), w / 2, 22, title);
  specimen(c, parent, arm.cells[id]);
  if (!children.length) {
    c.setLineDash([4, 4]);
    rule(c, 15, 220, w - 15, C.muted); c.setLineDash([]);
    label(c, tr("这一次，36 个孩子都没抽中它。", "None of the 36 children drew this family."), w / 2, 220, { align: "center", weight: 600 });
    for (let i = 0; i < CELLS; i++) {
      circle(c, w / 2 + (i % 6 - 2.5) * 36, 269 + Math.floor(i / 6) * 36, 12);
      c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
    }
    return;
  }
  const rows = Math.ceil(children.length / (children.length > 12 ? 6 : 4));
  const cols = Math.ceil(children.length / rows);
  const pitch = Math.min(142, (w - 20) / cols);
  const r = Math.min(56, pitch * 0.38, 110 / rows - 10);
  const positions = children.map((_, j) => {
    const row = Math.floor(j / cols);
    const inRow = Math.min(cols, children.length - row * cols);
    const x = w / 2 + (j % cols - (inRow - 1) / 2) * pitch;
    const y = (s.h < 500 ? 230 : 314) + (row - (rows - 1) / 2) * 228 / rows;
    return { x, y, r };
  });
  for (const child of positions) strand(c, parent, child, C.inkSoft, 1.5, ease(2 * t));
  children.forEach(({ copies, i }, j) => {
    const child = positions[j];
    const { x, y } = child;
    c.globalAlpha = ease(t * 2 - 0.5);
    vessel(c, child);
    copies.forEach((copy, k) => {
      const p = position(child, k);
      rod(c, p.x, p.y, r, p.angle, copy.red);
      if (copy.parent !== id) return;
      c.beginPath(); c.arc(x, y, r + 3, p.angle - Math.PI * 0.6, p.angle - Math.PI * 0.4);
      c.strokeStyle = C.ink; c.lineWidth = 2.5; c.stroke();
    });
    label(c, tr(`孩子 ${i + 1}`, `Child ${i + 1}`), x, y + r + 17, { ...center, size: cols > 4 ? 11 : 12 });
    c.globalAlpha = 1;
  });
  label(c, tr("黑弧圈出从这一家复制的那一份。", "Black arcs mark copies from this family."), w / 2, s.h - 29, center);
}
