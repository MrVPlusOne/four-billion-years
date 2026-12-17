// A two-dimensional hydrophobic/polar lattice model. Moves preserve bond lengths;
// the only energetic reward is for a new non-backbone oily/oily contact.
import { bloom, disc, grain, plate } from "./illustration";
import { tr } from "../i18n";
import { animate, button, C, easeInOut, legend, mix, playButton, readout, reducedMotion, row, segmented, stage } from "./lib";

type Point = [number, number];
const oil = [false, true, true, false, false, true, false, true, true, false, false, true, true, false];
const extended = (): Point[] => oil.map((_, i) => [Math.ceil(i / 2), Math.floor(i / 2)]);

function contacts(chain: Point[]): [number, number][] {
  const edges: [number, number][] = [];
  for (let i = 0; i < chain.length; i++) {
    if (!oil[i]) continue;
    for (let j = i + 2; j < chain.length; j++) {
      if (oil[j] && Math.abs(chain[i][0] - chain[j][0]) + Math.abs(chain[i][1] - chain[j][1]) === 1) edges.push([i, j]);
    }
  }
  return edges;
}

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.5, 382, () => draw(), 0.94);
  const controls = row(host);
  const play = playButton(controls);
  let bias = 2.2;
  let chain = extended();
  let edges = contacts(chain);
  let attempts = 0;
  let last: [number, number] | undefined;
  let wait = 0;
  const still = reducedMotion();
  const oily = disc(C.oil, "hatched"), polar = disc(C.membrane, "open");
  // One still wash for the water. The fine cuts stay on the beads as they move.
  const water = plate(340, 260, c => {
    c.fillStyle = C.water;
    c.fillRect(0, 0, 340, 260);
    bloom(c, 130, 124, 148, 89, C.membrane, 0.06, 23);
    bloom(c, 218, 161, 146, 94, C.membrane, 0.055, 17);
    const area = new Path2D();
    area.rect(0, 0, 340, 260);
    grain(c, area, 0.15);
  });
  const contact = mix(C.oil, C.ink, 0.43);
  const key = [
    { color: C.oil, stamp: oily, label: tr("怕水", "Water-shy") },
    { color: C.membrane, stamp: polar, label: tr("亲水", "Water-loving") },
  ];
  let before = chain, pivot = 0, angle = 0, phase = 1;
  const direction = () => Math.random() < 0.5 ? -1 : 1;

  function bend() {
    attempts++;
    const k = Math.floor(Math.random() * chain.length);
    const [cx, cy] = chain[k];
    let side = direction(), turn = direction();
    let rotation = 0;
    let next: Point[];
    // A single corner can also turn inside a compact fold where a tail cannot swing.
    if (k > 0 && k < chain.length - 1 && Math.random() < 0.5) {
      const [ax, ay] = chain[k - 1], [bx, by] = chain[k + 1];
      if (ax === bx || ay === by) return;
      next = chain.slice();
      next[k] = [ax + bx - cx, ay + by - cy];
    } else {
      // Hold the longer arm still. Turning the other one in the opposite
      // direction gives exactly the same shape, without swinging the whole view.
      if ((side > 0 ? chain.length - 1 - k : k) > chain.length / 2) {
        side *= -1; turn *= -1;
      }
      rotation = turn * Math.PI / 2;
      next = chain.map(([x, y], i) => side * (i - k) > 0 ? [cx - turn * (y - cy), cy + turn * (x - cx)] : [x, y]);
    }
    if (new Set(next.map(p => p.join(","))).size !== chain.length) return;
    const after = contacts(next);
    if (Math.random() > Math.exp(bias * (after.length - edges.length))) return;
    if (next.every(([x, y], i) => x === chain[i][0] && y === chain[i][1])) return;
    before = chain;
    phase = still ? 1 : 0;
    angle = rotation;
    pivot = k;
    last = after.find(([i, j]) => !edges.some(([a, b]) => a === i && b === j)) ?? last;
    edges = after;
    chain = next;
  }
  button(controls, tr("弯一次", "One bend"), () => {
    play.set(false);
    const start = chain;
    for (let i = 0; i < 100 && start === chain; i++) bend();
    wait = 0; draw();
  });
  button(controls, tr("拉开重来", "Stretch"), () => {
    chain = before = extended(); edges = []; attempts = 0; last = undefined;
    phase = 1; wait = 0; draw();
  });
  segmented(row(host), "", [
    { label: tr("油珠会抱团", "Oily beads cluster"), value: 2.2 },
    { label: tr("没有偏好", "No preference"), value: 0 },
  ], bias, v => { bias = v; });
  const out = readout(host);
  const pos = extended();
  let lastCount = -1;
  function draw() {
    const { ctx, w, h } = s;
    ctx.drawImage(water, 0, 0, w, h);
    legend(ctx, key, 16, 22, w - 32, 13);
    const t = easeInOut(phase);
    const [px, py] = before[pivot];
    const c = Math.cos(angle * t), d = Math.sin(angle * t);
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (let i = 0; i < chain.length; i++) {
      const [bx, by] = before[i], [ax, ay] = chain[i];
      const turn = angle && t < 1 && (bx !== ax || by !== ay);
      const x = turn ? px + (bx - px) * c - (by - py) * d : bx + (ax - bx) * t;
      const y = turn ? py + (bx - px) * d + (by - py) * c : by + (ay - by) * t;
      pos[i][0] = x; pos[i][1] = y;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    const scale = Math.min(43, (w - 56) / Math.max(7, right - left), (h - 82) / Math.max(6, bottom - top));
    const radius = Math.min(12, scale * 0.29);
    ctx.lineCap = ctx.lineJoin = "round";
    for (const p of pos) {
      p[0] = w / 2 + (p[0] - (left + right) / 2) * scale;
      p[1] = (h + 30) / 2 + (p[1] - (top + bottom) / 2) * scale;
    }
    for (const [i, j] of edges) {
      const [x, y] = pos[i], [u, v] = pos[j];
      if (Math.hypot(x - u, y - v) > 1.02 * scale) continue;
      const fresh = last?.[0] === i && last[1] === j;
      if (fresh) {
        ctx.strokeStyle = C.paper; ctx.lineWidth = 2 * radius + 9;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.stroke();
      }
      ctx.setLineDash([2, 5]); ctx.strokeStyle = contact; ctx.lineWidth = fresh ? 3.5 : 2.5;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3.7; ctx.beginPath();
    for (const [x, y] of pos) ctx.lineTo(x, y);
    ctx.stroke(); ctx.lineWidth = 1.25; ctx.strokeStyle = C.paper; ctx.stroke();
    pos.forEach(([x, y], i) => {
      ctx.drawImage(oil[i] ? oily : polar, x - radius, y - radius, 2 * radius, 2 * radius);
    });
    if (phase < 1 || lastCount === attempts) return;
    lastCount = attempts;
    out.textContent = tr(`试弯 ${attempts} 次 · 油珠间的额外接触 ${edges.length} 对（虚线）`, `Bends tried: ${attempts} · extra oily contacts: ${edges.length} (dashes)`);
  }
  draw();
  animate(host, dt => {
    if (phase < 1) {
      phase = Math.min(1, phase + dt / 0.23);
      draw();
    }
    if (!play.isPlaying()) return;
    wait += dt;
    if (wait < 0.32) return;
    wait -= 0.32;
    const start = chain;
    for (let i = 0; i < 4 && start === chain; i++) bend();
    draw();
  });
}
