// A reader turns the pages of a diagram. The two views share the same ink,
// and the reader's choice changes only what is marked on that page.
import { stepPlayer } from "./step-player";
import { tr } from "../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "./illustration";
import {
  C, button, css, easeInOut, guide, label, markRestart, mix,
  readout, reducedMotion, row, segmented, slider, stage, stagePoint, wash,
} from "./lib";
import { dishPrint } from "./megaplate-print";
import { frames, LAST, PICK } from "./megaplate-contours";

type Fan = 0 | 1;

const detail = { x: 46, y: 48, w: 300, h: 182 };
const pins = [115, 185];
const turnSeconds = 0.78;
const accent = css("--accent");
const grey = mix(C.machine, C.ink, 0.56);
const pale = mix(C.paper, C.machine, 0.25);

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const out = readout(host);
  out.setAttribute("aria-live", "polite");
  const s = stage(host, 0.99, 606, () => draw(), 1.24);
  const still = reducedMotion();
  const labels = [tr("甲", "A"), tr("乙", "B")];
  const art = artwork(labels);
  let selected: Fan | null = null;
  let alone = false;
  let position = 0, goal = 0, elapsed = 0;
  let stepping = false;

  const ctl = row(host);
  ctl.classList.add("experiment-controls");
  ctl.style.columnGap = "8px";
  const play = stepPlayer(ctl, false, running => {
    if (!running) return;
    if (position === LAST) restart();
    else if (position === goal) advance();
    else stepping = false;
  });
  const playKey = ctl.querySelector<HTMLButtonElement>(".btn-play")!;
  const next = button(ctl, "", () => {
    play.set(false);
    if (position === LAST) return restart();
    if (position < goal) return stop(goal);
    stepping = true;
    advance();
  }, "btn-primary");
  const seeComparison = button(ctl, tr("看对照", "Compare"), () => compare.set(true));
  seeComparison.dataset.action = "compare";
  const titles = [
    tr("从两头看整幅图", "The whole dish"),
    tr("挑一片扇面", "Choose a fan"),
    tr("两片刚相遇", "First contact"),
    tr("对照两段边界", "Compare the two edges"),
    tr("放大图的上角", "The top corner"),
    tr("沿着外缘找甲乙", "Follow the outer edge"),
    tr("位置能说明什么？", "What can position tell us?"),
  ];
  let pending: number | undefined;
  const time = slider(ctl, {
    label: "", min: 0, max: LAST, value: 0, step: 1, fmt: () => "", onInput: preview,
  }).input;
  time.setAttribute("aria-label", tr("前后翻看，方向键预览，回车跳转", "Preview frames with arrows, Enter to jump"));
  time.style.cssText = "width:100%;min-width:0;height:40px;margin:0";
  const strip = time.parentElement!;
  strip.style.cssText = "flex:1 1 100%;display:grid;grid-template-columns:1fr auto;gap:0 8px";
  const title = time.previousElementSibling as HTMLElement;
  title.style.gridArea = "2 / 1 / 3 / -1";
  const number = time.nextElementSibling as HTMLElement;
  number.style.minWidth = "0";

  function describe(at: number, previewing: boolean) {
    const gate = selected === null && at > PICK ? tr(" · 先在第 2 幅选甲乙", " · Choose A or B at 2 first") : "";
    const name = (previewing ? tr("预览 · ", "Preview · ") : "") + titles[at] + gate;
    title.textContent = name;
    number.textContent = `${at + 1} / ${LAST + 1}`;
    if (pending !== undefined || !previewing) time.setAttribute("aria-valuetext", number.textContent + " · " + name);
  }

  function preview(at: number) {
    pending = at;
    time.value = String(at);
    describe(at, true);
  }

  function cancel() {
    pending = undefined;
    time.value = String(goal);
    describe(goal, false);
  }

  function jump() {
    if (pending === undefined) return;
    const at = selected === null ? Math.min(PICK, pending) : pending;
    pending = undefined;
    play.set(false);
    stop(at);
  }

  time.onpointermove = e => {
    if (pending !== undefined || e.buttons || e.pointerType === "touch") return;
    const box = time.getBoundingClientRect();
    const fraction = (e.clientX - box.left - 8) / (box.width - 16);
    describe(Math.round(LAST * Math.max(0, Math.min(1, fraction))), true);
  };
  time.onpointerleave = () => { if (pending === undefined) cancel(); };
  time.onpointercancel = time.onblur = cancel;
  time.onpointerup = time.onchange = jump;
  time.onkeydown = e => {
    const at = pending ?? goal;
    const positions: Record<string, number> = {
      ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1,
      Home: 0, End: LAST, PageDown: 0, PageUp: LAST,
    };
    if (e.key in positions) preview(Math.max(0, Math.min(LAST, positions[e.key])));
    else if (e.key === "Escape") cancel();
    else if (e.key === "Enter" || e.key === " ") jump();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const choices = row(host);
  const pick = segmented<Fan | null>(choices, "", [
    { value: 0, label: tr("追甲", "Follow A") }, { value: 1, label: tr("追乙", "Follow B") },
  ], null, choice => {
    selected = choice;
    update();
    draw();
  });
  const solo = button(choices, "", () => {
    alone = !alone;
    update();
    draw();
  });
  // The last two views are separate observations. The marks A and B
  // belong only to the seven drawings, never to these comparisons.
  const comparisons = row(host, "controls dish-comparisons");
  let contrast: boolean | null = null;
  const compare = segmented<boolean | null>(comparisons, "", [
    { value: null, label: tr("甲和乙", "A and B") },
    { value: true, label: tr("有台阶", "Steps") },
    { value: false, label: tr("没台阶", "No steps") },
  ], null, value => {
    contrast = value;
    update();
    draw();
  });
  const finding = readout(host);
  finding.textContent = tr(
    "研究者另做了测量。有些留在后面的细菌，比先前经过同一处的还耐药。图里的甲、乙不对应这些样本。",
    "Separate tests found higher resistance in some bacteria left behind than in those that had passed the same spot earlier. A and B mark places, not measured samples.",
  );
  host.querySelectorAll<HTMLElement>("button").forEach(b => b.style.minHeight = "40px");
  s.canvas.addEventListener("click", e => {
    if (position < PICK || contrast !== null) return;
    const { x, y, scale } = layout().zoom;
    const [px, py] = stagePoint(s, e);
    const u = (px - x) / scale + detail.x;
    const v = (py - y) / scale + detail.y;
    const hit = art.hit(page(position), u, v);
    if (hit !== null) pick.set(hit);
  });

  function restart() {
    alone = stepping = false;
    selected = null;
    pick.buttons.forEach(b => b.classList.remove("on"));
    stop(0);
  }

  function advance() {
    goal++;
    elapsed = 0;
    if (still) stop(goal);
    else update();
  }

  function stop(at: number) {
    if (contrast !== null) compare.set(null);
    position = goal = at;
    stepping = false;
    if (at === LAST || (at === PICK && selected === null)) play.set(false);
    update();
    draw();
  }

  function update() {
    const end = position === LAST;
    const waiting = position === PICK && selected === null;
    playKey.disabled = waiting;
    next.disabled = waiting;
    next.textContent = end ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next");
    markRestart(next, end);
    if (pending === undefined) cancel();
    choices.style.display = position < PICK || contrast !== null ? "none" : "";
    pick.buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === selected)));
    solo.disabled = selected === null;
    solo.textContent = alone ? tr("看两片", "Show both") : tr("只看这一片", "Just this fan");
    seeComparison.style.display = end && contrast === null ? "" : "none";
    comparisons.style.display = end && contrast !== null ? "" : "none";
    finding.hidden = !end || contrast !== null;
    if (end && contrast !== null) {
      const caption = contrast
        ? tr("另一组对照：有台阶，浅色到了中间。", "Separate comparison. With steps, growth reached the centre.")
        : tr("另一组对照：没台阶，浅色停在两头。", "Separate comparison. Without steps, growth stopped at the ends.");
      out.textContent = caption;
      s.canvas.setAttribute("aria-label", caption);
      return;
    }
    const say = [
      tr("照片里，浅色的菌落从两头往里铺，图里用深色标出空地。", "In the photos, pale patches spread in from both ends. Dark areas mark open space."),
      selected === null
        ? tr("两片扇面还没碰上，挑一片，猜猜它能一直挨着空地吗？", "Pick a fan before they touch. Will yours stay on the open edge?")
        : tr("看你选的这片，粗线描出它和空地交界的地方。", "The thick line marks where your fan meets open space."),
      tr("两片刚碰上，各自还有一大段边挨着空地。", "The fans touch. Each still has a long edge on open space."),
      tr("乙绕了过来，甲挨着空地的边只剩上面一小段。", "B curls around A, leaving only a short stretch of A exposed at the top."),
      selected === 1
        ? tr("顺着乙的粗线往上看，线头就是甲挨着空地的最后一点。", "Follow B’s thick line up to its tip, the last point where A touches open space.")
        : tr("再看甲的上角，挨着空地的只剩这一个点了。", "Only the top corner of A still touches open space."),
      tr("连这一点也被挡住了，甲还在原处，乙已经绕到了它前面。", "That last point is cut off. A is still there, with B now in front of it."),
      tr("乙在前，甲在后，光看位置能知道谁更耐药吗？", "B is out in front, but does that tell us which is more resistant?"),
    ][goal];
    out.textContent = `${goal + 1} / ${LAST + 1} · ${say}`;
    s.canvas.setAttribute("aria-label", selected === null || goal < PICK ? say : tr(
      `放大图里标出了${labels[selected]}。${say}`,
      `The close-up highlights ${labels[selected]}. ${say}`,
    ));
  }

  function layout() {
    const width = Math.min(s.w - 26, (s.h - 73) / (0.5 + detail.h / detail.w));
    const x = (s.w - width) / 2;
    return {
      whole: { x, y: 34, scale: width / 600 },
      zoom: { x, y: 34 + width / 2 + 28, scale: width / detail.w },
    };
  }

  function draw() {
    const { ctx: c, w, h } = s;
    const { whole, zoom } = layout();
    const width = whole.scale * 600;
    const frame = page(position);
    c.fillStyle = C.paper;
    c.fillRect(0, 0, w, h);
    c.lineJoin = c.lineCap = "round";
    if (position === LAST && contrast !== null) {
      const scale = (w - 12) / 520;
      const y = (h - 290 * scale) / 2;
      label(c, tr("另一组对照 · 示意", "Separate comparison · schematic"), w / 2, y - 15, { align: "center", weight: 600 });
      c.save();
      c.translate(6, y);
      c.scale(scale, scale);
      dishPrint(c, contrast ? "steps" : "plain");
      c.restore();
      const result = contrast ? tr("浅色到了中间", "Growth reached the centre") : tr("浅色停在两头", "Growth stopped at the ends");
      label(c, result, w / 2, h - y + 15, { align: "center", weight: 600, size: 14 });
      return;
    }
    label(c, tr("据论文示意", "Schematic"), whole.x, 16, { weight: 600, size: 14 });
    if (frame.index) {
      const key = label(c, tr("上一刻的边", "Earlier edge"), whole.x + width, 16, { align: "right" });
      c.fillStyle = C.ink;
      c.fillRect(whole.x + width - key - 26, 15.4, 20, 1.2);
    }
    const track = position >= PICK ? selected : null;
    const focus = alone ? track : null;
    const texture = art.paint(frame, focus);
    function view(x: number, y: number, scale: number, close: boolean) {
      c.save();
      const box = new Path2D();
      box.roundRect(x, y, width, scale * (close ? detail.h : 300), 5);
      line(c, box, C.ink, 2);
      c.clip(box);
      const d = close ? detail : { x: 0, y: 0, w: 600, h: 300 };
      c.drawImage(texture, d.x, d.y, d.w, d.h, x, y, width, d.h * scale);
      c.translate(x, y);
      c.scale(scale, scale);
      if (close) c.translate(-detail.x, -detail.y);
      art.ink(c, frame, scale, track, focus, close);
      if (!close) {
        c.strokeStyle = wash(C.ink, 0.82);
        c.lineWidth = 2 / scale;
        c.strokeRect(detail.x, detail.y, detail.w, detail.h);
        c.strokeStyle = C.paper;
        c.lineWidth = 1 / scale;
        c.setLineDash([5 / scale, 3 / scale]);
        c.strokeRect(detail.x, detail.y, detail.w, detail.h);
      }
      c.restore();
    }
    view(whole.x, whole.y, whole.scale, false);
    view(zoom.x, zoom.y, zoom.scale, true);
    const focusPanel = el.dataset.lectureStep;
    if (focusPanel === "9" || focusPanel === "10") {
      const close = focusPanel === "10", area = close ? zoom : whole;
      const border = new Path2D();
      border.roundRect(area.x - 3, area.y - 3, width + 6, area.scale * (close ? detail.h : 300) + 6, 7);
      line(c, border, accent, 3);
    }
    label(c, tr("框里放大看", "Close-up"), zoom.x, zoom.y - 14, { weight: 600 });
    const note = !frame.index ? tr("深色是空地", "Dark · open space")
      : track === null ? tr("亮边是新添的", "Pale rim · new area")
      : frame.contact < 80 && track === 0 ? tr("甲 · 已经碰不到空地", "A · no open edge")
      : frame.contact === 80 && track === 0 ? tr("甲 · 最后一点", "A · last point")
      : tr(`${labels[track]} · 挨着空地的边`, `${labels[track]} · open edge`);
    label(c, note, zoom.x + width, zoom.y - 14, { weight: 600, align: "right", color: track === null ? C.inkSoft : accent });
  }

  play.animate(s.canvas, dt => {
    if (pending !== undefined) return;
    if (!stepping && !play.isPlaying()) return;
    if (position < goal) {
      elapsed += dt;
      if (elapsed >= turnSeconds) return stop(goal);
      position = goal - 1 + easeInOut(elapsed / turnSeconds);
      draw();
    } else if (play.read(dt)) advance();
  }, () => stepping && position < goal);
  stop(0);
  next.dataset.action = "advance";
  solo.dataset.action = "solo";
  // A lecturer's uncommitted preview must not block Play after hand-off.
  el.addEventListener("lecture-step", () => {
    if (el.dataset.lectureStep !== undefined) return;
    if (pending !== undefined) cancel();
    draw();
  });
  guide(el, (view, frame, previous) => {
    if (previous < 0) {
      play.set(false);
      pending = undefined;
      stepping = false;
      alone = view === 3;
      pick.set(view === 0 || view >= 9 ? null : view === 2 ? 1 : 0);
      compare.set(view === 7 ? true : view === 8 ? false : null);
    }
    const progress = frame % 100 / 100;
    position = Math.floor(frame / 100) + easeInOut(progress);
    elapsed = turnSeconds * progress;
    goal = Math.ceil(position);
    if (view >= 4 && view <= 6) preview(view);
    update();
    draw();
  });
}

