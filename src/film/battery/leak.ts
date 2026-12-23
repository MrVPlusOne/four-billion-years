// When the dam leaks: the munitions workers who were poisoned by DNP, the molecule
// that carries protons home through the oil, and why a leaking membrane burns more
// oxygen, makes less ATP and turns the difference into heat.
import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { atp, oxygen, proton } from "../membrane";
import { dam } from "../soup/dam-art";
import { PAN, WORKER, breach, car, country, foreground, hall, motes, pedal, sidePaper, thermometer, worker, type Look } from "./leak-art";
import { AFTER, BEFORE, IN, OUT, PATCH, RD, RP, Y, dnp, ember, grip, history, leaking, lerp2, scene, surface, teal, twoLevels, waft, type Leaking, type Spot } from "./leak-scene";

const TURN = 2 * Math.PI;

export function paint(c: Pen, t: number, m: Moments) {
  const run = leaking(m);
  const works = m("factory", "第一次世界大战", "During the First"), found = m("factory", "后来人们", "Only later"), like = m("factory", "等于在水坝", "It's like"), named = m("factory", "这种分子", "This molecule");
  const leaks = m("leakoxygen"), workers = m("bypass", "那些工人", "That's why");
  c.drawImage(ground("water"), 0, 0, W, H);
  // Clean cuts to and from the dam: it is as busy a picture as those it stands between.
  if (t < works - .1) wall(c, t, m);
  else if (t < found + 2) factory(c, t, m);
  if (t > found && t < like - .1) opening(c, ease(t, named - .75, .95), () => carrying(c, t, m, run));
  warning(c, during(t, feverRead(m), named - .35, .35));
  if (t >= like - .1 && t < leaks - .1) wall(c, t, m);
  if (t >= leaks - .1 && t < workers - .15) leakage(c, t, m, run);
  if (t >= workers - .15) again(c, t, m, run);
}

/** When the thermometer has been read and goes: the warning takes its place. */
const feverRead = (m: Moments) => Math.max(m("factory", "有人因此", "and some of them"), m("factory", "体温猛升", "Their temperatures") + 2.1);

/** The sign that nobody hung in the hall. */
function warning(c: Pen, k: number) {
  faded(c, k, () => {
    const plate = new Path2D();
    plate.roundRect(52, 96, 452, 268, 12);
    c.fillStyle = C.paper;
    c.fill(plate);
    line(c, plate, mix(C.selfish, C.ink, .1), 8);
    const red = mix(C.selfish, C.ink, .1);
    say(c, tr("有毒，会致命", "Toxic. It kills."), 278, 172, { size: 56, weight: 700, color: red, halo: false });
    line(c, "M92 226H464", wash(red, .5), 2);
    say(c, tr("绝不能拿来减肥", "Never take it."), 278, 290, { size: tr("", "e") ? 44 : 50, weight: 700, halo: false });
  });
}

/** What goes on inside the worker: a round opening over the chest, `k` from nothing to the whole frame. */
function opening(c: Pen, k: number, inside: () => void) {
  const [x, y] = CHEST, r = 640 * k ** 1.6;
  if (k >= 1) return inside();
  porthole(c, lerp(x, W / 2, k), lerp(y, H / 2, k), r, inside);
}

function porthole(c: Pen, x: number, y: number, r: number, inside: () => void) {
  if (r < 1) return;
  const rim = new Path2D();
  rim.arc(x, y, r, 0, TURN);
  c.save();
  c.clip(rim);
  inside();
  c.restore();
  line(c, rim, C.ink, 3);
}

/** A name on a soft paper patch. (x, y) is its middle, or the middle of its left edge. */
function tag(c: Pen, text: string, x: number, y: number, k: number, ink: string = C.ink, left = false, size = 26) {
  faded(c, k, () => {
    c.font = `600 ${size}px sans-serif`;
    const w = Math.max(size * 2, c.measureText(text).width + size * 1.2), h = size * 1.6, mid = left ? x + w / 2 : x;
    c.beginPath();
    c.roundRect(mid - w / 2, y - h / 2, w, h, h / 3);
    c.fillStyle = wash(C.paper, .92);
    c.fill();
    say(c, text, mid, y + 1, { size, weight: 600, color: ink, halo: false });
  });
}

