// The membrane's turbine (ATP synthase). Protons crowded on one side of the
// membrane flow back through a rotor; every proton turns the ring by one of
// its eight places, the shaft turns with it, and the head below presses out
// one ATP every third of a turn. With no difference across the membrane, it
// stops.

import { FONT, animate, css, randn, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

/** Places on the rotor ring: animals have 8, so 8 protons per turn. */
const SITES = 8;
const ATP_PER_TURN = 3;
/** Protons a second through the turbine at the steepest difference, in animation time. */
const MAX_RATE = 7;

interface Dot {
  x: number;
  y: number;
}
interface Moving extends Dot {
  /** 0..1 along its path. */
  t: number;
}
interface Made {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.66, 480, () => draw(), 1.15);
  const ctl = row(host);
  let gradient = 0.7;
  slider(ctl, {
    label: tr("膜两边的质子差", "Proton difference across the membrane"),
    min: 0,
    max: 1,
    step: 0.05,
    value: gradient,
    fmt: (v) => (v === 0 ? tr("没有", "none") : v < 0.4 ? tr("小", "small") : v < 0.75 ? tr("中", "medium") : tr("大", "large")),
    onInput: (v) => (gradient = v),
  });
  const out = readout(host);

  // Ring angle (radians) and where it is easing towards; one proton adds 2π/8.
  let angle = 0;
  let target = 0;
  const loaded = new Array<boolean>(SITES).fill(false);
  let protons = 0;
  let atps = 0;
  let nextAtp = (Math.PI * 2) / ATP_PER_TURN;
  let clock = 0;
  let entering: Moving | null = null;
  let leaving: Moving[] = [];
  let made: Made[] = [];
  let glow = -1;
  let glowT = 0;
  const above: Dot[] = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() }));
  let below: Dot[] = Array.from({ length: 6 }, () => ({ x: Math.random(), y: Math.random() }));

  /** Geometry, recomputed from the canvas size. */
  const geo = () => {
    const { w, h } = s;
    const narrow = w < 520;
    const mTop = h * (narrow ? 0.3 : 0.32);
    const mBot = mTop + 34;
    const cx = w * (narrow ? 0.4 : 0.36);
    const rx = Math.min(64, w * 0.15);
    const headY = mBot + Math.min(110, h * 0.24);
    return { w, h, mTop, mBot, mid: (mTop + mBot) / 2, cx, rx, ry: 12, headY, headR: Math.min(54, w * 0.13) };
  };

  function tick(dt: number) {
    clock += dt;
    const g = geo();
    angle += (target - angle) * Math.min(1, dt * 10);
    // A proton steps in when one bumps into the inlet; how often depends on the difference.
    if (!entering && Math.random() < gradient * MAX_RATE * dt && target - angle < 0.6) {
      entering = { x: g.cx + g.rx + 30 + randn() * 20, y: g.mTop - 50 - Math.random() * 40, t: 0 };
    }
    if (entering) {
      entering.t += dt / 0.35;
      if (entering.t >= 1) {
        entering = null;
        loaded[siteAt(0)] = true;
        target += (Math.PI * 2) / SITES;
        protons++;
      }
    }
    // A loaded place that has come round to just before the inlet lets its proton out below.
    for (let i = 0; i < SITES; i++) {
      const a = norm(angle + (i * Math.PI * 2) / SITES);
      if (loaded[i] && a > Math.PI * 2 - (Math.PI * 2) / SITES + 0.15) {
        loaded[i] = false;
        leaving.push({ x: g.cx + g.rx, y: g.mBot, t: 0 });
      }
    }
    for (const m of leaving) m.t += dt / 0.6;
    for (const m of leaving.filter((m) => m.t >= 1)) below.push({ x: (m.x + 40 + randn() * 10) / g.w, y: 0.15 });
    leaving = leaving.filter((m) => m.t < 1);
    // Protons below drift off (to be pumped back up by breathing); the pool above is kept by the slider.
    if (below.length > 14) below.shift();
    // The head presses out one ATP every third of a turn.
    while (angle >= nextAtp) {
      nextAtp += (Math.PI * 2) / ATP_PER_TURN;
      atps++;
      glow = atps % 3;
      glowT = 1;
      const a = -Math.PI / 2 + (glow * Math.PI * 2) / 3;
      made.push({ x: g.cx + Math.cos(a) * g.headR * 0.6, y: g.headY + 10, vx: -40 + randn() * 15, vy: 30 + randn() * 10, age: 0 });
    }
    glowT = Math.max(0, glowT - dt * 2);
    for (const m of made) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vx *= 0.98;
      m.vy *= 0.98;
      m.age += dt;
    }
    made = made.filter((m) => m.age < 2.2);
  }

  /** The ring place currently at angle `a` (0 is at the inlet, on the right). */
  const siteAt = (a: number) => {
    let best = 0;
    let bestD = 9;
    for (let i = 0; i < SITES; i++) {
      const d = Math.abs(angDiff(norm(target + (i * Math.PI * 2) / SITES), a));
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };

  function draw() {
    const { ctx } = s;
    const g = geo();
    const { w, h, mTop, mBot, mid, cx, rx, headY, headR } = g;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    // Protons above: as many as the slider says.
    const nAbove = Math.round(8 + gradient * 80);
    ctx.fillStyle = css("--accent");
    for (let i = 0; i < nAbove; i++) {
      const p = above[i];
      p.x = wrap(p.x + randn() * 0.004);
      p.y = Math.min(1, Math.max(0, p.y + randn() * 0.006));
      dot(ctx, p.x * w, 8 + p.y * (mTop - 18), 3.2);
    }
    for (const p of below) {
      p.x = wrap(p.x + randn() * 0.004);
      p.y = Math.min(1, Math.max(0, p.y + randn() * 0.006));
      dot(ctx, p.x * w, mBot + 10 + p.y * (h - mBot - 20), 3.2);
    }
    // Back half of the ring.
    drawRing(ctx, g, false);
    // Membrane, with a gap where the turbine sits.
    const gapL = cx - rx - 8;
    const gapR = cx + rx + 34;
    drawMembrane(ctx, 0, gapL, mTop, mBot);
    drawMembrane(ctx, gapR, w, mTop, mBot);
    // Stator: the fixed part beside the ring with the proton's way in and out, and the arm holding the head still.
    ctx.fillStyle = "#9aa7b5";
    roundRect(ctx, cx + rx + 6, mTop - 10, 24, mBot - mTop + 20, 8);
    ctx.fill();
    ctx.strokeStyle = "#9aa7b5";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + rx + 18, mBot + 8);
    ctx.quadraticCurveTo(cx + rx + 20, headY - headR * 0.4, cx + headR * 0.75, headY - headR * 0.55);
    ctx.stroke();
    // Shaft: turns with the ring; the bulge shows which way it points.
    const sx = Math.sin(angle) * 7;
    ctx.fillStyle = "#6b7f95";
    roundRect(ctx, cx - 5, mid, 10, headY - mid, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + sx, headY - headR * 0.75, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawRing(ctx, g, true);
    // Head: three lobes where ATP is made (it does not turn).
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
      ctx.fillStyle = k === glow && glowT > 0 ? mixGold(glowT) : k % 2 ? "#c9b48a" : "#b89a63";
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a + Math.PI / 2) * headR * 0.45, headY + 6, headR * 0.42, headR * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Protons on the move and riding the ring.
    if (entering) {
      const t = entering.t;
      const ex = entering.x + (cx + rx + 18 - entering.x) * t;
      const ey = entering.y + (mid - 4 - entering.y) * t;
      ctx.fillStyle = css("--accent");
      dot(ctx, ex, ey, 3.6);
    }
    for (const m of leaving) {
      ctx.fillStyle = css("--accent");
      dot(ctx, m.x + 18 + m.t * 30, m.y + 6 + m.t * 40, 3.6);
    }
    // ATP leaving the head.
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = "center";
    for (const m of made) {
      ctx.globalAlpha = Math.min(1, 2.2 - m.age);
      ctx.fillStyle = css("--gold");
      dot(ctx, m.x, m.y, 6);
      ctx.fillStyle = "#8a6a10";
      ctx.fillText("ATP", m.x, m.y - 9);
      ctx.globalAlpha = 1;
    }
    drawBottomView(ctx, g);
    // Labels.
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--ink-soft");
    ctx.textAlign = "left";
    ctx.fillText(tr("膜这一边：质子多", "this side: lots of protons"), 8, 16);
    ctx.fillText(tr("膜那一边：质子少", "other side: few protons"), 8, h - 10);
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    ctx.fillText(tr("膜", "membrane"), w - 8, mTop - 6);
    ctx.textAlign = "left";
    ctx.fillText(tr("转子", "rotor"), cx - rx - 2, mTop - 24);
    if (w < 520) ctx.fillText(tr("头部：造 ATP 的地方", "head: where ATP is made"), cx - headR, headY + headR + 22);
    else ctx.fillText(tr("头部：造 ATP 的地方", "head: where ATP is made"), cx + headR + 6, headY + headR * 0.8);
    const turns = protons / SITES;
    out.innerHTML =
      gradient === 0
        ? tr("两边的质子一样多，涡轮就停了：没有落差，水坝发不了电。", "With the same number of protons on both sides, the turbine stops: no drop, no power from the dam.")
        : tr(
            `转了 <b>${turns.toFixed(1)}</b> 圈 · 流过 <b>${protons}</b> 个质子 · 造出 <b>${atps}</b> 个 ATP`,
            `<b>${turns.toFixed(1)}</b> turns · <b>${protons}</b> protons through · <b>${atps}</b> ATP made`,
          );
  }

  function drawRing(ctx: CanvasRenderingContext2D, g: ReturnType<typeof geo>, front: boolean) {
    for (let i = 0; i < SITES; i++) {
      const a = norm(angle + (i * Math.PI * 2) / SITES);
      const isFront = Math.sin(a) >= 0;
      if (isFront !== front) continue;
      const x = g.cx + Math.cos(a) * g.rx;
      const y = g.mid + Math.sin(a) * g.ry;
      ctx.fillStyle = i === 0 ? "#3f6fa8" : front ? "#6f9bd0" : "#a9c3e3";
      roundRect(ctx, x - 9, y - 21, 18, 42, 8);
      ctx.fill();
      if (loaded[i]) {
        ctx.fillStyle = css("--accent");
        dot(ctx, x, y - 4, 3.6);
      }
    }
  }

  /** A small view of the head from below: the shaft's bulge points at one lobe at a time. */
  function drawBottomView(ctx: CanvasRenderingContext2D, g: ReturnType<typeof geo>) {
    const r = Math.min(40, g.w * 0.1);
    const x = g.w - r - 18;
    const y = g.headY + 4;
    ctx.fillStyle = css("--card");
    ctx.beginPath();
    ctx.arc(x, y, r + 8, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 3;
      const lobe = k % 2 === 0 ? k / 2 : -1;
      ctx.fillStyle = lobe >= 0 ? (lobe === glow && glowT > 0 ? mixGold(glowT) : "#b89a63") : "#d8d2c4";
      dot(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.36);
    }
    ctx.strokeStyle = "#6b7f95";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle - Math.PI / 2) * r * 0.45, y + Math.sin(angle - Math.PI / 2) * r * 0.45);
    ctx.stroke();
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    ctx.fillText(tr("从下面看头部", "head, seen from below"), g.w - 6, y - r - 14);
  }

  animate(host, (dt) => {
    tick(dt);
    draw();
  });
  draw();
}

function drawMembrane(ctx: CanvasRenderingContext2D, x0: number, x1: number, top: number, bot: number) {
  ctx.strokeStyle = "#e3c27a";
  ctx.lineWidth = 1.5;
  for (let x = x0 + 5; x < x1 - 2; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x - 1.5, top + 4);
    ctx.lineTo(x + 1.5, (top + bot) / 2 - 1);
    ctx.moveTo(x - 1.5, bot - 4);
    ctx.lineTo(x + 1.5, (top + bot) / 2 + 1);
    ctx.stroke();
  }
  ctx.fillStyle = css("--membrane");
  for (let x = x0 + 5; x < x1 - 2; x += 9) {
    dot(ctx, x, top + 3, 3.6);
    dot(ctx, x, bot - 3, 3.6);
  }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function mixGold(t: number): string {
  return `rgba(${Math.round(184 + (240 - 184) * t)},${Math.round(154 + (200 - 154) * t)},${Math.round(99 - 60 * t)},1)`;
}

const norm = (a: number) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
const angDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const wrap = (x: number) => x - Math.floor(x);
