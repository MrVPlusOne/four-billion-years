// A motor protein walking along a track, carrying a bubble of cargo. Each step
// waits for a molecule of ATP to bump into the front foot, then the back foot
// swings over it to the next site. A strip underneath compares the motor's
// progress with the same cargo left to wander on its own.

import { FONT, NARROW, animate, button, css, randn, readout, row, segmented, stage } from "./lib";
import { tr } from "../i18n";

/** Distance between binding sites on the track, in pixels (8 nm in real life). */
const SITE = 28;
/** How long a foot takes to swing to the next site, in seconds of animation. */
const SWING = 0.28;
/** Spread of the motor-less cargo, in sites² per second of animation. */
const FREE_D = 1.5;
/** Real kinesin: about 100 steps of 8 nm per second. */
const REAL_STEPS_PER_S = 100;

interface Atp {
  x: number;
  y: number;
  /** Seconds since it was released; it docks on the front foot when the wait ends. */
  age: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 400, () => draw(), 0.85);
  const ctl = row(host);
  let meanWait = 0.55;
  segmented(ctl, "ATP", [
    { label: tr("充足", "plenty"), value: 0.55 },
    { label: tr("很少", "scarce"), value: 2.5 },
  ], meanWait, (v) => (meanWait = v));
  button(ctl, tr("↺ 重来", "↺ Restart"), () => reset());
  const out = readout(host);

  // Feet sit on sites `back` and `back + 1`; a step moves the back foot to `back + 2`.
  let back = 0;
  let swinging = -1;
  let wait = 0;
  let steps = 0;
  let camX = 0;
  let cargoX = 0;
  let cargoY = 0;
  let cargoVX = 0;
  let freeX = 0;
  let atp: Atp | null = null;
  let flash = 0;
  const crowd = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 7 }));

  const reset = () => {
    back = 0;
    swinging = -1;
    steps = 0;
    freeX = 0;
    cargoX = SITE / 2;
    cargoVX = 0;
    camX = 0;
    newWait();
  };
  const newWait = () => {
    wait = -Math.log(1 - Math.random()) * meanWait;
    const a = Math.random() * Math.PI * 2;
    atp = { x: Math.cos(a) * 90, y: Math.sin(a) * 60 - 40, age: 0 };
  };

  const frontX = () => (back + 1) * SITE;

  function tick(dt: number) {
    freeX += Math.sqrt(2 * FREE_D * dt) * randn();
    if (swinging >= 0) {
      swinging += dt / SWING;
      if (swinging >= 1) {
        swinging = -1;
        back += 1;
        steps++;
        newWait();
      }
    } else {
      wait -= dt;
      if (atp) atp.age += dt;
      if (wait <= 0) {
        swinging = 0;
        flash = 1;
        atp = null;
      }
    }
    flash = Math.max(0, flash - dt * 3);
    // The cargo trails the motor on a springy stalk and jiggles from collisions.
    const hinge = (back + 1) * SITE + (swinging >= 0 ? swinging * SITE : 0) - SITE / 2;
    cargoVX += ((hinge - cargoX) * 30 - cargoVX * 9) * dt + randn() * 60 * Math.sqrt(dt);
    cargoX += cargoVX * dt;
    cargoY = 0.9 * cargoY + randn() * 0.8;
    camX += (hinge - camX) * Math.min(1, dt * 2);
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const stripH = 72;
    const trackY = (h - stripH) * 0.72;
    const ox = w * 0.45 - camX;
    // Other molecules drifting past, for a sense of the crowd.
    ctx.fillStyle = "rgba(122,143,168,0.18)";
    for (const c of crowd) {
      c.x += randn() * 0.002;
      c.y += randn() * 0.002;
      c.x -= Math.floor(c.x);
      c.y = Math.min(1, Math.max(0, c.y));
      ctx.beginPath();
      ctx.arc(c.x * w, c.y * (trackY - 20), c.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // The track: a row of alternating subunits.
    const first = Math.floor(-ox / SITE) - 1;
    for (let k = first; k * SITE + ox < w + SITE; k++) {
      const x = k * SITE + ox;
      ctx.fillStyle = k % 2 ? "#7fb08c" : "#5f9a6e";
      ctx.beginPath();
      ctx.ellipse(x, trackY + 9, SITE / 2 - 1, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = k % 2 ? "#6aa07a" : "#4d8a5d";
      ctx.beginPath();
      ctx.ellipse(x + SITE / 2, trackY + 27, SITE / 2 - 1, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Feet.
    const p = swinging >= 0 ? ease(swinging) : 0;
    const backFootX = back * SITE + p * 2 * SITE + ox;
    const backFootY = trackY - Math.sin(p * Math.PI) * 34;
    const frontFootX = frontX() + ox;
    const hingeX = (backFootX + frontFootX) / 2;
    const hingeY = trackY - 46;
    const cx = cargoX + ox;
    const cy = trackY - 120 + cargoY;
    ctx.strokeStyle = "#8a3b1c";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(backFootX, backFootY - 6);
    ctx.lineTo(hingeX, hingeY);
    ctx.lineTo(frontFootX, trackY - 6);
    ctx.moveTo(hingeX, hingeY);
    ctx.quadraticCurveTo(hingeX + (cx - hingeX) * 0.3 + 6, (hingeY + cy) / 2, cx, cy + 34);
    ctx.stroke();
    for (const [fx, fy, front] of [[backFootX, backFootY, false], [frontFootX, trackY, true]] as const) {
      ctx.fillStyle = css("--accent");
      ctx.beginPath();
      ctx.ellipse(fx, fy - 7, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (front && flash > 0) {
        ctx.strokeStyle = `rgba(217,165,32,${flash})`;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
    // The ATP on its way in: a jittery path that ends on the front foot.
    if (atp) {
      const k = Math.min(1, atp.age / Math.max(0.15, wait + atp.age));
      const ax = frontFootX + atp.x * (1 - k) + randn() * 2 * (1 - k);
      const ay = trackY - 8 + atp.y * (1 - k) + randn() * 2 * (1 - k);
      ctx.fillStyle = css("--gold");
      ctx.beginPath();
      ctx.arc(ax, ay, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `10px ${FONT}`;
      ctx.fillStyle = "#8a6a10";
      ctx.textAlign = "center";
      ctx.fillText("ATP", ax, ay - 8);
    }
    // Cargo: a little bubble of membrane.
    ctx.fillStyle = "rgba(47,109,181,0.10)";
    ctx.strokeStyle = css("--membrane");
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 29, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    const cargoLabel = w < NARROW ? tr("货物", "cargo") : tr("货物：一个装着蛋白质的小泡", "cargo: a bubble full of proteins");
    ctx.fillText(cargoLabel, Math.min(cx + 42, w - ctx.measureText(cargoLabel).width - 6), cy - 20);
    ctx.fillText(tr("马达蛋白", "motor protein"), Math.max(6, hingeX + 18), hingeY - 2);
    ctx.fillText(tr("轨道（微管）", "track (a microtubule)"), 8, trackY + 48);
    drawStrip(ctx, w, h - stripH + 6, stripH - 10);
    const realDay = (REAL_STEPS_PER_S * 8e-9 * 86400 * 1e3).toFixed(0);
    out.innerHTML = tr(
      `走了 <b>${steps}</b> 步 · 用掉 <b>${steps}</b> 个 ATP · 每步 8 纳米 · 真实的马达每秒约走 100 步，一天能走约 <b>${realDay} 毫米</b>`,
      `<b>${steps}</b> steps · <b>${steps}</b> ATP used · 8 nm per step · a real motor takes about 100 steps a second, about <b>${realDay} mm</b> a day`,
    );
  }

  /** Progress from the start, in two lanes: the motor's cargo, and the same cargo wandering on its own. */
  function drawStrip(ctx: CanvasRenderingContext2D, w: number, y: number, hh: number) {
    const x0 = 16;
    const x1 = w - 16;
    const mid = (x0 + x1) / 2;
    const motorSites = cargoX / SITE;
    const range = Math.max(30, Math.abs(motorSites) * 1.15, Math.abs(freeX) * 1.15);
    const X = (v: number) => mid + (v / range) * (x1 - mid);
    ctx.fillStyle = css("--card");
    ctx.fillRect(0, y - 6, w, hh + 12);
    ctx.fillStyle = css("--ink");
    ctx.fillRect(mid - 1, y, 2, hh);
    const lanes: [number, string, string][] = [
      [motorSites, css("--membrane"), tr("马达拉着走", "pulled by the motor")],
      [freeX, "#7a8fa8", tr("没有马达，只靠乱走", "no motor, just wandering")],
    ];
    ctx.font = `11px ${FONT}`;
    lanes.forEach(([v, color, label], i) => {
      const ly = y + 14 + i * (hh - 18);
      ctx.strokeStyle = css("--line");
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, ly);
      ctx.lineTo(x1, ly);
      ctx.stroke();
      ctx.fillStyle = css("--muted");
      ctx.textAlign = "left";
      ctx.fillText(label, x0, ly - 6);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(X(v), ly, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "left";
    ctx.fillText(tr("起点", "start"), mid + 5, y + hh / 2 + 4);
  }

  reset();
  animate(host, (dt) => {
    tick(dt);
    draw();
  });
  draw();
}

function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
