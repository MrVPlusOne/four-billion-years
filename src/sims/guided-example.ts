import { tr } from "../i18n";
import { button, readout, row, stepText, markRestart } from "./lib";

/** Walk through one example before revealing the experiment. A null step opens its controls. */
export function guidedExample(host: HTMLElement, steps: string[], experiment: string, show: (step: number | null) => void) {
  const controls = row(host);
  let index = 0;
  const back = button(controls, tr("上一步", "Back"), () => go(index - 1));
  const next = button(controls, "", () => go(index === steps.length ? 0 : index + 1), "btn-primary");
  next.dataset.action = "advance";
  const extra = document.createElement("div");
  controls.appendChild(extra);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function go(i: number) {
    index = i;
    back.disabled = i === 0;
    const guided = i < steps.length;
    back.style.display = guided ? "" : "none";
    extra.style.display = guided ? "none" : "contents";
    next.textContent = i === steps.length ? tr("↺ 重来", "↺ Restart")
      : i === steps.length - 1 ? experiment : tr("下一步", "Next");
    markRestart(next, i === steps.length);
    if (guided) out.textContent = stepText(i + 1, steps.length) + " · " + steps[i];
    show(guided ? i : null);
  }

  return { extra, out, start: () => go(0), go };
}
