// Keep the original and the first copy. They are the two we come back to.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dna } from "../molecules";
import { violin } from "./tracing-violin";

const ink = mix(C.ink, C.membrane, .19), red = mix(C.selfish, C.ink, .16);
const brass = mix(C.energy, C.ink, .36), blue = mix(C.membrane, C.ink, .14);
const straw = mix(C.energy, C.paper, .68);
type Stroke = number[][];

// The third coordinate is the pressure of the nib. Each successive tracing
// loses some of the sharp turns. The separate cross stroke drifts free.
const originalA = [
  [-143,119,2], [-130,143,6], [-96,116,8], [-36,11,8], [16,-96,7], [46,-142,7],
  [53,-119,12], [44,-46,15], [42,54,14], [53,125,12], [89,145,8], [124,120,6], [145,72,1],
];
const late = [
  [-139,83,7], [-127,118,9], [-91,97,9], [-68,-4,10], [-37,-97,11], [14,-129,9],
  [44,-85,10], [29,-24,9], [49,45,11], [37,100,10], [62,132,10], [114,110,9], [138,61,7],
];
const end = [
  [-145,8,8], [-136,73,10], [-110,82,9], [-67,35,11], [-83,-70,10], [-50,-115,10],
  [4,-60,11], [-10,37,9], [25,76,10], [94,-5,10], [70,-74,10], [88,-87,8], [146,-40,6],
];
const bar = [[-110,55,2],[-86,41,9],[-39,31,10],[34,29,8],[91,17,2]];
const loose = [[-59,129,7],[-28,112,7],[12,118,8],[62,92,7],[83,99,6]];

function between(a: Stroke, b: Stroke, k: number) {
  return a.map((point, i) => point.map((v, j) => lerp(v, b[i][j], k)));
}

// Follow the curve with a broad nib. Keep the roughness attached to
// the paper as the pen advances.
function stroke(c: Pen, path: Stroke, progress: number, color: string) {
  const n = (path.length - 1) * 14, count = Math.ceil(n * clamp(progress));
  if (!count) return;
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const j = Math.min(path.length - 2, Math.floor(i / 14)), f = i / 14 - j;
    const a = path[Math.max(0, j - 1)], b = path[j], d = path[j + 1], e = path[Math.min(j + 2, path.length - 1)];
    return b.map((v, k) => v + .5 * f * (d[k] - a[k] + f * (2 * a[k] - 5 * v + 4 * d[k] - e[k] +
      f * (3 * (v - d[k]) + e[k] - a[k]))));
  });
  const shape = new Path2D(), rand = brushRandom(1451);
  for (const side of [1, -1]) {
    for (let j = 0; j <= count; j++) {
      const i = side > 0 ? j : count - j, [x, y, r] = points[i];
      const a = points[Math.max(i - 1, 0)], b = points[Math.min(count, i + 1)];
      const theta = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const w = side * (r + .87 * (rand() - .5));
      shape.lineTo(x + w * Math.sin(theta), y - w * Math.cos(theta));
    }
  }
  shape.closePath();
  fill(c, shape, color);
  grain(c, shape, .51);
  line(c, shape, color, 1.2);
  const [x, y, r] = points[count];
  dot(c, x, y, r * .92, color);
}

function writing(c: Pen, copy: number, plain: boolean, progress: number, color = ink) {
  const first = clamp(progress / .75), second = clamp((progress - .76) / .24);
  if (plain) {
    const lean = 13 * Math.sin(copy * 2), foot = 116 + 7 * Math.sin(copy);
    stroke(c, [[-foot,143,10],[-56,-10,11],[lean,-139,11]], first * 2, color);
    stroke(c, [[lean,-139,11],[67,28,12],[foot,143,11]], first * 2 - 1, color);
    stroke(c, [[-69,36,10],[72,33+lean,9]], second, color);
    return;
  }
  const mark = copy <= 30 ? between(originalA, late, Math.sqrt(copy / 30)) : between(late, end, (copy - 30) / 70);
  stroke(c, mark, first, color);
  stroke(c, between(bar, loose, copy / 100), second, color);
}

