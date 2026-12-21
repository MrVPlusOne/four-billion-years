// The fish, the two unrolled strips and the time plot all sample the same
// field. Moving the freeze point only changes which past frame is copied.
import { stepPlayer } from "./step-player";
import { C, arrow, button, guide, label, markRestart, mix, readout, reducedMotion, row, stage, stagePoint, stepText } from "./lib";
import { tr } from "../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "./illustration";
import { duration, H, lengthAt, margin, midline, Skin, threshold, W } from "./angelfish-model";

const span = W - 2 * margin;
const tint = (u: number) => Math.max(0, Math.min(1, 0.5 + (u - threshold) / 0.15));

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  // The phone article normally moves the step above a direct canvas.
  // Keep it there when the canvas is inside the draggable plate as well.
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const figure = row(host, "experiment-plate");
  const s = stage(figure, 0.88, 565, resize, 1.43);
  const { canvas, ctx } = s;
  // Only the history strip takes vertical drags. The fish above it can
  // still be scrolled past with the same thumb.
  const scrub = document.createElement("div");
  scrub.style.position = "relative";
  scrub.style.touchAction = "pinch-zoom";
  canvas.after(scrub);
  const base = plate(300, 164, c => { fin(c, caudal); flank(c); });
  const overlay = plate(300, 164, detail);
  const active = mask(), copy = mask();
  const history = document.createElement("canvas");
  history.width = 8 * span;
  history.height = duration + 1;
  const plot = history.getContext("2d")!;
  const scan = plot.createImageData(history.width, 1);
  const frames = new Float32Array((duration + 1) * W * H);
  const starts: { x: number; frame: number }[] = [];
  const notes = [
    tr("小鱼有三道白纹，先盯住相邻两道之间的蓝色空隙。",
      "Find the three white bands and watch the blue gap between two of them."),
    tr("鱼皮拉开了，两道白纹之间的空隙也跟着变宽。",
      "As the skin stretches, the gap between the white bands widens."),
    tr("看鱼背上新冒出的半截白纹，底下的鱼腹还蓝着。",
      "White streaks appear near the back while the belly below is still blue."),
    tr("沿白线往回找，圈里的线头是新纹插入的地方，分叉才会连着旧线。",
      "The circles mark where new stripes start, while a fork would lead back to an old stripe."),
  ];
  let skin: Skin;
  let step = 0, frozen = 0, partial = 0, carry = 0;
  let continuous = false, reading = false;
  const still = reducedMotion();
  const ctl = row(host);
  ctl.style.columnGap = "6px";
  const play = stepPlayer(ctl, false, running => {
    if (!running) return;
    if (skin.frame === duration) reset();
    continuous = true;
    reading = false;
  });
  const next = button(ctl, "", () => {
    if (skin.frame === duration) {
      play.set(false);
      reset();
    } else {
      play.set(true);
      continuous = false;
    }
  }, "btn-primary");
  const freeze = button(ctl, "", () => freezeAt(step === 3 ? partial : skin.frame));
  next.dataset.action = "advance";
  freeze.dataset.action = "freeze";
  scrub.dataset.action = "history";
  for (const b of ctl.querySelectorAll("button")) {
    b.style.minHeight = "40px";
    b.style.paddingInline = "9px";
  }
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", tr("对比鱼身上的花纹和停笔的副本，下方逐行记录鱼身中部的花纹。用上下键选停笔时刻。",
    "Fish, live skin and a frozen copy. Each row below records the middle of the fish. Use up and down to choose when to freeze."));

  function reset() {
    skin = new Skin();
    step = partial = carry = 0;
    reading = false;
    starts.length = 0;
    plot.clearRect(0, 0, history.width, history.height);
    record();
    freezeAt(0);
    narrate();
  }

  function narrate() {
    out.textContent = stepText(step + 1, notes.length) + " · " + notes[step];
    next.textContent = step === 3 ? tr("从头看", "Start over") : tr("下一步", "Next");
    markRestart(next, step === 3);
    freeze.textContent = step === 3 ? tr("留半截", "Half stripe") : tr("此刻停笔", "Freeze now");
  }

  function freezeAt(frame: number) {
    frozen = Math.max(0, Math.min(skin.frame, Math.round(frame)));
    copy.update(frames, frozen * W * H);
    const size = lengthAt(frozen).toFixed(2);
    freeze.setAttribute("aria-description", tr(`副本在体长 ${size} 倍时停笔`, `Copy frozen at ${size} times the initial length`));
    draw();
  }

  // Record one real midline, centred and scaled to its length at this time.
  // A detached start crosses threshold with no white neighbour in the last
  // scan. A widening edge or a branch connected to a stripe doesn't qualify.
  function record() {
    const { u, frame } = skin;
    const offset = frame * W * H;
    frames.set(u, offset);
    const row = midline * W;
    const zoom = lengthAt(frame);
    if (frame) {
      for (let x = margin; x < W - margin; x++) {
        const i = row + x, prev = offset - W * H + i;
        if (u[i] < threshold || u[i] < u[i - 1] || u[i] < u[i + 1]) continue;
        if (Math.max(frames[prev - 1], frames[prev], frames[prev + 1]) >= threshold) continue;
        starts.push({ frame, x: 0.5 + ((x - margin + 0.5) / span - 0.5) * zoom / 2 });
      }
    }
    const pixels = scan.data;
    for (let j = 0; j < history.width; j++) {
      const part = 0.5 + ((j + 0.5) / history.width - 0.5) * 2 / zoom;
      const pos = j * 4;
      if (part < 0 || part > 1) { pixels[pos + 3] = 0; continue; }
      const x = margin - 0.5 + part * span;
      const k = Math.floor(x);
      const value = tint(u[row + k] + (x - k) * (u[row + k + 1] - u[row + k]));
      for (let c = 0; c < 3; c++) pixels[pos + c] = darkInk[c] + (lightInk[c] - darkInk[c]) * value;
      pixels[pos + 3] = 255;
    }
    plot.putImageData(scan, 0, frame);
  }

  function advance() {
    skin.advance();
    record();
    // The middle stop waits for a band to reach partway down the flank.
    // None of the observations below feed back into either reaction.
    if (skin.frame === duration) step = 3;
    else if (step === 0 && lengthAt(skin.frame) >= 1.4) step = 1;
    else if (step === 1 && skin.bands(14) > 3) { step = 2; partial = skin.frame; }
    else return false;
    narrate();
    if (step === 3 || !continuous) play.set(false);
    else reading = true;
    carry = 0;
    return true;
  }

  const tank = () => Math.round(s.h * 0.43);
  const band = () => Math.round(s.h * 0.145);
  const top = () => tank() + 2 * band() + 30;

  function resize() {
    const height = s.h - top() + 15;
    scrub.style.height = `${height}px`;
    scrub.style.marginTop = `-${height}px`;
    draw();
  }

  function draw() {
    const { w, h } = s;
    const t = tank();
    const zoom = lengthAt(skin.frame);
    const height = band();
    const end = h - 13, start = top(), width = w - 62;
    const right = { align: "right", halo: false } as const;
    active.update(skin.u, 0);
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, t);
    label(ctx, tr("神仙鱼", "Angelfish"), 12, 17, { weight: 600, size: 14, halo: false });
    label(ctx, tr(`体长 ${zoom.toFixed(2)} 倍`, `Length ${zoom.toFixed(2)}×`), w - 12, 17, { ...right, weight: 600, size: 14 });
    const scale = Math.min((w - 16) / 300, (t - 27) / 164) * zoom / 2;
    ctx.save();
    ctx.translate(w / 2, (t + 24) / 2);
    ctx.scale(scale, scale);
    ctx.translate(-150, -82);
    ctx.drawImage(base, 0, 0, 300, 164);
    ctx.save();
    ctx.clip(body);
    ctx.drawImage(active.image, 78, 25, 144, 112);
    ctx.restore();
    ctx.drawImage(overlay, 0, 0, 300, 164);
    ctx.restore();

    ctx.fillStyle = C.paper;
    ctx.fillRect(0, t, w, h - t);
    const len = (w - 28) * zoom / 2, left = (w - len) / 2;
    const size = lengthAt(frozen).toFixed(2);
    label(ctx, tr("鱼皮上的花纹", "Live skin"), 12, t + 14, { weight: 600 });
    label(ctx, tr("尾 → 头", "Tail → head"), w - 12, t + 14, right);
    label(ctx, tr(`副本 · ${size} 倍时停笔`, `Copy frozen at ${size}×`), 12, t + height + 14, { weight: 600 });
    label(ctx, tr("只拉伸", "Stretch only"), w - 12, t + height + 14, right);
    for (const i of [0, 1]) {
      const y = t + 26 + i * height;
      ctx.fillStyle = midnight;
      ctx.fillRect(left, y, len, height - 29);
      ctx.drawImage(i ? copy.image : active.image, left, y, len, height - 29);
      if (!i) {
        const m = y + (height - 29) / 2;
        arrow(ctx, left - 10, m, left + 4, m, C.energy, 2);
        arrow(ctx, left + len + 10, m, left + len - 4, m, C.energy, 2);
      }
    }
    label(ctx, tr("每次取中间一排 ↓", "Middle row over time ↓"), 12, start - 15, { weight: 600 });
    label(ctx, tr("拖动选停笔时刻", "Drag to freeze"), w - 12, start - 15, right);
    label(ctx, tr("1 倍", "1×"), 10, start + 5, { size: 11 });
    label(ctx, tr("2 倍", "2×"), 10, end - 5, { size: 11 });
    ctx.fillStyle = C.water;
    ctx.fillRect(34, start, width, end - start);
    ctx.drawImage(history, 34, start, width, end - start);
    for (const p of starts) {
      const x = 34 + width * p.x, y = start + (end - start) * p.frame / duration;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.strokeStyle = C.energy;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const at = Math.round(start + (end - start) * frozen / duration);
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(34, at); ctx.lineTo(w - 20, at);
    ctx.strokeStyle = C.energy; ctx.lineWidth = 2; ctx.stroke();
    ctx.setLineDash([]);
    dot(ctx, w - 17, at, 6, C.ink);
    dot(ctx, w - 17, at, 4.5, C.energy);
  }

  function seek(e: PointerEvent) {
    const [, y] = stagePoint(s, e);
    freezeAt(duration * (y - top()) / (s.h - 13 - top()));
  }
  scrub.addEventListener("pointerdown", e => {
    scrub.setPointerCapture(e.pointerId);
    seek(e);
  });
  scrub.addEventListener("pointermove", e => { if (scrub.hasPointerCapture(e.pointerId)) seek(e); });
  canvas.addEventListener("keydown", e => {
    if (e.key === "ArrowUp") freezeAt(frozen - 4);
    else if (e.key === "ArrowDown") freezeAt(frozen + 4);
    else if (e.key === "Home") freezeAt(0);
    else if (e.key === "End") freezeAt(skin.frame);
    else return;
    e.preventDefault();
  });

  reset();
  resize();
  // One growth history. After the fish reaches full length only the
  // copy's freeze time moves, so scrubbing never changes the live skin.
  guide(el, (half, tick, previous) => {
    if (previous < 0) {
      play.set(false);
      continuous = false;
      reset();
    }
    while (skin.frame < Math.min(tick, duration)) advance();
    freezeAt(half ? partial : Math.max(0, tick - duration));
  });
  play.animate(host, dt => {
    if (!play.isPlaying()) return;
    if (reading) { reading = !play.read(dt); return; }
    if (still) {
      const limit = performance.now() + 5;
      while (performance.now() < limit) {
        if (advance()) { draw(); return; }
      }
      return;
    }
    carry += dt * 36;
    if (carry < 1) return;
    while (carry >= 1) {
      carry--;
      if (advance()) break;
    }
    draw();
  });
}

