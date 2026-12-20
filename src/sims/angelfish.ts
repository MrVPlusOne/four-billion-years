// A growing angelfish, two ways. Top: the young fish's stripes treated as a
// drawing and scaled up with the body. Bottom: the stripes computed live by a
// one-dimensional activator–inhibitor model (Gierer–Meinhardt) on a body that
// grows by adding cells; when the gaps get too wide, new stripes appear in
// them, as Kondo and Asai saw in real fish.

import { C, animate, button, label, mix, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "./illustration";

const START = 32;
const END = 128;
const DU = 1;
const DV = 20;
const DECAY = 1.5;
const SIGMA = 0.1;
const DT = 0.01;
const STEPS_PER_SECOND = 16000;
/** Model time between added cells. */
const GROW_EVERY = 20;
const STRIPE = 1.4;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.69, 490, () => draw(), 1.12);
  const ctl = row(host);
  const play = playButton(ctl, false, (running) => { if (running && u.length === END) reset(); });
  button(ctl, tr("↺ 回到小鱼", "↺ Small fish"), () => {
    reset();
    play.set(false);
    draw();
  });
  const out = readout(host);

  let u: number[] = [];
  let v: number[] = [];
  let young: number[] = [];
  let clock = 0;
  let carry = 0;
  let un: number[] = [];
  let vn: number[] = [];
  let last = "";

  function relax(steps: number) {
    for (let k = 0; k < steps; k++) {
      const n = u.length;

      for (let i = 0; i < n; i++) {
        const ul = u[i ? i - 1 : 1];
        const ur = u[i < n - 1 ? i + 1 : n - 2];
        const vl = v[i ? i - 1 : 1];
        const vr = v[i < n - 1 ? i + 1 : n - 2];
        un[i] = u[i] + DT * (DU * (ul + ur - 2 * u[i]) + (u[i] * u[i]) / v[i] - u[i] + SIGMA);
        vn[i] = v[i] + DT * (DV * (vl + vr - 2 * v[i]) + DECAY * (u[i] * u[i] - v[i]));
      }
      [u, un] = [un, u];
      [v, vn] = [vn, v];
    }
  }
  function reset() {
    // Excite three interior peaks so both fish start with three visible
    // stripes. New cells still enter at random positions as the fish grows.
    u = Array.from({ length: START }, (_, i) => 1 - 0.06 * Math.cos(6 * Math.PI * i / (START - 1)));
    v = Array.from({ length: START }, () => 1);
    un.length = vn.length = START;
    relax(12000);
    young = u.slice();
    clock = carry = 0;
  }
  // Keep paint attached to the fish. Only the tail angle, size and white
  // ribbons move. Both fish use these same three small printing plates.
  const tail = plate(72, 120, c => fin(c, caudal));
  const base = plate(300, 164, flank);
  const overlay = plate(300, 164, detail);

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    const half = h / 2;
    const length = Math.min(END, u.length + clock / GROW_EVERY);
    const L = Math.min(w * 0.73, (half - 43) / 0.63) * length / END;
    const youngCount = stripes(young);
    const liveCount = stripes(u);
    for (const lane of [0, 1]) {
      const y = lane * half;
      label(ctx, lane ? tr("边长边形成", "New pattern as it grows") : tr("原图放大", "Scaled drawing"), 14, y + 20, { weight: 600, size: 14, halo: false });
      const count = lane ? liveCount : youngCount;
      label(ctx, tr(`${count} 条`, `${count} stripes`), w - 14, y + 20, { align: "right", weight: 600, size: 14, halo: false });
      fish(ctx, w / 2, y + half / 2 + 16, L, lane ? u : young);
    }
    ctx.fillStyle = C.machine;
    ctx.fillRect(14, half, w - 28, 1);
    const scale = (length / START).toFixed(1);
    const text = tr(`体长 ×${scale} · 原图 ${youngCount} 条，实时形成的花纹 ${liveCount} 条。`, `Length ×${scale} · Drawing ${youngCount} stripes · Growing pattern ${liveCount}.`);
    const tip = u.length === 2 * START && !play.isPlaying()
      ? tr("正好两倍长了。按播放继续。", "Twice as long. Press Play to continue.") : "";
    if (text + " " + tip !== last) out.textContent = last = text + " " + tip;
  }

  function fish(ctx: CanvasRenderingContext2D, x: number, y: number, L: number, pattern: number[]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(L / 250, L / 250);
    ctx.translate(-150, -82);
    const phase = (u.length - START + clock / GROW_EVERY) * 1.1;
    const width = 72 * (0.91 + 0.09 * Math.cos(phase));
    ctx.drawImage(tail, 72 - width, 0, width, 120);
    ctx.drawImage(base, 0, 0, 300, 164);
    ctx.save();
    ctx.clip(body);
    // Map a whole above-threshold run to one ribbon. The two lanes use the
    // same map, including fractional crossings between neighbouring samples.
    ctx.fillStyle = C.paper;
    let from = 0;
    for (let i = 0; i <= pattern.length; i++) {
      const prev = i > 0 && pattern[i - 1] > STRIPE;
      const next = i < pattern.length && pattern[i] > STRIPE;
      if (prev === next) continue;
      const k = i === 0 || i === pattern.length ? i : i - 0.5 + (STRIPE - pattern[i - 1]) / (pattern[i] - pattern[i - 1]);
      // End the pattern at the gill. Even a new stripe at the rightmost
      // cell must be visible instead of vanishing into the eye or mouth.
      const at = 84 + 133 * k / pattern.length;
      if (next) { from = at; continue; }
      ctx.beginPath();
      ctx.moveTo(from, 21);
      ctx.bezierCurveTo(from - 20, 56, from - 22, 102, from + 4, 146);
      ctx.lineTo(at + 4, 146);
      ctx.bezierCurveTo(at - 22, 102, at - 20, 56, at, 21);
      ctx.fill();
    }
    ctx.restore();
    ctx.drawImage(overlay, 0, 0, 300, 164);
    ctx.restore();
  }

  reset();
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    carry += dt * STEPS_PER_SECOND;
    const steps = Math.floor(carry);
    carry -= steps;
    relax(steps);
    clock += steps * DT;
    if (clock >= GROW_EVERY) {
      clock -= GROW_EVERY;
      const i = 1 + Math.floor(Math.random() * (u.length - 2));
      u.splice(i, 0, u[i]);
      v.splice(i, 0, v[i]);
      if (u.length === 2 * START || u.length >= END) { clock = 0; play.set(false); }
    }
    draw();
  });
  draw();
}

/** Number of stripes: runs of cells above the stripe threshold. */
function stripes(p: number[]): number {
  let n = 0;
  let on = false;
  for (const x of p) {
    const now = x > STRIPE;
    if (now && !on) n++;
    on = now;
  }
  return n;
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
