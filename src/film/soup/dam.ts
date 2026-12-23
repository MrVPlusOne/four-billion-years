// What a wall is good for: the two sides can differ. A pump crowds protons on one
// side of a membrane until it stands like a dam, and the turbine that the water
// turns in the dam has its twin in the membrane of nearly everything alive.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { PUMP_PROTON, crowd, membrane, proton, pump, pumpGap, pumpSize, synthaseSize } from "../membrane";
import { FACE, LAKE, WHEEL, dam } from "./dam-art";
import { CELL, LANTERNS, OURS, THICK, bacterium, cell, lantern, pondside } from "./dam-life";

const TURN = 2 * Math.PI;

export function paint(c: Pen, t: number, m: Moments) {
  const likeness = m("door", "像不像一座", "Doesn't that look");
  const inMembrane = m("dam", "你的细胞里", "Inside your cells");
  const life = m("dam", "今天地球上", "Almost every");
  c.drawImage(ground("water"), 0, 0, W, H);
  if (t < m("dam", "打开闸门", "you open a gate")) door(c, t, m, ease(t, likeness + .7, .9));
  else if (t < inMembrane + .6) atTheDam(c, t, m);
  if (t > inMembrane - .2) faded(c, ease(t, inMembrane - .2, .7), () => inTheMembrane(c, t, m, life));
}

// ---------- the wall ----------

/** Units of the membrane: its middle at y 0, its outside up. */
const WALL = 150, SIZE = pumpSize(WALL), R = PUMP_PROTON * SIZE;
const PUMPS = [430, 800];
/** Radius of the round pictures, and of the bubble whose wall we step up to. */
const LENS = 138, BUBBLE = 780;
/** How close we stand while one proton tries the wall alone. */
const CLOSE = 1.4;
const EYE = 246, LENSES = [172, 480, 788];

