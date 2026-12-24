// Stay with the starred pair of oxygen atoms, from the mouth of the windpipe
// to the red cell. The two sides of the lung share a single flow clock.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { track } from "../battery/scale-body";
import { tunnel } from "../battery/scale-inside";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { oxygen } from "../membrane";
import { lining, ride } from "./lung-art";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("lung", zh, en);
  return {
    start: m("lung"),
    pipes: at("你身体里", "So you have plumbing"),
    breath: at("吸一口气", "Take a breath"),
    first: at("气管分成两根", "Your windpipe"),
    second: at("两根又各分成两根", "and those split"),
    many: at("一路分上", "more than twenty"),
    ends: at("最后是", "and at the ends"),
    millions: at("几亿个", "hundreds of millions"),
    flat: at("把它们摊平", "Spread them out flat"),
    court: at("羽毛球场", "a badminton court"),
    wall: at("隔着薄薄一层", "On the other side"),
    blood: at("外面就是血", "is your blood"),
    cross: at("氧气一步跨过去", "The oxygen steps"),
    board: at("搭上红细胞", "climbs aboard"),
    pump: at("心脏一推", "your heart"),
    off: at("上路了", "and off it goes"),
    end: m("slowblood"),
  };
}
export type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), inside = ease(t, p.many - .26, .64), out = ease(t, p.ends - .24, .91);
  c.drawImage(ground(), 0, 0, W, H);
  if (inside < 1) breath(c, t, p);
  // See the court from above, then turn the sheet edge-on until it
  // coincides with the wall between the air and the blood.
  const tilt = ease(t, Math.max(p.court + 1.21, p.wall - .17), 1.42);
  if (out > 0 && tilt < 1) lining(c, t, p, tilt);
  faded(c, inside * (1 - out), () => {
    // Travel through two representative forks at the pace of a breath.
    // The full tree has far too many to fly through in a couple of seconds.
    const u = clamp((t - p.many + .48) / (p.ends - p.many + 1.15));
    tunnel(c, t, .27 + 1.75 * u, 465, 260);
    const v = ease(u, .16, .78);
    oxygen(c, 480 - 90 * v + 23 * Math.sin(6.28 * v), 270 - 76 * v, 20 - 4 * v, { star: true, angle: -.7 * Math.sin(Math.PI * v) });
  });
  say(c, tr("约 23 次", "≈ 23 forks"), 61, 76, {
    size: 44, weight: 690, color: C.paper, halo: false, align: "left", alpha: during(t, p.many, p.ends + .18, .25),
  });
  faded(c, ease(tilt, .57, .43), () => ride(c, t, p));
}

// Frontal cutaway after the lobes and cardiac notch of sims/fatatoms.
const lungs = new Path2D(`M448 172C449 87 407 66 346 104C238 173 192 322 189 426
  C185 509 228 491 294 463C342 445 410 459 436 416C452 378 449 278 448 172Z
  M514 177C514 86 568 74 614 103C701 156 770 305 774 433C777 496 746 496 683 467
  C648 451 604 459 573 439C555 427 541 420 555 395C584 346 565 318 534 291C516 277 514 241 514 177Z`);
const dark = mix(C.selfish, C.ink, .48), air = mix(C.membrane, C.paper, .84);
const windpipe = "M480 97C477 113 482 169 480 204";
const first = ["M480 204Q428 225 377 263", "M480 204Q547 229 600 262"];
const second = ["M377 263Q352 233 356 178", "M377 263Q343 310 317 367",
  "M600 262Q623 227 607 178", "M600 262Q637 306 656 357"];
const itinerary = [windpipe, first[1], second[3]].map(track);

