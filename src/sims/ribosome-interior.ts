import { tr } from "../i18n";
import { animate, button, C, easeInOut, label, mix, readout, reducedMotion, row, segmented, stepText } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";
import { aminoAcid, bond, complement, foldedCarrier, original } from "./ribosome-art";

type Figure = ReturnType<typeof molecularFigure>;
const left = 133, right = 211, stride = right - left, reach = 13;
const codons = original.match(/.../g)!;

/** The same handover seen in cutaway, then through a tighter lens after the bet. */
export function mountInterior(el: HTMLElement, view: "interior" | "centre") {
  const close = view === "centre";
  const f = molecularFigure(el, close ? 236 : 342, close
    ? tr("核糖体 RNA 围住两个转运 RNA 的末端，丙氨酸和酪氨酸之间形成肽键。",
         "Ribosomal RNA surrounds the tips of the two transfer RNAs. A peptide bond forms between alanine and tyrosine.")
    : tr("核糖体剖面。两个转运 RNA 并排和信使 RNA 配对。左边的把蛋白质链交给右边的，然后空手离开。",
         "Inside a ribosome, two transfer RNAs pair with adjacent codons. The left carrier passes the chain to the right and leaves empty."));
  f.ctx.canvas.style.background = C.paper;
  const steps = [
    [tr("两个转运 RNA 并排就位", "Two carriers sit side by side"),
     tr("左边挂着一段蛋白质链，右边带着一个新氨基酸。", "The left carrier holds a short protein chain. The right one carries a new amino acid.")],
    [tr("两个末端靠拢", "The two tips come together"),
     tr("下端的字母还配着对，上端的丙氨酸和酪氨酸已经挨近了。", "The letters stay paired below as alanine and tyrosine move closer together above.")],
    [tr("整条链转到右边", "The whole chain passes to the right"),
     tr("橙圈里的新肽键把酪氨酸接到了链上。左边的搬运工空了。", "The new peptide bond joins tyrosine to the chain. The left carrier is empty.")],
    [tr("核糖体前进三个字母", "The ribosome advances one codon"),
     tr("从核糖体里看，纸带和两个搬运工一起向左挪了三格。", "From inside the ribosome, the strip and both carriers slide three letters to the left.")],
    [tr("空搬运工离开", "The empty carrier leaves"),
     tr("挂着链的搬运工留在左边。右边空出的位置正对下一个密码子 GGA。", "The chain is now on the left. On the right, another carrier can pair with GGA.")],
  ];
  const still = reducedMotion();
  const controls = row(f.host);
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  const scene = chamber(f, close);
  let target = close ? 2 : 0, from = target, time = 1;
  function go(to: number) {
    from += (target - from) * easeInOut(time);
    target = to;
    time = still || target === from ? 1 : 0;
    const [title, detail] = steps[target];
    const note = target === 1
      ? tr("丙氨酸还挂在左边，酪氨酸挂在右边。", "Alanine is still on the left tip and tyrosine on the right.")
      : tr("丙氨酸和酪氨酸之间形成了肽键，三个氨基酸都挂到了右边。", "A peptide bond links alanine to tyrosine. All three amino acids now hang from the right tip.");
    out.textContent = close ? note : `${stepText(target + 1, steps.length)} · ${detail}`;
    f.ctx.canvas.ariaDescription = `${title}. ${close ? note : detail}`;
    f.redraw();
  }
  if (close) {
    segmented(controls, "", [
      { label: tr("成键前", "Before the bond"), value: 1 },
      { label: tr("成键后", "After the bond"), value: 2 },
    ], target, go);
  } else {
    const back = button(controls, tr("上一步", "Back"), () => move(target - 1));
    const next = button(controls, tr("下一步", "Next step"), () => move(target + 1), "btn-primary");
    button(controls, tr("↺ 重来", "↺ Restart"), () => move(0));
    function move(i: number) {
      if (i > target && time < 1) return;
      if (i <= target) from = target = i;
      back.disabled = !i;
      next.disabled = i === steps.length - 1;
      go(i);
    }
    back.disabled = true;
  }
  go(target);
  f.drawWith(() => {
    scene(from + (target - from) * easeInOut(time));
    if (!close) label(f.ctx, steps[target][0], 170, 17, { size: 15, weight: 600, align: "center" });
  });
  animate(f.host, dt => {
    if (time === 1) return;
    time = Math.min(1, time + dt / 0.8);
    f.redraw();
  });
}

