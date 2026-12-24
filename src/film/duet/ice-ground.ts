// The same horizon now, in the mammoths' time, and above the buried worm.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { scene } from "../battery/spinach-art";
import { petriDish } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const { cos, sin } = Math;
const blue = mix(C.membrane, C.machine, .42), night = mix(C.ink, C.membrane, .25);
const silt = mix(C.dead, C.ink, .49), soil = mix(silt, C.proton, .16), straw = mix(C.energy, C.paper, .38);

// The distant snow takes the last of the light. In summer, show the same
// folds of the land under the grass.
const hills = (summer: boolean, strip = false) => cached(strip ? (summer ? "summer" : "winter") : "snow", () => plate(960, 430, c => {
  const rng = brushRandom(831), snow = summer ? mix(C.ok, C.energy, .63) : C.water;
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 46, 93, 550, 233, blue, .55, 124);
  bloom(c, 828, 24, 410, 130, blue, .45, 534);
  bloom(c, 439, 175, 306, 111, C.proton, .25, 733);
  bloom(c, 506, 164, 262, 159, straw, .64, 227);
  if (!strip) dot(c, 479, 158, 68, C.card);
  for (let i = 0; i < 80; i++) {
    bloom(c, 960 * rng(), 168 * rng(), 9 + 110 * rng(), rng() * 7, i % 4 ? C.paper : blue, .16, i + 11);
  }
  const layers = [
    [123,132,89,121,68,97,157,174,209,201,126,164,102,132,62,121,75,132,99],
    [165,140,181,172,127,155,173,222,235,206,191,148,161,122,191,147,159,118,132],
    [137,178,169,193,217,215,227,245,222,242,216,209,231,192,202,156,135,172,141],
  ];
  layers.forEach((ys, j) => {
    const edge = new Path2D(), drifts = new Path2D();
    for (let x = 0; x <= 960; x++) {
      const v = x / 54, k = Math.floor(v);
      const y = lerp(ys[k], ys[k + 1], v - k) + 2 * sin(x / 7) + 1.3 * sin(x / 4) + rng() * 4;
      edge.lineTo(x, y);
      if ((ys[k] < ys[k + 1]) === (k < 8)) {
        drifts.moveTo(x, y);
        drifts.lineTo(x + (k < 8 ? -1 : 1) * rng() * 17, y + 7 + rng() * 25);
      }
    }
    edge.lineTo(960, 300);
    edge.lineTo(0, 300);
    fill(c, edge, mix(blue, j ? night : C.paper, j ? .2 : .62));
    c.save();
    c.clip(edge);
    line(c, drifts, wash(straw, .43), 1.3);
    bloom(c, 511, 172, 547, 152, C.paper, .29, 88 + j);
    c.restore();
  });
  for (let i = 0; i < 62; i++) bloom(c, 960 * rng(), 251 + rng() * 36, 120, 24 + 49 * rng(), snow, .43, i + 4);
  const front = new Path2D("M0 210Q90 224 219 272Q470 311 707 245Q785 218 960 226V430H0Z");
  fill(c, front, snow);
  c.clip(front);
  for (let i = 0; i < 128; i++) {
    bloom(c, 960 * rng(), 208 + 228 * rng(), 14 + rng() * 182, rng() * 15, i % 3 ? blue : C.card, .15, i + 11);
  }
  fill(c, "M0 399Q134 313 417 332L203 344L277 353L0 410M960 327L719 309L878 297L743 287L960 249", wash(summer ? C.ok : blue, .32));
  grain(c, front, .6);
}));

function flurries(c: Pen, t: number, height: number) {
  const rng = brushRandom(784);
  for (let i = 0; i < 215; i++) {
    const r = 1 + rng() ** 2 * 3;
    const x = (rng() * 999 + t * 10 * r) % 999 - 18, y = (rng() * 590 + t * 5 * r) % 590 - 15;
    if (y < height) line(c, `M${x} ${y}l${1.5 * r} ${r}`, wash(C.card, .67), r * .8);
  }
}

