// Follow a breath from a spiracle down to a muscle, then through the narrow
// opening at the base of a hind leg.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { oxygen } from "../membrane";
import { darkling, groundBeetle, leafLitter } from "./beetle-art";

function moments(m: Moments) {
  const b = (zh: string, en: string) => m("beetle", zh, en);
  return {
    start: m("beetle"), sides: b("身子两边", "little holes"), tubes: b("里面是一根根气管", "leading to tubes"),
    finer: b("越分越细", "that branch"), last: b("最后一段路", "the last stretch"),
    oxygen: b("氧气得自己往里飘", "the oxygen just has to drift"),
    far: b("可飘着走", "But drifting"), twice: b("路长一倍", "Twice as far"),
    four: b("时间就要四倍", "four times as long"),
    bigger: b("个子越大", "The bigger the insect"), wide: b("就得把气管修得越粗", "the wider its tubes"),
    more: b("让更多氧气一起往里走", "to let more oxygen"),
    small: b("这种小甲虫", "In this small beetle"), leg: b("后腿跟身子相连", "where the back leg joins"),
    area: b("气管占了", "air tubes take up"), two: b("百分之二", "two percent"),
    big: b("这种大的", "In this big one"), eighteen: b("百分之十八", "eighteen percent"),
    trend: b("照这样再大下去", "If it goes on like that"), full: b("那里差不多全是气管", "almost nothing but tubes"),
    squeezed: b("神经和筋", "with no room for nerves"),
  };
}
type Plan = ReturnType<typeof moments>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = moments(m);
  const inside = ease(t, Math.max(p.last, p.oxygen - .47), .54), leg = ease(t, p.small, .67);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - inside, () => opening(c, t, p));
  faded(c, inside * (1 - leg), () => passage(c, t, p));
  faded(c, leg, () => comparison(c, t, p));
}

const holes = [[213, 36], [242, 39], [267, 54], [293, 62], [319, 67], [345, 69], [371, 69], [397, 66], [421, 57], [439, 41]];

function opening(c: Pen, t: number, p: Plan) {
  const reveal = ease(t, p.sides, .8);
  const zoom = through(t, [p.start, 1.51], [p.sides, 1.83], [p.tubes, 2], [p.finer + .6, 2.66]);
  const x = through(t, [p.start, 273], [p.sides, 282], [p.tubes, 294], [p.finer + .6, 317]);
  const y = through(t, [p.start, 5], [p.sides, 0], [p.finer + .6, 3]);
  faded(c, 1 - .82 * reveal, () => leafLitter(c, t));
  camera(c, x, y, zoom, () => {
    c.translate(277, 0);
    c.rotate(-.094 * (1 - ease(t, p.start, p.sides - p.start)));
    c.translate(-277, 0);
    groundBeetle(c, t);
    // Look through the wing cases. The abdominal openings are under their rims.
    faded(c, reveal, () => {
      fill(c, "M193-32Q211-41 224-36Q240-29 246-53C289-73 405-107 448-36Q475-6 436 48C399 93 285 71 245 49Q230 30 214 40Q175 48 193-32Z", wash(C.ink, .8));
    });
    for (const s of [-1, 1]) {
      c.save();
      c.scale(1, s);
      airways(c, t, p, s);
      c.restore();
    }
  });
  const tag = (name: string, u: number, v: number, opacity: number) => faded(c, opacity, () => {
    const a = 480 + (u - x) * zoom, b = 270 + (v - y) * zoom;
    const labelY = 412 + 32 * ease(zoom, 2.17, .4);
    const path = `M${a} ${b}L778 ${labelY}h15`;
    line(c, path, C.paper, 5);
    line(c, path, C.ink, 1.7);
    say(c, name, 801, labelY, { size: 23, align: "left", weight: 650 });
  });
  tag(tr("气孔", "Air holes"), 421, 61, during(t, p.sides + .45, p.tubes + .36));
  tag(tr("气管", "Air tubes"), 397, 42, during(t, p.tubes + .36, p.finer + .75));
}

