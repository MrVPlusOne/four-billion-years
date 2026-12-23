// From the heads of one membrane, back through the skin of a living cell, to that
// cell at the foot of a sheet of paper. Everything here is placed in micrometres.
import type { Pen } from "../../sims/illustration";
import { bloom, brushRandom, disc, dot, fill, grain, line, plate } from "../../sims/illustration";
import { mito, nucleus } from "../../sims/symbiosis-art";
import { C, H, W, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

/** A head is 0.8 nm wide. This many pixels to a micrometre shows it 20 pixels wide. */
export const CLOSE = 25_000;
const CELL = 20;
/** From the cell's middle to its right edge. */
export const RIM = CELL / 2 * (1 + .035 * Math.sin(.6) + .022 * Math.sin(2));
/** The sheet of paper is 100 micrometres thick. Its top left edge, from the middle of the cell. */
const PAPER = 100, CLIFF: [x: number, y: number] = [44, -62];

/** The skin seen face on: heads packed side by side, in a tile that joins up with itself. */
const heads = () => cached("skin-heads", () => plate(480, 277, c => {
  const rand = brushRandom(5), gap = 20, stamps = [.14, .25, .36, .47].map(k => disc(mix(C.membrane, C.paper, k)));
  c.fillStyle = mix(C.membrane, C.ink, .3);
  c.fillRect(0, 0, 480, 277);
  for (let row = 0; row < 16; row++) for (let col = 0; col < 24; col++) {
    const x = (col + row % 2 / 2) * gap + 5 * (rand() - .5), y = row * 277 / 16 + 5 * (rand() - .5), stamp = stamps[Math.floor(rand() * 4)];
    for (const dx of [-480, 0, 480]) for (const dy of [-277, 0, 277]) c.drawImage(stamp, x + dx - 11.4, y + dy - 11.4, 22.8, 22.8);
  }
}));

/** A little more of the skin, 1.6 micrometres of it: proteins stud it, and here and there it dips into a pit. */
const pits = () => cached("pits", () => plate(400, 400, c => {
  const rand = brushRandom(12);
  const put = (r: number, paint: (x: number, y: number) => void) => {
    const x = 400 * rand(), y = 400 * rand();
    for (const dx of [-400, 0, 400]) for (const dy of [-400, 0, 400]) if (Math.abs(x + dx - 200) < 200 + r && Math.abs(y + dy - 200) < 200 + r) paint(x + dx, y + dy);
  };
  for (let i = 0; i < 15; i++) {
    const r = 11 + 9 * rand();
    put(r, (x, y) => {
      dot(c, x, y, r, mix(C.membrane, C.ink, .3));
      dot(c, x + r * .1, y + r * .14, r * .78, mix(C.membrane, C.ink, .44));
    });
  }
  for (let i = 0; i < 620; i++) {
    const r = 1.6 + 2.2 * rand(), ink = i % 3 ? mix(C.membrane, C.paper, .5) : mix(C.membrane, C.ink, .3);
    put(r, (x, y) => dot(c, x, y, r, ink));
  }
}));

const outline = (r: number) => {
  const p = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const a = i / 60 * Math.PI, k = r * (1 + .035 * Math.sin(2 * a + .6) + .022 * Math.sin(3 * a + 2) + .008 * Math.sin(7 * a));
    p.lineTo(k * Math.cos(a), k * Math.sin(a));
  }
  p.closePath();
  return p;
};

