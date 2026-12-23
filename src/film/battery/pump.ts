// The staircase in the membrane: electrons go down it, pumps lift protons out, and
// the water behind the dam gets deep. Then the oxygen stops coming, and from the
// last pump back to the first everything jams.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { SYNTHASE_EXIT, atp, crowd, electron, membrane, oxygen, proton, pump, pumpGap, riding, synthase, synthaseGap, water } from "../membrane";
import { breather, ledge, meal, paintedDam, reservoir, staircase, tag } from "./pump-art";
import { BREATH, DOCK, MOUTH, PUMPS, RE, RP, SIZE, THICK, TURBINE, WHEEL, Y, along, lerp2, piled, running, seat, stroke, type Run, type Spot } from "./pump-run";

const STATIONS = [1, 2, 3] as const;

/** A place to look at, and how near. */
interface View { x: number; y: number; zoom: number }
/** The first pump alone with its step of the staircase; the whole staircase; the turbine under its water; everything. */
export const ONE: View = { x: PUMPS[0] - 45, y: Y + 3, zoom: 2.5 };
const ROW: View = { x: 335, y: 238, zoom: 1.28 }, WHEELHOUSE: View = { x: 716, y: 334, zoom: 1.5 }, ALL: View = { x: W / 2, y: H / 2, zoom: 1 };
/** From one view to another so that one point of the picture keeps still. */
const between = (a: View, b: View, k: number): View => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), zoom: 1 / lerp(1 / a.zoom, 1 / b.zoom, k) });

/** The words everything in the first two lines waits for. */
function marks(m: Moments) {
  return {
    step: m("pump", "这一级", "one step"), walks: m("pump", "电子走过来", "As an electron"), works: m("pump", "就带动一座泵", "it works a pump"),
    opens: m("pump", "朝里的门开着", "The inner gate"), enters: m("pump", "进来一个质子", "and in comes a proton"), plus: m("pump", "就是那种带正电", "a tiny particle"),
    shuts: m("pump", "这扇门关上", "That gate shuts"), outer: m("pump", "朝外的门才打开", "and only then"),
    out: m("pump", "质子就被送到", "and the proton is out"), both: m("pump", "两扇门", "The two gates"), leak: m("pump", "要不然", "If they did") + .3,
    back: m("pump", "往外送质子的泵", "Along the whole staircase"), three: m("pump", "有三座", "three pumps send"),
    dam: m("dam"), piles: m("dam", "外面的质子", "Outside"), likened: m("dam", "像不像", "Doesn't it look"),
    named: m("dam", "膜上真有一台涡轮", "this one really has"), keep: m("dam", "一直在给水坝", "What keeps") - .15, food: m("dam", "就是你吃的饭", "the food you eat"),
    block: m("block"),
  };
}
type Marks = ReturnType<typeof marks>;

/** Protons just outside the first pump, seen only from close by, and what would become of them if both gates opened. */
const BESIDE = crowd(12, 11, { x0: 30, y0: 188, x1: 312, y1: 206 });
/** Protons further off, and the few inside. */
const FAR = crowd(21, 90, { x0: -10, y0: 14, x1: 970, y1: 236 });
const INSIDE = crowd(9, 7, { x0: 210, y0: 446, x1: 500, y1: 504 });