// In the drawing the join is the final outline of A. Compare the outside
// contour to that same curve to find exactly which part still faces grey.
const join = frames[PICK + 1].left;

function curve(x: Float32Array, first = 0, last = 300) {
  const path = new Path2D();
  for (let y = first; y < last; y += 2) path.lineTo(x[y], y);
  path.lineTo(x[last], last);
  return path;
}

function outline(left: Float32Array, right: Float32Array) {
  const west = curve(left), east = curve(right);
  const edge = new Path2D(west);
  edge.addPath(east);
  west.lineTo(0, 300);
  west.lineTo(0, 0);
  west.closePath();
  east.lineTo(600, 300);
  east.lineTo(600, 0);
  east.closePath();
  west.addPath(east);
  return { area: west, edge };
}

const stops = frames.map(f => outline(f.left, f.right));
const west = new Float32Array(301), east = new Float32Array(301);

function contactAt(x: Float32Array) {
  let y = 150;
  while (y > 60 && x[y] > join[y]) y--;
  return y;
}

function page(position: number) {
  const i = Math.ceil(position);
  const a = frames[Math.max(0, i - 1)], b = frames[i];
  const progress = 1 + position - i;
  const start = contactAt(a.left), end = contactAt(b.left);
  for (let y = 0; y <= 300; y++) {
    // Uncover the new arc from bottom to top, so the end of the thick
    // stroke slides along the old rim instead of jumping to its next stop.
    const delay = y < start && y > end ? (start - y) / (start - end) : 0;
    const t = Math.max(0, progress - delay) / (1 - delay);
    west[y] = a.left[y] + (b.left[y] - a.left[y]) * t;
    east[y] = a.right[y] + (b.right[y] - a.right[y]) * progress;
  }
  const contact = contactAt(west);
  // Intersect the rim with the two short straight sides of the cleft.
  let gap = 0;
  while (gap < 10 && west[150 - gap] < join[150] - 3 * gap) gap++;
  const edges = [curve(west, 80, contact - gap), curve(west, contact + gap, 220)];
  return { index: i, now: progress === 1 ? stops[i] : outline(west, east), before: stops[Math.max(0, i - 1)],
    contact, edges, fans: position >= PICK };
}

