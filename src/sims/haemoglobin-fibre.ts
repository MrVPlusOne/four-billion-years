import { tr } from "../i18n";
import { animate, C, circle, css, easeInOut, label, mix, NARROW, readout, reducedMotion, row, segmented, stage } from "./lib";

// A magnified segment, not a count of all the molecules in a real fibre.
const COUNT = 14;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.45, 340, () => draw(), 1.18);
  const controls = row(host);
  const red = css("--cell"), rim = css("--accent"), centre = css("--accent-soft");
  const light = mix(red, C.paper, 0.45), dark = mix(rim, C.ink, 0.16);
  const still = reducedMotion();
  let variant = true, low = false, assembled = 0, clock = 0, previous = "";
  segmented(controls, tr("血红蛋白", "Haemoglobin"), [
    { label: tr("普通", "Usual"), value: false }, { label: tr("镰变型", "Sickle"), value: true },
  ], variant, v => { variant = v; change(); });
  segmented(controls, tr("氧", "Oxygen"), [
    { label: tr("充足", "High"), value: false }, { label: tr("减少", "Low"), value: true },
  ], low, v => { low = v; change(); });
  const out = readout(host);
  function change() {
    if (still) assembled = variant && low ? COUNT : 0;
    draw();
  }

  function cell(x: number, y: number, k: number) {
    const { ctx } = s;
    // The membrane bends as a growing bundle stiffens the cell. Its central
    // depression shallows and stays inside that same contour throughout.
    const a = easeInOut((assembled - 2) / 12);
    ctx.save();
    ctx.translate(x, y + k * 0.28 * a); ctx.rotate(-0.22); ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(-1 - 0.23 * a, 0.29 * a);
    ctx.bezierCurveTo(-1 - 0.08 * a, -0.89 - 0.48 * a, 1, -0.89 - 0.48 * a, 1 + 0.23 * a, 0.23 * a);
    ctx.bezierCurveTo(1 - 0.21 * a, 0.89 - 1.38 * a, -1 + 0.23 * a, 0.89 - 1.38 * a, -1 - 0.23 * a, 0.29 * a);
    ctx.closePath();
    ctx.fillStyle = red; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2 / k; ctx.stroke();
    ctx.clip();
    ctx.globalAlpha = 1 - a;
    ctx.beginPath(); ctx.ellipse(0, -0.2 * a, 0.57, 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = light; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0.05 - 0.2 * a, 0.49, 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = centre; ctx.fill();
    ctx.globalAlpha = a * 0.55;
    ctx.lineWidth = 1.5 / k;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-1.12, 0.16);
      ctx.quadraticCurveTo(0, -1.54 + i * 0.21, 1.09, 0.09); ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const x = narrow ? w / 2 : w * 0.205, y = narrow ? h * 0.247 : h * 0.52;
    const k = narrow ? Math.min(w * 0.23, h * 0.19) : Math.min(w * 0.135, h * 0.33);
    ctx.fillStyle = C.water; ctx.fillRect(0, 0, w, h);
    label(ctx, tr("一枚红细胞", "One red blood cell"), 14, 18, { size: 13, weight: 600, halo: false });
    const left = narrow ? 10 : w * 0.415, top = narrow ? h * 0.465 : 10;
    const pw = w - left - 10, ph = h - top - 10;
    const spotX = x + k * 0.56, spotY = y - k * (0.26 + 0.15 * assembled / COUNT);
    ctx.strokeStyle = C.machine; ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]); ctx.beginPath();
    ctx.moveTo(spotX, spotY); ctx.lineTo(left + (narrow ? pw * 0.33 : 0), top + (narrow ? 0 : ph * 0.24));
    ctx.moveTo(spotX, spotY); ctx.lineTo(left + (narrow ? pw * 0.9 : 0), top + (narrow ? 0 : ph * 0.8));
    ctx.stroke(); ctx.setLineDash([]);
    cell(x, y, k);
    circle(ctx, spotX, spotY, k * 0.12); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(left, top, pw, ph, 12);
    ctx.fillStyle = C.paper; ctx.fill();
    label(ctx, tr("放大看血红蛋白", "Haemoglobin, magnified"), left + 12, top + 19, { size: 13, weight: 600 });
    const radius = Math.min(14, pw / 30, (ph - 66) / 12);
    const mid = top + ph / 2;
    for (let i = 0; i < COUNT; i++) {
      const t = easeInOut(assembled - i);
      // Offset two loose rows, leaving room for each tetramer to turn and dock.
      const col = Math.floor(i / 2), side = i % 2 ? 1 : -1;
      const bx = left + pw / 2 + (col - 3 + side * 0.2) * 3.55 * radius;
      const by = mid + side * 1.47 * radius + (col - 3) * 0.58 * radius;
      const freeX = left + pw * (0.1 + col * 0.132) + radius * (side * 0.32 + 0.46 * Math.sin(clock + i * 4));
      const freeY = mid + side * (ph - 56) * (0.214 + 0.115 * Math.sin(2.3 * i + clock * 0.7));
      ctx.save();
      ctx.translate(freeX + (bx - freeX) * t, freeY + (by - freeY) * t);
      ctx.rotate((1 - t) * (i * 0.54 % 1.5 + 0.3 * Math.sin(clock + i)) + t * 0.16);
      for (let l = 0; l < 4; l++) {
        const lx = (l % 2 - 0.5) * radius * 1.38, ly = (Math.floor(l / 2) - 0.5) * radius * 1.38;
        circle(ctx, lx, ly, radius);
        ctx.fillStyle = l % 3 ? red : rim; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = C.paper; ctx.stroke();
      }
      ctx.restore();
    }
    const n = Math.floor(assembled);
    label(ctx, tr(`纤维示意段 · 已接入 ${n} 个`, `Fibre segment · ${n} joined`), left + 12, h - 30, { size: 13 });
    const message = n && !(low && variant) ? tr(`纤维正在散开，还剩 ${n} 个分子。`, `The fibre is coming apart. ${n} still joined.`)
      : !variant ? tr("普通血红蛋白在两种氧水平下都保持分散。", "Usual haemoglobin stays dispersed at both oxygen levels.")
      : !low ? tr("氧气充足，镰变型血红蛋白分散在细胞里。", "With plenty of oxygen, sickle haemoglobin stays dispersed.")
      : tr(`低氧下，镰变型血红蛋白聚成纤维，已接入 ${n} 个。`, `In low oxygen, sickle haemoglobin assembles into a fibre. ${n} joined.`);
    if (message !== previous) out.textContent = previous = message;
  }
  draw();
  animate(host, dt => {
    if (still || (assembled === COUNT && variant && low)) return;
    clock += dt;
    assembled = Math.min(COUNT, Math.max(0, assembled + dt * (variant && low ? 1.8 : -3.2)));
    draw();
  });
}
