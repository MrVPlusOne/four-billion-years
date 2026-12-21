import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { betAnswered, guide as teach, button, C, markRestart, readout, reducedMotion, row, slider, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { height, respirationArt } from "./respiration-art";
import { dt, Respiration } from "./respiration-model";

/** Follow an ideal membrane, then try to restore oxygen use with the turbine locked. */
export function mount(el: HTMLElement) {
  const f = molecularFigure(el, height, tr("质子回流、耗氧和 ATP 产量", "Proton return, oxygen use and ATP output"));
  const { host, ctx } = f;
  ctx.canvas.style.background = C.paper;
  const art = respirationArt(f);
  const allowStop = betAnswered("darkatp", refresh);
  const showHeat = betAnswered("brownheater", refresh);
  const still = reducedMotion();
  let m = new Respiration(false);
  let step = 0, free = false, automatic = false, paused = false;
  let remaining = 0, elapsed = 0, hold = 0;

  const ctl = row(host), ideal = row(host), experiment = row(host);
  const play = stepPlayer(ctl, false, on => {
    automatic = on;
    paused = !on;
    if (on && free) remaining = Infinity;
    else if (on && !remaining) advance();
    else if (remaining) {
      next.textContent = nextLabel();
      narrate();
    }
  });
  const next = button(ctl, "", () => {
    const fineStep = free || (paused && remaining > 0);
    play.set(false);
    if (!fineStep) return advance();
    const ticks = free ? 15 : Math.min(15, remaining);
    run(ticks);
    if (!free) remaining -= ticks;
    if (!free && !remaining) finish();
    else refresh();
  }, "btn-primary");
  const reset = button(ctl, tr("重来", "Reset"), () => start(m.challenge));
  markRestart(reset, true);
  const other = button(ctl, "", () => start(!m.challenge));
  const intact = button(ideal, tr("正常", "Intact"), () => compare("intact"));
  const open = button(ideal, tr("打开质子旁路", "Open bypass"), () => compare("open"));
  const block = button(ideal, "", () => compare("block"));
  const pump = button(experiment, "", () => {
    if (!allowStop()) return;
    m.pumping = !m.pumping;
    change(m.pumping ? tr("开泵", "Start") : tr("停泵", "Stop"));
  });
  const rotor = button(experiment, "", () => {
    m.locked = !m.locked;
    change(m.locked ? tr("锁住", "Lock") : tr("解锁", "Free"));
  });
  const valve = slider(experiment, {
    label: tr("旁路", "Bypass"), min: 0, max: 18, value: 0, step: 1, fmt: String,
    onInput: value => {
      m.bypass = value / 10;
      if (!free || el.dataset.lectureStep) return;
      if (still) f.redraw();
      else change(tr("调节", "Tune"), true);
    },
  });
  // In reduced motion a drag is one change, not a series of five-second jumps.
  if (still) valve.input.addEventListener("change", () => change(tr("调节", "Tune")));
  const track = valve.input.parentElement!;
  track.style.cssText = "flex:1; min-width:120px; gap:4px";
  valve.input.style.cssText = "flex:1; width:60px; min-width:48px; height:40px; margin:0";
  valve.input.setAttribute("aria-label", tr("旁路开度", "Bypass opening"));
  track.lastElementChild!.setAttribute("style", "min-width:18px; text-align:right");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  out.style.lineHeight = "24px";
  if (!CSS.supports("selector(:has(*))")) host.prepend(out);
  const note = document.createElement("div");
  note.className = "experiment-note";
  ideal.classList.add("experiment-controls");
  experiment.classList.add("experiment-controls");
  other.dataset.action = "challenge";
  pump.dataset.action = "pump";
  rotor.dataset.action = "lock";
  note.style.cssText = "font-size:13px; line-height:1.6; margin-top:8px";
  host.appendChild(note);
  for (const r of [ctl, ideal, experiment]) {
    r.style.columnGap = "6px";
    for (const b of r.querySelectorAll("button")) {
      b.style.minHeight = "40px";
      b.style.paddingInline = "8px";
    }
  }

  const last = () => m.challenge ? 2 : allowStop() ? 4 : 3;
  const coast = tr("链末端一卡住，耗氧立刻停下，涡轮靠剩下的落差还能转一阵。", "Oxygen use stops at once, but the remaining gradient keeps the turbine turning for a while.");
  function guide() {
    if (m.challenge) {
      if (!step) return tr("就算关着旁路，这张膜也会漏回少量质子。", "A few protons leak back across this membrane even with the bypass shut.");
      if (step === 1) return tr("涡轮一锁，质子越积越多，泵慢到只够补上微漏。", "Lock the turbine and protons pile up, slowing the pump until it just makes up for the leak.");
      return tr("旁路一开，质子有了出路，泵越跑越快，耗氧超过了起点。", "The bypass relieves the pressure, so the pump speeds up and oxygen use overshoots.");
    }
    if (!step) return tr("先看一张不漏的膜，外侧橙点越多，质子落差越大。", "Start with a sealed membrane. More orange dots outside mean a steeper proton gradient.");
    if (step === 1) return tr("泵往外送多少质子，涡轮就放回来多少，落差不变。", "Protons return through the turbine as fast as the pump sends them out, keeping the gradient steady.");
    if (step === 2) return tr("橙点抄了近路，落差变小，泵推起来更轻松，涡轮却慢了。", "Protons take a shortcut. As the gradient falls, the pump meets less resistance and the turbine slows.");
    if (step === 3) return tr("关上旁路，质子重新积起来，两条线都慢慢回到起点。", "Close the bypass and protons build up again, bringing both rates back to where they started.");
    return coast;
  }

  function explore() {
    if (!m.challenge) {
      if (!m.pumping) return coast;
      if (m.bypass) return tr("走旁路的质子越多，泵越省力，留给涡轮的就越少。", "The shortcut eases the load on the pump and leaves fewer protons to turn the turbine.");
      return tr("旁路关着，质子都走涡轮这条路回来。", "With the bypass shut, every returning proton goes through the turbine.");
    }
    if (!m.pumping) {
      if (!m.locked) return tr("泵停了，等落差低到带不动涡轮，这张膜也就造不出 ATP 了。", "With the pump off, ATP production stops once the gradient falls below the turbine’s threshold.");
      return m.bypass
        ? tr("旁路还开着，可它只能放质子回来，泵一停就不再耗氧了。", "The bypass still lets protons back, but it can’t use oxygen. That stopped with the pump.")
        : tr("泵和涡轮都停了，只剩一点微漏在慢慢消耗落差。", "Both machines are stopped. Only the small leak drains the gradient.");
    }
    if (!m.locked) return tr("涡轮解锁了，试试锁住它，光靠旁路把耗氧调回起点。", "The turbine is free. Lock it and try to restore oxygen use with the bypass alone.");
    if (m.matched) return allowStop()
      ? tr("耗氧回到了起点，质子却全绕过了涡轮，保持这个开度再停泵试试。", "Oxygen use is back at 100% with no ATP made. Now stop the pump without moving the slider.")
      : tr("耗氧回到了起点，可质子全绕过了涡轮，一颗 ATP 也没造出来。", "Oxygen use is back at 100%, yet all the protons miss the turbine and no ATP is made.");
    return tr("别解锁，试着调一调旁路，让耗氧稳在虚线上。", "Keep the turbine locked. Adjust the bypass until oxygen use settles on the dashed line.");
  }

  function nextLabel() {
    if (free || (paused && remaining > 0)) return tr("走一小步", "Step");
    if (step === last()) return m.challenge ? tr("自己调", "Try it") : tr("看结果", "Finish");
    if (m.challenge) return step ? tr("开大旁路", "Open wide") : tr("锁住涡轮", "Lock turbine");
    if (!step) return tr("看正常回流", "Watch flow");
    if (step === 1) return tr("打开质子旁路", "Open bypass");
    if (step === 2) return tr("关上旁路", "Close bypass");
    return tr("卡住链末端", "Block chain");
  }

  function narrate() {
    const count = m.challenge ? stepText(step + 1, 3) : step ? stepText(step, last()) : tr("第一轮", "Round one");
    const sentence = free ? explore() : count + " · " + guide();
    if (out.textContent !== sentence) out.textContent = sentence;
    const o = Math.round(m.oxygen * 100), a = Math.round(m.atp * 100);
    const heat = !heatVisible() ? "" : m.heat > 0.005
      ? tr("旁路正在散热。", "The bypass is giving off heat.")
      : tr("旁路散热接近或等于零。", "Heat from the bypass is negligible or zero.");
    ctx.canvas.setAttribute("aria-label", tr(`耗氧速度 ${o}%，造 ATP 的速度 ${a}%。`, `Oxygen use ${o}%, ATP output ${a}%. `) + heat);
  }

  function heatVisible() {
    // In a replay, the reader may already have answered the later question.
    return el.dataset.lectureStep === undefined ? showHeat() : el.dataset.lectureStep === "2";
  }

  function refresh() {
    next.textContent = nextLabel();
    next.classList.toggle("btn-primary", !free);
    other.style.display = free || m.challenge ? "" : "none";
    other.textContent = m.challenge ? tr("回第一轮", "Round 1") : tr("只救回耗氧", "Restore O₂ use");
    other.classList.toggle("btn-primary", !m.challenge);
    ideal.style.display = free && !m.challenge ? "" : "none";
    experiment.style.display = free && m.challenge ? "" : "none";
    for (const b of [block, pump]) {
      b.style.display = allowStop() ? "" : "none";
      b.disabled = !allowStop();
    }
    block.textContent = allowStop() ? tr("卡住链末端", "Block chain") : "";
    pump.textContent = !allowStop() ? "" : m.pumping ? tr("停泵", "Stop pump") : tr("开泵", "Start pump");
    rotor.textContent = m.locked ? tr("解锁", "Unlock") : tr("锁住", "Lock");
    if (el.dataset.lectureStep) {
      if (!m.challenge) other.textContent = tr("微漏挑战", "Small leak challenge");
      if (m.locked) rotor.textContent = tr("涡轮已锁", "Locked");
      if (!m.pumping) pump.textContent = tr("泵已停", "Stopped");
    }
    rotor.setAttribute("aria-label", m.locked ? tr("解锁涡轮", "Unlock turbine") : tr("锁住涡轮", "Lock turbine"));
    for (const b of [intact, open, block]) {
      const active = b === (!m.pumping ? block : m.bypass ? open : intact);
      b.classList.toggle("on", active);
      b.setAttribute("aria-pressed", String(active));
    }
    let detail = m.challenge
      ? tr("这里让微漏随落差成比例增加，真实的漏流更复杂。", "The leak is linear here. Real leaks are nonlinear.")
      : "";
    if (m.challenge && allowStop()) detail += tr("落差太小就停产，没画涡轮反转。", " Below a threshold, ATP output stops. Reverse rotation is omitted.");
    if (heatVisible()) detail += tr("散热只算可调旁路这一条。", " Heat counts only the adjustable bypass.");
    note.textContent = detail;
    note.style.display = detail ? "" : "none";
    narrate();
    f.redraw();
  }

  function start(challenge: boolean) {
    play.set(false);
    m = new Respiration(challenge);
    step = remaining = elapsed = hold = 0;
    free = paused = false;
    art.clear();
    valve.set(0);
    refresh();
  }

  function run(ticks: number) {
    for (let i = 0; i < ticks; i++) m.advance();
  }

  function finish(tryIt = false) {
    play.set(false);
    paused = false;
    if (step === last() && (!m.challenge || tryIt)) free = true;
    refresh();
  }

  function advance() {
    // A second press during a transition still leaves its full curve on the chart.
    run(remaining);
    remaining = hold = elapsed = 0;
    if (step === last()) return finish(true);
    step++;
    if (m.challenge) {
      m.locked = true;
      if (step === 2) valve.set(14);
      art.mark(m, step === 1 ? tr("锁住", "Lock") : tr("开大", "Open"));
      remaining = step === 1 ? 285 : 180;
    } else {
      if (step === 2) m.bypass = 5;
      if (step === 3) m.bypass = 0;
      if (step === 4 && allowStop()) m.pumping = false;
      if (step > 1) art.mark(m, step === 2 ? tr("开门", "Open") : step === 3 ? tr("关门", "Shut") : tr("停泵", "Stop"));
      remaining = step === 1 ? 150 : step === 2 ? 180 : 270;
    }
    if (still) {
      run(remaining);
      remaining = 0;
      if (!automatic) return finish();
    } else if (!automatic) {
      play.set(true);
      automatic = false;
    }
    refresh();
  }

  function compare(state: "intact" | "open" | "block") {
    if (state === "block" && !allowStop()) return;
    m.pumping = state !== "block";
    m.bypass = state === "open" ? 5 : 0;
    change(state === "block" ? tr("停泵", "Stop") : m.bypass ? tr("开门", "Open") : tr("正常", "Run"));
  }

  function change(name: string, dragging = false) {
    art.mark(m, name);
    if (still) run(300);
    else if (!paused) {
      if (!play.isPlaying()) play.set(true);
      remaining = 300;
      // The animation loop will paint the new opening on the next frame.
      if (dragging) return;
    }
    refresh();
  }

  f.drawWith(() => art.draw(m, heatVisible()));
  refresh();

  // Each intervention happens at a model tick, including all intermediate
  // valve positions. Skipping a frame must not skip a change in the trace.
  teach(el, (part, tick, previous) => {
    if (previous < 0) {
      start(part === 1);
      free = true;
      paused = false;
    }
    for (let i = Math.max(previous, 0); i < tick; i++) {
      if (part === 1) {
        if (i === 120) { m.locked = true; art.mark(m, tr("锁住", "Lock")); }
        if (i >= 420 && i < 490 && i % 5 === 0) valve.set(1 + (i - 420) / 5);
        if (i >= 720 && i < 800 && i % 10 === 0) valve.set(13 - (i - 720) / 10);
        if (i === 420 || i === 720) art.mark(m, tr("调节", "Tune"));
        if (i === 1120) { m.pumping = false; art.mark(m, tr("停泵", "Stop")); }
      } else {
        if (i === 300) { m.bypass = 5; art.mark(m, tr("开门", "Open")); }
        if (i === 660) { m.bypass = 0; art.mark(m, tr("关门", "Shut")); }
        if (i === 970) { m.pumping = false; art.mark(m, tr("停泵", "Stop")); }
      }
      m.advance();
    }
    refresh();
  });
  el.addEventListener("lecture-step", () => { if (!el.dataset.lectureStep) refresh(); });
  play.animate(host, seconds => {
    if (!play.isPlaying()) return;
    if (free && still) {
      hold += seconds;
      if (hold < 0.8) return;
      hold = 0;
      run(30);
      narrate();
      f.redraw();
      return;
    }
    if (!remaining) {
      if (play.read(seconds)) {
        if (step === last()) finish(true);
        else advance();
      }
      return;
    }
    elapsed += seconds;
    const ticks = Math.min(remaining, Math.floor(elapsed / dt));
    elapsed -= ticks * dt;
    remaining -= ticks;
    const before = m.matched;
    run(ticks);
    if (before !== m.matched || m.ticks % 15 < ticks) narrate();
    f.redraw();
    if (!remaining && (free || !automatic)) finish();
  });
}
