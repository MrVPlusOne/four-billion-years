// Keep the anatomy in one coordinate system. Resizing the browser must not
// change the illustrated ratio between the recurrent and direct routes.
import { stepPlayer } from "./step-player";
import { C, guide, arrow, button, circle, easeInOut, label, mix, readout, row, slider, stage, wash } from "./lib";
import { bloom, brushRandom, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";

const brown = mix(mix(C.energy, C.selfish, 0.38), C.ink, 0.47);
const ochre = mix(C.energy, C.paper, 0.56);
const blue = mix(C.membrane, C.machine, 0.45);

// The cutaway stays pale from the brain to the vessel. Its two sides carry
// different marks, fixed to the head and shoulder as the neck lengthens.
function coatImage() {
  return plate(160, 330, c => {
    const rng = brushRandom(115);
    const skin = new Path2D();
    skin.rect(0, 0, 160, 330);
    fill(c, skin, ochre);
    const spots = new Path2D();
    for (let row = -1; row < 15; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * 24 + (row % 2) * 12, y = row * 21;
        for (let i = 0; i < 6; i++) {
          const a = Math.PI * (i + 0.5) / 3;
          const r = 8.9 + 4.8 * rng();
          const u = x + r * Math.cos(a), v = y + r * Math.sin(a);
          if (!i) spots.moveTo(u, v);
          else spots.lineTo(u, v);
        }
        spots.closePath();
      }
    }
    fill(c, spots, brown);
    bloom(c, 90, 176, 44, 164, C.energy, 0.33, 22);
    bloom(c, 124, 321, 74, 52, C.ink, 0.28, 71);
    grain(c, skin, 0.86);
  });
}

function shoulder() {
  return plate(216, 115, c => {
    const skin = new Path2D();
    skin.rect(0, 0, 216, 115);
    bloom(c, 64, 41, 60, 58, blue, 0.42, 13);
    bloom(c, 100, 49, 57, 32, C.membrane, 0.26, 57);
    bloom(c, 83, 88, 100, 23, C.water, 0.72, 57);
    c.globalCompositeOperation = "source-atop";
    grain(c, skin, 0.68);
    c.globalCompositeOperation = "source-over";
    const scales = new Path2D();
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 10 - j; i++) {
        const x = 29 + i * 10 + (j % 2) * 5, y = 34 + j * 9 + 4 * Math.cos(i * 0.47);
        scales.moveTo(x, y - 4.5);
        scales.quadraticCurveTo(x - 7, y, x, y + 4.5);
      }
    }
    line(c, scales, wash(C.ink, 0.6), 0.72);
  });
}

