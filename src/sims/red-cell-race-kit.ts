import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, markRestart, readout, reducedMotion, row, stepText } from "./lib";

interface Stop {
  say: string;
  next?: string;
  seconds?: number;
}

/** A press plays one scene. After the last scene, step through a batch in quarters. */
export function racePlayer(host: HTMLElement, stops: Stop[], draw: (index: number, progress: number) => void,
  batchSeconds: () => number, reset: () => void) {
  const ctl = row(host);
  ctl.style.columnGap = "6px";
  const out = readout(host);
  const canvas = host.querySelector("canvas")!;
  const caption = canvas.getAttribute("aria-label") || "";
  let message = "", description = caption;
  out.setAttribute("aria-live", "polite");
  const still = reducedMotion(), last = stops.length;
  let index = 0, progress = 1, elapsed = 0, single = false;
  const play = stepPlayer(ctl, false, running => {
    if (!running) return;
    single = false;
    if (progress === 1) show(Math.min(last, index + 1));
  });
  const back = button(ctl, tr("上一步", "Back"), () => seek(index - 1));
  const next = button(ctl, "", () => {
    if (index < last) return run(index + 1);
    play.set(false);
    progress = progress === 1 ? 0.25 : (Math.floor(progress * 4) + 1) / 4;
    paint();
  }, "btn-primary");
  const restart = button(ctl, tr("↺ 从头看", "↺ Restart"), () => {
    reset();
    seek(0);
  });
  markRestart(restart, true);
  const extra = row(ctl, "");
  function explain(text: string, alt = caption) {
    if (message !== text) out.textContent = message = text;
    if (description !== alt) canvas.setAttribute("aria-label", description = alt);
  }

  function paint() {
    draw(index, progress);
  }
  function show(i: number, at = still ? 1 : 0) {
    index = i;
    elapsed = 0;
    progress = at;
    const batch = i === last;
    back.style.display = batch ? "none" : "";
    back.disabled = !i;
    restart.style.display = batch ? "" : "none";
    next.textContent = batch ? tr("走一步", "Step") : stops[i].next || tr("下一步", "Next");
    extra.style.display = batch ? "contents" : "none";
    if (!batch) explain(stepText(i + 1, last) + " · " + stops[i].say);
    paint();
    if (progress === 1 && (single || batch)) play.set(false);
  }
  /** A zero-based scene, or stops.length for the batch. Resume from this exact frame. */
  function seek(i: number, at = 1) {
    single = false;
    play.set(false);
    show(i, Math.max(0, Math.min(1, at)));
  }
  function run(i: number) {
    // Start the requested transition without advancing twice via Play's handler.
    progress = 0;
    play.set(true);
    single = true;
    show(i);
  }
  play.animate(host, dt => {
    if (!play.isPlaying()) return;
    if (progress === 1) {
      if (play.read(dt)) show(index + 1);
      return;
    }
    const duration = index === last ? batchSeconds() : stops[index].seconds || 1.35;
    // Sample the analytic trajectory at fixed 1/120-second stops. Discard no
    // fractional time when pausing, resuming or taking one manual step.
    elapsed += dt;
    const steps = Math.floor(elapsed * 120);
    elapsed -= steps / 120;
    progress = Math.min(1, progress + steps / Math.round(duration * 120));
    if (progress > 1 - 1e-9) progress = 1;
    paint();
    if (progress === 1 && (single || index === last)) play.set(false);
  });
  function start() {
    for (const b of host.querySelectorAll("button")) {
      b.style.minHeight = "40px";
      b.style.paddingInline = "7px";
      b.style.minWidth = "40px";
    }
    seek(0);
  }
  return { extra, start, paint, explain, seek, finish: () => seek(last), replay: () => run(last) };
}
