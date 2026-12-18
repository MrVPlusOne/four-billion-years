// The wrinkled pea, from DNA to seed shape. The gene for a starch-making
// enzyme comes in two copies; a jumping gene sitting in a copy breaks it.
// While the seed fills, sugar arrives from the mother plant and the enzyme
// helps pack it into starch grains. Sugar left loose draws water in, so the
// seed swells; when it dries at the end, it loses that water and its
// stretched coat wrinkles.

import { C, NARROW, PEN, animate, button, circle, easeInOut as ease, label, legend, mix, playButton, readout, row, segmented, stage, stepDots, stepText, wash } from "./lib";
import { bloom, grain, line, plate } from "./illustration";
import { proteinSurface } from "./protein-surface";
import { tr } from "../i18n";
import { lerp } from "./cell-kit";

const SUGAR = C.energy;
const STARCH = C.paper;
const STARCH_EDGE = C.machine;
const WATER = C.membrane;
const ENZYME = C.machine;
const COAT = C.ok;
const PEA = mix(C.ok, C.paper, 0.83);
const TE = mix(C.selfish, C.ink, 0.1);
/** Phase boundaries, in seconds: filling, taking up water, drying. */
const FILL = 7;
const SWELL = 10;
const DRY = 14;
const DT = 1 / 60;