function airways(c: Pen, t: number, p: Plan, s: number) {
  const trunk = ease(t, p.tubes, p.finer - p.tubes + .13), branch = ease(t, p.finer, .53);
  const tube = (d: string, length: number, k: number, w: number) => {
    drawn(c, d, length, k, C.membrane, w + 1.3);
    drawn(c, d, length, k, mix(C.water, C.membrane, .26), w);
    if (w > 2) drawn(c, d, length, k, C.water, w * .46);
  };
  tube("M209 23Q238 22 266 35C307 53 391 50 439 26", 246, trunk, 5);
  tube("M209 23Q181 15 144 9", 73, trunk, 3);
  const hind = s > 0 ? "M306 44C303 69 328 66 332 88Q334 98 340 104L391 106"
    : "M306 44C303 69 324 66 325 91Q327 109 341 111L390 108";
  tube(hind, 144, ease(t, lerp(p.tubes, p.finer, .6), 1), 2.5);
  for (const [i, [x, y]] of holes.entries()) {
    const k = ease(t, p.sides + i * .048, .47), to = [23, 28, 35, 42, 45, 46, 45, 41, 34, 26][i];
    tube(`M${x} ${y}Q${x - 4} ${to + 6} ${x} ${to}`, 28, ease(t, p.tubes, .7), 3.4);
    c.save();
    c.translate(x, to);
    c.scale(i >= 8 ? .68 : .83, to / 46);
    c.transform(1, 0, .102 * Math.cos(15 * i + s), .96 + .09 * Math.sin(10 * i + s), 0, 0);
    const bend = s * Math.sin(i * 10) * 4;
    tube(`M0 0Q${bend} -8 4 -17L9-27`, 32, branch, 2.6);
    tube("M4-17Q-5-22-6-35M9-27L5-40M9-27Q16-29 17-37", 24, ease(t, p.finer + .19, .37), 1.2);
    const tips = i % 2 ? "M-5-30Q-10-32-11-37M-6-34Q-3-36-3-41M7-35Q10-37 10-42M16-34Q21-36 20-39M14-31Q12-35 13-37"
      : "M-6-35Q-11-38-10-41M-5-31Q-1-35-3-39M6-37Q3-38 2-41M16-33Q20-34 22-39M13-30Q15-34 11-38";
    drawn(c, tips, 10, ease(t, p.finer + .26, .36), C.water, .72);
    c.restore();
    faded(c, k, () => {
      c.save();
      c.translate(x, y);
      c.rotate((i - 5) * -.052);
      c.scale(1, .68 + .1 * Math.sin(3 * t + i * .2));
      dot(c, 0, 0, 7.5, C.ink);
      dot(c, 0, 0, 6.4, mix(C.energy, C.paper, .62));
      dot(c, 0, 0, 4.8, C.ink);
      line(c, "M-4 0Q-2-5 4-2", wash(C.paper, .55), .77);
      c.restore();
    });
  }
}

// Two independent walks with a reflecting entrance. These seeds first
// reach one length in 12 steps and two lengths in 48. Individual times vary.
function walk(target: number, seed: number) {
  const random = brushRandom(seed), lateral = brushRandom(seed + 478);
  const points = [[0, 0]];
  let x = 0;
  while (x < target) {
    x = Math.abs(x + .5 * (random() - .5));
    points.push([Math.min(target, x), 38 * (lateral() - .5)]);
  }
  return points;
}
const paths = [walk(1, 135040), walk(2, 2431)];
const unit = 241, start = 94;
const blue = () => mix(C.ink, C.membrane, .78);

