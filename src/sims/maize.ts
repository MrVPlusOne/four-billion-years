// Follow a successful excision in one cell, then read the lineage backwards
// from a mature spot. Only timing varies within each column of the last plate.
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { C, guide, arrow, button, easeInOut, label, markRestart, readout, reducedMotion, row, slider, stage, stepText, wash } from "./lib";
import { dot, line, type Pen } from "./illustration";
import { kernel } from "./maize-art";
import { deal, DEPTH, families, type Point } from "./maize-model";

const example = 7;
const initial: Point = [40, -42];
const letters = ["A", "B", "C"];
const thread = wash(C.ink, 0.72);
type Mode = "lesson" | "grow" | "grown" | "back" | "root" | "grid";

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.65, 456, draw, 1.04);
  const art = kernel();
  const exampleSite = art.siteAt(...initial);
  const exampleCell = exampleSite >> example;
  const origin = art.centre(DEPTH - example, exampleCell);
  const pair = [0, 1].map(i => art.centre(DEPTH - example + 1, 2 * exampleCell + i)).sort((a, b) => a[0] - b[0]);
  const still = reducedMotion();
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const ctl = row(host);
  const time = row(host);
  const lesson = [
    tr("圈里这个细胞跟周围一样浅，造色素的基因被转座子打断了。", "A transposon interrupts the pigment gene in the circled cell."),
    tr("只在这个细胞里，转座子从原处跳了出去，基因恰好又能工作了。", "In this one cell the transposon jumps out, and the gene happens to work again."),
    tr("这个细胞一分为二，两个新细胞都继承了能造色素的那份基因。", "The cell divides and both daughters inherit the working gene."),
    tr("玉米粒长大了，这一家的细胞每分一轮就多一倍，紧挨着长成一块斑。", "With each round of division the family doubles, growing side by side in a single patch."),
  ];
  let mode: Mode = "lesson";
  let left = example;
  let [x, y] = initial;
  let site = exampleSite;
  let batch = deal(), choice = -1;
  // Position 0 = interrupted gene, 1 = one restored cell, 2 = two daughters.
  let position = 0, goal = 0, hold = 0;
  let stepping = false;

  const play = stepPlayer(ctl, false, running => {
    stepping = false;
    if (running && position === goal) advance();
  });
  const toggle = ctl.querySelector<HTMLButtonElement>(".btn-play")!;
  const next = button(ctl, "", () => {
    play.set(false);
    if (mode === "grown") {
      [x, y] = initial;
      site = exampleSite;
      choice = -1;
      timing.set(example);
      return stopAt("lesson", 0);
    }
    if ((mode === "grow" && goal === left + 1) || (mode === "back" && goal === 1)) {
      position = goal;
      arrived();
      return;
    }
    if (mode === "root" || (mode === "lesson" && goal === 2)) {
      mode = "grow";
      position = goal;
      play.set(true);
      return;
    }
    stepping = true;
    advance();
  }, "btn-primary");
  const rewind = button(ctl, tr("倒看家谱", "Trace back"), () => {
    mode = "back";
    play.set(true);
  });
  const many = button(ctl, tr("看 12 粒", "See 12"), () => stopAt("grid", left + 1), "btn-primary");
  const answers = letters.map((letter, i) => button(ctl, letter, () => choose(i)));
  const again = button(ctl, tr("换一批", "New batch"), () => {
    batch = deal();
    choice = -1;
    update();
  }, "btn-primary");
  const single = button(ctl, "", () => stopAt("grown", left + 1));
  const timing = slider(time, {
    label: tr("跳出后还分几轮", "Rounds left at jump"),
    min: 0, max: 8, step: 1, value: left,
    fmt: k => tr(`${k} 轮`, String(k)),
    onInput: k => {
      left = k;
      stopAt("grown", left + 1);
    },
  });
  const track = timing.input;
  track.parentElement!.style.width = "100%";
  track.style.cssText = "min-width:0;flex:1;height:40px";
  track.nextElementSibling!.setAttribute("style", "min-width:2.5em;text-align:right");
  ctl.style.gap = "8px";
  for (const b of ctl.querySelectorAll("button")) b.style.cssText = "min-height:40px;min-width:42px";

  function stopAt(state: Mode, stop: number) {
    stepping = false;
    if (play.isPlaying()) play.set(false);
    mode = state;
    position = goal = stop;
    update();
  }

  function advance() {
    hold = 0;
    position = goal;
    goal += mode === "back" ? -1 : 1;
    if (goal > 2 && mode === "lesson") mode = "grow";
    if (still) position = goal;
    if (!arrived()) update();
  }

  function arrived() {
    if (position !== goal) return false;
    if (mode === "back" && goal === 1) stopAt("root", goal);
    else if (mode === "grow" && goal === left + 1) stopAt("grown", goal);
    else return false;
    return true;
  }

  function choose(i: number) {
    if (choice !== -1) return;
    choice = i;
    update();
  }

  function question() {
    if (choice === -1) return tr(
      "同一列里，四次跳出的位置都一样。哪一行跳得最早？",
      "The four jumps happen at the same sites in each column. Tap the row with the earliest jumps.",
    );
    const winner = batch.rounds.indexOf(Math.max(...batch.rounds));
    return (choice === winner ? tr("猜中了！", "You got it! ") : tr(`你选了 ${letters[choice]}。`, `You chose ${letters[choice]}. `)) +
      tr(`${letters[winner]} 行跳得最早，细胞分的轮数最多。邻近的斑连成一片，就看不出跳了几次了。`,
        `Row ${letters[winner]} had the earliest jumps and the most divisions left. Where patches meet, four jumps can look like fewer.`);
  }

  function narration() {
    if (mode === "grid") return question();
    if (mode === "back") return tr("往回倒一轮，就能看出哪两个细胞是从同一个细胞分出来的。", "Run time backwards and each pair of daughters leads back to one cell.");
    if (mode === "root") return tr("找到了，整块斑都来自这一个细胞。", "Here it is, the single cell that gave rise to the whole spot.");
    if (mode === "grown") return tr("拖动滑杆改跳出时间，看看同一处的斑怎么变。", "Slide to change when the jump happened and watch the spot change size.");
    const i = mode === "grow" ? 3 : goal;
    return `<b>${stepText(i + 1, 4)}</b> · ${lesson[i]}`;
  }

  function update() {
    const grown = mode === "grown", grid = mode === "grid", root = mode === "root";
    const visible = (node: HTMLElement, show: boolean) => node.style.display = show ? "" : "none";
    visible(toggle, !grown && !grid && !root);
    visible(next, !grid);
    visible(rewind, grown);
    rewind.disabled = !left;
    visible(many, grown);
    visible(time, grown);
    visible(single, grid || root || mode === "back");
    single.textContent = grid ? tr("回到一粒", "One kernel") : tr("看成熟时", "Mature view");
    visible(again, grid && choice !== -1);
    answers.forEach((b, i) => {
      visible(b, grid && choice === -1);
      const size = batch.rounds[i] === 7 ? tr("大片", "large patches") :
        batch.rounds[i] === 4 ? tr("小斑", "small patches") : tr("细点", "pinpricks");
      b.setAttribute("aria-label", tr(`${letters[i]} 行，${size}`, `Row ${letters[i]}, ${size}`));
    });
    next.textContent = grown ? tr("↺ 从头看", "↺ Restart") :
      mode === "back" ? tr("退一轮", "Back one") : mode === "grow" ? tr("分一轮", "One round") :
      goal === 2 || root ? tr("长到成熟", "Grow to maturity") : tr("下一步", "Next step");
    markRestart(next, grown);
    s.canvas.style.cursor = grown || (grid && choice === -1) ? "pointer" : "";
    s.canvas.tabIndex = grown ? 0 : -1;
    const text = narration();
    if (out.innerHTML !== text) out.innerHTML = text;
    const describe = (n: number) => tr(`${n} 个细胞能造色素`, `${n} ${n === 1 ? "cell" : "cells"} can make pigment`);
    let summary = describe(goal ? 2 ** (goal - 1) : 0);
    if (grid) summary = choice === -1 ? "" : batch.rounds.map((k, i) =>
      `${letters[i]} · ${rounds(k)} · ${describe(families(batch.columns[0], k).count)}`).join(tr("。", ". "));
    s.canvas.setAttribute("aria-label", [out.textContent, summary, grown ?
      tr("点粒面或用方向键换位置。", "Tap the kernel or use the arrow keys to move the site.") : ""].join(" "));
    draw();
  }

  function scale(age: number) {
    return Math.min((s.w - 24) / 240, (s.h - 100) / 240) * (0.63 + 0.37 * (age / DEPTH) ** 1.7);
  }

  function moveSite(px: number, py: number) {
    const hit = art.siteAt(px, py);
    if (hit < 0) return;
    site = hit;
    x = px;
    y = py;
    draw();
  }
  s.canvas.addEventListener("click", e => {
    const rect = s.canvas.getBoundingClientRect();
    const py = e.clientY - rect.top;
    if (mode === "grid") {
      const i = Math.floor((py - 36) * 3 / (s.h - 44));
      if (i >= 0 && i < 3) choose(i);
    }
    if (mode === "grown") moveSite((e.clientX - rect.left - s.w / 2) / scale(DEPTH), (py - s.h / 2 - 16) / scale(DEPTH));
  });
  s.canvas.addEventListener("keydown", e => {
    if (mode !== "grown" || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const step = e.shiftKey ? 1 : 8;
    moveSite(x + (Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft")) * step,
      y + (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")) * step);
  });

  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineJoin = c.lineCap = "round";
    if (mode === "grid") return grid(c, w, h);
    const passed = Math.max(0, position - 1);
    const age = DEPTH - left + passed;
    const size = scale(Math.floor(age) + easeInOut(age % 1));
    const marked = mode === "lesson" || mode === "root";
    const done = Math.round(passed);
    const count = position < 0.8 ? 0 : 2 ** done;
    if (mode !== "lesson") lineage(c, w, left, done);
    c.save();
    c.translate(w / 2, h / 2 + 16);
    c.scale(size, size);
    art.paint(c, [site >> left], left, age, false, marked, easeInOut((position - 0.6) / 0.4));
    if (mode === "grown") {
      c.translate(x, y);
      c.scale(1 / size, 1 / size);
      const pin = new Path2D("M-12 0H-7M7 0H12M0 -12V-7M0 7V12");
      line(c, pin, C.paper, 3.5);
      line(c, pin, C.ink, 1.4);
    }
    c.restore();
    if (mode === "lesson") {
      const screen = ([u, v]: Point): Point => [w / 2 + size * u, h / 2 + 16 + size * v];
      gene(c, w, position, screen(origin), pair.map(screen));
    }
    const status = mode === "grown" ? tr("点玉米粒换位置", "Tap to move the spot") :
      count === 0 ? tr("跳出前", "Before the jump") : rounds(done);
    label(c, status, 12, h - 20, { size: 13, color: C.inkSoft, halo: false });
    label(c, tr(`有色细胞 ${count} 个`, `${count} ${count === 1 ? "dark cell" : "dark cells"}`),
      w - 12, h - 20, { align: "right", size: 15, weight: 600, halo: false });
  }

  function grid(c: Pen, w: number, h: number) {
    const open = choice !== -1;
    const gap = (h - 44) / 3;
    const width = Math.min(115, (w - 84) / 4);
    const start = (w - width * 4 + 72) / 2;
    const size = Math.min(gap - 15, width - 3) / 228;
    const winner = Math.max(...batch.rounds);
    label(c, open ? tr("跳出时剩几轮 · 每粒有色细胞数", "Rounds left · dark cells per kernel") :
      tr("每粒玉米上，转座子都跳出 4 次", "Four jumps in each kernel"), w / 2, 20, { align: "center", weight: 600, size: 14 });
    batch.rounds.forEach((k, i) => {
      const cy = 36 + gap * (i + 0.5);
      const x0 = start - 37;
      if (i) line(c, `M12 ${cy - gap / 2}h${w - 24}`, C.line, 1);
      const best = open && k === winner;
      label(c, letters[i] + (best ? " ✓" : ""), x0, cy - (open ? 20 : 0), { align: "center", size: 17, weight: 700 });
      if (open) {
        label(c, tr(`剩 ${k} 轮`, `${k} left`), x0, cy + 1, { align: "center", size: 12 });
        const n = families(batch.columns[0], k).count;
        label(c, tr(`${n} 个`, `${n} cells`), x0, cy + 19, { align: "center", size: 13, weight: 600 });
      }
      batch.columns.forEach((sites, j) => {
        c.save();
        c.translate(start + (j + 0.5) * width, cy);
        c.rotate((j % 2 ? 1 : -1) * 0.06);
        c.scale(size, size);
        art.paint(c, families(sites, k).parents, k, DEPTH, true);
        c.restore();
      });
    });
  }

  play.animate(s.canvas, dt => {
    if (!play.isPlaying() && !stepping) return;
    if (position !== goal) {
      const step = dt / (mode === "lesson" ? 0.82 : 0.58);
      position += Math.sign(goal - position) * Math.min(step, Math.abs(goal - position));
      if (!arrived()) draw();
      return;
    }
    stepping = false;
    if (!play.isPlaying()) return;
    if (mode === "lesson" ? play.read(dt) : (hold += dt) > (still ? 0.9 : 0.24)) advance();
  }, () => stepping && position !== goal);
  update();
  guide(el, (step, tick, previous, random) => {
    if (previous < 0) {
      [x, y] = initial;
      site = exampleSite;
      choice = -1;
      if (step === 5) batch = deal(random);
      timing.set(example);
    }
    if (step === 5) return stopAt("grid", left + 1);
    if (step === 4) return timing.set(tick);
    const t = tick / 20;
    stopAt(step < 3 ? "lesson" : t >= left + 1 ? "grown" : "grow", Math.ceil(t));
    position = t;
    draw();
  });
}

function rounds(n: number) {
  return tr(`跳出后分了 ${n} 轮`, `${n} ${n === 1 ? "round" : "rounds"} since jump`);
}

function gene(c: Pen, w: number, position: number, origin: Point, pair: Point[]) {
  const t = Math.min(1, position);
  const split = easeInOut(position - 1);
  const gap = 14 * (1 - easeInOut((t - 0.42) / 0.47));
  const span = Math.min(114, w * 0.28);
  const mid = w / 2;
  const right = mid + span + 13;
  const x = mid + (span + 13) * easeInOut(t / 0.82);
  const y = 49 - 16 * easeInOut(t / 0.38) - 17 * easeInOut((t - 0.76) / 0.24);
  if (split > 0.5) {
    label(c, tr("两份基因都能工作", "Both copies work"), mid, 16, { weight: 600, size: 13, align: "center" });
  } else {
    label(c, tr("造色素的基因", "Pigment gene"), mid - span - 12, 16, { weight: 600, size: 13 });
    label(c, tr("转座子", "Transposon"), right - 19, 16, { weight: 600, size: 13, align: "right" });
  }
  for (let i = 0; i < (split ? 2 : 1); i++) {
    const start = mid + (i ? 1 : -1) * span * 0.82 * split;
    const px = origin[0] + (pair[i][0] - origin[0]) * split;
    const py = origin[1] + (pair[i][1] - origin[1]) * split;
    const leader = new Path2D(`M${start} 57L${px} ${py}`);
    line(c, leader, C.paper, 2.8);
    line(c, leader, thread, 1);
    dot(c, px, py, 4, C.paper);
    dot(c, px, py, 2.25, C.ink);
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(start + sign * gap, 49);
      c.scale(sign * (1 - 0.37 * split), 1);
      c.fillStyle = C.membrane;
      c.fillRect(0, -7, span, 14);
      c.fillStyle = C.paper;
      c.fillRect(0, -1, span, 2);
      for (let j = 5; j < span; j += 8) c.fillRect(j, -5, 1, 10);
      c.restore();
    }
  }
  if (t < 0.5) line(c, `M${right - 30} 26L${x + 9} ${y - 9}`, C.inkSoft, 1);
  c.globalAlpha = 1 - split;
  c.fillStyle = C.selfish;
  c.fillRect(x - 13, y - 11, 26, 22);
  dot(c, x, y, 3.5, C.paper);
  c.globalAlpha = 1;
}

function lineage(c: Pen, w: number, left: number, done: number) {
  label(c, tr("这一家有多少个细胞？", "Cells in this family"), w / 2, 16, { weight: 600, size: 14, align: "center" });
  const width = (i: number) => 9 * String(2 ** i).length;
  let total = 0;
  for (let i = 0; i <= left; i++) total += width(i);
  const gap = Math.min(42, (w - total - 32) / Math.max(1, left));
  let x = (w - total - left * gap) / 2;
  for (let i = 0; i <= left; i++) {
    const mid = x + width(i) / 2;
    if (i && gap > 16) arrow(c, x - gap + 4, 47, x - 4, 47, C.muted, 1);
    else if (i) dot(c, x - gap / 2, 47, 1, C.muted);
    label(c, String(2 ** i), mid, 47, { size: i === done ? 16 : 13, weight: i === done ? 700 : 400, align: "center", color: i > done ? C.muted : C.ink, halo: false });
    if (i === done) line(c, `M${mid - 10} 60h20`, C.ink, 2);
    x += width(i) + gap;
  }
}