function lobes() {
  return cached("lobes", () => plate(630, 480, c => {
    c.translate(-165, -36);
    fill(c, lungs, mix(C.selfish, C.paper, .74));
    c.save();
    c.clip(lungs);
    const rand = brushRandom(280), cuts = new Path2D();
    for (const sign of [-1, 1]) {
      const x = 480 + sign * 150;
      bloom(c, x, 158, 97, 98, C.paper, .61, 91 + sign);
      bloom(c, x + sign * 96, 391, 104, 177, C.selfish, .38, 54 + sign);
      bloom(c, x - sign * 73, 320, 83, 201, dark, .33, 8 + sign);
      bloom(c, x, 455, 156, 74, C.selfish, .35, 13 + sign);
      for (let i = 0; i < 27; i++) {
        const a = x + sign * (157 - 3.2 * i);
        cuts.moveTo(a, 474 + 15 * rand());
        cuts.quadraticCurveTo(a - sign * 26, 369, a - sign * 68, 220 + 165 * rand());
      }
    }
    for (let i = 0; i < 180; i++) {
      const x = 188 + 585 * rand(), y = 92 + 399 * rand();
      bloom(c, x, y, 11 + rand() * 39, 12 + rand() * 35, i % 2 ? C.paper : C.selfish, .09, 8 + i);
    }
    hatch(c, lungs, cuts, wash(dark, .37));
    const seams = "M192 302Q294 321 349 300M253 494Q334 295 451 253M716 491Q619 288 511 249";
    line(c, seams, wash(dark, .57), 2.8);
    c.translate(0, 4);
    line(c, seams, wash(C.paper, .61), 2);
    c.restore();
    grain(c, lungs, .47);
    line(c, lungs, dark, 2.3);
  }));
}

// Recurse only while a twig is wide enough to see. The fine branches are
// visible through the tissue before the cut reveals the inside of the tree.
function bronchi() {
  return cached("bronchi", () => plate(630, 480, c => {
    c.translate(-165, -36);
    const probe = document.createElement("canvas").getContext("2d")!, rand = brushRandom(590);
    probe.lineWidth = 16;
    const fits = (x: number, y: number) => probe.isPointInPath(lungs, x, y) && !probe.isPointInStroke(lungs, x, y);
    const paths: [Path2D, number][] = [];
    c.save();
    c.clip(lungs);
    function branch(x: number, y: number, angle: number, len: number, w: number) {
      let u = x + len * Math.cos(angle), v = y + len * Math.sin(angle);
      if (!fits(u, v)) {
        u = lerp(x, u, .53);
        v = lerp(y, v, .53);
        if (!fits(u, v)) return;
      }
      const path = new Path2D();
      path.moveTo(x, y);
      path.quadraticCurveTo(lerp(x, u, .36), lerp(y, v, .63), u, v);
      paths.push([path, w]);
      if (w < 1) {
        for (let j = 0; j < 5; j++) dot(c, u + 3 * Math.cos(j * 1.3), v + 3 * Math.sin(j * 1.3), 2.9, wash(C.paper, .54));
        return;
      }
      for (const d of [-1, 1]) branch(u, v, angle + d * (.37 + .52 * rand()), len * (.52 + .19 * rand()), w * .65);
    }
    for (const [x, y, a, l] of [[356,178,-2.64,36],[356,178,-1.04,44],[317,367,2.7,65],[317,367,1.13,43],
      [355,214,2.97,49],[340,317,3.24,69],[607,178,-2.12,39],[607,178,-.27,47],[656,357,1.86,55],
      [656,357,.58,61],[645,331,2.78,47],[351,302,.36,54],[632,303,-.11,55],[613,217,.35,43]]) branch(x, y, a, l, 7);
    for (const [path, w] of paths) line(c, path, dark, w + 1.8);
    c.restore();
    for (const pass of [0, 1, 2]) {
      for (const [branches, w] of [[[windpipe], 37], [first, 26], [second, 15]] as const) {
        for (const d of branches) line(c, d, [dark, mix(C.selfish, C.paper, .57), air][pass], w + [10, 6, 0][pass]);
      }
    }
    // Open every junction, including the narrow ones seen in close-up.
    for (const [path, w] of paths) line(c, path, air, w);
    for (const d of first) {
      const point = track(d);
      for (let i = 0; i < 8; i++) {
        const u = .25 + i * .077, [x, y] = point(u), [a, b] = point(u + .01);
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(b - y, a - x));
        line(c, "M0 -15Q4 0 0 15", wash(dark, .31), 1.45);
        line(c, "M-1.5 -15Q2.5 0 -1.5 15", wash(C.card, .75), 1.4);
        c.restore();
      }
    }
    // The pale rings are visible through the lining of the windpipe.
    for (let i = 0; i < 10; i++) {
      const y = 94 + i * 10.2;
      line(c, `M458 ${y}q22 8 44 0`, wash(dark, .58), 2.1);
      line(c, `M459 ${y - 2}q21 7 42 0`, C.card, 1.8);
    }
  }));
}

