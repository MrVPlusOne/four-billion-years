// The same strip travels two routes. Its middle mark specifies the badge on
// a new machine. A dent affects neither the reader nor the copying mechanism.
import { tr } from "../i18n";
import { cellSequence } from "./cell-sequence";
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { arrow, C, easeInOut, guide, label, mix, readout, stepDots, stepText, wash } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

const brass = mix(C.energy, C.ink, 0.36);
const blue = mix(C.membrane, C.ink, 0.12);
const centre = { align: "center", halo: false, weight: 600, size: 13 } as const;

export function mount(el: HTMLElement): void {
  const f = molecularFigure(el, 338, tr(
    "上方对照读纸带造机器和原样复制纸带，下方追踪外壳和纸带各传下了什么。",
    "Follow the ribbon as it is read and copied. Compare the casings and ribbons of three generations of descendants.",
  ));
  const c = f.ctx;
  const plain = press(false, false), dented = press(true, false), changed = press(false, true);
  const empty = new Path2D();
  empty.roundRect(213, 51, 110, 29, 5);
  const slot = new Path2D("M217 185V117Q217 111 225 111H309Q318 111 318 119V185Z");
  let position = 0, dent = false, untouched = false, last = "";
  const n = 5;
  const sequence = cellSequence(f.host, [tr("改一个字", "Edit a symbol"), tr("敲个坑", "Dent the case")], n, (p, d) => {
    position = p;
    dent = d;
    f.redraw();
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    const step = Math.ceil(position);
    const built = easeInOut(position);
    const copied = easeInOut(position - 1);
    // A lecture can show the ribbon before either change is made.
    const edited = !dent && !(untouched && el.dataset.lectureStep !== undefined);
    const parent = dent ? dented : plain, child = edited ? changed : plain;
    c.lineJoin = c.lineCap = "round";
    c.fillStyle = C.paper;
    c.fillRect(0, 0, 340, 338);
    label(c, tr("原来的机器", "Original"), 73, 23, centre);
    label(c, tr("它造出的机器", "Its offspring"), 267, 23, centre);
    c.save();
    c.setLineDash([4, 4]);
    if (copied < 1) line(c, empty, C.machine, 1);
    if (built < 1) line(c, slot, C.machine, 1);
    c.restore();

    strip(c, 73, 65, edited);
    c.drawImage(parent, 13, 98, 120, 98);
    label(c, tr("↑ 徽章", "↑ badge"), 51, 198, { ...centre, weight: 400, size: 11, color: C.inkSoft });
    arrow(c, 73, 84, 73, 102, blue);
    if (step === 1 && !copied) label(c, "?", 267, 66, { ...centre, size: 18, color: C.selfish });
    if (step > 0) {
      label(c, tr("照着造", "Build"), 170, 138, centre);
      arrow(c, 133, 154, 204, 154, C.inkSoft);
      c.save();
      c.beginPath();
      c.rect(206, 196 - built * 98, 122, built * 98);
      c.clip();
      c.drawImage(child, 207, 98, 120, 98);
      c.restore();
      if (built < 1) {
        const read = 29 + Math.floor(built * 5) * 18;
        line(c, `M${read} 48v34h16V48Z`, blue, 2);
        line(c, `M218 ${194 - built * 96}h100`, brass, 2);
      }
    }
    if (step > 1) {
      label(c, tr("照抄", "Copy"), 170, 49, { ...centre, color: blue });
      arrow(c, 133, 65, 205, 65, blue);
      strip(c, 73 + 194 * copied, 65, edited);
      if (copied === 1) arrow(c, 267, 84, 267, 102, blue);
    }
    line(c, "M15 207H325", C.line, 1);
    for (let i = 0; i < 4; i++) {
      const x = 44 + 84 * i;
      const progress = i === 0 ? 1 : i === 1 ? built : easeInOut(position - i);
      const paper = i === 1 ? copied : progress;
      const name = i === 0 ? tr("起点", "Start") : tr(`第 ${i} 代`, `Gen. ${i}`);
      label(c, name, x, 226, { ...centre, color: progress ? C.ink : C.muted });
      if (i) arrow(c, x - 52, 272, x - 33, 272, progress ? C.machine : C.line, 1.25);
      if (!progress) {
        dot(c, x, 272, 2.8, C.line);
        continue;
      }
      c.save();
      c.globalAlpha = progress;
      c.drawImage(i ? child : parent, x - 31, 257, 62, 51);
      c.translate(x, 247);
      c.scale(0.55, 0.55);
      c.globalAlpha = paper;
      strip(c, 0, 0, edited);
      c.restore();
    }
    stepDots(c, step + 1, n, 170, 323, blue);
    const key = step + "/" + dent + edited;
    if (last === key) return;
    last = key;
    const words = [
      dent
        ? tr("左上角的外壳敲凹了，纸带上指定圆徽章的字还在。", "The case has a dent at top left. The ribbon still calls for a round badge.")
        : edited
          ? tr("纸带中间的圆改成了三角。原来这台的徽章还没变。", "The circle on the ribbon is now a triangle. The original machine still wears its round badge.")
          : tr("纸带中间的记号是圆，这台机器戴的也是圆徽章。", "The middle mark on the ribbon is a circle, and this machine wears a round badge."),
      dent
        ? tr("按纸带造出的新机器没有坑。它还缺什么，才能再造一台？", "The new machine has no dent. What does it still need to build another one?")
        : tr("新机器装上了三角徽章。可它自己要再造一台，照什么造？", "The new machine has a triangular badge. What can it read to build the next one?"),
      tr("再用一次纸带。这回不看字的意思，逐个抄下来，连同新机器一起交出去。", "Use the ribbon again. Copy each mark without interpreting it. Give the new machine its own copy."),
      tr("第二代也拿到了两样东西。机器能读，纸带上有字可读。", "The second generation gets both a reader and a ribbon to read."),
      dent
        ? tr("三代都没继承那个坑。换成“改一个字”，比较同一排机器。", "None of the three descendants has the dent. Try editing a symbol and compare the same row.")
        : tr("三代都带三角徽章。换成“敲个坑”，看机器上的损伤传到哪一代。", "Three generations wear triangles. Try denting the case instead. How far does the damage travel?"),
    ];
    out.textContent = stepText(step + 1, n) + " · " + words[step];
  });
  guide(el, (mode, tick) => {
    untouched = mode === 2;
    sequence.seek(tick / 100, mode === 1);
  });
}

