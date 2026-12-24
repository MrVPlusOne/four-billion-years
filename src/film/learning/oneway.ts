// Follow a single firing from the hillock, then let the same gates fire again.
import { tr } from "../../i18n";
import { RIM } from "../../sims/cable-art";
import { DT, record } from "../../sims/cable-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { neuron } from "../cells";
import { blue, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { leakGap, leakGate, leakSize, membrane } from "../membrane";
import { cochlea } from "../symbiosis/deaf-ear";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("oneway", zh, en);
  return {
    start: m("oneway"), body: at("因为神经细胞", "Because most nerve cells"),
    near: at("靠近自己身子", "start firing"), fire: at("先响起来的", "at the end near"),
    ahead: at("前面", "Ahead is"), ready: at("准备好的门", "ready to go"), behind: at("身后", "Behind,"),
    fuse: at("它像一根", "It's like a burning fuse"), once: at("一次，就没了", "once, and it's gone"),
    gone: at("就没了", "and it's gone"),
    gates: at("这些门", "These gates"), again: at("又能再开", "in a moment"),
    hear: at("替你听声音的神经", "Some of the nerves"), rate: at("跑上几百回", "hundreds of times"),
  };
}
type Plan = ReturnType<typeof plan>;

// Seven patches of the lecture's bare fibre. Pause when the third fires:
// the two to its left are inactivated and the four to its right are ready.
const { sites } = record(null, [0, 14, 25, 36].map(start => ({ site: 0, start })), 48);
const X = (i: number) => 90 + 130 * i;
const Y = (x: number) => 319 + 10 * Math.sin((x - 370) / 169);
const thick = 92, size = leakSize(thick);

// The two long traversals run evenly so that the intermediate gates get
// their full share of screen time. Linger on the first gate reopening.
function modelTime(t: number, p: Plan) {
  const open = (gate: number, pulse = 0) => sites[gate].crossings[pulse] * DT + .25;
  if (t < p.ahead) return open(0) * ease(t, p.fire, p.ahead - p.fire);
  const burn = p.fuse + .44, out = lerp(p.once, p.gone, .58);
  if (t < burn) return lerp(open(0), open(2), clamp((t - p.ahead) / (p.ready - p.ahead)));
  const last = sites[6].crossings[0] * DT + .47;
  if (t < out) return lerp(open(2), last, (t - burn) / (out - burn));
  if (t < p.again) return through(t, [out, last], [p.gates, 9.82],
    [lerp(p.gates, p.again, .72), 13.7], [p.again, open(0, 1)]);
  return Math.min(48, open(0, 1) + 9 * Math.max(0, t - p.again - .13));
}

function playback(t: number, p: Plan) {
  const tick = modelTime(t, p) / DT;
  // Interpolate the wave's position on the whole cell between successive
  // zero crossings. Both scales run on this same clock, even in a hold.
  const pulse = sites[0].crossings.filter(k => k <= tick).length - 1;
  if (pulse < 0) return { tick, front: 0, signal: undefined };
  const i = Math.min(5, sites.filter(site => site.crossings[pulse] <= tick).length - 1);
  const before = sites[i].crossings[pulse], next = sites[i + 1].crossings[pulse];
  const front = i + (tick - before) / (next - before);
  return { tick, front, signal: front > 7.15 ? undefined : .057 + .132 * front };
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const listen = ease(t, p.hear + .6, .84);
  c.drawImage(ground(), 0, 0, 960, 540);
  c.lineCap = c.lineJoin = "round";
  if (listen < 1) firing(c, t, p);
  faded(c, listen, () => listening(c, t, p));
}

