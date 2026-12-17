// First follow two clean stretches into one child. Then watch the least
// damaged class in each pond, stopping at the first irreversible loss.
import { FONT, NARROW, animate, button, C, circle, easeInOut as ease, label, lineChart, mix, playButton, readout, row, stage, stepDots, stepText } from "./lib";
import { lerp } from "./cell-kit";
import { tr } from "../i18n";
import { POND, Pond, damagePositions, makePond, pondGeneration } from "./ratchet-model";

const ASEX = C.selfish;
const SEX = C.membrane;
const STRIP = mix(C.machine, C.water, 0.65);
const HIST = 300;
const BIRTH = 5;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.72, 495, draw, 1.96);
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    acc = lost = 0;
    if (time < 2.25) time = 2.25;
    else if (time < 3.5) time = 3.5;
    else if (time < BIRTH) time = BIRTH;
    else step();
    draw();
  });
  let fast = false;
  const fastBtn = button(ctl, tr("快进", "Fast"), () => {
    fast = !fast;
    fastBtn.classList.toggle("on", fast);
    fastBtn.setAttribute("aria-pressed", String(fast));
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  fastBtn.setAttribute("aria-pressed", "false");
  const out = readout(host);

  let ponds: Pond[];
  let bestHist: number[][];
  let time = 0;
  let acc = 0;
  let previous = "";
  function describe(text: string) {
    if (text !== previous) out.innerHTML = previous = text;
  }
  let lost = 0;

  function reset() {
    ponds = [makePond(false), makePond(true)];
    bestHist = [[0], [0]];
    time = acc = lost = 0;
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
    if (zeros && a.best > 0) {
      lost = zeros;
      acc = 0;
      play.set(false);
    }
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    if (time < BIRTH) {
      drawBirth(ctx, w, h, time);
      const phase = time < 1.4 ? 1 : time < 3.1 ? 2 : 3;
      stepDots(ctx, phase, 3, w / 2, h - 33);
      describe(stepText(phase, 3) + " · " + (phase === 1 ? tr("两处损伤，位置不同。", "One mark each, in different places.")
        : phase === 2 ? tr("孩子从左边拿到前半段，从右边拿到后半段。", "The child gets the first half from A and the second from B.")
        : tr("两处损伤，孩子一处也没拿到。", "Neither mark made it into the child.")));
      return;
    }

    const pondH = narrow ? h * 0.375 : h * 0.57;
    const pondW = narrow ? w : w / 2;
    const ink = C.inkSoft;
    const green = C.ok;
    ponds.forEach((p, k) => {
      const ox = narrow ? 0 : k * pondW;
      const oy = narrow ? k * pondH : 0;
      ctx.fillStyle = C.water;
      ctx.beginPath();
      ctx.roundRect(ox + 7, oy + 7, pondW - 14, pondH - 14, 8);
      ctx.fill();
      ctx.textBaseline = "middle";
      ctx.strokeStyle = k ? SEX : ASEX;
      ctx.lineWidth = 3;
      if (k) ctx.setLineDash([5, 3]);
      ctx.beginPath(); ctx.moveTo(ox + 14, oy + 21); ctx.lineTo(ox + 27, oy + 21); ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, k ? tr("有性池塘", "Sexual pond") : tr("无性池塘", "Asexual pond"), ox + 32, oy + 21, { weight: 600, size: 13, halo: false });
      // Keep the cleanest at top left without sorting the model's own genomes.
      const strips = p.genomes.map(damagePositions).sort((a, b) => a.length - b.length);
      const zeros = strips.filter(m => !m.length).length;
      const count = !k && lost ? `${lost} → 0` : String(zeros);
      label(ctx, tr(`无损伤  ${count}`, `Clean  ${count}`), ox + pondW - 16, oy + 21,
        { size: narrow ? 12 : 13, weight: 600, align: "right", halo: false });

      const cols = 8;
      const cw = (pondW - 30) / cols;
      const ch = (pondH - 48) / (POND / cols);
      const bw = cw - 6;
      ctx.textAlign = "center";
      ctx.font = `600 11px ${FONT}`;
      strips.forEach((marks, i) => {
        const x = ox + 15 + (i % cols) * cw + cw / 2;
        const y = oy + 35 + Math.floor(i / cols) * ch + ch / 2;
        if (i === 0) {
          ctx.beginPath(); ctx.roundRect(x - cw / 2, y - ch / 2, cw, ch, 4);
          ctx.fillStyle = C.card; ctx.fill();
          ctx.strokeStyle = k ? SEX : ASEX; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.fillStyle = ink;
        ctx.fillText(String(marks.length), x, y - ch * 0.20);
        ctx.fillStyle = marks.length ? STRIP : green;
        ctx.fillRect(x - bw / 2, y + ch * 0.15, bw, 4);
        ctx.fillStyle = ASEX;
        for (const f of marks) ctx.fillRect(x - bw / 2 + f * (bw - 1.5), y + ch * 0.15 - 0.5, 1.5, 5);
      });
      if (!k && lost) {
        ctx.strokeStyle = ASEX;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ox + 7, oy + 7, pondW - 14, pondH - 14, 8);
        ctx.stroke();
      }
    });
    const chartTop = (narrow ? 2 : 1) * pondH + 28;
    const chart = { x: 30, y: chartTop, w: w - 46, h: h - chartTop - 26 };
    // Give the first click room on the graph before the history fills up.
    const xmax = Math.max(30, bestHist[0].length - 1);
    const ymax = 2 * Math.ceil(Math.max(2, ...bestHist.flat()) / 2);
    lineChart(ctx, chart, [], { xmax, ymin: 0, ymax, yTicks: [0, ymax / 2, ymax],
      xLabel: tr("代 →", "generations →") });
    label(ctx, tr("框里的个体有几处损伤？", "Marks on each boxed strip"), chart.x, chartTop - 14, { weight: 600 });
    // The minimum can jump only by whole sites. Show ties as a blue dash on orange.
    const [a, b] = ponds;
    bestHist.forEach((history, k) => {
      ctx.strokeStyle = k ? SEX : ASEX;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      if (k) ctx.setLineDash([6, 4]);
      const y = (v: number) => chart.y + chart.h * (1 - v / ymax);
      ctx.beginPath();
      let x = chart.x;
      ctx.moveTo(x, y(history[0]));
      for (let j = 1; j < history.length; j++) {
        x = chart.x + chart.w * j / xmax;
        ctx.lineTo(x, y(history[j - 1]));
        ctx.lineTo(x, y(history[j]));
      }
      ctx.stroke(); ctx.setLineDash([]);
      circle(ctx, x, y(ponds[k].best), k ? 3 : 5);
      ctx.fillStyle = k ? SEX : ASEX; ctx.fill();
    });
    describe(lost ? tr(
      `第 ${a.generation} 代，咔哒！无性池塘里最后的 <b>0</b> 消失了。按播放继续。`,
      `Click! The asexual pond lost its last <b>0</b> in generation ${a.generation}. Press Play to continue.`,
    ) : tr(
      `第 <b>${a.generation}</b> 代 · 损伤最少的个体：无性池塘 <b style="color:${ASEX}">${a.best}</b> 处，有性池塘 <b style="color:${SEX}">${b.best}</b> 处 · 棘轮响了 <b>${a.clicks}</b> 下`,
      `Generation <b>${a.generation}</b> · Fewest marks · asexual <b style="color:${ASEX}">${a.best}</b> · sexual <b style="color:${SEX}">${b.best}</b> · Ratchet clicks <b>${a.clicks}</b>`,
    ));
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    lost = 0;
    const redraw = time < BIRTH;
    time += dt;
    if (time >= BIRTH) {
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
  const r = Math.min(w * 0.205, 126);
  const top = h * 0.31, bottom = h * 0.68;
  const colors = [SEX, C.ok];
  const ink = C.ink;
  const travel = ease((t - 1.4) / 1.7);
  const bandH = narrow ? 25 : 32;
  ctx.fillStyle = C.water;
  ctx.fillRect(0, 0, w, h);
  const names = { align: "center", size: narrow ? 14 : 16, weight: 600, halo: false } as const;
  label(ctx, tr("有性池塘里的一次出生", "One birth in the sexual pond"), mid, h * 0.095, { ...names, size: 16 });

  function individual(x: number, y: number, name: string, count: string, color: string) {
    const width = label(ctx, name, x - 16, y, names);
    const badge = x + width / 2 + 4;
    circle(ctx, badge, y, 13);
    ctx.fillStyle = color;
    ctx.fill();
    label(ctx, count, badge, y, { ...names, size: 16, color: C.card });
  }

  function stretch(x: number, y: number, fill: string) {
    ctx.fillStyle = fill;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.roundRect(x - r / 2 + j * r / 4 + 1, y - bandH / 2, r / 4 - 2, bandH, 3);
      ctx.fill();
      // Faint crossbars distinguish the two strands of each inherited stretch.
      if (fill === STRIP) continue;
      const left = x - r / 2 + j * r / 4 + 3;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.56;
      for (let dx = 0; dx < r / 4 - 5; dx += 4) {
        ctx.fillRect(left + dx, y - bandH * 0.29, 1, bandH * 0.58);
      }
      ctx.globalAlpha = 1; ctx.fillStyle = fill;
    }
  }
  for (const k of [0, 1]) {
    const dir = k ? 1 : -1;
    const cx = mid + dir * w * 0.245;
    const from = cx + dir * r / 2, to = mid + dir * r / 2;
    individual(cx, top - 42, k ? tr("亲本 B", "Parent B") : tr("亲本 A", "Parent A"), "1", ASEX);
    stretch(from, top, colors[k]);
    stretch(cx - dir * r / 2, top, STRIP);
    label(ctx, "×", cx - dir * r * 0.375, top - 1, { ...names, size: 22, weight: 700, color: ASEX });
    ctx.strokeStyle = colors[k];
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(from, top + bandH / 2 + 5);
    ctx.bezierCurveTo(from, h * 0.53, to, h * 0.54, to, bottom - bandH / 2 - 5);
    ctx.stroke();
    ctx.setLineDash([]);
    stretch(to, bottom, STRIP);
    const slide = travel * travel * (3 - 2 * travel);
    // The moving copies follow the same cubic curve as their guides.
    const y = lerp(top, bottom, slide) + 3 * travel * (1 - travel) * lerp(h * 0.53 - top, h * 0.54 - bottom, travel);
    // The leading edge peels away first, then the strip settles flat.
    ctx.save(); ctx.translate(lerp(from, to, slide), y);
    ctx.rotate(dir * 0.14 * Math.sin(travel * Math.PI * 2));
    stretch(0, 0, colors[k]); ctx.restore();
  }
  individual(mid, bottom + 42, tr("孩子", "Child"), travel === 1 ? "0" : "?", travel === 1 ? C.ok : ink);
}
