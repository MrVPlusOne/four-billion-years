// The last page reprises the home map. The reader can stop on any bead.
// The threads come together at the present, then reach beyond it.
import { courseMap } from "../content/map";
import { PLAN } from "../content/types";
import { lang, tr } from "../i18n";
import { animate, button, playButton, readout, reducedMotion, row } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  host.className = "strand-finale";
  el.prepend(host);
  host.innerHTML = courseMap(new Set(PLAN.map((p) => p.number)), new Set(), true);
  const map = host.querySelector<HTMLElement>(".cmap")!;
  const beads = PLAN.map((p) => map.querySelectorAll(`[data-n="${p.number}"]`));
  const joins = map.querySelectorAll<SVGGElement>(".cmap-coil");
  const arcs = map.querySelectorAll<SVGPathElement>(".cmap-arc");
  const ctl = row(host);
  const last = PLAN.length - 1;
  const step = 0.44;
  const end = last * step + 2.2;
  let time = reducedMotion() ? end : 0;
  let current = -1;
  const play = playButton(ctl, true, (running) => {
    if (running && time === end) time = 0;
  });
  button(ctl, tr("↺ 再点亮一次", "↺ Light it up again"), () => {
    time = 0;
    play.set(true);
    draw();
  });
  const out = readout(host);

  function draw() {
    const n = time >= end ? PLAN.length : Math.min(last, 1 + Math.floor(time / step));
    if (n === current) return;
    current = n;
    const p = PLAN[n - 1];
    beads.forEach((pair, i) => pair.forEach((g) => g.classList.toggle("lit", i < n)));
    joins.forEach((g) => g.classList.toggle("lit", Number(g.dataset.join) <= n));
    map.classList.toggle("reached", n === PLAN.length);
    arcs.forEach((arc) => arc.classList.toggle("on", n === PLAN.length || (n === last && Number(arc.dataset.b) <= last)));
    out.textContent = n === PLAN.length ? tr("再往前一步。", "One step further.")
      : n === last ? tr("今天，读着这行字的你。", "Today, you, reading this.")
      : `${n} · ${p.title[lang()]}`;
  }
  draw();
  animate(map, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(end, time + dt);
    draw();
    if (time === end) play.set(false);
  });
}
