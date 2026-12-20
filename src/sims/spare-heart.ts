// A fictional patch of heart muscle, stepped through one action per press.
// Muscle that has just carried a signal rests for a while, so a wave leaves
// a band of resting muscle behind it and can't turn back. A signal that
// circles an old scar can come home to muscle that has already rested, and
// fire it again. Then burns: A leaves room to get round, B closes the gap.
// Last, a second reading of the blurry scan adds a hidden channel, and the
// same burn at B no longer stops the loop.
import { tr } from "../i18n";
import { arrow, button, C, css, label, mix, readout, reducedMotion, row, stepDots, stepText, wash, animate, markRestart } from "./lib";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "./illustration";
import { molecularFigure } from "./molecular-drawing-kit";

type Site = "A" | "B";
const SITES: Record<Site, [number, number]> = { A: [64, 244], B: [210, 244] };
const height = 348;
/** How fast a signal travels, in drawing units per second. */
const SPEED = 140;
/** Seconds a stretch of muscle rests after carrying a signal. */
const REST = 1.5;
const START: [number, number] = [139, 173];

const PATCH = new Path2D("M12 117Q56 105 106 111C178 121 244 105 328 113V326Q257 339 192 331C124 323 75 343 12 327Z");
const SCAR = "M99 219C104 190 143 194 157 201C183 192 195 218 196 243Q195 271 171 277C144 295 104 280 102 264Q88 246 99 219Z";
const RIGHT_SCAR = "M224 229Q225 198 247 198Q268 203 283 199Q306 186 338 198V280Q306 286 285 271Q254 268 236 280Q220 268 224 229Z";
/** The same right-hand scar read as two pieces with living muscle between them. */
const SPLIT_SCAR = "M224 229Q225 198 247 198Q261 212 254 237Q257 274 236 280Q220 268 224 229ZM283 212Q306 186 338 198V280Q306 286 285 271Q277 248 283 212Z";
const BURN: Record<Site, string> = {
  A: "M50 244C50 233 57 229 65 230C74 230 79 236 78 245C78 254 72 259 63 258C55 258 50 252 50 244Z",
  B: "M195 244C195 233 202 229 210 230C219 230 225 236 225 245C224 254 218 259 209 258C201 258 195 252 195 244Z",
};

// Clockwise round the first scar: the east side from the start down to the
// bottom, then the west side back up. Each signal path is sampled by distance.
const ROUTES = {
  entry: "M139 121V173",
  inner: "M139 173C187 173 210 197 210 244C210 289 184 310 139 310",
  toB: "M139 173C184 173 210 191 210 226",
  pastB: "M210 244C210 289 184 310 139 310",
  outer: "M139 173C218 173 268 160 268 215L268 274C268 313 214 310 139 310",
  west: "M139 310C93 310 64 282 64 244C64 202 95 173 139 173",
  aroundA: "M139 310C95 310 74 291 55 273C26 249 31 233 57 213Q87 173 139 173",
};
type Route = keyof typeof ROUTES;

interface Track { pts: { x: number; y: number; a: number }[]; len: number; d: string }
interface Seg { track: Track; t0: number; once?: boolean }
/** One arrangement of paths: when each fires first, and how often the loop comes round (Infinity if it can't). */
interface Circuit { name: string; segs: Seg[]; lap: number; blocked: Route[] }

interface Scene { second: boolean; burn: Site | null; sites: boolean; tracks: Circuit | null }
interface Frame {
  scene: Scene;
  /** Loop time in seconds, when the circling signal is shown. */
  loop?: number;
  /** x of a normal beat's front sweeping across. */
  sweep?: number;
  /** How far the "can't turn back" mark has appeared. */
  stuck?: number;
  /** Seconds since the heart last beat. */
  beat: number;
}

