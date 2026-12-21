// Two ways to grow a cell's battery. A bacterium's battery sits in its outer
// skin, and every patch of it seems to need a full copy of the genome nearby,
// so a big bacterium drags along many whole genomes. A cell with
// mitochondria fills its inside with small batteries, each looked after by a
// ring of 37 genes, and keeps a single big genome in the nucleus.

import { C, NARROW, PEN, guide, label, legend, readout, row, slider, stage } from "./lib";
import { plate } from "./illustration";
import { tr } from "../i18n";
import { blobPath, ring } from "./cell-kit";
import { hostSurface, mito, nucleus } from "./symbiosis-art";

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
  const s = stage(host, 0.6, 440, draw, 1.19);
  const loop = plate(12, 12, c => ring(c, 6, 6, 3.6, C.membrane));
  const ctl = row(host, "controls experiment-controls");
  const initial = 0.5;
  let d = toD(initial);
  const diameter = slider(ctl, {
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

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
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

    // Keep both models at the same scale, and every count in the same row.
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    const half = w / 2;
    const rMax = Math.min(half * 0.41, (h - 235) / 2);
    const r = rMax * (0.26 + 0.74 * Math.log(d) / Math.log(D_MAX));
    const y = (h - 151) / 2;
    const bx = half / 2, ex = bx + half;
    const title = { size: narrow ? 14 : 16, weight: 600, align: "center", halo: false } as const;
    label(ctx, tr("电池在外皮", "Battery in the skin"), bx, 20, title);
    label(ctx, tr("电池在内部", "Batteries inside"), ex, 20, title);
    blobPath(ctx, bx, y, r, 0.025);
    hostSurface(ctx, bx, y, r, C.proton);
    const shown = Math.min(copies, Math.max(1, Math.floor((2 * Math.PI * (r - 9)) / 11)));
    for (let i = 0; i < shown; i++) {
      const a = (i / shown) * Math.PI * 2 - Math.PI / 2;
      const rr = shown === 1 ? 0 : r - 9;
      ring(ctx, bx + Math.cos(a) * rr, y + Math.sin(a) * rr, 3.6, C.membrane);
    }
    if (eukOK) {
      blobPath(ctx, ex, y, r, 0.025, 1);
      hostSurface(ctx, ex, y, r);
      nucleus(ctx, ex, y, r * 0.32);
      // Tangential packing keeps every folded membrane distinct on a phone.
      const length = Math.min(21, Math.max(11, r * 0.32));
      let remaining = nMito;
      for (let orbit = r - length * 0.49; orbit > r * 0.32 + length * 0.27 && remaining; orbit -= length * 0.65) {
        const count = Math.min(remaining, Math.floor(2 * Math.PI * orbit / (length + 3)));
        for (let i = 0; i < count; i++) {
          const a = 2 * Math.PI * i / count + orbit / r;
          mito(ctx, ex + orbit * Math.cos(a), y + orbit * Math.sin(a), length, length * 0.5, a + Math.PI / 2, 0, length >= 14);
        }
        remaining -= count;
      }
    } else {
      label(ctx, tr("还放不下", "Too small for"), ex, y - 9, { align: "center" });
      label(ctx, tr("一个线粒体", "one mitochondrion"), ex, y + 9, { align: "center" });
    }
    const top = h - 174;
    legend(ctx, [
      { color: C.proton, label: tr("电池膜", "Battery"), shape: "line" },
      { color: C.membrane, stamp: loop, label: tr("基因组环", "DNA rings") },
      { color: C.machine, label: tr("细胞核", "Nucleus") },
    ], 14, top, w - 28);
    const metric = (i: number, name: string, left: string, right: string) => {
      const cy = top + 35 + i * 46;
      if (i === 2) {
        ctx.fillStyle = C.water;
        ctx.fillRect(12, cy - 19, w - 24, 42);
      }
      ctx.strokeStyle = C.machine; ctx.lineWidth = PEN.hairline;
      ctx.beginPath(); ctx.moveTo(12, cy - 19); ctx.lineTo(w - 12, cy - 19);
      ctx.moveTo(half, cy + 3); ctx.lineTo(half, cy + 17); ctx.stroke();
      label(ctx, name, half, cy - 8, { align: "center", halo: false, color: C.inkSoft });
      label(ctx, left, bx, cy + 10, title);
      label(ctx, eukOK ? right : "–", ex, cy + 10, title);
    };
    metric(0, tr("整套基因组 / 线粒体", "Whole genomes / mitochondria"), fmt(copies), fmt(nMito));
    metric(1, tr("电池膜面积（平方微米）", "Battery area (µm²)"), fmt(area), fmt(eArea));
    metric(2, tr("需维持的基因拷贝", "Gene copies to maintain"), fmt(bGenes), fmt(eGenes));

    const ratio = perE / perB;
    out.innerHTML = eukOK
      ? tr(
          `模型中，每个基因拷贝对应的电池膜面积：带线粒体的细胞是细菌的 <b>${ratio.toFixed(ratio < 10 ? 2 : 0)}</b> 倍`,
          `Model membrane area per gene copy: the cell with mitochondria has <b>${ratio.toFixed(ratio < 10 ? 2 : 0)}×</b> as much as the bacterium`,
        )
      : tr("拖动滑块，让两种细胞一起长大。", "Drag the slider to grow both cells.");
  }

  draw();
  guide(el, (_, tick) => diameter.set(tick / 100));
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
