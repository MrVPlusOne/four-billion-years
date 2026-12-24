// One white point, the fan it opens, then the same event all over the dish.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium } from "../cells";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { letter } from "../molecules";
import { palm } from "../development/tiny-palms";
import { band, dish, first, wine } from "./plate-art";

function moments(m: Moments) {
  const p = (zh: string, en: string) => m("plate", zh, en);
  const d = (zh: string, en: string) => m("tendays", zh, en);
  return {
    start: m("plate"),
    change: p("改自己的字母", "Their letters change"), pass: p("改了，就传给后代", "and whatever changes"),
    dish: p("看这个培养皿", "Look at this dish"),
    length: p("有一米二长", "four feet long"),
    bacteria: p("细菌从两头", "Bacteria grow"),
    middle: p("越往中间", "The closer to the middle"),
    antibiotic: p("抗生素越浓", "the stronger the antibiotic"),
    centre: p("正中间的", "Right in the middle"),
    times: p("浓了三千倍", "three thousand times"),
    // The start of the question shares a character offset with the end
    // of the last sentence. Two marks inside it give the start after the pause.
    ask: 2 * p("到得了中间吗", "they ever reach") - p("了中间吗", "y ever reach"),
    answer: m("tendays"),
    line: d("长到一道线", "They come to a line"),
    stop: d("停住了", "and stop"),
    copy: d("可细菌抄自己", "But when bacteria"),
    mistake: d("总会抄错", "there are always mistakes"),
    millions: d("千千万万个里头", "Among millions"),
    one: d("碰巧有一个", "there happens to be one"),
    cross: d("它过了线", "It gets across"),
    spread: d("铺开一大片", "and spreads out"),
    next: d("到了下一道线", "At the next line"),
    again: d("再来一回", "it happens again"),
    nobody: d("没有谁教它们", "Nobody taught them"),
    evolution: d("这就是进化", "That's evolution"),
    ten: d("十天，就能", "in ten days"),
  };
}
type When = ReturnType<typeof moments>;

function phase(t: number, w: When) {
  // Almost steady motion in each burst, then an absolute stop.
  const run = (from: number, to: number) => {
    const k = clamp((t - from) / (to - from));
    return k * .66 + ease(k, 0, 1) * .34;
  };
  return .4 * run(w.bacteria, w.middle + .4)
    + .11 * run(w.middle + .4, w.ask) + .06 * run(w.ask, w.answer)
    + .43 * run(w.line - .22, w.stop)
    + .14 * run(w.cross, w.spread) + .86 * run(w.spread, w.next + .14)
    + run(w.again, w.nobody + .15)
    + run(w.nobody + .28, w.evolution)
    + run(w.evolution, w.ten)
    + 2 * run(w.ten, w.ten + 1.72);
}

// The letter moves with the two copies of the loop during fission.
export function inheritance(c: Pen, t: number, change: number, divide: number, width: number) {
  bacterium(c, 0, 0, width, { t, pinch: divide });
  const copy = clamp(divide / .35);
  const spacing = (.5 + .27 * divide + .05 * clamp((divide - .88) / .12)) * copy * width / 2;
  for (const side of [-1, 1]) {
    faded(c, side < 0 ? 1 : ease(copy, .53, .47), () => {
      const x = side * spacing;
      const r = .082 * width;
      dot(c, x, 0, r, C.paper);
      ring(c, x, 0, r, r, change, C.selfish);
      const style = { size: .108 * width, weight: 740, halo: false };
      say(c, "A", x, 0, { ...style, alpha: 1 - ease(change, 0, .5) });
      say(c, "G", x, 0, { ...style, color: wine, alpha: ease(change, .5, .5) });
    });
  }
}