function badge(c: Pen, x: number, y: number, r: number, edited: boolean) {
  if (edited) fill(c, `M${x} ${y - r}l${r} ${r * 1.8}h${-r * 2}Z`, C.selfish);
  else dot(c, x, y, r * 0.84, blue);
}

function strip(c: Pen, x: number, y: number, edited: boolean) {
  c.save();
  c.translate(x, y);
  const roll = "M-54-13H54L51-8L54-3L51 3L54 8L51 13H-54L-51 7L-54 2L-51-4Z";
  fill(c, roll, C.card);
  line(c, roll, blue, 1.2);
  for (let j = -2; j <= 2; j++) {
    const xx = j * 18;
    if (!j) {
      c.fillStyle = wash(edited ? C.selfish : blue, 0.11);
      c.fillRect(-9, -12, 18, 24);
      badge(c, 0, 0, 7, edited);
      continue;
    }
    for (const bit of [0, 1, 2]) dot(c, xx, (bit - 1) * 6, 2.1, ((j + 4) >> bit) & 1 ? C.inkSoft : C.line);
  }
  c.restore();
}

function press(dent: boolean, triangle: boolean) {
  return plate(120, 98, c => {
    const wall = new Path2D((dent ? "M11 45V34L24 29L21 17H98" : "M11 45V25Q11 17 19 17H98") + "Q107 17 107 27V86H11Z");
    fill(c, wall, mix(C.card, C.machine, 0.23));
    c.save();
    c.clip(wall);
    bloom(c, 28, 72, 75, 54, C.membrane, 0.24, 61);
    bloom(c, 98, 25, 48, 39, C.machine, 0.33, 81);
    grain(c, wall, 0.62);
    c.restore();
    const hatching = new Path2D();
    for (let x = -4; x < 120; x += 4) {
      hatching.moveTo(x, 86);
      hatching.lineTo(x + 11, 72);
    }
    hatch(c, wall, hatching, C.machine);
    line(c, wall, C.ink, 1.65);
    if (dent) line(c, "M11 41V34L24 29L21 17H30M7 21l-4-4M12 15l-1-7M5 29l-4-1", C.selfish, 2.4);
    for (const d of ["M8 84H111V91H8Z", "M34 8H86V17H34Z"]) {
      fill(c, d, C.card);
      line(c, d, C.ink, 1.5);
    }
    line(c, "M41 12H79M15 88H104", C.machine);
    for (const x of [38, 82]) {
      dot(c, x, 54, 22, C.paper);
      dot(c, x, 54, 21, C.ink);
      dot(c, x, 54, 19, mix(C.energy, C.card, 0.42));
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * i / 8;
        const dx = Math.cos(a), dy = Math.sin(a);
        line(c, `M${x + 16 * dx} ${54 + 16 * dy}l${dx * 3} ${dy * 3}`, brass, 1.7);
      }
    }
    dot(c, 38, 54, 12, C.card);
    badge(c, 38, 54, 10, triangle);
    line(c, "M82 42v24M70 54h24", C.inkSoft, 2.2);
    dot(c, 82, 54, 3, C.paper);
    dot(c, 82, 54, 1.7, C.ink);
    for (const x of [18, 100]) dot(c, x, 78, 1.6, C.inkSoft);
  });
}
