// Heat exchange at steady state for an illustrative pair of ears.
// Hill & Veghte (1976), doi:10.1126/science.982027, describe heat influx in
// hot air. Wathen et al. (1971), doi:10.1016/S0006-3495(71)86276-8, measured
// convection from ears of different shapes. The conductances here are examples.
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { jackrabbit } from "./ear-heat-art";
import { dot } from "./illustration";
import { C, arrow, button, easeInOut, guide, label, markRestart, mix, readout, reducedMotion, row, slider, stage, stepText } from "./lib";

const bloodTemp = 39, low = 0.04, high = 0.32, minAir = 10;
const maxWatts = heat(minAir, high, 1).watts;
const sides = [-1, 1];

// A well-mixed ear. Flow is blood mass flow × specific heat, in W/K.
// At equilibrium, heat supplied by blood equals convection to air (positive out).
function heat(air: number, flow: number, area: number) {
  const conductance = 0.16 * area;
  const difference = (bloodTemp - air) * flow / (flow + conductance);
  return { temp: air + difference, watts: conductance * difference };
}

function direction(watts: number) {
  if (watts === 0) return tr("无净传热", "No net heat");
  return watts > 0 ? tr("向外散热", "Heat out") : tr("向内吸热", "Heat in");
}

const power = (watts: number) => Math.abs(watts).toFixed(2) + tr(" 瓦", " W");

