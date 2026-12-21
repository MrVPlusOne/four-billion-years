// Four scenes tracing a viral fragment from one cell to a family and, as a
// separate three-step scene inside the placenta bet, how millions of years
// later its coat protein fuses placental cells. The coat protein stays plain
// ink in the first scenes; green marks it only once the bet is answered.
import { stepPlayer } from "./step-player";
import { C, FONT, NARROW, arrow, button, circle, easeInOut, guide, label, mix, readout, reducedMotion, row, stage, stepDots, stepText, markRestart } from "./lib";
import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { helix, membrane, vesicle, volume } from "./cell-illustration";
import { tr } from "../i18n";

const DNA = C.inkSoft;
const VIRUS = C.selfish;
const ENV = C.ok;
const PLAY_S = 2.6;
/** The stretch of the fusion animation each of its three steps plays. */
const FUSION = [[0, 0.4], [0.4, 0.59], [0.59, 1]];

export function mount(el: HTMLElement, data: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 355, () => draw(), 1);
  const envelope = volume(s.ctx, C.card, mix(C.membrane, C.water, 0.56));
  const fusion = data.mode === "fusion";
  const scenes = [entry, reverseCopy, insert, inherit];
  const captions = fusion ? [
    tr("几千万年里，染色体上的病毒残骸大多抄坏了（打叉）。有一段一直完好：它写的正是当年那种外壳蛋白。", "Over tens of millions of years, most viral fossils on the chromosomes were miscopied into ruins (crossed out). One stretch stayed intact: it codes for the old coat protein."),
    tr("这段基因在胎盘里打开，外壳蛋白（绿色）出现在相邻两个胎盘细胞的表面。", "This gene is switched on in the placenta, and the coat protein (green) appears on the surfaces of two neighbouring placental cells."),
    tr("外壳蛋白把两层膜拉到一起，交界消失：两个细胞合成一个，里面有两个细胞核。", "The coat protein pulls the two membranes together and the boundary disappears: two cells become one, with two nuclei."),
  ] : [
    tr("外壳蛋白抓住细胞膜，帮病毒进到细胞里，送进病毒的 RNA 和反向抄写机。", "The coat protein grips the cell membrane and helps the virus in, delivering viral RNA and a reverse-copying enzyme."),
    tr("反向抄写机把 RNA 抄成 DNA，和第四集的方向相反。", "The enzyme copies RNA back into DNA, reversing the flow in episode 4."),
    tr("病毒的 DNA 嵌进染色体，细胞复制染色体时也复制了它。", "Viral DNA joins a chromosome and gets copied along with it."),
    tr("如果这枚卵子发育成孩子，孩子的每个细胞都会带着这段 DNA。再往下传，后代有的会继承这段红色的片段，有的不会。", "A child born from this egg carries the fragment in every cell. Some descendants may inherit the red fragment, others may not."),
  ];
  const ctl = row(host);
  ctl.classList.add("experiment-controls");
  let step = 0;
  let time = reducedMotion() ? PLAY_S : 0;
  const play = stepPlayer(ctl, true, (running) => {
    if (running && time === PLAY_S) time = 0;
  });
  const count = captions.length;
  const back = button(ctl, tr("← 上一步", "← Back"), () => go(step - 1));
  const next = button(ctl, "", () => go((step + 1) % count), "btn-primary");
  next.dataset.action = "advance";
  const out = readout(host);
  function go(n: number, progress?: number) {
    step = n;
    back.disabled = step === 0;
    next.textContent = step === count - 1 ? tr("↺ 重来", "↺ Restart") : tr("下一步 →", "Next →");
    markRestart(next, step === count - 1);
    time = PLAY_S * (progress ?? Number(reducedMotion()));
    play.set(progress === undefined && time === 0);
    out.textContent = `${stepText(step + 1, count)} · ${captions[step]}`;
    draw();
  }
  go(0);
  guide(el, (part, tick, previous) => {
    if (previous < 0) return go(part, tick / 100);
    time = PLAY_S * tick / 100;
    draw();
  });
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.font = `12px ${FONT}`;
    ctx.lineCap = "round";
    if (fusion) {
      const [a, b] = FUSION[step];
      fossils(ctx, w, h - 24, a + (b - a) * time / PLAY_S, w < NARROW, envelope);
    } else scenes[step](ctx, w, h - 24, time / PLAY_S, w < NARROW, envelope);
    stepDots(ctx, step + 1, count, w / 2, h - 15);
  }
  play.animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(PLAY_S, time + dt);
    if (time === PLAY_S) play.set(false);
    draw();
  });
}

