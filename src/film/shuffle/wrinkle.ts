// Keep the two peas in the same order through the rewind. Only after
// the guess do we see water cross a coat or learn how big either gets.
import { tr } from "../../i18n";
import { bloom, brushRandom, disc, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { DRY, inherit, loss, RADIUS, SEGMENTS, SUGAR } from "../../sims/pea-coat-model";
import { drop } from "../battery/scale-body";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { bowl, chosen, chosenRadius, hilum, ink, leaf, peaInBowl, pod, skin, sunshine, tumbler } from "./wrinkle-art";

const { sin, cos, PI } = Math;
const step = 2 * PI / SEGMENTS;
const pair = [inherit(true, false).inside, inherit(false, false).inside];
const centres = [256, 695], height = 257, scale = 3.05;
type Point = [number, number];

function plan(m: Moments) {
  const before = (zh: string, en: string) => m("peawater", zh, en);
  const after = (zh: string, en: string) => m("wrinkle", zh, en);
  return {
    sugar: before("帮着把糖", "helps turn sugar"), starch: before("串成淀粉", "into starch"),
    broken: before("两份都坏了", "If both copies"), less: before("串成的淀粉就少", "less starch"),
    loose: before("剩下的糖就多", "and a lot of sugar"), back: before("把时间往回倒", "turn back the clock"),
    fresh: before("两颗豆子", "Both peas"), water: before("哪一颗，喝的水更多", "Which one has soaked up"),
    answer: m("wrinkle"), crowd: after("糖一多", "All that sugar"), drink: after("就拼命把水", "keeps pulling water"),
    swell: after("豆子胀得", "The pea swells"), stretch: after("多半把皮", "most likely stretches"),
    sun: after("等到晒干", "Then it dries"), leave: after("水一走", "The water leaves"),
    shrink: after("里面缩了回去", "and the inside shrinks"), slack: after("皮太大了", "Now the skin"),
    fold: after("就皱了起来", "and it wrinkles"), eat: after("你吃过的甜豌豆", "Many of the green peas"),
    sweet: after("糖剩得多", "so much of the sugar"),
  };
}
type Plan = ReturnType<typeof plan>;

// Gold beads have room between them even after the pea has dried.
// Each little branch starts with a link to an earlier bead.
const starch: Point[] = [
  [-36,-3], [-28,-4], [-20,-2], [-12,0], [-4,1], [4,1], [12,-1], [20,-2], [28,-3], [36,-3],
  [-28,-15], [-20,-13], [-12,-11], [-4,-10], [4,-10], [12,-12], [20,-14], [28,-15],
  [-18,-22], [-10,-23], [-2,-22], [6,-21], [14,-23], [22,-24], [9,-31], [1,-32], [-7,-31],
  [15,8], [7,11], [-1,11],
];
const branch: Record<number, number> = { 10: 1, 18: 11, 24: 21, 27: 6 };

function scatter(start: Point[], count: number, gap = 9) {
  const out = [...start], rand = brushRandom(1317);
  while (out.length < count) {
    const x = rand() * 76 - 38, y = rand() * 76 - 38;
    if (Math.hypot(x, y) > 37 || out.some(([a, b]) => Math.hypot(a - x, b - y) < gap)) continue;
    out.push([x, y]);
  }
  return out;
}

const positions = pair.map(({ packed, loose }) => {
  const end = scatter(starch.slice(0, packed), SUGAR);
  const start = scatter([], SUGAR);
  // Exchange destinations until no pair of beads needs to cross paths.
  const cost = (i: number, k: number) => (start[i][0] - end[k][0]) ** 2 + (start[i][1] - end[k][1]) ** 2;
  let swapped = true;
  while (swapped) {
    swapped = false;
    for (let i = 0; i < SUGAR; i++) for (let k = 0; k < i; k++) {
      if (cost(i, i) + cost(k, k) <= cost(i, k) + cost(k, i)) continue;
      [start[k], start[i]] = [start[i], start[k]];
      swapped = true;
    }
  }
  return { start, end, inside: scatter([], loose, 12.75) };
});

function bead(c: Pen, x: number, y: number, size: number) {
  c.drawImage(cached("sugar", () => disc(C.energy)), x - size, y - size, size * 2, size * 2);
}

function assembly(c: Pen, t: number, j: number, p: Plan) {
  const { start, end } = positions[j], { packed } = pair[j];
  const form = ease(t, j ? p.less : p.starch, .84);
  const compare = ease(t, p.loose);
  const points = end.map(([x, y], i): Point => {
    const drift = (i < packed ? 1 - form : 1) * .64;
    return [lerp(start[i][0], x, form) + drift * sin(i + t * 2), lerp(start[i][1], y, form) + drift * cos(i * 8 + t * 1.5)];
  });
  faded(c, 1 - .54 * compare, () => {
    const links = new Path2D();
    for (let i = 1; i < packed; i++) {
      links.moveTo(...points[branch[i] ?? i - 1]);
      links.lineTo(...points[i]);
    }
    line(c, links, wash(C.ink, ease(form, .55, .45)), 1.7);
    for (let i = 0; i < packed; i++) bead(c, ...points[i], 3.32 - form * .38);
  });
  for (let i = packed; i < SUGAR; i++) bead(c, ...points[i], 3.32 + .6 * compare);
}

function dissolved(c: Pen, j: number, t: number, spread = .95) {
  positions[j].inside.forEach(([x, y], i) => {
    bead(c, spread * x + .73 * sin(i * 4 + t * 1.8), spread * y + .73 * cos(i * 3 + t * 1.6), 3.85);
  });
}

// Interpolate the site's spring model between drying steps. A soft
// pencil line goes through the midpoints of neighbouring samples.
function profile(j: number, wet: number, dry: number, rewind: number) {
  const s = pair[j], at = dry * DRY;
  const a = s.rim(Math.floor(at), false), b = s.rim(Math.ceil(at), false);
  const radius = RADIUS * Math.cbrt(1 + wet * (s.volume - 1));
  const initial = s.rim(DRY, false);
  const r = a.map((d, i) => lerp(initial[i], lerp(d, b[i], at % 1) + radius - s.wet, rewind));
  const path = new Path2D();
  let x = r[0], y = 0;
  path.moveTo((x + r[SEGMENTS - 1] * cos(step)) / 2, -r[SEGMENTS - 1] * sin(step) / 2);
  for (let i = 0; i < SEGMENTS; i++) {
    const angle = (i + 1) * step, d = r[(i + 1) % SEGMENTS];
    const u = d * cos(angle), v = d * sin(angle);
    path.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
    x = u; y = v;
  }
  path.closePath();
  return { path, r };
}

// Each hollow in the outline grows a valley on the face of the pea.
function folds(c: Pen, r: Float64Array) {
  // The furrows travel different distances across the curved face.
  let deepest = 0;
  for (let i = 0; i < SEGMENTS; i++) {
    const d = r[i], near = (n: number) => r[(i + SEGMENTS + n) % SEGMENTS];
    if (near(-1) <= d || near(1) < d) continue;
    const depth = (near(-3) + near(3)) / 2 - d;
    if (depth < .2) continue;
    deepest = Math.max(deepest, depth);
    c.save();
    c.rotate(step * i);
    c.translate(d, 0);
    c.scale(.64 + .46 * sin(i * 8), (i % 3 === 0 ? -1 : 1) * (.75 + .24 * cos(i)));
    c.globalAlpha *= clamp(depth / 7);
    fill(c, "M7-12C-3-6-8-11-16-2S-27 9-33 5C-21 19-20 2-8 2L9 5Z", wash(ink, .26));
    fill(c, "M8-3C-14-8-12 11-31 6C-17 14-11-5 3 4Z", wash(ink, .59));
    fill(c, "M0 4C-16 0-15 23-36 7Q-21 25-9 13T5 11Z", wash(C.paper, .32));
    line(c, "M4-1C-12-6-16 13-28 7M-6-6Q-11-6-16 0M-3-8Q-7-9-12-6M-4-11Q-8-12-13-8M-4-13Q-7-14-11-12", ink, .52);
    line(c, "M-2 4C-13 2-15 20-32 9M-20 13Q-26 15-30 12", C.paper, .58);
    c.restore();
  }
  faded(c, deepest / 7, () => {
    fill(c, "M20-26C12-9-3-23-9-6C-13 6-1 10-17 26C-1 17-1 4-3-3C-4-13 19-9 20-26", wash(ink, .27));
    fill(c, "M-16-10Q-13-22 8-19Q-12-18-9-6L-13 2ZM-16 27Q3 15-2-1Q10 16-16 27", wash(C.paper, .34));
    line(c, "M19-22C12-11-11-20-7-2Q-2 15-13 21M-9-10Q-12-5-9 3M15-14Q12-11 5-10", wash(ink, .76), .56);
    line(c, "M-13-6Q-13-18 3-18M-8 24Q3 17 1 8", wash(C.paper, .8), .75);
  });
}

function interior(c: Pen, core: number, water: number, path?: Path2D) {
  const section = new Path2D();
  section.arc(0, 0, core, 0, 2 * PI);
  c.save(); c.clip(path ?? section);
  c.drawImage(cached("pith", () => plate(146, 146, g => {
    g.fillStyle = mix(C.paper, leaf, .18);
    g.fillRect(0, 0, 146, 146);
    bloom(g, 91, 115, 70, 48, C.ok, .24, 77);
    bloom(g, 46, 37, 53, 43, C.card, .85, 21);
    const shape = new Path2D(); shape.rect(0, 0, 146, 146); grain(g, shape, .24);
  })), -core, -core, 2 * core, 2 * core);
  fill(c, section, wash(C.membrane, .2 * water));
  c.restore();
  if (!path) line(c, section, wash(ink, .75), .67);
}

// The site's number of drops per volume. A drop crosses the skin,
// stays just inside while it stretches, then evaporates upward.
function water(c: Pen, t: number, j: number, p: Plan, radius: number) {
  const count = Math.round((pair[j].volume - 1) * 12);
  for (let i = 0; i < count; i++) {
    const a = i * 2 * PI / count + .23;
    const delay = (i * .38197) % 1;
    const arrive = clamp((t - p.drink - delay * (p.swell - p.drink)) / 1.07);
    const leave = clamp((t - p.leave - delay * (p.shrink - p.leave)) / 1.13);
    const d = radius + lerp(31, -10.8 - 1.2 * (i % 2), .5 - .5 * cos(PI * arrive)) + (32 - 11 * Math.abs(sin(a))) * leave;
    const x = cos(a) * d + sin(3 * t + i) * .82;
    const y = sin(a) * d + 1.54 - 4 * leave * leave;
    faded(c, ease(arrive, 0, .28) * (1 - ease(leave, .53, .47)), () => drop(c, x, y, 3.07));
  }
}

function specimen(c: Pen, t: number, p: Plan, j: number) {
  const rewind = ease(t, p.back, p.fresh - p.back + .34);
  const wet = .61 * ease(t, p.swell, p.stretch - p.swell + .5) + .39 * ease(t, p.stretch, .88);
  // Follow the same water loss in the core and the skin. Slow down the
  // last quarter of the drying model so we see the hollows deepen.
  const dry = through(t, [p.leave, 0], [p.shrink, .24], [p.slack, .74], [p.fold, .88], [p.fold + .85, 1]);
  const { path, r } = profile(j, wet, dry, rewind);
  const size = r.reduce((sum, v) => sum + v, 0) / SEGMENTS;
  const open = during(t, j ? p.broken : p.sugar, p.back + .38, .54);
  const cut = ease(t, p.crowd, .48) * (1 - ease(t, p.fold + .76, .76));
  const section = open + cut;
  const dryTint = 1 - rewind + ease(t, p.leave, p.slack - p.leave);
  c.save(); c.clip(path);
  const w = size * 1.14;
  c.drawImage(skin(j, false), -w, -w, 2 * w, 2 * w);
  faded(c, dryTint, () => c.drawImage(skin(j, true), -w, -w, 2 * w, 2 * w));
  faded(c, 1 - section, () => {
    folds(c, r);
    c.scale(size / 100, size / 100);
    hilum(c, j ? -.43 : .52);
  });
  faded(c, section, () => {
    fill(c, path, C.paper);
    const fluid = wet * (1 - loss(dry * DRY));
    const core = RADIUS * Math.cbrt(1 + fluid * (pair[j].volume - 1)) - 4;
    if (open) interior(c, w, 0, path);
    else interior(c, core, fluid);
    line(c, path, ink, 8);
    line(c, path, mix(leaf, C.paper, .32), 6.6);
    const cuts = new Path2D();
    r.forEach((d, i) => {
      const a = i * step;
      cuts.moveTo(d * cos(a), d * sin(a));
      cuts.lineTo((d - 3.68) * cos(a + .018), (d - 3.68) * sin(a + .018));
    });
    line(c, cuts, wash(ink, .74), .36);
    if (open) assembly(c, t, j, p);
    if (cut) dissolved(c, j, t, .765 + .59 * fluid * (pair[j].wet / RADIUS - 1));
  });
  c.restore();
  line(c, path, ink, .79);
  if (cut) water(c, t, j, p, size);
  return r;
}

function compare(c: Pen, t: number, p: Plan) {
  const set = ease(t, p.back, p.fresh - p.back + 1.2) * (1 - ease(t, p.answer + .09, 1.54));
  const glass = ease(t, lerp(p.fresh, p.water, .37), .93) * (1 - ease(t, p.answer, .62));
  faded(c, glass, () => {
    c.translate(343, 185); c.scale(.68, .68);
    tumbler(c, t);
  });
  const showPod = (front: boolean) => faded(c, ease(set, .25, .75), () => {
    c.translate(480, 284); c.rotate(-.26); c.scale(.95, 1);
    pod(c, front);
  });
  showPod(false);
  faded(c, during(t, p.sun, p.slack, .69), () => sunshine(c, t));
  const label = during(t, p.broken, p.back + .12);
  const rims = centres.map((x, j) => {
    const a = j ? 1 : -1;
    const u = lerp(x, 480 + a * 95, set), v = lerp(height, 276 - a * 25, set);
    const k = lerp(scale, 1.84, set);
    c.save();
    c.translate(u, v); c.scale(k, k);
    const rim = specimen(c, t, p, j);
    c.restore();
    say(c, j ? tr("两份都坏", "Both broken") : tr("一好一坏", "One working copy"), x, 451,
      { size: 25, weight: 600, alpha: label });
    return rim;
  });
  showPod(true);
  faded(c, during(t, p.fresh + .42, p.answer + .05, .48), () => {
    // Identify the two fresh peas by the shapes they will have later,
    // while the viewer can still see both beside the choices.
    for (const [x, tip, text] of [
      [357, 367, tr("晒干后是圆的", "round when dry")],
      [563, 317, tr("晒干后是皱的", "wrinkled when dry")],
    ] as const) {
      const lead = `M${x} 436V${tip}`;
      line(c, lead, C.paper, 5);
      line(c, lead, ink, 2);
      say(c, text, x, 454, { size: 21, weight: 640 });
    }
  });
  const select = during(t, p.answer + .56, p.drink + .43, .41);
  say(c, tr("后来皱的", "Wrinkled when dry"), centres[1], 455, { size: 25, weight: 640, alpha: select });
  for (const [j, at, text, y] of [[0, p.sugar, tr("糖", "Sugar"), 329], [1, p.starch, tr("淀粉", "Starch"), 171]] as const) {
    faded(c, during(t, at, p.back + .1, .49), () => {
      say(c, text, 472, y, { size: 25, weight: 600 });
      if (!j) return bead(c, 472, y - 31, 10.5);
      line(c, "M444 201L502 201M482 201L487 218", C.ink, 4);
      for (const [x, v] of [[444,201], [463,201], [482,201], [501,201], [487,218]]) bead(c, x, v, 8.1);
    });
  }
  const stretch = during(t, p.stretch, p.sun, .4), slack = during(t, p.slack, p.fold + .22, .32);
  faded(c, stretch + slack, () => {
    const point = (i: number): Point => {
      const radius = rims[1][i] * scale - 5;
      return [centres[1] + radius * cos(i * step), height + radius * sin(i * step)];
    };
    const [x, y] = point(37);
    const arc = new Path2D();
    for (let i = 32; i <= 45; i++) arc.lineTo(...point(i));
    drawn(c, arc, 278, stretch + slack, ink, 5);
    line(c, `M480 89L${x} ${y}`, ink, 1.8);
    say(c, tr("种皮", "Skin"), 480, 65, { size: 26, weight: 650 });
  });
}

function table(c: Pen, t: number, p: Plan, serveAt: number) {
  const near = serveAt + 2.1;
  const zoom = .5 - .5 * cos(PI * clamp((t - near) / Math.max(1.62, p.sweet - near + .63)));
  const cut = ease(t, Math.max(p.sweet, near + .75), .65);
  const [x, y] = chosen;
  const k = 1 + 2.63 * zoom;
  camera(c, x, y + (270 - y) * (1 - zoom), k, () => {
    faded(c, 1 - .83 * zoom, () => c.drawImage(bowl(), 0, 0, W, H));
    c.save(); c.translate(x, y); c.scale(chosenRadius / 100, chosenRadius / 100);
    peaInBowl(c, 3, .78);
    faded(c, cut, () => {
      c.scale(100 / RADIUS, 100 / RADIUS);
      interior(c, 42, 0);
      dissolved(c, 1, t);
    });
    c.restore();
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const serveAt = Math.max(p.eat, p.fold + 2.63);
  const serve = ease(t, serveAt, .6);
  c.drawImage(ground(), 0, 0, W, H);
  if (serve < 1) compare(c, t, p);
  faded(c, serve, () => {
    c.drawImage(ground(), 0, 0, W, H);
    table(c, t, p, serveAt);
  });
}