/** The cell, cut from a page 600 across. Its radius there is 250. */
const cell = () => cached("cell", () => plate(600, 600, c => {
  c.translate(300, 300);
  const body = outline(250), rand = brushRandom(31);
  c.save();
  c.clip(body);
  c.fillStyle = mix(C.membrane, C.water, .84);
  c.fillRect(-300, -300, 600, 600);
  bloom(c, -120, 130, 210, 130, C.membrane, .2, 5);
  bloom(c, 150, -130, 150, 130, C.ok, .1, 8);
  bloom(c, 40, 30, 190, 150, C.paper, .5, 21);
  bloom(c, 190, 120, 90, 150, C.membrane, .16, 14);
  // Folded sheets around the nucleus.
  for (let i = 0; i < 7; i++) {
    const p = new Path2D(), R = 116 + i * 11;
    for (let k = 0; k <= 60; k++) {
      const a = .15 + i * .05 + k / 60 * (2.3 - i * .12), r = R + 4 * Math.sin(k * .8 + i * 2);
      p.lineTo(-38 + r * Math.cos(a), -12 + r * Math.sin(a));
    }
    line(c, p, wash(mix(C.membrane, C.ink, .1), .5), 5);
    line(c, p, mix(C.membrane, C.paper, .7), 2.6);
  }
  for (let i = 0; i < 1300; i++) {
    const a = rand() * 7, r = 245 * Math.sqrt(rand());
    c.globalAlpha = .3 + .4 * rand();
    dot(c, r * Math.cos(a), r * Math.sin(a), .8 + 1.1 * rand(), i % 4 ? C.machine : C.membrane);
  }
  c.globalAlpha = 1;
  for (const [x, y, r] of [[-150, 110, 13], [-172, 78, 9], [-118, 148, 10], [60, -190, 12], [95, -178, 8], [196, -40, 10], [30, 205, 11], [-205, 10, 8]]) {
    dot(c, x, y, r, mix(C.energy, C.paper, .55));
    const rim = new Path2D();
    rim.arc(x, y, r, 0, 7);
    line(c, rim, mix(C.energy, C.ink, .4), 1.6);
  }
  nucleus(c, -38, -12, 96);
  for (const [x, y, l, a] of [[110, -108, 84, .5], [-120, -150, 76, -.5], [158, 62, 88, 1.2], [70, 178, 80, -.2], [-60, 178, 70, .3], [-196, -52, 72, 1.5], [10, -180, 62, .1]]) mito(c, x, y, l, l * .44, a, 0, false);
  grain(c, body, .22);
  c.restore();
  line(c, body, mix(C.membrane, C.ink, .35), 9);
  line(c, body, C.membrane, 6.4);
  line(c, body, mix(C.membrane, C.paper, .75), 1.8);
}));

/** The skin over the cell, before we are far enough away to see through it. */
const skin = () => cached("skin", () => plate(600, 600, c => {
  c.translate(300, 300);
  const body = outline(250);
  c.clip(body);
  c.fillStyle = mix(C.membrane, C.paper, .2);
  c.fillRect(-300, -300, 600, 600);
  for (let i = 0; i < 12; i++) bloom(c, 230 * Math.sin(i * 2.4), 230 * Math.cos(i * 3.7), 60 + 9 * i, 50 + 7 * i, i % 2 ? C.paper : C.membrane, .2, 40 + i);
  grain(c, body, .1);
}));

/** The cut edge of one sheet of paper: flattened plant fibres pressed one on another. It runs on to the right, out of the frame. */
const EDGE = 1160;
const sheet = () => cached("sheet", () => plate(EDGE, 452, c => {
  c.translate(1, 1);
  const rand = brushRandom(77), face = new Path2D("M0 50H1170V450H0Z"), top = new Path2D("M0 50L74 0H1170V50Z");
  const cream = mix(C.paper, C.energy, .16), umber = mix(C.ink, C.energy, .35);
  fill(c, top, mix(cream, C.paper, .5));
  c.save();
  c.clip(top);
  for (let i = 0; i < 160; i++) {
    const x = rand() * 1240 - 30, y = rand() * 50, w = 40 + 90 * rand(), p = new Path2D();
    p.moveTo(x, y);
    p.quadraticCurveTo(x + w * .5, y - 12 + 24 * rand(), x + w, y - 6 + 12 * rand());
    line(c, p, wash(umber, .16), 5);
    line(c, p, mix(cream, C.paper, rand()), 3.6);
  }
  c.restore();
  fill(c, face, mix(umber, cream, .7));
  c.save();
  c.clip(face);
  for (let row = 0; row < 26; row++) for (let x = -90 * rand(); x < 1180;) {
    const w = 200 + 260 * rand(), h = 17 + 9 * rand(), y = 50 + row * 16 + 7 * (rand() - .5), tilt = (rand() - .5) * 12;
    const p = new Path2D(), slit = new Path2D();
    p.moveTo(x, y);
    p.bezierCurveTo(x + w * .15, y - h * .66, x + w * .8, y - h * .6 + tilt, x + w, y + tilt);
    p.bezierCurveTo(x + w * .82, y + h * .64 + tilt, x + w * .2, y + h * .6, x, y);
    fill(c, p, mix(mix(cream, C.paper, .5), mix(C.energy, C.ink, .3), .02 + .1 * rand()));
    line(c, p, wash(umber, .32), 1);
    slit.moveTo(x + w * .18, y + 1);
    slit.quadraticCurveTo(x + w * .5, y - 3 + tilt * .5, x + w * .82, y + tilt * .8);
    line(c, slit, wash(umber, .2), 1.2 + rand());
    x += w * (.8 + .16 * rand());
  }
  bloom(c, 90, 400, 170, 120, umber, .2, 9);
  bloom(c, 420, 160, 230, 120, C.paper, .35, 10);
  c.restore();
  grain(c, face, .35);
  for (const p of [face, top]) line(c, p, C.ink, 2.2);
}));

