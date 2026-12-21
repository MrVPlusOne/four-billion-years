// Tierra’s instruction strips are drawn to the same scale. The two
// neighbourhoods illustrate the cost of losing nearby hosts.
import { animateStep } from "./step-player";
import { tr } from "../i18n";
import { fill, line, type Pen } from "./illustration";
import { arrow, button, C, easeInOut, guide, label, markRestart, mix, readout, reducedMotion, row, stage, stepDots, stepText, wash } from "./lib";

const blue = mix(C.membrane, C.ink, 0.26);
const red = mix(C.selfish, C.ink, 0.16);
const centre = { align: "center", weight: 600, halo: false } as const;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.58, 360, draw, 0.98);
  const still = reducedMotion();
  const controls = row(host);
  const words = [
    tr("祖先有 80 条指令。蓝色那段把整条带子抄一遍，连它自己也抄进去。", "The ancestor has 80 instructions. The blue section copies the whole strip, itself included."),
    tr("一个记号变了，程序误以为这里就是终点。只抄了 45 条，后代没有一套完整的复制指令了。", "One mark changes. The program mistakes it for the end and copies just 45 instructions. The offspring lacks a working copier."),
    tr("短程序找到了邻居的复制段。借的是邻居的本事，抄出来的却是它自己。", "The short program finds a neighbour’s copier. It borrows that piece of machinery to make another copy of itself."),
    tr("能借出复制段的长程序叫宿主。短程序挤掉的宿主越多，就越难在附近找到一个。", "The long programs that lend their copiers are hosts. As short programs crowd them out, it gets harder to find one within reach."),
  ];
  let step = 0, progress = 1;
  const next = button(controls, "", () => visit((step + 1) % words.length), "btn-primary");
  next.dataset.action = "advance";
  const prev = button(controls, tr("上一步", "Back"), () => visit(step - 1));
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  function visit(i: number, fraction = still || !i ? 1 : 0) {
    step = i;
    progress = fraction;
    const last = step === words.length - 1;
    next.textContent = last ? tr("从头看", "Start over") : tr("下一步", "Next step");
    markRestart(next, last);
    prev.disabled = step === 0;
    out.textContent = stepText(step + 1, words.length) + "　" + words[step];
    draw();
  }
  function draw() {
    const { ctx: c, w, h } = s;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineJoin = c.lineCap = "round";
    label(c, tr("Tierra · 实验示意", "Tierra · experiment"), w / 2, h * 0.064, { ...centre, size: 15 });
    experiment(c, w, h, step, easeInOut(progress));
    stepDots(c, step + 1, words.length, w / 2, h - 14);
  }
  visit(0);
  guide(el, (i, tick) => visit(i, tick / 100));
  animateStep(controls, () => progress < 1, dt => {
    progress = Math.min(1, progress + dt / 0.78);
    draw();
  });
}

