// Mergers inside mergers. A cyanobacterium inside an alga became a
// chloroplast with two membranes; when that whole alga was swallowed by
// another cell, the chloroplast ended up wrapped in four. In the malaria
// parasite such a chloroplast is still there, no longer green.

import { FONT, NARROW, animate, css, mix, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { COL, blobPath, capsulePath, ease, label, lerp, mito, wrap } from "./cell-kit";

const STEP_TEXT: [string, string][] = [
  ["一次合并：藻类细胞里住着一个蓝细菌的后代，就是叶绿体。它有两层膜，都是蓝细菌自己的。", "One merger: inside an alga lives a descendant of a cyanobacterium, the chloroplast. It has two membranes, both the cyanobacterium's own."],
  ["合并套合并：另一个细胞吞下了整个藻类，没有消化它。藻类的其余部分慢慢萎缩，只剩叶绿体，外面多裹了两层膜：藻类自己的，和吞它的细胞的。", "A merger inside a merger: another cell swallowed a whole alga and did not digest it. The rest of the alga slowly withered away, leaving the chloroplast wrapped in two more membranes: the alga's own, and the swallower's."],
  ["疟原虫：它的祖先也吞过藻类。那个叶绿体还在，叫顶质体，已经不会光合作用，可疟原虫离了它活不成。", "The malaria parasite: its ancestors swallowed an alga too. That chloroplast is still there, called the apicoplast. It no longer photosynthesizes, but the parasite cannot live without it."],
];
const GREY = "#9aa39c";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.58, 430, () => draw(), 1.1);
  const ctl = row(host);
  let target = 0;
  segmented(ctl, "", [
    { label: tr("一次合并", "One merger"), value: 0 },
    { label: tr("合并套合并", "Merger in a merger"), value: 1 },
    { label: tr("疟原虫", "Malaria parasite"), value: 2 },
  ], 0, (v) => (target = v));

  let p = 0;
  let clock = 0;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const step = Math.round(p);
    const fs = narrow ? 12 : 13.5;
    ctx.font = `${fs}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = css("--ink-soft");
    const lines = wrap(ctx, tr(...STEP_TEXT[step]), w - 24);
    lines.forEach((ln, i) => ctx.fillText(ln, 12, 10 + i * (fs + 5)));
    const top = 18 + lines.length * (fs + 5);

    const k1 = ease(Math.min(1, p));
    const k2 = ease(Math.max(0, p - 1));
    const U = Math.min(w * (narrow ? 0.42 : 0.3), (h - top) * 0.44);
    const cx = w / 2;
    const cy = top + (h - top) / 2;
    // The chloroplast sits right of centre; everything is built around it.
    const pl = { x: cx + U * 0.2, y: cy - U * 0.05, len: U * 0.72, wid: U * 0.36 };

    // The swallower (step 2 on), growing in round the alga; in step 3 a pear-shaped parasite.
    if (k1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = k1;
      const R = U * lerp(1.25, 1.15, k2);
      ctx.beginPath();
      const n = 60;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        // Squash into a teardrop for the parasite.
        const tear = 1 + k2 * 0.28 * Math.cos(a);
        const x = cx + Math.cos(a) * R * tear * (1 + 0.02 * Math.sin(3 * a + clock));
        const y = cy + Math.sin(a) * R * lerp(0.92, 0.7, k2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = "#f7f1e8";
      ctx.fill();
      ctx.strokeStyle = COL.hostEdge;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Its own nucleus and mitochondrion.
      const nx = cx - U * lerp(0.7, 0.62, k2);
      const ny = cy + U * 0.15;
      blobPath(ctx, nx, ny, U * 0.26, 0.03, clock * 0.5);
      ctx.fillStyle = COL.nucleus;
      ctx.fill();
      ctx.strokeStyle = COL.nucleusEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      mito(ctx, cx - U * 0.35, cy - U * 0.6 * lerp(1, 0.8, k2), U * 0.3, U * 0.15, 0.3, 0, false);
      ctx.restore();
    }

    // The alga: in step 1 a whole cell; then it shrinks round the chloroplast and becomes two extra membranes.
    const algaR = lerp(U * 0.95, 0, k1);
    const algaX = lerp(cx, pl.x, k1);
    const algaY = lerp(cy, pl.y, k1);
    // Extra membranes 3 and 4 hugging the chloroplast.
    for (const [i, col] of [[1, COL.chloro], [2, COL.hostEdge]] as const) {
      const extra = i * 5 + 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, k1 * 1.3 - 0.3);
      capsulePath(ctx, pl.x, pl.y, pl.len + extra * 2 + 6, pl.wid + extra * 2 + 6, -0.25);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }
    if (algaR > 4) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, 1.4 - k1);
      blobPath(ctx, algaX, algaY, Math.max(algaR, pl.len * 0.62), 0.03, clock * 0.7);
      ctx.fillStyle = k1 > 0 ? "rgba(233,246,236,0.75)" : "#e9f6ec";
      ctx.fill();
      ctx.strokeStyle = COL.chloro;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // The alga's own nucleus and mitochondrion, withering away.
      const fade = 1 - k1;
      ctx.globalAlpha *= fade;
      blobPath(ctx, algaX - U * 0.48, algaY + U * 0.3, U * 0.22 * (0.4 + 0.6 * fade), 0.03, clock * 0.6);
      ctx.fillStyle = COL.nucleus;
      ctx.fill();
      ctx.strokeStyle = COL.nucleusEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      mito(ctx, algaX - U * 0.3, algaY - U * 0.52, U * 0.26, U * 0.13, -0.4, 0, false);
      ctx.restore();
    }

    // The chloroplast: two membranes and stacks of light-catching discs, greying out in the parasite.
    const fill = k2 > 0 ? mix("#cfe6d3", "#e3e5e3", k2) : COL.chloroFill;
    const edge = k2 > 0 ? mix(COL.chloro, GREY, k2) : COL.chloro;
    capsulePath(ctx, pl.x, pl.y, pl.len, pl.wid, -0.25);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    capsulePath(ctx, pl.x, pl.y, pl.len - 8, pl.wid - 8, -0.25);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = 1 - k2;
    ctx.strokeStyle = COL.chloro;
    ctx.lineWidth = 2.2;
    // Stacks of discs across the long axis.
    const c = Math.cos(-0.25);
    const sn = Math.sin(-0.25);
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++) {
        const u = i * pl.len * 0.13 + j * 3;
        const v = pl.wid * 0.22;
        ctx.beginPath();
        ctx.moveTo(pl.x + u * c + v * sn, pl.y + u * sn - v * c);
        ctx.lineTo(pl.x + u * c - v * sn, pl.y + u * sn + v * c);
        ctx.stroke();
      }
    ctx.restore();

    // Membrane count.
    const fsL = narrow ? 11.5 : 13;
    ctx.font = `600 ${fsL}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const count = p < 0.6 ? 2 : 4;
    const name = step === 2 ? tr("顶质体", "apicoplast") : tr("叶绿体", "chloroplast");
    const lx = Math.min(w - 10 - ctx.measureText(`${name} · ${tr(`${count} 层膜`, `${count} membranes`)}`).width, pl.x + pl.len * 0.55);
    const ly = pl.y + pl.wid * 0.5 + U * 0.42;
    ctx.strokeStyle = css("--muted");
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pl.x + pl.len * 0.2, pl.y + pl.wid * 0.35);
    ctx.lineTo(lx - 4, ly);
    ctx.stroke();
    label(ctx, `${name} · ${tr(`${count} 层膜`, `${count} membranes`)}`, lx, ly, step === 2 ? css("--ink-soft") : COL.chloro);
    ctx.font = `${fsL}px ${FONT}`;
    ctx.textAlign = "center";
    if (step === 0) label(ctx, tr("藻类细胞", "an alga"), cx - U * 0.2, cy + U * 0.95 + 14, COL.chloro);
    else label(ctx, step === 1 ? tr("吞下藻类的细胞", "the swallower") : tr("疟原虫", "malaria parasite"), cx - U * 0.2, cy + U * (step === 2 ? 0.82 : 1.05) + 14, COL.hostEdge);
  }

  animate(host, (dt) => {
    clock += dt;
    const d = target - p;
    p = Math.abs(d) < 0.01 ? target : p + Math.sign(d) * Math.min(Math.abs(d), dt / 1.6);
    draw();
  });
  draw();
}