function entry(c: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean, envelope: CanvasPattern): void {
  const my = h * 0.58;
  const x = w * 0.34;
  const r = narrow ? 36 : 44;
  const touch = easeInOut(p / 0.43);
  const merge = easeInOut((p - 0.43) / 0.28);
  const inside = easeInOut((p - 0.6) / 0.4);
  const start = r + 26;
  const y = start + (my - r - start) * touch + r * merge;
  const cy = y + (h * 0.83 - y) * inside;
  // Trace the moving waterline once. Clip the paint to the dipping membrane.
  c.save();
  c.beginPath();
  c.rect(12, my - 5, w - 24, h - my + 5);
  c.clip();
  c.beginPath();
  c.moveTo(7, h + 5);
  for (let u = 7; u <= w - 7; u += 2) {
    const d = Math.exp(-(((u - x) / (r * 1.4)) ** 2)) * merge * (1 - inside) * r * 0.6;
    c.lineTo(u, my + d + 1.8 * Math.sin((u - x) / 22));
  }
  c.lineTo(w - 7, h + 5);
  c.save();
  c.clip();
  bath ??= plate(560, 144, paintBath);
  c.drawImage(bath, 12, my - 2, w - 24, h - my + 2);
  c.restore();
  membrane(c);
  c.restore();
  const left = x + r + 24;
  label(c, tr("细胞膜", "Cell membrane"), w - 18, my - 16, { align: "right" });
  // A ghost of the starting envelope keeps the causal picture readable
  // after playback stops, including when reduced motion skips the tween.
  const vy = merge === 1 ? start : y;
  c.globalAlpha = merge === 1 ? 0.64 * inside : 1 - merge;
  vesicle(c, x, vy, r, envelope);
  circle(c, x, vy, r);
  membrane(c);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    coat(c, x + Math.cos(a) * (r + 9), vy + Math.sin(a) * (r + 9), a, PLAIN);
  }
  c.globalAlpha = 1;
  label(c, tr("病毒", "Virus"), left, start - 8, { size: 14, weight: 600 });
  coat(c, left + 4, start + 11, -Math.PI / 2, PLAIN);
  label(c, tr("外壳蛋白", "Coat protein"), left + 14, start + 14);
  if (inside > 0.6) arrow(c, x, start + r + 15, x, cy - 23, C.inkSoft);
  for (const off of [-6, 6]) squiggle(c, x - r * 0.57, cy + off, r, DNA);
  enzyme(c, x + r * 0.63, cy, 0.66);
  if (inside > 0.3) {
    label(c, tr("病毒的 RNA", "Viral RNA"), left - 12, cy - 11, { weight: 600, halo: false });
    label(c, tr("反向抄写机", "Copying enzyme"), left - 12, cy + 10, { halo: false });
  }
}

let bath: HTMLCanvasElement;
function paintBath(c: CanvasRenderingContext2D) {
  const area = new Path2D();
  area.rect(0, 0, 560, 144);
  fill(c, area, C.water);
  bloom(c, 118, 16, 198, 65, C.membrane, 0.12, 91);
  bloom(c, 404, 2, 177, 95, C.membrane, 0.09, 72);
  grain(c, area, 0.16);
}

const PLAIN = mix(C.machine, C.paper, 0.2);
const head = new Path2D("M-1 9V3C-9 4-6-6 0-2C6-6 9 4 1 3V9Z");
const edge = mix(ENV, C.ink, 0.48);
function coat(c: CanvasRenderingContext2D, x: number, y: number, angle: number, ink = ENV) {
  c.save();
  c.translate(x, y);
  c.rotate(angle + Math.PI / 2);
  fill(c, head, ink);
  line(c, head, ink === ENV ? edge : C.inkSoft, 0.9);
  c.restore();
}

