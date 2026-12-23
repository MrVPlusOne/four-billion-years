// A leak on purpose. A newborn lies in a draught and hardly shivers. Brown fat at its
// neck and back lets protons fall through a gate, past an idle turbine, and all their
// energy becomes heat. When the child is warm, the gate closes.
import { brushRandom, line, plate, type Pen } from "../../sims/illustration";
import { FONT } from "../../sims/lib";
import { tr } from "../../i18n";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { atp, crowd, leakGap, leakGate, leakSize, membrane, proton, riding, synthase, synthaseGap, synthaseSize } from "../membrane";
import { FAT, SPOT, child, draught, ember, halo, inRoom, room, tissue } from "./brownfat-art";

type Point = [x: number, y: number];

/** The moments of this shot, by what is being said. */
function plan(m: Moments) {
  const at = (zh: string, en: string) => m("brownfat", zh, en);
  const open = at("打开", "open a gate"), fat = at("有一种褐色", "they have a special"), heat = at("直接变成热", "straight into heat");
  return {
    start: m("brownfat"), open, fat, heat,
    cold: at("容易冷", "get cold easily"),
    shiver: at("不太会靠发抖", "not much good at shivering"),
    neck: at("脖子和背上", "Around the neck"),
    dive: fat + .75,
    leak: lerp(open + .5, at("让质子", "let protons"), .5),
    noAtp: at("不造 ATP", "doesn't make ATP"),
    out: heat + 1.15,
    warm: at("暖和了", "once the baby"),
    close: at("再把门关上", "the gate closes again"),
  };
}
type Plan = ReturnType<typeof plan>;

/** A zoom that feels even: each second multiplies it by the same amount. */
const zooming = (t: number, ...stops: [number, number][]) => Math.exp(through(t, ...stops.map(([s, z]): [number, number] => [s, Math.log(z)])));

// ---------- the child ----------

const nest = inRoom(FAT);

function nursery(c: Pen, t: number, p: Plan) {
  const heat = ease(t, p.out + .3, 2.1), cold = ease(t, p.cold - .2, 1.6) * (1 - ease(t, p.out + .5, 1.6));
  const away = t > p.open;
  const zoom = away ? .86 : zooming(t, [p.start, 1], [p.neck, 1.05], [p.neck + 1.2, 1.32], [p.dive, 1.36], [p.dive + 1.5, 15]);
  const k = away ? 0 : ease(t, p.neck, 1.3), d = away ? 0 : ease(t, p.dive - .3, 1.2);
  const cx = away ? 572 : lerp(lerp(480, 448, k), nest[0], d), cy = away ? 244 : lerp(lerp(272, 318, k), nest[1], d);
  camera(c, cx, cy, zoom, () => {
    room(c, t, cold, heat);
    halo(c, t, heat * (1 - .3 * ease(t, p.close, 1.2)));
    child(c, t, {
      cold, heat, hot: 1 - .4 * ease(t, p.close, 1.2),
      fat: ease(t, p.neck, .8), glow: ease(t, p.neck + .2, .9) * (.7 + .3 * heat),
      shiver: during(t, p.shiver, p.shiver + 1.7, .35) * (.4 + .1 * Math.sin(7 * t)),
    });
    draught(c, t, cold);
  });
  return [W / 2 + (nest[0] - cx) * zoom, H / 2 + (nest[1] - cy) * zoom] as Point;
}

// ---------- the membrane inside ----------

const THICK = 100, Y = 200, GATE = 322, TURBINE = 660;
const SIZE = leakSize(THICK), R = .07 * SIZE;
const above = crowd(5, 15, { x0: 20, y0: 18, x1: 940, y1: Y - THICK / 2 - 46 });
const PACE = .34;

