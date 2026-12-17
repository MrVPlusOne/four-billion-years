import { tr } from "../i18n";
import { animate, button, C, easeInOut, label, mix, readout, reducedMotion, row, segmented, stepText } from "./lib";
import { proteinSurface, sphere } from "./protein-surface";
import { molecularFigure } from "./molecular-drawing-kit";

const words: Record<string, [string, string, string]> = {
  AUG: ["甲硫氨酸", "methionine", "Met"], GCU: ["丙氨酸", "alanine", "Ala"],
  UAU: ["酪氨酸", "tyrosine", "Tyr"], GGA: ["甘氨酸", "glycine", "Gly"],
  UGC: ["半胱氨酸", "cysteine", "Cys"], UUA: ["亮氨酸", "leucine", "Leu"],
  UGG: ["色氨酸", "tryptophan", "Trp"], AUA: ["异亮氨酸", "isoleucine", "Ile"],
};
const original = "AUGGCUUAUGGAUAA";
const complement: Record<string, string> = { A: "U", U: "A", C: "G", G: "C" };
type Figure = ReturnType<typeof molecularFigure>;
const left = 137, right = 203, pitch = (right - left) / 3;
const tipY = 119;
const stripY = 214;

type Action = "deliver" | "pair" | "join" | "advance" | "release";
type Step = { action: Action; index: number; title: string; detail: string };

function reading(seq: string) {
  const codons = seq.match(/.../g)!;
  const steps: Step[] = [];
  for (const [index, codon] of codons.entries()) {
    if (codon === "UAA") {
      steps.push({ index, action: "release",
        title: tr("读到 UAA，释放蛋白质链", "The ribosome releases the chain"),
        detail: tr("UAA 是终止密码子。核糖体松开蛋白质链。", "UAA is a stop codon. The ribosome releases the protein chain.") });
      break;
    }
    const [zh, en, short] = words[codon];
    const match = [...codon].map(c => complement[c]).join("");
    steps.push({ index, action: "deliver",
      title: tr(`搬运工带来${zh}（${short}）`, `A carrier brings ${en} (${short})`),
      detail: index === 0
        ? tr("转运 RNA 就是搬运工。上端的绿色椭圆是氨基酸，下端有三个字母。", "Transfer RNA carries an amino acid (the green oval) at one end and has three letters at the other.")
        : tr(`右边的搬运工带来了新的氨基酸，左边的还挂着${index === 1 ? "甲硫氨酸" : "蛋白质链"}。`,
             `The new carrier arrives on the right. The left one still holds ${index === 1 ? "methionine" : "the protein chain"}.`) });
    steps.push({ index, action: "pair",
      title: tr(`${match} 和密码子 ${codon} 配对`, `${match} pairs with the codon ${codon}`),
      detail: index === 0
        ? tr("AUG 是起点。沿着竖线看，A 和 U 配对，G 和 C 配对。", "AUG marks the start. The lines link A with U and G with C.")
        : tr("右边的三个字母也对上了。现在，两个搬运工并排停在核糖体里。", "All three letters pair up. The two carriers now sit side by side.") });
    // The first carrier starts on the left. Only subsequent deliveries add a bond.
    if (!index) continue;
    steps.push({ index, action: "join",
      title: tr(index === 1 ? "两个氨基酸连成一条短链" : "蛋白质链又长了一节",
                index === 1 ? "Two amino acids form a short chain" : "The chain gains an amino acid"),
      detail: tr("橙圈标出新形成的肽键。整条链挂到了右边，左边空了。", "The orange ring marks the new peptide bond. The right carrier now holds the whole chain.") });
    steps.push({ index, action: "advance",
      title: tr("纸带左移三个字母", "The strip moves three letters left"),
      detail: index === codons.length - 1
        ? tr("只剩一个 A，凑不成密码子。这一段里没有读到终止信号。", "One A is left over. There’s no stop codon in this stretch.")
        : tr(`空搬运工离开，挂着链的搬运工移到左边，右边露出 ${codons[index + 1]}。`,
             `The empty carrier leaves. The one holding the chain slides left, making room at ${codons[index + 1]}.`) });
  }
  return { seq, codons, steps };
}

