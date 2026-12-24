// A submerged prop root and the decaying leaf caught against it.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, W, H, cached, camera, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const { sin, cos, PI } = Math;
const sea = mix(C.ok, C.membrane, .54), umber = mix(C.proton, C.ink, .63);
const brine = mix(sea, C.ink, .56);

function wood(c: Pen, d: string, seed: number, ridge: string) {
  const bark = new Path2D(d), cuts = new Path2D(), rand = brushRandom(seed);
  fill(c, bark, umber);
  c.save();
  c.clip(bark);
  for (let i = 0; i < 42; i++) {
    const x = rand() * W, y = rand() * H;
    bloom(c, x, y, 30 + rand() * 93, 25 + rand() * 42, [C.ink, brine, C.energy, C.ok][i % 4], i % 4 < 2 ? .5 : .18, i + seed);
  }
  for (let i = 0; i < 1200; i++) {
    const x = W * rand(), y = H * rand(), k = rand();
    const s = 1 + 5 * k ** 3, a = -.95 + rand() * .4;
    fill(c, oval(x, y, s, s * .37, a), wash(i % 4 ? C.ink : C.paper, .22));
    cuts.moveTo(x, y);
    cuts.quadraticCurveTo(x - 2 - 5 * k, y + 5, x - 25 * k, y + 45 * k);
  }
  line(c, cuts, wash(C.ink, .32), .8);
  // The brush follows the long flutes in the roots.
  line(c, ridge, wash(C.energy, .12), 38);
  for (let i = 0; i < 22; i++) {
    c.save();
    c.translate(4 * i - 15, 10 * rand());
    c.setLineDash([17 + 91 * rand(), 26 + 130 * rand()]);
    c.lineDashOffset = rand() * 155;
    line(c, ridge, i < 8 ? wash(C.paper, .18) : wash(C.ink, .48), .7 + 1.3 * rand());
    c.restore();
  }
  for (let i = 0; i < 1400; i++) {
    const x = W * rand(), y = H * rand(), r = .72 + 3.5 * rand() ** 2;
    const scar = oval(x, y, r * 1.35, r * .71, .15 + .6 * rand());
    fill(c, scar, wash(C.energy, .25));
    line(c, scar, wash(C.ink, .45), .66);
    dot(c, x, y, .48 * r, wash(C.ink, .58));
  }
  grain(c, bark, .68);
  c.restore();
  line(c, bark, brine, 2.5);
}

function leaf(c: Pen) {
  c.save();
  c.translate(61, 505);
  c.rotate(-.46);
  const d = new Path2D("M0 0C83-85 207-90 267-75L292-70Q308-53 327-60C379-42 397-13 453-4Q414 5 390 22L373 25C372 42 315 47 294 62Q270 53 262 68C129 97 38 27 0 0Z");
  fill(c, d, mix(C.energy, umber, .49));
  c.save();
  c.clip(d);
  bloom(c, 239, 52, 213, 64, umber, .94, 29);
  bloom(c, 353, -34, 93, 32, C.ok, .53, 45);
  bloom(c, 115, -50, 87, 49, C.energy, .42, 67);
  const veins = new Path2D(), rand = brushRandom(7981);
  for (let i = 0; i < 15; i++) for (const s of [-1, 1]) {
    const x = 20 + 25 * i + 8 * rand();
    veins.moveTo(x, -4);
    veins.bezierCurveTo(x + 60, -4 + s * 8, x + 78, s * 70, x + 125, s * 67);
  }
  line(c, veins, wash(umber, .65), 2.5);
  c.translate(0, -1);
  line(c, veins, wash(C.paper, .4), .9);
  for (let i = 0; i < 440; i++) {
    const x = rand() * 441, y = rand() * 150 - 75, r = .6 + 5 * rand() ** 6;
    dot(c, x, y, r, wash(i % 3 ? umber : C.ink, .36));
    if (r > 4) line(c, oval(x, y, r * 1.2), wash(C.energy, .47));
  }
  grain(c, d, .68);
  c.restore();
  line(c, d, umber, 2.2);
  line(c, "M-65 4Q125-10 427-5", umber, 6);
  line(c, "M-65 2Q125-11 427-6", mix(C.energy, C.paper, .36), 2.1);
  c.restore();
}

