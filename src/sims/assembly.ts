// Membranes that build themselves: the interactive view of assembly-model.

import { FONT, animate, button, css, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";
import { AssemblyMode, AssemblyWorld, assembledFraction, makeVesicle, makeWorld, scatterMolecule, step } from "./assembly-model";

const W = 64;
const H = 40;
const COUNTS: Record<AssemblyMode, number> = { oil: 320, lipid: 170 };

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, H / W, 460, () => draw());
  const ctl = row(host);
  let mode: AssemblyMode = (opts.start as AssemblyMode) ?? "oil";
  let kT = 0.7;
  let world: AssemblyWorld = makeWorld(mode, COUNTS[mode], W, H, kT);
  segmented(ctl, tr("撒进水里的是", "Sprinkled into the water"), [
    { label: tr("油", "oil"), value: "oil" as AssemblyMode },
    { label: tr("一头亲水、一头亲油的分子", "molecules with a water-loving head and an oily tail"), value: "lipid" as AssemblyMode },
  ], mode, (v) => {
    mode = v;
    world = makeWorld(mode, COUNTS[mode], W, H, kT);
  });
  slider(ctl, {
    label: tr("热运动", "Heat"),
    min: 0.3,
    max: 2.2,
    step: 0.05,
    value: kT,
    fmt: (v) => (v < 0.5 ? tr("冷", "cold") : v < 1.0 ? tr("常温", "mild") : v < 1.5 ? tr("热", "hot") : tr("很热", "very hot")),
    onInput: (v) => {
      kT = v;
      world.kT = v;
    },
  });
  const ctl2 = row(host);
  button(ctl2, tr("↺ 重新撒开", "↺ Scatter again"), () => {
    for (let m = 0; m < world.x.length / world.per; m++) scatterMolecule(world, m);
  });
  const vesicleBtn = button(ctl2, tr("直接摆成一个小泡", "Arrange them into a bubble"), () => {
    if (world.per === 1) return;
    makeVesicle(world, 9);
  });
  const out = readout(host);
  out.innerHTML = tr("提示：在水里点一下，可以把那里的分子戳散。", "Tip: click in the water to poke apart the molecules there.");

  s.canvas.style.cursor = "pointer";
  s.canvas.addEventListener("click", (e) => {
    const r = s.canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / s.w) * W;
    const py = ((e.clientY - r.top) / s.h) * H;
    const n = world.x.length;
    for (let i = 0; i < n; i++) {
      const dx = world.x[i] - px;
      const dy = world.y[i] - py;
      const d = Math.hypot(dx, dy);
      if (d < 5 && d > 0) {
        world.x[i] = wrap(world.x[i] + (dx / d) * (5 - d) * 0.9, W);
        world.y[i] = wrap(world.y[i] + (dy / d) * (5 - d) * 0.9, H);
      }
    }
    poke = { x: px, y: py, t: 0 };
  });
  let poke: { x: number; y: number; t: number } | null = null;

  function draw() {
    const { ctx, w, h } = s;
    const sc = w / W;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css("--water");
    ctx.fillRect(0, 0, w, h);
    const per = world.per;
    const head = css("--blue");
    const tail = css("--gold");
    const rad = sc * 0.5;
    if (per > 1) {
      ctx.strokeStyle = tail;
      ctx.lineCap = "round";
      ctx.lineWidth = rad * 1.5;
      for (let m = 0; m < world.x.length / per; m++) {
        ctx.beginPath();
        for (let k = 1; k < per; k++) {
          const i = m * per + k;
          const j = i - 1;
          // Skip segments that wrap around the box edge.
          if (Math.abs(world.x[i] - world.x[j]) > 3 || Math.abs(world.y[i] - world.y[j]) > 3) continue;
          ctx.moveTo(world.x[j] * sc, world.y[j] * sc);
          ctx.lineTo(world.x[i] * sc, world.y[i] * sc);
        }
        ctx.stroke();
      }
      ctx.fillStyle = head;
      for (let m = 0; m < world.x.length / per; m++) {
        const i = m * per;
        ctx.beginPath();
        ctx.arc(world.x[i] * sc, world.y[i] * sc, rad * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = tail;
      for (let i = 0; i < world.x.length; i++) {
        ctx.beginPath();
        ctx.arc(world.x[i] * sc, world.y[i] * sc, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (poke && poke.t < 0.6) {
      ctx.strokeStyle = css("--accent");
      ctx.globalAlpha = 1 - poke.t / 0.6;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(poke.x * sc, poke.y * sc, (2 + poke.t * 8) * sc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = css("--muted");
    ctx.textAlign = "right";
    if (per > 1) ctx.fillText(tr("蓝：亲水的头　黄：怕水的尾巴", "blue: water-loving heads · yellow: water-fearing tails"), w - 8, h - 8);
    else ctx.fillText(tr("黄：油分子　背景：水（没有画出来）", "yellow: oil molecules · the water is not drawn"), w - 8, h - 8);
  }

  let frames = 0;
  animate(host, (dt) => {
    step(world, 8);
    if (poke) poke.t += dt;
    vesicleBtn.disabled = world.per === 1;
    if (++frames % 20 === 0) {
      const f = assembledFraction(world);
      out.innerHTML = tr(
        `抱成团的分子 <b>${Math.round(f * 100)}%</b> · 在水里点一下，可以把那里的分子戳散`,
        `Molecules in clumps: <b>${Math.round(f * 100)}%</b> · click in the water to poke them apart`,
      );
    }
    draw();
  });
  draw();
}

function wrap(v: number, L: number): number {
  return v - L * Math.floor(v / L);
}

