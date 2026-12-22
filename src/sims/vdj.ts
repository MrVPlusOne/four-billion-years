// How one young B cell builds its heavy-chain gene: pick one piece from each
// of three libraries (V, D, J), cut out the DNA between them, and nibble and
// add a few letters at random at each joint. The finished gene is read three
// letters at a time. Only when the net change is a multiple of three do the
// groups after the joints still line up; otherwise the reading slips and
// soon hits a stop. One join that slips, one that reads through, then a
// hundred at once to show how often each happens.

import { learningResult } from "./learning-result";
import { stepPlayer } from "./step-player";
import { C, FONT, NARROW, button, circle, easeInOut, guide, label, mix, readout, reducedMotion, row, stage, stepDots, stepText } from "./lib";
import { bloom, disc, grain, line, plate } from "./illustration";
import { tr } from "../i18n";

const NV = 40;
const ND = 23;
const NJ = 6;
const COUNTS = [NV, ND, NJ, 1];
/** Letters in V, D, J and the base (schematic). V, J and the base are laid out in threes. */
const LEN = [9, 6, 6, 9];
const GROUPED = [true, false, true, true];
const LETTERS = "ATGC";
const BATCH = 100;
const STEPS = 5;
/** Steps per second while playing; the later steps have more to watch. */
const RATE = [0.5, 0.4, 0.33, 0.2, 0.4];
/** Every step's motion has finished by this fraction of the step. */
const SETTLE = 0.85;
const COLOURS = [C.membrane, C.ok, C.energy, C.machine];
const INKS = COLOURS.map((c, i) => i === 2 ? c : mix(c, C.ink, 0.28));

interface Build {
  /** Chosen V, D and J, counted from 0. */
  pick: [number, number, number];
  /** Letters added at the V–D and D–J joints. */
  add: [string, string];
  /** Letters nibbled off the end of V and of D before each joint closes. */
  cut: [number, number];
  net: number;
  ok: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const report = learningResult(host);
  const s = stage(host, 0.5, 430, () => draw(), 0.9);
  const ctl = row(host);
  const still = reducedMotion();
  const play = stepPlayer(ctl, false, (on) => {
    if (!on) return;
    if (phase >= STEPS - 1 + SETTLE) { restart(); phase = 0; }
    else if (phase === Math.floor(phase) + SETTLE) phase = Math.floor(phase) + 1;
    stopAt = phase;
    draw();
  });
  const next = button(ctl, "", () => {
    play.set(false);
    // A step plays its own motion once, then rests on the settled pose.
    const page = Math.floor(phase);
    if (page === STEPS - 1) batch = sample();
    phase = Math.min(page + 1, STEPS - 1);
    stopAt = phase + SETTLE;
    draw();
  });
  button(ctl, tr("从头看", "Start over"), () => {
    play.set(false);
    restart();
    draw();
  });
  const out = readout(host);

  let first = example(false);
  let second = example(true);
  let batch = sample();
  let phase = SETTLE;
  let stopAt = SETTLE;
  let last = "";
  let nextLabel = "";

  function restart() {
    first = example(false);
    second = example(true);
    batch = sample();
    phase = stopAt = SETTLE;
  }