function firing(c: Pen, t: number, p: Plan) {
  const { tick, front, signal } = playback(t, p);
  const close = ease(t, p.body, Math.min(2.2, p.fire - p.body)) * (1 - ease(t, p.again + .16, 1.6));
  const detail = during(t, p.body + .92, p.again + 1.2, .76);
  const fire = during(t, p.fuse, p.gates + .39, .57);
  const drift = 1 - ease(t, p.start, p.body - p.start);
  const x = lerp(204 - 13 * drift, 158, close), y = lerp(254, 98, close);
  const diameter = lerp(165 + 21 * drift, 108, close), length = lerp(666 + 15 * drift, 690, close);
  faded(c, 1 - close, () => {
    c.drawImage(cached("pool", () => plate(960, 540, q => {
      bloom(q, 784, -92, 457, 264, C.membrane, .1, 72);
      bloom(q, 947, 548, 308, 174, C.reporterA, .1, 38);
      bloom(q, 62, 387, 232, 301, C.membrane, .091, 12);
      grain(q, new Path2D("M0 0H960V540H0Z"), .16);
    })), 0, 0, 960, 540);
    neuron(c, 954, -114, 133, { angle: -2.03, t, length: 102, alpha: .14 });
    neuron(c, 739, 664, 120, { angle: 2.59, t, length: 96, alpha: .12 });
  });
  const mark = during(t, p.near, p.ahead + .45, .46), pen = mix(C.proton, C.ink, .26);
  faded(c, 1 - fire, () => {
    neuron(c, x, y, diameter, { length, signal, t });
    faded(c, mark, () => {
      const spot = oval(x + diameter * .81, y - 8, 31, 24, -.2);
      line(c, spot, C.paper, 6);
      line(c, spot, pen, 3);
    });
  });
  faded(c, fire, () => {
    c.translate(120, 5);
    c.scale(.75, .75);
    fuse(c, t, X(front), p.gone);
  });
  faded(c, detail, () => {
    faded(c, 1 - fire, () => {
      // Let the lower branchlets recede into paper before the enlargement.
      c.drawImage(cached("paper", () => plate(460, 280, q => {
        q.drawImage(ground(), 0, -124, 960, 540);
        q.globalCompositeOperation = "destination-in";
        const fade = q.createLinearGradient(0, 5, 0, 64);
        fade.addColorStop(0, wash(C.paper, 0));
        fade.addColorStop(1, C.paper);
        q.fillStyle = fade;
        q.fillRect(0, 0, 460, 280);
      })), 0, 124, 460, 280);
      const left = `M${x + .81 * diameter} ${y + 1 + mark * 15}Q216 151 90 190`;
      const lens = left + `M${x + length * .84} ${y + 23}Q774 172 870 201`;
      line(c, lens, C.paper, 5.5);
      line(c, lens, wash(C.inkSoft, .71), 1.75);
      faded(c, mark, () => drawn(c, left, 194, ease(t, p.near + .29, .62), pen, 2.8));
    });
    cutaway(c, t, tick);
    const names = [
      { from: 3, to: 6, at: p.ready, name: tr("准备好", "Ready") },
      { from: 0, to: 1, at: p.behind, name: tr("已锁上", "Locked") },
    ];
    for (const { from, to, at, name } of names) {
      faded(c, during(t, at, Math.max(p.fuse + .65, p.behind + 2.3)), () => {
        const a = X(from) - 37, b = X(to) + 37;
        line(c, `M${a} 403v10Q${a} 418 ${a + 8} 418H${b - 8}Q${b} 418 ${b} 413v-10`, C.inkSoft, 1.8);
        say(c, name, (a + b) / 2, 449, { weight: 660, size: 30, halo: false });
      });
    }
  });

}

// The width and inner bolt use the conductance and inactivation variables
// of cable-art. A closed bolt occludes the passage even as the lips relax.
function cutaway(c: Pen, t: number, tick: number) {
  c.drawImage(cached("axon", () => plate(960, 370, q => {
    q.translate(0, -170);
    const inside = new Path2D("M0 540");
    for (let x = 0; x <= 960; x += 8) inside.lineTo(x, Y(x));
    inside.lineTo(960, 540);
    fill(q, inside, C.water);
    for (let i = 0; i < 6; i++) bloom(q, 192 * i, 326, 218, 102, C.membrane, .1, 27 + i);
    q.clip(inside);
    bloom(q, 253, 488, 458, 174, C.membrane, .13, 207);
    bloom(q, 780, 567, 353, 193, C.reporterA, .18, 172);
    grain(q, inside, .21);
  })), 0, 170, 960, 370);
  const k = Math.round(tick);
  membrane(c, {
    x0: -20, x1: 980, thick, t, gaps: sites.map((_, i) => leakGap(X(i), thick)),
    along: x => ({ x, y: Y(x), nx: 0, ny: -1 }),
  });
  sites.forEach((s, i) => {
    const x = X(i), y = Y(x);
    const lock = ease((.34 - s.h[k]) * 5, .1, .8);
    const open = clamp(s.m[k] ** 3 * s.h[k] * 6) * (1 - lock);
    if (open > .02) {
      bloom(c, x, y, 53, 88, C.proton, .34 * open, 3);
      bloom(c, x, y + 43, 58, 41, C.energy, .56 * open, 9);
    }
    leakGate(c, x, y, size, open);
    if (lock > 0) bolt(c, x, y + 33, lock);
    // Sodium enters locally. No particle travels down the length of the fibre.
    for (const side of [-1, 1]) {
      const u = x + (42 + 7 * Math.sin(i * 4 + t)) * side;
      sodium(c, u, y - 83 + side * (8 + 6 * Math.sin(t * 2 + 3 * i)));
    }
    const passed = s.crossings.filter(at => (tick - at) * DT > -.31).length;
    const u = passed ? clamp(((tick - s.crossings[passed - 1]) * DT + .31) / 1.18) : 0;
    const drift = 8 * Math.sin(t * 2 + i) * (1 - ease(u, .02, .23));
    faded(c, 1 - ease(u, .88, .12), () => sodium(c, x + drift, y - 94 + 188 * u));
    faded(c, ease(u, .94, .06), () => sodium(c, x + 8 * Math.sin(t * 2 + i), y - 94));
  });
}

