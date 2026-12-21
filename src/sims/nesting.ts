// Mergers inside mergers. A cyanobacterium inside an alga became a
// chloroplast with two membranes; when that whole alga was swallowed by
// another cell, the chloroplast ended up wrapped in four. In the malaria
// parasite such a chloroplast is still there, no longer green.

import { animateStep } from "./step-player";
import { C, NARROW, easeInOut as ease, guide, label, mix, readout, reducedMotion, row, segmented, stage, stepDots, stepText } from "./lib";
import { bloom, grain, line, plate } from "./illustration";
import { tr } from "../i18n";
import { blobPath, capsulePath, lerp } from "./cell-kit";
import { hostSurface, mito, nucleus } from "./symbiosis-art";

// Keep the wash entirely inside the two original membranes. Only the
// chloroplast has stacks. The parasite keeps the same unpigmented interior.
const stroma = plate(160, 88, c => {
  c.fillStyle = C.water; c.fillRect(0, 0, 160, 88);
  bloom(c, 90, 68, 98, 34, C.machine, 0.22, 37);
  const area = new Path2D();
  area.rect(0, 0, 160, 88);
  grain(c, area, 0.32);
});
const grana = plate(160, 88, c => {
  bloom(c, 61, 61, 99, 51, C.ok, 0.3, 23);
  bloom(c, 120, 18, 62, 32, C.ok, 0.34, 46);
  const ink = mix(C.ok, C.ink, 0.36);
  line(c, "M21 40Q48 46 74 42T140 41", ink, 1.3);
  for (let i = 0; i < 5; i++) {
    const x = 31 + i * 24.5, y = 43 + 3 * Math.cos(3 * i);
    const h = i === 0 || i === 4 ? 14 : 19;
    for (const offset of [-5, 0, 5]) {
      const u = x + offset;
      const lamella = new Path2D();
      lamella.moveTo(u, y - h); lamella.quadraticCurveTo(u + 2, y, u, y + h);
      line(c, lamella, ink, 3.8);
      line(c, lamella, C.ok, 1.8);
    }
  }
});

