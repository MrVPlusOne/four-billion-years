// A dog's life ends. Follow the little red colony instead.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { earth } from "../replicators/doubling-art";
import { dog, patch, rogue } from "./dog-art";
import { tide } from "./dog-tide";

const { sin, cos, PI } = Math;
const dry = mix(C.energy, C.ink, .53),
  sage = mix(C.ok, C.machine, .52);
const pan = 212, width = 960 + pan;

function steppe() {
  return cached("steppe", () =>
    plate(width, 540, p => {
      p.drawImage(ground(), 0, 0, width, 540);
      const rand = brushRandom(826);
      bloom(p, 336, 6, 640, 125, C.membrane, .093, 58);
      bloom(p, 877, 30, 200, 190, C.energy, .071, 15);
      for (let j = 0; j < 4; j++) {
        const d = new Path2D("M-20 565");
        for (let x = -20; x <= width + 30; x += 5) {
          const h = 230 + j * 51 + 36 * sin(.006 * x + j) - 22 * cos(.013 * x + j * 4);
          const peak = j ? 0 : 32 * sin(.024 * x) + 5 * sin(.094 * x) + 8 * rand();
          d.lineTo(x, (j === 3 ? Math.min(381, h) : h) - peak - 2 * rand());
        }
        d.lineTo(width + 30, 565);
        const pigment = [C.machine, sage, C.ok, C.energy][j];
        fill(p, d, mix(pigment, C.paper, .83));
        p.save();
        p.clip(d);
        for (let i = 0; i < 24; i++)
          bloom(p, rand() * width, 253 + j * 51 + rand() * 85, 51 + rand() * 149, 19 + rand() * 65, i % 2 ? pigment : C.paper, .16, 137 + i * 7);
        grain(p, d, .34);
        p.restore();
      }
      for (let i = 0; i < 1300; i++) {
        const x = (width + 10) * rand(),
          y = 354 + 188 * rand(),
          h = (y - 333) * rand();
        if (x > 180 && x < 795 && y < 464 && rand() > .16) continue;
        const color = i % 3 ? dry : sage;
        line(p, `M${x} ${y}q${h * .017} ${-h * .065} ${h * .074} ${-h * .088}`, wash(color, .13 + .19 * rand()), .5 + rand());
      }
    }),
  );
}

function foreground(c: Pen, t: number) {
  const rand = brushRandom(706);
  for (const s of [-1, 1])
    for (let i = 0; i < 48; i++) {
      const x = 480 + s * (315 + 184 * rand()),
        y = 549 - 45 * rand(),
        h = 25 + 140 * rand() ** 2;
      const a = sin(t * 1.67 + i * .02 + s) * .072 + rand() * .71 - .4;
      const u = x + h * a,
        v = y - h;
      line(c, `M${x} ${y}Q${x} ${y - h * .62} ${u} ${v}`, wash(dry, .55), 1.1);
      if (h < 78) continue;
      for (let j = 0; j < 8; j++) {
        const px = u + a * 4 * j,
          py = v - 3 * j;
        fill(c, oval(px, py, 1.9, 5.5, a + (j % 2 ? -.52 : .52)), wash(j % 3 ? dry : C.energy, .62));
      }
    }
}

// A foot's shadow touches the pad in the same coordinates as the trace.
function standingDog(c: Pen, x: number, y: number, height: number, kind: number, t: number, flip = false) {
  c.save();
  c.translate(x, y);
  c.scale((flip ? -height : height) / 640, height / 640);
  fill(c, oval(-12, 302, 334, 27), wash(dry, .15));
  for (const [u, v] of [[-152, 309], [-113, 318], [158, 277], [275, 302]]) {
    fill(c, oval(u - 13, v, 53, 6), wash(dry, .3));
    fill(c, oval(u, v, 23, 2.7), wash(C.ink, .32));
  }
  c.restore();
  dog(c, x, y, height, kind, t, flip);
}