// The silhouettes, with moving feet and blue light.
// Nordhausen reconstruction and the Neandertal Museum calf, public domain.
// https://commons.wikimedia.org/wiki/File:Mammut_NDH_1.JPG
// https://commons.wikimedia.org/wiki/File:Pelze_und_Felle_im_Neandertalmuseum_-_(45).jpg
// The turned-in trunk and tusks follow Dreizung's Zeitsprung model, CC0.
// https://commons.wikimedia.org/wiki/File:Museum_Zeitsprung_-_Mammuthus_primigenius.jpg
function mammoth(c: Pen, t: number, x: number, y: number, scale: number, kind: "lead" | "calf" | "rear") {
  const calf = kind === "calf", lead = kind === "lead";
  const cadence = calf ? 4 : 2.8, step = t * cadence + x, sway = sin(step);
  const speed = 26 * Math.min(1, scale / (calf ? .207 : .337));
  const bob = 1.9 * cos(step * 2);
  const coat = mix(soil, night, lead ? .59 : .42);
  c.save();
  c.translate(x - t * speed, y + bob);
  c.scale(-scale, scale);
  c.translate(0, -620);
  for (const side of [1, -1]) for (const front of [0, 1]) {
    c.save();
    // The ground moves backwards in body coordinates. Cancel the
    // body's travel and bob until the foot lifts clear of the snow.
    const near = side < 0, stance = .64;
    const phase = (step / (2 * Math.PI) + (near ? .5 : 0) - front * .23) % 1;
    const swing = clamp((phase - stance) / (1 - stance));
    const travel = swing * swing * (3 - 2 * swing);
    const anchor = front ? (near ? 321 : 416) : (near ? 112 : 194);
    const stride = speed * 2 * Math.PI / (scale * cadence);
    const toe = (front ? 9 : -32) + stride * (stance / 2 - phase + travel);
    const ankle = 169 - bob / scale - 52 * sin(Math.PI * swing) ** 2;
    c.translate(anchor, 411);
    const leg = new Path2D(`M-52-9Q-56 38 ${toe - 47} ${ankle - 67}
      Q${toe - 46} ${ankle - 32} ${toe - 52} ${ankle + 31}
      Q${toe - 16} ${ankle + 47} ${toe + 62} ${ankle + 35}
      Q${toe + 72} ${ankle + 24} ${toe + 46} ${ankle - 2}
      C${toe + 23} ${ankle - 50} 45 70 56-15Q5-66-52-9Z`);
    fill(c, leg, near ? coat : night);
    c.clip(leg);
    bloom(c, -18, 63, 88, 143, C.proton, near ? .26 : .09, 14);
    bloom(c, 51, 172, 62, 133, night, .42, 24);
    grain(c, leg, .26);
    for (let i = -61; i < 57; i += 6) line(c, `M${i} 48q2 32 ${toe * .58} ${95 + i * .42}`, wash(night, .28), 2);
    for (let i = 0; i < 4; i++) line(c, `M${toe - 17} ${ankle - 41 + 6 * i}q31 5 66 -5`, wash(night, .39), 3);
    c.restore();
  }
  const trunk = lead
    ? `Q439 2 503 19Q550 25 559 137Q577 159 582 198Q603 259 635 307Q668 353 691 285
      C704 225 704 133 783 ${116 + 17 * sway}q24-8 38-22q24-2-10 26q20 17-18 12
      C721 174 795 278 747 357Q713 393 644 387Q583 381 546 298L510 324L473 327`
    : "Q454 21 500 74Q524 94 537 139C585 178 657 212 638 322Q617 461 531 473C463 479 467 384 503 373Q515 372 531 408L515 405Q514 436 547 413Q557 389 557 353L524 358L480 321";
  const fur = new Path2D(calf
    ? `M35 429Q-29 79 184 56Q438 12 480 101C603 68 669 274 607 459Q${610 + 28 * sway} 610 ${560 + 39 * sway} 593l-15-18Q${568 + 10 * sway} 505 552 437L449 381L344 416Q222 489 35 429Z`
    : `M59 422Q49 298 129 247C228 176 278 151 322 117Q353 97 379 94Q392 88 400 57${trunk}Q477 425 459 448L380 472Q215 518 59 422Z`);
  fill(c, fur, coat);
  c.save();
  c.clip(fur);
  bloom(c, 232, 119, 304, 356, C.proton, .39, 61);
  bloom(c, 530, 89, 88, 197, C.proton, .32, 17);
  fill(c, "M79 283Q251 100 369 108Q241 259 274 426Q169 329 133 375Q171 292 79 283Z", wash(C.energy, .13));
  bloom(c, 506, 378, 307, 144, night, .64, 24);
  grain(c, fur, .34);
  if (!calf) {
    line(c, lead ? "M412 63Q454 1 510 39" : "M409 63Q454 31 501 85", wash(straw, .68), 5);
    line(c, "M156 230Q261 158 318 123", wash(straw, .54), 5);
    for (let i = 0; i < 16; i++) {
      const u = i * .035, x = 705 + 28 * sin(u * 5), y = 180 + i * 8;
      if (lead) line(c, `M${x - 45} ${y}q25 13 96 5`, wash(soil, .38), 2.8);
      else line(c, `M571 ${y + 22}q42 22 83-5`, wash(soil, .44), 2.8);
    }
  }
  const rng = brushRandom(27);
  for (let i = 0; i < 835; i++) {
    const u = 5 + 560 * rng(), v = 12 + 442 * rng(), length = 16 + 103 * rng();
    fill(c, `M${u} ${v}q-8 25 ${(u - 408) / 14} ${length}L${u + 4} ${v + 4}`, wash(i % 5 ? night : C.proton, .3 * rng()));
  }
  c.restore();
  for (let i = 0; i < 268; i++) {
    const u = 67 + 387 * rng(), v = 424 + 34 * sin((u - 80) / 127) - (calf ? 34 : 0);
    fill(c, `M${u} ${v - 45}l-12 ${43 + rng() * 75}l17-69`, wash(i % 4 ? coat : night, .67));
  }
  fill(c, "M333 199Q298 126 368 109Q431 102 426 219Q412 275 343 238Z", wash(night, .76));
  fill(c, "M370 119Q407 112 410 183Q397 226 353 201Q326 139 370 119Z", wash(C.proton, .21));
  line(c, "M362 125Q404 126 401 192M347 157Q350 202 374 213", wash(soil, .53), 6);
  line(c, "M323 171Q358 77 407 131", wash(C.proton, .57), 9);
  if (!calf) fill(c, "M457 157Q487 115 541 162Q511 151 473 192Z", wash(C.ink, .38));
  dot(c, 498, calf ? 232 : 173, 11, C.ink);
  dot(c, 502, calf ? 230 : 171, 3.5, straw);
  if (!calf) {
    const tusks = lead
      ? "M517 317C597 438 931 436 914 153C984 443 649 461 523 368Q504 348 503 323ZM500 309Q533 298 548 300C593 426 797 411 868 235C834 413 563 495 500 309Z"
      : "M543 311Q745 473 789 168Q796 159 800 181Q838 413 595 369ZM536 323C629 407 854 357 861 82Q875 68 881 110C908 341 682 458 542 349Z";
    for (const [i, tusk] of tusks.slice(1).split("M").entries()) {
      line(c, "M" + tusk, night, 7);
      fill(c, "M" + tusk, mix(straw, C.paper, i ? .78 : .38));
    }
  }
  c.restore();
}

