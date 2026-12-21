import { bloom, fill, grain, hatch, line, plate } from "./illustration";
import { tr } from "../i18n";
import { animate, button, C, circle, easeInOut, guide, label, lineChart, mix, playButton, randn, readout, row, segmented, stage, wash } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.48, 360, draw, 0.98);
  const ctl = row(host);
  const play = playButton(ctl, true);
  let a = 0.98, b = 0.015, pulse = 0, target = "A", noise = false, acc = 0, sample = 0;
  const as = [a], bs = [b], pulses = [""];
  // Mark only the cohort present at release. It decays at the same rate
  // as the other molecules, but newly made protein never joins it.
  let cohort = 0, pulsed = false;
  const remaining: number[] = [];
  function push(name: string) {
    pulse = 90;
    pulsed = true;
    remaining.length = 0;
    cohort = 0;
    target = name;
  }
  for (const name of ["A", "B"]) button(ctl, tr(`推一下 ${name}`, `Pulse ${name}`), () => {
    push(name);
    // A paused reader can inspect a full pulse and its aftermath without any motion.
    if (!play.isPlaying()) for (let i = 0; i < 420; i++) step();
    draw();
  }).dataset.action = name;
  const fluctuation = segmented(ctl, tr("抖动", "Noise"), [
    { label: tr("小", "Low"), value: false }, { label: tr("大", "High"), value: true },
  ], noise, v => { noise = v; });
  const out = readout(host);
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const make = (other: number) => 1 / (1 + (other / 0.4) ** 4);
  function step(random = Math.random) {
    const jitter = (noise ? 0.29 : 0.015) / Math.sqrt(60);
    const da = make(b) - a + (pulse && target === "A" ? 2 : 0);
    const db = make(a) - b + (pulse && target === "B" ? 2 : 0);
    a = clamp(a + da / 60 + randn(random) * jitter);
    b = clamp(b + db / 60 + randn(random) * jitter);
    const total = target === "A" ? a : b;
    if (pulse === 1) cohort = total;
    else if (!pulse) cohort = Math.min(total, cohort * (1 - 1 / 60));
    if (++sample === 6) {
      sample = 0;
      as.push(a); bs.push(b); pulses.push(pulse ? target : "");
      if (pulsed && pulse <= 1) {
        remaining.push(cohort);
        if (remaining.length > 160) remaining.shift();
      }
      if (as.length > 160) { as.shift(); bs.shift(); pulses.shift(); }
    }
    if (pulse) pulse--;
  }
  // Each dial is a concentration. Keep its circular area proportional to
  // the reading and let a pulse travel along the active inhibitory link.
  const pools = [C.membrane, C.selfish].map(colour => plate(44, 44, c => {
    const basin = new Path2D();
    basin.arc(22, 22, 21, 0, Math.PI * 2);
    fill(c, basin, mix(colour, C.paper, 0.36));
    c.clip(basin);
    bloom(c, 15, 23, 22, 20, colour, 0.86, 73);
    bloom(c, 29, 32, 16, 11, C.ink, 0.24, 22);
    grain(c, basin, 0.55);
    const cuts = new Path2D();
    for (let i = 0; i < 4; i++) {
      cuts.moveTo(7 + i * 4, 40);
      cuts.quadraticCurveTo(36, 44 - i * 2, 44, 8 + i * 4);
    }
    hatch(c, basin, cuts, wash(C.ink, 0.64));
    line(c, basin, mix(colour, C.ink, 0.52), 2);
  }));
  let previous = "";
  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, w, h);
    label(ctx, tr("一方越多，另一方越难生产", "Each slows production of the other"), w / 2, 20,
      { align: "center", size: 13, halo: false });
    ctx.lineCap = "round";
    const plot = { x: 42, y: 145, w: w - 66, h: h - 180 };
    const xmax = Math.max(40, as.length - 1);
    const dx = plot.w / xmax;
    // The same tiny bar above a shaded interval identifies which pulse was on.
    for (const [name, v, colour, dir] of [["A", a, C.membrane, 1], ["B", b, C.selfish, -1]] as const) {
      const x = w * (dir > 0 ? 0.2 : 0.8), y = 69;
      const end = w - x - dir * 35, py = y - dir * 9;
      ctx.lineWidth = 1.5 + v * 2;
      ctx.strokeStyle = colour;
      ctx.globalAlpha = 0.32 + v * 0.68;
      ctx.beginPath(); ctx.moveTo(x + dir * 33, py); ctx.lineTo(end, py);
      ctx.moveTo(end, py - 7); ctx.lineTo(end, py + 7); ctx.stroke();
      ctx.globalAlpha = 1;
      if (pulse && target === name) {
        const u = easeInOut(1 - pulse / 90);
        circle(ctx, x + dir * 33 + (end - x - dir * 33) * u, py, 4);
        ctx.fillStyle = colour; ctx.fill();
        ctx.strokeStyle = C.card; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.strokeStyle = colour;
      }
      circle(ctx, x, y, 24);
      ctx.fillStyle = C.card; ctx.fill();
      ctx.lineWidth = 2; ctx.stroke();
      const radius = 22 * Math.sqrt(v);
      if (radius > 0) ctx.drawImage(pools[dir < 0 ? 1 : 0], x - radius, y - radius, 2 * radius, 2 * radius);
      if (pulse && target === name) {
        circle(ctx, x, y, 29); ctx.stroke();
      }
      label(ctx, `${name}  ${Math.round(v * 100)}%`, x, y + 41, { align: "center", size: 14, weight: 600, halo: false });
      for (let i = 1; i < pulses.length; i++) {
        if (pulses[i] !== name) continue;
        const from = i - 1;
        while (pulses[i + 1] === name) i++;
        ctx.fillStyle = colour;
        ctx.globalAlpha = 0.11;
        ctx.fillRect(plot.x + from * dx, plot.y, (i - from) * dx, plot.h);
        ctx.globalAlpha = 1;
        ctx.fillRect(plot.x + from * dx, plot.y - 6, (i - from) * dx, 3);
        if ((i - from) * dx > 12) {
          label(ctx, name, plot.x + (from + i) * dx / 2, plot.y - 15, { align: "center", size: 11, weight: 600, halo: false });
        }
      }
    }
    lineChart(ctx, plot, [{ data: as, color: C.membrane, width: 2.5 }, { data: bs, color: C.selfish, width: 2.5 }], {
      xmax, ymin: 0, ymax: 1, yTicks: [0, 0.5, 1], yFmt: v => `${100 * v}%`, xLabel: tr("时间 →", "Time →"),
    });
    if (remaining.length > 1 && remaining[0] > 0.005) {
      ctx.save();
      ctx.beginPath();
      remaining.forEach((v, i) => ctx.lineTo(plot.x + (as.length - remaining.length + i) * dx, plot.y + (1 - v) * plot.h));
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    const x = plot.x + (as.length - 1) * dx;
    for (const [name, v, colour] of [["A", a, C.membrane], ["B", b, C.selfish]] as const) {
      const y = plot.y + (1 - v) * plot.h;
      circle(ctx, x, y, 4);
      ctx.fillStyle = colour; ctx.fill();
      if (Math.abs(a - b) * plot.h > 16) label(ctx, name, x + 7, y, { weight: 600, halo: C.paper });
    }
    const old = Math.round(100 * cohort);
    const status = pulse ? tr(`正在推 ${target}`, `Pulsing ${target}`) : !pulses.includes(target) && !old
      ? tr("推一下较少的一方", "Pulse the scarcer protein")
      : tr(`虚线 · 老一批 ${target} ${old}%`, `Dashed · old ${target} ${old}%`);
    const replaced = !pulse && !old && pulses.includes(target) && (target === "A" ? a : b) > 0.8;
    const msg = `${status} · A ${Math.round(a * 100)}% · B ${Math.round(b * 100)}%` +
      (replaced ? tr(`。老一批几乎没了，细胞新造的 ${target} 补上了。`, `. Fresh ${target} has replaced nearly all of the old batch.`) : "");
    if (msg !== previous) out.textContent = previous = msg;
  }
  draw();
  // Preserve both traces and the cohort that was present when the push
  // ended. A jump past a pulse must consume exactly the same random draws.
  guide(el, (_, tick, previous, random) => {
    if (previous < 0) {
      play.set(false);
      fluctuation.set(false);
      a = .98; b = .015;
      acc = sample = pulse = cohort = 0;
      pulsed = false;
      target = "A";
      as.splice(0, as.length, a);
      bs.splice(0, bs.length, b);
      pulses.splice(0, pulses.length, "");
      remaining.length = 0;
    }
    for (let i = Math.max(0, previous); i < tick; i++) {
      if (i === 120 || i === 1110) push("B");
      if (i === 600) push("A");
      if (i === 1050) fluctuation.set(true);
      step(random);
    }
    draw();
  }, [2124]);
  animate(host, dt => {
    if (!play.isPlaying()) return;
    acc += dt;
    let redraw = false;
    while (acc >= 1 / 60) {
      acc -= 1 / 60; step();
      if (!sample) redraw = true;
    }
    if (redraw || pulse) draw();
  });
}
