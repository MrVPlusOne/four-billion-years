// A germinal centre evolving better antibodies, round by round. Each dot is a
// B cell, coloured by the founder it descends from. Every round the cells
// divide, the daughters' antibody tips may mutate (a dark ring), and only
// those that grip the invader's patch well enough win a place (the rest fade
// out). Beside it: the invader's patch as a lock, the best tip so far as a
// key, and how much tighter the average grip has become. The first round is
// walked through one press per stage, with narration; after that a press
// plays a whole round, and play runs them on.

import { C, NARROW, animate, button, circle, easeInOut, label, mix, reducedMotion, playButton, readout, row, segmented, stage } from "./lib";
import { FULL, GRIP, LEN, founders, meanGrip, randomLock, round } from "./germinal-kit";
import type { Cell } from "./germinal-kit";
import { tr } from "../i18n";
import { bloom, fill, grain, line, plate } from "./illustration";
import { cellStamp } from "./cell-stamp";

const LINES = 10;
const CAP = 50;
const ROUND_S = 2;
// Where each stage of the walked-through first round holds: start, divided,
// mutations marked, losers gone, round settled.
const BEATS = [0, 0.31, 0.36, 0.64, 1];
const WALK = 0.6;
const MAX_ROUNDS = 60;
// Ten founders identified with light/dark variants of four ink families.
const COLORS = [C.membrane, C.proton, C.ok, C.energy, C.inkSoft, mix(C.membrane, C.water, 0.44),
  mix(C.proton, C.paper, 0.35), mix(C.ok, C.paper, 0.37), mix(C.energy, C.ink, 0.4), C.machine];