function passage(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.far, Math.min(1.85, p.twice - p.far)), wide = ease(t, p.wide, p.more - p.wide);
  const measure = during(t, p.twice - .62, p.bigger + .22);
  const fillFrame = ease(t, p.bigger, p.more - p.bigger);
  const scale = 1 + .85 * (1 - pair) + fillFrame * .27;
  const startWalk = p.twice - .14;
  const duration = Math.min(4.18, p.bigger - startWalk - .55);
  const clock = (t - startWalk) / duration;
  faded(c, .62, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  camera(c, lerp(266, 480, pair) - fillFrame * 135, lerp(152, 270, pair) + fillFrame * 4, scale, () => {
    for (const row of [0, 1]) {
      const end = start + unit * (1 + row), y = 152 + row * 213;
      const radius = row ? 37 + 47 * wide : 37;
      faded(c, row ? ease(pair, .38, .62) : 1, () => {
        animalCell(c, end + 53, y, 194, { shape: "muscle", angle: Math.PI / 2, t });
        if (!row) for (let i = 1; i <= 3; i++) {
          animalCell(c, end + 53 + i * 67, y, 201, { shape: "muscle", angle: Math.PI / 2, t: t + i, alpha: 1 - pair });
        }
        lumen(c, end, y, radius);
        const stack = ease(t, p.bigger, .97);
        if (stack > 0) for (let i = 1; i < (row ? 4 : 7); i++) {
          animalCell(c, end + 53 + i * 67, y, 194, { shape: "muscle", angle: Math.PI / 2, t: t + i, alpha: stack * (row ? .75 : .37) / i });
        }
        if (!row) faded(c, during(t, p.oxygen, p.far + .57), () => {
          const k = clamp((t - p.oxygen) / (p.far - p.oxygen - .26));
          const path = new Path2D();
          let x = 0, h = 0;
          for (let i = 0; i <= Math.ceil(48 * k); i++) {
            const u = Math.min(k, i / 48);
            x = lerp(133, end + 51, u) + 11 * Math.sin(17 * u) + 6 * Math.sin(54 * u);
            h = y + 11 * Math.sin(23 * u) + 4 * Math.cos(42 * u);
            path.lineTo(x, h);
          }
          line(c, path, wash(blue(), .69), 1.36);
          oxygen(c, x, h, 12, { angle: .6 * Math.sin(12 * k) });
        });
        faded(c, measure, () => distance(c, t, p, row, y, end, clock));
        faded(c, ease(t, p.bigger + .12, .6), () => stream(c, t, p, end, y, row));
      });
    }
  });
  say(c, tr("氧气", "Oxygen"), 235, 152, { size: 30, weight: 650, alpha: during(t, p.oxygen, p.far + .2) });
}

function lumen(c: Pen, end: number, y: number, r: number) {
  c.save();
  c.translate(0, y);
  const d = `M-100 ${-r - 6}C73 ${-r + 11} 146 ${-r - 11} ${end - 27} ${-r}C${end + 12} ${-r * .92} ${end + 8} ${r * .91} ${end - 27} ${r}C157 ${r - 7} 99 ${r + 14} -100 ${r - 5}Z`;
  const contour = new Path2D(d);
  fill(c, contour, mix(C.membrane, C.water, .73));
  c.clip(contour);
  c.drawImage(cached("air wash", () => plate(710, 190, q => {
    bloom(q, 307, 142, 324, 37, C.membrane, .25, 8);
    bloom(q, 350, 70, 283, 45, C.water, .66, 1);
    bloom(q, 125, 96, 135, 61, C.paper, .52, 4);
    const strip = new Path2D();
    strip.rect(0, 0, 710, 190);
    grain(q, strip, .29);
  })), -90, -95, 710, 190);
  // The reinforced side wall gives way to a single fine membrane.
  line(c, d, blue(), 3);
  c.save();
  c.beginPath(); c.rect(-100, -r - 18, end + 71, 2 * r + 36); c.clip();
  line(c, d, blue(), 14);
  line(c, d, C.water, 8);
  line(c, d, C.ink, 2.7);
  c.restore();
  for (const s of [-1, 1]) {
    for (let x = -90; x < end - 39; x += 18) {
      line(c, `M${x} ${s * r}q12 ${-s * r * .28} 14 ${-s * r * .4}`, wash(C.membrane, .35), 1.4);
    }
    line(c, `M-90 ${s * (r - 10)}Q92 ${s * (r - 5)} ${end - 26} ${s * (r - 12)}`, wash(C.water, .65), 4);
  }
  c.restore();
}

