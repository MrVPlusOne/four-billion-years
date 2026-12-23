// Unlimited doubling, true to scale: one bacterium becomes a ball that outgrows a
// grain of rice, a school of whales and the Earth. Then a pond, where room runs out.
import { brushRandom, disc, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { density } from "../../sims/lib";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, simulation, through, wash } from "../kit";
import { tr } from "../../i18n";
import { LUMPS, RICE, ROD, WHALE, earth, flagella, heap, lumps, rice, rod, smallRod, stone, whale } from "./doubling-art";

type Spot = [x: number, y: number];
const EARTH = 6.371e6;
/** Metres of water over the sea floor on which the ball comes to rest. */
const DEPTH = 90;
/** How far below the first cell the floor lies. */
const FLOOR = 8e-6;
const smooth = (x: number, from: number, to: number) => ease(x, from, to - from);

/** Radius in metres of all the descendants together after `hours`: 1 fg each at first, doubling every 20 minutes. */
function colony(hours: number) {
  const mass = 1e-15 * 2 ** (3 * hours);
  // Bacteria are about as light as water, so a ball as heavy as the Earth is far wider.
  return Math.cbrt(mass / 1000 * 3 / 4 / Math.PI);
}

// Where the first cells lie after each division, in micrometres: x, y, turn. Cell j of a row of n
// becomes cells j and j + n of the next.
const NEST: [number, number, number][][] = [
  [[0, 0, -.16]],
  [[-.8, -.42, -.3], [.8, .42, -.12]],
  [[-1.6, -.72, -.42], [-.75, .95, -.14], [.58, -1.08, -.08], [1.45, .45, -.36]],
  [[-1.72, -.4, -.26], [-1.62, 1.85, -.08], [-.5, -1.55, -.1], [-.42, .72, -.22], [.42, -.82, -.12], [.52, 1.5, -.2], [1.62, -1.95, -.24], [1.72, .28, -.3]],
];

// Everyone in the ball, from its middle outwards, sorted so that the nearest are painted last.
const CROWD = 4096;
const crowd = (() => {
  const rand = brushRandom(91);
  return Array.from({ length: CROWD }, (_, i) => {
    const r = .62 * Math.cbrt(i + .6), z = 2 * rand() - 1, a = 2 * Math.PI * rand(), q = Math.sqrt(1 - z * z);
    return { i, x: r * q * Math.cos(a), y: r * q * Math.sin(a), z: r * z, turn: Math.PI * rand(), shade: 0 };
  }).sort((a, b) => a.z - b.z);
})();

/** One rod; a metre is a micrometre here. `tails` says at which ends its threads stream. */
function cell(c: Pen, zoom: number, x: number, y: number, turn: number, t: number, tails: [end: 1 | -1, grown: number][] = []) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  faded(c, smooth(zoom, 26, 50), () => { for (const [end, grown] of tails) flagella(c, end, t, grown); });
  const near = zoom > 40;
  const w = near ? ROD.w / ROD.unit : 76 / 35, h = near ? ROD.h / ROD.unit : 36 / 35;
  c.drawImage(near ? rod() : smallRod(0), -w / 2, -h / 2, w, h);
  c.restore();
}

/** The first eight. `g` counts divisions; between whole numbers everyone is dividing. */
function nest(c: Pen, zoom: number, g: number, t: number) {
  const done = Math.min(3, Math.floor(g)), k = g - done;
  const sway = (j: number): [number, number, number] => {
    const [x, y, a] = NEST[done][j];
    return [x + .03 * Math.sin(t * 1.1 + j * 2), y + .03 * Math.sin(t * 1.4 + j), a + .02 * Math.sin(t * .9 + j * 3)];
  };
  if (k <= 0 || done === 3) {
    NEST[done].forEach((_, j) => cell(c, zoom, ...sway(j), t, [[j < 2 ** done / 2 ? -1 : 1, 1]]));
    return;
  }
  // The rod grows from its middle, pinches there, and the halves come apart.
  const apart = ROD.length * smooth(k, 0, .66), settle = smooth(k, .6, 1);
  NEST[done].forEach((_, j) => {
    // As it grows, neighbours make room for one another.
    const [px, py, pa] = sway(j), next = NEST[done + 1], [l, r] = [next[j], next[j + 2 ** done]], slide = smooth(k, 0, .75);
    const x = lerp(px, (l[0] + r[0]) / 2, slide), y = lerp(py, (l[1] + r[1]) / 2, slide), a = lerp(pa, (l[2] + r[2]) / 2, slide);
    for (const side of [-1, 1] as const) {
      const [nx, ny, na] = side < 0 ? l : r;
      const ix = x + side * apart / 2 * Math.cos(a), iy = y + side * apart / 2 * Math.sin(a);
      c.save();
      if (settle <= 0) {
        c.translate(x, y);
        c.rotate(a);
        c.beginPath();
        c.rect(side < 0 ? -20 : 0, -20, 20, 40);
        c.clip();
        c.rotate(-a);
        c.translate(-x, -y);
      }
      const old = j < 2 ** done / 2 || !done ? -1 : 1;
      cell(c, zoom, lerp(ix, nx, settle), lerp(iy, ny, settle), lerp(a, na, settle), t, [[side, old === side ? 1 : smooth(k, .4, 1)]]);
      c.restore();
    }
  });
}