function artwork(labels: string[]) {
  const field = new Path2D();
  field.rect(0, 0, 600, 300);
  const washTile = plate(600, 300, c => {
    fill(c, field, grey);
    bloom(c, 150, 124, 155, 97, C.machine, 0.58, 260);
    bloom(c, 423, 109, 188, 121, C.ink, 0.36, 702);
    bloom(c, 295, 260, 183, 78, C.water, 0.09, 30);
    grain(c, field, 0.44);
  });
  const stone = document.createElement("canvas");
  stone.width = 600;
  stone.height = 300;
  stone.getContext("2d")!.drawImage(washTile, 0, 0, 600, 300);
  const coast = plate(600, 300, c => {
    fill(c, field, pale);
    bloom(c, 80, 185, 210, 147, C.paper, 0.65, 112);
    bloom(c, 512, 100, 184, 110, C.machine, 0.26, 170);
    const rng = brushRandom(278);
    // Nested arcs and broken lines of pigment, anchored to the paper.
    for (const side of [0, 600]) {
      c.save();
      c.translate(side, 0);
      if (side) c.scale(-1, 1);
      for (let y = -15; y < 340; y += 53 + rng() * 45) {
        const shell = new Path2D();
        const x = 35 + rng() * 26;
        shell.moveTo(x - 46, y - 77);
        shell.bezierCurveTo(x + 44, y - 66, x + 86, y - 5, x + 44, y + 34);
        shell.quadraticCurveTo(x + 7, y + 63, x - 57, y + 44);
        fill(c, shell, wash(C.machine, 0.12));
        line(c, shell, wash(C.ink, 0.3), 1.1);
        for (let j = 0; j < 16; j++) {
          const r = 16 + j * 3.9;
          c.beginPath();
          c.ellipse(x - 6, y - 8, r, r * 0.74, 0.22, -1.4 + rng(), 0.45 + rng());
          c.lineWidth = j % 5 ? 0.65 : 1.3;
          c.strokeStyle = wash(C.ink, j % 5 ? 0.16 : 0.24);
          c.stroke();
        }
      }
      c.restore();
    }
    for (let i = 0; i < 4000; i++) {
      dot(c, 600 * rng(), 300 * rng(), 0.3 + 1.2 * rng(), i % 3 ? wash(C.paper, 0.46) : wash(C.ink, 0.17));
    }
    grain(c, field, 0.46);
  });

  const upper = curve(join, 80, 150);
  upper.lineTo(join[150] - 30, 140);
  upper.quadraticCurveTo(98, 130, 85, 115);
  upper.quadraticCurveTo(101, 92, join[80], 80);
  upper.closePath();
  const lower = curve(join, 60, 150);
  lower.lineTo(join[150] - 30, 160);
  lower.quadraticCurveTo(98, 170, 85, 185);
  lower.quadraticCurveTo(101, 208, join[220], 220);
  lower.lineTo(350, 220);
  lower.lineTo(350, 60);
  lower.closePath();
  const faces = [upper, lower];
  const cuts = faces.map((_, i) => {
    const strokes = new Path2D();
    for (let x = -95; x < 380; x += 6) {
      strokes.moveTo(x, 55);
      strokes.lineTo(x + (i ? 120 : -120), 225);
    }
    return strokes;
  });
  // The two windows share one painted surface. Only the cut-out changes
  // during a turn of the page. Draw the fine lines at screen resolution.
  const paper = stone.cloneNode() as HTMLCanvasElement;
  const print = paper.cloneNode() as HTMLCanvasElement;
  const pigment = print.getContext("2d")!;
  // Scrubbing revisits the same few stills. Keep just one set (about
  // 5 MB at most), regardless of the reader's choice of fan.
  const stills: HTMLCanvasElement[] = [];
  let saved = "";
  function paint(f: ReturnType<typeof page>, focus: Fan | null) {
    const keep = focus === null && f.now === stops[f.index];
    if (keep && stills[f.index]) return stills[f.index];
    const key = `${f.index}/${f.fans}/${focus}`;
    if (saved !== key) {
      saved = key;
      fill(pigment, field, C.paper);
      pigment.save();
      pigment.clip(f.before.area);
      pigment.drawImage(coast, 0, 0, 600, 300);
      pigment.restore();
      if (focus !== null) fill(pigment, field, wash(C.paper, 0.75));
      if (f.fans) faces.forEach((shape, i) => {
        if (focus !== null && focus !== i) return;
        pigment.save();
        pigment.clip(shape);
        if (focus === i) pigment.drawImage(coast, 0, 0, 600, 300);
        fill(pigment, shape, wash(C.paper, 0.23));
        line(pigment, cuts[i], wash(C.ink, 0.47), 0.9);
        pigment.restore();
        pigment.setLineDash([3, 3]);
        line(pigment, shape, wash(C.ink, 0.75), 1.1);
        pigment.setLineDash([]);
      });
    }
    const surface = keep ? stone.cloneNode() as HTMLCanvasElement : paper;
    if (keep) stills[f.index] = surface;
    const c = surface.getContext("2d")!;
    c.drawImage(stone, 0, 0);
    c.save();
    c.clip(f.now.area);
    c.drawImage(print, 0, 0);
    c.restore();
    return surface;
  }
  function ink(c: Pen, f: ReturnType<typeof page>, scale: number, track: Fan | null, focus: Fan | null, close: boolean) {
    if (f.index) line(c, f.before.edge, C.inkSoft, 1 / scale);
    line(c, f.now.edge, C.card, 1.5 / scale);
    if (!f.fans) return;
    if (track !== null && (track === 1 || f.contact > 80)) {
      line(c, f.edges[track], C.paper, 6 / scale);
      line(c, f.edges[track], accent, 3.1 / scale);
    }
    if (f.contact === 80) {
      dot(c, join[80], 80, 6 / scale, C.paper);
      dot(c, join[80], 80, 4 / scale, accent);
    }
    pins.forEach((y, i) => {
      if (focus !== null && focus !== i) return;
      const active = track === i;
      const radius = close ? 12 : active ? 5 : 3;
      dot(c, 135, y, (radius + 1.4) / scale, active ? C.paper : C.ink);
      dot(c, 135, y, radius / scale, active ? accent : C.paper);
      if (close) label(c, labels[i], 135, y, { align: "center", size: 14 / scale, weight: 600,
        color: active ? C.card : C.ink, halo: false });
    });
  }
  function hit(f: ReturnType<typeof page>, x: number, y: number): Fan | null {
    if (!pigment.isPointInPath(f.now.area, x, y)) return null;
    if (pigment.isPointInPath(upper, x, y)) return 0;
    return pigment.isPointInPath(lower, x, y) ? 1 : null;
  }
  return { ink, paint, hit };
}
