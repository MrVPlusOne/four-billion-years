// A pair of scissors, taken apart and left to its own devices.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { testTube } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { fibres } from "../molecules-art";
import { click, enzyme, eye, pairs, rna, type Pair } from "./scissors-art";
import { promise, title } from "./scissors-title";

const { cos, sin, PI } = Math;
const amber = mix(C.proton, C.energy, .36), pale = mix(C.membrane, C.paper, .48);

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("scissors", zh, en);
  const b = (zh: string, en: string) => m("buttons", zh, en);
  return {
    start: m("scissors"),
    cut: s("专门剪", "It cuts") + .89,
    chain: s("一条长长的链子", "one long chain"),
    fifty: s("上世纪五十年代", "In the nineteen fifties"),
    tide: s("药水", "chemicals"),
    undo: s("把它拆开", "to undo it"),
    slack: s("软塌塌", "a floppy string"),
    miss: s("可它什么也剪不动了", "But it couldn't cut"),
    wash: m("refold", "他们把药水洗掉了", "they washed"),
    ask: m("refold", "这些链子会怎么样", "What happens to them"),
    fold: m("buttons"),
    alone: b("没有人动手", "Nobody touched them"),
    again: b("自己折了回去", "folded up by themselves"),
    strip: b("这条链子上", "This chain has"),
    eight: b("有八个扣眼", "eight little snaps"),
    pair: b("要两个两个", "that close in pairs"),
    random: b("要是瞎扣", "Close them at random"),
    total: b("一百零五", "a hundred and five ways"),
    chance: b("还不到百分之一", "less than one in a hundred"),
    right: b("几乎全扣对了", "nearly every chain got them right"),
    promise: m("promise"), title: m("title"),
  };
}
type Plan = ReturnType<typeof plan>;

// The edge of the stain runs ahead in a few places, like ink in a glass of water.
function stain(c: Pen, t: number, depth: number) {
  if (depth <= 0) return;
  const colour = cached("scissors-chemicals", () => plate(W, H, q => {
    q.fillStyle = mix(amber, C.paper, .72);
    q.fillRect(0, 0, W, H);
    for (let i = 1; i <= 16; i++)
      bloom(q, 480 + 470 * cos(i * 2.4), 270 + 282 * sin(i * 2.4), 190, 135, i % 2 ? C.proton : C.energy, .22, i);
    grain(q, new Path2D("M0 0H960V540H0Z"), .24);
  }));
  const edge = new Path2D(), y = 680 - depth * 820;
  edge.moveTo(-530, 310);
  for (let x = -530; x <= 530; x += 4) {
    edge.lineTo(x, y - 270 + 54 * sin(x * .009 + t) + 31 * cos(x * .023 - t) + 6 * sin(x * .061 + t));
  }
  edge.lineTo(530, 310);
  c.save();
  c.clip(edge);
  c.drawImage(colour, -516, -277, 1032, 554);
  line(c, edge, wash(C.proton, .14), 55);
  c.restore();
}

/** A quiet current in the water. */
function pool(c: Pen, t: number) {
  c.drawImage(cached("scissors-bath", () => plate(W, H, q => {
    q.drawImage(ground("water"), 0, 0, W, H);
    for (let i = 0; i < 11; i++) {
      const a = 2 * PI * i / 11;
      bloom(q, 480 + 522 * cos(a), 270 + 295 * sin(a), 244, 138, i % 3 ? C.membrane : C.ok, .14, i + 9);
    }
  })), -516, -277, 1032, 554);
  const rand = brushRandom(71);
  for (let j = 0; j < 90; j++) {
    const x = 900 * (rand() - .5), y = 510 * (rand() - .5);
    dot(c, x + 16 * sin(t * .48 + j), y + 10 * cos(.81 * t + x), 1 + rand() * 2, wash(C.membrane, .14));
  }
}