/** Lumps inside `path`, fixed to the world however far the view pulls back: as each size of lump gets too small, the next takes over. */
function lumpy(c: Pen, path: Path2D, tile: HTMLCanvasElement, [x, y]: Spot, scale: number, strength: number) {
  if (strength < .01) return;
  const level = Math.log2(scale), step = Math.floor(level), f = level - step;
  const pattern = c.createPattern(tile, "repeat")!;
  for (const [n, k, alpha] of [[step, 2 ** (f - 1), f], [step - 1, 2 ** f, 1 - f]]) {
    const shift = (n * 97 % LUMPS + LUMPS) % LUMPS;
    pattern.setTransform(new DOMMatrix().translate(x, y).scale(k).translate(shift, shift * 1.7).scale(1 / density()));
    c.save();
    c.globalAlpha *= strength * alpha;
    c.fillStyle = pattern;
    c.fill(path);
    c.restore();
  }
}

/** The uneven edge of a heap: bulges of every width, a hundredth of its radius deep. */
const EDGES = (() => {
  const rand = brushRandom(29), out: number[] = [];
  while (out.length < 720) {
    const wide = 4 + Math.floor(13 * rand() ** 2), high = .0018 * Math.sqrt(wide) * (.6 + rand());
    for (let i = 0; i < wide; i++) out.push(.996 + high * Math.sin(Math.PI * i / wide));
  }
  return out;
})();

/** The colony once its cells are too small to see. */
function ball(c: Pen, [x, y]: Spot, r: number, scale: number, rush: number) {
  const k = 1.07 * r, rim = new Path2D();
  for (let i = 0; i < EDGES.length; i++) {
    const a = i / EDGES.length * 2 * Math.PI, q = r * EDGES[i];
    rim.lineTo(x + q * Math.cos(a), y + q * Math.sin(a));
  }
  rim.closePath();
  c.save();
  c.clip(rim);
  c.drawImage(heap(), x - k, y - k, 2 * k, 2 * k);
  c.restore();
  lumpy(c, rim, lumps(), [x, y], scale, 1 - .5 * rush);
  line(c, rim, mix(C.ok, C.ink, .5), 2.2);
}

// 31 whales as they are met at 24 hours: metres right of the ball and above the floor, and how far behind it.
const SIZES = [1, .66, .46, .32];
const SCHOOL: [x: number, y: number, far: number][] = [
  [29, 9, 0], [51, 20, 0], [57, 5, 0], [28, 25, 0],
  [20, 17.5, 1], [40, 14.5, 1], [42, 31, 1], [62, 29, 1], [36, 3, 1], [61, 13, 1], [24, 30, 1],
  [16, 6, 2], [29, 34.6, 2], [34, 21, 2], [52, 27, 2], [44, 9, 2], [64, 35, 2], [54, 34, 2], [17, 23, 2], [-13, 22, 2],
  [-17, 14, 3], [-14, 6, 3], [15, 12, 3], [33, 29, 3], [47, 35, 3], [19, 34, 3], [36, 9, 3], [47, 24.5, 3], [64, 24, 3], [46, 2.5, 3], [64, 8.7, 3],
];

function swim(c: Pen, x: number, y: number, far: number, scale: number, phase: number) {
  const art = whale(far), k = scale * SIZES[far] / WHALE.unit, strips = 30, px = art.width / WHALE.w;
  for (let i = strips - 1; i >= 0; i--) {
    const u = i / strips, w = WHALE.w / strips, beat = 7 * u * u * Math.sin(phase - 2.4 * u);
    c.drawImage(art, i * w * px, 0, Math.min(w + .6, WHALE.w - i * w) * px, art.height, x + (i * w - WHALE.w / 2) * k, y + (beat - WHALE.h / 2) * k, (w + .6) * k, WHALE.h * k);
  }
}

