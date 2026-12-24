// Waddington's second view of the mountain, from underneath. A pair of
// antagonists tips one way or the other. The taut threads pull the floor down.
import { brushRandom, dot, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { roadblock } from "../molecules";
import { ball } from "./mountain-art";
import { landscape, track, well } from "./mountain-land";

const blue = C.membrane, orange = mix(C.proton, C.energy, .24);
const thread = mix(C.energy, C.paper, .64);
const sides = [-1, 1];

// The same two proteins as in the earlier bacterial toggle. One bears down
// on a contact while the other lifts clear of its own.
function pair(c: Pen, x: number, y: number, span: number, tilt: number, t: number, on: number, off: number) {
  c.save();
  c.translate(x, y);
  c.scale(span / 100, span / 100);
  const dy = 31 * tilt, dx = Math.sqrt(10000 - dy * dy);
  const beam = `M${-dx} ${-dy}L${dx} ${dy}`;
  line(c, beam, C.ink, 14);
  line(c, beam, thread, 8);
  dot(c, 0, 0, 16, C.ink);
  dot(c, 0, 0, 12, thread);
  dot(c, 0, 0, 6, C.inkSoft);
  for (const side of sides) {
    const u = dx * side, v = dy * side;
    const active = (1 + tilt * side) / 2;
    const colour = side < 0 ? blue : orange;
    c.save(); c.translate(u, v);
    const strength = lerp(.38 + .4 * ease(span, 55, 60), 1, active);
    dot(c, 0, 0, 46, C.ink);
    dot(c, 0, 0, 44, mix(C.machine, C.paper, strength));
    faded(c, strength, () => roadblock(c, 0, 25, 76, { t, ink: colour }));
    const rim = new Path2D();
    rim.arc(0, 0, 45, 0, Math.PI * 2);
    line(c, rim, mix(C.dead, colour, active), 5);
    faded(c, on * active, () => line(c, rim, thread, 8));
    faded(c, off * (1 - active), () => {
      dot(c, 0, 0, 42, wash(C.ink, .7));
      line(c, "M-16 -16L16 16M-16 16L16 -16", C.paper, 8);
    });
    c.restore();
    const foot = `M${side * 65} 78h${side * 60}`;
    line(c, foot, C.ink, 16);
    line(c, foot, mix(C.machine, thread, active), 9);
  }
  c.restore();
}

// The further rows, just large enough to see which end is down.
const small = (() => {
  const rand = brushRandom(863);
  return Array.from({ length: 18 * 37 }, (_, i) => {
    const row = Math.floor(i / 37), x = (i % 37 - .5 + .5 * (row % 2) + .19 * rand()) * 28;
    return { x, y: 56 + row * 28 + rand() * 7, sign: rand() < .54 ? -1 : 1, order: rand() };
  });
})();

function weave(c: Pen, change: number, spread: number) {
  const turns = small.map(({ x, sign, order }) => {
    const k = ease(change, .46 * order + .41 * Math.abs(x - 480) / 480, .13);
    return { k, bias: sign * (1 - 2 * k) };
  });
  for (const [i, { x, y, order }] of small.entries()) {
    const show = ease(spread, .59 * Math.abs(x - 480) / 480 + .15 * order, .24);
    if (!show) continue;
    const { k, bias } = turns[i], size = 3.3 + .7 * k;
    faded(c, show * (.38 + .62 * Math.sin(Math.PI * k)), () => {
      const strings = new Path2D();
      for (const s of sides) {
        const j = i - 37 + Math.floor(i / 37) % 2 + (s - 1) / 2;
        const above = small[j];
        if (above && Math.abs(above.x - x) < 28) strings.moveTo(above.x - s * 6, above.y - s * 3 * turns[j].bias);
        strings.lineTo(x + s * 6, y + s * 3 * bias);
        if (s < 0) strings.lineTo(x + 6, y + 3 * bias);
      }
      line(c, strings, thread, .94);
      for (const s of sides) dot(c, x + s * 6, y + s * 3 * bias, size, s * bias > 0 ? (s < 0 ? blue : orange) : C.dead);
    });
  }
}

function net(c: Pen, t: number, m: Moments, spread: number, swing: number, change: number, shift: number) {
  // Cut along the very same exposed edge as the preceding mountain view.
  const lip = new Path2D("M-6 211C51 249 39 346 106 350C142 352 132 290 156 290Q170 290 183 333");
  for (let i = -135; i <= 135; i++) lip.lineTo(...well(i / 100));
  lip.bezierCurveTo(811, 230, 801, 370, 864, 347);
  lip.quadraticCurveTo(934, 333, 968, 201);
  const wall = new Path2D(lip);
  wall.lineTo(968, 800); wall.lineTo(-6, 800);
  c.save();
  c.translate(0, -shift);
  c.clip(wall);
  c.translate(0, shift);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const appear = ease(t, m("lean", "想想那对", "Think of that"), .65) * (1 - ease(t, m("timing") + .26, .48));
  const on = ease(t, m("lean", "哪些开着", "which are on"));
  const off = ease(t, m("lean", "哪些关着", "which are off"), .43);
  c.globalAlpha *= appear;
  weave(c, change, spread);
  const y = lerp(334, 426, spread);
  for (let i = -2; i <= 2; i++) {
    const x = 480 + i * 186, main = !i, span = main ? lerp(152, 55, spread) : 55;
    const show = main ? 1 : ease(spread, .52 + .09 * Math.abs(i), .29);
    const step = ease(change, [4, 2, 0, 1, 3][i + 2] * .193, .22);
    const tilt = lerp(main ? swing : i % 2 ? -1 : 1, i % 2 ? 1 : -1, step);
    faded(c, show, () => {
      for (const s of sides) {
        const start = 480 + (x - 480) * .63 + span * .71 * s;
        const top = well((start - 480) / 220)[1] - shift;
        const u = x + s * span * Math.sqrt(1 - (.31 * tilt) ** 2), v = y + s * tilt * .31 * span;
        const slack = (1 - s * tilt) * .17 * (v - top);
        const cord = `M${start} ${top}Q${(u + start) / 2 + s * slack} ${(v + top) / 2 + slack} ${u} ${v}`;
        line(c, cord, wash(C.ink, .75), 5);
        line(c, cord, wash(thread, .65 + .35 * s * tilt), 2.7);
        dot(c, start, top, 5, thread);
      }
      pair(c, x, y, span, tilt, t, on, off);
    });
  }
  c.restore();
  c.save(); c.translate(0, -shift);
  line(c, lip, thread, 5.5);
  line(c, lip, C.ink, 1.8);
  c.restore();
}

export function underneath(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("lean", zh, en);
  const pair = a("想想那对", "Think of that"), two = a("两个停得住", "two places to rest");
  const cell = a("一个细胞里", "A cell has"), together = a("它们合在一起", "The places where");
  const valleys = a("就是一条条山沟", "those are the valleys");
  const roll = a("小球往下滚", "As the ball rolls down"), first = a("就是这些开关", "those switches");
  const stop = a("它停在哪条沟里", "And the valley it stops in");
  const rise = ease(t, m("timing"), 1.65);
  const shift = (206 * ease(t, m("lean") + .49, pair - m("lean") - .12) - 161 * ease(t, together, valleys - together + .47)) * (1 - rise);
  const spread = ease(t, cell, together - cell - .25);
  const swing = lerp(-1, 1, ease(t, two, .82));
  const change = clamp((t - first) / (stop - first));
  c.drawImage(ground("night"), 0, 0, 960, 540);
  c.save(); c.translate(0, -shift);
  landscape(c, t);
  const u = ease(t, roll, stop - roll), [x, y] = track("skin", u), r = 30 + 13 * u;
  faded(c, ease(t, valleys, .8) * (1 - ease(t, m("timing"), .6)), () => ball(c, x, y - r, r, -9 * u, t));
  c.restore();
  const open = ease(t, m("lean") + .31, .51) * (1 - ease(t, m("timing") + 1.03, .62));
  faded(c, open, () => net(c, t, m, spread, swing, change, shift));
}
