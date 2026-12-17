// Blood vessels grown by a local rule, with no blueprint. Cells short of
// oxygen send out a signal (VEGF); the nearest vessel tip grows a step towards
// the cells calling it; cells within oxygen reach of a vessel stop calling.
// This is the space-colonization algorithm used to draw trees and leaf veins.
// Vessel thickness follows Murray's law: a parent's radius cubed equals the
// sum of its children's.

import { FONT, NARROW, animate, button, css, readout, row, stage } from "./lib";
import { tr } from "../i18n";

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
  const s = stage(host, 0.6, 440, () => reset(), 1.0);
  const ctl = row(host);
  button(ctl, tr("↺ 重新长一遍", "↺ Grow again"), () => reset());
  const out = readout(host);

  let cells: Cell[] = [];
  let nodes: Node[] = [];
  let spacing = 14;
  let reach = 30;
  let seg = 6;
  let checked = 0;
  let frame = 0;
  let stalled = 0;

  function reset() {
    const { w, h } = s;
    spacing = w < NARROW ? 12 : 14;
    reach = spacing * 2.2;
    seg = spacing * 0.45;
    cells = [];
    for (let y = spacing / 2; y < h; y += spacing * 0.87) {
      const odd = Math.round(y / (spacing * 0.87)) % 2;
      for (let x = spacing / 2 + (odd ? spacing / 2 : 0); x < w; x += spacing) {
        cells.push({ x: x + (Math.random() - 0.5) * spacing * 0.5, y: y + (Math.random() - 0.5) * spacing * 0.5, served: false, near: -1, dist: Infinity });
      }
    }
    // An artery entering from the left edge.
    nodes = [];
    for (let x = 0; x <= seg * 3; x += seg) nodes.push({ x, y: h / 2, parent: nodes.length - 1, r: 1 });
    checked = 0;
    stalled = 0;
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
      if (c.dist < reach) c.served = true;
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
    let added = 0;
    for (const [i, [dx, dy]] of pull) {
      const len = Math.hypot(dx, dy);
      if (len < 1e-6) continue;
      const n = nodes[i];
      const x = n.x + (dx / len) * seg;
      const y = n.y + (dy / len) * seg;
      if (x < 0 || y < 0 || x > s.w || y > s.h) continue;
      nodes.push({ x, y, parent: i, r: 1 });
      added++;
    }
    stalled = added ? 0 : stalled + 1;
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
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fbf3ee";
    ctx.fillRect(0, 0, w, h);
    // Calls from hungry cells to the vessel point nearest them.
    ctx.strokeStyle = "rgba(122,143,168,0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const c of cells) {
      if (c.served || c.near < 0 || c.dist > spacing * 6) continue;
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(nodes[c.near].x, nodes[c.near].y);
    }
    ctx.stroke();
    let served = 0;
    for (const c of cells) {
      if (c.served) served++;
      ctx.fillStyle = c.served ? css("--cell") : css("--dead");
      ctx.beginPath();
      ctx.arc(c.x, c.y, spacing * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    // Vessels.
    ctx.strokeStyle = "#b8322c";
    ctx.lineCap = "round";
    let area = 0;
    for (let i = 1; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.parent < 0) continue;
      const p = nodes[n.parent];
      const width = Math.min(spacing * 0.9, 1.2 * n.r);
      area += Math.hypot(n.x - p.x, n.y - p.y) * width;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();
    }
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = "left";
    const label = tr("动脉从这里进来", "artery enters here");
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(2, h / 2 - 30, ctx.measureText(label).width + 10, 20);
    ctx.fillStyle = css("--ink-soft");
    ctx.fillText(label, 7, h / 2 - 15);
    const pct = Math.round((served / cells.length) * 100);
    const vol = Math.max(1, Math.round((area / (w * h)) * 100));
    out.innerHTML = tr(
      `氧气够得着的细胞 <b>${pct}%</b> · 血管只占了画面的 <b>${vol}%</b>` + (pct > 97 ? " · 喊声停了，血管也不再长了" : ""),
      `Cells within oxygen reach: <b>${pct}%</b> · vessels take up only <b>${vol}%</b> of the area` + (pct > 97 ? " · the calls have stopped, and so has the growth" : ""),
    );
  }

  reset();
  animate(host, () => {
    frame++;
    if (frame % 2 === 0 && stalled < 3) grow();
    draw();
    if (stalled >= 300) reset();
    if (stalled >= 3) stalled++;
  });
}
