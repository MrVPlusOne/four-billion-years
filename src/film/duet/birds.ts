// The same little singer as in “yesterday”. What will survive the trip?
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through } from "../kit";
import { bird, middle, note } from "./bird-art";
import { call, evening, flights, music, receiver, sill, singer, tick, voice } from "./birds-art";
import { counters, heading, trials } from "./birds-trials";

function plan(m: Moments) {
  const first = (zh: string, en: string) => m("birds", zh, en);
  const after = (zh: string, en: string) => m("nolisten", zh, en);
  return {
    copy: first("会抄自己的机器", "machines that copy themselves"),
    far: first("送去很远的地方", "very far away"),
    keep: first("你还想让它留住什么", "what would you want them to keep"),
    pair: first("来做两种机械鸟", "Let's make two kinds"),
    duet: first("都会唱同一支歌", "that sing the same song"),
    first: first("这一种", "One kind"), aerial: first("头上有一根天线", "has an antenna"),
    hear: first("听得见", "It can hear"), start: first("再接着往下唱", "and it goes on"),
    second: first("那一种", "The other kind"), bare: first("不装天线", "has no antenna"),
    sheet: first("只会照着谱子唱", "It just sings"), metal: first("省下来的材料", "and with the material"),
    chick: first("能多造一只小鸟", "it can build one extra chick"),
    rule: first("规矩是", "The rule is"), score: first("只要照着谱子", "sing what's on the sheet"),
    right: first("把歌唱对了", "get it right"),
    offspring: first("就能留下后代", "and you get to have offspring"),
    hills: m("deafbirds"), reveal: m("nolisten"),
    gone: after("是不会听的", "the one that doesn't"), sing: after("歌还在", "The song is still there"),
    silence: after("可是再也没有谁在听了", "But there's nobody listening anymore"),
    change: after("除非", "Unless"),
  };
}
type Plan = ReturnType<typeof plan>;
const green = mix(C.ok, C.ink, .37), red = mix(C.selfish, C.ink, .23);
const brass = mix(C.energy, C.ink, .52), gold = mix(C.energy, C.paper, .43);

function distance(c: Pen, t: number, p: Plan) {
  evening(c, t, .39);
  const path = "M300 441Q612 361 900 63";
  drawn(c, path, 749, ease(t, p.copy, Math.max(1.7, p.keep - p.copy)), gold, 2.5);
  for (const [i, z] of [.61, .297, .13].entries()) {
    const a = ease(t, lerp(p.copy, p.keep, .14 + .30 * i), 1.34);
    const u = [.554, .793, .911][i] - (1 - a) * .125;
    const x = 300 + 624 * u - 24 * u * u, y = 441 - 160 * u - 218 * u * u;
    faded(c, a, () => {
      c.translate(x - 22 * z, y - 111 * z);
      c.scale(z, z);
      c.rotate(-.24);
      c.clip(new Path2D("M-180-190H170V92H-180Z"));
      receiver(c, 0);
      bird(c, 0, 0, 320, { t: t + i, pitch: 1, antenna: false });
    });
  }
  faded(c, ease(t, p.far), () => {
    const r = 14 + 2.7 * Math.sin(2 * t);
    fill(c, `M900 ${63 - r}L902 61L913 63L902 65L900 ${63 + r}L898 65L887 63L898 61Z`, C.card);
  });
}

function ingot(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  fill(c, "M-14 5L-10-9H10L14 5V9H-14Z", gold);
  fill(c, "M-14 5H14V9H-14ZM10-9L14 5H6Z", C.energy);
  line(c, "M-14 5L-10-9H10L14 5V9H-14ZM-14 5H14", brass, 1.2);
  line(c, "M-8-6H6", C.card, 1.1);
  c.restore();
}

// Six pieces for each parent. The same six divide into two piles of
// three or three piles of two. Build directly out of each pile.
function brood(c: Pen, t: number, p: Plan, x: number, listens: boolean) {
  const n = listens ? 2 : 3, cost = 6 / n;
  // Wait for the adult labels to clear the material row, then divide
  // the six pieces. Each pile is used up as its chick takes shape.
  const metal = ease(t, p.metal + .83, .36);
  const separate = ease(t, p.chick, .74);
  const made = ease(t, p.offspring, .53);
  for (let i = 0; i < n; i++) {
    const cx = x + (i - (n - 1) / 2) * 147;
    for (let j = 0; j < cost; j++) {
      const a = x + (i * cost + j - 2.5) * 37;
      const b = cx + (j - (cost - 1) / 2) * 34;
      const u = lerp(lerp(a, b, separate), cx + 6 + (j - (cost - 1) / 2) * 21, made);
      faded(c, metal * (1 - made), () => {
        c.translate(u, 393);
        c.scale(1 - .31 * made, 1 - .26 * made);
        ingot(c, 0, 0);
      });
    }
    faded(c, made, () => singer(c, cx, 437, 138, t + i, listens, 0, 0));
  }
  say(c, tr(`${n} 只小鸟`, `${n} chicks`), x, 458,
    { size: 31, weight: 700, color: listens ? green : red, alpha: made });
}

function bench() {
  return cached("workshop", () => plate(W, H, c => {
    c.drawImage(ground(), 0, 0, W, H);
    bloom(c, 91, 76, 442, 258, C.membrane, .11, 112);
    bloom(c, 789, 372, 433, 322, C.energy, .15, 243);
    grain(c, new Path2D("M0 0H960V540H0Z"), .13);
  }));
}

