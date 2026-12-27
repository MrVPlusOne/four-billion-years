// A few of a child's cells that stay in the mother, and what they become there.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, line, type Pen } from "../../sims/illustration";
import { bacterium, petriDish, redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, clamp, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { full, light, pose, shade, view } from "../painted";
import { signal } from "./lunch-art";
import { childBook } from "./nucleus-book";
import { arm, arrive, catching, caught, cellLong, cellRound, eight, heart, later, mouse, placenta, reach, son, totBody, totLeg, waiting, wave, wounded, young } from "./plates";

const { sin, cos, PI } = Math;
const slate = mix(C.membrane, C.ink, .4);
const word = { size: 26, weight: 640 };

/** One heartbeat after another: how far the muscle has drawn together, 0 to 1. */
export function pulse(t: number) {
  const u = (t % 1.06) / 1.06, bump = (at: number, w: number) => Math.exp(-(((u - at) / w) ** 2));
  return Math.min(1, bump(.12, .055) + .55 * bump(.34, .07));
}

/** A cell of the child, honey-gold wherever it is met. `long` 0 is a round cell on its way, 1 a muscle cell in its place. */
function child(c: Pen, x: number, y: number, r: number, t: number, long = 0, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle + (1 - long) * .16 * sin(.8 * t + x));
  const w = 7.2 * r * (.55 + .45 * long), h = w * cellLong.height / cellLong.width * lerp(1.7, 1, long);
  // Bare paper shines round it, so that it stands out on the red of the muscle.
  if (long > 0) {
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    halo.addColorStop(0, wash("#fff6d8", .85 * long));
    halo.addColorStop(1, wash("#fff6d8", 0));
    c.save();
    c.scale(.62 * w, 1.5 * h);
    c.fillStyle = halo;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  faded(c, clamp(2 * long), () => c.drawImage(cellLong, -w / 2, -h / 2, w, h));
  const a = r * (1 + .7 * long), b = r * (1 - .3 * long);
  faded(c, clamp(2 - 2 * long), () => c.drawImage(cellRound, -a, -b, 2 * a, 2 * b));
  c.restore();
}

function chromosome(c: Pen, x: number, y: number, size: number, y_: boolean, ink: string) {
  c.save();
  c.translate(x, y);
  c.rotate(y_ ? .1 : -.08);
  c.scale(size / 100, size / 100);
  const arms = y_ ? "M-20 -34Q-4 -16 0 0M20 -34Q4 -16 0 0M0 0Q-3 18 -2 34M0 0Q3 18 2 34" : "M-22 -52Q-4 -22 0 -4Q-4 26 -20 56M22 -52Q4 -22 0 -4Q4 26 20 56";
  line(c, arms, C.ink, 19);
  line(c, arms, ink, 14);
  line(c, arms, wash(C.paper, .45), 4);
  c.restore();
}

function disc(x: number, y: number, r: number) {
  const p = new Path2D();
  p.arc(x, y, r, 0, 2 * PI);
  return p;
}

/** Where the picture comes from: a mouse or a person. */
function tag(c: Pen, words: string, alpha: number) {
  say(c, words, 52, 46, { size: 25, weight: 640, align: "left", alpha });
}

// The same book in another body: first the two bacteria side by side, then a book that is carried from one woman to another.
function moved(c: Pen, t: number, m: Moments) {
  const book = m("moved", "要是同一本书", "What if the same"), body = m("moved", "搬进了", "moved into"), read = m("moved", "它还会读", "Would it still");
  const people = ease(t, book - .4, .8);
  if (people < 1) {
    c.drawImage(ground("water"), 0, 0, W, H);
    for (const s of [-1, 1]) bacterium(c, 480 + s * 210, 270 + 6 * sin(t + s), 330, { t: t + s, width: 128, cut: 0, colour: mix(C.ok, C.ink, .1) });
  }
  faded(c, people, () => {
    view(c, 480, 300, 1.01, () => full(c, eight));
    const over = ease(t, body - .2, 1.7);
    childBook(c, lerp(190, 538, over), 84 - 14 * sin(PI * over), .27, .999 * clamp((t - read) / 1.1), 0);
    say(c, "?", 640, 84, { size: 60, serif: true, halo: false, color: C.selfish, alpha: ease(t, read + .5, .5) });
  });
}

// Eight women on a bench, then the two kinds of cell found in their blood.
function blood(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("ycell", zh, en);
  const start = m("ycell"), six = at("其中六位", "In six of them"), strange = at("找到了几个", "they found a few"), why = at("带着 Y", "a Y chromosome");
  const own = at("女人自己的", "A woman's own"), his = at("那是儿子的", "They were her son's");
  const near = ease(t, six + .4, 1);
  if (near < 1) {
    const on = clamp((t - start) / (six + 1 - start));
    view(c, lerp(480, 500, on), 300, lerp(1.01, 1.12, on), () => {
      full(c, eight);
      // Six of the eight.
      for (const [i, x] of [74, 190, 436, 538, 780, 898].entries()) light(c, x, 292, 50, .8 * ease(t, six - .3 + .09 * i, .4));
    });
    shade(c, near);
  }
  faded(c, near, () => {
    c.drawImage(ground(), 0, 0, W, H);
    bloom(c, 460, 270, 420, 230, C.selfish, .1, 12);
    const random = brushRandom(77), apart = ease(t, why - .3, .8);
    for (let i = 0; i < 44; i++) {
      const x = 1000 * random() - 20, y = 580 * random() - 20, r = 26 + 9 * random(), d = 9 * sin(.5 * t + i);
      // Leave a clearing for the two cells that are looked at.
      const clear = clamp((Math.hypot((x - 480) / 1.75, y - 262) - 96) / 60);
      faded(c, (.35 + .4 * random()) * lerp(1, clear, apart), () => redBloodCell(c, x + d, y + 5 * cos(.4 * t + i), 2 * r, { t: t + i }));
    }
    faded(c, ease(t, strange - .2, .6) * (1 - apart), () => {
      for (const [x, y] of [[300, 180], [640, 330], [430, 400]]) child(c, x + 6 * sin(.6 * t + x), y + 5 * cos(.5 * t + y), 30, t);
    });
    faded(c, apart, () => {
      const mum = ease(t, own - .2, .7) * (1 - .55 * ease(t, his, .6)), u = lerp(480, 630, ease(t, own - .2, .7));
      child(c, u, 262, 112, .25 * t);
      fill(c, disc(u, 262, 62), mix(C.machine, C.paper, .72));
      line(c, disc(u, 262, 62), slate, 2.4);
      chromosome(c, u - 24, 262, 62, false, mix(C.membrane, C.paper, .25));
      chromosome(c, u + 26, 270, 62, true, mix(C.selfish, C.paper, .12));
      say(c, "Y", u + 27, 214, { size: 27, weight: 750, color: C.selfish, alpha: ease(t, why, .4) });
      say(c, tr("儿子的", "Her son's"), u, 414, { ...word, size: 30, alpha: ease(t, his, .4) });
      faded(c, mum, () => {
        const x = 330;
        fill(c, disc(x, 262, 104), mix(C.paper, C.water, .5));
        bloom(c, x + 30, 300, 90, 60, C.membrane, .18, 4);
        line(c, disc(x, 262, 104), slate, 3);
        fill(c, disc(x, 262, 62), mix(C.machine, C.paper, .72));
        line(c, disc(x, 262, 62), slate, 2.4);
        chromosome(c, x - 25, 262, 62, false, mix(C.membrane, C.paper, .25));
        chromosome(c, x + 25, 262, 62, false, mix(C.membrane, C.paper, .25));
        say(c, tr("妈妈自己的", "Her own"), x, 414, word);
      });
    });
  });
}

// From the window seat into the sea between mother and child.
function crossing(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("ycell", zh, en);
  const womb = at("怀孕的时候", "During pregnancy"), apart = at("本来是隔开的", "is kept apart"), slip = at("可有几个细胞", "But a few cells"), into = at("跑进了", "into the mother's");
  const ask = m("howlong"), end = m("stayed");
  const sea = Math.max(womb + 1.9, apart - 1.1);
  if (t < womb + .9) blood(c, t, m);
  if (t > womb - .1 && t < sea + 1) faded(c, ease(t, womb - .1, .9), () => {
    const on = ease(t, womb + .2, sea - womb + .5);
    view(c, lerp(480, 424, on), lerp(270, 318, on), lerp(1.03, 1.95, on), () => full(c, young));
  });
  if (t > sea) faded(c, ease(t, sea, 1), () => {
    const on = clamp((t - sea) / (end - sea));
    view(c, lerp(420, 500, on), lerp(290, 266, on), lerp(1.24, 1.06, on), () => {
      full(c, placenta);
      // Out of the twigs of the child, through their skin, and across the open sea.
      for (let i = 0; i < 6; i++) {
        const [a, b] = [[190, 296], [152, 366], [304, 236], [206, 408], [330, 196], [176, 330]][i], from = slip + .1 + .5 * i;
        const u = clamp((t - from) / 7);
        if (u <= 0) continue;
        const k = ease(u, .06, .94), x = lerp(a, 440 + 54 * i, k) + 7 * sin(.7 * t + i), y = lerp(b, 150 + 48 * ((i * 5) % 6), k) + 10 * sin(.9 * t + 2 * i) * k;
        faded(c, ease(u, 0, .05), () => child(c, x, y, 9 + 6 * ease(u, 0, .3), t));
      }
      const quiet = 1 - ease(t, ask, .6);
      say(c, tr("孩子的血管", "The child's vessels"), 214, 462, { ...word, size: 23, alpha: ease(t, sea + .8, .5) * quiet });
      say(c, tr("妈妈的血", "The mother's blood"), 590, 462, { ...word, size: 23, alpha: ease(t, Math.max(apart, sea + 1.1), .5) * quiet });
      light(c, 560, 280, 220, .16 * ease(t, into, 1), "#ffdf8c");
    });
  });
}

/** The first steps: a toddler on his own feet, from the light of the window into her arms.
 * He is a paper puppet. One leg stands and carries him over the foot that stays where it is, the other swings past it. */
function steps(c: Pen, t: number, from: number, met: number) {
  const held = ease(t, met - .12, .32), size = .354, long = .8 * totLeg.height * size, wide = .43, floor = 482;
  if (held < 1) {
    full(c, waiting);
    const walked = 4 * clamp((t - from) / (met - from)), n = Math.min(3, Math.floor(walked)), p = walked - n;
    const stand = wide * (1 - 2 * p), swing = -wide * cos(PI * p), lift = sin(PI * p);
    const foot = 822 - n * 2 * long * sin(wide), x = foot + long * sin(stand), y = floor - long * cos(stand);
    // Turned round the hip, the sole flat again when it stands.
    const leg = (a: number, up: number, shade_: number) => {
      c.save();
      c.translate(x + 3 * shade_, y);
      c.rotate(a);
      c.scale(size, size * (1 - .13 * up));
      c.drawImage(totLeg, -.62 * totLeg.width, -.2 * totLeg.height);
      c.restore();
    };
    const near = n % 2 === 0;
    leg(near ? swing : stand, near ? lift : 0, 1);
    leg(near ? stand : swing, near ? 0 : lift, -1);
    c.save();
    c.translate(x, y);
    c.rotate(-.05 + .06 * sin(PI * walked) - .05 * clamp(walked - 3));
    c.scale(size, size);
    c.drawImage(totBody, -.7 * totBody.width, -.93 * totBody.height);
    c.restore();
    // He walks in between her arms.
    c.drawImage(arm, 820 * W / waiting.width, 620 * W / waiting.width, arm.width * W / waiting.width, arm.height * W / waiting.width);
  }
  faded(c, held, () => pose(c, reach, caught, catching, 4, 1, 300, 100, ease(t, met + .3, .7)));
}

// What twenty-seven years are, and what never left.
function years(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("stayed", zh, en);
  const one = at("其中一位", "One of those"), age = at("二十七岁", "twenty-seven"), walks = at("孩子会走路了", "The child learns"), away = at("离开家了", "leaves home"), few = at("那几个细胞", "Those few cells"), end = m("wound");
  if (t < one + .6) crossing(c, t, m);
  if (t > one - .4 && t < walks + .6) faded(c, ease(t, one - .4, .9), () => {
    // One of the eight, with a photograph in her hand.
    const on = clamp((t - one) / (walks - one));
    view(c, lerp(660, 672, on), lerp(214, 210, on), lerp(2.2, 2.6, on), () => full(c, eight));
    const girls = 1 - ease(t, at("女儿的细胞", "Daughters' cells") - .2, .5), line_ = { serif: true, weight: 600, halo: false };
    say(c, tr("最小的儿子", "her youngest son"), 400, 76, { ...line_, size: 32, alpha: ease(t, age - 1.1, .5) * girls });
    say(c, tr("27 岁", "27 years old"), 590, 74, { ...line_, size: 56, alpha: ease(t, age - .1, .5) * girls });
  });
  if (t > walks - .3 && t < away + .6) faded(c, ease(t, walks - .3, .8), () => {
    const on = clamp((t - walks) / (away - walks));
    view(c, lerp(520, 440, on), 270, lerp(1.04, 1.18, on), () => steps(c, t, walks - .3, walks + 2));
  });
  if (t > away - .3 && t < few + .7) faded(c, ease(t, away - .3, .9), () => {
    const on = clamp((t - away) / (few - away + .7));
    view(c, lerp(470, 430, on), lerp(270, 262, on), lerp(1.02, 1.12, on), () => {
      full(c, wave);
      // Down the road between the fields, smaller with every step.
      const u = clamp((t - away + .3) / (few - away + 1)), far = 1 / (1 + 5 * u), h = 205 * far, foot = 326 + 134 * far;
      const step = 1.9 * PI * t, x = through(foot, [342, 288], [350, 296], [394, 300], [450, 292], [532, 330]) + 1.6 * far * sin(step);
      faded(c, 1 - ease(u, .86, .14), () => {
        // Two drawings side by side, one for each foot in front.
        const w = son.width / 2, other = sin(step) < 0 ? 0 : w;
        c.drawImage(son, other, 0, w, son.height, x - w / son.height * h * .47, foot - h - 2.4 * far * Math.abs(sin(step)), h * w / son.height, h);
      });
    });
  });
  if (t > few - .3) faded(c, ease(t, few - .3, 1.2), () => listening(c, t, clamp((t - few) / (end - few)), ease(t, few + .3, 1.2)));
}

/** The window seat, thirty years on. Her hand lies on her heart, and something gold is still there. */
function listening(c: Pen, t: number, on: number, glow: number) {
  view(c, lerp(480, 494, on), lerp(270, 226, on), lerp(1.04, 1.5, on), () => {
    full(c, later);
    light(c, 506, 224, 62 + 10 * pulse(t), glow * (.16 + .24 * pulse(t)), "#ffdf8c");
  });
}

const along = -.3;
// The vessel painted between two strands, from the paper into the wound.
const vessel = [[905, 178], [862, 190], [810, 189], [772, 202], [712, 218], [652, 225], [600, 221], [551, 232]] as const;

/** Heart muscle from near by, drawing together with every beat. */
function muscle(c: Pen, t: number, x: number, y: number, zoom: number, picture: HTMLImageElement, paint: () => void) {
  const k = pulse(t);
  view(c, x, y, zoom, () => {
    c.save();
    c.translate(x, y);
    c.rotate(along);
    c.scale(1 - .022 * k, 1 + .018 * k);
    c.rotate(-along);
    c.translate(-x, -y);
    full(c, picture);
    paint();
    c.restore();
  });
}

function wound(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("wound", zh, en);
  const mice = at("有人看过", "Researchers"), hurt = at("妈妈的心脏受了伤", "When a mother"), come = at("孩子的细胞", "her babies' cells");
  const there = at("在那里，它们", "And there"), take = at("取几个出来", "Take a few"), beat = at("会跳", "all by themselves");
  if (t < mice + .6) listening(c, t, 1, 1);
  if (t > mice - .3 && t < hurt + .6) faded(c, ease(t, mice - .3, .9), () => {
    const on = clamp((t - mice) / (hurt - mice + .6));
    view(c, lerp(420, 330, on), 270, lerp(1.05, 1.24, on), () => {
      // Asleep, she breathes.
      const s = .011 * sin(2.6 * t);
      c.translate(270, 320);
      c.scale(1 + .4 * s, 1 + s);
      c.translate(-270, -320);
      full(c, mouse);
    });
  });
  if (t > hurt - .3 && t < take + .7) faded(c, ease(t, hurt - .3, .9), () => {
    const on = clamp((t - hurt) / (take - hurt));
    muscle(c, t, lerp(480, 474, on), lerp(262, 256, on), lerp(1.2, 1.62, on), wounded, () => {
      const beds = [[446, 262], [520, 232], [478, 288], [500, 206], [420, 236]] as const;
      for (const [i, [bx, by]] of beds.entries()) {
        const u = clamp((t - come + .2 - .5 * i) / (2.4 + .3 * i)), k = ease(u, 0, 1), long = ease(t, there + .2 + .35 * i, 1.4);
        if (u <= 0) continue;
        // Down the fine vessel that runs between the strands, and out of it at the wound.
        const at = k * (vessel.length - .001), j = Math.floor(at), [ax, ay] = vessel[j], [nx, ny] = vessel[j + 1] ?? [bx, by];
        const x = lerp(ax, nx, at - j), y = lerp(ay, ny, at - j);
        faded(c, ease(u, 0, .1), () => child(c, x, y, 13 + (i % 3), t, long, along + .07 * sin(5 * i)));
      }
    });
  });
  if (t > take - .3) faded(c, ease(t, take - .3, .9), () => {
    c.drawImage(ground(), 0, 0, W, H);
    // At first they lie still. Then the first beat, and the next.
    const k = t < beat - .12 ? 0 : pulse(t - beat + .12);
    petriDish(c, 480, 270, 470, { t, colour: mix(C.water, C.paper, .35), inside: () => {
      for (const [x, y, a] of [[424, 178, -.3], [560, 268, .12], [410, 352, .2]]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(1 - .26 * k, 1 + .24 * k);
        child(c, 0, 0, 39, t, 1);
        c.restore();
      }
    } });
  });
  tag(c, tr("小鼠实验", "In mice"), during(t, mice + .3, m("page") - .1, .5));
}

function page(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("page", zh, en);
  const start = m("page"), found = at("也找到过", "heart cells with"), book = at("可那是同一本书", "But it's the same"), news = at("周围的信号", "with new signals"), turns = at("翻开的", "the page that opens");
  if (t < start + .9) wound(c, t, m);
  faded(c, ease(t, start - .1, 1), () => {
    const on = clamp((t - start) / (m("you") - start)), k = ease(t, book - .3, .9);
    muscle(c, t, lerp(520, 420, on), lerp(262, 288, on), lerp(1.08, 1.34, on), heart, () => {
      for (const [i, [x, y]] of [[352, 262], [520, 262], [430, 338]].entries()) faded(c, ease(t, found + .2 + .25 * i, .8), () => child(c, x, y, 20, t, 1, along));
    });
    // The page is held over the muscle, and the paper round it pales what lies behind.
    faded(c, k, () => {
      bloom(c, 640, 270, 330, 250, C.paper, .85, 9);
      // Other signals than in the child gather round it here, and it opens.
      for (let i = 0; i < 9; i++) {
        const u = ease(t, news + .12 * i, 1.3), a = 2.4 * i, r = lerp(330, 150, u);
        faded(c, u * (1 - .8 * ease(t, turns + .4, .8)), () => signal(c, 650 + 1.15 * r * cos(a), 268 + r * .95 * sin(a) + 4 * sin(t + i), 27));
      }
      childBook(c, 650, 268, .82 * k, clamp((t - turns + .2) / 1.1), 1);
    });
  });
  tag(c, tr("在人身上", "In people"), during(t, start + .4, book, .5));
}

function you(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("you", zh, en);
  const start = m("you"), maybe = at("也许，", "maybe not all"), her = at("她的身体里", "Maybe, somewhere"), end = m("finale");
  if (t < start + .9) page(c, t, m);
  if (t < maybe + 1.4) faded(c, ease(t, start - .2, 1), () => {
    const on = clamp((t - start) / (maybe - start + 1.4));
    view(c, lerp(392, 372, on), lerp(258, 252, on), lerp(1.14, 1.26, on), () => full(c, wave));
  });
  const home = m.end("you") + .5;
  if (t > maybe + .3 && t < home + 1.2) faded(c, ease(t, maybe + .3, 1.3), () => listening(c, t, .25 + .75 * clamp((t - maybe) / (home - maybe)), lerp(.6, 1.6, ease(t, her, 1))));
  // He is back.
  if (t > home) faded(c, ease(t, home, 1.1), () => {
    const on = clamp((t - home) / (end - home));
    view(c, lerp(430, 440, on), lerp(262, 220, on), lerp(1.06, 1.42, on), () => {
      full(c, arrive);
    });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const first = m("ycell"), womb = m("ycell", "怀孕的时候", "During pregnancy");
  if (t < first + .7) moved(c, t, m);
  if (t < first - .1) return;
  if (t < womb) return faded(c, ease(t, first - .1, .8), () => blood(c, t, m));
  if (t < m("stayed")) return crossing(c, t, m);
  if (t < m("wound")) return years(c, t, m);
  if (t < m("page")) return wound(c, t, m);
  if (t < m("you")) return page(c, t, m);
  you(c, t, m);
}