function sodium(c: Pen, x: number, y: number) {
  dot(c, x, y, 10, C.energy);
  line(c, oval(x, y, 10), RIM, 1.3);
  line(c, `M${x - 5} ${y}h10m-5 -5v10`, C.ink, 2.3);
}

function bolt(c: Pen, x: number, y: number, lock: number) {
  const left = x - 32, right = left + 64 * lock;
  faded(c, 3 * lock, () => {
    const d = `M${left} ${y}H${right}`;
    line(c, d, C.paper, 15);
    line(c, d, C.ink, 11);
    for (const end of [left, right]) {
      dot(c, end, y, 8, C.ink);
      dot(c, end, y, 3, C.dead);
    }
  });
}

// A twisted cord. Keep a brittle, broken trace of the burnt fibres.
const cordY = (x: number) => 119 + 18 * Math.sin(x / 134 - 1.35) + 5 * Math.cos(x / 63);
function cord(burnt: boolean) {
  return cached(burnt ? "cinder" : "twine", () => plate(960, 236, q => {
    const r = brushRandom(136), sepia = mix(C.energy, C.ink, .64);
    if (!burnt) {
      const core = new Path2D();
      for (let x = 74; x <= 893; x += 9) core.lineTo(x, cordY(x));
      line(q, core, sepia, 31);
    }
    for (let i = 0; i < 42; i++) {
      const x = 73 + 20 * i, y = cordY(x);
      q.save();
      q.translate(x, y);
      q.rotate(Math.atan((cordY(x + 5) - cordY(x - 5)) / 10));
      const fibre = new Path2D();
      if (burnt) {
        q.scale(.52 + .48 * r(), .37 + .39 * r());
        q.rotate((r() - .5) * .99);
        for (let j = 0; j < 21; j++) {
          const a = 2 * Math.PI * j / 21;
          fibre.lineTo((11 + 8 * r()) * Math.cos(a), (8 + 15 * r()) * Math.sin(a));
        }
        fibre.closePath();
      } else {
        fibre.addPath(new Path2D("M-22 -13Q-13 -21 -1 -16Q10 -10 20 14Q12 21 0 16Q-9 1 -22 -13Z"));
      }
      fill(q, fibre, burnt ? C.ink : mix(C.energy, C.paper, .52));
      q.save(); q.clip(fibre);
      bloom(q, 4, 13, 19, 17, burnt ? C.inkSoft : sepia, .72, 91 + i);
      bloom(q, -2, -12, 11, 7, burnt ? C.dead : C.paper, .53, 52 + i);
      grain(q, fibre, .94);
      for (let j = 0; j < 7; j++) {
        const a = j * 3 - 21;
        const d = burnt ? `M${a + 7} -17l${11 * r()} ${35 * r()}` : `M${a} -19q14 14 24 39`;
        line(q, d, wash(burnt ? C.dead : sepia, .28 + .35 * r()), .76);
      }
      q.restore();
      line(q, fibre, burnt ? C.ink : sepia, 1.55);
      for (let j = 0; j < 7; j++) {
        const a = r() * 22 - 11, b = (r() < .5 ? -1 : 1) * (14 + r() * 15);
        if (burnt) dot(q, a * 1.6, b * 1.43, .7 + r() ** 3 * 4.7, wash(C.ink, .23 + .68 * r()));
        else line(q, `M${a} ${b * .55}l${r() * 14 - 5} ${b * .29}`, wash(sepia, .62), .63);
      }
      q.restore();
    }
  }));
}

