// How one young B cell builds its antibody gene: pick one piece from each of
// three libraries (V, D, J), cut out the DNA between them, join the pieces,
// and add or nibble a few letters at random at each joint. Only joins whose
// net change is a multiple of three keep the reading frame; the rest are
// thrown away. Every cell that succeeds ends up with a different antibody.

import { C, animate, button, circle, easeInOut, label, reducedMotion, stepDots, stepText, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const NV = 40;
const ND = 23;
const NJ = 6;
const LETTERS = "ATGC";
const COLOURS = [C.membrane, C.ok, C.energy, C.machine];
const COUNTS = [NV, ND, NJ, 1];

interface Build {
  v: number;
  d: number;
  j: number;
  /** Letters added at the V–D and D–J joints. */
  add: [string, string];
  /** Letters nibbled away at each joint. */
  cut: [number, number];
  ok: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.585, 440, () => draw(), 1.13);
  const ctl = row(host);
  const still = reducedMotion();
  const play = playButton(ctl, false);
  button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    // A manual step always lands on the settled pose for that operation.
    advance(1 - phase % 1);
    phase += 0.79;
    draw();
  });
  let speed = 1;
  segmented(ctl, "", [
    { label: tr("慢放", "Slow"), value: 1 },
    { label: tr("快进", "Fast"), value: 6 },
  ], 1, (v) => (speed = v));
  const out = readout(host);

  let cur = newBuild();
  let phase = 0.7;
  let last = "";
  let made = 0;
  let good = 0;
  const gallery: Build[] = [];

  function newBuild(): Build {
    const add: [string, string] = [randLetters(), randLetters()];
    const cut: [number, number] = [Math.floor(Math.random() * 5), Math.floor(Math.random() * 5)];
    const net = add[0].length + add[1].length - cut[0] - cut[1];
    return {
      v: Math.floor(Math.random() * NV),
      d: Math.floor(Math.random() * ND),
      j: Math.floor(Math.random() * NJ),
      add,
      cut,
      ok: ((net % 3) + 3) % 3 === 0,
    };
  }

  // Count a join exactly when its verdict appears. The final frame stays
  // available for inspection until the next cell starts.
  function advance(delta: number) {
    if (phase < 3 && phase + delta >= 3) {
      made++;
      if (cur.ok) {
        good++;
        gallery.push(cur);
        if (gallery.length > 32) gallery.shift();
      }
    }
    phase += delta;
    if (phase >= 4) {
      phase -= 4;
      cur = newBuild();
    }
  }

  const names = ["V", "D", "J", tr("底座", "Base")];
  const steps = [tr("各选一段", "Pick one of each"), tr("剪掉中间的 DNA", "Cut out the loops"), tr("接合，添删字母", "Join and edit"), tr("检查读框", "Check the frame")];
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const page = Math.floor(phase);
    const p = still ? page : phase;
    const drop = still ? 1 : easeInOut(p / 0.66);
    const join = still ? Number(page >= 2) : easeInOut((p - 1.05) / 0.72);
    const insert = still ? Number(page >= 2) : easeInOut((p - 2) / 0.61);
    label(ctx, steps[page], 13, 20, { weight: 600, size: 14 });
    stepDots(ctx, page + 1, 4, w - 38, 20);
    const rowY = 68;
    const geneY = h * 0.435;
    const gap = 9;
    const span = w - 28 - gap * 3;
    const widths = [span * 0.425, span * 0.275, span * 0.14, span * 0.16];
    const selected = [cur.v, cur.d, cur.j, 0];
    const letters = cur.add[0].length + cur.add[1].length;
    const removed = cur.cut[0] + cur.cut[1];
    const net = letters - removed;
    const unit = Math.min(13, (w - 28) * 0.033);
    const token = Math.min(58, (w - 28) * 0.145);
    const loop = (1 - join) * token * 0.78;
    const geneWidth = token * 4 + letters * unit * insert + 2 * loop;
    let x = (w - geneWidth) / 2;
    let from = 14;
    const y = rowY + (geneY - rowY) * drop;
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, rowY);
    ctx.lineTo(w - 12, rowY);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const count = COUNTS[i];
      const width = widths[i];
      const pitch = width / count;
      const source = from + pitch * (selected[i] + 0.5);
      const color = COLOURS[i];
      label(ctx, i < 3 ? `${names[i]} ×${count}` : names[i], from + width / 2, 44, { align: "center", size: 11, weight: 600 });
      ctx.fillStyle = color;
      for (let j = 0; j < count; j++) {
        const chosen = j === selected[i];
        ctx.globalAlpha = chosen ? 1 : 0.43;
        ctx.fillRect(from + j * pitch, rowY - 9, pitch - 0.85, 18);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(source - pitch / 2 - 1, rowY - 12, pitch + 1, 24);
      const centre = source + (x + token / 2 - source) * drop;
      if (!page) {
        ctx.save();
        ctx.strokeStyle = C.machine;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(source, rowY + 14);
        ctx.lineTo(centre, geneY - 17);
        ctx.stroke();
        ctx.restore();
      }
      const piece = pitch + (token - pitch) * drop;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(centre - piece / 2 + 0.5, y - 13, piece - 1, 26, 4);
      ctx.fill();
      if (drop > 0.85) label(ctx, i < 3 ? names[i] + (selected[i] + 1) : names[i], centre, y, { size: 11, weight: 600, align: "center", color: i === 2 ? C.ink : C.card, halo: false });
      from += width + gap;
      x += token;
      if (i >= 2) continue;
      if (loop > 0.5 && drop > 0.96) {
        ctx.strokeStyle = C.inkSoft;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x, y - loop * 1.16, x + loop, y - loop * 1.16, x + loop, y);
        ctx.stroke();
        x += loop;
      }
      for (const letter of cur.add[i]) {
        if (!insert) break;
        ctx.fillStyle = C.water;
        ctx.fillRect(x, y - 9, unit * insert - 1, 18);
        ctx.strokeStyle = C.machine;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y - 9, unit * insert - 1, 18);
        if (insert > 0.95) label(ctx, letter, x + unit / 2, y, { size: 11, align: "center", halo: false });
        x += unit * insert;
      }
    }
    if (page === 3 && !cur.ok) {
      ctx.strokeStyle = C.proton;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 15, geneY - 17);
      ctx.lineTo(w / 2 + 15, geneY + 17);
      ctx.moveTo(w / 2 + 15, geneY - 17);
      ctx.lineTo(w / 2 - 15, geneY + 17);
      ctx.stroke();
    }
    const edit = tr(`添 ${letters} · 删 ${removed} · 净增减 ${signed(net)}`, `+${letters} added  −${removed} cut  ·  net ${signed(net)}`);
    const verdict = cur.ok
      ? tr("净增减是 3 的倍数，读框对齐", "Multiple of 3 · in frame")
      : tr("净增减不是 3 的倍数，读框错位", "Not a multiple of 3 · frame shifted");
    const summary = page === 0 ? `V${cur.v + 1}   +   D${cur.d + 1}   +   J${cur.j + 1}`
      : page === 1 ? tr("两处接头", "Two junctions") : edit;
    label(ctx, summary, w / 2, geneY + 34, { align: "center", weight: 600 });
    if (page === 3) label(ctx, verdict, w / 2, geneY + 56, { align: "center", size: 14, weight: 600 });
    const gy = h - 67;
    ctx.fillStyle = C.line;
    ctx.fillRect(12, gy - 14, w - 24, 1);
    label(ctx, tr("保留的抗体", "Antibodies kept"), 13, gy + 4, { weight: 600 });
    label(ctx, tr(`${good} / ${made} 次`, `${good} / ${made} ${made === 1 ? "join" : "joins"}`), w - 13, gy + 4, { align: "right" });
    const slots = Math.floor((w - 24) / 34);
    const newest = Math.min(gallery.length, slots) - 1;
    for (let i = 0; i < slots; i++) {
      const b = gallery[Math.max(0, gallery.length - slots) + i];
      const cx = 12 + (i + 0.5) * (w - 24) / slots;
      if (b) {
        const entering = !still && i === newest && page === 3 && cur.ok;
        const k = entering ? easeInOut((phase - 3) / 0.4) : 1;
        antibody(ctx, cx, gy + 35 - 18 * (1 - k), 19 * k, b);
      } else {
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1.5;
        circle(ctx, cx, gy + 37, 13);
        ctx.stroke();
      }
    }
    const result = tr(`保留 ${good}，作废 ${made - good}`, `${good} kept · ${made - good} scrapped`);
    const text = `${stepText(page + 1, 4)} · ${page === 3 ? verdict : steps[page]} · ${page === 3 ? result : summary}`;
    if (text !== last) out.textContent = last = text;
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    const old = Math.floor(phase);
    advance(dt * speed);
    if (!still || Math.floor(phase) !== old) draw();
  });
  draw();
}

