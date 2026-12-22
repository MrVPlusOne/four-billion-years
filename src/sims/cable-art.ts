import { C, circle, label, mix, row, stage, readout } from "./lib";
import { dot, type Pen } from "./illustration";
import { DT, WIDTH, type Trial } from "./cable-model";
import { tr } from "../i18n";

export const K = mix(C.membrane, C.proton, 0.48);
export const RIM = mix(C.energy, C.ink, 0.44);
const heat = Array.from({ length: 130 }, (_, j) =>
  j < 12 ? mix(C.water, C.membrane, (12 - j) / 45) : mix(C.water, C.proton, Math.min(1, (j - 12) / 101)));
const index = (v: number) => Math.max(0, Math.min(129, Math.round(v + 77)));
const rgb = heat.map(c => c.match(/\d+/g)!.map(Number));

export function tint(v: number) {
  return heat[index(v)];
}

/** Each column tracks the voltage at one position over time. */
export function history(trial: Trial) {
  const tile = document.createElement("canvas");
  tile.width = WIDTH;
  tile.height = trial.end + 1;
  const c = tile.getContext("2d")!;
  const img = c.createImageData(WIDTH, tile.height);
  for (let i = 0; i < trial.voltage.length; i++) {
    const colour = rgb[index(trial.voltage[i])];
    const k = 4 * i;
    img.data[k] = colour[0];
    img.data[k + 1] = colour[1];
    img.data[k + 2] = colour[2];
    img.data[k + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return (ctx: Pen, tick: number, x: number, y: number, w: number, h: number) => {
    const Y = (t: number) => y + h * t / trial.end;
    ctx.fillStyle = C.water;
    ctx.fillRect(x, y, w, h);
    if (tick) ctx.drawImage(tile, 0.5, 0, WIDTH - 1, tick + 1, x, y, w, Y(tick) - y);
    for (let i = 0; i <= 6; i++) {
      const px = x + w * i / 6;
      ctx.fillStyle = C.line;
      ctx.fillRect(px, y, 0.8, h);
      for (const t of trial.sites[i].crossings) {
        if (t > tick) break;
        dot(ctx, px, Y(t), 3, C.ink);
        ctx.strokeStyle = C.paper;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    const duration = trial.end * DT;
    const size = ctx.canvas.closest(".classroom") && duration <= 12 ? 14 : 11;
    for (const value of [0, Math.round(duration / 2), duration]) {
      const text = String(+value.toFixed(1));
      label(ctx, text, x - 6, y + h * value / duration, { size, align: "right", halo: false });
    }
    if (tick < trial.end) {
      ctx.fillStyle = C.inkSoft;
      ctx.fillRect(x, Y(tick), w, 1);
    }
  };
}

// The inner bar marks sodium-channel inactivation. Opening width represents a population of channels.
export function channel(ctx: Pen, x: number, y: number, open: number, edge: string, lock = 0) {
  const g = 0.5 + open * 3.3;
  ctx.fillStyle = C.paper;
  ctx.fillRect(x - g - 4, y - 8, 2 * g + 8, 16);
  for (const side of [-1, 1]) {
    const lx = side < 0 ? x - g - 4 : x + g;
    ctx.beginPath();
    ctx.roundRect(lx, y - 10, 4, 20, 1.9);
    ctx.fillStyle = C.machine;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = C.water;
    ctx.fillRect(lx + 1.5, y - 7, 0.8, 8);
  }
  if (lock <= 0) return;
  const span = g + 2.9;
  const xL = x - span;
  const xR = xL + 2 * span * lock;
  const ly = y + 11.2;
  ctx.save();
  ctx.globalAlpha = Math.min(1, lock * 3);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2.3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(xL, ly);
  ctx.lineTo(xR, ly);
  ctx.stroke();
  dot(ctx, xL, ly, 1.6, C.ink);
  if (lock > 0.85) dot(ctx, x + span, ly, 1.6, C.ink);
  ctx.restore();
}

export function ion(ctx: Pen, x: number, y: number, sodium: boolean) {
  if (!sodium) {
    ctx.fillStyle = K;
    ctx.fillRect(x - 2.8, y - 2.8, 5.6, 5.6);
    return;
  }
  circle(ctx, x, y, 3);
  ctx.fillStyle = C.energy;
  ctx.fill();
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 0.9;
  ctx.stroke();
}

/** Opening widths represent populations of channels, the marks show flow direction.
 * Magnify the small open fractions, leaving the actual conductances to the solver. */
export function gates(ctx: Pen, trial: Trial, t: number, i: number, x: number, y: number, offset: number) {
  const s = trial.sites[i];
  const na = Math.min(1, s.m[t] ** 3 * s.h[t] * 6);
  const k = Math.min(1, s.n[t] ** 4 * 3);
  const lock = Math.max(0, Math.min(1, (0.34 - s.h[t]) * 5));
  channel(ctx, x - offset, y, na, RIM, lock);
  channel(ctx, x + offset, y, k, K);
  const phase = (t % 23) / 23;
  if (na > 0.25 && lock < 0.6) ion(ctx, x - offset, y - 20 + phase * 40, true);
  if (k > 0.25) ion(ctx, x + offset, y + 20 - phase * 40, false);
}

/** Keep real keyboard buttons over the corresponding locations on the drawing.
 * The text precedes the canvas even in browsers without CSS :has(). */
export function instrument(el: HTMLElement, height: number, redraw: () => void) {
  const host = document.createElement("div");
  el.prepend(host);
  const out = readout(host);
  out.style.margin = "0 0 8px";
  out.setAttribute("aria-live", "polite");
  const panel = row(host, "experiment-plate");
  panel.style.position = "relative";
  // The membrane and labels occupy fixed rows. Keep room for the plots even
  // at the smallest stage width, inside a phone-sized bet.
  const s = stage(panel, height / 240, height, redraw);
  const ctl = row(host);
  ctl.style.gap = "6px";
  function targets(count: number, press: (i: number) => void) {
    const buttons = Array.from({ length: count }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.style.cssText = "position:absolute;background:transparent;border:0;border-radius:6px;cursor:pointer;padding:0;touch-action:manipulation";
      b.onclick = () => press(i);
      panel.appendChild(b);
      return b;
    });
    function place(y: number, start: number, pitch: number, visible: boolean, h = 40) {
      buttons.forEach((b, i) => {
        b.hidden = !visible;
        const left = start + pitch * i - pitch / 2;
        b.style.left = left + "px";
        b.style.width = Math.min(pitch, s.w - left) + "px";
        b.style.top = y - h / 2 + "px";
        b.style.height = h + "px";
      });
    }
    return { buttons, place };
  }
  return { host, out, s, ctl, targets };
}

export function compact(host: HTMLElement) {
  for (const b of host.querySelectorAll<HTMLElement>(".controls button")) {
    b.style.minHeight = "40px";
    b.style.padding = "6px";
    b.style.minWidth = "40px";
  }
}

export function clock(t: number) {
  return tr(`${(t * DT).toFixed(2)} 毫秒`, `${(t * DT).toFixed(2)} ms`);
}
