// A hidden boundary, with one observation at a time. Each dot is a possible length.
import { FONT, NARROW, button, circle, css, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.37, 300, () => draw(), 0.72);
  let answer = Math.floor(Math.random() * 32);
  let lo = 0;
  let hi = 31;
  let day = 0;
  let at = 16;
  let result = "";
  const ctl = row(host);
  const eye = slider(ctl, {
    label: tr("看哪格", "Strip"), min: 1, max: 31, step: 1, value: at,
    fmt: String,
    onInput: (v) => {
      at = v;
      draw();
    },
  });
  const actions = row(host);
  const peek = button(actions, tr("看一眼，过一天", "Look · spend a day"), () => {
    day++;
    if (at <= answer) {
      lo = at;
      result = tr(`第 ${at} 格是深色。`, `Strip ${at} was dark. `);
    } else {
      hi = at - 1;
      result = tr(`第 ${at} 格是浅色。`, `Strip ${at} was pale. `);
    }
    draw();
  }, "btn-primary");
  button(actions, tr("换片花瓣", "New petal"), () => {
    answer = (answer + 1 + Math.floor(Math.random() * 31)) % 32;
    lo = day = 0;
    hi = 31;
    result = "";
    eye.set(16);
  });
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  s.canvas.addEventListener("pointerdown", (e) => {
    const strip = Math.ceil((e.offsetX - 14) / (s.w - 28) * 31);
    if (lo < hi) eye.set(Math.min(31, Math.max(1, strip)));
  });

  function draw() {
    const { ctx: c, w, h } = s;
    const dx = (w - 28) / 31;
    const x = (i: number) => 14 + dx * i;
    const mid = h * 0.41;
    const ink = css("--ink");
    const dark = "#303e79";
    const pale = "#a8cafa";
    const solved = lo === hi;
    c.clearRect(0, 0, w, h);
    c.fillStyle = ink;
    c.font = `600 ${w < NARROW ? 13 : 15}px ${FONT}`;
    c.textAlign = "left";
    c.fillText(tr(`已过 ${day} 天`, `Days spent: ${day}`), 12, 21);
    c.textAlign = "right";
    c.fillText(tr(`还剩 ${hi - lo + 1} 种可能`, `Possibilities: ${hi - lo + 1}`), w - 12, 21);
    // Paint only what follows from the answers so far.
    c.save();
    c.beginPath();
    c.moveTo(x(0), mid - 6);
    c.bezierCurveTo(w * 0.25, mid - 25, w * 0.67, mid - h * 0.38, x(31), mid);
    c.bezierCurveTo(w * 0.65, mid + h * 0.36, w * 0.39, mid + 29, x(0), mid + 6);
    c.closePath();
    c.strokeStyle = "#bc8d3a";
    c.lineWidth = 2;
    c.stroke();
    c.clip();
    for (let i = 1; i <= 31; i++) {
      c.fillStyle = i <= lo ? dark : i > hi ? pale : "#ffe295";
      c.fillRect(x(i - 1), 0, dx + 0.4, h);
      c.fillStyle = "#fff9";
      c.fillRect(x(i) - 0.8, 0, 0.8, h);
    }
    c.restore();
    c.fillStyle = ink;
    c.textAlign = "left";
    c.fillText(tr("根", "Base"), 12, mid + 32);
    c.textAlign = "right";
    c.fillText(tr("尖", "Tip"), w - 12, mid + 32);
    if (!solved) {
      const ex = x(at - 0.5);
      c.fillStyle = css("--accent");
      c.fillRect(ex - 1, 48, 2, mid - 44);
      c.beginPath();
      c.ellipse(ex, 42, 13, 8, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#fff";
      circle(c, ex, 42, 5);
      c.fill();
      c.fillStyle = ink;
      circle(c, ex, 42, 3);
      c.fill();
    }
    c.textAlign = "center";
    c.fillText(tr("深色可能有多长？", "Possible lengths of the dark patch"), w / 2, h - 52);
    for (let i = 0; i < 32; i++) {
      c.fillStyle = i < lo || i > hi ? css("--line") : solved ? css("--accent") : dark;
      circle(c, x(i), h - 33, Math.min(dx * 0.36, 5));
      c.fill();
      c.fillStyle = ink;
      if (i === 0 || i === 31 || i % 8 === 0) c.fillText(String(i), x(i), h - 10);
    }
    eye.input.disabled = solved;
    peek.disabled = solved || at <= lo || at > hi;
    out.textContent = solved
      ? result + tr(`找到了！深色占 ${answer} 格，用了 ${day} 天。`, `Found it! The patch covers ${answer} strips. Days spent: ${day}.`)
      : result + tr(`深色占 ${lo} 到 ${hi} 格。点一下黄色的格子，或拖动滑块来选。`, `The patch covers ${lo} to ${hi} strips. Tap or slide to a strip still in yellow.`);
    s.canvas.setAttribute("aria-label", out.textContent);
  }
  draw();
}
