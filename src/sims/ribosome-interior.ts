import { animateStep } from "./step-player";
import { tr } from "../i18n";
import { button, C, easeInOut, guide, label, mix, readout, reducedMotion, row, segmented, stepText } from "./lib";
import { bloom, fill, grain, line, plate } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";
import { aminoAcid, bond, carrierPlate, complement, foldedCarrier, original, readingPlate, restingPlate } from "./ribosome-art";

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
  go(target);
  if (close) {
    controls.classList.add("experiment-controls");
    const comparison = segmented(controls, "", [
      { label: tr("成键前", "Before the bond"), value: 1 },
      { label: tr("成键后", "After the bond"), value: 2 },
    ], target, go);
    guide(el, (to, tick, previous) => {
      if (previous < 0) comparison.set(to);
      from = 3 - to;
      time = tick / 100;
      f.redraw();
    });
  } else {
    const back = button(controls, tr("上一步", "Back"), () => move(target - 1));
    const next = button(controls, tr("下一步", "Next step"), () => move(target + 1), "btn-primary");
    back.dataset.action = "back";
    next.dataset.action = "advance";
    button(controls, tr("↺ 重来", "↺ Restart"), () => move(0));
    function move(i: number) {
      if (i > target && time < 1) return;
      if (i <= target) from = target = i;
      back.disabled = !i;
      next.disabled = i === steps.length - 1;
      go(i);
    }
    back.disabled = true;
    guide(el, (to, tick, previous) => {
      if (previous < 0) {
        from = target = to;
        move(to);
      }
      from = Math.max(0, to - 1);
      time = tick / 100;
      f.redraw();
    });
  }
  f.drawWith(() => {
    scene(from + (target - from) * easeInOut(time));
    if (!close) label(f.ctx, steps[target][0], 170, 17, { size: 15, weight: 600, align: "center" });
  });
  animateStep(controls, () => time < 1, dt => {
    time = Math.min(1, time + dt / 0.8);
    f.redraw();
  });
}

// The camera stays on the ribosome. Both views use the same coordinates,
// including the chain, the two attachment points and the new peptide bond.
function chamber(f: Figure, close: boolean) {
  const { ctx } = f;
  const shell = close ? reactionCentre() : ribosomeWall();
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
    ctx.drawImage(readingPlate, x - 11.5, 231, 23, 25);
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
    const paired = i >= (exit ? 6 : 3) && i < 9;
    const next = exit && i >= 9 && i < 12;
    ctx.drawImage(paired ? readingPlate : next ? carrierPlate : restingPlate, x - 12, 268, 24, 28);
    f.text(original[i], x, 282, 16, "center", paired ? C.card : f.ink);
  }
  if (exit) {
    ctx.beginPath();
    ctx.roundRect(right - stride / 2 + 1, 268, stride - 2, 28, 6);
    ctx.strokeStyle = f.blue;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, tr("信使 RNA", "Messenger RNA"), 16, 316, { weight: 600, color: f.blue });
}

