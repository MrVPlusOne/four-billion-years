// The wrinkled pea, from DNA to seed shape. The gene for a starch-making
// enzyme comes in two copies; a jumping gene sitting in a copy breaks it.
// While the seed fills, sugar arrives from the mother plant and the enzyme
// helps pack it into starch grains. Sugar left loose draws water in, so the
// seed swells; when it dries at the end, it loses that water and its
// stretched coat wrinkles.

import { FONT, NARROW, animate, css, playButton, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";
import { ease, label, wrap } from "./cell-kit";

const SUGAR = "#d9a520";
const STARCH = "#f4f1e6";
const STARCH_EDGE = "#c8bfa3";
const WATER = "#5b9bd5";
const ENZYME = "#7b5ea7";
const COAT = "#7f9f45";
const TE = "#d9a520";
/** Phase boundaries, in seconds: filling, taking up water, drying, hold. */
const FILL = 7;
const SWELL = 10;
const DRY = 14;
const LOOP = 17;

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
  const s = stage(host, 0.56, 440, () => draw(), 1.4);
  const ctl = row(host);
  const play = playButton(ctl, true);
  let good = 2;
  segmented(ctl, "", [
    { label: tr("两份都好", "Two good copies"), value: 2 },
    { label: tr("一好一坏", "One of each"), value: 1 },
    { label: tr("两份都坏", "Two broken"), value: 0 },
  ], good, (v) => {
    good = v;
    reset();
  });
  const out = readout(host);

  let t = 0;
  let sugars: Sugar[] = [];
  let grains: number[] = [];
  let drops: Drop[] = [];
  let swell = 0;
  let maxSwell = 0;
  let arrived = 0;

  const reset = () => {
    t = 0;
    sugars = [];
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
    if (t > LOOP) reset();
    if (t < FILL && Math.random() < dt * 14) {
      // Sugar arrives through the stalk.
      sugars.push({ x: -1, y: (Math.random() - 0.5) * 0.15, t: 0 });
      arrived++;
    }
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
        grains[Math.floor(Math.random() * grains.length)]++;
        return false;
      }
      return true;
    });
    // Loose sugar inside the seed pulls water in until it is balanced; drying lets it all out.
    const loose = sugars.filter((sg) => sg.t > 0.6).length;
    const inside = drops.filter((d) => !d.out);
    if (t < SWELL && inside.length < loose * 1.2 && Math.random() < dt * 25) drops.push({ a: Math.random() * Math.PI * 2, r: 1.25, out: false, t: 0 });
    if (t > SWELL) for (const d of drops) d.out = true;
    for (const d of drops) {
      d.t += dt;
      d.r += (d.out ? 0.9 : -0.6) * dt;
      if (!d.out && d.r < 0.3) d.r = 0.3 + Math.random() * 0.4;
    }
    drops = drops.filter((d) => d.r < 1.4);
    swell = Math.min(1, drops.filter((d) => !d.out).length / 100);
    maxSwell = Math.max(maxSwell, swell);
  }

  function draw() {
    const { ctx, w, h } = s;
    const narrow = w < NARROW;
    ctx.clearRect(0, 0, w, h);
    const fs = narrow ? 11 : 12.5;

    // The gene, two copies, with a jumping gene sitting in the broken ones.
    const gx = 14;
    const gw = narrow ? w - 80 : w * 0.42;
    ctx.font = `${fs}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = css("--muted");
    ctx.fillText(tr("造淀粉用的一个酶的基因，两份拷贝：", "The gene for a starch-making enzyme, two copies:"), gx, 18);
    for (let i = 0; i < 2; i++) {
      const y = 30 + i * 20;
      const broken = i >= good;
      ctx.fillStyle = css("--blue");
      ctx.fillRect(gx, y, gw, 10);
      if (broken) {
        const ix = gx + gw * 0.42;
        ctx.fillStyle = TE;
        ctx.fillRect(ix, y - 3, gw * 0.16, 16);
        ctx.fillStyle = css("--ink-soft");
        ctx.font = `${fs - 1}px ${FONT}`;
        label(ctx, tr("转座子", "transposon"), ix + gw * 0.17, y + 9, "#8a6a10");
      }
      ctx.font = `${fs - 1}px ${FONT}`;
      label(ctx, broken ? tr("坏了", "broken") : tr("好的", "works"), gx + gw + 6, y + 9, broken ? css("--accent") : css("--green"));
    }

    // The seed.
    const cx = narrow ? w / 2 : w * 0.36;
    const cy = narrow ? 80 + (h - 80) * 0.4 : 70 + (h - 70) * 0.5;
    const R0 = Math.min(narrow ? w * 0.28 : w * 0.2, (h - 80) * (narrow ? 0.24 : 0.36));
    const dryK = t > SWELL ? ease((t - SWELL) / (DRY - SWELL)) : 0;
    const contents = R0 * (1 + 0.32 * swell);
    const coat = R0 * (1 + 0.32 * maxSwell);
    // Wrinkles: the coat stretched by the swelling has nowhere to go once the seed shrinks.
    const slack = Math.max(0, coat - contents) / R0;
    ctx.beginPath();
    const n = 90;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wr = 1 - slack * (0.62 + 0.28 * Math.sin(6 * a + 0.7) + 0.1 * Math.sin(11 * a)) * dryK;
      const r = Math.max(contents, coat * wr);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.92;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "#e6efcf";
    ctx.fill();
    ctx.strokeStyle = COAT;
    ctx.lineWidth = 3;
    ctx.stroke();
    // The stalk from the mother plant.
    ctx.strokeStyle = COAT;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - coat - 40, cy - 6);
    ctx.lineTo(cx - coat, cy);
    ctx.stroke();
    // Starch grains.
    grains.forEach((g, i) => {
      if (!g) return;
      const a = i * 2.4;
      const d = 0.45 * R0 * (i % 3 === 0 ? 0.3 : 1);
      const gr = Math.min(R0 * 0.22, 3 + Math.sqrt(g) * 2.6);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, gr, 0, Math.PI * 2);
      ctx.fillStyle = STARCH;
      ctx.fill();
      ctx.strokeStyle = STARCH_EDGE;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // Enzymes at work.
    const enzymes = good === 0 ? 0 : good * 3;
    ctx.fillStyle = ENZYME;
    for (let i = 0; i < enzymes; i++) {
      const a = i * 1.9 + t * 0.7;
      const d = R0 * (0.25 + 0.4 * ((i * 0.37) % 1));
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, 5.5, 0.5, Math.PI * 2 - 0.5);
      ctx.closePath();
      ctx.fill();
    }
    // Loose sugar.
    ctx.fillStyle = SUGAR;
    for (const sg of sugars) {
      const x = sg.x < -0.78 ? cx - coat - 40 + (sg.x + 1) * 180 : cx + sg.x * R0;
      ctx.beginPath();
      ctx.arc(x, cy + sg.y * R0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Water.
    ctx.fillStyle = WATER;
    for (const d of drops) {
      ctx.globalAlpha = d.out ? Math.max(0, 1.4 - d.r) : 1;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(d.a) * d.r * contents, cy + Math.sin(d.a) * d.r * contents * 0.92, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Phase and legend.
    const phase = t < FILL ? tr("① 种子灌浆：母株把糖运进来，酶把糖装进淀粉粒", "① Filling: the mother plant sends sugar in; the enzyme packs it into starch grains")
      : t < SWELL ? tr("② 散着的糖把水吸进来，种子胀大", "② Loose sugar draws water in, and the seed swells")
      : tr("③ 种子成熟、变干：水走了，撑大的种皮皱了起来", "③ The seed ripens and dries: the water leaves, and a stretched coat wrinkles");
    const lx = narrow ? 14 : w * 0.62;
    const ly = narrow ? h - 44 : 90;
    const legendW = narrow ? w - 28 : w * 0.36;
    ctx.font = `600 ${fs}px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = css("--ink-soft");
    let yy = ly;
    for (const part of wrap(ctx, phase, legendW)) {
      ctx.fillText(part, lx, yy);
      yy += fs + 5;
    }
    if (!narrow) {
      yy += 10;
      ctx.font = `${fs}px ${FONT}`;
      const items: [string, string][] = [
        [SUGAR, tr("糖", "sugar")],
        [ENZYME, tr("酶（基因造的蛋白质）", "enzyme (made from the gene)")],
        [STARCH_EDGE, tr("淀粉粒", "starch grain")],
        [WATER, tr("水", "water")],
      ];
      for (const [c, txt] of items) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(lx + 5, yy - 4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css("--muted");
        ctx.fillText(txt, lx + 16, yy);
        yy += fs + 8;
      }
    }

    const starch = grains.reduce((a, b) => a + b, 0);
    const loose = sugars.length;
    const result = t > SWELL + 1 ? (slack * dryK > 0.12 ? tr("<b>皱粒</b>", "<b>wrinkled</b>") : tr("<b>圆粒</b>", "<b>round</b>")) : "…";
    out.innerHTML = tr(
      `运来的糖 ${arrived} · 装进淀粉的 ${starch} · 还散着的 ${loose} · 结果：${result}`,
      `Sugar delivered ${arrived} · packed into starch ${starch} · still loose ${loose} · result: ${result}`,
    );
  }

  animate(host, (dt) => {
    if (play.isPlaying()) step(dt);
    draw();
  });
  reset();
}