function trial(c: Pen, t: number, p: Plan) {
  const out = ease(t, p.wash - .37, 2.23);
  const wide = ease(t, p.fold + .32, 1.22);
  const beside = ease(t, p.ask - 1.9, 1.87) * (1 - wide);
  const glass = out * (1 - wide);
  const tint = clamp((t - p.tide) / 1.18) * (1 - ease(t, p.wash, 1.94));
  const tube = lerp(217, 294, beside);
  const x = 480 + glass * lerp(112, 57, beside), y = 270 - 10 * glass;
  const r = lerp(570, lerp(213, 165, beside), glass);
  const lens = new Path2D();
  lens.arc(x, y, r, 0, 2*PI);
  if (glass > 0) {
    c.drawImage(ground(), 0, 0, W, H);
    testTube(c, tube, 265, 468, { t, level: .62, colour: mix(pale, amber, tint) });
    line(c, `M${tube+17} 310L${x} ${y}`, C.inkSoft, 1.7);
    const port = new Path2D();
    port.arc(tube, 310, 17, 0, 2 * PI);
    line(c, port, C.paper, 5);
    line(c, port, C.ink, 1.8);
  }
  c.save();
  c.clip(lens);
  c.translate(x, y);
  pool(c, t);
  stain(c, t, tint);
  const scale = Math.min(1, r / 451);
  c.scale(scale, scale);
  if (t < p.fold) {
    const open = clamp((t - p.undo - .35) / Math.max(1.9, p.slack - p.undo + .92));
    const release = clamp((t - p.undo) / 1.17);
    const bite = during(t, p.cut - .29, p.cut + .44, .31);
    const settle = 1 - ease(t, p.start, Math.max(1.5, p.cut - p.start - .75));
    c.rotate(-.21 * settle);
    c.scale(1 - .17 * settle, 1 - .17 * settle);
    c.translate(0, 28 * during(t, p.miss - 1.4, p.wash, .84));
    const peel = ease(t, p.chain, 1.1);
    const follow = lerp(-.1, 1.1, clamp((t - p.chain - .54) / Math.max(2.6, p.fifty - p.chain - .65)));
    enzyme(c, t, { open, skin: 1 - peel, release, follow, bite });
    faded(c, during(t, p.cut - 1, p.cut + 2.5, .51), () => rna(c, t, p.cut));
    faded(c, during(t, p.miss - .85, p.wash - .37, .6), () => rna(c, t, p.miss + .84, true));
  } else returnToWork(c, t, p, wide);
  c.restore();
  if (glass > 0) {
    line(c, lens, C.paper, 9);
    line(c, lens, C.inkSoft, 2.5);
  }
  say(c, "RNA", 108, 201, { size: 34, weight: 660, alpha: during(t, p.cut - .55, p.cut + 1.75) });
}

function returnToWork(c: Pen, t: number, p: Plan, wide: number) {
  const group = wide * (1 - ease(t, p.alone + .47, Math.max(1.54, p.again - p.alone + .17)));
  const close = 1 - group;
  const cut = Math.min(p.again + .69, p.strip - 1.94);
  const others = [[0,0], [332, -21], [188, 153], [-167, 164], [-331, 4], [-205, -157], [116, -164]];
  for (let i = 6; i >= 0; i--) {
    const [x, y] = others[i], move = lerp(1, 2.48, close);
    const size = i ? .29 + .028 * sin(5*i) : lerp(.33, 1, close);
    const delay = [1, .27, .65, .81, .49, .98, .38][i];
    const progress = clamp((t - p.fold - .63 - delay * .81) / 1.17);
    if (i && !group) continue;
    faded(c, i ? ease(group, .15, .47) : 1, () => {
      if (i) {
        c.translate(move * x + 7 * cos(t + i), move * y + 6 * sin(.7*t + i));
        c.rotate(.46 * sin(1.11 * i + t * .25));
      }
      c.scale(size, size);
      const bite = i ? 0 : during(t, cut - .29, cut + .44, .31);
      enzyme(c, t, {
        open: 1 - progress, skin: ease(progress, .75, .25), release: 1 - ease(progress, .53, .28), seed: i, bite,
      });
    });
  }
  faded(c, during(t, cut - 1, p.strip + .3, .46), () => rna(c, t, cut));
}

