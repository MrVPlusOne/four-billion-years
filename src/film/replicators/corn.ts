// A speckled ear of maize, down to the one cell where a transposon leaves the
// pigment gene, and back out with that cell's family until it is a spot on a kernel.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Point } from "../../sims/maize-model";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { tr } from "../../i18n";
import {
  EAR_H, EAR_W, FOUNDERS, GROWN, HERO, ON_EAR, ROUNDS, around, belongs, cellSize, coat, ear, heartOf, honey, kernel, kernels, mature, members, nucleus, patch,
  perch, pigment, placed, plum, rimPath, shapes, skin, smooth, softly, umber, type Cell, type Family, type Gene, type Kernel,
} from "./corn-art";

/** A place in the followed kernel's own space, 400 × 440, and how large it looks. */
interface View { x: number; y: number; zoom: number; tilt: number; left?: number; top?: number }

/** Passes through `stops` without halting at each: a camera or a growth that never stutters. */
function flowing(t: number, ...stops: [number, number][]) {
  let sum = 0;
  for (let i = -4; i <= 4; i++) {
    const at = t + i * .11, k = stops.findIndex(([s]) => s > at);
    if (k < 1) sum += stops[k ? stops.length - 1 : 0][1];
    else sum += lerp(stops[k - 1][1], stops[k][1], (at - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]));
  }
  return sum / 9;
}

// ---------- which cells this story is about ----------

interface Cast { early: Family; late: Family; others: Family[]; heart: Point; lateHeart: Point; first: number; second: number }
let cast_: Cast | undefined;
function cast(): Cast {
  if (cast_) return cast_;
  const nearest = (level: number, x: number, y: number): Family => {
    const far = (i: number) => { const [a, b] = heartOf([level, i]); return Math.hypot(a - x, b - y); };
    return [level, Array.from({ length: FOUNDERS * 2 ** level }, (_, i) => i).reduce((a, b) => far(b) < far(a) ? b : a)];
  };
  const early = nearest(0, -47, 56), late = nearest(4, 111, 13);
  const [ex, ey] = heartOf(early), [lx, ly] = heartOf([0, late[1] >> 4]);
  const random = brushRandom(613), others: Family[] = [];
  for (let level = 2; level <= ROUNDS; level++) for (let i = 0; i < 2.4 * 2 ** (level * .62); i++) {
    const f: Family = [level, Math.floor(random() * FOUNDERS * 2 ** level)], [x, y] = heartOf(f);
    if (Math.hypot(x - ex, y - ey) > 82 && Math.hypot(x - lx, y - ly) > 58) others.push(f);
  }
  const first = skin(0).find(s => s.index === early[1])!.due;
  // Two are four once both of them have divided.
  const second = Math.max(...skin(first + .1).filter(s => belongs(s, early)).map(s => s.due));
  return cast_ = { early, late, others, heart: [ex, ey], lateHeart: [lx, ly], first, second };
}

// ---------- the skin ----------

const stamp = (dark: boolean, i: number) => cached(`corn-cell-${dark}-${i % 3}`, () => plate(200, 200, c => {
  const all = new Path2D("M0 0H200V200H0Z"), seed = 3 + i % 3 * 5;
  fill(c, all, dark ? plum : mix(C.paper, honey, .2));
  bloom(c, 100, 100, 84, 78, C.paper, dark ? .16 : .55, seed);
  bloom(c, 160, 176, 90, 46, dark ? C.ink : honey, dark ? .22 : .2, seed + 1);
  bloom(c, 18, 60, 34, 96, dark ? C.selfish : C.energy, .2, seed + 2);
  grain(c, all, dark ? .3 : .16);
}));

interface Young {
  tau: number;
  /** How much of the first cell the returning colour has filled, and what every cell's gene is doing. */
  flood: number;
  hero: Gene;
  rest: Gene;
  t: number;
  drops: number;
}