function workshop(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.pair, 1.52), small = ease(t, p.metal, 1.09);
  faded(c, 1 - pair, () => distance(c, t, p));
  faded(c, pair, () => c.drawImage(bench(), 0, 0, W, H));
  const rule = ease(t, p.score, .52);
  const foot = 441 - 16 * pair - 115 * small + 9 * rule;
  const width = 454 - 112 * pair - 134 * small - 24 * rule;
  const x = 269 - pair * 29, y = 98 - 10 * small + 34 * rule, d = 61 - 24 * small - 4 * rule;
  sill(c, foot - 7);
  const hear = during(t, p.hear + .46, p.start + .54, .49);
  const together = (t - p.duet) / .24, again = (t - p.rule - .15) / .28;
  const heard = (t - p.start - .25) / .24, read = (t - p.sheet - .22) / .27;
  const response = t >= p.rule ? again : heard, fixed = t >= p.rule ? again : read;
  const left = 1 - .56 * during(t, p.second, p.metal + .78, .53);
  const right = ease(t, p.pair + .31, .89) * (1 - .56 * during(t, p.first, p.second + .45, .49));
  faded(c, left, () => {
    singer(c, x, foot, width, t, true, Math.max(voice(together), voice(response)), hear, 1);
    const k = ease(t, p.hear, 1.05);
    faded(c, during(t, p.hear, p.start + .1, .39), () => {
      call(c, 188, 151, 1, k);
    });
    const lift = ease(t, p.start, .39);
    faded(c, during(t, p.start - .11, p.start + .45, .14), () => {
      note(c, lerp(188, x - 1.5 * d, lift), lerp(150, y - .44 * d, lift), lerp(15, .21 * d, lift), middle);
    });
  });
  faded(c, right, () => singer(c, 720, foot, width, t + .72, false, Math.max(voice(together), voice(fixed)), 0, 1));
  heading(c, "song", rule);
  for (const i of [0, 1]) {
    const cx = i ? 720 : x;
    const label = i ? tr("照谱唱", "Fixed score") : tr("会听", "Listens");
    const ink = i ? red : green;
    const alpha = i ? right : left;
    say(c, label, cx, foot + 24, { size: 27, weight: 670, color: ink, alpha: alpha * ease(t, i ? p.bare : p.aerial) * (1 - ease(t, p.offspring, .28)) });
    faded(c, during(t, p.duet, p.first + .43, .41), () => music(c, cx, y, d, 1, together));
    const song = i ? fixed : response;
    const page = ease(t, i ? p.sheet : p.rule, .43);
    faded(c, alpha * ease(t, i ? p.sheet : p.start, .5), () => {
      music(c, cx, y + (i ? 0 : 10 * small), d, 1, song, page);
      tick(c, cx + 146, y, ease(t, p.right, .51));
    });
    if (t >= p.metal) brood(c, t, p, cx, !i);
  }
}

// Twelve empty T-shaped perches stand against the dark near bank.
function perches(c: Pen) {
  for (let i = 0; i < 12; i++) {
    const x = 480 + (i % 6 - 2.5) * 67, y = i < 6 ? 305 : 372;
    const rail = `M${x} ${y}v36m-8 0h16M${x - 24} ${y}h48`;
    line(c, rail, C.ink, 11);
    line(c, rail, gold, 6);
    line(c, `M${x - 24} ${y - 2}h48`, C.card, 2);
  }
  say(c, tr("共 12 个位置", "12 places in all"), 480, 452,
    { size: 35, weight: 680, color: C.paper, halo: false });
}

function silence(c: Pen, t: number, p: Plan) {
  const close = ease(t, p.gone, .73);
  evening(c, t, through(t, [p.hills, 0], [p.reveal, .61], [p.change, 1]));
  faded(c, 1 - close, () => {
    c.save(); c.translate(0, -22); c.scale(1, .83);
    flights(c, t - p.hills, p.gone - p.hills);
    c.restore();
    perches(c);
  });
  faded(c, close, () => {
    c.drawImage(bench(), 0, 0, W, H);
    const progress = clamp((t - p.gone - .62) / Math.max(1, p.silence - p.gone - .29));
    const generation = 4 * progress + 8 * clamp((t - p.silence - .44) / Math.max(1, p.change - p.silence - 1.12));
    heading(c, "song", 1);
    counters(c, t, generation, "song");
    faded(c, during(t, p.sing, p.silence + .35), () =>
      music(c, 480, 422, 48, 1, (t - p.sing) / .35, 1));
    faded(c, during(t, p.silence + .36, p.change), () =>
      say(c, tr("没有谁在听", "Nobody listening"), 480, 428, { size: 33, weight: 660 }));
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  const hill = ease(t, p.hills, .83), test = ease(t, p.change, .87);
  faded(c, 1 - hill, () => workshop(c, t, p));
  faded(c, hill * (1 - test), () => silence(c, t, p));
  faded(c, test, () => {
    c.drawImage(bench(), 0, 0, W, H);
    trials(c, t, m);
  });
  // The stage pans left during the question. Keep the model line anchored.
  const ask = m("deafbirds", "剩下的，是哪一种", "Which kind is left");
  const heart = m("sameexam", "是会不会背", "You're testing who has learned it by heart");
  const slide = ease(t, ask, .7) * (1 - ease(t, p.reveal - .1, .6));
  say(c, tr("小模型", "Small model"), 53 + 212 * slide, 43,
    { size: 23, weight: 630, color: C.inkSoft, align: "left", alpha: ease(t, p.metal, .44) * (1 - ease(t, heart, .29)) });
}