export function mount(el: HTMLElement) {
  const f = molecularFigure(el, height, tr(
    "一块虚构的心肌：信号扫过后留下歇着的心肌，又绕着旧疤打转；试烧 A 和 B 截住它，再换一种读法看同一张扫描。",
    "A fictional patch of heart muscle: a signal leaves resting muscle behind it and circles an old scar. Burns at A and B try to stop it, on two readings of the scan.",
  ));
  const { ctx, host } = f;
  ctx.canvas.style.background = C.paper;
  const still = reducedMotion();
  const controls = row(host);
  const back = button(controls, tr("上一步", "Back"), () => show(step - 1, true));
  const next = button(controls, "", () => show(step === STEPS.length - 1 ? 0 : step + 1), "btn-primary");
  const out = readout(host);
  out.setAttribute("aria-live", "polite");

  const tracks = Object.fromEntries(Object.entries(ROUTES).map(([k, d]) => [k, sample(d)])) as Record<Route, Track>;
  const entry: Seg = { track: tracks.entry, t0: -tracks.entry.len / SPEED, once: true };
  /** East branches set off together from the start; the west side fires when the first one reaches the bottom. */
  function circuit(name: string, east: Route[], dead: Route[], west: Route | null, blocked: Route[] = []): Circuit {
    const arrive = Math.min(...east.map(r => tracks[r].len)) / SPEED;
    const segs: Seg[] = [entry, ...[...east, ...dead].map(r => ({ track: tracks[r], t0: 0 })), ...(west ? [{ track: tracks[west], t0: arrive }] : [])];
    return { name, segs, lap: west ? arrive + tracks[west].len / SPEED : Infinity, blocked };
  }
  const plainLoop = circuit("plain", ["inner"], [], "west");
  const loopA = circuit("A", ["inner"], [], "aroundA");
  const loopB = circuit("B", [], ["toB"], null, ["pastB", "west"]);
  const both = circuit("both", ["inner", "outer"], [], "west");
  const hidden = circuit("hidden", ["outer"], ["toB"], "west", ["pastB"]);
  const before = { second: false, burn: null, sites: false, tracks: null } satisfies Scene;
  const lapBeat = (k: Circuit, t: number) => t < 0 ? Infinity : t % k.lap;
  const sweepFrom = 14;
  const stop = 250;
  const pause = 0.5;

  const STEPS: { title: string; text: string; seconds: number; frame: (t: number) => Frame }[] = [
    {
      title: tr("一小片心肌", "A patch of heart muscle"),
      text: tr("这是虚拟心脏上的一小片心肌，带着两块旧疤。旧疤不传电。先看平时的一跳。",
        "This is a patch of muscle from the virtual heart, with two old scars in it. Scars can't conduct. First, an ordinary beat."),
      seconds: 0,
      frame: () => ({ scene: before, beat: Infinity }),
    },
    {
      title: tr("正常的一跳", "A normal beat"),
      text: tr("平时，一阵电信号从左往右扫过心肌，心肌收缩一回。信号身后留下一片刚传过电、还在歇着的心肌（淡蓝），要过一会儿才能再传。所以信号回不了头。",
        "Normally a wave of electrical signal sweeps across the muscle from left to right, and the muscle contracts once. Behind it lies a band that has just fired and is still resting (pale blue). It can't carry a signal again yet, so the wave can't turn back."),
      seconds: 2.5,
      frame: t => {
        const s = t * 2.5, travel = (stop - sweepFrom) / SPEED;
        return { scene: before, sweep: sweepFrom + SPEED * Math.min(s, travel), stuck: Math.max(0, Math.min(1, (s - travel) / 0.4)), beat: s };
      },
    },
    {
      title: tr("绕着旧疤走", "Round the old scar"),
      text: tr("这回出了岔子：一支信号从左边那块旧疤旁的起点出发，只往一个方向，贴着疤痕绕了过去。它身后照样拖着一段歇着的心肌。",
        "This time something goes wrong. A signal sets off from the start beside the left-hand scar, in one direction only, and travels round it, trailing its own band of resting muscle."),
      seconds: 2.6,
      frame: t => ({ scene: { ...before, tracks: plainLoop }, loop: -0.3 + 2.6 * t, beat: Infinity }),
    },
    {
      title: tr("回来时，已经歇好了", "Back to rested muscle"),
      text: tr("绕一圈要走一阵。等信号回到起点，那里早歇好了，于是又传一次，再绕一圈。每绕一圈，就催着心脏多跳一下。跳得太急，血还没灌满就往外挤。",
        "A lap takes a while. By the time the signal gets back to the start, the muscle there has rested, so it fires again and goes round again. Every lap pushes the heart into another beat, too fast for it to fill with blood."),
      seconds: 2 * plainLoop.lap + 0.3 - 2.3,
      frame: t => {
        const time = 2.3 + (2 * plainLoop.lap + 0.3 - 2.3) * t;
        return { scene: { ...before, tracks: plainLoop }, loop: time, beat: lapBeat(plainLoop, time) };
      },
    },
    {
      title: tr("试烧 A", "Try a burn at A"),
      text: tr("烧过的地方不传电。先试烧 A：A 的左边还有空，信号从旁边绕过去，照样打转。",
        "Burnt muscle can't conduct. Try a burn at A first. There's room to the left of A, so the signal goes around it and keeps circling."),
      seconds: pause + loopA.lap + 0.3,
      frame: t => {
        const time = (pause + loopA.lap + 0.3) * t - pause;
        return { scene: { second: false, burn: "A", sites: true, tracks: loopA }, loop: time, beat: lapBeat(loopA, time) };
      },
    },
    {
      title: tr("改烧 B", "Burn B instead"),
      text: tr("撤销 A，改烧 B。B 正好堵住两块疤之间的窄路，打转的信号绕不过去，停住了。正常的一跳照样从左往右扫过去。",
        "Undo A and burn B instead. B closes the narrow gap between the two scars, so the circling signal can't get round and stops. A normal beat still sweeps across."),
      seconds: 4.4,
      frame: t => {
        const s = 4.4 * t, loopEnd = pause + 1.6;
        const scene: Scene = { second: false, burn: "B", sites: true, tracks: loopB };
        if (s < loopEnd) return { scene, loop: s - pause, beat: Infinity };
        return { scene, loop: s - pause, sweep: sweepFrom + SPEED * Math.min(s - loopEnd, (stop + 40 - sweepFrom) / SPEED), beat: s - loopEnd };
      },
    },
    {
      title: tr("换种读法", "Another reading"),
      text: tr("可扫描图上，疤痕边缘很模糊。换种读法：右边那块疤中间，也许还藏着一缕能传电的心肌。B 没烧，两条路都通，信号照样一圈圈地绕，心跳跟刚才一样，看不出分别。",
        "But the scan is blurry at the scar's edge. Read it another way: a sliver of living muscle may run through the right-hand scar. With B unburnt both routes are open. The signal circles as before and the heart races just the same, so you can't tell the two apart."),
      seconds: pause + both.lap + 1.1,
      frame: t => {
        const time = (pause + both.lap + 1.1) * t - pause;
        return { scene: { second: true, burn: null, sites: true, tracks: both }, loop: time, beat: lapBeat(both, time) };
      },
    },
    {
      title: tr("再烧 B", "Burn B again"),
      text: tr("在这种读法下再烧 B。这回信号从藏着的那条路绕了回来，还在打转。做消融前，得再查查这里。",
        "Burn B again on this reading. Now the signal gets back by the hidden route and keeps circling. That's the spot to check again before the procedure."),
      seconds: pause + hidden.lap + 1.1,
      frame: t => {
        const time = (pause + hidden.lap + 1.1) * t - pause;
        return { scene: { second: true, burn: "B", sites: true, tracks: hidden }, loop: time, beat: lapBeat(hidden, time) };
      },
    },
  ];

  const scenes = new Map<string, { image: HTMLCanvasElement; holes: Path2D }>();
  const heartImage = plate(100, 104, heart);
  let step = 0, progress = 1, last = "";

  function show(i: number, jump = false) {
    step = i;
    progress = still || jump || !STEPS[i].seconds ? 1 : 0;
    back.disabled = i === 0;
    next.textContent = i === STEPS.length - 1 ? tr("↺ 从头看", "↺ Start over") : tr("下一步", "Next step");
    markRestart(next, i === STEPS.length - 1);
    f.redraw();
  }

  function scene(s: Scene) {
    const key = `${s.second} ${s.burn} ${s.sites} ${s.tracks?.name}`;
    let made = scenes.get(key);
    if (!made) {
      // Muscle that can't conduct: the scars, and a burn.
      const holes = new Path2D();
      holes.rect(0, 0, 340, height);
      holes.addPath(new Path2D(SCAR));
      holes.addPath(new Path2D(s.second ? SPLIT_SCAR : RIGHT_SCAR));
      if (s.burn) holes.addPath(new Path2D(BURN[s.burn]));
      made = { image: illustration(s), holes };
      scenes.set(key, made);
    }
    return made;
  }

  f.drawWith(() => {
    const now = STEPS[step];
    const fr = now.frame(still ? 1 : progress);
    const { image, holes } = scene(fr.scene);
    ctx.drawImage(image, 0, 0, 340, height);
    // The heart gives a quick squeeze each time the patch fires.
    const squeeze = fr.beat < 0.4 ? Math.sin(Math.PI * fr.beat / 0.4) : 0;
    ctx.save();
    ctx.translate(55, 62);
    ctx.scale(1 + 0.07 * squeeze, 1 + 0.07 * squeeze);
    ctx.drawImage(heartImage, -55, -62, 100, 104);
    ctx.restore();
    label(ctx, now.title, 115, 22, { size: 15, weight: 600, halo: false });
    stepDots(ctx, step + 1, STEPS.length, 151, 44);
    if (fr.loop !== undefined && fr.scene.tracks) loop(ctx, fr.scene.tracks, fr.loop);
    if (fr.sweep !== undefined) sweep(ctx, fr.sweep, holes);
    if (fr.stuck) {
      ctx.globalAlpha = fr.stuck;
      const x = fr.sweep! - 12;
      arrow(ctx, x, 165, x - 40, 165, C.ink, 2);
      line(ctx, `M${x - 50} 159l10 12m0 -12l-10 12`, C.ink, 2.2);
      label(ctx, tr("回不去", "Can't go back"), x - 58, 165, { size: 12, weight: 600, align: "right" });
      ctx.globalAlpha = 1;
    }
    const text = `${stepText(step + 1, STEPS.length)} · ${now.text}`;
    if (text !== last) out.textContent = last = text;
  });

  show(0);
  animate(host, dt => {
    if (progress >= 1) return;
    progress = Math.min(1, progress + dt / STEPS[step].seconds);
    f.redraw();
  });
}

