// Five scenes tracing a viral fragment from one cell to a family and,
// millions of years later, a protein used by placental cells.
import { C, FONT, NARROW, animate, arrow, button, circle, easeInOut, label, mix, playButton, readout, reducedMotion, row, stage, stepDots, stepText } from "./lib";
import { helix, membrane, vesicle, volume } from "./cell-illustration";
import { tr } from "../i18n";

const DNA = C.inkSoft;
const VIRUS = C.selfish;
const ENV = C.ok;
const PLAY_S = 2.6;

export function mount(el: HTMLElement, data: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 355, () => draw(), 1);
  const envelope = volume(s.ctx, C.card, mix(C.membrane, C.water, 0.56));
  const fusion = data.scene === "fusion";
  const scenes = [entry, reverseCopy, insert, inherit];
  const captions = [
    tr("绿色外壳蛋白让两层膜融合，把病毒的 RNA 和反向抄写机送进细胞。", "The green coat protein fuses the membranes, letting viral RNA and a reverse-copying enzyme into the cell."),
    tr("反向抄写机把 RNA 抄成 DNA，和第四集的方向相反。", "The enzyme copies RNA back into DNA, reversing the flow in episode 4."),
    tr("病毒的 DNA 嵌进染色体，细胞复制染色体时也复制了它。", "Viral DNA joins a chromosome and gets copied along with it."),
    tr("如果这枚卵子发育成孩子，孩子的每个细胞都会带着这段 DNA。再往下传，后代有的会继承这段红色的片段，有的不会。", "A child born from this egg carries the fragment in every cell. Some descendants may inherit the red fragment, others may not."),
  ];
  const ctl = row(host);
  let step = 0;
  let time = reducedMotion() ? PLAY_S : 0;
  const play = playButton(ctl, true, (running) => {
    if (running && time === PLAY_S) time = 0;
  });
  if (!fusion) {
    const back = button(ctl, tr("← 上一步", "← Back"), () => go(step - 1));
    const next = button(ctl, "", () => go((step + 1) % scenes.length), "btn-primary");
    const out = readout(host);
    function go(n: number) {
      step = n;
      back.disabled = step === 0;
      next.textContent = step === scenes.length - 1 ? tr("↺ 重来", "↺ Restart") : tr("下一步 →", "Next →");
      time = reducedMotion() ? PLAY_S : 0;
      play.set(time === 0);
      out.textContent = `${stepText(step + 1, scenes.length)} · ${captions[step]}`;
      draw();
    }
    go(0);
  } else draw();
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.font = `12px ${FONT}`;
    ctx.lineCap = "round";
    if (fusion) return fossils(ctx, w, h, time / PLAY_S, w < NARROW, envelope);
    scenes[step](ctx, w, h - 24, time / PLAY_S, w < NARROW, envelope);
    stepDots(ctx, step + 1, scenes.length, w / 2, h - 15);
  }
  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(PLAY_S, time + dt);
    if (time === PLAY_S) play.set(false);
    draw();
  });
}

