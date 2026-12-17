import { tr } from "../i18n";
import { animate, button, css, playButton, readout, row, segmented } from "./lib";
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
  let inserted = false, clock = 0, target = 0;
  const play = playButton(controls, false, (on) => {
    if (on && clock === 5) clock = 0;
    target = on ? 5 : clock;
  });
  button(controls, tr("读一组", "Read one"), () => {
    const next = target < 5 ? Math.floor(target) + 1 : Math.floor(clock) + 1;
    play.set(true);
    target = next > 5 ? 1 : next;
  });
  button(controls, tr("↺ 重来", "↺ Restart"), restart);
  segmented(row(f.host), "", [
    { label: tr("原来的纸带", "Original strip"), value: false },
    { label: tr("第四格插入 U", "Insert U at position 4"), value: true },
  ], false, (v) => { inserted = v; restart(); });
  function restart() {
    clock = 0;
    play.set(false);
    f.redraw();
  }
  const shell = css("--accent-soft");
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");
  f.drawWith(() => {
    const seq = inserted ? original.slice(0, 3) + "U" + original.slice(3) : original;
    const codons = seq.match(/.../g)!;
    // At rest keep the word just read in view, with its chain still attached.
    const step = Math.max(0, Math.ceil(clock) - 1), t = clock - step;
    const word = codons[step], stop = word === "UAA";
    const arrival = ease(t, 0, 0.24), transfer = ease(t, 0.38, 0.56);
    const shift = step && !stop ? ease(t, 0.69, 0.88) : 0;
    const exit = ease(t, 0.82, 1);
    const joined = step + (!stop && (step ? transfer > 0 : arrival === 1) ? 1 : 0);
    const made = codons.slice(0, joined).map(c => words[c]);
    const currentX = step ? right - 3 * pitch * shift : left;
    ribosome(f, shell);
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
      if (!stop && transfer > 0) bond(f, x, y, currentX + incomingTip, tipY, shift < 0.5);
      f.line([[x, y], [x - 23 * (step - 1), y - 22 * (step - 1)]], f.green, 4);
      for (let i = 0; i < step; i++) bead(f, x - 23 * i, y - 22 * i, words[codons[step - i - 1]][2]);
    }
    if (!stop) bead(f, currentX + dx + incomingTip, tipY + dy, words[word][2]);
    const label = stop ? tr("终止", "stop") : tr(words[word][0], words[word][1]);
    f.text(`${word} → ${label}`, 170, 267, 13);
    const action = stop && transfer ? tr("链松开了，空搬运工离开。", "The chain comes free. Its carrier leaves.")
      : stop ? tr("没有搬运工给 UAA 送货。", "No carrier brings a bead for UAA.")
      : clock === 5 ? tr("只剩一个 A，还没读到终止。", "One A left over. No stop signal yet.")
      : !step ? tr("第一颗珠子留在搬运工上。", "The first bead stays on its carrier.")
      : !transfer ? tr("左边挂着链，右边带来一颗新珠子。", "A chain on the left, a new bead on the right.")
      : !shift ? tr("接上了！整条链挂在右边。", "Joined! The right carrier now holds the chain.")
      : tr("纸带移过三格，空搬运工离开。", "The strip shifts three places. The empty carrier leaves.");
    f.text(action, 170, 320, 12);
    const result = tr("已接上：", "Joined so far: ") + (made.map((v) => tr(v[0], v[2])).join(" · ") || tr("还没有", "none yet"));
    if (out.textContent !== result) out.textContent = result;
    const description = `${word} → ${label}. ${action}`;
    if (f.ctx.canvas.ariaDescription !== description) f.ctx.canvas.ariaDescription = description;
  });
  animate(f.host, (dt) => {
    if (clock >= target) return;
    clock = Math.min(target, clock + dt / (clock < 1 ? 1.2 : 3));
    if (clock === target) play.set(false);
    f.redraw();
  });
}