/** A Y-shaped antibody whose arm tips carry the colours of its V, D and J pieces. */
function antibody(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, b: Build): void {
  if (size < 1) return;
  const arm = size * 0.75;
  ctx.lineCap = "round";
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = Math.max(2, size * 0.22);
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.lineTo(x, y);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const ex = x + side * arm * 0.75;
    const ey = y - arm * 0.75;
    const parts: [number, string][] = [
      [0, C.machine],
      [0.35, C.membrane],
      [0.7, C.ok],
      [0.82, C.energy],
    ];
    parts.forEach(([f, color], i) => {
      const t1 = i + 1 < parts.length ? parts[i + 1][0] : 1;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + (ex - x) * f, y + (ey - y) * f);
      ctx.lineTo(x + (ex - x) * t1, y + (ey - y) * t1);
      ctx.stroke();
    });
    // The tip: its notch comes from the letters added at the joints.
    const notch = b.add[0].length + 2 * b.add[1].length;
    ctx.fillStyle = COLOURS[(b.v + b.d + b.j) % 3];
    ctx.beginPath();
    ctx.arc(ex, ey, Math.max(1.5, size * (0.1 + (notch % 4) * 0.03)), 0, Math.PI * 2);
    ctx.fill();
  }
}

function randLetters(): string {
  const n = Math.floor(Math.random() * 6);
  let s = "";
  for (let i = 0; i < n; i++) s += LETTERS[Math.floor(Math.random() * 4)];
  return s;
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}
