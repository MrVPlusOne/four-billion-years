// A stone, a race, and a closer look at what it is that travels.
import { tr } from "../../i18n";
import { record, SPAN, WIDTH } from "../../sims/cable-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { leakGap, leakGate, leakSize, membrane, pump, pumpGap, pumpSize } from "../membrane";
import { bead } from "../membrane-art";
import { family } from "./machines-shore";
import { dodge, finish, laboratory, racers, stone, sun } from "./nerve-art";

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("speed", zh, en), g = (zh: string, en: string) => m("gates", zh, en);
  return {
    start: m("speed"), brain: s("脑子", "brain"),
    flash: s("一闪就没", "messages that are gone"), remember: s("记住一辈子", "it can remember"),
    first: s("先看这消息", "So first"), fly: s("一块石头", "A stone"),
    jerk: s("你头一偏", "you jerk"), message: s("消息，是沿着神经", "The message runs"), run: s("沿着神经", "runs along"),
    year: s("一八五〇年以前", "Before eighteen fifty"), light: s("像光", "as fast as light"),
    later: s("后来", "Then someone"), leg: s("青蛙的腿", "in a frog"), ask: s("它跑得有多快", "How fast does it travel"),
    car: m("gates"), speed: g("一小时", "About sixty"), wire: g("它跟电线", "It isn't like"),
    wall: g("神经的膜上", "Along the membrane"), gates: g("一扇一扇的小门", "rows of little gates"),
    normally: g("平时", "Normally"), pumps: g("一台台小泵", "tiny pumps"),
    sodium: g("钠赶到外面", "sodium out"), charge: g("带正电", "positive charge"),
    packed: g("堆得满满的", "piled up outside"), shock: g("这里电一下", "Give it a small shock"),
    opens: g("门开了", "A gate opens"), rush: g("钠涌进来", "sodium rushes in"),
    jumps: g("电压一跳", "the voltage jumps"), push: g("这一跳", "That jump"),
    next: g("隔壁的门", "the next gate"), one: g("一扇，接着", "One after"),
    tiles: g("像倒下去的骨牌", "like falling dominoes"), nothing: g("没有谁", "Nothing runs"),
    travels: g("一路跑过去的", "What travels"), end: m.end("gates"),
  };
}
type Plan = ReturnType<typeof plan>;

