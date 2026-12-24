import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { amber, bay, blue, glaze, light, oval, rail, red, ship, wan } from "./dock-art";
import { lyric } from "./wans";
import { profile, ward } from "./wans-ward";
import { story, wan as walk } from "./wans-art";
import { cup } from "./dock-cup";
import { formScene, windowScene } from "./dock-window";

// The five notes the two women know by heart, from the course's quay picture.
const tune = [0, 1, 0, -1, 0, 1, 1, 0, -1];
const gold = mix(C.energy, C.paper, .33);
const flagged = (i: number) => i === 1 || i === 2;

function note(c: Pen, x: number, y: number, scale: number, ink: string, flag = false) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  fill(c, oval(0, 0, 13, 8.6, -.45), ink);
  line(c, "M11 -5V-46", ink, 3.7);
  if (flag) fill(c, "M10 -46C13 -39 38 -35 25 -11Q30 -29 10 -33Z", ink);
  c.restore();
}

function arrival(c: Pen, t: number, m: Moments) {
  const start = m("harbor");
  const meet = m("harbor", "两位林晚", "The two Lin Wans");
  const dock = meet - .58;
  const offset = 268 * (1 - clamp((t - start) / (dock - start))) ** 1.6;
  const reach = clamp((t - dock) / (meet - dock));
  const gift = m("harbor", "一位，带来一小瓶", "One has brought");
  const step = clamp((t - meet) / Math.max(1.1, gift - meet - .23));
  bay(c, t);
  ship(c, offset, reach);
  say(c, tr("30 年后", "30 years later"), 481, 68, { size: 37, weight: 670, alpha: 1 - ease(t, gift - .38, .38) });
  walk(c, t, true, 0, true);
  c.save();
  c.translate(offset, 0);
  c.shadowColor = light;
  c.shadowBlur = 6;
  walk(c, t, false, step, true);
  c.restore();
}

function singing(c: Pen, t: number, m: Moments) {
  const song = m("harbor", "就唱给她听", "sings it for her");
  const breakAt = m("harbor", "医院里的那一句", "the line from the hospital");
  const alone = m("harbor", "头一回没有接上", "for the first time ever");
  bay(c, t);
  c.drawImage(cached("hush", () => plate(960, 357, p => {
    bloom(p, 474, 132, 687, 208, C.paper, .97, 85);
    bloom(p, 491, 244, 611, 102, C.paper, .86, 471);
  })), 0, 0, 960, 357);
  rail(c);
  wan(c, 287, 316, .41, true, false, -.025, false);
  wan(c, 668, 316, .41, false, false, .012, true);
  const stop = Math.max(breakAt, song + 1.25);
  const first = tr("月亮走，我也走，", "The moon walks on, and I walk too,");
  const ending = tr("我给月亮牵小狗。", "I bring the moon a bowl of stew.");
  // Both voices share the first five notes. Only the woman who stayed
  // knows the next four, sung on their own line below the first two.
  for (const [row, colour] of [blue, red, red].entries()) {
    const y = 110 + row * 76;
    const from = row === 2 ? stop : song;
    const to = row === 2 ? Math.max(alone, stop + 1.23) : stop;
    const notes = row === 2 ? tune.slice(5) : tune.slice(0, 5);
    notes.forEach((pitch, i) => {
      const k = ease(t, lerp(from, to, i / notes.length), .32);
      const v = y + 13 - 11 * pitch + 8 * (1 - k) + 1.5 * Math.sin(t * 1.6 - i * .65);
      faded(c, k, () => note(c, 64 + 45 * i, v, .85, colour, flagged(i)));
    });
    faded(c, ease(t, from, .4), () => lyric(c, row === 2 ? ending : first, 606, y, colour));
  }
}

function shore(c: Pen, t: number, m: Moments) {
  const sing = m("form", "你把刚才那句", "sing that line again");
  const still = m("form", "我还没学会", "I haven't learned it yet");
  const closer = ease(t, sing, still - sing);
  bay(c, t, true);
  rail(c);
  profile(c, false, 0, t);
  profile(c, true, closer * (.59 + .38 * Math.sin(t * 7.6)), t);
  faded(c, closer, () => {
    lyric(c, tr("我给月亮……", "I bring the moon…"), 480, 118, red);
    for (let i = 0; i < 3; i++) note(c, 552 - i * 62, 230 - 15 * tune[i] + 4 * Math.sin(t + i), 1.12, red, flagged(i));
  });
}