export function mount(el: HTMLElement) {
  const notes = [
    tr("流进耳朵的血有 39°C，可两边血流都少，耳温更接近气温。",
      "Blood arrives at 39°C, but with so little flowing, both ears stay close to air temperature."),
    tr("只给右边多送些血，耳朵暖了，传给空气的热也多了。",
      "Send more blood through the ear on the right and it warms up, losing more heat to the air."),
    tr("气温升到 39°C，血还在流，可耳朵和空气一样热，金箭头消失了。",
      "At 39°C the air is as warm as both ears, so the gold arrows vanish even as blood keeps flowing."),
    tr("气温升到 44°C，右边的耳朵更凉，跟热空气的温差更大，吸热反而更快。",
      "At 44°C the cooler ear on the right takes in more heat because the gap between ear and air is wider."),
  ];
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.7, 484, draw, 1.01);
  const { ctx: c, canvas } = s;
  const rabbit = jackrabbit();
  const gold = mix(C.energy, C.ink, 0.32);
  const still = reducedMotion();
  const ctl = row(host);
  let step = 0;
  let target = { air: 28, area: 1, flow: low }, current = target, start = target;
  let elapsed = 0, left = 0, right = 0, pulse = 0;
  let touring = false;
  const play = stepPlayer(ctl, true, on => {
    touring = on;
    if (on && elapsed >= 4.8 && step < notes.length - 1) show(step + 1);
  });
  const back = button(ctl, tr("上一步", "Back"), () => select(step - 1));
  const next = button(ctl, "", () => select(step === notes.length ? 0 : step + 1), "btn-primary");
  const size = button(ctl, "", () => {
    change(target.air, target.area === 1 ? 0.5 : 1, high, true);
  });
  const adjust = row(host);
  next.dataset.action = "advance";
  size.dataset.action = "area";
  adjust.classList.add("experiment-controls");
  const sliderAir = slider(adjust, {
    label: tr("气温", "Air temperature"), min: minAir, max: 46, step: 1, value: 28,
    fmt: v => v + "°C",
    onInput(v) {
      change(v, target.area, high, false);
    },
  });
  sliderAir.input.parentElement!.style.flex = "1";
  sliderAir.input.style.cssText = "width:0;flex:1;min-height:40px";
  for (const b of ctl.querySelectorAll("button")) {
    b.style.minHeight = "40px";
    b.style.paddingInline = "9px";
  }
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function select(i: number) {
    // A manual step holds this comparison even while the blood keeps moving.
    touring = false;
    show(i);
  }

  function show(i: number) {
    step = i;
    const free = step === notes.length;
    back.disabled = !step;
    back.style.display = free ? "none" : "";
    adjust.style.display = free ? "" : "none";
    size.style.display = free ? "" : "none";
    markRestart(next, free);
    next.textContent = free ? tr("↺ 从头看", "↺ Start over")
      : step === notes.length - 1 ? tr("自己试", "Explore") : tr("下一步", "Next");
    if (!step) left = right = pulse = 0;
    if (free) sliderAir.set(28);
    else change([28, 28, 39, 44][i], 1, i ? high : low, i !== 0);
  }

  function change(air: number, area: number, flow: number, tween: boolean) {
    elapsed = 0;
    start = current;
    target = { air, area, flow };
    if (!tween || still || !play.isPlaying()) current = target;
    update();
  }

  function explore() {
    const { air } = target;
    if (air === bloodTemp) return tr("耳温和气温相等，试试再把气温调高一度。", "Ear and air temperatures match. Try one degree warmer.");
    if (target.area === 1 && air > bloodTemp) return tr("空气比耳朵热，金箭头掉头了。回到 28°C，试试把两耳面积减半。",
      "The air is hotter than the ears, so the arrows point inwards. Try halving the area at 28°C.");
    if (target.area === 1) return tr("拖动气温，让金箭头消失再掉头。回到 28°C，把两耳面积减半，哪边变化大？",
      "Make the arrows vanish, then reverse. Back at 28°C, halve the area of both ears. Which changes more?");
    const drop = (f: number) => power(heat(air, f, 1).watts - heat(air, f, 0.5).watts);
    const l = drop(low), r = drop(high);
    return air < bloodTemp
      ? tr(`面积减半，左边少散 ${l}，右边少散 ${r}。`, `With half the area, heat loss falls by ${l} on the left and ${r} on the right.`)
      : tr(`面积减半，左边少吸收 ${l}，右边少吸收 ${r}。`, `With half the area, heat gain falls by ${l} on the left and ${r} on the right.`);
  }

  function update() {
    const free = step === notes.length;
    const note = free ? explore() : stepText(step + 1, notes.length) + " · " + notes[step];
    if (out.textContent !== note) out.textContent = note;
    const action = target.area === 1 ? tr("面积减半", "Halve area") : tr("恢复面积", "Full area");
    if (size.textContent !== action) size.textContent = action;
    const describe = (f: number) => {
      const z = heat(target.air, f, target.area);
      return flowLabel(f) + " · " + temperature(z.temp) + " · " + direction(z.watts) + " " + power(z.watts);
    };
    canvas.setAttribute("aria-label", tr(
      `野兔双耳，流入的血温为 39°C，气温 ${target.air}°C。左边${describe(low)}。右边${describe(target.flow)}。`,
      `Jackrabbit ears. Incoming blood 39°C, air ${target.air}°C. Left: ${describe(low)}. Right: ${describe(target.flow)}.`,
    ));
    // While playing, the animation loop already paints the next frame.
    if (!play.isPlaying()) draw();
  }

  function flowLabel(f: number) {
    return f === low ? tr("血流少", "Low flow") : tr("血流多", "High flow");
  }

  function temperature(temp: number) {
    return tr("耳温 ", "Ear ") + temp.toFixed(1) + "°C";
  }

  function draw() {
    const { air, area, flow } = current;
    const k = Math.min(s.w, s.h) / 350;
    const scale = Math.sqrt(area);
    const extra = Math.min(3, Math.round((k - 1) * 8));
    const text = (msg: string, x: number, y: number, size = 14, weight: 400 | 600 = 600) =>
      label(c, msg, x, y, { align: "center", size: Math.max(11, size + extra) / k, weight, halo: false });
    c.fillStyle = C.paper;
    c.fillRect(0, 0, s.w, s.h);
    c.save();
    c.translate(s.w / 2, (s.h - 350 * k) / 2);
    c.scale(k, k);
    text(tr("气温", "Air"), 0, 17, 13, 400);
    text(air + "°C", 0, 39, 17);
    text(tr("流入的血", "Blood in"), 0, 111, 12, 400);
    text(bloodTemp + "°C", 0, 131, 15);
    dot(c, 0, 93, 2.5, rabbit.blood);
    for (const side of sides) {
      const f = side === -1 ? low : flow;
      const { temp, watts } = heat(air, f, area);
      text(flowLabel(f), side * 103, 17, 13, 400);
      text(temperature(temp), side * 103, 39, 15);
      text(direction(watts), side * 117, 222, 13, 400);
      text(power(watts), side * 117, 244, 17);
      c.save();
      c.scale(side, 1);
      c.translate(30, 246);
      c.rotate(0.335);
      c.scale(scale, scale);
      rabbit.pinna(c, temp, side === -1 ? left : right, (f - low) / (high - low));
      c.restore();

      const x = 30 + 66 * scale, y = 246 - 185 * scale;
      c.beginPath();
      c.moveTo(side * 103, 52);
      c.lineTo(side * x, y - 3);
      c.lineWidth = 0.85;
      c.strokeStyle = C.muted;
      c.stroke();
      dot(c, side * x, y - 3, 1.65, C.inkSoft);
      const amount = Math.abs(watts);
      const bar = side * 117 - 43;
      c.fillStyle = C.line;
      c.fillRect(bar, 259, 86, 3);
      c.fillStyle = gold;
      c.fillRect(bar, 259, 86 * amount / maxWatts, 3);
      if (!watts) continue;
      const length = 13 + 22 * Math.min(1, amount / 1.3);
      const width = 1.4 + Math.min(2.4, 1.9 * amount);
      for (let i = 0; i < 3; i++) {
        const h = 138 - 30 * i;
        const ay = 246 - h * scale;
        const near = 30 + (h * 0.35 + 35) * scale + 7;
        const from = side * (watts > 0 ? near : near + length);
        const to = side * (watts > 0 ? near + length : near);
        arrow(c, from, ay, to, ay, gold, width);
        dot(c, from + (to - from) * ((pulse + i / 3) % 1), ay, width, C.energy);
      }
    }
    c.drawImage(rabbit.face, -111, 209, 222, 140);
    c.restore();
  }

  show(0);
  guide(el, (_, tick, previous) => {
    const scene = Math.min(notes.length, Math.floor(tick / 360));
    if (previous < 0 || scene !== step) {
      play.set(false);
      show(scene);
    }
    const ramp = (at: number, duration = 36) => easeInOut((tick - at) / duration);
    const air = Math.round(28 + 11 * ramp(720) + 5 * ramp(1080) - 16 * ramp(1440)
      + 11 * ramp(1650, 90) + ramp(1770, 30) - 12 * ramp(1830, 60));
    const area = 1 - .5 * ramp(1920) + .5 * ramp(2340);
    if (scene === notes.length && target.air !== air) sliderAir.set(air);
    current = target = { air, area, flow: low + (high - low) * ramp(360) };
    elapsed = (tick - scene * 360) / 60;
    left = tick * 17 / 60 % 55;
    right = (tick + Math.max(0, tick - 360) * 3) * 17 / 60 % 55;
    pulse = tick * .84 / 60 % 1;
    update();
  });
  play.animate(host, dt => {
    if (!play.isPlaying()) return;
    elapsed += dt;
    if (touring && step < notes.length - 1 && elapsed >= 4.8) show(step + 1);
    if (current !== target) {
      const u = easeInOut(elapsed / 0.6);
      current = u === 1 ? target : {
        air: Math.round(start.air + (target.air - start.air) * u),
        area: start.area + (target.area - start.area) * u,
        flow: start.flow + (target.flow - start.flow) * u,
      };
    }
    // At high flow, twice as many marks move four times as fast.
    const density = 1 + (current.flow - low) / (high - low);
    left = (left + dt * 17) % 55;
    right = (right + dt * 17 * current.flow / low / density) % 55;
    pulse = (pulse + dt * 0.84) % 1;
    draw();
  });
}