/** The world under the ball, from a patch of sea floor out to the whole planet. `up` is the direction away from its centre. */
function world(c: Pen, contact: Spot, up: number, scale: number, rush: number, turn: number) {
  const r = EARTH * scale, sin = Math.sin(up), cos = Math.cos(up), size = Math.log10(r);
  /** The curve of the ground, or of a surface `lift` units above it, closed far below. */
  const curve = (lift: number, closed: boolean) => {
    const p = new Path2D(), half = Math.min(1500, r);
    for (let i = -80; i <= 80; i++) {
      const s = half * i / 80, d = lift - s * s / (r + Math.sqrt(Math.max(0, r * r - s * s)));
      p.lineTo(contact[0] + s * cos + d * sin, contact[1] + s * sin - d * cos);
    }
    if (closed) for (const s of [half, -half]) p.lineTo(contact[0] + s * cos - 2600 * sin, contact[1] + s * sin + 2600 * cos);
    return p;
  };
  c.drawImage(ground(), 0, 0, W, H);
  const sea = DEPTH * scale;
  if (sea > 1400) c.drawImage(ground("water"), 0, 0, W, H);
  else if (r > 1500) {
    c.save();
    c.clip(curve(sea, true));
    c.drawImage(ground("water"), 0, 0, W, H);
    c.fillStyle = wash(C.membrane, .5 * (1 - smooth(Math.log10(sea), 1, 3)));
    c.fillRect(0, 0, W, H);
    c.restore();
    line(c, curve(sea, false), mix(C.membrane, C.ink, .4), 1.6);
  }
  // Grains, pebbles and boulders, each further off and larger than the last, give the eye something to fall away from.
  faded(c, smooth(size, 4.6, 5.6), () => { for (let n = -26; n < 15; n++) {
    const far = 2.3 ** n * (1.6 + .5 * Math.sin(n * 5)), wide = far * (.13 + .06 * Math.sin(n * 3)) * scale, x = contact[0] + (n % 3 ? 1 : -1) * far * scale;
    if (wide < 1.5 || x < -wide || x > W + wide) continue;
    c.drawImage(stone(), x - .6 * wide, contact[1] - .7 * wide, 1.2 * wide, .8 * wide);
  } });
  if (r > 1500) {
    const floor = curve(0, true);
    fill(c, floor, mix(mix(C.energy, C.paper, .68), mix(C.membrane, C.paper, .46), 1 - smooth(size, 4.4, 7)));
    grain(c, floor, .6 * (1 - smooth(size, 5, 7.5)));
    lumpy(c, floor, cached("doubling-sand", () => sand()), contact, scale, (.8 - .4 * rush) * smooth(size, 5, 7.5));
    line(c, curve(0, false), mix(C.energy, C.ink, .65), 1.8);
  }
  faded(c, 1 - smooth(size, 3.2, 4.1), () => earth(c, contact[0] - r * sin, contact[1] + r * cos, r, turn, 28));
}

/** The lumps of the ball, bleached to the colour of a sea floor. */
function sand() {
  const art = lumps(), tile = document.createElement("canvas");
  tile.width = art.width;
  tile.height = art.height;
  const c = tile.getContext("2d")!;
  c.drawImage(art, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = wash(mix(C.energy, C.ink, .3), .85);
  c.fillRect(0, 0, tile.width, tile.height);
  return tile;
}

/** `x` in words people know, to one figure. */
function about(x: number) {
  if (x < 1e4) return x.toLocaleString("en");
  const WORDS: [number, string][] = tr("zh", "en") === "zh" ? [[1e4, " 万"], [1e8, " 亿"]] : [[1e3, " thousand"], [1e6, " million"], [1e9, " billion"]];
  const size = 10 ** Math.floor(Math.log10(x)), round = Math.round(x / size) * size, [unit, word] = WORDS.filter(([u]) => u <= round * 1.001).pop()!;
  return tr("约 ", "about ") + Math.round(round / unit) + word;
}

/** A dial that goes round once in twelve hours, and `told` beside it the time in figures, `large` or not. While the number of cells still
 * means something to people it stands below. Both change only together, after `n` whole divisions. */
function clock(c: Pen, x: number, hours: number, n: number, rush: number, told: number, large: number, alpha: number) {
  faded(c, alpha, () => {
    const y = 66, r = 29;
    dot(c, x + r, y, r, C.paper);
    c.lineWidth = 2.4;
    c.strokeStyle = C.ink;
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      line(c, `M${x + r + 25 * Math.sin(a)} ${y - 25 * Math.cos(a)}L${x + r + (i % 3 ? 22.5 : 20) * Math.sin(a)} ${y - (i % 3 ? 22.5 : 20) * Math.cos(a)}`, C.inkSoft, 1.5);
    }
    const hand = (turns: number, long: number, width: number) => {
      const a = 2 * Math.PI * turns;
      line(c, `M${x + r} ${y}L${x + r + long * Math.sin(a)} ${y - long * Math.cos(a)}`, C.ink, width);
    };
    hand(hours / 12, 13, 3.6);
    faded(c, 1 - rush, () => hand(hours % 1, 20, 2.2));
    c.globalAlpha *= told;
    const whole = Math.floor(n / 3);
    const text = n < 3 ? tr(`${20 * n} 分钟`, `${20 * n} min`) : tr(`${whole} 小时`, whole > 1 ? `${whole} hours` : "1 hour");
    say(c, text, x + 72, y + 1, { size: lerp(46, 64, large), weight: 650, align: "left" });
    if (n <= 30) say(c, about(2 ** n) + tr(" 个细菌", n ? " bacteria" : " bacterium"), x + 73, y + 47, { size: 31, weight: 600, align: "left" });
  });
}