/** `valley` lays the mountains and the dam behind the membrane, once it stands upright. */
function door(c: Pen, t: number, m: Moments, valley: number) {
  const start = m("door"), built = m("door", "墙也砌好", "The walls got built"), machines = m("door", "还剩最后一台机器", "There's one machine left");
  const again = m("door", "靠的也是这堵墙", "and it needs the wall"), sides = m("door", "两边就可以", "the two sides");
  const particle = m("door", "看这个", "This little particle"), named = m("door", "叫质子", "is a proton");
  const oil = m("door", "墙的中间是油", "The middle of the wall"), stuck = m("door", "带电的东西", "and almost nothing with");
  const pumped = m("door", "要是有个泵", "Now suppose"), pile = m("door", "外面就越积", "They pile up");
  const likeness = m("door", "像不像一座", "Doesn't that look");

  // From the bubble in its round window up to its wall, which flattens out as we near it.
  const near = ease(t, again - .1, 1.7);
  const zoom = near < 1 ? .096 * (CLOSE / .096) ** near : through(t, [pumped - 1.2, CLOSE], [pumped + .5, .95]);
  const cx = through(t, [pumped - 1.2, 0], [pumped + .5, 250], [pile - .5, 250], [likeness + 1, PUMPS[0]]);
  const turned = ease(t, likeness - .15, 1.35) * -TURN / 4;
  if (near < 1) {
    faded(c, 1 - ease(t, again + .2, .8), () => {
      c.drawImage(ground(), 0, 0, W, H);
      callbacks(c, t, start, built, machines);
    });
  }
  const shown = ease(t, built - .05, .5);
  if (shown <= 0) return;
  let hero: [number, number] | undefined;
  const placed = (paint: () => void) => {
    c.save();
    c.translate(480, lerp(EYE, 270, near));
    c.rotate(turned);
    c.scale(zoom, zoom);
    c.translate(-cx, lerp(-BUBBLE, 0, near ** .5));
    paint();
    c.restore();
  };
  faded(c, shown, () => {
    c.save();
    if (near < 1) window(c, 480, lerp(EYE, 270, near), LENS * (720 / LENS) ** near);
    c.drawImage(ground("water"), 0, 0, W, H);
    placed(() => waters(c, cx, ease(t, sides, .8), crowding(t, m)));
    if (valley > 0) faded(c, valley, () => dam(c, { t, gate: 0, reach: 0, flow: 0, turn: 0 }));
    // The membrane stands where the wall will be, as high as the crest and with the lake's protons behind it.
    if (valley > 0) {
      c.beginPath();
      c.rect(0, 118 * valley, W, H);
      c.clip();
    }
    faded(c, 1 - ease(t, m("dam") - .1, .8), () => placed(() => wall(c, t, m, { near, built, zoom, cx, oil, pumped, few: 1 - valley })));
    if (near >= 1) {
      // As the lake appears, only those that swim in it stay.
      const swims = (x: number, y: number) => {
        const a = (x - cx) * zoom, b = y * zoom, sx = 480 + a * Math.cos(turned) - b * Math.sin(turned), sy = 270 + a * Math.sin(turned) + b * Math.cos(turned);
        return sx < FACE && sy > LAKE + 20 && sy < 445 ? 1 : 1 - valley;
      };
      faded(c, 1 - ease(t, m("dam", "打开闸门", "you open a gate") - .6, .6), () => placed(() => {
        faded(c, ease(t, pumped - .9, .8), () => {
          for (const [px, py] of pumping(m).crowd(t)) faded(c, swims(px, py), () => proton(c, px, py, R));
        });
        if (t > particle - .5) hero = theProton(c, t, m, particle, oil, stuck, pumped);
      }));
    }
    c.restore();
    if (near < 1) rim(c, 480, lerp(EYE, 270, near), LENS * (720 / LENS) ** near);
  });

  const gone = 1 - ease(t, likeness - .3, .5);
  tag(c, tr("外面", "Outside"), 92, 64, ease(t, sides, .4) * gone);
  tag(c, tr("里面", "Inside"), 92, 442, ease(t, sides + .25, .4) * gone);
  tag(c, tr("油", "Oil"), 132, 270, ease(t, oil + .1, .4) * (1 - ease(t, pumped - .8, .5)), mix(C.energy, C.ink, .55));
  if (hero) tag(c, tr("质子", "Proton"), 480 + (hero[0] - cx) * zoom + 34, 270 + Math.max(hero[1], 118) * zoom, ease(t, named, .4) * (1 - ease(t, stuck + .2, .5)), mix(C.proton, C.ink, .2), true);
  tag(c, tr("泵", "Pump"), 480 + (PUMPS[0] - cx) * zoom + 118, 384, during(t, m("door", "个泵", "a pump"), likeness - .2, .4), mix(C.machine, C.ink, .5));
  // Pushing them out is not free. Who pays is a question for later.
  tag(c, tr("要花力气：哪来的？", "What powers this pump?"), 480 + (PUMPS[0] - cx) * zoom + 40, 440, during(t, m("door", "不停地把它", "that keeps pushing") + .3, likeness - .2, .4));
}

/** Two waters that need not be alike: each side takes its own tint, the outer one deeper with every proton. */
function waters(c: Pen, x: number, apart: number, many: number) {
  c.fillStyle = wash(C.proton, .05 * apart + .15 * many);
  c.fillRect(x - 1100, -1100, 2200, 1100);
  c.fillStyle = wash(C.membrane, .13 * apart);
  c.fillRect(x - 1100, 0, 2200, 1100);
}
const crowding = (t: number, m: Moments) => clamp((pumping(m).arrived(t) - FIRST) / 120);

