// A count of the finds, as in the lecture's woods, not a reconstruction
// of their positions in the two graves.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const peat = mix(C.ink, C.proton, .31), clay = mix(C.energy, C.proton, .63);
const moss = mix(C.ok, C.energy, .39), pine = mix(C.ink, C.ok, .4);
const wheat = mix(C.energy, C.paper, .54), ash = mix(C.membrane, C.paper, .59);
const all = new Path2D("M0 0H960V540H0Z");

function birch(c: Pen, x: number, y: number, w: number, lean: number, seed: number) {
  const rnd = brushRandom(seed * 4271);
  c.save();
  c.translate(x, y);
  c.transform(w, 0, lean, w, 0, 0);
  const trunk = new Path2D("M-11 0Q-6 -3 -6 -15L-5 -113L-8 -230H2L5 -110L6 -13Q6 -6 13 0L6 -1L4 1L-2 -2L-7 1L-6 -2Z");
  fill(c, trunk, C.paper);
  c.save();
  c.clip(trunk);
  fill(c, "M1 -230H16V3H0Q6 -58 1 -120Z", wash(C.machine, .35));
  for (let i = 0; i < 107; i++) {
    const v = -i * 1.77 - rnd() * 2, u = rnd() * 10 - 5;
    const h = rnd() ** 3 * 1.02 + .08;
    const s = u > 0 ? 1 : -1;
    fill(c, `M${u} ${v}l${s * 2} ${-.15 - h}l${s * 5} .57v${2 * h}l${-3 * s} .16Z`, wash(C.ink, .48 + rnd() * .4));
    line(c, `M${u - 2 * s} ${v + .45}l${s * 4} -.16`, wash(C.inkSoft, .75), .085);
    if (i < 15) {
      const cut = `M${u} ${v}l-.49 4l.43 .9l${u * .61} 7l${-u * .56} -4Z`;
      fill(c, cut, wash(C.ink, .71));
    }
  }
  c.restore();
  line(c, trunk, wash(C.ink, .67), .43);
  for (let i = 0; i < 4; i++) {
    const s = i % 2 ? -1 : 1, h = 56 + i * 31 + rnd() * 20;
    c.save(); c.translate(s * 4, -h); c.scale(s, 1);
    fill(c, "M-4 3Q9 -10 23 -18L34 -36L24 -17L10 -5Q4 -3 1 3Z", C.inkSoft);
    line(c, "M15 -11L28 -14L40 -23M27 -25L27 -36M23 -18L44 -39", C.inkSoft, .56);
    c.restore();
  }
  c.restore();
}

function leaf(c: Pen, x: number, y: number, r: number, a: number, ink: string) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(r, r);
  fill(c, "M-.8 0Q-.74 -.68 -.36 -.6L-.18 -.49L-.19 -.59L.26 -.35L.23 -.45L1.27 0L.45 .24L.54 .29L-.12 .51L-.08 .58Q-.8 .59 -.8 0Z", ink);
  line(c, "M-1.37 .11Q-.55 -.04 .93 0M-.44 .02L-.17 -.39M-.2 0L.27 .32", wash(peat, .69), .07);
  c.restore();
}

function litter(c: Pen) {
  const rnd = brushRandom(238);
  // A clearing in the green, with streaks of sunlight through the branches.
  c.drawImage(ground("earth"), 0, 0, W, H);
  for (let j = 0; j < 195; j++) {
    const x = rnd() * W, y = rnd() * H;
    const edge = Math.min(y - 86, H - y, x, W - x);
    const ink = edge < 23 ? pine : edge < 86 ? moss : peat;
    bloom(c, x, y, 50 + 93 * rnd(), 14 + 51 * rnd(), ink, .1 + rnd() * .22, j + 4);
  }
  for (let i = 0; i < 1650; i++) {
    const x = W * rnd(), y = H * rnd(), deep = y > 435 || x < 133 || x > 860;
    const ink = [clay, wheat, moss, C.energy, peat, pine][i % 6];
    faded(c, deep ? .73 : .38, () => leaf(c, x, y, 1 + (deep ? 8 : 4) * rnd(), rnd() * 5, ink));
  }
  for (let i = 0; i < 132; i++) {
    const x = W * rnd(), y = i % 4 ? 109 + rnd() * 50 : 464 + rnd() * 99;
    for (let j = -4; j <= 4; j++) {
      line(c, `M${x} ${y}q${j * .9} -10 ${j * 4} ${-4 - rnd() * 24}`, wash(i % 2 ? pine : moss, .63), .6 + rnd());
    }
  }

  c.save();
  c.clip(new Path2D("M0 0H960V100Q859 119 728 112T477 134Q259 102 65 150L0 165Z"));
  for (let i = 0; i < 35; i++) bloom(c, W * rnd(), 34, 115, 102, i % 2 ? pine : C.machine, .24, i + 4);
  for (let i = 0; i < 56; i++) {
    const x = W * rnd(), y = 54 + i * 1.64;
    faded(c, .19 + i * .011, () => birch(c, x, y, .29 + i * .011, rnd() * .19 - .09, 67 + i));
    bloom(c, x, y + 6, 21 + 30 * rnd(), 9 + rnd() * 16, i % 3 ? pine : moss, .57, i + 87);
  }
  c.restore();

  for (const [x, y, w] of [[199, 130, 1.25], [542, 125, 1.4], [842, 149, 2], [50, 484, 4.7], [943, 371, 3.86]]) {
    const shadow = new Path2D(`M${x - 7 * w} ${y}l-458 233l${28 * w} 0L${x + 9 * w} ${y}Z`);
    fill(c, shadow, wash(pine, .13));
    birch(c, x, y, w, (x % 5 - 2) * .15, x);
    for (let i = 0; i < 19; i++) {
      bloom(c, x + (rnd() - .5) * 32 * w, y + (rnd() - .3) * 5 * w, w * 4, w * 2, i % 4 ? pine : moss, .35, i + x);
    }
  }
  for (const [x, y] of [[19, 81], [865, 28], [432, -30], [34, 542], [860, 534]]) {
    for (let i = 0; i < 45; i++) {
      const u = x + (rnd() - .5) * 271, v = y + (rnd() - .5) * 106;
      const ink = [pine, moss, C.energy, pine, moss][i % 5];
      bloom(c, u, v, 12 + rnd() * 34, 11 + 26 * rnd(), ink, .38, i + x);
      for (let j = 0; j < 6; j++) leaf(c, u + rnd() * 38, v + rnd() * 31, 2 + 6 * rnd(), rnd() * 4, ink);
    }
  }
  grain(c, all, .63);
}

