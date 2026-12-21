// First follow two neighbouring patches in slow motion. Then look through
// seven windows on a continuous fibre and choose where to stimulate it.
import { C, animate, arrow, betAnswered, button, easeInOut, label, legend, markRestart, mix, playButton, reducedMotion, slider, stepDots, stepText } from "./lib";
import { dot, fill, line, plate } from "./illustration";
import { channel, clock, compact, gates, history, instrument, ion, K, RIM } from "./cable-art";
import { DT, LAST, record, SPAN, WIDTH, type Pulse } from "./cable-model";
import { tr } from "../i18n";

const REST = -70, THRESHOLD = -55, PEAK = 40;
const rest = { v: REST, na: 0, lock: 0, k: 0, naIn: 0, kOut: 0 };
const open = { ...rest, v: PEAK, na: 1, naIn: 1 };
const shut = { ...rest, v: -80, lock: 1, k: 1, naIn: 1, kOut: 1 };
const rising = { ...rest, v: THRESHOLD };
const poses = [[], [open], [open, rising], [shut, open], [{ ...shut, v: -74, k: 0.3 }, open, rising]];

// The walkthrough and the solver feed the same two plots. Interpolating
// between teaching poses gives the sketch a step axis, never a time in ms.
const FRAMES = 40;
function sketchTrace(steps = poses.length) {
  const end = (steps - 1) * FRAMES;
  const voltage = new Float32Array((end + 1) * WIDTH);
  const sites = Array.from({ length: 7 }, () => ({ crossings: [] as number[] }));
  for (let t = 0; t <= end; t++) {
    const step = Math.max(1, Math.ceil(t / FRAMES));
    const q = easeInOut(t / FRAMES - step + 1);
    const values = sites.map((site, i) => {
      const a = (poses[step - 1][i] || rest).v, b = (poses[step][i] || rest).v;
      const v = a + (b - a) * q;
      if (v >= 0 && voltage[(t - 1) * WIDTH + i * SPAN] < 0) site.crossings.push(t);
      return v;
    });
    for (let j = 0; j <= LAST; j++) {
      const i = Math.min(5, Math.floor(j / SPAN));
      const blend = (1 - Math.cos((j / SPAN - i) * Math.PI)) / 2;
      voltage[t * WIDTH + j] = values[i] + (values[i + 1] - values[i]) * blend;
    }
  }
  return { voltage, sites, end };
}