function today(c: Pen, t: number, m: Moments, vanish = 0) {
  const a = (zh: string, en: string) => m("olddog", zh, en);
  const dead = a("身体死了", "When the body dies"), gone = a("它也跟着死", "it dies too");
  const unless = a("除非", "Unless"), mate = a("交配的时候", "It passes");
  const ask = a("这一家癌细胞", "How long has this");
  const time = t - m("olddog"), together = ease(t, unless, 1.58);
  // Reframe for the ancient dog while the molecular clock fills the screen.
  const close = ease(t, ask - .55, 1.19);
  const ancient = t >= m("pyramid", "抄错的字", "copying mistakes");
  const h = ancient ? 370 : 334;
  const x = ancient ? 228 : 534, y = 449 - h / 2;
  // During a copulatory tie the dogs can stand facing away from each
  // other. Stagger the hind legs in depth, with contact below the tails.
  const contact = 418, row = y + 9;
  // Hold the whole field still through the stage's return pan so the
  // dog's ears stay clear of the question as it fades.
  c.save();
  if (!ancient) c.translate(-pan * ease(t, m("pyramid") - .1, .6), 0);
  c.drawImage(steppe(), 0, 0, width, 540);
  const grey = during(t, dead, unless + .89, .87);
  faded(c, together * (1 - close), () => standingDog(c, contact - 116, y - 15, h, 1, time));
  faded(c, (1 - vanish) * (1 - .65 * grey), () => standingDog(c, x, y, h, 0, time, true));
  faded(c, 1 - ease(t, gone, .7), () => patch(c, x - .177 * h, y, 28, time, ease(time, 0, 1.42)));
  faded(c, together * (1 - close), () => {
    const transfer = a("从这一只", "from one");
    faded(c, ease(t, unless + .7), () => patch(c, contact - 28, row, 16, time, ease(t, unless + .7)));
    for (let i = 0; i < 3; i++) {
      const u = clamp((t - transfer - .31 * i) / 1.03);
      faded(c, ease(u, 0, .15), () => rogue(c, contact - 28 + 56 * u, row + (i - 1) * 10, 14, time + i));
    }
    say(c, tr("交配时传染", "Passed on when mating"), contact, 61, { size: 32, weight: 670, alpha: ease(t, mate, .4) });
  });
  faded(c, ease(t, ask - .81, .66) * (1 - vanish), () =>
    patch(c, lerp(contact + 28, x - .177 * h, close), lerp(row, y, close), 19 + 11 * close, time));
  foreground(c, time);
  c.restore();
}

// The illuminated substitutions act as ticks on a molecular clock.
// Only the final interval is the estimate for this lineage.
function clock(c: Pen, t: number, m: Moments, years: number) {
  const mistakes = m("pyramid", "抄错的字", "copying mistakes");
  const older = m("pyramid", "年头就越久", "the older it must be");
  const seq = "ACTGCTTAGATCCAGTACTG";
  const first = Math.max(mistakes, m("pyramid") + 1.92);
  const progress = clamp((t - first) / (years - first));
  faded(c, during(t, m("pyramid") + .51, years + .36, .4), () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    rogue(c, 480, 119, 117, t);
    line(c, "M80 264H880", dry, 3);
    for (let i = 0; i < seq.length; i++) {
      const x = 100 + 40 * i;
      const j = [1, 3, 6, 7, 10, 13, 15, 18].indexOf(i);
      const k = j < 0 ? 0 : ease(progress, j / 8, .12);
      const base = "TGAC"["ACGT".indexOf(seq[i])];
      fill(c, oval(x, 264, 19, 28), mix(C.paper, C.energy, k * .58));
      say(c, k < .5 ? seq[i] : base, x, 264, {
        size: 29 + 6 * k, color: mix(C.inkSoft, C.selfish, k), weight: 700, halo: false,
      });
    }
    say(c, tr("几千年", "Thousands of years"), 480, 374,
      { size: 43, weight: 680, alpha: 1 - ease(t, first, .24) });
    const n = (Math.round(40 * progress) * 100).toLocaleString("en-US");
    say(c, tr(n + " 年", n + " years"), 480, 374,
      { size: 50, weight: 680, alpha: ease(t, first + .24, .25), color: mix(C.ink, dry, 1 - ease(t, older, .72)) });
    say(c, tr("简化模型", "Simplified model"), 480, 447, { size: 23, weight: 580 });
  });
}