// The camera stays on the ribosome. Both views use the same coordinates,
// including the chain, the two attachment points and the new peptide bond.
function chamber(f: Figure, close: boolean) {
  const { ctx } = f;
  const shell = cutaway(close);
  const lens = new Path2D();
  lens.roundRect(6, 5, 328, 226, 16);
  return (phase: number) => {
    const approach = Math.min(phase, 1);
    const join = Math.min(1, Math.max(0, phase - 1));
    const shift = Math.min(1, Math.max(0, phase - 2));
    const exit = Math.max(0, phase - 3);
    const a = left - stride * shift, b = right - stride * shift;
    const tipA = a + reach * (approach - shift), tipB = b - reach * (approach - shift);
    ctx.save();
    if (close) {
      ctx.clip(lens);
      ctx.translate(170, 142);
      ctx.scale(1.75, 1.75);
      ctx.translate(-(left + right) / 2, -126);
    }
    shell(ctx, Math.sin(Math.PI * shift));
    if (!close) messenger(f, shift, exit);
    if (exit < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - exit;
      ctx.translate(-54 * exit, -33 * exit);
      adaptor(f, a, tipA, 1, !join, !exit, close);
      ctx.restore();
    }
    adaptor(f, b, tipB, 2, true, true, close);

    // Met stays linked to Ala as Ala trades its attachment to the left
    // carrier for a bond to Tyr. The whole chain then travels with Tyr.
    const alaX = tipA + (tipB - 35 - tipA) * join;
    const alaY = 126 - 32 * join;
    if (join && !shift) bond(f, alaX, alaY, tipB, 126);
    if (shift) f.line([[alaX, alaY], [tipB, 126]], f.green, 4);
    f.line([[alaX - 32, alaY - 28], [alaX, alaY]], f.green, 4);
    aminoAcid(f, alaX - 32, alaY - 28, close ? tr("甲硫氨酸", "Methionine") : "Met", close);
    aminoAcid(f, alaX, alaY, close ? tr("丙氨酸", "Alanine") : "Ala", close);
    aminoAcid(f, tipB, 126, close ? tr("酪氨酸", "Tyrosine") : "Tyr", close);
    ctx.restore();
    if (Number.isInteger(phase)) callouts(f, phase, close);
  };
}

function adaptor(f: Figure, base: number, tip: number, index: number, loaded: boolean, paired: boolean, close: boolean) {
  const { ctx } = f;
  if (loaded) f.line([[tip, 126], [tip, 157]], f.blue, 5);
  if (close) return;
  const bend = index === 1 ? 1.52 - 0.39 * (left - base) / stride : -1.52;
  foldedCarrier(ctx, base, 235, tip, 156, bend);
  f.box(base - 38, 230, 76, 27, C.water, 11);
  for (let i = 0; i < 3; i++) {
    const x = base + (i - 1) * stride / 3;
    f.box(x - 11.5, 231, 23, 25, f.blue, 8);
    label(ctx, complement[codons[index][i]], x, 243, { size: 15, align: "center", color: C.card, halo: false });
    if (paired) f.line([[x, 257], [x, 268]], f.blue, 2.5);
  }
}

function messenger(f: Figure, shift: number, exit: number) {
  const { ctx } = f;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(12, 267, 316, 30, 7); ctx.clip();
  f.box(12, 267, 316, 30, C.water);
  for (let i = 0; i < original.length; i++) {
    const x = left + (i - 4) * stride / 3 - stride * shift;
    if (x < 6 || x > 334) continue;
    const on = exit ? i >= 9 && i < 12 : i >= 3 && i < 9;
    f.box(x - 12, 268, 24, 28, on ? f.blue : f.pale, 6);
    f.text(original[i], x, 282, 16, "center", on ? C.card : f.ink);
  }
  ctx.restore();
  label(ctx, tr("信使 RNA", "Messenger RNA"), 16, 316, { weight: 600, color: f.blue });
}

// Sculpt the back wall and two hollows once, behind the moving carriers.
// The lower rim frames the strip where it enters the cleft.
function cutaway(close: boolean) {
  const wall = document.createElement("canvas");
  // In the close-up only the top part is in frame, at higher magnification.
  const scale = close ? 4 : 2;
  const height = close ? 185 : 270;
  wall.width = 340 * scale;
  wall.height = height * scale;
  const ctx = wall.getContext("2d")!;
  ctx.scale(scale, scale);
  const rim = proteinSurface(330, 238, [
    [43,175,36,60], [27,132,24,52], [54,93,45,52], [67,60,40,41], [100,40,54,34],
    [147,38,47,33], [193,31,43,29], [230,47,50,38], [275,67,39,42], [297,114,29,58],
    [294,180,31,50], [303,207,19,27], [35,208,22,28], [24,166,18,33,33], [70,121,15,33,32],
    [47,75,36,23,39], [97,59,36,22,25], [152,63,35,21,28], [189,60,23,21,37],
    [235,65,27,28,39], [277,121,20,40,43], [281,182,16,45,32], [260,76,33,19,41],
  ]);
  const rail = proteinSurface(320, 52, [
    [34,18,32,15], [83,24,55,21], [134,17,51,14], [166,30,44,19],
    [219,20,49,18], [266,27,40,18], [293,16,25,13], [101,30,21,15], [220,28,28,15],
  ]);
  const cave = new Path2D("M44 265 Q23 86 88 78 Q173 23 260 85 Q306 119 308 265Z");
  const depth = ctx.createLinearGradient(0, 76, 0, 268);
  depth.addColorStop(0, C.machine);
  depth.addColorStop(0.46, mix(C.machine, C.water, 0.56));
  depth.addColorStop(1, C.water);
  const hollows = [left, right].map(x => {
    const g = ctx.createRadialGradient(x - 5, 177, 3, x, 187, 52);
    g.addColorStop(0, C.paper);
    g.addColorStop(0.6, C.water);
    g.addColorStop(0.87, mix(C.water, C.machine, 0.3));
    g.addColorStop(1, C.machine + "00");
    return g;
  });
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 33);
  shade.addColorStop(0, C.ink + "bb");
  shade.addColorStop(1, C.ink + "00");
  ctx.fillStyle = depth; ctx.fill(cave);
  ctx.save();
  ctx.translate(0, 187); ctx.scale(1, 1.58); ctx.translate(0, -187);
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = hollows[i];
    ctx.fillRect((i ? right : left) - 52, 135, 104, 102);
  }
  ctx.restore();
  ctx.drawImage(rim, 5, 31, 330, 238);
  ctx.save();
  ctx.translate(94, 80); ctx.rotate(0.55); ctx.scale(1.55, 0.82);
  ctx.fillStyle = shade; ctx.fillRect(-33, -33, 66, 66);
  ctx.restore();
  if (close) {
    // In the bet reveal the two arms stay put. Bake the folds and their
    // shadows into the wall so only the attachment and chain need to move.
    foldedRNA(ctx);
    foldedCarrier(ctx, left, 235, left + reach, 156, 1.52);
    foldedCarrier(ctx, right, 235, right - reach, 156, -1.52);
  }
  return (scene: CanvasRenderingContext2D, rock: number) => {
    scene.save();
    scene.translate(170, 246); scene.rotate(-0.035 * rock);
    scene.drawImage(wall, -170, -246, 340, height);
    scene.restore();
    if (!close) scene.drawImage(rail, 10 + 3 * rock, 290, 320, 46);
  };
}

