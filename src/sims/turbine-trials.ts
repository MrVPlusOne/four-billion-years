import { seeded } from "./random";
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, C, guide as teach, label, markRestart, readout, reducedMotion, row, segmented, stage, stepDots, stepText, wash } from "./lib";
import { dot, line, plate } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";
import { rotorArt } from "./turbine-art";
import { netSteps, rotorBatch, TRIES, type Outside } from "./turbine-model";

const signed = (n: number, digits = 0) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(digits);

export function rotorTrials(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const f = molecularFigure(host, 380, el.querySelector("figcaption")!.textContent!);
  f.host.className = "rotor-plate experiment-plate";
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const paint = rotorArt(f);
  const batch = rotorBatch(), first = batch.paths[0];
  const results = row(host, "rotor-results");
  const plot = traces(results, batch);
  const still = reducedMotion();
  // The first turn ends where it started. Disconnect the head before
  // reversing, then let the marked slot catch and lose the same proton.
  const guide = [
    [0, tr("盯住黑圈里的空槽，两条水道各通一侧，彼此不通。", "Follow the circled slot between two channels, one opening outside, the other inside.")],
    [0, tr("乱撞让转子来回晃，可带负电的空槽很难挤进油层。", "The rotor rocks, but the negative charge on an empty slot keeps it out of the oil.")],
    [1, tr("外侧质子多，这次黑圈里的槽先接到一个，正负电荷刚好抵消。", "Protons are plentiful outside, and one slips into the marked slot, cancelling its charge.")],
    [2, tr("黑圈转进油层，另一个带着质子的槽转到了内侧出口。", "The marked slot swings into the oil, bringing a different loaded slot to the inner exit.")],
    [3, tr("出口的槽放走了质子，内侧质子少，它不容易再接到一个。", "That slot lets go of its proton, and there are few inside to take its place.")],
    [21, tr("再走六格，黑圈里的质子绕了将近一圈，才从内侧离开。", "Six more steps carry the marked proton almost a full turn before it leaves on the inside.")],
    [24, tr("黑圈回到入口，这一圈送过 8 个质子，整台涡轮放出 3 个 ATP。", "The ring is back at the entry after one turn, with 8 protons across and 3 ATP released.")],
    [24, tr("现在卸下造 ATP 的头，让两侧质子一样多，从零开始数。", "Now take off the ATP-making head, even out the protons and start counting from zero.")],
    [23, tr("这次内侧先来一个质子，刚空出来的槽又能转进油层了。", "A proton binds from inside this time, so the newly filled slot can slip back into the oil.")],
    [22, tr("转子退了一格，黑圈里的空槽跟着回到内侧。", "The rotor steps back, carrying the empty marked slot to the inner channel.")],
    [21, tr("另一个槽把质子放到外侧，刚才那一格就这样倒着走完了。", "Another slot releases its proton outside, completing the exchange in reverse.")],
    [20, tr("黑圈里的槽也从内侧接到了质子，这回还会退吗？", "The marked slot takes a proton from the inner channel, but will the rotor step back?")],
    [21, tr("这个质子原路跑了回去，转子一格也没挪。", "The proton slips back out the way it came, without turning the rotor at all.")],
  ] as const;
  const last = guide.length - 1;
  let live = false, many = false, fast = false, manual = false;
  let outside: Outside = 4;
  let step = 0, progress = 1, origin = 0;
  const controls = row(host), choices = row(results);
  const play = stepPlayer(controls, false, on => {
    if (!on) {
      if (live) plot.describe(shown(), many);
      return;
    }
    manual = false;
    if (progress === 1) advance();
  });
  const back = button(controls, tr("上一步", "Back"), () => stopAt(step - 1));
  const next = button(controls, "", () => {
    play.set(false);
    fast = false;
    if (step === end()) return stopAt(0);
    if (live && !manual) step = shown();
    manual = true;
    advance();
  }, "btn-primary");
  const trial = button(controls, tr("自己试", "Try it"), () => {
    origin = 3 * netSteps(guide[step][0]);
    live = true;
    many = false;
    layout();
    batch.run(outside, false);
    plot.prepare(many);
    stopAt(0);
  });
  const run = button(controls, tr("快进到 120", "To 120"), () => {
    if (still) return stopAt(TRIES);
    fast = true;
    play.set(true);
    describe();
  });
  const fresh = button(controls, tr("换一批", "New set"), () => {
    batch.run(outside, true);
    plot.prepare(many);
    stopAt(shown());
  });
  const demo = button(controls, tr("示范", "Demo"), () => {
    live = false;
    layout();
    gradient.set(4);
    stopAt(0);
  });
  const gradient = segmented<Outside>(choices, "", [
    { label: tr("外侧多", "More outside"), value: 7 },
    { label: tr("两侧一样多", "Equal sides"), value: 4 },
    { label: tr("内侧多", "More inside"), value: 1 },
  ], outside, v => {
    outside = v;
    if (!live) return;
    batch.run(v, false);
    plot.prepare(many);
    stopAt(shown());
  });
  const group = button(choices, "", () => {
    many = !many;
    plot.prepare(many);
    describe();
  });
  const out = readout(host);
  host.prepend(out);
  out.setAttribute("aria-live", "polite");
  const note = row(host, "experiment-note");
  group.dataset.action = "many";
  trial.dataset.action = "experiment";
  fresh.dataset.action = "fresh";
  note.style.cssText = "margin-top:6px;font-size:13px;line-height:1.6;color:var(--ink-soft)";
  note.textContent = tr("这里只看两个水道口，用橙点个数表示先接到质子的机会，概率是举例用的。改浓度沿用同一批随机数，点「换一批」才重抽。", "In this simplified model the orange dots give the odds of binding first at either opening. Only “New set” changes the random draws.");
  for (const r of [controls, choices]) r.style.gap = "5px";
  for (const b of host.querySelectorAll("button")) {
    b.style.minWidth = b.style.minHeight = "40px";
    b.style.paddingInline = "5px";
    b.style.fontSize = "13px";
  }
  markRestart(demo, true);

  function end() { return live ? TRIES : last; }
  function shown() { return progress < 0.5 && !still ? step - 1 : step; }

  function stopAt(i: number) {
    play.set(false);
    fast = manual = false;
    step = i;
    progress = 1;
    describe();
  }

  function advance() {
    if (step === end()) step = 0;
    step++;
    progress = still ? 1 : 0;
    if (progress === 1) manual = false;
    describe();
  }

  function layout() {
    back.style.display = trial.style.display = live ? "none" : "";
    run.style.display = fresh.style.display = demo.style.display = live ? "" : "none";
    choices.style.display = live ? "" : "none";
    note.hidden = !live;
    results.hidden = !live;
    host.classList.toggle("comparing", live);
  }

  function describe() {
    const done = step === end();
    back.disabled = !step;
    run.disabled = done;
    fresh.disabled = !step;
    next.textContent = done ? tr("从头看", "Reset") : live ? tr("试一次", "One try") : tr("下一步", "Next");
    markRestart(next, done);
    trial.classList.toggle("btn-primary", done);
    group.textContent = many ? tr("只看一台", "Just 1") : tr("加看 63 台", "Add 63");
    for (const b of gradient.buttons) b.setAttribute("aria-pressed", String(b.classList.contains("on")));
    if (!live) {
      out.textContent = stepText(step + 1, guide.length) + " · " + guide[step][1];
    } else if (fast) {
      out.textContent = many ? tr("黑线跟着上面这台，看看另外 63 条线往哪边散。", "The dark line follows this rotor. Which way do the other 63 spread?") :
        tr("黑线记下这台转子走了多远，往前算正，往回算负。", "The dark line tracks the rotor’s net steps, positive for forwards and negative for backwards.");
    } else if (done) {
      if (!many) out.textContent = tr("只看黑线拿得准吗？再加 63 台看看。", "How much can one trace tell you? Add another 63.");
      else out.textContent = outside === 4 ?
        tr("两侧一样多，换几批看看，黑线和 64 台的平均数哪个更靠近零？", "With equal sides, which tends to land closer to zero over several runs, one rotor or the mean?") :
        tr("把内外两边的质子对调，看看这束线会往哪边偏。", "Swap the concentrations and see which way the bundle leans.");
    } else if (!step) {
      out.textContent = tr("从零开始，黑线记下这台转子走了几格，往前算正，往回算负。", "Start at zero and follow the dark line. Forward steps count as positive, backward steps as negative.");
    } else {
      out.textContent = describeTry(first[step - 1], first[step]);
    }
    ctx.canvas.setAttribute("aria-label", out.textContent);
    if (live) plot.describe(step, many);
    f.redraw();
  }

  f.drawWith(() => {
    ctx.lineCap = ctx.lineJoin = "round";
    const p = still ? 1 : progress;
    if (live) {
      const from = first[Math.max(0, step - 1)], to = first[step];
      const n = shown();
      paint(origin + from + (to - from) * p, outside, "free");
      label(ctx, tr("只看转子", "Rotor alone"), 13, 17, { size: 15, weight: 600 });
      label(ctx, tr(`尝试 ${n} / ${TRIES} 次`, `Tries  ${n} / ${TRIES}`), 326, 17, { size: 14, align: "right" });
      const one = signed(netSteps(first[n])), avg = signed(batch.mean[n], 2);
      line(ctx, "M15 365h18", C.ink, 2.5);
      label(ctx, tr(`这台 ${one} 格`, `This rotor  ${one}`), 39, 365, { weight: 600, size: 14 });
      const comparison = many ? tr(`64 台平均 ${avg} 格`, `Mean of 64  ${avg}`) : tr("净格数 · 逆时针为正", "Net steps · ↺ positive");
      const w = label(ctx, comparison, 324, 365, { align: "right", weight: 600, size: 14 });
      if (many) meanMark(ctx, 314 - w, 365);
      plot.draw(n);
      return;
    }
    const coupled = step < 7;
    const from = guide[Math.max(0, step - 1)][0], to = guide[step][0];
    const time = from + (to - from) * p;
    paint(time, coupled ? 7 : 4, coupled ? "coupled" : "free", step, p);
    const title = coupled ? tr("整机 · 一种可能", "Turbine · One path") : tr("只看转子 · 一种可能", "Rotor · One path");
    label(ctx, title, 13, 17, { size: 14, weight: 600 });
    stepDots(ctx, step + 1, guide.length, 252, 17);
    if (!coupled) {
      const net = signed(netSteps(Math.round(time)) - 8);
      label(ctx, tr(`净转过 ${net} 格`, `Net steps  ${net}`), 16, 365, { size: 14, weight: 600 });
      label(ctx, tr("不带动头部", "Head disconnected"), 324, 365, { align: "right", size: 14 });
    }
  });
  layout();
  describe();
  play.animate(host, dt => {
    if (!manual && !play.isPlaying()) return;
    if (still) {
      if (step === end()) return stopAt(step);
      if (play.read(dt)) advance();
      return;
    }
    const duration = live ? (fast ? 1 / 32 : manual ? 0.65 : 1.55) : (step === 5 ? 8 : manual ? 1 : 3.5);
    progress += dt / duration;
    if (progress < 1) {
      f.redraw();
      return;
    }
    if (step === end() || manual) return stopAt(step);
    if (!fast) return advance();
    while (progress >= 1 && step < TRIES) {
      step++;
      progress--;
    }
    if (progress >= 1) stopAt(TRIES);
    else f.redraw();
  }, () => manual && progress < 1);
  teach(el, (part, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      fast = manual = false;
      live = part > 0;
      many = part >= 2;
      origin = 0;
      layout();
      if (live) {
        // Keep every draw identical across concentrations, including after a seek.
        batch.run(4, true, seeded(411));
        gradient.set(part === 3 ? 7 : part === 4 ? 1 : 4);
      }
    }
    step = live ? tick : Math.ceil(tick / 100);
    progress = live ? 1 : 1 + tick / 100 - step;
    describe();
  });
}

