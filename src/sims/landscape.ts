// No foresight: a population climbing a fitness landscape by small random
// steps. It climbs whichever hill it starts on and rarely crosses the valley.

import { C, guide, animate, circle, easeInOut, label, mix, playButton, randn, readout, reducedMotion, row, segmented, stage, button } from "./lib";
import { bloom, brushRandom, fill, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

const POP = 60;

/** Two hills: a lower one on the left, a higher one on the right, and a deep valley between. */
function fitness(x: number): number {
  return 0.05 + 0.55 * Math.exp(-((x - 0.24) ** 2) / 0.007) + 0.95 * Math.exp(-((x - 0.74) ** 2) / 0.012);
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.51, 390, draw, 0.88);
  const ctl = row(host);
  const play = playButton(ctl, false);
  const instant = reducedMotion();
  button(ctl, tr("↺ 从左边开始", "↺ Start on left"), () => start(0.08));
  let stepSize = 0.012;
  const stride = segmented(ctl, tr("步子", "Changes"), [
    { label: tr("小步", "small"), value: 0.012 },
    { label: tr("大步", "large"), value: 0.05 },
    { label: tr("乱跳", "wild jumps"), value: 0.25 },
  ], stepSize, (v) => (stepSize = v));
  const out = readout(host);

  const pad = 18;
  let leap: { from: number; to: number; t: number } | null = null;
  let cursor = 0.08;
  let xs: number[] = [];
  let gen = 0;
  let last = -1;
  const start = (x: number, random = Math.random) => {
    xs = Array.from({ length: POP }, () => Math.max(0, Math.min(1, x + randn(random) * 0.01)));
    gen = 0;
    last = -1;
    cursor = x;
    leap = null;
    draw();
  };

  s.canvas.addEventListener("click", (e) => {
    const r = s.canvas.getBoundingClientRect();
    const x = (e.clientX - r.left - pad) / (s.w - 2 * pad);
    if (x >= 0 && x <= 1) start(x);
  });
  s.canvas.style.cursor = "crosshair";
  s.canvas.tabIndex = 0;
  s.canvas.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    start(Math.max(0, Math.min(1, cursor + (e.key === "ArrowRight" ? 0.05 : -0.05))));
  });

  const generation = (random = Math.random) => {
    // Tournament selection of two, then a small random change.
    const next: number[] = [];
    for (let i = 0; i < POP; i++) {
      const a = xs[Math.floor(random() * POP)];
      const b = xs[Math.floor(random() * POP)];
      const p = fitness(a) >= fitness(b) ? a : b;
      const child = Math.max(0, Math.min(1, p + randn(random) * stepSize));
      next.push(child);
      // Trace just one observed parent-to-offspring jump across the valley.
      if (!leap && !instant && (p - 0.5) * (child - 0.5) < 0 && Math.abs(child - p) > 0.32) {
        leap = { from: p, to: child, t: 0 };
      }
    }
    xs = next;
    gen++;
  };

  // Paint once per size. The wash stops at the measured curve and never
  // changes with the markers, the starting point or a jump across the valley.
  const X = (x: number) => pad + x * (s.w - 2 * pad);
  const Y = (f: number) => s.h - 36 - f * (s.h - 110);
  let ground: HTMLCanvasElement;
  function terrain() {
    return plate(s.w, s.h, c => {
      const ridge = new Path2D();
      for (let i = 0; i <= 200; i++) ridge.lineTo(X(i / 200), Y(fitness(i / 200)));
      const land = new Path2D(ridge);
      land.lineTo(X(1), Y(0)); land.lineTo(X(0), Y(0)); land.closePath();
      const forest = mix(C.ok, C.ink, 0.54);
      fill(c, land, mix(C.paper, C.ok, 0.22));
      c.save();
      c.clip(land);
      for (const [peak, spread] of [[0.24, 0.16], [0.74, 0.22]]) {
        const x = X(peak), y = Y(fitness(peak)), w = X(spread) - pad, h = Y(0) - y;
        bloom(c, x, y + 0.14*h, 0.63*w, 0.58*h, C.ok, 0.79, 22);
        bloom(c, x + 0.21*w, y + 0.4*h, 0.39*w, 0.53*h, forest, 0.86, 33);
        bloom(c, x - 0.19*w, y + 0.69*h, 0.83*w, 0.21*h, C.ok, 0.52, 38);
        bloom(c, x - 0.4*w, y + 0.26*h, 0.35*w, 0.44*h, C.paper, 0.65, 86);
      }
      // Overlapping pale passes at the feet of the hills leave a misty bank.
      const rng = brushRandom(153);
      for (let j = 0; j < 6; j++) {
        const band = new Path2D();
        for (let i = 0; i <= 150; i++) {
          const f = i / 150;
          const rise = (0.18 - j * 0.029) * (1 + 0.27*Math.sin(f*27 + j*0.74) + 0.3*Math.sin(f*11 + j));
          band.lineTo(X(f), Y(0.05 + rise) + rng() * 2);
        }
        band.lineTo(X(1), Y(0)); band.lineTo(X(0), Y(0));
        c.globalAlpha = 0.45;
        fill(c, band, mix(C.paper, C.ok, 0.13 + j*0.08));
      }
      c.restore();
      grain(c, land);
      line(c, ridge, forest, 1.65);
      line(c, `M${pad} ${Y(0)}H${X(1)}`, forest, 0.9);
    });
  }
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    if (!ground || ground.width !== 2*w || ground.height !== 2*h) ground = terrain();
    ctx.drawImage(ground, 0, 0, w, h);
    ctx.lineJoin = "round";
    if (leap) {
      const ax = X(leap.from), bx = X(leap.to);
      const ay = Y(fitness(leap.from)) - 7, by = Y(fitness(leap.to)) - 7;
      const midY = Math.min(ay, by) - 52;
      ctx.setLineDash([3, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = C.inkSoft;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo((ax + bx) / 2, midY, bx, by);
      ctx.stroke();
      ctx.setLineDash([]);
      const t = easeInOut(leap.t);
      const y = ay * (1 - t) ** 2 + 2 * midY * t * (1 - t) + by * t * t;
      circle(ctx, ax + (bx - ax) * t, y, 5.5);
      ctx.fillStyle = C.selfish;
      ctx.fill();
      ctx.strokeStyle = C.card;
      ctx.stroke();
    }
    let right = 0;
    for (let i = 0; i < POP; i++) {
      const x = xs[i];
      if (x > 0.5) right++;
      // Stagger the markers vertically without moving their trait on the x-axis.
      circle(ctx, X(x), Y(fitness(x)) - 4 - (i % 5) * 3.5, 3);
      ctx.fillStyle = C.selfish;
      ctx.fill();
      ctx.strokeStyle = C.card;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    label(ctx, tr("↑ 后代数量", "↑ Offspring"), 12, 17, { halo: false });
    label(ctx, tr("各种可能的设计 →", "Possible designs →"), w - 12, h - 17, { align: "right", halo: false });
    const centre = { align: "center", weight: 600, size: 14, halo: C.paper } as const;
    label(ctx, tr(`低山 · ${POP - right}`, `Lower · ${POP - right}`), X(0.24), Y(0.6) - 38, centre);
    label(ctx, tr(`高山 · ${right}`, `Higher · ${right}`), X(0.74), Y(1) - 38, centre);
    label(ctx, tr("山谷", "Valley"), X(0.47), Y(0.24), { align: "center", halo: C.paper });
    if (last === gen) return;
    last = gen;
    out.innerHTML = tr(
      `第 <b>${gen}</b> 代 · 左边低山 <b>${POP - right}</b> 个，右边高山 <b>${right}</b> 个。`,
      `Generation <b>${gen}</b> · <b>${POP - right}</b> on the left hill and <b>${right}</b> on the higher right hill.`,
    );
  }

  let acc = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    acc += dt;
    if (!leap && acc < 0.15) return;
    if (leap) {
      leap.t += dt / 0.66;
      if (leap.t >= 1) leap = null;
    }
    if (acc >= 0.15) {
      acc -= 0.15;
      generation();
    }
    draw();
  });
  start(0.08);
  guide(el, (_, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      stride.set(.012);
      start(.08, random);
    }
    while (gen < tick) {
      if (gen === 84) stride.set(.05);
      if (gen === 96) stride.set(.25);
      generation(random);
      if (leap && (leap.t += .2) >= 1) leap = null;
    }
    draw();
  });
}