function herd(c: Pen, t: number) {
  c.drawImage(hills(false), 0, 0, 960, 430);
  mammoth(c, t, 969, 321, .337, "rear");
  mammoth(c, t, 534, 348, .42, "lead");
  mammoth(c, t, 697, 360, .207, "calf");
  c.drawImage(cached("drift", () => plate(960, 240, p => {
    const bank = new Path2D("M0 78Q313 17 564 47Q698 70 763 27Q877-4 960 15V241H0Z");
    fill(p, bank, C.water);
    p.save();
    p.clip(bank);
    const rng = brushRandom(319);
    for (let i = 0; i < 154; i++) bloom(p, rng() * 960, rng() * 255, 28 + 143 * rng(), 2 + 24 * rng(), i % 2 ? blue : C.card, .16, 503 + i);
    fill(p, "M0 196Q220 118 517 135L341 167L588 172L326 186Q238 176 0 229Z", wash(C.card, .6));
    p.restore();
    for (const x of [1, 45, 720, 931]) {
      for (let i = 0; i < 13; i++) stem(p, x + rng() * 67, 244 + 13 * rng(), 62 + 132 * rng(), rng() * 1.21 - .4);
    }
    grain(p, bank, .51);
  })), 0, 300, 960, 240);
  flurries(c, t, 540);
}

