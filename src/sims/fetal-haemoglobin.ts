import { tr } from "../i18n";
import { arrow, C, label, stage, wash } from "./lib";
import { barInk } from "./comparison-kit";
import { helix } from "./cell-illustration";
import { proteinSurface } from "./protein-surface";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.67, 382, draw, 1.12);
  const blocker = proteinSurface(42, 34, [
    [12, 17, 11, 12], [28, 16, 13, 11], [19, 9, 9, 8], [9, 26, 7, 7], [31, 24, 7, 9],
  ]);
  const on = barInk(s.ctx, C.ok), intact = barInk(s.ctx, C.membrane);
  const rule = wash(C.ink, 0.72);
  s.canvas.setAttribute("aria-label", tr(
    "出生前，胎儿型血红蛋白基因开着。出生后，路障蛋白增多，把它关掉。治疗破坏了控制路障蛋白的开关，路障减少，胎儿型基因重新打开。",
    "The fetal haemoglobin gene is on before birth. More blocker shuts it down after birth. Treatment disrupts the switch for the blocker, so less is made and the fetal gene comes back on.",
  ));
  const panels = [
    [tr("出生前", "Before birth"), tr("主要是胎儿型", "Mostly fetal")],
    [tr("出生后", "After birth"), tr("主要是镰变型", "Mostly sickle")],
    [tr("治疗后", "After treatment"), tr("胎儿型又回来了", "Fetal type returns")],
  ];
  function draw() {
    const { ctx: c, w, h } = s;
    const row = h / 3, left = w * 0.165, mid = w * 0.49, right = w * 0.815;
    const size = Math.min(1.18, w / 318, row / 108);
    const text = { align: "center", size: 12, halo: false } as const;
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h);
    for (const [i, [when, kind]] of panels.entries()) {
      const top = i * row, y = top + row * 0.56;
      const cut = i === 2, blocked = i === 1;
      if (i) {
        c.fillStyle = C.line;
        c.fillRect(13, top, w - 26, 1);
      }
      label(c, when, 13, top + 19, { weight: 600, size: 14, halo: false });
      label(c, kind, w - 13, top + 19, { align: "right", color: C.inkSoft, size: 13, halo: false });

      // The edited switch and the gene it indirectly affects are separate DNA sites.
      const half = Math.min(w * 0.12, 55);
      helix(c, left - half, y, 2 * half, 5.6, C.inkSoft);
      c.fillStyle = cut ? C.dead : intact;
      c.beginPath(); c.roundRect(left - 17, y - 8, 34, 16, 4); c.fill();
      c.lineWidth = 1; c.strokeStyle = rule; c.stroke();
      c.strokeStyle = C.water;
      c.lineWidth = 1.5;
      c.beginPath();
      for (let j = -2; j <= 2; j++) {
        c.moveTo(left + j * 5, y - 4); c.lineTo(left + j * 5, y + 4);
      }
      c.stroke();
      if (cut) {
        c.beginPath(); c.moveTo(left + 6, y - 14); c.lineTo(left - 6, y + 14);
        c.strokeStyle = C.paper; c.lineWidth = 7; c.stroke();
        c.strokeStyle = C.selfish; c.lineWidth = 3; c.stroke();
      }
      arrow(c, left + half + 4, y, mid - size * 29, y);
      if (blocked) {
        for (const [dx, dy] of [[-19, -7], [18, -10], [-6, 7], [13, 8]]) {
          c.drawImage(blocker, mid + (dx - 13) * size, y + (dy - 11) * size, 26 * size, 22 * size);
        }
      } else c.drawImage(blocker, mid - 13 * size, y - 11 * size, 26 * size, 22 * size);

      helix(c, right - half, y, 2 * half, 5.6, C.inkSoft);
      c.fillStyle = blocked ? C.dead : on;
      c.beginPath();
      c.moveTo(right - 25, y - 7); c.lineTo(right + 14, y - 7);
      c.lineTo(right + 14, y - 11); c.lineTo(right + 27, y);
      c.lineTo(right + 14, y + 11); c.lineTo(right + 14, y + 7);
      c.lineTo(right - 25, y + 7); c.closePath(); c.fill();
      c.lineJoin = "round"; c.lineWidth = 1; c.strokeStyle = rule; c.stroke();
      if (blocked) {
        c.drawImage(blocker, right - 31 * size, y - 25 * size, 42 * size, 34 * size);
      }
      const baseline = top + row - 18;
      label(c, cut ? tr("开关被剪坏", "Switch cut") : tr("开关完好", "Switch intact"), left, baseline, text);
      label(c, blocked ? tr("路障多", "More blocker") : tr("路障少", "Little blocker"), mid, baseline, text);
      label(c, blocked ? tr("胎儿型基因关", "Fetal gene off") : tr("胎儿型基因开", "Fetal gene on"), right, baseline, { ...text, weight: 600 });
    }
  }
  draw();
}
