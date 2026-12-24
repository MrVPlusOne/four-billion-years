// Follow the disc from the last fork into a capillary. The two thousandfold
// changes are reciprocal: first the speed, then the sum of the open areas.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { track } from "../battery/scale-body";
import { animalCell, capillary, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { air, passage, squeeze, tissue } from "../origami/race-art";
import { glide } from "../origami/sickle-art";
import { beat } from "../soup/oxygen-art";
import { artery, pumpingHeart } from "./blood-artery";
import { marsh } from "./blood-marsh";

const { sin, cos, PI } = Math;
const wall = css("--cell"), ink = mix(C.selfish, C.ink, .39);
const blue = mix(C.membrane, C.ink, .38);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("slowblood", zh, en);
  const d = (zh: string, en: string) => m("delta", zh, en);
  return {
    start: m("slowblood"), speed: a("一秒钟能走", "it covers about"),
    fork: a("到了全身", "By the time"), ask: a("它走得多快", "how fast is it going"),
    slow: m("delta"), distance: d("走不到半毫米", "it doesn't even go half a millimeter"),
    one: d("每一根都很细", "Each of them is tiny"), more: d("可它们有", "but there are"),
    many: d("几十亿根", "billions"),
    gather: d("把所有的管口", "Add up all their openings"), compare: d("比刚出心脏", "and there's about"),
    area: d("大约大一千倍", "a thousand times as much"),
    river: d("就像一条急流", "It's like a rushing river"), spread: d("一下子散进", "spreads out"),
    still: d("慢下来", "And slow"), oxygen: d("氧气有了时间", "It gives the oxygen"),
    drift: d("飘过最后", "to drift across"), enter: d("进到细胞里", "into a cell"),
    long: d("远路", "For the long haul"), push: d("靠心脏推", "the heart pushes"),
    last: d("最后一步", "For the last step"), free: d("自己飘过去", "the oxygen drifts"),
    end: m.end("delta"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const cut = ease(t, p.one, .64);
  const water = ease(t, Math.max(p.river, p.area + 1.9), .63);
  const back = ease(t, lerp(p.still, p.oxygen, .46), .86);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - cut, () => blood(c, t, p));
  faded(c, cut * (1 - water), () => openings(c, t, p));
  faded(c, water * (1 - back), () => marsh(c, t - p.river, glide(t, p.spread, lerp(p.spread, p.still, .79))));
  faded(c, back, () => delivery(c, t, p));
}

function blood(c: Pen, t: number, p: Plan) {
  const near = glide(t, p.fork, p.ask);
  const lens = ease(near, .42, .5);
  faded(c, 1 - lens, () => {
    artery(c, t - p.start, near);
    const alpha = during(t, p.speed, p.fork + .31, .43);
    say(c, tr("主动脉", "Aorta"), 492, 76, { size: 25, weight: 600, alpha });
    say(c, tr("≈ 30 厘米/秒", "≈ 1 ft/s"), 492, 127, { size: 43, weight: 690, color: ink, alpha });
  });
  faded(c, lens, () => {
    // Freeze the journey before its narrowest point until the question closes.
    const move = clamp((t - p.slow) / (p.one - p.slow + .8));
    const x = -542 + 503 * move;
    const screen = 428 - 131 * (1 - near) + move * 264;
    const k = squeeze(x);
    passage(c, t, q => {
      redBloodCell(q, 0, 0, 400, { t, squeeze: k, angle: (1 - k) * .091 * sin(t * .9) });
      air(q, 3, -8, 19, t * .47);
    }, x, screen, .82);
    const show = during(t, p.slow + .25, p.one + .11, .45);
    faded(c, show, () => {
      bloom(c, 708, 56, 209, 38, C.paper, .75, 16);
      bloom(c, 706, 58, 191, 39, C.paper, .73, 6);
    });
    say(c, tr("流速只剩 1/1000", "1/1,000 of the speed"), 707, 59,
      { size: 34, weight: 675, color: ink, alpha: show });
    say(c, tr("≈ 0.3 毫米/秒", "≈ 0.3 mm/s"), 702, 444,
      { size: 39, weight: 700, color: ink, alpha: during(t, p.distance, p.one + .39, .39) });
  });
}

// Start by turning a capillary towards us to show its opening.
function section() {
  return cached("capillary", () => plate(304, 304, p => {
    const outer = oval(152, 152, 148), lumen = oval(152, 152, 129);
    fill(p, outer, wall);
    p.save(); p.clip(outer);
    bloom(p, 65, 216, 164, 110, ink, .4, 9);
    bloom(p, 249, 47, 107, 143, C.paper, .75, 17);
    fill(p, lumen, mix(C.selfish, wall, .46));
    p.save(); p.clip(lumen);
    bloom(p, 197, 191, 140, 102, C.selfish, .74, 5);
    bloom(p, 115, 41, 75, 137, C.paper, .31, 12);
    line(p, lumen, wash(ink, .21), 35);
    p.restore(); grain(p, outer, .6); p.restore();
    line(p, outer, ink, 3); line(p, lumen, ink, 3.5);
    for (let i = 0; i < 7; i++) {
      const a = .28 + i * PI * 2 / 7;
      fill(p, oval(152 + 139 * cos(a), 152 + 139 * sin(a), 4.3, 13, a), wash(ink, .69));
    }
  }));
}

// The disc is the sum of the open areas. Each tiny mark represents
// many capillaries. Keep them still to avoid a moving interference pattern.
const small = 7.8, bundle = small * Math.sqrt(1000);
const radius = 4.7;

function specimen(c: Pen, t: number, p: Plan) {
  const face = glide(t, p.one + .18, p.more + .18);
  const multiple = glide(t, p.more + .18, p.gather - .06);
  const cx = lerp(641, 484, face), cy = 246;
  const r = lerp(147, 25, multiple);
  const w = r * lerp(.45, 1, face);
  // Look along the tube as it swings round. Its mouth becomes one
  // of the small openings that together accommodate the same flow.
  if (face < 1) {
    const back = lerp(-130, cx, face);
    const side = new Path2D();
    side.moveTo(cx, cy - 143);
    side.ellipse(back, cy, w * .97, 143, 0, -PI / 2, PI / 2, true);
    side.lineTo(cx, cy + 143);
    c.save();
    c.clip(side);
    capillary(c, u => [u * 1200 - 335, cy], 215, { t });
    redBloodCell(c, lerp(back, cx, .49), cy, 304, { t, squeeze: .69, alpha: 1 - glide(face, .24, .65) });
    // As the tube turns, its near wall screens the disc behind it.
    faded(c, glide(face, .12, .77), () => {
      c.drawImage(cached("tube", () => plate(1060, 288, q => {
        const skin = new Path2D("M0 0H1060V288H0Z");
        fill(q, skin, mix(wall, C.selfish, .19));
        bloom(q, 503, 67, 398, 96, C.paper, .49, 58);
        bloom(q, 657, 235, 371, 128, ink, .48, 15);
        for (let i = 0; i < 24; i++) {
          const v = 245 + 1.61 * i;
          line(q, `M0 ${v}q430 -16 1060 0`, wash(ink, .38), .79);
        }
        grain(q, skin, .56);
      })), -335, cy - 144, 1060, 288);
    });
    c.restore();
    line(c, side, ink, 1.94);
  }
  const collect = glide(t, p.gather, p.compare);
  const roll = (x: number, y: number, size: number, aspect = 1) => {
    const u = lerp(x, 658 + (x - cx) * .37, collect);
    const v = lerp(y, cy + (y - cy) * .57, collect);
    const h = lerp(size, radius * 1.14, collect);
    const rx = h * aspect;
    c.drawImage(section(), u - rx, v - h, 2 * rx, 2 * h);
  };
  roll(cx, cy, r, w / r);
  faded(c, ease(t, p.more, .46), () => {
    for (let i = 1; i <= 74; i++) {
      const angle = i * 2.39996323;
      const gap = Math.sqrt(i + 1.9) * 36;
      const x = cx + 1.38 * gap * cos(angle), y = cy + gap * sin(angle);
      if (Math.abs(y - cy) > 163) continue;
      const arrive = glide(gap, r + 20, r + 35) * glide(356 * multiple, gap - 80, gap);
      faded(c, arrive, () => roll(x, y, 18 + 7 * arrive));
    }
  });
}

function openings(c: Pen, t: number, p: Plan) {
  const folded = glide(t, p.gather, p.compare);
  const cx = 658, cy = 270;
  const title = { size: 26, weight: 620 };
  if (folded > 0) {
    const disc = cached("openings", () => plate(500, 500, q => {
      const rim = oval(250, 250, bundle);
      fill(q, rim, wall);
      q.clip(rim);
      const rng = brushRandom(361);
      for (let j = 0; j < 62; j++) for (let i = 0; i < 55; i++) {
        const x = 9.9 * i + (j % 2) * 4.95 + rng() * 1.2;
        const y = 8.6 * j + 1.2 * rng();
        const r = radius - rng() * .59;
        const hole = oval(x, y, r);
        fill(q, hole, mix(C.selfish, wall, .22 + .32 * rng()));
        line(q, hole, wash(ink, .83), .89);
      }
      bloom(q, 296, 396, 190, 187, ink, .17, 65);
      line(q, rim, ink, 3);
    }));
    c.save();
    c.clip(oval(cx, cy, bundle * folded + .5));
    c.drawImage(disc, cx - 250, cy - 250, 500, 500);
    c.restore();
  }
  faded(c, 1 - glide(folded, .44, .9), () => specimen(c, t, p));
  const label = lerp(641, 484, glide(t, p.one + .18, p.more + .18));
  const collect = ease(folded, .6, .38);
  const name = tr("毛细血管", "Capillaries"), billions = tr("几十亿根", "Billions");
  faded(c, 1 - ease(folded, 0, .39), () => {
    say(c, name, label, 49, { ...title, alpha: ease(t, p.one + .51, .42) });
    say(c, billions, label, 456, { size: 33, weight: 660, alpha: ease(t, p.many, .46) });
  });
  faded(c, collect, () => {
    say(c, name, 209, 350, title);
    say(c, billions, 209, 409, { size: 33, weight: 660, alpha: 1 - ease(t, p.area - .4, .4) });
    line(c, "M299 347H371L422 332", ink, 1.9);
    say(c, tr("管口总面积", "Total opening area"), 209, 60, { size: 31, weight: 650 });
  });
  faded(c, ease(t, p.compare, .45), () => {
    say(c, tr("主动脉", "Aorta"), 209, 136, title);
    dot(c, 209, 183, small, C.selfish);
    line(c, oval(209, 183, small - .75), ink, 1.5);
    say(c, tr("1 份", "1×"), 209, 237, { size: 40, weight: 690, color: ink });
  });
  say(c, tr("≈ 1,000 倍", "≈ 1,000×"), 209, 409, { size: 39, weight: 690, color: ink, alpha: ease(t, p.area, .4) });
}

// Keep the arch, the narrowing vessel and the destination together.
// The red cell stays in the lumen. Only its oxygen crosses the last gap.
const route = track("M188 227C374 241 378 115 542 120S788 163 1025 104");
function journey(c: Pen, t: number, p: Plan) {
  const travel = clamp((t - p.push) / (p.last - p.push));
  const phase = 2 * travel;
  const advance = .32 * travel + .34 * (ease(phase, 0, .49) + ease(phase, 1, .49));
  const drift = glide(t, p.free, p.end - .18);
  const pulse = beat(phase);
  animalCell(c, 762, 366, 273, { t });
  capillary(c, route, u => 82 - 46 * ease(u, .32, .34) + 5 * beat(phase - .35 * u), { t });
  pumpingHeart(c, 133, 184, .77, pulse, "arch");
  const at = .073 + .615 * advance + .22 * clamp((t - p.last) / (p.end - p.last));
  for (let i = -7; i <= 7; i++) {
    const u = at + .094 * i;
    if (u < .04 || u > 1) continue;
    const [x, y] = route(u), [a, b] = route(u + .01);
    redBloodCell(c, x, y, 54 - 10 * u, { t: t + i, angle: Math.atan2(b - y, a - x),
      squeeze: .54 * ease(u, .38, .27), alpha: ease(u, .04, .03) });
  }
  const release = .688 + .22 * clamp((p.free - p.last) / (p.end - p.last));
  const [x, y] = route(Math.min(at, release));
  const point = (u: number): [number, number] => [
    lerp(x, 723, u) + sin(PI * u) * (16 * sin(22 * u) + 11 * sin(57 * u)),
    lerp(y, 303, u) + sin(PI * u) * 15 * cos(37 * u),
  ];
  const trail = new Path2D();
  for (let i = 0; i <= 60; i++) trail.lineTo(...point(drift * i / 60));
  line(c, trail, blue, 2.2);
  // Keep the disc visible around its passenger until the pair leaves.
  air(c, ...point(drift), 6.2 + 3.2 * ease(drift, 0, .24), .08 * sin(t * 2) + drift * 3);
}

function delivery(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.long, .57);
  faded(c, 1 - wide, () => closeUp(c, t, p));
  faded(c, wide, () => journey(c, t, p));
}