interface Dot {
  cell: Cell;
  x: number;
  y: number;
  tx: number;
  ty: number;
  destination?: { x: number; y: number };
  mutated: boolean;
  won: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.61, 458, () => draw(), 1.48);
  const ctl = row(host);
  const still = reducedMotion();
  const play = playButton(ctl, false, (on) => { if (on && rounds === MAX_ROUNDS && !dividing) { reset(true); draw(); } });
  const next = button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    if (rounds === MAX_ROUNDS && !dividing) { reset(true); draw(); return; }
    if (!dividing) step();
    if (guided) beat = Math.min(4, beat + 1);
    goal = (guided ? BEATS[beat] : 1) * ROUND_S;
    if (still) advance(goal - t);
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Reset"), () => { play.set(false); reset(false); draw(); });
  let mu = 0.04;
  segmented(ctl, tr("出错率", "Mutation rate"), [
    { label: tr("关掉", "off"), value: 0 },
    { label: tr("正常", "normal"), value: 0.04 },
    { label: tr("太高", "too high"), value: 0.3 },
  ], mu, (v) => {
    mu = v;
    // Same invader, so the new run can be compared with the last one.
    const previous = rounds > 1 ? mean.slice() : ghost;
    reset(true);
    ghost = previous;
    draw();
  });

  const out = readout(host);

  let lock = randomLock();
  let dots: Dot[] = [];
  let rounds = 0;
  let t = 0;
  let g0 = 1;
  let mean: number[] = [];
  let best: number[] = [];

  const ink = COLORS.map(cellStamp);
  // No intensity scale inside the centre. The family colours and mutation
  // rings have to read equally well at the middle and at the edge.
  const bed = plate(300, 300, c => {
    const field = new Path2D();
    field.arc(150, 150, 148, 0, Math.PI * 2);
    fill(c, field, C.water);
    c.save();
    c.clip(field);
    bloom(c, 83, 198, 95, 113, C.membrane, 0.11, 3);
    bloom(c, 237, 91, 108, 85, C.machine, 0.19, 23);
    bloom(c, 140, 110, 124, 77, C.card, 0.58, 17);
    grain(c, field, 0.2);
    c.restore();
    line(c, field, C.machine, 2.1);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(150, 150, 143 - i * 3.2, 0.15 + i * 0.19, 2.45 - i * 0.24);
      c.strokeStyle = C.machine;
      c.lineWidth = 0.85;
      c.stroke();
    }
  });
  let dividing = false;
  // The walked-through first round: which stage it has reached, and where
  // the current round's animation should stop.
  let guided = true;
  let beat = 0;
  let goal = 0;
  let ghost: number[] | null = null;
  let last = "";
  let strongest: Cell;
  let lines = LINES;

  // Keep the 50 survivors apart using evenly spaced sites. Daughters start
  // together and separate to either side of their mother's site.
  function site(i: number) {
    const a = i * 2.4;
    const r = 0.92 * Math.sqrt((i + 2) / (CAP + 2));
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }

  function reset(keepLock: boolean) {
    if (!keepLock) lock = randomLock();
    guided = !keepLock;
    beat = 0;
    goal = 0;
    ghost = null;
    next.textContent = guided ? tr("下一步", "Next step") : tr("下一轮", "Next round");
    const cells = founders(lock, LINES, CAP / LINES);
    dots = cells.map((cell, i) => {
      const { x, y } = site(i);
      return { cell, x, y, tx: x, ty: y, mutated: false, won: true };
    });
    strongest = cells[0];
    lines = LINES;
    dividing = false;
    rounds = 0;
    t = 0;
    g0 = meanGrip(cells);
    mean = [1];
    best = [GRIP ** Math.max(...cells.map((c) => c.fits)) / g0];
  }

  function step() {
    const parents = dots;
    const kids = round(parents.map((d) => d.cell), lock, mu, CAP);
    dots = kids.map((k, i) => {
      const p = parents[k.parent];
      const d = i % 2 ? 0.07 : -0.07;
      const tx = p.x + Math.cos(k.parent * 2.4) * d;
      const ty = p.y + Math.sin(k.parent * 2.4) * d;
      return { cell: k.cell, x: p.x, y: p.y, tx, ty, mutated: k.mutated, won: k.won };
    });
    // Assign each survivor its closest vacant site, so lineages remain local.
    const free = Array.from({ length: CAP }, (_, i) => site(i));
    for (const d of dots) {
      if (!d.won) continue;
      let best = 0;
      let min = Infinity;
      for (let i = 0; i < free.length; i++) {
        const dist = (free[i].x - d.tx) ** 2 + (free[i].y - d.ty) ** 2;
        if (dist < min) { min = dist; best = i; }
      }
      d.destination = free.splice(best, 1)[0];
    }
    dividing = true;
    t = 0;
  }
  function settle() {
    dots = dots.filter((d) => d.won);
    for (const d of dots) {
      d.x = d.tx = d.destination!.x;
      d.y = d.ty = d.destination!.y;
    }
    const winners = dots.map((d) => d.cell);
    strongest = winners.reduce((a, b) => b.fits > a.fits ? b : a);
    lines = new Set(winners.map((c) => c.line)).size;
    mean.push(meanGrip(winners) / g0);
    best.push(GRIP ** strongest.fits / g0);
    rounds++;
    dividing = false;
    t = 0;
    if (guided) {
      guided = false;
      beat = 4;
      next.textContent = tr("下一轮", "Next round");
    } else beat = 0;
  }

  // Moves the current round forward by dt seconds, settling it at the end.
  function advance(dt: number) {
    t = Math.min(goal, t + dt);
    if (t < ROUND_S) return;
    settle();
    if (rounds === MAX_ROUNDS) play.set(false);
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const phase = t / ROUND_S;
    const split = easeInOut(phase / 0.31);
    const judge = easeInOut((phase - 0.37) / 0.27);
    const settle = easeInOut((phase - 0.62) / 0.38);
    const R = narrow ? h * 0.187 : Math.min(h * 0.39, w * 0.205);
    const cx = narrow ? w / 2 : R + 22;
    const cy = narrow ? R + 39 : h * 0.53;
    const title = !dividing ? tr("生发中心", "Germinal centre") : phase < 0.37 ? tr("分裂和突变", "Division and mutation") : tr("竞争有限的位置", "Competition for places");
    label(ctx, title, cx, cy - R - 22, { size: 14, weight: 600, align: "center" });
    ctx.drawImage(bed, cx - R - 4, cy - R - 4, 2 * R + 8, 2 * R + 8);
    for (const d of dots) {
      if (!d.won && judge === 1) continue;
      const a = d.x + (d.tx - d.x) * split;
      const b = d.y + (d.ty - d.y) * split;
      const x = cx + (a + ((d.destination?.x ?? a) - a) * settle) * R;
      const y = cy + (b + ((d.destination?.y ?? b) - b) * settle) * R;
      const r = R * (0.075 - 0.021 * split + 0.021 * settle);
      ctx.globalAlpha = d.won ? 1 : 1 - judge;
      if (d.mutated && dividing && phase < 0.62 && (!guided || beat >= 2 || play.isPlaying())) {
        circle(ctx, x, y, r + 1.5);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.drawImage(ink[d.cell.line], x - r, y - r, 2 * r, 2 * r);
      ctx.globalAlpha = 1;
    }
    const x = narrow ? 15 : cx + R + 32;
    const width = w - x - 15;
    const ly = narrow ? cy + R + 24 : 39;
    const u = Math.min(24, (width - 91) / LEN);
    lockAndKey(ctx, x, ly, u, lock, strongest.tip, COLORS[strongest.line]);
    const tx = x + u * LEN + 9;
    label(ctx, tr("入侵者", "Invader"), tx, ly + 6);
    label(ctx, tr("最佳抗体", "Best tip"), tx, ly + u * 1.5 + 14);
    label(ctx, tr(`${strongest.fits}/10 处吻合`, `${strongest.fits}/10 fit`), tx, ly + u * 1.5 + 32, { weight: 600 });
    const top = ly + u * 1.5 + 83;
    const bottom = h - 31;
    const left = x + 44;
    const right = w - 16;
    const X = (i: number) => left + (right - left) * i / MAX_ROUNDS;
    const low = Math.min(0, Math.floor(Math.log10(Math.min(...mean, ...(ghost ?? [1]))) + 1e-8));
    const Y = (v: number) => bottom - (bottom - top) * (Math.log10(v) - low) / (3.1 - low);
    label(ctx, tr("结合力 · 相对第 1 天", "Grip vs day one"), x, top - 20, { weight: 600 });
    for (let i = low; i <= 3; i++) {
      const y = Y(10 ** i);
      label(ctx, `${10 ** i}×`, left - 6, y, { align: "right", size: 11 });
      ctx.lineWidth = 1;
      ctx.strokeStyle = C.line;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }
    if (ghost) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = mix(C.inkSoft, C.paper, 0.55);
      ctx.beginPath();
      for (let i = 0; i < ghost.length; i++) ctx.lineTo(X(i), Y(ghost[i]));
      ctx.stroke();
      const end = ghost.length - 1;
      label(ctx, tr("上一次", "last run"), Math.min(X(end) + 4, right - 40), Y(ghost[end]) - 9, { size: 11, color: C.inkSoft });
    }
    for (const values of [best, mean]) {
      const avg = values === mean;
      ctx.lineWidth = avg ? 2.5 : 1.5;
      ctx.strokeStyle = avg ? C.proton : C.inkSoft;
      ctx.setLineDash(avg ? [] : [4, 3]);
      ctx.beginPath();
      for (let i = 0; i < values.length; i++) ctx.lineTo(X(i), Y(values[i]));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ctx.strokeStyle;
      circle(ctx, X(rounds), Y(values[rounds]), avg ? 3.3 : 2.5);
      ctx.fill();
    }
    label(ctx, tr("实线 · 平均", "Solid · mean"), left, h - 13, { size: 11 });
    label(ctx, tr("虚线 · 最强", "Dashed · best"), right, h - 13, { align: "right", size: 11 });
    label(ctx, tr(`${rounds}/60 轮`, `${rounds}/60 rounds`), right, top - 20, { align: "right", weight: 600 });
    const text = narration();
    if (text !== last) out.textContent = last = text;
  }

  function narration(): string {
    const g = fmt(mean[rounds]);
    const summary = tr(`完成 ${rounds} 轮 · 平均结合力是第一天的 ${g} 倍 · 还剩 ${lines} 个家族。`,
      `${rounds} ${rounds === 1 ? "round" : "rounds"} complete · average grip ${g}× day one · ${lines} founder ${lines === 1 ? "line" : "lines"} left.`);
    const mutants = dots.filter((d) => d.mutated).length;
    if (guided && !dividing) return tr(
      "开始：五十个 B 细胞，颜色代表十个家族，抗体都只是勉强抓得住。入侵者表面的一小块画成一把锁（标着“入侵者”），下面是眼下抓得最好的抗体尖端：黑点是严丝合缝，空隙是没贴紧，斜线是顶住了。",
      "Start: fifty B cells, their colours marking ten families, all with antibodies that only just grip. A patch of the invader's surface is drawn as a lock (labelled Invader), with the best antibody tip so far beneath it: a dot is a snug fit, a gap is loose, a slash is a clash.");
    if (guided && beat === 1) return tr(
      "第 1 步 · 分裂：每个细胞一分为二。真实的生发中心里，扩张最快时大约 6 到 12 小时分裂一次。",
      "Step 1 · Divide: every cell splits in two. In a real germinal centre, at the fastest stage, they divide about every 6 to 12 hours.");
    if (guided && beat === 2) return tr(
      `第 2 步 · 抄错：分裂时，一种专门的酶故意在写抗体尖端的那段基因里制造突变。黑圈是尖端变了的子细胞，这一轮有 ${mutants} 个；大多没变好，偶尔有一个更贴合。`,
      `Step 2 · Miscopy: as they divide, a dedicated enzyme deliberately puts mutations into the gene for the antibody's tip. Rings mark the daughters whose tip changed, ${mutants} this round; most are no better, now and then one fits more snugly.`);
    if (guided && beat === 3) return tr(
      "第 3 步 · 抢位置：位置只有 50 个。B 细胞得抢着抓入侵者的碎片，拿给 T 细胞看，换一张活下去的许可；抓得越牢，越容易抢到。淡出的是没抢到的，它们按程序自杀。",
      "Step 3 · Compete: there are only 50 places. B cells must grab fragments of the invader and show them to a T cell to earn permission to live; the tighter the grip, the better their chances. The ones that fade out lost, and kill themselves as programmed.");
    if (beat === 4 && rounds === 1 && !dividing) return tr(
      `一轮结束：赢家各占一个位置，平均结合力是第一天的 ${g} 倍。按“下一轮”再看一轮，或者按播放，让它一轮接一轮地跑。`,
      `One round done: each winner takes a place, and the average grip is ${g}× day one. Press "Next round" for another, or play to run round after round.`);
    return summary;
  }

  reset(false);
  animate(host, (dt) => {
    const playing = play.isPlaying();
    if (playing) {
      if (!dividing) step();
      goal = ROUND_S;
    }
    if (!dividing || t >= goal) return;
    advance(playing ? dt : dt * WALK);
    if (!still || !dividing) draw();
  });
  draw();
}

