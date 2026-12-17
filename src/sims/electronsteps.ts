import { tr } from "../i18n";
import { animate, playButton, readout, row } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 205, tr("电子沿呼吸链下降。三个落差各带动质子跨膜。", "An electron descends through the chain. Three drops drive proton pumping."));
  const play = playButton(row(f.host));
  const out = readout(f.host);
  const labels = [tr("食物的电子", "From food"), "I", "III", "IV", "O₂"];
  const xs = [45, 102, 171, 240, 309];
  const ys = [43, 74, 105, 136, 155];
  let time = 0;
  let last = -1;
  f.drawWith(() => {
    f.text(tr("电子能交出来的能量", "Energy available from the electron"), 10, 13, 12, "left");
    for (let i = 0; i < 4; i++) {
      f.line([[xs[i], ys[i]], [xs[i + 1] - 14, ys[i]], [xs[i + 1], ys[i + 1]]], f.pale, 4);
    }
    const turn = Math.floor(time);
    const phase = time - turn;
    const i = Math.min(turn, 3);
    const x = xs[i] + Math.min(phase / 0.68, 1) * (xs[i + 1] - 14 - xs[i]) + 14 * Math.max(0, (phase - 0.68) / 0.32);
    const y = ys[i] + Math.max(0, (phase - 0.68) / 0.32) * (ys[i + 1] - ys[i]);
    f.dot(x, y, 7, f.blue);
    labels.forEach((v, j) => f.text(v, xs[j], ys[j] + 17, 12));
    for (let j = 1; j <= 3; j++) {
      const px = xs[j];
      f.line([[px, ys[j] - 32], [px, ys[j] - 9]], f.accent, 1.5);
      f.line([[px - 3, ys[j] - 28], [px, ys[j] - 33], [px + 3, ys[j] - 28]], f.accent, 1.5);
      const lift = i === j - 1 ? Math.max(0, (phase - 0.68) / 0.32) : 0;
      f.dot(px + 11, ys[j] - 10 - 25 * lift, 3.8, f.accent);
    }
    f.dot(18, 192, 4, f.blue); f.text(tr("电子", "electron"), 28, 192, 12, "left");
    f.dot(130, 192, 4, f.accent); f.text(tr("越过膜的质子", "proton pumped across"), 140, 192, 12, "left");
    if (last !== i) {
      out.textContent = i < 3 ? tr(`接下来是泵 ${labels[i + 1]}。盯住橙点，看电子的一次下降怎样带动它上升。`, `Next pump: ${labels[i + 1]}. Watch the orange proton rise as the electron drops.`)
        : tr("末端把电子交给氧，氧和质子结合生成水。", "At the end, oxygen takes electrons and combines with protons to form water.");
      last = i;
    }
  });
  animate(f.host, (dt) => { if (play.isPlaying()) { time = (time + dt * 0.65) % 4; f.redraw(); } });
}