function paper(c: Pen, warm: boolean, stack: number) {
  const page = "M-207-208Q-85-205 44-211L151-209L207-212L205 8L209 193Q202 210 179 208L-204 212L-208 68Z";
  const sheet = cached(warm ? "original" : "copy", () => plate(426, 434, p => {
    p.translate(213, 217);
    const edge = new Path2D(page);
    fill(p, edge, warm ? mix(straw, C.paper, .55) : C.card);
    p.save(); p.clip(edge);
    bloom(p, 159, -143, 165, 283, warm ? C.energy : C.machine, warm ? .18 : .07, 16);
    bloom(p, -98, 84, 214, 165, C.card, .63, 11);
    bloom(p, -110, 183, 121, 62, straw, .28, 29);
    grain(p, edge, .13);
    p.restore();
    line(p, edge, warm ? wash(brass, .62) : wash(C.inkSoft, .52), 2.4);
    line(p, "M180 208Q199 205 209 186L204 205Z", wash(brass, .45), 1.4);
  }));
  for (let i = stack; i >= 0; i--) {
    c.save();
    c.rotate(i * .025);
    c.drawImage(sheet, -213 + i * 4, -217 + i * 4, 426, 434);
    c.restore();
  }
}

function desk(c: Pen, t: number) {
  c.drawImage(cached("desk", () => plate(W, H, p => {
    p.drawImage(ground(), 0, 0, W, H);
    bloom(p, 316, 332, 560, 360, C.energy, .11, 9);
    bloom(p, 863, 34, 261, 414, C.machine, .11, 8);
    const shade = new Path2D("M0 0H246L0 346ZM960 540H752L960 180Z");
    fill(p, shade, wash(C.machine, .08));
    grain(p, shade, .11);
  })), 0, 0, W, H);
  bloom(c, 418 + 98 * Math.sin(.24 * t), 90, 346, 191, C.card, .42, 5);
}

function pages(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("tracing", zh, en);
  const start = m("tracing"), tryIt = at("试试看", "Let's try"), first = at("第一个，描", "The first traces");
  const next = at("第二个", "Each of the others"), run = at("一个接一个", "traces the one before");
  const finish = at("描到最后", "By the end"), change = at("换个办法", "Now do it another way");
  const read = at("先认出来", "First recognize"), write = at("再自己写", "Then write");
  const repeat = at("传一百遍", "A hundred times"), still = at("它还是 A", "it's still an A");
  const tail = at("可奶奶", "But the little"), gone = at("第一回就丢了", "was gone");
  const long = at("想传得久", "If you want"), letters = at("就得先变成字母", "turn it into letters");
  const left = at("就总有些东西", "there's always something");
  const pair = ease(t, tryIt, Math.max(1.55, first - tryIt));
  const peel = (a: number, b: number) => 1 - ease(t, lerp(a, b, .59), .41 * (b - a));
  const hundredth = lerp(repeat, still, .45);
  const detail = Math.max(tail, hundredth + 1.97);
  const wide = ease(t, next - .22, Math.max(1.6, run - next));
  const lower = ease(t, change, 1.6), compare = ease(t, detail, 1.6);
  const single = ease(t, left + .25, 1.58);
  const scale = lerp(lerp(lerp(1.1, .88, pair), .38, wide), .89 + .21 * single, compare);
  const x = lerp(lerp(480 - 212 * (1 - peel(first, next)), 123, wide), 259 + 221 * single, compare);
  const pitch = 477 * scale;
  desk(c, t);
  // Show the first two passes in full, then sampled sheets in the pile.
  // A tracing begins over its source and peels away. A rewrite starts
  // in the clear, so that there is no line underneath it to follow.
  const samples = [0, 1, 2, 30, 100];
  const tracing = [start, first, next, run, finish];
  const traceTime = [tryIt - start - .5, .59 * (next - first), .59 * (run - next), .6, .6];
  const slips = [0, peel(first, next), peel(next, run), 0, 0];
  const copies = [change + .44, write, repeat, lerp(repeat, still, .23), hundredth];
  const copyTime = [.8, repeat - write, .44, .44, .44];
  const angles = [-.04, .028, -.025, .02, -.012];

  function row(plain: boolean, y: number) {
    samples.forEach((n, i) => {
      const anchor = plain ? copies[i] : tracing[i];
      const duration = plain ? copyTime[i] : traceTime[i];
      const slip = plain ? 0 : slips[i];
      const show = !plain && !i ? 1 : ease(t, anchor, i ? .27 : .63);
      const u = x + (i - slip) * pitch;
      if (u > W + 220 * scale || !show) return;
      const leave = detail + (4 - i) * .17;
      const a = i > 1 ? 1 - ease(t, leave, .54) : plain && i ? 1 - ease(t, letters, .54) : 1;
      faded(c, a * show, () => {
        c.save();
        c.translate(u, y - 14 * (1 - show));
        c.scale(scale, scale);
        c.rotate(lerp(angles[i], angles[Math.max(0, i - 1)], slip));
        paper(c, !i, i > 2 ? 3 : 0);
        if (slip) faded(c, .21 * slip, () => writing(c, i - 1, false, 1));
        const progress = !i && plain ? 1 : clamp((t - anchor) / Math.max(.25, duration));
        // The last two piles accumulate the intervening tracings.
        // Each new sheet differs by a single step from its source.
        const cursor = i === 3 ? lerp(3, 30, clamp((t - run) / (finish - run)))
          : lerp(31, 100, clamp((t - finish) / Math.max(1, change - finish - .47)));
        const copy = !plain && i > 2 ? Math.floor(cursor) : n;
        writing(c, copy, plain && !!i, progress);
        if (plain && !i) {
          const see = ease(t, read, .69) * (1 - ease(t, write, .7));
          faded(c, see, () => ring(c, 0, 0, 178, 181, see, blue));
          const notice = ease(t, detail + .58, .82);
          faded(c, (1 - single) * notice, () => {
            const flick = "M65 140Q99 166 139 87L145 72";
            line(c, flick, wash(C.energy, .38), 27);
            stroke(c, originalA.slice(9), 1, red);
          });
        }
        if (plain && i === 1) {
          const lost = ease(t, gone, .62);
          faded(c, lost, () => {
            c.setLineDash([8, 8]);
            line(c, "M119 141Q155 143 175 78", wash(red, .68), 6);
          });
        }
        c.restore();
        if (!i) return;
        const until = plain && i === 1 ? long : detail;
        const numbers = ease(t, anchor + duration * .33, .3) * ease(1 - slip, .18, .79) * (1 - ease(t, until, .43));
        say(c, String(!plain && i > 2 ? copy : n), u, y + scale * 218 + 21, { size: 32, weight: 650, alpha: numbers });
      });
    });
  }

  faded(c, (1 - ease(t, detail + .14, .65)) * (1 - .3 * lower), () => row(false, 245 - 101 * lower - 255 * compare));
  faded(c, lower, () => row(true, lerp(351, 246, compare)));
  const seq = ease(t, letters + .12, .86) * (1 - ease(t, left, .78));
  faded(c, seq, () => {
    dna(c, u => [482 + 602 * u, 267 + 13 * Math.sin(t * .53 + u * 4)], {
      seq: "CTAGTGC", mark: (i, j) => ({ highlight: i === 2 && !j ? 1 : 0 }), t,
    });
  });
}

