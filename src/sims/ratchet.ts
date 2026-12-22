// First follow two clean stretches into one sperm. Then watch the least
// damaged class in each pond, stopping at the first irreversible loss.
import { stepPlayer } from "./step-player";
import { FONT, NARROW, arrow, button, C, circle, easeInOut as ease, guide, label, lineChart, mix, readout, row, stage } from "./lib";
import { chromosomePaint } from "./chromosome-art";
import { example } from "./worked-example";
import { pond } from "./inheritance-art";
import { tr } from "../i18n";
import { POND, Pond, damagePositions, makePond, pondGeneration } from "./ratchet-model";

const ASEX = C.selfish;
const SEX = C.membrane;
const STRIP = mix(C.machine, C.water, 0.65);
const HIST = 300;

export function mount(el: HTMLElement): void {
  if (el.dataset.mode === "sperm") {
    const exchange = example(el, 280, [
      tr("一个人身上的一对染色体，各有一处损伤，位置不同。", "In one parent, the two chromosomes carry marks in different places."),
      tr("沿虚线互换一段，两个红叉都到了下面那条上。", "Swapping ends at the dashed line puts both marks on the lower strip."),
      tr("这个精子碰巧拿到了上面那条，一个红叉都没带走。", "This sperm happens to get the upper strip, free of both marks."),
    ], (ctx, t) => drawExchange(ctx, chromosomePaint(ctx), 340, 280, t));
    guide(el, (_, tick) => exchange.seek(tick / 100));
    return;
  }
  const comparison = example(el, 240, [
    tr("每个个体一条带子，红叉代表损伤，框里的这一条损伤最少。", "Each individual gets one strip, and the box picks out the strip with the fewest marks."),
    tr("克隆传下整条带子，最后一个零没留下孩子，新一代就都带着损伤。", "Clones copy whole strips, so when the last zero leaves no children, every child has a mark."),
    tr("换成有性生殖，孩子每一处都从双亲中随机挑一方来抄，两个红叉恰好都躲过了。", "Copying each position from a randomly chosen parent lets this child miss both marks."),
  ], pondExample, { label: tr("比较两个池塘", "Compare ponds"), mount: population });
  guide(el, (part, tick, previous) => {
    if (part === 0) comparison.seek(tick / 100);
    else if (previous < 0) comparison.seek(null);
  });
}

function pondExample(ctx: CanvasRenderingContext2D, t: number) {
  const paint = chromosomePaint(ctx);
  const centre = { align: "center", weight: 600 } as const;
  ctx.drawImage(pond(), 4, 3, 332, 234);
  label(ctx, tr("亲代", "Parents"), 170, 20, centre);
  const cross = (x: number, y: number) => label(ctx, "×", x, y, { ...centre, color: ASEX, size: 22 });
  const box = (x: number, y: number) => {
    ctx.lineWidth = 2; ctx.strokeStyle = C.ok;
    ctx.beginPath(); ctx.roundRect(x - 47, y - 17, 94, 34, 6); ctx.stroke();
  };
  for (let i = 0; i < 3; i++) {
    const cx = 62 + 108 * i;
    paint(cx - 40, 52, 80, i);
    if (i !== 2) cross(cx + (i ? -24 : 24), 52);
    label(ctx, i === 2 ? "0" : "1", cx, 84, centre);
  }
  box(278, 52);
  if (t <= 0) return;
  const sex = t > 1;
  const k = ease(sex ? t - 1 : t);
  label(ctx, sex ? tr("有性生殖", "Sex") : tr("克隆", "Clones"), 270, 122, centre);
  for (let i = 0; i < 2; i++) {
    const x = 62 + 108 * i;
    arrow(ctx, x, 100, sex ? 142 + 56 * i : x, 148);
    const y = 52 + 123 * k;
    if (!sex) {
      paint(x - 40, y, 80, i);
      cross(x + (i ? -24 : 24), y);
      if (k === 1) label(ctx, "1", x, 210, centre);
    } else {
      const offset = (170 - x) * k;
      paint(x + offset + (i ? 0 : -40), y, 40, i, i ? "right" : "left");
    }
  }
  if (k === 1) {
    box(sex ? 170 : 62, 175);
    if (sex) label(ctx, "0", 170, 210, centre);
  }
}