// The same cleft and curved ridges identify the enzyme after the change of scale.
const enzymePrint = plate(34, 30, c => {
  c.translate(17, 15);
  const lobes = new Path2D("M-14 0Q-16-8-9-9Q-6-15 1-11Q8-13 12-6L5-3L3 1L14 3Q16 12 5 11Q-1 15-6 10Q-15 10-14 0Z");
  fill(c, lobes, mix(C.machine, C.paper, 0.33));
  c.save();
  c.clip(lobes);
  bloom(c, -8, 0, 15, 11, C.machine, 0.77, 71);
  grain(c, lobes, 0.62);
  c.restore();
  hatch(c, lobes, new Path2D("M-14 1Q-9 9 2 7 M-14 4Q-8 12 5 9 M-11 9Q-4 14 6 11"));
  line(c, lobes, C.inkSoft, 1.4);
  line(c, "M-10-3Q-8-8-4-6Q0-11 6-8M-8 5Q-5 2-1 6Q3 10 9 7", C.water, 1.1);
});

function enzyme(c: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  c.drawImage(enzymePrint, x - 17 * scale, y - 15 * scale, 34 * scale, 30 * scale);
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

function inherit(ctx: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean, envelope: CanvasPattern): void {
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
    const R = narrow ? w * 0.54 : w * 0.72;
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
    label(ctx, tr(labels[g][0], labels[g][1]), w - 9, y, { align: "right", size: narrow && g === 3 ? 11 : 12 });
    ctx.globalAlpha = 1;
  }
}

function fossils(c: CanvasRenderingContext2D, w: number, h: number, p: number, narrow: boolean, envelope: CanvasPattern): void {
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
    // The fused cell keeps the green protein that joined it.
    for (const side of [-1, 1]) for (const k of [-1, 0, 1]) {
      const a = Math.PI / 2 - side * (Math.PI / 2) + k * 0.55;
      coat(c, x + side * r + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6), a);
    }
  }
  for (const side of [-1, 1]) {
    const cx = x + side * r * (1 + 0.6 * gap);
    c.drawImage(nucleus, cx - r * 0.34, cy - r * 0.34, r * 0.68, r * 0.68);
  }
  if (p > 0.4 && gap) {
    for (const side of [-1, 1]) for (const k of [-1, 0, 1]) {
      const offset = r * 0.6 * gap + 2 * Math.abs(k);
      coat(c, x + side * Math.max(0, offset - 8), cy + 12 * k, side < 0 ? 0 : Math.PI);
    }
  }
  label(c, tr("胎盘细胞", "Placental cells"), x, cy + r + 21, { align: "center", weight: 600 });
}

const nucleus = plate(32, 32, c => {
  const body = new Path2D("M2 15C2 7 8 2 16 2S30 8 30 16S24 30 15 30S2 23 2 15Z");
  fill(c, body, mix(C.machine, C.water, 0.35));
  grain(c, body, 0.56);
  line(c, body, C.inkSoft, 1.2);
  line(c, "M5 16C7 29 24 31 27 17 M8 17Q13 29 24 20", C.inkSoft, 0.7);
  line(c, "M9 11C15 3 19 18 23 10M9 15C16 7 19 22 24 14", C.water, 1.2);
});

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
  c.strokeStyle = active ? C.ink : C.machine;
  c.lineWidth = 1.1;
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

const profile = plate(26, 26, c => {
  const bust = new Path2D("M3 21Q4 17 9 16L10 13C3 7 9-1 15 2Q19 3 18 7L20 10H18Q19 14 15 13V16Q21 17 23 21Q13 29 3 21Z");
  fill(c, bust, C.inkSoft);
  hatch(c, bust, new Path2D("M2 23L10 17M4 24L12 18M6 25L14 19M9 26L16 20"), C.water);
});

function person(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = C.water;
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = 1;
  circle(ctx, x, y, 15);
  ctx.fill();
  ctx.stroke();
  ctx.drawImage(profile, x - 13, y - 13, 26, 26);
}
