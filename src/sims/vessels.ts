// Blood vessels grown by a local rule, with no blueprint. Cells short of
// oxygen send out a signal (VEGF); the nearest vessel tip grows a step towards
// the cells calling it; cells within oxygen reach of a vessel stop calling.
// This is the space-colonization algorithm used to draw trees and leaf veins.
// Vessel thickness follows Murray's law: a parent's radius cubed equals the
// sum of its children's.

import { C, NARROW, animate, button, label, legend, mix, playButton, readout, row, stage } from "./lib";
import { tr } from "../i18n";
import { bloom, grain } from "./illustration";
import { cellStamp } from "./cell-stamp";

interface Node {
  x: number;
  y: number;
  parent: number;
  r: number;
}
interface Cell {
  x: number;
  y: number;
  served: boolean;
  near: number;
  dist: number;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.64, 467, () => reset(), 1.08);
  const ctl = row(host);
  let done = false;
  const play = playButton(ctl, true, (on) => { if (on && done) reset(); });
  button(ctl, tr("↺ 重新长一遍", "↺ Grow again"), () => { reset(); play.set(true); });
  const out = readout(host);

  let cells: Cell[] = [];
  let nodes: Node[] = [];
  let spacing = 14;
  let reach = 30;
  let seg = 6;
  let checked = 0;
  let carry = 0;
  let front = 0;
  let last = "";
  const supplied = mix(C.proton, C.paper, 0.56);
  const blood = mix(C.proton, C.ink, 0.5);
  const lumen = mix(C.proton, C.paper, 0.26);
  const filled = cellStamp(supplied);
  const tip = cellStamp(C.proton);
  // Each cell changes appearance just once. Stamp it into the tissue then,
  // leaving only the advancing branches and oxygen requests to redraw.
  const tissue = document.createElement("canvas");
  const layer = tissue.getContext("2d")!;
  let served = 0;
  const key = [
    { color: C.dead, label: tr("缺氧", "Low O₂") },
    { color: supplied, stamp: filled, label: tr("氧气够了", "Supplied") },
    { color: blood, label: tr("血管", "Vessel"), shape: "line" as const },
  ];

  function reset() {
    const { w, h } = s;
    spacing = w < NARROW ? 15 : 18;
    reach = spacing * 2.2;
    seg = spacing * 0.45;
    cells = [];
    for (let y = 45; y < h - 37; y += spacing * 0.87) {
      const odd = Math.round(y / (spacing * 0.87)) % 2;
      for (let x = 16 + (odd ? spacing / 2 : 0); x < w - 16; x += spacing) {
        cells.push({ x: x + (Math.random() - 0.5) * spacing * 0.5, y: y + (Math.random() - 0.5) * spacing * 0.5, served: false, near: -1, dist: Infinity });
      }
    }
    tissue.width = s.canvas.width;
    tissue.height = s.canvas.height;
    layer.scale(tissue.width / w, tissue.height / h);
    layer.fillStyle = C.paper;
    layer.fillRect(0, 0, w, h);
    const field = new Path2D();
    field.roundRect(9, 33, w - 18, h - 61, 8);
    layer.save();
    layer.clip(field);
    bloom(layer, w * 0.27, h * 0.43, w * 0.47, h * 0.33, C.machine, 0.08, 42);
    bloom(layer, w * 0.73, h * 0.6, w * 0.32, h * 0.45, C.machine, 0.086, 13);
    grain(layer, field, 0.13);
    layer.restore();
    legend(layer, key, 13, 19, w - 26);
    const r = spacing * 0.275;
    layer.beginPath();
    for (const c of cells) {
      layer.moveTo(c.x + r, c.y);
      layer.arc(c.x, c.y, r, 0, Math.PI * 2);
    }
    layer.strokeStyle = C.dead;
    layer.lineWidth = 1;
    layer.stroke();
    served = 0;
    // An artery entering from the left edge.
    nodes = [];
    for (let x = 12; x <= 12 + seg * 3; x += seg) nodes.push({ x, y: h / 2, parent: nodes.length - 1, r: 1 });
    checked = 0;
    done = false;
    front = nodes.length - 1;
    carry = 0;
    updateNearest();
    draw();
  }

  /** Brings each cell's nearest-node record up to date with nodes added since the last call. */
  function updateNearest() {
    for (const c of cells) {
      if (c.served) continue;
      for (let i = checked; i < nodes.length; i++) {
        const d = Math.hypot(nodes[i].x - c.x, nodes[i].y - c.y);
        if (d < c.dist) {
          c.dist = d;
          c.near = i;
        }
      }
      if (c.dist >= reach) continue;
      c.served = true;
      served++;
      const r = spacing * 0.275 + 0.4;
      layer.drawImage(filled, c.x - r, c.y - r, 2 * r, 2 * r);
    }
    checked = nodes.length;
  }

  function grow() {
    const pull = new Map<number, [number, number]>();
    for (const c of cells) {
      if (c.served) continue;
      const n = nodes[c.near];
      const d = c.dist || 1;
      const v = pull.get(c.near) ?? [0, 0];
      v[0] += (c.x - n.x) / d;
      v[1] += (c.y - n.y) / d;
      pull.set(c.near, v);
    }
    front = nodes.length;
    for (const [i, [dx, dy]] of pull) {
      const len = Math.hypot(dx, dy);
      if (len < 1e-6) continue;
      const n = nodes[i];
      const x = n.x + (dx / len) * seg;
      const y = n.y + (dy / len) * seg;
      if (x < 12 || y < 40 || x > s.w - 12 || y > s.h - 33) continue;
      nodes.push({ x, y, parent: i, r: 1 });
    }
    done = nodes.length === front;
    updateNearest();
    // Murray's law, from the tips back to the root (children always come after parents).
    const cube = new Float64Array(nodes.length);
    for (let i = nodes.length - 1; i >= 0; i--) {
      if (cube[i] === 0) cube[i] = 1;
      const p = nodes[i].parent;
      if (p >= 0) cube[p] += cube[i];
      nodes[i].r = Math.cbrt(cube[i]);
    }
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.drawImage(tissue, 0, 0, w, h);
    ctx.strokeStyle = C.machine;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.38;
    ctx.beginPath();
    for (const c of cells) {
      if (c.served || c.dist > spacing * 4.8) continue;
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(nodes[c.near].x, nodes[c.near].y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineCap = "round";
    let area = 0;
    // The outer wall defines the measured width. Run the lumen through
    // all junctions in a second pass so the parent and daughters stay joined.
    for (const wall of [true, false]) {
      ctx.strokeStyle = wall ? blood : lumen;
      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        const p = nodes[n.parent];
        const width = 2.05 * n.r;
        if (wall) area += seg * width;
        ctx.lineWidth = wall ? width : Math.max(0.8, width - 2.1);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      }
    }
    for (let i = front; i < nodes.length; i++) {
      const n = nodes[i];
      ctx.drawImage(tip, n.x - 4, n.y - 4, 8, 8);
    }
    const pct = Math.floor((served / cells.length) * 100);
    const vol = 100 * area / ((w - 24) * (h - 73));
    label(ctx, tr("氧气覆盖", "Within reach"), 12, h - 17, { weight: 600 });
    label(ctx, `${pct}%`, w - 12, h - 17, { align: "right", size: 15, weight: 600 });
    ctx.fillStyle = C.line;
    ctx.fillRect(104, h - 20, w - 169, 6);
    ctx.fillStyle = C.proton;
    ctx.fillRect(104, h - 20, (w - 169) * served / cells.length, 6);
    const text = tr(`${pct}% 的细胞得到了氧气，血管约占 ${vol.toFixed(1)}% 的面积。`,
      `${pct}% of cells supplied · vessels cover about ${vol.toFixed(1)}% of the area.`) +
      (done ? tr(" 生长停止了。", " Growth has stopped.") : "");
    if (text !== last) out.textContent = last = text;
  }

  reset();
  animate(host, (dt) => {
    if (!play.isPlaying()) return;
    // Cross the field at a comparable pace on phones and desktops.
    carry += dt * (s.w - 24) / (seg * 6);
    if (carry < 1) return;
    while (carry >= 1 && !done) {
      grow();
      carry--;
    }
    if (done) play.set(false);
    draw();
  });
}