/** The middle of the ball when it outweighs thousands of Earths. Its edge leaves the clock's corner free. */
const BIG: Spot = [990, 410];

/** The longitude in front. The globe turns slowly, and brings dry land under the dive. */
const facing = (t: number, m: Moments) => 101 + 2.2 * (t - m("limit", "因为原料会用完", "Supplies run out"));

function growing(c: Pen, t: number, m: Moments) {
  const q = m("growth"), one = m("growth", "拿一个细菌", "Take a single"), start = m("clock"), end = m("limit") - .35;
  const split = m("growth", "一个变两个", "splits in two"), food = m("growth", "假如吃的管够", "Give it unlimited food"), room = m("growth", "地方也管够", "unlimited space");
  const ten = m("clock", "头十个小时", "After ten hours") + 1, day = m("clock", "一天", "After one day"), match = m("clock", "四十四个", "At just over");
  // The view moves on in the silence before each sentence, so that the whales and the Earth are there when they are named.
  const leaveRice = day - .5, whales = m("clock", "几十头蓝鲸", "dozens of blue whales") - .1, leaveWhales = match - .45;
  const equal = m("clock", "赶上地球", "they match") - .1, last = m("clock", "再过不到", "Less than four hours"), many = m("clock", "就是几千个", "that's thousands");

  const sweep = Math.min(split - .3, m("growth", "每二十分钟", "every twenty minutes"));
  const early = (t: number) => through(t, [sweep, 0], [split + .7, 1 / 3], [food, 1 / 3], [food + 1, 2 / 3], [room, 2 / 3], [room + 1, 1]);
  const hoursAt = (t: number) => t < start ? early(t)
    : t > end ? through(t, [end, 48], [end + 1, 33])
      : through(t, [start + .1, 1], [ten, 10], [leaveRice, 10], [whales, 24], [leaveWhales, 24], [equal, 44.04], [last - .05, 44.04], [many + .4, 48]);
  const hours = hoursAt(t), rush = clamp(Math.abs(hoursAt(t + .05) - hoursAt(t - .05)) / .4);
  const g = t < start ? through(t, [split, 0], [split + 1.1, 1], [food, 1], [food + 1.1, 2], [room, 2], [room + 1.1, 3]) : 3 * hours;

  // Units on screen for each metre, as a power of ten.
  const lg = Math.log10;
  const scale = 10 ** (t > end ? through(t, [end, lg(26 / EARTH)], [end + 1, lg(200 / EARTH)])
    : through(t, [q - .5, lg(290e6)], [one + .4, lg(230e6)], [split, lg(230e6)], [split + 1.2, lg(132e6)], [food, lg(132e6)], [food + 1.2, lg(98e6)], [room, lg(98e6)], [room + 1.3, lg(70e6)],
      [start, lg(66e6)], [ten, lg(76e3)], [leaveRice, lg(71e3)], [whales, lg(10.8)], [leaveWhales, lg(10.1)], [equal, lg(96 / EARTH)], [last - .05, lg(94 / EARTH)], [many + .4, lg(26 / EARTH)]));
  const r = colony(hours) * scale, planet = EARTH * scale;
  // The nest sinks as it widens, to stay clear of the clock above it.
  const rest = through(t, [food, 262], [food + 1.2, 288], [room, 288], [room + 1.3, 314]);
  const gap = FLOOR * scale * (1 - smooth(hours, 3, 9));
  // The ground stays below until the whole globe fits the frame. Only then does it swing out to the left, under the clock.
  const up = t > end ? Math.PI / 2 : through(t, [last - .05, 1.25], [many + .4, Math.PI / 2]) * (1 - smooth(lg(planet), 2, 3));
  // The ball leads the view until the planet is alone again.
  let middle: Spot = [
    through(t, [start, 480], [ten, 215], [leaveRice, 215], [whales, 236], [leaveWhales, 236], [equal, 625], [last, 625], [many + .4, BIG[0]]),
    through(t, [start, rest], [ten, 330], [leaveRice, 330], [whales, 290], [leaveWhales, 290], [equal, 250], [last, 250], [many + .4, BIG[1]]),
  ];
  const away = r + gap;
  if (t > end) {
    const k = ease(t, end, 1), big = colony(48) * 26 / EARTH + 26;
    const heart: Spot = [lerp(BIG[0] - big, 480, k), lerp(BIG[1], 270, k)];
    middle = [heart[0] + planet + r, heart[1]];
  }
  const contact: Spot = [middle[0] - away * Math.sin(up), middle[1] + away * Math.cos(up)];
  const spot = (x: number, y: number): Spot => [contact[0] + x * scale, contact[1] - y * scale];

  world(c, contact, up, scale, rush, facing(t, m));

  // The clock stays put on the screen while the stage slides the picture aside for the choices. A phrase starts
  // with the pause before it. Two of its later letters tell when the voice does, and the stage goes by the voice.
  const asked = 2 * m("growth", "过多久", "ow long until") - m("growth", "多久", "w long until");
  const corner = 48 + 212 * ease(t, asked, .7) * (1 - ease(t, start - .1, .6));

  // Food for all, drifting past at the scale of cells.
  faded(c, ease(t, food, .8) * (1 - ease(t, start + .1, .5)), () => {
    const rand = brushRandom(57), k = scale / 1e6;
    for (let i = 0; i < 130; i++) {
      const x = 480 + (17 * (rand() - .5) + .12 * Math.sin(t * .8 + i)) * k * 1.3, y = rest + (10 * (rand() - .5) + .12 * Math.cos(t * .7 + 2 * i)) * k * 1.3, size = (.05 + .03 * rand()) * k;
      // None of it drifts behind the clock.
      const clear = clamp(Math.max(x - corner - 270, corner - 20 - x, y - 140) / 20);
      if (clear > 0) faded(c, clear, () => {
        dot(c, x, y, size, mix(C.energy, C.paper, .1));
        c.lineWidth = 1;
        c.strokeStyle = mix(C.energy, C.ink, .45);
        c.stroke();
      });
    }
  });

  if (scale > 900 && scale < 8e5) {
    const k = scale / 1000 / RICE.unit, [x, y] = spot(4.75e-3, 1.12e-3);
    c.save();
    c.translate(x, y);
    c.rotate(.02);
    c.drawImage(rice(), -RICE.w / 2 * k, -RICE.h / 2 * k, RICE.w * k, RICE.h * k);
    c.restore();
  }
  const school = (from: number, to: number) => {
    const seen = scale > 3 ? 1 - smooth(scale, 14, 70) : smooth(scale, .15, 1);
    faded(c, seen, () => SCHOOL.map((w, i) => [...w, i] as const).filter(w => w[2] >= from && w[2] <= to).sort((a, b) => b[2] - a[2]).forEach(([x, y, far, i]) => {
      const [sx, sy] = spot(x - (.9 - .2 * far) * (t - day - 1.6), y + .35 * Math.sin(t * .7 + i));
      swim(c, sx, sy, far, scale, t * (2.1 - .2 * far) + i * 1.9);
    }));
  };
  school(2, 3);
  school(0, 1);

  const far = smooth(g, 9.2, 11.6);
  if (g <= 3) camera(c, 0, 0, scale / 1e6, () => { c.translate(0, (rest - H / 2) / (scale / 1e6)); nest(c, scale / 1e6, g, t); });
  else if (far < 1) {
    c.save();
    c.translate(...middle);
    c.scale(scale / 1e6, scale / 1e6);
    const here = 2 ** g, gather = smooth(g, 3, 5.5), rim = .62 * Math.cbrt(here), sprites = [0, 1, 2].map(smallRod);
    if (gather < 1) for (const p of crowd) {
      if (p.i >= 8) continue;
      const [x, y, a] = NEST[3][p.i];
      cell(c, scale / 1e6, lerp(x, p.x, gather), lerp(y, p.y, gather), lerp(a, p.turn, gather), t, [[p.i < 4 ? -1 : 1, 1 - gather]]);
    }
    for (const p of crowd) {
      if (p.i >= here || (p.i < 8 && gather < 1) || p.z < -.45 * rim) continue;
      const age = clamp((g - Math.log2(p.i + 1)) / .5) * .75 + .25;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.turn);
      c.scale(age, age);
      const lit = p.z / rim - .55 * p.y / rim;
      c.drawImage(sprites[lit > .45 ? 0 : lit > 0 ? 1 : 2], -1.09, -.51, 2.18, 1.03);
      c.restore();
    }
    c.restore();
  }
  if (r > .7) faded(c, far * (t > end ? 1 - ease(t, end + .35, .6) : 1), () => ball(c, middle, r, scale, rush));

  // Names and weights, each while the view rests.
  const name = (text: string, x: number, y: number, from: number, to: number, size = 25, weight = 600) =>
    say(c, text, x, y, { size, weight, alpha: ease(t, from, .35) * (1 - ease(t, to - .3, .3)) });
  const under = contact[1] + 34;
  const rests = m("clock", "全部加起来", "all of them");
  name(tr("1 毫克", "1 mg"), contact[0], under, ten - .1, leaveRice + .15, 30);
  name(tr("一粒米，20 毫克", "A grain of rice, 20 mg"), spot(4.75e-3, 0)[0], under, Math.min(rests + .3, m("clock", "还不到一粒米", "still weigh less")), leaveRice + .15, 30);
  name(tr("4,700 吨", "4,700 tonnes"), contact[0], under, whales - .1, leaveWhales + .1, 30);
  name(tr("31 头蓝鲸", "31 blue whales"), 610, under, whales, leaveWhales + .1, 34);
  name(tr("地球", "Earth"), contact[0] - planet * Math.sin(up), 458, equal - .1, last + .2, 30);
  name(tr("一样重的细菌", "Bacteria, same weight"), middle[0], 458, equal, last + .2, 30);
  name(tr("地球", "Earth"), contact[0] - planet - 9, contact[1] + planet + 24, many - .2, end + .2);
  name(tr("3,700 个地球", "3,700 Earths"), 620, 300, many + .15, end + .2, 46, 650);

  // Between the grain, the whales and the Earth the hand runs, and no figure flickers past.
  const told = [[leaveRice, whales], [leaveWhales, equal], [last - .05, many + .4]].reduce((k, [a, b]) => k * (1 - during(t, a, b + .1, .2)), 1);
  const large = Number(t > leaveWhales + .3 && t < last + .3);
  // Time stands still as the clock goes: only the view returns to the Earth.
  clock(c, corner, t > end ? 48 : hours, g < 3 ? Math.floor(g + .4) : 3 * Math.floor((t > end ? 48 : hours) + 1e-6), t > end ? 0 : rush, told, large, ease(t, sweep - .5, .5) * (1 - ease(t, end, .35)));
}

