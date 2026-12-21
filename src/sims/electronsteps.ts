import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { arrow, button, guide, C, easeInOut, label, PEN, readout, reducedMotion, row, stepDots, stepText } from "./lib";
import { bilayer } from "./crista";
import { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";
import { bloom, disc, grain } from "./illustration";

/** One energy drop, enlarged to show how a pump alternates access to a proton. */
export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 360, tr(
    "上图是电子从 NADH 到氧的能量阶梯。下图放大第一站，泵先从内侧接住质子，换形后向外侧释放，再转回内侧。",
    "An electron loses energy on its way from NADH to oxygen. Below, pump I takes up a proton from inside, releases it outside and opens inward again.",
  ));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const controls = row(f.host);
  const still = reducedMotion();
  let time = 0, target = 0, last = -1;
  const play = stepPlayer(controls, false, on => {
    if (on && time === 3) time = 0;
    target = on ? 3 : time;
  });
  const next = button(controls, tr("下一步", "One step"), () => {
    play.set(true);
    target = Math.floor(time) + 1;
    if (still) advance(target);
  });
  button(controls, tr("↺ 重来", "↺ Restart"), () => { time = 0; play.set(false); redraw(); });
  next.dataset.action = "advance";
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  const messages = [
    tr("看蓝色电子降一级，橙色质子会去哪里？", "Watch the blue electron drop. Where does the orange proton go?"),
    tr("电子降了一级，泵从内侧接住一颗质子。", "The electron loses energy. The pump binds a proton from inside."),
    tr("电子的负电荷牵动泵里的带电部位，泵就换了形，先关内口，再开外口放出质子。", "The electron’s charge reshapes the pump, closing the inner gate before the outer gate opens to release the proton."),
    tr("下一个载体 Q 接走电子，空泵又朝内侧打开。", "Carrier Q takes the electron. The empty pump opens inward again."),
  ];

  const electron = disc(C.electron), proton = disc(C.proton);
  const membrane = bilayer();
  const halves = [{ side: -1, shape: pumpHalf(-1) }, { side: 1, shape: pumpHalf(1) }];
  const crowd = [[30,177], [49,168], [60,183], [78,169], [96,151], [109,171], [122,144],
    [143,151], [204,144], [226,155], [242,141], [260,158], [278,142], [296,162], [311,147]];
  const bath = new Path2D();
  bath.roundRect(11, 127, 318, 223, 14);
  const zoom = new Path2D("M16 131 L97 83 L119 83 L321 131");
  const route = new Path2D("M39 45 H82 L108 74 H146 L166 84 H196 L213 96 H241 L258 108 H288 L304 116 H319");
  const sites = ["NADH", tr("泵 I", "Pump I"), "Q", "III", "IV", "O₂"];
  const xs = [39, 108, 166, 213, 258, 304], ys = [45, 74, 84, 96, 108, 116];

  function charge(image: HTMLCanvasElement, x: number, y: number, r: number) {
    f.dot(x, y, r + 2, C.card);
    ctx.drawImage(image, x - r, y - r, 2 * r, 2 * r);
    ctx.beginPath();
    ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y);
    if (image === proton) { ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); }
    ctx.strokeStyle = C.card; ctx.lineWidth = 2; ctx.stroke();
  }

  // The kit calls this on mount and resize. Keep a pixel-for-pixel copy of the
  // stationary artwork so the labels stay sharp at every screen density.
  const plate = document.createElement("canvas");
  let view: DOMMatrix;
  let lastX = -1, lastAngle = -1, lastCharge = -1, lastY = -1;
  f.drawWith(() => {
    view = ctx.getTransform();
    ctx.lineCap = ctx.lineJoin = "round";
    label(ctx, tr("电子的能量", "Electron energy"), 14, 17, { weight: 600, size: 14, halo: false });
    ctx.fillStyle = C.water; ctx.fill(zoom);
    ctx.save();
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]); ctx.stroke(zoom);
    ctx.restore();
    f.dot(108, 74, 15, C.machine); f.dot(108, 74, 13.5, C.water);
    ctx.strokeStyle = C.dead; ctx.lineWidth = 3; ctx.stroke(route);
    for (let i = 0; i < sites.length; i++) {
      if (i > 2) f.dot(xs[i], ys[i], 3.5, C.dead);
      const y = i === 0 ? 67 : i === 1 ? 40 : ys[i] - 22;
      label(ctx, sites[i], i === 1 ? 121 : xs[i], y, { size: 13, weight: 600, align: "center", halo: false });
    }
    ctx.fillStyle = C.water; ctx.fill(bath);
    ctx.save(); ctx.clip(bath);
    bloom(ctx, 141, 181, 204, 56, C.membrane, PEN.ground, 27);
    bloom(ctx, 226, 259, 146, 48, C.membrane, PEN.ground, 19);
    grain(ctx, bath, 0.16);
    ctx.restore();
    for (const [x, y] of crowd) ctx.drawImage(proton, x - 6, y - 6, 12, 12);
    ctx.drawImage(proton, 252, 317, 12, 12);
    ctx.drawImage(proton, 77, 301, 12, 12);
    label(ctx, tr("膜外侧", "Outside"), 23, 145, { weight: 600, size: 14, halo: false });
    label(ctx, tr("膜内侧", "Inside"), 23, 331, { weight: 600, size: 14, halo: false });
    ctx.save();
    ctx.beginPath(); ctx.rect(11, 201, 123, 76); ctx.rect(220, 201, 109, 76); ctx.clip();
    ctx.drawImage(membrane, 12, 206, 316, 62);
    ctx.restore();
    label(ctx, tr("内膜", "Membrane"), 21, 275, { size: 12, halo: false });
    plate.width = ctx.canvas.width;
    plate.height = ctx.canvas.height;
    plate.getContext("2d")!.drawImage(ctx.canvas, 0, 0);
    lastX = lastAngle = -1;
    redraw();
  });

  // The two views move independently. Restore only the part about to change,
  // rounding out to whole device pixels so no old edge can show through.
  function restore(x: number, y: number, w: number, h: number) {
    const left = Math.floor(view.e + x * view.a), top = Math.floor(y * view.d);
    const width = Math.ceil(w * view.a) + 1, height = Math.ceil(h * view.d) + 1;
    ctx.resetTransform();
    ctx.clearRect(left, top, width, height);
    ctx.drawImage(plate, left, top, width, height, left, top, width, height);
    ctx.setTransform(view);
  }

  function staircase(t: number, step: number) {
    const approach = easeInOut(t / 0.29), drop = easeInOut((t - 0.29) / 0.32);
    const leave = easeInOut((t - 2) / 0.32), handoff = easeInOut((t - 2.32) / 0.24);
    const x = 39 + 43 * approach + 26 * drop + 38 * leave + 20 * handoff;
    const y = 45 + 29 * drop + 10 * handoff;
    if (x === lastX && step === last) return;
    lastX = x;
    restore(20, 7, 309, 95);
    stepDots(ctx, step, 3, 306, 17, C.electron);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, x, 120); ctx.clip();
    ctx.strokeStyle = C.electron; ctx.lineWidth = 3; ctx.stroke(route);
    ctx.restore();
    for (let i = 0; i <= 2; i++) f.dot(xs[i], ys[i], 3.5, xs[i] <= x ? C.electron : C.dead);
    charge(electron, x, y, 10);
  }

  function gate(side: -1 | 1, opening: number) {
    const y = 239 + side * 48;
    const text = opening > 0.5 ? tr("开", "Open") : tr("关", "Closed");
    const lipX = 181 + 24 * opening, lipY = 239 + side * 34;
    ctx.beginPath(); ctx.moveTo(276, y); ctx.lineTo(255, y); ctx.lineTo(lipX, lipY);
    ctx.lineWidth = 3; ctx.strokeStyle = C.water; ctx.stroke();
    ctx.lineWidth = 1.3; ctx.strokeStyle = C.inkSoft; ctx.stroke();
    f.dot(lipX, lipY, 2.8, C.water); f.dot(lipX, lipY, 1.7, C.ink);
    label(ctx, text, 280, y, { size: 12, weight: 600, halo: false });
  }

  function pump(t: number) {
    // Each half pivots about the lip that stays shut. The two motions never
    // overlap: the proton is briefly enclosed, never in a through-channel.
    const inner = 1 - easeInOut((t - 1) / 0.28) + easeInOut((t - 2.55) / 0.31);
    const outer = easeInOut((t - 1.3) / 0.28) - easeInOut((t - 2.24) / 0.28);
    const pivot = inner > 0 ? -33 : 33;
    const bound = easeInOut((t - 0.46) / 0.15) - easeInOut((t - 2) / 0.16);
    const angle = (outer - inner) * 0.38;
    const take = easeInOut((t - 0.52) / 0.39), release = easeInOut((t - 1.57) / 0.34);
    const y = 323 - 90 * take - 80 * release;
    if (angle === lastAngle && bound === lastCharge && y === lastY) return;
    lastAngle = angle; lastCharge = bound; lastY = y;
    restore(61, 132, 267, 210);
    for (const { side, shape } of halves) {
      ctx.save();
      ctx.translate(177, 239 + pivot);
      ctx.rotate(side * angle);
      ctx.translate(0, -pivot);
      ctx.drawImage(shape, side < 0 ? -78 : -2, -66, 80, 132);
      if (side < 0 && bound > 0) {
        ctx.globalAlpha = bound;
        ctx.translate(-41, 0); ctx.rotate(angle);
        charge(electron, 0, 0, 10);
      }
      ctx.restore();
    }
    gate(-1, outer);
    gate(1, inner);
    ctx.globalAlpha = inner * (1 - release) + outer;
    if (inner > 0) arrow(ctx, 177, 300, 177, 256, C.proton, 2);
    if (outer > 0) arrow(ctx, 177, 221, 177, 178, C.proton, 2);
    ctx.globalAlpha = 1;
    charge(proton, 177, y, 11);
  }

  function redraw() {
    const t = still ? Math.floor(time) : time;
    const step = Math.ceil(t);
    ctx.save();
    ctx.lineCap = ctx.lineJoin = "round";
    staircase(t, step);
    pump(t);
    ctx.restore();
    if (last === step) return;
    last = step;
    out.textContent = step ? `${stepText(step, 3)} · ${messages[step]}` : messages[0];
  }

  function advance(next: number) {
    time = Math.min(target, next);
    if (time === target) play.set(false);
    if (!still || Math.floor(time) !== last) redraw();
  }
  guide(el, (_, tick, previous) => {
    if (previous < 0) play.set(false);
    time = target = tick / 100;
    redraw();
  });
  play.animate(f.host, dt => {
    if (time >= target) return;
    if (still) {
      if (play.read(dt)) advance(time + 1);
    } else advance(time + dt / 3);
  });
}

/** Two matching faces with a pocket between them. */
function pumpHalf(side: -1 | 1) {
  const x = (v: number) => side < 0 ? 80 - v : v;
  return proteinSurface(80, 132, [
    [x(44), 65, 29, 56], [x(46), 36, 24, 31], [x(51), 91, 24, 31],
    [x(19), 33, 18, 19], [x(20), 99, 19, 20], [x(31), 15, 14, 12],
    [x(29), 113, 15, 15], [x(59), 61, 18, 21], [x(29), 52, 12, 14, 20],
    [x(39), 82, 17, 16, 23], [x(52), 44, 12, 17, 19],
  ]);
}
