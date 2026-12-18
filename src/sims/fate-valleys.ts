import { bloom, disc, dot, fill, grain, hatch, line } from "./illustration";
import { tr } from "../i18n";
import { animate, button, C, easeInOut, label, mix, readout, reducedMotion, row, stage, wash } from "./lib";

// Waddington's landscape. A horizontal section dips at both stable states.
// The centre ridge emerges as the two valley floors separate.
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.59, 440, landscape, 1.13);
  const ctl = row(host);
  const out = readout(host);
  const terrain = document.createElement("canvas");
  let side = -1, depth = 1, destination = 1, bump = 0, queued = 0;
  let lastMessage = "";
  let message = tr("细胞已定型。试试右边的信号。", "The cell has specialised. Try the right cue.");
  const atFork = tr("已回到岔口。给一个信号。", "Back at the fork. Choose a cue.");
  button(ctl, tr("回到岔口", "Back to fork"), () => {
    destination = bump = queued = 0;
    if (reducedMotion()) depth = 0;
    message = depth ? tr("沿途退回更早的状态。", "Returning to an earlier state.") : atFork;
    draw();
  });
  function choose(v: number) {
    if (depth === 0) {
      side = v;
      destination = 1;
      queued = 0;
      if (reducedMotion()) depth = 1;
      message = tr("岔口的小差别决定了接下来走哪条沟。", "A small push at the fork chooses the valley.");
    } else if (!destination) {
      queued = v;
      message = v < 0 ? tr("到岔口后向左。", "Left cue waiting at the fork.") : tr("到岔口后向右。", "Right cue waiting at the fork.");
    } else if (v === side) {
      bump = 0;
      message = tr("信号和现在的方向一致，仍在这条沟里。", "This cue favours the same valley.");
    } else {
      bump = reducedMotion() ? 0 : 1;
      message = tr("推不出这条沟，细胞又滑了回来。", "The nudge can’t clear the ridge. The cell rolls back.");
    }
    draw();
  }
  button(ctl, tr("左信号", "Left cue"), () => choose(-1));
  button(ctl, tr("右信号", "Right cue"), () => choose(1));
  const spread = (d: number) => 0.265 * (1 - Math.cos(Math.PI * d)) / 2;
  const floor = (d: number) => 56 + d * (s.h - 173);
  const ball = disc(C.energy);
  // Project a cross-section of the same surface the marker travels on.
  function section(d: number) {
    const path = new Path2D();
    for (let i = -80; i <= 80; i++) {
      const x = i * (0.29 + d * 0.17) / 80;
      const offset = (Math.abs(x) - spread(d)) / (0.088 + d * 0.03);
      const rise = (13 + d * 51) * (1 - Math.exp(-offset * offset));
      path.lineTo(s.w * (0.5 + x), floor(d) - rise);
    }
    return path;
  }

  function landscape() {
    const { w, h, canvas } = s;
    terrain.width = canvas.width;
    terrain.height = canvas.height;
    const ctx = terrain.getContext("2d")!;
    ctx.scale(canvas.width / w, canvas.height / h);
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const slate = mix(C.machine, C.ink, 0.46);
    // Neutral ink for the land: blue and red are the two fates here, so the hollows stay uncoloured.
    const earth = mix(C.inkSoft, C.paper, 0.2);
    const land = section(0);
    land.lineTo(w * 0.96, floor(1) - 60);
    land.lineTo(w * 0.96, h - 101);
    land.lineTo(w * 0.04, h - 101);
    land.lineTo(w * 0.04, floor(1) - 60);
    land.closePath();
    fill(ctx, land, mix(C.paper, earth, 0.1));
    ctx.save();
    ctx.clip(land);
    const run = floor(1) - floor(0);
    bloom(ctx, 0.34 * w, 45 + run * 0.47, 0.3 * w, run * 0.53, earth, 0.32, 45);
    bloom(ctx, 0.73 * w, 43 + run * 0.6, 0.24 * w, run * 0.56, earth, 0.36, 23);
    bloom(ctx, 0.52 * w, 43 + run * 0.52, 0.09 * w, run * 0.44, C.paper, 0.85, 74);
    // Pigment pools in each hollow. Follow its changing width as the two
    // channels diverge, leaving the crest between them light.
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const pool = new Path2D();
        for (let j = 0; j <= 101; j++) {
          const d = Math.min(j, 101 - j) / 50;
          const side = j <= 50 ? -1 : 1;
          const width = (0.028 + 0.074 * d) * (1 - i / 9) * (1 + 0.07 * Math.sin(17 * d + i));
          const x = 0.5 + dir * spread(d) + width * (side - 0.27);
          pool.lineTo(w * x, floor(d) - (13 + d * 51) * width * 4);
        }
        fill(ctx, pool, wash(earth, 0.15));
      }
    }
    bloom(ctx, 0.12 * w, floor(1) - 65, 0.11 * w, 50, C.paper, 0.5, 92);
    bloom(ctx, 0.94 * w, floor(1) - 62, 0.09 * w, 70, C.paper, 0.63, 77);
    for (let j = 1; j < 13; j++) line(ctx, section(j / 13), wash(slate, 0.28), 0.75);
    // The cut face exposes the depth of the troughs at the near edge.
    const face = section(1);
    face.lineTo(w * 0.96, h - 101); face.lineTo(w * 0.04, h - 101);
    fill(ctx, face, mix(earth, C.paper, 0.31));
    ctx.save(); ctx.clip(face);
    bloom(ctx, w * 0.43, h - 142, w * 0.2, 58, slate, 0.65, 54);
    bloom(ctx, w * 0.66, h - 112, w * 0.48, 21, C.paper, 0.53, 18);
    ctx.restore();
    const cuts = new Path2D();
    for (let x = 0; x < w + 24; x += 3.8) {
      cuts.moveTo(x, h - 188); cuts.lineTo(x - 23, h - 98);
    }
    hatch(ctx, face, cuts, wash(C.ink, 0.35));
    ctx.restore();
    grain(ctx, land, 0.55);
    line(ctx, land, wash(slate, 0.6), 0.95);
    line(ctx, section(1), slate);
    for (const dir of [-1, 1]) {
      const color = dir < 0 ? C.membrane : C.selfish;
      const x = w * (0.5 + dir * spread(1));
      ctx.beginPath();
      for (let j = 0; j <= 90; j++) ctx.lineTo(w * (0.5 + dir * spread(j / 90)), floor(j / 90));
      ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
      drawCell(ctx, x, h - 72, dir, color);
      label(ctx, dir < 0 ? tr("结缔组织细胞", "Connective tissue cell") : tr("神经细胞", "Nerve cell"), x, h - 32,
        { align: "center", weight: 600 });
      label(ctx, dir < 0 ? tr("像“A 多”", "like high A") : tr("像“B 多”", "like high B"), x, h - 15, { align: "center" });
    }
    label(ctx, tr("多种可能", "Many fates still open"), w / 2, 17, { align: "center", weight: 600, size: 14 });
    draw();
  }
  function draw() {
    const { ctx, w, h } = s;
    ctx.drawImage(terrain, 0, 0, w, h);
    const d = easeInOut(depth);
    const sway = Math.sin(Math.PI * easeInOut(bump)) * d;
    const x = w * (0.5 + side * (spread(d) - sway * 0.08)), y = floor(d) - sway * 18;
    dot(ctx, x, y - 6, 14, C.paper);
    ctx.drawImage(ball, x - 13, y - 19, 26, 26);
    const state = d === 0 ? "" : side < 0 ? tr("左沟 · ", "Left valley · ") : tr("右沟 · ", "Right valley · ");
    if (lastMessage !== state + message) out.textContent = lastMessage = state + message;
  }
  landscape();
  animate(host, dt => {
    if (depth === destination && !bump) return;
    depth += Math.sign(destination - depth) * Math.min(Math.abs(destination - depth), dt / 0.8);
    bump = Math.max(0, bump - dt / 0.7);
    if (depth === 0) {
      if (queued) return choose(queued);
      message = atFork;
    }
    draw();
  });
}

