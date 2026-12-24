// The three runs of the lecture's first contest dish. The pen follows the
// average over the dish. Above it we sample keys from a single line of descent.
import { tr } from "../../i18n";
import { COLOURS, EXAMPLE } from "../../sims/germinal-art";
import { batch, NORMAL, ROUNDS, SIZE } from "../../sims/germinal-kit";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bCell } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, ring, say, through } from "../kit";
import { dnaThread } from "../molecules";
import { colours } from "./errors-colours";
import { teeth, modelLabel } from "./evolution";

function replay(rate: number) {
  const dish = batch(EXAMPLE)[0][0];
  const copy = () => dish.cells.map(cell => ({ ...cell, tip: cell.tip.slice() }));
  const generations = [copy()], mothers: number[][] = [];
  for (let i = 0; i < ROUNDS; i++) {
    dish.advance(rate);
    generations.push(copy());
    // Winners enter the new generation in draw order. Each pair of
    // daughter slots came from one cell of the preceding generation.
    mothers.push(dish.daughters.filter(d => d.won).sort((a, b) => a.key - b.key)
      .map(d => dish.daughters.indexOf(d) >> 1));
  }
  // In all three runs this cell finishes at the rounded mean.
  let index = 1;
  const keys = [generations[ROUNDS][index]];
  for (let r = ROUNDS - 1; r >= 0; r--) {
    index = mothers[r][index];
    keys.unshift(generations[r][index]);
  }
  return { keys, history: dish.history, lock: dish.lock };
}