// Split blades of dry grass, with a few loose seeds at their feet.
function stem(c: Pen, x: number, y: number, h: number, angle: number) {
  c.save();
  c.translate(x, y); c.scale(h / 80, h / 80); c.rotate(angle);
  const ink = mix(soil, C.energy, .33);
  fill(c, "M-2 0Q7-43-10-80Q11-53 1 0M0 0Q-4-33-28-54Q-8-44 2-7M1-5Q10-56 26-64Q12-47 2 0", straw);
  line(c, "M0 0Q6-46-10-80M0-4Q-6-37-28-54M3-15Q15-56 26-64", ink, .85);
  fill(c, oval(-12, -7, 4, 1.55, -.32), straw);
  fill(c, oval(14, -4, 3.3, 1.35, .31), ink);
  c.restore();
}

function iceLens(c: Pen, x: number, y: number, w: number, h: number) {
  c.save();
  c.translate(x, y);
  c.transform(w / 100, .21 * sin(x), .19 * sin(y), h / 265, 0, 0);
  const wedge = new Path2D("M-57 3L-31-6L61 0L40 27L35 69L17 95L8 191L-3 265L-26 154L-20 133L-40 45Z");
  fill(c, wedge, mix(C.reporterA, C.water, .66));
  c.clip(wedge);
  fill(c, "M-59 0L-19 132L-1 117L-8 55L41-5L2 64L11 159L-4 275Z", wash(blue, .64));
  fill(c, "M-21-2L-4 98L3 66L-14 179L-3 81L-31 0M51-7L24 70L18 53L5 68Z", C.water);
  bloom(c, -9, 212, 52, 136, night, .49, 536);
  line(c, "M-48 3L-15 109L-3 83L3 194M46-3L21 52L16 39L6 62", wash(C.card, .9), 1.4);
  grain(c, wedge, .48);
  c.restore();
}

export function face(wedges = true) {
  return plate(720, 840, c => {
    c.scale(.75, .75);
    const rng = brushRandom(422);
    const bank = new Path2D("M0 48Q103 11 218 31Q446 68 627 32Q748 14 960 33V1120H0Z");
    line(c, bank, wash(C.card, .81), 15);
    fill(c, bank, soil);
    c.clip(bank);
    for (let i = 0; i < 28; i++) {
      const y = 61 + i * 38 + rng() * 43, h = rng() * 32;
      const bed = `M-10 ${y}q102 -35 335 -9t663 -29v${h}q-505 87-871 34L-10 ${y + h + 17}Z`;
      fill(c, bed, wash([C.dead, night, C.machine, C.ink][i % 4], rng() * .5 + .18));
      line(c, bed, wash(straw, .4), 1.2);
    }
    for (let i = 0; i < 140; i++) bloom(c, rng() * 960, rng() * 1121, 26 + 202 * rng(), 9 + 86 * rng(), i % 3 ? night : soil, rng() * .51, 117 + i);
    for (let i = 0; i < 1812; i++) {
      const x = rng() * 960, y = rng() * 1120;
      fill(c, oval(x, y, rng() ** 4 * 16 + 1, rng() * 3 + .4, -.2), wash(i % 3 ? C.ink : C.dead, rng() * .67));
    }
    for (const x of [17, 82, 281, 481, 539, 881]) {
      for (let i = 0; i < 9; i++) {
        const v = rng() * 130, u = rng() * 136 - 68;
        line(c, `M${x} 16q${-u * .33} ${v * .65} ${u} ${v}t${u * .8} ${v * .51}`, wash(straw, .46), .6 + 3 * rng());
      }
    }
    if (wedges) for (const a of [[161,67,99,284],[679,49,136,430],[302,246,102,470],[875,349,162,352],[22,415,180,361],[717,651,187,504],[113,837,149,331]]) {
      iceLens(c, a[0], a[1], a[2], a[3]);
    }
    grain(c, bank, .52);
  });
}