// The ribbon, its five marks and the two brass wheels follow the course's
// tape-machine figure. Only the ribbon of the original is edited.
function badge(c: Pen, triangle: number, r: number) {
  dot(c, 0, 0, r * .86 * (1 - triangle), blue);
  if (triangle) {
    const a = r * triangle;
    fill(c, `M0 ${-a}L${a} ${a*.8}H${-a}Z`, C.selfish);
  }
}

function tape(c: Pen, edited: number) {
  const ribbon = "M-54-13H54L51-8L54-3L51 3L54 8L51 13H-54L-51 7L-54 2L-51-4Z";
  fill(c, ribbon, C.card);
  line(c, ribbon, blue, 1.1);
  for (const j of [-2, -1, 1, 2]) {
    for (const bit of [0, 1, 2]) dot(c, j * 18, (bit - 1) * 6, 2.1, ((j + 4) >> bit) & 1 ? C.inkSoft : C.line);
  }
  fill(c, "M-10-12H10V12H-10Z", wash(edited ? C.selfish : blue, .1));
  badge(c, edited, 8.6);
}

function casing(dent: boolean) {
  return plate(120, 98, c => {
    const wall = new Path2D((dent ? "M11 45V34L24 29L21 17H98" : "M11 45V25Q11 17 19 17H98") + "Q107 17 107 27V86H11Z");
    fill(c, wall, mix(C.card, C.machine, .21));
    c.save(); c.clip(wall);
    bloom(c, 28, 72, 75, 54, C.membrane, .24, 61);
    bloom(c, 98, 25, 48, 39, C.machine, .33, 81);
    grain(c, wall, .62);
    for (let x = -4; x < 120; x += 4) line(c, `M${x} 86l11-14`, C.machine, .55);
    c.restore();
    line(c, wall, C.ink, 1.6);
    if (dent) {
      fill(c, "M10 57L11 31L21 16H44L32 32L24 39Z", C.ink);
      line(c, "M11 55L31 32L21 17H38", red, 4.3);
      line(c, "M14 55L34 32L26 20", C.paper, 1.8);
    }
    for (const d of ["M8 84H111V91H8Z", "M34 8H86V17H34Z"]) {
      fill(c, d, C.card);
      line(c, d, C.ink, 1.4);
    }
    line(c, "M41 12H79M15 88H104", C.machine);
    for (const x of [18, 100]) dot(c, x, 78, 1.6, C.inkSoft);
    for (const x of [38, 82]) {
      dot(c, x, 54, 21, C.ink);
      dot(c, x, 54, 19.6, mix(C.energy, C.card, .44));
      for (let j = 0; j < 16; j++) {
        const a = Math.PI * j / 8;
        line(c, `M${x + 16 * Math.cos(a)} ${54 + 16 * Math.sin(a)}l${3 * Math.cos(a)} ${3 * Math.sin(a)}`, brass, 1.5);
      }
      dot(c, x, 54, 14, C.paper);
    }
  });
}

