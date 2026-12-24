// Spend a fixed amount of energy twice. Lift one piece out of the litter
// on the island and put that very piece into repairs.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { hawk } from "../dimensions/griffin-art";
import type { Moments } from "../film";
import { C, cached, camera, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { curledYoung } from "./island-art";
import { skinTip } from "./siblings-art";
import { winter } from "./repairs-winter";
import { branches } from "./repairs-shore";

const umber = mix(C.proton, C.ink, .66), honey = mix(C.energy, C.ink, .44);
const pine = mix(C.ok, C.ink, .46), tide = mix(C.membrane, C.ok, .34);
const { sin, cos, PI } = Math;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("goodenough", zh, en);
  return {
    cost: at("也要花力气", "cost energy"), danger: at("说不定明天", "If you might"),
    enough: at("那就修到够用", "you fix things"), rest: at("省下来的", "spend the rest"),
    litter: at("趁早多生", "having more young"), island: at("岛上没什么", "On an island"),
    next: at("明年还能生", "there's next year"), again: at("后年还能生", "and the year after"),
    fewer: at("每一窝少生一点", "slightly fewer"), mend: at("把身体修好", "keep your body"),
    flight: at("会飞的蝙蝠", "Bats can fly"), old: m("notraitor"),
  };
}
type Plan = ReturnType<typeof plan>;

// A low wooded island, and the same forest running off the mainland edge.
function coast(island: boolean) {
  return plate(268, 171, c => {
    const rand = brushRandom(island ? 182 : 27);
    for (let i = 0; i < 6; i++) {
      bloom(c, 64 + 28 * i, 126, 54, 20, tide, .25, 61 + i);
      bloom(c, 133, 79, 95, 39, C.energy, .08, 47 + i);
    }
    const path = new Path2D(island
      ? "M27 118Q56 102 88 106Q145 91 187 104Q222 105 243 119Q192 127 149 125T27 118Z"
      : "M-5 83Q93 61 137 92.185 107 201 111L219 118L187 121L172 128Q99 133-8 122Z");
    fill(c, path, mix(C.energy, C.paper, .52));
    line(c, path, umber, 1.2);
    for (let i = 0; i < 96; i++) {
      const x = island ? 39 + rand() * 185 : rand() * 193;
      const h = (island ? sin((x - 38) / 190 * PI) : 1 - x / 205) ** .65;
      const y = 114 - 16 * rand() * h;
      const top = y - h * (20 + 47 * rand());
      const colour = mix(pine, C.energy, rand() * .39);
      line(c, `M${x} ${y}l${4 * rand() - 2} ${top - y}`, umber, 1.3);
      bloom(c, x, top, 6 + h * 13, 5 + h * 12, colour, .89, 33 + i);
      bloom(c, x, top - 4, 5 + h * 8, 5, C.energy, .21, 91 + i);
    }
    for (let j = 0; j < 85; j++) {
      const x = 6 + 207 * rand(), y = 130 + 13 * rand();
      line(c, `M${x} ${y}q10 -1 ${5 + 34 * rand()} 0`, wash(j % 3 ? C.paper : tide, .52), 1);
    }
    c.globalCompositeOperation = "source-atop";
    grain(c, new Path2D("M0 0H268V171H0Z"), .55);
  });
}

function token() {
  return plate(46, 46, c => {
    const disc = oval(23, 23, 19.8);
    fill(c, disc, mix(C.energy, C.paper, .15));
    c.save(); c.clip(disc);
    bloom(c, 14, 10, 21, 13, C.paper, .53, 51);
    bloom(c, 28, 36, 26, 19, C.energy, .97, 58);
    for (let j = 0; j < 7; j++) line(c, `M12 ${27 + 3 * j}l28 -13`, wash(honey, .62), 1);
    grain(c, disc, .76);
    c.restore();
    line(c, disc, honey, 1.6);
    line(c, "M8 25Q8 8 25 8", C.paper, 1.8);
  });
}

// Magnify the same patch of skin in both rows as the edges meet.
function wound(c: Pen, t: number, x: number, close: number, focus: number, island: boolean) {
  c.save();
  c.translate(x, -35);
  const frame = new Path2D();
  frame.roundRect(-91, -9, 182, 95, 12);
  c.clip(frame);
  const zoom = .95 + 1.37 * focus;
  c.scale(zoom, zoom);
  c.translate(-128, -317);
  skinTip(c, t, close);
  c.translate(128, 317);
  if (close < 1) {
    c.save();
    c.scale(1 - close, .56);
    fill(c, "M-12-12Q-7 13-8 21L1 36L8 15L12-12Z", mix(C.selfish, umber, .37));
    fill(c, "M-6-13L-3 12L1 23L5-12Z", mix(C.paper, C.selfish, .21));
    c.restore();
  }
  if (!island) faded(c, focus, () => {
    const scar = "M-5-1Q3 4 0 10T4 23";
    line(c, scar, mix(umber, C.selfish, .31), 9);
    line(c, scar, mix(C.paper, C.selfish, .19), 5.5);
    line(c, "M-5-1Q3 5 0 10T4 23", C.paper, 1.6);
  });
  c.restore();
}

