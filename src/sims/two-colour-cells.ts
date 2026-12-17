// One fixed schematic sample. Keeping each gene's deviation unchanged when
// adding the shared shift makes the direction of the extra spread visible.
import { tr } from "../i18n";
import { arrow, C, circle, label, legend, mix, NARROW, readout, row, segmented, stage } from "./lib";

const sample = Array.from({ length: 40 }, (_, i) => {
  const angle = 2.4 * i;
  const r = 0.24 * Math.sqrt((i + 0.5) / 40);
  return { cyan: 0.5 + r * Math.cos(angle), yellow: 0.5 + r * Math.sin(angle), size: Math.sin(0.569 * i + 0.42) };
});

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  let varied = false;
  const s = stage(host, 0.52, 385, draw, 1.26);
  const { ctx } = s;
  const modes = segmented(row(host), "", [
    { label: tr("只看各自的运气", "Gene luck only"), value: false },
    { label: tr("个头也有差别", "Cell sizes vary too"), value: true },
  ], varied, (v) => { varied = v; draw(); });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const sheen = ctx.createLinearGradient(0, -1, 0, 1);
  sheen.addColorStop(0, C.ink + "66");
  sheen.addColorStop(0.24, C.card + "4d");
  sheen.addColorStop(0.54, C.card + "00");
  sheen.addColorStop(1, C.ink + "8c");

  function draw() {
    const { w, h } = s;
    const narrow = w < NARROW;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    const fieldW = narrow ? w : w * 0.49;
    const fieldH = narrow ? w * 0.42 : fieldW * 0.52;
    const top = narrow ? 10 : (h - fieldH) / 2;
    legend(ctx, [
      { color: C.reporterA, label: tr("左边 · 青光", "Left · cyan") },
      { color: C.reporterB, label: tr("右边 · 黄光", "Right · yellow") },
    ], 15, top + 9, fieldW - 24);

    const plotWidth = narrow ? w : w - fieldW;
    const side = Math.min(narrow ? h - fieldH - 64 : h - 58, plotWidth - 58);
    const left = w - (plotWidth + side) / 2 + 10;
    const bottom = narrow ? h - 36 : (h + side) / 2 - 8;
    arrow(ctx, left, bottom, left, bottom - side);
    arrow(ctx, left, bottom, left + side, bottom);
    ctx.strokeStyle = C.muted;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(left + side, bottom - side);
    ctx.stroke();
    ctx.setLineDash([]);
    const type = { size: 12, weight: 600, align: "center", halo: false } as const;
    label(ctx, tr("青光越往右越亮", "Brighter cyan"), left + side / 2, bottom + 20, type);
    ctx.save();
    ctx.translate(left - 19, bottom - side / 2);
    ctx.rotate(-Math.PI / 2);
    label(ctx, tr("黄光越往上越亮", "Brighter yellow"), 0, 0, type);
    ctx.restore();

    const cells = sample.map(({ cyan, yellow, size }) => {
      const shift = varied ? size * 0.275 : 0;
      return { a: cyan + shift, b: yellow + shift, scale: 1 + shift * 0.57 };
    });
    const hi = varied ? 24 : 35, lo = varied ? 7 : 39;
    const dx = (fieldW - 20) / 8, dy = (fieldH - 20) / 5;
    cells.forEach(({ a, b, scale }, i) => {
      // Shuffle the disk's radial order so the dish has no spatial gradient.
      const j = (i * 17 + 5) % cells.length;
      const x = 10 + (j % 8 + 0.5) * dx, y = top + 24 + (Math.floor(j / 8) + 0.5) * dy;
      cell(x, y, dx * 0.71 * scale, a, b, i === hi || i === lo);
      circle(ctx, left + a * side, bottom - b * side, 3.5);
      ctx.fillStyle = C.inkSoft;
      ctx.fill();
      ctx.strokeStyle = C.paper;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
    // Enlarge the ringed examples next to their dots, in the empty corners.
    for (const i of [hi, lo]) {
      const { a, b } = cells[i];
      const upper = i === hi;
      const desc = upper ? (varied ? tr("两色都亮", "Both bright") : tr("黄光更亮", "More yellow"))
        : (varied ? tr("两色都暗", "Both dim") : tr("青光更亮", "More cyan"));
      const x = left + side * (upper ? 0.23 : 0.78), y = bottom - side * (upper ? 0.84 : 0.17);
      const px = left + a * side, py = bottom - b * side;
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 1.5;
      circle(ctx, px, py, 6.5);
      ctx.stroke();
      const angle = Math.atan2(y - py, x - px);
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(angle) * 7, py + Math.sin(angle) * 7);
      ctx.lineTo(x, y);
      ctx.stroke();
      cell(x, y, 43, a, b, false);
      label(ctx, desc, x, y + (upper ? -21 : 21), { align: "center", size: 12 });
    }
    modes.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === Number(varied))));
    out.textContent = varied
      ? tr("大个子两色都亮，小个子两色都暗。点沿着虚线拉开了。", "Larger cells glow more in both colours. The dots stretch out along the dashed line.")
      : tr("虚线上两色一样亮。离线越远，两份基因各自的运气差得越多。", "On the dashed line the colours are equally bright. The farther a dot sits from the line, the more the two genes' luck differed.");
  }

  function cell(x: number, y: number, width: number, a: number, b: number, ring: boolean) {
    const r = width * 0.245;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.roundRect(-width / 2, -r, width, 2 * r, r);
    ctx.save();
    ctx.clip();
    for (const [value, colour, start] of [[a, C.reporterA, -width / 2], [b, C.reporterB, 0]] as const) {
      const intensity = Math.min(1, Math.max(0, (value - 0.14) / 0.68));
      ctx.fillStyle = intensity < 0.66 ? mix(C.ink, colour, intensity / 0.66) : mix(colour, C.card, intensity - 0.66);
      ctx.fillRect(start, -r, width / 2, r * 2);
    }
    ctx.scale(1, r);
    ctx.fillStyle = sheen;
    ctx.fill();
    ctx.restore();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = C.inkSoft;
    ctx.stroke();
    if (ring) {
      ctx.beginPath();
      ctx.roundRect(-width / 2 - 2.5, -r - 2.5, width + 5, 2 * r + 5, r + 2.5);
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }
  draw();
}
