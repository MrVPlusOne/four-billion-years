// Diffusion. "walk": a cloud of random walkers spreads like √t while a
// marcher at constant speed moves like t. "scale": how long diffusion takes
// over distances from a protein to a person.

import { FONT, animate, button, css, fmtDuration, fmtLength, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  if (opts.mode === "scale") mountScale(el);
  else mountWalk(el);
}

const WALKERS = 400;

function mountWalk(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 400, () => draw(), 0.9);
  const ctl = row(host);
  button(ctl, tr("↺ 从中心重新放出", "↺ Release again from the centre"), () => reset(), "btn-primary");
  const out = readout(host);
  const xs = new Float64Array(WALKERS);
  const ys = new Float64Array(WALKERS);
  let t = 0;
  const reset = () => {
    xs.fill(0);
    ys.fill(0);
    t = 0;
  };
  // Units: one unit = 1% of the stage width; diffusion D and marcher speed chosen
  // so they are level at t = 2 s: then the marcher pulls far ahead.
  const D = 30;
  const SPEED = Math.sqrt(4 * D * 2) / 2;

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const u = w / 100;
    const cx = w * 0.32;
    const cy = h / 2;
    ctx.fillStyle = css("--blue");
    ctx.globalAlpha = 0.65;
    for (let i = 0; i < WALKERS; i++) {
      ctx.beginPath();
      ctx.arc(cx + xs[i] * u, cy + ys[i] * u, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Typical spread: root-mean-square distance in 2D, sqrt(4Dt).
    const rms = Math.sqrt(4 * D * t);
    ctx.strokeStyle = css("--blue");
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rms * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    const mx = cx + SPEED * t * u;
    ctx.fillStyle = css("--accent");
    ctx.beginPath();
    ctx.arc(Math.min(w - 6, mx), cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = css("--accent");
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(Math.min(w - 6, mx), cy);
    ctx.stroke();
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(tr("蓝点：乱走的分子　橙点：匀速直走", "blue: random walkers · orange: straight marcher"), 8, 18);
    const ratio = rms > 0 ? (SPEED * t) / rms : 1;
    const walked = rms.toFixed(0);
    const marched = (SPEED * t).toFixed(0);
    out.innerHTML = tr(
      `时间 <b>${t.toFixed(1)}</b> · 乱走的典型距离 <b>${walked}</b> · 直走的距离 <b>${marched}</b>` + (t > 2.5 ? ` · 直走的已经是乱走的 <b>${ratio.toFixed(1)}</b> 倍远` : ""),
      `Time <b>${t.toFixed(1)}</b> · typical wandering distance <b>${walked}</b> · marching distance <b>${marched}</b>` + (t > 2.5 ? ` · the marcher is <b>${ratio.toFixed(1)}</b> times as far` : ""),
    );
  }

  animate(host, (dt) => {
    if (t < 40) {
      t += dt;
      const k = Math.sqrt(2 * D * dt);
      for (let i = 0; i < WALKERS; i++) {
        xs[i] += k * gauss();
        ys[i] += k * gauss();
      }
    }
    draw();
  });
  draw();
}

function gauss(): number {
  let u = 0;
  while (u === 0) u = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

const LANDMARKS: [number, string, string][] = [
  [1e-8, "一个蛋白质", "a protein"],
  [1e-6, "一个细菌", "a bacterium"],
  [2e-5, "你的一个细胞", "your cell"],
  [1e-3, "一粒沙", "a grain of sand"],
  [1e-2, "一根手指的粗细", "finger width"],
  [1, "你的身高", "your height"],
];

function mountScale(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.22, 150, () => draw(), 0.45);
  const ctl = row(host);
  // Diffusion coefficients in m²/s: oxygen in water, an average protein in cytoplasm.
  let D = 2e-9;
  let logL = -6;
  segmented(ctl, tr("谁在走", "Who is moving"), [
    { label: tr("氧气在水里", "oxygen in water"), value: 2e-9 },
    { label: tr("蛋白质在细胞里", "a protein in a cell"), value: 1e-11 },
  ], D, (v) => {
    D = v;
    draw();
  });
  slider(ctl, {
    label: tr("走多远", "Distance"),
    min: -8,
    max: 0,
    step: 0.05,
    value: logL,
    fmt: (v) => fmtLength(10 ** v),
    onInput: (v) => {
      logL = v;
      draw();
    },
  });
  const out = readout(host, "readout big");

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const x0 = 44;
    const x1 = w - 44;
    const X = (lg: number) => x0 + ((lg + 8) / 8) * (x1 - x0);
    const y = h * 0.5;
    ctx.strokeStyle = css("--line");
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.strokeStyle = css("--blue");
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(X(logL), y);
    ctx.stroke();
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "center";
    LANDMARKS.forEach(([L, zh, en], i) => {
      const name = tr(zh, en);
      const x = X(Math.log10(L));
      ctx.fillStyle = Math.log10(L) <= logL + 1e-9 ? css("--ink") : css("--muted");
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.textBaseline = i % 2 ? "top" : "bottom";
      ctx.fillText(name, x, i % 2 ? y + 10 : y - 10);
    });
    const L = 10 ** logL;
    // Three-dimensional typical time t ≈ L² / 6D.
    const t = (L * L) / (6 * D);
    out.innerHTML = tr(`走 <b>${fmtLength(L)}</b>，大约要 <b class="hot">${fmtDuration(t)}</b>`, `<b>${fmtLength(L)}</b> takes about <b class="hot">${fmtDuration(t)}</b>`);
  }
  draw();
}