export function paint(c: Pen, t: number, m: Moments) {
  const run = running(m), k = marks(m);
  const block = k.block, above = m("block", "上面的走不下来", "The ones above");
  const bottom = m("block", "最底下的电子", "Nobody takes"), stop = m("block", "泵也就停了", "and the pumps stop");
  const dry = m("block", "水坝很快就空了", "the dam soon"), so = m("block", "所以", "That's why"), over = m.end("block");

  const eye = (): View => {
    // Behind the painted dam the view jumps to the turbine.
    if (t < (k.likened + k.named) / 2) return between(ONE, ROW, ease(t, k.back - .1, clamp(k.three - k.back + .1, 1.3, 2)));
    if (t < k.food + 1) return between(WHEELHOUSE, ALL, ease(t, k.keep, clamp(k.food - k.keep + .2, 1.1, 1.8)));
    const zoom = through(t, [block + .2, 1], [bottom + .5, 1.6], [above - .15, 1.6], [above + 1.6, 1], [so - .2, 1], [over + .4, 1.22]);
    // The point looked at follows the zoom, so that a camera move never swings.
    const look = (x: number, y: number, z: number): View => {
      const near = clamp((1 - 1 / zoom) / (1 - 1 / z));
      return { x: lerp(W / 2, x, near), y: lerp(H / 2, y, near), zoom };
    };
    return t < above + 1.6 ? look(532, 330, 1.6) : look(545, 318, 1.22);
  };
  const { x: cx, y: cy, zoom } = eye();
  const on = (x: number, y: number): Spot => [W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom];

  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, cx, cy, zoom, () => scene(c, t, m, run, k));

  const imagined = imagining(t, k);
  if (imagined > 0) camera(c, cx, cy, zoom, () => bothOpen(c, t, k.leak, imagined));

  // Once the reservoir has run dry, colour drains away from the right, but the electrons that are stuck keep theirs, and so does the empty place they wait for.
  if (t > stop - .3) {
    const front = lerp(1240, -260, clamp((t - dry - 1.3) / 2.2));
    const veil = c.createLinearGradient(front - 240, 0, front + 240, 0);
    veil.addColorStop(0, wash("#808080", 0));
    veil.addColorStop(1, wash("#808080", .94));
    c.save();
    c.globalCompositeOperation = "saturation";
    c.fillStyle = veil;
    c.fillRect(0, 0, W, H);
    c.restore();
    const dusk = .2 * ease(t, dry + 1.3, 2.2) + .42 * ease(t, so - .6, over - so + .8);
    const [dx, dy] = on(DOCK[0] + 22, DOCK[1] - 50), light = c.createRadialGradient(dx, dy, 60, dx, dy, 620);
    const ink = mix(C.ink, "#0b1418", .6);
    light.addColorStop(0, wash(ink, .42 * dusk));
    light.addColorStop(.3, wash(ink, .95 * dusk));
    light.addColorStop(1, wash(ink, Math.min(1, 1.25 * dusk)));
    c.fillStyle = light;
    c.fillRect(0, 0, W, H);
    camera(c, cx, cy, zoom, () => electrons(c, t, run, "stuck"));
    camera(c, cx, cy, zoom, () => emptyPlace(c, .8));
  }
  labels(c, t, m, run, k, on);
  // For a moment the crowd is the water of a real dam.
  const likeness = during(t, k.likened - .1, k.named + .15, .45);
  if (likeness > 0) {
    paintedDam(c, t, likeness, .35 * ease(t, k.likened + .5, .8) + .65 * ease(t, k.likened + 1.2, 1.1));
    tag(c, tr("水坝", "A dam"), 160, 322, ease(t, m("dam", "一座水坝", "like a dam") - .1, .35) * likeness, { size: 54, serif: true });
  }
}

/** While the voice supposes that both gates were open. */
const imagining = (t: number, k: Marks) => ease(t, k.leak, .4) * (1 - ease(t, k.back - .35, .4));

