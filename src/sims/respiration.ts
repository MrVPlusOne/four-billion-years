import { tr } from "../i18n";
import { animate, arrow, C, label, mix, playButton, readout, row, segmented } from "./lib";
import { bilayer, pumpBody, turbine } from "./crista";
import { proteinSurface } from "./protein-surface";
import { disc } from "./illustration";
import { barInk, waterField } from "./energy-art";
import { molecularFigure } from "./molecular-drawing-kit";

type State = "coupled" | "blocked" | "leaky";
const PUMP = 2, ROTOR = 0.6, LEAK = 5;
const INTACT = PUMP / (PUMP + ROTOR);

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 374, tr("泵将质子往外送，质子经涡轮或旁路返回。下方四个表上的竖线标出正常值。", "Protons are pumped out and return through a turbine or bypass. Ticks mark the normal readings on the four gauges."));
  const { ctx } = f;
  ctx.canvas.style.background = C.paper;
  let state: State = "coupled", gradient = INTACT;
  let pumpTurns = 0, turbineTurns = 0, leakTurns = 0, time = 0;
  const controls = row(f.host);
  const play = playButton(controls, true);
  segmented<State>(controls, "", [
    { label: tr("正常", "Intact"), value: "coupled" },
    { label: tr("卡住链末端", "Block chain"), value: "blocked" },
    { label: tr("打开质子旁路", "Open bypass"), value: "leaky" },
  ], "coupled", v => {
    state = v;
    // In a still view, show the equilibrium for the selected condition.
    if (!play.isPlaying()) gradient = equilibrium();
    describe(); f.redraw();
  });
  const out = readout(f.host);
  out.setAttribute("aria-live", "polite");

  function describe() {
    out.textContent = state === "blocked"
      ? tr("泵停了，涡轮靠剩下的质子差再转一阵，随后也停下。", "The pump stops. The remaining gradient turns the turbine until it runs down.")
      : state === "leaky"
      ? tr("质子走旁路，膜两边的落差变小。泵的阻力小了，耗氧反而加快。经过涡轮的质子少了，造的 ATP 也少了。", "The bypass drains the gradient. With less pressure to push against, the pump runs faster and uses more oxygen. Fewer protons turn the turbine, so ATP output falls.")
      : tr("正常运转时，泵送出去的质子和经涡轮回来的质子一样多。", "At steady flow, as many protons return through the turbine as the pump sends out.");
  }
  describe();

  const pumpRate = () => state === "blocked" ? 0 : PUMP;
  const leakRate = () => state === "leaky" ? LEAK : 0;
  const equilibrium = () => pumpRate() / (pumpRate() + ROTOR + leakRate());
  // Disperse the first few protons widely, filling in the gaps as pressure builds.
  const cloud = Array.from({ length: 54 }, (_, i) => ({
    x: 25 + (i * 119) % 294, y: 51 + 14 * Math.sin(i * i * 2.1),
  }));
  const membrane = bilayer(), pumpShape = pumpBody(), rotorHead = turbine();
  const pore = proteinSurface(24, 55, [[12,18,10,16], [10,32,9,20], [16,37,7,13], [16,11,7,10]]);
  const proton = disc(C.proton);
  const bath = waterField(318, 181);
  const gauges = new Map([f.blue, C.proton, C.energy].map(colour => [colour, barInk(colour)]));
  const scale = mix(C.line, C.paper, 0.42);
  function crossing(x: number, phase: number, up: boolean, flux: number) {
    if (flux < 0.018) return;
    const guide = up ? 26 : x < 200 ? 213 : 315;
    f.line([[guide, 69], [guide, 134]], C.paper, 4);
    arrow(ctx, guide, up ? 134 : 69, guide, up ? 69 : 134, C.proton, 2);
    const t = phase % 1;
    const y = up ? 138 - t * 77 : 61 + t * 77;
    const dx = Math.sin(t * Math.PI * 2) * 2;
    f.dot(x + dx, y, 7.5, C.card);
    ctx.drawImage(proton, x + dx - 6.5, y - 6.5, 13, 13);
  }
  function gauge(y: number, name: string, amount: number, normal: number, color: string) {
    f.text(name, 13, y, 12, "left");
    ctx.fillStyle = scale; ctx.fillRect(134, y - 5, 166, 10);
    gauges.get(color)!(ctx, 134, y - 5, Math.min(1, amount) * 166);
    const x = 134 + normal * 166;
    f.line([[x, y - 9], [x, y + 9]], C.paper, 3.6);
    f.line([[x, y - 9], [x, y + 9]], C.ink, 1.5);
    const change = amount - normal;
    if (Math.abs(change) < 0.01) f.text("=", 319, y, 15);
    else arrow(ctx, 319, y + Math.sign(change) * 6, 319, y - Math.sign(change) * 6);
  }

  f.drawWith(() => {
    const pump = pumpRate() * (1 - gradient), rotor = ROTOR * gradient, leak = leakRate() * gradient;
    ctx.drawImage(bath, 11, 8, 318, 181);
    label(ctx, tr("膜外侧 · 质子", "Outer side · protons"), 21, 22, { size: 12, halo: false });
    for (let i = 0; i < Math.round(cloud.length * gradient); i++) {
      const x = cloud[i].x + 2 * Math.cos(time * 0.8 + i);
      const y = cloud[i].y + 2 * Math.sin(time + i);
      ctx.drawImage(proton, x - 3.3, y - 3.3, 6.6, 6.6);
    }
    ctx.drawImage(membrane, 12, 67, 316, 54);
    // The pump's two sides rock apart around the transported proton.
    const active = state !== "blocked";
    const open = active ? 1.6 * Math.sin(pumpTurns * 2 * Math.PI) : 0;
    ctx.globalAlpha = active ? 1 : 0.53;
    ctx.drawImage(pumpShape, 31, 68 - open, 86, 79);
    ctx.globalAlpha = 1;
    if (active) {
      f.line([[59, 74], [57 + open, 94], [61, 107], [59, 123]], C.inkSoft, 9);
      f.line([[59, 74], [57 + open, 94], [61, 107], [59, 123]], C.water, 5.5);
    } else {
      f.dot(59, 96, 14, C.paper);
      f.line([[52, 89], [66, 103]], C.ink, 3);
      f.line([[52, 103], [66, 89]], C.ink, 3);
    }
    rotorHead(ctx, 170, 96, turbineTurns * Math.PI * 0.65);
    const bypass = state === "leaky";
    const gap = bypass ? 5 : -1;
    ctx.drawImage(pore, 280 - gap - 24, 70, 24, 55);
    ctx.drawImage(pore, 280 + gap, 70, 24, 55);
    if (bypass) f.box(275, 72, 10, 52, C.water, 4);
    else {
      f.box(267, 92, 26, 10, C.paper, 5);
      f.line([[272, 97], [288, 97]], C.inkSoft, 4);
    }
    crossing(59, pumpTurns, true, pump);
    crossing(151, turbineTurns, false, rotor);
    crossing(280, leakTurns, false, leak);
    if (rotor > 0.01) {
      // ATP release follows rotor speed. The symbols do not count stoichiometry.
      const u = (turbineTurns / 1.8) % 1;
      const x = 207 + 35 * u, y = 148 - 6 * Math.sin(Math.PI * u);
      ctx.globalAlpha = Math.min(1, u * 7, (1 - u) * 6);
      f.box(x - 16, y - 9, 32, 18, C.energy, 9);
      label(ctx, "ATP", x, y, { size: 12, weight: 600, align: "center", halo: false });
      ctx.globalAlpha = 1;
    }
    f.text(tr("质子泵", "Pump"), 65, 181, 13);
    f.text(tr("涡轮", "Turbine"), 170, 181, 13);
    f.text(tr("旁路", "Bypass"), 280, 181, 13);
    f.line([[12, 198], [328, 198]], f.pale, 1.5);
    gauge(228, tr("耗氧速度", "Oxygen use"), pump / PUMP, 1 - INTACT, f.blue);
    gauge(258, tr("质子梯度", "Proton gradient"), gradient, INTACT, C.proton);
    gauge(288, tr("每秒产生的 ATP", "ATP per second"), rotor / ROTOR, INTACT, C.energy);
    gauge(318, tr("旁路散热", "Heat via bypass"), leak * gradient / 0.55, 0, C.proton);
    f.line([[134, 342], [134, 356]], C.ink, 1.5);
    f.text(tr("正常读数", "Normal reading"), 144, 349, 12, "left");
  });
  animate(f.host, dt => {
    if (!play.isPlaying()) return;
    // Pump back-pressure and downhill return are linear in the gradient.
    // Integrate this balance exactly so changing frame rate cannot change it.
    const rate = pumpRate() + ROTOR + leakRate(), steady = equilibrium();
    const decay = Math.exp(-dt * 0.58 * rate);
    const area = steady * dt + (gradient - steady) * (1 - decay) / (0.58 * rate);
    gradient = steady + (gradient - steady) * decay;
    pumpTurns += 2 * pumpRate() * (dt - area);
    turbineTurns += 2 * ROTOR * area;
    leakTurns += 2 * leakRate() * area;
    time += dt;
    f.redraw();
  });
}
