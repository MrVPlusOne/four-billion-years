// The same thousand lights at every age. A fixed shuffle avoids both diagonal
// patterns and the impression that an extinguished light can come back to life.
import { C, circle, label, mix, readout, row, segmented, slider, stage } from "./lib";
import { transition } from "./comparison-kit";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.63, 405, () => draw(), 1.08);
  const tween = transition(host);
  const area = s.ctx.createLinearGradient(0, 0, 0, 1);
  area.addColorStop(0, C.ok);
  area.addColorStop(1, "transparent");
  const gleam = mix(C.ok, C.card, 0.7);
  const unlit = mix(C.machine, C.water, 0.34);
  let years = 100;
  let risk = 0.001;
  let shown = risk;
  const rank = Array.from({ length: 1000 }, (_, i) => i);
  for (let i = rank.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rank[i], rank[j]] = [rank[j], rank[i]];
  }
  const ctl = row(host);
  slider(ctl, {
    label: tr("年数", "Years"), value: years, min: 0, max: 1000, step: 1, fmt: String,
    onInput: (v) => {
      years = v;
      update();
      draw();
    },
  });
  segmented(ctl, tr("每年风险", "Yearly risk"), [
    { label: "1%", value: 0.01 },
    { label: "0.1%", value: 0.001 },
    { label: "0.01%", value: 0.0001 },
  ], risk, (v) => {
    const from = shown;
    risk = v;
    update();
    tween((p) => {
      shown = from + (risk - from) * p;
      draw();
    });
  });
  const out = readout(host);
  function update() {
    const expected = 1000 * (1 - risk) ** years;
    const percent = expected < 1 ? tr("不到 0.1%", "Less than 0.1%") : `${(expected / 10).toFixed(1)}%`;
    out.textContent = tr(
      `${years} 年后，还在的人占 ${percent}。每年都从上一年留下的人里算。`,
      `${percent} remain after ${years} ${years === 1 ? "year" : "years"}. Each year starts with those left from the last.`,
    );
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const expected = 1000 * (1 - shown) ** years;
    const lit = Math.round(expected);
    const n = expected < 1 ? tr("不到 1 人", "fewer than 1") : tr(`约 ${lit} 人`, `about ${lit} left`);
    c.fillStyle = C.water;
    c.fillRect(0, 0, w, h);
    label(c, tr(`${years} 年后`, `After ${years} ${years === 1 ? "year" : "years"}`), 14, 22, { size: 14, weight: 600, halo: false });
    label(c, n, w - 14, 22, { size: 16, weight: 600, align: "right", halo: false });
    const gap = Math.min((w - 24) / 54, (h - 181) / 21);
    const left = (w - gap * 54) / 2;
    // A single glint per remaining light, painted in one pass without a blur filter.
    const lights = new Path2D();
    const glints = new Path2D();
    const dark = new Path2D();
    for (let i = 0; i < 1000; i++) {
      const col = i % 50;
      const x = left + (col + Math.floor(col / 10) + 0.5) * gap;
      const y = 44 + (Math.floor(i / 50) + Math.floor(i / 500) + 0.5) * gap;
      const on = rank[i] < lit;
      const path = on ? lights : dark;
      const r = gap * (on ? 0.4 : 0.13);
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, Math.PI * 2);
      if (on) {
        glints.moveTo(x, y - r * 0.34);
        glints.arc(x - r * 0.3, y - r * 0.34, r * 0.3, 0, Math.PI * 2);
      }
    }
    c.fillStyle = unlit;
    c.fill(dark);
    c.fillStyle = C.ok;
    c.fill(lights);
    c.fillStyle = gleam;
    c.fill(glints);
    const x = 49;
    const cw = w - x - 18;
    const base = h - 30;
    const ch = base - 62 - gap * 21;
    for (const fraction of [0, 0.5, 1]) {
      const y = base - fraction * ch;
      c.fillStyle = C.card;
      c.fillRect(x, y, cw, 1.5);
      label(c, `${fraction * 100}%`, x - 7, y, { size: 11, align: "right", halo: false });
      label(c, tr(`${1000 * fraction} 年`, `${1000 * fraction} y`), x + fraction * cw, base + 15, { align: fraction === 1 ? "right" : "center", size: 11, halo: false });
    }
    const px = x + years / 1000 * cw;
    const py = base - ch * expected / 1000;
    c.beginPath();
    for (let t = 0; t <= 1000; t += 5) c.lineTo(x + t / 1000 * cw, base - ch * (1 - shown) ** t);
    c.lineWidth = 2.5;
    c.strokeStyle = C.ok;
    c.setLineDash([4, 4]);
    c.stroke();
    c.setLineDash([]);
    // Only the elapsed part of the curve casts a wash down to the axis.
    c.save();
    const past = new Path2D();
    past.rect(x, base - ch - 2, px - x, ch + 4);
    c.clip(past);
    c.stroke();
    c.lineTo(x + cw, base);
    c.lineTo(x, base);
    c.translate(x, base - ch);
    c.scale(cw, ch);
    c.fillStyle = area;
    c.globalAlpha = 0.35;
    c.fill();
    c.restore();
    c.fillStyle = C.ink;
    c.fillRect(px - 0.75, py, 1.5, base - py);
    circle(c, px, py, 5);
    c.fill();
    c.strokeStyle = C.card;
    c.lineWidth = 1.5;
    c.stroke();
  }
  update();
  draw();
}
