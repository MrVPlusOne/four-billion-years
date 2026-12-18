// A real craft gives way to the episode's thought experiment at the flood.
import { C, animate, easeInOut, label, mix, playButton, readout, row, slider, stage, wash } from "./lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { tr } from "../i18n";

const wood = mix(C.selfish, C.ink, 0.72);
const bark = mix(C.energy, C.inkSoft, 0.54);
const leaf = mix(C.ok, C.ink, 0.44);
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
  let layers: ReturnType<typeof scenery>;
  const limbs = new Path2D("M-8 0L-5-9L0-18L5-10L8 0 M3-29L13-23L22-33");
  const jacket = new Path2D("M-7-16L-5-30Q0-36 5-31L6-17Q0-14-7-16Z");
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
    c.lineJoin = c.lineCap = "round";
    const deck = (u: number) => 229 + (53 - rise * 126) * 4 * u * (1 - u);
    if (!layers || layers.valley.width !== 2 * (w - 20)) layers = scenery(w - 20, h - 51);
    const { valley, river } = layers;
    c.drawImage(valley, 0, 0, 800, 440);
    drawRoots(c, deck, growth, thick);
    // Water laps over the span, but the banks always stand in front of it.
    const water = 328 - 75 * flood;
    c.save();
    c.beginPath();
    c.rect(0, water, 800, 440 - water);
    c.clip();
    c.globalAlpha = 1 - 0.27 * flood;
    c.drawImage(river, 0, 0, 800, 440);
    c.restore();
    // A broken reflection of the low sun stretches as the river rises.
    c.fillStyle = C.paper;
    for (let k = 0; k < 22; k++) {
      const x = 456 + Math.sin(k * 71 + time / 7) * (11 + k);
      c.globalAlpha = 0.47 - k * 0.016;
      c.fillRect(x - 12 - k * 0.8, water + 2 + k * 5, 24 + k * 1.6, 2.7);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 60; i++) {
      const y = water + 2 + (i * 0.618 % 1) * (438 - water);
      const x = 258 + ((i * 157 + time * 2.8) % 280);
      c.fillStyle = i % 3 ? C.water : shade;
      c.globalAlpha = 0.45 + 0.27 * Math.sin(time * 0.33 + i);
      const length = 7 + i * 37 % 38;
      c.fillRect(x - length / 2, y, length, i % 2 ? 1.2 : 2.2);
    }
    c.globalAlpha = 1;
    if (time < 60) {
      c.globalAlpha = 1 - easeInOut((time - 48) / 12);
      const u = 0.035 + growth * 0.055 + 0.33 * thick;
      const x = 96 + u * 608;
      const y = deck(u) - 9;
      c.save();
      c.translate(x, y);
      line(c, limbs, C.ink, 4.4);
      fill(c, jacket, C.selfish);
      line(c, jacket, C.ink, 1.4);
      dot(c, 2, -39, 5.6, C.ink);
      c.restore();
      c.globalAlpha = 1;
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
    if (!play.isPlaying()) return;
    time = Math.min(100, time + dt * 8);
    if (sliderValue !== Math.round(time)) {
      sliderValue = Math.round(time);
      scrub.input.value = String(sliderValue);
    }
    draw();
    if (time === 100) play.set(false);
  });
}

// Clip the three paintings once, at display size. Reapplying a rounded
// clip to every moving fibre is particularly expensive on phones.
function scenery(w: number, h: number) {
  const scene = (paint: (c: Pen) => void) => plate(w, h, c => {
    c.scale(w / 800, h / 440);
    c.beginPath();
    c.roundRect(0, 0, 800, 440, 12);
    c.clip();
    paint(c);
  });
  const trees = scene(c => {
    bank(c, 1);
    c.translate(800, 0);
    c.scale(-1, 1);
    c.transform(1, 0, 0.14, 1, -29, 0);
    bank(c, -1);
  });
  // The first tips lie over the banks. Knock the banks out of the
  // river print so the flood can cover only the part between them.
  const valley = scene(c => {
    landscape(c);
    c.drawImage(trees, 0, 0, 800, 440);
  });
  const river = scene(c => {
    paintRiver(c);
    c.globalCompositeOperation = "destination-out";
    c.drawImage(trees, 0, 0, 800, 440);
  });
  return { valley, river };
}

const roots = [bark, mix(wood, bark, 0.32), mix(bark, C.paper, 0.21)];
const fibreInk = wash(C.paper, 0.5);