// Fragments on the ground replace the body. One cell stays where it was.
function remains(c: Pen) {
  for (const [x, y, a, k] of [[125, 439, -.21, 1], [179, 432, .15, .88], [295, 431, -.41, .81]]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k);
    const d = "M0-7C-7-18-18-7-10 0Q-15 11-3 9C20 3 44 3 67 5C76 13 87 7 83 0Q89-12 74-9C50-3 22-4 0-7Z";
    fill(c, d, C.paper);
    line(c, d, dry, 1.67);
    line(c, "M-6 4Q23-1 65 2M74-4L79-6", C.dead, 2.5);
    c.restore();
  }
  const skull = "M267 409Q249 375 280 369Q305 360 318 385L348 393L345 407L327 408L322 414L294 406Q291 416 267 409Z";
  fill(c, skull, C.paper);
  line(c, skull, dry, 2);
  fill(c, oval(298, 387, 8, 9), dry);
  line(c, "M331 396l12 2M299 398l37 6M275 405Q262 388 271 377", dry, 2.4);
  for (let i = 0; i < 16; i++) {
    const x = 124 + 9 * i, y = 403 + 4 * sin(i / 3);
    const vertebra = oval(x, y, 6, 8, -.28);
    fill(c, vertebra, C.paper);
    line(c, vertebra, dry, 1.5);
  }
  for (let i = 0; i < 6; i++) {
    const rib = `M${207 + 9 * i} 438q-4 -39 35 -38`;
    line(c, rib, dry, 6.5);
    line(c, rib, C.paper, 4);
  }
}

// Geographic shorthand for the overland and later maritime spread.
// Project each route in the same orthographic view as the series globe.
function globe(c: Pen, spin: number, spread: number) {
  const x = lerp(684, 480, spin),
    y = lerp(287, 177, spin),
    r = lerp(166, 209, spin);
  const lon = 88 - 109 * spread,
    lat = 28 - 23 * spread;
  earth(c, x, y, r, lon, lat);
  const rad = PI / 180,
    a = lat * rad;
  const tips: [number, number][] = [];
  for (const [start, end, route] of [
    [0, .38, [[91, 46], [72, 40], [49, 39], [27, 41], [10, 44], [-9, 39]]],
    [.08, .46, [[91, 46], [109, 35], [118, 26], [108, 11], [104, 1]]],
    [.33, .74, [[49, 39], [69, 25], [77, 9]]],
    [.4, .96, [[-9, 39], [-19, 28], [-26, 13], [-35, -8], [-39, -13]]],
    [.52, 1, [[-9, 39], [-18, 23], [-22, 9], [-12, -8], [8, -25], [19, -37], [42, -31], [77, 9]]],
    [.55, .94, [[-9, 39], [-29, 30], [-61, 18], [-80, 21], [-96, 20]]],
  ] as const) {
    const n = clamp((spread - start) / (end - start)) * (route.length - 1);
    if (!n) continue;
    const path = new Path2D();
    let u = 0,
      v = 0,
      front = false;
    for (let j = 0; j <= Math.ceil(n * 12); j++) {
      const s = Math.min(n, j / 12),
        i = Math.min(route.length - 2, Math.floor(s));
      const b = rad * (lerp(route[i][0], route[i + 1][0], s - i) - lon);
      const d = rad * lerp(route[i][1], route[i + 1][1], s - i);
      u = x + r * cos(d) * sin(b);
      v = y - r * (cos(a) * sin(d) - sin(a) * cos(d) * cos(b));
      const visible = sin(a) * sin(d) + cos(a) * cos(d) * cos(b) > 0;
      if (visible && front) path.lineTo(u, v);
      else path.moveTo(u, v);
      front = visible;
    }
    line(c, path, C.paper, 5.5);
    line(c, path, C.selfish, 2.7);
    if (front) tips.push([u, v]);
  }
  for (const [u, v] of tips) rogue(c, u, v, 17, spread * 4);
}

