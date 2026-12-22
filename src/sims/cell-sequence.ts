// A tap plays one transition. Continuous play leaves time to read each stop.
// Switching conditions keeps the same instant in both versions of the story,
// unless `restartOnSwitch` is set: then the other version starts from its first
// step, for stories whose steps don't line up one to one. `seconds` gives a
// step with several things to follow more time than the usual transition.
import { stepPlayer } from "./step-player";
import { button, reducedMotion, row, segmented, markRestart } from "./lib";
import { tr } from "../i18n";

export function cellSequence(
  host: HTMLElement, choices: [string, string], count: number,
  draw: (position: number, alternative: boolean) => void,
  restartOnSwitch = false,
  seconds = (_step: number) => 1.45,
) {
  const ctl = row(host);
  const still = reducedMotion();
  let position = 0, goal = 0;
  let stepping = false, alternative = false;
  const play = stepPlayer(ctl, false, (running) => {
    stepping = false;
    if (!running) return;
    // From the end, start over and rest on the first stop; from any other resting stop
    // move on at once, since the pause to read comes after each step.
    if (position === count - 1) reset();
    else if (position === goal) advance();
  });
  const next = button(ctl, tr("下一步", "Next step"), () => {
    play.set(false);
    if (goal === count - 1) return reset();
    stepping = true;
    advance();
  });
  next.dataset.action = "advance";
  button(ctl, tr("↺ 重来", "↺ Reset"), () => {
    play.set(false);
    reset();
  });
  const modes = segmented(ctl, "", choices.map((label, i) => ({ label, value: i === 1 })), false, (value) => {
    alternative = value;
    if (restartOnSwitch) {
      play.set(false);
      return reset();
    }
    draw(position, alternative);
  });
  function updateNext() {
    const last = goal === count - 1;
    next.textContent = last ? tr("回到开头", "Start over") : tr("下一步", "Next step");
    markRestart(next, last);
  }
  function reset() {
    position = goal = 0;
    updateNext();
    draw(position, alternative);
  }
  function advance() {
    position = goal;
    goal++;
    updateNext();
    if (still) {
      position = goal;
      draw(position, alternative);
      if (goal === count - 1) play.set(false);
    }
  }
  play.animate(host, (dt) => {
    if (position < goal && (stepping || play.isPlaying())) {
      position = Math.min(goal, position + dt / seconds(goal));
      draw(position, alternative);
      if (position === count - 1) play.set(false);
      return;
    }
    if (!play.isPlaying()) return;
    if (play.read(dt)) advance();
  }, () => stepping && position < goal);

  // A reader taking over in mid-motion can play the rest of this step.
  function seek(at: number, other: boolean) {
    play.set(false);
    if (other !== alternative) modes.set(other);
    position = at;
    if (goal !== Math.ceil(at)) {
      goal = Math.ceil(at);
      updateNext();
    }
    draw(position, alternative);
  }
  return { seek };
}