const rna = new Path2D("M65 78 C86 68 117 103 112 123 S85 144 87 122 C89 104 96 68 114 55 S164 34 178 57 C189 77 194 94 209 86 C228 75 196 46 226 55 C256 65 263 147 238 146 C211 145 225 91 271 107");
function foldedRNA(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.save(); ctx.translate(1.8, 3);
  ctx.lineWidth = 17; ctx.strokeStyle = C.ink + "4d"; ctx.stroke(rna);
  ctx.restore();
  ctx.lineWidth = 15; ctx.strokeStyle = C.inkSoft; ctx.stroke(rna);
  ctx.lineWidth = 12; ctx.strokeStyle = C.machine; ctx.stroke(rna);
  ctx.lineWidth = 10; ctx.strokeStyle = C.water; ctx.stroke(rna);
  ctx.lineCap = "butt"; ctx.lineWidth = 8; ctx.strokeStyle = C.machine;
  ctx.setLineDash([1.5, 4.2]); ctx.stroke(rna);
  ctx.restore();
}

function callouts(f: Figure, phase: number, close: boolean) {
  const { ctx } = f;
  function point(name: string, x: number, y: number, tx: number, ty: number, color = C.ink) {
    const align = x < 170 ? "left" : "right";
    const width = label(ctx, name, x, y, { align, color, weight: 600 });
    const end = x < 170 ? x + width + 5 : x - width - 5;
    const points = [[tx, ty], [end + (x < 170 ? 8 : -8), y], [end, y]];
    f.line(points, C.paper, 3.5); f.line(points, color, 1.5);
  }
  if (close) {
    point(tr("核糖体 RNA", "Ribosomal RNA"), 324, 18, 231, 71);
    if (phase === 2) point(tr("新肽键", "New peptide bond"), 324, 89, 196, 103, f.accent);
    label(ctx, phase === 1 ? tr("挂着链", "Holds the chain") : tr("空了", "Empty"), 83, 211, { align: "center", weight: 600 });
    label(ctx, phase === 1 ? tr("新氨基酸", "New amino acid") : tr("接住整条链", "Holds the chain"), 255, 211, { align: "center", weight: 600 });
  } else if (phase === 0) {
    point(tr("蛋白质链", "Protein chain"), 15, 67, 99, 85, f.green);
    point(tr("新氨基酸", "New amino acid"), 325, 80, 225, 113, f.green);
    point(tr("转运 RNA", "Transfer RNA"), 14, 154, 108, 173, f.blue);
    point(tr("转运 RNA", "Transfer RNA"), 326, 154, 244, 173, f.blue);
  } else if (phase === 1) {
    point(tr("成键的位置", "Where the bond will form"), 326, 66, 172, 124);
  } else if (phase === 2) {
    point(tr("新肽键", "New peptide bond"), 326, 84, 191, 104, f.accent);
    point(tr("空了", "Empty"), 16, 132, 144, 154);
  } else if (phase === 3) {
    point(tr("空搬运工", "Empty carrier"), 14, 128, 55, 149);
    point(tr("蛋白质链", "Protein chain"), 325, 89, 152, 119, f.green);
  } else {
    point(tr("下一个密码子", "Next codon"), 325, 205, 211, 265, f.blue);
    point(tr("蛋白质链", "Protein chain"), 325, 89, 152, 119, f.green);
  }
}
