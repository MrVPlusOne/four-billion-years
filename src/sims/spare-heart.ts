// A fictional patch of heart muscle. Compare the same intervention on
// two plausible readings of one scan, without changing the rest of the heart.
import { tr } from "../i18n";
import { animate, arrow, button, C, circle, css, label, mix, readout, reducedMotion, row, wash } from "./lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";

type Site = "A" | "B" | null;
const sites = [["A", 64], ["B", 210]] as const;
const siteY = 244;
const height = 348;

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, height, tr(
    "在虚拟心脏上试烧 A 或 B，看电信号还能不能绕着旧疤痕打转。可以撤销，也可以换一种可能的心脏结构再试。",
    "Try a burn at A or B on a virtual heart. See whether an electrical signal can still circle an old scar. Undo the burn or try it on a second possible model.",
  ));
  const { ctx, host } = f;
  ctx.canvas.style.background = C.paper;
  let site: Site = null, second = false, elapsed = 0;
  const still = reducedMotion();
  const controls = row(host);
  controls.style.columnGap = "8px";
  const a = button(controls, tr("试烧 A", "Try A"), () => test("A"));
  const b = button(controls, tr("试烧 B", "Try B"), () => test("B"));
  const undo = button(controls, tr("撤销", "Undo"), () => test(null));
  button(controls, tr("再跳一次", "Beat again"), () => test(site));
  const reveal = button(row(host), "", () => {
    second = !second;
    test(site);
  });
  reveal.style.textWrap = "balance";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  // Only the wave front moves. The paper, muscle fibres, scars and tracks
  // are painted once per trial and stay legible when the animation stops.
  let scene: HTMLCanvasElement;
  let route: ReturnType<typeof circuit>;
  let result = "";

  function test(next: Site) {
    site = next;
    for (const [i, choice] of [a, b].entries()) {
      const selected = sites[i][0] === site;
      choice.classList.toggle("on", selected);
      choice.setAttribute("aria-pressed", String(selected));
    }
    undo.disabled = !site;
    reveal.textContent = second ? tr("回到原来的模型", "Back to the first model")
      : tr("扫描图上，疤痕边缘很模糊。换种读法试试。", "The scan is blurry at the scar’s edge. Try another reading.");
    route = circuit(site, second);
    scene = illustration(site, second, route);
    elapsed = still ? 1 : 0;
    result = site === "B"
      ? second
        ? tr("同样烧了 B，电信号却从旁边绕回来了。做消融前，得再查查这条路。", "Same burn at B. The signal gets back by another route. That’s where to look again before the procedure.")
        : tr("B 堵住了两块疤痕间的窄路。电信号不再打转，正常的一跳仍能传过去。", "B closes the gap between the scars. The loop stops, but a normal beat still gets through.")
      : site === "A"
        ? tr("A 旁边有空，电信号绕过去了。撤销，再试试 B。", "There’s room to go around A. Undo the burn and try B.")
        : second
          ? tr("扫描模糊的地方，也可能还通着一条路。再试试 B。", "There might be another way through the blurry part of the scan. Try B.")
          : tr("电信号绕回起点，心肌已经歇够了，又跳了一下。试烧 A 或 B，能截住它吗？", "By the time the signal comes back, the muscle can fire again. Try A or B to break the loop.");
    out.textContent = still ? result : tr("先看正常的一跳，再看打转的电信号。", "Watch a normal beat pass, then follow the circling signal.");
    f.redraw();
  }

  ctx.canvas.addEventListener("click", event => {
    const box = ctx.canvas.getBoundingClientRect();
    const scale = Math.min(box.width / 340, box.height / height);
    const x = (event.clientX - box.left - box.width / 2) / scale + 170;
    const y = (event.clientY - box.top) / scale;
    for (const [name, cx] of sites) if (Math.hypot(x - cx, y - siteY) < 26) test(name);
  });
  f.drawWith(() => {
    if (!scene) return;
    ctx.drawImage(scene, 0, 0, 340, height);
    if (elapsed < 0.25) {
      wave(ctx, 111 + elapsed * 775, 135, 0);
    } else if (elapsed < 1) {
      const i = Math.floor((elapsed - 0.25) / 0.75 * (route.samples.length - 1));
      const p = route.samples[i];
      wave(ctx, p.x, p.y, p.angle);
    }
  });
  test(null);
  animate(host, dt => {
    if (elapsed === 1) return;
    elapsed = Math.min(1, elapsed + dt / 3.2);
    f.redraw();
    if (elapsed === 1) out.textContent = result;
  });
}

