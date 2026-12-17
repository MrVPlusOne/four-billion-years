// Spemann and Mangold's graft, as a schematic animation. A small piece of the
// blastopore lip of a pale newt embryo goes into the belly side of a darker
// one. As the host develops, a second body grows on its belly, built mostly
// from the host's own dark cells around a thin pale rod of grafted cells. As a
// control, a piece from the donor's belly does nothing special.

import { FONT, NARROW, animate, button, css, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

const DURATION = 13;
const HOST = "#b39675";
const HOST_EDGE = "#7a6246";
const HOST_DARK = "#8f7353";
const DONOR = "#f4ead2";
const DONOR_EDGE = "#c7b089";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 440, () => draw(), 1.05);
  const ctl = row(host);
  let lip = true;
  let T = 0;
  const play = playButton(ctl, false);
  segmented(ctl, "", [
    { label: tr("移植背唇", "graft the lip"), value: true },
    { label: tr("移植肚子上的一块", "graft a piece of belly"), value: false },
  ], lip, (v) => {
    lip = v;
    T = 0;
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => {
    T = 0;
    play.set(false);
    draw();
  });
  const out = readout(host);
  // Fixed speckles so the tissue looks like it is made of cells.
  const specks = Array.from({ length: 160 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.sqrt(Math.random()) }));

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const r = Math.min(w * (narrow ? 0.2 : 0.13), h * 0.2);
    const grow = smooth((T - 0.32) / 0.68);
    const move = smooth((T - 0.12) / 0.2);
    // Host: slides to the centre and lengthens into an embryo.
    const hx = w * (narrow ? 0.68 : 0.62) + (w * 0.5 - w * (narrow ? 0.68 : 0.62)) * smooth((T - 0.3) / 0.2);
    const hy = h * 0.52;
    const a = r * (1 + 0.75 * grow);
    const b = r * (1 - 0.12 * grow);
    // Donor: fades away once the piece has been cut.
    const dx = w * (narrow ? 0.24 : 0.28);
    const donorAlpha = 1 - smooth((T - 0.28) / 0.12);
    if (donorAlpha > 0) {
      ctx.globalAlpha = donorAlpha;
      ball(ctx, dx, hy, r, DONOR, DONOR_EDGE, "#e6d6b0");
      lipMark(ctx, dx, hy - r * 0.02, r, DONOR_EDGE);
      ctx.globalAlpha = 1;
    }
    // The host embryo.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(hx, hy, a, b, 0, 0, Math.PI * 2);
    ctx.fillStyle = HOST;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = HOST_DARK;
    for (const p of specks) ctx.fillRect(hx + Math.cos(p.a) * p.r * a - 1, hy + Math.sin(p.a) * p.r * b - 1, 2, 2);
    ctx.restore();
    ctx.strokeStyle = HOST_EDGE;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(hx, hy, a, b, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (grow < 0.2) lipMark(ctx, hx, hy, r, HOST_EDGE, 1 - grow / 0.2);
    // The host's own body along the top.
    axis(ctx, hx, hy, a, b, -1, grow, false);
    // The graft: travels to the belly, then either organises a second body or stays a patch.
    const from = lip ? { x: dx - r * 0.72, y: hy - r * 0.55 } : { x: dx + r * 0.1, y: hy + r * 0.9 };
    const to = { x: hx, y: hy + b * 0.92 };
    const second = lip ? smooth((T - 0.42) / 0.58) : 0;
    if (T > 0.05 && second < 0.3) {
      const k = move;
      const px = from.x + (to.x - from.x) * k;
      const py = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * r * 0.9;
      const pr = r * 0.16 * (1 - 0.3 * smooth((T - 0.35) / 0.2));
      ctx.fillStyle = DONOR;
      ctx.strokeStyle = DONOR_EDGE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(px, py, pr * (1 + (lip ? 0 : grow * 1.5)), pr * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (second > 0) axis(ctx, hx, hy, a, b, 1, second, true);
    // Labels.
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "center";
    if (T < 0.3) {
      ctx.globalAlpha = donorAlpha;
      ctx.fillText(tr("浅色的胚胎", "pale embryo"), dx, hy - r - 12);
      ctx.fillText(lip ? tr("↑ 背唇", "↑ the lip") : tr("↑ 肚子一侧", "↑ belly side"), lip ? dx - r * 0.55 : dx, lip ? hy + r * 0.1 : hy + r + 18);
      ctx.globalAlpha = 1;
      ctx.fillText(tr("深色的胚胎", "darker embryo"), hx, hy - r - 12);
      ctx.fillText(tr("这里是肚子一侧 ↓", "belly side here ↓"), hx, hy + r + 18);
    } else if (grow > 0.85) {
      ctx.textAlign = "left";
      ctx.fillText(tr("原来的身体", "the original body"), Math.max(6, hx - a), hy - b - 10);
      if (lip) {
        ctx.fillText(narrow ? tr("第二个身体", "a second body") : tr("第二个身体：大多是深色细胞", "a second body: mostly dark cells"), Math.max(6, hx - a), hy + b + 18);
        ctx.fillStyle = "#8a6d2a";
        ctx.textAlign = "right";
        ctx.fillText(tr("浅色：移植过去的细胞", "pale: the grafted cells"), w - 6, hy + b + 36 > h - 4 ? h - 6 : hy + b + 36);
      } else {
        ctx.fillText(tr("移植的一块只变成了一小片皮", "the graft just became a patch of skin"), Math.max(6, hx - a), hy + b + 18);
      }
    }
    const step = T < 0.12 ? 0 : T < 0.32 ? 1 : T < 0.6 ? 2 : 3;
    const lines = [
      tr("按播放开始", "Press Play to start"),
      lip
        ? tr("① 从浅色胚胎的背唇切下一小块，塞进深色胚胎的肚子一侧", "① Cut a small piece from the pale embryo's lip and push it into the darker embryo's belly side")
        : tr("① 对照：从浅色胚胎的肚子一侧切一块，同样塞过去", "① Control: cut a piece from the pale embryo's belly side and push it in the same way"),
      tr("② 深色的胚胎照常发育，背上长出自己的身体", "② The darker embryo develops as usual, growing its own body along its back"),
      lip
        ? tr("③ 肚子一侧也长出了一个身体：脊髓、肌肉块、头，几乎全是深色细胞", "③ A body grows on the belly side too: spinal cord, muscle blocks, a head, almost all dark cells")
        : tr("③ 什么特别的事也没有发生", "③ Nothing special happens"),
    ];
    out.innerHTML = lines[step];
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    T = Math.min(1, T + dt / DURATION);
    if (T >= 1) play.set(false);
    draw();
  });
  draw();
}

