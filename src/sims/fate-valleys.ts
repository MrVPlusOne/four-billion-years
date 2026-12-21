import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { landscape } from "./fate-valleys-art";
import { DEMO, EARLY, END, LAST, PUSH, SPACING, trace } from "./fate-valleys-model";
import { betAnswered, button, guide, markRestart, readout, reducedMotion, row, slider, stage, stepText } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const s = stage(host, 0.78, 480, repaint, 1.31);
  s.canvas.setAttribute("aria-label", tr(
    "同一个细胞的两次推演都从左沟出发。下图的虚线跟着虚圈，实线跟着实心球，圆点标出各自受推的时刻。",
    "Two runs of the same cell start on the left. The dashed line tracks the ring, the solid line the ball. Circles mark the pushes.",
  ));
  const answered = betAnswered("after-pulse", repaint);
  let draw = landscape(s, answered());
  const control = trace(EARLY), trial = trace(DEMO);
  const still = reducedMotion();
  const stops = [0, 110, 510, 598, 770, END];
  const speed = [0, 115, 192, 91, 119, 285];
  const notes = [
    tr("同一个细胞的故事演两遍，虚圈和实心球都从左沟底出发。", "The ring and the ball show two runs of the same cell, both starting in the left valley."),
    tr("先把虚圈往右推，手一松，它就往回滑。", "Push the ring to the right and watch it slip back as you let go."),
    tr("山脊降下去，两条沟合成一条，两个球都滑向中间。", "The ridge sinks, leaving a single valley that draws both balls to the middle."),
    tr("趁山脊还没升起来，给实心球同样的一推。", "Give the ball the very same push while the ridge is down."),
    tr("盯住两球之间的空隙，山脊又从这里冒出来了。", "Watch the gap between them as the ridge rises again."),
    tr("虚圈滑回左沟，实心球却滑进了右沟。", "The ring slides back to the left, but the ball rolls to the right."),
  ];
  let step = 0, now = 0, cue = DEMO;
  let free = false, single = false, preview = false;

  const ctl = row(host);
  const play = stepPlayer(ctl, false, running => {
    if (!running) return;
    preview = false;
    if (now === END) now = step = 0;
    if (free && still) now = cue + PUSH / 2;
    if (!free && now === stops[step]) advance();
    else update();
  });
  const back = button(ctl, "", () => {
    if (free) {
      range.set(1 + DEMO / SPACING);
      free = false;
      preview = false;
      step = 0;
    } else step--;
    rest();
  });
  const next = button(ctl, "", () => {
    if (now !== stops[step]) return rest();
    if (now === END) {
      free = true;
      update();
      timing.focus();
      return;
    }
    play.set(true);
    single = true;
    if (still) rest();
  }, "btn-primary");
  next.dataset.action = "advance";
  const strip = row(host, "controls experiment-controls");
  const earlier = button(strip, tr("早一格", "Earlier"), () => shift(-1));
  earlier.dataset.action = "earlier";
  const range = slider(strip, {
    label: "", min: 1, max: 1 + LAST / SPACING, step: 1, value: 1 + DEMO / SPACING,
    fmt: String, onInput: v => {
      if (play.isPlaying()) play.set(false);
      cue = (v - 1) * SPACING;
      trace(cue, trial);
      now = cue + PUSH / 2;
      preview = true;
      earlier.disabled = cue === 0;
      later.disabled = cue === LAST;
      const text = challenge();
      if (out.textContent !== text) out.textContent = text;
    },
  });
  const timing = range.input;
  timing.setAttribute("aria-label", tr("推实心球的时刻", "When to push the ball"));
  timing.addEventListener("change", replay);
  const later = button(strip, tr("晚一格", "Later"), () => shift(1));

  for (const b of host.querySelectorAll("button")) b.style.minHeight = "40px";
  ctl.style.gap = strip.style.gap = "8px";
  timing.style.cssText = "flex:1;min-width:0;width:0;height:40px";
  timing.parentElement!.style.cssText = "flex:1;min-width:0";
  timing.nextElementSibling!.setAttribute("style", "min-width:2ch");
  update();
  // Setting zero follows the worked example. Positive settings are the
  // actual slider detents, including the preview seen while dragging.
  guide(el, (setting, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      free = setting > 0;
      range.set(free ? setting : 1 + DEMO / SPACING);
      preview = single = false;
    }
    now = tick;
    step = stops.findIndex(stop => stop >= now);
    update();
  });

  function render() {
    draw(Math.floor(now), control, trial, cue, free);
  }
  function repaint() {
    draw = landscape(s, answered());
    render();
  }
  function update() {
    back.disabled = !free && step === 0;
    back.textContent = free ? tr("↺ 从头看", "↺ Start over") : tr("上一步", "Back");
    markRestart(back, free);
    next.style.display = free ? "none" : "";
    next.textContent = now === END ? tr("自己试", "Try it") : tr("下一步", "Next");
    strip.style.display = free ? "flex" : "none";
    earlier.disabled = cue === 0;
    later.disabled = cue === LAST;
    out.textContent = free ? challenge() : stepText(step + 1, stops.length) + " · " + notes[step];
    render();
  }
  function advance() {
    single = false;
    step++;
    if (still) now = stops[step];
    update();
  }
  function rest() {
    play.set(false);
    now = stops[step];
    update();
  }
  function shift(by: number) {
    range.set(Number(timing.value) + by);
    replay();
  }
  function replay() {
    preview = false;
    now = still ? END : 0;
    if (still) update();
    else play.set(true);
  }
  function challenge() {
    if (now !== END) return tr("虚圈照旧早推，只改推实心球的时刻。", "The ring gets its usual early push. Only the ball’s timing changes.");
    if (trial[END] < 0) return tr("实心球回了左沟，换个时刻再推一次吧。", "The ball ended up on the left. Try a different time.");
    if (cue < LAST && trace(cue + SPACING)[END] < 0) {
      return tr("刚好赶上！再晚一格，实心球就回左沟了。", "Just in time! One tick later and the ball goes back to the left.");
    }
    return tr("实心球进了右沟，最晚推到第几格还来得及？", "The ball made it across. What’s the latest push that still works?");
  }

  play.animate(host, dt => {
    // Several input events can arrive in one frame. Paint only the latest timing.
    if (preview) {
      preview = false;
      return render();
    }
    if (!play.isPlaying()) return;
    if (free && still) {
      if (!play.read(dt)) return;
      now = END;
      update();
      return play.set(false);
    }
    const target = free ? END : stops[step];
    if (now < target) {
      // Slow down at each push and when the ridge comes up between the markers.
      now = Math.min(target, now + dt * (free ? 410 : speed[step]));
      if (now < target) return render();
      update();
    }
    if (single || now === END) return play.set(false);
    if (play.read(dt)) advance();
  });
}
