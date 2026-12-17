// Keep the anatomy in one coordinate system. Resizing the browser must not
// change the illustrated ratio between the recurrent and direct routes.
import { C, animate, arrow, button, circle, easeInOut, label, mix, playButton, readout, row, slider, stage } from "./lib";
import { wash } from "./molecular-art";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.78, 500, draw, 1.33);
  // These gradients are in anatomical coordinates, before the screen fit.
  const coat = s.ctx.createLinearGradient(109, 0, 200, 0);
  coat.addColorStop(0, mix(C.energy, C.ink, 0.2));
  coat.addColorStop(0.36, mix(C.energy, C.paper, 0.43));
  coat.addColorStop(0.63, mix(C.energy, C.paper, 0.77));
  coat.addColorStop(1, C.paper);
  const heart = s.ctx.createLinearGradient(138, 0, 186, 0);
  heart.addColorStop(0, mix(C.selfish, C.paper, 0.43));
  heart.addColorStop(0.7, C.selfish);
  heart.addColorStop(1, mix(C.selfish, C.ink, 0.28));
  const ctl = row(host);
  ctl.style.columnGap = "5px";
  let t = 0;
  let last = "";
  const play = playButton(ctl, false, (on) => {
    if (on && t === 1) sl.set(0);
  });
  const names = [tr("鱼一样的祖先", "Fish-like ancestor"), tr("短颈", "Short neck"), tr("长颈鹿", "Giraffe")];
  for (const [i, v] of [0, 0.38, 1].entries()) {
    button(ctl, [tr("鱼形祖先", "Fish"), tr("短颈", "Short neck"), tr("长颈鹿", "Giraffe")][i], () => {
      play.set(false);
      sl.set(v);
    });
  }
  const sl = slider(ctl, {
    label: tr("颈部伸长", "Neck growth"), min: 0, max: 1, step: 0.01, value: 0,
    fmt: (v) => `${Math.round(v * 100)}%`,
    onInput: (v) => { t = v; draw(); },
  });
  sl.input.addEventListener("input", () => play.set(false));
  const out = readout(host);

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const vy = 145 + 182 * t;
    const scale = Math.min((h - 46) / 400, w / 335);
    const ox = w / 2 - 168 * scale;
    const oy = 38 + (h - 42 - (vy + 72) * scale) / 2;
    const giraffe = easeInOut((t - 0.42) / 0.5);
    const skin = mix(C.water, C.energy, 0.06 + giraffe * 0.15);
    const edge = mix(C.machine, C.energy, giraffe * 0.5);
    const ln = Math.min(140, w * 0.42);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.fillStyle = C.membrane;
    ctx.fillRect(w / 2 - ln, 20, 22, 3);
    label(ctx, tr("神经", "Nerve"), w / 2 - ln + 30, 21, { weight: 600, halo: false });
    ctx.strokeStyle = C.selfish;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 21);
    ctx.lineTo(w / 2 + 23, 21);
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, tr("假想的直线", "Direct route"), w / 2 + 30, 21, { halo: false });
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    const shape = (d: string, fill: string | CanvasGradient, stroke = edge) => {
      const path = new Path2D(d);
      ctx.fillStyle = fill;
      ctx.fill(path);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke(path);
    };
    // A cutaway, with the back on the left and the throat on the right.
    if (t < 0.25) {
      ctx.globalAlpha = 1 - t * 4;
      shape(`M49 ${vy + 20} Q23 ${vy + 21} 12 ${vy - 10} Q7 ${vy + 18} 15 ${vy + 28} Q7 ${vy + 41} 12 ${vy + 70} L48 ${vy + 48}Z`, skin);
      shape(`M73 ${vy - 2}l-4 -26q28 2 48 22Z`, skin);
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(49, vy + 30);
        ctx.lineTo(16, vy - 4 + i * 17);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    const body = `M136 72 L${127 - t * 8} ${vy - 28} Q118 ${vy - 18} 90 ${vy - 11}
      Q30 ${vy - 1} 29 ${vy + 56} Q97 ${vy + 74} 176 ${vy + 64}
      Q213 ${vy + 57} 202 ${vy + 18} L195 98Z`;
    shape(body, skin);
    ctx.save();
    ctx.clip(new Path2D(body));
    // Contour hatching at the shoulder and neck, outside the nerve path.
    ctx.strokeStyle = wash(C.inkSoft, 0.26);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (let x = 23; x <= 198; x += 4) {
      ctx.moveTo(x, vy + 72);
      ctx.lineTo(x + 11, vy + 51 + 5 * Math.sin(x * 0.08));
    }
    for (let y = 119; y < vy - 14; y += 4) {
      ctx.moveTo(189 + (y - 119) * 0.02, y + 3);
      ctx.lineTo(203, y - 5);
    }
    ctx.stroke();
    ctx.restore();
    if (giraffe > 0) {
      ctx.globalAlpha = giraffe;
      // Keep both paths legible through the unpatterned cutaway.
      ctx.save();
      ctx.clip(new Path2D(body));
      ctx.fillStyle = coat;
      ctx.fillRect(23, 70, 116, vy);
      ctx.fillStyle = mix(C.energy, C.ink, 0.5);
      const patch = new Path2D("M0-8L-6-13L-16-9L-15 5L-6 10L0 6Z");
      for (let row = 0; row < 12; row++) {
        const y = 92 + row * 24;
        ctx.save();
        ctx.translate(141 - row * 0.54, y);
        ctx.scale(1, row % 2 ? -1 : 1);
        ctx.fill(patch);
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(43 + i * 19, vy + 6 + (i % 2) * 8);
        ctx.fill(new Path2D("M-8-22L6-20L8-1L2 9L-9 5Z M-6 12L5 16L10 33L-5 40L-9 22Z M-8 46L8 38L9 65L-5 68Z"));
        ctx.restore();
      }
      ctx.restore();
      shape("M151 49L146 18Q140 8 149 7Q157 7 154 17L162 47Z", coat);
      shape("M175 46L181 14Q178 5 186 6Q195 8 189 17L185 46Z", coat);
      shape("M143 51Q115 12 94 32Q108 60 143 58Z", coat);
      shape("M189 49Q214 19 233 36Q214 55 189 56Z", skin);
      ctx.lineWidth = 2;
      ctx.stroke(new Path2D("M136 51Q115 34 105 36M194 50Q212 36 223 38"));
      ctx.globalAlpha = 1;
    }
    // Scale rows behind the gill arches fade with the paired fins.
    if (t < 0.25) {
      ctx.save();
      ctx.clip(new Path2D(body));
      ctx.strokeStyle = C.machine;
      ctx.lineWidth = 0.85;
      ctx.globalAlpha = 0.58 * (1 - t * 4);
      ctx.beginPath();
      for (let i = 0; i < 26; i++) {
        const x = 30 + (i % 9) * 10 + (i > 8 && i < 18 ? 5 : 0);
        const y = vy + 3 + Math.floor(i / 9) * 10;
        ctx.moveTo(x + 4, y - 5);
        ctx.quadraticCurveTo(x - 3, y, x + 4, y + 5);
      }
      ctx.stroke();
      ctx.restore();
    }
    const nose = 222 + 30 * giraffe;
    shape(`M134 88 C103 52 146 29 178 39 Q201 40 208 61
      L${nose} 84 Q${nose + 5} 106 ${nose - 12} 106 L199 102 Q183 121 153 100`, skin);
    ctx.strokeStyle = wash(C.inkSoft, 0.51);
    ctx.lineWidth = 1.1;
    ctx.stroke(new Path2D("M187 61Q193 53 201 60 M186 66Q190 74 196 72 M182 91Q190 98 202 98"));
    if (giraffe > 0) {
      ctx.globalAlpha = giraffe;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        ctx.moveTo(213 + i * 2.8, 96 + i * 0.65);
        ctx.lineTo(218 + i * 2.8, 92 + i * 0.5);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = C.ink;
    circle(ctx, 195, 65, 4.2);
    ctx.fill();
    ctx.fillStyle = C.card;
    circle(ctx, 194, 63.5, 1.5);
    ctx.fill();
    ctx.fillStyle = C.ink;
    circle(ctx, nose - 5, 90, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(nose - 1, 98);
    ctx.quadraticCurveTo(nose - 9, 101, nose - 19, 97);
    ctx.stroke();
    if (t < 0.25) {
      ctx.globalAlpha = 1 - t * 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(171 + 6 * i, 133, 15, -0.85, 0.85);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    shape("M139 68C128 60 140 49 149 53C154 42 172 52 171 58C185 66 167 76 158 70Q144 79 139 68Z", C.card, C.machine);
    ctx.lineWidth = 1;
    ctx.stroke(new Path2D("M147 53Q152 56 148 61T152 70 M158 52Q155 60 161 59T168 69 M138 60Q143 57 144 65 M165 55Q162 60 171 63"));
    shape("M181 102L195 104L193 120L184 120Z", C.card, C.machine);
    shape(`M160 ${vy + 39}q-19 -26 -29 -6t28 31q18 -6 18 -27q-3 -10 -17 2Z`, heart, C.selfish);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(C.paper, 0.61);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.moveTo(136 + i * 4, vy + 37);
      ctx.quadraticCurveTo(136 + i * 4, vy + 47, 148 + i * 3, vy + 53);
    }
    ctx.stroke();
    ctx.strokeStyle = C.selfish;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(149, vy + 38);
    ctx.quadraticCurveTo(174, vy + 25, 159, vy);
    ctx.stroke();
    circle(ctx, 159, vy, 10);
    ctx.fillStyle = C.selfish;
    ctx.fill();
    circle(ctx, 157, vy - 1, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.selfish;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(148, 67);
    ctx.lineTo(186, 111);
    ctx.stroke();
    ctx.setLineDash([]);
    const nerve = new Path2D(`M148 67 Q139 78 139 91 L139 ${vy} A20 20 0 0 0 179 ${vy} L179 123 Q179 114 186 111`);
    ctx.lineWidth = 7;
    ctx.strokeStyle = C.card;
    ctx.stroke(nerve);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = C.membrane;
    ctx.stroke(nerve);
    if (vy > 180) {
      arrow(ctx, 139, vy - 37, 139, vy - 25, C.membrane, 2.5);
      arrow(ctx, 179, vy - 25, 179, vy - 37, C.membrane, 2.5);
    }
    ctx.restore();
    const note = (name: string, x: number, y: number, right: boolean) => {
      const ax = ox + x * scale;
      const ay = oy + y * scale;
      const end = ox + (right ? 212 : 102) * scale;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = C.machine;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(end, ay);
      ctx.stroke();
      label(ctx, name, end + (right ? 6 : -6), ay, { align: right ? "left" : "right", halo: C.paper });
    };
    note(tr("脑", "Brain"), 135, 61, false);
    note(t < 0.15 ? tr("咽喉", "Throat") : tr("喉", "Voice box"), 196, 114, true);
    note(t < 0.15 ? tr("通往鳃的血管", "Gill vessel") : tr("大血管", "Blood vessel"), 170, vy, true);
    note(tr("心脏", "Heart"), giraffe > 0.1 ? 178 : 133, vy + 42, giraffe > 0.1);
    const ratio = Math.round((26 + vy - 91 + Math.PI * 20 + vy - 123 + 14) / Math.hypot(38, 44));
    const name = names[t < 0.15 ? 0 : t < 0.55 ? 1 : 2];
    const summary = tr(
      `<b>${name}</b> · 图上绕过血管的路约是直线的 <b>${ratio} 倍</b>。`,
      `<b>${name}</b> · In this drawing the detour is about <b>${ratio}×</b> as long as the direct route.`,
    ) + (t > 0.95 ? tr("最高的长颈鹿这一趟接近 5 米。", " Nearly 5 metres in the tallest giraffes.") : "");
    if (summary !== last) out.innerHTML = last = summary;
  }

  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    const next = Math.min(1, t + dt / 7);
    if (Math.round(t * 100) !== Math.round(next * 100)) sl.set(next);
    else {
      t = next;
      draw();
    }
    if (t >= 1) play.set(false);
  });
  draw();
}
