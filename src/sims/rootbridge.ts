// A real craft gives way to the episode's thought experiment at the flood.
import { C, NARROW, animate, circle, easeInOut, label, mix, playButton, readout, row, slider, stage } from "./lib";
import { tr } from "../i18n";

const wood = mix(C.selfish, C.ink, 0.55);
const bark = mix(C.energy, C.ink, 0.43);
const leaf = mix(C.ok, C.ink, 0.44);
const river = mix(C.membrane, C.water, 0.72);
const shade = mix(C.membrane, C.machine, 0.55);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.62, 485, () => draw(), 0.83);
  const controls = row(host);
  let time = 16;
  const play = playButton(controls, false, (running) => {
    if (running && time >= 100) scrub.set(0);
  });
  const scrub = slider(controls, {
    label: tr("时间", "Time"), min: 0, max: 100, step: 1, value: time, fmt: () => "",
    onInput: (v) => { time = v; draw(); },
  });
  scrub.input.addEventListener("input", () => play.set(false));
  const out = readout(host);
  const scenes = [
    [tr("引根过河", "Guiding the roots"), tr("人把两岸的根一点点引向河心。", "People guide roots out over the river, a little at a time.")],
    [tr("树根交织、长粗", "Roots meet and thicken"), tr("树根还活着。有人年年照料，桥也年年在长。", "People tend the living roots each year as they grow together.")],
    [tr("科幻 · 洪水来了", "Fiction · Floodwater rises"), tr("从这里起是想象。河水漫上桥面。", "Now imagine a flood. The water rises over the deck.")],
    [tr("科幻 · 桥身长高", "Fiction · The bridge rises"), tr("想象一座桥能改变往后生长的方向，慢慢让出水路。", "Imagine a bridge that can change how it grows, slowly making room for the river.")],
  ];
  // Cache the landscape and banks separately so the water can rise between them.
  const scene = (paint: (c: CanvasRenderingContext2D) => void) => {
    const layer = document.createElement("canvas");
    const scale = s.w < NARROW ? 1 : 2;
    layer.width = 800 * scale;
    layer.height = 440 * scale;
    const c = layer.getContext("2d")!;
    c.scale(scale, scale);
    paint(c);
    return layer;
  };
  const hills = scene(landscape);
  const trees = scene((c) => {
    bank(c, 1);
    c.translate(800, 0);
    c.scale(-1, 1);
    bank(c, -1);
  });
  let previous = -1;
  let sliderValue = time;
  function draw() {
    const { ctx: c, w, h } = s;
    const growth = easeInOut(time / 44);
    const thick = easeInOut((time - 34) / 26);
    const flood = easeInOut((time - 62) / 16);
    const rise = easeInOut((time - 80) / 20);
    const phase = time < 35 ? 0 : time <= 60 ? 1 : time < 80 ? 2 : 3;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    label(c, scenes[phase][0], w / 2, 21, { size: 15, weight: 600, align: "center" });
    c.save();
    c.translate(10, 40);
    c.scale((w - 20) / 800, (h - 51) / 440);
    c.beginPath();
    c.roundRect(0, 0, 800, 440, 12);
    c.clip();
    c.drawImage(hills, 0, 0, 800, 440);
    const water = 328 - 75 * flood;
    c.fillStyle = river;
    c.fillRect(0, water, 800, 440 - water);
    c.fillStyle = shade;
    c.globalAlpha = 0.19;
    c.fillRect(0, water + 16, 800, 195);
    c.globalAlpha = 1;
    c.drawImage(trees, 0, 0, 800, 440);
    c.lineCap = "round";
    const deck = (u: number) => 229 + (53 - rise * 126) * 4 * u * (1 - u);
    // Each fibre has its own growing tip. Its attachment to the bank stays put.
    for (let j = 0; j < 12; j++) {
      const span = Math.min(1, 0.045 + growth * (0.58 + j % 4 * 0.063) + thick * 0.42);
      const rail = j < 2;
      const width = (rail ? 2.5 : 1.8 + j % 3) + thick * (rail ? 3 : 5);
      c.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = j % 2 ? i * span / 80 : 1 - i * span / 80;
        const y = deck(u) - (rail ? 47 : 0) + 6 * Math.sin(u * 21 + j * 2) + (j % 4 - 1.5) * 5;
        c.lineTo(96 + 608 * u, y);
      }
      c.lineWidth = width;
      c.strokeStyle = j % 3 ? wood : bark;
      c.stroke();
      if (thick > 0) {
        c.lineWidth = 1.5 * thick;
        c.strokeStyle = C.energy;
        c.stroke();
      }
    }
    if (thick > 0) {
      c.strokeStyle = wood;
      c.lineWidth = 3 * thick;
      c.beginPath();
      for (let i = 1; i < 20; i++) {
        const x = 96 + 608 * i / 20;
        const y = deck(i / 20);
        c.moveTo(x - 5, y - 48);
        c.quadraticCurveTo(x + 16, y - 24, x - 3, y);
      }
      c.stroke();
    }
    if (time < 60) {
      c.globalAlpha = 1 - easeInOut((time - 48) / 12);
      const u = 0.035 + growth * 0.055 + 0.33 * thick;
      const x = 96 + u * 608;
      const y = deck(u) - 9;
      c.fillStyle = C.ink;
      circle(c, x, y - 42, 6);
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = C.ink;
      c.stroke(new Path2D(`M${x - 6} ${y}l5-18 8 18 M${x} ${y - 32}l12 8 9-8`));
      c.lineWidth = 11;
      c.strokeStyle = C.selfish;
      c.beginPath();
      c.moveTo(x, y - 31);
      c.lineTo(x - 2, y - 17);
      c.stroke();
      c.globalAlpha = 1;
    }
    // The rising water covers the deck but leaves its outline visible below.
    if (flood) {
      c.fillStyle = river;
      c.globalAlpha = 0.8;
      c.fillRect(175, water, 450, 50);
      c.globalAlpha = 1;
    }
    for (let i = 0; i < 60; i++) {
      const y = water + 2 + (i * 0.618 % 1) * (438 - water);
      const x = 194 + ((i * 157 + time * 2.8) % 363);
      c.fillStyle = i % 3 ? C.water : shade;
      c.fillRect(x, y, 10 + i * 37 % 47, i % 2 ? 2 : 3);
    }
    c.restore();
    if (previous !== phase) {
      previous = phase;
      out.textContent = scenes[phase][1];
      scrub.input.setAttribute("aria-valuetext", scenes[phase][0]);
    }
  }
  draw();
  animate(s.canvas, (dt) => {
    if (!play.isPlaying() || document.hidden) return;
    time = Math.min(100, time + dt * 8);
    if (sliderValue !== Math.round(time)) {
      sliderValue = Math.round(time);
      scrub.input.value = String(sliderValue);
    }
    draw();
    if (time === 100) play.set(false);
  });
}

