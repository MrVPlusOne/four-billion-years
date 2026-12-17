import { tr } from "../i18n";
import { animate, button, playButton, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 220, tr("两群转运 RNA 穿过一道或两道关口。没过关的向下散开，过关的落进右边的成品栏。", "Two groups of transfer RNAs try one gate or two. Rejections fall away, accepted carriers finish on the right."));
  let twice = false, time = 0, lastJoined = "";
  const controls = row(f.host);
  const play = playButton(controls, false, (on) => { if (on && time >= 1) time = 0; });
  button(controls, tr("↺ 重来", "↺ Restart"), () => { time = 0; play.set(false); f.redraw(); });
  segmented(row(f.host), "", [
    { label: tr("一次挑选", "One check"), value: false },
    { label: tr("耗能，再挑一次", "Spend energy, check again"), value: true },
  ], false, (v) => { twice = v; time = 0; play.set(false); f.redraw(); });
  const out = readout(f.host);
  f.drawWith(() => {
    f.text(tr("来试配", "Arrivals"), 39, 15);
    f.text(tr("初选", "First check"), 117, 15);
    if (twice) f.text(tr("再筛一次", "Proofread"), 205, 15);
    f.text(tr("接上链", "Joined"), 302, 15);
    for (const x of twice ? [117, 205] : [117]) {
      f.line([[x, 36], [x, 61]], f.ink, 3);
      f.line([[x, 113], [x, 125]], f.ink, 3);
    }
    if (twice) f.text(tr("花费 GTP", "GTP spent"), 165, 42, 10);
    f.box(275, 46, 55, 74, f.water, 7);
    f.line([[85, 165], [235, 165]], f.pale, 2);
    f.text(tr("脱开，退出", "Rejected"), 160, 181, 11);
    let joined = 0, mistakes = 0;
    for (let i = 0; i < 100; i++) {
      for (const wrong of [false, true]) {
        const rank = (i * 37 + (wrong ? 19 : 0)) % 100;
        // Exact illustrative 90%/10% selection at each gate; ranks are interleaved in arrival order.
        const first = rank < (wrong ? 10 : 90);
        const second = rank < (wrong ? 1 : 81);
        const rejectedAt = !first ? 117 : twice && !second ? 205 : 0;
        const p = Math.min(1, Math.max(0, (time - i * 0.006) / 0.4));
        const startX = 10 + i % 10 * 5, startY = 62 + Math.floor(i / 10) * 4 + (wrong ? 2 : 0);
        const homeX = 282 + i % 10 * 4, homeY = 59 + Math.floor(i / 10) * 5;
        let x = startX + (homeX - startX) * p;
        let y = startY + (homeY - startY) * p;
        if (rejectedAt && x > rejectedAt) {
          const fall = (x - rejectedAt) / (homeX - rejectedAt);
          x = rejectedAt + (i % 9 - 4) * 2 * fall;
          y += (159 - y) * fall;
        }
        f.dot(x, y, 2, wrong ? f.accent : f.green);
        if (!rejectedAt && p === 1) { joined++; if (wrong) mistakes++; }
      }
    }
    f.dot(28, 205, 4, f.green); f.text(tr("合适的 100 个", "100 matches"), 38, 205, 12, "left");
    f.dot(177, 205, 4, f.accent); f.text(tr("差一点的 100 个", "100 near-matches"), 187, 205, 12, "left");
    const count = `${joined}/${mistakes}`;
    if (lastJoined !== count) {
      out.textContent = tr(`已接上 ${joined} 个，其中错配 ${mistakes} 个。`, `Joined: ${joined}, including ${mistakes} ${mistakes === 1 ? "near-match" : "near-matches"}.`);
      lastJoined = count;
    }
  });
  animate(f.host, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(1, time + dt / 7);
    if (time === 1) play.set(false);
    f.redraw();
  });
}