function heartImage() {
  return plate(56, 46, c => {
    const heart = new Path2D("M28 8C19 2 9 7 5 15C-1 28 20 40 36 40Q43 39 48 25C55 7 42 3 35 8Q32 5 28 8Z");
    fill(c, heart, mix(C.selfish, C.paper, 0.28));
    c.save();
    c.clip(heart);
    bloom(c, 24, 16, 35, 21, C.selfish, 0.83, 32);
    bloom(c, 37, 34, 24, 16, C.ink, 0.4, 13);
    grain(c, heart, 0.58);
    const cuts = new Path2D();
    for (let i = 0; i < 7; i++) {
      cuts.moveTo(1 + i * 4, 13);
      cuts.quadraticCurveTo(5 + i * 4, 27, 23 + i * 3, 36);
    }
    hatch(c, heart, cuts, wash(C.paper, 0.72));
    c.restore();
    line(c, heart, mix(C.selfish, C.ink, 0.46));
  });
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.78, 500, draw, 1.33);
  const coat = coatImage(), flank = shoulder(), heart = heartImage();
  const face = plate(150, 85, c => {
    const area = new Path2D();
    area.rect(0, 0, 150, 85);
    bloom(c, 61, 31, 55, 23, C.energy, 0.44, 92);
    bloom(c, 114, 68, 34, 25, brown, 0.44, 12);
    bloom(c, 77, 39, 13, 10, C.paper, 0.9, 32);
    grain(c, area, 0.57);
  });
  const ctl = row(host);
  ctl.style.columnGap = "5px";
  let t = 0;
  let last = "";
  const play = stepPlayer(ctl, false, (on) => {
    if (on && t === 1) sl.set(0);
  });
  const names = [tr("鱼一样的祖先", "Fish-like ancestor"), tr("短颈", "Short neck"), tr("长颈鹿", "Giraffe")];
  const stops = [0, 0.38, 1];
  stops.forEach((v, i) =>
    button(ctl, [tr("鱼形祖先", "Fish"), tr("短颈", "Short neck"), tr("长颈鹿", "Giraffe")][i], () => {
      play.set(false);
      sl.set(v);
    }));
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
    const fish = Math.max(0, 1 - t * 4);
    const giraffe = easeInOut((t - 0.42) / 0.5);
    const skin = mix(C.water, C.energy, 0.06 + giraffe * 0.15);
    const edge = mix(C.inkSoft, brown, giraffe);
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
    const shape = (d: string, fill: string, stroke = edge) => {
      const path = new Path2D(d);
      ctx.fillStyle = fill;
      ctx.fill(path);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke(path);
    };
    // A cutaway, with the back on the left and the throat on the right.
    if (fish) {
      ctx.globalAlpha = fish;
      ctx.save();
      ctx.translate(0, vy);
      const fins = new Path2D("M55 18Q25 12 10 -12Q6 4 17 30Q6 45 10 69Q37 49 50 46Z M73 1L64 -29Q92 -31 118 -6Z");
      fill(ctx, fins, mix(C.water, blue, 0.41));
      line(ctx, fins, edge);
      const rays = new Path2D();
      for (let i = 0; i < 15; i++) {
        rays.moveTo(49, 28 + (i - 7));
        rays.lineTo(6, -14 + i * 6.3);
        rays.moveTo(88 + i * 2.4, -2);
        rays.lineTo(54 + i * 3.6, -36);
      }
      hatch(ctx, fins, rays, blue);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    const back = 125 - t * 16 - fish * 24;
    const base = 127 - t * 24 - fish * 28;
    const body = `M133 72 Q${back} ${(vy + 38) / 2} ${base} ${vy - 28} Q${105 - 7 * fish} ${vy - 18} 90 ${vy - 11}
      Q30 ${vy - 1} 29 ${vy + 56} Q97 ${vy + 74} 176 ${vy + 64}
      Q213 ${vy + 57} 202 ${vy + 18} L195 98Z`;
    shape(body, skin);
    ctx.save();
    ctx.clip(new Path2D(body));
    ctx.globalAlpha = 1 - giraffe;
    ctx.drawImage(flank, 0, vy - 38, 216, 115);
    ctx.globalAlpha = giraffe;
    // Clip the pattern at the cut, never across the route the reader follows.
    ctx.drawImage(coat, -19, 70, 154, 330);
    ctx.globalAlpha = 1;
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
      // A short mane follows the same quadratic as the back of the neck.
      ctx.beginPath();
      for (let i = 0; i < 73; i++) {
        const a = i / 73, b = 1 - a;
        const x = 133 * b * b + 2 * back * a * b + base * a * a;
        const y = 72 * b * b + (vy + 38) * a * b + (vy - 28) * a * a;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 6 - 1.5 * Math.sin(i * 1.42), y - 4.2);
      }
      ctx.strokeStyle = brown;
      ctx.lineWidth = 1.45;
      ctx.stroke();
      shape("M151 49L146 18Q139 9 148 6Q156 4 155 16L162 47Z", ochre);
      shape("M175 46L181 14Q178 5 186 6Q196 8 189 17L185 46Z", ochre);
      shape("M143 51Q124 16 91 26Q101 57 143 58Z", ochre);
      shape("M189 49Q207 21 235 32Q224 54 189 56Z", ochre);
      fill(ctx, "M139 51Q109 29 101 32Q110 51 139 51M195 50Q212 33 227 37Q219 46 195 50", brown);
      fill(ctx, "M146 17Q139 9 148 6Q156 4 155 16Z M181 14Q178 5 186 6Q196 8 189 17Z", brown);
      line(ctx, "M150 19L154 38M185 17L181 38M128 52Q112 48 105 41M201 49L221 40", wash(C.ink, 0.57), 0.85);
      ctx.globalAlpha = 1;
    }
    const nose = 222 + 34 * giraffe + 6 * fish;
    const skull = new Path2D(`M134 88C105 51 143 33 178 39Q202 39 209 61
      Q${nose - 13} ${76 - fish * 10} ${nose - 6} 80Q${nose + 7} 83 ${nose} 96Q${nose - 2} 108 ${nose - 14} 105
      L204 ${100 + fish * 6}Q181 114 157 99`);
    fill(ctx, skull, skin);
    ctx.save();
    ctx.clip(skull);
    ctx.globalAlpha = 0.22 + 0.78 * giraffe;
    ctx.drawImage(face, 117, 31, 150, 85);
    ctx.restore();
    line(ctx, skull, edge);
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
    circle(ctx, 195, 65, 5.3 + fish);
    ctx.fillStyle = ochre;
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = edge;
    ctx.stroke();
    ctx.fillStyle = C.ink;
    circle(ctx, 195, 65, 3.7 + 0.5 * fish);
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
    if (fish) {
      ctx.globalAlpha = fish;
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
    ctx.drawImage(heart, 126, vy + 23, 56, 46);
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
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = C.inkSoft;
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
    const phase = t < 0.15 ? 0 : t < 0.55 ? 1 : 2;
    const name = names[phase];
    const route = [
      tr("神经从通往鳃的血管下面绕过去，没绕多远。", "The nerve loops under a vessel to the gills. It’s a short detour."),
      tr("心脏和大血管移进胸腔，勾在血管下的神经也被带了下去。", "As the heart and vessel move down into the chest, the nerve stays hooked under the vessel."),
      tr("脖子越长，神经往下再折回喉咙的路也越长。", "The longer the neck, the further the nerve travels down and back up to the voice box."),
    ][phase];
    const summary = tr(
      `<b>${name}</b> · ${route}图上绕过血管的路约是直线的 <b>${ratio} 倍</b>。`,
      `<b>${name}</b> · ${route} In this drawing the detour is about <b>${ratio}×</b> as long as the direct route.`,
    ) + (t > 0.95 ? tr("最高的长颈鹿这一趟接近 5 米。", " Nearly 5 metres in the tallest giraffes.") : "");
    if (summary !== last) out.innerHTML = last = summary;
  }

  play.animate(host, (dt) => {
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
  guide(el, (_, percent) => {
    play.set(false);
    sl.set(percent / 100);
  });
}
