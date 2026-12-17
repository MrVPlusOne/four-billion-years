// Unchecked doubling: a bacterium that splits every 20 minutes, with nothing
// to stop it. Drag the clock and watch the colony's mass pass everyday things.

import { FONT, css, slider, stage, row, readout } from "./lib";

const CELL_KG = 1e-15;
const MARKS: [number, string][] = [
  [1e-15, "一个细菌"],
  [1e-9, "一粒尘埃"],
  [2e-5, "一粒米"],
  [70, "一个人"],
  [1.5e5, "一头蓝鲸"],
  [4e11, "全人类"],
  [1.4e21, "全球海水"],
  [6e24, "地球"],
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.2, 150, () => draw(), 0.42);
  const ctl = row(host);
  const out = readout(host);
  let hours = 0;
  slider(ctl, {
    label: "过了多久",
    min: 0,
    max: 48,
    step: 1 / 3,
    value: 0,
    fmt: (v) => `${Math.floor(v)} 小时 ${Math.round((v % 1) * 60)} 分`,
    onInput: (v) => {
      hours = v;
      draw();
    },
  });

  function draw() {
    const { ctx, w, h } = s;
    ctx.clearRect(0, 0, w, h);
    const lo = -15;
    const hi = 29;
    const x0 = 36;
    const x1 = w - 36;
    const X = (log: number) => x0 + ((log - lo) / (hi - lo)) * (x1 - x0);
    const y = h * 0.55;
    const doublings = Math.round(hours * 3);
    const logMass = Math.log10(CELL_KG) + doublings * Math.log10(2);
    ctx.lineCap = "round";
    ctx.strokeStyle = css("--line");
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.strokeStyle = css("--accent");
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(X(Math.min(hi, logMass)), y);
    ctx.stroke();
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "center";
    MARKS.forEach(([kg, name], i) => {
      const x = X(Math.log10(kg));
      const passed = logMass >= Math.log10(kg);
      ctx.fillStyle = passed ? css("--ink") : css("--muted");
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.textBaseline = i % 2 ? "top" : "bottom";
      ctx.fillText(name, x, i % 2 ? y + 12 : y - 12);
    });
    const passed = MARKS.filter(([kg]) => logMass >= Math.log10(kg)).pop()!;
    const times = logMass - Math.log10(passed[0]);
    out.innerHTML =
      `分裂了 <b>${doublings}</b> 次 · 约 <b>2<sup>${doublings}</sup></b> 个细菌 · ` +
      (doublings === 0
        ? "还只有一个"
        : passed[1] === "地球" && times > 0.05
        ? `<b class="hot">已经是地球质量的 ${Math.round(10 ** times).toLocaleString()} 倍</b>`
        : `总重已经超过<b>${passed[1]}</b>`);
  }
  draw();
}