// Ice cut by a stratum's edge reads as a stray tile, so later soil has none.
const laterSoil = () => face(false);

function burrow(empty = false) {
  return plate(600, 236, c => {
    c.scale(2, 2);
    const cave = new Path2D("M11 45Q18 34 38 44Q52 58 79 48C99 33 103 16 144 12Q179 6 202 11C243 12 275 44 265 77Q259 88 251 91Q238 109 184 108Q126 111 101 89Q82 69 52 76Q24 74 11 60Q2 53 11 45Z");
    line(c, cave, wash(soil, .7), 9);
    fill(c, cave, night);
    c.clip(cave);
    bloom(c, 174, 43, 106, 76, C.ink, .92, 7);
    bloom(c, 167, 89, 113, 42, soil, .93, 21);
    const rng = brushRandom(38);
    for (let i = 0; i < 71; i++) {
      const x = rng() * 296, y = 86 + rng() * 32;
      fill(c, oval(x, y, 3 + rng() * 8, 2 + rng() * 4), wash(soil, .71));
    }
    if (empty) {
      grain(c, cave, .37);
      return;
    }
    for (let i = 0; i < 85; i++) {
      const x = 63 + rng() * 188, y = 94 + 15 * rng();
      const a = x < 155 ? -1 : 1;
      const d = a * (23 + 81 * rng());
      const path = `M${x} ${y}q${d * .59} -4 ${d} ${-53 * rng()}`;
      line(c, path, [soil, straw, C.energy, silt][i % 4], .5 + 2 * rng());
    }
    for (let i = 0; i < 10; i++) stem(c, 130 + 95 * rng(), 100 + rng() * 5, 61 + 21 * rng(), (i % 2 ? 1 : -1) * (1 + rng() * .49));
    for (let i = 0; i < 65; i++) {
      const x = 125 + 118 * rng(), y = 86 + 21 * rng();
      fill(c, oval(x, y, 1 + 2 * rng(), .7, -rng()), wash(i % 3 ? straw : night, .43));
    }
    grain(c, cave, .37);
  });
}

export const years = () => tr("46,000 年", "46,000 years");

