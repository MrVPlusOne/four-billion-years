// The three rows and the sheet start near the same steady state. Keep the
// finite-seed experiment separate: its spots need a different reaction.
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import {
  C, animate, arrow, button, guide, label, markRestart, mix, playButton, readout, reducedMotion,
  row, segmented, stage, stagePoint, stepText, wash, type Stage,
} from "./lib";
import { dot, type Pen } from "./illustration";
import { seeded } from "./random";
import { amplitude, COLS, Field, periods, rows, ROWS, type Reaction } from "./turing-model";

const blue = C.membrane;
const gold = mix(C.energy, C.ink, 0.36);
const right = { align: "right", halo: false } as const;
const heading = { size: 14, weight: 600, halo: false } as const;

export function mount(el: HTMLElement) {
  const notes = [
    tr("三排激活者的浓度起伏一样小，峰与峰分别隔了 4、12 和 48 格。",
      "All three rows start with equally small ripples in activator, spaced 4, 12 or 48 cells apart."),
    tr("放大中间一排看，峰顶的激活者多一点，就能用原料造出更多的自己。",
      "In the middle row, a little extra activator at a peak uses up material to make more of itself."),
    tr("原料扩散得快，两座峰都从中间那片地方抽走原料来补缺。",
      "Fast diffusion lets both peaks draw on the same supply between them."),
    tr("三排一起从头跑，激活者往两旁一散，挤得最密的峰就平了。",
      "Back at the start, the tightest ripples quickly flatten as the activator spreads out."),
    tr("峰太宽，原料来不及补到中间，三排里只有隔 12 格的起伏越来越大。",
      "Supply can’t keep up at the centre of a broad peak, so only the 12-cell ripples grow here."),
    tr("从同一起点再来，让两种分子扩散得一样快，三排起伏都弱了下去。",
      "Start again with equal diffusion rates. Now the ripples fade in all three rows."),
  ];
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.53, 395, draw, 0.92);
  s.canvas.setAttribute("aria-label", tr("对比三种间距下激活者的起伏，放大中间一排看原料怎么补过来。",
    "Three spacings of activator peaks, with a close-up of how material moves towards each peak."));
  const ctl = row(host);
  ctl.style.columnGap = "8px";
  const still = reducedMotion();
  const stops = [0, 90, 300, 200, 1200, 1200];
  const last = stops.length - 1;
  let fields: Field[];
  let step = 0, tick = 0, elapsed = 0, from = 0;
  let continuous = false;
  let live: ReturnType<typeof sheet> | undefined;
  const play = stepPlayer(ctl, false, running => {
    if (!running) return;
    continuous = true;
    if (step === last && tick === stops[step]) start(0);
    if (tick === stops[step]) start(step + 1);
  });
  const next = button(ctl, "", () => {
    if (step === last && tick === stops[step]) {
      play.set(false);
      start(0);
      return;
    }
    play.set(true);
    continuous = false;
  }, "btn-primary");
  const explore = button(ctl, tr("铺成一片", "Try a sheet"), () => {
    openSheet().host.querySelector("button")!.focus({ preventScroll: true });
  });
  next.dataset.action = "advance";
  explore.dataset.action = "sheet";

  function openSheet() {
    play.set(false);
    host.style.display = "none";
    live ??= sheet(el, () => {
      live!.host.style.display = "none";
      host.style.display = "";
      start(0);
      next.focus({ preventScroll: true });
    });
    live.host.style.display = "";
    return live;
  }
  for (const b of ctl.querySelectorAll("button")) b.style.minHeight = "40px";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  function start(index: number) {
    step = index;
    if (!step || step === 3 || step === last) {
      fields = rows();
      tick = 0;
    }
    from = tick;
    elapsed = 0;
    out.textContent = stepText(step + 1, notes.length) + " · " + notes[step];
    next.textContent = tr("下一步", "Next");
    markRestart(next, false);
    explore.style.display = "none";
    draw();
  }

  function draw() {
    const { ctx, w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    ctx.lineJoin = "round";
    const zoom = step === 1 || step === 2;
    label(ctx, zoom ? tr("放大看 · 隔 12 格", "Detail · 12 cells") : tr("激活者的起伏", "Activator ripples"), 12, 20, heading);
    const d = step === last ? 1 : 16;
    label(ctx, tr(`原料扩散 ${d}×`, `Supply diffusion ${d}×`), w - 12, 20, right);
    if (zoom) detail(s, fields[1], step === 2);
    else compare(s, fields);
  }

  function runRows(target: number) {
    while (tick < target) {
      for (const f of fields) f.advance(step === last ? 1 : 16);
      tick++;
    }
    draw();
    if (step === last && tick === stops[step]) {
      next.textContent = tr("从头看", "Start over");
      markRestart(next, true);
      explore.style.display = "";
    }
  }

  start(0);
  guide(el, (part, at, previous) => {
    if (part > last) {
      const view = previous < 0 ? openSheet() : live!;
      view.seek(part, at, previous);
      return;
    }
    if (previous < 0) {
      if (live) live.host.style.display = "none";
      host.style.display = "";
      play.set(false);
      continuous = false;
      start(0);
      if (part) start(part);
    }
    runRows(at);
    // When the viewer takes over partway through, resume this motion
    // from its current state, even if the lecturer was moving very slowly.
    from = tick;
    elapsed = 0;
  });
  play.animate(host, dt => {
    if (!play.isPlaying()) return;
    if (tick === stops[step]) {
      if (play.read(dt)) start(step + 1);
      return;
    }
    elapsed += dt;
    const fraction = still ? 1 : Math.min(1, elapsed / (step === last ? 2.7 : 1.4));
    const target = from + Math.round((stops[step] - from) * fraction);
    runRows(target);
    if (tick === stops[step] && (!continuous || step === last)) play.set(false);
  });
}