export function mount(el: HTMLElement, data: DOMStringMap = el.dataset) {
  const midOnly = data.start === "middle";
  const minStep = midOnly ? 5 : 0;
  const { host, out, s, ctl, targets } = instrument(el, 458, () => { layout(); draw(); });
  const still = reducedMotion();
  const titles = [
    tr("歇着", "At rest"), tr("第 1 块开门", "Patch 1 opens"), tr("电流推向隔壁", "A local current"),
    tr("第 2 块接上了", "Patch 2 fires"), tr("为什么不往回走", "Why it can’t go back"),
    tr("从中间开始", "Start in the middle"), tr("两边都能走", "Both ways"),
    tr("两头一起刺激", "From both ends"), tr("相遇的一刻", "When they meet"), tr("还能往哪儿走？", "Where next?"),
  ];
  const notes = [
    tr("钾离子从膜里往外漏，带走正电，曲线上的七处都停在约 −70 毫伏。", "Potassium leaking out carries positive charge away, leaving all seven patches near −70 mV."),
    tr("第 1 块的钠通道打开，钠离子带着正电涌进来，膜里面一下翻到约 +40 毫伏。", "Sodium channels open in patch 1 and positive sodium ions rush in, driving the voltage up to about +40 mV."),
    tr("正电荷在纤维里推着邻近的电荷，一小股电流把第 2 块推到开门的门槛附近。", "The incoming charge pushes on nearby charges, raising patch 2 close to the threshold for opening its channels."),
    tr("第 2 块也开了门。第 1 块的钠通道已经锁上，钾离子往外流，电压落了回来。", "Patch 2 fires. In patch 1 the sodium channels have locked shut and potassium flows out, bringing the voltage back down."),
    tr("电流往两边推，第 1 块的钠通道还锁着、没恢复，只有第 3 块能接着放电。", "Current spreads both ways, but patch 1’s sodium channels are still locked shut and recovering, so only patch 3 can fire next."),
    tr("正中间的第 4 块刚放电。按“下一步”，看黑点怎样往两边排。", "Patch 4 has just fired. Press “Next step” and follow the black dots out to the sides."),
    tr("左右两边的钠通道都能开，两道波分头跑到尽头熄灭，身后留下一串暂时锁住的门。", "Channels open on both sides and two waves run out to the ends and die out, leaving a trail of temporarily locked sodium channels."),
    tr("这次同时刺激两头，两道波中间只剩第 4 块还没放电，接下来呢？", "With both ends stimulated and only patch 4 left to fire, what happens when the waves meet?"),
    tr("两边的电流一起推高第 4 块的电压，中间最后这一块也放电了。", "Current from both sides lifts the voltage in patch 4 and the last patch fires."),
    tr("电流还在往外传，可两侧的钠通道还锁着、钾还在外流，两道波就停在了这里。", "Current still spreads outwards, but the sodium channels on both sides are still locked shut and potassium is leaving, so both waves stop here."),
  ];
  const free = notes.length;
  let step = minStep, progress = 1, hold = 0, paused = false;
  const unlocked = midOnly ? () => true : betAnswered("midfibre", () => {
    if (step === 3) {
      next.textContent = tr("下一步", "Next step");
      reset.style.display = "none";
    }
    draw();
  });
  const maxStep = () => unlocked() ? free : 3;
  let pulses: Pulse[] = [], delay = 4;
  const sketch = sketchTrace(), sketchHistory = history(sketch, poses.length);
  const lockedHistory = unlocked() ? sketchHistory : history(sketchTrace(4), 4);
  let trial = record(null, [{ site: 3, start: 0 }], 9);
  let paintHistory = history(trial);
  let tick = 0, from = 0, goal = 0, elapsed = 0;

  const play = playButton(ctl, false, on => {
    paused = !on;
    if (!on) return;
    if (step < maxStep() && progress === 1) show(step + 1);
    else if (!unlocked() && step === 3 && progress === 1) show(0);
    else if (step === free && tick === trial.end) rewind(0);
  });
  const back = button(ctl, "", () => {
    play.set(false);
    if (step < free || !pulses.length) show(Math.max(minStep, step - 1), true);
    else {
      const removed = pulses.pop()!;
      run(removed.start, false);
    }
  });
  const next = button(ctl, "", () => {
    play.set(false);
    if (!unlocked() && step === 3) {
      show(step, true);
      document.querySelector('.bet[data-bet="midfibre"] .bet-q')?.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
      return;
    }
    if (step < free) show(step + 1);
    else if (!pulses.length) stimulate(3);
    else {
      if (tick === trial.end) rewind(0);
      tick = Math.min(trial.end, tick + Math.round(0.5 / DT));
      draw();
    }
  }, "btn-primary");
  const reset = button(ctl, tr("↺ 从头看", "↺ Start over"), () => { play.set(false); show(minStep); });
  markRestart(reset, true);
  const interval = slider(ctl, {
    label: tr("两下相隔", "Interval"), min: 0, max: 20, step: 0.5, value: delay,
    fmt: v => tr(`${v} 毫秒`, `${v} ms`), onInput: v => { delay = v; },
  });
  interval.input.style.cssText = "height:40px;width:140px";
  interval.input.onchange = () => {
    if (pulses.length === 2) {
      pulses[1].start = delay;
      run(delay);
    }
  };
  function stimulate(i: number) {
    if (step === 4) { play.set(false); show(5); return; }
    if (pulses.length === 2) pulses = [];
    const start = pulses.length ? delay : 0;
    pulses.push({ site: i, start });
    run(start);
  }
  const taps = targets(7, stimulate);
  taps.buttons.forEach((b, i) => b.setAttribute("aria-label", tr(`刺激第 ${i + 1} 块`, `Stimulate patch ${i + 1}`)));
  compact(host);
  const playKey = ctl.querySelector<HTMLButtonElement>(".btn-play")!;

  function rewind(ms: number) {
    tick = Math.round(ms / DT);
    elapsed = 0;
  }

  function run(ms: number, start = true) {
    play.set(false);
    trial = record(null, pulses, ms + 12);
    paintHistory = history(trial);
    rewind(ms);
    if (start && still) tick = trial.end;
    const ready = pulses.length > 0;
    playKey.style.display = ready ? "" : "none";
    interval.input.parentElement!.style.display = ready ? "" : "none";
    back.textContent = ready ? tr("撤回", "Undo") : tr("上一步", "Back");
    next.textContent = ready ? tr("走半毫秒", "+0.5 ms") : tr("刺激第 4 块", "Stimulate patch 4");
    if (start && !still) play.set(true);
    draw();
  }

  function show(i: number, jump = false) {
    const previous = step;
    step = i;
    paused = false;
    hold = 0;
    progress = jump || i === minStep || still ? 1 : 0;
    const lockedEnd = !unlocked() && i === 3;
    reset.style.display = i === free || lockedEnd ? "" : "none";
    back.disabled = i === minStep;
    layout();
    if (i === free) {
      pulses = [];
      return run(0, false);
    }
    interval.input.parentElement!.style.display = "none";
    playKey.style.display = "";
    back.textContent = tr("上一步", "Back");
    next.textContent = lockedEnd ? tr("去押注 ↓", "Go to bet ↓")
      : i === 4 ? tr("刺激中间", "Try the middle")
      : i === 6 ? tr("刺激两头", "Try both ends") : i === 9 ? tr("自己试", "Try it") : tr("下一步", "Next step");
    if (i >= 5) {
      const middle = i < 7;
      if (i === 5 || i === 7 || jump) {
        pulses = middle ? [{ site: 3, start: 0 }] : [{ site: 0, start: 0 }, { site: 6, start: 0 }];
        trial = record(null, pulses, 9);
        paintHistory = history(trial);
      }
      const center = trial.sites[3];
      from = previous === i - 1 && i !== 5 && i !== 7 ? goal : 0;
      goal = i === 5 ? center.crossings[0] : i === 6 ? trial.end
        : i === 7 ? center.crossings[0] - 25 : i === 8 ? center.peak : center.peak + 60;
      tick = progress ? goal : from;
    }
    draw();
  }

  function layout() {
    const pitch = (s.w - 12) / 7;
    taps.place(114, 6 + pitch / 2, pitch, step === free, 88);
    if (step === 4) {
      const center = taps.buttons[3];
      center.hidden = false;
      center.style.top = "72px";
      center.style.height = "86px";
    }
  }

  const stamp = (edge: string) => plate(12, 12, c => {
    const d = "M1 2h4v8h-4zM7 2h4v8h-4z";
    fill(c, d, C.machine);
    line(c, d, edge, 1.2);
  });
  const key = [
    { color: C.energy, label: tr("钠离子", "Sodium") },
    { color: K, label: tr("钾离子", "Potassium"), shape: "square" as const },
    { color: C.energy, label: tr("钠通道", "Sodium channel"), stamp: stamp(RIM) },
    { color: K, label: tr("钾通道", "Potassium channel"), stamp: stamp(K) },
  ];
  const patches = Array.from({ length: 7 }, () => ({ ...rest }));
  const fields = Object.keys(rest) as (keyof typeof rest)[];
  const water = mix(C.paper, C.energy, 0.06);
  let last = "";

  function draw() {
    const { ctx, w, h } = s;
    const live = step >= 5;
    const pitch = (w - 12) / 7;
    const x0 = 6 + pitch / 2;
    const X = (i: number) => x0 + i * pitch;
    const M = 145, bottom = 220, top = 74;
    const frame = Math.round(progress * FRAMES);
    const q = easeInOut(frame / FRAMES);
    const sample = live ? tick : step === 0 ? 0 : (step - 1) * FRAMES + frame;
    const voltages = live ? trial.voltage : sketch.voltage;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const title = step !== free ? titles[step] : pulses.length === 0 ? tr("点编号，刺激这块膜", "Tap a number to start")
      : pulses.length === 1 ? tr(`刺激第 ${pulses[0].site + 1} 块`, `Patch ${pulses[0].site + 1}`)
      : tr(`第 ${pulses[0].site + 1} 块 → 第 ${pulses[1].site + 1} 块`, `Patch ${pulses[0].site + 1} → patch ${pulses[1].site + 1}`);
    label(ctx, title, 12, 17, { size: 14, weight: 600 });
    const guidedTotal = unlocked() ? free - minStep : 4;
    const guidedIndex = step - minStep + 1;
    if (step === free) label(ctx, clock(tick), w - 12, 17, { align: "right", weight: 600 });
    else stepDots(ctx, guidedIndex, guidedTotal, w - 14 - ((guidedTotal - 1) * 12) / 2, 17);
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
      const x = X(i), d = pitch * 0.22, p = patches[i];
      const active = live && pulses.some(a => a.site === i && tick * DT >= a.start && tick * DT < a.start + 0.4);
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
      } else if (active || step === 4 && i === 3) {
        dot(ctx, x, top + 11, 10, active ? C.ink : C.card);
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      label(ctx, String(i + 1), x, top + 11, { size: 13, weight: 600, align: "center", color: active || step === free ? C.paper : C.ink, halo: false });
      ion(ctx, x + 0.29 * pitch, M - 22, true);
      ion(ctx, x - 0.04 * pitch, M - 28, true);
      ion(ctx, x - 0.32 * pitch, M + 46, false);
      ion(ctx, x + 0.14 * pitch, M + 52, false);
      if (live) {
        p.v = trial.value(i, tick);
        gates(ctx, trial, tick, i, x, M, d);
      } else {
        const a = (step && poses[step - 1][i]) || rest, b = poses[step][i] || rest;
        for (const k of fields) p[k] = a[k] + (b[k] - a[k]) * q;
        channel(ctx, x - d, M, p.na, RIM, p.lock);
        channel(ctx, x + d, M, p.k, K);
        if (p.naIn) ion(ctx, x - d, M - 25 + p.naIn * 47, true);
        if (p.kOut) ion(ctx, x + d, M + 24 - p.kOut * 42, false);
      }
      const sign = (y: number, plus: boolean) => label(ctx, plus ? "+" : "−", x, y, { size: 13, weight: 700, align: "center", halo: false });
      sign(M - 14, p.v < 0);
      sign(M + 14, p.v >= 0);
    }
    for (let i = 0; i < 6; i++) {
      const dv = patches[i].v - patches[i + 1].v;
      const push = live ? Math.min(1, Math.abs(dv) / 35) : (step === 2 && !i || step === 4 && i < 2) ? q : 0;
      if (push < 0.15) continue;
      const mid = X(i + 0.5), dx = Math.sign(dv) * pitch * 0.34 * push;
      arrow(ctx, mid - dx, M + 33, mid + dx, M + 33, C.proton, 1.9);
    }
    if (step === 4) label(ctx, tr("锁着", "Locked"), X(0), M + 65, { align: "center", size: 11, weight: 600 });

    const base = bottom + (h - bottom) * 0.46;
    const V = (v: number) => base - (v + 85) / 130 * (base - bottom - 33);
    label(ctx, tr("沿纤维各处的电压（毫伏）", "Voltage along the fibre (mV)"), 12, bottom + 13, { weight: 600 });
    for (const v of [40, 0, live ? -65 : REST]) {
      ctx.fillStyle = C.line;
      ctx.fillRect(x0, V(v), pitch * 6, 1);
      label(ctx, v < 0 ? `−${-v}` : String(v), x0 - 4, V(v), { size: 11, align: "right" });
    }
    for (let i = 0; i < 7; i++) ctx.fillRect(X(i), bottom + 27, 0.8, base - bottom - 27);
    if (!live && step >= 2) {
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x0, V(THRESHOLD));
      ctx.lineTo(X(6), V(THRESHOLD));
      ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, tr("门槛约 −55", "Threshold ≈ −55"), X(6), V(THRESHOLD) - 10, { align: "right", size: 11 });
    }
    ctx.strokeStyle = C.proton;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let j = 0; j <= LAST; j++) {
      ctx.lineTo(X(j / SPAN), V(voltages[sample * WIDTH + j]));
    }
    ctx.stroke();
    patches.forEach((p, i) => dot(ctx, X(i), V(p.v), 3, C.proton));
    const y = base + 32, depth = h - y - 14;
    label(ctx, live ? tr("时间往下（毫秒）", "Time ↓ (ms)") : tr("步骤往下", "Step ↓"), 12, base + 12, { weight: 600 });
    if (live) label(ctx, tr("◇ 刺激", "◇ Pulse"), w / 2, base + 12, { align: "center" });
    label(ctx, tr("● 升过 0 毫伏", "● Crossed 0 mV"), w - 12, base + 12, { align: "right" });
    const paint = live ? paintHistory : unlocked() ? sketchHistory : lockedHistory;
    paint(ctx, sample, x0, y, pitch * 6, depth);
    if (live) {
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
    const mode = live ? tr("模型计算", "Simulation") : tr("慢镜头示意", "Slow-motion sketch");
    const text = step < free ? `${mode} · ${stepText(guidedIndex, guidedTotal)} · ${notes[step]}` : freeNote();
    if (text !== last) out.textContent = last = text;
  }

  function freeNote() {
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
          return tr(`两排黑点在第 ${i + 1} 块附近合到了一起，改改间隔，看相遇的地方往哪边挪。`,
            `The rows of dots meet near patch ${i + 1}. Change the interval and see which way the meeting point moves.`);
        }
      }
      return tr("没有一处放了两次电，试试把两下的间隔拉长。", "No patch fired twice. Try leaving more time between pulses.");
    }
    return tr(`七处里有 ${twice} 处两次升过零，调调间隔再看，或点一块膜重新试。`,
      `${twice} of 7 patches crossed zero twice. Vary the interval or tap to start a new pair.`);
  }

  animate(host, dt => {
    if (step === free) {
      if (!play.isPlaying()) return;
      // Reduced motion advances between the same stops as the step key.
      const stride = still ? Math.round(0.5 / DT) : 1;
      elapsed += dt * (still ? 2 : 3 / DT);
      if (elapsed < 1) return;
      tick = Math.min(trial.end, tick + stride * Math.floor(elapsed));
      elapsed %= 1;
      if (tick === trial.end) play.set(false);
      draw();
    } else if (progress < 1 && !paused) {
      progress = Math.min(1, progress + dt / (step < 5 ? 1.25 : 1.65));
      if (step >= 5) tick = Math.round(from + (goal - from) * progress);
      draw();
    } else if (play.isPlaying() && (hold += dt) > 2.6) {
      if (!unlocked() && step >= 3) play.set(false);
      else show(step + 1);
    }
  });
  show(minStep);
}