interface Sugar {
  x: number;
  y: number;
  /** Seconds since it arrived. */
  t: number;
}
interface Drop {
  a: number;
  r: number;
  out: boolean;
  t: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.63, 445, draw, 1.4);
  // Let the outline fold over a cut surface that swells with the seed.
  const flesh = plate(200, 200, c => {
    c.fillStyle = PEA; c.fillRect(0, 0, 200, 200);
    bloom(c, 21, 158, 64, 104, C.ok, 0.22, 9);
    bloom(c, 154, 21, 86, 67, C.ok, 0.2, 32);
    bloom(c, 97, 91, 84, 75, C.paper, 0.83, 74);
    const area = new Path2D();
    area.rect(0, 0, 200, 200);
    grain(c, area, 0.29);
    for (let i = 0; i < 9; i++) {
      c.beginPath(); c.arc(98, 99, 78 + 2.5 * i, 0.36 - i * 0.08, 1.5 + i * 0.1);
      c.strokeStyle = wash(C.inkSoft, 0.16 + i * 0.023);
      c.lineWidth = PEN.hairline; c.stroke();
    }
  });
  const starchGrain = plate(36, 32, c => {
    c.beginPath(); c.ellipse(18, 16, 16, 13.5, 0, 0, Math.PI * 2);
    c.fillStyle = STARCH; c.fill();
    c.lineWidth = 1.9; c.strokeStyle = STARCH_EDGE; c.stroke();
    // Off-centre growth rings distinguish starch from the round sugars.
    c.strokeStyle = wash(STARCH_EDGE, 0.66); c.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      c.beginPath(); c.ellipse(13 + 2 * i, 16, 4 + 4 * i, 3 + i * 3.3, 0, -2.5, 2.9);
      c.stroke();
    }
  });
  const enzyme = proteinSurface(24, 24, [
    [9, 13, 7.5, 8], [13, 7, 7, 5.5], [15, 18, 6, 4.5],
  ]);
  const fold = new Path2D("M0 0C-10 4 -14 -7 -22 -3");
  const ctl = row(host);
  let t = 0;
  const play = playButton(ctl, true);
  button(ctl, tr("下一步", "Step"), () => {
    play.set(false);
    if (t >= DRY) reset();
    const stop = t < FILL ? FILL : t < SWELL ? SWELL : DRY;
    while (t < stop) step(DT);
    draw();
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  let good = 2;
  segmented(ctl, "", [
    { label: tr("两份都好", "Two good"), value: 2 },
    { label: tr("一好一坏", "One of each"), value: 1 },
    { label: tr("两份都坏", "Two broken"), value: 0 },
  ], good, (v) => {
    good = v;
    reset();
  });
  const out = readout(host);

  let elapsed = 0;
  let description = "";
  let sugars: Sugar[] = [];
  let grains: number[] = [];
  const packing: { x: number; y: number; index: number; at: number }[] = [];
  let drops: Drop[] = [];
  let swell = 0;
  let maxSwell = 0;
  let arrived = 0;

  const reset = () => {
    elapsed = t = 0;
    sugars = [];
    packing.length = 0;
    grains = Array.from({ length: 9 }, () => 0);
    drops = [];
    swell = 0;
    maxSwell = 0;
    arrived = 0;
    draw();
  };
  /** How fast loose sugar gets packed into starch: other enzymes still make a little without this one. */
  const packRate = () => (good === 0 ? 0.06 : good === 1 ? 2.2 : 3);

  function step(dt: number) {
    t += dt;

    if (t < FILL && Math.random() < dt * 14) {
      // Sugar arrives through the stalk.
      sugars.push({ x: -1, y: (Math.random() - 0.5) * 0.15, t: 0 });
      arrived++;
    }
    while (packing.length && t - packing[0].at > 0.32) packing.shift();
    sugars = sugars.filter((sg) => {
      sg.t += dt;
      // Drift in from the stalk, then jiggle about inside.
      sg.x += (sg.t < 0.6 ? 1.1 * dt : 0) + (Math.random() - 0.5) * 0.08;
      sg.y += (Math.random() - 0.5) * 0.08;
      const d = Math.hypot(sg.x, sg.y);
      if (d > 0.78) {
        sg.x *= 0.78 / d;
        sg.y *= 0.78 / d;
      }
      if (sg.t > 0.6 && Math.random() < packRate() * dt) {
        const index = Math.floor(Math.random() * grains.length);
        grains[index]++;
        packing.push({ x: sg.x, y: sg.y, index, at: t });
        return false;
      }
      return true;
    });
    // Loose sugar inside the seed pulls water in until it is balanced; drying lets it all out.
    const loose = sugars.reduce((n, sg) => n + Number(sg.t > 0.6), 0);
    if (t < SWELL && drops.length < loose * 1.2 && Math.random() < dt * 25) drops.push({ a: Math.random() * Math.PI * 2, r: 1.25, out: false, t: 0 });
    if (t > SWELL) for (const d of drops) d.out = true;
    for (const d of drops) {
      d.t += dt;
      d.r += (d.out ? 0.9 : -0.6) * dt;
      if (!d.out && d.r < 0.3) d.r = 0.3 + Math.random() * 0.4;
    }
    drops = drops.filter((d) => d.r < 1.4);
    swell = Math.min(1, drops.length / 100);
    maxSwell = Math.max(maxSwell, swell);
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    const phase = t < FILL ? 1 : t < SWELL ? 2 : 3;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const gx = 16, gw = (narrow ? w : w * 0.54) - 98;
    label(ctx, tr("造淀粉所需的一种酶 · 两份基因", "Two copies of a starch enzyme gene"), gx, 21, { weight: 600, size: 13, halo: false });
    for (let i = 0; i < 2; i++) {
      const y = 48 + i * 26;
      const broken = i >= good;
      ctx.fillStyle = C.inkSoft;
      ctx.fillRect(gx, y - 4, gw, 1.5);
      ctx.fillRect(gx, y + 3, gw, 1.5);
      for (let x = gx + 2; x < gx + gw; x += 7) ctx.fillRect(x, y - 3, 1, 7);
      if (broken) {
        ctx.fillStyle = TE;
        ctx.beginPath(); ctx.roundRect(gx + gw / 2 - 42, y - 10, 84, 20, 5); ctx.fill();
        label(ctx, tr("转座子", "transposon"), gx + gw / 2, y, { align: "center", color: C.card, weight: 600, halo: false });
      }
      label(ctx, broken ? tr("r · 坏了", "r · broken") : tr("R · 好的", "R · works"), gx + gw + 6, y, { weight: 600, halo: false });
    }
    const cx = narrow ? w / 2 : w * 0.3;
    const cy = narrow ? 93 + (h - 178) / 2 : 92 + (h - 100) / 2;
    const R0 = Math.min((h - (narrow ? 176 : 110)) * 0.29, narrow ? w * 0.285 : w * 0.165);
    const dryK = t > SWELL ? ease((t - SWELL) / (DRY - SWELL)) : 0;
    const contents = R0 * (1 + 0.32 * swell);
    const coat = R0 * (1 + 0.32 * maxSwell);
    // Wrinkles: the coat stretched by the swelling has nowhere to go once the seed shrinks.
    const slack = Math.max(0, coat - contents) / R0;
    let stalk = 0;
    ctx.beginPath();
    const n = 96;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wr = 1 - slack * (0.62 + 0.28 * Math.sin(6 * a + 0.7) + 0.1 * Math.sin(11 * a)) * dryK;
      const r = Math.max(contents, coat * wr);
      if (i === n / 2) stalk = cx - r;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.save(); ctx.clip();
    ctx.drawImage(flesh, cx - coat, cy - coat * 0.92, coat * 2, coat * 1.84);
    ctx.strokeStyle = COAT; ctx.globalAlpha = 0.48; ctx.lineWidth = 13; ctx.stroke();
    ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7; ctx.lineWidth = 9; ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = COAT; ctx.lineWidth = PEN.emphasis; ctx.stroke();
    if (dryK * slack > 0.01) {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.92);
      ctx.lineCap = "round"; ctx.globalAlpha = Math.min(0.68, slack * dryK * 2.4);
      for (let j = 0; j < 6; j++) {
        const a = (Math.PI / 2 - 0.7 + j * 2 * Math.PI) / 6;
        ctx.save(); ctx.rotate(a);
        ctx.translate(contents, 0);
        line(ctx, fold, COAT, PEN.emphasis);
        ctx.translate(0, 3); line(ctx, fold, COAT, PEN.hairline);
        ctx.restore();
      }
      ctx.restore();
    }
    // The stalk from the mother plant.
    ctx.strokeStyle = COAT;
    const stem = Math.max(12, stalk - 42);
    ctx.beginPath(); ctx.moveTo(stem, cy - 4); ctx.quadraticCurveTo(stalk - 10, cy - 1, stalk + 2, cy - 10);
    ctx.lineTo(stalk + 2, cy + 10); ctx.quadraticCurveTo(stalk - 12, cy + 1, stem, cy + 4);
    ctx.closePath(); ctx.fillStyle = PEA; ctx.fill(); ctx.lineWidth = PEN.contour; ctx.stroke();
    ctx.beginPath();
    for (const sign of [-1, 1]) {
      ctx.moveTo(stem, cy + sign * 2);
      ctx.quadraticCurveTo(stalk - 9, cy, stalk + 1, cy + sign * 6);
    }
    ctx.lineWidth = PEN.hairline; ctx.stroke();
    // Starch grains.
    grains.forEach((g, i) => {
      if (!g) return;
      const a = i * 2.4;
      const d = 0.45 * R0 * (i % 3 === 0 ? 0.3 : 1);
      const gr = Math.min(R0 * 0.22, 3 + Math.sqrt(g) * 2.6);
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.drawImage(starchGrain, -gr * 1.125, -gr, gr * 2.25, gr * 2);
      ctx.restore();
      for (const p of packing) {
        if (p.index !== i) continue;
        const k = ease((t - p.at) / 0.32);
        circle(ctx, lerp(cx + p.x * R0, x, k), lerp(cy + p.y * R0, y, k), 3.2 * (1 - k));
        ctx.fillStyle = SUGAR; ctx.fill();
      }
    });
    // Enzymes at work.
    const enzymes = good === 0 ? 0 : good * 3;
    for (let i = 0; i < enzymes; i++) {
      const a = i * 1.9 + t * 0.7;
      const d = R0 * (0.25 + 0.4 * ((i * 0.37) % 1));
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      ctx.drawImage(enzyme, x - 6, y - 6, 12, 12);
    }
    // Loose sugar.
    ctx.fillStyle = SUGAR;
    for (const sg of sugars) {
      const x = lerp(stem, cx + sg.x * R0, ease(sg.t / 0.55));
      ctx.beginPath();
      ctx.arc(x, cy + sg.y * R0 * ease(sg.t / 0.55), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Water.
    ctx.fillStyle = WATER;
    for (const d of drops) {
      ctx.globalAlpha = d.out ? Math.max(0, 1.4 - d.r) : 1;
      ctx.beginPath();
      ctx.rect(cx + Math.cos(d.a) * d.r * contents - 2, cy + Math.sin(d.a) * d.r * contents * 0.92 - 2, 4, 4);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const lx = narrow ? 14 : w * 0.58, ly = narrow ? h - 69 : 67;
    const width = w - lx - 12;
    legend(ctx, [
      { color: SUGAR, label: tr("糖", "Sugar") },
      { color: WATER, label: tr("水", "Water"), shape: "square" },
      { color: ENZYME, stamp: enzyme, label: tr("酶", "Enzyme") },
    ], lx, ly, width);
    ctx.drawImage(starchGrain, lx - 2, ly + 16, 14, 12);
    label(ctx, tr("淀粉粒", "Starch grain"), lx + 14, ly + 22, { halo: false });
    const mid = narrow ? w / 2 : lx + width / 2;
    const fy = narrow ? h - 18 : h * 0.47;
    stepDots(ctx, phase, 3, mid - 57, fy);
    const title = t >= DRY ? tr("已干燥", "Dry seed")
      : phase === 1 ? tr("糖运入", "Filling") : phase === 2 ? tr("吸水", "Water uptake") : tr("变干", "Drying");
    label(ctx, title, mid - 26, fy, { weight: 600, size: 14, halo: false });

    const starch = arrived - sugars.length;
    if (!narrow) {
      const barY = fy + 58;
      label(ctx, tr("糖去了哪里？", "Where did the sugar go?"), lx, barY - 21, { weight: 600, halo: false });
      const filled = arrived ? width * starch / arrived : 0;
      ctx.fillStyle = arrived ? SUGAR : C.line; ctx.fillRect(lx, barY, width, 10);
      ctx.fillStyle = STARCH_EDGE; ctx.fillRect(lx, barY, filled, 10);
      label(ctx, tr(`淀粉 ${starch}`, `Packed ${starch}`), lx, barY + 27, { halo: false });
      label(ctx, tr(`散糖 ${sugars.length}`, `Loose ${sugars.length}`), lx + width, barY + 27, { align: "right", halo: false });
    }
    const state = t >= DRY ? (slack > 0.12 ? tr("皱粒", "Wrinkled pea") : tr("圆粒", "Round pea"))
      : phase === 1 ? tr("母株送来糖", "Sugar arrives") : phase === 2 ? tr("散糖吸水", "Loose sugar draws in water") : tr("水分离开", "Water escapes");
    const msg = stepText(phase, 3) + " · " + state + tr(
      ` · 运来 ${arrived}，装进淀粉 ${starch}，还散着 ${sugars.length}`,
      ` · ${arrived} delivered, ${starch} packed into starch, ${sugars.length} loose`);
    if (msg !== description) out.textContent = description = msg;
  }

  animate(host, dt => {
    if (!play.isPlaying()) return;
    if (t >= DRY) reset();
    elapsed += dt;
    while (elapsed >= DT) {
      step(DT);
      elapsed -= DT;
    }
    if (t >= DRY) play.set(false);
    draw();
  });
  reset();
}