function closeUp(c: Pen, t: number, p: Plan) {
  const y = (x: number) => 107 + .07 * (x - 390) + 7 * sin(x / 117);
  faded(c, .27, () => tissue(c));
  animalCell(c, 6, 463, 378, { t, alpha: .27 });
  animalCell(c, 1044, 417, 315, { t, alpha: .32 });
  animalCell(c, 662, 395, 400, { t, cut: .86 });
  capillary(c, u => [1100 * u - 70, y(1100 * u - 70)], 90, { t: .56 * t });

  const centre = 291;
  const x = centre + (t - p.drift) * 64;
  redBloodCell(c, x, y(x), 148, { t, squeeze: .65, angle: .06 });
  const first = t < p.enter ? .73 * clamp((t - p.drift) / (p.enter - p.drift))
    : .73 + .27 * glide(t, p.enter, p.enter + .69);
  const start = Math.min(centre, x);
  const point = (u: number): [number, number] => [
    lerp(start, 554, u) + sin(u * PI) * (18 * cos(18 * u) + 8 * sin(29 * u)),
    lerp(y(start), 322, u) + sin(u * PI) * (18 * sin(16 * u) + 9 * sin(42 * u)),
  ];
  faded(c, ease(t, p.oxygen, .46), () => {
    const path = new Path2D();
    for (let i = 0; i <= 80; i++) path.lineTo(...point(first * i / 80));
    c.setLineDash([1.5, 6]);
    line(c, path, wash(blue, .77), 2.65);
    c.setLineDash([]);
    const [px, py] = point(first);
    air(c, px, py, 13.9, 1.53 * t + 3 * first);
    faded(c, during(t, p.oxygen, p.drift + .85, .52), () => {
      const end = Math.atan2(py - 229, px - 227);
      line(c, `M227 229L${px - 34 * cos(end)} ${py - 34 * sin(end)}`, blue, 1.33);
      say(c, tr("氧气", "O₂"), 184, 230, { size: 28, weight: 660, color: blue });
    });
  });
}