const STEP_TEXT: [string, string][] = [
  ["蓝细菌变成叶绿体，保留了自己的两层膜。", "The cyanobacterium became a chloroplast, keeping both its membranes."],
  ["整个藻类被吞下，外面又裹上藻类和新宿主各一层膜。", "A second cell engulfed the alga. The alga and its new host each added a membrane."],
  ["疟原虫的顶质体不再光合作用，疟原虫却离不开它。", "The parasite still needs its apicoplast even though it no longer photosynthesises."],
];
export function mount(el: HTMLElement, data: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.58, 430, () => draw(), 1.17);
  const ctl = row(host, "controls experiment-controls");
  // The reveal compares the parasite with the nested alga from the first figure.
  const reveal = data.mode === "parasite";
  const first = reveal ? 1 : 0;
  let target = reveal ? 2 : 0;
  let p = target;
  const choices = [
    { label: tr("一次合并", "One merger"), value: 0 },
    { label: tr("合并套合并", "Nested"), value: 1 },
    { label: tr("疟原虫", "Parasite"), value: 2 },
  ];
  const mode = segmented(ctl, "", choices.slice(first, first + 2), target, v => {
    target = v;
    if (reducedMotion()) p = v;
    draw();
  });
  const out = readout(host);

  let shown = -1;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const clock = p;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const step = Math.round(p);
    if (!reveal) stepDots(ctx, step + 1, 2, w / 2, 18);
    if (shown !== step) {
      shown = step;
      out.textContent = (reveal ? "" : stepText(step + 1, 2) + " · ") + tr(...STEP_TEXT[step]);
    }
    const k1 = ease(Math.min(1, p));
    const k2 = ease(Math.max(0, p - 1));
    const U = Math.min((w - 38) * 0.355, (h - 130) / 2.4);
    const cx = w / 2 - k2 * U * 0.28;
    const cy = (h - 24) / 2;
    // The chloroplast sits right of centre; everything is built around it.
    const pl = { x: cx + U * (0.25 + k2 * 0.22), y: cy - U * 0.07, len: U * 0.81, wid: U * 0.43 };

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
      hostSurface(ctx, cx + k2 * U * 0.28, cy, R);
      // Its own nucleus and mitochondrion.
      const nx = cx - U * lerp(0.7, 0.46, k2);
      const ny = cy + U * 0.21;
      nucleus(ctx, nx, ny, U * 0.26);
      mito(ctx, cx - U * 0.35, cy - U * 0.6 * lerp(1, 0.8, k2), U * 0.3, U * 0.15, 0.3, 0, false);
      ctx.restore();
    }

    // The alga: in step 1 a whole cell; then it shrinks round the chloroplast and becomes two extra membranes.
    const algaR = lerp(U * 0.95, 0, k1);
    const algaX = lerp(cx, pl.x, k1);
    const algaY = lerp(cy, pl.y, k1);
    // Extra membranes 3 and 4 hugging the chloroplast.
    for (const [i, col] of [[1, C.ok], [2, C.membrane]] as const) {
      const extra = i * 6 - 2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, k1 * 1.3 - 0.3);
      capsulePath(ctx, pl.x, pl.y, pl.len + extra * 2 + 6, pl.wid + extra * 2 + 6, -0.25);
      ctx.strokeStyle = col;
      ctx.lineWidth = i === 1 ? 3.2 : 1.8;
      ctx.stroke();
      ctx.restore();
    }
    if (algaR > 4) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, 1.4 - k1);
      blobPath(ctx, algaX, algaY, Math.max(algaR, pl.len * 0.62), 0.03, clock * 0.7);
      hostSurface(ctx, algaX, algaY, Math.max(algaR, pl.len * 0.62), C.ok);
      // The alga's own nucleus and mitochondrion, withering away.
      const fade = 1 - k1;
      ctx.globalAlpha *= fade;
      nucleus(ctx, algaX - U * 0.48, algaY + U * 0.3, U * 0.22 * (0.4 + 0.6 * fade));
      mito(ctx, algaX - U * 0.3, algaY - U * 0.52, U * 0.26, U * 0.13, -0.4, 0, false);
      ctx.restore();
    }

    // The chloroplast: two membranes and stacks of light-catching discs, greying out in the parasite.
    // Reserve green for the membrane inherited from the whole alga.
    const edge = mix(C.inkSoft, C.machine, k2);
    ctx.save();
    ctx.translate(pl.x, pl.y); ctx.rotate(-0.25);
    capsulePath(ctx, 0, 0, pl.len, pl.wid, 0);
    ctx.save(); ctx.clip();
    ctx.drawImage(stroma, -pl.len / 2, -pl.wid / 2, pl.len, pl.wid);
    ctx.globalAlpha = 1 - k2;
    ctx.drawImage(grana, -pl.len / 2, -pl.wid / 2, pl.len, pl.wid);
    ctx.restore();
    ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
    capsulePath(ctx, 0, 0, pl.len - 8, pl.wid - 8, 0);
    ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();

    const count = step === 0 ? 2 : 4;
    const name = step === 2 ? tr("顶质体", "Apicoplast") : tr("叶绿体", "Chloroplast");
    const hostName = step === 0 ? tr("藻类", "Alga") : step === 1 ? tr("新宿主", "New host") : tr("疟原虫", "Malaria parasite");
    label(ctx, hostName, w / 2, 41, { align: "center", size: 14, weight: 600, halo: C.paper });
    const lineX = w / 2;
    const y = h - 49;
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pl.x, pl.y + pl.wid * 0.5 + k1 * 14); ctx.lineTo(lineX, y - 12); ctx.stroke();
    label(ctx, tr(`${name} · ${count} 层膜`, `${name} · ${count} membranes`), lineX, y, { align: "center", size: 14, weight: 600, halo: C.paper });
    const source = step === 0 ? tr("蓝细菌的内膜和外膜", "Inner and outer cyanobacterial membranes")
      : tr("从里向外 · 蓝细菌两层、藻膜（绿）、宿主膜", "Inside out · 2 bacterial, alga (green), host");
    label(ctx, source, lineX, h - 20, { align: "center", halo: false, size: narrow ? 12 : 13 });
  }

  guide(el, (part, tick, previous) => {
    if (previous < 0) mode.set(part);
    p = tick / 100;
    draw();
  });
  animateStep(ctl, () => p !== target, dt => {
    p += Math.sign(target - p) * Math.min(Math.abs(target - p), dt / (reveal ? .8 : 2.4));
    draw();
  });
  draw();
}
