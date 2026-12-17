// Unchecked doubling: a bacterium that splits every 20 minutes, with nothing
// to stop it. Drag the clock and watch the colony's mass pass everyday things.

import { FONT, NARROW, css, slider, stage, row, readout } from "./lib";
import { tr } from "../i18n";

const CELL_KG = 1e-15;
const EARTH_KG = 6e24;
const MARKS: [number, string, string][] = [
  [1e-15, "一个细菌", "a bacterium"],
  [1e-9, "一粒尘埃", "dust speck"],
  [2e-5, "一粒米", "rice grain"],
  [70, "一个人", "a person"],
  [1.5e5, "一头蓝鲸", "blue whale"],
  [4e11, "全人类", "all humans"],
  [1.4e21, "全球海水", "the oceans"],
  [EARTH_KG, "地球", "the Earth"],
];

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.2, 150, () => draw(), 0.42);
  const ctl = row(host);
  const out = readout(host);
  let hours = 0;
  slider(ctl, {
    label: tr("过了多久", "Time passed"),
    min: 0,
    max: 48,
    step: 1 / 3,
    value: 0,
    fmt: (v) => tr(`${Math.floor(v)} 小时 ${Math.round((v % 1) * 60)} 分`, `${Math.floor(v)}h ${Math.round((v % 1) * 60)}m`),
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
    MARKS.forEach(([kg, zh, en], i) => {
      const name = tr(zh, en);
      const x = X(Math.log10(kg));
      const passed = logMass >= Math.log10(kg);
      ctx.fillStyle = passed ? css("--ink") : css("--muted");
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // Labels alternate above and below the bar; on narrow screens they also
      // alternate between a near and a far row, so neighbours don't collide.
      const below = i % 2 === 1;
      const gap = w < NARROW && i % 4 >= 2 ? 30 : 12;
      ctx.textBaseline = below ? "top" : "bottom";
      ctx.fillText(name, x, below ? y + gap : y - gap);
    });
    const passed = MARKS.filter(([kg]) => logMass >= Math.log10(kg)).pop()!;
    const times = logMass - Math.log10(passed[0]);
    out.innerHTML =
      tr(`分裂了 <b>${doublings}</b> 次 · 约 <b>2<sup>${doublings}</sup></b> 个细菌 · `, `<b>${doublings}</b> doublings · about <b>2<sup>${doublings}</sup></b> bacteria · `) +
      (doublings === 0
        ? tr("还只有一个", "still just one")
        : passed[0] === EARTH_KG && times > 0.05
        ? tr(`<b class="hot">已经是地球质量的 ${Math.round(10 ** times).toLocaleString()} 倍</b>`, `<b class="hot">already ${Math.round(10 ** times).toLocaleString("en")} times the mass of the Earth</b>`)
        : tr(`总重已经超过<b>${passed[1]}</b>`, `heavier than <b>${passed[2]}</b>`));
  }
  draw();
}
