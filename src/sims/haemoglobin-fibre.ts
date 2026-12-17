import { tr } from "../i18n";
import { animate, circle, css, FONT, NARROW, row, segmented, stage } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.41, 315, () => draw(), 0.96);
  const controls = row(host);
  let variant = true, low = false, assembled = 0, clock = 0;
  segmented(controls, tr("血红蛋白", "Haemoglobin"), [
    { label: tr("普通", "Usual"), value: false }, { label: tr("镰变型", "Sickle"), value: true },
  ], variant, v => { variant = v; });
  segmented(controls, tr("氧", "Oxygen"), [
    { label: tr("充足", "High"), value: false }, { label: tr("减少", "Low"), value: true },
  ], low, v => { low = v; });

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const a = assembled / 14, x = narrow ? w / 2 : w * 0.21, y = narrow ? h * 0.25 : h * 0.51;
    const k = narrow ? Math.min(w * 0.18, h * 0.16) : Math.min(w * 0.115, h * 0.32);
    ctx.fillStyle = css("--water"); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css("--ink"); ctx.font = `13px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText(tr("一枚红细胞", "One red blood cell"), 10, 8);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.15);
    ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-1 - a * 0.18, 0.22 * a);
    ctx.bezierCurveTo(-1, -0.91 - 0.4 * a, 0.9, -0.88 - 0.4 * a, 1 + a * 0.18, 0.15 * a);
    ctx.bezierCurveTo(0.94, 0.87 - 1.5 * a, -1, 0.91 - 1.5 * a, -1 - a * 0.18, 0.22 * a);
    ctx.fillStyle = css("--cell"); ctx.fill();
    ctx.strokeStyle = css("--accent"); ctx.lineWidth = 0.04; ctx.stroke();
    ctx.globalAlpha = 1 - a; ctx.beginPath(); ctx.ellipse(0, 0, 0.52, 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = css("--accent-soft"); ctx.fill(); ctx.restore();

    const left = narrow ? 12 : w * 0.425, top = narrow ? h * 0.50 : 8;
    const pw = w - left - 12, ph = h - top - 8;
    ctx.fillStyle = css("--card"); ctx.fillRect(left, top, pw, ph);
    ctx.fillStyle = css("--ink"); ctx.fillText(tr("放大看里面", "Inside, magnified"), left + 9, top + 8);
    ctx.save(); ctx.beginPath(); ctx.rect(left, top + 25, pw, ph - 49); ctx.clip();
    const cy = top + ph * 0.54, radius = Math.min(7, pw / 48, ph / 22);
    for (let i = 0; i < 14; i++) {
      const t = Math.max(0, Math.min(1, assembled - i));
      const angle = i * 2.4 + clock * (i % 2 ? 0.17 : -0.16);
      const freeX = left + pw * (0.50 + Math.cos(angle) * (0.18 + i % 4 * 0.075));
      const freeY = cy + ph * Math.sin(angle * 1.19 + i) * 0.26;
      const bx = left + pw * (0.13 + Math.floor(i / 2) * 0.116 + (i % 2) * 0.047);
      const by = cy + radius * (i % 2 * 2 - 1) + (bx - left - pw / 2) * 0.17;
      const hx = freeX + (bx - freeX) * t, hy = freeY + (by - freeY) * t;
      for (let l = 0; l < 4; l++) {
        const lx = hx + (l % 2 - 0.5) * radius * 1.25, ly = hy + (Math.floor(l / 2) - 0.5) * radius * 1.25;
        circle(ctx, lx, ly, radius); ctx.fillStyle = l % 3 ? css("--cell") : css("--accent"); ctx.fill();
      }
    }
    ctx.restore(); ctx.fillStyle = css("--ink"); ctx.textAlign = "left";
    ctx.fillText(tr(`纤维示意段：已接入 ${Math.floor(assembled)} 个`, `Fibre segment: ${Math.floor(assembled)} molecules joined`), left + 9, h - 29);
  }
  draw();
  animate(host, dt => {
    clock += dt;
    assembled = Math.min(14, Math.max(0, assembled + dt * (variant && low ? 1.8 : -3.2)));
    draw();
  });
}
