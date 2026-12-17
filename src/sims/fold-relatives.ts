import { tr } from "../i18n";
import { circle, css, FONT, NARROW, row, segmented, stage } from "./lib";

// Two sizes stand in for side chains. Positions 2 and 7 share a packing constraint.
const family = [[0,0,1],[1,1,0],[1,0,0],[0,1,1],[0,0,1],[1,0,0],[0,1,1],[1,1,0]];
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.41, 360, () => draw(), 1.12);
  let paired = 7;
  segmented(row(host), tr("对照", "Compare"), [
    { label: tr("第 2、7 位", "Sites 2 & 7"), value: 7 }, { label: tr("第 2、5 位", "Sites 2 & 5"), value: 5 },
  ], paired, v => { paired = v; draw(); });
  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const leftW = narrow ? w : w * 0.48;
    const tableH = narrow ? h * 0.56 : h;
    ctx.fillStyle = css("--paper"); ctx.fillRect(0, 0, w, h);
    ctx.font = `13px ${FONT}`; ctx.textBaseline = "middle"; ctx.fillStyle = css("--ink");
    ctx.textAlign = "left"; ctx.fillText(tr("八个亲戚，各占一行", "Eight relatives, one per row"), 10, 15);
    const step = (tableH - 58) / 8;
    const cols = [0.35, 0.60, 0.85].map(f => f * leftW);
    for (const [j, site] of [2, 5, 7].entries()) {
      ctx.fillStyle = css(site === 2 || site === paired ? "--accent-soft" : "--card");
      ctx.fillRect(cols[j] - 22, 30, 44, tableH - 36);
      ctx.fillStyle = css("--ink"); ctx.textAlign = "center"; ctx.fillText(String(site), cols[j], 40);
    }
    for (const [i, line] of family.entries()) {
      const y = 55 + (i + 0.35) * step;
      ctx.fillStyle = css("--ink-soft"); ctx.textAlign = "left"; ctx.fillText(String.fromCharCode(65 + i), 14, y);
      line.forEach((v, j) => {
        circle(ctx, cols[j], y, (v ? 0.33 : 0.16) * Math.min(step, 28));
        ctx.fillStyle = css(j === 0 || [2,5,7][j] === paired ? "--accent" : "--muted"); ctx.fill();
      });
    }
    const left = narrow ? 0 : leftW + 12, top = narrow ? tableH + 3 : 0;
    const pw = w - left, ph = h - top;
    ctx.fillStyle = css("--water"); ctx.fillRect(left, top, pw, ph);
    ctx.fillStyle = css("--ink"); ctx.textAlign = "left"; ctx.fillText(tr("折起来以后", "The folded chain"), left + 10, top + 16);
    const point = (x: number, y: number) => [left + 6 + x * (pw - 12), top + 33 + y * (ph - 48)];
    const site2 = point(0.30, 0.26);
    // Keep the packing partners one bead diameter apart on both layouts.
    const site7 = [site2[0] + 9, site2[1] + 23];
    const xy = [point(0.08, 0.27), site2, point(0.52, 0.16), point(0.75, 0.19),
      point(0.88, 0.55), point(0.67, 0.72), site7, point(0.14, 0.83)];
    ctx.beginPath(); xy.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = css("--muted"); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xy[1][0], xy[1][1]); ctx.lineTo(xy[paired-1][0], xy[paired-1][1]);
    ctx.strokeStyle = css("--accent"); ctx.lineWidth = 2; ctx.setLineDash([3,5]); ctx.stroke(); ctx.setLineDash([]);
    xy.forEach(([x,y], i) => {
      const chosen = i === 1 || i + 1 === paired;
      circle(ctx, x, y, chosen ? 12 : 9); ctx.fillStyle = css(chosen ? "--accent" : "--card"); ctx.fill();
      ctx.fillStyle = css(chosen ? "--card" : "--ink"); ctx.textAlign = "center"; ctx.fillText(String(i + 1), x, y);
    });
  }
  draw();
}
