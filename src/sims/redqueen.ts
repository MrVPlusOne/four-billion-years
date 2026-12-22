import { stepPlayer } from "./step-player";
import { dot } from "./illustration";
import { tr } from "../i18n";
import { button, C, easeInOut, guide, label, markRestart, PEN, readout, reducedMotion, row, slider, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { specimens } from "./redqueen-art";
import { chase, matchRate, type Rules } from "./redqueen-model";

const last = 60;
function pct(v: number) {
  if (v > 0 && v < 0.005) return "<1%";
  if (v < 1 && v >= 0.995) return ">99%";
  return Math.round(v * 100) + "%";
}
const roundName = (n: number) => tr(`第 ${n} 轮`, `Round ${n}`);

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 350, tr("一把钥匙试三把锁", "One key, three locks"));
  const { host, ctx } = f, canvas = ctx.canvas;
  canvas.style.background = C.paper;
  const art = specimens(ctx), still = reducedMotion();
  const names = [tr("双圆口", "Two round"), tr("左圆右尖", "Round, point"), tr("左尖右圆", "Point, round"), tr("双尖口", "Two points")];
  const rules = { single: false, clone: false, fixed: false };
  const baseline = chase(rules, last);
  const oneType = chase({ ...rules, single: true }, 1);
  const steps = [
    tr("红钥匙有两个圆齿，试试它能开下面哪把锁。", "Which of the three locks will take this key with two round teeth?"),
    tr("左边的圆齿对上了，右边却卡在尖口上。", "The left tooth fits, but the right catches on the pointed slot."),
    tr("换把锁，右边对上了，这回卡在左边。", "Now the right tooth fits, but the left gets stuck."),
    tr("两个缺口都吻合，钥匙才插得进去。", "The key slips in only when both teeth fit."),
    tr("双圆口的锁多，拿这把钥匙随便试一把，开锁的机会就大。", "With so many round slots, this key has a good chance of opening a random lock."),
    tr("开得了锁的寄生虫留下的后代多，双圆齿钥匙的比例就上去了。", "Parasites that get in leave more offspring, so keys with two round teeth gain ground."),
    tr("这样的钥匙多了，带双圆口锁的宿主就更难活下来。", "As those keys spread, hosts with two round slots are less likely to survive."),
    tr("左右两边各挑一把锁照着抄，起初只有圆口，怎么拼也还是圆口。", "Each slot can come from either parent, but here every slot is round."),
    tr("放回双尖口的锁，左右各取一半，就拼出了新花样。", "Put the pointed slots back in and a single shuffle can make a new combination."),
  ];
  let rounds = baseline, step = 0, selected = 0, today = 0, past = 0;
  let progress = 1, wait = 0, paused = false;
  const free = () => step === steps.length;
  const first = () => Math.max(0, today - 24);
  const fit = (r: number) => matchRate(rounds[today].keys, rounds[r].locks);

  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  host.prepend(out);
  const track = row(host);
  const seek = slider(track, {
    label: tr("锁的轮次", "Round for locks"), min: 0, max: 6, step: 1, value: 6, fmt: roundName,
    onInput: r => {
      if (play.isPlaying()) play.set(false);
      progress = 1;
      past = r;
      update();
    },
  }).input;
  // The article puts the track under the time axis. The lecture moves
  // it above the picture, so it also needs its own up-to-date round.
  const lockRound = track.querySelector<HTMLElement>(".slider-value")!;
  seek.setAttribute("aria-label", tr("只换锁的轮次，钥匙留在今天", "Change the round for locks, keeping today’s keys"));
  seek.style.cssText = "width:100%;min-width:0;height:40px;margin:0";
  track.style.cssText = "margin:0 auto;max-width:476px;width:100%";
  seek.parentElement!.style.cssText = "width:100%;padding:0 1.5% 0 10.5%";
  track.querySelectorAll("span").forEach(s => s.hidden = true);

  const controls = row(host);
  const play = stepPlayer(controls, false, on => {
    if (el.dataset.lectureStep !== undefined) return;
    paused = !on;
    if (on && progress === 1) advance();
    else if (!on && step > 0) {
      out.textContent = note();
      f.redraw();
    }
  });
  const playControl = controls.querySelector("button")!;
  playControl.dataset.action = "run";
  const next = button(controls, "", () => { play.set(false); advance(); }, "btn-primary");
  const rewind = button(controls, tr("第 0 轮", "Round 0"), () => {
    play.set(false);
    progress = 1;
    today = past = 0;
    update();
  });
  const restart = button(controls, tr("↺ 从头看", "↺ Replay"), () => {
    play.set(false);
    progress = 1;
    step = selected = today = past = 0;
    rules.single = rules.clone = rules.fixed = false;
    rounds = baseline;
    update();
  });
  markRestart(restart, true);
  const choices = row(host);
  const options: [keyof Rules, string, string][] = [
    ["single", tr("起初只留圆口", "One type"), tr("起初只留双圆口的锁", "Start with round slots only")],
    ["clone", tr("整把克隆", "Clone locks"), tr("整把锁传下去，不洗牌", "Copy whole locks without shuffling")],
    ["fixed", tr("固定钥匙", "Fixed keys"), tr("钥匙比例固定在起点", "Keep keys at their original frequencies")],
  ];
  const toggles = options.map(([rule, text, title]) => {
    const b = button(choices, text, () => {
      play.set(false);
      rules[rule] = !rules[rule];
      rounds = chase(rules, last);
      update();
    });
    b.title = title;
    b.setAttribute("aria-label", title);
    return b;
  });
  next.dataset.action = "advance";
  rewind.dataset.action = "restart";
  track.classList.add("experiment-controls");
  toggles.forEach((button, i) => button.dataset.action = options[i][0]);
  for (const group of [controls, choices]) {
    group.style.gap = "6px";
    group.querySelectorAll("button").forEach(b => {
      b.style.cssText = "min-height:40px;padding:6px;flex:auto";
    });
  }

  function advance() {
    const entering = step === steps.length - 1;
    if (free()) today++;
    else {
      step++;
      if (step === 5) today = 2;
      if (step === 6) today = 6;
    }
    past = today;
    paused = false;
    progress = still || entering ? 1 : 0;
    wait = 0;
    if (entering || today === last) { progress = 1; play.set(false); }
    update();
  }

  function note() {
    if (!free()) return stepText(step + 1, steps.length) + " · " + steps[step];
    if (past !== today) {
      const here = fit(today), there = fit(past);
      let best = here;
      for (let i = first(); i < today; i++) best = Math.max(best, fit(i));
      const prefix = best === there && there > here ? tr("找到了！", "Best in view! ") : "";
      return prefix + tr(`同一批钥匙，配今天的锁能开 ${pct(here)}，配第 ${past} 轮的锁能开 ${pct(there)}。`,
        `The same keys fit ${pct(here)} of today’s locks and ${pct(there)} of locks from round ${past}.`);
    }
    if (rules.single) return tr("起初只有圆口，怎么洗也洗不出尖口。", "Starting with round slots alone, no amount of shuffling makes a point.");
    if (rules.fixed) return tr("钥匙的比例一直跟起初一样，看看锁的比例怎么变。", "The keys stay in their original proportions. Watch what happens to the locks.");
    if (rules.clone) return tr("整把锁照样复制，起初没有的组合就不会出现。", "Cloning copies a whole lock. A combination missing at the start can’t appear.");
    if (!today) return tr("回到起点，点一把锁，再往前走一轮。", "Back at the start. Pick a lock and step forward one round.");
    return play.isPlaying()
      ? tr("点一把锁，蓝实线跟着它，红虚线跟着配套的钥匙。", "Tap a lock to follow it in solid blue and its key in dashed red.")
      : tr("点锁看曲线，往回拖试试哪轮的锁最好开。下排每换一项，都从起点重算。",
        "Tap a lock to trace it. Drag back to find the best fit. Each switch replays from the start.");
  }

  function update() {
    const live = free();
    const text = note();
    if (out.textContent !== text) out.textContent = text;
    next.textContent = live ? tr("下一轮", "Step") : step === steps.length - 1 ? tr("自己试", "Try it") : tr("下一步", "Next");
    next.disabled = today === last;
    playControl.disabled = today === last;
    rewind.style.display = live ? "" : "none";
    rewind.disabled = !today;
    track.style.display = choices.style.display = live ? "flex" : "none";
    seek.min = String(first());
    seek.max = String(today);
    seek.value = String(past);
    seek.disabled = !today;
    lockRound.textContent = roundName(past);
    seek.setAttribute("aria-valuetext", lockRound.textContent);
    toggles.forEach((b, i) => {
      const on = rules[options[i][0]];
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
    canvas.tabIndex = live ? 0 : -1;
    canvas.style.cursor = live ? "pointer" : "";
    const match = pct(fit(past));
    canvas.setAttribute("aria-label", live || step === 5 || step === 6
      ? tr(`${names[selected]}，第 ${today} 轮的配套钥匙占 ${pct(rounds[today].keys[selected])}，第 ${past} 轮的锁占 ${pct(rounds[past].locks[selected])}。随机配对有 ${match} 能打开。`,
        `${names[selected]}. Matching keys in round ${today}, ${pct(rounds[today].keys[selected])}. Locks in round ${past}, ${pct(rounds[past].locks[selected])}. Overall match ${match}.`)
        + (live ? tr("左右键换锁。", " Use left and right arrows to select a lock.") : "")
      : steps[step]);
    f.redraw();
  }

  canvas.addEventListener("click", event => {
    if (!free()) return;
    const [x, y] = f.point(event);
    if (y > 142 || x < 50 || x >= 330) return;
    selected = Math.floor((x - 50) / 70);
    update();
  });
  canvas.addEventListener("keydown", event => {
    if (!free() || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    selected = (selected + (event.key === "ArrowLeft" ? 3 : 1)) % 4;
    update();
  });

  function draw() {
    ctx.lineCap = ctx.lineJoin = "round";
    if (step < 4) art.attempt(step, progress);
    else if (step === 4) art.sample(baseline[0], baseline[1], progress);
    else if (step === 7 || step === 8) art.shuffle(step === 7, step === 7 ? oneType[1] : baseline[1], easeInOut(progress));
    else dashboard();
  }

  function dashboard() {
    const start = free() ? Math.max(0, today - 1) : step === 5 ? 0 : 2;
    const at = start + (today - start) * easeInOut(progress);
    const r = Math.round(at), h = past === today ? r : past;
    const keys = rounds[r].keys, locks = rounds[h].locks;
    const blue = C.electron, red = C.selfish;
    const bold = { weight: 600, size: 14, halo: false } as const;
    const centre = { ...bold, align: "center" } as const;
    f.box(7, 76, 326, 67, C.water, 7);
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(52 + selected * 70, 6, 66, 136, 7);
    ctx.stroke();
    label(ctx, tr("钥匙", "Keys"), 10, 32, bold);
    label(ctx, tr("锁", "Locks"), 10, 105, bold);
    f.text(tr(`${r} 轮`, `R ${r}`), 10, 53, 13, "left");
    f.text(tr(`${h} 轮`, `R ${h}`), 10, 126, 13, "left");
    function bar(x: number, y: number, v: number, ink: string) {
      ctx.fillStyle = C.line;
      ctx.fillRect(x - 25, y, 50, 5);
      ctx.fillStyle = ink;
      ctx.fillRect(x - 25, y, 50 * v, 5);
    }
    for (let i = 0; i < 4; i++) {
      const x = 85 + i * 70;
      art.key(x + 5, 22, i, 0.83);
      art.lock(x, 103, i, 0.91);
      label(ctx, pct(keys[i]), x, 48, centre);
      label(ctx, pct(locks[i]), x, 128, centre);
      bar(x, 63, keys[i], red);
      bar(x, 78, locks[i], blue);
    }
    label(ctx, tr("随机配对，能开锁的占", "Random pairs that fit"), 11, 166, bold);
    label(ctx, pct(matchRate(keys, locks)), 328, 165, { ...bold, size: 24, align: "right" });
    f.line([[11, 188], [329, 188]], C.line, 1);
    label(ctx, names[selected], 11, 209, bold);
    f.line([[120, 209], [141, 209]], blue, PEN.emphasis);
    f.text(tr("锁", "Locks"), 148, 209, 13, "left");
    ctx.setLineDash([5, 4]);
    f.line([[208, 209], [231, 209]], red, PEN.emphasis);
    ctx.setLineDash([]);
    f.text(tr("配套钥匙", "Matching keys"), 237, 209, 13, "left");
    const lockAt = past === today ? at : past;
    const x = (i: number) => 44 + 282 * (i - first()) / Math.max(1, today - first());
    const y = (v: number) => 316 - 83 * v;
    for (const v of [0, 0.5, 1]) {
      f.text(pct(v), 38, y(v), 12, "right");
      f.line([[44, y(v)], [326, y(v)]], C.line, 1);
    }
    ctx.setLineDash([2, 4]);
    f.line([[x(lockAt), 232], [x(lockAt), 316]], blue, 1);
    ctx.setLineDash([]);
    for (const side of ["locks", "keys"] as const) {
      const ink = side === "locks" ? blue : red;
      const v = (i: number) => rounds[i][side][selected];
      const end = Math.floor(at);
      const tip = end === today ? v(end) : v(end) + (at - end) * (v(end + 1) - v(end));
      const stop = side === "locks" ? lockAt : at;
      const mark = stop === at ? tip : v(past);
      ctx.strokeStyle = ink;
      ctx.lineWidth = PEN.emphasis;
      if (side === "keys") ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let i = first(); i <= end; i++) ctx.lineTo(x(i), y(v(i)));
      if (end < today) ctx.lineTo(x(at), y(tip));
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, x(stop), y(mark), 5, C.paper);
      dot(ctx, x(stop), y(mark), 3.8, ink);
    }
    f.text(roundName(first()), 44, 337, 13, "left");
    if (free() && today) f.text(tr("只拖回锁的轮次", "Drag locks back"), 185, 337, 13);
    if (today) f.text(roundName(today), 326, 337, 13, "right");
  }

  f.drawWith(draw);
  update();
  guide(el, (part, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      paused = false;
      wait = 0;
      step = Math.min(part, steps.length);
      // Keep following the same column through the three rule changes.
      selected = part >= 10 ? 1 : 0;
      rules.single = part === 11;
      rules.clone = part === 12;
      rules.fixed = part === 13;
      rounds = part >= 11 && part <= 13 ? chase(rules, last) : baseline;
    }
    // Compare old locks with a fixed set of keys. Rule switches replay
    // the population from round zero, never from an edited mid-run sample.
    today = part === 14 ? tick : step < 5 ? 0 : step === 5 ? 2 : 6;
    if (part === 14) play.set(tick > 0 && tick < 12);
    past = free() && part !== 14 ? tick : today;
    progress = free() ? 1 : tick / 100;
    update();
  });
  play.animate(host, dt => {
    if (paused) return;
    if (progress < 1) {
      const duration = free() ? 0.42 : step === 5 || step === 6 ? 1.65 : 0.75;
      progress = Math.min(1, progress + dt / duration);
      f.redraw();
    } else if (play.isPlaying()) {
      if (free() ? (wait += dt) >= 0.55 : play.read(dt)) advance();
    }
  }, () => !paused && progress < 1);
}