function section(c: Pen, t: number, layers: number, nest: number, surface: number, empty = false) {
  c.drawImage(hills(false, true), 0, 0, 960, surface * 1.37);
  dot(c, 703, surface * .33, 24 + .046 * surface, C.card);
  flurries(c, t, surface);
  // The nest and old grass line travel together. The face of the
  // deposit is uncovered from bottom to top, one stratum at a time.
  c.save();
  c.translate(0, nest);
  c.drawImage(cached("bank", face), 0, -109, 960, 1120);
  faded(c, ease(layers, 0, .72), () => {
    c.clip(new Path2D("M0-101H960V-61Q722-78 563-58T0-55Z"));
    c.drawImage(cached("later-soil", laterSoil), 0, -610, 960, 1120);
  });
  for (let i = 0; i < layers; i++) {
    const top = -79 - i * 33, height = 33 * Math.min(layers - i, 1);
    c.save();
    c.beginPath(); c.rect(0, top - height - 12, 960, height + 28); c.clip();
    const band = new Path2D(`M0 ${top}q167 -18 329 0t339 -3t311 4v${-height}q-134 -25 -311 -4q-177 21-339 3q-162-18-329 0Z`);
    fill(c, band, mix(soil, blue, .18 + (i % 3) * .12));
    c.clip(band);
    c.globalAlpha *= .76;
    c.drawImage(cached("later-soil", laterSoil), 0, -1010 + i * 71, 960, 1120);
    c.restore();
    line(c, `M0 ${top - height}q167 -18 329 0t339 -3t311 4`, wash(C.water, .83), 3);
  }
  // The first deposit presses the blades flat along the old surface.
  // Keep each blade whole as it disappears into the soil.
  faded(c, 1 - ease(layers, .14, 1.33), () => {
    const rake = brushRandom(912), press = ease(layers, 0, 1.24);
    c.transform(1, 0, -.53 * press, 1 - .87 * press, 0, -74);
    for (let j = 0; j < 36; j++) stem(c, rake() * 960, 0, 13 + rake() * 42, rake() * 1.28 - .67);
  });
  const cave = empty ? cached("empty-burrow", () => burrow(true)) : cached("nest", burrow);
  c.drawImage(cave, 304, -59, 300, 118);
  c.restore();
}

function depth(c: Pen, top: number, bottom: number, alpha = 1) {
  line(c, `M128 ${top}H108V${bottom}h160`, night, 6);
  line(c, `M128 ${top}H108V${bottom}h160`, C.paper, 3);
  for (let i = 1; i < 8; i++) line(c, `M108 ${lerp(top,bottom,i/8)}h14`, C.paper, 2);
  say(c, tr("40 米", "40 m"), 145, 272, { size: 45, weight: 700, align: "left", alpha });
}

export function descent(c: Pen, t: number, m: Moments) {
  const p = (zh: string, en: string) => m("permafrost", zh, en);
  const down = p("往下", "forty meters"), hole = p("有一个旧洞", "there's an old burrow");
  const grass = p("洞里留下的草", "The grass"), age = p("有四万六千年", "forty-six thousand years");
  const past = p("那时候", "Back then");
  const covered = hole + .66;
  const travel = Math.min(7, Math.max(0, 7 * (t - down) / (covered - down)));
  const layers = Math.floor(travel) + ease(travel % 1, 0, .88);
  const close = ease(t, hole + 1.98, Math.max(1.67, grass - hole - 1));
  const nest = 348 + 64 * layers / 7;
  const surface = nest - 79 - 33 * layers;
  if (t < past + .92) {
    camera(c, 480, lerp(270, nest, close), 1 + 2.47 * close + .19 * ease(t, grass, 3.3), () => {
      section(c, t, layers, nest, surface);
    });
    faded(c, during(t, down, hole + 2.08, .33), () => {
      const bottom = lerp(nest, 270, close);
      const top = bottom - (nest - surface) * (1 + 2.47 * close);
      depth(c, top, bottom, ease(t, covered - .29, .36));
    });
    say(c, years(), 480, 185, { size: 48, color: C.paper, weight: 650, halo: false, alpha: ease(t, age, .39) });
  }
  scene(c, ease(t, past, .91), q => herd(q, t - past));
}

