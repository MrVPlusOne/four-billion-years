// How one young B cell builds its antibody gene: pick one piece from each of
// three libraries (V, D, J), cut out the DNA between them, join the pieces,
// and add or nibble a few letters at random at each joint. Only joins whose
// net change is a multiple of three keep the reading frame; the rest are
// thrown away. Every cell that succeeds ends up with a different antibody.

import { FONT, NARROW, animate, css, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const NV = 40;
const ND = 23;
const NJ = 6;
const LETTERS = "ATGC";
const LETTER_COLOR: Record<string, string> = { A: "#d0704a", T: "#5f8fc9", G: "#4f9a66", C: "#c9a23a" };

interface Build {
  v: number;
  d: number;
  j: number;
  /** Letters added at the V–D and D–J joints. */
  add: [string, string];
  /** Letters nibbled away at each joint. */
  cut: [number, number];
  ok: boolean;
}

const vColor = (i: number) => `hsl(${205 + (i % 8) * 4}, ${45 + (i % 5) * 6}%, ${38 + ((i * 7) % 26)}%)`;
const dColor = (i: number) => `hsl(${110 + (i % 6) * 9}, ${40 + (i % 4) * 8}%, ${36 + ((i * 5) % 24)}%)`;
const jColor = (i: number) => `hsl(${28 + i * 5}, 70%, ${45 + (i % 3) * 7}%)`;
const GREY = "#9aa0a8";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 400, () => draw(), 1.1);
  const ctl = row(host);
  const play = playButton(ctl, false);
  let speed = 1;
  segmented(ctl, tr("速度", "Speed"), [
    { label: tr("看清每一步", "step by step"), value: 1 },
    { label: tr("快进", "fast"), value: 6 },
  ], 1, (v) => (speed = v));
  const out = readout(host);

  let cur = newBuild();
  let phase = 0;
  let made = 0;
  let good = 0;
  const gallery: Build[] = [];

  function newBuild(): Build {
    const add: [string, string] = [randLetters(), randLetters()];
    const cut: [number, number] = [Math.floor(Math.random() * 5), Math.floor(Math.random() * 5)];
    const net = add[0].length + add[1].length - cut[0] - cut[1];
    return {
      v: Math.floor(Math.random() * NV),
      d: Math.floor(Math.random() * ND),
      j: Math.floor(Math.random() * NJ),
      add,
      cut,
      ok: ((net % 3) + 3) % 3 === 0,
    };
  }

  function finish() {
    made++;
    if (cur.ok) {
      good++;
      gallery.push(cur);
      if (gallery.length > 60) gallery.shift();
    }
    cur = newBuild();
    phase = 0;
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.font = `12px ${FONT}`;
    // ---- the libraries, as they sit in the DNA of every other cell ----
    const libY = 34;
    const libH = 20;
    const gap = narrow ? 8 : 14;
    const cW = narrow ? 30 : 46;
    const unit = (w - 20 - gap * 3 - cW) / (NV + ND + NJ);
    const vx = 10;
    const dx = vx + NV * unit + gap;
    const jx = dx + ND * unit + gap;
    const cx = jx + NJ * unit + gap;
    const pick = Math.min(1, phase / 0.6);
    const lit = (k: number) => pick > k / 3;
    for (let i = 0; i < NV; i++) block(ctx, vx + i * unit, libY, unit, libH, vColor(i), lit(0) && i === cur.v);
    for (let i = 0; i < ND; i++) block(ctx, dx + i * unit, libY, unit, libH, dColor(i), lit(1) && i === cur.d);
    for (let i = 0; i < NJ; i++) block(ctx, jx + i * unit, libY, unit, libH, jColor(i), lit(2) && i === cur.j);
    block(ctx, cx, libY, cW, libH, GREY, false);
    ctx.strokeStyle = css("--ink");
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(4, libY + libH / 2);
    ctx.lineTo(vx, libY + libH / 2);
    ctx.moveTo(dx - gap, libY + libH / 2);
    ctx.lineTo(dx, libY + libH / 2);
    ctx.moveTo(jx - gap, libY + libH / 2);
    ctx.lineTo(jx, libY + libH / 2);
    ctx.moveTo(cx - gap, libY + libH / 2);
    ctx.lineTo(cx, libY + libH / 2);
    ctx.stroke();
    ctx.fillStyle = css("--muted");
    ctx.textBaseline = "bottom";
    const labels: [string, number][] = [
      [`V ×${NV}`, vx + (NV * unit) / 2],
      [`D ×${ND}`, dx + (ND * unit) / 2],
      [`J ×${NJ}`, jx + (NJ * unit) / 2],
      [tr("底座", "constant"), cx + cW / 2],
    ];
    // A label that would run into its left neighbour goes under the strip instead.
    let lastRight = -Infinity;
    for (const [text, x] of labels) {
      const tw = ctx.measureText(text).width;
      const left = Math.min(w - tw - 2, Math.max(2, x - tw / 2));
      const below = left < lastRight + 4;
      ctx.textAlign = "left";
      ctx.fillText(text, left, below ? libY + libH + 15 : libY - 3);
      if (!below) lastRight = left + tw;
    }
    ctx.textBaseline = "alphabetic";

    // ---- this cell's gene: the three chosen pieces come down and join ----
    const geneY = narrow ? 112 : 128;
    const gH = 26;
    const pW = { v: narrow ? 74 : 110, d: narrow ? 26 : 34, j: narrow ? 34 : 44, c: narrow ? 48 : 70 };
    const sq = narrow ? 9 : 11;
    const drop = clamp((phase - 0.6) / 0.6);
    const join = clamp((phase - 1.2) / 0.6);
    const insert = clamp((phase - 1.6) / 0.5);
    const verdict = phase > 2.2;
    const a0 = cur.add[0].length;
    const a1 = cur.add[1].length;
    const loopW = (narrow ? 40 : 70) * (1 - join);
    const geneW = pW.v + pW.d + pW.j + pW.c + (a0 + a1) * sq * insert + loopW * 3;
    const gx0 = narrow ? (w - geneW) / 2 : Math.max(10, (w * 0.62 - geneW) / 2);
    const startY = libY;
    const gy = startY + (geneY - startY) * ease(drop);
    if (phase > 0.6) {
      let x = gx0;
      const seg = (W: number, color: string, from: number, fromW = unit) => {
        const k = ease(drop);
        block(ctx, from + (x - from) * k, gy, fromW + (W - fromW) * k, libH + (gH - libH) * k, color, false);
        x += W;
      };
      const gapPiece = (letters: string, nibble: number) => {
        if (loopW > 1) {
          // The DNA between the chosen pieces, looped out and cut away.
          ctx.strokeStyle = css("--muted");
          ctx.globalAlpha = 1 - join;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(x + loopW / 2, gy + gH / 2 - 16 * (1 - join), loopW / 2, 14 * (1 - join) + 2, 0, Math.PI, 0);
          ctx.stroke();
          ctx.globalAlpha = 1;
          x += loopW;
        }
        if (insert > 0) {
          for (let i = 0; i < letters.length; i++) {
            const k = clamp(insert * letters.length - i);
            if (k <= 0) continue;
            ctx.fillStyle = LETTER_COLOR[letters[i]];
            ctx.globalAlpha = k;
            ctx.fillRect(x + 1, gy + 3, sq - 2, gH - 6);
            ctx.globalAlpha = 1;
            if (!narrow) {
              ctx.fillStyle = "#fff";
              ctx.font = `bold 9px ${FONT}`;
              ctx.textAlign = "center";
              ctx.fillText(letters[i], x + sq / 2, gy + gH / 2 + 3);
            }
            x += sq * k;
          }
          if (nibble && insert > 0.5) {
            ctx.fillStyle = css("--accent");
            ctx.font = `10px ${FONT}`;
            ctx.textAlign = "center";
            ctx.fillText(`−${nibble}`, x - (letters.length * sq) / 2, gy + gH + 12);
          }
        }
      };
      seg(pW.v, vColor(cur.v), vx + cur.v * unit);
      gapPiece(cur.add[0], cur.cut[0]);
      seg(pW.d, dColor(cur.d), dx + cur.d * unit);
      gapPiece(cur.add[1], cur.cut[1]);
      seg(pW.j, jColor(cur.j), jx + cur.j * unit);
      if (loopW > 1) x += loopW;
      seg(pW.c, GREY, cx, cW);
      ctx.font = `12px ${FONT}`;
      ctx.fillStyle = css("--muted");
      ctx.textAlign = "left";
      ctx.fillText(tr("这个细胞拼出的基因", "this cell's gene"), gx0, geneY - 8);
      if (verdict) {
        const net = a0 + a1 - cur.cut[0] - cur.cut[1];
        ctx.font = `12px ${FONT}`;
        ctx.textAlign = "left";
        const msg = cur.ok
          ? tr(`添删合计 ${signed(net)} 个字母，是 3 的倍数：读得通`, `net ${signed(net)} letters, a multiple of 3: it reads`)
          : tr(`添删合计 ${signed(net)} 个字母：读框错位，作废`, `net ${signed(net)} letters: frame shifted, scrapped`);
        ctx.fillStyle = cur.ok ? css("--green") : css("--accent");
        ctx.fillText(msg, Math.max(6, Math.min(gx0, w - ctx.measureText(msg).width - 6)), geneY + gH + 28);
        if (!cur.ok) {
          ctx.strokeStyle = css("--accent");
          ctx.lineWidth = 4;
          ctx.beginPath();
          const mx = gx0 + geneW / 2;
          ctx.moveTo(mx - 16, gy - 4);
          ctx.lineTo(mx + 16, gy + gH + 4);
          ctx.moveTo(mx + 16, gy - 4);
          ctx.lineTo(mx - 16, gy + gH + 4);
          ctx.stroke();
        }
      }
    }
    // ---- the antibody this cell will wear ----
    const yx = narrow ? w / 2 : w * 0.82;
    const yy = narrow ? geneY + gH + 92 : geneY + 34;
    if (verdict && cur.ok) {
      const grow = clamp((phase - 2.2) / 0.5);
      antibody(ctx, yx, yy, (narrow ? 34 : 44) * ease(grow), cur);
      ctx.fillStyle = css("--muted");
      ctx.font = `12px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText(tr("它挂在表面的抗体", "the antibody it wears"), yx, yy + (narrow ? 34 : 44) * 0.9 + 16);
    }
    // ---- every cell that made it so far, each one different ----
    const galY = h - (narrow ? 70 : 64);
    ctx.fillStyle = css("--card");
    ctx.fillRect(0, galY - 18, w, h - galY + 18);
    ctx.fillStyle = css("--muted");
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillText(tr("已经拼好的 B 细胞，每个的抗体都不一样", "B cells made so far, each with a different antibody"), 8, galY - 4);
    const step = narrow ? 22 : 26;
    const perRow = Math.floor((w - 16) / step);
    const rows = 2;
    const shown = gallery.slice(-perRow * rows);
    shown.forEach((b, i) => {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      antibody(ctx, 8 + step / 2 + c * step, galY + 18 + r * 26, 10, b);
    });
    out.innerHTML = tr(
      `拼了 <b>${made}</b> 次：读得通 <b>${good}</b> 个${made ? `（${Math.round((100 * good) / made)}%）` : ""}，作废 <b>${made - good}</b> 个 · 光挑零件，重链就有 40 × 23 × 6 ≈ 5500 种，配上轻链约 180 万种；接口处的添删再乘上好几个数量级`,
      `<b>${made}</b> joins: <b>${good}</b> read${made ? ` (${Math.round((100 * good) / made)}%)` : ""}, <b>${made - good}</b> scrapped · choosing pieces alone gives 40 × 23 × 6 ≈ 5,500 heavy chains, about 1.8 million with a light chain; the sloppy joints multiply that by several orders of magnitude`,
    );
  }

  animate(host, (dt) => {
    if (play.isPlaying()) {
      phase += dt * speed;
      if (phase > 3.1) finish();
    }
    draw();
  });
  draw();
}

function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, glow: boolean): void {
  ctx.fillStyle = color;
  ctx.fillRect(x + 0.5, y, Math.max(1, w - 1), h);
  if (glow) {
    ctx.strokeStyle = "#f2c230";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 2, y - 3, w + 4, h + 6);
  }
}

/** A Y-shaped antibody whose arm tips carry the colours of its V, D and J pieces. */
function antibody(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, b: Build): void {
  if (size < 1) return;
  const arm = size * 0.75;
  ctx.lineCap = "round";
  ctx.strokeStyle = GREY;
  ctx.lineWidth = Math.max(2, size * 0.22);
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.lineTo(x, y);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const ex = x + side * arm * 0.75;
    const ey = y - arm * 0.75;
    const parts: [number, string][] = [
      [0, GREY],
      [0.35, vColor(b.v)],
      [0.7, dColor(b.d)],
      [0.82, jColor(b.j)],
    ];
    parts.forEach(([f, color], i) => {
      const t1 = i + 1 < parts.length ? parts[i + 1][0] : 1;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + (ex - x) * f, y + (ey - y) * f);
      ctx.lineTo(x + (ex - x) * t1, y + (ey - y) * t1);
      ctx.stroke();
    });
    // The tip: its notch comes from the letters added at the joints.
    const notch = b.add[0].length + 2 * b.add[1].length;
    ctx.fillStyle = LETTER_COLOR[b.add[1][0] ?? b.add[0][0] ?? "A"];
    ctx.beginPath();
    ctx.arc(ex, ey, Math.max(1.5, size * (0.1 + (notch % 4) * 0.03)), 0, Math.PI * 2);
    ctx.fill();
  }
}

function randLetters(): string {
  const n = Math.floor(Math.random() * 6);
  let s = "";
  for (let i = 0; i < n; i++) s += LETTERS[Math.floor(Math.random() * 4)];
  return s;
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : String(n);
}

function clamp(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