export function mount(el: HTMLElement, data: DOMStringMap) {
  if (data.view === "centre") return centre(el);
  const f = molecularFigure(el, 374, tr("转运 RNA 的三个字母和信使 RNA 上的密码子配对。核糖体把它带来的氨基酸接到蛋白质链上。", "A transfer RNA pairs its three letters with a codon on the messenger RNA. The ribosome joins its amino acid to the protein chain."));
  f.ctx.canvas.style.background = C.paper;
  const shell = ribosome(f);
  const still = reducedMotion();
  let tape = reading(original);
  let position = 0, progress = 1;
  const controls = row(f.host);
  const back = button(controls, tr("上一步", "Back"), () => show(position - 1));
  const next = button(controls, tr("下一步", "Next step"), () => {
    if (progress === 1) show(position + 1, true);
  }, "btn-primary");
  button(controls, tr("↺ 重来", "↺ Restart"), () => show(0));
  segmented(row(f.host), "", [
    { label: tr("原来的纸带", "Original strip"), value: false },
    { label: tr("第四格插入 U", "Insert U at position 4"), value: true },
  ], false, inserted => {
    // Compare the same moment on both strips, including their different endings.
    const atEnd = position === tape.steps.length - 1;
    tape = reading(inserted ? original.slice(0, 3) + "U" + original.slice(3) : original);
    show(atEnd ? tape.steps.length - 1 : Math.min(position, tape.steps.length - 1));
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  function show(i: number, forward = false) {
    position = i;
    progress = forward && !still ? 0 : 1;
    back.disabled = i === 0;
    next.disabled = i === tape.steps.length - 1;
    const { title, detail } = tape.steps[i];
    out.textContent = `${stepText(i + 1, tape.steps.length)} · ${detail}`;
    f.ctx.canvas.ariaDescription = `${title}. ${detail}`;
    f.redraw();
  }
  show(0);
  f.drawWith(() => {
    const step = tape.steps[position];
    label(f.ctx, step.title, 170, 17, { size: 15, weight: 600, align: "center" });
    f.ctx.translate(0, 26);
    const t = easeInOut(progress);
    const shift = step.action === "advance" ? t : 0;
    shell(Math.sin(Math.PI * shift));
    strip(f, tape, step, shift);
    translate(f, tape.codons, step, t);
  });
  animate(f.host, dt => {
    if (progress === 1) return;
    progress = Math.min(1, progress + dt / 0.8);
    f.redraw();
  });
}

// Draw each step from the same two binding sites. On the first delivery the
// carrier goes straight to the left site, so there is no handover or shift.
function translate(f: Figure, codons: string[], { index, action }: Step, t: number) {
  const release = action === "release";
  const shift = action === "advance" ? t : 0;
  const transfer = action === "join" ? t : action === "advance" ? 1 : 0;
  const leave = release ? t : shift;
  if (index) {
    f.ctx.globalAlpha = 1 - leave;
    carrier(f, left - (right - left) * shift - 22 * leave, -18 * leave, 10, codons[index - 1], !transfer && !leave, false);
    f.ctx.globalAlpha = 1;
  }

  const arrival = action === "deliver" ? t : 1;
  const pairing = action === "deliver" ? 0 : action === "pair" ? t : 1;
  const x = index ? right - (right - left) * shift + 76 * (1 - arrival) : left;
  const dy = -26 * (1 - pairing) - 16 * (1 - arrival);
  const offset = index ? 10 - 20 * (pairing - shift) : 10;
  if (!release) {
    f.ctx.globalAlpha = arrival;
    carrier(f, x, dy, offset, codons[index], true, action !== "advance");
    f.ctx.globalAlpha = 1;
  }

  // Keep the old chain intact as its last amino acid changes partners.
  const endX = release ? left + 10 - 18 * t : left + 10 + 13 * transfer - 41 * shift;
  const endY = tipY - (release ? 29 * t : 31 * transfer - 7 * shift);
  if (transfer) {
    if (shift) f.line([[endX, endY], [x + offset, tipY]], f.green, 4);
    else bond(f, endX, endY, x + offset, tipY);
  }
  if (index > 1) f.line([[endX, endY], [endX - 28 * (index - 1), endY - 24 * (index - 1)]], f.green, 4);
  for (let i = 0; i < index; i++) aminoAcid(f, endX - 28 * i, endY - 24 * i, words[codons[index - i - 1]][2]);
  if (!release) {
    f.ctx.globalAlpha = arrival;
    aminoAcid(f, x + offset, tipY + dy, words[codons[index]][2]);
    f.ctx.globalAlpha = 1;
  }
  if (t === 1) annotate(f, action, index);
}

function annotate(f: Figure, action: Action, index: number) {
  const { ctx } = f;
  function pointer(points: number[][], color: string) {
    f.line(points, C.paper, 3);
    f.line(points, color, 1.5);
  }
  if (action === "deliver") {
    const tip = (index ? right : left) + 10;
    pointer([[tip + 19, 93], [233, 83], [246, 83]], f.green);
    label(ctx, tr("氨基酸", "Amino acid"), 250, 83, { color: f.green, weight: 600 });
    pointer([[tip + 1, 112], [233, 126], [246, 126]], f.blue);
    label(ctx, tr("转运 RNA", "Transfer RNA"), 250, 126, { color: f.blue, weight: 600 });
  } else if (action === "pair") {
    const edge = (index ? right : left) + 29;
    pointer([[edge, 208], [246, 193], [255, 193]], f.blue);
    label(ctx, tr("配对", "Paired"), 259, 193, { color: f.blue, weight: 600 });
  } else if (action === "join") {
    pointer([[184, 99], [197, 83], [203, 83]], f.accent);
    label(ctx, tr("新肽键", "New peptide bond"), 207, 83, { color: f.accent, weight: 600 });
    pointer([[141, 134], [96, 120], [81, 120]], C.ink);
    label(ctx, tr("空了", "Empty"), 76, 120, { align: "right", weight: 600 });
  } else {
    const x = action === "release" ? 129 : left + 10;
    const y = action === "release" ? 90 : tipY;
    pointer([[x + 19, y], [208, 94], [224, 94]], f.green);
    label(ctx, tr("蛋白质链", "Protein chain"), 228, 94, { color: f.green, weight: 600 });
  }
}

// Show a cut through the chamber. The upper lobe rocks during translocation,
// leaving a channel for the new chain and a continuous slot for the message.
function ribosome(f: Figure) {
  const { ctx } = f;
  const large = proteinSurface(302, 165, [
    [39,130,33,32], [43,99,35,42], [57,64,38,34], [82,51,29,34],
    [102,41,32,28], [138,30,49,23], [167,33,35,25], [206,40,38,32],
    [235,55,29,30], [244,80,32,41], [263,106,30,35], [253,135,39,27],
    [39,145,20,16], [21,110,17,19], [40,79,24,24,39], [62,119,18,32,31],
    [80,76,15,22,24], [94,55,19,17,36], [147,47,24,15,33],
    [174,28,17,17,35], [199,56,30,15], [227,48,23,25,36],
    [215,84,19,24,30], [254,91,16,19,40], [239,122,20,28,34], [276,126,19,21],
  ]);
  const small = proteinSurface(276, 49, [
    [35,16,31,14], [68,23,46,20], [95,20,32,19], [147,22,62,23], [211,19,42,18],
    [242,14,29,13], [223,28,27,13], [73,18,22,14,24], [178,16,24,13,29], [44,28,21,10],
  ]);
  const chamber = ctx.createRadialGradient(166, 158, 12, 166, 160, 103);
  chamber.addColorStop(0, C.paper); chamber.addColorStop(0.66, C.water);
  chamber.addColorStop(1, mix(C.machine, C.water, 0.58));
  const inside = new Path2D("M69 214 Q52 94 105 87 Q158 48 222 87 Q282 96 269 214Z");
  return (shift: number) => {
    ctx.fillStyle = chamber; ctx.fill(inside);
    ctx.save();
    ctx.translate(170, 190); ctx.rotate(-0.039 * shift); ctx.translate(-170, -190);
    ctx.drawImage(large, 19, 6, 302, 212);
    ctx.restore();
    ctx.drawImage(small, 32 + shift * 4, 234, 276, 44);
    f.line([[246, 42], [265, 30], [316, 30]], C.inkSoft, 1.3);
    label(ctx, tr("核糖体", "Ribosome"), 316, 18, { align: "right" });
  };
}

function strip(f: Figure, { seq, codons }: ReturnType<typeof reading>, { index, action }: Step, shift: number) {
  const active = action === "advance" ? index + 1 : index;
  const centre = index ? right - (right - left) * shift : left;
  f.ctx.save();
  f.ctx.beginPath();
  f.ctx.roundRect(16, stripY, 308, 26, 5);
  f.ctx.clip();
  f.box(16, stripY, 308, 26, f.water);
  for (let i = 0; i < seq.length; i++) {
    const x = centre + (i - 3 * index - 1) * pitch;
    if (x < 6 || x > 334) continue;
    const on = Math.floor(i / 3) === active;
    f.box(x - 10, stripY + 1, 20, 24, on ? f.blue : f.pale);
    f.text(seq[i], x, stripY + 13, 15, "center", on ? C.card : f.ink);
  }
  f.ctx.restore();
  const mid = centre + (active - index) * 3 * pitch;
  if (codons[active]) {
    f.line([[mid - 31, 241], [mid - 31, 245], [mid + 31, 245], [mid + 31, 241]], f.blue, 2);
    label(f.ctx, tr("密码子", "Codon"), mid, 257, { align: "center", color: f.blue, weight: 600 });
  } else {
    label(f.ctx, tr("只剩一个 A", "One A left"), mid - pitch, 257, { align: "center", color: f.blue, weight: 600 });
  }
  label(f.ctx, tr("信使 RNA", "Messenger RNA"), 13, 257, { color: f.blue });

  // Keep the start fixed when U is inserted. Each bracket links a triplet
  // to its meaning, independently of how far the ribosome has travelled.
  const guide = seq === original
    ? tr("整段信使 RNA 和每组字母的含义", "Messenger RNA and what each codon means")
    : tr("第四格多了一个 U，从这里开始重新分组", "An extra U changes the groups from here on");
  f.text(guide, 170, 286, 12);
  const start = 35;
  f.box(start + 54 * active - 8, 300, codons[active] ? 52 : 16, 22, f.blue);
  for (let i = 0; i < seq.length; i++) {
    const bx = start + i * 18;
    const on = Math.floor(i / 3) === active;
    f.text(seq[i], bx, 311, 14, "center", on ? C.card : f.ink);
    if (seq !== original && i === 3) f.line([[bx - 4, 295], [bx, 299], [bx + 4, 295]], f.accent, 2.5);
    if (i % 3 !== 2) continue;
    const word = codons[Math.floor(i / 3)];
    f.line([[bx - 43, 322], [bx - 43, 325], [bx + 7, 325], [bx + 7, 322]], on ? f.blue : C.machine, 1.5);
    label(f.ctx, word === "UAA" ? tr("终止", "Stop") : words[word][2], bx - 18, 336,
      { align: "center", size: 12, weight: 600, color: word === "UAA" ? C.ink : f.green });
  }
}

// Two paired stems meet at the elbow of the carrier. Keep the three
// anticodon positions directly over the three bases they recognise.
const elbow = new Path2D("M10 17 L-16 30 Q-23 34 -15 39 L-2 45 Q2 47 1 60");
const loop = new Path2D("M-10 27 C-20 11 -33 34 -18 35 M-10 42 C-19 49 -12 58 -3 53");
function stem(ctx: CanvasRenderingContext2D, path: Path2D) {
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = 11; ctx.strokeStyle = C.membrane; ctx.stroke(path);
  ctx.lineWidth = 6.2; ctx.strokeStyle = C.water; ctx.stroke(path);
  ctx.lineCap = "butt"; ctx.setLineDash([1.6, 3.1]);
  ctx.lineWidth = 5; ctx.strokeStyle = C.membrane; ctx.stroke(path); ctx.setLineDash([]);
}

function carrier(f: Figure, x: number, dy: number, offset: number, word: string, loaded: boolean, active: boolean) {
  const { ctx } = f;
  const y = tipY + dy;
  ctx.save(); ctx.translate(x, y);
  // Fold the elbow through the centre as the carrier changes binding sites.
  if (loaded) f.line([[offset, 0], [offset, 19]], f.blue, 3);
  const tilt = (10 - offset) / 43;
  ctx.transform(1, 0, tilt, 1, -60 * tilt, 0);
  ctx.lineWidth = 4; ctx.strokeStyle = f.blue; ctx.stroke(loop);
  stem(ctx, elbow);
  ctx.restore();
  f.box(x - 31, y + 58, 62, 26, C.water, 11);
  for (let j = 0; j < 3; j++) {
    const bx = x + (j - 1) * pitch;
    f.box(bx - 10, y + 60, 20, 23, active && !dy ? f.blue : C.water, 7);
    f.text(complement[word[j]], bx, y + 71, 14, "center", active && !dy ? C.card : f.blue);
    if (dy === 0) f.line([[bx, y + 84], [bx, stripY]], active ? f.blue : C.machine, active ? 2.5 : 1.5);
  }
}

const amino = sphere(C.ok);
const aminoLight = mix(C.ok, C.paper, 0.83);
function aminoAcid(f: Figure, x: number, y: number, name: string) {
  f.ctx.drawImage(amino, x - 18, y - 11.5, 36, 23);
  f.box(x - 14.5, y - 8, 29, 16, aminoLight, 8);
  label(f.ctx, name, x, y, { size: 12, align: "center", weight: 600, halo: false });
}

function bond(f: Figure, x: number, y: number, bx: number, by: number) {
  f.line([[x, y], [bx, by]], C.paper, 7);
  f.line([[x, y], [bx, by]], f.green, 4);
  f.ctx.beginPath();
  f.ctx.arc((x + bx) / 2, (y + by) / 2, 8, 0, 2 * Math.PI);
  f.ctx.strokeStyle = C.paper; f.ctx.lineWidth = 4; f.ctx.stroke();
  f.ctx.strokeStyle = f.accent; f.ctx.lineWidth = 2; f.ctx.stroke();
}

// Zoom in on the first handover before the carriers slide along the strip.
function centre(el: HTMLElement) {
  const f = molecularFigure(el, 246, tr("核糖体 RNA 围住两个搬运工的末端。成键后，两个氨基酸都挂在右边的搬运工上。", "Ribosomal RNA surrounds the two carrier tips. The new bond leaves both amino acids on the right carrier."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  let to = 1, from = 1, t = 1, joined = 1;
  segmented(row(f.host), "", [
    { label: tr("成键前", "Before the bond"), value: false },
    { label: tr("成键后", "After the bond"), value: true },
  ], true, after => {
    from = joined; to = after ? 1 : 0; t = still ? 1 : 0;
    f.redraw();
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  let reported: boolean | undefined;
  function describe(onRight: boolean) {
    if (reported === onRight) return;
    reported = onRight;
    out.textContent = onRight ? tr("橙圈里的新肽键连起两个氨基酸，左边的搬运工空了。", "The orange ring marks the new peptide bond between the amino acids. The left carrier is empty.")
      : tr("两个搬运工各带着一个氨基酸。", "Each carrier holds one amino acid.");
  }
  const rnaFold = proteinSurface(332, 133, [
    [28,62,23,33], [42,87,26,22], [62,44,32,33], [87,28,23,22],
    [121,38,30,22], [154,24,27,22], [189,42,25,28], [216,54,25,25],
    [244,42,32,27], [267,65,24,35], [298,84,22,29], [312,68,14,23],
  ]);
  const rna = new Path2D("M23 79 C22 119 59 119 62 92 S26 47 68 34 S105 75 129 62 S149 19 180 30 S181 74 219 79 S217 36 262 48 S268 106 292 118 Q321 131 317 92");
  f.drawWith(() => {
    joined = from + (to - from) * easeInOut(t);
    ctx.drawImage(rnaFold, 4, 9, 332, 133);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 17; ctx.stroke(rna);
    ctx.strokeStyle = C.water; ctx.lineWidth = 11; ctx.stroke(rna);
    ctx.lineCap = "butt"; ctx.setLineDash([1.8, 5]); ctx.strokeStyle = C.machine;
    ctx.lineWidth = 8; ctx.stroke(rna); ctx.setLineDash([]);
    f.line([[248, 22], [248, 37]], C.inkSoft, 1.5);
    label(ctx, tr("核糖体 RNA", "Ribosomal RNA"), 324, 16, { align: "right", size: 13 });
    const x = 112 + 41 * joined, y = 144 - 46 * joined;
    for (const side of [-1, 1]) {
      const cx = 170 + side * 58;
      ctx.save(); ctx.translate(cx + side * 13, 160); ctx.scale(-side * 1.3, 0.89);
      stem(ctx, elbow); ctx.restore();
      if (side > 0 || joined === 0) f.line([[cx, 145], [cx, 175]], f.blue, 4);
    }
    // Rewinding the close-up leaves both amino acids on the right until the
    // original attachment is restored. Keep both captions on that same frame.
    const onRight = joined > 0;
    if (onRight) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1.75, 1.75);
      bond(f, 0, 0, (228 - x) / 1.75, (144 - y) / 1.75);
      ctx.restore();
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 1.7); aminoAcid(f, 0, 0, "Met"); ctx.restore();
    ctx.save(); ctx.translate(228, 144); ctx.scale(1.7, 1.7); aminoAcid(f, 0, 0, "Ala"); ctx.restore();
    if (joined === 1) {
      f.line([[133, 128], [156, 128], [177, 124]], f.accent, 1.5);
      label(ctx, tr("新肽键", "New peptide bond"), 128, 128, { align: "right", color: f.accent, weight: 600 });
    }
    describe(onRight);
    f.text(onRight ? tr("空了", "Empty") : tr("挂着甲硫氨酸", "Holds Met"), 91, 230, 13);
    f.text(onRight ? tr("接住了整条链", "Holds both") : tr("挂着丙氨酸", "Holds Ala"), 248, 230, 13);
  });
  animate(f.host, dt => {
    if (t === 1) return;
    t = Math.min(1, t + dt / 0.55);
    f.redraw();
  });
}