// Return to the original cross-section. The plug starts in the grass
// and leaves an empty shaft between the nest and the cutting sleeve.
export function core(c: Pen, t: number, lift: number) {
  const nest = 412, surface = 102;
  section(c, t, 7, nest, surface, true);
  depth(c, surface, nest);
  c.save();
  c.translate(481, 0);
  const shaft = new Path2D("M-77 110H77V375L63 389H-63L-77 375Z");
  fill(c, shaft, wash(night, .77));
  line(c, "M-77 110V375M77 110V375", wash(C.water, .74), 3);
  fill(c, oval(0, 110, 77, 12), night);
  line(c, oval(0, 110, 77, 12), C.water, 2.5);

  // Only the moving plug carries the grass.
  c.translate(0, nest - 121 - 237 * lift);
  const plug = new Path2D("M-59 0H59V165Q0 183-59 165Z");
  c.save(); c.clip(plug);
  c.drawImage(cached("later-soil", laterSoil), -450, -364, 812, 877);
  faded(c, .86, () => c.drawImage(cached("nest", burrow), -177, 62, 300, 118));
  iceLens(c, 25, 39, 31, 78);
  line(c, "M-50 0V169", wash(C.water, .42), 9);
  c.restore();
  line(c, plug, night, 2.5);
  line(c, "M-59 13V165Q0 183 59 165V13", C.water, 2.4);
  fill(c, "M-67-325H67V29Q0 52-67 29Z", blue);
  line(c, "M-52-325V28M-38-325V34", wash(C.card, .6), 6);
  for (const y of [-251, -197, -143, -89, -35, 18]) {
    line(c, `M-69 ${y}q69 19 138 0`, night, 13);
    line(c, `M-69 ${y - 2}q69 19 138 0`, C.machine, 7);
  }
  c.restore();
}

export function sample(c: Pen, t: number, k: number) {
  c.drawImage(ground(), 0, 0, 960, 540);
  camera(c, 480, 257, 1 + .66 * k, () => {
    petriDish(c, 480, 286, 813, { tilt: .84, t, colour: C.water });
    c.drawImage(cached("clod", () => plate(610, 286, p => {
      const rng = brushRandom(973);
      const lump = new Path2D("M84 181L91 115L158 51L197 54L247 29L342 44L380 30L467 56L519 119L525 196L464 225L343 243L198 240L125 217Z");
      fill(p, lump, soil);
      p.save();
      p.clip(lump);
      fill(p, "M84 181L162 123L368 134L507 89L545 260H77Z", silt);
      for (let i = 0; i < 178; i++) bloom(p, rng() * 529, rng() * 256, 8 + rng() * 64, 5 + rng() * 26, [C.ink, blue, straw, C.paper][i % 4], rng() * .56, 313 + i);
      iceLens(p, 199, 42, 77, 116);
      iceLens(p, 339, 124, 44, 156);
      fill(p, "M361 32L420 44L329 137L215 149L227 107L283 119Z", wash(C.water, .82));
      fill(p, "M122 157L166 143L216 196L257 198L277 246L201 217Z", wash(blue, .64));
      for (let i = 0; i < 1456; i++) dot(p, 90 + rng() * 440, 236 * rng(), .4 + rng() ** 3 * 4, wash(i % 2 ? C.paper : C.ink, .35));
      for (let i = 0; i < 9; i++) stem(p, 198 + 106 * rng(), 172 + 34 * rng(), 72 + 53 * rng(), -1 + rng() * .72);
      grain(p, lump, .62);
      p.restore();
      line(p, lump, night, 1.5);
      for (let i = 0; i < 30; i++) fill(p, oval(rng() * 590, 201 + rng() * 71, 2 + rng() * 9, 1 + 4 * rng()), soil);
    })), 175, 83, 610, 286);
  });
}

export function seasons(c: Pen, t: number) {
  const summer = .5 - .5 * cos(t * 3.66);
  c.save();
  c.scale(1, .416);
  c.drawImage(hills(false, true), 0, 0, 960, 430);
  faded(c, summer, () => c.drawImage(hills(true, true), 0, 0, 960, 430));
  c.restore();
  dot(c, 479, 58 - 26 * summer, 24, C.card);
  faded(c, 1 - summer, () => flurries(c, t, 144));
  mammoth(c, t, 791, 135, .17, "lead");
  mammoth(c, t, 857, 132, .11, "calf");
  fill(c, "M0 127Q314 149 476 133T960 129V170H0Z", night);
}