/**
 * The invader's patch as a lock (bumps hanging down) above the antibody tip
 * (bumps standing up), placed where a perfect key would sit flush. A fitting
 * position closes exactly (dot); a tooth that is too short leaves a
 * gap; one that is too tall would clash (slash).
 */
function lockAndKey(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, lock: number[], tip: number[], color: string): void {
  const step = u * 0.5;
  const lockBase = y + 14;
  const keyBase = lockBase + FULL * step;
  ctx.fillStyle = C.dead;
  ctx.fillRect(x, y, u * LEN, 14);
  ctx.beginPath();
  for (let i = 0; i < LEN; i++) {
    const edge = lockBase + lock[i] * step;
    ctx.fillRect(x + i * u, lockBase, u, lock[i] * step);
    ctx.lineTo(x + i * u, edge);
    ctx.lineTo(x + (i + 1) * u, edge);
  }
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(x, keyBase, u * LEN, 14);
  for (let i = 0; i < LEN; i++) {
    const top = keyBase - tip[i] * step;
    const lockBottom = lockBase + lock[i] * step;
    ctx.fillStyle = color;
    ctx.fillRect(x + i * u + 1, Math.max(top, lockBottom), u - 2, keyBase - Math.max(top, lockBottom));
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(x + i * u + 1, top);
    ctx.lineTo(x + (i + 1) * u - 1, top);
    ctx.stroke();
    if (tip[i] + lock[i] > FULL) {
      ctx.fillStyle = C.inkSoft;
      ctx.fillRect(x + i * u + 1, top, u - 2, lockBottom - top);
      ctx.strokeStyle = C.paper;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + i * u + 3, lockBottom - 2);
      ctx.lineTo(x + (i + 1) * u - 3, top + 2);
      ctx.stroke();
    }
    if (tip[i] + lock[i] === FULL) {
      ctx.fillStyle = C.inkSoft;
      circle(ctx, x + (i + 0.5) * u, keyBase + 20, 2.7);
      ctx.fill();
    }
  }
}

function fmt(g: number): string {
  if (g >= 100) return String(Math.round(g / 10) * 10);
  return g >= 10 ? g.toFixed(0) : g.toFixed(1);
}
