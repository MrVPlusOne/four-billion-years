import { learningResult } from "./learning-result";
import { stepPlayer } from "./step-player";
import { button, guide as teach, markRestart, NARROW, readout, reducedMotion, row, stage, stepText } from "./lib";
import { BELLS, encounter, START, type Bell, type Trial } from "./hebb-model";
import { CALCIUM, CLEAR, drawing, INSERT, name, SIGNAL, strength, type Frame } from "./hebb-art";
import { tr } from "../i18n";

function walkthrough() {
  const pair = encounter(START, 0, true);
  const step = (title: string, note: string, trial: Trial, end: number, start = 0) => ({ title, note, trial, start, end });
  return [
    step(tr("两条线，一个细胞", "Two inputs, one cell"),
      tr("管流口水的细胞收到的信号加起来要到 1.00 才放电，食物这条粗线一开始就强到顶了。",
        "The cell that triggers salivation fires when its inputs add up to 1.00, and the thick food connection starts at full strength."),
      encounter(START, null, false), 0),
    step(tr("只摇铃", "Bell alone"),
      tr("铃声送来的信号分子扣住两种门，第一种放进一点正电荷，可电压升得太少，镁还堵着第二种门。",
        "The signal binds to both doors, but the charge entering through the first barely raises the voltage, leaving magnesium in the second."),
      encounter(START, 0, false), SIGNAL),
    step(tr("只给食物", "Food alone"),
      tr("食物让接收细胞放电，这里的电压升高，镁让开了，可门上没有铃声送来的信号分子。",
        "Food makes the cell fire and the voltage here rises enough to dislodge magnesium, but the bell’s signal is missing."),
      encounter(START, null, true), SIGNAL),
    step(tr("一起到", "Together"),
      tr("铃声送来的信号分子扣住门，电压又升得够高，钙离子这才穿过第二种门。",
        "Now the bell’s signal is bound and the voltage is high enough, so calcium slips through the second door."),
      pair, CALCIUM),
    step(tr("多装一扇门", "One more door"),
      tr("进来的钙让这里多装了一扇第一种门，铃声这条连接从 0.20 增强到 0.42。",
        "The calcium sets off a change here, adding a door of the first kind and raising the bell’s strength from 0.20 to 0.42."),
      pair, INSERT, CALCIUM),
    step(tr("铃声停了", "All quiet"),
      tr("信号分子散了，电压和钙都回到原来的水平，新装的门却留了下来。",
        "The signal molecules clear and voltage and calcium return to normal, but the new door stays put."),
      pair, CLEAR, INSERT),
    step(tr("再摇同一只铃", "Same bell again"),
      tr("再听同一声铃，两扇门一起开，送来的 0.42 比头一回多了，还没到放电的门槛 1.00。",
        "The same ring now opens two doors, delivering 0.42, still short of the 1.00 needed to fire."),
      encounter(pair.after, 0, false), SIGNAL),
  ];
}

const bowl = `<svg aria-hidden="true" width="26" height="18" viewBox="-15 -10 30 20">
  <g fill="var(--green)" stroke="var(--ink-soft)" stroke-width="1.2">
    <circle cx="-6" cy="-4" r="3"/><circle cy="-6" r="3"/><circle cx="6" cy="-4" r="3"/>
    <path d="M-13 -2H13Q11 8 0 8Q-11 8 -13 -2Z"/></g><path d="M-10 1H10" stroke="var(--paper)"/></svg>`;
