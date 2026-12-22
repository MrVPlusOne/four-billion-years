// A matched pair of fibres. The two electrodes, the heat records and the
// enlarged gate all read from the same samples, even when playback is paused.
import { learningResult } from "./learning-result";
import { stepPlayer } from "./step-player";
import { C, arrow, button, guide, label, legend, markRestart, mix, reducedMotion, row, stepText } from "./lib";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { clock, compact, gates, history, instrument, ion, K, RIM, tint } from "./cable-art";
import { DT, LAST, record, SPAN, WIDTH, type Trial } from "./cable-model";
import { tr } from "../i18n";

const needle = mix(C.ink, C.machine, 0.4);
const gold = mix(C.energy, C.paper, 0.38);
const voltage = (v: number) => v.toFixed(1).replace("-", "−");

function sheath() {
  return plate(80, 15, c => {
    const shape = new Path2D("M2 8Q2 2 11 2Q45 1 71 2Q79 2 78 8Q78 13 70 13Q39 14 10 13Q2 13 2 8Z");
    fill(c, shape, gold);
    c.save();
    c.clip(shape);
    bloom(c, 25, 4, 25, 8, C.paper, 0.72, 11);
    bloom(c, 68, 12, 30, 8, C.energy, 0.53, 2);
    grain(c, shape, 0.36);
    c.restore();
    line(c, shape, RIM, 1.6);
    line(c, "M8 12Q1 5 12 5Q42 4 70 5Q78 8 69 10L12 10Q8 10 11 8L66 8", RIM, 0.92);
    const cuts = new Path2D();
    for (let x = 46; x < 78; x += 4) {
      cuts.moveTo(x, 10);
      cuts.lineTo(x + 3, 14);
    }
    hatch(c, shape, cuts, RIM);
  });
}

