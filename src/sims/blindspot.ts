// The blind-spot demo: close one eye and a dot (or a gap in a line) vanishes.
// The blind spot sits about 15° from where you look, so the dot works best
// when it is far from the cross: on narrow screens (phones) both move to the
// edges of a full-width figure.

import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const box = document.createElement("div");
  box.className = "blindspot";
  el.prepend(box);
  const modes = [
    { key: "dot", label: tr("消失的圆点", "The vanishing dot") },
    { key: "line", label: tr("被补上的线", "The filled-in line") },
  ];
  const svg = (mode: string, narrow: boolean) => {
    const cross = narrow ? 34 : 68;
    const dot = narrow ? 610 : 520;
    const target =
      mode === "dot"
        ? `<circle cx="${dot}" cy="90" r="${narrow ? 22 : 16}" fill="#c2562b"/>`
        : `<line x1="${dot - 220}" y1="90" x2="${dot - 18}" y2="90" stroke="#2f6db5" stroke-width="${narrow ? 12 : 8}"/><line x1="${dot + 18}" y1="90" x2="${Math.min(676, dot + 140)}" y2="90" stroke="#2f6db5" stroke-width="${narrow ? 12 : 8}"/>`;
    const arm = narrow ? 26 : 18;
    return `<svg viewBox="0 0 680 180" role="img" aria-label="${tr("盲点测试", "Blind spot test")}">
      <rect x="0" y="0" width="680" height="180" fill="#fff"/>
      <g stroke="#1f2328" stroke-width="${narrow ? 7 : 5}" stroke-linecap="round"><line x1="${cross - arm}" y1="90" x2="${cross + arm}" y2="90"/><line x1="${cross}" y1="${90 - arm}" x2="${cross}" y2="${90 + arm}"/></g>
      ${target}</svg>`;
  };
  const stageDiv = document.createElement("div");
  stageDiv.className = "blindspot-stage";
  const bar = document.createElement("div");
  bar.className = "controls";
  let mode = "dot";
  let narrow = false;
  const btns = modes.map((m) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = m.label;
    b.addEventListener("click", () => set(m.key));
    bar.appendChild(b);
    return b;
  });
  const set = (k: string) => {
    mode = k;
    stageDiv.innerHTML = svg(mode, narrow);
    modes.forEach((m, i) => btns[i].classList.toggle("on", m.key === k));
  };
  box.append(stageDiv, bar);
  new ResizeObserver(() => {
    const n = box.clientWidth < 600;
    if (n !== narrow) {
      narrow = n;
      set(mode);
    }
  }).observe(box);
  set("dot");
}