function reflex(c: Pen, t: number, p: Plan) {
  const sky = cached("sky", () => plate(960, 540, q => {
    q.drawImage(ground(), 0, 0, 960, 540);
    bloom(q, 240, 150, 400, 180, C.membrane, .09, 16);
    bloom(q, 853, 475, 420, 182, C.energy, .12, 47);
    for (const ridge of [
      "M0 351L312 274L370 294L417 315L494 351L550 339L676 384L762 362L793 375L881 333L926 344L960 328V541H0Z",
      "M0 389Q294 309 615 455Q758 505 961 375V541H0Z",
      "M0 395Q188 337 440 465L673 496L857 464L961 478V541H0Z",
    ]) {
      const path = new Path2D(ridge);
      q.save();
      q.clip(path);
      fill(q, path, wash(C.membrane, .12));
      bloom(q, 892, 382, 202, 113, C.membrane, .15, 21);
      grain(q, path, .15);
      q.restore();
    }
  }));
  c.drawImage(sky, 0, 0, 960, 540);
  const duck = ease(t, p.jerk, .55) * (1 - ease(t, p.message, .76));
  const x = through(t, [p.start, 449], [p.flash + .65, 274], [p.message, 274], [p.run + .8, 388], [p.year, 388], [p.year + 1.7, 274]);
  const show = ease(t, p.brain) * (1 - during(t, p.fly - .2, p.message + .66, .6)) * (1 - ease(t, p.year + 1.06));
  const pulse = t < p.fly ? (t - p.flash) / Math.min(1.14, p.remember - p.flash) : (t - p.run) / Math.min(1.12, p.year - p.run);
  dodge(c, t, x, duck, show, pulse);
  faded(c, during(t, p.flash, p.fly, .72), () => {
    c.translate(48, -12);
    family(c, t, .38, 0, ease(t, p.remember, Math.max(1.5, p.first - p.remember)));
  });
  if (t > p.fly && t < p.message + .25) {
    const travel = .32 / (p.jerk - p.fly);
    stone(c, t < p.jerk ? (t - p.fly) * travel : .32 + .68 * (t - p.jerk) / (p.message + .25 - p.jerk));
  }
  say(c, tr("1850 年以前", "Before 1850"), 742, 132, { size: 48, weight: 670, alpha: during(t, p.year, p.later + .06) });
  faded(c, ease(t, p.light), () => {
    sun(c, 810, 273, t);
    for (const d of [-1, 0, 1]) drawn(c, `M750 ${273 + 8 * d}L430 271`, 323, ease(t, p.light + .24, .42), C.energy, 3.4);
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), lab = ease(t, p.later, .55), lineUp = ease(t, p.ask, .5);
  const zoom = ease(t, p.wire + .28, Math.max(1.8, p.wall - p.wire + .04));
  const magnify = ease(t, p.wall - .72, 1.03);
  if (lab < 1) reflex(c, t, p);
  if (lineUp < 1) faded(c, lab, () => camera(c, 480, 270, 1 + .07 * ease(t, p.later, p.ask - p.later), () => laboratory(c, ease(t, p.leg))));
  if (magnify < 1) faded(c, lineUp, () => {
    const start = ease(t, p.car, .59), drive = clamp((t - p.car - .56) / (p.wire - p.car + .33));
    const speed = during(t, p.speed, p.wire + .28, .4);
    // Keep the lit patch in shot all the way into the top wall of the axon.
    const scale = 1 + 8 * zoom;
    const k = (1 - zoom) / scale;
    camera(c, finish - (finish - 480) * k, 423 - 153 * k, scale, () =>
      racers(c, t, start, drive, speed, 1 - ease(zoom, 0, .25)));
  });
  faded(c, magnify, () => closeUp(c, t, p));
}

// Follow the course cable experiment, stimulated at the first of seven sites.
// Slow the clock between the initial opening and its neighbour's response.
const wave = record(null, [{ site: 0, start: 0 }], 13);
// Extend the uniform interior of the recorded cable by replaying the
// same local response one propagation interval later at each new site.
const gates = Array.from({ length: 16 }, (_, i) => 206 * i);
const interval = wave.sites[4].peak - wave.sites[3].peak;
const localTick = (tick: number, i: number) => clamp(tick - Math.max(0, i - 4) * interval, 0, wave.end);
const pumps = gates.filter((_, i) => !(i % 2)).map(x => x + 103);
const thick = 92, pumpWall = thick * .84, r = 9.4;
const holes = [...gates.map(x => leakGap(x, thick)), ...pumps.map(x => pumpGap(x, pumpWall))];

function tickAt(t: number, p: Plan) {
  const [first, second] = wave.sites;
  const start = first.crossings[0];
  if (t < p.one) return through(t, [p.shock, 0], [p.opens, start - 17], [p.rush, start - 4],
    [p.jumps, start + 4], [p.push, first.peak], [p.next, second.crossings[0] - 8], [p.one, second.peak]);
  const sixth = wave.sites[4].peak + 2 * interval;
  if (t < p.nothing) return lerp(second.peak, sixth, (t - p.one) / (p.nothing - p.one));
  return lerp(sixth, sixth + interval * 5.7, clamp((t - p.nothing) / (p.end - p.nothing + .31)));
}

const samples = SPAN * (gates.length - 1), far = gates[gates.length - 1];

function potential(frame: number, i: number) {
  const offset = Math.max(0, i - 4 * SPAN);
  const f = localTick(frame, 4 + offset / SPAN), j = i - offset;
  return lerp(wave.voltage[Math.floor(f) * WIDTH + j], wave.voltage[Math.ceil(f) * WIDTH + j], f % 1);
}

// Strips of pigment on the inside of the membrane. Each samples the local
// voltage, so the front reaches the next gate before that gate opens.
function voltage(c: Pen, frame: number) {
  const start = -96, end = far + 96;
  const ink = c.createLinearGradient(start, 0, end, 0);
  ink.addColorStop(0, wash(C.proton, 0));
  for (let i = 0; i <= samples; i++) {
    const v = potential(frame, i);
    ink.addColorStop((far * i / samples - start) / (end - start), wash(C.proton, clamp((v + 59) / 85)));
  }
  ink.addColorStop(1, wash(C.proton, 0));
  const innerEdge = new Path2D(`M${start} 52H${end}`);
  c.strokeStyle = ink;
  for (const [width, opacity] of [[87, .09], [61, .16], [37, .38], [19, .95]]) {
    faded(c, opacity, () => {
      c.lineWidth = width;
      c.stroke(innerEdge);
    });
  }
}

// In the wide view the outline of the rising voltage appears below its place
// on the nerve. It keeps the same shape on the last, unhurried pass.
function trace(c: Pen, frame: number, x0: number, x1: number) {
  const graph = new Path2D();
  for (let i = 0; i <= samples; i++) {
    const v = potential(frame, i);
    graph.lineTo(lerp(x0, x1, i / samples), 442 - .77 * (v + 65));
  }
  line(c, `M${x0} 442H${x1}`, C.machine, 1.6);
  line(c, graph, C.proton, 5);
  graph.lineTo(x1, 442);
  graph.lineTo(x0, 442);
  fill(c, graph, wash(C.proton, .17));
  say(c, tr("电压", "Voltage"), 81, 399, { size: 21, weight: 650 });
}

function ion(c: Pen, x: number, y: number) {
  bead(c, x, y, r, C.energy);
  line(c, `M${x - 4.5} ${y}h9M${x} ${y - 4.5}v9`, C.ink, 2.2);
}

// Each pump draws in, shuts behind its load and opens to the outside.
function pumping(c: Pen, x: number, time: number) {
  const cycle = clamp(time, 0, 2) % 1;
  // The asymmetric engine sits on the cytoplasmic side of the pump.
  const lobe = oval(x - 29, 51 + 4 * Math.sin(2 * Math.PI * cycle), 25, 28, -.4);
  fill(c, lobe, mix(C.machine, C.ok, .48));
  line(c, lobe, C.ink, 2.2);
  line(c, `M${x - 45} 57q5 15 23 13`, C.water, 2);
  pump(c, x, 0, pumpSize(pumpWall), {
    station: 2,
    inner: during(cycle, 0, .5, .12), outer: during(cycle, .5, 1, .12),
  });
  for (let i = 0; i < 2; i++) {
    const u = time - i;
    const y = through(u, [.09, 113 + i * 27], [.36, 0], [.6, 0], [.91, -88 - 24 * i]);
    const dx = (i ? -1 : 1) * (25 * (1 - ease(u, -.24, .31)) + 12 * ease(u, .85, .28));
    ion(c, x + dx, y);
  }
}

// Leave a clear way into each pore. Further out, a diffuse crowd
// of ions continues beyond the left and right edges of the screen.
function scattered() {
  const random = brushRandom(821), ions: { x: number; y: number; phase: number }[] = [];
  for (let i = 0; i < 1150; i++) {
    const x = random() * (far + 445) - 228, y = -167 - 215 * random();
    if (!ions.some(a => (a.x - x) ** 2 + (a.y - y) ** 2 < 29 ** 2)) ions.push({ x, y, phase: 6 * random() });
  }
  return ions;
}

const reservoir = scattered();

function patch(c: Pen, t: number, x: number, i: number, frame: number, focus: number) {
  const site = wave.sites[Math.min(i, 4)], age = frame - site.crossings[0];
  const sample = (a: Float32Array) => lerp(a[Math.floor(frame)], a[Math.ceil(frame)], frame % 1);
  // One representative channel of the population. Magnify the first small
  // fraction conducting, then let the lips meet as sodium channels inactivate.
  const h = sample(site.h);
  const open = clamp(12 * sample(site.m) ** 3 * h - .035) * ease(h, .12, .14);
  c.save();
  c.translate(x, 0);
  c.scale(1 + .25 * open, 1);
  leakGate(c, 0, 0, leakSize(thick), open);
  c.restore();
  // The slit and two ink strokes make the moment of opening readable at a distance.
  faded(c, open, () => {
    line(c, `M${x} -48v94`, wash(C.proton, .35 + .49 * ease(age, 2, 9)), 17 * open);
    for (const d of [-1, 1]) {
      line(c, `M${x + d * 14} 70l${d * 9} 18M${x + d * 33} 62l${d * 13} 11`, C.proton, 5);
    }
  });
  for (const [j, [dx, y]] of [[-57, -79], [-35, -103], [-69, -120], [-51, -144], [49, -82], [52, -126]].entries()) {
    if (!i && dx < 0 && j !== 0) continue;
    const u = j * 8 + x + t;
    ion(c, x + dx + 4 * Math.sin(u), y + 4 * Math.cos(u));
  }
  const positions = [[-4, -77, -39, 105], [12, -103, -11, 117], [-11, -133, 19, 106], [-32, -76, 48, 122]];
  for (const [j, [sx, sy, ex, ey]] of positions.entries()) {
    const local = age - j * 5;
    const phase = t * 1.5 + j + i;
    const u = clamp((local + 4) / 18), pass = u * u * (3 - 2 * u);
    const y = lerp(sy, ey, pass);
    const dx = sx * (1 - ease(local, -10, 7)) + ex * ease(local, 9, 7);
    const drift = 1 - during(local, -7, 14, 4);
    const px = x + dx + 3 * Math.sin(phase) * drift, py = y + 3 * Math.cos(phase) * drift;
    ion(c, px, py);
    if (i === 5 && j === 0) ring(c, px, py, 22, 22, focus);
  }
}

const pitch = 118, tileH = 148, tileW = 26;

// Each tile turns about its lower right edge. Once it touches its neighbour
// the two angles are constrained by the width of the gap between the tiles.
function dominoes(c: Pen, tick: number, y: number) {
  const tile = cached("bone", () => plate(34, 156, p => {
    const body = new Path2D();
    body.roundRect(4, 4, tileW, tileH, 3);
    fill(p, body, mix(C.membrane, C.ink, .42));
    p.save();
    p.clip(body);
    bloom(p, 8, 42, 22, 49, C.membrane, .7, 12);
    grain(p, body, .65);
    line(p, "M9 0V158M13 78H31", wash(C.paper, .54), 1.6);
    for (const y of [24, 41, 58, 106, 127]) dot(p, 20, y, 3.7, C.paper);
    p.restore();
    line(p, body, C.ink, 1.8);
  }));
  line(c, `M30 ${y}H952`, wash(C.ink, .62), 2);
  let a = 0;
  for (let i = 6; i >= 0; i--) {
    const x = 86 + pitch * i, start = wave.sites[i].crossings[0] - 7;
    const end = i === 6 ? start + 43 : wave.sites[i + 1].crossings[0] - 7;
    const k = clamp((tick - start) / (end - start));
    const contact = i === 6 ? Math.PI / 2 : a + Math.asin((pitch * Math.cos(a) - tileW) / tileH);
    a = contact * k * (.64 + .36 * k);
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.drawImage(tile, -tileW - 4, -tileH - 4, 34, 156);
    c.restore();
  }
}

function closeUp(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const pull = clamp((t - p.next - .1) / (p.tiles - p.next + .15));
  const wide = pull * pull * (3 - 2 * pull);
  const compare = during(t, p.tiles, p.nothing + .72, .54);
  const focus = during(t, p.nothing, p.travels + .24, .4);
  const close = through(t, [p.wire, .5], [p.wall + .8, 1.19], [p.normally, 1.19],
    [p.sodium, 1.85], [p.packed, 1.85], [p.shock + .7, 2.03]);
  const centre = through(t, [p.normally, 307], [p.sodium, 103], [p.packed, 103], [p.shock + .7, 73]);
  // Ease the first gate's screen position so it never runs off the left edge.
  const zoom = lerp(close, pitch / 206, wide);
  const pan = ease(t, p.tiles, p.nothing - p.tiles) * 1.4 + 5.7 * clamp((t - p.nothing) / (p.end - p.nothing + .31));
  const mid = lerp(centre * close, (3 + pan) * pitch - 18, wide) / zoom;
  const y = lerp(250, 205 - 25 * compare, wide);
  const frame = tickAt(t, p);
  const loc = (x: number) => 480 + zoom * (x - mid);
  const supply = clamp((t - p.pumps) / (p.packed - p.pumps + .76));
  const wall = y + .45 * thick * zoom;
  c.fillStyle = wash(C.membrane, .09);
  c.fillRect(0, wall, 960, 540 - wall);
  camera(c, mid, (270 - y) / zoom, zoom, () => {
    for (const a of reservoir) {
      if (a.y * zoom + y < -18 || Math.abs(loc(a.x) - 480) > 503) continue;
      const u = a.phase + t;
      faded(c, 1 - .38 * wide * clamp((-a.y - 180) / 130), () =>
        ion(c, a.x + 4 * Math.sin(u), a.y + 5 * Math.cos(1.1 * u)));
    }
    voltage(c, frame);
    membrane(c, { x0: -612, x1: far + 300, t, thick, gaps: holes });
    pumps.forEach((x, i) => pumping(c, x, 2.1 * supply - (i % 3) * .05));
    gates.forEach((x, i) => {
      if (Math.abs(x - mid) < 480 / zoom + 110) patch(c, t, x, i, localTick(frame, i), focus);
    });
  });
  const tag = (label: string, x: number, dy: number, dx: number, alpha: number) => faded(c, alpha, () => {
    const start = loc(x), bottom = y + dy * zoom;
    const d = `M${start} ${bottom}L${start + dx} ${bottom + 37}`;
    line(c, d, C.paper, 6);
    line(c, d, C.ink, 2);
    say(c, label, start + dx, bottom + 54, { size: 26, weight: 660 });
  });
  tag(tr("膜", "Membrane"), 324, 48, 32, during(t, p.wall, p.normally + .16));
  tag(tr("门", "Gate"), 206, 58, 26, during(t, p.gates, p.shock));
  tag(tr("泵", "Pump"), 84, 78, -55, during(t, p.pumps, p.shock));
  faded(c, during(t, Math.min(p.sodium, p.charge), p.shock), () => {
    const u = t;
    const d = `M147 77L${loc(-57 + 4 * Math.sin(u)) - 18} ${y + (-79 + 4 * Math.cos(u)) * zoom - 11}`;
    line(c, d, C.paper, 6);
    line(c, d, C.ink, 2);
    say(c, tr("钠  Na⁺", "Sodium  Na⁺"), 144, 56, { size: 27, weight: 690 });
  });
  faded(c, during(t, p.shock, p.rush, .31), () => {
    const x = loc(0);
    c.translate(x - 222, y - 104 * zoom);
    c.rotate(-.48);
    const bolt = "M-16 -8H19L-3 52L26 51L-14 119L-1 70H-27Z";
    fill(c, bolt, mix(C.energy, C.paper, .2));
    line(c, bolt, C.ink, 3.5);
  });
  faded(c, during(t, p.jumps, p.one, .4), () => {
    const x = Math.max(115, loc(0) - 206);
    say(c, tr("电压", "Voltage"), x, 419, { size: 28, weight: 640 });
    drawn(c, `M${x + 73} 443v-54m-10 14l10 -14l10 14`, 95, ease(t, p.jumps, .6), C.proton, 5);
  });
  faded(c, ease(t, p.nothing + .56), () => trace(c, frame, loc(0), loc(far)));
  faded(c, compare, () => dominoes(c, frame, 462));
}
