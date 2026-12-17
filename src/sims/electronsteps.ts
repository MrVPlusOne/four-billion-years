import { tr } from "../i18n";
import { animate, arrow, button, C, easeInOut, legend, playButton, readout, reducedMotion, row, stepDots, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 243, tr("电子从 NADH 逐级传给氧。前三次下降各带动质子跨膜。", "An electron descends from NADH to oxygen. The first three drops drive proton pumping."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const controls = row(f.host);
  const still = reducedMotion();
  let time = 0, target = 0, last = -1;
  const play = playButton(controls, false, on => {
    if (on && time === 4) time = 0;
    target = on ? 4 : time;
  });
  button(controls, tr("走一级", "One step"), () => {
    play.set(true);
    target = Math.floor(time) + 1;
    if (still) advance(target);
  });
  button(controls, tr("↺ 重来", "↺ Restart"), () => { time = 0; play.set(false); f.redraw(); });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  const labels = ["NADH", "I", "III", "IV", "O₂"];
  const xs = [35, 100, 168, 236, 302], ys = [48, 85, 122, 159, 182];
  const route = new Path2D();
  route.moveTo(xs[0], ys[0]);
  for (let j = 1; j <= 4; j++) {
    route.lineTo(xs[j] - 24, ys[j - 1]);
    route.lineTo(xs[j], ys[j]);
  }
  const slope = new Path2D(route);
  slope.lineTo(xs[4], 204);
  slope.lineTo(xs[0], 204);
  slope.closePath();
  const key = [
    { color: C.electron, label: tr("电子", "Electron") },
    { color: C.proton, label: tr("被泵到膜外的质子", "Proton pumped across") },
  ];
  f.drawWith(() => {
    stepDots(ctx, Math.floor(time), 4, 294, 17, C.electron);
    f.text(tr("电子能交出来的能量", "Available energy"), 14, 17, 13, "left");
    ctx.fillStyle = C.water;
    ctx.fill(slope);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.dead;
    ctx.stroke(route);
    const step = Math.min(3, Math.floor(time));
    const t = time - step;
    const run = easeInOut(t / 0.37), drop = easeInOut((t - 0.37) / 0.48);
    const x = xs[step] + run * (xs[step + 1] - 24 - xs[step]) + 24 * drop;
    const y = ys[step] + (ys[step + 1] - ys[step]) * drop;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, x, 210); ctx.clip();
    ctx.strokeStyle = C.electron;
    ctx.stroke(route);
    ctx.restore();
    for (let j = 0; j < 5; j++) {
      f.dot(xs[j], ys[j], 4, j <= time ? C.electron : C.dead);
      f.text(labels[j], xs[j], ys[j] + 17, 13);
      if (j === 0 || j === 4) continue;
      // Each proton stays on the far side so each drop leaves a visible record.
      const px = xs[j] + 12, py = ys[j] - 13;
      const lift = j <= step ? 1 : j === step + 1 ? drop : 0;
      arrow(ctx, px, py, px, py - 40, C.proton);
      const h = py - 40 * lift;
      f.dot(px, h, 8, C.proton);
      f.text("+", px, h - 0.5, 13, "center", C.card);
    }
    f.dot(x, y, 10, C.card);
    f.dot(x, y, 8, C.electron);
    f.text("−", x, y - 0.5, 13, "center", C.card);
    legend(ctx, key, 16, 226, 310);
    const landed = Math.floor(time);
    if (landed === last) return;
    last = landed;
    const message = landed === 0 ? tr("从 NADH 出发，盯住蓝色电子。", "Follow the blue electron from NADH.")
      : landed < 4 ? tr(`电子降了一级，泵 ${labels[landed]} 把质子送到膜外。`, `The electron dropped and pump ${labels[landed]} moved a proton across.`)
      : tr("氧接过电子，和质子一起生成水。", "Oxygen takes electrons and combines with protons to form water.");
    out.textContent = landed ? `${stepText(landed, 4)} · ${message}` : message;
  });
  function advance(next: number) {
    time = Math.min(target, next);
    if (time === target) play.set(false);
    f.redraw();
  }
  animate(f.host, dt => {
    if (time >= target) return;
    advance(time + dt / 1.55);
  });
}