// The pond where room runs out: a small one, a few hundred places.
const GAP = 40, COLS = 28, ROWS = 19, N = COLS * ROWS;
const shore = (a: number) => 1 + .035 * Math.sin(3 * a + 2) + .025 * Math.sin(5 * a - .6) + .012 * Math.sin(9 * a);
const place = (i: number): Spot => {
  const row = Math.floor(i / COLS);
  return [(i % COLS + row % 2 / 2 - COLS / 2 + .25) * GAP, (row - (ROWS - 1) / 2) * GAP * .866];
};
const inside = ([x, y]: Spot, margin = 0) => Math.hypot(x / (520 - margin), y / (292 - margin)) < shore(Math.atan2(y / 292, x / 520));
const wet = Array.from({ length: N }, (_, i) => inside(place(i), 17));
const SITES = wet.flatMap((w, i) => w ? [i] : []);
const bank = new Path2D();
for (let i = 0; i < 240; i++) {
  const a = i * Math.PI / 120, r = shore(a) + .012;
  bank.lineTo(520 * r * Math.cos(a), 292 * r * Math.sin(a));
}
bank.closePath();

function beside(i: number) {
  const row = Math.floor(i / COLS), col = i % COLS, odd = row % 2;
  return [[1, 0], [-1, 0], [odd, 1], [odd - 1, 1], [odd, -1], [odd - 1, -1]]
    .filter(([dc, dr]) => col + dc >= 0 && col + dc < COLS && row + dr >= 0 && row + dr < ROWS)
    .map(([dc, dr]) => i + dc + dr * COLS).filter(j => wet[j]);
}

