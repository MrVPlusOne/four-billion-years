// How one young B cell builds its antibody gene: pick one piece from each of
// three libraries (V, D, J), cut out the DNA between them, join the pieces,
// and add or nibble a few letters at random at each joint. Only joins whose
// net change is a multiple of three keep the reading frame; the rest are
// thrown away. Every cell that succeeds ends up with a different antibody.

import { C, animate, button, circle, easeInOut, label, mix, reducedMotion, stepDots, stepText, playButton, readout, row, segmented, stage } from "./lib";
import { bloom, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

const NV = 40;
const ND = 23;
const NJ = 6;
const LETTERS = "ATGC";
const COLOURS = [C.membrane, C.ok, C.energy, C.machine];
const INKS = COLOURS.map((c, i) => i === 2 ? c : mix(c, C.ink, 0.28));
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

  const pieces = INKS.map((ink, i) => plate(60, 30, c => {
    c.fillStyle = ink;
    c.fillRect(0, 0, 60, 30);
    bloom(c, 13, 5, 24, 11, COLOURS[i], 0.63, 3);
    bloom(c, 46, 23, 24, 12, C.ink, 0.25, 12);
    const area = new Path2D();
    area.rect(0, 0, 60, 30);
    grain(c, area, 0.46);
    const cuts = new Path2D();
    for (let x = -4; x < 60; x += 3.6) {
      cuts.moveTo(x, 30);
      cuts.lineTo(x + 5, 25);
    }
    line(c, cuts, C.inkSoft, 0.7);
  }));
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
    const join = still ? Number(page >= 1) : easeInOut((p - 1.05) / 0.72);
    const insert = still ? Number(page >= 2) : easeInOut((p - 2) / 0.61);
    label(ctx, steps[page], 13, 20, { weight: 600, size: 14 });
    stepDots(ctx, page + 1, 4, w - 38, 20);
    const rowY = 68;
    const geneY = Math.max(143, h * 0.46);
    const gap = 9;
    const span = w - 28 - gap * 3;
    const widths = [span * 0.425, span * 0.275, span * 0.14, span * 0.16];
    const selected = [cur.v, cur.d, cur.j, 0];
    const letters = cur.add[0].length + cur.add[1].length;
    const removed = cur.cut[0] + cur.cut[1];
    const net = letters - removed;
    const unit = Math.min(13, (w - 28) * 0.033);
    const token = Math.min(58, (w - 28) * 0.145);
    const loop = (1 - join) * token * 0.92;
    const geneWidth = token * 4 + letters * unit * insert + 2 * loop;
    let x = (w - geneWidth) / 2;
    let from = 14;
    const y = rowY + (geneY - rowY) * drop;
    // The upper strand is a reference map. Each lower piece keeps the
    // number and colour of its selected site as the gaps close.
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const dy of [-2, 2]) {
      ctx.moveTo(12, rowY + dy);
      ctx.lineTo(w - 12, rowY + dy);
    }
    for (let tx = 14; tx < w - 12; tx += 4) {
      ctx.moveTo(tx, rowY - 2);
      ctx.lineTo(tx, rowY + 2);
    }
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
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(centre - piece / 2 + 0.5, y - 13, piece - 1, 26, 3);
      ctx.clip();
      ctx.drawImage(pieces[i], centre - piece / 2, y - 13, piece, 26);
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.restore();
      if (drop > 0.85) label(ctx, i < 3 ? names[i] + (selected[i] + 1) : names[i], centre, y, { size: 11, weight: 600, align: "center", color: i === 2 ? C.ink : C.card, halo: false });
      from += width + gap;
      x += token;
      if (i >= 2) continue;
      if (drop > 0.96 && page < 3) {
        // Pull the cut ends together and lift the intervening DNA clear.
        const height = Math.min(token * 0.76, (geneY - rowY - 24) * 0.65);
        const lift = join * Math.min(32, height * 0.7);
        const cx = x + loop / 2;
        ctx.save();
        ctx.globalAlpha = (1 - insert) * (1 - 0.35 * join);
        ctx.translate(cx, y - lift);
        strand(ctx, loop, height, join);
        ctx.restore();
      }
      x += loop;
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
    if (page === 3) {
      // The net edit can be negative. Mark every third position on both
      // sides of zero, then locate this join without covering the letters.
      const pitch = Math.min(18, (w - 48) / 21);
      const y = (geneY + rowY) / 2 - 5;
      const X = (n: number) => w / 2 + (n - 1.5) * pitch;
      ctx.fillStyle = C.dead;
      ctx.fillRect(X(-9), y, 21 * pitch, 1);
      for (let n = -9; n <= 12; n++) {
        const aligned = n % 3 === 0;
        ctx.fillStyle = aligned ? C.inkSoft : C.dead;
        ctx.fillRect(X(n) - 0.75, y - (aligned ? 4 : 2), 1.5, aligned ? 9 : 5);
        if (aligned) label(ctx, signed(n), X(n), y + 16, { align: "center", size: 11 });
      }
      ctx.strokeStyle = cur.ok ? C.ok : C.proton;
      ctx.lineWidth = 2.5;
      const px = X(net);
      if (cur.ok) circle(ctx, px, y, 7);
      else {
        ctx.beginPath();
        ctx.moveTo(px - 5, y - 5);
        ctx.lineTo(px + 5, y + 5);
        ctx.moveTo(px - 5, y + 5);
        ctx.lineTo(px + 5, y - 5);
      }
      ctx.stroke();
    }
    const edit = tr(`添 ${letters} · 删 ${removed} · 净增减 ${signed(net)}`, `+${letters} added  −${removed} cut  ·  net ${signed(net)}`);
    const verdict = cur.ok
      ? tr("净增减是 3 的倍数，读框对齐", "Multiple of 3 · in frame")
      : tr("净增减不是 3 的倍数，读框错位", "Not a multiple of 3 · frame shifted");
    const summary = page === 0 ? `V${cur.v + 1}   +   D${cur.d + 1}   +   J${cur.j + 1}`
      : page === 1 ? tr("两段多余的 DNA", "Two loops of intervening DNA") : edit;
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