function entry(c: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean, envelope: CanvasGradient): void {
  const my = h * 0.58;
  const x = w * 0.34;
  const r = narrow ? 36 : 44;
  const touch = easeInOut(p / 0.43);
  const merge = easeInOut((p - 0.43) / 0.28);
  const inside = easeInOut((p - 0.6) / 0.4);
  const start = r + 26;
  const y = start + (my - r - start) * touch + r * merge;
  const cy = y + (h * 0.83 - y) * inside;
  c.fillStyle = C.water;
  c.fillRect(12, my, w - 24, h - my);
  c.fillStyle = C.membrane;
  c.globalAlpha = 0.13;
  for (let k = 0; k < 68; k++) {
    const u = 15 + (w - 30) * (k * 0.618 % 1);
    circle(c, u, my + 7 + (h - my - 12) * ((k * 0.413 + 1 + Math.sin(k * 35)) % 1), 0.9 + k % 3 * 0.6);
    c.fill();
  }
  c.globalAlpha = 1;
  c.beginPath();
  for (let u = 12; u <= w - 12; u += 2) {
    const d = Math.exp(-(((u - x) / (r * 1.4)) ** 2)) * merge * (1 - inside) * r * 0.6;
    c.lineTo(u, my + d + 1.8 * Math.sin((u - x) / 22));
  }
  membrane(c);
  const left = x + r + 24;
  label(c, tr("细胞膜", "Cell membrane"), w - 18, my - 16, { align: "right" });
  // A ghost of the starting envelope keeps the causal picture readable
  // after playback stops, including when reduced motion skips the tween.
  const vy = merge === 1 ? start : y;
  c.globalAlpha = merge === 1 ? 0.64 * inside : 1 - merge;
  vesicle(c, x, vy, r, envelope);
  circle(c, x, vy, r);
  membrane(c);
  c.lineWidth = 3;
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    c.strokeStyle = ENV;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r, vy + Math.sin(a) * r);
    c.lineTo(x + Math.cos(a) * (r + 10), vy + Math.sin(a) * (r + 10));
    c.stroke();
    c.fillStyle = ENV;
    for (const d of [-0.052, 0.052]) {
      circle(c, x + Math.cos(a + d) * (r + 10), vy + Math.sin(a + d) * (r + 10), 3.2);
      c.fill();
    }
  }
  c.globalAlpha = 1;
  label(c, tr("病毒", "Virus"), left, start - 8, { size: 14, weight: 600 });
  c.fillStyle = ENV;
  circle(c, left + 4, start + 14, 4);
  c.fill();
  label(c, tr("外壳蛋白", "Coat protein"), left + 14, start + 14);
  if (inside > 0.6) arrow(c, x, start + r + 15, x, cy - 23, C.inkSoft);
  for (const off of [-6, 6]) squiggle(c, x - r * 0.57, cy + off, r, DNA);
  enzyme(c, x + r * 0.63, cy, 0.66);
  if (inside > 0.3) {
    label(c, tr("病毒的 RNA", "Viral RNA"), left - 12, cy - 11, { weight: 600, halo: false });
    label(c, tr("反向抄写机", "Copying enzyme"), left - 12, cy + 10, { halo: false });
  }
}

// The same cleft and curved ridges identify the enzyme after the change of scale.
const lobes = new Path2D("M-14 0Q-16-8-9-9Q-6-15 1-11Q8-13 12-6L5-3L3 1L14 3Q16 12 5 11Q-1 15-6 10Q-15 10-14 0Z");
const folds = new Path2D("M-10-3Q-8-8-4-6Q0-11 6-8M-8 5Q-5 2-1 6Q3 10 9 7");
function enzyme(c: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = C.machine;
  c.fill(lobes);
  c.lineWidth = 1.4;
  c.strokeStyle = C.inkSoft;
  c.stroke(lobes);
  c.strokeStyle = C.water;
  c.stroke(folds);
  c.restore();
}

function reverseCopy(c: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  const n = narrow ? 12 : 18;
  const sq = Math.min(31, (w - 36) / n);
  const x0 = (w - n * sq) / 2;
  const ry = h * 0.24;
  const dy = ry + sq + 44;
  const head = easeInOut(p / 0.72) * n;
  const second = easeInOut((p - 0.72) / 0.28);
  const letters = "AUGGCUAACGUUCAGGAU";
  const comp: Record<string, string> = { A: "T", U: "A", G: "C", C: "G" };
  const strand = (y: number, units: number) => {
    c.fillStyle = DNA;
    c.fillRect(x0, y + sq / 2 - 1.5, sq * units, 3);
  };
  strand(ry, n);
  strand(dy, head);
  strand(dy + sq + 7, second * n);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * sq;
    const active = i === Math.floor(head);
    if (i < head) {
      c.fillStyle = C.machine;
      c.globalAlpha = 0.46 * (1 - second);
      c.fillRect(x + sq / 2 - 0.75, ry + sq, 1.5, dy - ry - sq);
      c.globalAlpha = 1;
    }
    tile(c, x, ry, sq, letters[i], active);
    if (i < head) tile(c, x, dy, sq, comp[letters[i]], active);
    if (i < second * n) {
      c.fillStyle = DNA;
      c.fillRect(x + sq / 2 - 1, dy + sq, 2, 7);
      tile(c, x, dy + sq + 7, sq, letters[i].replace("U", "T"), i === Math.floor(second * n));
    }
  }
  if (p < 0.76) {
    const x = x0 + Math.min(n - 0.5, head + 0.5) * sq;
    enzyme(c, x, ry + sq + 22, 1.38);
  }
  label(c, tr("病毒的 RNA", "Viral RNA"), x0, ry - 20, { size: 14, weight: 600 });
  label(c, tr("抄出来的 DNA", "DNA copy"), x0, dy + sq * 2 + 28, { size: 14, weight: 600 });
  const keyWidth = label(c, tr("反向抄写机", "Copying enzyme"), w - x0, ry - 20, { align: "right" });
  enzyme(c, w - x0 - keyWidth - 17, ry - 20, 0.73);
}