function smooth(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, edge: string, speck: string) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = speck;
  for (let k = 0; k < 40; k++) {
    const a = k * 2.4;
    const d = Math.sqrt((k + 0.5) / 40) * r * 0.92;
    ctx.fillRect(x + Math.cos(a) * d - 1, y + Math.sin(a) * d - 1, 2, 2);
  }
}

/** The blastopore lip: a curved groove where cells roll inwards. */
function lipMark(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - r * 0.95, y - r * 0.6, r * 0.55, -0.2, 1.3);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/**
 * One body axis along the top (side = -1) or bottom (side = 1) of the embryo:
 * a neural tube, a row of muscle blocks, a head bulge and a tail, appearing
 * from head to tail as `p` goes 0 → 1. The second axis has a pale rod (the
 * notochord) of grafted cells down its middle.
 */
function axis(ctx: CanvasRenderingContext2D, cx: number, cy: number, a: number, b: number, side: number, p: number, grafted: boolean) {
  if (p <= 0) return;
  const len = grafted ? 0.85 : 1;
  const yAt = (x: number, inset: number) => cy + side * b * Math.sqrt(Math.max(0, 1 - ((x - cx) / a) ** 2)) * inset;
  const x1 = cx + a * 0.72;
  const x0 = x1 - a * 1.45 * len * p;
  // Head bulge and tail.
  ctx.fillStyle = HOST;
  ctx.strokeStyle = HOST_EDGE;
  ctx.lineWidth = 1.5;
  const headR = b * 0.42 * Math.min(1, p * 1.6) * (grafted ? 0.85 : 1);
  ctx.beginPath();
  ctx.arc(cx + a * 0.8, yAt(cx + a * 0.8, 0.62), headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (p > 0.6) {
    const tp = (p - 0.6) / 0.4;
    const tx = cx - a * 0.85;
    const ty = yAt(tx, 0.7);
    ctx.beginPath();
    ctx.moveTo(tx + 4, ty - b * 0.12);
    ctx.quadraticCurveTo(tx - a * 0.25 * tp, ty + side * b * 0.1, tx - a * 0.42 * tp, ty + side * b * 0.25 * tp);
    ctx.quadraticCurveTo(tx - a * 0.2 * tp, ty + side * b * 0.18, tx + 4, ty + b * 0.12);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#1f1a14";
  if (headR > 4) {
    ctx.beginPath();
    ctx.arc(cx + a * 0.88, yAt(cx + a * 0.8, 0.62) + side * headR * 0.1, Math.max(1.5, headR * 0.16), 0, Math.PI * 2);
    ctx.fill();
  }
  // Muscle blocks.
  const n = Math.max(1, Math.floor(12 * len * p));
  const bw = (a * 1.35 * len) / 12;
  for (let k = 0; k < n; k++) {
    const x = x1 - (k + 0.5) * bw - bw;
    ctx.fillStyle = HOST_DARK;
    ctx.fillRect(x - bw * 0.4, yAt(x, 0.62) - (side < 0 ? 0 : b * 0.12), bw * 0.8, b * 0.12);
  }
  // Notochord (grafted cells) and neural tube.
  if (grafted) {
    ctx.strokeStyle = DONOR;
    ctx.lineWidth = Math.max(3, b * 0.08);
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 4) {
      const y = yAt(x, 0.76);
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = "#6d5539";
  ctx.lineWidth = Math.max(3, b * 0.09);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 4) {
    const y = yAt(x, 0.9);
    if (x === x0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}