function wave(c: Pen, x: number, y: number, angle: number) {
  c.save();
  c.translate(x, y); c.rotate(angle);
  for (const dx of [-9, -4, 1]) {
    c.beginPath(); c.moveTo(dx - 3, -8); c.quadraticCurveTo(dx + 4, 0, dx - 3, 8);
    c.strokeStyle = C.paper; c.lineWidth = 4.5; c.stroke();
    c.strokeStyle = C.electron; c.lineWidth = 2.5; c.stroke();
  }
  c.restore();
}

// One trip around the scar. A has room on its left. At B only the
// alternative anatomy admits a detour. Sample by distance for steady motion.
function circuit(site: Site, second: boolean) {
  const west = site === "A"
    ? "M139 310C95 310 74 291 55 273C26 249 31 233 57 213Q87 173 139 173"
    : "M139 310C93 310 64 282 64 244C64 202 95 173 139 173";
  const east = site === "B" && !second
    ? "C184 173 210 191 210 226"
    : second
      ? "C218 173 268 160 268 215L268 274C268 313 214 310 139 310"
      : "C187 173 210 197 210 244C210 289 184 310 139 310";
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", west + east);
  const length = path.getTotalLength();
  const samples = Array.from({ length: 180 }, (_, i) => {
    const p = path.getPointAtLength(length * i / 180);
    const q = path.getPointAtLength(length * (i + 1) / 180);
    return { x: p.x, y: p.y, angle: Math.atan2(q.y - p.y, q.x - p.x) };
  });
  return { track: new Path2D(west + east), samples };
}

function illustration(site: Site, second: boolean, route: ReturnType<typeof circuit>) {
  return plate(340, height, c => {
    c.fillStyle = C.paper; c.fillRect(0, 0, 340, height);
    heart(c);
    const heading = second ? tr("同一张扫描，另一种可能", "Same scan, another model")
      : tr("消融前夜的虚拟心脏", "A virtual heart for tonight");
    label(c, heading, 115, 25, { size: 16, weight: 600, halo: false });
    const prompt = second ? tr("右边也许还藏着一条路。", "There may be a second path.")
      : site === "B" ? tr("电信号在 B 停住了。", "The signal stops at B.")
      : site === "A" ? tr("电信号从 A 旁边绕过去了。", "The signal goes around A.")
      : tr("点 A 或 B，试着截断这个圈。", "Try a burn at A or B.");
    label(c, prompt, 115, 52, { size: 13, halo: false });
    arrow(c, 115, 81, 133, 81, C.electron, 2.4);
    label(c, tr("电信号", "Electrical signal"), 140, 81, { halo: false });
    const key = new Path2D(); key.ellipse(251, 81, 9, 6, -0.25, 0, Math.PI * 2);
    scar(c, key);
    label(c, tr("旧疤痕", "Old scar"), 266, 81, { halo: false });
    muscle(c, second);
    const blue = C.electron;
    label(c, tr("正常的一跳", "Normal beat"), 27, 135, { size: 12, weight: 600 });
    line(c, "M111 135H307", C.paper, 6);
    arrow(c, 111, 135, 307, 135, blue, 2.4);
    if (second) {
      const original = site === "B" ? "M139 173C187 173 210 197 210 226" : "M139 173C187 173 210 197 210 244C210 289 184 310 139 310";
      c.setLineDash([3, 5]); line(c, original, C.inkSoft, 1.5); c.setLineDash([]);
    }
    line(c, route.track, C.paper, 7);
    line(c, route.track, blue, 3.2);
    for (const fraction of [0.09, 0.43, 0.63, 0.92]) {
      const p = route.samples[Math.floor(fraction * route.samples.length)];
      c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
      line(c, "M-5 -5L2 0L-5 5", blue, 2.6); c.restore();
    }
    for (const [name, x] of sites) {
      const selected = name === site;
      dot(c, x, siteY, 14, selected ? C.ink : C.paper);
      c.lineWidth = 1.8; c.strokeStyle = C.ink; c.stroke();
      label(c, name === "A" ? tr("A", "A") : tr("B", "B"), x, siteY,
        { size: 15, weight: 700, color: selected ? C.paper : C.ink, align: "center", halo: false });
    }
    if (site === "B" && !second) line(c, "M201 226H219", C.ink, 3.5);
  });
}