function mangroves(c: Pen) {
  c.drawImage(ground("deep"), 0, 0, W, H);
  const all = new Path2D(), rand = brushRandom(385);
  all.rect(0, 0, W, H);
  bloom(c, 514, 19, 419, 207, C.paper, .76, 25);
  bloom(c, 430, 443, 790, 395, sea, .82, 17);
  bloom(c, 740, 438, 545, 263, brine, .74, 23);
  for (const d of [
    "M262-36Q296 116 165 372L143 398Q261 74 221-40ZM229 63Q399 96 343 369Q373 119 229 98Z",
    "M594-42Q475 11 493 351L510 428Q484 53 657-24ZM517-30Q438 48 397 366Q414 80 482-40Z",
    "M819-23C704 93 661 158 657 392Q605 179 761-23ZM718 34Q587 62 577 251Q564 72 702 10Z",
  ]) fill(c, d, wash(brine, .32));
  for (let i = 0; i < 9; i++) {
    const x = 123 + rand() * 773, w = 6 + 41 * rand();
    fill(c, `M${x} 0h${w}l-236 446h-${2 * w}Z`, wash(C.water, .031));
  }
  grain(c, all, .25);
  wood(c, "M9-43C84 64 213 53 186 231C162 378 79 404 115 576H-23C-58 403 122 235 89 148C61 73-26 102-37 22Z", 17,
    "M-30 21C280 117 36 286 27 535");
  wood(c, "M811 148C513 213 383 257 304 595H365C411 396 526 257 756 250Z", 9,
    "M790 156Q413 240 330 566");
  wood(c, "M983-80C829 86 732 176 670 341C633 442 507 391 321 456Q190 524-40 545L-10 605H1034L1018 451Q696 532 768 350C837 177 891 154 1025 99Z", 71,
    "M951-30Q739 229 705 338C613 520 302 363 110 615");
  fill(c, all, wash(sea, .12));
  for (let i = 0; i < 142; i++) {
    const x = rand() * W, y = rand() ** 2 * 53 - 4;
    fill(c, oval(x, y, 9 + 75 * rand(), .5 + 3 * rand(), .038 * sin(i)), wash(i % 3 ? C.paper : brine, .32));
  }
  leaf(c);
}

export function drift(c: Pen, t: number) {
  const rand = brushRandom(819);
  for (let i = 0; i < 125; i++) {
    const x = (rand() * 1050 + 7 * t) % 1050 - 40, y = rand() * H + 9 * sin(t * .36 + i);
    dot(c, x, y, .54 + 1.9 * rand() ** 3, wash(C.paper, .14 + rand() * .37));
  }
}

// One continuous white filament, first rooted and then lifted out for measurement.
export function thread(c: Pen, path: Path2D, width: number) {
  line(c, path, wash(brine, .74), width + 1.7);
  line(c, path, C.water, width);
  line(c, path, C.card, width * .64);
}

function colony(c: Pen, t: number) {
  c.drawImage(cached("mangroves", () => plate(W, H, mangroves)), 0, 0, W, H);
  const rand = brushRandom(802);
  for (const [u, v, count, len] of [[692, 362, 24, 114], [261, 389, 26, 138], [328, 352, 14, 99], [159, 448, 24, 86]]) {
    for (let i = 0; i < count; i++) {
      const x = u + rand() * 55, y = v - (x - u) * .5 + rand() * 17, p = new Path2D();
      const h = len * (.27 + .84 * rand()), d = h * (1.04 * rand() - .27);
      const sway = sin(t * .83 + x * .013) * 13 + sin(t * 1.32 + i) * 3;
      const bend = h * (rand() * .7 - .49);
      p.moveTo(x, y);
      p.bezierCurveTo(x + bend, y - h * .58, x + .62 * d + sway - bend, y - h * .47, x + d + sway, y - h);
      thread(c, p, .96 + rand() * 1.81);
    }
  }
  drift(c, t);
}