/** Who fills the pond, in order, and from which neighbour. The first settler's line is the quick one, painted a deeper shade. */
function settle(seed: number) {
  const rand = brushRandom(seed), kind = new Int8Array(N).fill(-1), from = new Int32Array(N).fill(-1), order: number[] = [];
  for (let i = 0; i < 9; i++) rand();
  for (const [x, y, k] of [[150, 20, 1], [-300, -80, 0], [-120, 130, 0], [60, -170, 0], [330, 120, 0], [-260, 110, 0], [20, 60, 0], [250, -110, 0], [-60, -40, 0]]) {
    const i = SITES.reduce((a, b) => Math.hypot(place(a)[0] - x, place(a)[1] - y) < Math.hypot(place(b)[0] - x, place(b)[1] - y) ? a : b);
    kind[i] = k;
    order.push(i);
  }
  while (order.length < SITES.length) {
    const i = order[Math.floor(order.length * rand())], free = beside(i).filter(j => kind[j] < 0);
    if (!free.length) continue;
    const j = free[Math.floor(free.length * rand())];
    kind[j] = kind[i];
    from[j] = i;
    order.push(j);
  }
  // A quick one with a few of the others between it and the shore: when it divides, the last of them has to go.
  let best = -1, push: number[] = [];
  for (const i of SITES) {
    if (kind[i] !== 1 || Math.abs(place(i)[1]) > 90) continue;
    const row = [];
    let j = i + 1;
    while (wet[j] && kind[j] === 0) row.push(j++);
    if (!wet[j] && row.length >= 3 && row.length <= 5 && kind[i - 1] === 1) [best, push] = [i, row];
  }
  return { kind, from, order, me: best, push };
}
let settled: ReturnType<typeof settle> | undefined;
const settlers = () => {
  for (let seed = 3; !settled; seed++) {
    const s = settle(seed);
    // The quick line starts out rare, with more than a tenth of the pond it would have won already.
    if (s.me >= 0 && s.kind.filter(k => k === 1).length < SITES.length * .1) settled = s;
  }
  return settled;
};

const FOOD = (() => {
  const rand = brushRandom(23), out: { x: number; y: number; r: number; luck: number }[] = [];
  while (out.length < 330) {
    const x = 1040 * (rand() - .5), y = 584 * (rand() - .5);
    if (inside([x, y], 22)) out.push({ x, y, r: 2.6 + 1.6 * rand(), luck: rand() });
  }
  return out;
})();