// Pick the partner of the first unpaired eye, then repeat. 7 × 5 × 3 × 1.
// Save the actual four bridges for the end of the demonstration.
function matchings(left: number[]): Pair[][] {
  if (!left.length) return [[]];
  return left.slice(1).flatMap(b => {
    const rest = left.filter(v => v !== left[0] && v !== b);
    return matchings(rest).map(m => [[left[0], b] as Pair, ...m]);
  });
}
const all = matchings([0, 1, 2, 3, 4, 5, 6, 7]);
const wrong = all.filter(m => m.some(([a, b], j) => a !== pairs[j][0] || b !== pairs[j][1]));

function buttons(c: Pen, t: number, p: Plan) {
  c.drawImage(ground(), 0, 0, W, H);
  const straighten = ease(t, p.strip, Math.max(.6, p.eight - p.strip + .12));
  const random = t >= p.random, right = t >= p.right;
  // A stride of 31 samples quite different matchings. Settle on one while we read the odds.
  const sample = Math.floor((Math.min(t, p.chance) - p.random) * 4.1);
  const chosen = right ? pairs : random ? wrong[sample * 31 % wrong.length] : all[0];
  const x = (i: number) => 116 + i * 104;
  const y = 278;
  const cord = new Path2D();
  for (let j = 0; j <= 180; j++) {
    const u = j / 180, wave = 10 + 76 * (1 - straighten);
    cord.lineTo(44 + u * 872, y + wave * sin(13*u + .9*t) * (1 - straighten * ease(Math.min(u, 1-u), 0, .09)));
  }
  line(c, cord, C.ink, 19);
  line(c, cord, C.machine, 15);
  line(c, cord, mix(C.machine, C.paper, .35), 8);
  fibres(c, cord, 15);
  const closed: number[] = Array(8).fill(0);
  const colour = right ? C.ok : random ? mix(C.selfish, C.ink, .12) : C.machine;
  chosen.forEach(([a, b], i) => {
    const d = (b-a) * 104;
    const lift = (i % 2 ? 1 : -1) * (72 + (b-a) * 12);
    const path = `M${x(a)} ${y}C${x(a)} ${y+1.33*lift} ${x(b)} ${y+1.33*lift} ${x(b)} ${y}`;
    const k = random && !right ? 1 : ease(t, (right ? p.right : p.pair) + .2 * i, .48);
    drawn(c, path, d + 2 * Math.abs(lift), k, C.paper, 12);
    drawn(c, path, d + 2 * Math.abs(lift), k, colour, 5.2);
    closed[a] = closed[b] = ease(k, .53, .47);
    if (right) click(c, x(b), y, 35, ease(t, p.right + .2 * i + .23, .45));
  });
  closed.forEach((k, i) => {
    const r = ease(t, p.eight + .08 * i, .34) * 28;
    if (r) eye(c, x(i), y, r, k, right);
  });
  say(c, tr("105 种扣法", "105 ways"), 480, 65, { size: 54, weight: 700, halo: false, alpha: during(t, p.total, p.chance, .42) });
  say(c, "1 / 105 < 1%", 480, 65, { size: 55, weight: 700, color: mix(C.selfish, C.ink, .28), halo: false, alpha: during(t, p.chance, Math.max(p.right + .28, p.chance + 2), .25) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  if (t >= p.title) return title(c, t, p.title, m("joints"));
  if (t >= p.promise) return promise(c, t, m);
  if (t < p.strip + .46) trial(c, t, p);
  if (t >= p.strip) faded(c, ease(t, p.strip, .46), () => buttons(c, t, p));
}
