// What an mRNA vaccine does inside one cell, over about ten days: the cell
// swallows a fat bubble into a pouch of membrane, a few message strands
// escape from the pouch and the rest are broken down; ribosomes read the
// escaped strands and make the
// spike protein, which ends up on the cell's surface; the messages are
// chewed up within days and never go into the nucleus; the immune system
// learns the spike's shape from the surface.

import { FONT, animate, button, css, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

/** Animated seconds per day. */
const DAY = 1.6;
const DAYS = 10;
const STRANDS = 5;
const MAX_SPIKES = 22;
/** Days: the bubble reaches the cell, is swallowed, and a few strands escape. */
const ARRIVE = 0.5;
const ENTER = 1;
const ESCAPED = 1.5;
const POUCH_ANGLE = -0.75;

interface Strand {
  /** Angle and distance from the cell centre where it settles. */
  a: number;
  d: number;
  /** Day it is fully chewed up. */
  gone: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.6, 460, () => draw(), 1.05);
  const ctl = row(host);
  const play = playButton(ctl, false);
  button(ctl, tr("↺ 从第 0 天开始", "↺ Back to day 0"), () => reset());
  const out = readout(host);

  let day = 0;
  let strands: Strand[] = [];
  /** Angles of spikes on the surface, in the order they arrived. */
  let spikes: number[] = [];
  let flying: { a: number; from: [number, number]; t: number }[] = [];

  const reset = () => {
    day = 0;
    strands = Array.from({ length: STRANDS }, (_, i) => ({ a: ((i + 0.3) * Math.PI * 2) / STRANDS + Math.random() * 0.3, d: 0.72 + Math.random() * 0.08, gone: 2.5 + Math.random() * 2 }));
    spikes = [];
    flying = [];
    draw();
  };

  const geo = () => {
    const { w, h } = s;
    const cx = w * (w < 520 ? 0.5 : 0.42);
    const cy = h * 0.52;
    const R = Math.min(w * (w < 520 ? 0.42 : 0.3), h * 0.42);
    return { w, h, cx, cy, R, nr: R * 0.32 };
  };

  function tick(dt: number) {
    day = Math.min(DAYS, day + dt / DAY);
    const g = geo();
    // Each live strand's ribosomes turn out spikes now and then.
    for (const st of strands) {
      const life = Math.max(0, Math.min(1, (st.gone - day) / st.gone));
      if (day > ESCAPED && day < st.gone && spikes.length + flying.length < MAX_SPIKES && Math.random() < dt * 2.5 * life) {
        const [x, y] = polar(g, st.a, st.d);
        flying.push({ a: st.a + (Math.random() - 0.5) * 2.4, from: [x, y], t: 0 });
      }
    }
    for (const f of flying) f.t += dt / 1.2;
    for (const f of flying.filter((f) => f.t >= 1)) spikes.push(f.a);
    flying = flying.filter((f) => f.t < 1);
  }

  function draw() {
    const { ctx } = s;
    const g = geo();
    const { w, h, cx, cy, R, nr } = g;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    // Cell and nucleus.
    ctx.fillStyle = "#fbefe9";
    ctx.strokeStyle = css("--membrane");
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, R, R * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const nx = cx - R * 0.2;
    const ny = cy - R * 0.05;
    ctx.fillStyle = "#efe3f2";
    ctx.strokeStyle = "#9b86b8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(nx, ny, nr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#7b5ea7";
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = -nr * 0.6; x <= nr * 0.6; x += 2) {
        const y = ny - nr * 0.3 + k * nr * 0.3 + Math.sin(x / 5 + k) * 4;
        if (x === -nr * 0.6) ctx.moveTo(nx + x, y);
        else ctx.lineTo(nx + x, y);
      }
      ctx.stroke();
    }
    // The delivery bubble: it reaches the membrane, is swallowed into a
    // pouch, and fades there once a few strands have escaped.
    const [px, py] = pouch(g, day);
    if (day < ESCAPED) {
      ctx.globalAlpha = day < ENTER ? 1 : 1 - (day - ENTER) / (ESCAPED - ENTER);
      if (day >= ARRIVE) {
        ctx.strokeStyle = css("--membrane");
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, R * 0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(217,165,32,0.25)";
      ctx.strokeStyle = css("--gold");
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, R * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = css("--accent");
      ctx.lineWidth = 2;
      const kept = day < ENTER ? 3 : 2;
      for (let i = 0; i < kept; i++) wave(ctx, px - R * 0.08, py - R * 0.06 + i * R * 0.06, R * 0.16, 1);
      ctx.globalAlpha = 1;
    }
    if (day >= ENTER) {
      for (const st of strands) {
        const left = Math.max(0, 1 - (day - ESCAPED) / (st.gone - ESCAPED));
        if (left <= 0) continue;
        // Strands drift out of the pouch to where they settle, round the
        // edge of the cell rather than across the nucleus.
        const k = Math.min(1, (day - ENTER) / (ESCAPED - ENTER));
        const turn = ((st.a - POUCH_ANGLE + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        const [x, y] = polar(g, POUCH_ANGLE + turn * k, 0.72 + (st.d - 0.72) * k);
        ctx.strokeStyle = css("--accent");
        ctx.lineWidth = 2.5;
        wave(ctx, x - R * 0.16, y, R * 0.32 * left, 1);
        // A ribosome riding along the strand while it lasts.
        const rx = x - R * 0.16 + ((day * 0.8 + st.a) % 1) * R * 0.32 * left;
        ctx.fillStyle = "#6b7f95";
        ctx.beginPath();
        ctx.ellipse(rx, y - 5, 7, 5, 0, 0, Math.PI * 2);
        ctx.ellipse(rx, y + 5, 9, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Spikes on their way and on the surface.
    for (const f of flying) {
      const [tx, ty] = polar(g, f.a, 1);
      spike(ctx, f.from[0] + (tx - f.from[0]) * f.t, f.from[1] + (ty - f.from[1]) * f.t, 0);
    }
    for (const a of spikes) {
      const [x, y] = polar(g, a, 1);
      spike(ctx, x, y, a);
    }
    // An immune cell comes to read the spikes.
    if (day > 4) {
      const k = Math.min(1, (day - 4) / 2);
      const ix = cx + R * 1.75 - k * R * 0.55;
      const iy = cy + R * 0.55;
      ctx.fillStyle = "#dbe7f5";
      ctx.strokeStyle = css("--blue");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ix, iy, R * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `11px ${FONT}`;
      ctx.fillStyle = css("--blue");
      ctx.textAlign = "center";
      ctx.fillText(tr("免疫细胞", "immune cell"), ix, iy + R * 0.2 + 14);
    }
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = css("--accent");
    ctx.fillText(tr("红色波浪：mRNA 信息", "red waves: the mRNA message"), 8, 18);
    ctx.fillStyle = css("--muted");
    ctx.fillText(tr("灰色：核糖体　红色小冠：刺突蛋白", "grey: ribosomes · red crowns: spike protein"), 8, 36);
    ctx.fillStyle = "#6a5a86";
    ctx.textAlign = "center";
    ctx.fillText(tr("细胞核：DNA 在这里", "nucleus: the DNA"), nx, ny + nr + 16);
    const live = strands.filter((st) => day < st.gone).length;
    const stage =
      day < ARRIVE
        ? tr("一个脂肪小泡带着 mRNA 靠近细胞", "a fat bubble carrying mRNA reaches the cell")
        : day < ENTER
          ? tr("细胞把小泡整个吞进去，裹在一个膜做的小袋里", "the cell swallows the bubble whole, in a pouch of membrane")
          : day < ESCAPED
            ? tr("只有一小部分 mRNA 从袋里逃出来，剩下的在袋里被拆掉", "only a few strands escape from the pouch; the rest are broken down inside it")
            : live > 0
          ? tr("核糖体照着 mRNA 造刺突蛋白；mRNA 一边被拆掉", "ribosomes read the mRNA and make spike protein, while the mRNA is chewed up")
          : tr("mRNA 已经拆完了，它从没进过细胞核；刺突蛋白留在表面，免疫系统照着它认", "the mRNA is gone, and never entered the nucleus; the spikes stay on the surface for the immune system to learn");
    out.innerHTML = tr(`第 <b>${day.toFixed(1)}</b> 天 · ${stage}`, `Day <b>${day.toFixed(1)}</b> · ${stage}`);
  }

  animate(host, (dt) => {
    if (play.isPlaying()) tick(dt);
    draw();
  });
  reset();
}

/** Where the delivery bubble is: outside, then at the membrane, then just inside it. */
function pouch(g: { cx: number; cy: number; R: number }, day: number): [number, number] {
  const [ex, ey] = polar(g, POUCH_ANGLE, 1);
  const [ix, iy] = polar(g, POUCH_ANGLE, 0.72);
  if (day < ARRIVE) {
    const k = day / ARRIVE;
    return [ex + (1 - k) * g.R * 0.6, ey - (1 - k) * g.R * 0.25];
  }
  const k = Math.min(1, (day - ARRIVE) / (ENTER - ARRIVE));
  return [ex + (ix - ex) * k, ey + (iy - ey) * k];
}

function polar(g: { cx: number; cy: number; R: number }, a: number, d: number): [number, number] {
  return [g.cx + Math.cos(a) * g.R * d, g.cy + Math.sin(a) * g.R * 0.86 * d];
}

function wave(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, amp: number) {
  ctx.beginPath();
  for (let i = 0; i <= len; i += 2) {
    const yy = y + Math.sin(i / 4) * 3 * amp;
    if (i === 0) ctx.moveTo(x + i, yy);
    else ctx.lineTo(x + i, yy);
  }
  ctx.stroke();
}

function spike(ctx: CanvasRenderingContext2D, x: number, y: number, a: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a + Math.PI / 2);
  ctx.fillStyle = "#c2562b";
  ctx.fillRect(-1.5, -12, 3, 10);
  ctx.beginPath();
  ctx.arc(-4, -13, 3, 0, Math.PI * 2);
  ctx.arc(0, -15, 3, 0, Math.PI * 2);
  ctx.arc(4, -13, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