function blow(c: Pen, crush: number) {
  const swing = ease(crush, -.65, .68);
  faded(c, ease(crush, -1, .33) * (1 - ease(crush, .08, .82)), () => {
    c.save();
    c.translate(-51 - 18 * (1 - swing), 36 - 28 * (1 - swing));
    c.rotate(.78 + .4 * (swing - 1));
    const handle = "M-5-10H-15L-22 50Q-24 55-15 55Q-11 54-11 52Z";
    fill(c, handle, mix(C.proton, C.energy, .43));
    line(c, handle, C.ink, 1.5);
    const head = "M1-10V10H-6L-8 7H-28L-36 9V-8L-8-7L-6-10Z";
    fill(c, head, C.machine);
    line(c, head, C.ink, 1.5);
    line(c, "M-33-5H-10M-4-8V7", C.paper, 1.2);
    c.restore();
  });
}

function machine(c: Pen, triangle: boolean, dent: number, angle: number) {
  c.drawImage(cached(dent > 0 ? "dent" : "case", () => casing(dent > 0)), -60, 17, 120, 98);
  if (dent) line(c, "M-53 38l-6-6M-48 32l-1-9M-56 46l-8-1", red, 2.3);
  c.save();
  c.translate(-22, 71);
  badge(c, Number(triangle), 12.7);
  c.restore();
  c.save();
  c.translate(22, 71); c.rotate(angle);
  line(c, "M0-12V12M-12 0H12", C.inkSoft, 2);
  dot(c, 0, 0, 3.3, brass);
  c.restore();
}

function machines(c: Pen, t: number, m: Moments) {
  const cue = (zh: string, en: string) => m("hands", zh, en);
  const edit = cue("改一个字", "letter in the blueprint"), pass = cue("一代一代", "passed down");
  const other = cue("在机器的外壳", "But put a dent"), knock = cue("敲一个坑", "a dent");
  const open = ease(t, pass, 1.06);
  const parentY = lerp(130, 52, open), k = lerp(2.83, 1.76, open);
  const crush = Math.max(knock + .11, other + .42);
  const symbol = ease(t, edit, .51);
  c.save();
  c.translate(480, parentY); c.scale(k, k);
  tape(c, symbol);
  machine(c, false, ease(t, crush, .32), .54 * t);
  blow(c, (t - crush) / .59);
  c.restore();
  // All three copies retain the edited symbol. Keep them in view
  // while the blow lands on the original casing, well above them.
  for (let i = -1; i <= 1; i++) {
    const birth = ease(t, pass + .88 + .16 * (1 + i), .62);
    faded(c, birth, () => {
      const x = 480 + i * 286;
      arrow(c, 480 + 105 * i, i ? 221 : 248, x, 266, C.inkSoft, 2.8);
      c.translate(x, 296 + 12 * (1 - birth)); c.scale(1.64, 1.64);
      tape(c, symbol);
      machine(c, true, 0, .54 * t - i);
    });
  }
}

export function paint(c: Pen, t: number, m: Moments) {
  const press = ease(t, m("hands"), .43);
  const play = ease(t, m("hands", "你练了十年琴", "Practice the violin"), .62);
  c.drawImage(ground(), 0, 0, W, H);
  c.lineCap = c.lineJoin = "round";
  faded(c, 1 - press, () => pages(c, t, m));
  faded(c, press * (1 - play), () => machines(c, t, m));
  say(c, tr("举个例子", "An example"), 54, 39, { size: 23, weight: 620, align: "left", alpha: ease(t, m("tracing", "试试看", "Let's try"), .44) * (1 - play) });
  faded(c, play, () => violin(c, t, m));
}