function table(c: Pen, t: number, overhead: number) {
  c.drawImage(cached("table", () => plate(960, 540, q => {
    const rng = brushRandom(606);
    q.drawImage(ground("earth"), 0, 0, 960, 540);
    bloom(q, 168, 334, 613, 270, C.energy, .16, 58);
    for (let j = 0; j < 120; j++) {
      const x = rng() * 1097 - 270, y = rng() * 540;
      line(q, `M${x} ${y}q158 4 ${rng() * 625} 0`, wash(C.inkSoft, .13 * rng()), .45 + rng());
    }
    const apron = new Path2D("M0 481H960V540H0Z");
    fill(q, apron, mix(C.machine, C.paper, .47));
    grain(q, apron, .41);
    line(q, "M0 481H960M0 493H960", C.inkSoft, 2);
  })), 0, 0, 960, 540);
  c.save();
  c.translate(719 + 4 * Math.sin(t), 473 + 165 * overhead);
  c.rotate(-.54);
  palm(c, true, .192);
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const w = moments(m), growth = phase(t, w);
  const reveal = ease(t, w.dish, .69);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  faded(c, ease(t, w.start, .58) * (1 - reveal), () => {
    c.translate(480, 263 + 5 * Math.sin(.89 * t));
    c.rotate(-.12);
    inheritance(c, t, ease(t, w.change, .54), ease(t, w.pass, Math.max(.92, w.dish - w.pass - .67)), 521);
  });
  if (!reveal) return;
  c.save();
  c.globalAlpha *= reveal;
  c.drawImage(ground(), 0, 0, 960, 540);
  const overhead = ease(t, w.length + .35, 1.77);
  faded(c, 1 - overhead, () => table(c, t, overhead));

  // The stage moves the paper 212 units as the choices arrive. Keep
  // the whole dish, including the two white shores, beside the question.
  const slide = ease(t, w.ask, .7) * (1 - ease(t, w.answer - .1, .6));
  const small = ease(t, w.ask - 1.65, 1.92) * (1 - ease(t, w.answer, 1.64));
  // Keep the magnification changing at a nearly even rate through the zoom.
  const move = (at: number, seconds: number) => .5 - .5 * Math.cos(Math.PI * clamp((t - at) / seconds));
  const opening = 1 - overhead;
  const inspect = move(w.copy, 1.64) * (1 - move(w.again + .08, 2.12));
  const cx = 480 - 246 * small + 212 * slide;
  const cy = lerp(304, 273, small);
  const far = 1.38 - .68 * small;
  const scale = far * (4.6 / far) ** inspect;
  const across = (scale - far) / (4.6 - far);
  const x = lerp(cx - 300 * far, 292 - band * 4.6, across);
  const sy = scale * (1 - .56 * opening);
  const y = lerp(cy - (150 - first) * far, 264, inspect) - first * sy - 12 * opening;

  c.save();
  c.translate(x, y);
  c.transform(scale, 0, -.16 * opening, sy, 24 * opening, 0);
  faded(c, opening, () => {
    const rim = "M-8 290H608V336Q608 344 596 344H4Q-8 344-8 336Z";
    fill(c, rim, mix(C.water, C.machine, .41));
    line(c, rim, C.inkSoft, 1.6);
    line(c, "M-5 317H606M-3 338H604", C.card, 3.4);
  });
  const tip = dish(c, growth, clamp((t - w.middle) / (w.antibiotic - w.middle + 1.1)));
  c.restore();
  const tipY = y + first * sy;
  faded(c, during(t, w.bacteria + .31, w.antibiotic, .46), () => {
    const u = x + tip * scale * .57;
    line(c, `M${u} ${tipY}l75 -38h43`, C.card, 2);
    dot(c, u, tipY, 4, C.energy);
    say(c, tr("细菌", "Bacteria"), u + 132, tipY - 38,
      { size: 30, weight: 650, color: C.card, halo: false, align: "left" });
  });
  faded(c, during(t, w.length, w.middle + .15), () => {
    const length = ease(t, w.length, .71);
    const h = y - 47;
    drawn(c, `M66 ${h + 16}V${h}H400`, 351, length, C.ink, 2.1);
    drawn(c, `M894 ${h + 16}V${h}H560`, 351, length, C.ink, 2.1);
    say(c, tr("1.2 米", "4 feet"), 480, h, { size: 38, weight: 670 });
  });
  concentration(c, t, w, cx, y, scale);
  closeUp(c, t, w, x + band * scale, tipY, scale, x + tip * scale);
  // At outline five the first fan touches the strongest band. The
  // fronts continue spreading within it for the rest of that day.
  const arrived = ease(t, w.ten, .58);
  const time = during(t, w.answer, w.copy, .48) + ease(t, w.again + 2.14, .57);
  faded(c, time, () => {
    const day = Math.min(10, Math.floor(2 * growth + .0001));
    const elapsed = tr("第 " + day + " 天", "Day " + day);
    say(c, t < w.copy ? tr("约 10 天", "About 10 days") : elapsed, cx - arrived * 88, y - 43,
      { size: 36, weight: 680 });
    say(c, tr("到了", "There"), cx + 125 - 29 * arrived, y - 43, { size: 38, weight: 720, color: wine, alpha: arrived });
    ring(c, cx - band * scale / 2, y + 150 * scale, 42, 42, arrived, C.energy);
  });
  c.restore();
}