function nightSky(c: Pen) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const rng = brushRandom(393);
  for (let i = 0; i < 215; i++) dot(c, rng() * 960, rng() * 413, .35 + 1.3 * rng() ** 3, wash(C.paper, rng() * .7));
  for (let x = -16; x < 990; x += 26) {
    const y = 429 - 29 * Math.sin(x * .014) - 48 * rng();
    line(c, `M${x} ${y}V455`, wash(C.machine, .29), 27);
    dot(c, x, y + 12, 2.6, wash(light, .35 + rng() * .63));
  }
  fill(c, "M0 437H960V540H0Z", C.ink);
  for (let i = 0; i < 93; i++) {
    const x = rng() * 960, y = 437 + 100 * rng();
    line(c, `M${x} ${y}h${6 + rng() * 37}`, wash(i % 3 ? C.machine : light, .13 + .24 * rng()), 1.6);
  }
}

function memoryCup(c: Pen) {
  const bowl = "M-80 0Q-80 68 -42 91Q0 105 47 91Q76 62 80 -6Z";
  glaze(c, bowl, amber, [-45, 14, 39, 61, light, .5], [42, 85, 60, 89, C.ink, .53]);
  line(c, bowl, C.ink, 2);
  line(c, "M-73 32Q0 64 74 32M-66 53Q4 83 67 53", light, 3.7);
  fill(c, oval(0, -1, 80, 26, -.04), C.paper);
  fill(c, oval(0, -1, 73, 20, -.04), blue);
}

function sailing(c: Pen, t: number, m: Moments) {
  const o = (zh: string, en: string) => m("once", zh, en);
  const ask = o("问她们小时候", "about her childhood"), right = o("谁都答得", "every word right");
  const erase = o("删掉一份", "delete one");
  const years = o("那么这三十年", "to find those thirty years");
  const song = o("歌谱", "You can copy");
  const reel = ease(t, Math.max(erase + 1.22, Math.min(years, song - 3)), .58);
  c.drawImage(cached("sky", () => plate(960, 540, nightSky)), 0, 0, 960, 540);
  faded(c, 1 - reel, () => {
    say(c, tr("三十年前，出发那天", "Thirty years ago, departure day"), 562, 51,
      { size: 36, color: light, weight: 650, halo: false, alpha: 1 - ease(t, right, .55) });
    for (const side of [-1, 1]) {
      const x = 480 + 197 * side;
      wan(c, x, 185, .57, side > 0, true);
      tune.slice(0, 5).forEach((pitch, i) => {
        faded(c, ease(t, lerp(ask, right, i / 5), .36), () => note(c, x - 120 + i * 60,
          155 - pitch * 17, 1, light, flagged(i)));
      });
    }
    const cross = ease(t, erase, .64);
    drawn(c, "M548 154L805 468M808 153L551 468", 822, cross, C.paper, 22);
    drawn(c, "M548 154L805 468M808 153L551 468", 822, cross, red, 15);
  });
  faded(c, reel, () => {
    say(c, tr("30 年", "30 years"), 480, 120, { size: 47, weight: 690, color: light, halo: false, alpha: ease(t, years) });
    const start = Math.min(years + .59, song - 2.42);
    for (let i = 0; i < 4; i++) {
      const tile = cached("years-" + i, () => plate(210, 224, q => {
        if (i === 0) {
          q.drawImage(ground("earth"), 0, 0, 210, 224);
          q.translate(-21, 34);
          q.scale(.263, .29);
          ward(q, 0, true, .9, .9, 0, 0);
        } else if (i === 1) {
          q.drawImage(ground("earth"), 0, 0, 210, 224);
          fill(q, "M8 224V120A97 97 0 0 1 202 120V224Z", amber);
          fill(q, "M24 224V123A81 81 0 0 1 186 123V224Z", C.ink);
          bloom(q, 106, 140, 92, 102, C.proton, .81, 29);
          q.translate(105, 110); q.scale(.69, .69); memoryCup(q);
        } else if (i === 2) {
          q.scale(.44, .44); q.translate(-378, 0); bay(q, 0); ship(q);
        } else {
          q.drawImage(ground(), 0, 0, 210, 224);
          for (let j = 0; j < 4; j++) note(q, 33 + j * 46, 139 - 23 * tune[j], 1.1, red, flagged(j));
        }
      }));
      const x = 42 + i * 222;
      const dark = ease(t, lerp(start, song - .61, i / 3), .55);
      faded(c, 1 - .94 * dark, () => {
        fill(c, `M${x - 3} 185h216v230h-216Z`, light);
        c.drawImage(tile, x, 188, 210, 224);
      });
    }
  });
}

function score(c: Pen) {
  const sheet = "M6 5Q225 1 613 6L637 304Q304 297 2 306Z";
  glaze(c, sheet, C.paper, [563, 221, 171, 137, amber, .16], [81, 83, 227, 101, light, .48]);
  line(c, sheet, C.ink, 2);
  for (let row = 0; row < 2; row++) {
    const y = 101 + row * 131;
    for (let j = -2; j <= 2; j++) line(c, `M47 ${y + j * 14}h529`, C.inkSoft, 1.24);
    for (const x of [47, 368, 576]) line(c, `M${x} ${y - 28}v56`, C.ink, 2);
    c.save();
    c.translate(77, y);
    line(c, "M-9 45C-10 57 12 56 10 37L-5 -28Q-7 -46 2 -53C30 -19 -31 -18 -20 12C-15 37 25 32 16 6C12 -6 -12 -3 -7 15", C.ink, 4.2);
    dot(c, -8, 42, 5.5, C.ink);
    c.restore();
    tune.forEach((pitch, i) => note(c, 126 + i * 53, y + 7 - pitch * 14, .79, C.ink, flagged(i)));
  }
}

