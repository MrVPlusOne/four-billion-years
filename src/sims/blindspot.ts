// The blind-spot demo: close one eye and a dot (or a gap in a line) vanishes.
// The blind spot sits about 15° from where you look, so the dot works best
// when it is far from the cross: on narrow screens (phones) both move to the
// edges of a full-width figure.

import { C, mix, row, segmented } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const box = document.createElement("div");
  box.className = "blindspot";
  el.prepend(box);
  const modes = [
    { value: "dot", label: tr("消失的圆点", "The vanishing dot") },
    { value: "line", label: tr("被补上的线", "The filled-in line") },
  ];
  const svg = (mode: string, narrow: boolean) => {
    const cross = narrow ? 34 : 68;
    const dot = narrow ? 610 : 520;
    const target =
      mode === "dot"
        ? `<circle cx="${dot}" cy="90" r="${narrow ? 21 : 15}" fill="${C.selfish}" stroke="${mix(C.selfish, C.ink, 0.58)}" stroke-width="2"/>`
        : `<line x1="${dot - 220}" y1="90" x2="${dot - 18}" y2="90" stroke="${C.membrane}" stroke-width="${narrow ? 12 : 8}"/><line x1="${dot + 18}" y1="90" x2="${Math.min(676, dot + 140)}" y2="90" stroke="${C.membrane}" stroke-width="${narrow ? 12 : 8}"/>`;
    const arm = narrow ? 26 : 18;
    return `<svg viewBox="0 0 680 180" role="img" aria-label="${mode === "dot" ? tr("左边是黑十字，右边是红点。", "Black cross on the left, red dot on the right.") : tr("右边的蓝线中间有个缺口。", "A gap in the blue line replaces the dot.")}">
      <rect x="0" y="0" width="680" height="180" fill="${C.card}"/>
      <g stroke="${C.ink}" stroke-width="${narrow ? 7 : 5}" stroke-linecap="round"><line x1="${cross - arm}" y1="90" x2="${cross + arm}" y2="90"/><line x1="${cross}" y1="${90 - arm}" x2="${cross}" y2="${90 + arm}"/></g>
      ${target}</svg>`;
  };
  const stageDiv = document.createElement("div");
  stageDiv.className = "blindspot-stage";
  box.append(stageDiv);
  let mode = "dot";
  let narrow = box.clientWidth < 600;
  const control = segmented(row(box), "", modes, mode, (value) => {
    mode = value;
    draw();
  });
  function draw() {
    stageDiv.innerHTML = svg(mode, narrow);
    control.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(modes[i].value === mode)));
  }
  new ResizeObserver(() => {
    const n = box.clientWidth < 600;
    if (n === narrow) return;
    narrow = n;
    draw();
  }).observe(box);
  draw();
}