function drawRoots(c: Pen, deck: (u: number) => number, growth: number, thick: number) {
  const fibreY = (u: number, j: number) => deck(u) - (j < 2 ? 47 : 0)
    + 6 * Math.sin(u * 21 + j * 2) + (j % 4 - 1.5) * 5;
  // Each fibre has its own growing tip. Its attachment to the bank stays put.
  for (let j = 0; j < 12; j++) {
    const span = Math.min(1, 0.045 + growth * (0.58 + j % 4 * 0.063) + thick * 0.42);
    const rail = j < 2;
    const width = (rail ? 2.5 : 1.8 + j % 3) + thick * (rail ? 3 : 5);
    // One smooth stroke per root. Interpolate through the midpoint of
    // each short section, including the tip while the fibre is growing.
    const count = Math.ceil(14 * span);
    const du = (j % 2 ? span : -span) / count;
    let u = j % 2 ? 0 : 1;
    let y = fibreY(u, j);
    c.beginPath();
    c.moveTo(96 + 608 * u, y);
    for (let i = 0; i < count; i++) {
      const mid = u + du / 2;
      u += du;
      const next = fibreY(u, j);
      c.quadraticCurveTo(96 + 608 * mid, 2 * fibreY(mid, j) - (y + next) / 2, 96 + 608 * u, next);
      y = next;
    }
    if (rail || j >= 8) {
      c.lineWidth = width + 2.2;
      c.strokeStyle = wood;
      c.stroke();
    }
    c.lineWidth = width;
    c.strokeStyle = roots[j % 3];
    c.stroke();
    if (j % 3 === 0 && thick > 0) {
      c.lineWidth = thick * 1.25;
      c.strokeStyle = fibreInk;
      c.stroke();
    }
  }
  if (thick > 0) {
    c.strokeStyle = wood;
    c.lineWidth = 3 * thick;
    c.beginPath();
    for (let i = 1; i < 20; i++) {
      const u = i / 20 + 0.012 * Math.sin(i * 11);
      const x = 96 + 608 * u;
      c.moveTo(x, fibreY(u, i % 2));
      c.quadraticCurveTo(x + 18 * Math.sin(7 * i), deck(u) - 24, x, fibreY(u, 3));
    }
    c.stroke();
  }
}

// Broad scumbled ridges. The river and the growing span pass in front of
// the same still valley, even when the reader drags time backwards.
function landscape(c: Pen) {
  const sky = new Path2D();
  sky.rect(0, 0, 800, 440);
  fill(c, sky, C.paper);
  bloom(c, 255, 4, 331, 94, C.membrane, 0.14, 271);
  bloom(c, 490, 87, 172, 76, C.energy, 0.14, 28);
  dot(c, 456, 77, 32, wash(C.paper, 0.92));
  const rng = brushRandom(927);
  const ridges = [
    [117, 137, 150, 119, 141, 132, 97, 129, 169, 147, 144],
    [156, 128, 116, 164, 160, 200, 178, 154, 172, 151, 109],
    [205, 153, 185, 212, 244, 233, 213, 191, 160, 185, 174],
    [218, 214, 217, 264, 279, 295, 278, 252, 235, 227, 229],
  ];
  for (const [i, ridge] of ridges.entries()) {
    const hill = new Path2D();
    hill.moveTo(0, 440);
    let jitter = 0;
    for (let x = 0; x < 800; x += 2) {
      const k = Math.floor(x / 80), t = (x % 80) / 80;
      jitter = 0.79 * jitter + (rng() - 0.5) * (2 + i * 2);
      const y = ridge[k] * (1 - t) + ridge[k + 1] * t;
      hill.lineTo(x, y + jitter + 3 * Math.sin(x / 11 + i * 4));
    }
    hill.lineTo(800, 440);
    const colour = mix(shade, leaf, 0.2 + i * 0.23);
    fill(c, hill, mix(C.water, colour, 0.14 + i * 0.095));
    c.save();
    c.clip(hill);
    for (let k = 0; k < 6; k++) {
      const x = 120 + 102 * k;
      bloom(c, x, ridge[k + 2] + 4, 99, 62 + 16 * rng(), colour, 0.12 + i * 0.04, 11 + k + 23 * i);
    }
    bloom(c, 394, 176 + 52 * i, 253, 43, C.paper, 0.68, 54 + 12 * i);
    c.restore();
  }
  grain(c, sky, 0.34);
}

function paintRiver(c: Pen) {
  const water = new Path2D();
  water.rect(0, 250, 800, 190);
  fill(c, water, mix(C.water, C.membrane, 0.33));
  bloom(c, 232, 399, 150, 110, shade, 0.57, 51);
  bloom(c, 569, 378, 134, 135, leaf, 0.31, 77);
  bloom(c, 422, 272, 274, 52, C.paper, 0.6, 94);
  bloom(c, 453, 339, 76, 126, C.paper, 0.48, 17);
  const rng = brushRandom(17);
  for (let i = 0; i < 61; i++) {
    bloom(c, 156 + 480 * rng(), 255 + rng() * 181, 8 + rng() * 62, 1.5 + rng() * 5,
      i % 3 ? C.water : shade, 0.24, 109 + i);
  }
  grain(c, water, 0.38);
}

