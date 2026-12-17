import { tr } from "../i18n";
import { animate, arrow, C, playButton, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

type State = "coupled" | "blocked" | "leaky";
const PUMP = 2, ROTOR = 0.6, LEAK = 5;
const INTACT = PUMP / (PUMP + ROTOR);

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 325, tr("泵将质子往外送，质子经涡轮或旁路返回。下方四个表上的竖线标出正常值。", "Protons are pumped out and return through a turbine or bypass. Ticks mark the normal readings on the four gauges."));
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
      ? tr("质子绕过涡轮，耗氧加快，ATP 产量下降，旁路散热增加。", "Protons bypass the turbine. Oxygen use and heat rise as ATP output falls.")
      : tr("正常运转时，泵送出去的质子和经涡轮回来的质子一样多。", "At steady flow, as many protons return through the turbine as the pump sends out.");
  }
  describe();

  const pumpRate = () => state === "blocked" ? 0 : PUMP;
  const leakRate = () => state === "leaky" ? LEAK : 0;
  const equilibrium = () => pumpRate() / (pumpRate() + ROTOR + leakRate());
  // Disperse the first few protons widely, filling in the gaps as pressure builds.
  const cloud = Array.from({ length: 54 }, (_, i) => ({
    x: 25 + (i * 119) % 294, y: 47 + 10 * Math.sin(i * i * 2.1),
  }));
  const lipids = new Path2D();
  for (let x = 16; x <= 324; x += 7) {
    lipids.moveTo(x - 1, 77); lipids.lineTo(x - 1, 92);
    lipids.moveTo(x + 1, 77); lipids.lineTo(x + 1, 92);
    for (const y of [77, 92]) {
      lipids.moveTo(x + 2.3, y); lipids.arc(x, y, 2.3, 0, Math.PI * 2);
    }
  }
  function crossing(x: number, phase: number, up: boolean, flux: number) {
    if (flux < 0.018) return;
    const guide = up ? 28 : x < 200 ? 201 : 310;
    arrow(ctx, guide, up ? 108 : 63, guide, up ? 63 : 108, C.proton);
    const y = up ? 119 - (phase % 1) * 68 : 51 + (phase % 1) * 68;
    f.dot(x, y, 6, C.card); f.dot(x, y, 4.5, C.proton);
  }
  function gauge(y: number, name: string, amount: number, normal: number, color: string) {
    f.text(name, 13, y, 12, "left");
    f.box(134, y - 5, 166, 10, f.pale);
    if (amount > 0) f.box(134, y - 5, Math.min(1, amount) * 166, 10, color);
    const x = 134 + normal * 166;
    f.line([[x, y - 9], [x, y + 9]], C.ink, 1.5);
    const change = amount - normal;
    if (Math.abs(change) < 0.01) f.text("=", 319, y, 15);
    else arrow(ctx, 319, y + Math.sign(change) * 6, 319, y - Math.sign(change) * 6);
  }

  f.drawWith(() => {
    const pump = pumpRate() * (1 - gradient), rotor = ROTOR * gradient, leak = leakRate() * gradient;
    f.box(12, 10, 316, 78, C.water, 10);
    f.text(tr("膜外侧 · 质子", "Outer side · protons"), 21, 23, 12, "left");
    for (let i = 0; i < Math.round(cloud.length * gradient); i++) {
      const x = cloud[i].x + 1.5 * Math.cos(time * 0.8 + i);
      const y = cloud[i].y + 2 * Math.sin(time + i);
      f.dot(x, y, 2.6, C.proton);
    }
    ctx.strokeStyle = ctx.fillStyle = C.membrane;
    ctx.lineWidth = 0.9; ctx.stroke(lipids); ctx.fill(lipids);
    // The pump and turbine use the same silhouettes as the locator.
    const active = state !== "blocked";
    f.box(40, 64, 35, 41, active ? C.machine : C.dead, 11);
    f.box(54, 93, 35, 18, active ? C.machine : C.dead, 7);
    if (active) f.box(54, 64, 7, 41, C.water, 3);
    else {
      f.line([[50, 77], [66, 93]], C.ink, 3);
      f.line([[50, 93], [66, 77]], C.ink, 3);
    }
    f.box(163, 91, 7, 25, C.inkSoft);
    f.box(146, 69, 41, 29, C.machine, 8);
    for (let i = 0; i < 4; i++) {
      const x = 150 + (i * 9 + turbineTurns * 9) % 36;
      f.line([[x, 74], [x, 93]], C.water, 2);
    }
    for (let i = -1; i <= 1; i++) {
      f.dot(166.5 + 11 * i, 118, 11, C.paper);
      f.dot(166.5 + 11 * i, 118, 9.5, C.machine);
    }
    f.box(265, 69, 31, 31, C.machine, 9);
    f.box(275, 68, 11, 33, C.water, 2);
    if (state !== "leaky") f.box(266, 81, 29, 7, C.inkSoft);
    crossing(57, pumpTurns, true, pump);
    crossing(151, turbineTurns, false, rotor);
    crossing(280, leakTurns, false, leak);
    f.text(tr("质子泵", "Pump"), 59, 145, 13);
    f.text(tr("涡轮", "Turbine"), 167, 145, 13);
    f.text(tr("旁路", "Bypass"), 280, 145, 13);
    f.line([[12, 164], [328, 164]], f.pale, 1.5);
    gauge(188, tr("耗氧速度", "Oxygen use"), pump / PUMP, 1 - INTACT, f.blue);
    gauge(218, tr("质子梯度", "Proton gradient"), gradient, INTACT, C.proton);
    gauge(248, tr("每秒产生的 ATP", "ATP per second"), rotor / ROTOR, INTACT, C.energy);
    gauge(278, tr("旁路散热", "Heat via bypass"), leak * gradient / 0.55, 0, C.proton);
    f.line([[134, 300], [134, 314]], C.ink, 1.5);
    f.text(tr("正常读数", "Normal reading"), 144, 307, 12, "left");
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