  const pieces = INKS.map((ink, i) => plate(60, 30, c => {
    c.fillStyle = ink;
    c.fillRect(0, 0, 60, 30);
    bloom(c, 13, 5, 24, 11, COLOURS[i], 0.63, 3);
    bloom(c, 46, 23, 24, 12, C.ink, 0.25, 12);
    const area = new Path2D();
    area.rect(0, 0, 60, 30);
    grain(c, area, 0.46);
  }));
  const added = mix(C.water, C.machine, 0.35);
  const beads = [...COLOURS, added, C.dead].map(c => disc(c));
  const names = ["V", "D", "J", tr("底座", "Base")];
  const titles = [
    tr("各选一段", "Pick one of each"),
    tr("剪掉中间，接起来", "Cut out the loops and join"),
    tr("三个一组读下去", "Read in threes"),
    tr("再拼一个", "Another one"),
    tr("一次拼一百个", "A hundred at once"),
  ];

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const page = Math.min(STEPS - 1, Math.floor(phase));
    const t = still && !el.dataset.lectureStep ? 1 : phase - page;
    label(ctx, phase === 0 ? tr("重链的零件", "Heavy-chain segments") : titles[page], 13, 20, { weight: 600, size: 14 });
    stepDots(ctx, page + 1, STEPS, w - 44, 20);
    const detail = page === STEPS - 1 ? drawBatch(ctx, w, h, t) : drawGene(ctx, w, h, page, t);
    report(page === STEPS - 1 ? detail : titles[page]);
    const nl = page === STEPS - 1 ? tr("再拼一百个", "Another hundred") : tr("下一步", "Next step");
    if (nl !== nextLabel) next.textContent = nextLabel = nl;
    const text = `${stepText(page + 1, STEPS)} · ${titles[page]} · ${detail}`;
    if (text !== last) out.textContent = last = text;
  }

  function drawGene(ctx: CanvasRenderingContext2D, w: number, h: number, page: number, t: number): string {
    const b = page === 3 ? second : first;
    const E = (a: number, d: number) => easeInOut((t - a) / d);
    const [drop, join, nib, ins, read] =
      page === 0 ? [E(0, 0.6), 0, 0, 0, 0]
      : page === 1 ? [1, E(0, 0.4), E(0.35, 0.2), E(0.5, 0.3), 0]
      : page === 2 ? [1, 1, 1, 1, Math.min(1, t / 0.75)]
      : [E(0, 0.15), E(0.15, 0.15), E(0.28, 0.1), E(0.35, 0.12), Math.max(0, Math.min(1, (t - 0.5) / 0.3))];
    const rowY = 68;
    // Centre the gene, its reading and the two text lines below the library strip.
    const geneY = Math.round(rowY + Math.max(60, (h - rowY - 95) * 0.6));
    const u = Math.min(20, (w - 28) / 40);
    const gap = 9;
    const span = w - 28 - gap * 3;
    const widths = [span * 0.425, span * 0.275, span * 0.14, span * 0.16];
    const selected = [...b.pick, 0];
    const choosing = page !== 0 || t > 0;

    // The upper strand is the germline map: every V, D and J the cell could use.
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const dy of [-2, 2]) {
      ctx.moveTo(12, rowY + dy);
      ctx.lineTo(w - 12, rowY + dy);
    }
    for (let tx = 14; tx < w - 12; tx += 4) {
      ctx.moveTo(tx, rowY - 2);
      ctx.lineTo(tx, rowY + 2);
    }
    ctx.stroke();
    const sources: number[] = [];
    let from = 14;
    for (let i = 0; i < 4; i++) {
      const pitch = widths[i] / COUNTS[i];
      sources.push(from + pitch * (selected[i] + 0.5));
      label(ctx, i < 3 ? `${names[i]} ×${COUNTS[i]}` : names[i], from + widths[i] / 2, 44, { align: "center", size: 11, weight: 600 });
      ctx.fillStyle = COLOURS[i];
      for (let j = 0; j < COUNTS[i]; j++) {
        ctx.globalAlpha = choosing && j === selected[i] && drop < 1 ? 1 : 0.43;
        ctx.fillRect(from + j * pitch, rowY - 9, pitch - 0.85, 18);
      }
      ctx.globalAlpha = 1;
      if (choosing && i < 3 && (drop < 1 || page === 0)) {
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sources[i] - pitch / 2 - 1, rowY - 12, pitch + 1, 24);
      }
      from += widths[i] + gap;
    }

    if (!choosing) return tr("先看三组零件和右边的底座。", "Find the three groups and the base on the right.");

    // Lay the gene out letter by letter: nibbled letters shrink away, the
    // loops close, then the added letters grow in at each joint.
    const loop = (1 - join) * 2.5 * u;
    const kept = LEN.map((n, i) => i < 2 ? n - b.cut[i] * nib : n);
    const geneW = u * (kept[0] + kept[1] + kept[2] + kept[3] + (b.add[0].length + b.add[1].length) * ins) + 2 * loop;
    let x = (w - geneW) / 2;
    const x0 = x;
    const y = rowY + (geneY - rowY) * drop;
    for (let i = 0; i < 4; i++) {
      const pw = kept[i] * u;
      const centre = sources[i] + (x + pw / 2 - sources[i]) * drop;
      const pitch = widths[i] / COUNTS[i];
      const width = pitch + (pw - pitch) * drop;
      if (page === 0 || drop < 1) {
        ctx.save();
        ctx.strokeStyle = C.machine;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(sources[i], rowY + 14);
        ctx.lineTo(centre, y - 15);
        ctx.stroke();
        ctx.restore();
      }
      piece(ctx, pieces[i], i, centre - width / 2, y, width, drop > 0.9 ? u : 0);
      if (drop > 0.85) label(ctx, i < 3 ? names[i] + (selected[i] + 1) : names[i], centre, y, { size: width < 32 ? 9 : 11, weight: 600, align: "center", color: i === 2 ? C.ink : C.card, halo: false });
      x += pw;
      if (i >= 2) continue;
      if (nib > 0 && nib < 1) {
        // The nibbled letters drop off the cut end.
        ctx.globalAlpha = 1 - nib;
        ctx.fillStyle = INKS[i];
        for (let k = 0; k < b.cut[i]; k++) ctx.fillRect(x + k * u + 1, y - 9 + nib * 22, u - 2, 18);
        ctx.globalAlpha = 1;
      }
      if (drop > 0.96 && ins < 1) {
        // The DNA between the pieces lifts clear as the ends close.
        const height = Math.min(3 * u, (geneY - rowY - 24) * 0.65);
        ctx.save();
        ctx.globalAlpha = (1 - ins) * (1 - 0.35 * join);
        ctx.translate(x + loop / 2, y - join * Math.min(32, height * 0.7));
        strand(ctx, loop, height, join);
        ctx.restore();
      }
      x += loop;
      for (const letter of b.add[i]) {
        if (!ins) break;
        ctx.fillStyle = added;
        ctx.fillRect(x, y - 9, u * ins - 1, 18);
        ctx.strokeStyle = C.machine;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y - 9, u * ins - 1, 18);
        if (ins > 0.95 && u >= 8) label(ctx, letter, x + u / 2, y, { size: Math.min(11, u - 1), align: "center", halo: false });
        x += u * ins;
      }
    }

    const nAdd = b.add[0].length + b.add[1].length;
    const nCut = b.cut[0] + b.cut[1];
    // The worked examples never cancel out exactly, so the net is never zero.
    const net = tr(`净${b.net > 0 ? "多" : "少"} ${Math.abs(b.net)} 个`, `net ${signed(b.net)}`);
    const edit = tr(`啃掉 ${nCut} 个，添上 ${nAdd} 个 · ${net}`, `${nCut} nibbled off, ${nAdd} added · ${net}`);
    if (read > 0) drawReading(ctx, b, x0, geneY, u, read);
    const textY = geneY + 72;
    if (page === 0) {
      const pick = `V${b.pick[0] + 1}  +  D${b.pick[1] + 1}  +  J${b.pick[2] + 1}`;
      label(ctx, pick, w / 2, textY, { align: "center", weight: 600 });
      return pick;
    }
    if (ins > 0.95) label(ctx, edit, w / 2, textY, { align: "center", weight: 600 });
    if (read < 1) return edit;
    const verdict = b.ok
      ? tr("是 3 的倍数：后面照样三个一组对齐", "A multiple of 3: the rest stays in step")
      : tr("不是 3 的倍数：后面全错开，读到“终止”就断了", "Not a multiple of 3: the rest slips out of step");
    fitted(ctx, verdict, w / 2, textY + 23, w - 24, b.ok ? C.ok : C.ink);
    return `${edit} · ${verdict}`;
  }

  /** One codon bracket and amino-acid bead per three letters, revealed left to right. */
  function drawReading(ctx: CanvasRenderingContext2D, b: Build, x0: number, geneY: number, u: number, read: number) {
    const owner: number[] = [];
    const push = (who: number, n: number) => { for (let k = 0; k < n; k++) owner.push(who); };
    push(0, LEN[0] - b.cut[0]);
    push(4, b.add[0].length);
    push(1, LEN[1] - b.cut[1]);
    push(4, b.add[1].length);
    push(2, LEN[2]);
    push(3, LEN[3]);
    const jStart = owner.indexOf(2);
    // Out of frame, the codon over the first J letter is already wrong; the
    // reading runs on a little, then meets a stop.
    const firstBad = b.ok ? Infinity : Math.floor(jStart / 3);
    const total = b.ok ? Math.floor(owner.length / 3) : firstBad + 3;
    const shown = Math.ceil(read * total);
    const by = geneY + 34;
    const r = Math.min(1.15 * u, 8);
    for (let k = 0; k < shown; k++) {
      const left = x0 + 3 * k * u;
      const mid = left + 1.5 * u;
      const bad = k >= firstBad;
      ctx.strokeStyle = bad ? C.inkSoft : C.machine;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(left + 1.5, geneY + 15);
      ctx.lineTo(left + 1.5, geneY + 19);
      ctx.lineTo(left + 3 * u - 1.5, geneY + 19);
      ctx.lineTo(left + 3 * u - 1.5, geneY + 15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(mid, geneY + 19);
      ctx.lineTo(mid, by - r);
      ctx.stroke();
      if (k === firstBad + 2) {
        ctx.fillStyle = C.ink;
        ctx.fillRect(mid - r, by - r, 2 * r, 2 * r);
        label(ctx, tr("终止", "Stop"), mid, by + r + 10, { align: "center", size: 11, weight: 600 });
        continue;
      }
      const img = bad ? beads[5] : beads[owner[3 * k + 1]];
      ctx.drawImage(img, mid - r, by - r, 2 * r, 2 * r);
    }
    if (b.ok && shown === total) antibody(ctx, Math.min(x0 + 3 * total * u + 16, s.w - 12), by - 2, 15, b);
  }

  function drawBatch(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): string {
    const cols = w < NARROW ? 10 : 20;
    const rows = BATCH / cols;
    const top = 40;
    const bottom = h - 42;
    const cell = Math.min((w - 24) / cols, (bottom - top) / rows);
    const gx = (w - cell * cols) / 2;
    const gy = top + (bottom - top - cell * rows) / 2;
    let shown = 0;
    let good = 0;
    batch.forEach((b, i) => {
      const k = easeInOut((t - (i / BATCH) * 0.5) / 0.12);
      if (k <= 0) return;
      shown++;
      if (b.ok) good++;
      const cx = gx + (i % cols + 0.5) * cell;
      const cy = gy + (Math.floor(i / cols) + 0.5) * cell;
      if (b.ok) antibody(ctx, cx, cy + cell * 0.04, cell * 0.5 * k, b);
      else broken(ctx, cx, cy, cell * k);
    });
    if (shown < BATCH) {
      const count = tr(`已拼 ${shown} 个`, `${shown} joined`);
      label(ctx, count, w / 2, h - 20, { align: "center", weight: 600 });
      return count;
    }
    // A key that doubles as the tally: each icon beside its count.
    const parts = [tr(`能读通 ${good} 个`, `${good} read through`), tr(`作废 ${BATCH - good} 个`, `${BATCH - good} scrapped`)];
    ctx.font = `600 13px ${FONT}`;
    const widths = parts.map(p => ctx.measureText(p).width + 26);
    let lx = (w - widths[0] - widths[1] - 22) / 2;
    const ly = h - 20;
    antibody(ctx, lx + 8, ly + 1, 15, batch.find(b => b.ok) ?? first);
    label(ctx, parts[0], lx + 22, ly, { size: 13, weight: 600 });
    lx += widths[0] + 22;
    broken(ctx, lx + 8, ly, 24);
    label(ctx, parts[1], lx + 22, ly, { size: 13, weight: 600 });
    return parts.join(" · ");
  }

  play.animate(host, (dt) => {
    const playing = play.isPlaying();
    if (!playing && phase >= stopAt) return;
    const page = Math.floor(phase);
    const end = page + SETTLE;
    if (phase < end) {
      phase = still ? end : Math.min(end, phase + dt * RATE[page]);
    } else if (playing && play.read(dt)) {
      phase = page + 1;
    } else return;
    // Play stops on the first hundred, so its tally stays up; another
    // hundred is one press away.
    if (phase >= STEPS - 1 + SETTLE) {
      phase = stopAt = STEPS - 1 + SETTLE;
      play.set(false);
    }
    draw();
  }, () => phase < stopAt);
  next.dataset.action = "advance";
  draw();
  // The two worked joins and the two batches consume one stream, in order.
  guide(el, (_, at, previous, random) => {
    if (previous < 0) {
      play.set(false);
      first = example(false, random);
      second = example(true, random);
      batch = sample(random);
    }
    if (previous < 5000 && at >= 5000) batch = sample(random);
    const page = Math.min(4, Math.floor(at / 1000));
    phase = stopAt = page + Math.min(SETTLE, (at % 1000) / 1000);
    draw();
  }, [1755]);
}