/** Seconds since this point last fired; Infinity if it hasn't yet. */
function since(seg: Seg, d: number, t: number, lap: number) {
  const fired = seg.t0 + d / SPEED;
  if (t < fired) return Infinity;
  return seg.once || !isFinite(lap) ? t - fired : (t - fired) % lap;
}

/** The circling signal: a bright front and a fading band of resting muscle behind it. */
function loop(c: Pen, k: Circuit, t: number) {
  c.save();
  c.lineCap = "butt";
  c.strokeStyle = C.electron;
  c.lineWidth = 8;
  const fronts: Track["pts"] = [];
  for (const seg of k.segs) {
    const { pts, len } = seg.track;
    const gap = len / (pts.length - 1);
    let front = -1, best = 0.12;
    for (let i = 0; i < pts.length - 1; i++) {
      const rest = since(seg, i * gap, t, k.lap);
      if (rest < best) { best = rest; front = i; }
      if (rest >= REST) continue;
      c.globalAlpha = 0.62 * (1 - rest / REST);
      c.beginPath();
      c.moveTo(pts[i].x, pts[i].y);
      c.lineTo(pts[i + 1].x, pts[i + 1].y);
      c.stroke();
    }
    if (front >= 0) fronts.push(pts[front]);
  }
  c.restore();
  for (const p of fronts) wave(c, p.x, p.y, p.a);
}

