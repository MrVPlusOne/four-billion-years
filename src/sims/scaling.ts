// Scaling an animal from a 2 g shrew to a 4 t elephant. The heart beats at
// the rate typical for that body mass; readouts give the energy burned per
// kilogram (Kleiber), the typical lifespan and the heartbeats in a lifetime.
// "Burn like a mouse" keeps a mouse's energy use per kilogram and shows how
// much more heat each square centimetre of skin would have to shed.

import { FONT, NARROW, animate, css, readout, row, segmented, slider, stage } from "./lib";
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
  const s = stage(host, 0.55, 400, () => draw(), 1.0);
  const ctl = row(host);
  let logM = Math.log10(MOUSE);
  let mouseBurn = false;
  slider(ctl, {
    label: tr("体重", "Body mass"),
    min: Math.log10(0.002),
    max: Math.log10(4000),
    step: 0.01,
    value: logM,
    fmt: (v) => massLabel(10 ** v),
    onInput: (v) => (logM = v),
  });
  segmented(ctl, "", [
    { label: tr("真实的动物", "real animals"), value: false },
    { label: tr("照小鼠那样烧", "burn like a mouse"), value: true },
  ], mouseBurn, (v) => (mouseBurn = v));
  const out = readout(host);
  let phase = 0;

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const m = 10 ** logM;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    // How much heat each square centimetre of skin must shed, relative to a mouse.
    const perKg = mouseBurn ? kleiber(MOUSE) / MOUSE : kleiber(m) / m;
    const heat = ((perKg * m) / m ** (2 / 3)) / (kleiber(MOUSE) / MOUSE ** (2 / 3));
    // The animal, always drawn the same size: what changes is the pace of its life.
    const ax = narrow ? w * 0.5 : w * 0.3;
    const ay = narrow ? h * 0.26 : h * 0.5;
    const size = narrow ? Math.min(w * 0.3, h * 0.2) : Math.min(w * 0.18, h * 0.32);
    const glow = mouseBurn ? Math.min(1, Math.log10(heat) / 1.6) : 0;
    animal(ctx, ax, ay, size, glow);
    // The heart, beating at the real rate (capped so the screen can show it).
    const hr = heartRate(m);
    const shown = Math.min(hr, 600);
    const beat = Math.max(0, Math.sin(phase * Math.PI * 2)) ** 6;
    ctx.fillStyle = "#c9302c";
    heart(ctx, ax + size * 0.25, ay + size * 0.05, size * 0.16 * (1 + 0.35 * beat));
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "center";
    ctx.fillText(nearest(m), ax, ay + size * 1.05);
    if (hr > shown) ctx.fillText(tr("（心跳太快，画面上放慢了）", "(too fast to show; slowed down)"), ax, ay + size * 1.05 + 16);
    // Readouts as bars on log scales.
    const life = lifespan(m);
    const beats = hr * 60 * 24 * 365.25 * life;
    const rows: [string, string, number, number, number][] = [
      [tr("心跳", "Heart rate"), tr(`${Math.round(hr)} 次/分`, `${Math.round(hr)} /min`), hr, 20, 1500],
      [tr("每公斤每天烧的能量", "Energy per kg per day"), tr(`${Math.round(perKg)} 千卡`, `${Math.round(perKg)} kcal`), perKg, 5, 600],
      [tr("寿命（按体重的经验公式）", "Lifespan (rule of thumb by mass)"), tr(`约 ${life.toFixed(life < 10 ? 1 : 0)} 年`, `about ${life.toFixed(life < 10 ? 1 : 0)} years`), life, 1, 100],
      [tr("一生的心跳", "Heartbeats in a lifetime"), tr(`约 ${(beats / 1e8).toFixed(0)} 亿次`, `about ${(beats / 1e9).toFixed(1)} billion`), beats, 1e8, 1e10],
      [tr("每平方厘米皮肤要散的热", "Heat to shed per cm² of skin"), tr(`小鼠的 ${heat.toFixed(heat < 10 ? 1 : 0)} 倍`, `${heat.toFixed(heat < 10 ? 1 : 0)}× a mouse's`), heat, 0.5, 80],
    ];
    const bx = narrow ? 12 : w * 0.56;
    const bw = narrow ? w - 24 : w * 0.4;
    const top = narrow ? h * 0.6 : h * 0.12;
    const gap = narrow ? (h * 0.38) / rows.length : (h * 0.8) / rows.length;
    rows.forEach(([name, value, v, lo, hi], i) => {
      const y = top + i * gap;
      ctx.textAlign = "left";
      ctx.fillStyle = css("--muted");
      ctx.font = `11px ${FONT}`;
      ctx.fillText(name, bx, y);
      ctx.textAlign = "right";
      ctx.fillStyle = i === 4 && heat > 8 ? "#b03a36" : css("--ink");
      ctx.font = `bold 12px ${FONT}`;
      ctx.fillText(value, bx + bw, y);
      const f = Math.max(0.02, Math.min(1, Math.log(v / lo) / Math.log(hi / lo)));
      ctx.fillStyle = css("--line");
      ctx.fillRect(bx, y + 5, bw, 6);
      ctx.fillStyle = i === 4 ? (heat > 8 ? "#b03a36" : css("--gold")) : css("--accent");
      ctx.fillRect(bx, y + 5, bw * f, 6);
    });
    out.innerHTML = mouseBurn
      ? tr(
          `如果这么大的动物每公斤都像小鼠那样烧，每平方厘米皮肤要散的热是小鼠的 <b>${heat.toFixed(0)}</b> 倍`,
          `If an animal this size burned like a mouse, kilogram for kilogram, each square centimetre of its skin would have to shed <b>${heat.toFixed(0)}</b> times as much heat as a mouse's`,
        )
      : tr(
          `体重 <b>${massLabel(m)}</b> · 每天一共烧约 <b>${fmtKcal(kleiber(m))}</b>`,
          `Mass <b>${massLabel(m)}</b> · about <b>${fmtKcal(kleiber(m))}</b> burned a day in all`,
        );
  }

  animate(host, (dt) => {
    phase += (Math.min(heartRate(10 ** logM), 600) / 60) * dt;
    phase -= Math.floor(phase);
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

/** The landmark animal nearest this mass, or a size description between them. */
function nearest(m: number): string {
  let best = LANDMARKS[0];
  for (const l of LANDMARKS) if (Math.abs(Math.log(l[0] / m)) < Math.abs(Math.log(best[0] / m))) best = l;
  const close = Math.abs(Math.log10(best[0] / m)) < 0.25;
  const en = `about ${/^[aeiou]/.test(best[2]) ? "an" : "a"} ${best[2]}`;
  return close ? tr(best[1] === "人" ? "差不多一个人" : `差不多一只${best[1]}`, en) : tr("一只动物", "an animal");
}

/** A generic four-legged animal centred at (x, y); glow (0..1) reddens it with heat. */
function animal(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, glow: number) {
  const fill = glow > 0 ? `rgb(${Math.round(176 + 70 * glow)},${Math.round(160 - 90 * glow)},${Math.round(140 - 100 * glow)})` : "#b4a08a";
  ctx.fillStyle = fill;
  ctx.strokeStyle = "#6e5a45";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  // Legs.
  ctx.lineWidth = s * 0.12;
  ctx.strokeStyle = fill;
  for (const lx of [-0.42, -0.25, 0.3, 0.46]) {
    ctx.beginPath();
    ctx.moveTo(x + lx * s, y + s * 0.15);
    ctx.lineTo(x + lx * s, y + s * 0.72);
    ctx.stroke();
  }
  // Tail.
  ctx.lineWidth = s * 0.05;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.6, y - s * 0.05);
  ctx.quadraticCurveTo(x - s * 0.9, y - s * 0.1, x - s * 0.95, y + s * 0.3);
  ctx.stroke();
  // Body and head.
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.65, s * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + s * 0.72, y - s * 0.3, s * 0.24, s * 0.19, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b2016";
  ctx.beginPath();
  ctx.arc(x + s * 0.8, y - s * 0.36, Math.max(1.5, s * 0.03), 0, Math.PI * 2);
  ctx.fill();
  if (glow > 0.2) {
    ctx.strokeStyle = `rgba(217,83,79,${glow * 0.6})`;
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const wx = x - s * 0.3 + k * s * 0.3;
      ctx.beginPath();
      ctx.moveTo(wx, y - s * 0.4);
      ctx.bezierCurveTo(wx + 6, y - s * 0.5, wx - 6, y - s * 0.6, wx, y - s * 0.72);
      ctx.stroke();
    }
  }
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.1, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  ctx.fill();
}