// The same starting cell can end with a spindle body or branching processes.
function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  const body = new Path2D(dir < 0
    ? "M-48 11C-12 5 -23 -12 13 -9Q33 -8 48 -15C14 0 18 13 -8 8Q-28 6 -48 11Z"
    : "M-14 -3Q-8 -3 -7 -10Q-2 -6 4 -11Q5 -5 14 -4Q10 0 14 5Q6 4 4 11Q-3 7 -9 9Q-7 4 -14 -3Z");
  if (dir > 0) {
    const arbor = "M-8 -2Q-19 -1 -27 -9L-40 -11M-21 -5L-25 -16L-32 -20M-25 -16L-21 -21M-30 -9L-36 -5"
      + "M-6 -5L-11 -15L-9 -22M-10 -13L-16 -16M2 -5Q9 -17 19 -18L24 -22M11 -15L23 -12L29 -15"
      + "M8 -2Q20 -2 27 -8L39 -10M28 -8L33 -15M20 -3L27 1L39 0M11 3Q18 5 23 13L37 17"
      + "M23 13L24 20M16 6L28 6L34 10M2 6L-2 16L5 22M-2 16L-8 20M-8 5Q-16 6 -24 13L-38 17"
      + "M-18 9L-29 7L-36 3M-25 13L-27 20M-12 3L-26 1L-38 -2";
    line(ctx, arbor, color, 1.25);
    line(ctx, "M-20 -5L0 1L19 -3M-17 9L1 0L17 7M-9 -13L0 0L-1 13", color, 2.3);
  }
  fill(ctx, body, mix(C.paper, color, 0.22));
  ctx.save(); ctx.clip(body);
  bloom(ctx, -4, 3, dir < 0 ? 28 : 14, 7, color, 0.47, 69);
  ctx.restore();
  grain(ctx, body, 0.48);
  line(ctx, body, color);
  if (dir < 0) line(ctx, "M-30 7Q-23 7 -10 0M-18 6Q-5 9 12 4M8 -6Q19 -5 30 -9M10 0L22 -4", color, 0.8);
  ctx.beginPath(); ctx.ellipse(0, 0, dir < 0 ? 10 : 5, 4.5, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}