/** Protons that go through the gate one after another, each with a place it comes from and one it drifts to. */
const queue = Array.from({ length: 60 }, (_, k) => {
  const rand = brushRandom(k * 37 + 11);
  rand(); rand();
  const from: Point = k < 7 ? [GATE + (k % 2 ? 1 : -1) * (40 + 32 * k), 62 + 44 * rand()] : [GATE + 420 * (rand() - .5), -40];
  const side = k % 2 ? 1 : -1;
  return { from, to: [GATE + side * (56 + 96 * rand()), Y + 110 + 120 * rand()] as Point, o: rand() * 6 };
});

function leaking(c: Pen, t: number, p: Plan) {
  const top = Y - .62 * SIZE, low = Y + .56 * SIZE;
  queue.forEach(({ from, to, o }, k) => {
    const through = p.leak + k * PACE, shut = through > p.close + .15;
    if (k >= 7 && t < through - 2.2 || t > through + 3.4 && !shut || through > p.close + 9 * PACE) return;
    const stir = (s: number): Point => [s * (4 * Math.sin(2.3 * t + o) + 2 * Math.sin(5.7 * t + 2 * o)), s * (4 * Math.sin(1.9 * t + 3 * o) + 2 * Math.sin(6.3 * t + o))];
    let x: number, y: number, wild = 1;
    if (shut) {
      // Too late: it waits outside.
      const u = ease(t, through - 2.2, 1.8), side = k % 2 ? 1 : -1;
      x = lerp(from[0], GATE + side * (20 + 13 * (k % 7)), u);
      y = lerp(from[1], 88 + 13 * (k % 3), u);
    } else if (t < through - .22) {
      // Ever faster as it nears the way down, so that they arrive one by one.
      const lead = k < 7 ? 1.2 : 1.9, u = clamp((t - through + .22 + lead) / lead) ** 2;
      x = lerp(from[0], GATE, 1 - (1 - u) ** 1.6);
      y = lerp(from[1], top, u);
      wild = 1 - u;
    } else if (t < through + .22) {
      x = GATE;
      y = lerp(top, low, (t - through + .22) / .44);
      wild = 0;
    } else {
      const v = 1 - Math.exp(-(t - through - .22) * 1.5);
      x = lerp(GATE, to[0], v);
      y = lerp(low, to[1], v);
      wild = v;
    }
    const [dx, dy] = stir(wild);
    faded(c, 1 - clamp((t - through - 2.4) / 1), () => proton(c, x + dx, y + dy, R));
  });
}

/** Red and gold light that wells up under the gate. */
function heatLight(c: Pen, x: number, y: number, r: number, k: number) {
  if (k <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, ink, a] of [[0, mix(C.energy, C.paper, .35), .98], [.16, mix(C.energy, ember, .45), .9], [.38, ember, .74], [.68, mix(ember, C.selfish, .4), .46], [1, C.selfish, 0]] as const) g.addColorStop(at, wash(ink, a * k));
  c.fillStyle = g;
  c.fillRect(-300, -300, 1600, 1200);
}

function inside(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("matrix", () => plate(W, H, q => {
    q.drawImage(ground("water"), 0, 0, W, H);
  })), -W, -H, W * 3, H * 3);
  c.fillStyle = wash(mix(C.proton, C.paper, .5), .26);
  c.fillRect(-W, -H, W * 3, H + Y);
  const heat = ease(t, p.heat, 1.1), fading = 1 - .55 * ease(t, p.close, 1.2);
  heatLight(c, GATE, Y + 90, 90 + 560 * heat, heat * fading);
  // The turbine coasts to a stop as soon as there is an easier way down.
  const past = t - p.open, turn = .6 + (past < 0 ? .22 * past : .22 * .3 * (1 - Math.exp(-past / .3)));
  membrane(c, { x0: -1200, x1: 2200, y: Y, thick: THICK, t, gaps: [leakGap(GATE, THICK), synthaseGap(TURBINE, THICK)] });
  synthase(c, TURBINE, Y, synthaseSize(THICK), { turn, load: riding(turn) });
  leakGate(c, GATE, Y, SIZE, ease(t, p.open, .7) * (1 - ease(t, p.close + .1, .75)));
  for (const [i, [x, y]] of above(t).entries()) if (Math.abs(x - GATE) > 70 || i % 2) proton(c, x, y, R);
  leaking(c, t, p);
  // No ATP comes of it.
  faded(c, ease(t, p.noAtp, .5), () => {
    faded(c, .62, () => atp(c, 846, 372, 25));
    const u = ease(t, p.noAtp + .3, .45);
    if (u > 0) line(c, `M${800} ${406}L${lerp(800, 892, u)} ${lerp(406, 338, u)}`, C.ink, 5);
  });
  say(c, tr("热", "Heat"), GATE, 420, { size: 60, weight: 700, color: mix(C.selfish, C.ink, .12), alpha: ease(t, p.heat, .5) * (1 - ease(t, p.out, .5)) });
}