function newBuild(random: () => number): Build {
  const rand = (n: number) => Math.floor(random() * n);
  const randLetters = () => {
    let s = "";
    for (let i = rand(5); i > 0; i--) s += LETTERS[rand(4)];
    return s;
  };
  const add: [string, string] = [randLetters(), randLetters()];
  const cut: [number, number] = [rand(4), rand(4)];
  const net = add[0].length + add[1].length - cut[0] - cut[1];
  return { pick: [rand(NV), rand(ND), rand(NJ)], add, cut, net, ok: ((net % 3) + 3) % 3 === 0 };
}

/** A worked example with the wanted outcome, both kinds of edit and a net change that is not zero. */
function example(ok: boolean, random = Math.random): Build {
  for (;;) {
    const b = newBuild(random);
    if (b.ok === ok && b.net !== 0 && b.cut[0] + b.cut[1] > 0 && b.add[0].length + b.add[1].length > 1) return b;
  }
}

function sample(random = Math.random): Build[] {
  return Array.from({ length: BATCH }, () => newBuild(random));
}

/** A gene piece as a washed bar; with a letter width, ruled into letters and notched at its groups of three. */
function piece(ctx: CanvasRenderingContext2D, wash: HTMLCanvasElement, i: number, x: number, y: number, width: number, u: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 0.5, y - 13, Math.max(1, width - 1), 26, 3);
  ctx.clip();
  ctx.drawImage(wash, x, y - 13, width, 26);
  if (u) {
    ctx.strokeStyle = mix(INKS[i], C.ink, 0.4);
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    for (let k = 1; k * u < width - 0.5; k++) {
      ctx.moveTo(x + k * u, y + 7);
      ctx.lineTo(x + k * u, y + 13);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = C.inkSoft;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  ctx.restore();
  if (!u || !GROUPED[i]) return;
  // The groups the piece was laid out in, starting from its own first letter.
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let k = i === 0 ? 3 : 0; k * u < width + 0.5; k += 3) {
    ctx.moveTo(x + k * u, y + 7);
    ctx.lineTo(x + k * u, y + 17);
  }
  ctx.stroke();
}

