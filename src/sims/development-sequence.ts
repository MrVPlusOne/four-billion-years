// The graft and webbing experiments share a timeline. Holding the same point
// when switching conditions makes the control a direct visual comparison.
import { stepPlayer } from "./step-player";
import { button, reducedMotion, row, segmented } from "./lib";
import { tr } from "../i18n";

export function sequence(host: HTMLElement, choices: [string, string], stops: number[], draw: (time: number, control: boolean) => void) {
  const ctl = row(host);
  const still = reducedMotion();
  let time = 0;
  let control = false;
  const play = stepPlayer(ctl, false, (running) => {
    if (running && time >= 1) time = 0;
  });
  const next = button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    time = stops.find((t) => t > time + 0.001) ?? 0;
    draw(time, control);
  });
  next.dataset.action = "advance";
  button(ctl, tr("↺ 重来", "↺ Reset"), () => {
    play.set(false);
    time = 0;
    draw(time, control);
  });
  const condition = segmented(ctl, "", [{ label: choices[0], value: false }, { label: choices[1], value: true }], false, (v) => {
    control = v;
    draw(time, control);
  });
  play.animate(host, (dt) => {
    if (!play.isPlaying()) return;
    if (still && !play.read(dt)) return;
    time = still ? stops.find(t => t > time) ?? 1 : Math.min(1, time + dt / 10);
    draw(time, control);
    if (time === 1) play.set(false);
  });

  // Within each step the clock follows the actual magnified cell.
  return (tick: number, other: boolean) => {
    play.set(false);
    const i = Math.ceil(tick / 100);
    const start = stops[i - 2] ?? 0;
    time = i ? start + (stops[i - 1] - start) * (1 + tick / 100 - i) : 0;
    if (control !== other) condition.set(other);
    else draw(time, control);
  };
}