function giza() {
  return cached("stone", () =>
    plate(960, 540, p => {
      const rand = brushRandom(306);
      for (const [x, y, s] of [[370, 391, .45], [945, 411, .6], [645, 399, 1]]) {
        p.save();
        p.translate(x, y);
        p.scale(s, s);
        const sides = new Path2D("M-342-12L0-318L322-11L-50 8Z");
        fill(p, sides, mix(C.energy, C.paper, .57));
        p.clip(sides);
        fill(p, "M0-318L-50 8L374 15L0-318", mix(dry, C.machine, .38));
        bloom(p, -133, -114, 166, 133, C.proton, .18, 56);
        bloom(p, 204, -57, 177, 111, C.ink, .23, 23);
        for (let j = 0; j < 52; j++) {
          const y = 8 - 6.3 * j;
          for (const dir of [-1, 1]) {
            const dx = (8 - y) * .153 - 50;
            const length = dir < 0 ? 292 : 372;
            const u = (1 - j / 52) * length * dir;
            const slope = dir < 0 ? 20 : 19;
            const cuts = new Path2D();
            cuts.moveTo(dx, y);
            cuts.lineTo(dx + u, y - slope * (1 - j / 52));
            for (let k = j % 2 ? 5 : 14; k < Math.abs(u); k += 8 + 8 * rand()) {
              const b = y - (slope * k) / length;
              cuts.moveTo(dx + dir * k, b);
              cuts.lineTo(dx + dir * k - 1, b - 6);
            }
            line(p, cuts, wash(C.ink, .22), .91);
          }
        }
        grain(p, sides, .58);
        p.restore();
        line(p, `M${x - 342 * s} ${y - 12 * s}l${342 * s} ${-306 * s}l${322 * s} ${307 * s}`, dry, 1.4);
      }
    }),
  );
}

function desert(c: Pen, k: number) {
  const air = cached("sky", () =>
    plate(960, 540, p => {
      p.drawImage(ground("earth"), 0, 0, 960, 540);
      bloom(p, 357, 16, 800, 192, C.membrane, .31, 31);
      bloom(p, 284, 309, 399, 129, C.paper, .39, 17);
      bloom(p, 793, 290, 317, 85, C.proton, .21, 13);
      fill(p, oval(223, 90, 48, 48), wash(C.paper, .62));
      const rand = brushRandom(704);
      for (let i = 0; i < 42; i++) bloom(p, rand() * 980, rand() * 260, 43 + rand() * 190, 9 + rand() * 25, C.paper, .15, i + 121);
    }),
  );
  c.drawImage(air, 0, 0, 960, 540);
  c.save();
  c.beginPath();
  c.rect(0, 405 - 347 * k, 960, 540);
  c.clip();
  c.drawImage(giza(), 0, 0, 960, 540);
  c.restore();
  const dunes = cached("dunes", () =>
    plate(960, 220, p => {
      const rand = brushRandom(792);
      const d = new Path2D("M-10 45Q234 12 457 55T970 37V227H-10Z");
      p.clip(d);
      fill(p, d, mix(C.energy, C.paper, .62));
      line(p, d, wash(dry, .43), 2);
      fill(p, "M0 118Q187 73 489 116T980 84V227H0Z", wash(dry, .19));
      fill(p, "M0 207Q266 118 592 155T980 128V227H0Z", wash(C.proton, .16));
      for (let i = 0; i < 34; i++) bloom(p, rand() * 960, 40 + rand() * 204, 141, 24, i % 2 ? C.paper : dry, .095, 711 + i);
      for (let i = 0; i < 950; i++) {
        const x = 960 * rand(),
          y = 38 + 191 * rand();
        line(p, `M${x} ${y}l${rand() ** 6 * 44 + 1} -.9`, wash(i % 2 ? C.paper : dry, .34), .7 + rand() ** 2);
      }
      grain(p, d, .51);
    }),
  );
  c.drawImage(dunes, 0, 320, 960, 220);
}

