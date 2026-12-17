// How a retrovirus became part of our genome, in five steps the reader steps
// through. 1: the virus's envelope protein fuses its membrane with the cell's
// and lets in its RNA and a reverse-copying enzyme. 2: the RNA is copied
// back into DNA. 3: the DNA is cut into a chromosome. 4: if that cell was an
// egg or a sperm, every descendant carries it. 5: millions of years later most
// copies are broken fossils, but one envelope gene now fuses placental cells.

import { FONT, NARROW, animate, button, css, readout, row, stage } from "./lib";
import { tr } from "../i18n";

const STEPS = 5;
const PLAY_S = 3.2;
const HOLD_S = 1.6;
const RNA = "#d1495b";
const DNA = "#2f6db5";
const VIRUS = "#e07a2b";
const ENV = "#3d8b5a";
const ENZYME = "#8d5fb5";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.46, 380, () => draw(), 0.95);
  const ctl = row(host);
  button(ctl, tr("← 上一步", "← Back"), () => go(step - 1));
  button(ctl, tr("下一步 →", "Next →"), () => go(step + 1), "btn-primary");
  const out = readout(host);

  let step = 0;
  let t = 0;
  const go = (k: number) => {
    step = (k + STEPS) % STEPS;
    t = 0;
  };

  const captions: [string, string][] = [
    [
      "① 病毒外壳上有一种蛋白质（绿色），能让病毒的膜和细胞膜融合在一起。融合以后，病毒的 RNA 和一台“反向抄写机”进了细胞。",
      "① A protein on the virus's envelope (green) fuses the virus's membrane with the cell's. Once they fuse, the virus's RNA and a reverse-copying enzyme are inside the cell.",
    ],
    [
      "② 反向抄写机把 RNA 抄成 DNA。第四集里信息从 DNA 流到 RNA；逆转录病毒让它倒着流。",
      "② The enzyme copies the RNA back into DNA. In episode 4 information flowed from DNA to RNA; a retrovirus makes it flow backwards.",
    ],
    [
      "③ 病毒的 DNA 被剪进细胞的一条染色体。从此细胞每复制一次自己的 DNA，都顺手替它抄一份。",
      "③ The viral DNA is cut into one of the cell's chromosomes. From now on, every time the cell copies its DNA, it copies the virus too.",
    ],
    [
      "④ 如果这个细胞恰好是一个卵子或精子，病毒 DNA 就出现在后代的每一个细胞里，一代代传下去。",
      "④ If the cell happens to be an egg or a sperm, the viral DNA turns up in every cell of the offspring, and is passed on generation after generation.",
    ],
    [
      "⑤ 几百万年后，大多数这样的拷贝抄错、坏掉，只剩残骸。偶尔有一个零件被留下来派上了用场：病毒用来融合膜的那个外壳蛋白，成了胎盘里让细胞融合的合胞素。",
      "⑤ Millions of years later, most such copies have decayed into broken fossils. Now and then one part is kept and put to use: the envelope protein the virus used to fuse membranes became syncytin, which fuses cells in the placenta.",
    ],
  ];

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const p = Math.min(1, t / PLAY_S);
    ctx.font = `12px ${FONT}`;
    ctx.lineCap = "round";
    [entry, reverseCopy, insert, inherit, fossils][step](ctx, w, h, p, w < NARROW);
    // Step dots.
    for (let k = 0; k < STEPS; k++) {
      ctx.fillStyle = k === step ? css("--accent") : css("--line");
      ctx.beginPath();
      ctx.arc(w / 2 + (k - 2) * 16, h - 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    out.innerHTML = tr(captions[step][0], captions[step][1]);
  }

  animate(host, (dt) => {
    t += dt;
    if (t > PLAY_S + HOLD_S) t = 0;
    draw();
  });
  draw();
}

// ---------- the five steps ----------

