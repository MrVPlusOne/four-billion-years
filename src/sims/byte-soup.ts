// A worked example, not an interpreter or a replay of the experiment. The
// small tapes are slots in a list. A pair can come from anywhere in it.
import { tr } from "../i18n";
import { cellSequence } from "./cell-sequence";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { C, NARROW, arrow, easeInOut, guide, label, mix, readout, stage, stepDots, stepText, wash } from "./lib";

const marks = [
  new Path2D("M0 -6L6 5H-6Z"),
  new Path2D("M-5 0A5 5 0 1 1 5 0A5 5 0 1 1 -5 0Z"),
  new Path2D("M-5 -5L5 5M-5 5L5 -5"),
  new Path2D("M-5 -5H5V5H-5Z"),
  new Path2D("M-5 -4H5M-5 0H5M-5 4H5"),
  new Path2D("M-6 0L0 -6L6 0L0 6Z"),
];

// Only the third mark of the first strip differs between the two histories.
const original = [0, 1, 2, 4, 5];
const partner = [3, 2, 0, 5, 1];
const nextPartner = [1, 3, 4, 0, 2];
const first = 25, second = 30, third = 13;
const otherSlots = [7, 17, 23, 2, 28, 11, 16, 1, 22, 15, 4, 24, 19, 9, 6, 27, 20, 10, 3, 31, 8, 26];
const blue = mix(C.membrane, C.ink, 0.28);
const ochre = mix(C.energy, C.ink, 0.4);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const titles = [
    tr("随机配成一对", "A random pair"),
    tr("接成一长条", "Join the two strips"),
    tr("边读边改", "Run the joined strip"),
    tr("分开，放回去", "Split and return"),
    tr("下一轮，换个搭档", "A new partner"),
    tr("再跑一遍", "Run this pair"),
    tr("再分开", "Split them again"),
    tr("又过了许多轮", "Many rounds later"),
  ];
  const story = [
    tr("一条纸带代表一段随机字节，放大看抽到的这一对。", "Each strip stands for a string of random bytes. Look at the two picked out below."),
    tr("两条首尾接上，电脑把它们当成一段程序来读。", "The computer reads the two strips end to end as one program."),
    tr("这段程序跑起来，把右半边的一个符号改了。", "As this program runs, it changes a mark on its own right half."),
    tr("两条各回原位，偶尔还会有一格随机变样，像左边圈出的这一格。", "The strips go back. Occasionally a mark changes at random, like the one circled on the left."),
    tr("下一轮，蓝条碰上了另一条，照旧接在一起跑。", "In the next round the blue strip pairs up with a different strip."),
    tr("这回碰巧凑出的这一串，跑起来竟把自己写到了右半边。", "By chance the blue sequence now does something remarkable. It writes a copy of itself on the right."),
    tr("拆开就有两份了，下一轮各自都可能再抄出一份。", "Now there are two copies, each with a chance to make another in the next round."),
    tr("每一份都可能遇上新搭档，这个花样就这样传开了。", "Each copy can meet another partner. That’s how the pattern spreads in this example."),
  ];
  const variant = [
    ...story.slice(0, 3),
    tr("这次同一格碰巧变成了另一个符号。", "This time a different mark turns up in the very same spot."),
    story[4],
    tr("只差那一格，这串字跑完只改了右边一个符号。", "One mark is different. This time the program changes just one mark on the right."),
    tr("拆开还是两条不同的，左边这个花样没有多出一份来。", "The two strips still differ. There’s no new copy of the blue pattern."),
    tr("这一回，蓝条还在，却始终没有传开。", "In this example the blue strip survives but its pattern never spreads."),
  ];

  let time = 0, alternate = false, last = "";
  const s = stage(host, 0.63, 396, () => draw(time, alternate), 1.13);
  const { ctx } = s;
  const sequence = cellSequence(host, [tr("能抄自己", "Copies itself"), tr("只差一格", "One mark off")], titles.length, draw);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const dish = plate(480, 200, c => {
    const rim = new Path2D();
    rim.roundRect(3, 3, 474, 194, 29);
    fill(c, rim, C.water);
    c.save();
    c.clip(rim);
    bloom(c, 370, 105, 196, 130, C.membrane, 0.12, 43);
    bloom(c, 92, 138, 156, 90, C.machine, 0.23, 17);
    grain(c, rim, 0.24);
    c.restore();
    line(c, rim, C.machine, 2);
    line(c, "M10 47V33Q10 10 35 10H202M474 116V168Q474 191 451 191H321", C.machine, 1);
  });
  // The tiny tapes carry the same blue triangular punch as the enlarged one.
  const strips = Array.from({ length: 5 }, (_, k) => plate(48, 24, c => {
    const shape = new Path2D("M2 3H46V21H2Z");
    const copying = k === 4;
    const ink = copying ? blue : C.machine;
    fill(c, shape, copying ? C.membrane : C.paper);
    line(c, shape, ink, 2);
    if (copying) {
      fill(c, "M7 17L13 7L19 17Z", C.paper);
      line(c, "M26 8H39M26 15H34", C.paper, 2.8);
    } else {
      for (let j = 0; j < 6; j++) {
        const y = 6 + (j * (k + 2) + k) % 7;
        c.fillStyle = ink;
        c.fillRect(7 + 6 * j, y, 3, 5);
      }
    }
  }));

  function draw(position: number, changed: boolean) {
    time = position;
    alternate = changed;
    const { w, h } = s;
    const step = Math.ceil(position);
    const text = `${stepText(step + 1, titles.length)} · ${(changed ? variant : story)[step]}`;
    if (last !== text) out.textContent = last = text;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const mid = w / 2;
    label(ctx, titles[step], mid, 16, { align: "center", weight: 600, size: 15 });
    stepDots(ctx, step + 1, titles.length, mid, 34);

    const width = Math.min(610, w - 24), left = mid - width / 2;
    const top = 49, height = h * 0.63 - top;
    const dx = (width - 18) / 8, dy = (height - 14) / 4;
    const unit = Math.min(dx * 0.76, dy * 1.26);
    const swapping = position > 3.34;
    const slot = swapping ? third : second;
    const changedAtRandom = position >= 2.65;
    const twin = !changed && position >= 5;
    const extras = changed ? 0 : Math.round(otherSlots.length * easeInOut(position - 6));
    const join = easeInOut(position) - easeInOut(position - 2) + easeInOut(position - 3) - easeInOut(position - 5);
    const pitch = Math.min(42, width / 11.5);
    const gap = (1 - join) * pitch * 1.32;
    const y = h * 0.792;
    ctx.drawImage(dish, left, top, width, height);
    for (let i = 0; i < 32; i++) {
      const x = left + 9 + dx * (i % 8 + 0.5);
      const cy = top + 7 + dy * (Math.floor(i / 8) + 0.5);
      const highlighted = i === first || i === slot;
      const rank = otherSlots.indexOf(i);
      const copy = (i === first && changedAtRandom) || (i === third && twin) || (rank >= 0 && rank < extras);
      if (highlighted) {
        const side = i === first ? -1 : 1;
        const aim = mid + side * (gap / 2 + pitch * 2.5);
        ctx.save();
        ctx.strokeStyle = C.inkSoft;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(x, cy + unit * 0.35);
        const edge = x + dx * 0.5;
        ctx.lineTo(edge, cy + dy * 0.5);
        ctx.lineTo(edge, top + height);
        ctx.lineTo(aim, y - pitch * 0.66);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(x, cy);
      ctx.rotate(0.086 * Math.sin(i * 1.4));
      ctx.drawImage(strips[copy ? 4 : (i * 7 + Math.floor(i / 6)) % 4], -unit / 2, -unit / 4, unit, unit / 2);
      if (highlighted) {
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-unit / 2 - 2, -unit / 4 - 2, unit + 4, unit / 2 + 4, 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    const a = mid - 5 * pitch - gap / 2, b = mid + gap / 2;
    const run = easeInOut(position - 4);
    const edits = changed ? Number(run >= 0.5) : Math.floor(5 * run);
    const mark = (i: number) => i === 2 && changedAtRandom ? (changed ? 0 : 3) : original[i];
    const strip = (start: number, leftSide: boolean) => {
      const active = leftSide ? changedAtRandom : twin;
      const outline = active ? blue : C.machine;
      const body = new Path2D();
      body.roundRect(start, y - 0.63 * pitch, 5 * pitch, 1.26 * pitch, 3);
      fill(ctx, body, active ? mix(C.water, C.membrane, 0.16) : C.card);
      line(ctx, body, outline, 1.6);
      for (let i = 0; i < 5; i++) {
        const cx = start + (i + 0.5) * pitch;
        const copied = !leftSide && !changed && i < edits;
        let glyph = swapping ? nextPartner[i] : partner[i];
        if (!swapping && position >= 1.62 && i === 2) glyph = 4;
        if (swapping && changed && edits && i === 2) glyph = 3;
        if (leftSide || copied) glyph = mark(i);
        const focus = leftSide ? changedAtRandom && i === 2 : i === 2 && (step === 2 || (step === 5 && changed));
        if (focus) {
          dot(ctx, cx, y, pitch * 0.405, wash(C.energy, 0.32));
          ctx.strokeStyle = ochre;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        for (const sign of [-1, 1]) dot(ctx, cx, y + sign * pitch * 0.49, pitch * 0.046, outline);
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(pitch / 21, pitch / 21);
        line(ctx, marks[glyph], copied || active ? blue : C.inkSoft, 1.8);
        ctx.restore();
      }
    };
    strip(a, true);
    strip(b, false);
    if (join > 0) {
      const base = y + pitch * 0.83;
      const progress = step <= 2 ? easeInOut(position - 1) : run;
      const end = b + 5 * pitch;
      arrow(ctx, a, base, end, base, C.machine, 1.3);
      dot(ctx, a + (end - a) * progress, base, 3.5, C.ink);
    }
    if (step === 5 && !changed) {
      // Moving marks connect the source and destination one by one.
      const i = Math.min(4, edits);
      const t = run * 5 - i;
      const x = a + (i + 0.5) * pitch;
      ctx.save();
      ctx.translate(x + (b - a) * t, y - 1.1 * pitch * Math.sin(Math.PI * t));
      ctx.scale(pitch / 21, pitch / 21);
      line(ctx, marks[mark(i)], C.paper, 5);
      line(ctx, marks[mark(i)], blue, 2);
      ctx.restore();
    }
    const count = Number(changedAtRandom) + Number(twin) + extras;
    const summary = count > 0 ? tr(`蓝条 × ${count}`, `Blue strips × ${count}`) : tr("圈出的一对", "Selected pair");
    label(ctx, tr("示意 · 32 条", "Sketch · 32 strips"), left + 2, h - 15, { size: w < NARROW ? 11 : 12, color: C.inkSoft });
    label(ctx, summary, left + width - 2, h - 15, { align: "right", weight: 600, size: w < NARROW ? 12 : 14 });
  }
  draw(0, false);
  guide(el, (mode, tick) => sequence.seek(tick / 100, mode === 1));
}