/** A bent DNA ladder. When the gap closes, the arc becomes a closed loop. */
function strand(ctx: CanvasRenderingContext2D, gap: number, height: number, closed: number): void {
  const rx = gap / 2 + closed * height * 0.41;
  const ry = height / (1 + closed);
  ctx.save();
  ctx.translate(0, -closed * ry);
  ctx.scale(1, -1);
  const a = -Math.PI / 2 * closed;
  const b = Math.PI - a;
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const f = a + (b - a) * i / 20;
    ctx.moveTo((rx - 2) * Math.cos(f), (ry - 2) * Math.sin(f));
    ctx.lineTo((rx + 2) * Math.cos(f), (ry + 2) * Math.sin(f));
  }
  ctx.stroke();
  for (const d of [-2, 2]) {
    ctx.strokeStyle = d < 0 ? C.inkSoft : C.ink;
    ctx.lineWidth = d < 0 ? 1.15 : 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + d, ry + d, 0, a, b);
    ctx.stroke();
  }
  ctx.restore();
}

/** Paired heavy chains at the hinge, flanked by shorter light chains. */
function antibody(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, b: Build): void {
  if (size < 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 19, size / 19);
  ctx.lineCap = "round";
  // Vary the spread and the tip silhouette with the chosen pieces and edits.
  const tip = 7 + (b.v + b.d + b.j + b.add[0].length + 2 * b.add[1].length) % 6;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(2, 15);
    ctx.lineTo(2, 1);
    ctx.lineTo(6, -5);
    ctx.moveTo(7, 0);
    ctx.lineTo(tip + 3, -8);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = C.machine;
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = C.membrane;
    ctx.beginPath();
    ctx.moveTo(6, -5);
    ctx.lineTo(tip, -11);
    ctx.stroke();
    ctx.fillStyle = C.ok;
    circle(ctx, tip - 1, -10, 1.9);
    ctx.fill();
    ctx.fillStyle = C.energy;
    circle(ctx, tip + 0.6, -12, 1.5 + (b.j % 3) * 0.42);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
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
