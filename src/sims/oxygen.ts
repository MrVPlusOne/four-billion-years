import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { button, guide, markRestart, readout, reducedMotion, row, slider, stage, stagePoint, stepText } from "./lib";
import { framing, index, LOW, N, oxygenArt, type Point, R } from "./oxygen-art";
import { oxygenGrid, oxygenProfile } from "./oxygen-field";

// D in mm²/s, as in the distance slider. Uptake and half-saturation are
// illustrative, in units of the surface concentration (per second for Q).
const D = 0.002, Q = 0.22, K = 0.04;
const LIMIT = 120; // one grid spacing is 0.01 mm

export function mount(el: HTMLElement) {
  const host = document.createElement("div");
  el.prepend(host);
  const narration = readout(host);
  const values = row(host, "readout");
  values.style.cssText = "display:flex; justify-content:space-between; margin:0 0 5px; font-weight:600";
  const left = document.createElement("span"), right = document.createElement("span");
  values.append(left, right);
  const s = stage(host, 0.77, 448, draw, 1.16);
  const paint = oxygenArt(s);
  const still = reducedMotion();
  const game = vesselGame();
  let scene = 1, radius = R / 100, thickness = 0, half = false;
  let profile: ReturnType<typeof oxygenProfile>;
  let touring = true, settled = false, credit = 0;
  const ctl = row(host);
  const play = stepPlayer(ctl, true, running => { if (running) touring = true; });
  const next = button(ctl, "", () => {
    enter(scene === 4 ? 1 : scene + 1);
    runOnce();
  }, "btn-primary");
  const erase = button(ctl, tr("擦掉", "Erase"), () => { game.clear(); runOnce(); });
  const controls = row(host);
  for (const r of [ctl, controls]) r.style.gap = "6px";
  const mm = (v: number) => tr(`${v.toFixed(2)} 毫米`, `${v.toFixed(2)} mm`);
  const measure = slider(controls, {
    label: "", min: 0.04, max: 0.8, step: 0.01, value: radius,
    fmt: mm,
    onInput: v => {
      if (scene === 2) radius = v;
      else thickness = v;
      const old = profile.c;
      profile = oxygenProfile(thickness ? "sheet" : "ball", thickness ? thickness / 2 : radius, D, K, 0.04);
      profile.c.set(old);
      runOnce();
    },
  });
  const scale = measure.input.parentElement!;
  scale.style.cssText = "flex:1; min-width:0; gap:4px";
  measure.input.style.cssText = "min-width:40px; height:40px; flex:1; width:0";
  const rate = button(controls, "", () => {
    setRate(!half);
    runOnce();
  });
  function setRate(reduced: boolean) {
    half = reduced;
    rate.textContent = half ? tr("恢复原速", "Full rate") : tr("耗氧减半", "Halve use");
  }
  const rim = button(controls, tr("沿边画", "Hug the edge"), () => { game.preset(false); runOnce(); });
  const middle = button(controls, tr("拐进去", "Cut across"), () => { game.preset(true); runOnce(); });
  const toggle = button(controls, "", () => {
    game.toggle();
    toggle.textContent = game.off ? tr("恢复耗氧", "Use O₂") : tr("停止耗氧", "Stop use");
    runOnce();
  });
  for (const b of host.querySelectorAll("button")) {
    b.style.minHeight = "40px";
    b.style.paddingInline = "8px";
  }
  ctl.querySelector<HTMLElement>(".btn-play")!.style.whiteSpace = "nowrap";
  // The playback strip needs its own row. Let long action names wrap below it.
  next.style.maxWidth = "100%";
  const notes = row(host, "experiment-note");
  for (const [name, b] of Object.entries({ next, rate, rim, middle, toggle })) b.dataset.action = name;
  values.classList.add("measurements");
  notes.style.cssText = "font-size:13px; line-height:1.6; margin-top:6px; color:var(--ink-soft)";

  function enter(step: number) {
    scene = step;
    credit = 0;
    settled = false;
    const sheet = scene === 3, playingField = scene === 4;
    if (scene === 1) {
      radius = R / 100;
      half = false;
      game.restart();
      rate.textContent = tr("耗氧减半", "Halve use");
      toggle.textContent = tr("停止耗氧", "Stop use");
    }
    thickness = sheet ? Math.min(0.14, Math.round(40 * radius) / 100) : 0;
    if (!playingField) {
      profile = oxygenProfile(sheet ? "sheet" : "ball", sheet ? thickness / 2 : radius, D, K, 0.04);
      if (scene === 2 || (still && scene === 1)) profile.c.fill(1);
    }
    const sentence = [
      tr("先让细胞歇一歇，不用氧，看蓝色怎么从表面渗到球心。", "With the cells using no oxygen, watch the blue spread all the way to the centre."),
      tr("每层细胞都开始用氧了，把球变大，再把耗氧速度减半试试。", "As the cells use oxygen, try a bigger ball and then halve the rate."),
      tr("同样多的细胞铺成薄片，氧从两面重新渗进来，铺多厚才会出现灰格？", "With oxygen coming in from both faces, how thick can the sheet get before grey squares appear?"),
      tr("血管能把氧气送进组织，从左边蓝圈画一条，能把灰区缩到多小？", "How much grey can you clear by drawing an oxygen-carrying vessel from the blue ring?"),
    ][scene - 1];
    narration.innerHTML = `<b>${stepText(scene, 4)}</b>　${sentence}`;
    next.textContent = [
      tr("让细胞用氧", "Let cells use oxygen"),
      tr("同样多的细胞压成薄片", "The same cells pressed into a sheet"),
      tr("试试血管", "Add a blood vessel"),
      tr("↺ 从头看", "↺ Start over"),
    ][scene - 1];
    markRestart(next, playingField);
    controls.style.display = scene === 1 ? "none" : "flex";
    for (const b of [erase, rim, middle, toggle]) b.style.display = playingField ? "" : "none";
    scale.style.display = playingField ? "none" : "flex";
    rate.style.display = playingField ? "none" : "";
    if (scene === 2 || sheet) {
      scale.firstElementChild!.textContent = sheet ? tr("厚度", "Thickness") : tr("球半径", "Radius");
      measure.input.min = sheet ? "0.02" : "0.04";
      measure.input.max = sheet ? String(radius) : "0.80";
      measure.input.value = String(thickness || radius);
      scale.lastElementChild!.textContent = mm(thickness || radius);
    }
    s.canvas.tabIndex = playingField ? 0 : -1;
    s.canvas.style.touchAction = playingField ? "none" : "auto";
    s.canvas.style.cursor = playingField ? "crosshair" : "";
    left.textContent = "";
    notes.textContent = playingField
      ? tr("血管全长 1.20 毫米，沿途和外缘一样供氧。也可用方向键画，等氧气散开后再比缺氧面积。",
        "You have 1.20 mm of vessel. It supplies oxygen like the rim. Draw with a finger or arrow keys, then let oxygen spread before comparing areas.")
      : sheet ? tr("只看薄片中间，忽略从侧边进来的氧气。", "Far from the edges, only the two broad faces supply oxygen.") : "";
    draw();
  }

  function runOnce() {
    settled = false;
    credit = 0;
    if (still && scene !== 4) evolveProfile(20000);
    const running = scene === 4 ? !game.ready : !settled;
    play.set(running);
    touring = false;
    // Slider and pointer events can arrive faster than the display refresh.
    // Let the animation paint once, after advancing the field.
    if (still || !running) draw();
  }

  function evolveProfile(count: number) {
    const uptake = scene === 1 ? 0 : half ? Q / 2 : Q;
    for (let i = 0; i < count; i++) {
      if (profile.step(uptake) > 0.000001) continue;
      settled = true;
      break;
    }
  }

  function draw() {
    let a: string, b: string;
    if (scene === 4) {
      paint(game.c, R / 100, 0, game.route);
      const remain = (Math.ceil(LIMIT - game.length) / 100).toFixed(2);
      const score = game.ready ? game.low() : "";
      a = score ? tr(`缺氧面积 ${score}`, `Low oxygen ${score}`) : tr("氧气在扩散…", "Oxygen spreading…");
      b = game.length < LIMIT ? tr(`还可画 ${remain} 毫米`, `${remain} mm left`)
        : game.off ? tr("细胞不耗氧", "No oxygen use")
        : game.previous ? tr(`上次 ${game.previous}`, `Last ${game.previous}`) : tr("已画满 1.20 毫米", "1.20 mm drawn");
    } else {
      paint(profile.c, radius, thickness, undefined, scene !== 1);
      const oxygen = profile.c[0] * 100;
      const centre = oxygen > 0 && oxygen < 0.1 ? "<0.1" : +oxygen.toFixed(oxygen < 1 ? 1 : 0);
      a = tr(`中心氧气 ${centre}%`, `Centre O₂ ${centre}%`);
      b = scene === 1 ? tr("细胞不耗氧", "No oxygen use") : half ? tr("耗氧速度减半", "Half rate") : tr("细胞正在耗氧", "Cells using oxygen");
    }
    if (left.textContent === a && right.textContent === b) return;
    left.textContent = a;
    right.textContent = b;
    s.canvas.setAttribute("aria-label", `${narration.textContent} ${a} · ${b} ${notes.textContent}`);
  }

  let dragging = false;
  function point(e: PointerEvent) {
    const { cx, cy, px } = framing(s, R / 100);
    const [x, y] = stagePoint(s, e);
    return [(x - cx) * 100 / px, (y - cy) * 100 / px] as Point;
  }
  s.canvas.onpointerdown = e => {
    if (scene !== 4 || !e.isPrimary || game.length >= LIMIT) return;
    const [x, y] = point(e), [u, v] = game.tip();
    const { px } = framing(s, R / 100);
    if (Math.hypot(x - u, y - v) * px / 100 > 25) return;
    dragging = true;
    s.canvas.setPointerCapture(e.pointerId);
  };
  s.canvas.onpointermove = e => {
    if (!dragging || !e.isPrimary || game.length >= LIMIT) return;
    game.add(...point(e));
    if (!play.isPlaying()) runOnce();
    else if (still) draw();
  };
  s.canvas.onlostpointercapture = () => { dragging = false; };
  s.canvas.onkeydown = e => {
    if (scene !== 4 || game.length >= LIMIT) return;
    const [x, y] = game.tip();
    const direction: Record<string, Point> = { ArrowUp: [0, -4], ArrowDown: [0, 4], ArrowLeft: [-4, 0], ArrowRight: [4, 0] };
    const d = direction[e.key];
    if (!d) return;
    e.preventDefault();
    game.add(x + d[0], y + d[1]);
    runOnce();
  };

  enter(1);
  if (still) settled = true;
  play.animate(s.canvas, dt => {
    if (!play.isPlaying()) return;
    if (scene === 4) {
      if (game.ready) game.replay();
      credit += dt * (still ? 1800 : 540);
      // Leave room for input while a finger is moving. Finish the same
      // number of steps after the last point regardless of drawing speed.
      const count = Math.min(still ? 32 : dragging ? 5 : 10, Math.floor(credit));
      credit -= count;
      game.evolve(count);
      if (game.ready) play.set(false);
      if (!still || game.ready) draw();
      return;
    }
    // Prepare the rim-only slice over many frames while the ball fills.
    if (!game.ready) game.evolve(6);
    if (!settled) {
      credit += dt * (scene === 1 ? 480 : 140);
      const count = Math.floor(credit);
      credit -= count;
      evolveProfile(still ? 20000 : count);
      if (settled && !touring) play.set(false);
      draw();
    } else if (play.read(dt)) {
      enter(scene + 1);
      if (scene === 4 && game.ready) play.set(false);
    }
  });

  // During a comparison the lecturer lets the profile settle at each
  // radius. The opening fill and each vessel route show diffusion over time.
  guide(el, (part, tick, previous) => {
    play.set(false);
    touring = dragging = false;
    if (part <= 2) {
      if (previous < 0) { enter(1); if (part === 2) enter(2); }
      evolveProfile(tick - Math.max(0, previous));
    } else if (part <= 5) {
      setRate(part === 4);
      radius = part === 5 ? .32 : tick / 100;
      enter(part === 5 ? 3 : 2);
      if (part === 5) {
        thickness = tick / 100;
        profile = oxygenProfile("sheet", thickness / 2, D, K, .04);
        measure.input.value = String(thickness);
        scale.lastElementChild!.textContent = mm(thickness);
      }
      evolveProfile(20000);
    } else {
      if (previous < 0) {
        enter(1);
        game.evolve(1800);
        enter(4);
        if (part > 6) game.preset(part === 8);
      }
      game.evolve(tick - Math.max(0, previous));
    }
    draw();
  });
}