function insert(c: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  const y = h * 0.48;
  const open = easeInOut(p / 0.3);
  const drop = easeInOut((p - 0.29) / 0.37);
  const copy = easeInOut((p - 0.68) / 0.32);
  const vw = narrow ? 90 : 148;
  const mid = w / 2;
  const vy = h * 0.19 + (y - h * 0.19) * drop;
  const drawStrand = (cy: number, gap: number, insertY: number) => {
    chromosome(c, 17, mid - gap / 2, cy, DNA);
    chromosome(c, mid + gap / 2, w - 17, cy, DNA);
    chromosome(c, mid - vw / 2, mid + vw / 2, insertY, VIRUS);
  };
  drawStrand(y, vw * open, vy);
  label(c, tr("病毒的 DNA", "Viral DNA"), mid, vy - 24, { align: "center", weight: 600 });
  label(c, tr("细胞的一条染色体", "Cell chromosome"), 17, y + 25);
  if (copy) {
    c.globalAlpha = copy;
    const yy = y + h * 0.3 * copy;
    drawStrand(yy, vw, yy);
    if (copy > 0.75) {
      arrow(c, mid, y + 16, mid, yy - 17);
      label(c, tr("一起复制", "Copied together"), mid, yy + 26, { align: "center", weight: 600 });
    }
    c.globalAlpha = 1;
  }
}

function inherit(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean, envelope: CanvasGradient): void {
  const gens = 4;
  const shown = p * gens + 0.7;
  const top = 31;
  const gapY = (h - top - 31) / (gens - 1);
  const labels: [string, string][] = [
    ["带着病毒 DNA 的卵子", "egg with viral DNA"],
    ["孩子", "child"],
    ["孙辈", "grandchildren"],
    ["曾孙辈", "great-grandchildren"],
  ];
  for (let g = 0; g < gens; g++) {
    if (g > shown) break;
    const alpha = easeInOut(shown - g);
    const n = g === 0 ? 1 : 2 ** (g - 1);
    const y = top + g * gapY;
    ctx.globalAlpha = alpha;
    const L = narrow ? 10 : w * 0.06;
    const R = narrow ? w * 0.58 : w * 0.72;
    const xAt = (k: number, count: number) => L + ((k + 0.5) / count) * (R - L);
    for (let k = 0; k < n; k++) {
      const x = xAt(k, n);
      // One possible family. The right-hand branch did not inherit the fragment.
      const carries = g < 2 || k === 0;
      if (g > 0) {
        const px = g === 1 ? xAt(0, 1) : xAt(Math.floor(k / 2), n / 2);
        ctx.strokeStyle = carries ? VIRUS : C.dead;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, y - gapY + 29);
        ctx.bezierCurveTo(px, y - gapY * 0.4, x, y - gapY * 0.5, x, y - 18);
        ctx.stroke();
      }
      if (g === 0) {
        vesicle(ctx, x, y, 15, envelope);
        ctx.fillStyle = C.machine;
        circle(ctx, x + 2, y + 1, 6);
        ctx.fill();
      } else person(ctx, x, y);
      const bw = narrow ? 34 : 54;
      helix(ctx, x - bw / 2, y + 22, bw, 3.4, DNA);
      if (carries) {
        ctx.fillStyle = VIRUS;
        ctx.fillRect(x, y + 17, bw * 0.21, 10);
      }
    }
    ctx.fillStyle = C.inkSoft;
    ctx.textAlign = "right";
    label(ctx, tr(labels[g][0], labels[g][1]), w - 13, y, { align: "right" });
    ctx.globalAlpha = 1;
  }
}

