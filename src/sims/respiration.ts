import { tr } from "../i18n";
import { animate, readout, row, segmented } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";

type State = "coupled" | "blocked" | "leaky";

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, 285, tr("膜上的泵将质子往外送，质子经涡轮或旁路返回。下方四个仪表跟踪这个过程。", "Protons are pumped out and return through a rotor or a bypass. Four gauges track the consequences."));
  let state: State = "coupled";
  let gradient = 2 / 2.6;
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
      ? tr("找出越过膜却没推涡轮的蓝点。耗氧和 ATP 两个仪表朝哪个方向走？", "Find the blue protons that cross without turning the rotor. Which way do the oxygen and ATP gauges move?")
      : tr("先看质子在哪里聚集，再挑一个开关。初始状态下，泵出的质子和经涡轮返回的一样多。", "Find the bank of protons, then try a switch. At the starting balance the rotor passes as many protons as the pump sends out.");
  }
  describe();

  function rates() {
    // Back-pressure slows pumping; downhill flux grows with stored gradient.
    const pump = state === "blocked" ? 0 : 2 * (1 - gradient);
    const rotor = 0.6 * gradient;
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
      f.dot(x, y, 2.3, f.blue);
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
      const t = phase % 1;
      f.dot(x, up ? 119 - t * 66 : 53 + t * 66, 4, f.blue);
    };
    cross(79, pumpTurns, true, pump);
    cross(169, turbineTurns, false, rotor);
    cross(260, leakTurns, false, leak);
    f.text(tr("质子泵", "Pump"), 58, 133);
    f.text(tr("涡轮", "Rotor"), 149, 133);
    f.text(tr("旁路", "Bypass"), 260, 133);
    const gauges: [string, number, string][] = [
      [tr("耗氧速度", "Oxygen use"), pump / 2, f.accent],
      [tr("膜上存的能量差", "Proton gradient"), gradient, f.blue],
      [tr("ATP 产量／时间", "ATP per second"), rotor / 0.6, f.green],
      [tr("旁路散热", "Heat via bypass"), leak * gradient / 0.55, f.accent],
    ];
    gauges.forEach(([label, amount, color], i) => {
      const y = 163 + 30 * i;
      f.text(label, 10, y, 12, "left");
      f.box(126, y - 4, 201, 8, f.pale);
      const n = Math.min(1, amount) * 201;
      if (n > 0) f.box(126, y - 4, n, 8, color);
    });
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