/** How high the sheet's top face shows over its front edge, in micrometres. */
export const PAPER_TOP = 50 * PAPER / 400;

/** The edge drawn strip by strip, so that the sheet bends upwards a little as it runs off. */
function bent(c: Pen, x: number, y: number, k: number) {
  const plate = sheet(), dense = plate.width / EDGE, wide = 5;
  for (let u = 0; u < EDGE; u += wide) c.drawImage(plate, u * dense, 0, wide * dense, plate.height, x + u * k, y - 74 * k * (u / EDGE) ** 2, wide * k + .5, 452 * k);
}

/** The whole sheet round (x, y), thin and slightly bent, and which bit of its edge is seen enlarged, with its corner at (tx, ty) and `top` of the upper face over it. */
export function page(c: Pen, x: number, y: number, tx: number, ty: number, top: number) {
  const near = "M-150 34Q-70 58 20 40T150 26", all = new Path2D(`${near}L108 -46Q20 -26 -30 -36T-124 -38Z`), lines = new Path2D();
  for (let i = 1; i < 6; i++) {
    const k = i / 6, a = lerp(-146, -120, k), b = lerp(138, 104, k);
    lines.moveTo(a + 10, lerp(36, -36, k));
    lines.quadraticCurveTo(lerp(-70, -70, k), lerp(54, -34, k), lerp(20, -10, k), lerp(38, -32, k));
    lines.quadraticCurveTo(lerp(80, 50, k), lerp(28, -30, k), b - 8, lerp(24, -44, k));
  }
  // What the enlarged edge is: a bit of the front one.
  for (const [sx, ex, ey] of [[-13, tx + top * 74 / 50, ty - top], [13, W, ty - 2.2 * top]]) line(c, new Path2D(`M${x + 20 + sx} ${y + 42}L${ex} ${ey}`), C.inkSoft, 1.6);
  c.save();
  c.translate(x, y);
  fill(c, all, mix(C.card, C.paper, .3));
  line(c, lines, mix(C.membrane, C.paper, .55), 1.4);
  line(c, all, C.ink, 1.8);
  c.beginPath();
  c.arc(20, 40, 13, 0, 7);
  c.lineWidth = 2.6;
  c.strokeStyle = C.ink;
  c.stroke();
  c.restore();
}

/** The stack that is as tall as the paper is thick: twenty thousand membranes. */
const stack = () => cached("stack", () => plate(60, 400, c => {
  const all = new Path2D();
  all.rect(0, 0, 60, 400);
  c.save();
  c.clip(all);
  c.fillStyle = mix(C.membrane, C.paper, .3);
  c.fillRect(0, 0, 60, 400);
  for (let y = 0; y < 400; y += .75) {
    c.fillStyle = mix(C.membrane, C.ink, .12 + .3 * Math.abs(Math.sin(y * 12.7)));
    c.fillRect(0, y, 60, .3);
  }
  bloom(c, 12, 300, 40, 160, C.ink, .12, 3);
  c.restore();
  grain(c, all, .3);
}));

/** The two sheets of lipids again, as they were when we met them. */
const wall = () => cached("wall", () => plate(200, 200, c => {
  c.fillStyle = C.water;
  c.fillRect(0, 0, 200, 200);
  const head = disc(mix(C.membrane, C.paper, .1));
  for (const up of [-1, 1]) for (let i = 0; i < 16; i++) {
    const x = i * 13.4, y = 100 + up * (44 + 2 * Math.sin(i * 2.3));
    for (const s of [-1, 1]) {
      const tail = new Path2D(`M${x + s * 3} ${y}Q${x + s * 3 + 1.6 * Math.sin(i * 3)} ${100 + up * 22} ${x + s * 3 + .8 * Math.sin(i * 5)} ${100 + up * 1.5}`);
      line(c, tail, mix(C.oil, C.ink, .5), 5.6);
      line(c, tail, C.oil, 3.8);
    }
    c.drawImage(head, x - 7.4, y - 7.4, 14.8, 14.8);
  }
}));

