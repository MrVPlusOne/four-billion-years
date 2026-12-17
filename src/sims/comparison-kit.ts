// The closing comparisons redraw only during the short response to a choice.
import { animate, easeInOut, reducedMotion } from "./lib";

/** Retarget a comparison from its current drawing, even on rapid repeated taps. */
export function transition(host: HTMLElement) {
  let elapsed = 1;
  let paint: (progress: number) => void;
  animate(host, (dt) => {
    if (elapsed >= 1 || document.hidden) return;
    elapsed = Math.min(1, elapsed + dt / 0.36);
    paint(easeInOut(elapsed));
  });
  return (render: typeof paint) => {
    paint = render;
    elapsed = reducedMotion() ? 1 : 0;
    paint(elapsed);
  };
}
