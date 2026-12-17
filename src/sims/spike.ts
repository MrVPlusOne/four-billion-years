// A nerve impulse travelling along two equally thin fibres, one bare and one
// wrapped in myelin. Along the bare fibre each patch of membrane opens its
// sodium channels in turn, so the flip creeps along; along the wrapped one,
// ions can only cross at the gaps, and the signal jumps from gap to gap.
// Gold dots: sodium rushing in; purple dots: potassium flowing out. A trace
// underneath records the voltage at one point on each fibre.

import { FONT, NARROW, animate, button, css, readout, row, stage } from "./lib";
import { tr } from "../i18n";

/** Seconds of animation for the bare fibre's signal to cross the whole width. */
const BARE_CROSS = 7;
/** Seconds of animation the signal spends at each gap of the wrapped fibre. */
const NODE_DELAY = 0.16;
const TRACE_S = 9;

interface Ion {
  x: number;
  y: number;
  vy: number;
  life: number;
  na: boolean;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 460, () => draw(), 1.3);
  const ctl = row(host);
  button(ctl, tr("⚡ 刺激", "⚡ Stimulate"), () => fire(), "btn-primary");
  const out = readout(host);

  let t = -1;
  let ions: Ion[] = [];
  let trace: [number, number, number][] = [];
  let arrived: [number, number] = [-1, -1];

  const fire = () => {
    t = 0;
    ions = [];
    trace = [];
    arrived = [-1, -1];
  };

  function geometry() {
    const { w, h } = s;
    const narrow = w < NARROW;
    const x0 = 14;
    const x1 = w - 14;
    const gapEvery = narrow ? 46 : 68;
    const nodes: number[] = [];
    for (let x = x0; x <= x1 + 0.1; x += gapEvery) nodes.push(x);
    const laneY = narrow ? [64, 166] : [72, 186];
    const traceTop = laneY[1] + (narrow ? 70 : 68);
    return { narrow, x0, x1, nodes, gapEvery, laneY, traceTop, h, w };
  }

  /** When the impulse reaches position x on each fibre, in seconds since the stimulus. */
  function arrival(x: number, wrapped: boolean): number {
    const g = geometry();
    const frac = (x - g.x0) / (g.x1 - g.x0);
    if (!wrapped) return frac * BARE_CROSS;
    const k = (x - g.x0) / g.gapEvery;
    const n = Math.floor(k);
    // Under the sheath the current spreads almost at once; the time is spent at the gaps.
    return n * NODE_DELAY + (k - n) * NODE_DELAY * 0.15;
  }

  function draw() {
    const { ctx } = s;
    const g = geometry();
    const { w, h, narrow } = g;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, g.traceTop - 24);
    const tube = 12;
    const probeX = g.x0 + (g.x1 - g.x0) * 0.82;
    for (const lane of [0, 1]) {
      const y = g.laneY[lane];
      const wrapped = lane === 1;
      // Inside of the fibre, coloured by its voltage right now.
      const stepPx = 3;
      for (let x = g.x0; x < g.x1; x += stepPx) {
        const v = t < 0 ? -70 : volt(t - arrival(x, wrapped));
        ctx.fillStyle = voltColor(v);
        ctx.fillRect(x, y - tube, stepPx + 0.5, tube * 2);
      }
      ctx.strokeStyle = css("--membrane");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(g.x0, y - tube);
      ctx.lineTo(g.x1, y - tube);
      ctx.moveTo(g.x0, y + tube);
      ctx.lineTo(g.x1, y + tube);
      ctx.stroke();
      if (wrapped) {
        for (let i = 0; i + 1 < g.nodes.length; i++) {
          const a = g.nodes[i] + 5;
          const b = g.nodes[i + 1] - 5;
          ctx.fillStyle = "#efe3c8";
          ctx.strokeStyle = "#cdb98c";
          ctx.lineWidth = 1.5;
          roundRect(ctx, a, y - tube - 7, b - a, tube * 2 + 14, 9);
          ctx.fill();
          ctx.stroke();
        }
      }
      // The recording electrode.
      ctx.strokeStyle = css("--ink");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(probeX, y - tube - 22);
      ctx.lineTo(probeX, y - 2);
      ctx.stroke();
      ctx.fillStyle = css("--ink");
      ctx.beginPath();
      ctx.arc(probeX, y - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      if (!wrapped) {
        ctx.font = `11px ${FONT}`;
        ctx.textAlign = "right";
        ctx.fillStyle = css("--muted");
        ctx.fillText(tr("电极", "electrode"), probeX - 5, y - tube - 12);
      }
      ctx.font = `12px ${FONT}`;
      ctx.textAlign = "left";
      ctx.fillStyle = css("--ink-soft");
      const name = wrapped ? tr("包着髓鞘", "wrapped in myelin") : tr("没有髓鞘", "bare");
      ctx.fillText(name, g.x0, y - tube - (wrapped ? 14 : 8));
    }
    // Labels on the wrapped fibre: a sheath and a gap.
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "center";
    const y1 = g.laneY[1];
    const sheathMid = (g.nodes[1] + g.nodes[2]) / 2;
    ctx.fillText(tr("髓鞘", "myelin"), sheathMid, y1 + tube + 22);
    ctx.fillText(tr("缺口", "gap"), g.nodes[3], y1 + tube + 22);
    // Ions crossing the membrane where it is flipping.
    ctx.globalAlpha = 1;
    for (const ion of ions) {
      ctx.globalAlpha = Math.min(1, ion.life * 2);
      ctx.fillStyle = ion.na ? css("--gold") : "#8d5fb5";
      ctx.beginPath();
      ctx.arc(ion.x, ion.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Legend: above the fibres on wide screens, below them on phones.
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = "right";
    const lx = w - 14;
    const ly = narrow ? y1 + tube + 22 : 20;
    ctx.fillStyle = css("--gold");
    ctx.fillText(tr("● 钠离子冲进来", "● sodium rushing in"), lx, ly);
    ctx.fillStyle = "#8d5fb5";
    ctx.fillText(tr("● 钾离子流出去", "● potassium flowing out"), lx, ly + 14);
    // ---- the trace at the electrode ----
    const r = { x: 44, y: g.traceTop, w: w - 58, h: h - g.traceTop - 22 };
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(tr("电极处测到的电压（毫伏）", "voltage at the electrode (mV)"), r.x, r.y - 8);
    const V = (v: number) => r.y + r.h - ((v + 90) / 140) * r.h;
    ctx.strokeStyle = css("--line");
    ctx.lineWidth = 1;
    ctx.textAlign = "right";
    for (const v of [-70, 0, 40]) {
      ctx.beginPath();
      ctx.moveTo(r.x, V(v));
      ctx.lineTo(r.x + r.w, V(v));
      ctx.stroke();
      ctx.fillText(String(v), r.x - 4, V(v) + 4);
    }
    const colors = [css("--accent"), css("--blue")];
    for (const lane of [0, 1]) {
      ctx.strokeStyle = colors[lane];
      ctx.lineWidth = 2;
      ctx.beginPath();
      trace.forEach(([tt, a, b], i) => {
        const x = r.x + (tt / TRACE_S) * r.w;
        const y = V(lane ? b : a);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    ctx.textAlign = "right";
    ctx.fillStyle = colors[1];
    ctx.fillText(tr("包着髓鞘", "wrapped"), r.x + r.w, r.y + 12);
    ctx.fillStyle = colors[0];
    ctx.fillText(tr("没有髓鞘", "bare"), r.x + r.w, r.y + 26);
    const done = arrived.map((a) => (a < 0 ? "…" : tr(`${a.toFixed(1)} 秒`, `${a.toFixed(1)} s`)));
    out.innerHTML =
      t < 0
        ? tr("按“刺激”，从左端各发出一个信号。", "Press Stimulate to send an impulse from the left end of each fibre.")
        : tr(
            `信号到达电极：没有髓鞘 <b>${done[0]}</b>，包着髓鞘 <b>${done[1]}</b>（动画放慢了许多；真实的神经纤维上，一个信号只持续一两毫秒）`,
            `Impulse reaches the electrode: bare <b>${done[0]}</b>, wrapped <b>${done[1]}</b> (slowed down a lot; on a real fibre one impulse lasts a millisecond or two)`,
          );
  }

  function tick(dt: number) {
    if (t < 0) return;
    t += dt;
    const g = geometry();
    const probeX = g.x0 + (g.x1 - g.x0) * 0.82;
    for (const lane of [0, 1]) {
      const wrapped = lane === 1;
      const y = g.laneY[lane];
      const spots = wrapped ? g.nodes : range(g.x0, g.x1, 6);
      for (const x of spots) {
        const local = t - arrival(x, wrapped);
        const rate = wrapped ? 40 : 7;
        if (local > 0 && local < 0.12 && Math.random() < rate * dt) spawn(x, y, true);
        if (local > 0.15 && local < 0.5 && Math.random() < rate * 0.6 * dt) spawn(x, y, false);
      }
      if (arrived[lane] < 0 && t >= arrival(probeX, wrapped)) arrived[lane] = arrival(probeX, wrapped);
    }
    for (const ion of ions) {
      ion.y += ion.vy * dt;
      ion.life -= dt;
    }
    ions = ions.filter((i) => i.life > 0);
    if (t <= TRACE_S) trace.push([t, volt(t - arrival(probeX, false)), volt(t - arrival(probeX, true))]);
  }

  /** An ion starts on one side of the membrane and crosses it: sodium inwards, potassium outwards. */
  function spawn(x: number, y: number, na: boolean) {
    const tube = 12;
    const top = Math.random() < 0.5;
    const sign = top ? -1 : 1;
    const outside = y + sign * (tube + 12);
    const inside = y + sign * (tube - 7);
    const [from, to] = na ? [outside, inside] : [inside, outside];
    const life = 0.55;
    ions.push({ x: x + (Math.random() - 0.5) * 8, y: from, vy: (to - from) / life, life, na });
  }

  animate(host, (dt) => {
    tick(dt);
    draw();
  });
  draw();
}

/** The shape of one impulse at a fixed spot, in mV, against seconds of animation since it arrived. */
function volt(tau: number): number {
  if (tau < 0) return -70;
  if (tau < 0.12) return -70 + 110 * smooth(tau / 0.12);
  if (tau < 0.45) return 40 - 120 * smooth((tau - 0.12) / 0.33);
  if (tau < 1.4) return -80 + 10 * smooth((tau - 0.45) / 0.95);
  return -70;
}

function voltColor(v: number): string {
  const k = Math.max(0, Math.min(1, (v + 80) / 120));
  const lo = [214, 223, 233];
  const hi = [232, 96, 52];
  const c = lo.map((a, i) => Math.round(a + (hi[i] - a) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function smooth(x: number): number {
  return x * x * (3 - 2 * x);
}

function range(a: number, b: number, step: number): number[] {
  const r: number[] = [];
  for (let x = a; x <= b; x += step) r.push(x);
  return r;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
