// Jumping genes filling a genome. One active transposon copies itself and
// pastes the copy somewhere else; copies that land in a gene break it and are
// not kept (the bearer would not survive). Copies are often born broken, and
// the cell's defences silence more of them the more there are, so the burst
// burns out and leaves the genome full of dead copies.

import { C, animate, button, easeInOut, label, legend, playButton, readout, row, stage } from "./lib";
import { wash } from "./molecular-art";
import { tr } from "../i18n";

const TE_LEN = 3;
const START_LEN = 360;
const GENES = 8;
const GENE_LEN = 4;
/** Copies per second made by each active transposon. */
const COPY_RATE = 0.6;
/** Chance a new copy can still jump. */
const BORN_ACTIVE = 0.6;
/** Silencing rate per active copy: a base rate plus a part that grows with the load. */
const SILENCE_BASE = 0.05;
const SILENCE_LOAD = 3.5;
/** The first transposon is spared for this long, so each run gets going. */
const GRACE = 4;
const FLIGHT = 0.6;

type Kind = "dna" | "gene" | "te";
interface Seg {
  kind: Kind;
  len: number;
  active: boolean;
  /** Animation time it arrived, for a short highlight. */
  born: number;
}
interface Jump {
  from: number;
  /** Where it lands, as a fraction of the genome, resolved on arrival. */
  to: number;
  t: number;
  active: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.36, 280, draw, 0.96);
  const ctl = row(host);
  const play = playButton(ctl, false, (on) => {
    if (on && !jumps.length && !segs.some((g) => g.active)) reset();
  });
  let last = "";
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  let segs: Seg[] = [];
  let jumps: Jump[] = [];
  let clock = 0;
  let broken: { at: number; t: number }[] = [];
  let lost = 0;

  const reset = () => {
    segs = [];
    const gap = Math.floor((START_LEN - GENES * GENE_LEN - TE_LEN) / (GENES + 1));
    for (let g = 0; g < GENES; g++) {
      segs.push({ kind: "dna", len: gap, active: false, born: -9 });
      segs.push({ kind: "gene", len: GENE_LEN, active: false, born: -9 });
      if (g === 3) segs.push({ kind: "te", len: TE_LEN, active: true, born: -9 });
    }
    segs.push({ kind: "dna", len: START_LEN - GENES * (gap + GENE_LEN) - TE_LEN, active: false, born: -9 });
    jumps = [];
    broken = [];
    clock = 0;
    lost = 0;
    draw();
  };

  const total = () => segs.reduce((n, g) => n + g.len, 0);
  const teLen = () => segs.reduce((n, g) => n + (g.kind === "te" ? g.len : 0), 0);
  const startOf = (i: number) => segs.slice(0, i).reduce((n, g) => n + g.len, 0);

  /** Pastes a copy at unit `at`, unless that breaks a gene. */
  const land = (j: Jump) => {
    const at = Math.floor(j.to * total());
    let pos = 0;
    for (let i = 0; i < segs.length; i++) {
      const g = segs[i];
      if (at < pos + g.len) {
        if (g.kind === "gene") {
          broken.push({ at, t: 0 });
          lost++;
          return;
        }
        const k = at - pos;
        const copy: Seg = { kind: "te", len: TE_LEN, active: j.active, born: clock };
        const parts: Seg[] = k === 0 ? [copy, g] : [{ ...g, len: k }, copy, { ...g, len: g.len - k }];
        segs.splice(i, 1, ...parts);
        return;
      }
      pos += g.len;
    }
  };

  function step(dt: number) {
    clock += dt;
    const load = teLen() / total();
    const silence = SILENCE_BASE + SILENCE_LOAD * load * load;
    segs.forEach((g, i) => {
      if (!g.active) return;
      if (Math.random() < COPY_RATE * dt) jumps.push({ from: startOf(i) + 1, to: Math.random(), t: 0, active: Math.random() < BORN_ACTIVE });
      if (clock > GRACE && Math.random() < silence * dt) g.active = false;
    });
    for (const j of jumps) {
      j.t += dt / FLIGHT;
      if (j.t >= 1) land(j);
    }
    jumps = jumps.filter((j) => j.t < 1);
    for (const b of broken) b.t += dt;
    broken = broken.filter((b) => b.t < 1.2);
  }

  const key = [
    { color: C.membrane, label: tr("基因", "Gene"), shape: "square" as const },
    { color: C.selfish, label: tr("还能跳", "Active"), shape: "square" as const },
    { color: C.dead, label: tr("已失活", "Inactive"), shape: "square" as const },
  ];

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const n = total();
    const cols = w < 520 ? 30 : 60;
    const rows = Math.ceil(n / cols);
    const keyH = legend(ctx, key, 14, 18, w - 28);
    const cell = Math.min((w - 30) / cols, (h - keyH - 80) / rows);
    const top = keyH + 20 + (h - keyH - 68 - rows * cell) / 2;
    const x0 = (w - cell * cols) / 2;
    // Fold one continuous strip back and forth. The hairpin at each edge
    // connects neighbouring units even when an insertion adds another row.
    const at = (u: number): [number, number] => {
      const row = Math.floor(u / cols);
      const col = row % 2 ? cols - 1 - (u % cols) : u % cols;
      return [x0 + (col + 0.5) * cell, top + (row + 0.5) * cell];
    };
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    for (let j = 1; j < rows; j++) {
      const x = j % 2 ? x0 + cols * cell - 1 : x0 + 1;
      const bend = (j % 2 ? 1 : -1) * cell * 0.76;
      const y = top + j * cell;
      ctx.moveTo(x, y - cell / 2);
      ctx.bezierCurveTo(x + bend, y - cell / 2, x + bend, y + cell / 2, x, y + cell / 2);
    }
    ctx.stroke();
    let u = 0;
    for (const g of segs) {
      const fresh = clock - g.born < 0.8;
      ctx.fillStyle = g.kind === "gene" ? C.membrane : g.kind === "dna" ? C.line : g.active ? C.selfish : C.dead;
      for (let k = 0; k < g.len; k++, u++) {
        const [x, y] = at(u);
        ctx.fillRect(x - cell / 2 + 0.4, y - cell * 0.43, cell - 0.8, cell * 0.86);
        if (g.kind === "te" && !g.active) {
          ctx.fillStyle = wash(C.ink, 0.26);
          ctx.fillRect(x - 0.5, y - cell * 0.22, 1, cell * 0.44);
          ctx.fillStyle = C.dead;
        }
        if (g.kind === "gene") {
          ctx.fillStyle = wash(C.card, 0.4);
          ctx.fillRect(x - cell * 0.29, y - cell * 0.28, cell * 0.58, cell * 0.13);
          ctx.fillStyle = C.membrane;
        }
        if (g.active) {
          ctx.fillStyle = C.card;
          ctx.fillRect(x - 1, y - 1, 2, 2);
          ctx.fillStyle = C.selfish;
        }
        if (fresh) {
          ctx.strokeStyle = C.inkSoft;
          ctx.lineWidth = 2;
          ctx.strokeRect(x - cell / 2 + 1, y - cell / 2 + 1, cell - 2, cell - 2);
        }
      }
    }
    // Copies in flight.
    for (const j of jumps) {
      const [ax, ay] = at(Math.min(n - 1, j.from));
      const [bx, by] = at(Math.min(n - 1, Math.floor(j.to * n)));
      const lift = Math.min(54, Math.min(ay, by) - keyH - 12);
      const midY = Math.min(ay, by) - lift;
      const t = easeInOut(j.t);
      const x = Math.max(12 + cell * 1.5, Math.min(w - 12 - cell * 1.5, ax + (bx - ax) * t));
      const y = ay * (1 - t) ** 2 + 2 * midY * t * (1 - t) + by * t ** 2;
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo((ax + bx) / 2, midY, bx, by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = j.active ? C.selfish : C.dead;
      // Keep the three copied units distinct, both in flight and on landing.
      for (let k = -1; k <= 1; k++) ctx.fillRect(x + (k - 0.5) * cell, y - cell / 2, cell - 1, cell);
      ctx.strokeRect(x - cell * 1.5, y - cell / 2, cell * 3, cell);
    }
    // Copies that landed in a gene: a red cross where the gene would have broken.
    for (const b of broken) {
      const [x, y] = at(Math.min(n - 1, b.at));
      ctx.globalAlpha = 1 - b.t / 1.2;
      ctx.strokeStyle = C.selfish;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 7);
      ctx.lineTo(x + 7, y + 7);
      ctx.moveTo(x + 7, y - 7);
      ctx.lineTo(x - 7, y + 7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const share = teLen() / n;
    label(ctx, tr("转座子留下的序列", "DNA from transposons"), 14, h - 36, { weight: 600, halo: false });
    label(ctx, `${Math.round(share * 100)}%`, w - 14, h - 36, { align: "right", size: 15, weight: 600, halo: false });
    ctx.fillStyle = C.line;
    ctx.fillRect(14, h - 21, w - 28, 7);
    ctx.fillStyle = C.selfish;
    ctx.fillRect(14, h - 21, share * (w - 28), 7);
    const active = segs.filter((g) => g.active).length;
    const pct = Math.round((teLen() / n) * 100);
    const fizzled = active === 0 && jumps.length === 0 && pct < 10;
    const summary = fizzled
      ? tr("这一次，它还没来得及多跳几次就被关掉了。真实的转座子也常常这样。点“重来”再试一次。", "This time it was silenced before it could jump much. Real transposons often go the same way. Press Restart to try again.")
      : tr(
          `转座子留下的序列占 <b>${pct}%</b> · 还能跳的 <b>${active}</b> 个 · 插进基因、没能留下来的 <b>${lost}</b> 次`,
          `Left by transposons: <b>${pct}%</b> · still able to jump: <b>${active}</b> · landed in a gene and were not kept: <b>${lost}</b>`,
        );
    if (summary !== last) out.innerHTML = last = summary;
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    step(dt);
    if (!jumps.length && !broken.length && !segs.some((g) => g.active)) play.set(false);
    draw();
  });
  reset();
}