function describeTry(from: number, to: number) {
  if (from === to) return tr("质子还在原来的槽里，这次转子没动。", "The slot holds on to its proton and the rotor stays put.");
  if (netSteps(to) > netSteps(from)) return tr("前进一格，另一个带着质子的槽转到内侧。", "One step forward brings another occupied slot to the inner channel.");
  if (netSteps(to) < netSteps(from)) return tr("后退一格，另一个带着质子的槽转到外侧。", "One step back brings another occupied slot to the outer channel.");
  if (from % 3 === 0) return to > from ? tr("外侧的槽先接到一个质子。", "A proton binds at the outer channel.") : tr("内侧的槽先接到一个质子。", "A proton binds at the inner channel.");
  return to < from ? tr("一个质子从外侧通道离开了。", "A proton escapes to the outside.") : tr("一个质子从内侧通道离开了。", "A proton escapes to the inside.");
}

function meanMark(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = C.inkSoft;
  ctx.fillRect(-4, -4, 8, 8);
  ctx.fillStyle = C.paper;
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
}

// Ink all the paths once per batch, then uncover just the observed prefix.
// The zero line stays in the middle for both directions and both sample sizes.
function traces(host: HTMLElement, batch: ReturnType<typeof rotorBatch>) {
  const h = 126, left = 39, right = 313, mid = 52;
  let limit = 20, n = 0, many = false, dirty = true;
  const s = stage(host, h / 340, h * 1.4, () => { dirty = true; draw(n); }, h / 340);
  const { ctx, canvas } = s;
  canvas.style.background = C.paper;
  const ink = plate(340, h, () => {});
  const c = ink.getContext("2d")!;
  const x = (t: number) => left + (right - left) * t / TRIES;
  const y = (v: number) => mid - 42 * v / limit;
  function prepare(all: boolean) {
    many = all;
    dirty = true;
    limit = 20;
    for (const path of batch.paths) {
      for (const stop of path) limit = Math.max(limit, 5 * Math.ceil(Math.abs(netSteps(stop)) / 5));
    }
    c.clearRect(0, 0, 340, h);
    const faint = wash(C.machine, 0.29);
    for (let i = all ? batch.paths.length - 1 : 0; i >= 0; i--) {
      c.beginPath();
      batch.paths[i].forEach((stop, t) => c.lineTo(x(t), y(netSteps(stop))));
      c.strokeStyle = i ? faint : C.ink;
      c.lineWidth = i ? 1 : 2.5;
      c.stroke();
    }
  }
  function describe(t: number, all: boolean) {
    const one = signed(netSteps(batch.paths[0][t])), avg = signed(batch.mean[t], 2);
    canvas.setAttribute("aria-label", tr(`尝试 ${t} 次，这台净转过 ${one} 格。`, `After ${t} tries, net steps for this rotor: ${one}.`) +
      (all ? tr(`64 台平均 ${avg} 格。`, ` Mean of 64: ${avg}.`) : ""));
  }
  function draw(t: number) {
    if (!dirty && t === n) return;
    dirty = false;
    n = t;
    const one = netSteps(batch.paths[0][t]);
    const scale = Math.min(s.w / 340, s.h / h);
    ctx.clearRect(0, 0, s.w, s.h);
    ctx.save();
    ctx.translate((s.w - 340 * scale) / 2, 0);
    ctx.scale(scale, scale);
    for (const v of [limit, 0, -limit]) {
      label(ctx, signed(v), left - 7, y(v), { align: "right", halo: false });
      ctx.fillStyle = v ? C.line : C.inkSoft;
      ctx.fillRect(left, y(v), right - left, v ? 1 : 1.2);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, x(t), h); ctx.clip();
    ctx.drawImage(ink, 0, 0, 340, h);
    ctx.restore();
    dot(ctx, x(t), y(one), 4.5, C.paper);
    dot(ctx, x(t), y(one), 3.3, C.ink);
    if (many) meanMark(ctx, x(t) + 10, y(batch.mean[t]));
    label(ctx, "0", left, 112, { halo: false });
    label(ctx, tr("↑ 前进　↓ 后退", "↑ forward   ↓ back"), 150, 112, { align: "center", halo: false });
    label(ctx, tr("120 次尝试", "120 tries"), right, 112, { align: "right", halo: false });
    ctx.restore();
  }
  return { canvas, prepare, draw, describe };
}