/** The membrane, and later its pumps at work. */
function wall(c: Pen, t: number, m: Moments, o: { near: number; built: number; zoom: number; cx: number; oil: number; pumped: number; few: number }) {
  const { near, built, zoom, cx, oil } = o;
  const run = pumping(m);
  const open = 1.15 * (1 - ease(t, built + .1, 1)) - .02;
  const r = BUBBLE / Math.max(.02, 1 - near) ** 1.5, flat = near >= 1;
  const reach = Math.min(Math.PI * r - open * BUBBLE, 760 / zoom);
  const isIn = t > o.pumped - 1.2;
  membrane(c, {
    x0: flat ? cx - 760 / zoom : -reach, x1: flat ? cx + 760 / zoom : reach, y: 0, thick: WALL, t,
    along: flat ? undefined : s => ({ x: r * Math.sin(s / r), y: r - r * Math.cos(s / r), nx: Math.sin(s / r), ny: -Math.cos(s / r) }),
    gaps: isIn ? PUMPS.map(x => pumpGap(x, WALL)) : [],
  });
  const lit = during(t, oil, o.pumped - .6, .5);
  if (lit > 0) {
    const glow = c.createLinearGradient(0, -WALL * .36, 0, WALL * .36);
    for (const [at, k] of [[0, 0], [.3, .36], [.7, .36], [1, 0]]) glow.addColorStop(at, wash(C.energy, k * lit));
    c.fillStyle = glow;
    c.fillRect(cx - 700, -WALL * .36, 1400, WALL * .72);
  }
  if (!isIn) return;
  PUMPS.forEach((x, i) => {
    const u = run.phase(t, i), k = u - Math.floor(u), moving = u > 0;
    const inner = moving ? Math.max(1 - ease(k, .22, .14), ease(k, .92, .08)) : 1;
    const outer = moving ? ease(k, .4, .14) * (1 - ease(k, .8, .12)) : 0;
    pump(c, x, 0, SIZE, { inner, outer });
    for (const n of [Math.floor(u), Math.floor(u) + 1]) {
      if (n < 0 || !i && !n) continue;
      const p = passenger(x, u - n, i * 40 + n, t);
      if (p) faded(c, u < n ? o.few : 1, () => proton(c, ...p, R));
    }
  });
  faded(c, ease(t, o.pumped - .9, .8) * o.few, () => {
    for (const [px, py] of FEW(t)) proton(c, px, py, R);
  });
}

/** Where a pump's proton is, `u` cycles after its own cycle began. From .8 on it belongs to the crowd outside. */
function passenger(x: number, u: number, n: number, t: number): [number, number] | undefined {
  if (u < -.8 || u >= .8) return;
  const side = Math.sin(n * 7.3 + 2), low = SIZE / 2 + 16;
  if (u < 0) {
    const k = ease(u, -.8, .78);
    return [x + 190 * side * (1 - k) + 4 * Math.sin(t * 5 + n), lerp(360, low, k)];
  }
  return [x, u < .4 ? lerp(low, 0, ease(u, .02, .22)) : lerp(0, -SIZE / 2 - 16, ease(u, .54, .26))];
}

const FEW = crowd(8, 4, { x0: -160, y0: 150, x1: 980, y1: 300 });
const ABOVE = { x0: -240, y0: -640, x1: 1090, y1: -WALL / 2 - R - 6 };
const CROWD = 230, FIRST = 5;
const everyone = crowd(5, CROWD, ABOVE);

interface Pumping {
  /** How many cycles pump `i` has run. */
  phase: (t: number, i: number) => number;
  /** How many protons are outside by now. */
  arrived: (t: number) => number;
  crowd: (t: number) => [number, number][];
}
let pumpingNow: { key: number; run: Pumping } | undefined;
/** The pumps' whole run, worked out once: who is let out when, and what place outside each one drifts to. */
function pumping(m: Moments): Pumping {
  const from = m("door", "不停地把它", "that keeps pushing") - .45, pile = m("door", "外面就越积", "They pile up"), to = m("door", "像不像一座", "Doesn't that look");
  if (pumpingNow?.key === from + pile + to) return pumpingNow.run;
  const STEP = 1 / 60, table = [0];
  for (let i = 1; i < 60 * (to - from + 14); i++) table.push(table[i - 1] + STEP * through(from + i * STEP, [from + 1.3, .72], [pile + .6, 2]));
  const cycles = (t: number) => table[clamp(Math.floor((t - from) / STEP), 0, table.length - 1)] + (t > from ? ((t - from) / STEP % 1) * STEP : 0);
  const phase = (t: number, i: number) => t <= from ? i ? -.5 : 0 : cycles(t) - i * .5;

  // Whoever comes out of a pump heads for the nearest free place. The rest come from pumps further along the wall.
  const came: { at: number; x: number; y: number; over: number }[] = Array.from({ length: CROWD }, () => ({ at: -1e9, x: 0, y: 0, over: 1 }));
  const free = new Set(Array.from({ length: CROWD - FIRST }, (_, i) => i + FIRST));
  for (let n = 0; n < 60; n++) for (const i of [0, 1]) {
    const k = table.findIndex(v => v - i * .5 >= n + .8), at = from + k * STEP;
    if (k < 0 || at > to + 1.5) continue;
    const places = everyone(at + 1), x = PUMPS[i], y = -SIZE / 2 - 16;
    let best = -1, near = Infinity;
    for (const j of free) {
      const d = Math.hypot(places[j][0] - x, (places[j][1] - y) * .8);
      if (d < near) [best, near] = [j, d];
    }
    free.delete(best);
    came[best] = { at, x, y, over: .9 };
  }
  const rand = brushRandom(77), places = everyone(pile);
  for (const j of free) {
    const [x, y] = places[j], side = x < 300 ? -1 : 1;
    const at = lerp(pile - 1.1, to - .3, rand());
    came[j] = { at, x: side < 0 ? -420 : 1290, y: -SIZE / 2 - 40 - 120 * rand(), over: y < -330 ? .01 : 1.5 };
  }
  const run: Pumping = {
    phase,
    arrived: t => came.filter(p => p.at < t).length,
    crowd: t => everyone(t).flatMap(([x, y], j) => {
      const { at, x: ox, y: oy, over } = came[j], k = clamp((t - at) / over);
      if (t < at) return [];
      const e = 1 - (1 - k) ** 2.4;
      return [[lerp(ox, x, e), lerp(oy, y, e)] as [number, number]];
    }),
  };
  pumpingNow = { key: from + pile + to, run };
  return run;
}

