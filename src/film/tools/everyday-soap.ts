// Follow the virus from the door handle to the comparison in alcohol.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { spike, virus } from "../cells";
import { edge, oval, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { ribbon, type Point } from "../molecules-art";
import { doorway } from "./everyday-art";

const { sin, cos, PI } = Math;
const sea = mix(C.reporterA, C.ok, .26), dark = edge(sea), slate = edge(C.machine);
const title = { size: 30, weight: 660 };

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("handgel", zh, en);
  const b = (zh: string, en: string) => m("soap", zh, en);
  return {
    start: m("handgel"), outbreak: a("是诺如病毒", "It's norovirus"),
    pump: a("门口那瓶", "By the door"), answer: m("soap"),
    first: b("新冠病毒外面", "The coronavirus"), skin: b("裹着一层油", "wrapped in a skin"),
    alcohol: b("酒精一泡", "in alcohol"), split: b("就散了", "falls apart"),
    second: b("诺如病毒", "Norovirus"), protein: b("它的壳", "Its shell"),
    again: b("酒精拿它", "and alcohol"), so: b("所以", "So you need"),
    soap: b("肥皂", "soap"), water: b("流动的水", "running water"),
    scrub: b("搓一搓", "scrub your hands"), rinse: b("把它从手上", "and rinse it off"),
    pair: b("同样叫病毒", "They're both called"), coat: b("先看它穿", "one wears a coat"),
    bare: b("穿没穿外套", "and the other doesn't"),
  };
}
type Plan = ReturnType<typeof plan>;

// The cold virus has a fivefold crown with a groove around each peak.
// Its smooth, rounded shell contrasts with the deep cups of norovirus.
const rhinovirus = () => cached("cold", () => plate(270, 270, c => {
  c.translate(135, 135);
  const shell = oval(0, 0, 123);
  fill(c, shell, pale(sea, .36));
  c.save(); c.clip(shell);
  bloom(c, 79, 80, 147, 117, dark, .74, 7);
  bloom(c, -74, -66, 95, 99, C.paper, .73, 11);
  for (let j = 0; j < 11; j++) {
    const a = j * PI / 5, r = j === 10 ? 0 : j % 2 ? 128 : 89;
    c.save(); c.rotate(a); c.translate(0, -r);
    c.scale(1, 1 - r / 239);
    const peak = oval(0, 0, 40);
    line(c, peak, dark, 9);
    line(c, peak, sea, 4);
    for (let i = 0; i < 5; i++) {
      c.rotate(PI * .4);
      const face = "M0 -32C-21 -29 -20 -7 0 -3C22 -6 18 -29 0 -32Z";
      fill(c, face, pale(sea, .22 + .07 * i));
      line(c, face, dark, 1.75);
      line(c, "M-8 -17Q-8 -24 -2 -27", C.water, 2);
    }
    c.restore();
  }
  grain(c, shell, .55); c.restore();
  line(c, shell, dark, 4);
}));

// Triangular patches of protein. The little cups between the raised lobes
// are characteristic of the caliciviruses. Keep their outline unbroken.
const shell = () => cached("bare", () => plate(270, 270, c => {
  c.translate(135, 135);
  const hue = C.machine;
  const ink = edge(hue), outline = new Path2D();
  const point = (i: number, r: number): Point => [r * sin(i * PI / 5), -r * cos(i * PI / 5)];
  const inner = (i: number): Point => point(i * 2 + .25, 73);
  const outer = (i: number): Point => point(i, 125);
  const crown: Point = [-13, -17];
  for (let i = 0; i < 10; i++) outline.lineTo(...outer(i));
  outline.closePath(); fill(c, outline, hue);
  function facet(a: Point, b: Point, d: Point) {
    const tile = new Path2D();
    tile.moveTo(...a); tile.lineTo(...b); tile.lineTo(...d); tile.closePath();
    const x = (a[0] + b[0] + d[0]) / 3, y = (a[1] + b[1] + d[1]) / 3;
    const depth = Math.hypot(x, y) / 125;
    const tone = .47 - .32 * depth - .002 * (x + y);
    fill(c, tile, tone < 0 ? mix(hue, ink, -tone) : pale(hue, tone));
    c.save(); c.clip(tile);
    bloom(c, x - 11, y - 18, 38, 27, C.water, .27, 20);
    bloom(c, x + 18, y + 16, 39, 29, ink, .36, 32);
    for (let j = -9; j <= 9; j++) {
      line(c, `M${x + j * 4} ${y + 13}l-15 29`, wash(ink, .63), .65);
    }
    c.translate(x, y); c.rotate(Math.atan2(-x, y)); c.scale(1, 1 - .61 * depth);
    const cup = "M-15-6Q-12-17-3-14Q11-15 13-4Q21 11 8 12Q-4 19-13 9Q-19 4-15-6Z";
    fill(c, cup, mix(hue, ink, .64));
    line(c, cup, ink, 1.2);
    fill(c, "M-15-2Q-2 14 13 0Q12 15 2 12Q-11 16-15-2", wash(C.paper, .47));
    line(c, "M-22-2Q-22-19-6-20M20-6Q24 15 6 20M-15 9Q-3 16 7 10", pale(hue, .82), 2.1);
    line(c, "M-20 1Q-22 13-11 17M-16-6Q-11-17-1-12M15-16Q24-7 20 6", ink, 1.9);
    c.restore();
    line(c, tile, ink, 1.8);
  }
  for (let j = 0; j < 5; j++) {
    const a = inner(j), b = inner(j + 1), u = outer(2 * j), v = outer(2 * j + 1);
    facet(a, u, v); facet(v, outer(2 * j + 2), b);
    facet(a, v, b); facet(crown, a, b);
  }
  grain(c, outline, .83); line(c, outline, ink, 3.4);
}));

