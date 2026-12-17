// Fingers carved by cell death. A hand starts as a paddle with five digit
// rays inside; the cells between the rays receive a signal to die, shrink,
// break into little packets and are cleared away, from the rim inwards. In a
// duck, a blocker (Gremlin) keeps most of the web cells alive.

import { FONT, NARROW, animate, button, css, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const DURATION = 11;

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
  const s = stage(host, 0.62, 440, () => draw(), 1.0);
  const ctl = row(host);
  let duck = false;
  let T = 0;
  const play = playButton(ctl, false);
  segmented(ctl, "", [
    { label: tr("人和鸡", "human or chick"), value: false },
    { label: tr("鸭子", "duck"), value: true },
  ], duck, (v) => {
    duck = v;
    T = 0;
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => {
    T = 0;
    play.set(false);
    draw();
  });
  const out = readout(host);

  // Cells in unit coordinates: the palm centre is at (0, 0), the plate rim at radius 1, fingers point up.
  const rays = [-0.95, -0.47, 0, 0.47, 0.95].map((a) => ({ a: a * 0.95, dx: Math.sin(a * 0.95), dy: -Math.cos(a * 0.95) }));
  const cells: Cell[] = [];
  const step = 0.052;
  for (let y = -1.05; y <= 0.45; y += step * 0.87) {
    const row = Math.round(y / (step * 0.87));
    for (let x = -1.1; x <= 1.1; x += step) {
      const cx = x + (row % 2 ? step / 2 : 0) + (Math.random() - 0.5) * step * 0.25;
      const cy = y + (Math.random() - 0.5) * step * 0.25;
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
      const kind = inPalm && r < 0.42 ? 3 : near < 0.05 ? 2 : near < 0.11 ? 1 : 0;
      // Death sweeps in from the rim of the plate towards the palm.
      const dies = kind === 0 ? 0.12 + 0.62 * Math.max(0, (1 - r) / 0.62) + Math.random() * 0.08 : Infinity;
      const duckDies = kind === 0 && r > 0.93 ? dies : Infinity;
      cells.push({ x: cx, y: cy, kind, dies, duckDies, jitter: Math.random() * Math.PI * 2 });
    }
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const scale = Math.min(w * 0.42, h * 0.62);
    const ox = w / 2;
    const oy = h * 0.7;
    const cr = scale * 0.026;
    let dead = 0;
    let dying = 0;
    for (const c of cells) {
      const x = ox + c.x * scale;
      const y = oy + c.y * scale;
      const start = duck ? c.duckDies : c.dies;
      const p = (T - start) / 0.12;
      if (p >= 1) {
        dead++;
        continue;
      }
      if (p > 0) {
        dying++;
        if (p < 0.4) {
          // Shrinking and darkening.
          ctx.fillStyle = "#a5675a";
          ctx.beginPath();
          ctx.arc(x, y, cr * (1 - p), 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Broken into packets, then eaten.
          ctx.globalAlpha = 1 - Math.max(0, (p - 0.7) / 0.3);
          ctx.fillStyle = "#b97f70";
          for (let k = 0; k < 3; k++) {
            const a = c.jitter + (k * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * cr * 0.55, y + Math.sin(a) * cr * 0.55, cr * 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        continue;
      }
      ctx.fillStyle = c.kind === 2 ? "#cf8a74" : c.kind === 0 && duck ? "#e9b7a6" : "#f0c4b4";
      ctx.beginPath();
      ctx.arc(x, y, cr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "left";
    ctx.fillText(tr("深色：将来的指骨", "dark: future finger bones"), 8, 18);
    if (!narrow) ctx.fillText(tr("浅色：手指之间的细胞", "light: cells between the fingers"), 8, 36);
    const web = cells.filter((c) => c.kind === 0).length;
    out.innerHTML = duck
      ? tr(`鸭子：Gremlin 挡住了“该死了”的信号，只有边缘 <b>${dead}</b> 个细胞死去，蹼留了下来`, `Duck: Gremlin blocks the "time to die" signal; only <b>${dead}</b> cells at the rim die, and the web stays`)
      : tr(`指缝里的 ${web} 个细胞：已清理 <b>${dead}</b> 个，正在死去 <b>${dying}</b> 个`, `Of ${web} cells between the fingers: <b>${dead}</b> cleared away, <b>${dying}</b> dying`);
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    T = Math.min(1, T + dt / DURATION);
    if (T >= 1) play.set(false);
    draw();
  });
  draw();
}
