// The same section through a crista, first in the locator and then at work.
import { C, mix } from "./lib";
import { proteinSurface, sphere } from "./protein-surface";

type Pen = CanvasRenderingContext2D;

/** Curved cut face of the bilayer. Each head has two tails facing the core. */
export function bilayer() {
  const canvas = document.createElement("canvas");
  canvas.width = 948; canvas.height = 162;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(3, 3);
  const head = sphere(C.membrane);
  const water = mix(C.membrane, C.water, 0.67);
  ctx.lineCap = "round";
  for (let row = 2; row >= 0; row--) {
    ctx.globalAlpha = 1 - row * 0.31;
    for (let i = 0; i < 37; i++) {
      const x = 5 + i * 8.45 + (row % 2) * 3;
      const mid = 31 + 3 * Math.cos(i * 0.33) - row * 3.3;
      for (const side of [-1, 1]) {
        const y = mid + side * 13;
        for (const d of [-2, 2]) {
          const bend = Math.sin(i * 5 + d) * 1.8;
          ctx.beginPath(); ctx.moveTo(x + d, y);
          ctx.lineTo(x + d + bend, mid + side * 6); ctx.lineTo(x + d - bend * 0.45, mid + side * 1.5);
          ctx.lineWidth = 2.9; ctx.strokeStyle = C.membrane; ctx.stroke();
          ctx.lineWidth = 1.5; ctx.strokeStyle = water; ctx.stroke();
        }
        ctx.drawImage(head, x - 4.2, y - 4.2, 8.4, 8.4);
      }
    }
  }
  return canvas;
}

/** Long membrane arm and matrix arm of a pump, shown in section. */
export function pumpBody() {
  return proteinSurface(86, 79, [
    [19,27,14,24], [34,27,15,24], [53,29,13,22], [64,34,13,20],
    [30,44,20,13], [51,47,22,16], [66,55,15,19], [72,66,11,10],
    [13,17,10,12,15], [13,35,11,13,15], [47,19,9,17,17], [58,40,11,19,17],
    [39,42,10,14,19], [57,60,10,9,17], [75,48,8,9,14],
  ]);
}

/** Membrane ring and shaft turn together. The catalytic head stays on its stator. */
export function turbine() {
  const head = proteinSurface(61, 42, [
    [15,19,13,16], [40,15,13,13], [45,24,14,15], [28,21,14,19,17],
    [14,12,10,10,15], [35,30,8,10,13], [51,17,8,11,16],
  ]);
  const side = proteinSurface(26, 51, [[14,22,10,20], [10,15,8,11,12], [15,36,9,12]]);
  const ridge = sphere(C.machine);
  return (ctx: Pen, x: number, y: number, phase = 0) => {
    ctx.save(); ctx.translate(x, y);
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.quadraticCurveTo(36, 8, 28, 39); ctx.lineTo(22, 51);
    ctx.lineWidth = 5.5; ctx.strokeStyle = C.inkSoft; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = C.machine; ctx.stroke();
    ctx.drawImage(ridge, -5, 5, 12, 45);
    ctx.fillStyle = C.inkSoft; ctx.beginPath(); ctx.roundRect(-20, -19, 40, 38, 8); ctx.fill();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + phase;
      if (Math.cos(a) < 0) continue;
      const w = 5 + 7 * Math.cos(a);
      ctx.drawImage(ridge, 18 * Math.sin(a) - w / 2, -18 + 3 * Math.cos(a), w, 37);
    }
    ctx.drawImage(ridge, -21, -22, 42, 13);
    ctx.beginPath(); ctx.ellipse(0, -16, 11, 3, 0, 0, 2 * Math.PI);
    ctx.fillStyle = C.inkSoft; ctx.fill();
    ctx.drawImage(side, -32, -22, 23, 47);
    ctx.strokeStyle = C.water; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-2, 21); ctx.lineTo(2 * Math.sin(phase), 32); ctx.stroke();
    ctx.drawImage(head, -28, 30, 58, 39);
    ctx.restore();
  };
}
