// The last page reprises the home map. The reader can stop on any bead.
// The threads come together at the present, then reach beyond it.
import { stepPlayer } from "./step-player";
import { courseMap } from "../content/map";
import { PLAN } from "../content/types";
import { lang, tr } from "../i18n";
import { button, guide, readout, reducedMotion, row } from "./lib";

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
  let connected = -1;
  const play = stepPlayer(ctl, true, (running) => {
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
    // At the present, let earlier connections return in reading order.
    // The same clock as the beads keeps this sweep pausable, even halfway through.
    const through = n === PLAN.length ? n : n < last ? 0
      : Math.min(last, 2 + Math.floor((time - (last - 1) * step) / 0.15));
    if (through !== connected) {
      connected = through;
      arcs.forEach((arc) => arc.classList.toggle("on", Number(arc.dataset.b) <= through));
    }
    if (n === current) return;
    current = n;
    const p = PLAN[n - 1];
    beads.forEach((pair, i) => pair.forEach((g) => {
      g.classList.toggle("lit", i < n);
      g.classList.toggle("current", i === n - 1);
    }));
    joins.forEach((g) => g.classList.toggle("lit", Number(g.dataset.join) <= n));
    map.classList.toggle("reached", n === PLAN.length);
    out.textContent = n === PLAN.length ? tr("再往前一步。", "One step further.")
      : n === last ? tr("今天，读着这行字的你。", "Today, you, reading this.")
      : `${n} · ${p.title[lang()]}`;
  }
  draw();
  guide(el, (_, tick, previous) => {
    if (previous < 0) play.set(false);
    time = Math.min(end, tick / 100);
    draw();
  });
  play.animate(map, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(end, time + dt);
    draw();
    if (time === end) play.set(false);
  });
}