function concentration(c: Pen, t: number, w: When, cx: number, y: number, scale: number) {
  const words = during(t, w.antibiotic, w.answer + .43);
  const amount = ease(t, w.times, .4);
  faded(c, words, () => {
    const top = y - 43;
    const h = band * scale;
    const colour = mix(C.ink, wine, amount);
    for (const side of [-1, 1]) faded(c, ease(scale, .93, .4), () => {
      c.save();
      c.translate(cx, top);
      c.scale(side, 1);
      const p = new Path2D();
      p.moveTo(4.5 * h, 12);
      for (let i = 3; i > 0; i--) {
        p.lineTo((i + .5) * h, 12 - 8 * (3 - i));
        p.lineTo((i + .5) * h, 12 - 8 * (4 - i));
      }
      p.lineTo(87, -12);
      drawn(c, p, 4 * h + 42, ease(t, w.antibiotic, .92), colour, 2.4);
      c.restore();
    });
    say(c, tr("抗生素", "Antibiotic"), cx, top, { size: 29, weight: 620, alpha: 1 - ease(t, w.centre, .55) });
    say(c, "×3000", cx, top - 3, { size: 44, weight: 710, alpha: amount, color: wine });
    faded(c, ease(t, w.centre, .45), () => {
      line(c, `M${cx} ${y - 20}v16`, colour, 2.4);
      dot(c, cx, y - 4, 3.1, colour);
    });
  });
}

const mark = mix(C.energy, C.paper, .41);

// Inside the magnifier the two copies dwindle into a field of other cells.
// Both loose letters point to the same place on their respective loops.
function copies(c: Pen, t: number, w: When) {
  const pinch = ease(t, w.copy + .62, w.mistake - w.copy + .39);
  const error = ease(t, w.mistake, .48);
  const retreat = ease(t, w.millions + .48, Math.max(.8, w.one - w.millions - .2));
  const size = lerp(1, .117, retreat);
  c.scale(size, size);
  const rod = cached("crowd", () => plate(120, 52, p => bacterium(p, 60, 26, 110)));
  faded(c, .77, () => {
    for (let i = 0; i < 178; i++) {
      const r = Math.sqrt(1.83 + i * .31) * 240 + 13 * Math.sin(i * 8.2);
      if (size * (r - 120) > 205) break;
      const a = i * 2.39996 + .016 * Math.sin(i * 31);
      c.save();
      c.translate(r * Math.cos(a), r * Math.sin(a));
      c.rotate(i * 8.4 + 1.4 * Math.sin(i * 35.4) + .18 * Math.sin(i + t * .6));
      c.drawImage(rod, -93, -40, 186, 80);
      c.restore();
    }
  });
  bacterium(c, 0, 26, 237, { t, pinch });
  const before = 1 - ease(pinch, .08, .26);
  faded(c, before, () => {
    line(c, "M0 9V-53", C.ink, 1.6);
    letter(c, 0, -89, 56, { base: "A" });
  });
  faded(c, error * (1 - ease(retreat, 0, .45)), () => {
    for (const x of [-96, 96]) {
      line(c, `M${x} 11V-53`, C.ink, 1.6);
      letter(c, x, -89, 56, { base: x < 0 ? "A" : "G", highlight: x > 0 ? 1 : 0 });
    }
  });
}

function magnifier(c: Pen, x: number, y: number, show: number, size: number, paint: () => void) {
  faded(c, show, () => {
    const cx = lerp(x, 652, size), cy = lerp(y, 263, size);
    line(c, `M${x} ${y}L${cx} ${cy}`, C.paper, 1.8);
    dot(c, x, y, 5.8, C.paper);
    c.translate(cx, cy);
    c.scale(size, size);
    dot(c, 0, 0, 213, C.paper);
    c.strokeStyle = C.ink;
    c.lineWidth = 2;
    c.stroke();
    dot(c, 0, 0, 205, C.water);
    c.strokeStyle = C.inkSoft;
    c.lineWidth = 1;
    c.stroke();
    c.clip();
    c.drawImage(ground("water"), -480, -270, 960, 540);
    paint();
  });
}

function closeUp(c: Pen, t: number, w: When, x: number, y: number, scale: number, tip: number) {
  const size = 1 - ease(t, w.one, .58);
  magnifier(c, x, y, size * ease(t, w.copy + .38, .57), size, () => copies(c, t, w));
  const markPoint = (u: number, from: number, to: number) => faded(c, during(t, from, to, .28), () => {
    const k = ease(t, from, .49), r = 47 + 1.8 * Math.sin((t - from) * 3.1);
    for (const dr of [-1.6, 1.6]) ring(c, u, y, r + dr, r + dr, k, C.ink);
    ring(c, u, y, r, r, k, mark);
    dot(c, u - 11, y, 11.3, C.membrane);
    dot(c, u - 11, y, 8.5, C.card);
  });
  markPoint(tip, w.one + .42, w.cross + .73);
  markPoint(x + band * scale, w.next + .02, w.again + .4);
}
