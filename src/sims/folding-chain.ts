// A two-dimensional hydrophobic/polar lattice model. Moves preserve bond lengths;
// the only energetic reward is for a new non-backbone oily/oily contact.
import { tr } from "../i18n";
import { animate, button, circle, css, FONT, playButton, readout, row, segmented, stage } from "./lib";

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
  const s = stage(host, 0.46, 340, () => draw(), 0.8);
  const controls = row(host);
  const play = playButton(controls);
  let bias = 2.2;
  let chain = extended();
  let edges = contacts(chain);
  let attempts = 0;
  let last: [number, number] | undefined;
  let wait = 0;
  const direction = () => Math.random() < 0.5 ? -1 : 1;

  function bend() {
    attempts++;
    const k = Math.floor(Math.random() * chain.length);
    const [cx, cy] = chain[k];
    const side = direction(), turn = direction();
    let next: Point[];
    // A single corner can also turn inside a compact fold where a tail cannot swing.
    if (k > 0 && k < chain.length - 1 && Math.random() < 0.5) {
      const [ax, ay] = chain[k - 1], [bx, by] = chain[k + 1];
      if (ax === bx || ay === by) return;
      next = chain.slice();
      next[k] = [ax + bx - cx, ay + by - cy];
    } else {
      next = chain.map(([x, y], i) => side * (i - k) > 0 ? [cx - turn * (y - cy), cy + turn * (x - cx)] : [x, y]);
    }
    if (new Set(next.map(p => p.join(","))).size !== chain.length) return;
    const after = contacts(next);
    if (Math.random() > Math.exp(bias * (after.length - edges.length))) return;
    last = after.find(([i, j]) => !edges.some(([a, b]) => a === i && b === j)) ?? last;
    edges = after;
    chain = next;
  }
  segmented(controls, "", [
    { label: tr("油珠会抱团", "Oily beads cluster"), value: 2.2 },
    { label: tr("没有偏好", "No preference"), value: 0 },
  ], bias, v => { bias = v; });
  button(controls, tr("拉开重来", "Stretch it out"), () => {
    chain = extended(); edges = []; attempts = 0; last = undefined; wait = 0; draw();
  });
  const out = readout(host);
  function draw() {
    const { ctx, w, h } = s;
    const water = css("--water"), ink = css("--ink"), oilColor = css("--accent"), polar = css("--blue");
    ctx.fillStyle = water; ctx.fillRect(0, 0, w, h);
    ctx.font = `13px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    const legend = (x: number, colour: string, label: string) => {
      circle(ctx, x, 20, 6); ctx.fillStyle = colour; ctx.fill();
      ctx.fillStyle = ink; ctx.fillText(label, x + 12, 20);
    };
    legend(18, oilColor, tr("怕水", "Water-shy")); legend(w / 2, polar, tr("亲水", "Water-loving"));
    const xs = chain.map(p => p[0]), ys = chain.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    const scale = Math.min(33, (w - 48) / Math.max(6, right - left), (h - 72) / Math.max(6, bottom - top));
    const pos = chain.map(([x, y]) => [w / 2 + (x - (left + right) / 2) * scale, (h + 30) / 2 + (y - (top + bottom) / 2) * scale]);
    ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.beginPath();
    pos.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    for (const [i, j] of edges) {
      ctx.setLineDash([3, 3]); ctx.strokeStyle = oilColor;
      ctx.lineWidth = last?.[0] === i && last[1] === j ? 4 : 2;
      ctx.beginPath(); ctx.moveTo(pos[i][0], pos[i][1]); ctx.lineTo(pos[j][0], pos[j][1]); ctx.stroke();
    }
    ctx.setLineDash([]);
    pos.forEach(([x, y], i) => {
      circle(ctx, x, y, Math.min(8, scale * 0.29));
      ctx.fillStyle = oil[i] ? oilColor : polar; ctx.fill();
    });
    out.textContent = tr(`试弯 ${attempts} 次 · 油珠间的额外接触 ${edges.length} 对（虚线）`, `Bends tried: ${attempts} · extra oily contacts: ${edges.length} (dashes)`);
  }
  draw();
  animate(host, dt => {
    if (!play.isPlaying()) return;
    wait += dt;
    if (wait < 0.14) return;
    wait = 0;
    for (let i = 0; i < 5; i++) bend();
    draw();
  });
}
