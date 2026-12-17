// The course's finale: the home map's strand lights up bead by bead, from the
// first replicator to today, then every thread between the episodes, and
// last the bead beyond today. It starts when it comes into view.

import { courseMap } from "../content/map";
import { PLAN } from "../content/types";
import { button, row } from "./lib";
import { tr } from "../i18n";

/** Milliseconds between beads, and before the threads and the last bead. */
const STEP = 320;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  host.className = "strand-finale";
  el.prepend(host);
  const all = new Set(PLAN.map((p) => p.number));
  host.innerHTML = courseMap(all, new Set());
  host.querySelector(".cmap-note")?.remove();
  const map = host.querySelector<HTMLElement>(".cmap")!;
  // The beads here are part of a picture, not links.
  map.querySelectorAll<HTMLAnchorElement>("a.cmap-link").forEach((a) => a.replaceWith(...a.childNodes));
  const ctl = row(host);
  let timers: number[] = [];

  const play = () => {
    timers.forEach(clearTimeout);
    timers = [];
    map.querySelectorAll(".lit, .on").forEach((e) => e.classList.remove("lit", "on"));
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    PLAN.forEach((p, i) => later((i + 1) * STEP, () => map.querySelectorAll(`.cmap-st[data-n="${p.number}"]`).forEach((g) => g.classList.add("lit"))));
    const arcs = [...map.querySelectorAll<SVGPathElement>(".cmap-arc")];
    arcs.forEach((a, i) => later((PLAN.length + 2) * STEP + i * 60, () => a.classList.add("on")));
  };
  button(ctl, tr("↺ 再点亮一次", "↺ Light it up again"), play);

  new IntersectionObserver(
    (entries, obs) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      play();
    },
    // On a phone the tall map is longer than the screen, so start once its top is well into view.
    { rootMargin: "0px 0px -35% 0px" },
  ).observe(map);
}