// ---------- the dam ----------

function wall(c: Pen, t: number, m: Moments) {
  const start = m("factory"), hole = m("factory", "打了一个洞", "punching a hole"), second = t > m("factory", "后来人们", "Only later");
  const zoom = second ? through(t, [hole - .2, 1.12], [hole + 1.6, 1.3]) : 1.22 + .02 * clamp(t - start + .5);
  camera(c, Math.min(W - W / 2 / zoom, 590), second ? 278 : 262, zoom, () => {
    dam(c, { t, gate: 1, reach: 2, flow: 230 * (t % 1000), turn: .62 * t });
    breach(c, t, second ? 1 : ease(t, start + .15, .7), second ? t - hole : 0);
  });
}

// ---------- the munitions works ----------

/** How close we come to the worker, and the point then in the middle of the frame. */
const NEAR = 2.36, AIM: Spot = [698, 296];
const CHEST: Spot = [W / 2 + (WORKER.x + 3 - AIM[0]) * NEAR, H / 2 + (WORKER.y + 150 * WORKER.scale - AIM[1]) * NEAR];

/** The hall and the worker in it. */
function works(c: Pen, t: number, look: Look, dust: number, zoom: number, warm = 0) {
  hall(c, zoom > 1.25);
  motes(c, t, dust);
  if (warm > 0) {
    c.fillStyle = wash(mix(C.ink, C.selfish, .1), .42 * warm);
    c.fillRect(0, 0, W, H);
  }
  c.save();
  c.translate(WORKER.x, WORKER.y);
  c.scale(WORKER.scale, WORKER.scale);
  if (warm > 0) heat(c, t, warm);
  // Hips a little away from the pier, the shoulder against it.
  c.translate(-22, 420);
  c.rotate(.085);
  c.translate(0, -420);
  worker(c, t, look);
  c.restore();
  foreground(c);
}