/** The kernel's skin, cell by cell. Large cells are painted one at a time, small ones as a net of walls. */
function cells(c: Pen, v: View, s: Young, alpha: number) {
  const { early, late, others } = cast(), all = skin(s.tau), size = cellSize(s.tau), px = size * v.zoom;
  const reachX = W / 2 / v.zoom + size, reachY = H / 2 / v.zoom + size;
  const near = (p: Cell) => Math.abs(p.x - v.x) < reachX && Math.abs(p.y - v.y) < reachY;
  const forms = shapes(all, i => near(all[i]));
  const jumped = [late, ...others];
  const colour = (p: Cell) => {
    if (belongs(p, early)) return s.flood;
    const f = jumped.find(f => belongs(p, f));
    return f ? clamp((s.tau - f[0] - .1) / .35) : 0;
  };
  const rich = smooth(px, 16, 40);
  const walls = new Path2D(), dark = new Path2D();
  all.forEach((p, i) => {
    if (!forms[i].x.length) return;
    const o = new Path2D();
    forms[i].x.forEach((x, k) => o.lineTo(x, forms[i].y[k]));
    o.closePath();
    walls.addPath(o);
    if (rich < 1 && colour(p) > .5) dark.addPath(o);
  });
  fill(c, dark, plum);
  line(c, dark, plum, size * .06);
  if (rich < 1) {
    c.save();
    c.clip(dark);
    c.drawImage(coat("dark"), -230, -250, 460, 500);
    c.restore();
  }
  if (rich < 1) line(c, walls, wash(umber, .34 * alpha), size * .09);
  if (!rich) return;
  faded(c, rich * alpha, () => {
    line(c, walls, mix(honey, C.paper, .5), size * .1);
    const byAddress = new Map(all.map((p, i) => [p.level * 1e6 + p.index, i]));
    all.forEach((p, i) => {
      if (!forms[i].x.length) return;
      // Two cells stay one shape until the new wall between them has grown across.
      const sister = byAddress.get(p.level * 1e6 + (p.index ^ 1)), split = clamp((s.tau - p.born) / .34);
      const joined = split < 1 && sister !== undefined && forms[sister].x.length > 0;
      if (joined && p.index % 2) return;
      const group = joined ? [i, sister!] : [i];
      const mid: Point = [group.reduce((a, j) => a + all[j].x, 0) / group.length, group.reduce((a, j) => a + all[j].y, 0) / group.length];
      const form = new Path2D();
      for (const loop of around(forms, group, j => group.includes(j))) softly(form, loop.map(([x, y]) => [lerp(mid[0], x, .955), lerp(mid[1], y, .955)]), .3);
      const k = colour(p), wide = size * (joined ? 2.2 : 1.7);
      c.save();
      c.clip(form);
      if (k < 1) c.drawImage(stamp(false, p.index), mid[0] - wide / 2, mid[1] - wide / 2, wide, wide);
      if (k > 0) {
        if (k < 1) {
          const pool = new Path2D();
          for (let a = 0; a < 6.28; a += .1) {
            const r = size * k * (.98 + .09 * Math.sin(3 * a + s.t) + .06 * Math.sin(7 * a - s.t * 1.3));
            pool.lineTo(mid[0] + r * 1.1 * Math.cos(a), mid[1] + r * .9 * Math.sin(a));
          }
          c.clip(pool);
        }
        c.drawImage(stamp(true, p.index), mid[0] - wide / 2, mid[1] - wide / 2, wide, wide);
      }
      c.restore();
      line(c, form, k > .5 ? mix(plum, C.ink, .5) : umber, size * .014);
      if (joined) {
        const e = forms[i].near.indexOf(sister!), n = forms[i].x.length;
        if (e >= 0) {
          const [ax, ay, bx, by] = [forms[i].x[e], forms[i].y[e], forms[i].x[(e + 1) % n], forms[i].y[(e + 1) % n]];
          const g = smooth(split, .3, 1) * .47;
          line(c, `M${lerp(ax, bx, .5 - g)} ${lerp(ay, by, .5 - g)}L${lerp(ax, bx, .5 + g)} ${lerp(ay, by, .5 + g)}`, mix(umber, honey, .4), size * .035);
        }
      }
    });
    const seen = smooth(px, 48, 80);
    if (seen) faded(c, seen, () => all.forEach((p, i) => {
      if (!forms[i].x.length) return;
      const mine = belongs(p, early), { x: xs, y: ys } = forms[i], n = xs.length, grown = clamp(s.tau / .3);
      const mx = lerp(p.x, xs.reduce((a, v) => a + v, 0) / n, grown), my = lerp(p.y, ys.reduce((a, v) => a + v, 0) / n, grown);
      // Once cells divide they are smaller and narrower: a nucleus never reaches over its own cell's walls.
      const room = Math.min(...xs.map((ax, k) => {
        const ay = ys[k], ex = xs[(k + 1) % n] - ax, ey = ys[(k + 1) % n] - ay;
        return .86 * Math.abs((mx - ax) * ey - (my - ay) * ex) / Math.max(1e-6, Math.hypot(228 * ey, 134 * ex));
      }));
      const scale = lerp(size / 600, Math.min(size / 600, room), grown);
      c.save();
      c.translate(mx + size * .008 * Math.sin(s.t * .9 + i), my + size * .008 * Math.cos(s.t * .7 + i * 2));
      c.scale(scale, scale);
      if (mine && s.drops) pigment(c, s.t, s.drops * .6, 250);
      nucleus(c, mine ? s.hero : s.rest, px, s.t + i);
      if (mine && s.drops) pigment(c, s.t + 9, s.drops * .4, 130);
      c.restore();
    }));
  });
}