function entry(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  const my = h * 0.56;
  ctx.fillStyle = "rgba(233,167,160,0.18)";
  ctx.fillRect(0, my, w, h - my - 22);
  const touch = ease(Math.min(1, p / 0.4));
  const merge = ease(clamp((p - 0.4) / 0.3));
  const inside = ease(clamp((p - 0.6) / 0.4));
  const R = narrow ? 30 : 36;
  const vx = w * 0.5;
  const vy = 18 + R + (my - R - 18 - R) * touch + R * merge;
  // The membrane, dipping where the virus fuses with it.
  ctx.strokeStyle = css("--membrane");
  ctx.lineWidth = 3;
  for (const off of [-4, 4]) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const d = Math.exp(-(((x - vx) / (R * 1.4)) ** 2)) * merge * (1 - inside * 0.8) * R * 0.6;
      const y = my + off + d;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The virus: an envelope with spikes, fading as it merges into the membrane.
  ctx.globalAlpha = 1 - merge;
  ctx.strokeStyle = VIRUS;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(vx, vy, R, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.strokeStyle = ENV;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(vx + Math.cos(a) * R, vy + Math.sin(a) * R);
    ctx.lineTo(vx + Math.cos(a) * (R + 9), vy + Math.sin(a) * (R + 9));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(vx + Math.cos(a) * (R + 11), vy + Math.sin(a) * (R + 11), 3, 0, Math.PI * 2);
    ctx.fillStyle = ENV;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Its cargo: two RNA strands and the enzyme, carried on into the cell.
  const cy = vy + (h * 0.8 - vy) * inside;
  squiggle(ctx, vx - R * 0.45, cy - 6, R * 0.9, RNA);
  squiggle(ctx, vx - R * 0.45, cy + 6, R * 0.9, RNA);
  ctx.fillStyle = ENZYME;
  ctx.beginPath();
  ctx.arc(vx + R * 0.55, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = css("--muted");
  ctx.textAlign = "left";
  const widest = Math.max(...[tr("病毒的 RNA", "viral RNA"), tr("反向抄写机", "reverse-copying enzyme")].map((l) => ctx.measureText(l).width));
  const lx = Math.min(w - widest - 6, vx + R + 24);
  if (p < 0.4) {
    ctx.textAlign = "right";
    ctx.fillText(tr("病毒", "virus"), vx - R - 16, vy - 4);
    ctx.fillStyle = ENV;
    ctx.fillText(tr("外壳蛋白", "envelope protein"), vx - R - 16, vy + 12);
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
  }
  ctx.fillText(tr("细胞膜", "cell membrane"), 8, my - 10);
  ctx.fillText(tr("细胞里面", "inside the cell"), 8, my + 22);
  if (inside > 0.5) {
    ctx.fillStyle = RNA;
    ctx.fillText(tr("病毒的 RNA", "viral RNA"), lx, cy - 4);
    ctx.fillStyle = ENZYME;
    ctx.fillText(tr("反向抄写机", "reverse-copying enzyme"), lx, cy + 12);
  }
}

function reverseCopy(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  ctx.fillStyle = "rgba(233,167,160,0.18)";
  ctx.fillRect(0, 0, w, h - 22);
  const n = narrow ? 12 : 18;
  const sq = Math.min(26, (w - 40) / n);
  const x0 = (w - n * sq) / 2;
  const ry = h * 0.32;
  const dy = ry + sq + 10;
  const head = ease(Math.min(1, p / 0.75)) * n;
  const second = clamp((p - 0.75) / 0.25);
  const letters = "AUGGCUAACGUUCAGGAU";
  const comp: Record<string, string> = { A: "T", U: "A", G: "C", C: "G" };
  for (let i = 0; i < n; i++) {
    const x = x0 + i * sq;
    ctx.globalAlpha = 1 - second * 0.7;
    tile(ctx, x, ry, sq, RNA, letters[i % letters.length]);
    ctx.globalAlpha = 1;
    if (i < head) tile(ctx, x, dy, sq, DNA, comp[letters[i % letters.length]]);
    if (i < second * n) tile(ctx, x, dy + sq + 2, sq, DNA, letters[i % letters.length].replace("U", "T"));
  }
  if (p < 0.78) {
    ctx.fillStyle = ENZYME;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(x0 + head * sq, (ry + dy + sq) / 2, sq * 0.7, sq * 1.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
  ctx.fillStyle = RNA;
  ctx.fillText(tr("病毒的 RNA", "viral RNA"), x0, ry - 8);
  ctx.fillStyle = DNA;
  ctx.fillText(tr("抄出来的 DNA", "the DNA copy"), x0, dy + sq * 2 + 18);
  ctx.fillStyle = ENZYME;
  ctx.textAlign = "right";
  ctx.fillText(tr("反向抄写机", "reverse-copying enzyme"), x0 + n * sq, ry - 8);
}

function insert(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  const cy = h * 0.6;
  const open = ease(clamp(p / 0.35));
  const drop = ease(clamp((p - 0.3) / 0.45));
  const vw = narrow ? 90 : 150;
  const gap = vw * open;
  const mid = w / 2;
  // The chromosome, split open in the middle.
  chromosome(ctx, 8, mid - gap / 2, cy, DNA);
  chromosome(ctx, mid + gap / 2, w - 8, cy, DNA);
  // The viral DNA coming down into the gap.
  const vy = h * 0.2 + (cy - h * 0.2) * drop;
  chromosome(ctx, mid - vw / 2, mid + vw / 2, vy, VIRUS);
  ctx.textAlign = "left";
  ctx.fillStyle = VIRUS;
  if (drop < 0.9) ctx.fillText(tr("病毒的 DNA", "viral DNA"), mid + vw / 2 + 10, vy + 4);
  ctx.fillStyle = DNA;
  ctx.fillText(tr("细胞的一条染色体", "one of the cell's chromosomes"), 8, cy + 30);
  if (p > 0.8) {
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "center";
    ctx.fillText(tr("从此跟着染色体一起被复制", "now copied along with the chromosome"), mid, cy - 22);
  }
}

function inherit(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  const gens = 4;
  const shown = p * gens + 0.3;
  const top = 26;
  const gapY = (h - top - 46) / (gens - 1);
  const labels: [string, string][] = [
    ["带着病毒 DNA 的卵子", "an egg carrying viral DNA"],
    ["孩子", "child"],
    ["孙辈", "grandchildren"],
    ["曾孙辈", "great-grandchildren"],
  ];
  for (let g = 0; g < gens; g++) {
    if (g > shown) break;
    const alpha = clamp(shown - g);
    const n = g === 0 ? 1 : 2 ** (g - 1);
    const y = top + g * gapY;
    ctx.globalAlpha = alpha;
    const L = narrow ? 10 : w * 0.06;
    const R = narrow ? w * 0.66 : w * 0.72;
    const xAt = (k: number, count: number) => L + ((k + 0.5) / count) * (R - L);
    for (let k = 0; k < n; k++) {
      const x = xAt(k, n);
      if (g > 0) {
        const px = g === 1 ? xAt(0, 1) : xAt(Math.floor(k / 2), n / 2);
        ctx.strokeStyle = css("--line");
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, y - gapY + 26);
        ctx.lineTo(x, y - 14);
        ctx.stroke();
      }
      if (g === 0) {
        ctx.fillStyle = "#f6e4da";
        ctx.strokeStyle = css("--accent");
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else person(ctx, x, y);
      // Each one's chromosome, with the viral piece in the same place.
      const bw = narrow ? 30 : 46;
      ctx.fillStyle = DNA;
      ctx.fillRect(x - bw / 2, y + 16, bw, 5);
      ctx.fillStyle = VIRUS;
      ctx.fillRect(x - bw / 2 + bw * 0.55, y + 15, bw * 0.15, 7);
    }
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    ctx.fillText(tr(labels[g][0], labels[g][1]), w - 8, y + 4);
    ctx.globalAlpha = 1;
  }
}

function fossils(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean): void {
  const cy = narrow ? h * 0.26 : h * 0.3;
  const x0 = 8;
  const x1 = narrow ? w - 8 : w * 0.62;
  chromosome(ctx, x0, x1, cy, DNA);
  const spots = narrow ? 7 : 9;
  const keep = 4;
  const decay = clamp(p / 0.7);
  const seg = (x1 - x0) / spots;
  for (let k = 0; k < spots; k++) {
    const sx = x0 + seg * (k + 0.25);
    const sw = seg * 0.42;
    const dead = k !== keep && decay > (k * 0.37) % 1;
    const kept = k === keep && p > 0.55;
    const color = kept ? ENV : dead ? css("--dead") : VIRUS;
    ctx.fillStyle = color;
    ctx.fillRect(sx, cy - 7, sw, 14);
    if (dead) {
      ctx.strokeStyle = "#7a7f87";
      ctx.lineWidth = 1.5;
      for (let m = 0; m < 2; m++) {
        const mx = sx + sw * (0.3 + m * 0.4);
        ctx.beginPath();
        ctx.moveTo(mx - 3, cy - 3);
        ctx.lineTo(mx + 3, cy + 3);
        ctx.moveTo(mx + 3, cy - 3);
        ctx.lineTo(mx - 3, cy + 3);
        ctx.stroke();
      }
    }
    if (kept) {
      ctx.fillStyle = ENV;
      ctx.textAlign = "center";
      ctx.fillText(tr("合胞素基因", "syncytin gene"), sx + sw / 2, cy + 28);
    }
  }
  ctx.fillStyle = css("--muted");
  ctx.textAlign = "left";
  ctx.fillText(tr("一条染色体上的病毒残骸（大多已经坏了）", "viral fossils along a chromosome (mostly broken)"), x0, cy - 18);
  // Placental cells fusing into one sheet with many nuclei.
  const fuse = ease(clamp((p - 0.6) / 0.4));
  const pcx = narrow ? w / 2 : w * 0.82;
  const pcy = narrow ? h * 0.66 : h * 0.55;
  const r = narrow ? 30 : 34;
  const sep = r * 1.7 * (1 - fuse);
  ctx.fillStyle = "rgba(233,167,160,0.45)";
  ctx.strokeStyle = css("--cell");
  ctx.lineWidth = 2;
  if (fuse < 1) {
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(pcx + sgn * sep, pcy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  if (fuse > 0) {
    ctx.globalAlpha = fuse;
    ctx.beginPath();
    ctx.ellipse(pcx, pcy, r * 1.55, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const sgn of [-1, 1]) {
    ctx.fillStyle = "#8a3b4a";
    ctx.beginPath();
    ctx.arc(pcx + sgn * (sep + r * 0.5 * fuse), pcy, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = css("--muted");
  ctx.textAlign = "center";
  ctx.fillText(tr("胎盘里的细胞融合成一片", "placental cells fusing into one sheet"), pcx, pcy + r + 20);
  if (!narrow && p > 0.55) {
    ctx.strokeStyle = ENV;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const kx = x0 + seg * (keep + 0.46);
    ctx.moveTo(kx, cy + 36);
    ctx.quadraticCurveTo(kx + 40, pcy, pcx - r * 1.6, pcy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// ---------- pieces ----------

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

function tile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, letter: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y, s - 2, s);
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${Math.round(s * 0.5)}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, x + s / 2, y + s / 2 + 1);
  ctx.textBaseline = "alphabetic";
  ctx.font = `12px ${FONT}`;
}

/** A stretch of double-stranded DNA from x0 to x1. */
function chromosome(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, color: string): void {
  if (x1 <= x0) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, y - 5);
  ctx.lineTo(x1, y - 5);
  ctx.moveTo(x0, y + 5);
  ctx.lineTo(x1, y + 5);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = x0 + 4; x < x1; x += 7) {
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x, y + 5);
  }
  ctx.stroke();
}

function person(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = css("--ink-soft");
  ctx.beginPath();
  ctx.arc(x, y - 7, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 7, y + 10);
  ctx.quadraticCurveTo(x, y - 6, x + 7, y + 10);
  ctx.fill();
}

function clamp(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