function fossils(c: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean, envelope: CanvasGradient): void {
  const y = 54;
  const spots = narrow ? 7 : 11;
  const seg = (w - 32) / spots;
  const x = w / 2;
  label(c, tr("染色体上留下的病毒残骸", "Viral fossils along a chromosome"), x, 21, { size: 14, weight: 600, align: "center" });
  chromosome(c, 16, w - 16, y, DNA);
  for (let k = 0; k < spots; k++) {
    const sx = 16 + seg * (k + 0.5);
    const keep = k === Math.floor(spots / 2);
    const dead = !keep && p > (k * 0.37 % 1) * 0.43;
    c.fillStyle = dead ? C.dead : keep && p > 0.4 ? ENV : VIRUS;
    c.fillRect(sx - seg * 0.22, y - 9, seg * 0.44, 18);
    if (dead) {
      c.lineWidth = 1.5;
      c.strokeStyle = C.inkSoft;
      c.beginPath();
      c.moveTo(sx - 4, y - 4);
      c.lineTo(sx + 4, y + 4);
      c.moveTo(sx + 4, y - 4);
      c.lineTo(sx - 4, y + 4);
      c.stroke();
    }
  }
  const fuse = easeInOut((p - 0.59) / 0.41);
  const cy = h * 0.64;
  const r = Math.min(48, h * 0.135);
  if (p > 0.4) {
    label(c, tr("合胞素基因", "Syncytin gene"), x, y + 25, { align: "center", weight: 600 });
    arrow(c, x, y + 40, x, cy - r - 9, ENV);
  }
  c.fillStyle = C.water;
  // Shrink the gap, then widen a single neck between the two cells.
  const gap = Math.max(0, 1 - fuse * 3);
  if (gap) {
    for (const side of [-1, 1]) {
      const cx = x + side * r * (1 + 0.6 * gap);
      vesicle(c, cx, cy, r, envelope);
      circle(c, cx, cy, r);
      membrane(c);
    }
  } else {
    const neck = (fuse * 1.5 - 0.5) * r;
    c.beginPath();
    c.moveTo(x - r, cy - r);
    c.bezierCurveTo(x, cy - r, x, cy - neck, x, cy - neck);
    c.bezierCurveTo(x, cy - neck, x, cy - r, x + r, cy - r);
    c.arc(x + r, cy, r, -Math.PI / 2, Math.PI / 2);
    c.bezierCurveTo(x, cy + r, x, cy + neck, x, cy + neck);
    c.bezierCurveTo(x, cy + neck, x, cy + r, x - r, cy + r);
    c.arc(x - r, cy, r, Math.PI / 2, Math.PI * 1.5);
    c.save();
    c.translate(x, cy);
    c.scale(r * 2, r);
    c.fillStyle = envelope;
    c.fill();
    c.restore();
    membrane(c);
  }
  c.fillStyle = C.machine;
  for (const side of [-1, 1]) {
    const cx = x + side * r * (1 + 0.6 * gap);
    circle(c, cx, cy, r * 0.31);
    c.fillStyle = C.machine;
    c.fill();
    c.fillStyle = C.water;
    circle(c, cx - r * 0.08, cy - r * 0.08, r * 0.079);
    c.fill();
  }
  if (p > 0.4 && gap) {
    c.fillStyle = ENV;
    for (const side of [-1, 1]) for (const k of [-1, 0, 1]) {
      circle(c, x + side * (r * 0.6 * gap + 2 * Math.abs(k)), cy + 11 * k, 3.8);
      c.fill();
    }
  }
  label(c, tr("胎盘细胞", "Placental cells"), x, cy + r + 21, { align: "center", weight: 600 });
}

function squiggle(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const px = x + (i / 20) * len;
    const py = y + Math.sin(i * 1.3) * 3;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function tile(c: CanvasRenderingContext2D, x: number, y: number, s: number, letter: string, active: boolean) {
  c.fillStyle = active ? C.membrane : C.card;
  c.strokeStyle = C.line;
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(x + 1.5, y, s - 3, s, 4);
  c.fill();
  c.stroke();
  label(c, letter, x + s / 2, y + s / 2, { weight: 600, size: 14, align: "center", color: active ? C.card : C.ink, halo: false });
}

/** A stretch of double-stranded DNA from x0 to x1. */
function chromosome(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, color: string): void {
  if (x1 <= x0) return;
  helix(ctx, x0, y, x1 - x0, 6, color);
}

function person(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = C.water;
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = 1;
  circle(ctx, x, y, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.inkSoft;
  ctx.beginPath();
  ctx.arc(x, y - 5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 8);
  ctx.quadraticCurveTo(x, y - 5, x + 10, y + 8);
  ctx.quadraticCurveTo(x, y + 18, x - 10, y + 8);
  ctx.fill();
}