function population(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.63, 460, draw, 1.19);
  const ctl = row(host, "controls experiment-controls");
  const play = stepPlayer(ctl);
  const next = button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    acc = lost = 0;
    step();
    draw();
  });
  let fast = false;
  const fastBtn = button(ctl, tr("快进", "Fast"), () => setFast(!fast));
  function setFast(on: boolean) {
    fast = on;
    fastBtn.classList.toggle("on", fast);
    fastBtn.setAttribute("aria-pressed", String(fast));
  }
  const restart = button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  next.dataset.action = "advance";
  restart.dataset.action = "restart";
  fastBtn.dataset.action = "experiment";
  ctl.querySelector<HTMLButtonElement>(".btn-play")!.dataset.action = "run";
  fastBtn.setAttribute("aria-pressed", "false");
  const out = readout(host);
  const tally = document.createElement("div");
  tally.className = "readout experiment-result";
  s.canvas.after(tally);

  let ponds: Pond[];
  let bestHist: number[][];
  let acc = 0;
  let previous = "";
  function describe(text: string, numbers: boolean) {
    if (text === previous) return;
    out.hidden = numbers;
    tally.hidden = !numbers;
    (numbers ? tally : out).innerHTML = previous = text;
  }
  let lost = 0;

  function reset() {
    ponds = [makePond(false), makePond(true)];
    bestHist = [[0], [0]];
    acc = lost = 0;
    draw();
  }

  function step(random = Math.random) {
    const a = ponds[0];
    const before = a.best;
    const zeros = before === 0 ? a.genomes.filter(g => !g.some(Boolean)).length : 0;
    ponds.forEach((p, i) => {
      pondGeneration(p, random);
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
    ctx.lineJoin = "round";
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const pondH = narrow ? h * 0.315 : h * 0.57;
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
      label(ctx, k ? tr("有性池塘", "Sexual pond") : tr("无性池塘", "Cloning pond"), ox + 32, oy + 21, { weight: 600, size: 13, halo: false });
      // Keep the cleanest at top left without sorting the model's own genomes.
      const strips = p.genomes.map(damagePositions).sort((a, b) => a.length - b.length);
      const zeros = strips.filter(m => !m.length).length;
      const count = !k && lost ? `${lost} → 0` : String(zeros);
      label(ctx, tr(`无损伤  ${count}`, `Clean  ${count}`), ox + pondW - 16, oy + 21,
        { size: narrow ? 12 : 13, weight: 600, align: "right", halo: false });

      const cols = narrow ? 6 : 8;
      const cw = (pondW - 30) / cols;
      const ch = (pondH - 43) / (narrow ? 2 : POND / cols);
      const bw = cw - 6;
      ctx.textAlign = "center";
      ctx.font = `600 ${narrow ? 12 : 11}px ${FONT}`;
      strips.slice(0, narrow ? 12 : POND).forEach((marks, i) => {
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
    label(ctx, tr("每代最少损伤数", "Fewest marks each generation"), chart.x, chartTop - 14, { weight: 600 });
    // The minimum can jump only by whole sites. Show ties as a blue dash on orange.
    const [a, b] = ponds;
    bestHist.forEach((history, k) => {
      ctx.strokeStyle = k ? SEX : ASEX;
      ctx.lineWidth = 2.5;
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
    describe(!a.generation ? tr(
      "各有 64 个个体，平均新增损伤相同。按下一步换一代。框每代重选。" + (narrow ? "这里只画损伤最少的 12 条。" : ""),
      "64 per pond, same average new damage. Step one generation at a time. Each box picks a new minimum." + (narrow ? " Only the 12 cleanest are shown." : ""),
    ) : lost ? tr(
      `第 ${a.generation} 代，咔哒！无性池塘里最后的 <b>0</b> 消失了。按播放继续。`,
      `Click! The cloning pond lost its last <b>0</b> in generation ${a.generation}. Press Play to continue.`,
    ) : tr(
      `第 <b>${a.generation}</b> 代 · 损伤最少的个体：无性池塘 <b style="color:${ASEX}">${a.best}</b> 处，有性池塘 <b style="color:${SEX}">${b.best}</b> 处 · 棘轮响了 <b>${a.clicks}</b> 下`,
      `Generation <b>${a.generation}</b> · Fewest marks · cloning <b style="color:${ASEX}">${a.best}</b> · sexual <b style="color:${SEX}">${b.best}</b> · Ratchet clicks <b>${a.clicks}</b>`,
    ), a.generation > 0 && !lost);
  }

  play.animate(host, (dt) => {
    if (!play.isPlaying()) return;
    lost = 0;
    acc += dt;
    const every = fast ? 0.05 : ponds[0].generation < 3 ? 1.4 : 0.45;
    if (acc < every) return;
    acc = 0;
    step();
    draw();
  });
  reset();
  guide(el, (part, tick, previous, random) => {
    if (!part) return;
    if (previous < 0) {
      play.set(false);
      reset();
    }
    while (ponds[0].generation < tick) {
      lost = 0;
      step(random);
    }
    setFast(part === 3);
    play.set(part > 1 && !lost && tick < 120);
    draw();
  }, Array(4).fill(1743));
  return host;
}

// Only the two strands taking part in this exchange are shown.
function drawExchange(ctx: CanvasRenderingContext2D, paint: ReturnType<typeof chromosomePaint>, w: number, h: number, t: number) {
  const mid = w / 2, half = Math.min(w * 0.35, 158);
  const top = h * 0.22, gap = h * 0.083, below = h * 0.50, sperm = h * 0.81;
  const swap = ease(t), take = ease(t - 1);
  const heading = { align: "center", size: 15, weight: 600, halo: false } as const;
  ctx.drawImage(pond(), 10, h * 0.05, w - 20, h * 0.60);
  label(ctx, tr("一个人身上的一对染色体", "One pair in one parent"), mid, h * 0.12, heading);
  if (swap === 0 || swap === 1) label(ctx, tr("互换一段", "Swap ends"), mid, h * 0.40, heading);
  if (take === 1) label(ctx, tr("精子", "Sperm"), mid, sperm - 31, heading);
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