/** The membrane with everything in it, in the units of the wide view. */
function scene(c: Pen, t: number, m: Moments, run: Run, k: Marks) {
  const { back, block } = k, stop = m("block", "泵也就停了", "and the pumps stop");
  const calm = run.stir(t), level = run.level(t), rise = run.rise(t);
  // From close by, only what the voice speaks of is there. The turbine is not seen before it has its name.
  const wide = ease(t, back - .1, .8), turbine = t > (k.likened + k.named) / 2;

  reservoir(c, level, rise, t);
  c.fillStyle = wash(C.membrane, .1);
  c.fillRect(-90, Y, W + 180, H - Y);
  const far = level * FAR(0).length;
  FAR(calm * .7).forEach(([x, y], i) => faded(c, .5 * wide * clamp(far - i), () => proton(c, x, piled(y, rise), 5.4)));
  run.outside(t).forEach(([x, y], i) => faded(c, i < run.few ? wide : 1, () => proton(c, x, y, RP)));
  // Others are already outside where the first one comes out: they drift down into the picture.
  const joined = k.out + .5;
  if (t > joined && wide < 1) faded(c, 1 - wide, () => BESIDE(t).forEach(([x, y], i) => proton(c, x, y - 90 * (1 - ease(t, joined + .07 * i, 1.1)), RP)));
  for (const [x, y] of INSIDE(calm)) faded(c, wide, () => proton(c, x, y, RP));

  membrane(c, { x0: -90, x1: 1090, y: Y, thick: THICK, t: calm, gaps: [...PUMPS.map(x => pumpGap(x, THICK)), ...turbine ? [synthaseGap(TURBINE, THICK)] : []] });
  if (turbine) {
    synthase(c, TURBINE, Y, WHEEL, { turn: run.turn(t), load: riding(run.turn(t)) });
    for (const at of run.drops) if (t > at && t < at + 1) drop(c, t - at, at);
    for (const at of run.made) if (t > at && t < at + 2.2) release(c, t - at, at);
  }

  // The staircase lies in the membrane. As the view opens it rises over the pumps, and one electron goes down all of it.
  const lift = ease(t, back + .1, 1.3), lit = ease(t, k.step - .1, .9), stairs = 1 - ease(t, k.piles - .5, .5);
  if (stairs > 0) staircase(c, stairs, lift > 0 ? place(t, run) : undefined, { lift, lit });
  // An electron that leaves the first pump goes through it, behind the front that is cut open.
  if (t < back) electrons(c, t, run, "behind");

  PUMPS.forEach((x, i) => {
    const raw = run.stage(i, t);
    // A pump that is stuck strains for a while.
    const held = run.electrons.some(e => e.stuck !== undefined && t > e.stuck + .3 && e.at(t)?.[0] === seat(i)[0]);
    const strain = held ? .05 * Math.sin(t * 19 + i) * (1 - ease(t, stop, .5)) : 0;
    const { inner, outer } = stroke(raw + strain);
    // The first one makes way for its imagined self.
    faded(c, i ? 1 : 1 - ease(imagining(t, k), .6, .4), () => pump(c, x, Y, SIZE, { inner, outer, station: STATIONS[i] }));
  });
  if (lift < 1) faded(c, 1 - ease(lift, 0, .25), () => ledge(c, 1, lit, lift));
  for (const s of run.strokes) passenger(c, t, run, s, k);

  breaths(c, t, run);
  // The bowl goes before the camera comes near and cuts it.
  meal(c, t, ease(t, k.food - .1, .5) * (1 - ease(t, block - .1, .45)));
  const mouth = m("dam", "和你吸的气", "and the air you breathe");
  breather(c, t, ease(t, mouth - .1, .5) * (1 - ease(t, block + 1.1, .9)), 1 - ease(t, block, .6));
  electrons(c, t, run, t < back ? "front" : "all");
}

/** Where the electron that goes down the whole staircase is on it: how far along, and how far down the step it is at. */
function place(t: number, run: Run) {
  const here = run.lead.at(t);
  if (!here && t > run.touchdown - .5) return { x: 640, down: 1 };
  if (!here) return;
  if (here[0] < seat(2)[0] - .5 || here[1] <= seat(2)[1] + .5) {
    const i = PUMPS.findIndex((_, n) => Math.abs(here[0] - seat(n)[0]) < .5);
    return { x: here[0], down: i >= 0 ? ease(run.stage(i, t) - (i ? 0 : 9), .62, .85) : 0 };
  }
  return { x: through(t, [run.touchdown - .4, seat(2)[0] + 1], [run.touchdown + .1, 640]), down: 1 };
}