function landscape(c: CanvasRenderingContext2D) {
  c.fillStyle = C.water;
  c.fillRect(0, 0, 800, 440);
  c.fillStyle = mix(C.energy, C.paper, 0.5);
  circle(c, 525, 80, 37);
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.fillStyle = mix(C.ok, C.water, 0.9 - i * 0.13);
    c.beginPath();
    c.moveTo(0, 440);
    for (let x = 0; x <= 800; x += 2) {
      const y = 130 + 45 * i + 36 * Math.sin(x / 86 + i * 4) + 9 * Math.sin(x / 23 - i);
      c.lineTo(x, y + 5 * Math.sin(x * 2.78) + 2 * Math.sin(x));
    }
    c.lineTo(800, 440);
    c.fill();
    c.fillStyle = C.water;
    c.globalAlpha = 0.45;
    c.fillRect(i * 165, 120 + i * 39, 145, 2.5);
    c.globalAlpha = 1;
  }
}

function bank(c: CanvasRenderingContext2D, side: number) {
  c.fillStyle = leaf;
  c.fill(new Path2D("M0 215 Q75 201 153 224 L170 305 233 440 H0Z"));
  for (let i = 0; i < 28; i++) {
    const x = (i * 43 + side * 19) % 155;
    const y = 264 + i * 31 % 176;
    c.fillStyle = mix(C.ink, C.machine, 0.23 + i % 4 * 0.13);
    c.beginPath();
    c.roundRect(x - 25, y - 16, 55 + i % 4 * 5, 26 + i % 7, 10);
    c.fill();
    c.fillStyle = leaf;
    c.fillRect(x - 14, y - 16, 39, 4);
  }
  c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    c.lineWidth = 13 + i % 4;
    c.strokeStyle = i % 2 ? bark : wood;
    c.beginPath();
    c.moveTo(10 + i * 18, 233 + 12 * Math.sin(i));
    c.bezierCurveTo(84, 197, 64 + side * 16, 134, 55 + i * 8, 89);
    c.lineTo(i * 29, 35 + 10 * (i % 3));
    c.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = 97 + i * 13;
    c.strokeStyle = leaf;
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x, 43);
    c.quadraticCurveTo(x - 4, 73, x + 3, 86 + 58 * Math.sin(i * 23 + side));
    c.stroke();
  }
  // Asymmetric layers of leaves frame a clear span of river.
  for (let i = 0; i < 82; i++) {
    const x = (i * 71 + 17 * side) % 255 - 10;
    const y = (i * 29 + 39 * side) % 87 + 49 * Math.sin(x / 87 + side) ** 2 - 30;
    c.fillStyle = mix(C.ink, C.ok, 0.48 + (i % 5) / 9);
    circle(c, x, y, 23 + i % 14);
    c.fill();
    for (let j = 0; j < 4; j++) {
      c.fillStyle = mix(C.ok, C.energy, 0.15 + 0.24 * (j % 2));
      c.beginPath();
      c.ellipse(x + j * 8 - 15, y + Math.sin(i * j) * 6, 9, 3.5, Math.sin(j * i + 5), 0, Math.PI * 2);
      c.fill();
    }
  }
}