const tint = mix(C.membrane, C.ok, .42);
const tones = [mix(tint, C.paper, .55), mix(tint, C.paper, .12), mix(C.dead, C.paper, .2)];
/** A number from 0 to 1 for each place, with no pattern that shows as stripes from afar. */
const scatter = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
const resident = (kind: number, i: number) => {
  const shade = Math.floor(3 * scatter(i));
  return cached(`doubling-resident-${kind}-${shade}`, () => disc(mix(tones[kind], shade ? C.paper : C.ink, [.04, .07, .14][shade] * (kind ? .5 : 1))));
};

/** The size of a word written on one resident. */
const SMALL = tr("我", "me").length > 1 ? 13 : 16;

const STEPS = 60;
/** How often a pale one copies itself, each second. The deeper shade does it a little more often: EDGE times. */
const PACE = 1.2, EDGE = 1.8;
/** A run that ends about where the average of many runs does. */
const SEED = 44;
const rivals = (begin: number, kind: Int8Array) => simulation(begin, STEPS, SEED,
  () => ({ kind: kind.slice(), was: kind.slice(), born: new Float32Array(N).fill(-999), from: new Int32Array(N).fill(-1) }),
  (s, step, random) => {
    for (let n = 0; n < SITES.length * PACE * EDGE / STEPS; n++) {
      const i = SITES[Math.floor(random() * SITES.length)];
      if (s.kind[i] === 0 && random() > 1 / EDGE) continue;
      const near = beside(i), j = near[Math.floor(random() * near.length)];
      if (step - s.born[j] < 14 || step - s.born[i] < 14) continue;
      s.was[j] = s.kind[j];
      s.kind[j] = s.kind[i];
      s.born[j] = step;
      s.from[j] = i;
    }
  });
let race: ReturnType<typeof rivals> | undefined;

function crowded(c: Pen, t: number, m: Moments, arrive: number) {
  const { kind, from, order, me, push } = settlers();
  const space = m("limit", "地方会占满", "space fills up"), full = m("limit", "池子一满", "Once the pond"), more = m("limit", "多一个我", "one more of me"), less = m("limit", "就得少一个你", "one less of you");
  const then = m("limit", "从这一刻起", "From that moment"), over = m("mistake");
  const after = kind.slice();
  push.forEach((j, n) => { after[j] = n ? kind[push[n - 1]] : 1; });
  race ??= rivals(then + .3, after);

  const [mx, my] = place(push[1]);
  const zoom = 10 ** through(t, [arrive - 1, -2.3], [arrive + .3, Math.log10(.84)], [space + .5, Math.log10(.88)], [more - .05, Math.log10(2)], [then - .1, Math.log10(2.06)], [then + 1.3, Math.log10(1.4)], [over + 1, Math.log10(1.5)]);
  const cx = through(t, [space + .5, 0], [more - .05, mx], [then - .1, mx], [then + 1.3, 92]), cy = through(t, [space + .5, 8], [more - .05, my], [then - .1, my], [then + 1.3, -4]);
  const begin = arrive + .05, filled = full + .1;
  camera(c, cx, cy, zoom, () => {
    c.drawImage(cached("doubling-pond", pond), -600, -350, 1200, 700);
    c.save();
    c.clip(bank);
    for (const f of FOOD) {
      const gone = lerp(begin, space + .55, Math.log2(1 + 15 * f.luck) / 4), k = 1 - ease(t, gone - .25, .3);
      if (k <= 0) continue;
      dot(c, f.x + 2 * Math.sin(t + f.y), f.y + 2 * Math.cos(t * .9 + f.x), f.r * k, C.energy);
      c.lineWidth = .8;
      c.strokeStyle = mix(C.energy, C.ink, .45);
      c.stroke();
    }
    c.restore();
    line(c, bank, C.ink, 2);

    const draw = (k: number, i: number, x: number, y: number, r: number) => {
      const b = 1 + .012 * Math.sin(1.7 * t + i);
      c.drawImage(resident(k, i), x + .5 * Math.sin(t * 1.3 + i) - r * b, y + .5 * Math.cos(t * 1.1 + 2 * i) - r * b, 2 * r * b, 2 * r * b);
    };
    const R = GAP * .485;
    const newcomer = (k: number, i: number, parent: number, age: number) => {
      const [x, y] = place(i), [px, py] = parent < 0 ? [x, y] : place(parent), e = clamp(age);
      draw(k, i, lerp(px, x, e), lerp(py, y, e), R * (.45 + .55 * e));
    };
    if (t < then + .3) {
      const first = 9;
      order.forEach((i, n) => {
        if (push.includes(i) && t > more) return;
        const at = begin + (filled - begin) * Math.log2(Math.max(1, (n + 1) / first)) / Math.log2(order.length / first) - .3;
        if (n >= first && t < at) return;
        newcomer(kind[i], i, from[i], n < first ? 1 : (t - at) / .3);
      });
      if (t > more) {
        // One more here: the row up to the shore is squeezed tighter and tighter, until the last of it pops out.
        const grown = ease(t, more + .05, less - more), freed = ease(t, less, .5);
        const count = push.length, room = count / (count + grown), slim = lerp(room, 1, freed);
        const [left, y] = [place(me)[0] + GAP / 2, place(me)[1]];
        const squashed = (k: number, i: number, x: number, size: number) => {
          c.save();
          c.translate(x, y);
          c.scale(slim * size, size * (1 + .4 * (1 - slim)));
          draw(k, i, 0, 0, R);
          c.restore();
        };
        const first = left + GAP * lerp(room * grown / 2, .5, freed);
        squashed(1, push[0], first, .35 + .65 * grown);
        say(c, tr("我", "me"), first, y, { size: SMALL, weight: 650, halo: false, color: C.paper, alpha: ease(t, more + .55, .35) * (1 - ease(t, then - .2, .4)) });
        push.forEach((i, n) => {
          const packed = left + GAP * room * (grown + n + .5);
          if (n < count - 1) return squashed(kind[i], i, lerp(packed, left + GAP * (n + 1.5), freed), 1);
          const adrift = ease(t, less + .35, 1.1), x = lerp(packed, left + GAP * (count + .55), freed) + .75 * GAP * adrift, dy = 9 * adrift;
          faded(c, 1 - ease(t, less + 1.15, .6), () => {
            c.translate(0, dy);
            squashed(kind[i], i, x, 1);
            faded(c, ease(t, less + .3, .6), () => squashed(2, i, x, 1));
            say(c, tr("你", "you"), x, y, { size: SMALL, weight: 650, halo: false });
          });
        });
      }
      say(c, tr("我", "me"), ...place(me), { size: SMALL, weight: 650, halo: false, color: C.paper, alpha: ease(t, full + .35, .4) * (1 - ease(t, then - .2, .4)) });
      if (t <= more) say(c, tr("你", "you"), ...place(push[push.length - 1]), { size: SMALL, weight: 650, halo: false, alpha: ease(t, full + .35, .4) });
      return;
    }
    const { s, step, part } = race!(t);
    const old: number[] = [], young: number[] = [];
    for (const i of SITES) (step - s.born[i] < 15 ? young : old).push(i);
    for (const i of old) draw(s.kind[i], i, ...place(i), R);
    // The one that has to go is squeezed out from under the newcomer.
    for (const i of young) {
      const k = (step + part - s.born[i]) / 15, [x, y] = place(i), [px, py] = place(s.from[i]);
      draw(s.was[i], i, x + .3 * (x - px) * k, y + .3 * (y - py) * k, R * (1 - .75 * k));
    }
    for (const i of young) newcomer(s.kind[i], i, s.from[i], (step + part - s.born[i]) / 15);
  });
}