function experiment(c: Pen, w: number, h: number, step: number, t: number) {
  const left = 18, dx = (w - 2 * left) / 80;
  const depth = h * 0.097;
  function tape(y: number, short: boolean, length = 1) {
    const n = (short ? 45 : 80) * length;
    c.save();
    c.translate(left, y - depth / 2);
    c.beginPath();
    c.rect(-1, -2, dx * n + 2, depth + 4);
    c.clip();
    const outline = new Path2D();
    outline.roundRect(0, 0, dx * (short ? 45 : 80), depth, 4);
    fill(c, outline, mix(C.paper, short ? C.selfish : C.machine, 0.17));
    if (!short) {
      c.fillStyle = wash(C.membrane, 0.74);
      c.fillRect(dx * 40, 0, dx * 35, depth);
    }
    for (let i = 0; i < (short ? 45 : 80); i++) {
      const x = dx * (i + 0.5);
      const bar = (i % 5 === 0 ? 0.68 : 0.42) * depth;
      c.fillStyle = !short && i >= 40 && i < 75 ? C.paper : short ? red : C.inkSoft;
      c.fillRect(x - 0.5, (depth - bar) / 2, 1, bar);
    }
    line(c, outline, short ? red : C.inkSoft, 1.4);
    c.restore();
  }
  if (step === 3) {
    const gap = (w - 30) / 10;
    const size = Math.min(gap * 0.7, 45);
    const rowOfPrograms = (y: number, types: string, before: boolean) => {
      label(c, before ? tr("宿主多", "Many hosts") : tr("宿主少", "Few hosts"), w / 2, y - h * 0.14, centre);
      for (let i = 0; i < types.length; i++) {
        const x = 15 + (i + 0.5) * gap;
        const host = types[i] === "H";
        const len = !before && i % 2 === 0 && !host ? 1 - t * 0.44 : host ? 1 : 0.56;
        c.fillStyle = host || len > 0.78 ? blue : red;
        c.fillRect(x - size / 2, y - 5, size * len, 10);
        if (host || len > 0.78) {
          c.fillStyle = C.paper;
          c.fillRect(x, y - 3, size * 0.39, 6);
        }
        if (host || !before && t < 0.6) continue;
        const at = types[i - 1] === "H" ? i - 1 : types[i + 1] === "H" ? i + 1 : -1;
        if (at === -1) {
          line(c, `M${x - 4} ${y + 17}l8 8m0 -8l-8 8`, red);
          continue;
        }
        const end = 15 + (at + 0.5) * gap;
        line(c, `M${x} ${y + 7}Q${(x + end) / 2} ${y + 44} ${end} ${y + 7}`, C.inkSoft, 1.1);
      }
    };
    rowOfPrograms(h * 0.32, "HSHSHSHSHS", true);
    rowOfPrograms(h * 0.66, "SSHSSSHSSS", false);
    label(c, tr("弧线表示借用，× 表示够不着", "Arc = borrowing · × = out of reach"), w / 2, h * 0.855, centre);
    return;
  }
  const first = h * 0.23, second = h * 0.56, third = h * 0.82;
  label(c, step === 2 ? tr("邻居 · 80 条", "Host · 80") : tr("祖先 · 80 条", "Ancestor · 80"), left, first - depth * 0.95, { weight: 600 });
  label(c, tr("复制段", "Copier"), left + dx * 57, first - depth * 0.95, { ...centre, color: blue });
  tape(first, false);
  const x = left + dx * 23;
  if (step === 2) {
    const end = left + dx * 53;
    const path = new Path2D();
    path.moveTo(x, second - depth / 2);
    path.bezierCurveTo(x, h * 0.32, end, h * 0.47, end, first + depth / 2);
    line(c, path, blue, 1.9);
    arrow(c, end, first + depth / 2 + 11, end, first + depth / 2, blue);
    label(c, tr("借用", "Borrow"), w * 0.5, h * 0.397, { ...centre, color: blue, halo: C.paper });
  } else {
    arrow(c, x, first + depth / 2 + 5, x, second - depth / 2 - 6, C.inkSoft);
    if (step === 1) {
      const cut = left + dx * 45;
      line(c, `M${cut} ${first - depth / 2 - 4}V${second + depth / 2 + 4}`, red, 2);
      label(c, tr("误认的终点", "False end"), cut + 8, h * 0.403, { weight: 600, color: red });
    }
  }
  tape(second, step > 0, step === 1 ? t : 1);
  if (step === 0) {
    label(c, tr("完整的后代 · 80 条", "Complete copy · 80"), w / 2, third - 12, centre);
    return;
  }
  label(c, tr("短的 · 45 条", "Short · 45"), w - left, second, { align: "right", color: red, weight: 600 });
  if (step === 1) {
    line(c, `M${x} ${second + depth / 2 + 5}V${third - 12}m-7 0h14`, C.dead, 2);
    label(c, tr("没有完整的复制段", "No working copier"), w / 2, third + 5, { ...centre, color: red });
  } else {
    arrow(c, x, second + depth / 2 + 3, x, third - depth / 2 - 4, red);
    tape(third, true, easeInOut((t - 0.36) / 0.64));
    label(c, tr("又一条 45", "Another 45"), w - left, third, { align: "right", color: red, weight: 600 });
  }
}