// The player draws a polyline of an exact physical length. Sample it more
// finely than the mesh so fast drags and sparse pointer events leave no gaps.
function vesselGame() {
  const field = oxygenGrid(N, N, D * 0.01 / 0.01 ** 2, K);
  const rim = new Uint8Array(N * N).fill(1);
  const inside: number[] = [];
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    if (x * x + y * y >= R * R) continue;
    const i = index(x, y);
    rim[i] = 0;
    inside.push(i);
  }
  let base: Float32Array | undefined;
  let remaining = 0, length = 0, off = false, previous = "";
  const settlingSteps = () => off ? 6000 : 1800;
  const route: Point[] = [];
  const tip = () => route[route.length - 1];

  function low() {
    let count = 0;
    for (const i of inside) if (field.c[i] < LOW) count++;
    return (100 * count / inside.length).toFixed(1) + "%";
  }

  function evolve(count: number) {
    const n = Math.min(count, remaining);
    field.step(n);
    remaining -= n;
    if (!remaining && !length && !off && !base) base = field.c.slice();
  }

  function replay() {
    remaining = settlingSteps();
    if (base && (length || off)) field.c.set(base);
    else field.c.fill(1);
  }

  function clear() {
    if (length === LIMIT && !remaining && !off) previous = low();
    field.fixed.set(rim);
    route.length = length = 0;
    route.push([-R, 0]);
    remaining = settlingSteps();
  }

  function restart() {
    off = false;
    clear();
    previous = "";
    field.uptake.fill(Q * 0.01);
    if (base) {
      field.c.set(base);
      remaining = 0;
    } else field.c.fill(1);
  }

  function toggle() {
    off = !off;
    field.uptake.fill(off ? 0 : Q * 0.01);
    remaining = settlingSteps();
  }

  function add(x: number, y: number) {
    const r = Math.hypot(x, y);
    if (r > R) { x *= R / r; y *= R / r; }
    const [a, b] = tip();
    const d = Math.hypot(x - a, y - b);
    if (d < 0.02 || length >= LIMIT) return;
    const take = Math.min(d, LIMIT - length), n = Math.ceil(take * 3);
    const u = (x - a) * take / d, v = (y - b) * take / d;
    for (let i = 1; i <= n; i++) field.fixed[index(a + u * i / n, b + v * i / n)] = 1;
    route.push([a + u, b + v]);
    length += take;
    remaining = settlingSteps();
  }

  function preset(middle: boolean) {
    clear();
    if (middle) {
      for (const [x, y] of [[-14, 15], [16, 15], [16, -15], [-14, -15]]) add(x, y);
    } else {
      add(-37, 0);
      for (let j = 1; length < LIMIT; j++) add(-37 * Math.cos(j * 0.05), 37 * Math.sin(j * 0.05));
    }
    replay();
  }

  return {
    get c() { return field.c; }, get length() { return length; }, get off() { return off; },
    get ready() { return remaining === 0; }, get previous() { return previous; },
    route, tip, add, low, evolve, restart, clear, toggle, preset, replay,
  };
}