function fuse(c: Pen, t: number, front: number, gone: number) {
  const x = Math.min(921, front), y = cordY(x);
  for (const burnt of [false, true]) {
    c.save();
    c.beginPath();
    c.rect(burnt ? 0 : x, 0, burnt ? x : 960 - x, 236);
    c.clip();
    c.drawImage(cord(burnt), 0, 0, 960, 236);
    c.restore();
  }
  const heat = 1 - ease(t, gone - .39, .39);
  const r = brushRandom(78);
  for (let i = 0; i < 11; i++) {
    const u = (t * .61 + i / 11) % 1;
    bloom(c, x - u * (112 + 37 * r()), y - 107 * u, 26 + 38 * u, 16 + 20 * u,
      C.inkSoft, .094 * (1 - u) * (1 - ease(t, gone + .43, .91)), 340 + i);
  }
  faded(c, heat, () => {
    for (let i = 0; i < 86; i++) {
      const u = (t * (1.31 + r()) + r()) % 1, a = r() * 5.5 + .34;
      const dx = (46 + r() * 122) * Math.cos(a) - 44, dy = (31 + r() * 58) * Math.sin(a);
      const point = (k: number) => `${x + dx * k} ${y + dy * k + 27 * k * k}`;
      line(c, `M${point(.66 * u)}L${point(u)}`, wash(i % 3 ? C.proton : C.energy, 1 - u ** 4), 3.5 - 1.44 * u);
    }
    bloom(c, x - 8, y, 39, 27, C.proton, .8, 37);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, length = 32 + 17 * Math.sin(t * 9 + i);
      c.save(); c.translate(x, y); c.rotate(a);
      fill(c, `M-9 -11Q14 -10 ${length} 0Q16 2 -5 12Z`, i % 3 ? C.energy : C.proton);
      c.restore();
    }
    bloom(c, x, y, 18, 15, C.paper, 1, 24);
  });
}

function fibre(a: number, b: number) {
  const path = new Path2D();
  const segments = Math.max(2, Math.ceil((b - a) / 8));
  for (let i = 0; i <= segments; i++) {
    const x = lerp(a, b, i / segments);
    path.lineTo(x, 254 + 34 * Math.sin((x - 434) / 93) - .042 * (x - 463));
  }
  return path;
}

function listening(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  c.drawImage(cached("nerve", () => plate(960, 540, q => {
    bloom(q, 264, 223, 302, 246, C.proton, .056, 42);
    bloom(q, 835, 286, 342, 135, C.membrane, .1, 9);
    for (let i = -3; i <= 3; i++) {
      const d = `M471 ${279 + 10 * i}C585 ${298 + 14 * i} 627 ${365 + 13 * i} 778 ${318 + 16 * i}S908 ${303 + 20 * i} 992 ${289 + 26 * i}`;
      line(q, d, wash(blue, .53), 20);
      line(q, d, mix(C.membrane, C.paper, .76 + .03 * i), 17);
      line(q, d, wash(C.water, .56), 9);
      line(q, d, wash(blue, .22), 1.4);
    }
    const path = fibre(475, 992);
    line(q, path, blue, 36);
    line(q, path, mix(C.membrane, C.water, .65), 30);
    line(q, path, C.water, 20);
  })), 0, 0, 960, 540);
  // Shorten the interval at the ear, keeping each wave moving forwards.
  // The much faster real firing rate is given in words.
  const age = t - p.hear;
  for (let fire = -2; fire < age; fire += lerp(.55, .174 + .022 * Math.sin(13 * fire), ease(fire, .3, 1.49))) {
    const x = 472 + (age - fire) * 237;
    if (x > 1020) continue;
    for (let j = 0; j < 5; j++) {
      const tail = Math.max(472, x - 30 + 5 * j);
      line(c, fibre(tail, x), wash(C.proton, .33), 23 - j);
    }
    line(c, fibre(Math.max(472, x - 9), x), C.energy, 12);
  }
  cochlea(c, t, 288, 1.06);
  const amount = ease(t, p.rate, .44);
  say(c, tr("每秒几百回", "Hundreds of times"), 700, 99, { size: 42, weight: 700, alpha: amount });
  say(c, tr("", "a second"), 700, 148, { size: 33, weight: 590, alpha: amount });
}
