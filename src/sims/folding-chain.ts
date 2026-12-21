import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, easeInOut, guide, markRestart, readout, reducedMotion, row, segmented, stage, stepText } from "./lib";
import { catalogues, draws, foldingArt, lostPartners } from "./folding-chain-art";
import { contacts, equilibrium, preference, sample } from "./folding-chain-model";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  // The shared readout remembers an integer offsetHeight when a line wraps.
  out.style.cssText = "margin:0 0 8px;line-height:26px";
  const s = stage(host, 0.63, 440, draw, 1.16);
  const comparison = row(host, "experiment-result");
  comparison.setAttribute("role", "status");
  const art = foldingArt(s);
  const still = reducedMotion();
  const [original, test, swapped] = catalogues;
  const threshold = Math.round(Math.exp(-preference)*100);
  const overlay = tr(`对齐底下的金色方格，叠上 ${test.folds.length} 种同样稳的折法，看看链头能摆到哪儿。`,
    `Line up the gold square in all ${test.folds.length} tied folds and see how far the loose end can reach.`);
  const steps = [
    tr("把油珠和亲水珠串起来，试着绕圈里的珠子转一下链尾。", "Take a chain of oily and water-loving beads and turn its tail around the circled bead."),
    tr("往上转，两颗珠子会挤进同一格，链子只好留在原处。", "The outlines show an upward turn, but one spot is taken, so the chain stays put."),
    tr("往下转，2 号和 13 号油珠贴在一起，水就碰不到它们相贴的那一面了。", "Turn down and oily beads 2 and 13 meet at the dashed line, hiding two faces from water."),
    tr(`试着转回去，同样抽到 ${draws[0]*100}%，左边偏爱抱团，只有右边松开了。`, `Both try to turn back on a ${draws[0]*100}% draw, but the left chain favours oily contacts and holds on.`),
    tr(`再从贴着的那一刻试一次，抽到 ${draws[1]*100}%，落在前 ${threshold}% 里，两边都松开了。`, `Try again from the same fold: ${draws[1]*100}% falls in the first ${threshold}%, so both let go.`),
    tr(`换一条对照链，把所有折法数一遍，油珠最多能贴 ${test.max} 对，贴满就最稳。`, `Count every fold of a different chain: the steadiest folds make ${test.max} oily contacts, the most possible.`),
    overlay,
    swapSentence,
    tr(`贴满 ${swapped.max} 对的折法只找到一种，刚才那 ${test.folds.length} 种里还没有它。`, `Only one fold makes all ${swapped.max} contacts now, and it wasn’t among the previous ${test.folds.length}.`),
  ];
  const liveHint = tr("让 24 条链各自试弯，换个偏好就从头重放同一批转法和抽签。", "Let 24 chains try turns independently, then switch the preference to replay the same turns and draws.");
  const last = steps.length - 1;
  let step = 0, index = 0, t = 1, wait = 0, manual = false;
  // An upright example keeps the free end and its many other positions in view.
  const demonstration = test.groups[0][3];
  let selected = demonstration;
  let live = false, bias = preference, seed = 741, attempts = 0;
  let batch = sample(seed, original.sequence, bias);
  let tally = "", target = 0, previous = "";
  const groups = row(host);
  const ctl = row(host), options = row(host);
  for (const r of [groups, ctl, options]) r.style.gap = "6px";
  const play = stepPlayer(ctl, false, running => {
    if (!running) return;
    manual = false;
    if (!live && t === 1) advance();
  });
  const playKey = ctl.querySelector("button")!;
  const back = button(ctl, tr("上一步", "Back"), () => go(step-1));
  const next = button(ctl, "", () => {
    play.set(false);
    if (live) run(1);
    else if (step === last) go(0);
    else advance();
  }, "btn-primary");
  const swap = button(ctl, "", () => {
    if (index === 1) go(7);
    else browse(1);
  });
  const other = button(ctl, "", () => browse(index === 0 ? 1 : 0));
  const release = button(ctl, tr("放手试弯", "Run 24"), () => {
    live = true;
    rewind();
    if (!still) play.set(true);
  }, "btn-primary");
  const refresh = button(ctl, tr("换一批", "New batch"), () => {
    seed = Math.floor(Math.random() * 4294967296);
    rewind();
  });
  const modes = segmented(options, "", [
    { value: preference, label: tr("偏爱抱团", "Oil favoured") },
    { value: 0, label: tr("无偏好", "No preference") },
  ], bias, value => {
    if (value === bias) return;
    bias = value;
    if (live) rewind(attempts);
    if (!live || !target) return;
    if (still) run(target);
    else play.set(true);
  });
  groups.classList.add("experiment-controls");
  options.classList.add("experiment-controls");
  next.dataset.action = "advance";
  swap.dataset.action = "undo";
  release.dataset.action = "run";
  refresh.dataset.action = "fresh";
  button(options, tr("看折法", "Folds"), () => browse(index)).dataset.action = "folds";
  for (const b of host.querySelectorAll("button")) {
    b.style.minHeight = "40px";
    b.style.paddingInline = "6px";
    b.style.fontSize = "13px";
  }

  const note = document.createElement("details");
  note.className = "experiment-note";
  note.style.cssText = "font-size:13px;line-height:1.7;margin-top:6px";
  const summary = document.createElement("summary"), explanation = document.createElement("div");
  summary.style.cssText = "cursor:pointer;line-height:40px";
  note.append(summary, explanation);
  host.appendChild(note);

  function go(value: number, auto = false) {
    if (!auto || value === last) play.set(false);
    const forward = value === step + 1 || (value === 7 && step === last);
    if (value === 0) {
      selected = demonstration;
      seed = 741;
      if (!bias) modes.set(preference);
    }
    manual = !auto;
    t = forward && !still && [1, 2, 3, 4, 6, 7].includes(value) ? 0 : 1;
    wait = 0;
    step = value;
    index = step < 5 ? 0 : step === last ? 2 : 1;
    update();
  }

  function advance() {
    go(step+1, play.isPlaying());
  }

  function browse(value: number) {
    play.set(false);
    live = false;
    step = last;
    index = value;
    if (!catalogues[index].folds.includes(selected)) selected = catalogues[index].folds[0];
    t = 1;
    update();
  }

  function rewind(stop = 0) {
    play.set(false);
    target = stop;
    previous = stop ? tally : "";
    attempts = wait = 0;
    batch = sample(seed, catalogues[index].sequence, bias);
    update();
  }

  function run(n: number) {
    if (target) n = Math.min(n, target-attempts);
    else if (previous) {
      previous = "";
      comparison.hidden = true;
    }
    for (let i = 0; i < n; i++) batch.step();
    attempts += n;
    draw();
    if (!target || attempts !== target) return;
    play.set(false);
    comparison.textContent = tr(`切换前（各 ${target} 次）· ${previous}`,
      `Previous run (${target} ${target === 1 ? "try" : "tries"} each) · ${previous}`);
    comparison.hidden = false;
    target = 0;
  }

  function show(b: HTMLElement, visible: boolean) {
    b.style.display = visible ? "" : "none";
  }

  function swapSentence() {
    const lost = lostPartners(selected).map(i => i+1);
    return tr(`骨架不动，对调第 2、5 颗，5 号和 ${lost.join("、")} 号之间的虚线就断了。`,
      `Swap 2 and 5 on the same backbone and bead 5 loses contact with ${lost.join(" and ")}.`);
  }

  function update() {
    comparison.hidden = true;
    const model = catalogues[index], free = !live && step === last;
    const gallery = !live && (step === 6 || (free && index !== 2));
    show(playKey, !free);
    show(back, !live && !free);
    back.disabled = step === 0;
    markRestart(next, free);
    next.textContent = live ? tr("各试一次", "One try each") : free ? tr("↺ 从头看", "↺ Reset")
      : step === 5 ? tr("叠起来看", "Overlay") : step === 6 ? tr("对调 2、5", "Swap 2 & 5")
      : step === 7 ? tr("找最稳的", "Find best") : tr("下一步", "Next");
    show(swap, free && index !== 0);
    swap.textContent = index === 2 ? tr("换回去", "Undo swap") : tr("对调 2、5", "Swap");
    swap.setAttribute("aria-label", index === 2 ? tr("换回第 2、5 颗", "Undo swap") : tr("对调第 2、5 颗", "Swap beads 2 and 5"));
    show(other, free);
    other.textContent = index ? tr("原链", "Original") : tr("对照链", "Test chain");
    show(release, free);
    show(refresh, live);
    show(options, live);
    ctl.classList.toggle("fold-batch", live);
    modes.buttons.forEach((b, i) => {
      const active = i === (bias ? 0 : 1);
      b.setAttribute("aria-pressed", String(active));
      b.classList.toggle("on", active);
    });
    show(groups, gallery);
    if (gallery) makeGroups();
    const prompt = steps[step];
    let sentence = typeof prompt === "string" ? prompt : prompt();
    if (free && index === 0) sentence = tr(`课文原链能贴到 ${model.max} 对，最稳的 ${model.folds.length} 种折法里有 ${model.groups.length} 套油珠接法。`,
      `The original makes up to ${model.max} contacts, with ${model.groups.length} ways of pairing oily beads across ${model.folds.length} tied folds.`);
    if (free && index === 1) sentence = overlay;
    if (live) sentence = target ? tr(`从头重放同一批转轴、转向和抽签，到各试 ${target} 次时停下。`,
      `Replaying the same pivots, turns and draws up to ${target} tries per chain.`)
      : liveHint;
    out.textContent = (!live && (!free || index === 2) ? stepText(step + 1, steps.length) + " · " : "") + sentence;
    show(note, live || step >= 5);
    note.open = false;
    summary.textContent = live ? tr("最稳的折法有多常见？", "How common are the best folds?")
      : tr("怎么数出这些折法？", "How did we count the folds?");
    const total = model.counts.reduce((a,b) => a+b, 0).toLocaleString("en");
    const counting = tr(`每节走一格，不能重叠。从头数到尾，平移、转动或翻面能重合的只算一次，共 ${total} 种。两颗油珠横着或竖着相邻就算一对，骨架上直接相连的不算。`,
      `Each bond spans one grid step and no two beads can overlap. We counted ${total} shapes, keeping bead numbers fixed and counting shifts, rotations and mirror images only once. Oily beads one grid step apart count as a pair unless directly linked along the chain.`);
    const chance = (100*equilibrium(model.counts)).toFixed(2);
    const probability = tr(`差一对的折法有 ${model.counts[model.max-1]} 种，贴满 ${model.max} 对的只有 ${model.folds.length} 种。按图里的抱团偏好，每多一对，一种姿势在平衡时出现的机会就变成约 9 倍。把各种折法和朝向都算进去，最稳的合起来约占 ${chance}%。试弯时链子不看答案，只看这一步接触数怎么变，撞上也算试过。`,
      `There are ${model.counts[model.max-1]} folds one contact short and just ${model.folds.length} with all ${model.max}. With the oily preference on, each extra contact makes an individual arrangement about nine times as likely at equilibrium. Counting all orientations, the best folds together account for about ${chance}%. These trials use only the change in contacts, never a target shape. Blocked turns count too.`);
    explanation.textContent = live ? probability : counting;
    draw();
  }

  function makeGroups() {
    groups.textContent = "";
    const hint = document.createElement("div");
    hint.style.cssText = "width:100%;font-size:12px";
    hint.textContent = tr("按哪几颗油珠相贴分组，点同一组换个折法。", "Grouped by which beads touch. Tap again for another fold.");
    groups.appendChild(hint);
    for (const group of catalogues[index].groups) {
      const b = button(groups, "", () => {
        play.set(false);
        t = 1;
        selected = group[(group.indexOf(selected) + 1) % group.length];
        highlight();
        draw();
      });
      b.dataset.action = "group";
      b.style.cssText = "min-width:40px;flex:1;padding:3px 0;font-size:12px";
      const mini = art.thumbnail(group[0]);
      mini.style.cssText = "display:block;width:42px;margin:auto";
      mini.setAttribute("aria-hidden", "true");
      b.append(mini, String(group.length));
      const pairs = group[0].pairs.map(([a,b]) => `${a+1}–${b+1}`).join(", ");
      b.setAttribute("aria-label", tr(`接触 ${pairs}，共 ${group.length} 种，换一种看`, `Contacts ${pairs}, ${group.length} folds. Show another.`));
    }
    highlight();
  }

  function highlight() {
    const list = catalogues[index].groups;
    groups.querySelectorAll("button").forEach((b,i) => {
      const pressed = list[i].includes(selected);
      b.setAttribute("aria-pressed", String(pressed));
      b.lastChild!.textContent = pressed ? `${list[i].indexOf(selected)+1} / ${list[i].length}` : String(list[i].length);
    });
  }

  function draw() {
    if (live) {
      tally = art.live(index, batch.chains, attempts);
      s.canvas.setAttribute("aria-label", tr(`每条试弯 ${attempts} 次，${tally}。`, `${attempts} tries per chain, ${tally}.`));
      return;
    }
    const f = index === 2 ? swapped.folds[0] : selected;
    if (step < 5) art.lesson(step, easeInOut(t));
    else art.gallery(index, f, step, easeInOut(t));
    if (t > 0 && t < 1) return;
    const count = step === 7 ? contacts(f.path, swapped.sequence) : f.pairs.length;
    const detail = step < 5 ? "" : tr(` 这条链贴了 ${count} 对。`, ` This fold has ${count} contacts.`);
    s.canvas.setAttribute("aria-label", out.textContent + detail);
  }

  update();
  guide(el, (part, tick, prior) => {
    // The first nine plates are the ordinary step sequence. Undoing the
    // swap returns to the test chain, including for the four batch runs.
    if (prior < 0) {
      play.set(false);
      manual = live = false;
      const gallery = part >= 14;
      selected = gallery ? (part === 16 ? test.groups[1][0] : test.groups[0][part - 10]) : demonstration;
      step = gallery ? 6 : Math.min(part, last);
      index = step < 5 ? 0 : part === last ? 2 : 1;
      if (part < 10 || gallery) update();
      else {
        live = true;
        seed = part < 12 ? 741 : 1978;
        const compare = part === 11 || part === 13;
        const setting = part === 10 || part === 13 ? preference : 0;
        if (compare) {
          // Reconstruct the preceding tally even when the viewer has
          // jumped straight into the second half of a paired comparison.
          bias = preference - setting;
          rewind();
          run(1024);
        }
        bias = setting;
        rewind(compare ? 1024 : 0);
      }
    }
    if (live) return run(tick - attempts);
    t = tick / 100;
    draw();
  });
  play.animate(host, dt => {
    if (t < 1 && (manual || play.isPlaying())) {
      t = Math.min(1, t + dt/0.7);
      draw();
      return;
    }
    if (!play.isPlaying()) return;
    if (live) {
      wait += dt;
      if (wait < 0.125) return;
      wait -= 0.125;
      run(32);
    } else if (play.read(dt)) advance();
  }, () => manual && t < 1);
}
