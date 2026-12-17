// Spemann and Mangold's graft. The notochord is the pale thread to follow
// from the donor into the second axis, surrounded by the host's dark tissue.
import { C, FONT, circle, stepText, label, stepDots, easeInOut, mix, readout, stage } from "./lib";
import { sequence } from "./development-sequence";
import { tr } from "../i18n";

const HOST = mix(C.ink, C.machine, 0.84);
const EDGE = C.inkSoft;
const PALE = mix(C.paper, C.energy, 0.19);
const LIP = mix(C.ink, C.energy, 0.57);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  let time = 0;
  let control = false;
  const s = stage(host, 0.53, 402, () => draw(time, control), 0.91);
  sequence(host, [tr("移植背唇", "Lip graft"), tr("移植腹侧", "Belly graft")], [0.245, 0.52, 1], draw);
  const out = readout(host);
  let last = "";
  const { ctx } = s;
  function draw(t: number, belly: boolean) {
    time = t;
    control = belly;
    const { w, h } = s;
    const r = Math.min(w * 0.182, h * 0.255);
    const move = easeInOut((t - 0.12) / 0.25);
    const centre = easeInOut((t - 0.38) / 0.2);
    const grow = easeInOut((t - 0.45) / 0.55);
    const second = belly ? 0 : easeInOut((t - 0.54) / 0.46);
    const x = w * (0.735 - 0.215 * centre);
    const y = h * 0.49;
    const dx = w * 0.255;
    const a = r * (1 + 0.82 * grow);
    const b = r * (1 - 0.08 * grow);
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.textAlign = "center";
    ctx.font = `600 14px ${FONT}`;
    ctx.fillStyle = C.ink;
    const step = t < 0.12 ? 0 : t < 0.38 ? 1 : t < 0.58 ? 2 : 3;
    const title = [tr("选取移植物", "Choose the graft"), tr("移到腹侧", "Move it to the belly"), tr("宿主发育", "The host develops"), tr("观察身体的轴", "Look for body axes")][step];
    label(ctx, title, w / 2, 20, { size: 14, weight: 600, align: "center", halo: false });
    stepDots(ctx, step + 1, 4, w / 2, 38);
    if (centre < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - centre;
      embryo(dx, r, r, true);
      ctx.restore();
    }
    embryo(x, a, b, false);
    axis(-1, grow);
    axis(1, second);
    const sx = belly ? dx : dx - 0.62 * r;
    const sy = y + r * (belly ? 0.87 : -0.59);
    const ty = y + b * 0.89;
    // Arc around the lower side so the pale tissue never crosses the text.
    const gx = sx + (x - sx) * move;
    const gy = sy + (ty - sy) * move + Math.sin(Math.PI * move) * r * (belly ? 0.38 : 0.84);
    ctx.font = `12px ${FONT}`;
    if (centre < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - centre;
      ctx.fillStyle = C.inkSoft;
      ctx.fillText(tr("浅色供体", "Pale donor"), dx, y - r - 12);
      ctx.fillText(tr("深色宿主", "Dark host"), x, y - r - 12);
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      circle(ctx, x, ty, r * 0.215);
      ctx.stroke();
      ctx.setLineDash([]);
      callout(sx, sy + r * 0.18, dx, y + r + 43, belly ? tr("腹侧", "Belly") : tr("背唇", "Dorsal lip"));
      callout(x, ty + r * 0.21, x, y + r + 43, tr("腹侧", "Belly"));
      ctx.restore();
    }
    if (second < 0.55) {
      ctx.save();
      ctx.globalAlpha = 1 - second / 0.55;
      ctx.fillStyle = PALE;
      ctx.strokeStyle = LIP;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(gx, gy, r * (0.17 + 0.16 * grow), r * 0.13, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = LIP;
      for (let i = -1; i <= 1; i++) {
        circle(ctx, gx + i * r * 0.085, gy, r * 0.023);
        ctx.fill();
      }
      ctx.restore();
    }
    if (centre === 1) {
      ctx.fillStyle = C.inkSoft;
      ctx.fillText(tr("原来的身体", "Original body"), x, y - b - 16);
      if (belly) callout(x, ty + r * 0.14, x, h - 23, tr("浅色皮肤", "Patch of pale skin"));
      else if (second > 0.2) {
        callout(x, y + b * 0.76, x, h - 29, tr("浅色棒状结构来自供体", "Pale rod from the donor"));
        ctx.fillText(tr("第二个身体大多来自宿主", "The host builds most of the second body"), w / 2, h - 11);
      } else ctx.fillText(tr("移植物留在腹侧", "Graft on the belly"), x, h - 23);
    }
    const line = step < 2
      ? belly ? tr("把供体腹侧的组织移到宿主腹侧。", "Move a patch of belly tissue onto the host’s belly.") : tr("把浅色背唇移到深色胚胎的腹侧。", "Follow the pale lip to the dark embryo’s belly.")
      : step === 2 ? tr("宿主在背侧形成自己的身体。", "The host’s own body forms along its back.")
      : belly ? tr("移植物只长成一小片皮肤。", "The graft forms only a patch of skin.") : tr("浅色细胞形成一根细棒，周围的深色细胞形成第二个身体。", "The pale cells form a rod. Dark host cells around it build a second body.");
    const text = `${stepText(step + 1, 4)} · ${line}`;
    if (text !== last) out.textContent = last = text;

    function callout(px: number, py: number, lx: number, ly: number, text: string) {
      ctx.strokeStyle = EDGE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(lx, ly - 15);
      ctx.stroke();
      label(ctx, text, lx, ly - 4, { align: "center", halo: false });
    }
    function embryo(cx: number, rx: number, ry: number, donor: boolean) {
      ctx.fillStyle = donor ? PALE : HOST;
      ctx.strokeStyle = donor ? LIP : EDGE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha *= 0.24;
      ctx.fillStyle = donor ? LIP : C.paper;
      ctx.beginPath();
      for (let i = 0; i < 100; i++) {
        const d = Math.sqrt(i / 100) * 0.91;
        const px = cx + rx * d * Math.cos(i * 2.4);
        const py = y + ry * d * Math.sin(i * 2.4);
        ctx.moveTo(px + r * 0.034, py);
        ctx.arc(px, py, r * 0.034, 0, 2 * Math.PI);
      }
      ctx.fill();
      ctx.restore();
      if (donor || !grow) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.8, y - r * 0.2);
        ctx.quadraticCurveTo(cx - r * 0.46, y - r * 0.35, cx - r * 0.59, y - r * 0.79);
        ctx.stroke();
      }
    }
    function axis(side: number, p: number) {
      if (!p) return;
      const full = Math.min(1, p * 2.5);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, side);
      const head = 0.79 * a;
      const hr = b * 0.41 * full;
      ctx.fillStyle = HOST;
      ctx.strokeStyle = EDGE;
      ctx.lineWidth = 1.5;
      if (p > 0.55) {
        const length = (p - 0.55) / 0.45;
        ctx.beginPath();
        ctx.moveTo(-a * 0.67, b * 0.72);
        ctx.quadraticCurveTo(-a * 0.96, b * 0.67, -a * (0.9 + 0.37 * length), b * 0.86);
        ctx.quadraticCurveTo(-a, b * 0.35, -a * 0.81, b * 0.31);
        ctx.fill();
        ctx.stroke();
      }
      circle(ctx, head, b * 0.48, hr);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.ink;
      circle(ctx, head + hr * 0.24, b * 0.56, hr * 0.21);
      ctx.fill();
      ctx.fillStyle = C.card;
      circle(ctx, head + hr * 0.29, b * 0.54, hr * 0.065);
      ctx.fill();
      for (let i = 0; i < 12 * p; i++) {
        const q = 0.55 - i * 0.1;
        const my = b * (0.57 - q * q * 0.39);
        ctx.strokeStyle = EDGE;
        ctx.lineWidth = a * 0.046;
        ctx.beginPath();
        ctx.moveTo(a * q, my - b * 0.1);
        ctx.lineTo(a * (q - 0.03), my);
        ctx.lineTo(a * q, my + b * 0.08);
        ctx.stroke();
      }
      // The grafted rod lengthens from the belly patch in both directions.
      for (const inset of side === 1 ? [0.91, 0.76] : [0.91]) {
        ctx.strokeStyle = inset === 0.76 ? PALE : EDGE;
        ctx.lineWidth = b * 0.085 * full;
        ctx.beginPath();
        for (let i = -12; i <= 12; i++) {
          const q = i * 0.061 * p;
          ctx.lineTo(a * q, b * inset * Math.sqrt(1 - q * q));
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  draw(0, false);
}