/** A lens at (x, y) looking at one spot of the cell's edge. */
export function lens(c: Pen, x: number, y: number, r: number, atX: number, atY: number) {
  const d = Math.hypot(atX - x, atY - y) || 1, ux = (atX - x) / d, uy = (atY - y) / d;
  for (const s of [-1, 1]) line(c, new Path2D(`M${atX} ${atY}L${x + r * (ux * .3 - s * uy * .954)} ${y + r * (uy * .3 + s * ux * .954)}`), C.inkSoft, 1.4);
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.save();
  c.clip();
  c.drawImage(wall(), x - r, y - r, 2 * r, 2 * r);
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = C.ink;
  c.stroke();
  c.restore();
}

/** Micrometres to frame, when `scale` pixels show one micrometre and (x, y) is in the middle. */
export interface Eye { scale: number; x: number; y: number }
export const spot = (e: Eye, x: number, y: number): [number, number] => [W / 2 + (x - e.x) * e.scale, H / 2 - 8 + (y - e.y) * e.scale];

export function world(c: Pen, t: number, e: Eye, stacked: number) {
  const out = Math.log(CLOSE / e.scale);
  if (e.scale < 40) {
    const [x, y] = spot(e, ...CLIFF), k = PAPER * e.scale / 400;
    if (x < W) bent(c, x - k, y - 51 * k, k);
  }
  const [x, y] = spot(e, 0, 0), size = CELL * e.scale / 500 * 600;
  // It sways once it is small enough for that to be gentle.
  const sway = 1 - ease(e.scale, 40, 60);
  if (e.scale < 400) {
    c.save();
    c.translate(x, y);
    c.rotate(.05 * sway * Math.sin(t * .5));
    c.scale(1 + .012 * sway * Math.sin(t * 1.7), 1 - .012 * sway * Math.sin(t * 1.7));
    c.drawImage(cell(), -size / 2, -size / 2, size, size);
    faded(c, clamp((e.scale - 45) / 330), () => c.drawImage(skin(), -size / 2, -size / 2, size, size));
    c.restore();
  }
  // Nearer than that it is all skin: single heads, then proteins and pits in it, then a haze.
  const near = clamp((e.scale - 150) / 230);
  faded(c, near, () => {
    const k = e.scale * CELL / 500, body = new Path2D(), [ex] = spot(e, RIM, 0);
    body.addPath(outline(250), new DOMMatrix([k, 0, 0, k, x, y]));
    c.save();
    c.clip(body);
    c.fillStyle = mix(C.membrane, C.paper, .2);
    c.fillRect(0, 0, W, H);
    const tiled = (tile: HTMLCanvasElement, w: number, h: number) => {
      for (let u = ex - Math.ceil(ex / w) * w; u < Math.min(W, ex + 60); u += w) for (let v = y - Math.ceil(y / h) * h; v < H; v += h) c.drawImage(tile, u, v, w + .3, h + .3);
    };
    const m = e.scale / CLOSE;
    faded(c, 1 - ease(out, Math.log(5.5), 1.1), () => tiled(heads(), 480 * m, 277 * m));
    faded(c, ease(out, Math.log(2.6), 1), () => tiled(pits(), 1.6 * e.scale, 1.6 * e.scale));
    // It curves away towards the edge.
    const shade = c.createLinearGradient(ex - 330, 0, ex + 20, 0);
    shade.addColorStop(0, wash(mix(C.membrane, C.ink, .5), 0));
    shade.addColorStop(1, wash(mix(C.membrane, C.ink, .5), .55));
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
    c.restore();
    line(c, body, mix(C.membrane, C.ink, .45), 3);
  });
  if (stacked > 0) {
    const [sx, top] = spot(e, CLIFF[0] - 22, CLIFF[1]), w = 13 * e.scale, h = PAPER * e.scale, tall = Math.max(1.2, h * stacked);
    c.save();
    c.beginPath();
    c.rect(sx, top + h - tall, w, tall);
    c.clip();
    c.drawImage(stack(), sx, top, w, h);
    c.restore();
    line(c, new Path2D(`M${sx} ${top + h}V${top + h - tall}H${sx + w}V${top + h}Z`), mix(C.membrane, C.ink, .5), 1.6);
  }
}

export const cliff = (e: Eye) => ({ corner: spot(e, ...CLIFF), foot: spot(e, CLIFF[0], CLIFF[1] + PAPER), stack: spot(e, CLIFF[0] - 22 + 6.5, CLIFF[1]) });
export const cellRadius = (e: Eye) => CELL / 2 * e.scale;
export const nearer = (from: number, to: number, k: number) => Math.exp(lerp(Math.log(from), Math.log(to), k));