/** A bent DNA ladder. When the gap closes, the arc becomes a closed loop. */
function strand(ctx: CanvasRenderingContext2D, gap: number, height: number, closed: number): void {
  const rx = gap / 2 + closed * height * 0.41;
  const ry = height / (1 + closed);
  ctx.save();
  ctx.translate(0, -closed * ry);
  ctx.scale(1, -1);
  const a = -Math.PI / 2 * closed;
  const b = Math.PI - a;
  ctx.strokeStyle = C.machine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const f = a + (b - a) * i / 20;
    ctx.moveTo((rx - 2) * Math.cos(f), (ry - 2) * Math.sin(f));
    ctx.lineTo((rx + 2) * Math.cos(f), (ry + 2) * Math.sin(f));
  }
  ctx.stroke();
  for (const d of [-2, 2]) {
    ctx.strokeStyle = d < 0 ? C.inkSoft : C.ink;
    ctx.lineWidth = d < 0 ? 1.15 : 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx + d, ry + d, 0, a, b);
    ctx.stroke();
  }
  ctx.restore();
}

/** Paired heavy chains at the hinge, flanked by shorter light chains. */
function antibody(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, b: Build): void {
  if (size < 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 19, size / 19);
  ctx.lineCap = "round";
  // Vary the spread and the tip silhouette with the chosen pieces and edits.
  const [v, d, j] = b.pick;
  const tip = 7 + (v + d + j + b.add[0].length + 2 * b.add[1].length) % 6;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(2, 15);
    ctx.lineTo(2, 1);
    ctx.lineTo(6, -5);
    ctx.moveTo(7, 0);
    ctx.lineTo(tip + 3, -8);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = C.machine;
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = C.membrane;
    ctx.beginPath();
    ctx.moveTo(6, -5);
    ctx.lineTo(tip, -11);
    ctx.stroke();
    ctx.fillStyle = C.ok;
    circle(ctx, tip - 1, -10, 1.9);
    ctx.fill();
    ctx.fillStyle = C.energy;
    circle(ctx, tip + 0.6, -12, 1.5 + (j % 3) * 0.42);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** A scrapped join: a short grey chain cut off by a stop. */
function broken(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  if (size < 1) return;
  const r = size * 0.09;
  ctx.fillStyle = C.dead;
  for (const dx of [-0.3, -0.12]) {
    circle(ctx, x + dx * size, y, r);
    ctx.fill();
  }
  ctx.fillStyle = C.inkSoft;
  ctx.fillRect(x + 0.06 * size - r, y - r, 2 * r, 2 * r);
  line(ctx, `M${x - 0.3 * size + r} ${y}H${x + 0.06 * size - r}`, C.dead, 1);
}

/** Centred bold text, shrunk until it fits the width. */
function fitted(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, color: string): void {
  let size = 13;
  ctx.font = `600 ${size}px ${FONT}`;
  while (size > 10 && ctx.measureText(text).width > maxW) ctx.font = `600 ${--size}px ${FONT}`;
  label(ctx, text, x, y, { align: "center", size, weight: 600, color });
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}
