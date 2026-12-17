// The blind-spot demo: close one eye and a dot (or a gap in a line) vanishes.

export function mount(el: HTMLElement): void {
  const box = document.createElement("div");
  box.className = "blindspot";
  el.prepend(box);
  const modes = [
    { key: "dot", label: "消失的圆点" },
    { key: "line", label: "被补上的线" },
  ];
  const svg = (mode: string) => {
    const target =
      mode === "dot"
        ? `<circle cx="520" cy="90" r="16" fill="#c2562b"/>`
        : `<line x1="330" y1="90" x2="502" y2="90" stroke="#2f6db5" stroke-width="8"/><line x1="538" y1="90" x2="660" y2="90" stroke="#2f6db5" stroke-width="8"/>`;
    return `<svg viewBox="0 0 680 180" role="img" aria-label="盲点测试">
      <rect x="0" y="0" width="680" height="180" fill="#fff"/>
      <g stroke="#1f2328" stroke-width="5" stroke-linecap="round"><line x1="50" y1="90" x2="86" y2="90"/><line x1="68" y1="72" x2="68" y2="108"/></g>
      ${target}</svg>`;
  };
  const stageDiv = document.createElement("div");
  stageDiv.className = "blindspot-stage";
  const bar = document.createElement("div");
  bar.className = "controls";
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
    stageDiv.innerHTML = svg(k);
    modes.forEach((m, i) => btns[i].classList.toggle("on", m.key === k));
  };
  box.append(stageDiv, bar);
  set("dot");
}
