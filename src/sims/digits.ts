// Fingers carved by cell death. A hand starts as a paddle with five digit
// rays inside; the cells between the rays receive a signal to die, shrink,
// break into little packets and are cleared away, from the rim inwards. In a
// duck, a blocker (Gremlin) keeps most of the web cells alive.

import { C, circle, guide, stepText, label, legend, mix, readout, row, stage } from "./lib";
import { sequence } from "./development-sequence";
import { tr } from "../i18n";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { cellStamp } from "./cell-stamp";
import { seeded } from "./random";

const CORE = mix(C.ink, C.proton, 0.65);
const WEB = mix(C.paper, C.proton, 0.29);
const SKIN = mix(C.paper, C.proton, 0.48);

interface Cell {
  x: number;
  y: number;
  /** 0 = web between digits, 1 = digit flank, 2 = digit core (future bone), 3 = palm. */
  kind: number;
  /** Time (0..1) at which this cell starts to die; Infinity if it never does. */
  dies: number;
  duckDies: number;
  jitter: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  let duck = false;
  let T = 0;
  const s = stage(host, 0.66, 465, () => draw(T, duck), 1.05);
  const tally = row(host, "readout experiment-result");
  tally.hidden = true;

  // Cells in unit coordinates: the palm centre is at (0, 0), the plate rim at radius 1, fingers point up.
  const rays = [-0.95, -0.47, 0, 0.47, 0.95].map((a) => ({ a: a * 0.95, dx: Math.sin(a * 0.95), dy: -Math.cos(a * 0.95) }));
  // Compare the same web and the same magnified cell on every replay.
  const random = seeded(1996);
  const cells: Cell[] = [];
  const step = 0.052;
  for (let y = -1.05; y <= 0.45; y += step * 0.87) {
    const row = Math.round(y / (step * 0.87));
    for (let x = -1.1; x <= 1.1; x += step) {
      const cx = x + (row % 2 ? step / 2 : 0) + (random() - 0.5) * step * 0.25;
      const cy = y + (random() - 0.5) * step * 0.25;
      const r = Math.hypot(cx, cy);
      const ang = Math.atan2(cx, -cy);
      const inPalm = (r < 0.5 && cy < 0.2) || (Math.abs(cx) < 0.3 && cy < 0.45);
      const inPlate = r < 1 && Math.abs(ang) < 1.2 && cy < 0.15;
      if (!inPalm && !inPlate) continue;
      let near = Infinity;
      for (const ray of rays) {
        const along = cx * ray.dx + cy * ray.dy;
        if (along < 0.3) continue;
        near = Math.min(near, Math.abs(cx * ray.dy - cy * ray.dx));
      }
      const kind = inPalm && (r < 0.42 || cy > 0) ? 3 : near < 0.05 ? 2 : near < 0.11 ? 1 : 0;
      // Death sweeps in from the rim of the plate towards the palm.
      const dies = kind === 0 ? 0.1 + 0.68 * Math.max(0, (1 - r) / 0.62) + random() * 0.08 : Infinity;
      const duckDies = kind === 0 && r > 0.93 ? dies : Infinity;
      cells.push({ x: cx, y: cy, kind, dies, duckDies, jitter: random() * Math.PI * 2 });
    }
  }