// ---------- from one to the other ----------

const LENS = { x: 782, y: 172, r: 150 };

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), cell = p.dive + 1.35, enter = p.open - 1.15;
  const back = ease(t, p.out, 1.5);
  let spot: Point = [0, 0];
  if (t < cell || back > .02) spot = nursery(c, t, p);
  else c.drawImage(ground(), 0, 0, W, H);

  // Down into one brown cell.
  if (t > p.dive + .4 && t < p.open) faded(c, ease(t, p.dive + .55, .65), () => {
    const zoom = zooming(t, [p.dive + .3, .68], [cell + .2, 1.02], [enter, 1.1], [enter + 1.1, 11]);
    const k = ease(t, enter - .1, .8);
    camera(c, lerp(480, SPOT[0], k), lerp(270, SPOT[1], k), zoom, () => {
      tissue(c);
    });
  });
  // Through its membrane.
  if (t > enter + .4) {
    const R = lerp(590, LENS.r, back), x = lerp(480, LENS.x, back), y = lerp(270, LENS.y, back);
    const tie = ease(t, p.out + 1.3, .5);
    if (tie > 0) {
      const a = Math.atan2(spot[1] - y, spot[0] - x), end: Point = [x + R * Math.cos(a), y + R * Math.sin(a)];
      const d = `M${end[0]} ${end[1]}L${lerp(end[0], spot[0], tie)} ${lerp(end[1], spot[1], tie)}`;
      line(c, d, wash(C.paper, .85), 5);
      line(c, d, C.ink, 1.8);
    }
    faded(c, ease(t, enter + .45, .6), () => {
      c.save();
      if (back > 0) {
        c.beginPath();
        c.arc(x, y, R, 0, 7);
        c.clip();
      }
      c.translate(x - W / 2, y - H / 2);
      const zoom = back > 0 ? lerp(1, 1.2, back) : zooming(t, [enter + .3, .55], [p.open, 1.36], [p.noAtp - .5, 1.36], [p.noAtp + .5, 1]);
      const wide = ease(t, p.noAtp - .5, 1);
      camera(c, lerp(lerp(392, 480, wide), GATE, back), lerp(lerp(226, 270, wide), Y + 6, back), zoom, () => inside(c, t, p));
      c.restore();
      if (back > 0) {
        c.beginPath();
        c.arc(x, y, R, 0, 7);
        line(c, new Path2D(`M${x - R} ${y}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`), C.paper, 8);
        line(c, new Path2D(`M${x - R} ${y}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`), C.ink, 3);
      }
    });
  }
  tag(c, tr("褐色脂肪", "Brown fat"), 480, 438, during(t, p.fat, cell + .15, .35));
  tag(c, tr("线粒体", "Mitochondria"), 480, 438, during(t, cell + .2, enter + .9, .35));
}

/** A name on a soft patch of paper, over a busy picture. */
function tag(c: Pen, text: string, x: number, y: number, alpha: number) {
  faded(c, alpha, () => {
    c.font = `700 30px ${FONT}`;
    const w = c.measureText(text).width + 40;
    c.beginPath();
    c.roundRect(x - w / 2, y - 25, w, 50, 14);
    c.fillStyle = wash(C.paper, .93);
    c.fill();
    say(c, text, x, y + 1, { size: 30, weight: 700, halo: false });
  });
}
