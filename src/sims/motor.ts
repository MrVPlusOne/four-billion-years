// Kinesin, slowed down. One foot stays on a binding site while the other
// swings to the next free site. The camera follows the motor, not the cargo.
import { C, animate, button, circle, easeInOut, label, mix, playButton, randn, readout, reducedMotion, row, segmented, stage } from "./lib";
import { bead, protein, sprite, vesicleRim, wash } from "./molecular-art";
import { tr } from "../i18n";

const SITE = 34; // 8 nm on the track
const SWING = 0.56;
const FREE_D = 1.5; // sites² per second of animation
const STALK = mix(C.machine, C.ink, 0.32);
// Two globular tubulin subunits per 8 nm repeat, with a small docking cleft.
function tubulin() {
  return sprite(112, (ctx) => {
    for (const side of [-1, 1]) {
      const x = side * 24;
      const light = ctx.createRadialGradient(x - 8, -22, 5, x - 8, -10, 48);
      light.addColorStop(0, mix(C.water, C.machine, 0.18));
      light.addColorStop(0.45, mix(C.machine, C.water, side > 0 ? 0.45 : 0.23));
      light.addColorStop(1, mix(C.machine, C.ink, 0.44));
      ctx.fillStyle = light;
      ctx.strokeStyle = STALK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x - 24, -44, 49, 88, [22, 16, 15, 22]);
      ctx.fill();
      ctx.stroke();
    }
  });
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.77, 448, draw, 1.2);
  const rim = vesicleRim();
  const domain = protein(C.machine);
  const atp = bead(C.energy);
  const dimer = tubulin();
  const ctl = row(host);
  let single = false;
  const play = playButton(ctl, true, () => { single = false; });
  button(ctl, tr("走一步", "One step"), () => {
    play.set(false);
    single = true;
    // The reader can inspect one alternating footfall without waiting for ATP.
    if (swing < 0) swing = 0;
    if (reducedMotion()) {
      swing = 1;
      tick(0);
      cargoX = camera = steps * SITE;
      draw();
    }
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => {
    single = false;
    steps = cargoX = camera = cargoV = free = elapsed = 0;
    swing = -1;
    newWait();
    draw();
  }).setAttribute("aria-label", tr("重来", "Restart"));
  let meanWait = 0.55;
  segmented(ctl, "ATP", [
    { label: tr("充足", "plenty"), value: 0.55 },
    { label: tr("很少", "scarce"), value: 2.5 },
  ], meanWait, (v) => { meanWait = v; if (swing < 0) newWait(); draw(); });
  const out = readout(host);
  let steps = 0;
  let swing = -1;
  let waiting = 0;
  let duration = 0;
  let camera = 0;
  let cargoX = 0;
  let cargoV = 0;
  let free = 0;
  let elapsed = 0;
  let last = "";

  function newWait() {
    duration = 0.28 - Math.log(1 - Math.random()) * meanWait;
    waiting = duration;
  }

  function tick(dt: number) {
    elapsed += dt;
    free += Math.sqrt(2 * FREE_D * dt) * randn();
    if (swing >= 0) {
      swing += dt / SWING;
      if (swing >= 1) {
        swing = -1;
        steps++;
        single = false;
        newWait();
      }
    } else {
      waiting -= dt;
      if (waiting <= 0) swing = 0;
    }
    // An elastic stalk lets the cargo lag half a step, then catch up.
    const hinge = (steps + easeInOut(swing)) * SITE;
    cargoV += ((hinge - cargoX) * 40 - cargoV * 9) * dt + randn() * 25 * Math.sqrt(dt);
    cargoX += cargoV * dt;
    camera += (hinge - camera) * Math.min(1, dt * 4);
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    const trackY = h - 160;
    const rear = w * 0.43 - SITE / 2 + steps * SITE - camera;
    const front = rear + SITE;
    const progress = easeInOut(swing);
    const movingX = rear + 2 * SITE * progress;
    const movingY = trackY - 40 * Math.sin(progress * Math.PI);
    const hingeX = (movingX + front) / 2;
    const hingeY = trackY - 62;
    const cx = w * 0.43 + cargoX - camera;
    const cy = Math.max(54, trackY - 142) + 1.3 * Math.sin(elapsed * 6);
    const cargoR = Math.min(49, (trackY - 78) * 0.29);
    // The two rows slide past the fixed observation window.
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(10, trackY, w - 20, 39, 12);
    ctx.clip();
    // Three staggered rows give a glimpse of the tube's curvature.
    for (let j = 2; j >= 0; j--) {
      for (let k = Math.floor(-rear / SITE) - 1; k * SITE + rear < w + SITE; k++) {
        const x = rear + (k + j * 0.14) * SITE;
        dimer(ctx, x, trackY + 8 + j * 12, SITE + 1, 18 - j * 1.5);
        if (!j) {
          ctx.fillStyle = STALK;
          ctx.fillRect(x - 3.5, trackY + 1, 7, 2.5);
        }
      }
    }
    ctx.restore();
    // Two coiled strands and their diverging linkers.
    for (const side of [-1, 1]) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = side === 1 ? STALK : C.machine;
      ctx.beginPath();
      ctx.moveTo(side === 1 ? front : movingX, (side === 1 ? trackY : movingY) - 9);
      ctx.quadraticCurveTo(hingeX + side * 11, hingeY + 25, hingeX, hingeY);
      for (let i = 1; i <= 4; i++) {
        const t = i / 4;
        const mx = hingeX + (cx - hingeX) * (t - 0.125);
        const my = hingeY + (cy + cargoR - hingeY) * (t - 0.125);
        ctx.quadraticCurveTo(mx + (i % 2 ? side : -side) * 10, my,
          hingeX + (cx - hingeX) * t, hingeY + (cy + cargoR - hingeY) * t);
      }
      ctx.stroke();
      ctx.strokeStyle = wash(C.card, 0.45);
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? movingX : front;
      const y = (i === 0 ? movingY : trackY) - 11;
      const a = (steps + i) % 2 === 0;
      if (i === 1 && swing >= 0) {
        ctx.fillStyle = C.energy;
        ctx.beginPath();
        ctx.ellipse(x, y, 17, 13, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      domain(ctx, x, y, 32, 25);
      label(ctx, a ? "A" : "B", x, y, { align: "center", color: C.card, weight: 700, halo: STALK });
    }
    // Cargo membrane, with folded proteins inside.
    const lag = (cargoX - steps * SITE) / SITE;
    ctx.fillStyle = C.card;
    circle(ctx, cx, cy, cargoR);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + 0.16 * lag;
      const d = Math.sqrt(i) * cargoR * 0.27;
      domain(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, cargoR * 0.38, cargoR * 0.34);
    }
    rim(ctx, cx, cy, cargoR * 2);
    label(ctx, tr("货物", "Cargo"), cx + cargoR + 10, cy - 10, { weight: 600, halo: false });
    label(ctx, tr("马达蛋白", "Motor"), hingeX - 26, hingeY + 4, { align: "right", halo: false });
    ctx.strokeStyle = STALK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hingeX - 20, hingeY + 4);
    ctx.lineTo(hingeX - 5, hingeY + 4);
    ctx.stroke();
    label(ctx, tr("轨道", "Track"), 12, trackY + 54, { halo: false });
    label(ctx, tr("相邻落脚点相距 0.008 微米", "0.008 micrometres between sites"), w - 12, trackY + 54, { align: "right", halo: false });
    if (swing < 0) {
      const f = Math.min(1, waiting / Math.min(duration, 0.55));
      const x = front + (Math.min(96, w * 0.25) + Math.sin(elapsed * 9) * 8) * f;
      const y = trackY - 12 - (55 + Math.cos(elapsed * 13) * 9) * f;
      atp(ctx, x, y, 16);
      label(ctx, "ATP", x + 11, y - 10, { weight: 700, halo: C.water });
    }
    drawStrip(ctx, w, h - 91);
    const letter = steps % 2 ? "B" : "A";
    const status = swing < 0 ? tr("等 ATP", "Waiting for ATP") : tr(`${letter} 脚向前迈`, `Foot ${letter} swings forward`);
    label(ctx, status, 13, 18, { weight: 600, halo: false });
    const summary = tr(
      `${status} · 走了 <b>${steps}</b> 步，用掉 <b>${steps + Number(swing >= 0)}</b> 个 ATP。真实马达每秒约走 100 步，一天约 69 毫米。`,
      `${status} · <b>${steps}</b> ${steps === 1 ? "step" : "steps"} · <b>${steps + Number(swing >= 0)}</b> ATP used. A real motor takes about 100 steps a second, or 69 mm a day.`,
    );
    if (summary !== last) out.innerHTML = last = summary;
  }

  function drawStrip(ctx: CanvasRenderingContext2D, w: number, y: number) {
    ctx.fillStyle = C.card;
    ctx.fillRect(0, y, w, 91);
    const mid = w / 2;
    const range = Math.max(12, Math.ceil(Math.max(Math.abs(free), Math.abs(cargoX / SITE)) / 12) * 12);
    ctx.fillStyle = C.inkSoft;
    ctx.fillRect(mid - 0.75, y + 22, 1.5, 55);
    label(ctx, tr("起点", "Start"), mid, y + 14, { align: "center", halo: false });
    for (let i = 0; i < 2; i++) {
      const dy = y + 32 + i * 42;
      const value = i ? free : cargoX / SITE;
      const x = mid + (value / range) * (mid - 16);
      label(ctx, i ? tr("只靠乱走", "Wandering") : tr("马达拉着走", "With motor"), 12, dy - 17, { halo: false });
      ctx.fillStyle = C.line;
      ctx.fillRect(15, dy - 1.5, w - 30, 3);
      ctx.fillStyle = i ? C.machine : C.membrane;
      ctx.fillRect(mid, dy - 2, x - mid, 4);
      circle(ctx, x, dy, 5.5);
      ctx.fill();
    }
  }

  newWait();
  animate(host, (dt) => {
    if (!play.isPlaying() && !single) return;
    tick(dt);
    draw();
  });
  draw();
}
