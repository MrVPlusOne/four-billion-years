import { tr } from "../i18n";
import { animate, playButton, reducedMotion, row } from "./lib";

/**
 * A narrated sequence has two clocks. The model advances during motion only.
 * At a teaching stop, read() counts down on the same visible frames as the
 * model, so changing speed, pausing or leaving the page affects both equally.
 */
export function stepPlayer(controls: HTMLElement, start = false, onChange?: (playing: boolean) => void) {
  let remaining = 0, duration = 0, modelSpeed = 0;
  const play = playButton(controls, start, running => {
    // Resuming a reading stop mustn't trigger a figure's “advance from rest”.
    if (!remaining) onChange?.(running);
  });
  const clock = playback(controls.closest<HTMLElement>(".controls") ?? controls);

  return {
    isPlaying: play.isPlaying,
    set(running: boolean) {
      // A step, reset or new experiment replaces the old stop.
      remaining = 0;
      play.set(running);
    },
    /** Simulated milliseconds per second at 1×, for figures with a physical clock. */
    modelSpeed(ms: number) { modelSpeed = ms; },
    /** Call while resting on the narrated frame. True once, when it is time to move on. */
    read(dt: number, seconds = 3.6) {
      if (!remaining) remaining = duration = seconds;
      remaining = Math.max(0, remaining - dt);
      return remaining === 0;
    },
    /** A single step can move even with continuous play off. */
    animate(el: HTMLElement, frame: (dt: number) => void, stepping?: () => boolean) {
      animate(el, dt => {
        if (play.isPlaying() || !remaining) frame(dt * clock.rate);
        clock.display(play.isPlaying() || (!remaining && !!stepping?.()), remaining, duration, modelSpeed);
      });
    },
  };
}

/** One press plays one motion. The picture then stays still until another press. */
export function animateStep(controls: HTMLElement, moving: () => boolean, frame: (dt: number) => void) {
  const clock = playback(controls, true);
  animate(controls.parentElement!, dt => {
    if (moving()) frame(dt * clock.rate);
    clock.display(moving());
  });
}

function playback(controls: HTMLElement, single = false) {
  let rate = 0.75;
  const bar = row(controls, "step-playback");
  const state = document.createElement("strong");
  state.setAttribute("role", "status");
  const detail = document.createElement("span");
  const speed = document.createElement("select");
  speed.setAttribute("aria-label", tr("播放速度", "Playback speed"));
  for (const value of [0.5, 0.75, 1]) speed.add(new Option(value + "×", String(value)));
  speed.value = String(rate);
  speed.onchange = () => { rate = Number(speed.value); };
  const track = row(bar, "reading-time");
  bar.append(state, detail, speed);
  const still = reducedMotion();

  function display(moving: boolean, remaining = 0, duration = 0, modelSpeed = 0) {
    const reading = moving && remaining > 0;
    const name = !moving ? (single ? tr("已定格", "Still") : tr("已暂停", "Paused"))
      : reading ? tr("读图时间", "Reading pause") : tr("播放中", "Playing");
    let text = "";
    if (reading) {
      const seconds = Math.ceil(remaining / rate);
      text = tr(`${seconds} 秒后继续`, `Next in ${seconds}s`);
      if (!still) track.style.transform = `scaleX(${remaining / duration})`;
    } else if (moving && modelSpeed) {
      const ms = +(modelSpeed * rate).toFixed(2);
      text = tr(`每秒推进 ${ms} 毫秒`, `${ms} ms per second`);
    }
    if (state.textContent !== name) {
      state.textContent = name;
      bar.dataset.state = !moving ? "paused" : reading ? "reading" : "playing";
    }
    if (detail.textContent !== text) detail.textContent = text;
  }
  display(false);

  return { get rate() { return rate; }, display };
}
