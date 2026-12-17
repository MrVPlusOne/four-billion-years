// The graft and webbing experiments share a timeline. Holding the same point
// when switching conditions makes the control a direct visual comparison.
import { animate, button, playButton, reducedMotion, row, segmented } from "./lib";
import { tr } from "../i18n";

export function sequence(host: HTMLElement, choices: [string, string], stops: number[], draw: (time: number, control: boolean) => void) {
  const ctl = row(host);
  const still = reducedMotion();
  let time = 0;
  let control = false;
  const play = playButton(ctl, false, (running) => {
    if (running && time >= 1) time = 0;
  });
  button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    time = stops.find((t) => t > time + 0.001) ?? 0;
    draw(time, control);
  });
  button(ctl, tr("↺ 重来", "↺ Reset"), () => {
    play.set(false);
    time = 0;
    draw(time, control);
  });
  segmented(ctl, "", [{ label: choices[0], value: false }, { label: choices[1], value: true }], false, (v) => {
    control = v;
    draw(time, control);
  });
  let last = -1;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(1, time + dt / 10);
    let frame = time;
    if (still) {
      frame = 0;
      for (const t of stops) if (time >= t) frame = t;
    }
    if (frame !== last) draw(frame, control);
    last = frame;
    if (time === 1) play.set(false);
  });
}