// ---------- the ear ----------

const own = (k: Kernel) => cached(`corn-kernel-${k.x.toFixed(1)},${k.y.toFixed(1)}`, () => plate(184, 200, c => {
  c.scale(.4, .4);
  c.translate(230, 250);
  kernel(c, k, 6);
}));

/** The ear through a camera, with the skin of the followed kernel as it is after `young.tau` rounds. */
function scene(c: Pen, v: View, young: Young, depth: number) {
  c.save();
  c.translate(v.left ?? W / 2, v.top ?? H / 2);
  c.rotate(v.tilt);
  c.scale(v.zoom, v.zoom);
  c.translate(-v.x, -v.y);
  c.save();
  c.scale(1 / ON_EAR, 1 / ON_EAR);
  c.translate(-HERO[0], -HERO[1]);
  if (v.zoom < 5) c.drawImage(ear(), -EAR_W / 2, -EAR_H / 2, EAR_W, EAR_H);
  if (v.zoom > .3 && v.zoom < 5) for (const k of kernels()) {
    const x = (k.x - HERO[0]) / ON_EAR - v.x, y = (k.y - HERO[1]) / ON_EAR - v.y;
    if (Math.abs(x) < W / 2 / v.zoom + 260 && Math.abs(y) < H / 2 / v.zoom + 260) placed(c, k, () => c.drawImage(own(k), -230, -250, 460, 500));
  }
  c.restore();
  const { early, late, others } = cast(), done = young.tau >= GROWN;
  const spots = [late, ...others, ...(young.flood ? [early] : [])];
  if (v.zoom < 6) {
    c.drawImage(coat("pale0"), -230, -250, 460, 500);
    if (done) faded(c, 1 - depth, () => {
      const path = new Path2D();
      for (const f of spots) path.addPath(patch(f));
      c.save();
      c.clip(path);
      c.drawImage(coat("dark"), -230, -250, 460, 500);
      c.restore();
    });
  } else {
    c.fillStyle = mix(C.paper, C.energy, .3);
    c.fillRect(v.x - 200, v.y - 200, 400, 400);
  }
  // The net of finished cells would be finer than the eye from here.
  if (done && v.zoom > 1.2 && !depth) cells(c, v, { ...young, tau: GROWN }, smooth(v.zoom, 1.2, 1.9));
  if (!done) cells(c, v, young, 1);
  if (depth) faded(c, depth, () => cells(c, v, { ...young, tau: 0 }, 1));
  line(c, rimPath, umber, 5);
  c.restore();
}