// The edges stay put as more sheets appear. Scrolling a stack of thin
// parallel lines would flicker, even at a rather low speed.
function pages(c: Pen) {
  const rng = brushRandom(34);
  for (let y = 373; y > 119; y -= 3 + rng() * 5) {
    const x = 7 + rng() * 16;
    const d = `M${x} ${y}q340 ${-7 + 15 * rng()} ${617 + 15 * rng()} ${7 * rng()}l-26 -122h-587Z`;
    fill(c, d, mix(C.paper, amber, .06 + .21 * rng()));
    line(c, d, C.inkSoft, 1.5);
  }
  bloom(c, 47, 275, 181, 127, C.ink, .29, 333);
}

function copies(c: Pen, t: number, m: Moments) {
  const copy = m("once", "抄一千遍", "copy the sheet music");
  const now = m("once", "正在唱的这一遍", "But this singing");
  const end = m.end("once");
  const height = ease(t, copy, Math.max(.64, now - copy - .49)), live = ease(t, now, .84);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const page = cached("score", () => plate(644, 312, score));
  faded(c, 1 - live, () => {
    const y = 102 - height * 76 + 56 * live;
    const stack = cached("spines", () => plate(678, 384, pages));
    c.save();
    c.beginPath();
    c.rect(0, y + 298, 960, 10 + height * 245);
    c.clip();
    c.drawImage(stack, 143, 192, 678, 384);
    c.restore();
    c.drawImage(page, 158, y, 644, 312);
  });
  if (t < now) return;
  // A single, continuously sung line takes the place of the ink on the paper.
  const sounded = clamp((t - now - .47) / Math.max(1.25, end - now - .83));
  const trace = new Path2D();
  let x = 0, y = 0;
  for (let i = 0; i <= 720; i++) {
    const u = Math.min(sounded, i / 720);
    x = 90 + 780 * u;
    const n = Math.min(7, Math.floor(u * 8)), f = u * 8 - n;
    const pitch = lerp(tune[n], tune[n + 1], .5 - .5 * Math.cos(f * Math.PI));
    y = 265 - 79 * pitch + 4 * Math.sin(106 * u) + 8 * Math.sin(23 * u);
    trace.lineTo(x, y);
    if (u === sounded) break;
  }
  faded(c, ease(t, now + .32, .51), () => {
    line(c, trace, wash(amber, .12), 29);
    line(c, trace, wash(amber, .25), 14);
    line(c, trace, gold, 5);
    line(c, trace, light, 2);
    note(c, x, y, 1.53, light);
  });
}

// Compose dissolves on a separate sheet. Fading the pen itself would let
// the sea show through the coats, and the fingers through the cup.
function sequence(c: Pen, t: number, m: Moments) {
  const scenes: [number, (p: Pen, t: number, m: Moments) => void][] = [
    [m("harbor"), arrival],
    [m("harbor", "一位，带来一小瓶", "One has brought"), p => cup(p, t, m, false)],
    [m("harbor", "留下的那位", "So the one who stayed"), singing],
    [m("form"), windowScene],
    [m("form", "看了看那张表", "look at the form"), formScene],
    [m("form", "冰快化完了", "The ice is almost gone"), p => cup(p, t, m, true)],
    [m("form", "回来的那位说", "And the one who's come back") + .71, shore],
    [m("once"), sailing],
    [m("once", "歌谱", "You can copy"), copies],
  ];
  const current = scenes.reduce((i, [at], j) => at <= t ? j : i, 0);
  const [at, next] = scenes[current];
  const k = current ? ease(t, at, .78) : 1;
  if (k === 1) return next(c, t, m);
  scenes[current - 1][1](c, t, m);
  const layer = cached("cut", () => plate(960, 540, () => {}));
  const p = layer.getContext("2d")!;
  p.save();
  next(p, t, m);
  p.restore();
  faded(c, k, () => c.drawImage(layer, 0, 0, 960, 540));
}

export function paint(c: Pen, t: number, m: Moments) {
  sequence(c, t, m);
  // Change corners in the dissolves. The pouring hand needs the whole left edge.
  const flask = m("harbor", "一位，带来一小瓶", "One has brought");
  const song = m("harbor", "留下的那位", "So the one who stayed");
  const right = during(t, flask, song + .78, .78);
  faded(c, Math.abs(1 - 2 * right), () => {
    if (right > .5) c.translate(670, 0);
    story(c);
  });
}
