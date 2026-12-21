import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, easeInOut, markRestart, reducedMotion, row, stepText, type Stage } from "./lib";

/** Keep both rows reachable on a small screen, including with a mouse. */
export function fitControls(host: HTMLElement) {
  for (const b of host.querySelectorAll<HTMLButtonElement>(".controls button")) {
    b.style.minHeight = "40px";
    b.style.minWidth = "40px";
    b.style.paddingLeft = b.style.paddingRight = "8px";
  }
}

/** One worked example before each experiment. A manual step finishes its
 * movement and holds. Pausing playback freezes even a half-finished division. */
export function walkthrough(
  s: Stage, host: HTMLElement, out: HTMLElement, steps: string[],
  paint: (step: number, t: number) => void, action: string, finish: () => void,
) {
  const controls = row(host);
  controls.style.columnGap = "6px";
  const last = steps.length - 1;
  let step = 0, progress = 1;
  let active = false, stepping = false;
  const play = stepPlayer(controls, false, running => {
    stepping = false;
    if (running && progress === 1) show(step === last ? 0 : step + 1);
  });
  const next = button(controls, "", () => {
    play.set(false);
    stepping = true;
    show(step === last ? 0 : step + 1);
  }, "btn-primary");
  const go = button(controls, action, () => {
    play.set(false);
    active = false;
    controls.style.display = "none";
    out.removeAttribute("aria-live");
    finish();
  });

  function show(i: number) {
    step = i;
    progress = step === 0 || reducedMotion() ? 1 : 0;
    next.textContent = step === last ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next");
    markRestart(next, step === last);
    go.classList.toggle("btn-primary", step === last);
    out.textContent = stepText(step + 1, steps.length) + " · " + steps[step];
    s.canvas.setAttribute("aria-label", steps[step]);
    paint(step, progress);
    if (progress === 1 && step === last) play.set(false);
  }

  play.animate(s.canvas, dt => {
    if (!active || (!stepping && !play.isPlaying())) return;
    if (progress < 1) {
      progress = Math.min(1, progress + dt / 0.78);
      paint(step, easeInOut(progress));
      if (progress === 1 && step === last) play.set(false);
      return;
    }
    stepping = false;
    if (play.isPlaying() && play.read(dt)) show(step + 1);
  }, () => active && stepping && progress < 1);

  return {
    controls,
    pause: () => play.set(false),
    start() {
      active = true;
      controls.style.display = "";
      out.setAttribute("aria-live", "polite");
      show(0);
    },
    redraw() {
      if (active) paint(step, easeInOut(progress));
      return active;
    },
  };
}