function breath(c: Pen, t: number, p: Plan) {
  const fill = ease(t, p.breath, 1.46), reveal = ease(t, p.pipes, 1.22);
  const approach = ease(t, p.start, p.pipes - p.start);
  faded(c, 1 - fill, () => {
    c.drawImage(cached("sky", () => plate(W, 220, q => {
      bloom(q, 200, -61, 393, 175, C.membrane, .17, 8);
      bloom(q, 615, -41, 433, 155, C.membrane, .24, 15);
      bloom(q, 412, 36, 176, 89, C.card, .46, 4);
    })), 0, -17 * approach, W, 220);
  });
  const move = ease(t, p.breath, p.second - p.breath);
  // Let all four tips fill before the other lung leaves the frame.
  const enter = ease(t, p.second + .1, p.many - p.second + .11);
  const zoom = 1 + .34 * move + 1.16 * enter;
  camera(c, 480 + 189 * enter, 270 - 20 * move + 117 * enter, zoom, () => {
    c.translate(480, 172);
    c.scale(.97 + .106 * fill, .96 + .096 * fill);
    c.translate(-480, -172);
    c.drawImage(lobes(), 165, 36, 630, 480);
    faded(c, .23 + .77 * reveal, () => c.drawImage(bronchi(), 165, 36, 630, 480));
    const travel = through(t, [p.breath, 0], [p.first, 1], [Math.min(p.first + 1.12, p.second), 2],
      [p.second, 2], [lerp(p.second, p.many, .47), 3]);
    for (const [i, ds] of [[0, [windpipe]], [1, first], [2, second]] as const) {
      for (const path of ds) drawn(c, path, [108, 134, 112][i], clamp(travel - i), C.membrane, [16, 11, 6][i]);
    }
    // Air wanders outside the windpipe until the intake draws it in.
    const rand = brushRandom(16), dt = t - p.start;
    for (let i = 0; i < 18; i++) {
      const u = ease(t, p.breath + .047 * i, 1.41);
      const x = 480 + (i % 2 ? -1 : 1) * (105 + rand() * 278) + 26 * Math.sin(dt * .83 + i);
      const y = 15 + rand() * 71 + 12 * Math.cos(dt * 1.4 + i * 4);
      const k = ease(u, 0, .72);
      const r = (4 + 5 * rand()) * (1 - u * .61);
      faded(c, (.33 + .34 * rand()) * (1 - ease(u, .81, .19)), () =>
        oxygen(c, lerp(x, 480, k), lerp(y, 91, k) + 104 * ease(u, .6, .4), r, { angle: i + dt * .61 }));
    }
    const i = Math.min(2, Math.floor(travel)), [a, b] = itinerary[i](travel - i);
    const drift = 1 - ease(t, p.breath, .5);
    const x = a + drift * (24 * Math.sin(dt * .85) - 12), y = b + drift * (4 - 45 * approach + 5 * Math.cos(dt * 1.4));
    oxygen(c, x, y, 10 + drift * (28 - 19 * approach) - 2 * enter, { star: true, angle: .46 * Math.sin(dt * 2) * (1 - enter) });
  });
}