const runs = [0, .3, NORMAL].map(replay);
const answerFade = .42;
const ink = mix(C.membrane, C.ink, .54);
const red = mix(C.selfish, C.ink, .16);

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("toomany", zh, en);
  return {
    dish: a("还是左边那只盘子", "Take the dish on the left"),
    off: a("要是一个字也不抄错", "With no mistakes"),
    run: a("跑完四十八轮", "after forty-eight rounds"),
    three: a("还是三个齿", "it's still three teeth"),
    same: a("没有新花样", "With nothing new"),
    high: a("错得太多呢", "And with too many"),
    gains: a("好不容易合上几个齿", "As soon as a few teeth fit"),
    lost: a("又给改坏了", "they get spoiled"),
    four: a("最后平均四个", "the average ends up"),
    normal: a("错得不多也不少", "Only when the number"),
    up: a("才能一路涨到", "does it climb"),
    eight: a("八个", "to eight"),
    real: a("你的 B 细胞", "Each time your B cells"),
    divide: a("每分裂一次", "B cells divide"),
    tip: a("造钥匙的那一段", "in the part that spells"),
    rate: a("差不多一千个字母里", "roughly one letter"),
    wrong: a("错一个", "in a thousand wrong"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const tissue = ease(t, m("colours"), .82);
  const out = ease(t, Math.max(p.real, p.divide, p.eight + 1.94), .51);
  faded(c, 1 - out, () => contests(c, t, p));
  faded(c, out * (1 - tissue), () => copies(c, t, p));
  faded(c, tissue, () => colours(c, t, m));
}

function contests(c: Pen, t: number, p: Plan) {
  const start = ease(t, p.off, .95);
  const flat = ROUNDS * ease(t, p.run, p.three - p.run + .24);
  const high = through(t, [p.gains, 0], [p.gains + .85, 13], [p.lost, 18], [p.four + .27, ROUNDS]);
  const normal = ROUNDS * ease(t, p.up, p.eight - p.up + .35);
  const captions = [tr("不抄错", "No mistakes"), tr("错得太多", "Too many"), tr("不多不少", "About right")];
  const compare = ease(t, p.eight, .6);
  const first = ease(t, p.high, .52), second = ease(t, p.normal, .52);
  modelLabel(c);
  faded(c, 1 - start, () => dish(c, t, p, flat, start));
  runs.forEach((run, i) => {
    const solo = [1 - first, first * (1 - second), second][i];
    const show = i === 2 ? solo : solo + ease(t, p.eight + .44, .44);
    const round = [flat, high, normal][i];
    const answer = ease(t, [p.three, p.four, p.eight][i], answerFade);
    const x = lerp(684 - 204 * start, 480 + (i - 1) * 300, compare);
    const w = lerp(414 + start * 96, 263, compare);
    const y = lerp(248, 155, start);
    faded(c, show, () => {
      // The key follows one lineage. The curve follows the whole dish.
      const snapshots = [[0], [0, 13, 18, 48], [0, 12, 48]][i];
      const step = i === 1 ? through(t, [p.gains, 0], [p.gains + .72, 1], [p.lost, 1],
        [p.lost + .45, 2], [p.four, 2], [p.four + .42, 3]) : i === 2 ?
        through(t, [p.up, 0], [p.up + .31, 1], [p.eight + .19, 2]) : 0;
      const before = Math.floor(step);
      teeth(c, x, y, w, run.keys[snapshots[before]], run.lock);
      if (step > before) faded(c, step - before, () => teeth(c, x, y, w, run.keys[snapshots[before + 1]], run.lock));
      if (i === 1) {
        // All three rightmost matches at generation 13 are lost by 18.
        const mark = ease(t, p.gains + .71, .49);
        faded(c, 1 - ease(t, p.four - .32, .38), () => {
          ring(c, x + .37 * w, y - 12, .145 * w, 37, mark, red);
        });
      }
      say(c, captions[i], x, 88, { size: 28, weight: 650, alpha: start });
      faded(c, ease(start, .57, .43), () => plot(c, x, w, i, round, answer));
    });
  });
}

function plot(c: Pen, x: number, w: number, index: number, round: number, answer: number) {
  const { history } = runs[index], left = x - w / 2, right = x + w / 2;
  const y = (n: number) => 422 - n * 18.5;
  line(c, `M${left} 415v7H${right}v-7`, C.muted, 1.25);
  line(c, `M${left} ${y(3)}h${w}`, C.line, 1.2);
  const style = { size: 20, color: C.inkSoft };
  say(c, "0", left, 450, style);
  say(c, tr("48 轮", "48 rounds"), right, 450, { ...style, align: "right" });
  const trace = new Path2D();
  for (let r = 0; r <= round; r++) trace.lineTo(left + w * r / ROUNDS, y(history[r].mean));
  const pos = left + w * round / ROUNDS;
  const end = y(lerp(history[Math.floor(round)].mean, history[Math.ceil(round)].mean, round % 1));
  trace.lineTo(pos, end);
  const area = new Path2D(trace);
  area.lineTo(pos, 420);
  area.lineTo(left, 420);
  c.save();
  c.clip(area);
  c.drawImage(cached("underplot", () => plate(420, 201, q => {
    fill(q, "M0 0H420V201H0Z", mix(C.paper, C.membrane, .09));
    bloom(q, 352, 100, 281, 77, C.reporterA, .24, 9);
    bloom(q, 118, 123, 200, 52, C.membrane, .16, 11);
    grain(q, new Path2D("M0 0H420V201H0Z"), .46);
  })), left, 220, w, 201);
  c.restore();
  line(c, trace, ink, 4.5);
  dot(c, pos, end, 6.6, ink);
  const n = Math.round(history[ROUNDS].mean);
  say(c, index === 1 ? tr("约 " + n, "about " + n) : String(n), x, 224,
    { size: 42, weight: 710, color: ink, alpha: answer });
}

function dish(c: Pen, t: number, p: Plan, round: number, start: number) {
  const x = 226, y = 252, r = 178;
  const sites = Array.from({ length: SIZE }, (_, i) => {
    const a = i * 2.4, d = 148 * Math.sqrt((i + .4) / SIZE);
    return [d * Math.cos(a), d * Math.sin(a)];
  }).sort((a, b) => b[0] - a[0]);
  const [dx, dy] = sites[0];

  c.drawImage(cached("dish", () => plate(400, 400, q => {
    const rim = oval(200, 200, r + 11);
    fill(q, rim, C.water);
    q.save();
    q.clip(rim);
    bloom(q, 301, 240, 166, 237, C.membrane, .29, 11);
    bloom(q, 139, 75, 177, 135, C.card, .97, 31);
    grain(q, rim, .44);
    q.restore();
    for (const radius of [r - 6, r, r + 11]) line(q, oval(200, 200, radius), ink, radius === r ? .9 : 1.9);
    line(q, "M21 215C21 298 101 378 182 378M237 23Q312 37 359 117", C.card, 4);
  })), x - 200, y - 200, 400, 400);
  // Let the colours settle between censuses instead of flashing 48 times.
  const cells = (r: number) => runs[0].history[r].counts.flatMap((n, j) => Array<number>(n).fill(j));
  const from = cells(16 * Math.floor(round / 16)), to = cells(16 * Math.ceil(round / 16));
  const founder = (family: number) => cached("founder-" + family, () => plate(64, 64, q => {
    bCell(q, 32, 32, 42, { tip: "round", t: family });
    q.globalCompositeOperation = "source-atop";
    fill(q, oval(32, 32, 14), mix(COLOURS[family], C.paper, .17));
    line(q, oval(32, 32, 14), mix(COLOURS[family], C.ink, .6), 1.3);
    bloom(q, 37, 39, 10, 8, COLOURS[family], .9, 3);
  }));
  sites.forEach(([a, b], i) => {
    const u = a + x + 1.7 * Math.sin(t + i * 7), v = b + y + 1.8 * Math.cos(1.3 * t + i);
    c.drawImage(founder(from[i]), u - 28, v - 28, 56, 56);
    if (from[i] !== to[i]) faded(c, ease(round % 16, 0, 16), () => c.drawImage(founder(to[i]), u - 28, v - 28, 56, 56));
  });
  faded(c, 1 - start, () => {
    const u = x + dx, v = y + dy;
    line(c, `M${u + 14} ${v - 24}L448 166M${u + 28} ${v + 5}L448 332`, C.inkSoft, 1.3);
    ring(c, u, v, 28, 28, 1, ink);
  });
  faded(c, 1 - start, () => ring(c, x, y, 195, 194, ease(t, p.dish), ink));
  ring(c, x, y, 195, 194, ease(t, p.same, 1.23), ink);
}

function copies(c: Pen, t: number, p: Plan) {
  const separate = ease(t, p.divide + .29, 1.08), show = ease(t, p.tip, .8), error = ease(t, p.wrong, .45);
  const d = 264 - 104 * separate, x = 449 - 249 * show;
  for (const side of [-1, 1]) {
    bCell(c, x + side * 39 * separate, 257 + side * 115 * separate, d,
      { alpha: side > 0 ? separate : 1, t: t + side, tip: "step" });
  }
  faded(c, ease(t, p.tip + .49, .53), () => {
    const y = 198;
    line(c, `M${x + 4} 145L340 ${y - 68}M${x + 4} 145L340 ${y + 68}`, C.machine, 1.2);
    const seq = "AGCTTGACCGAA";
    dnaThread(c, "M341 161H907", 9, { t });
    for (const [i, base] of [...seq].entries()) {
      const u = 365 + i * 47;
      const text = { size: 40, weight: 650, halo: false };
      say(c, base, u, y, { ...text, color: ink, alpha: i === 6 ? 1 - error : 1 });
      if (i === 6) say(c, "G", u, y, { ...text, color: red, alpha: error });
    }
    ring(c, 647, y, 24, 32, error, red);
    say(c, tr("每 1,000 个字母", "Per 1,000 letters"), 624, 332, { size: 31, weight: 600, color: ink, alpha: ease(t, p.rate) });
    say(c, tr("约错 1 个", "≈ 1 mistake"), 624, 393, { size: 46, weight: 700, color: red, alpha: error });
  });
}
