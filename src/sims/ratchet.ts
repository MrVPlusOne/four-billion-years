// First follow two clean stretches into one sperm. Then watch the least
// damaged class in each pond, stopping at the first irreversible loss.
import { FONT, NARROW, animate, arrow, button, C, circle, easeInOut as ease, label, lineChart, mix, playButton, readout, reducedMotion, row, stage, stepDots, stepText } from "./lib";
import { chromosomePaint } from "./chromosome-art";
import { pond } from "./inheritance-art";
import { tr } from "../i18n";
import { POND, Pond, damagePositions, makePond, pondGeneration } from "./ratchet-model";

const ASEX = C.selfish;
const SEX = C.membrane;
const STRIP = mix(C.machine, C.water, 0.65);
const HIST = 300;
const INTRO = 7;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.72, 495, draw, 1.76);
  const paint = chromosomePaint(s.ctx);
  const still = reducedMotion();
  const ctl = row(host);
  const play = playButton(ctl);
  button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    acc = lost = 0;
    if (time < 3) time = 3;
    else if (time < 5) time = 5;
    else if (time < INTRO) time = INTRO;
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
    if (time < INTRO) {
      const phase = time < 2 ? 1 : time < 4 ? 2 : 3;
      drawExchange(ctx, paint, w, h, still ? [0, 0, 3, 5][phase] : time);
      stepDots(ctx, phase, 3, w / 2, h - 33);
      describe(stepText(phase, 3) + " · " + (phase === 1 ? tr("一个人身上的两份拷贝，各有一处损伤，位置不同。", "One parent has two copies, each marked in a different place.")
        : phase === 2 ? tr("两份拷贝互换一段，两个红叉都到了同一份上。", "The copies exchange stretches. Both marks end up on the same copy.")
        : tr("这个精子碰巧拿到了没有损伤的那份。", "This sperm happens to get the copy with neither mark.")));
      return;
    }

    const pondH = narrow ? h * 0.375 : h * 0.57;
    const pondW = narrow ? w : w / 2;
    const ink = C.inkSoft;
    const green = C.ok;
    ponds.forEach((p, k) => {
      const ox = narrow ? 0 : k * pondW;
      const oy = narrow ? k * pondH : 0;
      ctx.drawImage(pond(), ox + 4, oy + 4, pondW - 8, pondH - 8);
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
    const redraw = time < INTRO;
    time += dt;
    if (time >= INTRO) {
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

// Only the two strands taking part in this exchange are shown.
function drawExchange(ctx: CanvasRenderingContext2D, paint: ReturnType<typeof chromosomePaint>, w: number, h: number, t: number) {
  const mid = w / 2, half = Math.min(w * 0.35, 158);
  const top = h * 0.22, gap = h * 0.083, below = h * 0.50, sperm = h * 0.81;
  const swap = ease((t - 2) / 0.8), take = ease((t - 4) / 0.8);
  const heading = { align: "center", size: 15, weight: 600, halo: false } as const;
  ctx.drawImage(pond(), 10, h * 0.05, w - 20, h * 0.60);
  label(ctx, tr("一个人身上的一对染色体", "One pair in one parent"), mid, h * 0.12, heading);
  if (swap === 0 || swap === 1) label(ctx, tr("互换一段", "Swap ends"), mid, h * 0.40, heading);
  if (take === 0 || take === 1) label(ctx, tr("精子", "Sperm"), mid, sperm - 31, heading);
  const mark = (x: number, y: number) => {
    label(ctx, "×", x, y - 1, { ...heading, size: 24, color: ASEX, weight: 700, halo: C.paper });
  };
  ctx.save();
  ctx.setLineDash([3, 3]); ctx.lineCap = "round"; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(mid, top - 14); ctx.lineTo(mid, top + gap + 14); ctx.stroke();
  ctx.restore();
  for (const j of [0, 1]) {
    const side = j ? 1 : -1;
    const y = top + gap * j;
    paint(mid - half, y, half - 2, j, "left");
    paint(mid + 2, y, half - 2, j, "right");
    mark(mid - side * half * 0.64, y);
    arrow(ctx, mid + side * half * 0.68, top + gap + 17, mid + side * half * 0.68, below - 16);
    ctx.globalAlpha = 0.21;
    paint(mid - half, below + j * gap, half, j, "left");
    paint(mid, below + j * gap, half, 1 - j, "right");
    ctx.globalAlpha = 1;
    if (!swap) continue;
    const leftY = y + (below - top) * swap;
    const rightY = leftY - side * gap * swap;
    const offset = -side * 17 * Math.sin(Math.PI * swap);
    paint(mid - half, leftY, half, j, "left");
    paint(mid + offset, rightY, half, j, "right");
    if (j) mark(mid - half * 0.64, leftY);
    else if (swap < 1) mark(mid + offset + half * 0.64, rightY);
  }
  // Draw the upper copy’s travelling mark above the other passing strip.
  if (swap === 1) mark(mid + half * 0.64, below + gap);
  ctx.globalAlpha = 0.21;
  paint(mid - half, sperm, half, 0, "left"); paint(mid, sperm, half, 1, "right");
  ctx.globalAlpha = 1;
  if (take) {
    const y = below + (sperm - below) * take;
    paint(mid - half, y, half, 0, "left"); paint(mid, y, half, 1, "right");
  }
  if (take === 1) label(ctx, tr("损伤 0 处", "0 marks"), mid, sperm + 28, heading);
}
