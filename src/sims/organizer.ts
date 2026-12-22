// Spemann and Mangold's graft. The notochord is the pale thread to follow
// from the donor into the second axis, surrounded by the host's dark tissue.
import { C, FONT, arrow, circle, stepText, label, stepDots, easeInOut, guide, mix, readout, stage } from "./lib";
import { cellSequence } from "./cell-sequence";
import { tr } from "../i18n";
import { bloom, grain, line as inkLine, plate } from "./illustration";
import { cellStamp } from "./cell-stamp";

const HOST = mix(C.ink, C.machine, 0.84);
const EDGE = C.inkSoft;
const PALE = mix(C.paper, C.energy, 0.19);
const LIP = mix(C.ink, C.energy, 0.57);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  let time = 0;
  let control = false;
  const s = stage(host, 0.61, 402, () => draw(time, control), 1.04);
  const sequence = cellSequence(host, [tr("移植背唇", "Lip graft"), tr("移植腹侧", "Belly graft")], 6, draw);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  let last = "";
  const { ctx } = s;
  const donorImage = egg(true);
  const hostImage = egg(false);
  const skinCell = cellStamp(HOST);
  const headImage = plate(76, 76, c => {
    const head = new Path2D("M2 38C3 14 17 4 38 3C58 2 74 17 74 39C74 60 62 71 38 73Q0 73 2 38Z");
    c.fillStyle = HOST;
    c.fill(head);
    c.save();
    c.clip(head);
    bloom(c, 28, 49, 36, 20, C.machine, 0.78, 32);
    bloom(c, 55, 20, 26, 16, C.ink, 0.36, 23);
    grain(c, head, 0.52);
    c.restore();
    inkLine(c, head, EDGE, 2);
    inkLine(c, "M13 22Q16 12 34 8M9 28Q20 13 39 12M13 34Q19 22 31 19M59 48Q64 51 72 45", EDGE, 1.1);
  });
  const muscle = plate(20, 24, c => {
    const section = new Path2D("M9 1Q3 8 2 12L9 23L18 22L12 12L18 2Z");
    c.fillStyle = C.machine;
    c.fill(section);
    inkLine(c, section, EDGE, 1.35);
    inkLine(c, "M12 3L6 12L11 21M15 3L9 12L14 21", EDGE, 0.78);
  });
  const paleCell = cellStamp(PALE);
  const neuralCell = cellStamp(mix(C.membrane, C.water, 0.38));
  const titles = [
    tr("取一小块组织", "Choose the graft"), tr("移到腹侧", "Move it to the belly"),
    tr("放大看腹侧", "A closer look at the belly"), tr("谁收到了 BMP？", "Which cells get BMP?"),
    tr("表面的细胞长成什么？", "What do the surface cells become?"), tr("发育后的胚胎", "The developing embryo"),
  ];
  function draw(position: number, belly: boolean) {
    time = position;
    control = belly;
    const { w, h } = s;
    const step = Math.ceil(position);
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = ctx.lineCap = "round";
    const title = position === 4 ? tr("表面细胞的命运", "Fates of the surface cells") : titles[step];
    label(ctx, title, w / 2, 19, { size: 14, weight: 600, align: "center", halo: false });
    stepDots(ctx, step + 1, titles.length, w / 2, 37);
    const line = [
      belly ? tr("这回取浅色胚胎腹侧的一小块。", "This time the pale patch comes from the belly.") : tr("取浅色胚胎的背唇，看看它会让邻居变成什么。", "Take the pale lip. Watch what happens to its neighbours."),
      position < 1 ? tr("把浅色小块移到深色胚胎的腹侧。", "Move the pale graft onto the dark embryo’s belly.") : tr("浅色小块移到了深色胚胎的腹侧。", "The pale patch now sits on the dark embryo’s belly."),
      tr("小黑点是 BMP。下排细胞表面的受体一接到它，就会催细胞长成皮肤。", "The dark dots are BMP. When receptors on the cells below catch it, the signal nudges those cells towards becoming skin."),
      belly ? tr("这块组织挡不住 BMP，附近的细胞也收到了信号。", "The belly graft leaves BMP free to reach the cells beside it.") : tr("组织者放出的蛋白质抓住了附近的 BMP。", "Proteins from the organizer catch BMP close to the graft."),
      belly ? tr("这一带的表面细胞都长成了皮肤。", "Skin forms all along this stretch.") : tr("信号弱的地方长成神经组织，远处仍长成皮肤。", "Where the signal is weak, nerve tissue forms. Farther away, skin forms."),
      belly ? tr("浅色小块只长成普通的腹侧组织。", "The pale patch just becomes ordinary belly tissue.") : tr("浅色小块长成细棒，第二个身体大多由深色细胞搭成。", "A pale rod runs through the second body, built mostly by the dark cells."),
    ][step];
    const text = `${stepText(step + 1, titles.length)} · ${line}`;
    if (text !== last) out.textContent = last = text;
    // The grafted embryo shrinks into a locator above the enlarged tissue.
    const zoom = easeInOut((position - 1) / 0.65) - easeInOut((position - 4.1) / 0.32);
    if (zoom === 1) {
      closeUp(position, belly);
      return;
    }
    const t = position < 2 ? 0.38 * Math.min(1, position) : 0.38 + 0.62 * Math.max(0, (position - 4.3) / 0.7);
    const r = Math.min(w * 0.182, h * 0.255) * (1 - zoom) + h * 0.093 * zoom;
    const move = easeInOut((t - 0.12) / 0.25);
    const centre = easeInOut((t - 0.38) / 0.2);
    const grow = easeInOut((t - 0.45) / 0.55);
    const second = belly ? 0 : easeInOut((t - 0.54) / 0.46);
    const x = w * ((0.735 - 0.215 * centre) * (1 - zoom) + 0.5 * zoom);
    const y = h * (0.49 - 0.25 * zoom);
    const dx = w * 0.255;
    const a = r * (1 + 0.82 * grow);
    const b = r * (1 - 0.08 * grow);
    ctx.textAlign = "center";
    ctx.fillStyle = C.ink;
    if (centre < 1) {
      ctx.save();
      ctx.globalAlpha = (1 - centre) * (1 - zoom);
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
      ctx.globalAlpha = (1 - centre) * (1 - zoom);
      ctx.fillStyle = C.inkSoft;
      ctx.fillText(tr("浅色胚胎", "Pale embryo"), dx, y - r - 12);
      ctx.fillText(tr("深色胚胎", "Dark embryo"), x, y - r - 12);
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 4]);
      circle(ctx, x, ty, r * 0.215);
      ctx.stroke();
      ctx.setLineDash([]);
      if (move < 0.15) {
        ctx.save();
        ctx.globalAlpha *= 1 - move / 0.15;
        const start = dx + r * 0.52, end = x - r * 0.36;
        const low = y + r * 1.21;
        ctx.beginPath();
        ctx.moveTo(start, low);
        ctx.quadraticCurveTo((start + end) / 2, low + r * 0.19, end - 12, ty + 12);
        ctx.setLineDash([3, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        arrow(ctx, end - 12, ty + 12, end, ty + 3);
        ctx.restore();
      }
      callout(sx, sy + r * 0.18, dx, y + r + 43, belly ? tr("腹侧", "Belly") : tr("背唇", "Lip"));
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
      if (belly) callout(x, ty + r * 0.14, x, h - 23, tr("浅色腹侧组织", "Pale belly tissue"));
      else if (second > 0.2) {
        callout(x, y + b * 0.76, x, h - 29, tr("细棒来自浅色胚胎", "Rod from the pale embryo"));
        ctx.fillText(tr("第二个身体大多来自深色胚胎", "Most of the second body is dark"), w / 2, h - 11);
      } else ctx.fillText(tr("移植物留在腹侧", "Graft on the belly"), x, h - 23);
    }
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
      ctx.drawImage(donor ? donorImage : hostImage, cx - rx, y - ry, rx * 2, ry * 2);
      ctx.strokeStyle = donor ? LIP : EDGE;
      if (donor || (!grow && zoom < 0.5)) {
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
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = EDGE;
        ctx.lineWidth = 0.7;
        for (let k = 0; k < 6; k++) {
          ctx.beginPath();
          ctx.moveTo(-a * 0.74, b * (0.31 + 0.065 * k));
          ctx.quadraticCurveTo(-a, b * (0.4 + 0.05 * k), -a * (0.9 + 0.37 * length), b * 0.86);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.drawImage(headImage, head - hr, b * 0.48 - hr, hr * 2, hr * 2);
      // A translucent fin fold and the darker, segmented muscle beneath it.
      ctx.strokeStyle = C.water;
      ctx.globalAlpha = 0.48;
      ctx.beginPath();
      ctx.moveTo(head - hr * 0.69, b * 0.59);
      ctx.quadraticCurveTo(head - hr * 0.82, b * 0.41, head - hr * 0.48, b * 0.29);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = C.ink;
      circle(ctx, head + hr * 0.24, b * 0.56, hr * 0.21);
      ctx.fill();
      ctx.fillStyle = C.card;
      circle(ctx, head + hr * 0.29, b * 0.54, hr * 0.065);
      ctx.fill();
      for (let i = 0; i < 12 * p; i++) {
        const q = 0.55 - i * 0.1;
        const my = b * (0.57 - q * q * 0.39);
        ctx.drawImage(muscle, a * (q - 0.064), my - b * 0.12, a * 0.114, b * 0.24);
      }
      // The grafted rod lengthens from the belly patch in both directions.
      for (const inset of side === 1 ? [0.91, 0.76] : [0.91]) {
        ctx.strokeStyle = inset === 0.76 ? LIP : EDGE;
        ctx.lineWidth = b * 0.085 * full;
        ctx.beginPath();
        for (let i = -12; i <= 12; i++) {
          const q = i * 0.061 * p;
          ctx.lineTo(a * q, b * inset * Math.sqrt(1 - q * q));
        }
        ctx.stroke();
        if (inset === 0.76) {
          ctx.strokeStyle = PALE;
          ctx.lineWidth = b * 0.067 * full;
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
  function closeUp(position: number, belly: boolean) {
    const { w, h } = s;
    const cx = w / 2, r = h * 0.093;
    const bind = easeInOut(position - 2);
    // The ends become skin first. Let the middle change while its
    // weaker signal is being explained, then name its fate.
    const fate = easeInOut((position - 3.43) / 0.57);
    const pitch = Math.min((w - 24) / 11, h * 0.112);
    const surface = h * 0.81;
    const graft = h * 0.45;
    const base = h * 0.24;
    const opts = { align: "center", halo: false } as const;
    // Keep the dark embryo in view, with the pale patch at the mouth of the enlargement.
    ctx.drawImage(hostImage, cx - r, base - r, 2 * r, 2 * r);
    ctx.beginPath();
    ctx.ellipse(cx, base + r * 0.89, r * 0.3, r * 0.17, 0, 0, 2 * Math.PI);
    ctx.fillStyle = PALE;
    ctx.fill();
    ctx.strokeStyle = LIP;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = easeInOut((position - 1.65) / 0.35) * (1 - easeInOut((position - 4) / 0.1));
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * r * 0.3, base + r * 0.9);
      ctx.lineTo(cx + side * pitch * 1.55, graft - pitch * 0.25);
      ctx.strokeStyle = C.machine;
      ctx.stroke();
    }
    for (let i = -2; i <= 2; i++) {
      const d = pitch * 0.8;
      ctx.drawImage(paleCell, cx + i * d * 0.83 - d / 2, graft - d / 2 + Math.cos(i * 1.7) * d * 0.1, d, d);
    }
    label(ctx, belly ? tr("腹侧", "Belly") : tr("组织者", el.closest(".classroom") ? "Organiser" : "Organizer"), cx, graft, { align: "center", weight: 600 });
    const dot = (x: number, y: number) => {
      ctx.fillStyle = C.machine;
      circle(ctx, x, y, 4.5);
      ctx.fill();
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    const protein = (x: number, y: number) => {
      ctx.lineWidth = 5;
      ctx.strokeStyle = C.ok;
      ctx.beginPath();
      ctx.arc(x, y, 7, -0.13 * Math.PI, 1.13 * Math.PI);
      ctx.stroke();
    };
    dot(21, base);
    label(ctx, tr("BMP", "BMP"), 32, base, { halo: false });
    if (!belly && bind > 0) {
      protein(w - 103, base - 3);
      label(ctx, tr("挡住 BMP", "BMP blocker"), w - 89, base, { halo: false });
    }
    for (let i = -5; i <= 5; i++) {
      const x = cx + i * pitch;
      const near = !belly && Math.abs(i) <= 2;
      const y = surface - (i * i) * 0.0014 * h;
      const start = h * (0.59 + Math.sin(4 * i) * 0.029);
      const end = near ? start : y - pitch * 0.49 - 5;
      dot(x, start + (end - start) * bind);
      if (near && bind > 0) {
        ctx.save();
        ctx.globalAlpha *= Math.min(1, 4 * bind);
        protein(cx + i * pitch * (0.42 + 0.58 * bind), graft + (start - graft) * bind);
        ctx.restore();
      }
      const d = pitch * 1.03;
      const tall = near ? fate * pitch * 0.46 : 0;
      ctx.drawImage(skinCell, x - d / 2, y - d / 2, d, d);
      // Receptors at the upper rim are within reach of unbound BMP.
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y - pitch * 0.49 - 5, 5.8, 0.08, Math.PI - 0.08); ctx.stroke();
      if (tall) {
        ctx.save();
        ctx.globalAlpha *= fate;
        ctx.drawImage(neuralCell, x - d / 2, y - d / 2 - tall / 2, d, d + tall);
        ctx.restore();
      }
    }
    if (position >= 3.12 && !belly) {
      if (position >= 4) label(ctx, tr("神经组织", "Nerve tissue"), cx, h - 16, { ...opts, weight: 600 });
      for (const sign of [-1, 1]) label(ctx, tr("皮肤", "Skin"), cx + sign * pitch * 4, h - 16, opts);
    } else label(ctx, fate > 0.5 ? tr("皮肤", "Skin") : tr("腹侧表面的细胞", "Surface cells on the belly"), cx, h - 16, opts);
    ctx.restore();
  }
  draw(0, false);
  guide(el, (belly, tick) => sequence.seek(tick / 100, belly === 1));
}

// Keep the blastomeres under a translucent wash. Both embryos carry the
// same pattern, so only the tissue colour distinguishes donor and host.
export function egg(pale: boolean) {
  const tissue = pale ? PALE : HOST;
  const edge = pale ? LIP : EDGE;
  const tile = cellStamp(tissue);
  return plate(240, 240, c => {
    const shell = new Path2D();
    shell.arc(120, 120, 118.5, 0, 2 * Math.PI);
    c.fillStyle = tissue;
    c.fill(shell);
    c.save();
    c.clip(shell);
    c.globalAlpha = 0.56;
    for (let i = 0; i < 390; i++) {
      const d = Math.sqrt((i + 0.5) / 390);
      const a = i * 2.4 + 0.017 * Math.sin(i * 9.31);
      const size = 16 - 4.5 * d ** 5;
      c.save();
      c.translate(120 + 119 * d * Math.cos(a), 120 + 119 * d * Math.sin(a));
      c.rotate(a);
      c.scale(1 - 0.3 * d ** 4, 1);
      c.drawImage(tile, -size / 2, -size / 2, size, size);
      c.restore();
    }
    c.globalAlpha = 1;
    bloom(c, 71, 79, 89, 50, C.paper, pale ? 0.44 : 0.18, 5);
    bloom(c, 162, 154, 118, 61, edge, 0.36, 7);
    bloom(c, 57, 154, 58, 74, tissue, 0.58, 43);
    grain(c, shell, 0.49);
    c.restore();
    inkLine(c, shell, edge, 2);
    c.strokeStyle = edge;
    c.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(120, 120, 114 - i * 3.6, 0.08 + i * 0.22, 2.41 - i * 0.27);
      c.stroke();
    }
  });
}