const empty = `<svg aria-hidden="true" width="26" height="18" viewBox="-15 -10 30 20">
  <ellipse rx="13" ry="5" cy="3" fill="none" stroke="var(--ink-soft)" stroke-width="1.3" stroke-dasharray="3 2"/></svg>`;

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const report = learningResult(host);
  const out = readout(host);
  out.style.margin = "0 0 8px";
  out.setAttribute("aria-live", "polite");
  const s = stage(host, 1.6, 384, () => { layout(); draw(frame, time); });
  const draw = drawing(s);
  const steps = walkthrough();
  const still = reducedMotion();
  const grid = row(host, "controls experiment-controls meals");
  grid.style.cssText = "gap:5px;margin-top:4px";
  // Keep the tapped bowl in the button while its click bubbles up to the
  // lecture board. Replacing it would turn the same tap into a resume.
  const pads = BELLS.map((bell, i) => {
    const ident = bell === 0 ? tr("● 甲", "● A") : tr("■ 乙", "■ B");
    const key = button(grid, `<span style="display:block;white-space:nowrap;font-size:13px">${i + 1} · ${ident}</span>${bowl}${empty}`, () => moveMeal(i));
    key.dataset.beat = String(i + 1);
    return key;
  });
  const ctl = row(host);
  ctl.style.gap = "6px";

  let mode: "guide" | "edit" | "train" | "test" = "guide";
  let frame: Frame, time = 0, end = 0, hold = 0, paused = false;
  let index = 0, picked = -1;
  let meals = BELLS.map(b => b === 0);
  let run: Trial[] = [];
  const tested: (boolean | null)[] = [null, null];
  const play = stepPlayer(ctl, false, on => {
    paused = !on;
    if (on && time === end) advance();
  });
  const player = ctl.querySelector<HTMLButtonElement>(".btn-play")!;
  const back = button(ctl, tr("上一步", "Back"), () => { play.set(false); guide(index - 1, true); });
  const next = button(ctl, "", () => { play.set(false); advance(); }, "btn-primary");
  const a = button(ctl, tr("试甲铃", "Test A"), () => test(0));
  const b = button(ctl, tr("试乙铃", "Test B"), () => test(1));
  const edit = button(ctl, tr("重排八拍", "Rearrange"), () => { play.set(false); arrange(); });
  const reset = button(ctl, tr("↺ 从头看", "↺ Start over"), () => {
    play.set(false);
    meals = BELLS.map(b => b === 0);
    guide(0);
  });
  markRestart(reset, true);
  for (const key of host.querySelectorAll<HTMLButtonElement>(".btn")) {
    key.style.cssText = "min-height:40px;min-width:40px;padding:5px 8px";
  }

  player.dataset.action = "play";
  next.dataset.action = "advance";
  a.dataset.action = "test-a";
  b.dataset.action = "test-b";
  edit.dataset.action = "edit";

  function layout() {
    grid.style.gridTemplateColumns = `repeat(${s.w < NARROW ? 4 : 8}, 1fr)`;
  }

  function controls() {
    const guideEnd = mode === "guide" && index === steps.length - 1;
    const lastBeat = mode === "train" && index === BELLS.length - 1;
    const testing = mode === "test";
    player.style.display = testing ? "none" : "";
    player.disabled = picked >= 0 || (guideEnd && !play.isPlaying());
    next.disabled = picked >= 0;
    back.style.display = mode === "guide" ? "" : "none";
    back.disabled = index === 0;
    next.style.display = testing ? "none" : "";
    next.textContent = guideEnd ? tr("换两只铃", "Try two bells") : mode === "guide" ? tr("下一步", "Next")
      : lastBeat ? tr("分开试铃", "Test bells") : tr("走一拍", "One beat");
    a.style.display = b.style.display = testing ? "" : "none";
    edit.style.display = testing || mode === "train" ? "" : "none";
    reset.style.display = testing || mode === "edit" || guideEnd ? "" : "none";
    grid.style.display = mode === "edit" || mode === "train" ? "grid" : "none";
    if (mode !== "edit" && mode !== "train") return;
    pads.forEach((key, i) => {
      const active = mode === "train" ? i === index : i === picked;
      const state = meals[i] ? tr("有食物", "food") : tr("空盘", "empty");
      const [full, vacant] = key.querySelectorAll("svg");
      // Inline SVGs reserve a descender below each bowl. Two rows of that
      // extra space can push the result under the controls on short phones.
      full.style.margin = vacant.style.margin = "auto";
      full.style.display = meals[i] ? "block" : "none";
      vacant.style.display = meals[i] ? "none" : "block";
      key.style.padding = "3px 0 0";
      key.style.lineHeight = "1.25";
      key.setAttribute("aria-label", tr(`第 ${i + 1} 拍，${name(BELLS[i])}，${state}`, `Beat ${i + 1}, ${name(BELLS[i])}, ${state}`));
      key.setAttribute("aria-pressed", String(active));
      key.disabled = mode === "train";
    });
  }

  function show(title: string, note: string, trial: Trial, stop: number, start = 0) {
    const two = mode !== "guide";
    const count = !two ? steps.length : mode === "train" ? BELLS.length : 0;
    frame = { trial, two, tested, title, count, index: index + 1 };
    end = stop;
    time = still ? end : start;
    hold = 0;
    paused = false;
    if (out.textContent !== note) out.textContent = note;
    const weights = stop >= INSERT ? trial.after : trial.before;
    const values = two ? tr(`甲铃 ${strength(weights[0])}，乙铃 ${strength(weights[1])}`, `Bell A ${strength(weights[0])}, bell B ${strength(weights[1])}`)
      : tr(`铃声 ${strength(weights[0])}`, `Bell ${strength(weights[0])}`);
    if (mode === "edit") report(tr("先点一碗饭，再点空盘", "Tap a bowl, then an empty plate"));
    else if (mode === "train") {
      const bell = name(BELLS[index]);
      report(title + " · " + bell + (trial.food ? tr("配饭", " with food") : tr("单独响", " alone")));
    } else if (mode === "guide") report(title);
    else if (trial.received) {
      const outcome = trial.fires ? tr("流口水了", "Salivates") : tr("没流口水", "No saliva");
      report(`${title} · ${strength(trial.received)} · ${outcome}`);
    } else report(values);
    s.canvas.setAttribute("aria-label", tr(`${title}。连接强度：${values}，食物 1.20。放电门槛 1.00。`,
      `${title}. Connection strengths: ${values}, food 1.20. Firing threshold 1.00.`));
    controls();
    draw(frame, time);
  }

  function guide(i: number, jump = false) {
    mode = "guide";
    picked = -1;
    index = i;
    tested.fill(null);
    const step = steps[i];
    show(step.title, `${stepText(i + 1, steps.length)} · ${step.note}`, step.trial, step.end, jump ? step.end : step.start);
  }

  function arrange() {
    mode = "edit";
    index = -1;
    picked = -1;
    tested.fill(null);
    show(tr("两只新铃", "Two new bells"),
      tr("两只新铃各响四次，点一碗食物，再点空盘，就能换个时候喂。",
        "Each new bell rings four times. Tap a bowl, then an empty plate to move one of the four meals."),
      encounter(START, null, false), 0);
  }

  function moveMeal(i: number) {
    if (meals[i]) picked = picked === i ? -1 : i;
    else if (picked >= 0) {
      meals[picked] = false;
      meals[i] = true;
      picked = -1;
    } else {
      report(tr("先点一碗饭，再点空盘", "Tap a bowl, then an empty plate"));
      out.textContent = tr("先点一碗食物，再点这只空盘。", "Pick up a meal first, then tap this empty plate.");
      return;
    }
    report(picked >= 0 ? tr(`拿起了第 ${picked + 1} 拍的饭，点空盘放下`, `Meal ${picked + 1} picked up. Tap a plate.`)
      : tr("四碗都放好了，可以播放", "Four meals in place. Press Play."));
    out.textContent = picked >= 0
      ? tr(`拿起了第 ${picked + 1} 拍的食物，点空盘放下，或再点原处放回。`,
        `Meal from beat ${picked + 1} in hand. Pick an empty plate or tap the same spot to put it back.`)
      : tr("四份食物都排好了，可以接着挪，也可以走一拍看看。", "All four meals are in place. Move another or try a beat.");
    controls();
  }

  function advance() {
    if (mode === "guide") {
      if (index + 1 < steps.length) guide(index + 1);
      else arrange();
      return;
    }
    if (mode === "edit") {
      mode = "train";
      run = [];
      let weights = START;
      for (const [i, bell] of BELLS.entries()) {
        const trial = encounter(weights, bell, meals[i]);
        run.push(trial);
        weights = trial.after;
      }
    }
    index++;
    if (index === run.length) {
      play.set(false);
      mode = "test";
      show(tr("铃声停了", "After training"),
        tr("铃声停了，门留了下来，哪只铃单独响就能让它流口水？试完回到测试前。",
          "Which bell can trigger salivation on its own? Each test starts from the same trained state."),
        encounter(run[index - 1].after, null, false), 0);
      return;
    }
    const t = run[index];
    const who = name(BELLS[index]);
    const note = t.calcium !== null
      ? tr(`喂食时${who}响了，两处电压都升高，只有${who}这边接到信号，进了钙，多了一扇门。`,
        `Food raises the voltage at both sites, but only the one receiving ${who}’s signal lets calcium in and gains a door.`)
      : tr(`只有${who}响，信号分子扣住了门，电压却不够高，镁还堵在门里。`,
        `${who} rings alone and its signal binds, but the voltage stays too low to dislodge magnesium.`);
    const title = tr(`第 ${index + 1} 拍`, `Beat ${index + 1}`);
    show(title, `${title} / 8 · ${note}`, t, t.calcium === null ? SIGNAL : INSERT);
  }

  function test(i: Bell) {
    const trained = run[run.length - 1].after;
    // Observe the response before any new door is installed. Never feed the
    // test copy's updated weights back into training or the next test.
    const t = encounter([...trained], i, false);
    tested[i] = t.fires;
    const result = t.fires ? tr("过了门槛，流口水了", "enough for salivation") : tr("没到门槛，没流口水", "too little for salivation");
    show(tr(`只摇${name(i)}`, `${name(i)} alone`),
      tr(`${name(i)}单独送来 ${strength(t.received)}，${result}。试完回到测试前，两只铃都可以再试。`,
        `${name(i)} alone delivers ${strength(t.received)}, ${result}. Each test starts from the same trained state.`),
      t, t.fires ? CALCIUM : SIGNAL);
  }

  function comparison() {
    if (tested.includes(null)) return out.textContent!;
    if (!tested[0] && !tested[1]) {
      return tr("两处都添了门，可哪只铃单独响，都凑不够放电要的 1.00。重排一次，把食物都配给同一只铃试试。",
        "Both sites gained doors, but neither bell reached 1.00 on its own. Try giving all four meals to one bell.");
    }
    const who = name(tested[0] ? 0 : 1);
    return tr(`两只铃各响四次，只有${who}每次都赶上喂食，后来光听${who}就会流口水。`,
      `Both bells rang four times, but only ${who} rang with every meal and now triggers salivation on its own.`);
  }

  // Each run starts with the reader's editable schedule. Replaying the
  // taps also restores a lifted bowl and both independent test outcomes.
  const moves = [[], [3, 1], [0, 2, 4, 5, 7, 6]];
  function position(part: number, at: number, previous: number) {
    if (previous < 0) {
      play.set(false);
      meals = BELLS.map(b => b === 0);
      if (part < steps.length) guide(part);
      else {
        if (part === 9) { meals[3] = false; meals[1] = true; }
        arrange();
      }
    }
    if (part < steps.length) {
      const { start } = steps[part];
      time = start + (end - start) * at / 1000;
    } else {
      const taps = moves[part - steps.length];
      for (let i = 0; i < taps.length; i++) {
        if (previous < i + 1 && at >= i + 1) moveMeal(taps[i]);
      }
      const beat = Math.floor(at / 1000);
      for (let j = 1; j <= beat; j++) {
        if (previous >= j * 1000) continue;
        if (j <= 9) advance();
        else {
          // In the last run the teacher tries B before A.
          const first = part === 9 ? 1 : 0;
          test(j === 10 ? first : first === 1 ? 0 : 1);
        }
      }
      time = end * Math.min(1, (at % 1000) / 900);
    }
    draw(frame, time);
  }

  play.animate(s.canvas, dt => {
    if (paused) return;
    if (time < end) {
      time = Math.min(end, time + dt);
      draw(frame, time);
      return;
    }
    if (mode === "guide" && index === steps.length - 1 && play.isPlaying()) {
      play.set(false);
      player.disabled = true;
    }
    if (!play.isPlaying() && !(mode === "test" && end)) return;
    if (mode === "test" && end && (hold += dt) > 1.25) {
      const resting = encounter(run[run.length - 1].after, null, false);
      show(tr("留下的门", "What remains"), comparison(), resting, 0);
    } else if (play.isPlaying() && play.read(dt, mode === "guide" ? 3.6 : 2.5)) {
      advance();
    }
  }, () => !paused && time < end);
  layout();
  guide(0);
  teach(el, position);
}