/** A normal beat's front crossing the whole patch, clipped to muscle that conducts. */
function sweep(c: Pen, x: number, holes: Path2D) {
  c.save();
  c.clip(PATCH);
  c.clip(holes, "evenodd");
  const tail = x - REST * SPEED;
  const band = c.createLinearGradient(tail, 0, x, 0);
  band.addColorStop(0, wash(C.electron, 0));
  band.addColorStop(1, wash(C.electron, 0.62));
  c.fillStyle = band;
  c.fillRect(tail, 100, x - tail, 245);
  const front = `M${x} 104Q${x + 9} 222 ${x} 342`;
  line(c, front, C.paper, 6);
  line(c, front, C.electron, 3);
  for (const y of [150, 196, 252, 304]) wave(c, x + 3, y, 0);
  c.restore();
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

function sample(d: string): Track {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const len = path.getTotalLength();
  const n = Math.max(8, Math.round(len / 3));
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const p = path.getPointAtLength(len * i / n);
    const q = path.getPointAtLength(Math.min(len, len * i / n + 1));
    const o = path.getPointAtLength(Math.max(0, len * i / n - 1));
    return { x: p.x, y: p.y, a: Math.atan2(q.y - o.y, q.x - o.x) };
  });
  return { pts, len, d };
}

function illustration(s: Scene) {
  return plate(340, height, c => {
    c.fillStyle = C.paper; c.fillRect(0, 0, 340, height);
    line(c, "M60 77L14 116M81 77L173 113", C.inkSoft, 0.9);
    arrow(c, 115, 66, 133, 66, C.electron, 2.4);
    label(c, tr("电信号", "Signal"), 140, 66, { halo: false });
    const resting = c.createLinearGradient(200, 0, 218, 0);
    resting.addColorStop(0, wash(C.electron, 0.08));
    resting.addColorStop(1, wash(C.electron, 0.62));
    c.fillStyle = resting;
    c.fillRect(200, 61, 18, 10);
    label(c, tr("歇着的心肌", "Resting muscle"), 225, 66, { halo: false });
    const key = new Path2D(); key.ellipse(209, 88, 9, 6, -0.25, 0, Math.PI * 2);
    scar(c, key);
    label(c, tr("旧疤痕", "Old scar"), 225, 88, { halo: false });
    muscle(c, s.second);
    if (s.tracks) {
      // Faint guides for the paths the signal can take; dashes past a burn.
      for (const seg of s.tracks.segs.slice(1)) line(c, seg.track.d, wash(C.inkSoft, 0.4), 1.2);
      c.setLineDash([3, 5]);
      for (const r of s.tracks.blocked) line(c, ROUTES[r], wash(C.inkSoft, 0.55), 1.3);
      c.setLineDash([]);
      dot(c, START[0], START[1], 3.2, C.ink);
      label(c, tr("起点", "Start"), START[0] - 9, START[1] - 10, { size: 12, align: "right" });
    }
    if (s.second) label(c, tr("藏着的路", "Hidden path"), 296, 316, { size: 11, weight: 600, align: "center" });
    if (!s.sites) return;
    for (const name of ["A", "B"] as const) {
      const [x, y] = SITES[name];
      if (name === s.burn) {
        const burnt = new Path2D(BURN[name]);
        fill(c, burnt, mix(C.ink, C.dead, 0.3));
        grain(c, burnt, 0.6);
        line(c, burnt, C.ink, 1.5);
      } else {
        dot(c, x, y, 13, C.paper);
        c.lineWidth = 1.8; c.strokeStyle = C.ink; c.stroke();
      }
      label(c, name, x, y, { size: 15, weight: 700, color: name === s.burn ? C.paper : C.ink, align: "center", halo: false });
    }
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
  const rose = css("--cell");
  fill(c, PATCH, mix(C.paper, rose, 0.42));
  c.save(); c.clip(PATCH);
  bloom(c, 55, 195, 135, 126, rose, 0.39, 63);
  bloom(c, 258, 293, 127, 144, rose, 0.52, 37);
  bloom(c, 182, 125, 123, 57, C.paper, 0.58, 12);
  grain(c, PATCH, 0.38);
  const fibres = new Path2D(), rng = brushRandom(92);
  for (let i = 0; i < 47; i++) {
    const y = 112 + 5 * i;
    fibres.moveTo(8, y);
    fibres.bezierCurveTo(82, y - 13 + rng() * 8, 129, y + 16, 205, y);
    fibres.quadraticCurveTo(289, y - 12 + rng() * 7, 335, y - 5);
  }
  hatch(c, PATCH, fibres, wash(C.selfish, 0.23));
  scar(c, new Path2D(SCAR));
  scar(c, new Path2D(second ? SPLIT_SCAR : RIGHT_SCAR));
  c.restore();
  line(c, PATCH, wash(C.selfish, 0.55), 1);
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
  const ring = new Path2D(); ring.arc(70, 69, 12, 0, Math.PI * 2);
  line(c, ring, C.paper, 4);
  line(c, ring, C.ink, 1.5);
}