/** The one we follow: it drifts up, is turned back twice by the oil, and then finds the pump. */
function theProton(c: Pen, t: number, m: Moments, particle: number, oil: number, stuck: number, pumped: number): [number, number] | undefined {
  const u = pumping(m).phase(t, 0);
  if (u >= .8) return;
  const low = SIZE / 2 + 16, dip = WALL * .33, rest = 158;
  const first = lerp(oil, stuck, .8), second = lerp(stuck, pumped, .42);
  // Up fast, stopped short in the heads, thrown back slower.
  const hop = (at: number) => {
    const d = t - at;
    return d < 0 ? 1 - clamp(1 + d / .5) ** 2 : 1 - (1 - clamp(d / .6)) ** 2;
  };
  const free = through(t, [particle - .5, 330], [particle + .9, rest]) + 5 * Math.sin(t * 3.1) + 2 * Math.sin(t * 7.3);
  const k = Math.min(hop(first), hop(second));
  let y = lerp(dip, free, k), x = through(t, [particle - .5, -240], [particle + 1, 0], [first, 10], [second, 90], [second + .6, 130]) + (4 * Math.sin(t * 2.3) + 2 * Math.sin(t * 6.1)) * k;
  const go = ease(t, pumped - .6, 1.5);
  if (go > 0) [x, y] = [lerp(x, PUMPS[0], go), lerp(y, low, go)];
  const inPump = passenger(PUMPS[0], Math.max(0, u), 0, t)!;
  if (u > 0) [x, y] = [PUMPS[0], inPump[1]];
  // It is squashed a little where it strikes.
  const hit = Math.max(0, 1 - Math.min(Math.abs(t - first), Math.abs(t - second)) / .13);
  for (const at of [first, second]) {
    const d = (t - at) / .45;
    if (d <= 0 || d >= 1) continue;
    const bx = at === first ? 10 : 90;
    for (const a of [-1.15, -.6, .6, 1.15]) {
      const r0 = R + 10 + 22 * d, r1 = r0 + 13;
      line(c, `M${bx + r0 * Math.sin(a)} ${dip + r0 * Math.cos(a)}L${bx + r1 * Math.sin(a)} ${dip + r1 * Math.cos(a)}`, wash(mix(C.proton, C.ink, .35), 1 - d), 3);
    }
  }
  c.save();
  c.translate(x, y);
  c.scale(1 + .16 * hit, 1 - .16 * hit);
  proton(c, 0, 0, R);
  c.restore();
  return [x, y];
}

// ---------- three round pictures ----------

function window(c: Pen, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, TURN);
  c.clip();
}
function rim(c: Pen, x: number, y: number, r: number, ink: string = C.ink) {
  for (const [d, w] of [[0, 2.6], [-6, .9]]) {
    c.beginPath();
    c.arc(x, y, r + d, 0, TURN);
    c.strokeStyle = ink;
    c.lineWidth = w;
    c.stroke();
  }
}

