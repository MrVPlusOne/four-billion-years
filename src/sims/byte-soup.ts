// A worked example, not a replay of the experiment. The enlarged strips do run:
// three marks are instructions, every other mark is skipped, and each picture
// follows from those rules. The small tapes are slots in a list. A pair can
// come from anywhere in it.
import { tr } from "../i18n";
import { cellSequence } from "./cell-sequence";
import { bloom, dot, fill, grain, line, plate } from "./illustration";
import { C, FONT, NARROW, arrow, easeInOut, guide, label, mix, readout, stage, stepDots, stepText, wash } from "./lib";

/** The six marks of the worked example. The lecture draws its key with the same shapes. */
export const marks = [
  new Path2D("M0 -6L6 5H-6Z"),
  new Path2D("M-5 0A5 5 0 1 1 5 0A5 5 0 1 1 -5 0Z"),
  new Path2D("M-5 -5L5 5M-5 5L5 -5"),
  new Path2D("M-5 -5H5V5H-5Z"),
  new Path2D("M-5 -4H5M-5 0H5M-5 4H5"),
  new Path2D("M-6 0L0 -6L6 0L0 6Z"),
];
// Copy the mark under the reading pointer to the writing pointer, move both
// pointers one space on, or go back to the first space. The real experiment
// has more instructions and 64 spaces on a strip.
export const COPY = 0, STEP = 1, BACK = 3;
const LENGTH = 5;

// The left strip skips a mark, copies one and steps once. Chance then turns
// its fourth mark into "back", or in the other history into one more mark to
// skip. Both partners hold nothing but marks to skip.
const original = [5, COPY, STEP, 2, 4];
const partner = [4, 2, 4, 5, 2];
const nextPartner = [2, 4, 2, 4, 2];
const CHANGED = 3;
const first = 25, second = 30, third = 13;
const otherSlots = [7, 17, 23, 2, 28, 11, 16, 1, 22, 15, 4, 24, 19, 9, 6, 27, 20, 10, 3, 31, 8, 26];
const blue = mix(C.membrane, C.ink, 0.28);
const ochre = mix(C.energy, C.ink, 0.4);

interface Run {
  /** How far the computer has travelled along the joined strip, in spaces. */
  at: number;
  /** The space it is acting on when that differs from where it is: the
   * square while it goes back, none once the run is over. */
  space?: number;
  /** How many marks have reached the right-hand strip. */
  copied: number;
  /** Where the two pointers are, in spaces from the start of each strip. */
  pointer: number;
  /** A mark on its way across: which space it left and how far it has got. */
  flight?: [space: number, progress: number];
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));

// One pass along the joined strip: skip, copy, step, then skip to the end.
// The three marks that matter get most of the time.
function once(u: number): Run {
  const at = u < 0.6 ? 5 * u : 3 + 17.5 * (u - 0.6);
  return {
    at, copied: Number(at >= 1.9), pointer: clamp((at - 2) / 0.8),
    flight: at >= 1 && at < 1.9 ? [0, (at - 1) / 0.9] : undefined,
  };
}

