import { tr } from "../i18n";
import { animate, button, playButton, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

const BATCH = 100;
const ENTRIES_PER_SECOND = 10;
// Measure progress in entry intervals so the last arrival lands exactly at END.
const FLIGHT_INTERVALS = 11;
const END = BATCH - 1 + FLIGHT_INTERVALS;
const FIRST = 117, SECOND = 205, START = 42, FINISH = 285;

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 222, tr("两群转运 RNA 分两路试配，没过关的向下离开。图下分别累计两种分子通过每道关的个数。", "Two lanes of transfer RNAs try the gates. Rejected carriers fall away. Counts below each gate show how many of each kind passed."));
  let twice = false, time = 0;
  const controls = row(f.host);
  const play = playButton(controls, false, (on) => { if (on && time >= END) time = 0; });
  function restart() {
    time = 0;
    play.set(false);
    f.redraw();
  }
  button(controls, tr("↺ 重来", "↺ Restart"), restart);
  segmented(row(f.host), "", [
    { label: tr("一次挑选", "One check"), value: false },
    { label: tr("耗能，再挑一次", "Spend energy, check again"), value: true },
  ], false, (v) => { twice = v; restart(); });
  const out = readout(f.host);

  f.drawWith(() => {
    f.text(tr("来试配", "Arrivals"), 39, 15);
    f.text(tr("初选", "First check"), FIRST, 15);
    if (twice) f.text(tr("再筛一次", "Proofread"), SECOND, 15);
    f.text(tr("接上链", "Joined"), 306, 15);
    for (const x of twice ? [FIRST, SECOND] : [FIRST]) {
      f.line([[x, 36], [x, 50]], f.ink, 3);
      f.line([[x, 101], [x, 114]], f.ink, 3);
      f.text(tr("退出", "Out"), x, 139, 11);
    }
    if (twice) f.text(tr("花费 GTP", "GTP spent"), 163, 37, 11);
    f.box(283, 47, 46, 57, f.water, 6);
    f.line([[10, 155], [330, 155]], f.pale, 1);
    f.text(tr("通过数", "Passed"), 12, 168, 12, "left");
    f.text(tr("第一关", "Gate 1"), 175, 168, 12);
    if (twice) f.text(tr("第二关", "Gate 2"), 271, 168, 12);

    let joined = 0, mistakes = 0;
    let description = "";
    for (const wrong of [false, true]) {
      const color = wrong ? f.accent : f.green;
      const laneY = wrong ? 88 : 63;
      let firstPass = 0, secondPass = 0, finished = 0;
      // Waiting dots represent the front of the queue. Moving dots are single carriers.
      const waiting = Math.max(0, BATCH - Math.floor(time) - 1);
      for (let q = 0; q < Math.min(3, waiting); q++) f.dot(9 + q * 11, laneY, 4.3, color);
      for (let i = 0; i < BATCH; i++) {
        const elapsed = time - i;
        if (elapsed < 0) break;
        const x = START + (FINISH - START) * Math.min(elapsed / FLIGHT_INTERVALS, 1);
        // Keep the illustrative 90%/10% probabilities exact across each batch.
        const rank = (i * 37 + (wrong ? 19 : 0)) % BATCH;
        const first = rank < (wrong ? 10 : 90);
        const second = rank < (wrong ? 1 : 81);
        if (first && x >= FIRST) firstPass++;
        if (first && second && x >= SECOND) secondPass++;
        const rejectAt = !first ? FIRST : twice && !second ? SECOND : 0;
        if (rejectAt && x >= rejectAt) {
          const fall = (x - rejectAt) / 57;
          if (fall < 1) {
            f.ctx.globalAlpha = 1 - fall;
            f.dot(rejectAt + (wrong ? 14 : -14) * fall, laneY + (128 - laneY) * fall, 4.3, color);
            f.ctx.globalAlpha = 1;
          }
        } else if (x < FINISH) {
          f.dot(x, laneY, 4.3, color);
        } else {
          finished++;
        }
      }
      joined += finished;
      if (wrong) mistakes = finished;
      f.text(String(finished), 307, laneY, 14);
      const label = wrong ? tr("近似错配", "Near-matches") : tr("正配", "Matches");
      const y = wrong ? 210 : 188;
      f.dot(16, y, 4.3, color);
      f.text(label, 27, y, 13, "left");
      f.text(String(firstPass), 175, y, 14);
      if (twice) f.text(String(secondPass), 271, y, 14);
      description += tr(`${label}：第一关通过 ${firstPass} 个。`, `${label}: ${firstPass} passed gate one. `);
      if (twice) description += tr(`第二关通过 ${secondPass} 个。`, `${secondPass} passed gate two. `);
    }
    const canvas = f.ctx.canvas;
    if (canvas.getAttribute("aria-description") !== description) canvas.setAttribute("aria-description", description);
    const total = tr(`已接上 ${joined} 个，其中错配 ${mistakes} 个。`, `Joined: ${joined}, including ${mistakes} ${mistakes === 1 ? "near-match" : "near-matches"}.`);
    if (out.textContent !== total) out.textContent = total;
  });
  animate(f.host, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(END, time + dt * ENTRIES_PER_SECOND);
    if (time === END) play.set(false);
    f.redraw();
  });
}
