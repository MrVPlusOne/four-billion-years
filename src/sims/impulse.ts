// Pause the same cable model at the events in the bet, then let the reader
// choose the electrodes and the interval between pulses.
import { learningResult } from "./learning-result";
import { stepPlayer } from "./step-player";
import { C, arrow, button, guide, label, legend, markRestart, mix, reducedMotion, row, slider, stepText } from "./lib";
import { dot, fill, line, plate } from "./illustration";
import { clock, compact, gates, history, instrument, ion, K, RIM } from "./cable-art";
import { DT, LAST, record, SPAN, WIDTH, type Pulse } from "./cable-model";
import { tr } from "../i18n";

function experiment(pulses: Pulse[], duration: number) {
  const trial = record(null, pulses, duration);
  return { pulses, trial, paintHistory: history(trial) };
}

export function mount(el: HTMLElement) {
  const { host, out, s, ctl, targets } = instrument(el, 458, () => { layout(); draw(); });
  const report = learningResult(host);
  const still = reducedMotion();
  const middle = experiment([{ site: 3, start: 0 }], 9);
  const ends = experiment([{ site: 0, start: 0 }, { site: 6, start: 0 }], 9);
  const centre = ends.trial.sites[3];
  const steps = [
    { view: middle, tick: 0, title: tr("歇着", "At rest"), next: tr("刺激中间", "Pulse centre"),
      note: tr("七处的电压一样高，橙线是平的。", "All seven patches sit at the same voltage. The orange line is flat.") },
    { view: middle, tick: middle.trial.sites[3].peak, title: tr("第 4 块放电", "Patch 4 fires"),
      note: tr("第 4 块的钠通道打开，正电涌进来，橙线上冒出一个尖峰。", "Sodium rushes into patch 4, carrying positive charge. A peak rises on the orange line.") },
    // Just before the steep rise at both neighbours, around −55 mV.
    { view: middle, tick: Math.round(1.9 / DT), title: tr("电流往哪儿走？", "Local current"),
      note: tr("从第 4 块往左、往右都是下坡，电流把第 3 块和第 5 块的电压都推到了开门的门槛附近。", "It’s downhill both ways. Current from patch 4 brings patches 3 and 5 close to threshold.") },
    { view: middle, tick: middle.trial.sites[2].peak, title: tr("两边都接上了", "Both sides fire"),
      note: tr("第 3 块和第 5 块都放电了。第 4 块的钠通道已上锁，钾离子正往外流，电压降了下来。", "Patches 3 and 5 fire. In patch 4, sodium channels lock shut and potassium flows out, bringing the voltage back down.") },
    { view: middle, tick: middle.trial.end, title: tr("到了两头", "At the ends"), next: tr("刺激两头", "Try both ends"),
      note: tr("黑点从中间排到两头就停了。刚放过电的膜还没恢复，信号没法原路返回。", "The black dots run out to both ends and stop. The wave can’t turn back because the patches behind it are still recovering.") },
    { view: ends, tick: centre.crossings[0] - 25, title: tr("两头一起刺激", "Both ends fire"),
      note: tr("这次同时刺激两头。两道波迎面而来，只剩第 4 块还没放电，接下来呢？", "This time we stimulate both ends at once. The waves close in on patch 4. What happens next?") },
    { view: ends, tick: centre.peak, title: tr("相遇的一刻", "When they meet"),
      note: tr("两边的电流一起推高第 4 块的电压，中间最后这一块也放电了。", "Current from both sides raises the voltage in patch 4. The last patch fires.") },
    { view: ends, tick: centre.peak + 60, title: tr("还能往哪儿走？", "Where next?"), next: tr("自己试", "Try it"),
      note: tr("电流还能往外传，可两侧的钠通道都还锁着，两道波就停在了这里。", "Current still spreads outwards, but the sodium channels on both sides are locked shut. Both waves stop here.") },
  ];
  const free = steps.length;
  const maxSpeed = 1.5; // model milliseconds per second at 1×
  let view = middle, step = 0, progress = 1, paused = false;
  let pulses: Pulse[] = [], delay = 4;
  let tick = 0, from = 0, elapsed = 0, duration = 0;

  const play = stepPlayer(ctl, false, on => {
    paused = !on;
    if (!on) return;
    if (step < free && progress === 1) show(step + 1);
    else if (step === free && tick === view.trial.end) {
      rewind(0);
      draw();
    }
  });
  const back = button(ctl, "", () => {
    play.set(false);
    if (step < free || !pulses.length) show(step - 1, true);
    else {
      const removed = pulses.pop()!;
      run(removed.start, "hold");
    }
  });
  const next = button(ctl, "", () => {
    play.set(false);
    if (step < free) show(step + 1);
    else if (!pulses.length) stimulate(3);
    else {
      if (tick === view.trial.end) rewind(0);
      tick = Math.min(view.trial.end, tick + Math.round(0.5 / DT));
      draw();
    }
  }, "btn-primary");
  const reset = button(ctl, "", () => { play.set(false); show(0); });
  markRestart(reset, true);
  reset.setAttribute("aria-label", tr("从头看", "Start over"));
  // The track is for large changes. A finger can set adjacent half-millisecond
  // values without dragging a thumb by just a few pixels.
  const timing = row(ctl, "pulse-interval");
  timing.style.cssText = "display:flex;align-items:center;gap:5px;width:min(100%,460px)";
  const less = button(timing, "−", () => nudge(-1));
  const interval = slider(timing, {
    label: tr("两下相隔", "Interval"), min: 0, max: 20, step: 0.5, value: delay,
    fmt: v => tr(`${v} 毫秒`, `${v} ms`),
    onInput: v => {
      delay = v;
      less.disabled = v === 0;
      more.disabled = v === 20;
    },
  });
  const more = button(timing, "+", () => nudge(1));
  less.setAttribute("aria-label", tr("间隔缩短半毫秒", "Decrease interval by half a millisecond"));
  more.setAttribute("aria-label", tr("间隔延长半毫秒", "Increase interval by half a millisecond"));
  interval.input.parentElement!.style.cssText = "flex:1;min-width:0;gap:4px";
  interval.input.style.cssText = "height:40px;flex:1;min-width:0;width:0;touch-action:pan-y";
  function nudge(direction: -1 | 1) {
    interval.input.stepUp(direction);
    interval.set(Number(interval.input.value));
    applyInterval();
  }

  // WebKit can send input and pointerup for a tap on the track without
  // sending change. Recompute once on release or a keyboard change.
  function applyInterval() {
    if (pulses.length !== 2 || pulses[1].start === delay) return;
    pulses[1].start = delay;
    // A search needs the whole record on release. Play can still rewind it.
    run(delay, "complete");
  }
  interval.input.onchange = interval.input.onpointerup = applyInterval;
  function stimulate(i: number) {
    if (pulses.length === 2) pulses = [];
    const start = pulses.length ? delay : 0;
    pulses.push({ site: i, start });
    run(start);
  }
  const taps = targets(7, stimulate);
  taps.buttons.forEach((b, i) => b.setAttribute("aria-label", tr(`刺激第 ${i + 1} 块`, `Stimulate patch ${i + 1}`)));
  next.dataset.action = "advance";
  for (const [i, b] of taps.buttons.entries()) b.dataset.patch = String(i + 1);
  compact(host);
  const playKey = ctl.querySelector<HTMLButtonElement>(".btn-play")!;

  function rewind(ms: number) {
    tick = Math.round(ms / DT);
    elapsed = 0;
  }

  function run(ms: number, mode: "play" | "hold" | "complete" = "play") {
    play.set(false);
    view = experiment(pulses, ms + 12);
    rewind(ms);
    if (mode === "complete" || mode === "play" && still) tick = view.trial.end;
    const ready = pulses.length > 0;
    playKey.style.display = ready ? "" : "none";
    timing.style.display = ready ? "flex" : "none";
    back.textContent = ready ? tr("撤回", "Undo") : tr("上一步", "Back");
    next.textContent = ready ? tr("走半毫秒", "Step 0.5 ms") : tr("刺激第 4 块", "Stimulate patch 4");
    play.modelSpeed(still ? 1 : maxSpeed);
    if (mode === "play" && !still) play.set(true);
    draw();
  }

  function show(i: number, jump = false) {
    step = i;
    next.classList.toggle("half-step", i === free);
    reset.style.display = i >= free - 1 ? "" : "none";
    playKey.disabled = false;
    back.disabled = i === 0;
    layout();
    if (i === free) {
      pulses = [];
      return run(0, "hold");
    }
    const stop = steps[i];
    timing.style.display = "none";
    paused = false;
    playKey.style.display = "";
    back.textContent = tr("上一步", "Back");
    next.textContent = stop.next ?? tr("下一步", "Next step");
    from = view === stop.view ? tick : 0;
    view = stop.view;
    progress = jump || still || i === 0 ? 1 : 0;
    tick = progress ? stop.tick : from;
    // Limit the speed of long sweeps. Stretch short events so the
    // opening of a channel is still visible at the fastest setting.
    const span = (stop.tick - from) * DT;
    duration = Math.max(1.65, span / maxSpeed);
    play.modelSpeed(span / duration);
    if (progress === 1) arrive();
    draw();
  }

  function arrive() {
    // Keep the collision visible until the reader chooses to experiment.
    if (step !== free - 1) return;
    play.set(false);
    playKey.disabled = true;
  }

  function geometry() {
    // Leave room for axis labels such as 19.5 ms at the leftmost patch.
    const pitch = Math.min((s.w - 12) / 7, (s.w - 66) / 6);
    return { pitch, x0: s.w / 2 - 3 * pitch };
  }

  function layout() {
    const { x0, pitch } = geometry();
    taps.place(114, x0, pitch, step === free, 88);
    reset.textContent = s.w < 390 ? "↺" : tr("↺ 从头看", "↺ Start over");
  }

  const stamp = (edge: string) => plate(12, 12, c => {
    const d = "M1 2h4v8h-4zM7 2h4v8h-4z";
    fill(c, d, C.machine);
    line(c, d, edge, 1.2);
  });
  const key = [
    { color: C.energy, label: tr("钠离子", "Na⁺") },
    { color: K, label: tr("钾离子", "K⁺"), shape: "square" as const },
    { color: C.energy, label: tr("钠通道", "Na channel"), stamp: stamp(RIM) },
    { color: K, label: tr("钾通道", "K channel"), stamp: stamp(K) },
  ];
  const water = mix(C.paper, C.energy, 0.06);
  let last = "";

  function draw() {
    const { ctx, w, h } = s;
    const { trial, paintHistory, pulses } = view;
    const { x0, pitch } = geometry();
    const X = (i: number) => x0 + i * pitch;
    const M = 145, bottom = 220, top = 74;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const title = step !== free ? steps[step].title : pulses.length === 0 ? tr("点编号，刺激这块膜", "Tap a number to start")
      : pulses.length === 1 ? tr(`刺激第 ${pulses[0].site + 1} 块`, `Patch ${pulses[0].site + 1}`)
      : tr(`第 ${pulses[0].site + 1} 块 → 第 ${pulses[1].site + 1} 块`, `Patch ${pulses[0].site + 1} → patch ${pulses[1].site + 1}`);
    label(ctx, title, 12, 17, { size: 14, weight: 600 });
    label(ctx, clock(tick), w - 12, 17, { align: "right", weight: 600 });
    legend(ctx, key, 12, 40, w - 24, 11);
    ctx.fillStyle = C.water;
    ctx.fillRect(0, top, w, M - top);
    ctx.fillStyle = water;
    ctx.fillRect(0, M, w, bottom - M);
    label(ctx, tr("膜外", "Outside"), 10, M - 38, { size: 11, halo: false });
    label(ctx, tr("纤维里面", "Inside the fibre"), w - 10, bottom - 9, { size: 11, align: "right", halo: false });
    for (const side of [-1, 1]) {
      ctx.fillStyle = C.membrane;
      ctx.fillRect(0, M + side * 6 - 1.5, w, 3);
    }
    for (let i = 0; i < 7; i++) {
      const x = X(i), d = pitch * 0.22, v = trial.value(i, tick);
      const active = step !== 0 && pulses.some(a => a.site === i && tick * DT >= a.start && tick * DT < a.start + 0.4);
      if (step === free) {
        const width = Math.min(44, pitch - 5);
        ctx.beginPath();
        ctx.roundRect(x - width / 2, top - 3, width, 28, 7);
        ctx.fillStyle = C.ink;
        ctx.fill();
        if (active) {
          ctx.strokeStyle = C.energy;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else if (active) {
        dot(ctx, x, top + 11, 10, C.ink);
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      label(ctx, String(i + 1), x, top + 11, { size: 13, weight: 600, align: "center", color: active || step === free ? C.paper : C.ink, halo: false });
      ion(ctx, x + 0.29 * pitch, M - 22, true);
      ion(ctx, x - 0.04 * pitch, M - 28, true);
      ion(ctx, x - 0.32 * pitch, M + 46, false);
      ion(ctx, x + 0.14 * pitch, M + 52, false);
      gates(ctx, trial, tick, i, x, M, d);
      const sign = (y: number, plus: boolean) => label(ctx, plus ? "+" : "−", x, y, { size: 13, weight: 700, align: "center", halo: false });
      sign(M - 14, v < 0);
      sign(M + 14, v >= 0);
    }
    for (let i = 0; i < 6; i++) {
      const dv = trial.value(i, tick) - trial.value(i + 1, tick);
      const push = Math.min(1, Math.abs(dv) / 35);
      if (push < 0.15) continue;
      const mid = X(i + 0.5), dx = Math.sign(dv) * pitch * 0.34 * push;
      arrow(ctx, mid - dx, M + 33, mid + dx, M + 33, C.proton, 1.9);
    }
    if (step === 3 && progress === 1) label(ctx, tr("锁着", "Locked"), X(3), M + 65, { align: "center", size: 11, weight: 600 });

    const base = bottom + (h - bottom) * 0.46;
    const V = (v: number) => base - (v + 85) / 130 * (base - bottom - 33);
    label(ctx, tr("沿纤维各处的电压（毫伏）", "Voltage along the fibre (mV)"), 12, bottom + 13, { weight: 600 });
    for (const v of [40, 0, -65]) {
      ctx.fillStyle = C.line;
      ctx.fillRect(x0, V(v), pitch * 6, 1);
      label(ctx, v < 0 ? `−${-v}` : String(v), x0 - 4, V(v), { size: 11, align: "right" });
    }
    for (let i = 0; i < 7; i++) ctx.fillRect(X(i), bottom + 27, 0.8, base - bottom - 27);
    if (step === 2) {
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x0, V(-55));
      ctx.lineTo(X(6), V(-55));
      ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, w < 310 ? tr("门槛", "Threshold") : tr("门槛约 −55", "Threshold ≈ −55"), X(6), V(-55) - 10, { align: "right", size: 11 });
    }
    ctx.strokeStyle = C.proton;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let j = 0; j <= LAST; j++) {
      ctx.lineTo(X(j / SPAN), V(trial.voltage[tick * WIDTH + j]));
    }
    ctx.stroke();
    for (let i = 0; i < 7; i++) dot(ctx, X(i), V(trial.value(i, tick)), 3, C.proton);
    const y = base + 32, depth = h - y - 14;
    label(ctx, w < 310 ? tr("毫秒 ↓", "ms ↓") : tr("时间往下（毫秒）", "Time ↓ (ms)"), 12, base + 12, { weight: 600 });
    label(ctx, tr("◇ 刺激", "◇ Pulse"), w < 310 ? w * 0.4 : w / 2, base + 12, { align: "center" });
    label(ctx, tr("● 升过 0 毫伏", "● Crossed 0 mV"), w - 12, base + 12, { align: "right" });
    paintHistory(ctx, tick, x0, y, pitch * 6, depth);
    if (step !== 0) {
      for (const pulse of pulses) {
        const start = Math.round(pulse.start / DT);
        if (tick < start) continue;
        ctx.save();
        ctx.translate(X(pulse.site), y + depth * start / trial.end);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = C.paper;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-3, -3, 6, 6);
        ctx.restore();
      }
    }
    if (step < free) report(steps[step].title);
    else if (pulses.length < 2) report(pulses.length
      ? tr("再点一个编号，给第二下刺激", "Tap a number for the second pulse")
      : tr("点编号，给第一下刺激", "Tap a number for the first pulse"));
    else if (tick < trial.end) report(tr("看第二个菱形后面的黑点", "Watch the dots after pulse two"));
    const text = step < free ? `${stepText(step + 1, free)} · ${steps[step].note}` : freeNote();
    if (text !== last) out.textContent = last = text;
  }

  function freeNote() {
    const { trial } = view;
    if (!pulses.length) return tr("点一个深色编号，发出第一道波。也可以直接按下方的“刺激第 4 块”。", "Tap a dark number to start a wave, or press “Stimulate patch 4” below.");
    if (pulses.length === 1) return tr("再点一个编号，也可以点同一处。拖动滑杆改两下的间隔，试试让两道波在第 5 块相遇。", "Tap a number again, even the same one. Change the interval and try to make the waves meet at patch 5.");
    if (tick < trial.end) return tr("看黑点怎样排成行，哪一块能再放一次电？", "Follow the black dots. Which patches will fire twice?");
    const twice = trial.sites.filter(s => s.crossings.length > 1).length;
    if (!twice) {
      const a = pulses[0].site, b = pulses[1].site;
      const hit = (i: number) => trial.sites[i].crossings[0];
      // Two approaching fronts leave a local maximum in the arrival times.
      for (let i = Math.min(a, b) + 1; i < Math.max(a, b); i++) {
        if (hit(i) > hit(i - 1) && hit(i) > hit(i + 1)) {
          report(tr(`两道波在第 ${i + 1} 块附近相遇`, `Waves meet near patch ${i + 1}`));
          return tr(`两排黑点在第 ${i + 1} 块附近合到了一起，改改间隔，看相遇的地方往哪边挪。`,
            `The rows of dots meet near patch ${i + 1}. Change the interval and see which way the meeting point moves.`);
        }
      }
      report(tr("只放了一次电，试试拉长间隔", "No second wave. Increase Interval."));
      return tr("没有一处放了两次电，试试把两下的间隔拉长。", "No patch fired twice. Try leaving more time between pulses.");
    }
    report(tr(`放了两次电的有 ${twice} 处`, `${twice} of 7 patches fired twice`));
    return tr(`七处里有 ${twice} 处两次升过零，调调间隔再看，或点一块膜重新试。`,
      `${twice} of 7 patches crossed zero twice. Vary the interval or tap to start a new pair.`);
  }

  play.animate(host, dt => {
    if (step === free) {
      if (!play.isPlaying()) return;
      // Reduced motion advances between the same stops as the step key.
      const stride = still ? Math.round(0.5 / DT) : 1;
      elapsed += dt * (still ? 2 : maxSpeed / DT);
      if (elapsed < 1) return;
      tick = Math.min(view.trial.end, tick + stride * Math.floor(elapsed));
      elapsed %= 1;
      if (tick === view.trial.end) play.set(false);
      draw();
    } else if (progress < 1 && !paused) {
      progress = Math.min(1, progress + dt / duration);
      tick = Math.round(from + (steps[step].tick - from) * progress);
      if (progress === 1) arrive();
      draw();
    } else if (play.isPlaying() && play.read(dt)) {
      show(step + 1);
    }
  }, () => step < free && progress < 1 && !paused);
  show(0);

  // One continuous plate. Each stop reuses the same numerical recording as
  // the step button. The second stimulus is timed from the first one.
  const trials: [number[], number][] = [
    [[], 4], [[3], 4], [[3, 3], 2.5], [[3, 3], 16],
  ];
  guide(el, (part, at, previous) => {
    if (previous < 0) {
      play.set(false);
      show(Math.min(part, free), true);
      if (part >= free) {
        const [sites, ms] = trials[part - free];
        interval.set(ms);
        pulses = sites.map((site, i) => ({ site, start: i ? ms : 0 }));
        run(pulses.length === 2 ? ms : 0, "hold");
      }
    }
    if (part < free) {
      const prior = steps[part - 1];
      const start = prior && prior.view === view ? prior.tick : 0;
      tick = Math.round(start + (steps[part].tick - start) * at / 1000);
    } else {
      // Dragging previews the new interval. Recompute only on release.
      const [sites, ms] = trials[part - free];
      const start = sites.length === 2 ? Math.round(ms / DT) : 0;
      tick = Math.round(start + (view.trial.end - start) * Math.min(1, at / 1000));
      if (at > 1000) interval.set((at - 1000) / 2);
    }
    draw();
  });
}
