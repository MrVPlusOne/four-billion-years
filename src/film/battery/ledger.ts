// Weigh the two sides of the net reaction. The colour of a weight records
// mass, as in fatatoms. Follow only carbon and hydrogen across the balance:
// oxygen exchanges with water in the body.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { carbonDioxide, oxygen, water } from "../membrane";
import { bead } from "../membrane-art";
import { floor, needle, angleOf, scaleBody, sunlight } from "./scale-bathroom";
import { orange } from "./scale-inside";

const brass = mix(C.oil, C.proton, .22), bronze = mix(brass, C.ink, .59);
const steel = mix(C.machine, C.ink, .55), blue = C.membrane;
const X = W / 2, Y = 411, ARM = 259, R = 141, KG = 6.3;
const pale = mix(C.membrane, C.paper, .84);

function clock(m: Moments) {
  const at = (zh: string, en: string) => m("ledger", zh, en);
  return {
    start: m("ledger"), breathe: at("吸进来的氧", "the oxygen"),
    fat: at("十公斤脂肪", "ten kilos of fat"), air: at("二十九公斤氧", "twenty-nine kilos"),
    out: at("出去的", "What goes out"), gas: at("二十八公斤", "twenty-eight kilos"),
    hydrogen: at("还有十一公斤水", "And eleven kilos"), wet: at("十一公斤水", "eleven kilos of water"),
    add: at("两边一加", "Add up both sides"),
    sum: at("三十九公斤", "thirty-nine kilos"), room: at("只是平时", "It's just that"),
    wind: at("吸进来的气", "the air they breathe"), end: m.end("ledger"),
  };
}
type Clock = ReturnType<typeof clock>;

// ---------- A brass shop balance. The pan posts stay upright on two parallel beams. ----------

function metal(c: Pen, path: string, colour: string, x: number, y: number, w: number, h: number) {
  const shape = new Path2D(path);
  fill(c, shape, mix(colour, C.paper, .21));
  c.save();
  c.clip(shape);
  bloom(c, x + w * .77, y + h * .87, w * .65, h * .56, mix(colour, C.ink, .49), .66, 17);
  bloom(c, x + w * .31, y + h * .17, w * .38, h * .36, C.paper, .42, 11);
  grain(c, shape, .52);
  const cuts = new Path2D();
  for (let i = x; i <= x + w + h; i += 3.9) {
    cuts.moveTo(i, y + .63 * h);
    cuts.lineTo(i - .24 * h, y + h);
  }
  hatch(c, shape, cuts, wash(C.ink, .31));
  c.restore();
  line(c, shape, mix(colour, C.ink, .76), 1.8);
}

function stand() {
  return plate(800, 267, c => {
    c.translate(400, 140);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      metal(c, "M250 89H320L315 110Q284 114 255 110Z", steel, 250, 89, 70, 25);
      c.restore();
    }
    metal(c, "M-353 97Q-348 74-313 74H313Q348 74 353 97Z", steel, -353, 74, 706, 23);
    line(c, "M-338 89H338", brass, 2.5);
    line(c, "M-303 80H301", wash(C.paper, .6), 1);
    metal(c, "M-93 77Q-33 70-25 17L-16-88H16L25 17Q33 70 93 77Z", brass, -93, -88, 186, 165);
    metal(c, "M-78-111Q0-148 78-111L57-63Q0-90-57-63Z", brass, -78, -135, 156, 78);
    fill(c, "M-69-108Q0-140 69-108L54-72Q0-96-54-72Z", C.paper);
    for (let i = -5; i <= 5; i++) {
      c.save();
      c.rotate(i * .112);
      line(c, `M0 -121v${i === 0 ? 32 : i % 2 ? 14 : 8}`, i === 0 ? C.selfish : C.ink, i === 0 ? 3.7 : 1.6);
      c.restore();
    }
  });
}
function beam() {
  return plate(574, 56, c => {
    c.translate(287, 28);
    metal(c, "M-263-7L-43-14Q0-29 43-14L263-7V7L43 14Q0 29-43 14L-263 7Z", steel, -263, -17, 526, 34);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      fill(c, "M41-8L227-3V2L41 8Z", bronze);
      line(c, "M41-7L227-2", brass, 1.7);
      line(c, "M41 8L227 3", wash(C.paper, .55), 1.2);
      c.restore();
    }
  });
}
function pan() {
  return plate(366, 120, c => {
    c.translate(183, 55);
    metal(c, "M-17-24H17L9 46H-9Z", brass, -17, -24, 34, 70);
    metal(c, "M-177-49C-157-20-97-26-37-25L-22-14H22L37-25C97-26 157-20 177-49Z", brass, -177, -49, 354, 35);
    line(c, "M-166-45H166M-31-23H31", bronze, 2);
    line(c, "M-154-40H154", wash(C.paper, .7), 1.4);
  });
}

