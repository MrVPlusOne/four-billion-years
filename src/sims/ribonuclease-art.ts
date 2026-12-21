import { tr } from "../i18n";
import { dot, plate } from "./illustration";
import { C, circle, css, easeInOut, label, mix, PEN } from "./lib";
import { molecularFigure } from "./molecular-drawing-kit";
import data from "./ribonuclease.json";

const n = 124;
const { sites, tips, bridges, counts } = data;
const section = (i: number) => Math.min(3, Math.floor(i / 30));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));

// Each point moves by a signed byte per axis, except for absolute int16 escapes.
function decode() {
  const bytes = atob(data.delta);
  let pos = 0;
  const xyz = new Int16Array(3 * n);
  return counts.map(() => Float32Array.from(xyz, (v, k) => {
    const d = bytes.charCodeAt(pos++);
    xyz[k] = d === 128 ? bytes.charCodeAt(pos++) | bytes.charCodeAt(pos++) << 8 : v + (d << 24 >> 24);
    return xyz[k] / data.scale;
  }));
}

type Point = { x: number; y: number; z: number };
const point = (): Point => ({ x: 0, y: 0, z: 0 });
const along = (i: number) => 18 + (i - 1) * 304 / (n - 1);

export function rnasePlate(el: HTMLElement) {
  const figure = molecularFigure(el, 386, tr(
    "牛核糖核酸酶 A。沿链相隔很远的第 12、41、119 位伸出侧链，围住同一个活性位点。拖动或用方向键旋转，按 Home 键摆正。",
    "Bovine RNase A. Side chains from distant positions 12, 41 and 119 surround one active site. Drag or use the arrow keys to rotate. Home resets the view.",
  ));
  const { ctx, host, redraw } = figure;
  const canvas = ctx.canvas;
  canvas.tabIndex = 0;
  canvas.style.background = C.paper;
  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";
  const frames = decode();
  const chain = Array.from({ length: n }, point);
  const ends = tips.map(point);
  const sulphur = bridges.map(() => [point(), point()]);
  const labels = sites.map(point);
  const order = Array.from({ length: n - 1 }, (_, i) => i);
  const hues = [C.ok, C.membrane, C.machine, mix(css("--accent"), C.machine, 0.32)];
  const inks = hues.map(c => mix(c, C.ink, 0.32));
  const shades = hues.map(c => Array.from({ length: 25 }, (_, i) => ({
    edge: mix(C.ink, C.paper, 0.52 - i * 0.018),
    face: mix(c, C.paper, 0.69 - i * 0.023),
    faint: mix(c, C.paper, 0.91 - i * 0.006),
    rim: mix(C.ink, C.paper, 0.85 - i * 0.011),
  })));
  const ruler = plate(340, 75, pen => {
    label(pen, tr("牛核糖核酸酶 A · 124 个氨基酸", "RNase A · 124 amino acids"), 12, 16, { size: 14, weight: 600 });
    label(pen, tr("拖动旋转", "Drag to turn"), 328, 16, { size: 13, align: "right" });
    for (let i = 0; i < n; i++) {
      const x = along(i + 1);
      const r = i % 10 === 9 ? 5 : 3.5;
      pen.fillStyle = hues[section(i)];
      pen.fillRect(x - 1, 48 - r, 2, 2 * r);
    }
  });

  let yaw = 0, tilt = 0, frame = 0, step = 0, focus = 0;
  let zoom = 1, progress = 0;
  const roll = Math.PI / 18;
  function project() {
    // Tip the specimen so that the 26–84 bond no longer points at the viewer.
    const pitch = tilt - 0.74 * easeInOut(progress * 2 - 1) * (1 - easeInOut(frame / 20));
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch);
    const u = Math.cos(roll), v = Math.sin(roll);
    // Same opening view as the original plate, from (0, 9, -10).
    function turn(p: Point, x: number, y: number, z: number) {
      const h = (10 * y + 9 * z) / Math.sqrt(181), deep = (9 * y - 10 * z) / Math.sqrt(181);
      const right = h * u + x * v, down = h * v - x * u, back = deep * a - right * b;
      p.x = right * a + deep * b;
      p.y = down * c + back * d;
      p.z = back * c - down * d;
    }
    const xyz = frames[frame];
    let left = Infinity, top = Infinity, right = -Infinity, base = -Infinity;
    chain.forEach((p, i) => {
      turn(p, xyz[3*i], xyz[3*i+1], xyz[3*i+2]);
      left = Math.min(left, p.x); right = Math.max(right, p.x);
      top = Math.min(top, p.y); base = Math.max(base, p.y);
    });
    // Widen the field for the loose chain, then return to the starting scale.
    const wide = easeInOut(frame / 20) - easeInOut((frame - 270) / 50);
    zoom = Math.min(8.4 - 3.4 * wide, 280 / (right - left), 245 / (base - top));
    const cx = 170 - zoom * (left + right) / 2;
    const cy = 214 - zoom * (top + base) / 2;
    function place(p: Point) { p.x = cx + zoom * p.x; p.y = cy + zoom * p.y; }
    chain.forEach(place);
    function measured(p: Point, xyz: number[]) {
      turn(p, xyz[0], xyz[1], xyz[2]);
      place(p);
    }
    if (step === 1) ends.forEach((p, j) => measured(p, tips[j]));
    if (step === 2) bridges.forEach(({ a, b }, j) => {
      measured(sulphur[j][0], a);
      measured(sulphur[j][1], b);
    });
  }

  function backbone() {
    // A short cubic through each pair of Cα positions. Print the furthest
    // spans first, with a narrow, pale rim, then the bolder foreground.
    order.sort((i, j) => chain[i].z + chain[i+1].z - chain[j].z - chain[j+1].z);
    ctx.lineCap = ctx.lineJoin = "round";
    for (const i of order) {
      const a = chain[Math.max(0, i-1)], p = chain[i], q = chain[i+1], b = chain[Math.min(n-1, i+2)];
      const k = clamp(Math.round(12 + 0.33 * (p.z + q.z)), 0, 24);
      const dim = focus ? section(i) !== section(focus-1) : step === 1 || step === 2;
      const ink = shades[section(i)][k];
      const width = (0.88 + k * 0.033) * zoom;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.bezierCurveTo(p.x + (q.x-a.x)/6, p.y + (q.y-a.y)/6, q.x - (b.x-p.x)/6, q.y - (b.y-p.y)/6, q.x, q.y);
      ctx.lineWidth = width;
      ctx.strokeStyle = dim ? ink.rim : ink.edge;
      ctx.stroke();
      ctx.lineWidth = width - 1.9;
      ctx.strokeStyle = dim ? ink.faint : ink.face;
      ctx.stroke();
      // A few fine cuts turn with the wider stretches of ribbon.
      if (dim || width < 8) continue;
      const dx = q.x - p.x, dy = q.y - p.y, length = Math.sqrt(dx*dx + dy*dy);
      if (length < 12) continue;
      const tx = dx / length, ty = dy / length;
      ctx.beginPath();
      for (const offset of [-3, 0, 3]) {
        const x = (p.x + q.x) / 2 + offset * tx, y = (p.y + q.y) / 2 + offset * ty;
        ctx.moveTo(x - ty * width * 0.32, y + tx * width * 0.32);
        ctx.lineTo(x - ty * width * 0.12 + tx, y + tx * width * 0.12 + ty);
      }
      ctx.strokeStyle = ink.edge; ctx.lineWidth = PEN.hairline; ctx.stroke();
    }
  }

  function stick(p: Point, q: Point, ink: string, w: number) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
    ctx.strokeStyle = C.paper; ctx.lineWidth = w + 3; ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.stroke();
  }

  function fastenings() {
    bridges.forEach(({ pair: [i, j] }, k) => {
      const [a, b] = sulphur[k];
      ctx.beginPath();
      ctx.moveTo(along(i), 48);
      ctx.quadraticCurveTo(along((i + j) / 2), k % 2 ? 81 : 14, along(j), 48);
      ctx.strokeStyle = C.inkSoft; ctx.lineWidth = PEN.contour; ctx.stroke();
      for (const m of [i, j]) dot(ctx, along(m), 48, 3, C.ink);
      stick(chain[i-1], a, C.inkSoft, 2);
      stick(chain[j-1], b, C.inkSoft, 2);
      stick(a, b, C.ink, 4);
      for (const p of [a, b]) {
        dot(ctx, p.x, p.y, 5, C.ink);
        dot(ctx, p.x, p.y, 3, C.paper);
      }
    });
  }

  function badge(x: number, y: number, i: number) {
    const r = i === 119 ? 15 : 13, chosen = i === focus, dim = focus && !chosen;
    const ink = inks[section(i-1)];
    dot(ctx, x, y, r + 1.8, C.paper);
    dot(ctx, x, y, r, dim ? C.paper : ink);
    if (chosen || dim) {
      circle(ctx, x, y, chosen ? r + 2.5 : r);
      ctx.strokeStyle = chosen ? C.ink : C.dead;
      ctx.lineWidth = chosen ? 2 : 1;
      ctx.stroke();
    }
    label(ctx, String(i), x, y, { align: "center", color: dim ? C.inkSoft : C.card, size: 14, weight: 600, halo: false });
  }

  // The numbered tags point to the backbone. Keep them clear of the three
  // measured nitrogen atoms, even when the reader turns the pocket edge-on.
  function markSites() {
    if (step === 1) {
      const x = (ends[0].x + ends[1].x + ends[2].x) / 3;
      const y = (ends[0].y + ends[1].y + ends[2].y) / 3;
      const r = Math.max(...ends.map(p => Math.hypot(p.x-x, p.y-y))) + 8;
      circle(ctx, x, y, r);
      ctx.save();
      ctx.globalAlpha = easeInOut(progress * 2);
      ctx.fillStyle = C.paper; ctx.fill();
      ctx.strokeStyle = C.inkSoft; ctx.lineWidth = PEN.contour;
      ctx.setLineDash([2, 5]); ctx.stroke();
      ctx.restore();
    }
    sites.forEach((i, j) => {
      const p = chain[i-1], t = ends[j], tag = labels[j];
      const dir = j === 2 ? -Math.PI / 3 : (j * 2 + 0.5) * Math.PI / 3;
      let best = Infinity;
      for (let k = 0; k < 16; k++) {
        const angle = dir + k * Math.PI / 8;
        const x = clamp(p.x + Math.cos(angle) * 23, 26, 314);
        const y = clamp(p.y + Math.sin(angle) * 23, 86, 342);
        let cost = 1 - Math.cos(angle - dir);
        for (let h = 0; h < 3; h++) {
          const root = chain[sites[h]-1];
          if (Math.hypot(x - root.x, y - root.y) < 20) cost += 8;
          if (step === 1 && Math.hypot(x - ends[h].x, y - ends[h].y) < 23) cost += 8;
          if (h < j) cost += 10 * Math.max(0, 35 - Math.hypot(x - labels[h].x, y - labels[h].y));
        }
        if (cost < best) { best = cost; tag.x = x; tag.y = y; }
        if (!cost) break;
      }
      const ink = focus && i !== focus ? C.dead : inks[section(i-1)];
      stick(p, tag, ink, 1.6);
      if (step === 1) {
        ctx.globalAlpha = easeInOut(progress * 2);
        stick(p, t, ink, 4);
        dot(ctx, t.x, t.y, 6, C.paper);
        dot(ctx, t.x, t.y, 4.5, ink);
        ctx.globalAlpha = 1;
      }
      dot(ctx, p.x, p.y, 5, C.paper);
      dot(ctx, p.x, p.y, 3.5, ink);
      dot(ctx, p.x, p.y, 1.8, C.paper);
    });
    sites.forEach((i, j) => {
      badge(labels[j].x, labels[j].y, i);
      if (step !== 2) badge(along(i), 48, i);
    });
  }

  figure.drawWith(() => {
    project();
    ctx.drawImage(ruler, 0, 0, 340, 75);
    backbone();
    if (step === 2) fastenings();
    if (step !== 2 || focus) markSites();
    const title = step < 3 ? tr("实测结构 · 7RSA", "Crystal · 7RSA")
      : step < 5 ? tr("模型 · 散开", "Model · unfolding") : tr("模型 · 折回", "Model · refolding");
    label(ctx, title, 12, 368, { size: 14, weight: 600 });
    const detail = step === 1 ? tr("活性位点 · ● 氮原子", "Active site · ● Nitrogen") : step === 2 ? tr("四根二硫键", "4 disulphide bonds")
      : step >= 3 ? tr(`原有接触  ${counts[frame]} / ${counts[0]}`, `Native contacts  ${counts[frame]} / ${counts[0]}`) : "";
    label(ctx, detail, 328, 368, { align: "right", size: 13 });
    if (step >= 3) {
      ctx.fillStyle = C.line;
      ctx.fillRect(12, 353, 316, 3);
      ctx.fillStyle = C.machine;
      ctx.fillRect(12, 353, 316 * counts[frame] / counts[0], 3);
    }
  });

  function rotate(dx: number, dy: number) {
    yaw += dx;
    tilt += dy;
    redraw();
  }
  let pointer = -1, px = 0, py = 0;
  canvas.onpointerdown = e => {
    if (pointer !== -1) return;
    pointer = e.pointerId;
    [px, py] = figure.point(e);
    canvas.setPointerCapture(pointer);
    canvas.style.cursor = "grabbing";
  };
  canvas.onpointermove = e => {
    if (e.pointerId !== pointer) return;
    const [x, y] = figure.point(e);
    rotate((x - px) / 90, (y - py) / 90);
    px = x; py = y;
  };
  canvas.onlostpointercapture = () => { pointer = -1; canvas.style.cursor = "grab"; };
  function orient(horizontal: number, vertical: number) {
    yaw = horizontal;
    tilt = vertical;
    redraw();
  }
  function front() { orient(0, 0); }
  canvas.onkeydown = e => {
    if (e.key === "Home") front();
    else if (e.key === "ArrowLeft") rotate(-0.15, 0);
    else if (e.key === "ArrowRight") rotate(0.15, 0);
    else if (e.key === "ArrowUp") rotate(0, -0.15);
    else if (e.key === "ArrowDown") rotate(0, 0.15);
    else return;
    e.preventDefault();
  };
  return { host, front, orient, show(s: number, index: number, selected: number, intro: number) {
    step = s; frame = index; focus = selected; progress = intro;
    redraw();
  } };
}
