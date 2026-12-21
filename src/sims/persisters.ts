// A schematic family tree seen from above. Each half of the field is filled
// by the descendants of one sleeper. The rings move to *different* cells.
import { tr } from "../i18n";
import { bloom, fill, grain, line, plate } from "./illustration";
import { C, NARROW, arrow, circle, easeInOut, guide, label, mix, readout, stage, stepDots, stepText, wash } from "./lib";
import { cellSequence } from "./cell-sequence";

const cells = Array.from({ length: 32 }, (_, i) => ({
  x: (i % 8 + 0.5 + 0.08 * Math.sin(5 * i)) / 8,
  y: (Math.floor(i / 8) + 0.5 + 0.08 * Math.cos(7 * i)) / 4,
  angle: Math.sin(13.9 * i) * 0.67,
  // Stagger the losses, with most early in each shaded interval.
  loss: 0.06 + 0.51 * (((i * 13) % 32) / 31) ** 2,
}));
const first = [10, 21], second = [6, 25];
// Daughters spread into two, then four, then eight columns. Each new
// generation starts exactly where its parents stopped.
function grid(cols: number, rows: number) {
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: (i % cols + 0.5) / cols, y: (Math.floor(i / cols) + 0.5) / rows,
    angle: 0.3 * Math.sin(7 * i),
  }));
}
const generations = [first.map(i => cells[i]), grid(4, 1), grid(4, 2), grid(8, 2), cells];
const branches = generations.map((children, n) => {
  const parents = generations[Math.max(0, n - 1)];
  const cols = [2, 2, 4, 4, 8][n], rows = parents.length / cols;
  return children.map(child => ({
    child, parent: parents[Math.floor(child.x * cols) + Math.floor(child.y * rows) * cols],
  }));
});