function bank(c: Pen, side: number) {
  const rng = brushRandom(side > 0 ? 943 : 573);
  const slope = new Path2D(side > 0
    ? "M0 221Q80 194 152 225L166 267L144 278L179 298L187 365L215 389L241 440H0Z"
    : "M-40 216Q95 194 154 231L152 256L177 279L171 312L208 350L193 395L227 440H-40Z");
  fill(c, slope, mix(leaf, C.machine, 0.45));
  c.save();
  c.clip(slope);
  // Ink fractures and ragged patches of moss pick out the river banks.
  for (let i = 0; i < 37; i++) {
    const x = rng() * 235, y = 232 + rng() * 234;
    const rock = new Path2D();
    rock.moveTo(x - 48, y + 16);
    rock.lineTo(x - 40, y + 7);
    rock.lineTo(x - 36 + 23 * rng(), y - 21);
    rock.lineTo(x + 10, y - 16);
    rock.lineTo(x + 29, y - 22 + rng() * 17);
    rock.lineTo(x + 38, y + rng() * 13);
    rock.lineTo(x + 45, y + 19);
    rock.lineTo(x - 11, y + 28);
    rock.closePath();
    fill(c, rock, mix(C.inkSoft, C.paper, 0.08 + 0.32 * rng()));
    line(c, rock, wash(C.ink, 0.5), 1.2);
    const fissures = new Path2D();
    for (let j = 0; j < 7; j++) {
      fissures.moveTo(x - 6 + j * 4, y + 28);
      fissures.lineTo(x + j * 4, y + rng() * 14);
    }
    hatch(c, rock, fissures, C.ink);
    bloom(c, x - 7, y - 14, 42, 13, i % 3 ? leaf : C.ok, 0.71, 95 + i);
  }
  grain(c, slope, 0.64);
  c.restore();
  line(c, slope, C.inkSoft, 1.5);

  // A fig trunk splits into long buttresses. The cuts follow the bend
  // all the way from the fork to the exposed roots at the water's edge.
  const trunk = new Path2D("M-6 242Q63 208 55 140C52 80 17 86-9 46L3 24Q38 69 66 78Q63 63 45 4L75 0Q74 71 85 74C106 53 171 58 220 8L232 23C183 79 90 66 93 137Q92 209 167 237Q115 236 89 211L111 255Q65 231 70 204Q47 237-6 242Z");
  fill(c, trunk, mix(bark, C.paper, 0.32));
  c.save();
  c.clip(trunk);
  bloom(c, 44, 133, 36, 107, wood, 0.73, 95);
  bloom(c, 116, 32, 90, 83, leaf, 0.39, 12);
  grain(c, trunk, 0.84);
  c.restore();
  const cuts = new Path2D();
  for (let j = 0; j < 15; j++) {
    const x = 47 + 3.3 * j;
    cuts.moveTo(j * 14 - 31, 252 + rng() * 16);
    cuts.bezierCurveTo(x - 7, 212 + rng() * 42, x + 8, 149, x - 1, 113);
    cuts.quadraticCurveTo(x - 9, 83 + rng() * 22, j * 15 - 37, 33);
  }
  hatch(c, trunk, cuts, wood);
  line(c, trunk, wood, 2.2);
  const foliage = mix(C.ok, C.energy, 0.21);
  // Aerial roots trail from the boughs. Keep them well above the span.
  for (let i = 0; i < 16; i++) {
    const x = 106 + rng() * 154, y = 84 + rng() * 61;
    line(c, `M${x} 44q-5 36 2 ${y - 44}`, leaf, 1 + rng());
  }
  for (let i = 0; i < 43; i++) {
    const x = rng() * 259;
    const y = rng() * 106 - 28 + 15 * Math.sin(x / 55 + side);
    bloom(c, x, y, 34 + rng() * 38, 19 + rng() * 20, i % 4 ? leaf : foliage, 0.69, 63 + i);
  }
  // Individual leaf sprays only at the margins of the wash.
  for (let i = 0; i < 54; i++) {
    const low = i < 16;
    const x = rng() * (low ? 168 : 284);
    const y = low ? 219 + Math.sin(x / 42) * 12 + rng() * 21 : 20 + rng() * 78;
    c.save();
    c.translate(x, y);
    c.rotate((low ? -1 : 1) * (0.3 + rng() * 2.3));
    const scale = 0.55 + rng() * 0.78;
    c.scale(scale, scale);
    const ink = i % 3 ? leaf : mix(foliage, C.paper, 0.22);
    line(c, "M0 0Q14-3 33 5", ink, 1.3);
    for (let j = 0; j < 6; j++) {
      const sign = j % 2 ? 1 : -1;
      const dx = 4 + 4.4 * j, dy = j * j * 0.09;
      const leafBlade = new Path2D();
      leafBlade.moveTo(dx, dy);
      leafBlade.quadraticCurveTo(dx + 9, dy, dx + 13, dy + sign * 11);
      leafBlade.quadraticCurveTo(dx + 2, dy + sign * 9, dx, dy);
      fill(c, leafBlade, ink);
    }
    c.restore();
  }
}