export function capsid(c: Pen, x: number, y: number, r: number, angle: number, cold = false) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.drawImage(cold ? rhinovirus() : shell(), -1.08 * r, -1.08 * r, 2.16 * r, 2.16 * r);
  c.restore();
}

// Each small arc of the viral envelope carries its spike with it.
// Keep their silhouettes apart and leave the exposed strand in view.
const fragments = [
  [0, -134, -.27], [72, -145, .78], [121, -89, .23], [167, -56, 1.07],
  [182, 5, 1.75], [134, 45, 2.54], [171, 131, 1.09], [86, 117, 2.83],
  [9, 144, 3.9], [-65, 110, 3.1], [-135, 142, 4.44], [-136, 59, 3.6],
  [-174, 9, 4.36], [-127, -45, 5.28], [-153, -126, 4.55], [-72, -117, 5.4],
];
function coronavirus(c: Pen, x: number, y: number, t: number, coat: number, split: number) {
  c.save(); c.translate(x, y); c.rotate(.045 * sin(t * .62));
  const scale = 1 - .09 * ease(split, 0, 1);
  c.scale(scale, scale);
  faded(c, 1 - ease(split, 0, .36), () => virus(c, 0, 0, 264, { t }));
  faded(c, ease(split, 0, .42), () => {
    c.rotate(-.2 * split);
    ribbon(c, "M-69-44C65-121 137-9 34-25S-110-27-83 16S63-10 70 46Q68 96-38 64", 7, true);
  });
  const circle = (s: number) => {
    const a = s / 118;
    return { x: 118 * sin(a), y: -118 * cos(a), nx: sin(a), ny: -cos(a) };
  };
  if (split === 0) {
    faded(c, coat, () => membrane(c, { x0: 0, x1: 236 * PI, thick: 24, t, along: circle }));
  } else for (let i = 0; i < 16; i++) {
    const arc = PI / 8, angle = i * arc;
    const k = ease(split, .13 * (1 + cos(angle)), .73);
    const [u, v, a] = fragments[i];
    c.save();
    c.translate(lerp(118 * sin(angle), u, k), lerp(-118 * cos(angle), v, k));
    c.rotate(lerp(angle, a, k));
    faded(c, ease(split, 0, .29), () => spike(c, 0, -9, 63, { t: t + i }));
    const length = arc * 118 / 2;
    c.translate(0, 118);
    membrane(c, { x0: -length, x1: length, thick: 24, t, along: circle });
    c.restore();
  }
  c.restore();
}