/** The proton of one stroke, from the water inside to the mouth outside. From there it belongs to the reservoir. */
function passenger(c: Pen, t: number, run: Run, s: Run["strokes"][number], { back, plus, shuts }: Marks) {
  const near = t < back, watched = s.i === 0 && s.base === 3;
  const x = PUMPS[s.i], slow = watched ? 1.1 : .75, from = s.takes - slow;
  if (t < from || t >= s.leaves) return;
  const side = s.base % 2 ? 1 : -1;
  if (t < s.takes) {
    const k = ease(t, from, slow - .02);
    faded(c, clamp((t - from) / .25), () => proton(c, lerp(x + 44 * side, x, k), lerp(Y + MOUTH + (near ? 34 : 78), Y + MOUTH, k), RP));
    return;
  }
  proton(c, x, Y + MOUTH * (1 - stroke(Math.min(run.stage(s.i, t), s.base + 2.99) - s.base).proton), RP * (watched ? 1 + .28 * during(t, plus, shuts, .4) : 1));
}

const exit = SYNTHASE_EXIT.map(([x, y]): Spot => [TURBINE + x * WHEEL, Y + y * WHEEL]);
/** A proton that has been round the wheel comes out inside. */
function drop(c: Pen, d: number, seed: number) {
  const p = d < .25 ? along(exit, d / .25) : lerp2(exit[2], [exit[2][0] + 30 * Math.sin(seed * 9) - 14, exit[2][1] + 90], (d - .25) / .75);
  faded(c, clamp((1 - d) / .45), () => proton(c, ...p, RP * .9));
}

/** The ATP that the pocket on the right lets go of, once in every turn. */
function release(c: Pen, d: number, seed: number) {
  const out = ease(d, 0, .6), away = clamp((d - .4) / 1.8);
  faded(c, clamp(d * 6) * clamp((2.2 - d) / .6), () =>
    atp(c, TURBINE + 62 + 48 * out + 16 * away, Y + 186 - 22 * out - 84 * away + 3 * Math.sin(3 * d + seed), lerp(8, 17, out)));
}

/** All of them; or only those that are `stuck`, once the rest of the picture has lost its colour; or, close by, what of them is behind the first pump and what in front. */
function electrons(c: Pen, t: number, run: Run, which: "all" | "stuck" | "behind" | "front") {
  for (const e of run.electrons) {
    if (which === "stuck" && !(e.stuck !== undefined && t > e.stuck)) continue;
    const p = e.at(t);
    if (!p) continue;
    const past = p[0] - seat(0)[0];
    if (which === "behind" && past <= 0) continue;
    if (which === "front" && past >= 16) continue;
    // Those that the eye follows by themselves are a little larger.
    const r = run.electrons.indexOf(e) < 3 ? 12 : RE;
    const shake = e.stuck !== undefined && t > e.stuck ? 1.1 * Math.sin(t * 17 + p[0]) : 0;
    faded(c, which === "front" ? clamp(1 - past / 16) : 1, () => {
      c.beginPath();
      c.arc(p[0] + shake * .6, p[1], r + 2.6, 0, 7);
      c.fillStyle = wash(C.card, .9);
      c.fill();
      electron(c, p[0] + shake * .6, p[1], r);
    });
  }
}

/** Radius of an oxygen atom. */
const O2 = 12.5;
/** Oxygen waiting under the last pump: four electrons, and it leaves as two waters. Later, only its empty place. */
function breaths(c: Pen, t: number, run: Run) {
  for (const { comes, lands, leaves, breathed } of run.oxygens) {
    const from: Spot = breathed ? [BREATH[0] - 34, BREATH[1] - 6] : [610, 580], over = breathed ? .8 : 1.1;
    if (t < comes) continue;
    if (t < leaves) {
      const [x, y] = comes < -1e8 ? DOCK : lerp2(from, DOCK, ease(t, comes, over));
      const hit = lands.reduce((a, at) => a + (t > at ? Math.exp(-(t - at) * 7) : 0), 0);
      oxygen(c, x, y + 2 * hit, O2 * (1 + .16 * hit), { angle: .16 * Math.sin(t * 1.7) });
    } else if (lands.length === 4 && t < leaves + 1.5) {
      const d = (t - leaves) / 1.5;
      faded(c, 1 - ease(d, .5, .5), () => {
        for (const s of [-1, 1]) water(c, DOCK[0] + s * (10 + 24 * d) - 46 * d, DOCK[1] + 96 * d ** 1.3, 8.6, { angle: s * d });
      });
    }
  }
  emptyPlace(c, ease(t, run.lastLanding + .5, .5));
}

