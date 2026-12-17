import { tr } from "../i18n";
import { animate, button, C, easeInOut, label, mix, playButton, readout, reducedMotion, row, segmented, stepText } from "./lib";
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
const tipY = 105;

export function mount(el: HTMLElement, data: DOMStringMap) {
  if (data.view === "centre") return centre(el);
  const f = molecularFigure(el, 332, tr("两瓣核糖体夹着信使 RNA。左边的转运 RNA 把链交给右边的，空手离开。", "Messenger RNA runs between the two halves of a ribosome. The left transfer RNA hands the chain to the one on the right and leaves empty."));
  const controls = row(f.host);
  f.ctx.canvas.style.background = C.paper;
  let inserted = false, clock = 0, target = 0;
  let seq = original, codons = seq.match(/.../g)!;
  const still = reducedMotion();
  const play = playButton(controls, false, (on) => {
    if (on && clock === 5) clock = 0;
    target = on ? 5 : clock;
  });
  button(controls, tr("读一组", "Read one"), () => {
    const next = target < 5 ? Math.floor(target) + 1 : Math.floor(clock) + 1;
    play.set(true);
    target = next > 5 ? 1 : next;
    if (still) { clock = target; play.set(false); f.redraw(); }
  });
  button(controls, tr("↺ 重来", "↺ Restart"), restart);
  segmented(row(f.host), "", [
    { label: tr("原来的纸带", "Original strip"), value: false },
    { label: tr("第四格插入 U", "Insert U at position 4"), value: true },
  ], false, (v) => { inserted = v; restart(); });
  function restart() {
    clock = 0;
    seq = inserted ? original.slice(0, 3) + "U" + original.slice(3) : original;
    codons = seq.match(/.../g)!;
    play.set(false);
    f.redraw();
  }
  const shell = ribosome(f);
  let last = "";
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    // At rest keep the word just read in view, with its chain still attached.
    const step = Math.max(0, Math.ceil(clock) - 1), t = clock - step;
    const word = codons[step], stop = word === "UAA";
    const arrival = ease(t, 0, step ? 0.22 : 0.55), transfer = ease(t, 0.31, 0.49);
    const shift = step && !stop ? ease(t, 0.74, 0.91) : 0;
    const exit = ease(t, 0.82, 1);
    const joined = step + (!stop && (step ? transfer > 0 : arrival === 1) ? 1 : 0);
    const currentX = step ? right - 3 * pitch * shift : left;
    shell(Math.sin(Math.PI * shift), Math.sin(Math.PI * transfer));
    strip(f, seq, step, currentX, inserted);
    if (step) {
      f.ctx.globalAlpha = 1 - exit;
      carrier(f, left - 3 * pitch * shift - 54 * exit, -30 * exit, 10, codons[step - 1], transfer === 0);
      f.ctx.globalAlpha = 1;
    }
    const dx = step ? 86 * (1 - arrival) : -19 * (1 - arrival);
    const dy = (step ? -32 : -13) * (1 - arrival) - 8 * Math.sin(Math.PI * arrival);
    const incomingTip = step ? -10 + 20 * shift : 10;
    if (!stop) carrier(f, currentX + dx, dy, incomingTip, word, true);
    if (step) {
      // The old terminal bead swaps its carrier bond for a peptide bond.
      // Keep the entire upstream chain attached to that bead as the strip moves.
      const x = stop ? left + 10 - 28 * transfer : left + 10 + 16 * transfer - 39 * shift;
      const y = tipY - (stop ? 22 : 25) * transfer + 3 * shift;
      if (!stop && transfer > 0) bond(f, x, y, currentX + incomingTip, tipY);
      f.line([[x, y], [x - 23 * (step - 1), y - 22 * (step - 1)]], f.green, 4);
      for (let i = 0; i < step; i++) bead(f, x - 23 * i, y - 22 * i, words[codons[step - i - 1]][2]);
    }
    if (!stop) bead(f, currentX + dx + incomingTip, tipY + dy, words[word][2]);
    const name = stop ? tr("终止", "stop") : tr(words[word][0], words[word][1]);
    label(f.ctx, `${word} → ${name}`, 170, 267, { size: 14, weight: 600, align: "center" });
    const action = stop && transfer ? tr("链松开了，空搬运工离开。", "The chain comes free. Its carrier leaves.")
      : stop ? tr("没有搬运工给 UAA 送货。", "No carrier brings a bead for UAA.")
      : clock === 5 ? tr("只剩一个 A，还没读到终止。", "One A left over. No stop signal yet.")
      : !step && !arrival ? tr("搬运工带来第一颗珠子。", "A carrier brings the first bead.")
      : !step ? tr("第一颗珠子留在搬运工上。", "The first bead stays on its carrier.")
      : !transfer ? tr("左边挂着链，右边带来一颗新珠子。", "A chain on the left, a new bead on the right.")
      : !shift ? tr("接上了！整条链挂在右边。", "Joined! The right carrier now holds the chain.")
      : tr("纸带移过三格，空搬运工离开。", "The strip shifts. The empty carrier leaves.");
    f.text(action, 170, 318, 12);
    const key = `${inserted}/${step}/${joined}/${action}`;
    if (last === key) return;
    last = key;
    const made = codons.slice(0, joined).map(c => tr(words[c][0], words[c][2]));
    const chain = made.join(" · ");
    const status = !joined ? tr("从 AUG 开始读。", "Start at AUG.")
      : joined === 1 ? tr("第一颗是甲硫氨酸。", "Methionine comes first.")
      : stop && transfer ? tr(`链已释放：${chain}`, `Released: ${chain}`)
      : tr(`已接上：${chain}`, `Joined so far: ${chain}`);
    out.textContent = `${stepText(step + 1, 5)} · ${status}`;
    f.ctx.canvas.ariaDescription = `${word} → ${name}. ${action}`;
  });
  animate(f.host, (dt) => {
    if (clock >= target) return;
    clock = Math.min(target, clock + dt / (clock < 1 ? 1.2 : 3));
    if (clock === target) play.set(false);
    f.redraw();
  });
}

