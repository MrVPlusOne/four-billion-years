// Scaling an animal from a 2 g shrew to a 4 t elephant. The heart beats at
// the rate typical for that body mass; readouts give the energy burned per
// kilogram (Kleiber), the typical lifespan and the heartbeats in a lifetime.
// "Burn like a mouse" keeps a mouse's energy use per kilogram and shows how
// much more heat each square centimetre of skin would have to shed.

import { C, NARROW, animate, circle, label, mix, playButton, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

const MOUSE = 0.02;
/** Heart rate in beats per minute for a mass in kg (Stahl 1967). */
const heartRate = (m: number) => 241 * m ** -0.25;
/** Typical lifespan in years for a mammal of mass m kg (a common allometric fit). */
const lifespan = (m: number) => 11.8 * m ** 0.2;
/** Resting energy use in kcal per day (Kleiber). */
const kleiber = (m: number) => 70 * m ** 0.75;

const LANDMARKS: [number, string, string][] = [
  [0.002, "鼩鼱", "shrew"],
  [0.02, "小鼠", "mouse"],
  [3.5, "猫", "cat"],
  [70, "人", "human"],
  [500, "马", "horse"],
  [4000, "大象", "elephant"],
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.56, 410, () => draw(), 1.12);
  const ctl = row(host);
  const play = playButton(ctl, true);
  let logM = Math.log10(MOUSE);
  let mouseBurn = false;
  const range = slider(ctl, {
    label: tr("体重", "Mass"),
    min: Math.log10(0.002),
    max: Math.log10(4000),
    step: 0.01,
    value: logM,
    fmt: (v) => massLabel(10 ** v),
    onInput: (v) => { logM = v; draw(); },
  });
  range.input.parentElement!.style.flex = "1 1 185px";
  range.input.style.cssText = "flex:1;min-width:65px;width:0";
  segmented(ctl, "", [
    { label: tr("真实的动物", "real animals"), value: false },
    { label: tr("照小鼠那样烧", "burn like a mouse"), value: true },
  ], mouseBurn, (v) => { mouseBurn = v; draw(); });
  const out = readout(host);
  let phase = 0;
  let seconds = 0;

  // These silhouettes mark reference masses on the slider. Their dimensions
  // are deliberately independent of mass so the tiny heartbeat stays visible.
  const mouse = new Path2D("M-40 11 C-40 -6 -18 -25 4 -15 Q27 -12 41 8 Q33 16 20 15 L23 20 H13 L9 15 H-13 L-9 20 H-26 Q-40 19 -40 11 Z");
  const cat = new Path2D("M-36 2 Q-34 -14 -15 -13 L11 -12 L18 -21 L17 -35 L27 -28 L37 -37 L38 -23 Q44 -10 28 -7 L21 4 L23 26 H14 L10 9 H-12 L-24 25 H-34 L-28 12 Q-36 9 -36 2 Z");
  const human = new Path2D("M-10 -21 Q0 -25 10 -21 L21 4 L17 6 L9 -9 L9 5 L13 37 H6 L0 11 L-6 37 H-13 L-9 5 L-9 -9 L-17 6 L-21 4 Z");
  const horse = new Path2D("M-35 -6 Q-35 -15 -24 -15 L5 -13 L23 -33 L27 -39 L30 -32 L43 -17 L39 -11 L26 -16 L20 3 L24 31 H18 L11 6 L-13 6 L-26 16 L-25 31 L-31 31 L-33 14 L-29 4 Q-39 1 -35 -6 Z");
  const elephant = new Path2D("M-38 2 Q-48 -27 -16 -28 L16 -28 Q33 -34 39 -18 L45 12 Q47 25 53 16 Q56 34 43 29 Q37 28 32 1 L23 1 L22 30 H10 L7 8 L-14 8 L-16 30 H-28 L-29 10 Z");
  const icons = [
    { body: mouse, heart: [10, 2], eye: [30, 3] },
    { body: mouse, heart: [10, 2], eye: [30, 3] },
    { body: cat, heart: [11, -4], eye: [33, -19] },
    { body: human, heart: [1, -11], eye: null },
    { body: horse, heart: [10, -5], eye: [31, -24] },
    { body: elephant, heart: [9, -6], eye: [32, -13] },
  ];
  function coat(color: string) {
    const g = s.ctx.createLinearGradient(0, -28, 0, 28);
    g.addColorStop(0, mix(color, C.ink, 0.14));
    g.addColorStop(0.39, mix(color, C.paper, 0.25));
    g.addColorStop(0.67, mix(color, C.paper, 0.58));
    g.addColorStop(1, color);
    return g;
  }
  const silhouette = coat(C.machine);
  const innerEar = mix(C.paper, C.proton, 0.29);
  const heatColor = coat(C.proton);
  const tusk = new Path2D("M 30 -3 Q 33 5 42 1 Q 39 8 33 7 Q 29 6 27 0");
  const wrinkles = new Path2D("M-23 19 L-18 19 M13 21 L20 21 M38 9 L42 8 M39 13 L43 12 M-32 -8 Q-36 -4 -32 3");
  let last = "";

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const m = 10 ** logM;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const perKg = mouseBurn ? kleiber(MOUSE) / MOUSE : kleiber(m) / m;
    const heat = ((perKg * m) / m ** (2 / 3)) / (kleiber(MOUSE) / MOUSE ** (2 / 3));
    const hot = mouseBurn && heat > 2;
    const hr = heartRate(m);
    const life = lifespan(m);
    const beats = hr * 60 * 24 * 365.25 * life;
    const animal = nearest(m);
    const icon = icons[animal];
    const ax = narrow ? w * 0.266 : w * 0.235;
    const ay = narrow ? h * 0.207 : h * 0.417;
    const size = narrow ? w * 0.00345 : w * 0.00315;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(size, size);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = hot ? heatColor : silhouette;
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 1.5 / size;
    if (animal !== 3) {
      ctx.beginPath();
      ctx.moveTo(-33, animal < 2 ? 6 : -8);
      if (animal < 2) ctx.bezierCurveTo(-61, 4, -41, 31, -64, 20);
      else if (animal === 2) ctx.bezierCurveTo(-55, 0, -52, -34, -43, -31);
      else ctx.quadraticCurveTo(-49, -19, -46, 17);
      ctx.lineWidth = animal === 2 || animal === 4 ? 4 : 1.6;
      ctx.stroke();
    }
    ctx.lineWidth = 1.5 / size;
    ctx.fill(icon.body);
    ctx.stroke(icon.body);
    if (animal === 3) {
      circle(ctx, 0, -32, 7);
      ctx.fill();
      ctx.stroke();
    } else if (animal <= 1 || animal === 5) {
      circle(ctx, animal === 5 ? 16 : 14, animal === 5 ? -18 : -12, animal === 5 ? 12 : animal === 0 ? 5 : 9);
      ctx.fill();
      ctx.stroke();
    }
    if (animal < 2) {
      ctx.fillStyle = hot ? C.paper : innerEar;
      circle(ctx, 14, -12, animal === 0 ? 3.3 : 6.3);
      ctx.fill();
    }
    if (animal === 5) {
      ctx.fillStyle = C.paper;
      ctx.fill(tusk);
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 0.85;
      ctx.stroke(tusk);
      ctx.stroke(wrinkles);
    }
    if (animal <= 2) {
      ctx.strokeStyle = C.inkSoft;
      ctx.lineWidth = 0.65;
      const sy = animal < 2 ? 8 : -10;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(32, sy);
        ctx.lineTo(49, sy + k * 4 + 2);
        ctx.stroke();
      }
    }
    if (icon.eye) {
      circle(ctx, icon.eye[0], icon.eye[1], 1.65);
      ctx.fillStyle = C.ink;
      ctx.fill();
      ctx.fillStyle = C.card;
      circle(ctx, icon.eye[0] - 0.5, icon.eye[1] - 0.5, 0.55);
      ctx.fill();
    }
    if (hot) {
      ctx.strokeStyle = C.proton;
      for (let i = 0; i < 3; i++) {
        const puff = (seconds * 0.68 + i / 3) % 1;
        ctx.globalAlpha = 0.25 + 0.75 * Math.sin(puff * Math.PI);
        const x = -27 + 9 * i;
        const y = (animal < 3 ? -18 : -30) - 10 * puff;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 6, y - 5, x - 5, y - 9, x, y - 15);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    // A quick contraction then a slower refill. The rate is capped at 600/min.
    const beat = Math.max(0, Math.sin(phase * Math.PI * 2)) ** 2;
    ctx.fillStyle = C.proton;
    ctx.strokeStyle = C.card;
    ctx.lineWidth = 1.3 / size;
    heart(ctx, icon.heart[0], icon.heart[1], (animal === 3 ? 7 : 10) * (1 - 0.27 * beat));
    ctx.stroke();
    ctx.restore();
    const tx = narrow ? w * 0.738 : ax;
    const ty = narrow ? ay - 20 : h * 0.725;
    const name = LANDMARKS[animal];
    label(ctx, massLabel(m), tx, ty, { size: 16, weight: 600, align: "center" });
    label(ctx, tr(`参照 · ${name[1]}`, `Reference · ${name[2]}`), tx, ty + 21, { align: "center" });
    if (hr > 600) label(ctx, tr("心跳已放慢", "Heartbeat slowed"), tx, ty + 42, { align: "center", size: 11 });
    const bx = narrow ? 14 : w * 0.47;
    const bw = w - bx - 14;
    const top = narrow ? h * 0.408 : 35;
    const gap = (h - top - 36) / 4;
    // A vertical tick at the mouse value makes unlike log scales comparable
    // as changes from a reference, not as absolute lengths across rows.
    function bar(i: number, name: string, text: string, v: number, ref: number, lo: number, hi: number, color: string) {
      const y = top + i * gap;
      const pos = (k: number) => Math.min(1, Math.max(0, Math.log(k / lo) / Math.log(hi / lo))) * bw;
      label(ctx, name, bx, y, { color: C.inkSoft, halo: false });
      label(ctx, text, bx + bw, y, { size: 14, weight: 600, align: "right", halo: false });
      ctx.lineCap = "round";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bx, y + 14);
      ctx.lineTo(bx + bw, y + 14);
      ctx.strokeStyle = C.line;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, y + 14);
      ctx.lineTo(bx + pos(v), y + 14);
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.fillStyle = C.ink;
      ctx.fillRect(bx + pos(ref) - 1, y + 8, 2, 12);
    }
    bar(0, tr("心跳", "Heart rate"), tr(`${Math.round(hr)} 次/分`, `${Math.round(hr)} /min`), hr, heartRate(MOUSE), 20, 1500, C.proton);
    bar(1, tr("每公斤每天", "Energy / kg / day"), fmtKcal(perKg), perKg, kleiber(MOUSE) / MOUSE, 5, 600, C.energy);
    bar(2, tr("估计寿命", "Est. lifespan"), tr(`${life.toFixed(1)} 年`, `${life.toFixed(1)} years`), life, lifespan(MOUSE), 1, 100, C.machine);
    bar(3, tr("一生的心跳", "Lifetime beats"), tr(`${(beats / 1e8).toFixed(1)} 亿次`, `${(beats / 1e9).toFixed(1)} billion`), beats, heartRate(MOUSE) * 525960 * lifespan(MOUSE), 1e8, 1e10, C.machine);
    bar(4, tr("每平方厘米散热", "Heat / cm²"), tr(`小鼠的 ${heat.toFixed(1)} 倍`, `${heat.toFixed(1)}× mouse`), heat, 1, 0.4, 80, hot ? C.proton : C.energy);
    const text = tr(`每天共消耗约 ${fmtKcal(perKg * m)}，心跳每分钟 ${Math.round(hr)} 次，每平方厘米散热是小鼠的 ${heat.toFixed(1)} 倍。`,
      `About ${fmtKcal(perKg * m)} per day · ${Math.round(hr)} beats/min · ${heat.toFixed(1)}× a mouse’s heat per cm².`);
    if (text !== last) out.textContent = last = text;
  }
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    seconds += dt;
    phase = (phase + Math.min(heartRate(10 ** logM), 600) / 60 * dt) % 1;
    draw();
  });
  draw();
}

function massLabel(m: number): string {
  if (m < 1) return tr(`${(m * 1000).toFixed(m < 0.01 ? 1 : 0)} 克`, `${(m * 1000).toFixed(m < 0.01 ? 1 : 0)} g`);
  if (m < 1000) return tr(`${m.toFixed(m < 10 ? 1 : 0)} 公斤`, `${m.toFixed(m < 10 ? 1 : 0)} kg`);
  return tr(`${(m / 1000).toFixed(1)} 吨`, `${(m / 1000).toFixed(1)} t`);
}

function fmtKcal(k: number): string {
  return k < 100 ? tr(`${k.toFixed(1)} 千卡`, `${k.toFixed(1)} kcal`) : tr(`${Math.round(k).toLocaleString("en")} 千卡`, `${Math.round(k).toLocaleString("en")} kcal`);
}

/** Nearest reference on the logarithmic mass axis. */
function nearest(m: number): number {
  let best = 0;
  for (let i = 1; i < LANDMARKS.length; i++) {
    if (Math.abs(Math.log(LANDMARKS[i][0] / m)) < Math.abs(Math.log(LANDMARKS[best][0] / m))) best = i;
  }
  return best;
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  ctx.fill();
}