function factory(c: Pen, t: number, m: Moments) {
  const start = m("factory", "第一次世界大战", "During the First"), some = m("factory", "有些工人", "some workers in French"), met = m("factory", "接触了一种", "were exposed");
  const named = m("factory", "叫 DNP", "called DNP"), thin = m("factory", "他们越来越瘦", "They grew thinner"), sweat = m("factory", "浑身大汗", "They were drenched");
  const hot = m("factory", "体温猛升", "Their temperatures"), died = m("factory", "有人因此", "and some of them"), found = m("factory", "后来人们", "Only later");
  const go = Math.min(some + .9, named - 1.9), there = thin - .15;
  const k = ease(t, go, there - go), zoom = Math.exp(Math.log(NEAR) * k) * (1 + .018 * clamp((t - start) / 3) * (1 - k));
  const f = clamp((1 - 1 / zoom) / (1 - 1 / NEAR)), cx = lerp(W / 2, AIM[0], f), cy = lerp(H / 2, AIM[1], f);
  const on = (x: number, y: number): Spot => [W / 2 + (x - cx) * zoom, H / 2 + (y - cy) * zoom];
  // It climbs while the voice says so, and then stands there long enough to be read.
  const degrees = through(t, [hot - .35, 37], [hot + .75, 41.2]), read = feverRead(m);
  const look = { thin: ease(t, thin, Math.max(1.4, sweat - thin)), sweat: ease(t, sweat - .1, 1), fever: ease(t, hot - .1, 1), shut: ease(t, died - .1, .8) };
  camera(c, cx, cy, zoom, () => works(c, t, look, .3 + .7 * ease(t, met - .3, 1.2), zoom));

  tag(c, tr("法国，1916 年", "France, 1916"), 826, 92, ease(t, start + .5, .4) * (1 - ease(t, go, .5)), C.ink, false, 28);
  const [px, py] = on(PAN[0] + 68, PAN[1] - 66), [hx, hy] = on(PAN[0] + 20, PAN[1] - 14), shown = ease(t, named - .05, .3) * (1 - ease(t, thin + .7, .4));
  faded(c, shown, () => line(c, `M${px} ${py}L${hx} ${hy}`, C.ink, 2.2));
  tag(c, "DNP", px, py, shown, mix(C.energy, C.ink, .62), false, 34);

  // The light goes from the hall with them.
  const dark = ease(t, died, Math.max(1, found - died)) * .62;
  if (dark > 0) {
    const [x, y] = on(WORKER.x, WORKER.y + 20), g = c.createRadialGradient(x, y, 60, x, y, 620);
    const night = mix(C.ink, C.machine, .12);
    g.addColorStop(0, wash(night, dark * .35));
    g.addColorStop(.45, wash(night, dark));
    g.addColorStop(1, wash(night, Math.min(1, dark * 1.4)));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  const warm = ease(t, hot - .85, .4) * (1 - ease(t, read - .2, .3));
  faded(c, warm, () => {
    c.beginPath();
    c.roundRect(54, 40, 330, 404, 26);
    c.fillStyle = wash(C.paper, .9);
    c.fill();
    thermometer(c, 112, 66, degrees);
    say(c, `${degrees.toFixed(1)} °C`, 280, 190, { size: 46, weight: 700, color: mix(C.selfish, C.ink, .1), halo: false });
    if (tr("", "f")) say(c, `${Math.round(degrees * 1.8 + 32)} °F`, 280, 244, { size: 30, weight: 600, color: mix(C.selfish, C.ink, .1), halo: false });
  });
}

// ---------- one molecule at work ----------

const CLOSE = 2.05;
function carrying(c: Pen, t: number, m: Moments, run: Leaking) {
  const named = m("factory", "这种分子", "This molecule"), carry = m("factory", "能带着质子", "can carry"), like = m("factory", "等于在水坝", "It's like");
  const k = (like - carry) / 2.33, at = (s: number) => carry + s * k;
  const cx = PATCH, cy = Y - 4;
  c.drawImage(ground("water"), 0, 0, W, H);
  camera(c, cx, cy, CLOSE, () => {
    scene(c, t, run, { pumps: 0, heat: 0, free: 0, clear: [PATCH + 34, OUT - 8, 74] });
    // The one we follow: down with a proton, and up again without.
    const x = PATCH + 5 * Math.sin(t * 1.4) + lerp(-90, 0, ease(t, named - .9, 1.1)), a = .16 * Math.sin(t * 1.7);
    const y = through(t, [named - .9, OUT - 34], [named + .2, OUT - 4], [at(.05), OUT - 4], [at(1.05), IN + 2], [at(1.35), IN + 2], [at(2.15), OUT]) + 1.6 * Math.sin(t * 3.3);
    const held: Spot = [x - grip(RD) * Math.sin(a), y + grip(RD) * Math.cos(a)], meets = at(-.2), lets = at(1.12);
    if (t < meets) proton(c, ...lerp2([PATCH + 58, OUT - 22 + 3 * Math.sin(t * 4)], held, ease(t, meets - .45, .45)), RP);
    if (t > lets) proton(c, held[0] + 40 * ease(t, lets, 1.6), IN + grip(RD) + 58 * ease(t, lets, 1.6), RP);
    dnp(c, x, y, RD, a, t >= meets && t <= lets ? 1 : 0);
    // Others are at it too.
    for (const [i, [ox, late]] of ([[-150, .75], [132, 1], [-232, 1.25], [218, 1.05]] as const).entries()) {
      const s = at(late), sx = PATCH + ox + 5 * Math.sin(t * 1.2 + i), sa = .18 * Math.sin(t * 1.5 + i * 2), sy = through(t, [s, OUT], [s + 1.1 * k, IN]);
      faded(c, ease(t, s - .7 * k, .4), () => dnp(c, sx, sy + 1.5 * Math.sin(t * 3 + i), RD, sa, ease(t, s - .25, .2)));
    }
  });
  const y = H / 2 + (OUT - 4 - cy) * CLOSE;
  tag(c, "DNP", 480 + 44, y - 34, ease(t, named - .05, .3) * (1 - ease(t, at(.1), .3)), teal, true, 32);
  tag(c, tr("外面", "Outside"), 100, 60, ease(t, named - .3, .4));
  tag(c, tr("里面", "Inside"), 100, 440, ease(t, named - .3, .4));
}

// ---------- the leaking membrane ----------

function leakage(c: Pen, t: number, m: Moments, run: Leaking) {
  const more = m("bypass"), low = m("bypass", "水位低了", "The water behind"), easier = m("bypass", "泵往外送质子", "so it's much easier"), race = m("bypass", "带动泵的电子", "So the electrons"), used = m("bypass", "氧气也用得", "and oxygen gets");
  const lines = m("bypass", "看这两条线", "Look at these"), gas = m("bypass", "油门踩得更深", "You're stepping"), lost = m("bypass", "漏掉的能量", "The energy that leaks"), both = easier + .15, heat = m("bypass", "全变成了热", "turns into heat");
  // Near the turbine while we wonder; back to see the pumps; in on them; aside for the curves; and into the heat.
  const stops: [at: number, x: number, y: number, zoom: number][] = [
    [more - .1, 815, 384, 1.15], [more + 1.6, 446, 322, .88], [easier, 446, 322, .88], [easier + 1.6, 262, 336, 1.34], [lines - .5, 262, 336, 1.34], [lines + 1, 520, 336, .8],
    [lost - .5, 520, 336, .8], [lost + 1.3, 500, 292, 1.5]];
  const [x, y, zoom] = [1, 2, 3].map(i => through(t, ...stops.map(s => [s[0], s[i]] as [number, number])));
  const on = (px: number, py: number): Spot => [W / 2 + (px - x) * zoom, H / 2 + (py - y) * zoom];
  const pumps = ease(t, more, .7), hot = .3 * ease(t, lost + .2, .8) + .7 * ease(t, heat - .5, 1.1);
  camera(c, x, y, zoom, () => scene(c, t, run, { pumps, heat: hot }));

  // Where the water stood, and where it stands.
  const fell = ease(t, low - .5, .3) * (1 - ease(t, both + .1, .4));
  faded(c, fell, () => {
    const [, was] = on(0, surface(1) + 6), [mx, is] = on(600, surface(run.level(t)));
    c.save();
    c.setLineDash([12, 9]);
    line(c, `M40 ${was}H920`, C.ink, 2.6);
    c.restore();
    line(c, `M${mx} ${was + 7}V${is - 5}m-10-12l10 12l10-12`, C.ink, 3.4);
  });
  tag(c, tr("水位", "Water level"), on(600, 0)[0] + 24, 60, fell, mix(C.membrane, C.ink, .35), true, 28);
  const [ox, oy] = on(384, 414);
  tag(c, tr("氧气", "Oxygen"), ox, oy, ease(t, used - .3, .25) * (1 - ease(t, lines - .25, .3)), mix(C.selfish, C.ink, .15), true, 28);
  const [ex, ey] = on(80, Y + 74);
  tag(c, tr("电子", "Electrons"), ex, ey + 14, ease(t, race - .1, .35) * (1 - ease(t, lines - .25, .3)), mix(C.electron, C.ink, .25), false, 28);

  // Why it is easier: one pump, two depths of water above it.
  faded(c, ease(t, both, .4) * (1 - ease(t, race - .15, .4)), () => {
    twoLevels(c, t, both + .2, race + .1);
    tag(c, tr("水位高：费力", "High level: hard work"), 240, 448, 1, C.ink, false, 30);
    tag(c, tr("水位低：省力", "Low level: easy"), 722, 448, 1, C.ink, false, 30);
  });

  if (hot > 0) {
    const g = c.createRadialGradient(480, 270, 60, 480, 270, 620);
    g.addColorStop(0, wash(ember, .1 * hot));
    g.addColorStop(1, wash(mix(C.selfish, C.proton, .5), .34 * hot));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  tag(c, tr("热", "Heat"), 480, 64, ease(t, heat - .05, .4), mix(C.selfish, C.ink, .1), false, 44);

  if (t < lines - .4 || t > lost + .8) return;
  const away = 1 - ease(t, lost - .4, .45);
  drive(c, t, m, ease(t, gas - .35, .5) * away);
  sidePaper(c, 604, ease(t, lines - .4, .8) * away);
  faded(c, away, () => curves(c, t, m));
}

const PLOT = { x0: 650, x1: 850, y0: 420, unit: 96 };
/** Oxygen used and ATP made, as the model has them from just before the leak. */
function curves(c: Pen, t: number, m: Moments) {
  const lines = m("bypass", "看这两条线", "Look at these"), oxygenUp = m("bypass", "用掉的氧", "Oxygen use"), up = m("bypass", "往上走", "goes up"), atpDown = m("bypass", "造出的 ATP", "ATP output"), down = m("bypass", "往下掉", "goes down");
  const gas = m("bypass", "油门踩得更深", "You're stepping"), slower = m("bypass", "车却更慢", "and the car"), lost = m("bypass", "漏掉的能量", "The energy that leaks");
  const { x0, x1, y0, unit } = PLOT, sx = (s: number) => lerp(x0, x1, (s + BEFORE) / (BEFORE + AFTER)), sy = (v: number) => y0 - unit * v;
  const k = ease(t, lines, .5);
  faded(c, k, () => {
    line(c, `M${x0} 62V${y0}H${x1 + 62}`, C.ink, 2.6);
    line(c, `M${x0 - 6} 72L${x0} 60L${x0 + 6} 72M${x1 + 51} ${y0 - 6}L${x1 + 63} ${y0}L${x1 + 51} ${y0 + 6}`, C.ink, 2.6);
    c.save();
    c.setLineDash([3, 8]);
    line(c, `M${x0} ${sy(1)}H${x1 + 48}M${sx(0)} 104V${y0}`, C.inkSoft, 2);
    c.restore();
  });
  say(c, tr("开始漏", "Leak starts"), sx(0) + 2, y0 + 25, { size: 21, weight: 600, color: C.ink, alpha: k });
  const draw = (i: 1 | 2, from: number, to: number, ink: string, strong: number) => {
    const far = lerp(-BEFORE, AFTER, clamp((t - from) / Math.max(.8, to - from))), pts = history.filter(([s]) => s <= far);
    if (t < from || !pts.length) return;
    const d = `M${pts.map(p => `${sx(p[0])} ${sy(p[i])}`).join("L")}`;
    line(c, d, C.paper, 12);
    line(c, d, ink, 6 + 3 * strong);
    const end = pts[pts.length - 1], ex = sx(end[0]) + 10, ey = sy(end[i]);
    if (i === 1) oxygen(c, ex + 14, ey, 13 * (1 + .18 * strong), { angle: -.3 });
    else atp(c, ex + 26, ey, 14.5 * (1 + .18 * strong));
  };
  const pulse = (at: number, to: number) => during(t, at, to, .3);
  const red = mix(C.selfish, C.ink, .08), gold = mix(C.energy, C.ink, .12);
  // The pen reaches the bend as the voice says which way it goes.
  draw(1, oxygenUp, up + .9, red, pulse(gas - .1, slower - .05));
  draw(2, atpDown, down + .9, gold, pulse(slower - .1, lost - .2));
  if (t > lines) dot(c, x0, sy(1), 7 * k, C.ink);
  say(c, tr("用掉的氧", "Oxygen use"), 782, 62, { size: 27, weight: 700, color: mix(red, C.ink, .2), alpha: ease(t, oxygenUp, .35) });
  say(c, tr("造出的 ATP", "ATP output"), 826, sy(1) - 28, { size: 27, weight: 700, color: mix(C.energy, C.ink, .5), alpha: ease(t, atpDown, .35) });
}

/** The road under the car. */
const CAR_Y = 388;
/** Stepping harder on the gas, and slowing down. */
function drive(c: Pen, t: number, m: Moments, k: number) {
  if (k <= 0) return;
  const gas = m("bypass", "油门踩得更深", "You're stepping"), slower = m("bypass", "车却更慢", "and the car"), lost = m("bypass", "漏掉的能量", "The energy that leaks");
  const press = through(t, [gas - .1, .12], [gas + .7, .8], [slower, .8], [slower + .8, 1]);
  // Its speed falls away while the pedal goes down.
  const from = gas - .4, brisk = slower - from, slow = (s: number) => Math.max(0, s - brisk), end = Math.min(t, lost + 1) - from;
  const way = (s: number) => Math.min(105, 165 / brisk) * Math.min(s, brisk) + 10 * slow(s) + 52 * (1 - Math.exp(-slow(s) / .55)), speed = way(end) - way(end - .1);
  const x = 140 + way(end);
  faded(c, k, () => {
    country(c);
    // The rush of air behind it dies down as it slows.
    const rush = 1 - ease(t, slower - .1, .45);
    if (rush > 0) for (const [i, up] of [96, 70, 40].entries()) line(c, `M${x - 92 - 8 * i} ${CAR_Y - up}h${-Math.max(0, speed - 1.6) * (9 - i) * rush}`, wash(C.ink, .55 * rush), 3);
    car(c, x, t, press);
    pedal(c, 150, 142, 104, press);
  });
}

// ---------- the worker again ----------

/** Heat inside and all round them, in the units of the figure. */
function heat(c: Pen, t: number, k: number) {
  const g = c.createRadialGradient(0, 110, 30, 0, 110, 330);
  for (const [at, a] of [[0, .85], [.4, .6], [.7, .25], [1, 0]]) g.addColorStop(at, wash(ember, a * k));
  c.fillStyle = g;
  c.fillRect(-340, -230, 680, 680);
  for (let i = 0; i < 11; i++) {
    const u = (t * .36 + i * .618) % 1, x = 26 * (i - 5) + 14, y = lerp(Math.abs(i - 5) < 2 ? -40 : 84, Math.abs(i - 5) < 2 ? -120 : -90, u);
    faded(c, k * Math.sin(Math.PI * u), () => waft(c, x, y, 64, t + i, 6.5));
  }
}

function again(c: Pen, t: number, m: Moments, run: Leaking) {
  const from = m("bypass", "那些工人", "That's why"), end = m.end("bypass"), zoom = NEAR * through(t, [from - .5, 1.1], [end + .6, .94]);
  camera(c, AIM[0] + 14, AIM[1] - 2, zoom, () => works(c, t, { thin: 1, sweat: 1, fever: 1, shut: .25 }, .5, zoom, ease(t, from - .3, .8)));
  // The glowing membrane closes into the chest it belongs to.
  const [x, y] = [W / 2 + (WORKER.x + 1 - AIM[0] - 14) * zoom, H / 2 + (WORKER.y + 178 * WORKER.scale - AIM[1] + 2) * zoom], k = ease(t, from - .15, 1.35);
  porthole(c, lerp(W / 2, x, k), lerp(H / 2, y, k), 620 * (1 - k) ** 1.6, () => {
    c.drawImage(ground("water"), 0, 0, W, H);
    leakage(c, t, m, run);
  });
}
