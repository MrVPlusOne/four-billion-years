// A cross section. Cells keep their place along each arc as the inner wall folds in.
import { FONT, animate, button, circle, css, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.52, 375, () => draw(), 0.83);
  const ctl = row(host);
  let time = 0;
  const play = playButton(ctl, false, (running) => {
    if (running && time >= 1) time = 0;
  });
  button(ctl, tr("↺ 重来", "↺ Restart"), () => {
    time = 0;
    play.set(false);
    draw();
  });
  const out = readout(host);

  function draw() {
    const { ctx: c, w, h } = s;
    const r = Math.min(w * 0.36, (h - 82) / 2);
    const k = time * time * (3 - 2 * time);
    const y = h * 0.5 - k * r * 0.42;
    c.fillStyle = css("--water");
    c.fillRect(0, 0, w, h);
    c.font = `600 ${w < 520 ? 13 : 15}px ${FONT}`;
    c.textAlign = "center";
    c.fillStyle = "#893e27";
    c.fillText(tr("柔软的一面", "Flexible wall"), w / 2, 21);
    c.fillStyle = "#324167";
    c.fillText(tr("较硬的一面", "Stiffer wall"), w / 2, h - 12);
    c.save();
    c.translate(w / 2, y);
    c.scale(r, r);
    const arc = (soft: boolean, angle: number) => {
      const u = Math.cos(angle);
      const v = Math.sin(angle);
      // The rim stays joined. The central patch bends inward before the sides follow.
      const depth = soft ? -v * (1 - 1.68 * (k + 0.48 * k * (1 - k) * v * v)) : v;
      return [u, depth] as const;
    };
    for (const soft of [false, true]) {
      const n = 25;
      c.strokeStyle = soft ? "#b55230" : "#384872";
      c.lineCap = "round";
      c.lineJoin = "round";
      for (let j = 0; j < n; j++) {
        const a = Math.PI * j / n;
        const b = Math.PI * (j + 1) / n;
        const p = arc(soft, a);
        const q = arc(soft, b);
        const m = arc(soft, (a + b) / 2);
        c.lineWidth = soft ? 0.2 : 0.155;
        c.beginPath();
        c.moveTo(...p);
        c.lineTo(...q);
        c.stroke();
        c.fillStyle = soft ? "#ed9c74" : "#7185b0";
        circle(c, m[0], m[1], Math.min(soft ? 0.09 : 0.064, Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.65));
        c.fill();
      }
      if (soft) {
        c.fillStyle = "#fff";
        circle(c, ...arc(soft, Math.PI / 2), 0.059);
        c.fill();
      }
    }
    c.restore();
    const text = k < 0.25 ? tr("同一个小泡，两面的细胞已经不同。", "One bubble, two patches of tissue with different properties.")
      : k < 0.72 ? tr("白点跟着邻居向里弯。", "The white dot bends inwards with its neighbours.")
      : tr("碗里那一层就是刚才小泡的上半边。", "The inside of the cup was the top half of the bubble.");
    if (text !== out.textContent) out.textContent = text;
    s.canvas.setAttribute("aria-label", text);
  }
  draw();
  animate(el, (dt) => {
    if (!play.isPlaying()) return;
    time = Math.min(1, time + dt / 5);
    draw();
    if (time === 1) play.set(false);
  });
}
