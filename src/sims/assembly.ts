// Lipids keep their actual simulated shape, even in the hand-placed vesicle.
// One stroke follows each chain of oily beads, with a round head at the end.
import { C, animate, button, circle, legend, mix, playButton, readout, row, segmented, slider, stage } from "./lib";
import { tr } from "../i18n";
import { AssemblyMode, assembledFraction, makeVesicle, makeWorld, scatterMolecule, step } from "./assembly-model";

const W = 64;
const H = 40;
const COUNTS: Record<AssemblyMode, number> = { oil: 320, lipid: 170 };

export function mount(el: HTMLElement, opts: DOMStringMap): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.7, 560, draw, 0.78);
  const ctl = row(host);
  ctl.style.columnGap = "10px";
  const play = playButton(ctl, true);
  let mode: AssemblyMode = opts.start === "lipid" ? "lipid" : "oil";
  let world = makeWorld(mode, COUNTS[mode], W, H, 0.7);
  const out = readout(host);
  let poke: { x: number; y: number; t: number } | null = null;
  let last = "";
  const oilEdge = mix(C.energy, C.ink, 0.26);
  const oilKey = [{ color: C.energy, label: tr("油分子", "Oil molecules") }];
  const lipidKey = [
    { color: C.membrane, label: tr("亲水的头", "Water-loving head") },
    { color: C.energy, label: tr("怕水的尾巴", "Oily tail"), shape: "line" as const },
  ];
  button(ctl, "↺", () => {
    for (let m = 0; m < world.x.length / world.per; m++) scatterMolecule(world, m);
    poke = null;
    refresh();
  }).setAttribute("aria-label", tr("重新撒开", "Scatter again"));
  const heat = slider(ctl, {
    label: tr("热运动", "Heat"), min: 0.3, max: 2.2, step: 0.05, value: world.kT,
    fmt: (v) => (v < 0.5 ? tr("冷", "cold") : v < 1.0 ? tr("常温", "mild") : v < 1.5 ? tr("热", "hot") : tr("很热", "very hot")),
    onInput: (v) => { world.kT = v; },
  });

  heat.input.style.width = "clamp(64px, 17vw, 160px)";
  const choices = segmented(ctl, "", [
    { label: tr("油", "oil"), value: "oil" as const },
    { label: tr("一头亲水、一头亲油的分子", "molecules with a water-loving head and an oily tail"), value: "lipid" as const },
  ], mode, (v) => {
    mode = v;
    world = makeWorld(mode, COUNTS[mode], W, H, world.kT);
    toggleVesicle();
    poke = null;
    refresh();
  });
  // Keep the full button names quoted by the lesson, wrapping within a
  // single row on phones. The bubble is only possible in lipid mode.
  choices.buttons[0].parentElement!.style.cssText = "flex:2 1 211px;align-items:stretch";
  const vesicle = button(ctl, tr("直接摆成一个小泡", "Arrange them into a bubble"), () => {
    makeVesicle(world, 9);
    poke = null;
    refresh();
  });
  vesicle.style.flex = "1 1 115px";
  function toggleVesicle() {
    if (mode === "oil") vesicle.remove();
    else ctl.appendChild(vesicle);
  }
  toggleVesicle();

  function disturb(px: number, py: number) {
    if (px < 0 || px > W || py < 0 || py > H) return;
    for (let i = 0; i < world.x.length; i++) {
      const dx = world.x[i] - px;
      const dy = world.y[i] - py;
      const d = Math.hypot(dx, dy);
      if (d < 5 && d > 0) {
        world.x[i] = (world.x[i] + (dx / d) * (5 - d) * 0.9 + W) % W;
        world.y[i] = (world.y[i] + (dy / d) * (5 - d) * 0.9 + H) % H;
      }
    }
    poke = { x: px, y: py, t: 0 };
    refresh();
  }
  s.canvas.style.cursor = "pointer";
  s.canvas.tabIndex = 0;
  s.canvas.addEventListener("click", (e) => {
    const sc = (s.w - 20) / W;
    disturb((e.offsetX - 10) / sc, (e.offsetY - (s.h - sc * H) + 10) / sc);
  });
  s.canvas.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    disturb(W / 2 + 9, H / 2);
  });

  function draw() {
    const { ctx, w, h } = s;
    const sc = (w - 20) / W;
    const rad = sc / 2;
    const { x, y, per } = world;
    ctx.fillStyle = C.water;
    ctx.fillRect(0, 0, w, h);
    legend(ctx, per === 1 ? oilKey : lipidKey, 12, 18, w - 24);
    ctx.save();
    ctx.translate(10, h - 10 - sc * H);
    if (per > 1) {
      ctx.beginPath();
      for (let m = 0; m < x.length; m += per) {
        for (let i = m + 1; i < m + per; i++) {
          // Periodic boundaries must not draw a bond across the whole scene.
          if (Math.abs(x[i] - x[i - 1]) > 3 || Math.abs(y[i] - y[i - 1]) > 3) continue;
          ctx.moveTo(x[i - 1] * sc, y[i - 1] * sc);
          ctx.lineTo(x[i] * sc, y[i] * sc);
        }
      }
      ctx.strokeStyle = C.energy;
      ctx.lineCap = "round";
      ctx.lineWidth = rad * 1.55;
      ctx.stroke();
    }
    ctx.fillStyle = per === 1 ? C.energy : C.membrane;
    const radius = per === 1 ? rad : rad * 1.12;
    ctx.strokeStyle = per === 1 ? oilEdge : C.water;
    ctx.lineWidth = Math.min(1, radius * 0.24);
    for (let i = 0; i < x.length; i += per) {
      circle(ctx, x[i] * sc, y[i] * sc, radius);
      ctx.fill();
      ctx.stroke();
    }
    if (poke && poke.t < 0.6) {
      ctx.strokeStyle = C.inkSoft;
      ctx.globalAlpha = 1 - poke.t / 0.6;
      ctx.lineWidth = 2;
      circle(ctx, poke.x * sc, poke.y * sc, (2 + poke.t * 8) * sc);
      ctx.stroke();
    }
    ctx.restore();
  }

  function refresh() {
    const pct = Math.round(100 * assembledFraction(world));
    const summary = tr(`<b>${pct}%</b> 的分子抱成了团。点一下水面，把分子戳散。`, `<b>${pct}%</b> of molecules are in clumps. Tap the water to scatter them.`);
    if (last !== summary) out.innerHTML = last = summary;
    draw();
  }

  let steps = 0;
  let elapsed = 0;
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    // A lipid is four coupled beads. Slow the playback of this denser view
    // while keeping the integrator and the size of each physical step fixed.
    steps += dt * (mode === "oil" ? 180 : 90);
    const whole = Math.floor(steps);
    if (!whole) return;
    steps -= whole;
    step(world, whole);
    if (poke) poke.t += dt;
    elapsed += dt;
    if (elapsed < 0.3) draw();
    else {
      elapsed = 0;
      refresh();
    }
  });
  refresh();
}