/** An empty pond in dry ground, in a sheet of 1200 by 700. */
function pond() {
  const tile = document.createElement("canvas"), k = 2;
  tile.width = 1200 * k;
  tile.height = 700 * k;
  const c = tile.getContext("2d")!;
  c.scale(k, k);
  c.translate(600, 350);
  c.save();
  c.clip(bank);
  c.drawImage(ground("water"), -600, -350, 1200, 700);
  c.lineWidth = 34;
  c.strokeStyle = wash(C.membrane, .12);
  c.stroke(bank);
  c.lineWidth = 14;
  c.stroke(bank);
  c.restore();
  // Pebbles and grass around the edge.
  const rand = brushRandom(41);
  for (let i = 0; i < 90; i++) {
    const a = 2 * Math.PI * rand(), r = shore(a) + .04 + .07 * rand(), x = 520 * r * Math.cos(a), y = 292 * r * Math.sin(a);
    if (i % 3) {
      c.beginPath();
      c.ellipse(x, y, 4 + 5 * rand(), 3 + 3 * rand(), rand(), 0, 7);
      c.fillStyle = mix(mix(C.energy, C.machine, .5), C.paper, .5);
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = wash(C.ink, .6);
      c.stroke();
    } else for (let j = 0; j < 5; j++) line(c, `M${x + j * 2} ${y}q${j - 2} -9 ${(j - 2) * 3} ${-15 - 5 * rand()}`, mix(mix(C.energy, C.ok, .4), C.ink, .35), 1.3);
  }
  return tile;
}

export function paint(c: Pen, t: number, m: Moments) {
  const dive = m("limit", "因为原料会用完", "Supplies run out") - .45, arrive = dive + 1;
  if (t < arrive) growing(c, t, m);
  if (t < dive) return;
  // Down through the middle of the globe to one small pond on the land there.
  if (t < arrive) camera(c, W / 2, H / 2, 10 ** (2.1 * ease(t, dive, 1.3)), () => earth(c, W / 2, H / 2, 200, facing(t, m), 28));
  faded(c, ease(t, dive + .35, .55), () => c.drawImage(ground("earth"), 0, 0, W, H));
  faded(c, ease(t, dive + .3, .3), () => crowded(c, t, m, arrive));
}
