import { tr } from "../i18n";
import { animate, arrow, button, C, label, playButton, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

const BATCH = 100, ENTRIES_PER_SECOND = 10;
const FLIGHT_INTERVALS = 11;
// Stagger the two interleaved batches by half an entry interval.
const END = BATCH - 0.5 + FLIGHT_INTERVALS;
const FIRST = 111, SECOND = 211, START = 51, FINISH = 284;

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 267, tr("两群转运 RNA 分两路试配，没过关的向下离开。图下分别累计两种分子通过每道关的个数。", "Two lanes of transfer RNAs try the gates. Rejected carriers fall away. Counts below each gate show how many of each kind passed."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  let twice = false, time = 0, last = "";
  const controls = row(f.host);
  const play = playButton(controls, false, on => { if (on && time >= END) time = 0; });
  function jump(t: number) {
    time = t;
    play.set(false);
    f.redraw();
  }
  button(controls, tr("看结果", "Result"), () => jump(END));
  button(controls, tr("↺ 重来", "↺ Restart"), () => jump(0));
  segmented(row(f.host), "", [
    { label: tr("一次挑选", "One check"), value: false },
    { label: tr("耗能，再挑一次", "Two checks + GTP"), value: true },
  ], false, v => { twice = v; jump(time === END ? END : 0); });
  const out = readout(f.host);
  function gate(x: number) {
    f.box(x - 9, 46, 18, 79, C.machine, 6);
    for (const y of [70, 103]) f.box(x - 12, y - 8, 24, 16, C.card, 4);
    arrow(ctx, x, 129, x, 145, C.machine);
    f.text(tr("退出", "Out"), x, 158, 13);
  }
  function carrier(x: number, y: number, wrong: boolean) {
    if (wrong) f.box(x - 4.5, y - 4.5, 9, 9, f.accent, 2);
    else f.dot(x, y, 5, f.green);
  }
  function count(x: number, y: number, n: number) {
    label(ctx, String(n), x, y, { size: 15, align: "center", weight: 600, halo: false });
  }
  f.drawWith(() => {
    f.text(tr("来试配", "Arrivals"), 39, 18, 13);
    f.text(tr("初选", "First check"), FIRST, 18, 13);
    if (twice) f.text(tr("再筛一次", "Proofread"), SECOND, 18, 13);
    f.text(tr("接上链", "Joined"), 304, 18, 13);
    f.box(12, 56, 316, 28, f.water, 9);
    f.box(12, 89, 316, 28, f.water, 9);
    gate(FIRST);
    if (twice) {
      gate(SECOND);
      f.dot(161, 33, 4.5, C.energy);
      f.text(tr("消耗 GTP", "GTP spent"), 161, 47, 13);
    }
    f.box(284, 48, 44, 77, C.card, 9);
    f.line([[12, 177], [328, 177]], f.pale, 1.5);
    f.text(tr("通过数", "Passed"), 13, 192, 13, "left");
    f.text(tr("第一关", "Gate 1"), 170, 192, 13);
    if (twice) f.text(tr("第二关", "Gate 2"), 277, 192, 13);
    let joined = 0, mistakes = 0;
    for (const wrong of [false, true]) {
      const laneY = wrong ? 103 : 70, now = time - (wrong ? 0.5 : 0);
      let firstPass = 0, secondPass = 0, finished = 0;
      const waiting = BATCH - Math.floor(now) - 1;
      for (let q = 0; q < Math.min(3, waiting); q++) carrier(17 + q * 11, laneY, wrong);
      for (let i = 0; i < BATCH && i <= now; i++) {
        const x = START + (FINISH - START) * Math.min((now - i) / FLIGHT_INTERVALS, 1);
        // Keep the illustrative 90%/10% probabilities exact across each batch.
        const rank = (i * 37 + (wrong ? 19 : 0)) % BATCH;
        const first = rank < (wrong ? 10 : 90);
        const second = rank < (wrong ? 1 : 81);
        if (first && x >= FIRST) firstPass++;
        if (second && x >= SECOND) secondPass++;
        const rejectAt = !first ? FIRST : twice && !second ? SECOND : 0;
        if (rejectAt && x >= rejectAt) {
          const fall = (x - rejectAt) / 68;
          if (fall >= 1) continue;
          ctx.globalAlpha = 1 - fall * fall;
          carrier(rejectAt + (wrong ? 17 : -17) * fall, laneY + (146 - laneY) * fall, wrong);
          ctx.globalAlpha = 1;
        } else if (x < FINISH) carrier(x, laneY, wrong);
        else finished++;
      }
      joined += finished;
      if (wrong) mistakes = finished;
      count(306, laneY, finished);
      const y = wrong ? 247 : 218;
      carrier(18, y, wrong);
      f.text(wrong ? tr("近似错配", "Near-matches") : tr("正配", "Matches"), 32, y, 13, "left");
      count(170, y, firstPass);
      if (twice) count(277, y, secondPass);
    }
    const total = tr(`已接上 ${joined} 个，其中错配 ${mistakes} 个。`, `Joined: ${joined}, including ${mistakes} ${mistakes === 1 ? "near-match" : "near-matches"}.`);
    if (last !== total) out.textContent = last = total;
  });
  animate(f.host, dt => {
    if (!play.isPlaying()) return;
    time = Math.min(END, time + dt * ENTRIES_PER_SECOND);
    if (time === END) play.set(false);
    f.redraw();
  });
}