export function mount(el: HTMLElement) {
  const { host, out, s, ctl, targets } = instrument(el, 493, () => { layout(); draw(); });
  const report = learningResult(host);
  const still = reducedMotion();
  const wrap = sheath();
  const pulse = [{ site: 0, start: 0 }];
  const bare = record(null, pulse), intact = record(0, pulse);
  const upper = history(bare), reference = history(intact);
  let lower = reference, trial = intact, mask = 0;
  const notes = [
    tr("先看裸纤维，右端的电极在等信号，下面放大了靠近左端的一块膜。", "A probe waits at the far right of the bare fibre, and below we zoom in near the left end."),
    tr("刺激左端，电流往右推，放大的这块膜电压刚抬高了一点。", "Stimulate the left end. Current spreads to the right and the voltage at our spot starts to rise."),
    tr("这里的钠通道也打开了，正电涌进来，这块膜自己生出一个波峰。", "Sodium channels open here too. Positive charge pours in and this patch produces its own peak."),
    tr("给下面这根同样粗的纤维包上一段髓鞘，这段漏电少，抬高同样的电压也只需更少的电荷。", "Wrap a stretch of an equally thick fibre in myelin. Less current leaks out, and less charge is needed for the same rise in voltage."),
    tr("现在一段段包好，同样刺激左端，电流从髓鞘底下传到第一个缺口。", "Finish wrapping the fibre and give it the same pulse. Current spreads under the first wrap to the gap."),
    tr("第一个缺口的钠通道打开，波峰在这里重新长高了。", "Sodium enters at the first gap and the voltage rises to a fresh peak."),
  ];
  const race = notes.length;
  // The first two stops are on the rising limb, before the local upstroke.
  const stops = [0, bare.sites[1].crossings[0] - 28, bare.sites[1].peak, 0,
    intact.sites[1].crossings[0] - 22, intact.sites[1].peak];
  let step = 0, tick = 0, goal = 0, fraction = 0, speed = 0;
  let free = false, focus = 1, moving = false, last = "";
  let lanes: "both" | "bare" | "wrapped" = "both";
  const play = stepPlayer(ctl, false, on => {
    if (!on) { moving = false; return; }
    if (step < race && tick === goal) teach(step + 1);
    else if (step < race) moving = true;
    else playRace();
  });
  const next = button(ctl, "", () => {
    play.set(false);
    if (step < race) teach(step + 1);
    else jump();
  }, "btn-primary");
  const lane = button(ctl, "", () => {
    lanes = lanes === "both" ? "bare" : lanes === "bare" ? "wrapped" : "both";
    rerun(mask);
  });
  const reset = button(ctl, tr("↺ 从头看", "↺ Reset"), () => {
    play.set(false);
    lanes = "both";
    free = false;
    changeMask(0);
    teach(0);
  });
  markRestart(reset, true);
  const options = row(host);
  options.style.gap = "6px";
  const presets = [
    { bits: 0, label: tr("完好", "Intact") },
    { bits: 18, label: tr("分开两处", "Apart") },
    { bits: 12, label: tr("相邻两处", "Together") },
  ].map(p => ({ ...p, b: button(options, p.label, () => { lanes = "both"; rerun(p.bits); }) }));
  const strips = targets(6, i => {
    if (lanes === "bare") lanes = "both";
    rerun(mask ^ (1 << i));
  });
  const gaps = targets(6, i => inspect(i + 1));
  gaps.buttons.forEach((b, i) => {
    b.setAttribute("aria-label", tr(`放大第 ${i + 1} 个缺口`, `Inspect gap ${i + 1}`));
    b.onpointerdown = () => inspect(i + 1);
  });
  next.dataset.action = "advance";
  options.classList.add("experiment-controls");
  for (const p of presets) p.b.dataset.mask = String(p.bits);
  gaps.buttons.forEach((b, i) => b.dataset.gap = String(i + 1));
  strips.buttons.forEach((b, i) => b.dataset.wrap = String(i + 1));
  compact(host);

  function geometry() {
    const x = 28, pitch = (s.w - x - 23) / 6;
    const plot = (s.h - 337) / 2;
    const first = 63, second = first + 96 + plot;
    return { x, pitch, plot, first, second, select: second + 51 + plot };
  }

  function layout() {
    const { x, pitch, second, select } = geometry();
    next.classList.toggle("jump-step", step === race);
    const choose = step === race && lanes !== "bare";
    strips.place(second, x + pitch / 2, pitch, free);
    gaps.place(select, x + pitch, pitch, choose);
    options.style.display = free ? "flex" : "none";
    lane.style.display = free ? "" : "none";
    lane.textContent = lanes === "both" ? tr("两根", "Both") : lanes === "bare" ? tr("只上", "Top") : tr("只下", "Lower");
    lane.setAttribute("aria-label", tr(`切换刺激对象，当前为${lane.textContent}`, `Cycle fibres, now ${lane.textContent}`));
    next.textContent = step === 4 || step === race && lanes !== "bare" ? tr("走一跳", "One jump")
      : step === 5 ? tr("一起出发", "Race") : step === race ? tr("走一段", "One step") : tr("下一步", "Next step");
    for (const p of presets) {
      p.b.classList.toggle("on", mask === p.bits);
      p.b.setAttribute("aria-pressed", String(mask === p.bits));
      p.b.style.flex = "1";
    }
    strips.buttons.forEach((b, i) => {
      const removed = mask & (1 << i);
      b.setAttribute("aria-label", removed ? tr(`装回第 ${i + 1} 段髓鞘`, `Restore wrap ${i + 1}`)
        : tr(`拆掉第 ${i + 1} 段髓鞘`, `Remove wrap ${i + 1}`));
    });
  }

  function advance(to: number, duration: number) {
    goal = to;
    fraction = 0;
    speed = (goal - tick) / duration;
    play.modelSpeed(speed * DT);
    moving = goal > tick && !still;
    if (!moving) tick = goal;
    draw();
  }

  function teach(i: number) {
    step = i;
    focus = 1;
    tick = i === 2 || i === 5 ? stops[i - 1] : 0;
    layout();
    if (i < race) return advance(stops[i], 1.2);
    if (play.isPlaying()) playRace();
    else jump();
  }

  function changeMask(bits: number) {
    if (mask === bits) return;
    mask = bits;
    trial = mask ? record(mask, pulse) : intact;
    lower = mask ? history(trial) : reference;
  }

  function rerun(bits: number) {
    changeMask(bits);
    tick = 0;
    focus = 1;
    layout();
    if (still) {
      tick = trial.end;
      finish();
    } else play.set(true);
  }

  function playRace() {
    if (tick === trial.end) { tick = 0; focus = 1; }
    advance(trial.end, (trial.end - tick) * DT / 1.7);
    if (still) finish();
  }

  function jump() {
    if (tick === trial.end) tick = 0;
    const sites = lanes === "bare" ? bare.sites : trial.sites;
    for (let i = 1; i <= 6; i++) {
      const site = sites[i], end = site.crossings[0] || site.peak;
      if (tick < end) {
        focus = i;
        return advance(end, 0.72);
      }
      if (!site.crossings.length) break;
    }
    advance(trial.end, 1.25);
    if (still) finish();
  }

  function inspect(i: number) {
    play.set(false);
    focus = i;
    if (tick === trial.end) tick = trial.sites[i].peak;
    draw();
  }

  const blocked = () => trial.sites.findIndex(site => site.crossings.length === 0);
  function finish() {
    play.set(false);
    free = true;
    focus = lanes !== "bare" && blocked() > 0 ? blocked() : 6;
    layout();
    draw();
  }

  function narration() {
    if (step < race) return `${stepText(step + 1, race)} · ${notes[step]}`;
    const failed = lanes === "bare" ? -1 : blocked();
    if (failed > 0 && tick >= trial.sites[failed].peak) {
      const peak = voltage(trial.value(failed, trial.sites[failed].peak));
      if (mask === 63) return tr("下面六段都拆了，原来包着的地方没长出新通道，仍然只有缺口能放电。",
        "All six wraps are gone, but no new channels appeared underneath. Only the old gaps can fire.");
      return tr(`第 ${failed} 个缺口只升到 ${peak} 毫伏，没能接着放电。点虚线补回一段试试。`,
        `Gap ${failed} only reached ${peak} mV. The wave died there. Tap a dashed wrap to put it back.`);
    }
    if (tick === trial.end) {
      if (lanes === "bare") return tr("上面沿路都有通道，电压一处处升过零，点“只上”换一根试。", "The bare fibre can fire all along its length. Tap Top to switch fibres.");
      if (lanes === "wrapped") return tr("下方的信号传到了，点“只下”再让两根一起出发。", "The lower signal arrived. Tap Lower to race both fibres again.");
      if (!mask) {
        const first = trial.sites[6].crossings[0] < bare.sites[6].crossings[0]
          ? tr("下方先到！", "The lower fibre won. ") : tr("上方先到！", "The upper fibre won. ");
        return first + tr("点金色髓鞘拆下或装回，只拆两段，能让电极等不到信号吗？",
          "Tap gold wraps to remove or replace them. Can you stop the wave by removing just two?");
      }
      if ((mask & (mask - 1)) && !(mask & (mask >> 1))) {
        return tr("信号传到了！两处损伤之间的缺口又放了电，电流有了新的来源。再试试相邻两处。",
          "It got through! A gap between missing wraps fired, supplying fresh current. Now try neighbouring wraps.");
      }
      return tr("信号传到了，试试拆掉相邻的两段，缺口还能接上吗？",
        "The signal got through. What if you remove two neighbouring wraps?");
    }
    if (lanes === "bare") return tr("只刺激上面一根，看裸纤维上的门怎样接连打开。", "Only the top fibre was stimulated. Watch its channels open in turn.");
    if (lanes === "wrapped") return tr("只刺激下面一根，点编号能看清那个缺口的门和电压。", "Only the lower fibre was stimulated. Tap a number to inspect a gap.");
    if (!moving) return tr(`同时出发，放大的是第 ${focus} 个缺口，按“走一跳”接着看，或点别的编号。`,
      `Both started together. Gap ${focus} is enlarged. Take one jump or tap another number.`);
    return tr("两根同时出发，看同样远的两支电极什么时候记下放电。", "Both start together. Watch the two probes, the same distance away, for the first signs of firing.");
  }

  const key = [
    { color: C.energy, label: tr("钠进", "Sodium") },
    { color: K, label: tr("钾出", "Potassium"), shape: "square" as const },
    { color: C.ink, label: tr("升过零", "0 mV ↑") },
  ];

  const compactKey = key.map((k, i) => ({ ...k, label: ["Na⁺", "K⁺", k.label][i] }));

  function draw() {
    const { ctx, w, h } = s;
    const { first, second, plot, x, pitch, select } = geometry();
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const large = w >= 290 && !!el.closest(".classroom");
    if (large && step === race) label(ctx, tr("时间往下走 ↓", "Time runs down ↓"), 10, 14, { size: 14 });
    else legend(ctx, w < 315 ? compactKey : key, 10, 14, w - 80, 11);
    label(ctx, clock(tick), w - 10, 14, { align: "right", size: large && step === race ? 15 : 12, weight: 600 });
    const onlyBare = step < 3;
    const bareTime = onlyBare || step === race && lanes !== "wrapped" ? tick : 0;
    const lowerTime = step >= 4 && lanes !== "bare" ? tick : 0;
    function lanePicture(wrapped: boolean, y: number, data: Trial, t: number, on: boolean) {
      const hit = data.sites[6].crossings[0];
      const status = !on ? tr("未刺激", "At rest") : hit <= t ? tr(`电极 · ${clock(hit)}`, `Probe · ${clock(hit)}`)
        : t === data.end ? tr("电极没等到", "No signal") : tr("电极在等", "Probe waiting");
      label(ctx, wrapped ? tr("下方纤维", "Lower fibre") : tr("裸纤维", "Bare fibre"), 10, y - 28, { weight: 600, size: large ? 15 : 13 });
      label(ctx, status, w - 10, y - 28, { weight: 600, align: "right", size: large ? 16 : 12, halo: false });
      fibre(ctx, x, y, pitch, data, t, wrapped, mask, wrap, step === 3);
      const paint = wrapped ? lower : upper;
      const depth = onlyBare ? 2 * plot + 30 : plot;
      paint(ctx, t, x, y + 25, pitch * 6, depth);
      label(ctx, tr("毫秒", "ms"), x - (large ? 2 : 5), y + 25 + depth * 0.5 + 17, { align: "right", size: large ? 13 : 11 });
    }
    lanePicture(false, first, bare, bareTime, step < 3 || step === race && lanes !== "wrapped");
    if (!onlyBare) lanePicture(true, second, trial, lowerTime, step >= 4 && lanes !== "bare");
    if (onlyBare) {
      const y = select - 42;
      label(ctx, tr("把前面这一段放大看", "Closer look at the first stretch"), 12, y - 33, { weight: 600 });
      const dx = pitch * 6 / SPAN;
      for (let i = 0; i <= SPAN; i++) {
        const v = bare.voltage[bareTime * WIDTH + i];
        ctx.fillStyle = tint(v);
        ctx.fillRect(x + i * dx - 3, y - 8, i === SPAN ? 6 : dx + 0.3, 16);
        ctx.fillStyle = C.machine;
        ctx.fillRect(x + i * dx - 2, y - 13, 4, 9);
      }
      ctx.fillStyle = C.membrane;
      ctx.fillRect(x, y - 9, pitch * 6, 2);
      ctx.fillRect(x, y + 8, pitch * 6, 2);
      const dv = bare.value(0, tick) - bare.value(1, tick);
      if (Math.abs(dv) > 2) {
        const mid = x + pitch * 3, d = pitch * 1.4 * Math.sign(dv);
        arrow(ctx, mid - d, y, mid + d, y, C.inkSoft, 1.6);
      }
      label(ctx, tr("刺激处", "Stimulus"), x, y + 23);
      label(ctx, tr("观察处", "Recording site"), x + pitch * 6, y + 23, { align: "right" });
    } else if (step > 3 && lanes !== "bare") {
      for (let i = 1; i <= 6; i++) {
        const use = i === focus;
        const px = x + i * pitch;
        dot(ctx, px, select, 10, use ? C.ink : C.card);
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 1;
        ctx.stroke();
        label(ctx, String(i), px, select, { align: "center", color: use ? C.paper : C.ink, weight: 600, size: large ? 15 : 12, halo: false });
      }
      label(ctx, tr("缺口", "Gap"), 10, select, { size: large ? 14 : 11 });
    }
    const bareZoom = onlyBare || lanes === "bare";
    const data = bareZoom ? bare : trial;
    const time = bareZoom ? bareTime : lowerTime;
    const top = select + 25;
    const compare = !bareZoom && mask !== 0;
    const title = bareZoom ? tr("裸膜", "Bare") : step === 3 ? tr("下方纤维", "Lower fibre") : tr(`缺口 ${focus}`, `Gap ${focus}`);
    const value = voltage(data.value(focus, time));
    label(ctx, title + tr(` · ${value} 毫伏`, ` · ${value} mV`), 10, top, { weight: 600, size: large ? 16 : 12 });
    if (compare) label(ctx, tr("灰线 · 完好时", "Grey · intact"), w - 10, top, { align: "right", size: large ? 13 : 11 });
    const cy = (h + top) / 2;
    ctx.fillStyle = C.water;
    ctx.fillRect(9, cy - 28, 76, 28);
    ctx.fillStyle = C.membrane;
    for (const side of [-1, 1]) ctx.fillRect(9, cy + side * 6 - 1.5, 76, 3);
    gates(ctx, data, time, focus, 47, cy, 17);
    ion(ctx, 16, cy - 20, true);
    ion(ctx, 76, cy + 20, false);
    const X = (t: number) => 116 + (w - 130) * t / data.end;
    const Y = (v: number) => h - 24 - (v + 80) / 130 * (h - top - 39);
    for (const v of [40, 0, -65]) {
      label(ctx, String(v), 112, Y(v), { align: "right", size: 11, halo: false });
      ctx.fillStyle = C.line;
      ctx.fillRect(116, Y(v), w - 130, 1);
    }
    function curve(a: Trial, to: number, reference: boolean) {
      ctx.strokeStyle = reference ? C.muted : C.proton;
      ctx.lineWidth = reference ? 1.3 : 2.5;
      ctx.beginPath();
      for (let t = 0; t <= to; t++) ctx.lineTo(X(t), Y(a.value(focus, t)));
      ctx.stroke();
    }
    if (compare) curve(intact, data.end, true);
    curve(data, time, false);
    const site = data.sites[focus];
    if (compare && !site.crossings.length && time >= site.peak) {
      const px = X(site.peak), py = Y(data.value(focus, site.peak));
      dot(ctx, px, py, 4, C.paper);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    dot(ctx, X(time), Y(data.value(focus, time)), 3, C.ink);
    label(ctx, "0", X(0), h - 11, { size: 11 });
    label(ctx, tr("12 毫秒", "12 ms"), X(data.end), h - 11, { align: "right", size: 11 });
    if (step < race || tick !== trial.end) {
      report(title + tr(` · ${value} 毫伏`, ` · ${value} mV`));
    } else if (lanes === "bare") {
      report(tr("上方电极 · ", "Upper probe · ") + clock(bare.sites[6].crossings[0]));
    } else {
      const missed = blocked();
      report(missed > 0 ? tr(`第 ${missed} 个缺口没放电，电极没等到`, `Gap ${missed} failed. No signal at the probe.`)
        : tr("下方电极 · ", "Lower probe · ") + clock(trial.sites[6].crossings[0]));
    }
    const text = narration();
    if (text !== last) out.textContent = last = text;
  }

  play.animate(host, dt => {
    if (moving) {
      fraction += dt * speed;
      tick = Math.min(goal, tick + Math.floor(fraction));
      fraction %= 1;
      moving = tick !== goal;
      if (tick === trial.end) return finish();
      draw();
    } else if (step < race && play.isPlaying() && play.read(dt)) teach(step + 1);
  }, () => moving);
  teach(0);
  guide(el, (part, at, previous) => {
    if (previous < 0) {
      play.set(false);
      lanes = "both";
      step = Math.min(part, race);
      changeMask(part === 7 ? 18 : part === 8 || part === 9 ? 12 : 0);
    }
    free = part > race || part === race && at === 1000;
    focus = 1;
    if (step < race) {
      const start = step === 2 || step === 5 ? stops[step - 1] : 0;
      goal = stops[step];
      tick = Math.round(start + (goal - start) * at / 1000);
    } else {
      tick = Math.round(trial.end * at / 1000);
      if (at === 1000) focus = blocked() > 0 ? blocked() : 6;
      if (part === 9) {
        focus = 3;
        tick = trial.sites[focus].peak;
      }
    }
    layout();
    draw();
  });
}

/** The blue membrane continues under every layer. Sparse gates stay at the
 * original gaps even after all the wraps have been lifted off. */
function fibre(ctx: Pen, x: number, y: number, pitch: number, data: Trial, t: number,
  wrapped: boolean, mask: number, wrap: HTMLCanvasElement, firstOnly: boolean) {
  const dx = pitch / SPAN;
  for (let j = 0; j <= LAST; j++) {
    ctx.fillStyle = tint(data.voltage[t * WIDTH + j]);
    ctx.fillRect(x + (j - 0.5) * dx, y - 7, dx + 0.5, 14);
  }
  for (const side of [-1, 1]) {
    ctx.fillStyle = C.membrane;
    ctx.fillRect(x - 4, y + side * 7 - 1.5, pitch * 6 + 8, 3);
    ctx.fillStyle = C.water;
    ctx.fillRect(x - 4, y + side * 7, pitch * 6 + 8, 0.7);
    if (!wrapped) continue;
    for (let i = 0; i < (firstOnly ? 1 : 6); i++) {
      const px = x + pitch * i + 5;
      if (mask & (1 << i)) {
        ctx.strokeStyle = C.machine;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(px, y + side * 16);
        ctx.lineTo(px + pitch - 10, y + side * 16);
        ctx.stroke();
        ctx.setLineDash([]);
      } else ctx.drawImage(wrap, px - 1, y + side * 13 - 7, pitch - 8, 14);
    }
  }
  for (let j = 0; j <= LAST; j += wrapped ? SPAN : 3) {
    if (wrapped && firstOnly && j > SPAN) break;
    const px = x + j * dx, v = data.voltage[t * WIDTH + j];
    const d = v > -30 ? 2.6 : 1.3;
    ctx.fillStyle = C.machine;
    for (const side of [-1, 1]) {
      ctx.fillRect(px - d - 1, y + side * 7 - 4.5, 2, 9);
      ctx.fillRect(px + d - 1, y + side * 7 - 4.5, 2, 9);
    }
    if (j % SPAN) continue;
    const site = data.sites[j / SPAN];
    const phase = (t % 22) / 22;
    if (site.m[t] ** 3 * site.h[t] > 0.07) ion(ctx, px, y - 17 + 16 * phase, true);
    if (site.n[t] ** 4 > 0.09) ion(ctx, px, y + 1 + 16 * phase, false);
  }
  const probe = x + 6 * pitch;
  ctx.fillStyle = needle;
  ctx.fillRect(probe - 0.9, y - 21, 1.8, 21);
  dot(ctx, probe, y, 3.8, C.paper);
  dot(ctx, probe, y, 2.9, data.sites[6].crossings[0] <= t ? C.proton : C.ink);
}