function minted(c: Pen) {
  c.translate(339, 116);
  const edge = new Path2D(), reeds = new Path2D();
  edge.ellipse(0, 45, 328, 109, 0, 0, PI);
  edge.lineTo(-328, 0);
  edge.ellipse(0, 0, 328, 109, 0, PI, 2 * PI);
  edge.closePath();
  fill(c, edge, mix(C.machine, C.ink, .27));
  for (let i = 0; i <= 90; i++) {
    const a = PI * i / 90, x = cos(a) * 328, y = sin(a) * 109;
    reeds.moveTo(x, y); reeds.lineTo(x, y + 45);
  }
  line(c, reeds, C.inkSoft, 4);
  c.save(); c.translate(-3, -2); hatch(c, edge, reeds, C.paper); c.restore();
  const face = oval(0, 0, 328, 109);
  fill(c, face, mix(C.dead, C.water, .57));
  c.save();
  c.clip(face);
  bloom(c, 176, 14, 211, 138, C.machine, .37, 8);
  bloom(c, -166, -37, 196, 113, C.paper, .68, 17);
  c.scale(1, .332);
  for (let i = 0; i < 112; i++) {
    const a = i * PI / 56;
    dot(c, 295 * sin(a), 295 * cos(a), 4.8, C.muted);
  }
  const one = "M-80-69L4-137H38V102L94 110V129H-87V110L-24 102V-78L-72-47Z";
  fill(c, one, C.muted);
  line(c, one, C.paper, 3);
  c.restore();
  grain(c, edge, .33);
  line(c, face, C.inkSoft, 2.5);
  line(c, oval(0, 0, 311, 102), C.muted, 2);
  line(c, edge, C.ink, 2);
}

function measure(c: Pen, t: number, m: Moments) {
  c.save();
  c.translate(855, 383);
  c.rotate(-.32);
  c.drawImage(cached("coin", () => plate(678, 288, minted)), -339, -117, 678, 288);
  c.restore();
  const scale = ease(t, m("giant", "有两厘米长", "two centimeters"), .63);
  drawn(c, "M149 133V109H811V133", 712, scale, C.paper, 1.9);
  say(c, tr("2 厘米", "2 cm"), 480, 69, { size: 38, weight: 680, color: C.paper, halo: false, alpha: scale });
  say(c, tr("一只细菌", "One bacterium"), 480, 222, { size: 23, color: C.card, halo: false, weight: 600 });
  faded(c, ease(t, m("giant", "像一根睫毛", "It looks like an eyelash"), .42), () => {
    const hair = "M153 390C237 343 356 313 504 359C380 312 255 324 152 385Z";
    fill(c, hair, C.ink);
    line(c, hair, C.ink, .95);
    dot(c, 154, 387, 3.7, umber);
    say(c, tr("睫毛", "Eyelash"), 321, 398, { size: 22, color: C.ink, halo: false });
  });
}

export function habitat(c: Pen, t: number, m: Moments, close: number) {
  const start = m("giant", "人们描述了", "scientists described");
  const length = m("giant", "有两厘米长", "two centimeters");
  const lift = ease(t, start, Math.min(2.7, length - start));
  const z = 1 + .34 * ease(t, m("giant"), start - m("giant"));
  const end = 613 + 8 * cos(t), tip = 158 + 6 * sin(.84 * t);
  const x = (u: number) => 480 + z * (u - 480), y = (v: number) => 270 + z * (v - 270);
  if (lift < 1) camera(c, 480, 270, z, () => colony(c, t));
  faded(c, lift, () => {
    c.drawImage(cached("specimen", () => plate(W, H, p => {
      p.drawImage(ground("deep"), 0, 0, W, H);
      bloom(p, 480, 84, 997, 207, brine, .98, 9);
      bloom(p, 372, 87, 634, 189, brine, .76, 87);
      bloom(p, 303, 463, 370, 154, C.paper, .72, 23);
    })), 0, 0, W, H);
    drift(c, t);
  });
  faded(c, ease(lift, .38, .6) * (1 - ease(close, 0, .33)), () => measure(c, t, m));
  if (close > 0) return;
  const p = new Path2D();
  p.moveTo(lerp(x(374), 149, lift), lerp(y(342), 259, lift));
  p.bezierCurveTo(lerp(x(423), 353, lift), lerp(y(202), 140, lift),
    lerp(x(511), 593, lift), lerp(y(239), 139, lift), lerp(x(end), 811, lift), lerp(y(tip), 249, lift));
  thread(c, p, 3.3 * z + 1.9 * lift);
}
