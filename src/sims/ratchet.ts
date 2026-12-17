// First follow two clean stretches into one child. Then watch the least
// damaged class in each pond, stopping at the first irreversible loss.
import { FONT, NARROW, animate, button, circle, css, lineChart, playButton, readout, row, stage } from "./lib";
import { ease, lerp } from "./cell-kit";
import { tr } from "../i18n";
import { POND, Pond, damagePositions, makePond, pondGeneration } from "./ratchet-model";

const ASEX = "#c2562b";
const SEX = "#2f6db5";
const HIST = 300;
const BIRTH = 5;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 430, () => draw(), 1.76);
  const ctl = row(host);
  const play = playButton(ctl);
  let fast = false;
  const fastBtn = button(ctl, tr("快进", "Fast"), () => {
    fast = !fast;
    fastBtn.classList.toggle("on", fast);
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let ponds: Pond[];
  let bestHist: number[][];
  let time = 0;
  let acc = 0;
  let flash = 0;
  let lost = 0;

  function reset() {
    ponds = [makePond(false), makePond(true)];
    bestHist = [[0], [0]];
    time = acc = flash = lost = 0;
    draw();
  }

  function step() {
    const a = ponds[0];
    const before = a.best;
    const zeros = before === 0 ? a.genomes.filter(g => !g.some(Boolean)).length : 0;
    ponds.forEach((p, i) => {
      pondGeneration(p);
      bestHist[i].push(p.best);
      if (bestHist[i].length > HIST) bestHist[i].shift();
    });
    if (a.best > before) flash = 0.8;
    if (zeros && a.best > 0) {
      lost = zeros;
      acc = 0;
      play.set(false);
    }
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    if (time < BIRTH) {
      drawBirth(ctx, w, h, time);
      out.textContent = time < 1.4 ? tr("两处损伤，位置不同。", "One mark each, in different places.")
        : time < 3.1 ? tr("孩子从左边拿到前半段，从右边拿到后半段。", "The child gets the first half from A and the second from B.")
        : tr("两处损伤，孩子一处也没拿到。", "Neither mark made it into the child.");
      return;
    }

    const pondH = narrow ? h * 0.37 : h * 0.57;
    const pondW = narrow ? w : w / 2;
    const ink = css("--ink-soft");
    const green = css("--green");
    ponds.forEach((p, k) => {
      const ox = narrow ? 0 : k * pondW;
      const oy = narrow ? k * pondH : 0;
      ctx.fillStyle = css("--water");
      ctx.beginPath();
      ctx.roundRect(ox + 3, oy + 3, pondW - 6, pondH - 6, 12);
      ctx.fill();
      ctx.font = `600 ${narrow ? 12 : 13}px ${FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = k ? SEX : ASEX;
      ctx.fillText(k ? tr("有性池塘", "Sexual pond") : tr("无性池塘", "Asexual pond"), ox + 13, oy + 19);
      // Keep the cleanest at top left without sorting the model's own genomes.
      const strips = p.genomes.map(damagePositions).sort((a, b) => a.length - b.length);
      const zeros = strips.filter(m => !m.length).length;
      const count = !k && lost ? `${lost} → 0` : String(zeros);
      ctx.textAlign = "right";
      ctx.fillStyle = !k && lost ? ASEX : ink;
      ctx.fillText(tr(`无损伤  ${count}`, `Clean  ${count}`), ox + pondW - 13, oy + 19);

      const cols = 8;
      const cw = (pondW - 18) / cols;
      const ch = (pondH - 39) / (POND / cols);
      const bw = cw - 6;
      ctx.textAlign = "center";
      ctx.font = `600 ${Math.min(11, ch * 0.55)}px ${FONT}`;
      strips.forEach((marks, i) => {
        const x = ox + 9 + (i % cols) * cw + cw / 2;
        const y = oy + 30 + Math.floor(i / cols) * ch + ch / 2;
        ctx.fillStyle = marks.length ? ink : green;
        ctx.fillText(String(marks.length), x, y - ch * 0.20);
        ctx.fillStyle = marks.length ? "#c2ced6" : "#88c49b";
        ctx.fillRect(x - bw / 2, y + ch * 0.15, bw, 4);
        ctx.fillStyle = ASEX;
        for (const f of marks) ctx.fillRect(x - bw / 2 + f * (bw - 1.5), y + ch * 0.15 - 0.5, 1.5, 5);
      });
      if (!k && flash > 0) {
        ctx.strokeStyle = `rgba(194,86,43,${flash / 0.8})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ox + 3, oy + 3, pondW - 6, pondH - 6, 12);
        ctx.stroke();
      }
    });
    const chartTop = (narrow ? 2 : 1) * pondH + 28;
    const chart = { x: 30, y: chartTop, w: w - 46, h: h - chartTop - 26 };
    // Give the first click room on the graph before the history fills up.
    const xmax = Math.max(30, bestHist[0].length - 1);
    const ymax = 2 * Math.ceil(Math.max(2, ...bestHist.flat()) / 2);
    lineChart(ctx, chart, [
      { data: bestHist[0], color: ASEX, width: 2.5 },
      { data: bestHist[1], color: SEX, width: 2.5 },
    ], { xmax, ymin: 0, ymax, yTicks: [0, ymax / 2, ymax], xLabel: tr("代 →", "generations →"), yLabel: tr("池里最干净的那个，带着几处损伤", "Damaged sites in the cleanest individual") });

    const [a, b] = ponds;
    if (lost) {
      circle(ctx, chart.x + chart.w * (bestHist[0].length - 1) / xmax, chart.y + chart.h * (1 - a.best / ymax), 4);
      ctx.fillStyle = ASEX;
      ctx.fill();
    }
    out.innerHTML = lost ? tr(
      `第 ${a.generation} 代，咔哒！无性池塘里最后的 <b>0</b> 消失了。按播放继续。`,
      `Click! The asexual pond lost its last <b>0</b> in generation ${a.generation}. Press Play to continue.`,
    ) : tr(
      `第 <b>${a.generation}</b> 代 · 损伤最少的个体：无性池塘 <b style="color:${ASEX}">${a.best}</b> 处，有性池塘 <b style="color:${SEX}">${b.best}</b> 处 · 棘轮响了 <b>${a.clicks}</b> 下`,
      `Generation <b>${a.generation}</b> · Fewest marks · asexual <b style="color:${ASEX}">${a.best}</b> · sexual <b style="color:${SEX}">${b.best}</b> · Ratchet clicks <b>${a.clicks}</b>`,
    );
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    lost = 0;
    const redraw = time < BIRTH || flash > 0;
    time += dt;
    if (time >= BIRTH) {
      flash = Math.max(0, flash - dt);
      acc += dt;
      const every = fast ? 0.03 : 0.25;
      if (!redraw && acc < every) return;
      while (acc >= every && play.isPlaying()) {
        acc -= every;
        step();
      }
    }
    draw();
  });
  reset();
}