function distance(c: Pen, t: number, p: Plan, row: number, y: number, end: number, clock: number) {
  const baseline = y - 57;
  line(c, `M${start} ${baseline}H${end}M${start} ${baseline - 7}v14M${end} ${baseline - 7}v14`, C.ink, 1.6);
  if (row) line(c, `M${start + unit} ${baseline - 5}v10`, C.ink, 1.6);
  say(c, tr("路程", "Distance") + " × " + (row + 1), (start + end) / 2, baseline - 28, { size: 30, weight: 650, alpha: ease(t, p.twice, .38) });
  const steps = paths[row], last = steps.length - 1;
  const n = Math.min(last, 48 * clamp(clock));
  const cross = ease(clock, last / 48, .092);
  const path = new Path2D();
  path.moveTo(start, y);
  let x = start, h = y;
  for (let i = 1; i <= Math.ceil(n); i++) {
    const a = steps[i - 1], b = steps[i], k = clamp(n - i + 1);
    x = Math.min(end, start + unit * lerp(a[0], b[0], k));
    h = y + lerp(a[1], b[1], k);
    path.lineTo(x, h);
  }
  x += cross * 52;
  h += Math.sin(6 * cross) * 4;
  path.lineTo(x, h);
  line(c, path, wash(C.paper, .77), 6);
  line(c, path, blue(), 3);
  oxygen(c, x, h + Math.sin(t * 3) * 2, 12, { angle: .65 * Math.sin(7 * t) });
  const cx = 796;
  dot(c, cx, y - 18, 42, C.paper);
  const dial = new Path2D();
  dial.arc(cx, y - 18, 42, 0, Math.PI * 2);
  line(c, dial, C.ink, 2.4);
  const arc = new Path2D();
  arc.arc(cx, y - 18, 29, -Math.PI / 2, Math.PI * (n / 24 - .5));
  line(c, arc, C.membrane, 15);
  line(c, `M${cx} ${y - 60}v10m0 64v10M${cx - 42} ${y - 18}h10m64 0h10`, C.ink, 2);
  const a = Math.PI * (n / 24 - .5);
  line(c, `M${cx} ${y - 18}l${31 * Math.cos(a)} ${31 * Math.sin(a)}`, C.ink, 3);
  dot(c, cx, y - 18, 4, C.ink);
  say(c, tr("时间", "Time") + " × " + (row ? 4 : 1), cx, y + 58, { size: 34, weight: 700, alpha: ease(t, row ? p.four : p.twice, .5) });
}

function stream(c: Pen, t: number, p: Plan, end: number, y: number, row: number) {
  // More room across the tube. No change in the speed along it.
  for (const lane of row ? [0, -1, 1] : [0]) {
    const on = lane ? ease(t, p.more, .57) : 1;
    for (let i = 0; i < 10; i++) {
      const v = t * 1.78 + i + lane * .37 + row * .31, x = (v % 10) * 86 - 145;
      const phase = t * 6 + i * 19 + lane * 7;
      const u = x + 17 * Math.sin(phase * .88) + 11 * Math.cos(phase * 2.07 + lane + i);
      faded(c, on * (1 - ease(u, end - 37, 92)), () => {
        oxygen(c, u, y + lane * 45 + 10 * Math.cos(phase * .87) + 4 * Math.sin(phase * 2), 10, { angle: .56 * Math.sin(phase * .8) });
      });
    }
  }
}

// The same convention as the trachea figure. Enlarge both openings to the
// same diameter and collect the air tubes into one disc of equivalent area.
function section(c: Pen, x: number, y: number, r: number, share: number, t: number) {
  const tissue = cached("joint", () => plate(400, 400, q => {
    const flesh = mix(C.proton, C.paper, .6);
    const rim = new Path2D();
    rim.arc(200, 200, 194, 0, Math.PI * 2);
    fill(q, rim, flesh);
    q.save();
    q.clip(rim);
    const cell = cellStamp(flesh), random = brushRandom(72);
    for (let i = 0; i < 115; i++) {
      const d = Math.sqrt(i / 110) * 191, a = i * 2.4, w = 30 + random() * 9;
      q.drawImage(cell, 200 + d * Math.cos(a) - w / 2, 200 + d * Math.sin(a) - w / 2, w, w);
    }
    bloom(q, 141, 99, 153, 131, C.paper, .4, 38);
    bloom(q, 320, 321, 184, 223, C.proton, .36, 39);
    grain(q, rim, .75);
    q.restore();
    line(q, rim, C.ink, 11);
    line(q, rim, C.machine, 5);
  }));
  const air = cached("tube section", () => plate(400, 400, q => {
    const wall = new Path2D();
    wall.arc(200, 200, 200, 0, Math.PI * 2);
    q.clip(wall);
    fill(q, wall, mix(C.membrane, C.water, .36));
    bloom(q, 140, 145, 153, 167, C.water, .58, 53);
    bloom(q, 320, 297, 183, 141, C.membrane, .51, 12);
    for (let i = 0; i < 96; i++) {
      q.save();
      q.translate(200, 200);
      q.rotate(i * Math.PI / 48);
      line(q, `M198 0l${-13 - 6 * Math.sin(i * 4)} 5`, wash(C.ink, .53), 1.5);
      q.restore();
    }
    grain(q, wall, .59);
    line(q, wall, blue(), 12);
  }));
  const side = r * 400 / 189;
  c.drawImage(tissue, x - side / 2, y - side / 2, side, side);
  if (share <= 0) return;
  const a = r * Math.sqrt(share);
  c.drawImage(air, x - a, y - a, a * 2, a * 2);
  const wall = new Path2D();
  wall.arc(x, y, a, 0, Math.PI * 2);
  line(c, wall, blue(), 1.65);
  for (let i = 0; i < share * 21; i++) {
    const d = .193 * r * Math.sqrt(i), u = 2.4 * i;
    const dx = d * Math.cos(u) + 1.7 * Math.sin(i * 4 + t * 3), dy = d * Math.sin(u) + 1.7 * Math.cos(i + t * 3);
    const size = Math.min(6, r * .042, a * .28);
    faded(c, i ? clamp(share * 21 - i) : 1, () => oxygen(c, x + dx, y + dy, size, { angle: u + .5 * Math.sin(t * 2 + i) }));
  }
}

