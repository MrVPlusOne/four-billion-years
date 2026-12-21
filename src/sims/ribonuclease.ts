import { tr } from "../i18n";
import { animate, button, markRestart, playButton, readout, reducedMotion, row, segmented, slider, stepText } from "./lib";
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
  const still = reducedMotion();
  let cursor = 0, goal = 0, focus = 0, hold = 0, elapsed = 0, single = false;
  const ctl = row(host);
  ctl.style.columnGap = "8px";
  const play = playButton(ctl, false, running => {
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
  const seek = slider(ctl, {
    label: tr("进度", "Seek"), min: 0, max: end, step: 1, value: 0, fmt: () => "", onInput: jump,
  }).input;
  seek.parentElement!.style.flex = "1 1 100px";
  seek.style.width = "0";
  seek.style.flex = "1";
  seek.style.height = "40px";
  (seek.nextElementSibling as HTMLElement).style.display = "none";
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
  button(trace, tr("摆正", "Front"), plate.front);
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
    seek.value = String(cursor);
    seek.setAttribute("aria-valuetext", step < 3 ? note.textContent : tr(
      `第 ${step+1} 步，原有的 ${data.counts[0]} 对接触还剩 ${data.counts[frame]} 对`,
      `Step ${step+1}, ${data.counts[frame]} of ${data.counts[0]} native contacts`,
    ));
    plate.show(step, frame, focus, cursor / intro);
  }
  function jump(to: number) {
    play.set(false);
    cursor = goal = to;
    show();
  }
  function reset() {
    cursor = goal = 0;
    choice.set(0);
    plate.front();
  }
  function advance() {
    hold = elapsed = 0;
    goal = stops.find(t => t > cursor)!;
    if (still) arrive();
  }
  function arrive() {
    cursor = goal;
    show();
    if (single || cursor === end) play.set(false);
  }
  choice.set(0);
  animate(host, dt => {
    if (!play.isPlaying()) return;
    if (cursor === goal) {
      hold += dt;
      if (hold >= 3.2) advance();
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
