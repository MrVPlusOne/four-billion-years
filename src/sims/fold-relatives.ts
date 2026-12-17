import { sphere } from "./protein-surface";
import { tr } from "../i18n";
import { button, C, circle, css, label, NARROW, readout, row, segmented, stage } from "./lib";

// Two sizes stand in for side chains. Positions 2 and 7 share a packing constraint.
const family = [[0,0,1],[1,1,0],[1,0,0],[0,1,1],[0,0,1],[1,0,0],[0,1,1],[1,1,0]];
const sites = [2, 5, 7];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.48, 380, () => draw(), 1.34);
  const accent = css("--accent"), tint = css("--accent-soft");
  const picked = sphere(accent), other = sphere(C.machine);
  let paired = 7, hidden = false;
  const choices = row(host);
  segmented(choices, tr("对照", "Compare"), [
    { label: tr("第 2、7 位", "2 & 7"), value: 7 }, { label: tr("第 2、5 位", "2 & 5"), value: 5 },
  ], paired, v => { paired = v; draw(); });
  const cover = button(choices, "", () => { hidden = !hidden; draw(); });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const leftW = narrow ? w : w * 0.48;
    const tableH = narrow ? h * 0.575 : h;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    label(ctx, tr("八个亲戚，各占一行", "Eight relatives, one per row"), 13, 17, { size: 13, weight: 600 });
    const step = (tableH - 65) / 8;
    const cols = [0.31, 0.59, 0.87].map(f => f * leftW);
    for (let i = 0; i < family.length; i++) {
      const y = 54 + (i + 0.5) * step;
      if (!(i % 2)) {
        ctx.fillStyle = C.card;
        ctx.fillRect(10, y - step / 2, leftW - 20, step);
      }
      label(ctx, String.fromCharCode(65 + i), 17, y, { halo: false, size: 13 });
    }
    for (const [j, site] of sites.entries()) {
      const x = cols[j], selected = site === 2 || site === paired;
      const covered = hidden && site === paired;
      if (selected) {
        ctx.beginPath(); ctx.roundRect(x - 21, 31, 42, tableH - 39, 10);
        ctx.fillStyle = tint; ctx.globalAlpha = 0.78; ctx.fill(); ctx.globalAlpha = 1;
      }
      label(ctx, String(site), x, 42, { align: "center", size: 14, weight: 600, halo: false });
      for (const [i, line] of family.entries()) {
        const y = 54 + (i + 0.5) * step;
        if (covered) {
          label(ctx, "?", x, y, { align: "center", size: 13, halo: false });
          continue;
        }
        const r = (line[j] ? 0.35 : 0.155) * Math.min(step, 29);
        ctx.drawImage(selected ? picked : other, x - r, y - r, 2 * r, 2 * r);
      }
    }
    const left = narrow ? 0 : leftW + 12, top = narrow ? tableH + 4 : 0;
    const pw = w - left, ph = h - top;
    ctx.fillStyle = C.water; ctx.beginPath(); ctx.roundRect(left, top, pw, ph, 12); ctx.fill();
    label(ctx, tr("折起来以后", "The folded chain"), left + 13, top + 18, { size: 13, weight: 600, halo: false });
    const point = (x: number, y: number) => [left + 12 + x * (pw - 24), top + 37 + y * (ph - 58)];
    const site2 = point(0.31, 0.29);
    const site7 = [site2[0] + 9, site2[1] + 29];
    const xy = [point(0.07, 0.24), site2, point(0.52, 0.12), point(0.78, 0.17),
      point(0.92, 0.63), point(0.65, 0.88), site7, point(0.12, 0.89)];
    // Only the actual neighbours share a pocket. A comparison is not a bond.
    if (paired === 7) {
      ctx.beginPath(); ctx.moveTo(site2[0], site2[1]); ctx.lineTo(site7[0], site7[1]);
      ctx.lineCap = "round"; ctx.strokeStyle = tint; ctx.lineWidth = 43; ctx.stroke();
    }
    // Interpolate through the eight labelled positions, not around them.
    ctx.beginPath(); ctx.moveTo(xy[0][0], xy[0][1]);
    for (let i = 1; i < xy.length; i++) {
      const a = xy[Math.max(0, i - 2)], b = xy[i - 1], c = xy[i], d = xy[Math.min(i + 1, 7)];
      ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
        c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    ctx.strokeStyle = C.inkSoft; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = C.machine; ctx.lineWidth = 8; ctx.stroke();
    ctx.setLineDash([0.9, 3]); ctx.lineCap = "butt"; ctx.strokeStyle = C.water; ctx.lineWidth = 5; ctx.stroke();
    ctx.setLineDash([]);
    xy.forEach(([x, y], i) => {
      const chosen = i === 1 || i + 1 === paired;
      const r = chosen ? 14 : 11;
      ctx.drawImage(chosen ? picked : other, x - r, y - r, r * 2, r * 2);
      circle(ctx, x, y, r - 3);
      ctx.fillStyle = chosen ? tint : C.card; ctx.fill();

      label(ctx, String(i + 1), x, y, { align: "center", size: 13, weight: chosen ? 600 : 400, halo: false });
    });
    cover.textContent = hidden ? tr(`揭开第 ${paired} 位`, `Reveal ${paired}`) : tr(`遮住第 ${paired} 位`, `Hide ${paired}`);
    out.textContent = hidden ? tr(`只看第 2 位，哪几行的第 ${paired} 位会是大圆？`, `Look only at site 2. Which rows will have a large circle at site ${paired}?`)
      : paired === 7 ? tr("第 2 位和第 7 位挨在一起，八行里总是一大一小。", "Sites 2 and 7 touch. Every row pairs a large side chain with a small one.")
      : tr("第 2 位和第 5 位相距很远，四种大小搭配都有。", "Sites 2 and 5 are far apart. All four size combinations occur.");
  }
  draw();
}