function balance(c: Pen, tilt: number) {
  c.save();
  c.translate(X, Y);
  c.drawImage(cached("pedestal", stand), -400, -140, 800, 267);
  const angle = -Math.asin(tilt / ARM);
  // The indicator pivots with the beam. A small motion is easy to see against the red zero.
  c.save();
  c.rotate(angle);
  fill(c, "M-6 0L-2-98L0-115L2-98L6 0Z", C.ink);
  c.drawImage(cached("beam", beam), -287, -28, 574, 56);
  c.restore();
  c.save();
  c.translate(0, 34);
  c.rotate(angle);
  line(c, "M-259 0H259", steel, 10);
  line(c, "M-259-2H259", C.machine, 2);
  c.restore();
  for (const side of [-1, 0, 1]) {
    const x = side * ARM * Math.cos(angle), y = -side * tilt;
    if (side) c.drawImage(cached("pan", pan), x - 183, y - 55, 366, 120);
    for (const dy of [0, 34]) {
      const r = dy ? 8 : side ? 11 : 17;
      dot(c, x, y + dy, r, C.ink);
      dot(c, x, y + dy, r - 2, brass);
      dot(c, x, y + dy, r * .52, bronze);
      line(c, `M${x - r * .28} ${y + dy + r * .24}l${r * .56} ${-r * .48}`, C.paper, 1.3);
    }
  }
  c.restore();
}

// ---------- Weights. A kilo always takes the same height. ----------

function cylinder(kg: number, fromFat: number) {
  const h = KG * kg;
  return plate(R * 2 + 8, h + 26, c => {
    c.translate(R + 4, h + 13);
    const body = new Path2D(`M${-R} 0V${-h}q${R} -18 ${R * 2} 0V0q${-R} 18 ${-R * 2} 0Z`);
    c.save();
    c.clip(body);
    const split = -R + 2 * R * fromFat / kg;
    for (const [x, w, ink] of [[-R, split + R, C.oil], [split, R - split, blue]] as const) {
      if (!w) continue;
      c.save();
      c.beginPath();
      c.rect(x, -h - 12, w, h + 24);
      c.clip();
      fill(c, body, mix(ink, C.paper, .48));
      bloom(c, x + w * .2, -h * .64, w * .56, h * .69, ink, .38, 23);
      bloom(c, x + w, -h * .3, w * .27, h, mix(ink, C.ink, .19), .53, 31);
      c.restore();
    }
    bloom(c, -19, -.51 * h, R * .84, h * .55, C.paper, .68, 52);
    fill(c, `M${-R} ${-h}q${R} -18 ${2 * R} 0q${-R} 18 ${-2 * R} 0Z`, wash(C.card, .41));
    line(c, `M${-R} ${-h}q${R} 18 ${2 * R} 0M${-R} -6q${R} 18 ${2 * R} 0`, wash(C.ink, .47), 1.2);
    grain(c, body, .47);
    for (const d of [-1, 1]) {
      const strokes = new Path2D();
      for (let i = -h; i < 2; i += 3.4) {
        strokes.moveTo(d * R, i);
        strokes.lineTo(d * (R - 9 - 7 * Math.sin(i / 9)), i + 4);
      }
      hatch(c, body, strokes, wash(C.ink, .53));
    }
    c.restore();
    line(c, body, C.inkSoft, 2);
  });
}