function journey(c: Pen, t: number, m: Moments) {
  const b = (zh: string, en: string) => m("pyramid", zh, en);
  const asia = b("亚洲", "in Asia"),
    years = b("四千到八千五百年前", "four thousand");
  const bones = b("它的骨头", "Its bones"), gone = b("早就没了", "long gone"),
    family = b("一个细胞的后代", "the descendants");
  const next = b("换了一只", "from dog to dog"),
    world = b("走遍了全世界", "traveled around the world");
  const older = b("说不定", "This family may well"),
    stone = b("比金字塔", "older than the pyramids");
  const age = t - m("olddog"),
    away = ease(t, family, Math.max(1.45, next - family));
  const shift = ease(t, lerp(older, stone, .62), 1.05),
    travel = clamp((t - next) / (world + .64 - next));
  const time = .5 - .5 * cos(PI * travel),
    vanish = ease(t, bones, .61);
  const zoom = ease(t, Math.min(asia, years), .91);
  if (shift < 1) {
    if (away < 1) today(c, t, m, vanish);
    faded(c, away, () => c.drawImage(ground(), 0, 0, 960, 540));
    faded(c, zoom, () => globe(c, away, time));
    faded(c, away, () => {
      const rise = cached("hill", () =>
        plate(960, 265, p => {
          const ridge = new Path2D("M-10 280V15Q141 75 358 58T980 71V280Z");
          fill(p, ridge, mix(C.energy, C.paper, .89));
          p.clip(ridge);
          bloom(p, 411, 75, 395, 40, C.machine, .12, 64);
          bloom(p, 46, 171, 404, 56, C.energy, .21, 613);
          bloom(p, 805, 193, 212, 67, dry, .16, 201);
          grain(p, ridge, .48);
        }),
      );
      c.drawImage(rise, 0, 275, 960, 265);
    });
    say(c, tr("4,000–8,500 年前", "4,000–8,500 years ago"), 684, 77, {
      size: 34,
      weight: 670,
      alpha: ease(t, years) * (1 - ease(t, family)),
      color: C.ink,
    });
    say(c, tr("亚洲", "Asia"), 688, 219, { size: 30, weight: 650, alpha: ease(t, asia, .45) * (1 - ease(t, family)) });
    faded(c, during(t, bones, gone + .14, .52), () => remains(c));
    clock(c, t, m, Math.min(years, asia));
  }
  faded(c, shift, () => desert(c, ease(t, stone, clamp(m("shellfish") - stone - 1.5, .55, 1.05))));
  if (t < bones) return;
  const h = lerp(189, 312, shift),
    x = lerp(178, 223, shift),
    y = 463 - h / 2;
  faded(c, away, () => {
    standingDog(c, x, y, h, 2, age);
  });
  const start = lerp(163, x + .177 * h, away),
    row = lerp(264, y + .028 * h, away);
  faded(c, vanish, () => rogue(c, start, row, lerp(38, 26, away), age));
  faded(c, 1 - shift, () => {
    for (let i = 0; i < 2; i++) {
      const at = lerp(next, world, .45 * i),
        k = clamp((t - at) / ((world - next) * .51));
      const u = (1 - cos(PI * k)) / 2,
        x = 480 + i * 302;
      faded(c, ease(t, at - .41, .58), () => {
        standingDog(c, x, 369, 189, i ? 1 : 0, age);
      });
      faded(c, u, () => rogue(c, x + 35, 374, 26, age + i));
    }
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const sea = ease(t, m("shellfish"), .83);
  if (sea < 1) {
    if (t < m("pyramid")) today(c, t, m);
    else journey(c, t, m);
  }
  faded(c, sea, () => tide(c, t, m));
}
