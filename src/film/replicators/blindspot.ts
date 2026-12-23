// A hole in the viewer's own eye: into the pupil, out onto a test card that makes
// a dot vanish and a broken line heal, then to the patch of the eye that did it.
import { dot, line, fill, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { tr } from "../../i18n";
import { BRAIN, EYE, along, black, brain, brush, eyeball, iris, lands, lids, sclera, screen, shutters, viewer } from "./blindspot-art";

/** The card's marks. The dot falls on the blind spot from about 3.6 times CROSS to SPOT away. */
const CROSS = 215, SPOT = 745, LEVEL = 205, DOT = 17, GAP = 31, LINE = 560, END = 905, THICK = 14;
const white = mix(C.card, C.paper, .3);

/** When the card turns away and the eye behind it all comes in: a little ahead of its name. */
const reveal = (m: Moments) => m("fill", "你的视网膜上", "One small patch") - .45;

export function paint(c: Pen, t: number, m: Moments) {
  const back = reveal(m);
  if (t < m("dot") + 1) opening(c, t, m);
  else if (t < back) {
    c.fillStyle = white;
    c.fillRect(0, 0, W, H);
    experiment(c, t, m);
  } else explanation(c, t, m);
}

// ---------------------------------------------------------- into the pupil

function opening(c: Pen, t: number, m: Moments) {
  const start = m("hole"), hole = m("hole", "有一个洞", "a hole"), find = m("hole", "我们现在就", "let's find it");
  const inside = m.end("hole") - .7, out = m("dot") - .1;
  c.fillStyle = black;
  c.fillRect(0, 0, W, H);
  if (t < inside) {
    const dive = clamp((t - find) / (inside - find));
    const zoom = lerp(.8, .9, clamp((t - start) / 4)) * 9 ** (dive ** 2.2);
    const pupil = through(t, [find, 106], [find + .8, 150]) + 3.5 * Math.sin(t * 2.6) + 1.5 * Math.sin(t * 6.1);
    // The eye darts, then holds still for the dive.
    const jump = (at: number, x: number) => x * ease(t, at, .07);
    const x = jump(start + .55, -16) + jump(hole + 1.15, 27) + jump(find - .5, -11);
    const y = jump(start + .55, 5) + jump(hole + 1.15, -9) + jump(find - .5, 4);
    camera(c, x * dive, y * dive + 6 * (1 - dive), zoom, () => {
      sclera(c);
      c.save();
      c.translate(x, y);
      iris(c, pupil);
      c.restore();
      if (zoom < 3) lids(c, 0);
    });
    // The hole is at the back of the eye. The black in front is the obvious wrong guess.
    faded(c, during(t, hole + .1, find + .55, .3), () => {
      const text = tr("不是瞳孔", "not the pupil"), look = { size: 34, weight: 650 }, slip = new Path2D();
      const w = say(c, text, 0, 0, { ...look, alpha: 0 }) + 36;
      line(c, "M552 312L700 388", C.paper, 10);
      line(c, "M552 312L700 388", C.ink, 4);
      slip.roundRect(790 - w / 2, 370, w, 58, 10);
      fill(c, slip, C.paper);
      line(c, slip, C.ink, 1.8);
      say(c, text, 790, 400, { ...look, halo: false });
    });
  }
  // The dark opens onto a white card.
  const open = ease(t, inside, out - inside);
  if (!open) return;
  c.save();
  c.beginPath();
  c.arc(W / 2, H / 2, 560 * open, 0, 7);
  c.clip();
  c.fillStyle = white;
  c.fillRect(0, 0, W, H);
  experiment(c, t, m);
  c.restore();
}

// ----------------------------------------------------------- the test card

/** The marks, in the card's own units. `size` enlarges each about its own middle. */
function marks(c: Pen, cross: number, spot: number, broken: number, size = 1) {
  const place = (x: number, draw: () => void) => {
    c.save();
    c.translate(x, LEVEL);
    c.scale(size, size);
    draw();
    c.restore();
  };
  faded(c, cross, () => place(CROSS, () => line(c, "M-22 0H22M0 -22V22", C.ink, 7)));
  faded(c, spot, () => place(SPOT, () => {
    c.fillStyle = C.selfish;
    c.beginPath();
    c.arc(0, 0, DOT, 0, 7);
    c.fill();
  }));
  if (!broken) return;
  // Each half grows away from the gap, so the gap is there from the first.
  c.fillStyle = C.membrane;
  c.fillRect(lerp(SPOT - GAP, LINE, broken), LEVEL - THICK / 2, (SPOT - GAP - LINE) * broken, THICK);
  c.fillRect(SPOT + GAP, LEVEL - THICK / 2, (END - SPOT - GAP) * broken, THICK);
}

function experiment(c: Pen, t: number, m: Moments) {
  const cross = m("dot", "盯住这个十字", "look at the cross"), red = m("dot", "别去看红点", "not at the red dot");
  const swap = m("line", "换成一条断开", "a blue line"), again = m("line", "盯住十字", "Keep looking");
  const nothing = m("fill");
  // The cross is there before the voice asks for it.
  marks(c, 1, ease(t, red - .9, .4) * (1 - ease(t, m("line"), .35)), ease(t, swap - .1, .55));
  for (const at of [cross, again]) faded(c, 1 - ease(t, at + 1.5, .5), () => ring(c, CROSS, LEVEL, 46, 44, ease(t, at + .1, .6), C.inkSoft));
  ring(c, SPOT, LEVEL, 52, 48, ease(t, nothing + .15, .6));

  // How to do it. It has gone before anything has to be lost.
  const cover = m("dot", "捂住左眼", "Cover your left"), near = m("dot", "头慢慢往前凑", "Slowly lean in"), far = m("dot", "再慢慢往后退", "then slowly");
  const quiet = m("dot", "到了某个距离", "At one particular");
  practice(c, during(t, cover + .1, quiet, .5), () => {
    lean(c, through(t, [near, 0], [far - .1, 1], [far, 1], [quiet - .2, .1]), ease(t, cover + .35, .7), ease(t, cross, .5));
    say(c, tr("先离远一点", "Start a little far away"), NOTE, 430, { ...note, alpha: during(t, cover + .5, near + .1, .3) });
    say(c, tr("头慢慢凑近", "Lean in slowly"), NOTE, 430, { ...note, alpha: during(t, near + .1, far + .1, .3) });
    say(c, tr("再慢慢退后", "Then slowly back away"), NOTE, 430, { ...note, alpha: ease(t, far + .1, .3) });
  });
  const back = m("line", "刚才没找到", "If you didn't catch"), once = m("line", "再试一次", "here's another chance"), still = m("line", "到了那个距离", "At that same distance");
  practice(c, during(t, back, still - .1, .5), () => {
    lean(c, through(t, [once, 0], [still - .2, 1]), 1, 1);
    say(c, tr("头慢慢凑近", "Lean in slowly"), NOTE, 430, note);
  });

  // Time to try it. Nothing on the card moves, and nothing comes near the dot.
  for (const [cue, next] of [["dot", "line"], ["line", "fill"]])
    say(c, tr("没找到？暂停，慢慢来", "Not yet? Pause and take your time"), 62, 430, { ...note, size: 36, alpha: during(t, m.end(cue), m(next) + .2, .2) });
}

const note = { size: 30, weight: 600, align: "left", halo: false } as const;
/** Where whoever does it starts, how far the head comes forward, where the screen stands and where the words beside it start. */
const FACE = 100, LEAN = 112, SCREEN = 402, NOTE = 480;

/** Someone in front of a screen, their head `k` of the way towards it, the left eye covered by `cover`, the line of sight `seen` of the way. */
function lean(c: Pen, k: number, cover: number, seen: number) {
  const x = LEAN * k;
  c.save();
  c.translate(SCREEN, 398);
  c.scale(.9, .9);
  screen(c);
  c.restore();
  c.save();
  c.translate(FACE + x, 396 + 2 * k);
  c.rotate(.1 * k);
  viewer(c, cover);
  c.restore();
  sight(c, FACE + x + 20, SCREEN - 11, seen);
}

/** Under the card, what `figure` draws: someone doing it. */
function practice(c: Pen, alpha: number, figure: () => void) {
  if (!alpha) return;
  figure();
  // The card's own white covers them, for see-through people show their insides.
  c.fillStyle = wash(white, 1 - alpha);
  c.fillRect(0, 300, W, H - 300);
}

/** Where the open eye looks. It is the nearer one, so its line of sight passes in front of the hand. */
function sight(c: Pen, from: number, to: number, k: number) {
  if (!k) return;
  c.save();
  c.setLineDash([2, 7]);
  line(c, `M${from} 387L${lerp(from, to, k)} 387`, C.inkSoft, 2.2);
  c.restore();
}

// ------------------------------------------------- the patch that sees nothing

const EX = 610, EY = 262, CARD = 105;
/** The other eye, nearer to its twin than in a real head, and the line down the middle between the two. */
const LY = 692, MIDDLE = (EY + LY) / 2;
/** Where the card stands once both eyes are in view. */
const FAR = -390;
const GROWN = 1.9, BX = 830, BY = MIDDLE - BRAIN.h * GROWN / 2;
const [PX, PY] = lands(EYE.patch);
type Spot = [number, number];

/** An eye in the world: where its middle is and how far it is turned. The left one is the right one's mirror image. */
interface Gaze { x: number; y: number; turn: number; side: 1 | -1 }
/** An eye that looks straight at a mark. */
const gaze = (y: number, side: 1 | -1, at: Spot): Gaze => ({ x: EX, y, turn: Math.atan2(y - at[1], EX - at[0]), side });
/** A place inside an eye, in the world. */
const placed = (e: Gaze, [x, y]: Spot): Spot => {
  const cos = Math.cos(e.turn), sin = Math.sin(e.turn);
  return [e.x + x * cos - y * e.side * sin, e.y + x * sin + y * e.side * cos];
};
/** Paint inside an eye. */
function within(c: Pen, e: Gaze, paint: () => void) {
  c.save();
  c.translate(e.x, e.y);
  c.rotate(e.turn);
  c.scale(1, e.side);
  paint();
  c.restore();
}

function explanation(c: Pen, t: number, m: Moments) {
  const back = reveal(m), dark = m("fill", "感觉不到光", "can't detect"), name = m("fill", "叫盲点", "It's called");
  // The name stands still for two seconds before the camera moves on.
  const both = Math.max(m("fill", "平时", "Normally"), name + 2.2), help = Math.max(m("fill", "两只眼睛", "your other eye"), both + .6), one = m("fill", "现在只剩一只", "With just one eye");
  const mind = m("fill", "大脑", "your brain");
  const turn = ease(t, back, 1.25);
  // One eye until both are in view, then to the brain behind them. Three pictures, each long enough to read.
  const wide = ease(t, both, 1.2) * (1 - ease(t, mind - .1, 1.25));
  const view = (single: number, pair: number, brain: number) =>
    through(t, [both, single], [both + 1.2, pair], [mind - .1, pair], [mind + 1.15, brain]);
  const zoom = Math.exp(view(0, Math.log(.54), 0)), thick = 1 / zoom;
  // Card and eyes seen from above. The dot stays exactly where the right eye has its patch, however far the card is.
  const cross: Spot = [lerp(CARD, FAR, wide), lerp(EY, MIDDLE, wide)];
  const right = gaze(EY, 1, cross), left = gaze(LY, -1, cross);
  const lens = placed(right, [EYE.lens, 0]);
  const seenAt = (angle: number): Spot => [cross[0], lens[1] - (lens[0] - cross[0]) * Math.tan(angle + right.turn)];
  const gap = ease(t, one + .5, .5), spotted = mix(C.selfish, C.inkSoft, gap);
  const spot = seenAt(EYE.patch), scale = (cross[1] - spot[1]) / (SPOT - CROSS);

  c.drawImage(ground(), 0, 0, W, H);
  const cx = view(480, 314, 1010), cy = view(H / 2, 505, 270);
  camera(c, cx, cy, zoom, () => {
    within(c, { ...right, x: EX + 620 * (1 - turn) }, () => eyeball(c));
    const other = ease(t, both, .7) * (1 - ease(t, mind, .8)), shut = ease(t, one, .55);
    faded(c, other, () => {
      faded(c, 1 - .5 * shut, () => within(c, left, () => eyeball(c)));
      within(c, left, () => shutters(c, shut));
    });
    if (t > mind) within(c, right, () => signals(c, t - mind));
    faded(c, ease(t, both, .7), () => {
      c.save();
      c.translate(BX, BY);
      c.scale(GROWN, GROWN);
      brain(c);
      c.restore();
    });

    // The card swings round until we look down on it.
    const grow = scale ** turn, tilt = lerp(1, .8, turn);
    c.save();
    c.translate(lerp(W / 2, cross[0] + (H / 2 - LEVEL) * scale * .8, turn), lerp(H / 2, cross[1] - (W / 2 - CROSS) * scale, turn));
    c.rotate(-turn * Math.PI / 2);
    c.scale(grow, grow * tilt);
    c.translate(-W / 2, -H / 2);
    c.fillStyle = white;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = wash(C.ink, turn);
    c.lineWidth = 2 * thick / grow;
    c.strokeRect(0, 0, W, H);
    // With one eye left, the card is the last one the viewer tried.
    marks(c, 1, ease(t, back + .3, .6) * (1 - gap), Math.max(1 - ease(t, back, .6), gap), lerp(1, 2.3, turn));
    c.restore();

    // All light from this part of the card comes down on the patch.
    const lost = ease(t, dark - .3, .7);
    if (lost) {
      const wedge = new Path2D(), edges = [EYE.patch - EYE.half, EYE.patch + EYE.half];
      for (const [near, far] of [edges.map(seenAt), edges.map(a => placed(right, lands(a)))]) {
        wedge.moveTo(...lens);
        wedge.lineTo(...near);
        wedge.lineTo(...far);
        wedge.closePath();
      }
      fill(c, wedge, wash(C.energy, .22 * lost));
    }
    const first = back + 1, second = help + .15;
    ray(c, t - first, .7, right, cross, C.inkSoft, "seen", thick);
    ray(c, t - first, .7, right, spot, spotted, "lost", thick);
    // The same dot, by way of the other eye, falls where that one can see.
    faded(c, other * (1 - shut), () => ray(c, t - second, .75, left, spot, C.selfish, "seen", thick));

    const alone = 1 - wide, hole = placed(right, [PX + 4, PY + 2]);
    const early = during(t, back + .55, name, .3);
    faded(c, early, () => {
      line(c, `M${EX + 117} ${EY - 113}L${EX + 158} ${EY - 152}`, C.ink, 1.6);
      say(c, tr("视网膜", "Retina"), EX + 163, EY - 162, { size: 27, weight: 600, align: "left" });
    });
    faded(c, ease(t, name, .4) * (1 - ease(t, both, .35)), () => {
      line(c, `M${hole[0] + 4} ${hole[1] + 34}V${hole[1] + 88}`, C.ink, 2);
      say(c, tr("盲点", "Blind spot"), hole[0] + 26, hole[1] + 118, { size: tr("zh", "en") === "zh" ? 54 : 46, weight: 700 });
    });
    say(c, tr("盲点", "Blind spot"), hole[0] - 38, hole[1] + 26, { size: 30, weight: 700, align: "right", color: C.selfish, alpha: ease(t, mind, .4) * alone });
    const named = { size: 25 / zoom, weight: 600, align: "right" as const, alpha: during(t, both + .5, mind + .2, .4) };
    say(c, tr("右眼", "Right eye"), EX - 140, EY - 148, named);
    say(c, tr("左眼", "Left eye"), EX - 140, LY + 156, named);
    if (t > mind) fillingIn(c, t, m);
  });
  const [hx, hy] = placed(right, [PX + 4, PY + 2]), wideness = 25 * zoom ** .8;
  ring(c, W / 2 + (hx - cx) * zoom, H / 2 + (hy - cy) * zoom, wideness, 1.2 * wideness, ease(t, name - .15, .5));
}

/** Trips a second along a ray, and grains on their way at once. */
const PACE = .22, GRAINS = 6;
/** How brightly a cell still shines from the last grain that reached it. */
const caught = (t: number) => 1 - (t * PACE * GRAINS) % 1;

/**
 * Light from a mark through an eye's lens to its back wall, `t` seconds after it sets out and drawn over `over` seconds.
 * Where it is "seen", each grain sets off the seeing layer. Where it is "lost" it lands just as well, and nothing answers.
 */
function ray(c: Pen, t: number, over: number, eye: Gaze, from: Spot, ink: string, end: "seen" | "lost", thick: number) {
  const k = over ? ease(t, 0, over) : 1;
  if (!k) return;
  const lens = placed(eye, [EYE.lens, 0]);
  const angle = eye.side * (Math.atan2(lens[1] - from[1], lens[0] - from[0]) - eye.turn), [wx, wy] = lands(angle);
  const to = placed(eye, [wx * .97, wy * .97]);
  const first = Math.hypot(lens[0] - from[0], lens[1] - from[1]), all = first + Math.hypot(to[0] - lens[0], to[1] - lens[1]);
  const between = (a: Spot, b: Spot, k: number): Spot => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const point = (d: number) => d < first ? between(from, lens, d / first) : between(lens, to, (d - first) / (all - first));
  const p = new Path2D();
  p.moveTo(...from);
  if (k * all > first) p.lineTo(...lens);
  p.lineTo(...point(k * all));
  line(c, p, wash(ink, .75), 2 * thick);
  if (end === "lost" && k === 1) {
    // It lies where it fell, goes grey and is gone.
    const left = caught(t);
    dot(c, ...to, 4.4 * thick, wash(mix(C.dead, ink, left), Math.min(1, 1.6 * left)));
    c.beginPath();
    c.arc(...to, (5 + 9 * (1 - left)) * thick, 0, 7);
    c.strokeStyle = wash(C.paper, .9 * left);
    c.lineWidth = 1.6 * thick;
    c.stroke();
  }
  if (end === "seen" && k === 1) {
    const lit = caught(t), middle = Math.atan2(wy, wx), glow = new Path2D();
    glow.arc(0, 0, 162.5, middle - .085 * thick, middle + .085 * thick);
    within(c, eye, () => line(c, glow, wash(C.energy, lit), 12 * thick ** .5));
  }
  // Grains of light keep arriving.
  c.fillStyle = ink;
  for (let i = 0; i < GRAINS; i++) {
    const d = ((i / GRAINS + t * PACE) % 1) * all;
    if (d > k * all) continue;
    c.beginPath();
    c.arc(...point(d), 3.6 * thick, 0, 7);
    c.fill();
  }
}

// ----------------------------------------------------- the brain fills it in

const VIEW = .7, PW = 556, PH = 300, HOLE = 94 * VIEW, HX = 48 + (SPOT - CROSS) * VIEW;

/** What the rest of the eye reports, on its way down the nerve. */
function signals(c: Pen, t: number) {
  for (let i = 0; i < 7; i++) {
    const k = ((i / 7 + t * .55) % 1);
    const [x, y] = along(k, i % 4 - 1.5);
    c.fillStyle = C.energy;
    c.beginPath();
    c.arc(x, y, 3.4, 0, 7);
    c.fill();
  }
}

function fillingIn(c: Pen, t: number, m: Moments) {
  const mind = m("fill", "大脑", "your brain"), look = m("fill", "周围是什么颜色", "looks at the colors"), over = m("fill", "悄悄把它补上", "quietly paints") - .25;
  // The mended picture stands for a second and a half before the next shot.
  const span = clamp(m("cables") - 1.5 - over, .7, 1.3), done = clamp((t - over) / span);
  say(c, tr("大脑", "Your brain"), 1176, 432, { size: 32, weight: 650, alpha: ease(t, mind + .5, .5) });
  faded(c, ease(t, mind + .45, .5), () => {
    c.save();
    c.translate(906, 84);
    picture(c, done, ease(t, look + .1, .6), ease(t, over + span - .05, .35));
    c.restore();
  });
}

/** What arrives in the brain: the broken line with a hole in it. The brush takes the colours beside the hole (`dip`) and covers it, `done` of the way, then lifts off, `gone` of the way. */
function picture(c: Pen, done: number, dip: number, gone: number) {
  const frame = new Path2D(), hole = new Path2D(), y = PH / 2, thick = THICK * VIEW;
  frame.roundRect(0, 0, PW, PH, 8);
  fill(c, frame, white);
  hole.arc(HX, y, HOLE, 0, 7);
  const band = (from: number, to: number) => {
    c.fillStyle = C.membrane;
    c.fillRect(from, y - thick / 2, to - from, thick);
  };
  c.save();
  c.clip(frame);
  line(c, `M32 ${y}h32m-16 -16v32`, C.ink, 5);
  band(HX - (SPOT - LINE) * VIEW, HX + (END - SPOT) * VIEW);
  c.save();
  c.clip(hole);
  fill(c, hole, mix(C.dead, C.paper, .3));
  const cuts = new Path2D();
  for (let u = -150; u < 150; u += 9) {
    cuts.moveTo(HX + u - 70, y + 70);
    cuts.lineTo(HX + u + 70, y - 70);
  }
  line(c, cuts, wash(C.ink, .35), 1.2);
  // The brush works across, leaving the surroundings behind it.
  const x = HX + lerp(-HOLE - 4, HOLE + 12, done);
  if (done > 0) {
    const p = new Path2D();
    p.moveTo(0, 0);
    for (let v = 0; v <= PH; v += 5) p.lineTo(x + 5 + 4 * Math.sin(v / 9) + 2 * Math.sin(v / 4), v);
    p.lineTo(0, PH);
    fill(c, p, white);
    band(HX - HOLE, x + 5);
  }
  c.restore();
  if (done === 1) band(HX - HOLE - 2, HX + HOLE + 2);
  faded(c, 1 - clamp(2 * done - 1), () => line(c, hole, wash(C.ink, .7), 1.8));
  c.restore();
  line(c, frame, C.ink, 2.2);
  // Then it lifts off to the side and leaves the result alone.
  faded(c, dip * (1 - gone), () => {
    c.save();
    c.translate(40 * gone, -30 * gone);
    const start = HX - HOLE - 16, k = clamp(done * 12);
    c.translate(lerp(start - 34 * (1 - dip), x, k), lerp(y - 34 * (1 - dip), y + 3 * Math.sin(done * 21), k));
    c.scale(1.45, 1.45);
    brush(c, C.membrane, dip);
    c.restore();
  });
}
