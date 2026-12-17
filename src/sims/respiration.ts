import { tr } from "../i18n";
import { animate, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

type State = "coupled" | "blocked" | "leaky";

const PUMP_RATE = 2;
const ROTOR_RATE = 0.6;
// At rest the pump and rotor pass the same number of protons per second.
const INTACT_GRADIENT = PUMP_RATE / (PUMP_RATE + ROTOR_RATE);

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 294, tr("泵将质子往外送，质子经涡轮或旁路返回。下方四个表上的灰线标出正常值。", "Protons are pumped out and return through a rotor or a bypass. Grey ticks mark the normal readings on the four gauges."));
  let state: State = "coupled";
  let gradient = INTACT_GRADIENT;
  let pumpTurns = 0, turbineTurns = 0, leakTurns = 0;
  let time = 0;
  const out = readout(f.host);
  segmented<State>(row(f.host), "", [
    { label: tr("正常", "Intact"), value: "coupled" },
    { label: tr("卡住链末端", "Block the chain"), value: "blocked" },
    { label: tr("打开质子旁路", "Open the bypass"), value: "leaky" },
  ], "coupled", (v) => { state = v; describe(); f.redraw(); });

  function describe() {
    out.textContent = state === "blocked"
      ? tr("泵停了。看涡轮还能转多久，再切回正常，让膜重新充电。", "The pump has stopped. See how long the rotor coasts, then restore the chain and let the membrane recharge.")
      : state === "leaky"
      ? tr("找出越过膜却没推涡轮的橙点。耗氧和 ATP 两个仪表朝哪个方向走？", "Find the orange protons that cross without turning the rotor. Which way do the oxygen and ATP gauges move?")
      : tr("先看质子在哪里聚集，再挑一个开关。初始状态下，泵出的质子和经涡轮返回的一样多。", "Find the bank of protons, then try a switch. At the starting balance the rotor passes as many protons as the pump sends out.");
  }
  describe();

  function rates() {
    // Back-pressure slows pumping; downhill flux grows with stored gradient.
    const pump = state === "blocked" ? 0 : PUMP_RATE * (1 - gradient);
    const rotor = ROTOR_RATE * gradient;
    const leak = state === "leaky" ? 5 * gradient : 0;
    return { pump, rotor, leak };
  }

  f.drawWith(() => {
    const { pump, rotor, leak } = rates();
    f.box(8, 24, 324, 58, f.water);
    f.text(tr("膜外侧", "Outer side"), 14, 14, 11, "left");
    for (let i = 0; i < Math.round(54 * gradient); i++) {
      const x = 14 + (i * 47) % 310;
      const y = 31 + (i * 23) % 37 + 2 * Math.sin(time + i);
      f.dot(x, y, 2.3, f.accent);
    }
    f.box(8, 80, 324, 12, f.pale);
    f.box(41, 68, 34, 36, f.blue, 7);
    f.text("↑", 58, 85, 23, "center", "white");
    f.line([[149, 101], [149, 115]], f.ink, 3);
    f.dot(149, 91, 15, f.green);
    for (let i = 0; i < 3; i++) {
      const a = i * 2 * Math.PI / 3 + turbineTurns;
      f.line([[149, 91], [149 + 11 * Math.cos(a), 91 + 11 * Math.sin(a)]], "white", 2);
    }
    if (state === "leaky") f.box(251, 80, 19, 12, f.water, 1);
    else f.line([[252, 86], [269, 86]], f.ink, 4);
    // One visible crossing at each active passage; angular speeds follow flux.
    const cross = (x: number, phase: number, up: boolean, flux: number) => {
      if (flux < 0.018) return;
      const y = up ? 119 - (phase % 1) * 66 : 53 + (phase % 1) * 66;
      f.dot(x, y, 6, "white");
      f.dot(x, y, 4.6, f.accent);
    };
    cross(58, pumpTurns, true, pump);
    cross(149, turbineTurns, false, rotor);
    cross(260, leakTurns, false, leak);
    f.text(tr("质子泵", "Pump"), 58, 133);
    f.text(tr("涡轮", "Rotor"), 149, 133);
    f.text(tr("旁路", "Bypass"), 260, 133);
    const gauges: [string, number, number, string][] = [
      [tr("耗氧速度", "Oxygen use"), pump / PUMP_RATE, 1 - INTACT_GRADIENT, f.accent],
      [tr("膜上存的能量差", "Proton gradient"), gradient, INTACT_GRADIENT, f.blue],
      [tr("ATP 产量／时间", "ATP per second"), rotor / ROTOR_RATE, INTACT_GRADIENT, f.green],
      [tr("旁路散热", "Heat via bypass"), leak * gradient / 0.55, 0, f.accent],
    ];
    const tick = (x: number, y: number) => {
      f.ctx.globalAlpha = 0.55;
      f.line([[x, y - 8], [x, y + 8]], f.ink, 1.5);
      f.ctx.globalAlpha = 1;
    };
    gauges.forEach(([label, amount, normal, color], i) => {
      const y = 163 + 30 * i;
      f.text(label, 10, y, 12, "left");
      f.box(126, y - 4, 201, 8, f.pale);
      const n = Math.min(1, amount) * 201;
      if (n > 0) f.box(126, y - 4, n, 8, color);
      tick(126 + normal * 201, y);
    });
    tick(126, 280);
    f.text(tr("正常值", "Normal reading"), 135, 280, 11, "left");
  });
  animate(f.host, (dt) => {
    const r = rates();
    gradient = Math.max(0, Math.min(1, gradient + dt * 0.58 * (r.pump - r.rotor - r.leak)));
    pumpTurns += dt * r.pump * 2;
    turbineTurns += dt * r.rotor * 2;
    leakTurns += dt * r.leak * 2;
    time += dt;
    f.redraw();
  });
}