// A cut bank casting a narrow shadow into the loose soil.
function pit(c: Pen, x: number, y: number, w: number, h: number) {
  const rnd = brushRandom(x), rim = new Path2D();
  c.save();
  c.translate(x, y);
  const corner = [[.06 * w, 0], [.91 * w, -h * .04], [w, h * .93], [0, h]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = corner[i], [u, v] = corner[(i + 1) % 4];
    for (let j = 0; j < 44; j++) {
      const sx = lerp(a, u, j / 44) + rnd() * 5, sy = lerp(b, v, j / 44) + rnd() * 5;
      rim.lineTo(sx, sy);
      bloom(c, sx - 6, sy, 5 + rnd() * 18, rnd() * 11, i % 2 ? peat : clay, .27, 3 + i * 71 + j);
    }
  }
  rim.closePath();
  fill(c, rim, peat);
  c.save(); c.clip(rim);
  for (let i = 0; i < 95; i++) {
    bloom(c, rnd() * w, rnd() * h, w * .16, h * .22, [C.ink, C.dead, clay][i % 3], rnd() * .27, i + x);
  }
  const lip = new Path2D();
  lip.addPath(rim, new DOMMatrix().translate(.034 * w, .17 * h).scale(.95, .99));
  line(c, lip, wash(C.ink, .4), 11);
  fill(c, lip, wash(C.ink, .52));
  for (let i = 0; i < 1600; i++) {
    const u = rnd() * w, v = rnd() * h;
    const ink = i % 4 ? C.ink : wheat;
    if (v < .17 * h) line(c, `M${u} ${v}l1 ${rnd() * 14}`, wash(ink, .19), .91);
    else dot(c, u, v, .36 + rnd() ** 6 * .008 * w, wash(ink, .32));
  }
  grain(c, rim, .9); c.restore();
  line(c, rim, wash(peat, .69), 1.9);
  // String around the excavation.
  for (let i = 0; i < 4; i++) {
    const [a, b] = corner[i], [u, v] = corner[(i + 1) % 4];
    line(c, `M${a} ${b}v-21`, peat, 6);
    dot(c, a, b - 21, 3.25, wheat);
    line(c, `M${a} ${b - 17}q${(u - a) / 2} ${(v - b) / 2 + 6} ${u - a} ${v - b}`, wash(C.paper, .83), 1.1);
  }
  c.restore();
}

function clearing() {
  return cached("clearing", () => plate(W, H, c => {
    litter(c);
    pit(c, 93, 174, 492, 276);
  }));
}

const clearingLight = () => cached("clearing-light", () => plate(355, 427, c => {
  const cream = mix(C.paper, wheat, .13);
  for (let i = 0; i < 4; i++) {
    bloom(c, 178, 163, 142, 112, cream, .62, i + 46);
    bloom(c, 178, 253, 146, 130, cream, .48, i + 86);
  }
  c.globalCompositeOperation = "source-atop";
  grain(c, all, .24);
}));