function callbacks(c: Pen, t: number, start: number, built: number, machines: number) {
  const words = [tr("货", "Cargo"), tr("墙", "Walls"), tr("机器？", "Machines?")];
  [start - .3, built, machines].forEach((at, i) => {
    faded(c, ease(t, at, .5), () => {
      const x = LENSES[i], y = EYE;
      if (i === 0) {
        c.save();
        window(c, x, y, LENS);
        c.drawImage(ground("water"), 0, 0, W, H);
        c.translate(x, y);
        walker(c, t);
        c.restore();
        rim(c, x, y, LENS);
      }
      if (i === 2) {
        dot(c, x, y, LENS, mix(C.paper, C.water, .5));
        c.save();
        c.setLineDash([13, 9]);
        c.beginPath();
        c.arc(x, y, LENS, 0, TURN);
        c.strokeStyle = C.inkSoft;
        c.lineWidth = 2.6;
        c.stroke();
        c.restore();
      }
      say(c, words[i], x, 436, { size: 34, weight: 600 });
    });
  });
}

/** The motor of a while ago, small: two feet on a track, a stalk, a bag. */
function walker(c: Pen, t: number) {
  const step = 38, p = t * 1.15, n = Math.floor(p), k = ease(p - n, .25, .7), here = (n + k + .5) * step;
  const slate = C.machine, ink = mix(slate, C.ink, .7);
  for (const [row, r, y] of [[1, 9, 107], [0, 10.5, 92]]) for (let i = -9; i < 10; i++) {
    const x = ((i * r * 2 - here + row * r) % 360 + 540) % 360 - 180;
    dot(c, x, y, r, mix(ink, C.paper, .1));
    dot(c, x, y, r - 1.3, mix(mix(slate, C.paper, .55), C.ink, (Math.round((x + here) / r / 2) % 2 ? .08 : 0) + row * .1));
  }
  const sway = 3 * Math.sin(p * Math.PI), hip: [number, number] = [sway, 40 - 3 * Math.sin(k * Math.PI)];
  const foot = (x: number, y: number, dark: boolean) => {
    line(c, `M${hip[0]} ${hip[1]}Q${lerp(hip[0], x, .8)} ${hip[1] + 4} ${x} ${y - 6}`, ink, 9);
    line(c, `M${hip[0]} ${hip[1]}Q${lerp(hip[0], x, .8)} ${hip[1] + 4} ${x} ${y - 6}`, mix(slate, C.paper, dark ? .1 : .4), 5.6);
    c.drawImage(cached(`foot-${dark}`, () => plate(44, 40, q => {
      const d = new Path2D("M7 24C4 12 13 4 23 5C35 5 41 14 38 25C36 35 28 36 22 35C14 37 9 33 7 24Z");
      fill(q, d, mix(slate, dark ? C.ink : C.paper, dark ? .12 : .34));
      q.save();
      q.clip(d);
      bloom(q, 27, 27, 15, 11, ink, .36, 4);
      bloom(q, 15, 12, 11, 8, C.paper, .3, 6);
      q.restore();
      line(q, d, ink, 2.2);
    })), x - 22, y - 20, 44, 40);
  };
  const stays = (.5 - k) * step, moves = lerp(-1.5, .5, k) * step + step * (.5 - k) + step * .5;
  const back = n % 2 === 0;
  const feet: [number, number, boolean][] = [[moves - step * .5 + 0, 68 - 20 * Math.sin(k * Math.PI), back], [stays, 68, !back]];
  if (back) feet.reverse();
  for (const f of feet) foot(...f);
  for (const s of [0, 1]) {
    const d = new Path2D();
    for (let i = 0; i <= 20; i++) d.lineTo(hip[0] * (1 - i / 20) + sway * 1.6 * i / 20 + 4 * Math.sin(i * .8 + s * Math.PI), hip[1] - i * 2.4);
    line(c, d, ink, 7.5);
    line(c, d, mix(slate, C.paper, s ? .45 : .15), 4.6);
  }
  c.save();
  c.translate(sway * 1.6, -56);
  c.rotate(sway * .012);
  c.drawImage(cached("bag", () => plate(128, 128, q => {
    q.translate(64, 64);
    const inside = new Path2D();
    inside.arc(0, 0, 54, 0, TURN);
    fill(q, inside, mix(C.water, C.membrane, .2));
    q.save();
    q.clip(inside);
    const rand = brushRandom(61), berry = mix(mix(C.selfish, C.membrane, .5), C.paper, .34);
    for (let i = 0; i < 130; i++) {
      const r = 46 * Math.sqrt(rand()), a = rand() * TURN, s = 5 + 3 * rand();
      dot(q, r * Math.cos(a), r * Math.sin(a), s, mix(berry, C.ink, .55));
      dot(q, r * Math.cos(a), r * Math.sin(a), s - .9, mix(berry, rand() < .3 ? C.machine : C.paper, .4 * rand()));
    }
    q.restore();
    membrane(q, { x0: 0, x1: TURN * 54, thick: 14, t: 0, along: s => ({ x: 54 * Math.cos(s / 54), y: 54 * Math.sin(s / 54), nx: Math.cos(s / 54), ny: Math.sin(s / 54) }) });
  })), -64, -64, 128, 128);
  c.restore();
}