/** Where oxygen should be. */
function emptyPlace(c: Pen, k: number) {
  faded(c, k, () => {
    c.setLineDash([5, 5]);
    const d = new Path2D(), a = Math.acos(.82), [x, y] = DOCK;
    d.arc(x - .82 * O2, y, O2, a, 2 * Math.PI - a);
    d.arc(x + .82 * O2, y, O2, Math.PI + a, Math.PI - a);
    d.closePath();
    fill(c, d, wash(C.paper, .75));
    line(c, d, C.selfish, 2.8);
  });
}

/** What a working pump never does: both gates open, and the protons outside pour back in. */
function bothOpen(c: Pen, t: number, leak: number, k: number) {
  const x = PUMPS[0], open = ease(t, leak + .15, .45);
  c.fillStyle = wash(C.paper, .62 * k);
  c.fillRect(-100, 0, 700, H);
  faded(c, k, () => pump(c, x, Y, SIZE, { inner: 1, outer: open, station: 1, broken: true }));
  faded(c, k, () => BESIDE(t).forEach((home, i) => {
    // The nearest go first. More follow from above.
    for (const again of [0, 1, 2]) {
      const start = leak + .3 + .075 * RANK[i] + 1.15 * again, d = t - start;
      const top: Spot = [x, Y - MOUTH], foot: Spot = [x, Y + MOUTH];
      const from: Spot = again ? [home[0], 176] : home;
      if (d < 0) {
        if (!again) proton(c, ...home, RP);
        continue;
      }
      if (d > 2.1) continue;
      // To the left there is room for them, to the right only below the gate's name.
      const n = i + 4 * again, spread: Spot = n % 3 ? [x - 74 - 15 * (n % 6), Y + 68 + 6 * (n * 5 % 6)] : [x + 12 + 5 * (n % 7), Y + 84 + 4 * (n % 4)];
      const p = d < .3 ? lerp2(from, top, (d / .3) ** 1.5) : d < .62 ? lerp2(top, foot, (d - .3) / .32) : lerp2(foot, spread, 1 - (1 - (d - .62) / 1.48) ** 2);
      faded(c, (again ? clamp(d / .1) : 1) * clamp((2.1 - d) / .4), () => proton(c, ...p, RP));
    }
  }));
}
const RANK = (() => {
  const d = BESIDE(0).map(([x]) => Math.abs(x - PUMPS[0]));
  return d.map(v => d.filter(w => w < v).length);
})();