// A transparent wash climbs around each particle in turn. The same pigment
// and the same current run past the intact shell.
function bath(c: Pen, x: number, t: number, at: number, until: number) {
  faded(c, during(t, at, until, .46), () => {
    const k = ease(t, at, 1.08), y = 427 - 356 * k;
    c.save(); c.translate(x, y);
    const wave = new Path2D();
    if (x > 480) c.scale(-1, 1);
    for (let i = -330; i <= 179; i += 5) {
      wave.lineTo(i, .00047 * i * i + 7 * sin(i * .028 - t * 2.3));
    }
    wave.bezierCurveTo(277, 26, 206, 168, 233, 236);
    wave.quadraticCurveTo(289, 395, 188, 577);
    const water = new Path2D(wave);
    water.lineTo(-333, 555); water.closePath();
    fill(c, water, wash(sea, .24));
    line(c, wave, dark, 2.1);
    c.translate(-4, 5);
    line(c, wave, C.card, 3.3);
    c.clip(water);
    for (let i = 0; i < 38; i++) {
      const u = (i * .619 + t * .27) % 1;
      const a = 195 * sin(i * 23.42) + 18 * sin(t + i);
      const r = 1.5 + (i % 7) ** 1.26;
      line(c, oval(a, u * 460, r), wash(dark, .55), 1.1);
      dot(c, a - r * .35, u * 460 - r * .45, r * .24, C.card);
    }
    c.restore();
    say(c, tr("酒精", "Alcohol"), x > 480 ? 852 : 109, 418, { size: 25, weight: 640, color: dark });
  });
}

function compare(c: Pen, t: number, p: Plan, recap: boolean) {
  const show = recap ? 1 : ease(t, p.first, .55);
  const coat = recap ? 1 : ease(t, p.skin, .58);
  const lost = recap ? 0 : clamp((t - p.split) / 1.07);
  const focus = recap ? 1 : ease(t, p.second, 1.15);
  const x = 264 - 13 * focus, y = 251 + 4 * sin(t * .84);
  const alpha = recap ? 1 : show * (1 - .65 * focus);
  faded(c, alpha, () => {
    coronavirus(c, x, y, t, coat, lost);
  });
  if (recap) {
    say(c, tr("有外套", "With a coat"), x, 45, { ...title, alpha: ease(t, p.coat, .46) });
    say(c, tr("没有外套", "No coat"), 689, 45, { ...title, alpha: ease(t, p.bare, .46) });
  } else {
    say(c, tr("油外套", "Coat of fat"), x, 45, { ...title, alpha: during(t, p.skin, p.split + .06) });
    bath(c, x, t, p.alcohol, p.second + .68);
    say(c, tr("蛋白质外壳", "Protein shell"), 689, 45, { ...title, alpha: during(t, p.protein, p.so) });
  }
  say(c, tr("新冠病毒", "Coronavirus"), x, 455, { ...title, alpha: Math.sqrt(alpha) });
}

export function soap(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const enter = ease(t, p.answer + .24, .79);
  const recap = ease(t, Math.max(p.pair, Math.min(p.rinse + 2.55, p.coat - .59)), .59);
  if (enter < 1) doorway(c, t, p.start, p.outbreak, p.pump);
  faded(c, enter, () => c.drawImage(ground("water"), 0, 0, 960, 540));
  const hand = ease(t, p.so, 1.05);
  faded(c, 1 - hand, () => compare(c, t, p, false));
  const sharp = ease(t, p.outbreak + .89, .64);
  const x = lerp(540, 689, enter), y = lerp(169, 246, enter) + 3 * cos(t * .73);
  faded(c, sharp * (1 - enter), () => {
    const rays = "M522 325L460 232M522 325L606 247";
    line(c, rays, C.paper, 5);
    line(c, rays, slate, 1.55);
    dot(c, 522, 325, 5, slate);
    const lens = oval(x, y, 99);
    fill(c, lens, C.water); line(c, lens, slate, 2.6);
  });
  if (hand > 0 && recap < 1) washHands(c, t, p, hand);
  if (recap < 1 && hand < 1) {
    faded(c, sharp * (1 - enter * .63 * (1 - ease(t, p.second, .73))), () => capsid(c, lerp(x, 414, hand), lerp(y, 265, hand),
      lerp(82 + 41 * enter, 90, hand), .18 * sin(t * .53)));
    bath(c, 689, t, p.again, p.so + .46);
  }
  say(c, tr("诺如病毒", "Norovirus"), x, enter < .5 ? 44 : 455,
    { ...title, alpha: sharp * Math.abs(1 - 2 * enter) * (1 - ease(t, p.so, .54)) });
  faded(c, recap, () => {
    c.drawImage(ground("water"), 0, 0, 960, 540);
    compare(c, t, p, true);
    capsid(c, x, y, 123, .18 * sin(t * .53));
    say(c, tr("诺如病毒", "Norovirus"), 689, 455, title);
  });
}