  const web = cells.filter((c) => c.kind === 0).length;
  let last = "";
  const tiles = [WEB, SKIN, CORE, SKIN].map(cellStamp);
  // A separate high-resolution plate keeps the cut lines and nucleus clear
  // in the magnifier, even when only a few pixels are left in the web.
  const detail = plate(64, 64, c => {
    const shell = new Path2D("M32 2C49 1 62 16 62 32C63 49 49 62 32 62C12 62 2 47 2 32Q3 3 32 2Z");
    fill(c, shell, WEB);
    c.save();
    c.clip(shell);
    bloom(c, 19, 44, 33, 22, C.proton, 0.31, 5);
    bloom(c, 40, 12, 28, 19, C.paper, 0.58, 29);
    grain(c, shell, 0.4);
    c.restore();
    line(c, shell, CORE, 1.8);
    line(c, "M6 36Q8 56 31 58M11 43Q15 54 33 55M44 8Q55 13 57 27", CORE, 1);
    dot(c, 35, 35, 12, mix(WEB, C.ink, 0.43));
    dot(c, 39, 32, 3.6, CORE);
    for (const [x, y] of [[15, 23], [24, 47], [42, 17], [51, 38]]) dot(c, x, y, 1.6, CORE);
  });
  const fixed = document.createElement("canvas");
  const focus = cells.filter((c) => c.kind === 0).reduce((a, b) =>
    Math.hypot(a.x - 0.5, a.y + 0.54) < Math.hypot(b.x - 0.5, b.y + 0.54) ? a : b);
  // Pause while this particular cell is shrinking, then while its fragments
  // are still visible.
  const seek = sequence(host, [tr("人和鸡", "Human or chick"), tr("鸭子", "Duck")], [focus.dies + 0.025, focus.dies + 0.085, 1], draw);
  const out = readout(host);
  function draw(time: number, control: boolean) {
    T = time;
    duck = control;
    const { ctx, w, h } = s;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    const scale = Math.min(w * 0.46, (h - 81) / 1.5);
    const ox = w / 2;
    const oy = (h - 10) / 2 + scale * 0.27;
    const cr = scale * 0.026;
    let dead = 0;
    let dying = 0;
    // Cache the structures that remain when the web disappears.
    const dpr = s.canvas.width / w;
    if (fixed.width !== s.canvas.width || fixed.height !== s.canvas.height) {
      fixed.width = s.canvas.width;
      fixed.height = s.canvas.height;
      const base = fixed.getContext("2d")!;
      base.scale(dpr, dpr);
      bloom(base, ox, oy - 0.29 * scale, scale * 0.84, scale * 0.61, C.membrane, 0.065, 18);
      for (const c of cells) if (c.kind !== 0) stamp(base, c);
    }
    ctx.drawImage(fixed, 0, 0, w, h);
    function stamp(c: CanvasRenderingContext2D, cell: Cell) {
      const r = cr * (1.07 + 0.085 * Math.sin(cell.jitter));
      c.drawImage(tiles[cell.kind], ox + cell.x * scale - r, oy + cell.y * scale - r, 2 * r, 2 * r);
    }
    ctx.fillStyle = C.inkSoft;
    for (const c of cells) {
      if (c.kind !== 0) continue;
      const p = (T - (duck ? c.duckDies : c.dies)) / 0.14;
      if (p <= 0) {
        stamp(ctx, c);
        continue;
      }
      if (p >= 1) {
        dead++;
        continue;
      }
      dying++;
      if (p < 0.38) {
        circle(ctx, ox + c.x * scale, oy + c.y * scale, cr * (1 - p));
        ctx.fill();
        continue;
      }
      const k = (p - 0.38) / 0.62;
      for (let i = 0; i < 3; i++) {
        const a = c.jitter + i * Math.PI * 2 / 3;
        const d = cr * (0.42 + k * 0.9);
        circle(ctx, ox + c.x * scale + Math.cos(a) * d, oy + c.y * scale + Math.sin(a) * d, cr * 0.34 * (1 - k * k));
        ctx.fill();
      }
    }
    // Keep a single cell in view at a useful scale while the wave passes it.
    const mag = Math.min(42, w * 0.095);
    const mx = w * 0.847;
    const my = h * 0.755;
    const fx = ox + focus.x * scale;
    const fy = oy + focus.y * scale;
    const q = Math.max(0, Math.min(1, (T - (duck ? focus.duckDies : focus.dies)) / 0.14));
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = C.inkSoft;
    ctx.beginPath();
    ctx.moveTo(fx + cr * 1.5, fy);
    ctx.lineTo(mx, my);
    ctx.stroke();
    circle(ctx, fx, fy, cr * 1.65);
    ctx.stroke();
    circle(ctx, mx, my, mag);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.stroke();
    if (q < 0.38) {
      const r = mag * 0.76 * (1 - q);
      ctx.drawImage(detail, mx - r, my - r, 2 * r, 2 * r);
    } else if (q < 1) {
      const k = (q - 0.38) / 0.62;
      for (let i = 0; i < 3; i++) {
        const a = focus.jitter + i * Math.PI * 2 / 3;
        const r = mag * 0.24 * (1 - k * k);
        const d = mag * (0.32 + k * 0.62);
        dot(ctx, mx + Math.cos(a) * d, my + Math.sin(a) * d, r, WEB);
        ctx.strokeStyle = CORE;
        ctx.lineWidth = Math.min(r, 1.4);
        ctx.stroke();
      }
    } else label(ctx, tr("已清除", "Gone"), mx, my, { align: "center", size: 11 });
    legend(ctx, [{ color: CORE, stamp: tiles[2], label: tr("未来的指骨", "Future bones") }, { color: WEB, stamp: tiles[0], label: tr("指间细胞", "Web cells") }, { color: C.inkSoft, label: tr("凋亡中", "Dying") }], 14, 19, w - 28);
    const stage = T < 0.1 ? 0 : T < focus.dies + 0.38 * 0.14 ? 1 : T < 0.8 ? 2 : 3;
    const phase = stage === 0 ? tr("指间还是一整片", "A continuous web")
      : duck ? tr("大部分蹼保留下来", "Most of the web survives")
      : stage === 1 ? tr("细胞从边缘向内萎缩", "Shrinkage spreads inwards")
      : stage === 2 ? tr("细胞碎成小包，逐渐被清除", "Fragments are cleared away")
      : tr("手指分开了", "The fingers separate");
    label(ctx, phase, w / 2, h - 19, { size: 14, weight: 600, align: "center", halo: false });
    const result = duck && stage ? tr(`指间还剩 ${web - dead} 个细胞`, `${web - dead} web cells left`)
      : stage === 3 ? tr(`凋亡中 ${dying} 个 · 已清除 ${dead} / ${web} 个`, `${dying} dying · ${dead} of ${web} web cells cleared`) : "";
    if (tally.textContent !== result) {
      tally.textContent = result;
      tally.hidden = !result;
    }
    const status = !stage ? tr("指骨之间的细胞还连成一片，先看边缘。", "Start at the rim of the sheet of cells between the future bones.")
      : duck ? tr("鸭子的蹼里有一种蛋白质叫 Gremlin，挡住了大部分 BMP 信号。", "A duck protein called Gremlin blocks much of the BMP signal.")
      : stage === 1 ? tr("看放大镜里那一个，指缝里的细胞收到 BMP 信号，开始凋亡。", "Watch the cell in the lens as BMP helps trigger cell death between the digits.")
      : stage === 2 ? tr("细胞缩小，碎成小包，邻居把它们吞掉。", "Cells shrink and break into packets that neighbours engulf.")
      : tr("换成鸭子比一比。", "Compare with the duck.");
    const text = `${stepText(stage + 1, 4)} · ${phase} · ${status}`;
    if (text !== last) out.textContent = last = text;
  }
  draw(0, false);
  guide(el, (duck, tick) => seek(tick, duck === 1));
}