// Interpolate the signed activity first, then sharpen its white contour.
function mask() {
  const image = document.createElement("canvas");
  image.width = span * 3;
  image.height = H * 2;
  const ctx = image.getContext("2d")!;
  const pixels = ctx.createImageData(image.width, image.height);
  const d = pixels.data;
  for (let i = 0; i < d.length; i += 4) d.set(lightInk, i);
  function update(data: Float32Array, offset: number) {
    let pos = 3;
    for (let j = 0; j < image.height; j++) {
      const y = j * (H - 1) / (image.height - 1);
      const k = Math.floor(y);
      const row = offset + k * W, below = k === H - 1 ? row : row + W;
      for (let i = 0; i < image.width; i++) {
        const x = margin - 0.5 + (i + 0.5) / 3;
        const p = Math.floor(x);
        const a = data[row + p] + (x - p) * (data[row + p + 1] - data[row + p]);
        const b = data[below + p] + (x - p) * (data[below + p + 1] - data[below + p]);
        d[pos] = 255 * tint(a + (y - k) * (b - a));
        pos += 4;
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }
  return { image, update };
}

const body = new Path2D(
  "M57 76 C80 71 91 52 117 42 C151 27 180 22 211 26 C238 30 253 42 263 58 Q272 73 284 74 Q294 73 291 78 L289 80 Q294 82 287 85 L282 86 Q278 87 270 97 C250 119 232 128 205 133 Q156 143 115 125 C89 115 80 98 58 94Z",
);
const dorsal = new Path2D(
  "M74 78 C77 54 67 38 44 28 Q29 19 50 22 Q65 23 75 20 Q88 19 98 16 Q111 17 119 14 Q131 14 138 11 Q145 12 154 8 Q161 12 168 7 Q174 12 181 7 Q187 12 194 9 Q198 15 206 13 Q210 20 218 18 Q219 23 230 25 L228 27 L244 39 L197 52Z",
);
const anal = new Path2D(
  "M73 92 C81 122 52 135 45 144 Q41 150 62 145 Q78 143 94 147 Q103 147 111 150 Q121 149 128 152 Q138 150 145 151 Q167 146 194 129 L115 107Z",
);
const caudal = new Path2D(
  "M70 77 C44 76 34 56 15 56 Q11 63 12 65 Q9 67 10 72 Q6 75 8 81 Q4 86 7 89 Q5 95 9 98 Q8 102 12 106 Q11 109 16 114 C34 112 51 93 68 96Z",
);
const pelvic = new Path2D("M209 124Q200 142 146 158Q176 145 179 134L168 137L186 120Z");
const pectoral = new Path2D(
  "M216 90 C204 90 185 100 172 111 Q175 114 180 114 Q184 117 187 116 Q193 118 196 116 Q200 118 205 114 Q211 111 218 97Z",
);
const blue = C.membrane;
const midnight = mix(blue, C.ink, 0.57);
const darkInk = midnight.match(/[0-9]+/g)!.map(Number);
const lightInk = [1, 3, 5].map(i => parseInt(C.paper.slice(i, i + 2), 16));
const cool = mix(blue, C.water, 0.52);
const ochre = mix(C.energy, C.ink, 0.23);

// Pigment pools against the fin edge. Each family of engraved rays fans
// out from its actual attachment, with a lighter stroke toward the margin.
function fin(c: Pen, shape: Path2D) {
  const rng = brushRandom(41);
  fill(c, shape, mix(C.paper, C.energy, 0.42));
  c.save();
  c.clip(shape);
  bloom(c, 122, 49, 138, 32, blue, 0.78, 15);
  bloom(c, 144, 127, 117, 16, midnight, 0.81, 32);
  bloom(c, 44, 87, 33, 23, blue, 0.95, 29);
  line(c, "M28 23Q67 29 139 15Q193 5 227 31 M35 148Q76 140 113 149Q151 152 184 132 M17 56Q3 87 16 114", C.energy, 4);
  const rays = shape === caudal ? 28 : 42;
  for (let i = 0; i <= rays; i++) {
    const t = (i + 0.33 * rng()) / rays;
    const start = 75 + 154 * t, end = 23 + t * 204;
    const d = shape === dorsal
      ? `M${start} ${73 - t * 25}Q${start - 7 - 11 * t} ${29 + t * 7} ${end} ${10 + 16 * t ** 5}`
      : shape === caudal
      ? `M70 ${82 + t * 8}Q35 ${69 + t * 34} 0 ${45 + t * 79}`
      : shape === anal
      ? `M${80 + t * 113} ${98 + t * 24}Q${83 + t * 92} 131 ${34 + t * 131} 160`
      : `M${187 + 25 * t} 122 Q190 144 ${125 + t * 42} 161`;
    c.globalAlpha = 0.49 + rng() * 0.46;
    line(c, d, midnight, 0.5 + rng() * 0.46);
  }
  c.globalAlpha = 1;
  grain(c, shape, 0.7);
  c.restore();
  line(c, shape, midnight, 0.88);
}

function flank(c: Pen) {
  for (const shape of [dorsal, anal, pelvic]) fin(c, shape);
  fill(c, body, cool);
  c.save();
  c.clip(body);
  for (const [x, y, rx, ry, colour, a] of [
    [139, 65, 111, 53, blue, 0.9],
    [215, 47, 61, 32, midnight, 0.89],
    [108, 96, 73, 24, midnight, 0.78],
    [178, 91, 56, 42, blue, 0.94],
    [240, 100, 41, 28, C.paper, 0.41],
    [243, 45, 39, 14, C.energy, 0.87],
    [160, 30, 78, 18, midnight, 0.92],
    [267, 84, 24, 21, C.energy, 0.82],
    [199, 141, 116, 26, C.paper, 0.75],
  ] as const)
    bloom(c, x, y, rx, ry, colour, a, x);
  grain(c, body);
  c.restore();
}

function detail(c: Pen) {
  const rng = brushRandom(779);
  c.save();
  c.clip(body);
  for (let j = -9; j <= 10; j++) {
    for (let i = 0; i < 24; i++) {
      const x = 67 + i * 5.84 + (j % 2) * 2.92 + rng() * 0.83;
      const y = 83 + j * 4.9 + 10 * Math.cos((x - 37) / 43) + rng() * 0.79;
      if (x > 214 || rng() < 0.34) continue;
      c.globalAlpha = 0.18 + rng() * 0.37;
      line(c, `M${x} ${y}q-4.6 2.8 .1 5.2`, y > 91 ? C.ink : C.paper, 0.59);
    }
  }
  c.globalAlpha = 1;
  line(c, "M51 80C107 58 164-2 251 48", C.energy, 1.65);
  line(c, "M60 89C107 126 178 150 240 116", C.paper, 0.88);
  // The gill edge, opercular spine and fins are separate from the pale bands.
  fill(c, "M230 46Q206 76 221 102L200 117L225 111Q243 105 257 85L246 57Z", blue + "75");
  const gill = "M231 46Q208 71 224 99L202 116L227 107Q244 99 247 90";
  line(c, gill, C.ink, 1.3);
  line(c, "M231 52Q216 80 231 95L219 106", midnight, 0.78);
  for (let i = 0; i < 34; i++) {
    const a = rng() * Math.PI * 2,
      r = 13 + rng() * 13;
    dot(c, 248 + r * Math.cos(a), 69 + r * Math.sin(a), 0.29 + rng() * 0.58, i % 3 ? C.paper : C.ink);
  }
  fill(c, pectoral, C.energy + "cd");
  for (let i = 0; i < 10; i++) {
    line(c, `M215 ${92 + i * 0.55}Q203 ${97 + i * 1.7} ${174 + i * 3.1} ${110 + 5 * Math.sin(i / 3)}`, ochre, 0.57);
  }
  line(c, pectoral, C.ink, 0.9);
  fill(c, "M259 68Q277 78 294 73L296 86Q267 92 251 108Q265 87 259 68Z", mix(C.energy, C.paper, 0.49));
  line(c, "M272 83Q277 78 282 80L294 79M272 88Q280 83 288 85", C.ink, 1.08);
  dot(c, 270, 75, 1.04, C.ink);
  line(c, "M233 62Q246 48 261 66", C.ink, 0.96);
  dot(c, 248, 69, 9.8, C.ink);
  dot(c, 248, 69, 8.45, C.energy);
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14;
    line(c, `M${248 + Math.cos(a) * 6} ${69 + Math.sin(a) * 6}l${Math.cos(a) * 2.43} ${Math.sin(a) * 2.43}`, C.ink, 0.47);
  }
  line(c, "M239 74Q248 84 258 71M241 78Q248 85 256 76", midnight, 0.66);
  dot(c, 249, 69, 5.8, C.ink);
  dot(c, 251, 66, 1.45, C.paper);
  c.restore();
  line(c, body, midnight, 1.04);
}