function row(c: Pen, t: number, p: Plan, island: boolean, wide: number, both: number) {
  const place = island ? ease(t, p.island) : ease(t, p.danger);
  const height = 1 - both;
  const heal = ease(t, p.mend, .64);
  const fix = .43 * ease(t, p.enough, .93) + .57 * heal;
  const shift = island ? ease(t, p.fewer, Math.max(.9, p.mend - p.fewer + .42)) : 0;
  const split = island ? 1 : ease(t, Math.max(p.enough, p.cost + 2.37), .75);
  const left = 375 + shift * 24, right = 702 + shift * 24;
  const young = island ? p.next : p.litter;
  const label = { size: 25, weight: 670, halo: false };
  faded(c, place, () => {
    if (!island) {
      const glide = .73 * ease(t, p.danger, Math.max(1.83, p.rest - p.danger)) + .27 * ease(t, p.rest, p.flight - p.rest);
      c.save(); c.translate(58 + glide * 113, -89 + 20 * glide - 23 * height);
      c.rotate(1.14 + .24 * glide + .04 * sin(t * 1.6));
      hawk(c, 0, 0, 87);
      c.restore();
    }
    if (island) for (const at of [p.next, p.again]) {
      const u = (t - at) / Math.max(.9, p.again - p.next);
      faded(c, during(u, 0, 1.18, .28), () => dot(c, 71 + 141 * u, -48 - 41 * sin(PI * u), 26, C.energy));
    }
    c.drawImage(cached(island ? "isle" : "main", () => coast(island)), 0, -97, 268, 171);
    for (let j = 0; j < 8; j++) line(c, `M${18 + 26 * j + 7 * sin(t + j)} ${39 + 4 * cos(t + j * 5)}q10 -1 20 0`, C.card, 1.7);
    say(c, island ? tr("岛上", "Island") : tr("大陆", "Mainland"), 137, 81, {
      ...label, size: 29, alpha: island ? 1 : ease(t, p.cost + 1.95),
    });
  });
  const start = island ? p.island : p.cost;
  const band = -75 - 49 * height;
  // Follow a single coin out from beside the cut. The rest of the
  // budget comes into view only after there is room for the full row.
  const rise = ease(wide, .19, .81);
  faded(c, ease(t, start, .6), () => {
    for (let i = 0; i < 12; i++) {
      const move = i === 4 ? shift : 0;
      const x = 312 + 48 * i + split * ((i < 4 ? -1 : 1 - 2 * move) * 20);
      const y = band - 29 * sin(PI * move) + 2 * sin(1.3 * t + i) * (1 - split);
      const first = !island && i === 4;
      const alpha = first || island ? 1 : ease(t, p.cost + 1.83 + Math.abs(i - 4) * .041, .55);
      faded(c, alpha, () => {
        const u = first ? lerp(491, x, rise) : x;
        const v = first ? lerp(-17, y, rise) : y;
        c.drawImage(cached("coin", token), u - 23, v - 23, 46, 46);
      });
    }
  });
  faded(c, split, () => {
    const end = 461 + 48 * shift;
    c.translate(0, band + 82);
    line(c, `M272 -55H${end}`, C.ok, 3.5);
    line(c, `M${end + 38} -55H881`, C.membrane, 3.5);
  });
  wound(c, t, left, fix, heal, island);
  const number = island && shift > .5 ? 5 : 4;
  const repair = tr("修身体", "Repairs");
  say(c, split > .6 ? repair + " " + number : repair, left, 81,
    { ...label, size: lerp(15, 30, wide), color: pine });
  if (!island) say(c, tr("能量", "Energy"), lerp(491, 688, wide * wide), lerp(18, 6, wide), {
    size: lerp(14, 36, wide * wide), color: honey, weight: 680, alpha: during(t, p.cost + .16, p.litter, .49),
  });
  for (const j of [0, 2, 4, 6, 1, 3, 5, 7]) {
    const a = ease(t, young + j * .067, .58) * (island && j === 0 ? 1 - ease(t, p.fewer, .6) : 1);
    faded(c, a, () => {
      const x = 559 + 90 * Math.floor(j / 2) + (j % 2 ? 5 : 0);
      curledYoung(c, x - 43, (j % 2 ? 54 : 5) + 1.9 * sin(t * 2 + j), 86);
    });
  }
  say(c, tr("生孩子 ", "Young ") + (12 - number), right, 81, {
    ...label, size: 30, alpha: ease(t, young), color: mix(C.membrane, C.ink, .34),
  });
}

function budgets(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const wide = ease(t, p.cost, 2.18);
  const both = ease(t, p.island, 1.68);
  camera(c, lerp(375, 480, wide), lerp(275, 254, wide), lerp(3.03, 1 + .028 * (1 - both), wide), () => {
    c.translate(0, 254 - 148 * both);
    row(c, t, p, false, wide, both);
    c.translate(0, 216);
    faded(c, ease(both, .19, .81), () => row(c, t, p, true, wide, both));
  });
  say(c, tr("举个例子", "An example"), 152, 469, { size: 23, weight: 630 });
  say(c, tr("一种解释", "One explanation"), 794, 469,
    { size: 23, weight: 630 });
  say(c, tr("同样长的时间", "Same time elapsed"), 480, 469,
    { size: 24, weight: 630, alpha: ease(t, p.mend) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const dusk = ease(t, p.flight, .66), back = ease(t, p.old, .78);
  if (dusk < 1) budgets(c, t, p);
  if (dusk === 1) c.drawImage(ground(), 0, 0, 960, 540);
  if (back < 1) faded(c, dusk, () => winter(c, t, m));
  faded(c, back, () => branches(c, t, m));
}
