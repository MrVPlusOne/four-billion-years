// The first two scenes compress years of people tending living roots.
// When the river rises, the animation crosses into the chapter's daydream.
import { FONT, NARROW, animate, circle, playButton, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.57, 440, () => draw(), 0.74);
  const controls = row(host);
  let time = 12;
  const play = playButton(controls, false, (running) => {
    if (running && time >= 100) scrub.set(0);
  });
  const scrub = slider(controls, {
    label: tr("时间", "Time"), min: 0, max: 100, step: 1, value: time, fmt: () => "",
    onInput: (v) => {
      time = v;
      draw();
    },
  });
  scrub.input.addEventListener("input", () => play.set(false));
  const out = readout(host);
  function draw() {
    const { ctx: c, w, h } = s;
    const growth = ramp(time / 45);
    const thick = ramp((time - 35) / 25);
    const flood = ramp((time - 62) / 17);
    const rise = ramp((time - 78) / 22);
    const future = time > 60;
    const phase = time < 35 ? tr("引根过河", "Guiding the roots")
      : !future ? tr("树根交织、长粗", "Roots meet and thicken")
      : time < 79 ? tr("科幻 · 洪水来了", "Fiction · Floodwater rises")
      : tr("科幻 · 桥身长高", "Fiction · The bridge rises");
    c.save();
    const inset = w < NARROW ? 28 : 18;
    c.translate(0, inset);
    c.scale(w / 800, (h - inset) / 440);
    const sky = c.createLinearGradient(0, 0, 0, 310);
    sky.addColorStop(0, future ? "#c5dbe8" : "#d6e9e9");
    sky.addColorStop(1, "#fff1ca");
    c.fillStyle = sky;
    c.fillRect(0, -100, 800, 540);
    c.fillStyle = "#fff4cc";
    circle(c, 565, 111, 33);
    c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ["#bfdbcd", "#9cc6b8", "#7bab9d"][i];
      c.beginPath();
      c.moveTo(0, 360);
      for (let x = 0; x <= 800; x += 4) {
        const y = 150 + 47 * i + 25 * Math.sin(x / 74 + i * 4) + 21 * Math.sin(x / 39 - i) + 2 * Math.sin(x * 7);
        c.lineTo(x, y);
      }
      c.lineTo(800, 360);
      c.fill();
    }
    const water = 326 - 74 * flood;
    const river = c.createLinearGradient(0, water, 0, 440);
    river.addColorStop(0, "#93c8c0");
    river.addColorStop(1, "#367b88");
    c.fillStyle = river;
    c.fillRect(0, water, 800, 440 - water);
    c.lineCap = "round";
    for (let i = 0; i < 56; i++) {
      const x = (i * 103 + time * 2) % 800;
      const y = water + 6 + (i * 0.618 % 1) * (430 - water);
      c.fillStyle = i % 3 ? "#ffffff65" : "#265e6760";
      c.fillRect(x, y, 9 + i * 37 % 63, 2.3);
    }
    bank(c);
    c.save();
    c.translate(800, 0);
    c.scale(-1, 1);
    bank(c);
    c.restore();

    // Trace each strand from its own tree, keeping both ends on the banks.
    for (let j = 0; j < 12; j++) {
      const span = Math.min(1, 0.035 + growth * (0.57 + j % 4 * 0.063) + thick * 0.42);
      const rail = j === 0 || j === 1;
      const thickness = (rail ? 2 : 1.5 + j % 3) + thick * (rail ? 3 : 5);
      const path = new Path2D();
      for (let i = 0; i <= 120 * span; i++) {
        const u = j % 2 ? i / 120 : 1 - i / 120;
        const x = 106 + 588 * u;
        const arc = 4 * u * (1 - u);
        const y = 240 + (32 - rise * 108) * arc - (rail ? 49 : 0)
          + 7 * Math.sin(u * 18 + j * 2) + (j % 4 - 1.5) * 5;
        if (!i) path.moveTo(x, y);
        else path.lineTo(x, y);
      }
      c.lineWidth = thickness;
      c.strokeStyle = ["#6c492e", "#a47543", "#81552d", "#b98b55"][j % 4];
      c.stroke(path);
      if (j >= 2 && thick > 0) {
        c.lineWidth = 1.1;
        c.strokeStyle = "#efd595";
        c.stroke(path);
      }
    }
    if (thick > 0) {
      c.strokeStyle = "#75512e";
      c.lineWidth = 3 * thick;
      for (let i = 1; i < 20; i++) {
        const u = i / 20;
        const x = 106 + 588 * u;
        const y = 240 + (32 - rise * 108) * 4 * u * (1 - u);
        c.beginPath();
        c.moveTo(x - 6, y - 49);
        c.quadraticCurveTo(x + 14, y - 24, x - 3, y);
        c.stroke();
      }
    }
    // A low deck briefly disappears under water before the new arch grows.
    if (flood > 0) {
      c.fillStyle = "#78bdbab0";
      c.fillRect(155, water, 490, Math.max(0, 294 - water));
    }
    c.restore();
    c.fillStyle = "#203e38";
    c.textAlign = "center";
    c.font = `600 ${w < NARROW ? 14 : 17}px ${FONT}`;
    c.fillText(phase, w / 2, 25);
    const note = time < 35 ? tr("人把两岸的根一点点引向河心。", "People guide roots out over the river, a little at a time.")
      : !future ? tr("树根还活着。有人年年照料，桥也年年在长。", "These roots are alive. People tend them, and each year the bridge grows.")
      : time < 79 ? tr("从这里起是想象。河水漫上桥面。", "Now imagine a flood. The water rises over the deck.")
      : tr("想象一座桥能改变往后生长的方向，慢慢让出水路。", "Imagine a bridge that can change how it grows, slowly making room for the river.");
    if (out.textContent !== note) out.textContent = note;
    s.canvas.setAttribute("aria-label", note);
  }
  draw();
  animate(el, (dt) => {
    if (!play.isPlaying()) return;
    scrub.set(Math.min(100, time + dt * 8));
    if (time >= 100) play.set(false);
  });
}

function ramp(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function bank(c: CanvasRenderingContext2D) {
  c.fillStyle = "#725442";
  c.beginPath();
  c.moveTo(0, 218);
  c.lineTo(151, 230);
  c.lineTo(193, 349);
  c.lineTo(233, 399);
  c.lineTo(0, 440);
  c.fill();
  for (let i = 0; i < 23; i++) {
    const x = i * 43 % 160;
    const y = 258 + i * 31 % 133;
    c.fillStyle = ["#8a8065", "#646c57", "#525f4e"][i % 3];
    c.beginPath();
    c.ellipse(x, y, 28 + i % 6, 14 + i % 7, i * 0.17, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = "#447850";
  c.fillRect(0, 227, 151, 16);
  for (let i = 0; i < 8; i++) {
    c.lineWidth = 8 + i % 4;
    c.strokeStyle = i % 2 ? "#865a32" : "#674629";
    c.beginPath();
    c.moveTo(15 + i * 20, 244);
    c.bezierCurveTo(92, 188, 58, 142, 50 + i * 9, 118);
    c.lineTo(i * 28, 74 + 8 * (i % 3));
    c.stroke();
  }
  for (let i = 0; i < 44; i++) {
    const x = i * 71 % 208 - 12;
    const y = 48 + (i * 29 % 66) + x * 0.12;
    c.fillStyle = ["#2b6047", "#427c4e", "#5f9257", "#74a563"][i % 4];
    circle(c, x, y, 24 + i % 14);
    c.fill();
  }
}