function comparison(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.leg, Math.min(1.85, p.area - p.leg));
  const both = ease(t, p.big, 1.03);
  const project = Math.max(p.eighteen + 2.08, p.trend + .36);
  const trend = ease(t, project, clamp(p.full - project + .36, 1.54, 1.86));
  const extra = ease(t, p.full, Math.min(1.56, p.squeezed - p.full));
  const specimen = (big: boolean) => {
    const single = big ? trend : 1 - both;
    const x = big ? lerp(563, 714, trend) : lerp(563, 603, single);
    const y = big ? lerp(354, 249, trend) : lerp(132, 249, single);
    const r = big ? lerp(94, 178, trend) : lerp(94, 143, single);
    const bx = lerp(565, big ? 286 + 35 * trend : 286, close);
    const by = lerp(241, y - 12, close);
    const size = big ? lerp(.83, 1.05, trend) : lerp(1.7, lerp(.53, .855, single), close);
    darkling(c, t, size, bx, by, big);
    const magnify = big ? 1 : ease(t, p.leg + .93, .94);
    const at = big ? p.eighteen : p.area;
    const share = (big ? lerp(.18, .9, extra) : .02) * ease(t, at, .62);
    faded(c, magnify, () => {
      const d = `M${bx + 16} ${by + 13}L${x} ${y + r * .68}`;
      line(c, d, C.paper, 5);
      line(c, d, C.ink, 1.7);
      section(c, x, y, r * lerp(.58, 1, magnify), share, t);
    });
    const k = big ? ease(t, p.big + .48, .55) : ease(t, p.leg, .6);
    ring(c, bx, by, 17, 16, k, C.paper);
    ring(c, bx, by, 20, 19, k);
    faded(c, (big ? 1 - ease(trend, 0, .42) : 1) * ease(t, big ? p.eighteen : p.two, .51), () => {
      const cx = big ? 794 : lerp(794, 839, single);
      const path = `M${x + Math.sqrt(share) * r} ${y}L${cx - 76} ${y - 24}`;
      line(c, path, C.paper, 4.7);
      line(c, path, blue(), 1.6);
      say(c, tr("气管", "Air tubes"), cx, y - 34, { size: 25, weight: 600, color: blue() });
      say(c, big ? "18%" : "2%", cx, y + 17, { size: 55, weight: 750, color: blue() });
    });
  };
  faded(c, 1 - ease(t, project + .16, .5), () => specimen(false));
  faded(c, ease(t, p.big + .62, .51), () => specimen(true));
  say(c, tr("按趋势推算", "Projected"), 285, 79, { size: 30, weight: 650, alpha: ease(trend, .59, .4) });
  faded(c, ease(t, p.squeezed, .67), () => {
    const rim = new Path2D();
    rim.arc(714, 249, 173.5, 2.12, 2.59);
    line(c, rim, C.paper, 7);
    line(c, rim, C.proton, 4.5);
    const d = "M592 372L507 446H480";
    line(c, d, C.paper, 6);
    line(c, d, C.ink, 1.8);
    dot(c, 592, 372, 5, C.paper);
    dot(c, 592, 372, 3.6, C.ink);
    say(c, tr("留给神经和筋的空间", "Room for nerves and tendons"), 469, 446, { align: "right", size: 28, weight: 670 });
  });
}