function labels(c: Pen, t: number, m: Moments, run: Run, k: Marks, on: (x: number, y: number) => Spot) {
  const { back, block } = k, near = 1 - ease(t, back - .3, .3);
  // The name comes along from the dive.
  stairName(c, 1 - ease(t, k.walks - .35, .35));

  // One thing at a time, each with its phrase. The electron's name goes with it.
  const walker = run.electrons[0].at(t);
  if (walker) {
    const [ex, ey] = on(...walker);
    tag(c, tr("电子", "Electron"), Math.max(ex, 110), ey - 70, during(t, k.walks + .1, k.opens + .1, .3), { ink: mix(C.electron, C.ink, .25), size: 28 });
  }
  const side = 714, middle = on(0, Y)[1];
  tag(c, tr("泵", "Pump"), side, middle, during(t, k.works, k.enters - .1, .3), { ink: mix(C.machine, C.ink, .5), size: 32, align: "left" });

  tag(c, tr("外面", "Outside"), 104, 60, ease(t, k.outer - .1, .35) * near);
  tag(c, tr("里面", "Inside"), 104, 454, ease(t, k.opens - .1, .35) * near);
  const wild = ease(t, k.leak, .4), s = stroke(run.stage(0, t));
  const pointed = (alpha: number, x: number, y: number, ty: number) => faded(c, alpha, () => {
    const [gx, gy] = on(x, y);
    line(c, `M${gx} ${gy}L${side + 12} ${ty}`, C.paper, 5);
    line(c, `M${gx} ${gy}L${side + 12} ${ty}`, C.ink, 1.8);
  });
  const held = during(t, k.enters + .5, k.shuts + .3, .35);
  pointed(held, PUMPS[0] + 11, Y, middle);
  tag(c, tr("质子", "Proton"), side, middle, held, { ink: mix(C.proton, C.ink, .25), size: 32, align: "left" });
  const gates: [name: string, y: number, open: number, since: number][] = [
    [tr("朝外的门", "Outer gate"), Y - .27 * SIZE, Math.max(s.outer, ease(t, k.leak + .15, .45)), k.outer - .15],
    [tr("朝里的门", "Inner gate"), Y + .27 * SIZE, wild > .5 ? 1 : s.inner, k.opens - .15],
  ];
  gates.forEach(([name, y, open, since], i) => {
    const alpha = ease(t, since, .35) * near, ty = i ? 454 : 104;
    if (alpha <= 0) return;
    pointed(alpha, PUMPS[0] + .2 * SIZE, y, ty);
    // Open or shut, in a word that changes as the gate does: with any gap at all it is open.
    const state: [string, string] = open > .04 ? [tr("开", "open"), wild > .5 ? C.selfish : mix(C.ok, C.ink, .1)] : [tr("关", "shut"), C.ink];
    tag(c, name, side, ty, alpha, { align: "left", then: state, size: Number(tr("26", "23")) });
  });
  tag(c, tr("要是一起打开", "If both were open"), 210, middle, wild * near, { size: Number(tr("32", "28")), ink: C.selfish });

  // The pumps are counted.
  PUMPS.forEach((x, i) => {
    const alpha = ease(t, k.three - .15 + .22 * i, .3) * (1 - ease(t, k.piles + .3, .4));
    say(c, String(i + 1), ...on(x + 65, 366), { size: 48, weight: 700, color: mix(C.machine, C.ink, .5), alpha });
  });

  const wide = ease(t, k.keep, 1.2);
  if (t > (k.likened + k.named) / 2) tag(c, tr("涡轮", "Turbine"), ...on(TURBINE, 190), ease(t, k.named + .05, .35) * (1 - ease(t, block + .1, .35)), { ink: mix(C.machine, C.ink, .5), size: lerp(40, 28, wide) });
  // What is kept filled.
  tag(c, tr("水坝", "The dam"), 212, 150, ease(t, k.keep + .8, .4) * (1 - ease(t, block - .3, .4)), { size: 48, serif: true });
  const none = ease(t, Math.max(run.lastLanding + .7, m("block", "没有人接", "Nobody takes") - .1), .4) * (1 - ease(t, m("block", "一级一级", "Step by step") - .5, .4));
  const [ox, oy] = on(DOCK[0], DOCK[1]);
  tag(c, tr("没有氧", "No oxygen"), ox, oy + 40, none, { ink: C.selfish });
}

/** What the line in the membrane is, close to the first pump. The dive ends with it. */
export function stairName(c: Pen, k: number) {
  faded(c, k, () => {
    line(c, "M196 118V216", C.paper, 5);
    line(c, "M196 118V216", C.ink, 1.8);
  });
  tag(c, tr("电子的楼梯", "Electron staircase"), 196, 96, k, { size: 32 });
}