// A single vertical scale across all rows, zooming out together once the
// middle wave outgrows the frame. Dashed lines mark the initial amplitude.
function compare({ ctx, w, h }: Stage, fields: Field[]) {
  const band = (h - 46) / 3;
  let range = 0.007;
  for (const f of fields) for (let i = 0; i < COLS; i++) range = Math.max(range, Math.abs(f.u[i] - 1));
  const scale = band * 0.29 / range;
  for (let j = 0; j < fields.length; j++) {
    const y = 40 + band * j;
    const f = fields[j];
    let hi = f.u[0], lo = hi;
    for (let i = 0; i < COLS; i++) {
      hi = Math.max(hi, f.u[i]);
      lo = Math.min(lo, f.u[i]);
    }
    const ratio = (hi - lo) / (2 * amplitude);
    const amount = ratio < 0.01
      ? tr("起伏不到原来的 1%", "Under 1% of initial size")
      : tr(`起伏为原来的 ${ratio.toFixed(2)} 倍`, `Ripple size  ${ratio.toFixed(2)}× initial`);
    label(ctx, tr(`隔 ${periods[j]} 格`, `${periods[j]} cells apart`), 12, y + 9, { weight: 600 });
    label(ctx, amount, w - 12, y + 9, right);
    const mid = y + band * 0.63;
    ctx.strokeStyle = C.dead;
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const sign of [-1, 1]) {
      const at = mid + sign * amplitude * scale;
      ctx.moveTo(12, at); ctx.lineTo(w - 12, at);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    trace(ctx, f.u, 0, COLS, w, mid, scale, 1, blue);
  }
}

function detail({ ctx, w, h }: Stage, f: Field, flow: boolean) {
  const height = (h - 44) / 2;
  for (const supply of [false, true]) {
    const start = 40 + (supply ? height : 0);
    const mid = start + height * 0.59;
    const ink = supply ? gold : blue;
    label(ctx, supply ? tr("剩下的原料", "Supply left") : tr("激活者", "Activator"), 12, start + 11, { color: ink, weight: 600 });
    const data = supply ? f.v : f.u;
    const scale = height * (supply ? 66 : 24);
    const base = supply ? 0.9 : 1;
    trace(ctx, data, 6, 24, w, mid, scale, base, ink);
    for (const i of [12, 24]) {
      const x = 12 + (w - 24) * (i - 6) / 24;
      const y = mid - (data[i] - base) * scale;
      dot(ctx, x, y, 3.5, ink);
      if (supply && flow) {
        for (const side of [-1, 1]) arrow(ctx, x + side * (w - 24) / 6, mid + 7, x + side * 10, y - 4, ink, 2);
      } else if (!supply && !flow) arrow(ctx, x, mid + 14, x, y + 6, ink);
    }
  }
}

