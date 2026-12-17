// Each row of pegs adds one random copy (five at a time in the largest board).
// The falling ball and the histogram use the very same draw.
import { C, animate, button, circle, easeInOut, label, mix, playButton, randn, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const MAX_ROWS = 20;
const SPREAD = 0.15;
const BINS = 101;
const BAR = mix(C.water, C.membrane, 0.78);
interface Ball {
  path: number[];
  bin: number;
  t: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.65, 480, layout, 1.3);
  const ctl = row(host);
  const play = playButton(ctl, true);
  button(ctl, tr("加 1000 人", "+1,000"), () => {
    for (let i = 0; i < 1000; i++) land(bin(flips(copies())));
    draw();
  });
  button(ctl, tr("↺ 清空", "↺ Clear"), reset);
  let genes = 1, env = false;
  const choices = row(host);
  segmented(choices, tr("基因", "Genes"), [1, 2, 5, 50].map(n => ({ label: String(n), value: n })), genes, v => {
    genes = v;
    reset();
  });
  const environment = button(choices, "", () => { env = !env; reset(); });
  const out = readout(host);
  const balls: Ball[] = [], bins = new Array<number>(BINS);
  const copies = () => genes * 2;
  const rows = () => Math.min(copies(), MAX_ROWS);
  let people = 0, spawn = 0, peak = 0, status = "";
  let pegs: Path2D, paths: Path2D, ink: CanvasGradient;
  const ball = s.ctx.createRadialGradient(-0.3, -0.36, 0, 0, 0, 1);
  ball.addColorStop(0, C.card); ball.addColorStop(0.48, C.energy);
  ball.addColorStop(1, mix(C.energy, C.ink, 0.45));
  const top = 60;
  const boardH = () => s.h * 0.39;
  const X = (frac: number) => 24 + frac * (s.w - 48);

  function flips(n: number) {
    let k = 0;
    for (let i = 0; i < n; i++) if (Math.random() < 0.5) k++;
    return k;
  }
  // Scaling by sqrt(n) preserves the variance when the number of genes changes.
  function position(tall: number, passed: number) {
    return 0.5 + (2 * tall - passed) * SPREAD / Math.sqrt(copies());
  }
  function bin(tall: number) {
    const x = position(tall, copies()) + (env ? randn() * SPREAD * 0.5 : 0);
    const i = Math.round(Math.max(0, Math.min(1, x)) * (BINS - 1));
    // Pool neighbouring heights only when environmental variation is on.
    return env ? Math.floor(i / 3) * 3 + 1 : i;
  }
  function land(i: number) {
    peak = Math.max(peak, ++bins[i]);
    people++;
  }
  function drop() {
    const path = [0.5];
    let tall = 0;
    const per = copies() / rows();
    for (let i = 1; i <= rows(); i++) {
      tall += flips(per);
      path.push(position(tall, i * per));
    }
    balls.push({ path, bin: bin(tall), t: 0 });
  }
  function reset() {
    environment.textContent = env ? tr("环境 ✓", "Env. on") : tr("环境 ×", "Env. off");
    environment.classList.toggle("on", env);
    environment.setAttribute("aria-pressed", String(env));
    environment.setAttribute("aria-label", tr("计入环境差异", "Include environmental variation"));
    balls.length = 0;
    bins.fill(0);
    people = peak = spawn = 0;
    drop();
    layout();
  }
  function layout() {
    const per = copies() / rows();
    const rowH = boardH() / rows();
    const r = Math.min(4, rowH * 0.19);
    ink = s.ctx.createLinearGradient(0, top + boardH(), 0, s.h - 34);
    ink.addColorStop(0, mix(C.paper, C.membrane, 0.45));
    ink.addColorStop(1, BAR);
    pegs = new Path2D();
    paths = new Path2D();
    for (let j = 0; j < rows(); j++) {
      const y = top + j * rowH;
      for (let k = 0; k <= j * per; k++) {
        const f = position(k, j * per);
        if (f < 0 || f > 1) continue;
        pegs.moveTo(X(f) + r, y);
        pegs.arc(X(f), y, r, 0, Math.PI * 2);
        if (per > 1) continue;
        for (const next of [k, k + 1]) {
          paths.moveTo(X(f), y);
          paths.lineTo(X(position(next, j + 1)), y + rowH);
        }
      }
    }
    draw();
  }

  function draw() {
    const { ctx, w, h } = s;
    const n = copies(), nr = rows(), rowH = boardH() / nr;
    const ballR = nr > 10 ? 3.2 : 5;
    const bottom = h - 34, baseline = top + boardH();
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const desc = tr(`${genes} 个基因 · 每人 ${n} 份拷贝`, `${genes} ${genes === 1 ? "gene" : "genes"} · ${n} copies per person`);
    label(ctx, desc, w / 2, 19, { align: "center", size: 14, weight: 600, halo: false });
    if (n > nr) label(ctx, tr("每排合并 5 份拷贝", "5 copies per row"), 14, 42, { halo: false });
    ctx.strokeStyle = C.dead; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.stroke(paths); ctx.setLineDash([]);
    ctx.save(); ctx.translate(0, 1.5); ctx.fillStyle = C.inkSoft; ctx.fill(pegs); ctx.restore();
    ctx.fillStyle = C.machine; ctx.fill(pegs);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 0.55; ctx.stroke(pegs);
    const high = bottom - baseline - 30;
    const barY = (i: number) => bottom - high * bins[i] / Math.max(peak, 4);
    const bw = env ? (w - 48) * 0.028 : Math.min(42, (w - 48) * SPREAD * 1.55 / Math.sqrt(n));
    ctx.fillStyle = ink;
    bins.forEach((count, i) => {
      if (!count) return;
      const x = X(i / (BINS - 1)), y = barY(i);
      ctx.beginPath(); ctx.roundRect(x - bw / 2, y, bw, bottom - y, [Math.min(5, bw / 3), Math.min(5, bw / 3), 0, 0]); ctx.fill();
      if (!env && n <= 4) label(ctx, String(count), x, y - 12, { align: "center", weight: 600, halo: C.paper });
    });
    ctx.strokeStyle = C.inkSoft;
    ctx.beginPath(); ctx.moveTo(12, bottom); ctx.lineTo(w - 12, bottom); ctx.stroke();
    label(ctx, tr("← 矮", "← Shorter"), 14, h - 16, { halo: false });
    label(ctx, tr("高 →", "Taller →"), w - 14, h - 16, { align: "right", halo: false });
    for (const b of balls) {
      const j = Math.min(nr, Math.floor(b.t)), u = b.t - j;
      const f = b.path[j], next = j === nr ? b.bin / (BINS - 1) : b.path[j + 1];
      const x = X(Math.max(0, Math.min(1, f + (next - f) * (j === nr ? easeInOut(u) : u))));
      // Bounce off the peg, then accelerate down to the next peg or pile.
      const y = j === nr ? baseline + (barY(b.bin) - baseline) * u * u
        : top + (j + u * u) * rowH - Math.sin(u * Math.PI) * Math.min(7, rowH / 3);
      // A fine ink trail keeps the last bounce legible on the dense board.
      if (j < nr && u > 0.18) {
        const v = u - 0.18;
        const px = X(Math.max(0, Math.min(1, f + (next - f) * v)));
        const py = top + (j + v * v) * rowH - Math.sin(v * Math.PI) * Math.min(7, rowH / 3);
        ctx.beginPath(); ctx.moveTo(px, py - ballR - 3); ctx.lineTo(x, y - ballR - 3);
        ctx.strokeStyle = C.energy; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.save(); ctx.translate(x, y - ballR - (j < nr ? 3 : 0)); ctx.scale(ballR, ballR);
      circle(ctx, 0, 0, 1); ctx.fillStyle = ball; ctx.fill(); ctx.restore();
      ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1; ctx.stroke();
    }
    const factors = env ? tr("基因和环境", "Genes and environment") : tr("只算基因", "Genes alone");
    const msg = people
      ? tr(`${factors} · ${people} 人 · 最高一栏 ${peak} 人`, `${factors} · ${people} ${people === 1 ? "person" : "people"} · tallest bar ${peak}`)
      : tr(`${factors} · 向右一步，个子高一点。`, `${factors} · Each step right adds height.`);
    if (msg !== status) out.textContent = status = msg;
  }

  animate(host, dt => {
    if (!play.isPlaying()) return;
    const nr = rows(), speed = nr <= 4 ? 2 : nr <= 10 ? 5 : 9;
    spawn += dt;
    const delay = nr <= 4 ? 0.45 : 0.19;
    if (spawn >= delay) { spawn -= delay; drop(); }
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i];
      b.t += dt * (b.t >= nr ? 3 : speed);
      if (b.t >= nr + 1) {
        land(b.bin);
        balls.splice(i, 1);
      }
    }
    draw();
  });
  reset();
}