/** A name on a soft paper patch, legible over anything. (x, y) is its middle, or the middle of its left edge. */
function tag(c: Pen, text: string, x: number, y: number, k: number, ink: string = C.ink, fromLeft = false) {
  faded(c, k, () => {
    c.font = "600 28px sans-serif";
    const w = Math.max(56, c.measureText(text).width + 34);
    if (fromLeft) x += w / 2;
    c.beginPath();
    c.roundRect(x - w / 2, y - 22, w, 44, 14);
    c.fillStyle = wash(C.paper, .9);
    c.fill();
    say(c, text, x, y + 1, { size: 28, weight: 600, color: ink, halo: false });
  });
}

// ---------- the dam ----------

/** Where we go to watch the wheel, and how near. */
const AIM = { x: 600, y: 365 }, PUSH = 1.55;
/** Turns of the wheel by second `t`, once it starts at `from`, gathering speed. */
const spun = (t: number, from: number) => {
  const d = Math.max(0, t - from), up = 1.1;
  return .62 * (d < up ? d * d / 2 / up : d - up / 2);
};

function atTheDam(c: Pen, t: number, m: Moments) {
  const opened = m("dam", "打开闸门", "you open a gate"), driven = m("dam", "就能推动", "and the water turns");
  const inMembrane = m("dam", "你的细胞里", "Inside your cells");
  const k = ease(t, opened, 1.5), wet = Math.min(driven, opened + 1);
  const zoom = lerp(1, PUSH, k), cx = lerp(480, AIM.x, k), cy = lerp(270, AIM.y, k);
  camera(c, cx, cy, zoom, () => {
    const reach = through(t, [opened + .25, 0], [wet + .1, 1], [wet + .8, 2]);
    dam(c, { t, gate: ease(t, opened, .65), reach, flow: 230 * Math.max(0, t - opened - .25), turn: spun(t, wet) });
  });
  const on = (x: number, y: number): [number, number] => [480 + (x - cx) * zoom, 270 + (y - cy) * zoom];
  const away = 1 - ease(t, inMembrane - .3, .3);
  tag(c, tr("闸门", "Gate"), on(500, 0)[0], on(0, 246)[1], ease(t, opened, .4) * away);
  tag(c, tr("涡轮", "Turbine"), on(712, 0)[0] + 20, on(0, 402)[1], ease(t, driven, .3) * away);
}

// ---------- its twin, and everyone who has one ----------

const BESIDE = crowd(3, 40, { x0: -560, y0: -262, x1: 560, y1: -62 });
const BELOW = crowd(6, 2, { x0: 160, y0: 90, x1: 250, y1: 290 });
/** Two round windows: into one of the person's cells, and on a bacterium. */
const LENS_CELL = { x: 186, y: 156, r: 124, zoom: .0375 }, LENS_GERM = { x: 790, y: 146, r: 108, zoom: .066 };

