import { tr } from "../i18n";
import { animate, button, C, easeInOut, label, mix, playButton, readout, reducedMotion, row, segmented, stepText } from "./lib";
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
    ribosome(f);
    strip(f, seq, step, currentX, inserted);
    if (step) {
      f.ctx.globalAlpha = 1 - exit;
      carrier(f, left - 3 * pitch * shift - 54 * exit, -30 * exit, 10, codons[step - 1], transfer === 0);
      f.ctx.globalAlpha = 1;
    }
    const dx = step ? 86 * (1 - arrival) : -54 * (1 - arrival);
    const dy = -36 * (1 - arrival);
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

const large = new Path2D("M52 192 Q28 170 53 136 C29 100 69 53 112 67 Q148 32 181 59 C218 30 273 69 261 102 Q315 123 291 178 Q284 196 259 191 Q174 178 52 192Z");
const cavity = new Path2D("M84 189 Q77 143 111 131 Q118 84 158 90 Q214 66 226 128 Q261 138 256 190Z");
const small = new Path2D("M49 220 Q142 210 293 220 Q287 249 242 249 Q197 261 165 248 C124 260 49 252 49 220Z");
const lobe = mix(C.machine, C.paper, 0.65), base = mix(C.machine, C.paper, 0.48);
const beadFill = mix(C.ok, C.paper, 0.72);

function ribosome(f: Figure) {
  const { ctx } = f;
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = lobe;
  ctx.fill(large); ctx.stroke(large);
  ctx.fillStyle = C.paper;
  ctx.fill(cavity);
  ctx.fillStyle = base;
  ctx.fill(small); ctx.stroke(small);
  f.line([[242, 64], [260, 30], [316, 30]], f.ink, 1);
  f.text(tr("大亚基", "Large subunit"), 321, 18, 12, "right");
  f.text(tr("小亚基", "Small subunit"), 170, 235);
  label(ctx, tr("信使 RNA", "mRNA"), 13, 235, { color: f.blue });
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
    f.text(seq[i], bx, 205, 15, "center", active ? "white" : f.ink);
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

function carrier(f: Figure, x: number, dy: number, offset: number, word: string, loaded: boolean) {
  const y = tipY + dy;
  if (loaded) f.line([[x + offset, y], [x + offset, y + 21]], f.blue, 3);
  const arm = [[x + offset, y + 20], [x - 1.7 * offset, y + 35], [x, y + 48], [x, y + 64]];
  f.line(arm, f.blue, 9);
  f.line(arm, C.water, 2.5);
  f.box(x - 29, y + 60, 58, 24, f.blue, 9);
  for (let j = 0; j < 3; j++) f.text(complement[word[j]], x + (j - 1) * pitch, y + 72, 13, "center", "white");
}

function bead(f: Figure, x: number, y: number, label: string) {
  f.box(x - 17, y - 10.5, 34, 21, f.green, 10);
  f.box(x - 15, y - 8.5, 30, 17, beadFill, 9);
  f.text(label, x, y, 12, "center", C.ink);
}

function bond(f: Figure, x: number, y: number, bx: number, by: number) {
  f.line([[x, y], [bx, by]], f.accent, 4);
  f.ctx.strokeStyle = f.accent;
  f.ctx.lineWidth = 1.5;
  f.ctx.beginPath();
  f.ctx.arc((x + bx) / 2, (y + by) / 2, 8, 0, 2 * Math.PI);
  f.ctx.stroke();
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
    describe(); f.redraw();
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  function describe() {
    out.textContent = to ? tr("肽键连起两颗珠子，左边的搬运工空了。", "The peptide bond joins the beads. The left carrier is empty.")
      : tr("两颗珠子各自挂在一个搬运工上。", "Each bead is still attached to its own carrier.");
  }
  describe();
  const rna = new Path2D("M23 79 C22 119 59 119 62 92 S26 47 68 34 S105 75 129 62 S149 19 180 30 S181 74 219 79 S217 36 262 48 S268 106 292 118 Q321 131 317 92");
  f.drawWith(() => {
    joined = from + (to - from) * easeInOut(t);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = C.machine; ctx.lineWidth = 18; ctx.stroke(rna);
    ctx.strokeStyle = C.water; ctx.lineWidth = 11; ctx.stroke(rna);
    ctx.lineCap = "butt"; ctx.setLineDash([1.8, 5]); ctx.strokeStyle = C.machine;
    ctx.lineWidth = 8; ctx.stroke(rna); ctx.setLineDash([]);
    f.line([[248, 22], [248, 37]], C.inkSoft, 1.5);
    label(ctx, tr("核糖体 RNA", "Ribosomal RNA"), 324, 16, { align: "right", size: 13 });
    const x = 112 + 41 * joined, y = 144 - 46 * joined;
    for (const side of [-1, 1]) {
      const cx = 170 + side * 58;
      const arm = [[cx, 175], [cx + side * 30, 194], [cx + side * 12, 209]];
      f.line(arm, f.blue, 14); f.line(arm, C.water, 4);
      if (side > 0 || joined === 0) f.line([[cx, 145], [cx, 175]], f.blue, 4);
    }
    if (joined > 0) {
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
    f.text(to ? tr("空了", "Empty") : tr("挂着甲硫氨酸", "Holds Met"), 91, 230, 13);
    f.text(to ? tr("接住了整条链", "Holds both") : tr("挂着丙氨酸", "Holds Ala"), 248, 230, 13);
  });
  animate(f.host, dt => {
    if (t === 1) return;
    t = Math.min(1, t + dt / 0.55);
    f.redraw();
  });
}
