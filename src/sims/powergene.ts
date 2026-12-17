// Two ways to grow a cell's battery. A bacterium's battery sits in its outer
// skin, and every patch of it seems to need a full copy of the genome nearby,
// so a big bacterium drags along many whole genomes. A cell with
// mitochondria fills its inside with small batteries, each looked after by a
// ring of 37 genes, and keeps a single big genome in the nucleus.

import { FONT, NARROW, animate, css, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";
import { COL, blobPath, label, mito, ring, wrap } from "./cell-kit";

const D_MIN = 1;
const D_MAX = 40;
/** Membrane area (µm²) one genome copy can look after: one copy for a 1 µm bacterium. */
const PATCH = Math.PI;
const BACT_GENES = 4000;
const NUC_GENES = 20000;
const MITO_GENES = 37;
/** Copies of the small ring per mitochondrion. */
const MITO_COPIES = 5;
/** Share of the cell's volume taken by mitochondria, and the volume of one (µm³). */
const MITO_SHARE = 0.2;
const MITO_VOL = 0.5;
/** Folded inner-membrane area per mitochondrion (µm²). */
const MITO_AREA = 8;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 420, () => draw(), 1.25);
  const ctl = row(host);
  const initial = 0.5;
  let d = toD(initial);
  slider(ctl, {
    label: tr("细胞的直径", "Cell diameter"),
    min: 0,
    max: 1,
    step: 0.01,
    value: initial,
    fmt: (v) => `${fmtD(toD(v))} ${tr("微米", "µm")}`,
    onInput: (v) => {
      d = toD(v);
      draw();
    },
  });
  const out = readout(host);

  // Stable scatter for mitochondria inside the right-hand cell, avoiding the nucleus.
  // Spread evenly (no two closer than a minimum), then shuffled so any first few are spread too.
  const spots: { x: number; y: number; a: number }[] = [];
  for (let tries = 0; spots.length < 90 && tries < 20000; tries++) {
    const x = Math.random() * 2 - 1;
    const y = Math.random() * 2 - 1;
    if (Math.hypot(x, y) > 0.86 || Math.hypot(x + 0.2, y - 0.1) < 0.48) continue;
    if (spots.some((p) => Math.hypot(p.x - x, p.y - y) < 0.12)) continue;
    spots.push({ x, y, a: Math.random() * Math.PI });
  }
  spots.sort(() => Math.random() - 0.5);
  let clock = 0;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const V = (Math.PI * d ** 3) / 6;
    const area = Math.PI * d * d;
    const copies = Math.max(1, Math.round(area / PATCH));
    const nMito = Math.floor((MITO_SHARE * V) / MITO_VOL);
    const eukOK = nMito > 0;
    const eArea = nMito * MITO_AREA;
    const eGenes = NUC_GENES + nMito * MITO_COPIES * MITO_GENES;
    const bGenes = copies * BACT_GENES;
    const perB = area / bGenes;
    const perE = eArea / eGenes;

    // Panels: side by side, or stacked on a phone.
    const panels = narrow
      ? [{ x: 0, y: 0, w, h: h / 2 }, { x: 0, y: h / 2, w, h: h / 2 }]
      : [{ x: 0, y: 0, w: w / 2, h }, { x: w / 2, y: 0, w: w / 2, h }];
    const fs = narrow ? 11.5 : 13;
    const maxR = Math.min(panels[0].w * (narrow ? 0.24 : 0.36), panels[0].h * (narrow ? 0.36 : 0.3));
    const r = maxR * (0.14 + 0.86 * (Math.log(d) / Math.log(D_MAX)));

    const textX = (p: { x: number; w: number }) => (narrow ? p.x + p.w * 0.56 : p.x + 14);
    const writeLines = (p: { x: number; y: number; w: number; h: number }, title: string, lines: string[], colour: string) => {
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `600 ${fs + 1}px ${FONT}`;
      const tx = textX(p);
      const ty = narrow ? p.y + 14 : p.y + 10;
      const maxW = narrow ? p.w * 0.42 : p.w - 28;
      ctx.fillStyle = colour;
      const head = wrap(ctx, title, maxW);
      head.forEach((ln, i) => ctx.fillText(ln, tx, ty + i * (fs + 5)));
      ctx.font = `${fs}px ${FONT}`;
      ctx.fillStyle = css("--ink-soft");
      let y = ty + head.length * (fs + 5) + 6;
      for (const ln of lines)
        for (const part of wrap(ctx, ln, maxW)) {
          ctx.fillText(part, tx, y);
          y += fs + 5;
        }
    };

    // Left: battery in the skin, genomes lining it.
    const pb = panels[0];
    const bx = narrow ? pb.x + pb.w * 0.27 : pb.x + pb.w / 2;
    const by = narrow ? pb.y + pb.h / 2 : pb.y + pb.h * 0.6;
    blobPath(ctx, bx, by, r, 0.02, clock * 0.5);
    ctx.fillStyle = COL.bact;
    ctx.fill();
    ctx.strokeStyle = COL.battery;
    ctx.lineWidth = 5;
    ctx.stroke();
    const shown = Math.min(copies, Math.max(1, Math.floor((2 * Math.PI * (r - 9)) / 10)));
    for (let i = 0; i < shown; i++) {
      const a = (i / shown) * Math.PI * 2 - Math.PI / 2;
      const rr = shown === 1 ? 0 : r - 9;
      ring(ctx, bx + Math.cos(a) * rr, by + Math.sin(a) * rr, 3.6);
    }
    writeLines(pb, tr("细菌的做法：电池长在外皮上", "Bacterium style: battery in the skin"), [
      tr(`电池面积：${fmt(area)} 平方微米`, `Battery area: ${fmt(area)} µm²`),
      tr(`完整的基因组：${fmt(copies)} 份`, `Whole genomes: ${fmt(copies)}`),
      tr(`要复制的基因：${fmt(bGenes)} 个`, `Gene copies to keep: ${fmt(bGenes)}`),
    ], COL.battery);

    // Right: batteries inside, one genome in the nucleus.
    const pe = panels[1];
    const ex = narrow ? pe.x + pe.w * 0.27 : pe.x + pe.w / 2;
    const ey = narrow ? pe.y + pe.h / 2 : pe.y + pe.h * 0.6;
    if (eukOK) {
      blobPath(ctx, ex, ey, r, 0.025, clock * 0.6 + 1);
      ctx.fillStyle = COL.host;
      ctx.fill();
      ctx.strokeStyle = COL.hostEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      const nr = r * 0.32;
      ctx.beginPath();
      ctx.arc(ex - r * 0.2, ey + r * 0.1, nr, 0, Math.PI * 2);
      ctx.fillStyle = COL.nucleus;
      ctx.fill();
      ctx.strokeStyle = COL.nucleusEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      ring(ctx, ex - r * 0.2, ey + r * 0.1, Math.max(4, nr * 0.55), COL.ring);
      const ml = Math.max(9, Math.min(18, r * 0.16));
      const drawn = Math.min(nMito, spots.length);
      for (let i = 0; i < drawn; i++) {
        const sp = spots[i];
        mito(ctx, ex + sp.x * r, ey + sp.y * r, ml, ml * 0.5, sp.a, 0, ml > 11);
      }
    } else {
      ctx.font = `${fs}px ${FONT}`;
      ctx.fillStyle = css("--muted");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const msg = tr("模型中的线粒体\n还不足一个", "Model volume fits\nno whole mitochondrion").split("\n");
      msg.forEach((m, i) => ctx.fillText(m, ex, ey + (i - 0.5) * (fs + 6)));
    }
    writeLines(pe, tr("带线粒体的做法：电池装在里面", "With mitochondria: batteries inside"), eukOK
      ? [
          tr(`电池面积：${fmt(eArea)} 平方微米`, `Battery area: ${fmt(eArea)} µm²`),
          tr(`线粒体：${fmt(nMito)} 个，各带一个 37 基因的小环`, `Mitochondria: ${fmt(nMito)}, each with a 37-gene ring`),
          tr(`要复制的基因：${fmt(eGenes)} 个`, `Gene copies to keep: ${fmt(eGenes)}`),
        ]
      : [], COL.nucleusEdge);

    ctx.font = `${fs - 1}px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    if (!narrow) label(ctx, tr("示意图，不按比例", "Not to scale"), 10, h - 8, css("--muted"));

    const ratio = perE / perB;
    out.innerHTML = eukOK
      ? tr(
          `模型中，每个基因拷贝对应的电池膜面积：带线粒体的细胞是细菌的 <b>${ratio.toFixed(0)}</b> 倍`,
          `Model membrane area per gene copy: the cell with mitochondria has <b>${ratio.toFixed(0)}×</b> as much as the bacterium`,
        )
      : tr("拖动滑块，让两种细胞一起长大。", "Drag the slider to grow both cells.");
  }

  animate(host, (dt) => {
    clock += dt;
    draw();
  });
  draw();
}

function toD(v: number): number {
  return D_MIN * (D_MAX / D_MIN) ** v;
}

function fmtD(d: number): string {
  return d < 10 ? d.toFixed(1).replace(/\.0$/, "") : d.toFixed(0);
}

function fmt(n: number): string {
  if (n < 100) return n.toFixed(n < 10 ? 1 : 0).replace(/\.0$/, "");
  return Math.round(Number(n.toPrecision(3))).toLocaleString("en");
}
