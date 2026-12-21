// Keep a single, repeatable example separate from the live population or
// field that follows it. The reader can return to the example without adding a second model.
import { animateStep } from "./step-player";
import { tr } from "../i18n";
import { button, C, readout, reducedMotion, row, stepText, markRestart } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function example(el: HTMLElement, height: number, notes: string[],
  paint: (ctx: CanvasRenderingContext2D, time: number) => void,
  explore?: { label: string; mount: (parent: HTMLElement) => HTMLElement }) {
  const { ctx, host, drawWith, redraw } = molecularFigure(el, height, el.querySelector("figcaption")!.textContent!);
  ctx.canvas.style.background = C.paper;
  const controls = row(host);
  const still = reducedMotion();
  const last = notes.length - 1;
  let time = 0, step = 0;
  let live: HTMLElement | undefined;
  const back = button(controls, tr("上一步", "Back"), () => show(step - 1));
  const next = button(controls, "", () => {
    if (step < last) return show(step + 1);
    if (!explore) return show(0);
    openExperiment()?.querySelector("button")?.focus({ preventScroll: true });
  }, "btn-primary");
  next.dataset.action = "advance";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function openExperiment() {
    if (!explore) return;
    host.style.display = "none";
    if (!live) {
      live = explore.mount(el);
      button(row(live), tr("再看例子", "Review example"), () => {
        show(0);
        next.focus({ preventScroll: true });
      });
    }
    live.style.display = "";
    return live;
  }
  function show(i: number, at = !still && i > step ? step : i) {
    if (live && host.style.display === "none") {
      live.style.display = "none";
      host.style.display = "";
    }
    time = at;
    if (i === step && out.textContent) return redraw();
    step = i;
    back.disabled = !i;
    next.textContent = i < last ? tr("下一步", "Next step") : explore?.label ?? tr("再看一次", "Replay");
    markRestart(next, i === last && !explore);
    out.textContent = stepText(i + 1, notes.length) + " · " + notes[i];
    redraw();
  }
  drawWith(() => paint(ctx, time));
  show(0);
  animateStep(controls, () => time !== step, dt => {
    time = Math.min(step, time + dt / 1.15);
    redraw();
  });
  // Seeking must never move keyboard focus away from the lecture player.
  function seek(position: number | null) {
    if (position === null) openExperiment();
    else show(Math.ceil(position), position);
  }
  return { seek };
}