function scar(c: Pen, boundary: Path2D) {
  fill(c, boundary, mix(C.dead, C.paper, 0.32));
  const cuts = new Path2D();
  for (let i = -300; i < 340; i += 3.6) {
    cuts.moveTo(i, 330); cuts.lineTo(i + 260, 45);
  }
  hatch(c, boundary, cuts, wash(C.inkSoft, 0.72));
  grain(c, boundary, 0.48);
  line(c, boundary, C.inkSoft, 1.3);
}

function muscle(c: Pen, second: boolean) {
  const patch = new Path2D("M12 117Q56 105 106 111C178 121 244 105 328 113V326Q257 339 192 331C124 323 75 343 12 327Z");
  const rose = css("--cell");
  fill(c, patch, mix(C.paper, rose, 0.42));
  c.save(); c.clip(patch);
  bloom(c, 55, 195, 135, 126, rose, 0.39, 63);
  bloom(c, 258, 293, 127, 144, rose, 0.52, 37);
  bloom(c, 182, 125, 123, 57, C.paper, 0.58, 12);
  grain(c, patch, 0.38);
  const fibres = new Path2D(), rng = brushRandom(92);
  for (let i = 0; i < 47; i++) {
    const y = 112 + 5 * i;
    fibres.moveTo(8, y);
    fibres.bezierCurveTo(82, y - 13 + rng() * 8, 129, y + 16, 205, y);
    fibres.quadraticCurveTo(289, y - 12 + rng() * 7, 335, y - 5);
  }
  hatch(c, patch, fibres, wash(C.selfish, 0.23));
  scar(c, new Path2D("M99 219C104 190 143 194 157 201C183 192 195 218 196 243Q195 271 171 277C144 295 104 280 102 264Q88 246 99 219Z"));
  scar(c, new Path2D(second
    ? "M224 229Q225 198 247 198Q261 212 254 237Q257 274 236 280Q220 268 224 229ZM283 212Q306 186 338 198V280Q306 286 285 271Q277 248 283 212Z"
    : "M224 229Q225 198 247 198Q268 203 283 199Q306 186 338 198V280Q306 286 285 271Q254 268 236 280Q220 268 224 229Z"));
  c.restore();
  line(c, patch, wash(C.selfish, 0.55), 1);
}

function heart(c: Pen) {
  const red = mix(C.selfish, C.ink, 0.37);
  const blue = mix(C.machine, C.membrane, 0.45);
  const vessels = "M33 51L30 19M50 45C43 8 79 8 75 45M52 21L49 10M60 17L60 7M68 20L72 9";
  line(c, vessels, red, 7); line(c, vessels, css("--cell"), 4);
  line(c, "M32 47L29 19M44 54Q46 26 85 30", C.inkSoft, 10);
  line(c, "M32 47L29 19M44 54Q46 26 85 30", blue, 7.5);
  const body = new Path2D("M27 38C33 29 48 37 49 45Q64 32 79 41C98 57 80 93 70 96Q55 98 32 81C14 69 13 47 27 38Z");
  fill(c, body, css("--cell"));
  c.save(); c.clip(body);
  bloom(c, 38, 49, 29, 21, C.selfish, 0.83, 22);
  bloom(c, 74, 80, 25, 36, red, 0.72, 91);
  grain(c, body, 0.73);
  const cuts = new Path2D();
  for (let i = 0; i < 15; i++) {
    cuts.moveTo(14 + 3 * i, 56);
    cuts.quadraticCurveTo(22 + 3.4 * i, 75, 67 + 2 * i, 97);
  }
  hatch(c, body, cuts, wash(red, 0.66));
  c.restore(); line(c, body, red);
  line(c, "M19 58Q47 49 51 41M50 44Q53 66 71 93M53 58Q69 58 82 48M59 75L50 66L39 65M55 61L47 58", C.paper, 2.7);
  line(c, "M19 58Q47 49 51 41M50 44Q53 66 71 93M53 58Q69 58 82 48M59 75L50 66L39 65M55 61L47 58", red, 1.1);
  line(c, "M60 77L14 116M81 77L173 113", C.inkSoft, 0.9);
  circle(c, 70, 69, 12); c.strokeStyle = C.paper; c.lineWidth = 4; c.stroke();
  c.strokeStyle = C.ink; c.lineWidth = 1.5; c.stroke();
}