function ease(t: number, start: number, end: number) {
  const p = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

function ribosome(f: Figure, shell: string) {
  const { ctx } = f;
  ctx.fillStyle = shell;
  ctx.fill(new Path2D("M52 192 Q28 170 53 136 C29 100 69 53 112 67 Q148 32 181 59 C218 30 273 69 261 102 Q315 123 291 178 Q284 196 259 191 Q174 178 52 192Z"));
  ctx.fillStyle = "#fdf5ea";
  ctx.fill(new Path2D("M84 189 Q77 143 111 131 Q118 84 158 90 Q214 66 226 128 Q261 138 256 190Z"));
  ctx.fillStyle = "#e2d8c3";
  ctx.fill(new Path2D("M49 220 Q142 210 293 220 Q287 249 242 249 Q197 261 165 248 C124 260 49 252 49 220Z"));
  f.line([[242, 64], [260, 30], [316, 30]], f.ink, 1);
  f.text(tr("大亚基", "Large subunit"), 321, 18, 12, "right");
  f.text(tr("小亚基", "Small subunit"), 170, 235);
  f.text(tr("信使 RNA", "mRNA"), 9, 235, 12, "left", f.blue);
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
  f.box(start + 54 * step - 8, 281, 52, 23, f.water);
  for (let i = 0; i < seq.length; i++) {
    const bx = start + i * 18;
    const color = inserted && i === 3 ? f.accent : Math.floor(i / 3) === step ? f.blue : f.ink;
    f.text(seq[i], bx, 292, 13, "center", color);
    if (inserted && i === 3) f.dot(bx, 280, 2.5, f.accent);
    if (i % 3 === 2) f.line([[bx - 43, 301], [bx - 43, 304], [bx + 7, 304], [bx + 7, 301]], color, 1.2);
  }
}

function carrier(f: Figure, x: number, dy: number, offset: number, word: string, loaded: boolean) {
  const y = tipY + dy;
  if (loaded) f.line([[x + offset, y], [x + offset, y + 21]], f.blue, 3);
  const arm = [[x + offset, y + 20], [x - 1.7 * offset, y + 35], [x, y + 48], [x, y + 64]];
  f.line(arm, f.blue, 9);
  f.line(arm, "#a7ceed", 3);
  f.box(x - 29, y + 60, 58, 24, f.blue, 9);
  for (let j = 0; j < 3; j++) f.text(complement[word[j]], x + (j - 1) * pitch, y + 72, 13, "center", "white");
}

function bead(f: Figure, x: number, y: number, label: string) {
  f.box(x - 16, y - 10, 32, 20, f.green, 10);
  f.text(label, x, y, 11.5, "center", "white");
}

function bond(f: Figure, x: number, y: number, bx: number, by: number, highlight: boolean) {
  f.line([[x, y], [bx, by]], highlight ? f.accent : f.green, 4);
  if (!highlight) return;
  f.ctx.strokeStyle = f.accent;
  f.ctx.lineWidth = 1.5;
  f.ctx.beginPath();
  f.ctx.arc((x + bx) / 2, (y + by) / 2, 8, 0, 2 * Math.PI);
  f.ctx.stroke();
}

// Freeze the first handover just before translocation, magnified around the bond.
function centre(el: HTMLElement) {
  const f = molecularFigure(el, 229, tr("左边的转运 RNA 已经空了。核糖体 RNA 围着新形成的肽键，两颗珠子都挂在右边。", "Ribosomal RNA surrounds the new peptide bond. Both beads now hang from the right transfer RNA. The left one is empty."));
  const purple = css("--act1"), shell = css("--accent-soft");
  f.drawWith(() => {
    const { ctx } = f;
    ctx.fillStyle = shell;
    ctx.fill(new Path2D("M0 0H340V161 Q232 209 233 128 Q219 60 179 63 Q133 46 94 95 Q67 135 0 145Z"));
    // Folded rRNA flanks the two carrier ends. This is a cutaway, not an atom map.
    const rna = new Path2D("M-5 35 C55 12 44 99 79 94 S36 17 101 24 S134 54 162 50 C201 45 179 91 217 88 S235 154 268 148 S240 49 275 56 S302 137 345 94");
    ctx.lineCap = "butt";
    ctx.strokeStyle = purple;
    ctx.lineWidth = 17;
    ctx.stroke(rna);
    ctx.strokeStyle = "#d9c9ed";
    ctx.lineWidth = 11;
    ctx.setLineDash([2, 5]);
    ctx.stroke(rna);
    ctx.setLineDash([]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(40, 55, 260, 144);
    ctx.clip();
    ctx.translate(170, 109);
    ctx.scale(2, 2);
    ctx.translate(-178, -92.5);
    carrier(f, left, 0, 10, "AUG", false);
    carrier(f, right, 0, -10, "GCU", true);
    bond(f, 163, 80, 193, 105, true);
    bead(f, 163, 80, "Met");
    bead(f, 193, 105, "Ala");
    ctx.restore();
    f.line([[255, 30], [272, 55]], purple, 1.4);
    f.text(tr("核糖体 RNA", "Ribosomal RNA"), 329, 20, 14, "right", purple);
    f.line([[78, 119], [121, 119], [154, 111]], f.accent, 1.5);
    f.text(tr("新肽键", "New bond"), 10, 119, 13, "left", f.accent);
    f.text(tr("空了", "Empty"), 85, 213, 13, "center", f.blue);
    f.text(tr("接住了整条链", "Holds the chain"), 238, 213, 13, "center", f.blue);
  });
}
