import { tr } from "../i18n";
import { bilayer, pumpBody, turbine } from "./crista";
import { barInk, waterField } from "./energy-art";
import { disc, line, plate } from "./illustration";
import { arrow, C, label, mix, wash } from "./lib";
import type { molecularFigure } from "./molecular-drawing-kit";
import { proteinSurface } from "./protein-surface";
import { dt, sampleTicks, type Respiration } from "./respiration-model";

export const height = 390;

/** Draw the fluxes and their traces together. An intervention marks the same instant on both strips. */
export function respirationArt(f: ReturnType<typeof molecularFigure>) {
  const { ctx } = f;
  const pump = pumpBody(), rotor = turbine(), proton = disc(C.proton);
  const pore = proteinSurface(24, 55, [[12,18,10,16], [10,32,9,20], [16,37,7,13], [16,11,7,10]]);
  const ion = plate(16, 16, c => {
    c.drawImage(proton, 1, 1, 14, 14);
    line(c, "M5 8H11M8 5V11", C.card);
  });
  const fillBar = barInk(C.proton);
  const tick = mix(C.inkSoft, C.paper, 0.33);
  const grid = wash(C.ink, 0.2);
  const lock = plate(32, 32, c => {
    c.beginPath(); c.arc(16, 16, 14, 0, 2 * Math.PI);
    c.fillStyle = C.paper; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke();
    line(c, "M11 14V11a5 5 0 0 1 10 0V14", C.ink, 2);
    c.fillStyle = C.ink; c.fillRect(8, 13, 16, 11);
    line(c, "M16 17v3", C.paper, 2);
  });
  const x0 = 92, x1 = 323;
  const background = plate(340, height, c => {
    c.fillStyle = C.paper; c.fillRect(0, 0, 340, height);
    c.drawImage(ion, 9, 9, 16, 16);
    label(c, tr("质子落差", "Gradient"), 30, 17, { size: 13, weight: 600 });
    c.drawImage(waterField(318, 167), 11, 32, 318, 167);
    c.drawImage(bilayer(), 12, 72, 316, 54);
    const center = { size: 13, weight: 600, align: "center", halo: false } as const;
    label(c, tr("质子泵", "Pump"), 65, 185, center);
    label(c, tr("涡轮", "Turbine"), 164, 185, center);
    label(c, tr("旁路", "Bypass"), 283, 185, center);
    c.setLineDash([4, 4]);
    line(c, "M14 216H39", tick);
    c.setLineDash([]);
    label(c, tr("本轮起点 100%", "Start of round  100%"), 47, 216, { size: 13 });
    label(c, tr("过去", "Past"), 213, 216, { size: 12 });
    arrow(c, 247, 216, 284, 216);
    label(c, tr("现在", "Now"), x1, 216, { align: "right", size: 12 });
    c.fillStyle = C.card;
    c.fillRect(x0, 232, x1 - x0, 58);
    c.fillRect(x0, 304, x1 - x0, 54);
    line(c, "M92 290H323M92 358H323", C.line);
    label(c, tr("耗氧速度", "O₂ use"), 13, 250, { size: 13, weight: 600 });
    label(c, tr("造 ATP", "ATP output"), 13, 320, { size: 13, weight: 600 });
  });
  // The order spreads even a small number of protons across the whole outer face.
  const cloud = Array.from({ length: 52 }, (_, i) => ({
    x: 21 + Math.floor((i * 11 % 52) / 2) * 11.6 + (i % 2) * 6,
    y: 45 + (i % 2) * 15 + 4 * Math.sin(i * 2.4),
  }));
  const marks: { tick: number; name: string }[] = [];

  function bar(x: number, w: number, value: number) {
    ctx.fillStyle = C.line;
    ctx.fillRect(x, 12, w, 10);
    fillBar(ctx, x, 12, w * value);
  }

  function crossing(x: number, guide: number, phase: number, up: boolean, count = 1) {
    f.line([[guide, 73], [guide, 134]], C.paper, 5);
    arrow(ctx, guide, up ? 134 : 73, guide, up ? 73 : 134, C.proton, 2);
    for (let i = 0; i < count; i++) {
      const p = ((phase + i) / count) % 1;
      const y = up ? 140 - p * 76 : 64 + p * 76;
      ctx.drawImage(ion, x - 8 + (up ? Math.sin(2 * Math.PI * p) * 2 : 0), y - 8, 16, 16);
    }
  }

  function machinery(m: Respiration, heat: boolean) {
    bar(92, 72, m.gradient);
    if (heat) {
      f.text(tr("旁路散热", "Bypass heat"), 180, 17, 12, "left");
      bar(259, 67, m.heat / (m.challenge ? 1.8 : 3));
    } else {
      f.text(m.challenge ? tr("膜有微漏", "Small leak") : tr("理想密封", "Sealed membrane"), 325, 17, 13, "right");
    }
    const time = m.ticks * dt;
    for (let i = 0; i < Math.round(cloud.length * m.gradient); i++) {
      const x = cloud[i].x + 1.6 * Math.cos(time * 0.8 + i);
      const y = cloud[i].y + 1.6 * Math.sin(time + i);
      ctx.drawImage(proton, x - 3.5, y - 3.5, 7, 7);
    }
    const sway = 1.6 * Math.sin(m.pumpTurns * Math.PI * 2);
    ctx.globalAlpha = m.pumping ? 1 : 0.5;
    ctx.drawImage(pump, 30, 73 - sway, 86, 79);
    ctx.globalAlpha = 1;
    if (m.pumping) {
      const channel = [[59, 79], [57 + sway, 99], [61, 112], [59, 128]];
      f.line(channel, C.inkSoft, 10);
      f.line(channel, C.water, 6);
      crossing(59, 24, m.pumpTurns, true);
    } else {
      f.dot(59, 101, 14, C.paper);
      f.line([[52, 94], [66, 108]], C.ink, 3);
      f.line([[52, 108], [66, 94]], C.ink, 3);
    }
    rotor(ctx, 164, 101, m.turbineTurns * Math.PI * 0.65);
    if (m.locked) ctx.drawImage(lock, 148, 85, 32, 32);
    else if (m.atp > 0.005) {
      crossing(142, 122, m.turbineTurns, false);
      // The tokens indicate the rate, not molecular stoichiometry.
      const u = (m.turbineTurns / 1.8 + 0.2) % 1;
      const x = 210 + 29 * u, y = 155 - 5 * Math.sin(Math.PI * u);
      ctx.globalAlpha = Math.min(1, u * 7, (1 - u) * 6);
      f.box(x - 16, y - 9, 32, 18, C.energy, 9);
      label(ctx, tr("ATP", "ATP"), x, y, { size: 12, weight: 600, align: "center", halo: false });
      ctx.globalAlpha = 1;
    }
    if (m.challenge) {
      ctx.setLineDash([2, 4]);
      f.line([[228, 70], [228, 136]], C.inkSoft, 1.3);
      ctx.setLineDash([]);
      if (m.gradient > 0.005) ctx.drawImage(proton, 224, 65 + 68 * (m.leakTurns % 1), 8, 8);
      f.text(tr("微漏", "Leak"), 228, 185, 12);
    }
    const gap = m.bypass ? 2.5 + Math.min(9, m.bypass * 5) : -1;
    ctx.drawImage(pore, 283 - gap - 24, 75, 24, 55);
    ctx.drawImage(pore, 283 + gap, 75, 24, 55);
    if (!m.bypass) {
      f.box(270, 97, 26, 10, C.paper, 5);
      f.line([[275, 102], [291, 102]], C.inkSoft, 4);
      return;
    }
    f.box(283 - gap, 75, 2 * gap, 55, C.water);
    if (m.gradient > 0.005) crossing(283, 321, m.bypassTurns, false, m.challenge ? 1 : 3);
    if (!heat || m.heat < 0.005) return;
    ctx.globalAlpha = Math.min(1, 3 * m.heat);
    line(ctx, "M275 163q4 -5 0 -9t0 -9M283 163q4 -5 0 -9t0 -9M291 163q4 -5 0 -9t0 -9", C.proton, 1.7);
    ctx.globalAlpha = 1;
  }

  function trace(m: Respiration, values: Float32Array, rate: number, oxygen: boolean) {
    const base = oxygen ? 290 : 358;
    const hue = oxygen ? f.blue : C.energy;
    // Allow for the surge when the pump restarts on a depleted membrane.
    let peak = oxygen ? (m.challenge ? 2 : 3.4) : 1.7;
    for (let i = 0; i < values.length; i++) peak = Math.max(peak, values[i]);
    const scale = (oxygen ? 58 : 54) / Math.max(peak, rate);
    const reference = base - scale;
    ctx.setLineDash([4, 4]);
    f.line([[x0, reference], [x1, reference]], tick, 1.2);
    ctx.setLineDash([]);
    ctx.beginPath();
    const dx = (x1 - x0) / (values.length - 1);
    for (let i = 0; i < values.length; i++) {
      const value = values[(m.head + 1 + i) % values.length];
      ctx.lineTo(x0 + i * dx, base - value * scale);
    }
    const y = base - rate * scale;
    ctx.lineTo(x1, y);
    ctx.strokeStyle = hue;
    ctx.lineWidth = 2.7;
    ctx.stroke();
    if (oxygen) {
      f.dot(x1, y, 4.8, C.ink);
      f.dot(x1, y, 3.6, hue);
    } else {
      f.box(x1 - 4.5, y - 4.5, 9, 9, C.ink, 1.5);
      f.box(x1 - 3.3, y - 3.3, 6.6, 6.6, hue, 1);
    }
    label(ctx, Math.round(100 * rate) + "%", 13, base - 15, { size: 19, weight: 700, halo: false });
  }

  function draw(m: Respiration, heat: boolean) {
    ctx.drawImage(background, 0, 0, 340, height);
    machinery(m, heat);
    const dx = (x1 - x0) / ((m.oxygenTrace.length - 1) * sampleTicks);
    let right = 340;
    for (let i = marks.length - 1; i >= 0; i--) {
      const x = x1 - (m.ticks - marks[i].tick) * dx;
      if (x < x0) break;
      const tx = Math.min(x, 308);
      if (tx > right - 36) continue;
      f.line([[x, 232], [x, 365]], grid, 1);
      f.text(marks[i].name, tx, 375, 12);
      right = tx;
    }
    trace(m, m.oxygenTrace, m.oxygen, true);
    trace(m, m.atpTrace, m.atp, false);
  }
  function mark(m: Respiration, name: string) {
    // A continuous slider drag should leave one mark, preserving the earlier steps.
    const last = marks[marks.length - 1];
    if (last && last.name === name && (m.ticks - last.tick) * dt < 1) return;
    if (last && m.ticks === last.tick) marks.pop();
    marks.push({ tick: m.ticks, name });
    if (marks.length > 32) marks.shift();
  }
  return { draw, mark, clear: () => { marks.length = 0; } };
}