function flag(c: Pen, t: number, x: number, y: number, n: number, tint: number, found = 1) {
  const top = Math.sin(t * 1.18 + n * 4) * 1.45;
  const shape = new Path2D(`M0 -84C18 -92 37 ${-75 + top} 61 ${-85 + top}L55 ${-62 + top}L61 ${-41 + top}C39 -31 21 -49 0 -40Z`);
  c.save();
  c.translate(x - 25, y);
  const ink = n >= 6 && n <= 9 ? ash : mix(C.energy, C.paper, .24);
  line(c, "M0 0V-89", mix(peat, C.ink, .65), 4);
  line(c, "M-1 0V-89", wheat, 1.5);
  dot(c, 0, -89, 2.5, C.paper);
  if (found < 1) {
    c.save(); c.setLineDash([6, 4]);
    line(c, shape, peat, 2.1); c.restore();
  }
  faded(c, found, () => {
    fill(c, shape, mix(C.paper, ink, tint));
    fill(c, "M0 -84L7 -86V-42L0 -40Z M42 -80L51 -81L48 -39L41 -38Z", wash(peat, .13));
    c.save(); c.clip(shape);
    c.drawImage(cached("linen", () => plate(67, 65, q => {
      bloom(q, 5, 41, 37, 16, peat, .095, 62);
      bloom(q, 51, 12, 30, 29, C.paper, .24, 43);
      grain(q, all, .51);
    })), 0, -93, 67, 65);
    c.restore();
    line(c, shape, C.ink, 1.35);
    say(c, String(n), 28, -61, { size: 28, weight: 710, halo: false });
  });
  c.restore();
}

export function wood(c: Pen, t: number, m: Moments) {
  const g = (zh: string, en: string) => m("grave", zh, en);
  const family = g("一家七口", "A family of seven"), nine = g("九具", "nine skeletons");
  const other = g("多出来的", "The others"), doctor = g("医生", "doctor"), servants = g("三个仆人", "three servants");
  const expected = g("十一具", "eleven"), missing = g("还少两个孩子", "two of the children");
  const years = g("又过了十六年", "It took another"), find = g("找到他们", "find them");
  const elapsed = clamp((t - years - .36) / (find - years - .36));
  const turn = ease(elapsed, 0, 1), found = ease(t, find, .52);
  const tally = 1 - ease(t, years, .42);
  const reserve = ease(t, family - .39, .67);
  c.drawImage(clearing(), 0, 0, W, H);
  faded(c, reserve, () => c.drawImage(clearingLight(), 565, 11, 355, 427));
  faded(c, found, () => c.drawImage(cached("nearby", () => plate(316, 225, q => {
    pit(q, 30, 47, 245, 138);
  })), 595, 268, 316, 225));
  const light = 1 - .17 * ease(t, years, 1.3);
  faded(c, light, () => {
    for (let i = 0; i < 5; i++) flag(c, t, 166 + 81 * i, 282 - i * 3, i + 1, ease(t, other + .1 * i));
    for (let i = 0; i < 4; i++) flag(c, t, 198 + 93 * i, 388 - i * 3, i + 6, ease(t, i ? servants : doctor));
    say(c, tr("挖出 9 具", "9 found"), 340, 405, { size: 29, color: C.paper, weight: 670, halo: false, alpha: ease(t, nine) });
  });
  faded(c, 1 - reserve, () => {
    say(c, "1991", 730, 263, { size: 54, weight: 640 });
  });
  faded(c, tally, () => {
    const count = (y: number, name: string, num: string, at: number, colour: string) => {
      const k = ease(t, at, .47);
      faded(c, k, () => {
        say(c, name, 637, y, { size: 24, align: "left", weight: 540, halo: false });
        say(c, num, 838, y, { size: 36, weight: 730, color: colour, halo: false });
      });
    };
    count(149, tr("一家人", "Family"), "7", family, mix(C.energy, C.ink, .51));
    count(202, tr("医生", "Doctor"), "1", doctor, C.membrane);
    count(250, tr("仆人", "Servants"), "3", servants, C.membrane);
    drawn(c, "M634 279Q737 277 857 279", 228, ease(t, expected, .46), C.inkSoft, 1.6);
    count(308, tr("应有", "Expected"), "11", expected, C.ink);
  });
  faded(c, ease(t, missing, .42), () => {
    flag(c, t, 698, 427, 10, 1, found);
    flag(c, t, 792, 422, 11, 1, found);
  });
  faded(c, ease(t, years + .36), () => {
    say(c, String(1991 + Math.round(elapsed * 16)), 743, 201, { size: 57, weight: 690, halo: false });
    say(c, tr("16 年后", "16 years later"), 743, 259, { size: 27, weight: 630, color: peat, halo: false, alpha: ease(t, find, .42) });
  });
  const rnd = brushRandom(187);
  for (let i = 0; i < 28; i++) {
    const u = (rnd() + .048 * (t - m("grave")) + turn * .62) % 1;
    const x = (i % 3 ? 29 + rnd() * 548 : 886 + rnd() * 80) + 29 * Math.sin(6 * u + i);
    const y = u * 580 - 17;
    faded(c, (.4 + .43 * Math.sin(turn * Math.PI)) * (x > 93 && x < 855 && y > 125 ? .25 : 1),
      () => leaf(c, x, y, 4 + rnd() * 6, t * .51 + i + turn * 4, i % 2 ? C.energy : wheat));
  }
}