function ease(t: number, start: number, end: number) {
  return easeInOut((t - start) / (end - start));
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
  const inside = new Path2D("M69 192 Q52 94 105 87 Q158 48 222 87 Q282 96 269 192Z");
  return (shift: number, bind: number) => {
    ctx.fillStyle = chamber; ctx.fill(inside);
    ctx.save();
    ctx.translate(170, 190 + 3 * bind); ctx.rotate(-0.039 * shift); ctx.translate(-170, -190);
    ctx.drawImage(large, 19, 10, 302, 186);
    ctx.restore();
    ctx.drawImage(small, 32 + shift * 4, 212, 276, 44);
    f.line([[246, 42], [265, 30], [316, 30]], C.inkSoft, 1.3);
    f.text(tr("大亚基", "Large subunit"), 321, 18, 12, "right");
    label(ctx, tr("小亚基", "Small subunit"), 170, 235, { align: "center", weight: 600 });
    label(ctx, tr("信使 RNA", "mRNA"), 13, 235, { color: f.blue });
  };
}

function strip(f: Figure, seq: string, step: number, x: number, inserted: boolean) {
  // The moving fragment between the lobes and a fixed view of the whole message.
  f.ctx.save();
  f.ctx.beginPath();
  f.ctx.roundRect(16, 192, 308, 26, 5);
  f.ctx.clip();
  f.box(16, 192, 308, 26, f.water);
  for (let i = 0; i < seq.length; i++) {
    const bx = x + (i - 3 * step - 1) * pitch;
    const active = Math.floor(i / 3) === step;
    f.box(bx - 10, 193, 20, 24, active ? f.blue : f.pale);
    f.text(seq[i], bx, 205, 15, "center", active ? C.card : f.ink);
  }
  f.ctx.restore();
  const start = 170 - (seq.length - 1) * 9;
  f.box(start + 54 * step - 8, 281, 52, 22, f.blue);
  for (let i = 0; i < seq.length; i++) {
    const bx = start + i * 18;
    const active = Math.floor(i / 3) === step;
    const color = active ? C.card : inserted && i === 3 ? f.accent : f.ink;
    f.text(seq[i], bx, 292, 13, "center", color);
    if (inserted && i === 3) f.line([[bx - 4, 278], [bx + 4, 278]], f.accent, 3);
    if (i % 3 === 2) f.line([[bx - 43, 301], [bx - 43, 304], [bx + 7, 304], [bx + 7, 301]], active ? f.blue : C.machine, 1.2);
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

function carrier(f: Figure, x: number, dy: number, offset: number, word: string, loaded: boolean) {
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
    f.box(bx - 10, y + 60, 20, 23, f.blue, 7);
    f.text(complement[word[j]], bx, y + 71, 13, "center", C.card);
    if (dy === 0) f.line([[bx, y + 84], [bx, y + 87]], C.machine, 1.5);
  }
}

const amino = sphere(C.ok);
const aminoLight = mix(C.ok, C.paper, 0.83);
function bead(f: Figure, x: number, y: number, name: string) {
  f.ctx.drawImage(amino, x - 18, y - 11.5, 36, 23);
  f.box(x - 14.5, y - 8, 29, 16, aminoLight, 8);
  label(f.ctx, name, x, y, { size: 12, align: "center", weight: 600, halo: false });
}

function bond(f: Figure, x: number, y: number, bx: number, by: number) {
  f.line([[x, y], [bx, by]], C.paper, 7);
  f.line([[x, y], [bx, by]], f.accent, 4);
  f.ctx.beginPath();
  f.ctx.arc((x + bx) / 2, (y + by) / 2, 8, 0, 2 * Math.PI);
  f.ctx.strokeStyle = C.paper; f.ctx.lineWidth = 4; f.ctx.stroke();
  f.ctx.strokeStyle = f.accent; f.ctx.lineWidth = 2; f.ctx.stroke();
}

// Zoom in on the first handover before the carriers slide along the strip.
function centre(el: HTMLElement) {
  const f = molecularFigure(el, 246, tr("核糖体 RNA 围住两个搬运工的末端。成键后，两颗珠子都挂在右边。", "Ribosomal RNA surrounds the two carrier tips. The new bond leaves both beads on the right carrier."));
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
    out.textContent = onRight ? tr("肽键连起两颗珠子，左边的搬运工空了。", "The peptide bond joins the beads. The left carrier is empty.")
      : tr("两颗珠子各自挂在一个搬运工上。", "Each bead is still attached to its own carrier.");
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
    // Rewinding the close-up leaves both beads on the right until the
    // original attachment is restored. Keep both captions on that same frame.
    const onRight = joined > 0;
    if (onRight) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1.75, 1.75);
      bond(f, 0, 0, (228 - x) / 1.75, (144 - y) / 1.75);
      ctx.restore();
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 1.7); bead(f, 0, 0, "Met"); ctx.restore();
    ctx.save(); ctx.translate(228, 144); ctx.scale(1.7, 1.7); bead(f, 0, 0, "Ala"); ctx.restore();
    if (joined === 1) {
      f.line([[90, 128], [156, 128], [177, 124]], f.accent, 1.5);
      f.text(tr("新肽键", "New bond"), 15, 128, 13, "left", f.ink);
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