function inTheMembrane(c: Pen, t: number, m: Moments, life: number) {
  const seen = m("dam", "你的细胞里", "Inside your cells"), set = m("dam", "也嵌着", "and they have turbines"), uses = m("dam", "都在用", "uses this trick");
  const out = Math.min(life - .1, set + 1.6), away = ease(t, out, 1.9), near = ease(t, seen + .25, 1.3);
  const turn = spun(t, seen - 3);
  // Begin where the wheel in the dam stood, then draw back to the whole machine, then to the cell that has it inside.
  const wide = lerp(PUSH, 1, near), zoom = wide * LENS_CELL.zoom ** away;
  const [sx, sy] = [lerp(480 + (WHEEL.x - AIM.x) * PUSH, 480, near), lerp(270 + (WHEEL.y - AIM.y) * PUSH, 162, near)];
  const pull = clamp((away - .15) / .85) ** 1.2;
  const shrink = ease(away, .45, .55), ix = lerp(480, LENS_CELL.x, shrink), iy = lerp(270, LENS_CELL.y, shrink), r = lerp(600, LENS_CELL.r, shrink);
  const germ = ease(t, Math.max(out + 1.5, life + .5), .6);
  if (away > 0) {
    camera(c, lerp(560, 480, away), lerp(240, 270, away), lerp(1.16, 1, away), () => pondside(c));
    // Whose cell it is.
    faded(c, ease(away, .8, .2), () => cone(c, LANTERNS.person, [ix, iy], r));
  }
  c.save();
  if (away > 0) window(c, ix, iy, r);
  c.drawImage(ground("water"), 0, 0, W, H);
  // The turbine stays under our eye until the cell's middle takes its place.
  const fx = lerp(sx, ix, ease(away, .1, .8)), fy = lerp(sy, iy, ease(away, .1, .8));
  c.translate(fx, fy);
  c.scale(zoom, zoom);
  c.translate(-OURS.x * pull, -OURS.y * pull);
  const outside = 1 - ease(away, 0, .3);
  c.fillStyle = wash(C.proton, .12 * outside);
  c.fillRect(-900, -900, 1800, 1800);
  cell(c, t, turn, ease(away, .06, .3));
  faded(c, outside, () => {
    const small = synthaseSize(THICK) * .029;
    for (const [x, y] of BESIDE(t)) proton(c, x, y, small);
    for (const [x, y] of BELOW(t)) proton(c, x, y, small);
  });
  c.restore();
  if (shrink > 0) rim(c, ix, iy, r);

  // A bacterium has no such organelles. Its turbines are in its own membrane.
  if (germ > 0) faded(c, germ, () => {
    const { x, y, r, zoom } = LENS_GERM, k = .7 + .3 * germ;
    c.save();
    window(c, x, y, r * k);
    c.drawImage(ground("water"), 0, 0, W, H);
    c.translate(x, y);
    c.scale(zoom * k, zoom * k);
    c.translate(-CELL.x, -CELL.y);
    bacterium(c, t, turn, 1);
    c.restore();
    rim(c, x, y, r * k);
  });

  const name = 1 - ease(t, out, .4);
  tag(c, tr("细胞里的膜", "A membrane inside your cell"), 690, 76, ease(t, seen + .7, .4) * name, mix(C.membrane, C.ink, .3));
  tag(c, tr("涡轮", "Turbine"), 660, 400, ease(t, set + .1, .4) * name);
  tag(c, tr("你的一个细胞", "one of your cells"), LENS_CELL.x, LENS_CELL.y + LENS_CELL.r + 14, ease(away, .9, .1));
  tag(c, tr("细菌", "a bacterium"), LENS_GERM.x, LENS_GERM.y + LENS_GERM.r + 14, germ);

  [LANTERNS.person, LANTERNS.fern, LANTERNS.fish].forEach(([x, y], i) => lantern(c, x, y, 58, turn, ease(t, uses - .55 + i * .18, .5)));
}

/** The two edges of a view from a spot into a round window. */
function cone(c: Pen, [x, y]: readonly [number, number], [lx, ly]: [number, number], r: number) {
  const a = Math.atan2(ly - y, lx - x), b = Math.acos(clamp(r / Math.hypot(lx - x, ly - y)));
  const ends = [-1, 1].map(s => `${lx - Math.cos(a - s * b) * r} ${ly - Math.sin(a - s * b) * r}`);
  fill(c, `M${x} ${y}L${ends[0]}L${ends[1]}Z`, wash(C.paper, .5));
  line(c, `M${ends[0]}L${x} ${y}L${ends[1]}`, wash(C.ink, .75), 2);
}
