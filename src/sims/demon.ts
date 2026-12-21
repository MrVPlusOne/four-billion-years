// Follow one gas molecule, then the one bit that outlasts the encounter.
// Both paths through the memory diagram refer to the same reusable cell.
import { tr } from "../i18n";
import { cellSequence } from "./cell-sequence";
import { bloom, disc, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { C, NARROW, arrow, easeInOut, guide, label, mix, readout, stage, stepDots, stepText } from "./lib";

const blue = mix(C.membrane, C.ink, 0.3);
const amber = mix(C.energy, C.ink, 0.32);
const quiet = mix(C.machine, C.paper, 0.54);
const gas = [
  [0.12, 0.24, 0.5], [0.29, 0.77, -1.3], [0.35, 0.19, -0.5], [0.1, 0.73, 2.8],
  [0.67, 0.22, 0.4], [0.83, 0.75, -2.5], [0.64, 0.81, -0.9], [0.91, 0.27, -0.5],
];

function chamber() {
  return plate(480, 190, c => {
    const glass = new Path2D();
    glass.roundRect(3, 3, 474, 184, 27);
    fill(c, glass, C.water);
    c.save();
    c.clip(glass);
    bloom(c, 93, 124, 165, 106, C.membrane, 0.1, 39);
    bloom(c, 372, 69, 168, 138, C.machine, 0.17, 53);
    grain(c, glass, 0.24);
    c.restore();
    line(c, glass, C.inkSoft, 1.8);
    line(c, "M9 55V32Q9 9 33 9H185M471 125V157Q471 181 449 181H287", C.machine, 1);
    line(c, "M18 38Q17 20 39 17M20 45Q24 24 46 22M466 120V151Q466 172 444 175", quiet, 1);
  });
}

function eye(c: Pen, x: number, y: number, gaze: number) {
  c.save();
  c.translate(x, y);
  const lid = new Path2D("M-19 0Q-1 -19 19 0Q1 18 -19 0Z");
  fill(c, lid, C.card);
  line(c, lid, C.ink, 1.7);
  line(c, "M-16 -6Q-2 -18 14 -8M-10 9Q-3 13 5 11", C.machine, 1);
  dot(c, gaze, 1, 6.7, C.machine);
  dot(c, gaze, 2, 4, C.ink);
  c.restore();
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  let time = 0, slow = false, last = "";
  const titles = [
    tr("小妖守着一道门", "The demon at the door"),
    tr("看清来的是哪一种", "Watch it approach"),
    tr("记在唯一的一格里", "One bit of memory"),
    tr("照着记录管门", "Use the record"),
    tr("下一颗要来了", "Another one is coming"),
    tr("两条路合成一条", "Two paths merge"),
    tr("热排到哪儿去？", "Where does the heat go?"),
    tr("同一格，再用一回", "Use the same bit again"),
  ];
  const story = [
    tr("看从左边来的分子，小妖想让快的过去，慢的留下。", "Watch the molecules coming from the left. The demon wants to let the fast ones through and keep the slow ones back."),
    tr("圈里这颗拖着长尾巴，跑得快。", "The long streak behind the circled molecule tells us it’s fast."),
    tr("这格原先是 0，小妖用 1 记下“快”。", "The bit starts at 0. The demon writes 1 for fast."),
    tr("读到 1，小妖就开门让它过去。", "The demon reads 1 and opens the door to let it through."),
    tr("下一颗已经在路上，上一颗的记录还占着这一格。", "The next molecule is on its way, but the bit still holds the last result."),
    tr("把 0 和 1 都归到 0，单看结果就分不出原来是哪一个了。", "Both 0 and 1 become 0. From the result alone you can’t tell which one you started with."),
    tr("若 0 和 1 各占一半，又没有备份，擦一格平均至少要向周围排出这么多热。", "With equally likely bits and no spare copy, this is the least heat released to the surroundings on average per reset."),
    tr("这一格又能记了，下一颗慢，门就关着。", "The bit is ready again. This one is slow, so the door stays shut."),
  ];
  const other = [
    story[0],
    tr("圈里这颗只拖着一截短尾巴，跑得慢。", "The short streak behind the circled molecule tells us it’s slow."),
    tr("慢记作 0，格里的数字没变，也已经记了一笔。", "Slow means 0. The bit hasn’t changed, but it now holds a result."),
    tr("读到 0，小妖让门关着，分子就弹了回来。", "The demon reads 0 and keeps the door shut. The molecule bounces back."),
    ...story.slice(4, 7),
    tr("这一格又能记了，下一颗快，门就打开。", "The bit is ready again. This one is fast, so the door opens."),
  ];
  const s = stage(host, 0.68, 416, () => draw(time, slow), 1.18);
  const { ctx } = s;
  const sequence = cellSequence(host, [tr("先来快的", "Fast first"), tr("先来慢的", "Slow first")], titles.length, draw);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const tank = chamber();
  const quick = disc(C.energy, "hatched"), sluggish = disc(C.membrane, "open");

  function molecule(x: number, y: number, angle: number, fast: boolean, r: number, ring = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = fast ? amber : blue;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 1.2, 0);
    ctx.lineTo(-r * (fast ? 3.6 : 1.85), 0);
    if (fast) {
      ctx.moveTo(-r * 1.3, -r * 0.5);
      ctx.lineTo(-r * 2.65, -r * 0.5);
      ctx.moveTo(-r * 1.3, r * 0.5);
      ctx.lineTo(-r * 2.65, r * 0.5);
    }
    ctx.stroke();
    ctx.drawImage(fast ? quick : sluggish, -r, -r, 2 * r, 2 * r);
    if (ring) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
      ctx.strokeStyle = C.ink;
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(position: number, slowFirst: boolean) {
    time = position;
    slow = slowFirst;
    const { w, h } = s;
    const step = Math.ceil(position);
    const text = `${stepText(step + 1, titles.length)} · ${(slow ? other : story)[step]}`;
    if (last !== text) out.textContent = last = text;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const mid = w / 2, width = Math.min(w - 24, 585), left = mid - width / 2;
    label(ctx, titles[step], mid, 16, { size: 15, weight: 600, align: "center" });
    stepDots(ctx, step + 1, titles.length, mid, 34);
    const top = 57, bottom = h * 0.575, height = bottom - top, cy = top + height * 0.52;
    const r = Math.min(9, width / 33);
    ctx.drawImage(tank, left, top, width, height);
    molecule(left + 21, 39, 0, true, 5);
    label(ctx, tr("快", "Fast"), left + 30, 39);
    molecule(left + width - 43, 39, 0, false, 5);
    label(ctx, tr("慢", "Slow"), left + width - 33, 39);
    for (let i = 0; i < gas.length; i++) {
      const [ox, oy, direction] = gas[i];
      const t = position * (i % 2 ? 0.35 : 0.8);
      const x = ox + 0.03 * Math.cos(direction) * Math.sin(t);
      const y = oy + 0.06 * Math.sin(direction) * Math.sin(t);
      molecule(left + x * width, top + y * height, direction + (Math.cos(t) < 0 ? Math.PI : 0), i % 2 === 0, r * 0.74);
    }

    const repeat = position > 6;
    const fast = repeat ? slowFirst : !slowFirst;
    const use = repeat ? (position - 6.35) / 0.65 : position - 2;
    const gap = fast ? (r + 9) * easeInOut(use * 3) * (1 - easeInOut((use - 1) * 4)) : 0;
    for (const sign of [-1, 1]) {
      const edge = sign === -1 ? top + 2 : bottom - 2;
      const lip = cy + sign * gap;
      const panel = new Path2D();
      panel.rect(mid - 4, edge, 8, lip - edge);
      fill(ctx, panel, mix(C.machine, C.water, 0.46));
      line(ctx, panel, C.inkSoft, 1.3);
      ctx.fillStyle = C.inkSoft;
      ctx.fillRect(mid - 6, lip - 1, 12, 2);
    }

    // The first gate closes before the next molecule can reach it.
    const start = mid - width * 0.175;
    const reflected = mid - r - 6;
    const travel = easeInOut((use - 0.14) / 0.84);
    const atDoor = 1 - Math.abs(1 - 2 * travel);
    const approach = repeat ? easeInOut((position - 6) / 0.35) : easeInOut(position);
    const x0 = left + width * 0.17;
    const x = x0 + (start - x0) * approach + (fast ? width * 0.43 * travel : (reflected - start) * atDoor);
    const retreat = easeInOut(position - 3);
    const watching = position > 0 && position < 2;
    if (watching) {
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(mid - 4, top + 12);
      ctx.lineTo(x + r, cy - r);
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }
    eye(ctx, mid, top + 5, -4 + 7 * travel * (fast ? 1 : 0) * (repeat ? 1 : 1 - retreat));
    const oldX = repeat ? start + (slowFirst ? 0 : width * 0.43) : x;
    const near = oldX + (slowFirst ? -1 : 1) * width * 0.10 * retreat;
    molecule(near, cy - height * 0.15 * retreat, slowFirst && (repeat || travel > 0.5) ? Math.PI : 0, !slowFirst, r, retreat < 0.5);
    if (repeat) {
      molecule(x, cy, !fast && travel > 0.5 ? Math.PI : 0, fast, r, true);
    } else if (retreat > 0) {
      ctx.save();
      ctx.globalAlpha = retreat;
      molecule(x0, cy, 0, !fast, r, retreat >= 0.5);
      ctx.restore();
    }
    memory(position, fast, mid, width, h);
  }

  function memory(position: number, fast: boolean, mid: number, width: number, h: number) {
    const x0 = mid - width * 0.35, x1 = mid + width * 0.28, y = h * 0.778;
    const spread = Math.min(28, h * 0.066), r = Math.min(15, h * 0.037);
    const writing = position > 6 ? easeInOut((position - 6) / 0.35) : easeInOut(position - 1);
    const reset = easeInOut(position - 4);
    const hot = position > 5 && position <= 6;
    const captionY = h * 0.633;
    const words = { align: "center", size: s.w < NARROW ? 11 : 12, color: C.inkSoft } as const;
    label(ctx, tr("起点", "Start"), x0, captionY, words);
    label(ctx, tr("记下", "Record"), mid, captionY, words);
    label(ctx, tr("归零", "Reset"), x1, captionY, words);
    function bit(x: number, py: number, value: number, active: boolean) {
      dot(ctx, x, py, r, active ? C.ink : C.card);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = active ? C.ink : C.machine;
      ctx.stroke();
      label(ctx, String(value), x, py, { align: "center", color: active ? C.card : C.inkSoft, weight: 600, size: 14, halo: false });
    }
    const repeated = position > 6;
    const clearing = reset > 0 && !repeated;
    for (const value of [0, 1]) {
      const ry = y + (value ? -spread : spread);
      const chosen = value === Number(fast);
      const recorded = chosen && writing > 0 && !clearing;
      arrow(ctx, x0 + r + 3, y, mid - r - 3, ry, recorded ? C.inkSoft : quiet, recorded ? 1.8 : 1.1);
      arrow(ctx, mid + r + 3, ry, x1 - r - 3, y, clearing ? C.inkSoft : quiet, clearing ? 1.8 : 1.1);
      bit(mid, ry, value, chosen && writing === 1 && !clearing);
      if (chosen && writing > 0 && writing < 1) dot(ctx, x0 + (mid - x0) * writing, y + (ry - y) * writing, 4, blue);
      if (clearing && reset < 1) dot(ctx, mid + (x1 - mid) * reset, ry + (y - ry) * reset, 4, C.ink);
    }
    bit(x0, y, 0, writing === 0);
    bit(x1, y, 0, clearing && reset === 1);
    if (clearing) {
      ctx.save();
      ctx.globalAlpha = reset * (0.45 + 0.55 * easeInOut(position - 5));
      ctx.translate(x1 + r + 7, y);
      const length = Math.min(38, width * 0.22 - r - 15) * (0.55 + 0.45 * easeInOut(position - 5));
      for (let i = -1; i <= 1; i++) {
        const py = 9 * i;
        const wave = new Path2D();
        wave.moveTo(0, py);
        wave.bezierCurveTo(length / 3, py - 9, 0.6 * length, py + 9, length, py);
        line(ctx, wave, amber, 2);
      }
      if (hot) label(ctx, tr("热", "Heat"), length / 2, -24, { align: "center", size: 11, weight: 600 });
      ctx.restore();
    }
    const note = hot ? tr("室温下，最低约 3 × 10⁻²¹ 焦耳", "At 300 K · about 3 × 10⁻²¹ J minimum") : tr("同一格记忆的变化", "One bit over time");
    label(ctx, note, mid, h - 15, { align: "center", weight: 600, size: 13 });
  }
  draw(0, false);
  guide(el, (mode, tick) => sequence.seek(tick / 100, mode === 1));
}