const green = mix(C.ok, C.ink, 0.42);
const shade = mix(C.water, C.machine, 0.18);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  let time = 0, inherited = false;
  let last = "";
  const s = stage(host, 0.545, 360, () => draw(time, inherited), 1.2);
  const { ctx } = s;
  const sequence = cellSequence(host, [tr("持留菌", "Persisters"), tr("抗药性遗传", "Inherited resistance")], 6, draw);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const rod = (colour: string) => plate(46, 22, c => {
    const wall = new Path2D("M12 2Q22 1 35 2C47 3 47 20 35 20Q22 21 11 20C-2 19 0 2 12 2Z");
    const rim = mix(colour, C.ink, 0.55);
    fill(c, wall, mix(colour, C.paper, 0.44));
    c.clip(wall);
    bloom(c, 17, 12, 23, 11, colour, 0.86, 56);
    bloom(c, 37, 14, 13, 8, colour, 0.83, 31);
    grain(c, wall, 0.46);
    line(c, "M5 12Q8 18 16 16M11 14L18 14M28 17Q38 18 41 12", rim, 1);
    line(c, wall, rim, 3.6);
  });
  const growing = rod(C.ok), asleep = rod(C.dead);
  const water = plate(320, 180, c => {
    bloom(c, 102, 100, 125, 84, C.membrane, 0.075, 69);
    bloom(c, 238, 78, 101, 86, C.machine, 0.095, 43);
    const area = new Path2D();
    area.rect(0, 0, 320, 180);
    grain(c, area, 0.17);
  });
  const titles = [
    tr("用药前", "Before the drug"), tr("换了谁在睡？", "Who is asleep now?"), tr("药来了", "Drug present"), tr("药撤走了", "Drug gone"),
    tr("看它们的后代", "The next generations"), tr("同一种药又来了", "Same drug again"),
  ];
  const lines = [
    tr("圈里的几只早就停了工，别的还在长。", "The ringed cells have stopped growing. The others are still growing."),
    tr("一只醒了，另一只碰巧睡着了。药还没来。", "One wakes up and another falls asleep, all before the drug arrives."),
    tr("正在长的死了，睡着的活了下来。", "The growing cells die. The sleepers survive."),
    tr("睡着的醒来，又开始分裂了。", "The sleepers wake up and start dividing again."),
    tr("后代大多在生长，碰巧又有几只睡着了。", "Most offspring grow. A few fall asleep again by chance."),
    tr("后代照样死了一大片。活下来的又是睡着的那几只。", "Most offspring die just as before. Again, only the sleepers survive."),
  ];
  const comparison = [
    tr("换成一家都能抗药的细菌。", "Now follow a family with inherited resistance."),
    tr("它们都带着同样的抗药本领。", "All these cells share the same resistance."),
    tr("药还在，它们就能继续分裂。", "These cells keep dividing with the drug present."),
    tr("没了药，它们也在生长。", "They also grow without the drug."),
    tr("后代继承了抗药的本领。", "The offspring inherit resistance."),
    tr("药又来了，后代照样能长。", "Their offspring keep growing when the drug returns."),
  ];

  function draw(position: number, resistant: boolean) {
    time = position;
    inherited = resistant;
    const { w, h } = s;
    const narrow = w < NARROW;
    const step = Math.ceil(position);
    const t = position - 1;
    const text = `${stepText(step + 1, titles.length)} · ${(resistant ? comparison : lines)[step]}`;
    if (last !== text) out.textContent = last = text;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    label(ctx, titles[step === 1 && resistant ? 0 : step], w / 2, 18, { size: 15, weight: 600, align: "center", halo: false });
    stepDots(ctx, step + 1, titles.length, w / 2, 36);
    const fw = narrow ? w - 24 : w * 0.52;
    const fh = narrow ? h * 0.42 : h * 0.58;
    const fy = narrow ? 52 : 0.5 * (h - fh);
    const drug = (t > 0 && t <= 1) || t > 3;
    // Keep the same water grain through both shaded intervals on the plot.
    ctx.save();
    ctx.translate(12, fy);
    ctx.beginPath();
    ctx.roundRect(0, 0, fw, fh, 22);
    ctx.fillStyle = drug ? shade : C.water;
    ctx.fill();
    ctx.save(); ctx.clip();
    ctx.drawImage(water, 0, 0, fw, fh);
    ctx.restore();
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(3, 3, fw - 6, fh - 6, 19);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = wash(C.machine, 0.69);
    ctx.stroke();
    const unit = Math.min((fw - 16) / 8, (fh - 16) / 4);
    function bacterium(x: number, y: number, angle: number, sleep: number, alpha = 1) {
      if (alpha <= 0) return;
      ctx.save();
      ctx.translate(8 + x * (fw - 16), 8 + y * (fh - 16));
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;
      const r = unit * 0.156 * (0.5 + 0.5 * alpha);
      const half = r * (2.25 - 0.6 * sleep);
      if (sleep < 1) ctx.drawImage(growing, -half, -r, half * 2, r * 2);
      if (sleep > 0) {
        ctx.globalAlpha = alpha * sleep;
        ctx.drawImage(asleep, -half, -r, half * 2, r * 2);
        circle(ctx, 0, 0, unit * 0.41);
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        ctx.strokeStyle = green;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.8);
        ctx.lineTo(0, r * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (resistant) {
      cells.forEach(({ x, y, angle }, i) => {
        const split = i % 2 ? 0 : easeInOut((t - ((i * 7) % 32) / 8) * 4);
        bacterium(x, y - split * 0.052, angle * (1 - split), 0);
        if (split) bacterium(x, y + split * 0.052, angle * (1 - split), 0, split);
      });
    } else if (t < 0) {
      const wake = 1 - easeInOut((position - 0.1) / 0.4);
      const doze = easeInOut((position - 0.48) / 0.4);
      cells.forEach(({ x, y, angle }, i) => {
        const sleep = i === 30 ? wake : i === first[1] ? doze : Number(i === first[0]);
        bacterium(x, y, angle, sleep);
      });
    } else if (t <= 1 || t >= 3) {
      const sleepers = t <= 1 ? first : second;
      const elapsed = t <= 1 ? t : t - 3;
      cells.forEach(({ x, y, angle, loss }, i) => {
        const sleep = sleepers.includes(i);
        bacterium(x, y, angle, Number(sleep), sleep ? 1 : 1 - easeInOut((elapsed - loss) / 0.18));
      });
    } else {
      const progress = t < 2 ? Math.max(0, (t - 1.3) / 0.7) : 1 + (t - 2) * 3;
      const generation = Math.ceil(progress);
      const split = easeInOut(progress - generation + 1);
      branches[generation].forEach(({ child, parent }, i) => {
        const between = (a: number, b: number) => a + (b - a) * split;
        const sleep = 1 - easeInOut((t - 1) / 0.3) + (generation === 4 && second.includes(i) ? easeInOut((t - 2.86) / 0.14) : 0);
        bacterium(between(parent.x, child.x), between(parent.y, child.y), between(parent.angle, child.angle), sleep);
      });
    }
    ctx.restore();
    label(ctx, resistant ? tr("全家都能抗药", "This family resists the drug") : tr("绿的在长 · 圈里在睡", "Green cells grow · ringed cells sleep"),
      12 + fw / 2, fy + fh + 17, { align: "center", halo: false });
    plot(narrow ? 21 : fw + 46, narrow ? fy + fh + 56 : fy + 12, narrow ? w - 39 : w - fw - 63, narrow ? h - fy - fh - 87 : fh - 21);
  }

  function plot(x: number, y: number, w: number, h: number) {
    const px = (t: number) => x + w * (0.16 + 0.2 * Math.max(t, 0) + 0.16 * Math.min(t, 0));
    const bottom = y + h;
    const baseline = bottom - 5;
    const py = (t: number) => {
      if (inherited) return baseline - h * (0.6 + Math.max(0, t) * 0.075);
      const fall = (f: number) => (1 - Math.min(1, Math.max(0, f) / 0.8)) ** 3;
      const fraction = t <= 1 ? fall(t) : t < 3 ? (2 ** (t < 2 ? t - 1 : 1 + 3 * (t - 2)) - 1) / 15 : fall(t - 3);
      return baseline - h * (0.0375 + 0.5625 * fraction);
    };
    label(ctx, tr("活着的细菌", "Living cells"), x, y - 10, { weight: 600, halo: false });
    ctx.fillStyle = shade;
    for (const start of [0, 3]) ctx.fillRect(px(start), y, px(start + 1) - px(start), h);
    arrow(ctx, x, bottom, x + w, bottom);
    arrow(ctx, x, bottom, x, y);
    for (const [i, name] of [tr("有药", "Drug"), tr("没药", "No drug"), tr("又有药", "Drug again")].entries()) {
      label(ctx, name, px([0.5, 2, 3.5][i]), bottom + 16, { align: "center", halo: false });
    }
    // Keep the article's faint guide. In the lecture the second encounter
    // is still an open question while we watch the first one.
    for (const t of el.closest(".classroom") ? [time - 1] : [4, time - 1]) {
      ctx.beginPath();
      ctx.moveTo(x, py(0));
      for (let i = 0; i < t * 40; i++) ctx.lineTo(px(i / 40), py(i / 40));
      ctx.lineTo(px(t), py(t));
      ctx.strokeStyle = t === time - 1 ? green : C.machine;
      ctx.lineWidth = t === time - 1 ? 3 : 1.5;
      ctx.stroke();
    }
    circle(ctx, px(time - 1), py(time - 1), 4.5);
    ctx.fillStyle = green;
    ctx.fill();
    ctx.strokeStyle = C.paper;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  draw(0, false);
  guide(el, (mode, tick) => sequence.seek(tick / 100, mode === 1));
}