function weight(c: Pen, x: number, base: number, kg: number, fat: number, k: number) {
  if (k <= 0) return;
  const h = kg * KG;
  c.drawImage(cached(`weight-${kg}`, () => cylinder(kg, fat)), x - R - 4, base - (h + 13) * k, R * 2 + 8, (h + 26) * k);
}

const kilos = (n: number) => tr(`${n} 公斤`, `${n} kg`);
function weigh(c: Pen, t: number, p: Clock) {
  const fat = ease(t, p.fat, .64), air = ease(t, p.air, 1.16), gas = ease(t, p.gas, .91), wet = ease(t, p.wet, .7);
  const tilt = 12 * fat + 14 * air - 17 * gas - 9 * wet
    + 4 * Math.sin(9 * (t - p.add)) * ease(t, p.add, .27) * (1 - ease(t, p.add + .33, .82));
  const span = Math.sqrt(ARM ** 2 - tilt ** 2), left = X - span, right = X + span;
  const a = Y - 55 + tilt, b = Y - 55 - tilt, top = a - 29 * KG * air;
  balance(c, tilt);
  weight(c, left, a, 29, 0, air);
  weight(c, left, top, 10, 10, fat);
  weight(c, right, b, 28, 8.4, gas);
  weight(c, right, b - 28 * KG, 11, 1.6, wet);
  const substance = (text: string, x: number, y: number, k: number) =>
    say(c, text, x, y, { size: 26, weight: 600, alpha: k, halo: false });
  const number = (n: number, x: number, y: number, k: number, size = 42) =>
    say(c, kilos(n), x, y, { size, weight: 700, alpha: k, halo: false });
  const short = (n: number, name: string, x: number, y: number, k: number) => {
    number(n, x, y, k, 32);
    substance(name, x + 87, y, k);
  };
  const tall = (n: number, name: string, x: number, base: number, k: number) => {
    const visible = ease(k, .53, .37);
    number(n, x, base - 68, visible);
    substance(name, x, base - 22, visible);
  };
  short(10, tr("脂肪", "Fat"), left - 61 + 18 * ease(t, p.hydrogen, .92), top - 26, ease(fat, .51, .45));
  short(11, tr("水", "Water"), right + 1, b - 28 * KG - 30, ease(wet, .51, .45));
  tall(29, tr("氧气", "Oxygen"), left, a, air);
  tall(28, tr("二氧化碳", "Carbon dioxide"), right, b, gas);

  const incoming = ease(t, p.breathe, .58), x = lerp(478, left, ease(t, p.air + .34, 1.08)), y = lerp(149, a - 130, air);
  faded(c, incoming, () => oxygen(c, x, y + 2 * Math.sin(2 * t), lerp(65, 26, air), { angle: -.23 + .15 * Math.sin(t) }));
  const count = ease(t, p.sum, .49);
  for (const u of [left, right]) number(39, u, 62, count, 52);
  say(c, "=", X, 62, { weight: 700, size: 54, alpha: count, halo: false });
  fragment(c, t, p, left + 97, top - 29, right, b);
}

/** Gentle acceleration without rushing through the gap between pans. */
function travel(t: number, a: number, b: number) {
  return .5 - .5 * Math.cos(Math.PI * clamp((t - a) / (b - a)));
}