function trace(ctx: Pen, data: Float64Array, start: number, length: number, w: number,
               mid: number, scale: number, base: number, ink: string) {
  ctx.fillStyle = C.line;
  ctx.fillRect(12, mid, w - 24, 1);
  ctx.beginPath();
  for (let i = 0; i <= length; i++) {
    const j = start + (i === COLS ? 0 : i);
    ctx.lineTo(12 + i * (w - 24) / length, mid - scale * (data[j] - base));
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineTo(w - 12, mid); ctx.lineTo(12, mid);
  ctx.fillStyle = wash(ink, 0.16);
  ctx.fill();
}

function sheet(el: HTMLElement, back: () => void) {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.82, 610, draw, 1.02);
  const { ctx, canvas } = s;
  const ctl = row(host), choices = row(host);
  ctl.style.columnGap = choices.style.columnGap = "6px";
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const single = new Field(COLS, ROWS);
  const tiles = Array.from({ length: 4 }, () => new Field(COLS / 2, ROWS / 2));
  const noise = new Float64Array(COLS * ROWS);
  let mode: Reaction = "weak";
  let rate = 16, flat = false, tiled = false, ticks = 0, carry = 0;
  let slice = ROWS / 2, cursor = COLS / 2, keyed = false;
  let first = -1, second = -1, measured = false, lastNote = "";
  const play = playButton(ctl);
  const reseed = button(ctl, tr("重撒", "Reseed"), () => {
    randomize();
    tiled = mode === "weak";
    flat = false;
    configure();
    restart(true);
  });
  const change = button(ctl, "", () => {
    mode = mode === "weak" ? "spots" : "weak";
    tiled = flat = false;
    rate = mode === "weak" ? 16 : 2;
    configure();
    restart(mode !== "weak");
  });
  ctl.querySelector<HTMLElement>(".btn-play")!.dataset.action = "running";
  reseed.dataset.action = "reseed";
  change.dataset.action = "reaction";
  const review = button(ctl, tr("回看", "Steps"), () => { play.set(false); back(); });
  markRestart(review, true);
  const off = document.createElement("canvas");
  off.width = COLS * 2; off.height = ROWS * 2;
  const brush = off.getContext("2d")!;
  const pixels = brush.createImageData(off.width, off.height);
  const ink = new Uint8ClampedArray(256 * 4);
  const dark = mix(C.ink, blue, 0.4);
  for (let i = 0; i < 256; i++) {
    ctx.fillStyle = i < 128 ? mix(C.water, blue, i / 128) : mix(blue, dark, (i - 128) / 127);
    const hex = ctx.fillStyle;
    for (let c = 0; c < 3; c++) ink[i * 4 + c] = parseInt(hex.slice(1 + c * 2, 3 + c * 2), 16);
    ink[i * 4 + 3] = 255;
  }
  const key = ctx.createLinearGradient(97, 0, 153, 0);
  key.addColorStop(0, C.water);
  key.addColorStop(0.5, blue);
  key.addColorStop(1, dark);
  const palette = new Uint32Array(ink.buffer);
  const paint = new Uint32Array(pixels.data.buffer);

  function configure() {
    choices.textContent = "";
    const weak = mode === "weak";
    change.textContent = weak ? tr("大团种子", "Big seeds") : tr("微小起伏", "Tiny ripples");
    const fast = weak ? 16 : 2;
    const rates = [{ label: `${fast}×`, value: fast }, { label: "1×", value: 1 }];
    segmented(choices, tr("原料扩散", "Supply"), rates, rate, v => {
      rate = v;
      restart(true);
    });
    if (weak) {
      const flatten = button(choices, tr("全抹平", "Flat"), () => {
        flat = !flat;
        flatten.classList.toggle("on", flat);
        flatten.setAttribute("aria-pressed", String(flat));
        restart(true);
      });
      flatten.dataset.action = "flat";
      flatten.classList.toggle("on", flat);
      flatten.setAttribute("aria-pressed", String(flat));
      const tilesText = () => tiled ? tr("看整片", "1 sheet") : tr("看四块", "4 tiles");
      const toggle = button(choices, tilesText(), () => {
        tiled = !tiled;
        toggle.textContent = tilesText();
        restart(true);
      });
      toggle.dataset.action = "tiles";
    } else {
      segmented<Reaction>(choices, "", [
        { label: tr("斑点", "Spots"), value: "spots" },
        { label: tr("条纹", "Stripes"), value: "stripes" },
      ], mode, v => { mode = v; restart(true); });
    }
    for (const b of host.querySelectorAll("button")) {
      b.style.minHeight = b.style.minWidth = "40px";
      b.style.paddingInline = "9px";
    }
  }

  function randomize(random = Math.random) {
    for (let i = 0; i < noise.length; i++) noise[i] = 2 * random() - 1;
  }

  function restart(run: boolean) {
    carry = ticks = 0;
    keyed = false;
    if (mode !== "weak") {
      single.u.fill(0); single.v.fill(1);
      for (let i = 0; i < 16; i += 2) {
        single.seed(Math.floor((noise[i] + 1) * COLS / 2), Math.floor((noise[i + 1] + 1) * ROWS / 2));
      }
    } else if (tiled) {
      tiles.forEach((f, j) => f.start(i => flat ? 0 : noise[i + j * f.u.length]));
    } else single.start(i => flat ? 0 : noise[i]);
    canvas.setAttribute("aria-label", mode !== "weak"
      ? tr("另一种反应。方向键移动，回车加一团种子。", "A different reaction. Move with arrows and press Enter to plant a seed.")
      : tiled ? tr("四块分别演化的组织。", "Four independent patches.")
      : tr("左右键移动，回车标两点猜间距，上下键移动横线看激活者浓度。", "Move left or right and press Enter twice to mark a spacing. Up and down move the line sampling the activator."));
    canvas.tabIndex = tiled ? -1 : 0;
    canvas.style.touchAction = tiled ? "pan-y pinch-zoom" : "pinch-zoom";
    play.set(run && !reducedMotion());
    draw();
  }

  function pigment(value: number) {
    const tone = mode === "weak" ? (value - 0.86) * 1.45 : (value - 0.048) * 3.65;
    return palette[Math.max(0, Math.min(255, Math.round(255 * tone)))];
  }

  // Interpolate before mapping concentration to ink, including at the seam.
  function patch(f: Field, x: number, y: number, width: number, height: number) {
    const { u, width: w, height: h } = f;
    // A tile must not sample the previous full sheet just outside its
    // edge when drawImage interpolates the outermost pixels.
    if (off.width !== 2 * w) {
      off.width = 2 * w;
      off.height = 2 * h;
    }
    const stride = pixels.width;
    for (let j = 0; j < h; j++) {
      const below = j === h - 1 ? w * (1 - h) : w;
      for (let k = 0; k < w; k++) {
        const i = j * w + k, r = k === w - 1 ? i + 1 - w : i + 1;
        const a = u[i], b = u[r], c = u[i + below], d = u[r + below];
        const pos = 2 * (j * stride + k);
        paint[pos] = pigment(a);
        paint[pos + 1] = pigment((a + b) / 2);
        paint[pos + stride] = pigment((a + c) / 2);
        paint[pos + stride + 1] = pigment((a + b + c + d) / 4);
      }
    }
    brush.putImageData(pixels, 0, 0, 0, 0, 2 * w, 2 * h);
    ctx.drawImage(off, 0, 0, 2 * w, 2 * h, x, y, width, height);
    ctx.strokeStyle = C.inkSoft;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x, y, width, height);
  }

  const top = 39;
  const width = () => s.w - 24;
  const height = () => Math.min(s.h - 139, width() * ROWS / COLS);
  const xPos = (x: number) => 12 + (x + 0.25) * width() / COLS;

  function draw() {
    const { w, h } = s;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    const weak = mode === "weak";
    const step = Math.floor(ticks / 50) * 50;
    label(ctx, !weak ? tr("另一种反应 · 大团种子", w < 320 ? "Big seeds" : "New reaction · big seeds")
      : flat ? tr("完全均匀", "Perfectly even") : tiled ? tr("四份随机起伏", "Four random starts")
      : tr("微小的随机起伏", "Tiny random ripples"), 12, 19, heading);
    label(ctx, tr(`${step} 步`, `${step} steps`), w - 12, 19, right);
    if (tiled) {
      const tw = (width() - 8) / 2, th = Math.min((h - top - 44) / 2, tw * ROWS / COLS);
      tiles.forEach((f, i) => patch(f, 12 + i % 2 * (tw + 8), h / 2 - th - 4 + Math.floor(i / 2) * (th + 8), tw, th));
    } else {
      patch(single, 12, top, width(), height());
      profile();
    }
    label(ctx, tr("激活者  少", "Activator  low"), 12, h - 17, { color: C.inkSoft });
    ctx.fillStyle = key;
    ctx.fillRect(97, h - 22, 56, 10);
    label(ctx, tr("多", "high"), 159, h - 17);
    if (second >= 0 && !tiled && weak) {
      const gap = Math.abs(first - second);
      const text = measured ? tr(`相隔 ${gap} 格`, `Gap: ${gap}`) : tr(`猜 ${gap} 格`, `Guess: ${gap}`);
      label(ctx, text, w - 12, h - 17, right);
    }
    const note = !weak ? tr("这次换了反应，起初就放进大团激活者，点一下还能再加一团。",
        "Different chemistry, with large clumps of activator from the start. Tap to add one.")
      : flat ? tr("起点完全均匀，没有一点高低，扩散也无从补起。", "With no differences to begin with, there’s nothing to spread.")
      : tiled ? tr("四小块各自起步，比较花纹的间距和走向。", "Compare the spacing and direction of the patterns in four independent patches.")
      : !ticks ? tr("点两处猜猜峰与峰隔几格，再按播放。", "Mark two points to guess the spacing between peaks, then press Play.")
      : rate === 1 ? tr("还是刚才那片起伏，两种分子现在扩散得一样快。", "Same initial ripples, now with equal diffusion rates.")
      : tr("上下拖动横线，看看这一排的蓝峰隔多远。", "Slide the line up or down to see how far apart the peaks are along it.");
    if (lastNote !== note) out.textContent = lastNote = note;
  }

  function profile() {
    const y = top + height() * (slice + 0.25) / ROWS;
    const start = slice * COLS;
    const weak = mode === "weak";
    let peak = 0;
    for (let i = 0; i < COLS; i++) peak = Math.max(peak, Math.abs(single.u[start + i] - (weak ? 1 : 0)));
    ctx.fillStyle = C.paper;
    ctx.fillRect(12, y - 1.5, width(), 3);
    ctx.fillStyle = C.ink;
    ctx.fillRect(12, y - 0.5, width(), 1);
    for (const x of [12, s.w - 12]) {
      dot(ctx, x, y, 5, C.paper); dot(ctx, x, y, 3.4, C.ink);
    }
    const base = top + height() + 18;
    label(ctx, tr("横线上激活者的起伏", "Along the line"), 12, base, { weight: 600 });
    // Avoid magnifying the initial noise to the height of the mature peaks.
    if (weak) peak = Math.max(peak, 0.04);
    const range = peak.toFixed(3);
    label(ctx, weak ? tr(`纵轴 ±${range}`, `Scale ±${range}`) : tr(`峰高 ${range}`, `Peak ${range}`), s.w - 12, base, right);
    const mid = (base + s.h - 23) / 2;
    const span = mid - base - 13;
    if (weak) {
      // Keep the ruler below the deepest trough, above the colour key.
      ctx.fillStyle = C.inkSoft;
      for (let i = 0; i < COLS; i += 4) {
        const length = i % 12 ? 4 : 9;
        ctx.fillRect(xPos(i) - 0.75, s.h - 25 - length, 1.5, length);
      }
    }
    trace(ctx, single.u, start, COLS, s.w, weak ? mid : mid + span, (weak ? span : 2 * span) / Math.max(peak, 0.005), weak ? 1 : 0, blue);
    if (weak && first !== -1) {
      for (const point of [first, second]) {
        if (point < 0) continue;
        const x = xPos(point);
        ctx.fillStyle = C.ink;
        ctx.fillRect(x - 0.6, top + 4, 1.2, height() - 4);
        ctx.fillRect(x - 0.6, base + 11, 1.2, 2 * span + 4);
        dot(ctx, x, y, 6, C.ink); dot(ctx, x, y, 4.5, C.energy);
      }
    }
    if (keyed) {
      dot(ctx, xPos(cursor), y, 7, C.ink);
      dot(ctx, xPos(cursor), y, 5, C.paper);
    }
  }

  function mark(x: number) {
    if (mode !== "weak") single.seed(x, slice);
    else if (first < 0 || second >= 0) { first = x; second = -1; }
    else if (x !== first) {
      second = x;
      measured = ticks > 0;
    }
    draw();
  }

  let origin = 0, dragged = false;
  function point(x: number, y: number) {
    cursor = Math.min(COLS - 1, Math.max(0, Math.floor((x - 12) / width() * COLS)));
    slice = Math.min(ROWS - 1, Math.max(0, Math.floor((y - top) / height() * ROWS)));
  }
  canvas.addEventListener("pointerdown", e => {
    const [x, y] = stagePoint(s, e);
    if (tiled || y < top - 8 || y > top + height() + 8) return;
    canvas.setPointerCapture(e.pointerId);
    keyed = dragged = false;
    origin = e.clientY;
    point(x, y);
    if (mode !== "weak") mark(cursor);
  });
  canvas.addEventListener("pointermove", e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    if (Math.abs(e.clientY - origin) > 4) dragged = true;
    point(...stagePoint(s, e));
    if (mode !== "weak") mark(cursor);
    else if (dragged) draw();
  });
  canvas.addEventListener("pointerup", e => {
    if (!canvas.hasPointerCapture(e.pointerId) || dragged || mode !== "weak") return;
    mark(cursor);
  });
  canvas.addEventListener("keydown", e => {
    if (tiled) return;
    if (e.key === "ArrowUp") slice = Math.max(0, slice - 1);
    else if (e.key === "ArrowDown") slice = Math.min(ROWS - 1, slice + 1);
    else if (e.key === "ArrowLeft") cursor = Math.max(0, cursor - 1);
    else if (e.key === "ArrowRight") cursor = Math.min(COLS - 1, cursor + 1);
    else if (e.key === "Enter" || e.key === " ") mark(cursor);
    else return;
    keyed = true;
    e.preventDefault();
    draw();
  });
  function runSheet(n: number) {
    for (let i = 0; i < n; i++) {
      if (mode !== "weak") single.advanceSeeds(mode === "spots", rate === 2);
      else if (tiled) for (const f of tiles) f.advance(rate);
      else single.advance(rate);
    }
    ticks += n;
    draw();
  }

  function seek(part: number, at: number, previous: number) {
    if (previous < 0) {
      // Each comparison reuses the starting sheet until the visible reseed.
      randomize(seeded(part < 10 ? 1952 : 1953));
      mode = part === 12 ? "spots" : part === 13 ? "stripes" : "weak";
      flat = part === 7;
      tiled = part >= 9 && part <= 11;
      rate = mode !== "weak" ? 2 : part === 11 ? 1 : 16;
      slice = part === 6 ? ROWS / 2 : 14;
      first = second = -1;
      configure();
      restart(false);
    }
    // The first sheet shares a single clock across the two marks, the
    // run, a second measurement and the drag to a different cross-section.
    if (part === 6) {
      first = at >= 1 ? 14 : -1;
      second = at >= 2405 ? 29 : at >= 2404 ? -1 : at >= 2 ? 26 : -1;
      measured = at >= 2405;
      slice = ROWS / 2 - Math.max(0, at - 2405);
    }
    const running = part !== 6 || (at > 2 && at <= 2402);
    if (play.isPlaying() !== running) play.set(running);
    const target = part === 6 ? Math.min(2400, Math.max(0, at - 2)) : at;
    runSheet(target - ticks);
  }

  randomize();
  configure();
  restart(false);
  animate(host, dt => {
    if (!play.isPlaying()) return;
    carry += dt * (mode === "weak" ? 480 : 245);
    const n = Math.floor(carry);
    carry -= n;
    runSheet(n);
  });
  return { host, seek };
}
