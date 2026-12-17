// Medawar's test tubes. A rack of a hundred tubes that never wear out: each
// year some break by accident and are replaced with new ones. Even without
// ageing, old tubes are rare, simply because they have had more chances to
// break. Below, the age distribution that results, and a harmful gene that
// strikes at an age you choose: the share of the population's future
// offspring born after that age is all that selection can "see" of the harm.

import { FONT, NARROW, animate, css, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

const TUBES = 100;
const YEARS_PER_S = 2;
const MAX_AGE = 30;

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.55, 440, () => draw(), 1.25);
  const ctl = row(host);
  let hazard = 0.2;
  segmented(ctl, tr("每年意外损失", "Lost to accidents each year"), [
    { label: tr("一半", "half"), value: 0.5 },
    { label: tr("五分之一", "a fifth"), value: 0.2 },
    { label: tr("二十分之一", "a twentieth"), value: 0.05 },
  ], hazard, (v) => (hazard = v));
  let lateAge = 10;
  slider(ctl, {
    label: tr("坏基因几岁发作", "Harmful gene strikes at age"),
    min: 1,
    max: 25,
    step: 1,
    value: lateAge,
    fmt: (v) => tr(`${v} 岁`, `${v}`),
    onInput: (v) => (lateAge = v),
  });
  const out = readout(host);

  // Start from the steady state so the rack looks lived-in.
  const ages = Array.from({ length: TUBES }, () => Math.min(MAX_AGE, -Math.log(1 - Math.random()) / -Math.log(1 - 0.2)));
  const flash = new Float32Array(TUBES);

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    // ---- the rack ----
    const cols = 20;
    const rows = TUBES / cols;
    const rackW = narrow ? w - 24 : w * 0.5;
    const tw = rackW / cols;
    const th = tw * (narrow ? 1.9 : 3);
    const rx = 12;
    const ry = 22;
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(tr("一百支不会变老的试管（颜色越深，越老）", "A hundred tubes that never wear out (darker = older)"), rx, ry - 8);
    for (let i = 0; i < TUBES; i++) {
      const x = rx + (i % cols) * tw;
      const y = ry + Math.floor(i / cols) * (th + 4);
      const k = Math.min(1, ages[i] / 15);
      ctx.fillStyle = `rgb(${Math.round(225 - 150 * k)},${Math.round(232 - 140 * k)},${Math.round(240 - 110 * k)})`;
      roundTube(ctx, x + tw * 0.2, y, tw * 0.6, th);
      ctx.fill();
      if (flash[i] > 0) {
        ctx.strokeStyle = `rgba(194,86,43,${flash[i]})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    // ---- the age distribution and the harmful gene ----
    const cx = narrow ? 40 : w * 0.5 + 46;
    const cy = narrow ? ry + rows * (th + 4) + 30 : 30;
    const cw = narrow ? w - cx - 14 : w - cx - 16;
    const ch = narrow ? h - cy - 34 : h - cy - 40;
    const survive = (a: number) => (1 - hazard) ** a;
    const bw = cw / MAX_AGE;
    for (let a = 0; a < MAX_AGE; a++) {
      const v = survive(a);
      ctx.fillStyle = a >= lateAge ? css("--accent") : css("--line");
      ctx.globalAlpha = a >= lateAge ? 0.75 : 1;
      ctx.fillRect(cx + a * bw + 0.5, cy + ch * (1 - v), bw - 1, ch * v);
      ctx.globalAlpha = 1;
    }
    // Each tube's current age, as a tick under the axis.
    ctx.strokeStyle = css("--ink-soft");
    ctx.lineWidth = 1;
    for (const a of ages) {
      const x = cx + Math.min(MAX_AGE - 0.01, a) * bw;
      ctx.beginPath();
      ctx.moveTo(x, cy + ch + 3);
      ctx.lineTo(x, cy + ch + 9);
      ctx.stroke();
    }
    ctx.strokeStyle = css("--muted");
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + ch);
    ctx.lineTo(cx + cw, cy + ch);
    ctx.stroke();
    ctx.fillStyle = css("--muted");
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(tr(`年龄 →（${MAX_AGE} 岁）`, `age → (${MAX_AGE})`), cx + cw, cy + ch + 22);
    ctx.textAlign = "left";
    ctx.fillText(tr("活到这个年龄的比例", "share still alive at each age"), cx + 4, cy - 6);
    const line = cx + lateAge * bw;
    ctx.strokeStyle = css("--accent");
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(line, cy + 10);
    ctx.lineTo(line, cy + ch);
    ctx.stroke();
    const seen = survive(lateAge);
    ctx.fillStyle = css("--accent");
    const lab = tr(`${lateAge} 岁才发作的坏基因`, `harmful gene at age ${lateAge}`);
    const lw = ctx.measureText(lab).width;
    ctx.fillText(lab, Math.min(line + 5, cx + cw - lw), cy + 22);
    out.innerHTML = tr(
      `活过 ${lateAge} 岁的只剩 <b>${pct(seen)}</b>，往后生的后代也只占这么多。一个 ${lateAge} 岁才发作的坏基因，选择只“看见”它 <b>${pct(seen)}</b> 的害处；同样的基因要是 1 岁发作，看见的是 <b>${pct(survive(1))}</b>。`,
      `Only <b>${pct(seen)}</b> live past ${lateAge}, so that is all the share of offspring still to come. Selection "sees" only <b>${pct(seen)}</b> of the harm of a gene that strikes at ${lateAge}; the same gene striking at age 1 would be seen <b>${pct(survive(1))}</b>.`,
    );
  }

  animate(host, (dt) => {
    const years = dt * YEARS_PER_S;
    const pBreak = 1 - (1 - hazard) ** years;
    for (let i = 0; i < TUBES; i++) {
      ages[i] += years;
      flash[i] = Math.max(0, flash[i] - dt * 1.5);
      if (Math.random() < pBreak) {
        ages[i] = 0;
        flash[i] = 1;
      }
    }
    draw();
  });
  draw();
}

function pct(p: number): string {
  return p < 0.01 ? `${(p * 100).toFixed(2)}%` : `${Math.round(p * 100)}%`;
}

function roundTube(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h - r);
  ctx.arc(x + r, y + h - r, r, Math.PI, 0, true);
  ctx.lineTo(x + w, y);
  ctx.closePath();
}
