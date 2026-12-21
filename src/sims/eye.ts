import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { C, guide, button, easeInOut, label, markRestart, readout, reducedMotion, row, slider, stage } from "./lib";
import { line } from "./illustration";
import { beam, cup, shoal } from "./eye-art";
import { H, W, optics, sensor } from "./eye-model";

function makeImage(scene: HTMLCanvasElement) {
  const image = document.createElement("canvas");
  image.width = W;
  image.height = H;
  const c = image.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.drawImage(scene, 0, 0, W, H);
  const pixels = c.getImageData(0, 0, W, H);
  const expose = sensor(pixels.data);
  // A single, fixed tone curve keeps the dim pinhole exposure legible.
  const tones = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const t = Math.min(1, Math.log1p(i / 2) / Math.log(61));
    for (let k = 0; k < 3; k++) {
      const j = 1 + 2 * k;
      const dark = parseInt(C.ink.slice(j, j + 2), 16), pale = parseInt(C.water.slice(j, j + 2), 16);
      tones[i * 4 + k] = dark + (pale - dark) * t;
    }
    tones[i * 4 + 3] = 255;
  }
  const colours = new Uint32Array(tones.buffer), data = new Uint32Array(pixels.data.buffer);
  return (view: ReturnType<typeof optics>, exposure: number) => {
    const counts = expose(view, exposure);
    for (let i = 0; i < counts.length; i++) data[i] = colours[counts[i]];
    c.putImageData(pixels, 0, 0);
    return image;
  };
}