/** The hand lens. Its glass is `r` across; whoever calls paints the enlarged picture inside. */
function lens(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 190, r / 190);
  c.lineCap = "butt";
  const wood = mix(umber, C.selfish, .3);
  c.save();
  c.rotate(.62);
  fill(c, "M200 -11H246V11H200Z", mix(C.energy, C.ink, .3));
  const grip = new Path2D("M244 -17C300 -25 420 -27 620 -22V22C420 27 300 25 244 17Z");
  fill(c, grip, wood);
  c.save();
  c.clip(grip);
  bloom(c, 380, 20, 190, 14, C.ink, .4, 3);
  bloom(c, 360, -14, 170, 8, C.paper, .3, 5);
  grain(c, grip, .5);
  c.restore();
  line(c, grip, C.ink, 2);
  c.restore();
  const ringAt = (radius: number, ink: string, width: number) => {
    c.beginPath();
    c.arc(0, 0, radius, 0, 7);
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.stroke();
  };
  ringAt(199, C.ink, 21);
  ringAt(199, mix(C.energy, umber, .35), 17);
  ringAt(202, mix(C.energy, C.paper, .3), 5);
  ringAt(189, wash(C.ink, .8), 1.5);
  c.restore();
}

/** One family's patch by itself, cell by cell, `size` times larger than it lies on the kernel, about its middle. */
function alone(c: Pen, f: Family, [x, y]: Point, size: number) {
  const [hx, hy] = heartOf(f), { forms } = mature(), walls = new Path2D();
  for (const i of members(f)) {
    forms[i].x.forEach((px, k) => walls[k ? "lineTo" : "moveTo"](px, forms[i].y[k]));
    walls.closePath();
  }
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.translate(-hx, -hy);
  c.save();
  c.clip(patch(f));
  c.drawImage(coat("dark"), -230, -250, 460, 500);
  line(c, walls, wash(C.paper, .5), .5);
  c.restore();
  line(c, patch(f), C.ink, .9);
  c.restore();
}

// ---------- the shot ----------

