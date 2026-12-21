import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, C, easeInOut, guide as guideLecture, markRestart, NARROW, readout, reducedMotion, row, segmented, slider, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { proofArt } from "./trnaproof-art";
import { batchSize, bill, exchange, expected, occupied, outcome, Sample, type Outcome } from "./trnaproof-model";

const enum Beat { Start, Wait, Escort, Spend, Drop, Second, SpendAgain, Join, Lab }
type Mode = "wait" | "keep" | "check";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 356, tr(
    "圈出一个读字口，跟着错配的方块，看它脱落或接上链。", "Follow the square at the circled slot as its carrier falls away or adds it to the chain.",
  ));
  const { canvas } = f.ctx;
  canvas.style.background = C.paper;
  const { mark, title, heading, chamber, wait } = proofArt(f);
  const steps = [
    tr("圈里这个搬运工只差一个字母，带着方块，居然也站稳了。", "The circled carrier is one letter off, yet it holds on with its square cargo."),
    tr("有人掉下来，就有人补上，等久了，错配的比例还是在一成上下浮动。", "Every vacancy fills again, so the share of near-matches keeps bobbing around 10%."),
    tr("回到刚才那个错配，这回护送它的蛋白质手里握着一份 GTP。", "Back to that first near-match, this time with an escort protein holding a GTP."),
    tr("护送蛋白拆开 GTP，变了形，松开了手。", "The escort splits its GTP, changes shape and lets go."),
    tr("方块还没接上，搬运工就掉了，再来得从初选开始，那份 GTP 白花了。", "The carrier falls away, wasting the GTP, and must start over at the first check."),
    tr("另一个错配也过了初选，护送蛋白又带来一份 GTP。", "Another near-match slips past the first check with a fresh GTP on its escort."),
    tr("第二份 GTP 也花掉了，这回是接上快，还是脱落快？", "With a second GTP spent, will the square join before its carrier drops out?"),
    tr("方块抢先接上了，两趟一共花了两份 GTP，还接错了一颗。", "The square wins the race, so two GTP bought just one addition, and it was wrong."),
  ];

  let step: Beat = Beat.Start, progress = 1, elapsed = 0, manual = false;
  // Choose a near-match to magnify, then let even that slot turn over freely.
  let initial = occupied();
  while (!initial.includes(true)) initial = occupied();
  let focus = initial.indexOf(true);
  let firstExchange = exchange(initial);
  let before = initial, slots = firstExchange;
  let mode: Mode = "keep", speed = 0;
  let sample = new Sample(), target = batchSize, ticks = 0;
  const rate = () => mode === "check" ? 9 ** speed : null;
  const guide = row(f.host);
  const play = stepPlayer(guide, false, on => {
    manual = false;
    if (on && progress === 1) go(step + 1);
  });
  const back = button(guide, tr("上一步", "Back"), () => { play.set(false); go(step - 1); });
  const next = button(guide, "", () => { play.set(false); go(step + 1); }, "btn-primary");
  const again = button(guide, tr("再等", "Wait again"), anotherTick);
  next.dataset.action = "advance";
  again.dataset.action = "again";

  const options = row(f.host);
  const modes = segmented<Mode>(options, "", [
    { label: tr("只等", "Wait"), value: "wait" },
    { label: tr("付费不许退", "Pay only"), value: "keep" },
    { label: tr("付费可以退", "Pay + check"), value: "check" },
  ], mode, changeMode);
  const restart = button(options, tr("↺ 从头看", "↺ Restart"), () => {
    go(Beat.Start);
    speedBar.set(0);
  });
  markRestart(restart, true);
  const actions = row(f.host);
  actions.classList.add("experiment-controls");
  const more = button(actions, tr("再等一轮", "Wait another round"), anotherTick);
  const draws = [
    button(actions, tr("一趟", "1 try"), () => draw(1)),
    button(actions, tr("200 趟", "200"), () => draw(batchSize)),
    button(actions, tr("100 批", "100 batches"), () => draw(batchSize * 100)),
  ];
  draws[1].setAttribute("aria-label", tr("一批 200 趟", "One batch of 200 attempts"));
  draws[2].setAttribute("aria-label", tr("看 100 批，每批 200 趟", "100 batches of 200 attempts"));
  draws[2].dataset.action = "many";
  const speedName = (v: number) => v < 0 ? tr("慢", "Slow") : v > 0 ? tr("快", "Fast") : tr("中速", "Medium");
  const speedBar = slider(actions, {
    label: tr("接链", "Join"), min: -1, max: 1, step: 1, value: 0, fmt: speedName,
    onInput: v => {
      speed = v;
      speedBar.input.setAttribute("aria-valuetext", speedName(v));
      if (step === Beat.Lab) replay();
    },
  });
  const speedLabel = speedBar.input.parentElement!;
  speedBar.input.setAttribute("aria-valuetext", speedName(0));
  speedBar.input.style.cssText = "width: 62px; height: 40px; margin: 0";
  speedLabel.style.gap = "4px";
  speedLabel.querySelector<HTMLElement>(".slider-value")!.style.minWidth = "32px";
  for (const group of [guide, options, actions]) group.style.gap = "5px";
  for (const b of f.host.querySelectorAll("button")) {
    b.style.minHeight = "40px";
    b.style.padding = "5px 6px";
    b.style.minWidth = "40px";
  }

  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  if (innerWidth < NARROW) f.host.prepend(out);

  function go(to: Beat, random = Math.random) {
    const free = to === Beat.Lab;
    progress = to > step && !free && !reducedMotion() ? 0 : 1;
    manual = !play.isPlaying();
    step = to;
    elapsed = 0;
    guide.style.display = free ? "none" : "";
    actions.style.display = options.style.display = free ? "" : "none";
    if (free) {
      play.set(false);
      mode = "keep";
      draw(batchSize, random);
      modes.set(mode);
      return;
    }
    if (step === Beat.Start) {
      before = initial;
      slots = firstExchange;
    }
    back.disabled = step === Beat.Start;
    next.textContent = step === Beat.Start ? tr("再等", "Wait") : step === Beat.Join ? tr("试一批", "Try a batch") : tr("下一步", "Next");
    again.style.display = step === Beat.Wait ? "" : "none";
    out.textContent = `${stepText(step + 1, steps.length)} · ${steps[step]}`;
    if (step <= Beat.Wait) describeWait();
    else canvas.setAttribute("aria-label", steps[step]);
    f.redraw();
  }

  function anotherTick() {
    play.set(false);
    before = slots;
    slots = exchange(before);
    progress = reducedMotion() ? 1 : 0;
    manual = true;
    elapsed = 0;
    describeWait();
    f.redraw();
  }

  function changeMode(value: Mode) {
    mode = value;
    for (const b of modes.buttons) b.setAttribute("aria-pressed", String(b.classList.contains("on")));
    more.style.display = mode === "wait" ? "" : "none";
    for (const b of draws) b.style.display = mode === "wait" ? "none" : "";
    speedLabel.style.display = mode === "check" ? "" : "none";
    progress = 1;
    replay();
  }

  function replay() {
    if (mode !== "wait") sample.replay(rate());
    describe();
    f.redraw();
  }

  function draw(n: number, random = Math.random) {
    sample = new Sample();
    target = n;
    ticks = 0;
    sample.add(reducedMotion() ? n : Math.min(n, batchSize), rate(), random);
    describe();
    f.redraw();
  }

  function describeWait() {
    const n = (step === Beat.Start ? initial : slots).filter(Boolean).length;
    canvas.setAttribute("aria-label", tr(`100 个读字口里有 ${n} 个错配，没有花 GTP。`, `${n} ${n === 1 ? "near-match" : "near-matches"} in 100 occupied slots. No GTP spent.`));
  }

  function describe() {
    if (mode === "wait") {
      out.textContent = tr("两种搬运工补位的机会相同，正配停留的时间平均是错配的九倍。", "Either kind is equally likely to fill a vacancy, but matches stay nine times as long on average.");
      describeWait();
      return;
    }
    const c = sample.counts, b = bill(c);
    if (sample.trials.length < target) {
      out.textContent = tr("每批各有 100 个正配和 100 个错配，下面的账一批批往上加。", "Each batch has 100 matches and 100 near-matches. The totals include every batch so far.");
    } else if (b.cost === null) {
      out.textContent = b.spent
        ? tr("花了 GTP 又退回了，一个也没接上，先不算每颗的开销和接错比例。", "GTP spent, then a drop. With no additions there’s no cost per addition or error rate yet.")
        : tr("没过初选，连 GTP 都省了，一个也没接上，两个比值都算不了。", "Nothing passed the first check. No GTP spent and no additions to divide by.");
    } else if (target === 1) {
      out.textContent = c.wrong ? tr("这趟错配带来的方块接上了。", "This time a near-match got its square onto the chain.")
        : tr("这趟接上的是正配带来的氨基酸。", "A match delivered the right amino acid this time.");
    } else if (mode === "keep") {
      out.textContent = tr("花了 GTP 的都接上了，选“付费可以退”，让同一批搬运工再试一次。", "Every carrier that cost a GTP got through. Try “Pay + check” with the same carriers.");
    } else {
      const good = sample.matchesPastFirst - c.right, near = c.returned - good;
      out.textContent = tr(
        `这次退回了 ${good} 个正配和 ${near} 个错配，拖动接链速度，看同一批里谁能留下来。`,
        `The second check turned away ${good} ${good === 1 ? "match" : "matches"} and ${near} ${near === 1 ? "near-match" : "near-matches"}. Change the joining speed to replay the same attempts.`,
      );
    }
    const error = percent(b.error), cost = perJoin(b.cost);
    canvas.setAttribute("aria-label", tr(
      `尝试 ${b.attempts} 趟，初选没过 ${c.miss}，接对 ${c.right}，接错 ${c.wrong}，付费后退回 ${c.returned}，花掉 ${b.spent} 份 GTP。接错占比 ${error}，每颗花费 ${cost}。`,
      `${b.attempts} ${b.attempts === 1 ? "attempt" : "attempts"}, ${c.miss} failed the first check, ${c.right} right, ${c.wrong} wrong, ${c.returned} dropped after payment. ${b.spent} GTP spent. Error rate ${error}, GTP per addition ${cost}.`,
    ));
  }

  function worked() {
    const second = step >= Beat.Second, spending = step === Beat.Spend || step === Beat.SpendAgain;
    const paid = second ? step >= Beat.SpendAgain : step >= Beat.Spend;
    const spent = Number(second) + Number(paid);
    heading(second ? tr("第二趟 · 错配", "Second near-match") : tr("第一趟 · 错配", "First near-match"), spent);
    const t = easeInOut(progress), joined = step === Beat.Join, dropped = step === Beat.Drop;
    const open = spending ? t : paid ? null : 0;
    const swing = joined ? easeInOut(progress * 1.55) : 0;
    const bond = joined ? easeInOut(2.5 * progress - 1.5) : 0;
    chamber(true, swing, dropped ? t : 0, bond, open, paid ? 1 : t);
    f.line([[12, 207], [328, 207]], C.line, 1);
    title(tr("挑出两个过了初选的错配", "Two examples past the first check"), 12, 227);
    for (let i = 0; i <= Number(second); i++) {
      const y = 259 + 36 * i;
      const done = i === 0 ? step >= Beat.Drop : joined;
      mark("wrong", 22, y, 8);
      f.text(i ? tr("第二趟", "Try 2") : tr("第一趟", "Try 1"), 41, y, 13, "left");
      f.text(i < spent ? tr("花了 1 份 GTP", "1 GTP spent") : tr("还没花", "Unspent"), 144, y, 13);
      if (done) mark(i ? "wrong" : "returned", 225, y, 8);
      title(!done ? tr("还没接", "Pending") : i ? tr("接错", "Wrong") : tr("退回", "Dropped"), 323, y, "right", 13);
    }
    f.text(step === Beat.Join ? tr("两趟只接上了一颗", "Two tries, just one addition") : tr("只算挑选这一步花的 GTP", "Only GTP spent on selection counts"), 170, 334, 13);
  }

  const outcomes: [Outcome, string, number][] = [
    ["right", tr("接对", "Right"), 15], ["wrong", tr("接错", "Wrong"), 94],
    ["miss", tr("初选没过", "Failed first"), 173], ["returned", tr("退回", "Dropped"), 258],
  ];

  function board() {
    const c = sample.counts, observed = bill(c), average = bill(expected(rate()));
    const n = observed.attempts;
    heading(n === 1 ? tr("尝试 1 趟", "1 attempt") : tr(`尝试 ${n} 趟`, `${n} attempts`), observed.spent);
    if (target === 1) {
      const trial = sample.trials[0], result = outcome(trial, rate());
      const added = result === "right" || result === "wrong";
      chamber(trial.near, Number(added), Number(!added), Number(added), null);
    } else {
      const many = target > batchSize;
      f.text(many ? tr("图里是第一批 · 下方算全部", "First batch shown · totals below") : tr("一格一趟 · 正配和错配各 100 趟", "One try per slot · 100 of each kind"), 170, 50, 13);
      for (let i = 0; i < batchSize; i++) {
        mark(outcome(sample.trials[i], rate()), 22 + i % 20 * 15.55, 71 + Math.floor(i / 20) * 14.2, 5.9);
      }
    }
    for (const [key, name, x] of outcomes) {
      mark(key, x, 222, 6);
      f.text(name, x + 10, 222, 12.5, "left");
      title(String(c[key]), x + 24, 244, "center", 15);
    }
    f.line([[12, 260], [328, 260]], C.line, 1);
    f.text(tr("接上的有多少错", "Wrong among added"), 140, 277, 12.5);
    f.text(tr("每颗花几份 GTP", "GTP per addition"), 270, 277, 12.5);
    title(target > batchSize ? tr("累计", "Total") : tr("这次", "This run"), 12, 303, "left", 13);
    title(percent(observed.error), 140, 303, "center", 17);
    title(perJoin(observed.cost), 270, 303, "center", 17);
    f.text(tr("长期平均", "Long run"), 12, 333, 13, "left");
    f.text(percent(average.error), 140, 333, 14);
    f.text(perJoin(average.cost), 270, 333, 14);
  }

  f.drawWith(() => {
    if (step === Beat.Start) wait(initial, initial, focus, 1);
    else if (step === Beat.Wait || (step === Beat.Lab && mode === "wait")) wait(before, slots, focus, progress);
    else if (step === Beat.Lab) board();
    else worked();
  });
  go(Beat.Start);
  // The first three presses are independent exchanges of the occupied slots.
  // Recreate them even on a seek straight into the second or third wait.
  let waits: boolean[][] = [];
  guideLecture(el, (part, tick, previous, random) => {
    if (previous < 0) play.set(false);
    if (part === 0) {
      if (previous < 0) {
        initial = occupied(random);
        focus = initial.indexOf(true);
        firstExchange = exchange(initial, random);
        waits = [initial, firstExchange, exchange(firstExchange, random)];
        waits.push(exchange(waits[2], random));
      }
      const press = Math.ceil(tick / 100);
      const beat = press <= 3 ? Math.min(press, 1) : press - 2;
      if (previous < 0 || beat !== step) go(beat);
      progress = (tick % 100 || 100) / 100;
      elapsed = progress * 0.8;
      if (beat === Beat.Wait) {
        before = waits[press - 1];
        slots = waits[press];
        describeWait();
      }
      f.redraw();
      return;
    }
    // Matching seeds give exactly the same trial clocks on both sides of
    // each comparison. Tick counts batches, never browser frames.
    if (previous < 0) {
      go(Beat.Lab, random);
      speedBar.set(part === 4 ? 1 : part === 5 ? -1 : 0);
      if (part >= 2) modes.set("check");
      if (part >= 3) target = 100 * batchSize;
    }
    const remaining = tick * batchSize - sample.trials.length;
    if (remaining > 0) sample.add(remaining, rate(), random);
    describe();
    f.redraw();
  }, [37111, 1986, 1986, 1961, 1961, 1961]);
  play.animate(f.host, dt => {
    if (step === Beat.Lab && mode !== "wait" && sample.trials.length < target) {
      ticks += dt * 60;
      const n = Math.min(Math.floor(ticks) * batchSize, target - sample.trials.length);
      if (!n) return;
      ticks -= n / batchSize;
      sample.add(n, rate());
      if (sample.trials.length === target) describe();
      f.redraw();
      return;
    }
    if (!play.isPlaying() && !(manual && progress < 1)) return;
    elapsed += dt;
    if (progress < 1) {
      progress = Math.min(1, elapsed / 0.8);
      f.redraw();
    }
    if (play.isPlaying() && progress === 1 && play.read(dt)) go(step + 1);
  }, () => manual && progress < 1);
}

const percent = (r: number | null) => r === null ? "–" : `${(100 * r).toFixed(2)}%`;
const perJoin = (r: number | null) => r === null ? "–" : r.toFixed(2);