export function mount(el: HTMLElement) {
  const steps = [
    tr("杯口开得大，单是上面那条鱼眼里的一个亮点，就在感光层上铺了一大片。", "With the cup wide open, even the glint from the upper fish’s eye spreads across much of the retina."),
    tr("杯口一收小，两个暗影分开了，可进来的光少，倒像又暗又粗糙。", "A pinhole separates the shadows, but so little light gets in that the image looks dark and grainy."),
    tr("把杯口开回原来的大小，亮是亮了，两条鱼又糊在了一起。", "Open it wide again and the image brightens, but the fish blur together."),
    tr("杯口不变，添一枚晶状体把这束光聚在感光层上，连鱼尾都看清了。", "With the opening still wide, a lens focuses the glint on the retina and even the tails come into view."),
  ];
  const actions = [tr("收成小孔", "Narrow the opening"), tr("重新开大", "Open wide"), tr("加晶状体", "Add a lens"), tr("↺ 从头看", "↺ Start over")];
  const scene = shoal(), section = cup(), image = makeImage(scene);
  const host = document.createElement("div");
  el.prepend(host);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const s = stage(host, 0.87, 558, draw, 1.03);
  const ctl = row(host);
  let step = 0, diameter = 1, power = 0, exposure = 1;
  let move: { from: number; to: number; elapsed: number; paused: boolean } | null = null;
  let dirty = false;
  const play = stepPlayer(ctl, false, running => {
    if (move) move.paused = !running;
    else if (running) advance();
  });
  const next = button(ctl, actions[0], () => {
    play.set(false);
    if (step === 3) restart();
    else advance();
  }, "btn-primary");
  const again = button(ctl, tr("再看一眼", "Look again"), () => {
    exposure++;
    out.textContent = tr("鱼没动，感光层上每一小块收到的光却时多时少，颗粒就换了位置。", "The fish stay still, but each patch of retina catches a little more or less light each time, so the grain shifts.");
    dirty = true;
  });
  const adjust = row(host);
  const opening = slider(adjust, {
    label: tr("杯口直径", "Diameter"), min: 10, max: 100, step: 5, value: 100, fmt: v => v + "%",
    onInput: v => { diameter = v / 100; tune(true); },
  });
  const focus = slider(adjust, {
    label: tr("晶状体聚光", "Lens power"), min: 0, max: 180, step: 5, value: 100, fmt: v => v + "%",
    onInput: v => { power = v / 100; tune(false); },
  });
  // Leave a full row of track under each label/value pair, even inside a bet.
  for (const wrap of adjust.querySelectorAll<HTMLElement>(".slider")) {
    wrap.style.cssText = "display:grid;grid-template-columns:1fr auto;flex:1;min-width:0;gap:0";
    wrap.querySelector<HTMLElement>(".slider-value")!.style.cssText = "min-width:0;text-align:right";
    wrap.querySelector("input")!.style.cssText = "grid-area:2 / 1 / 3 / 3;width:100%;min-width:0;height:40px;margin:0";
  }
  for (const b of ctl.querySelectorAll("button")) b.style.minHeight = "40px";

  function controls(free: boolean) {
    play.set(false);
    ctl.querySelector<HTMLElement>(".btn-play")!.style.display = free ? "none" : "";
    again.style.display = free ? "" : "none";
    adjust.style.display = free ? "" : "none";
  }

  function narrate() {
    out.textContent = `${step + 1}/4　${steps[step]}`;
    next.textContent = actions[step];
    markRestart(next, step === 3);
  }

  function restart() {
    move = null;
    step = 0;
    exposure = 1;
    opening.set(100);
    focus.set(100);
    power = 0;
    controls(false);
    narrate();
    draw();
  }

  function advance() {
    // A quick second press still starts from the previous stop.
    if (move) diameter = move.to;
    step++;
    narrate();
    move = { from: step === 3 ? power : diameter, to: step === 1 ? 0.25 : 1, elapsed: 0, paused: false };
    if (reducedMotion()) transition(1);
  }

  function transition(dt: number) {
    if (!move || move.paused) return;
    move.elapsed += dt;
    const t = easeInOut(move.elapsed / 0.75);
    const value = move.from + (move.to - move.from) * t;
    if (step === 3) power = value;
    else diameter = value;
    if (t === 1) {
      move = null;
      if (step === 3) controls(true);
    }
    draw();
  }

  function tune(changedOpening: boolean) {
    if (step !== 3) return;
    dirty = true;
    let text: string;
    if (changedOpening && diameter === 0.5) {
      text = tr("杯口直径减半，圆孔的面积只剩四分之一，进光量也只剩四分之一。", "Halving the diameter cuts the opening’s area to a quarter, so a quarter of the light gets in.");
    } else if (changedOpening) {
      text = tr("进光量取决于圆孔的面积，试试把杯口直径调到原来的一半。", "The amount of light depends on the area of the opening. Try half the full diameter.");
    } else if (power > 1) {
      text = tr("聚光太强，光线还没到感光层就交叉了，落下时又散开了。", "The rays cross before they reach the retina and spread out again on the far side.");
    } else if (power === 1) {
      text = tr("光正好聚在感光层上，试试把聚光调得再强一点。", "The rays meet right on the retina. Try a stronger lens.");
    } else {
      text = tr("光到了感光层还没聚到一起，试试把聚光调强些。", "The rays are still apart when they reach the retina. Try increasing the lens power.");
    }
    if (text !== out.textContent) out.textContent = text;
  }

  function draw() {
    dirty = false;
    const { ctx: c, w, h } = s;
    const view = optics(diameter, power);
    const pw = (w - 34) / 2, ph = pw * H / W;
    const font = w < 520 ? 13 : 16;
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineCap = c.lineJoin = "round";
    for (const side of [0, 1]) {
      const x = 10 + side * (pw + 14);
      const title = side ? tr("感光层上的倒像", "On the retina") : tr("水里的鱼", "In the water");
      label(c, title, x, 16, { size: font, weight: 600, halo: false });
      const frame = new Path2D();
      frame.roundRect(x, 31, pw, ph, 6);
      c.save();
      c.clip(frame);
      c.imageSmoothingEnabled = !side;
      c.drawImage(side ? image(view, exposure) : scene, x, 31, pw, ph);
      c.restore();
      line(c, frame, C.inkSoft, 1.1);
    }
    const top = 34 + ph, available = h - top - 42;
    const scale = Math.min(w / 320, available / 164);
    c.save();
    c.translate((w - 320 * scale) / 2, top + (available - 164 * scale) / 2);
    c.scale(scale, scale);
    c.drawImage(section, 0, 0, 320, 164);
    beam(c, power, view, Math.max(12, 12 / scale));
    c.restore();

    const width = tr("杯口直径", "Diameter"), light = tr("进光量", "Light in");
    const pct = (value: number) => +(100 * value).toFixed(2) + "%";
    for (const side of [0, 1]) {
      const x = 10 + side * (pw + 14);
      const value = side ? view.light : diameter;
      label(c, side ? light : width, x, h - 28, { size: font, halo: false });
      label(c, pct(value), x + pw, h - 28, { size: font + 1, weight: 600, align: "right", halo: false });
      c.fillStyle = C.line;
      c.fillRect(x, h - 13, pw, 4);
      c.fillStyle = side ? C.energy : C.inkSoft;
      c.fillRect(x, h - 13, pw * value, 4);
    }
    if (!move) s.canvas.setAttribute("aria-label", tr(
      `左边是两条鱼，右边是感光层上的倒像。下方的金色光束来自上面那条鱼的眼睛。杯口直径 ${pct(diameter)}，进光量 ${pct(view.light)}，聚光 ${pct(power)}。`,
      `Two fish at left, their inverted image at right. The gold rays come from the upper fish’s eye. Diameter ${pct(diameter)}, light in ${pct(view.light)}, lens power ${pct(power)}.`,
    ));
  }

  controls(false);
  narrate();
  draw();
  guide(el, (to, percent) => {
    move = null;
    exposure = 1;
    step = 3;
    controls(true);
    opening.set(to === 3 ? 100 : percent);
    focus.set(to === 3 ? percent : 0);
    next.textContent = actions[3];
    markRestart(next, true);
    draw();
  });
  play.animate(el, dt => {
    if (move) transition(dt);
    else if (play.isPlaying() && play.read(dt)) advance();
    else if (dirty) draw();
  }, () => !!move && !move.paused);
}
