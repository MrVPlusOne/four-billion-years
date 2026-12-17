// Medawar's tubes never wear out. The rack shows one random history while
// the bars show the theoretical survival of a cohort under the chosen risk.
import { C, NARROW, animate, label, mix, playButton, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";

const TUBES = 100;
const MAX_AGE = 30;
const RATE = 2; // years per second

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 360, () => draw(), 1.22);
  const ctl = row(host);
  const play = playButton(ctl, true);
  let hazard = 0.2;
  let lateAge = 10;
  segmented(ctl, tr("每年损失", "Lost yearly"), [
    { label: "1/2", value: 0.5 },
    { label: "1/5", value: 0.2 },
    { label: "1/20", value: 0.05 },
  ], hazard, (v) => {
    hazard = v;
    update();
  });
  slider(ctl, {
    label: tr("坏基因发作", "Onset age"),
    min: 1, max: 25, step: 1, value: lateAge,
    fmt: (v) => tr(`${v} 岁`, String(v)),
    onInput: (v) => {
      lateAge = v;
      update();
    },
  });
  const out = readout(host);
  const ages = Array.from({ length: TUBES }, () => Math.log(1 - Math.random()) / Math.log(1 - hazard));
  const flash = new Float32Array(TUBES);
  const shades = Array.from({ length: 16 }, (_, i) => mix(C.water, C.machine, i / 15));
  // Draw the rack's common lighting in local tube coordinates, once.
  const glass = s.ctx.createLinearGradient(-1, 0, 1, 0);
  glass.addColorStop(0, "rgba(31,35,40,.16)");
  glass.addColorStop(0.26, "rgba(255,255,255,.65)");
  glass.addColorStop(0.45, "rgba(255,255,255,.04)");
  glass.addColorStop(1, "rgba(31,35,40,.10)");
  const survive = (a: number) => (1 - hazard) ** a;

  function update() {
    const seen = pct(survive(lateAge));
    out.textContent = tr(
      `能活到 ${lateAge} 岁的占 ${seen}，往后生的后代也只占这么多。选择能“看见”坏基因 ${seen} 的害处。若在 1 岁发作，就是 ${pct(survive(1))}。`,
      `${seen} reach age ${lateAge}, so ${seen} of offspring are born from that age on. Selection “sees” ${seen} of the harm, compared with ${pct(survive(1))} at age 1.`,
    );
    draw();
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const narrow = w < NARROW;
    const rackW = narrow ? w : w * 0.47;
    const rackH = narrow ? h * 0.47 : h;
    const dx = (rackW - 24) / 20;
    const dy = (rackH - 45) / 5;
    const r = dx * 0.29;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, tr("100 支试管 · 颜色越深越老", "100 tubes · darker means older"), 13, 20, { size: 14, weight: 600 });
    c.lineCap = "round";
    for (let j = 0; j < 5; j++) {
      c.fillStyle = C.line;
      c.fillRect(11, 39 + j * dy + (dy - 7) * 0.65, rackW - 22, 4);
    }
    for (let i = 0; i < TUBES; i++) {
      const x = 12 + (i % 20 + 0.5) * dx;
      const y = 39 + Math.floor(i / 20) * dy;
      c.fillStyle = shades[Math.min(15, Math.floor(ages[i]))];
      c.strokeStyle = flash[i] > 0 ? C.selfish : C.machine;
      c.lineWidth = flash[i] > 0 ? 2.5 : 1;
      c.beginPath();
      c.moveTo(x - r, y);
      c.arc(x, y + dy - r - 7, r, Math.PI, 0, true);
      c.lineTo(x + r, y);
      c.fill();
      c.save();
      c.translate(x, y);
      c.scale(r, 1);
      c.fillStyle = glass;
      c.fill();
      c.restore();
      c.stroke();
      c.beginPath();
      c.moveTo(x - r - 1.1, y);
      c.lineTo(x + r + 1.1, y);
      c.stroke();
    }
    const cx = (narrow ? 0 : rackW) + 48;
    const cy = (narrow ? rackH : 0) + 47;
    const base = h - 36;
    const ch = base - cy;
    const bw = (w - cx - 17) / MAX_AGE;
    label(c, tr("活到各年龄的比例", "Surviving share"), cx - 34, cy - 26, { size: 14, weight: 600 });
    label(c, tr(`${lateAge} 岁 · ${pct(survive(lateAge))}`, `Age ${lateAge} · ${pct(survive(lateAge))}`), w - 14, cy - 26, { size: 14, weight: 600, align: "right" });
    for (const f of [0, 0.5, 1]) {
      const y = base - ch * f;
      c.fillStyle = C.line;
      c.fillRect(cx, y, bw * MAX_AGE, 1);
      label(c, `${f * 100}%`, cx - 5, y, { align: "right", size: 11 });
    }
    for (let a = 0; a < MAX_AGE; a++) {
      const height = ch * survive(a);
      c.fillStyle = a >= lateAge ? C.selfish : C.machine;
      c.fillRect(cx + a * bw + 0.5, base - height, bw - 1, height);
    }
    const line = cx + lateAge * bw;
    c.fillStyle = C.ink;
    c.fillRect(line - 1, cy - 3, 2, ch + 4);
    for (let age = 0; age <= MAX_AGE; age += 5) {
      label(c, String(age), cx + age * bw, base + 17, { align: "center", size: 11 });
    }
  }
  let elapsed = 0;
  animate(s.canvas, (dt) => {
    if (!play.isPlaying()) return;
    elapsed += dt;
    if (elapsed < 0.1) return;
    elapsed -= 0.1;
    const pBreak = 1 - survive(RATE * 0.1);
    for (let i = 0; i < TUBES; i++) {
      ages[i] += RATE * 0.1;
      flash[i] = Math.max(0, flash[i] - 0.1);
      if (Math.random() < pBreak) {
        ages[i] = 0;
        flash[i] = 0.45;
      }
    }
    draw();
  });
  update();
}

function pct(p: number): string {
  if (p < 0.0001) return "<0.01%";
  return p < 0.01 ? `${(p * 100).toFixed(2)}%` : `${Math.round(p * 100)}%`;
}