/** Pull a carbon and its two hydrogens out of the fat chain, one into each product. */
function fragment(c: Pen, t: number, p: Clock, x: number, y: number, right: number, b: number) {
  const arrive = p.gas + .94, across = travel(t, p.out, arrive);
  const near = Math.sin(Math.PI * across);
  const cx = lerp(x, right, across), cy = lerp(y + 7, b - 127, across) + 25 * near;
  const r = 17 + 9 * across + 13 * near;
  const split = travel(t, p.hydrogen, p.add + .19), lift = Math.sin(split * Math.PI);
  const ox = right - 95, oy = b - 28 * KG - 34;
  const hx = lerp(x, ox, split), hy = lerp(y - 12, oy + .72 * 22, split) - 53 * lift;
  const hr = 9 + (22 * .62 - 9) * split + 13 * lift;
  faded(c, ease(t, p.fat + .3, .4), () => {
    for (const d of [-1, 1]) {
      const end = x + d * 31;
      if (across < .08) {
        const bond = wash(C.ink, 1 - across / .08);
        line(c, `M${cx} ${cy}L${x + d * 15} ${y - 12}M${cx} ${cy}L${end} ${y + 18}`, bond, 2.3);
      }
      faded(c, 1 - ease(across, .02, .17), () => bead(c, end, y + 18, 7, C.inkSoft));
      if (split < 1) bead(c, hx + d * (lerp(15, 22 * .95, split) + 13 * lift), hy, hr, pale);
    }
    const bind = ease(t, p.gas, arrive - p.gas);
    if (bind < 1) {
      faded(c, bind ** .45, () => {
        for (const d of [-1, 1]) bead(c, cx + d * lerp(95, 39, bind), cy - 52 * (1 - bind), 26, C.selfish);
      });
      bead(c, cx, cy, r * .94, orange(), "C");
    } else {
      carbonDioxide(c, right, b - 127, 26, { carbon: orange() });
      say(c, "C", right, b - 126, { size: 28, weight: 700, color: C.card, halo: false });
    }
    if (split < 1) faded(c, split, () => bead(c, ox, oy, 22, C.selfish));
    else water(c, ox, oy, 22);
  });
}

// ---------- Air passing over the empty scale ----------

function bathroom(c: Pen, t: number, p: Clock) {
  const breath = clamp((t - p.wind + 1.4) / (p.end - p.wind + 2.4));
  camera(c, X, 296, .96, () => {
    floor(c);
    sunlight(c, 720, -160, mix(C.energy, C.paper, .5));
    scaleBody(c);
    needle(c, angleOf(52), 0, 0);
  });
  const rand = brushRandom(163);
  const centre = (x: number) => 253 + 44 * Math.sin(x / 155 + .62 - breath);
  const cloud = 1410 * breath - 220;
  for (let i = 0; i < 5; i++) {
    const path = new Path2D();
    const edge = (x: number, side: number) => centre(x) + (i - 2) * 23 + 11 * Math.sin(x / 79 + i - 4 * breath) + side * 9 * Math.sin((x - cloud + 450) * Math.PI / 900);
    for (let d = -450; d <= 450; d += 9) path.lineTo(cloud + d, edge(cloud + d, -1));
    for (let d = 450; d >= -450; d -= 9) path.lineTo(cloud + d, edge(cloud + d, 1));
    fill(c, path, wash(C.card, .54));
  }
  for (let i = 0; i < 29; i++) {
    const f = (i + .53 * rand()) / 29 - .5, x = cloud + f * 737, y = centre(x) + 36 * (i % 3 - 1 + rand() * .73);
    faded(c, .9 - Math.abs(f), () => oxygen(c, x, y, 4 + 6 * rand(), { angle: rand() * 6 + t * .7 }));
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = clock(m), room = ease(t, Math.max(p.room, p.sum + 2), .83);
  if (room < 1) {
    c.drawImage(ground(), 0, 0, W, H);
    const close = 1 - ease(t, p.start + .27, Math.min(2.65, p.fat - p.start - .2));
    camera(c, X, 270 - 72 * close, 1 + .72 * close, () => weigh(c, t, p));
  }
  faded(c, room, () => bathroom(c, t, p));
}