// Cross the ridges of a fingertip at water level. The intact particle
// rises out of a valley before the current carries it away.
const skin = () => cached("ridges", () => plate(960, 540, c => {
  const ochre = mix(C.proton, C.selfish, .34), rim = edge(ochre);
  const d = new Path2D("M-20 323Q26 303 108 321C183 339 196 305 286 314C353 321 364 363 427 353C489 338 505 307 590 333S672 393 784 379Q839 373 977 434V557H-20Z");
  fill(c, d, pale(ochre, .56));
  c.save(); c.clip(d);
  bloom(c, 74, 453, 490, 121, ochre, .43, 21);
  bloom(c, 523, 439, 229, 97, C.paper, .44, 19);
  bloom(c, 870, 516, 190, 88, C.selfish, .32, 31);
  const rand = brushRandom(2947);
  for (let i = 0; i < 13; i++) {
    c.save(); c.translate(0, i * 19);
    const curve = new Path2D();
    for (let x = -70; x < 1050; x += 9) {
      const y = 329 + .00021 * (x - 213) ** 2 + 12 * sin(.021 * x + .71 * i) + 2 * rand();
      curve.lineTo(x, y);
      if (rand() < .16) line(c, `M${x} ${y}l-15 17`, wash(rim, .44), .91);
    }
    line(c, curve, wash(rim, .38), 1.28);
    c.translate(0, 3);
    line(c, curve, wash(C.paper, .57), 2.2);
    c.restore();
  }
  grain(c, d, .78);
  line(c, d, pale(ochre, .79), 24);
  c.restore();
  line(c, d, rim, 2.4);
}));

const foam = (seed: number) => cached("suds" + seed, () => plate(420, 183, c => {
  const rand = brushRandom(seed);
  for (let j = 0; j < 85; j++) {
    const x = 36 + 335 * rand(), y = 129 - 83 * rand() * sin(x * PI / 410);
    const r = 4 + 27 * rand() ** 2;
    const bubble = oval(x, y, r);
    fill(c, bubble, wash(C.card, .71));
    line(c, bubble, wash(dark, .69), 1.17);
    const arc = new Path2D();
    arc.arc(x, y, r * .79, 0, 2.07);
    line(c, arc, pale(C.membrane, .51), .21 * r);
    dot(c, x - .36 * r, y - .57 * r, r * .24, C.card);
  }
}));

function washHands(c: Pen, t: number, p: Plan, hand: number) {
  const water = ease(t, p.water, .66), rub = clamp((t - p.scrub) / (p.rinse - p.scrub));
  const flow = clamp((t - p.rinse) / 1.09);
  const loose = ease(rub, 0, 1), scrub = sin(rub * PI * 2);
  const carry = .57 * flow + .43 * ease(flow, 0, 1);
  const x = 414 + 39 * scrub + carry * 707;
  const y = 265 - 29 * loose - 56 * sin(PI * flow) + 50 * carry;
  faded(c, hand, () => c.drawImage(skin(), 0, 0, 960, 540));
  faded(c, water, () => {
    c.save(); c.clip(new Path2D("M0 0H960V422Q839 373 784 379C672 393 675 358 590 333S489 338 427 353C364 363 353 321 286 314C196 305 183 339 108 321Q26 303 0 320Z"));
    const stream = new Path2D("M50 -20C99 168 120 307 252 372Q720 502 983 486V261C717 184 439 282 330 140Q267 64 258-21Z");
    fill(c, stream, wash(C.membrane, .22));
    line(c, stream, wash(C.membrane, .77), 2.5);
    c.clip(stream);
    for (let i = 0; i < 24; i++) {
      const d = new Path2D("M65-39C134 243 126 329 422 343Q749 340 1023 406");
      c.save(); c.translate(7 * i, -i * 6.35 + 6 * sin(t * 2 + i));
      c.setLineDash([39 + (i * 7) % 106, 109 + i * 3]); c.lineDashOffset = -t * 162 + 37 * i;
      line(c, d, wash(i % 3 ? C.card : C.membrane, .68), i % 5 ? 1.6 : 4.7);
      c.restore();
    }
    c.restore();
  });
  const soap = ease(t, p.soap, .8);
  faded(c, soap, () => {
    for (const s of [-1, 1]) {
      c.drawImage(foam(841 + s), x + 149 * s - 195 + 19 * scrub + 247 * flow ** 2, y - 51 + 13 * s, 390, 170);
    }
    say(c, tr("肥皂和流水", "Soap and running water"), 638, 75, { ...title, color: dark });
  });
  if (hand === 1) capsid(c, x, y, 90, .18 * sin(t * .53) + .34 * scrub + 1.3 * carry);
  faded(c, soap, () => c.drawImage(foam(351), x - 128 - 46 * scrub, y + 36, 242, 88));
}
