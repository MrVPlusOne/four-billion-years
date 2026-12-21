import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, guide, markRestart, readout, reducedMotion, row, segmented, slider, stepText } from "./lib";
import { rnasePlate } from "./ribonuclease-art";
import data from "./ribonuclease.json";

export function mount(el: HTMLElement) {
  const plate = rnasePlate(el);
  const { host } = plate;
  const steps = [
    tr("沿链找到第 12、41 和 119 位，再到折好的酶上找一遍。",
       "Find positions 12, 41 and 119 along the chain, then look for them in the fold."),
    tr("三根侧链围住同一个活性位点，实心点各标出一个氮原子。",
       "Three side chains reach into the same active site. Each solid dot marks a nitrogen atom."),
    tr("另外八根侧链两两扣住，硫原子之间的短线就是二硫键。",
       "Eight other side chains fasten in pairs. A short line joins two sulphur atoms in each disulphide bond."),
    tr("实验里，尿素削弱了维持折叠的弱吸引，还原剂解开了四根二硫键。",
       "In the experiment, urea disrupted weak interactions and a reducing agent broke all four disulphide bonds."),
    tr("模型里，原本挨在一起的链段几乎都分开了，主链却一节也没断。",
       "Almost all the original contacts have come apart in the model, but the chain is still in one piece."),
    tr("模型事先知道折好的形状，让原来挨着的那些位置互相吸引。",
       "The model knows the finished shape in advance. It makes the original neighbours attract each other."),
    tr("第 12、41 和 119 位又靠拢了，但模型里还有一些接触没恢复。",
       "Positions 12, 41 and 119 come back together, though some contacts are still missing."),
  ];
  // The first three stops examine the crystal. Each later stop plays a
  // section of a single forward simulation, one stored sample at a time.
  const intro = 40;
  const end = intro + data.counts.length - 1;
  const stops = [0, 20, intro, intro + 40, intro + data.open, intro + 200, end];
  const landmarks = [
    tr("实测结构", "Measured fold"), tr("活性位点", "Active site"), tr("四根二硫键", "Four disulphide bonds"),
    tr("解开按扣", "Bonds released"), tr("链子散开", "Unfolding"),
    tr("重新靠拢", "Coming together"), tr("折回原形附近", "Refolding"),
  ];
  const still = reducedMotion();
  let cursor = 0, goal = 0, focus = 0, elapsed = 0, single = false;
  const ctl = row(host);
  ctl.style.columnGap = "8px";
  const play = stepPlayer(ctl, false, running => {
    if (!running) { single = false; return; }
    if (cursor === end) reset();
    advance();
  });
  const next = button(ctl, "", () => {
    if (cursor === end) return reset();
    if (play.isPlaying() && cursor < goal) return jump(goal);
    single = true;
    play.set(true);
  }, "btn-primary");
  next.dataset.action = "advance";
  const seek = slider(ctl, {
    label: tr("进度", "Seek"), min: 0, max: end, step: 1, value: 0, fmt: () => "", onInput: preview,
  }).input;
  seek.parentElement!.style.flex = "1 1 100px";
  seek.style.width = "0";
  seek.style.flex = "1";
  seek.style.height = "40px";
  const hint = seek.nextElementSibling as HTMLElement;
  hint.hidden = true;
  hint.style.cssText = "position:absolute;right:0;top:100%;z-index:2;pointer-events:none;width:max-content;max-width:min(270px,80vw);" +
    "padding:5px 9px;border:1px solid var(--line);border-radius:7px;background:var(--paper);color:var(--ink);font-size:13px;line-height:1.45";
  seek.parentElement!.style.position = "relative";
  seek.setAttribute("aria-label", tr("进度，方向键预览，回车跳转", "Seek. Preview with arrows, Enter to jump."));
  let pending: number | undefined;
  function destination(at: number) {
    const i = stops.findIndex(t => t >= at);
    const title = stepText(i + 1, stops.length) + " · " + landmarks[i];
    if (at <= intro) return title;
    const count = data.counts[at - intro];
    return title + tr(` · 原有接触 ${count}/${data.counts[0]}`, ` · ${count}/${data.counts[0]} contacts`);
  }
  function preview(to: number) {
    pending = to;
    seek.value = String(to);
    hint.textContent = destination(to);
    seek.setAttribute("aria-valuetext", hint.textContent);
    hint.hidden = false;
  }
  function cancel() {
    pending = undefined;
    hint.hidden = true;
    seek.value = String(cursor);
    seek.setAttribute("aria-valuetext", destination(cursor));
  }
  seek.onpointermove = e => {
    if (e.buttons || pending !== undefined || e.pointerType === "touch") return;
    const box = seek.getBoundingClientRect();
    // A native range thumb stops with its centre inset from each end.
    const fraction = (e.clientX - box.left - 8) / (box.width - 16);
    const at = Math.round(end * Math.max(0, Math.min(1, fraction)));
    hint.textContent = destination(at);
    hint.hidden = false;
  };
  seek.onpointerleave = () => { if (pending === undefined) hint.hidden = true; };
  seek.onpointercancel = cancel;
  seek.onblur = cancel;
  seek.onchange = () => jump(seek.valueAsNumber);
  seek.onkeydown = e => {
    const at = pending ?? cursor;
    const positions: Record<string, number> = {
      ArrowLeft: at - 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowUp: at + 1,
      Home: 0, End: end, PageUp: stops.find(t => t > at) ?? end, PageDown: stops.filter(t => t < at).pop() ?? 0,
    };
    if (e.key in positions) preview(Math.max(0, Math.min(end, positions[e.key])));
    else if (e.key === "Escape") cancel();
    else if (e.key === "Enter" || e.key === " ") jump(at);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  const trace = row(host);
  trace.style.columnGap = "8px";
  const sites = [0, ...data.sites];
  const choice = segmented(trace, tr("追踪", "Trace"), sites.map(i => ({
    value: i, label: i ? String(i) : tr("全部", "All"),
  })), 0, i => {
    focus = i;
    choice.buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(sites[j] === i)));
    show();
  });
  trace.classList.add("experiment-controls");
  button(trace, tr("摆正", "Front"), plate.front).dataset.action = "front";
  host.querySelectorAll("button").forEach(b => { b.style.minWidth = b.style.minHeight = "40px"; });
  const note = readout(host);
  note.setAttribute("aria-live", "polite");
  note.style.lineHeight = "24px";
  let previous = -1, atEnd: boolean | undefined;
  function show() {
    const step = stops.findIndex(t => t >= cursor);
    const frame = Math.max(0, cursor - intro);
    if (step !== previous) {
      note.textContent = stepText(step + 1, steps.length) + " · " + steps[step];
      previous = step;
    }
    if (atEnd !== (cursor === end)) {
      atEnd = cursor === end;
      next.textContent = atEnd ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next");
      markRestart(next, atEnd);
    }
    if (pending === undefined) {
      seek.value = String(cursor);
      seek.setAttribute("aria-valuetext", destination(cursor));
    }
    plate.show(step, frame, focus, cursor / intro);
  }
  function jump(to: number) {
    play.set(false);
    pending = undefined;
    hint.hidden = true;
    cursor = goal = to;
    show();
  }
  function reset() {
    cursor = goal = 0;
    choice.set(0);
    plate.front();
  }
  function advance() {
    elapsed = 0;
    goal = stops.find(t => t > cursor)!;
    if (still) arrive();
  }
  function arrive() {
    cursor = goal;
    show();
    if (single || cursor === end) play.set(false);
  }
  choice.set(0);
  // The first view follows a selected site. A turn is an absolute angle,
  // so dragging by hand or seeking back cannot offset the next view.
  guide(el, (view, tick, prior) => {
    if (prior < 0) {
      plate.front();
      choice.set(view === 119 || view === 12 ? view : 0);
    }
    if (view === 1) {
      if (prior < 0) jump(0);
      plate.orient(tick / 100, -tick / 350);
    } else jump(tick);
  });
  play.animate(host, dt => {
    if (!play.isPlaying()) return;
    if (cursor === goal) {
      if (play.read(dt)) advance();
      return;
    }
    elapsed += dt * 30;
    if (elapsed < 1) return;
    if (cursor + Math.floor(elapsed) >= goal) return arrive();
    cursor += Math.floor(elapsed);
    elapsed %= 1;
    show();
  });
}