export function paint(c: Pen, t: number, m: Moments) {
  const start = m("corn"), one = m("corn", "一粒带花斑的玉米", "a speckled kernel");
  const forties = m("corn", "上世纪四十年代", "In the nineteen forties"), barbara = m("corn", "麦克林托克", "Barbara McClintock");
  const wonder = m("corn", "想知道", "wanted to know"), look = m("corn", "看这个浅色的细胞", "Look at this pale cell");
  const able = m("corn", "它本来能", "It should be able"), but = m("corn", "可是一个跳跃基因", "But a jumping gene");
  const middle = m("corn", "正好插进", "right in the middle");
  const spot = m("spot"), cuts = m("spot", "它把自己剪下来", "it cuts itself out"), jumps = m("spot", "跳走了", "jumps away");
  const closes = m("spot", "基因接好", "The gene closes up"), back = m("spot", "颜色回来了", "and the color returns");
  const two = m("spot", "这个细胞一个变两个", "One cell becomes two"), four = m("spot", "两个变四个", "two become four");
  const more = m("spot", "越来越多", "and on it goes"), whole = m("spot", "长成了一整块斑", "until there's a whole patch");
  const earlier = m("spot", "跳得越早", "The earlier the jump"), wrote = m("spot", "一粒玉米", "The kernel has written");
  const { heart, lateHeart, early, late, first, second } = cast();

  const log = Math.log;
  // The whole ear first, then in to one kernel of it.
  const begins = Math.min(start + 1.5, one - .3);
  const compare = whole + 1.5;
  const zoom = Math.exp(flowing(t,
    [start, log(.089)], [begins, log(.092)], [one + 1.1, log(.86)], [wonder, log(.9)], [wonder + 1.3, log(2.3)], [look - .3, log(2.4)], [look + 1.7, log(12.4)], [spot - .3, log(13)],
    [cuts - .1, log(8.6)], [back + .3, log(7.6)], [two + .4, log(4.8)], [four + .6, log(4.2)], [whole, log(3.4)], [compare, log(2.25)], [wrote + 1.5, log(2.21)], [wrote + 2.2, log(1.04)], [wrote + 2.4, log(.96)], [wrote + 3.6, log(.114)], [wrote + 5, log(.108)]));
  const close = smooth(log(zoom), log(.4), log(3));
  const inwards = t < spot;
  const between: Point = [(heart[0] + lateHeart[0]) / 2, 15.5];
  const aside = flowing(t, [whole, 0], [compare, 1], [wrote + .8, 1], [wrote + 2.3, 0]);
  // Along the ear, onto the kernel, then with the one cell.
  const alongIn = flowing(t, [start - 1, 111], [begins, 111], [one + 1.1, 0]) / ON_EAR, alongOut = flowing(t, [wrote + 2.1, 0], [wrote + 3.5, 125], [wrote + 6, 140]) / ON_EAR;
  const v: View = {
    x: (inwards ? alongIn + heart[0] * close : lerp(heart[0] * close + alongOut, between[0], aside)),
    y: lerp(heart[1] * close, between[1], aside),
    zoom, tilt: -.11 * (1 - smooth(log(zoom), log(.17), log(1))),
  };

  const landing = ease(t, but + .1, Math.max(.8, middle - but + .5)), leaving = ease(t, cuts + .15, Math.max(1.2, jumps - cuts + .9));
  const rest: Gene = { seat: landing, open: ease(t, middle - .55, .7), works: 1 - ease(t, middle, .6) };
  const hero: Gene = t < spot ? rest : { seat: 1 + leaving, open: 1 - ease(t, closes, .7), works: ease(t, closes + .5, .6) };
  const tau = flowing(t, [two - .5, 0], [two + .1, first], [two + .7, first + .3], [four - .4, first + .5], [four + .05, second + .06], [more, second + .5], [whole, 4.4], [compare - .1, GROWN + .02]);
  const growing = t > spot && t < compare + .3;
  const young: Young = {
    tau: growing ? Math.min(tau, GROWN - .001) : GROWN, t, hero, rest,
    flood: t < spot ? 0 : ease(t, back - .45, .8),
    drops: t < spot ? .7 * ease(t, able + .4, .8) * (1 - ease(t, middle + .2, 1)) : ease(t, closes + .7, .5) * (1 - ease(t, two - .3, .6)),
  };
  const depth = t < spot ? smooth(log(zoom), log(2.5), log(5)) : 0;

  c.drawImage(backdrop(), 0, 0, W, H);
  scene(c, v, young, depth);

  // A hand lens comes in, and we go through it.
  const arrive = ease(t, forties + .2, 1.3), through_ = ease(t, wonder - .1, 1.4);
  if (arrive > 0 && through_ < 1) {
    const x = lerp(1180, 480, arrive) + 3 * Math.sin(t * .9), y = lerp(640, 268, arrive) + 3 * Math.cos(t * .7), r = 182 * Math.exp(1.35 * through_);
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.clip();
    c.drawImage(backdrop(), 0, 0, W, H);
    const inner = Math.exp(lerp(log(2.6), log(Math.max(zoom, 2.3)), through_));
    // It is held a little to one side of the cell to come, over a spot large enough to look at.
    scene(c, { ...v, x: v.x + (x - W / 2) / zoom - 12 * (1 - through_), y: v.y + (y - H / 2) / zoom - 42 * (1 - through_), zoom: inner, tilt: v.tilt * (1 - arrive), left: x, top: y }, young, 0);
    c.restore();
    lens(c, x, y, r);
  }
  const name = during(t, barbara, Math.min(wonder + 1.6, look), .5);
  faded(c, name, () => {
    c.drawImage(tag(), 40, 392 + 12 * (1 - name), 330, 80);
    say(c, tr("芭芭拉·麦克林托克", "Barbara McClintock"), 92, 417 + 12 * (1 - name), { size: 24, weight: 600, align: "left", halo: false });
    say(c, tr("上世纪四十年代", "1940s"), 92, 448 + 12 * (1 - name), { size: 22, align: "left", halo: false, color: C.inkSoft });
  });

  const screen = (x: number, y: number): Point => [W / 2 + (x - v.x) * v.zoom, H / 2 + (y - v.y) * v.zoom];
  const cell = skin(0).find(s => s.index === early[1])!;
  const unit = cellSize(0) * v.zoom / 600, [nx, ny] = screen(cell.x, cell.y);
  say(c, tr("造色素的基因", "Pigment gene"), nx, ny + 80 * unit, { size: 34, weight: 600, color: mix(plum, C.ink, .2), alpha: during(t, able + .1, spot + .3) });
  const flying = perch(hero.seat);
  say(c, tr("跳跃基因", "Jumping gene"), nx + flying.x * unit, ny + (flying.y - lerp(34, 54, flying.leg)) * unit, { size: 30, weight: 700, color: C.selfish, alpha: during(t, but + .1, spot + .3) });

  // How many there are, in the doublings the voice counts.
  const count = growing ? skin(young.tau).filter(s => belongs(s, early)).length : 128, shown = 2 ** Math.floor(Math.log2(count));
  faded(c, during(t, two + .3, compare + .1), () => {
    // The skin runs out into bare paper at the right, where the number has clear ground.
    const margin = c.createLinearGradient(690, 0, 790, 0);
    margin.addColorStop(0, wash(C.paper, 0));
    margin.addColorStop(1, C.paper);
    c.fillStyle = margin;
    c.fillRect(690, 0, W - 690, H);
    say(c, String(shown), 862, H / 2, { size: 84, weight: 700, color: plum, halo: false });
  });

  // The two spots by themselves. Only the moment of the jump differs.
  const shade = during(t, compare - .4, wrote + 2.1, .7);
  if (shade <= 0) return;
  c.fillStyle = wash(C.paper, shade);
  c.fillRect(0, 0, W, H);
  const apart = ease(t, compare - .3, 1) * (1 - ease(t, wrote + 1.3, .8)), says = [earlier - .1, earlier + .35];
  [early, late].forEach((f, i) => {
    const x = [310, 660][i], [hx, hy] = screen(...heartOf(f)), told = shade * ease(t, says[i], .45), cells = 2 ** (ROUNDS - f[0]);
    faded(c, i ? told : shade, () => alone(c, f, [lerp(hx, x, apart), lerp(hy, 262, apart)], lerp(v.zoom, 3.6, apart)));
    say(c, [tr("跳得早", "Early jump"), tr("跳得晚", "Late jump")][i], x, 72, { size: 36, weight: 700, color: C.selfish, halo: false, alpha: told });
    say(c, tr(`${cells} 个细胞`, `${cells} cells`), x, 446, { size: 34, weight: 650, color: plum, halo: false, alpha: told });
  });
}

/** The paper label that a breeder ties to an ear. */
const tag = () => cached("corn-tag", () => plate(330, 80, c => {
  const card = new Path2D("M26 4H322Q326 4 326 8V72Q326 76 322 76H26L5 54V26Z");
  fill(c, card, C.paper);
  grain(c, card, .12);
  line(c, card, C.ink, 1.8);
  c.beginPath();
  c.arc(24, 40, 6, 0, 7);
  c.fillStyle = mix(umber, C.paper, .2);
  c.fill();
  line(c, "M24 40Q8 20 0 34", umber, 1.8);
}));

/** Dusk-blue washes behind the ear, so that its cream stands out. */
const backdrop = () => cached("corn-backdrop", () => plate(W, H, c => {
  c.drawImage(ground("water"), 0, 0, W, H);
  for (let i = 0; i < 7; i++) bloom(c, 40 + i * 150, 270 + 70 * Math.sin(i * 2), 190, 210, mix(C.membrane, C.ink, .3), .16, 50 + i);
}));