// With "back" in the fourth space the first four marks repeat until the
// writing pointer runs off the end of the right-hand strip. A turn skips,
// copies and steps, rests on the square and travels back to the start.
function loop(u: number): Run {
  if (u >= 1) return { at: 2 * LENGTH, copied: LENGTH, pointer: LENGTH };
  const turn = Math.min(LENGTH - 1, Math.floor(u * LENGTH)), v = u * LENGTH - turn;
  const run: Run = {
    at: CHANGED * v / 0.65,
    copied: turn + Number(v >= 0.42),
    pointer: turn + clamp((v - 0.47) / 0.16),
    flight: v >= 0.24 && v < 0.42 ? [turn, (v - 0.24) / 0.18] : undefined,
  };
  if (v < 0.65) return run;
  // After the fifth copy there is nowhere left to write, and the run ends.
  if (turn === LENGTH - 1) return { ...run, at: CHANGED + (2 * LENGTH - CHANGED) * (v - 0.65) / 0.35, space: -1 };
  return { ...run, at: CHANGED * (1 - clamp((v - 0.8) / 0.2)), space: CHANGED };
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const titles = [
    tr("随机配成一对", "A random pair"),
    tr("接成一长条", "Join the two strips"),
    tr("从头走到尾", "Run the joined strip"),
    tr("分开，放回去", "Split and return"),
    tr("下一轮，换个搭档", "A new partner"),
    tr("再跑一遍", "Run this pair"),
    tr("再分开", "Split them again"),
    tr("又过了许多轮", "Many rounds later"),
  ];
  const story = [
    tr("一条纸带代表一段随机字节，放大看抽到的这一对。", "Each strip stands for a string of random bytes. Look at the two picked out below."),
    tr("两条首尾接上，当成一段程序。读、写两个箭头各指着一条的头一格。", "The two strips are joined end to end and run as one program. The reading and writing pointers start on the first space of each."),
    tr("走到三角，把读箭头下的菱形抄到写箭头下面。走到圆圈，两个箭头各右移一格。别的记号都跳过。", "At the triangle the diamond under the reading pointer is copied to the writing pointer. At the circle both pointers step right. Every other mark is skipped."),
    tr("两条各回原位，偶尔还会有一格随机变样：左边第四格从叉号变成了方框。", "The strips go back. Occasionally a mark changes at random. The fourth space on the left has turned from a cross into a square."),
    tr("下一轮，这一条碰上了另一条，照旧接在一起。", "In the next round this strip pairs up with a different one."),
    tr("这回走到方框就回到开头。抄一格，走一格，再回去。五圈下来整条都到了右边，写箭头走出了纸带，这一遍就结束了。", "This time the square sends the computer back to the start. Copy, step, back again. After five turns the whole strip is on the right, the writing pointer has run off the end and the run is over."),
    tr("拆开就有两条会抄自己的了，下一轮各自都可能再抄出一条。", "Now there are two strips that copy themselves, each with a chance to make another in the next round."),
    tr("每一条都可能遇上新搭档，这个花样就这样传开了。", "Each copy can meet another partner. That’s how the pattern spreads in this example."),
  ];
  const variant = [
    ...story.slice(0, 3),
    tr("这次同一格碰巧变成了三横，不是指令。", "This time the same space happens to turn into three bars, which isn’t an instruction."),
    story[4],
    tr("没有方框，就不回头。只抄了一格，剩下的一路跳过。", "With no square there’s no going back. One mark is copied and the rest are skipped."),
    tr("拆开还是两条不同的纸带，没有哪一条会抄自己。", "The two strips still differ. Neither can copy itself."),
    tr("这一回，锅里始终没有出现会抄自己的纸带。", "In this history no strip in the pot ever comes to copy itself."),
  ];

  let time = 0, alternate = false, last = "";
  const s = stage(host, 0.7, 470, () => draw(time, alternate), 1.2);
  const { ctx } = s;
  // The two runs have several instructions to follow, so they take longer than the other steps.
  const sequence = cellSequence(host, [tr("能抄自己", "Copies itself"), tr("只差一格", "One mark off")], titles.length, draw,
    false, step => step === 5 && !alternate ? 9 : step === 2 || step === 5 ? 5 : 1.45);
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

  function glyph(mark: number, x: number, y: number, scale: number, ink: string, width = 1.8) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    line(ctx, marks[mark], ink, width);
    ctx.restore();
  }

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
    const mid = w / 2, narrow = w < NARROW;
    label(ctx, titles[step], mid, 16, { align: "center", weight: 600, size: 15 });
    stepDots(ctx, step + 1, titles.length, mid, 34);

    const width = Math.min(610, w - 24), left = mid - width / 2;
    const pitch = Math.min(42, width / 11.5);
    // Below the pot: room for the pointers, the enlarged pair, the line the
    // computer travels along, the key and the two captions.
    const top = 49, height = h - top - 52 - 1.26 * pitch - 22 - 34 - 30;
    const dx = (width - 18) / 8, dy = (height - 14) / 4;
    const unit = Math.min(dx * 0.76, dy * 1.26);
    const swapping = position > 3.34;
    const slot = swapping ? third : second;
    const changedAtRandom = position >= 2.65;
    const copier = changedAtRandom && !changed;
    const twin = !changed && position >= 5;
    const extras = changed ? 0 : Math.round(otherSlots.length * easeInOut(position - 6));
    const join = easeInOut(position) - easeInOut(position - 2) + easeInOut(position - 3) - easeInOut(position - 5);
    const gap = (1 - join) * pitch * 1.32;
    const y = top + height + 52 + 0.63 * pitch;
    ctx.drawImage(dish, left, top, width, height);
    for (let i = 0; i < 32; i++) {
      const x = left + 9 + dx * (i % 8 + 0.5);
      const cy = top + 7 + dy * (Math.floor(i / 8) + 0.5);
      const highlighted = i === first || i === slot;
      const rank = otherSlots.indexOf(i);
      const copy = (i === first && copier) || (i === third && twin) || (rank >= 0 && rank < extras);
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
        ctx.lineTo(aim, y - pitch * 1.42);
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

    // The first partner keeps what the first run wrote until it leaves. The
    // second run starts once the new pair has joined.
    const rerun = position > 4;
    const run = position <= 1 ? undefined : !swapping ? once(clamp(position - 1))
      : !rerun ? undefined : changed ? once(clamp(position - 4)) : loop(clamp(position - 4));
    const mark = (i: number) => i === CHANGED && changedAtRandom ? (changed ? 4 : BACK) : original[i];
    const other = (i: number) => {
      if (!run || i >= run.copied) return swapping ? nextPartner[i] : partner[i];
      return rerun ? mark(i) : original[i];
    };
    const a = mid - LENGTH * pitch - gap / 2, b = mid + gap / 2;
    // Between the runs the strips are apart or have only just met.
    const underway = !!run && (position <= 2 || rerun) && run.at < 2 * LENGTH;
    const running = underway ? run.space ?? Math.floor(run.at) : -1;
    const reading = running >= 0 && running < LENGTH ? mark(running) : -1;
    const instruction = [COPY, STEP, BACK].includes(reading) ? reading : -1;

    // The key stays in view while the strips run. The instruction being
    // carried out lights up in it.
    const keyY = y + 0.83 * pitch + 26, size = narrow ? 11 : 12;
    const entries: [number[], string][] = [
      [[COPY], tr("抄", "copy")], [[STEP], tr("走", "step")], [[BACK], tr("回", "back")], [[2, 4, 5], tr("跳过", "skip")],
    ];
    ctx.font = `600 ${size}px ${FONT}`;
    const widths = entries.map(([glyphs, word]) => glyphs.length * 15 + ctx.measureText(word).width + 8);
    const space = (width - widths.reduce((sum, x) => sum + x, 0)) / (entries.length + 1);
    let kx = left + space;
    entries.forEach(([glyphs, word], k) => {
      const lit = glyphs[0] === instruction;
      if (lit) {
        ctx.fillStyle = wash(C.energy, 0.32);
        ctx.beginPath();
        ctx.roundRect(kx - 6, keyY - 13, widths[k] + 10, 26, 6);
        ctx.fill();
      }
      glyphs.forEach((g, j) => glyph(g, kx + 7 + j * 15, keyY, glyphs.length > 1 ? 0.78 : 1, glyphs.length > 1 ? C.inkSoft : blue));
      label(ctx, word, kx + glyphs.length * 15 + 4, keyY, { size, weight: 600, halo: false });
      kx += widths[k] + space;
    });

    const strip = (start: number, leftSide: boolean) => {
      const active = leftSide ? copier : twin;
      const outline = active ? blue : C.machine;
      const body = new Path2D();
      body.roundRect(start, y - 0.63 * pitch, LENGTH * pitch, 1.26 * pitch, 3);
      fill(ctx, body, active ? mix(C.water, C.membrane, 0.16) : C.card);
      line(ctx, body, outline, 1.6);
      for (let i = 0; i < LENGTH; i++) {
        const cx = start + (i + 0.5) * pitch;
        // Circle the one mark that chance changed, and the one mark a single pass wrote.
        const chance = leftSide && i === CHANGED && changedAtRandom && (position < 4 || changed);
        const written = !leftSide && i === 0 && !!run?.copied && (!rerun || changed);
        if (chance || written) {
          dot(ctx, cx, y, pitch * 0.405, wash(C.energy, 0.32));
          ctx.strokeStyle = ochre;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (start + i * pitch === a + running * pitch) {
          ctx.strokeStyle = instruction >= 0 ? C.ink : C.inkSoft;
          ctx.lineWidth = instruction >= 0 ? 2 : 1;
          ctx.strokeRect(cx - pitch * 0.44, y - pitch * 0.55, pitch * 0.88, pitch * 1.1);
        }
        for (const sign of [-1, 1]) dot(ctx, cx, y + sign * pitch * 0.49, pitch * 0.046, outline);
        const g = leftSide ? mark(i) : other(i);
        glyph(g, cx, y, pitch / 21, [COPY, STEP, BACK].includes(g) ? blue : C.inkSoft);
      }
    };
    strip(a, true);
    strip(b, false);

    if (join > 0) {
      const base = y + pitch * 0.83, end = b + LENGTH * pitch;
      ctx.save();
      ctx.globalAlpha = join;
      arrow(ctx, a, base, end, base, C.machine, 1.3);
      if (run && (position <= 3 || rerun)) dot(ctx, a + Math.min(2 * LENGTH - 0.5, run.at + 0.5) * pitch, base, 3.5, C.ink);
      // Each pointer rides above the space it reads from or writes to, and
      // goes back to the first space when a new pair is joined.
      const pointer = position > 3 && !rerun ? 0 : run?.pointer ?? 0;
      if (pointer < LENGTH - 0.5) {
        const tip = y - pitch * 0.72, words = [tr("读", "read"), tr("写", "write")];
        [a, b].forEach((start, k) => {
          const x = start + (pointer + 0.5) * pitch;
          arrow(ctx, x, tip - 15, x, tip, ochre, 1.6);
          label(ctx, words[k], x, tip - 24, { align: "center", weight: 600, size, color: ochre });
        });
      }
      ctx.restore();
    }
    if (run?.flight) {
      // The copied mark crosses from the reading pointer to the writing pointer.
      const [space, t] = run.flight;
      const from = a + (space + 0.5) * pitch;
      ctx.save();
      ctx.translate(from + (b - a) * t, y - 1.1 * pitch * Math.sin(Math.PI * t));
      ctx.scale(pitch / 21, pitch / 21);
      line(ctx, marks[mark(space)], C.paper, 5);
      line(ctx, marks[mark(space)], blue, 2);
      ctx.restore();
    }
    const count = Number(copier) + Number(twin) + extras;
    const summary = changedAtRandom ? tr(`蓝条 × ${count}`, `Blue strips × ${count}`) : tr("圈出的一对", "Selected pair");
    label(ctx, tr("示意 · 32 条 · 每条 5 格", "Sketch · 32 strips of 5"), left + 2, h - 15, { size: narrow ? 11 : 12, color: C.inkSoft });
    label(ctx, summary, left + width - 2, h - 15, { align: "right", weight: 600, size: narrow ? 12 : 14 });
  }
  draw(0, false);
  guide(el, (mode, tick) => sequence.seek(tick / 100, mode === 1));
}