/** Use the same neutral section in both views before the material is revealed. */
export function ribosomeWall() {
  const rim = new Path2D("M13 222 C8 173 16 114 51 80 Q82 46 136 39 Q216 23 277 74 C320 106 336 177 325 237 C322 270 282 275 273 241 L259 170 Q249 126 204 118 Q177 110 134 114 C93 118 79 146 75 182 L67 238 C62 277 16 270 13 222Z");
  const cavity = new Path2D("M40 267 Q24 65 174 69 Q314 70 304 267Z");
  // Before the bet, a single continuous edge and broad neutral washes
  // describe the section. No chain, subunits or material-specific hatching.
  const edge = mix(C.line, C.inkSoft, 0.65);
  const shade = mix(C.line, C.machine, 0.32);
  const wall = plate(340, 270, c => {
    fill(c, cavity, C.water);
    c.save(); c.clip(cavity);
    bloom(c, 172, 144, 130, 100, edge, 0.25, 38);
    for (const x of [left, right]) bloom(c, x, 181, 50, 87, C.paper, 0.93, 22);
    grain(c, cavity, 0.14);
    c.restore();
    fill(c, rim, mix(C.line, C.paper, 0.54));
    c.save(); c.clip(rim);
    bloom(c, 109, 84, 112, 51, C.dead, 0.48, 53);
    bloom(c, 275, 157, 69, 142, C.machine, 0.31, 15);
    bloom(c, 28, 216, 68, 76, C.machine, 0.36, 46);
    bloom(c, 195, 80, 103, 41, C.paper, 0.62, 35);
    grain(c, rim, 0.37);
    c.restore();
    line(c, rim, edge, 1.25);
    line(c, "M20 216C17 154 32 104 75 76M319 222Q325 154 294 113", C.paper, 1.25);
  });
  const rail = new Path2D("M16 294 Q34 335 106 332 Q167 329 210 333 C259 336 315 324 324 294Z");
  const lower = plate(340, 48, c => {
    c.translate(0, -290);
    fill(c, rail, shade);
    c.save(); c.clip(rail);
    bloom(c, 138, 336, 196, 28, C.paper, 0.64, 91);
    grain(c, rail, 0.26);
    c.restore();
    line(c, rail, edge, 1.25);
  });
  return (scene: CanvasRenderingContext2D, rock: number) => {
    scene.save();
    scene.translate(170, 246); scene.rotate(-0.035 * rock);
    scene.drawImage(wall, -170, -246, 340, 270);
    scene.restore();
    scene.save();
    scene.translate(3 * rock, 0);
    scene.drawImage(lower, 0, 290, 340, 48);
    scene.restore();
  };
}

// Magnifying the two fixed tips removes the wall altogether. Only the
// folded ribosomal RNA surrounds them in the answer to the bet.
function reactionCentre() {
  const layer = document.createElement("canvas");
  layer.width = 340 * 4;
  layer.height = 185 * 4;
  const ctx = layer.getContext("2d")!;
  ctx.scale(4, 4);
  foldedRNA(ctx);
  foldedCarrier(ctx, left, 235, left + reach, 156, 1.52);
  foldedCarrier(ctx, right, 235, right - reach, 156, -1.52);
  return (scene: CanvasRenderingContext2D) => scene.drawImage(layer, 0, 0, 340, 185);
}

const rna = new Path2D("M65 78 C86 68 117 103 112 123 S85 144 87 122 C89 104 96 68 114 55 S164 34 178 57 C189 77 194 94 209 86 C228 75 196 46 226 55 C256 65 263 147 238 146 C211 145 225 91 271 107");
function foldedRNA(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.lineJoin = ctx.lineCap = "round";
  // The folded molecule itself is only drawn in the post-reveal lens.
  const pool = new Path2D("M60 41H280V173H60Z");
  ctx.save(); ctx.clip(pool);
  bloom(ctx, 173, 113, 107, 78, C.membrane, 0.12, 37);
  grain(ctx, pool, 0.15);
  ctx.restore();
  line(ctx, rna, C.inkSoft, 15);
  line(ctx, rna, C.machine, 13.4);
  line(ctx, rna, C.paper, 10.4);
  ctx.lineCap = "butt"; ctx.setLineDash([1.05, 3.6]);
  line(ctx, rna, C.machine, 9.1);
  ctx.restore();
}

function callouts(f: Figure, phase: number, close: boolean) {
  const { ctx } = f;
  function point(name: string, x: number, y: number, tx: number, ty: number, color = C.ink) {
    const align = x < 170 ? "left" : "right";
    const width = label(ctx, name, x, y, { align, color, weight: 600 });
    const end = x < 170 ? x + width + 5 : x - width - 5;
    const points = [[tx, ty], [end + (x < 170 ? 8 : -8), y], [end, y]];
    f.line(points, C.paper, 3.5); f.line(points, color, 1.25);
    f.dot(tx, ty, 2.3, C.paper); f.dot(tx, ty, 1.45, color);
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