// A worked example before the random run. The halves are one possible
// combination, not a rule about where the model must switch parents.
function drawBirth(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const narrow = w < NARROW;
  const mid = w / 2;
  const r = Math.min(w * 0.215, 126);
  const top = h * 0.34, bottom = h * 0.71;
  const colors = [SEX, css("--act5")];
  const ink = css("--ink");
  const travel = ease((t - 1.4) / 1.7);
  const bandH = narrow ? 24 : 32;
  ctx.fillStyle = css("--water");
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 ${narrow ? 16 : 19}px ${FONT}`;
  ctx.fillStyle = ink;
  ctx.fillText(tr("有性池塘里的一次出生", "One birth in the sexual pond"), mid, h * 0.095);

  function individual(x: number, y: number, name: string, count: string, color: string) {
    ctx.font = `600 ${narrow ? 14 : 16}px ${FONT}`;
    const badge = x + ctx.measureText(name).width / 2 + 4;
    ctx.fillStyle = ink;
    ctx.fillText(name, x - 16, y);
    circle(ctx, badge, y, 13);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = css("--card");
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(count, badge, y);
  }

  function stretch(x: number, y: number, fill: string) {
    ctx.fillStyle = fill;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.roundRect(x - r / 2 + j * r / 4 + 1, y - bandH / 2, r / 4 - 2, bandH, 3);
      ctx.fill();
    }
  }
  for (const k of [0, 1]) {
    const dir = k ? 1 : -1;
    const cx = mid + dir * w * 0.245;
    const from = cx + dir * r / 2, to = mid + dir * r / 2;
    individual(cx, top - 42, k ? tr("亲本 B", "Parent B") : tr("亲本 A", "Parent A"), "1", ASEX);
    stretch(from, top, colors[k]);
    stretch(cx - dir * r / 2, top, "#c6d4dc");
    ctx.fillStyle = ASEX;
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText("×", cx - dir * r * 0.375, top - 1);
    ctx.strokeStyle = colors[k];
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(from, top + bandH / 2 + 5);
    ctx.bezierCurveTo(from, h * 0.53, to, h * 0.54, to, bottom - bandH / 2 - 5);
    ctx.stroke();
    ctx.setLineDash([]);
    stretch(to, bottom, "#dae5eb");
    const slide = travel * travel * (3 - 2 * travel);
    stretch(lerp(from, to, slide), lerp(top, bottom, travel), colors[k]);
  }
  individual(mid, bottom + 42, tr("孩子", "Child"), travel === 1 ? "0" : "?", travel === 1 ? css("--green") : ink);
}
