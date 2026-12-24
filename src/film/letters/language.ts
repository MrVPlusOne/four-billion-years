// First on a single line across four portraits, then in the portraits themselves.
import { tr } from "../../i18n";
import { bloom, brushRandom, line, plate, type Pen } from "../../sims/illustration";
import { FONT } from "../../sims/lib";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, tenfold, wash } from "../kit";
import { letter } from "../molecules";
import { titleCard } from "../replicators/origin";
import { insulin } from "./language-insulin";
import { printed, portraits } from "./language-portraits";
import { leaf } from "./language-title";
import { black } from "./tobacco-plant";

// The middle four type blocks stay put as the others fall away.
const alphabet = "ATGC";
const text = "CCATGTGATGAGCCATGACTGT" + alphabet + "GGATCGACGTTACAGATCGGAG";
const isMiddle = (i: number) => i >= 22 && i < 26;
const night = () => cached("sky", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  bloom(c, 298, 357, 606, 397, black, .9, 83);
  bloom(c, 847, 35, 310, 330, C.membrane, .27, 14);
  bloom(c, 38, 42, 266, 228, C.ok, .17, 86);
}));

function common(c: Pen, t: number, read: number, expand: number, multiply: number) {
  const reveal = clamp((t - read) / 1.18);
  const p = lerp(20, 154, clamp((expand - .086) / .914)) * tenfold(1, .14, multiply);
  const y = (i: number) => lerp(282 + 40 * Math.cos((i - 29) * .166) + 3 * Math.sin(t + i * .32), 253, expand);
  // The far ends of the line should fade in place, without sweeping sideways.
  const x = (i: number) => 480 + (isMiddle(i) ? p : 20) * (i - 23.5);
  const edge = new Path2D();
  for (let i = -1; i <= text.length; i++) edge.lineTo(x(i), y(i));
  const boxes = ease(expand, .03, .53) * (1 - ease(multiply, 0, .42));
  faded(c, 1 - ease(expand, 0, .14), () => {
    c.beginPath();
    c.rect(0, 0, (W + 60) * reveal, H);
    c.clip();
    line(c, edge, wash(C.paper, .42), 41);
    line(c, edge, wash(C.paper, .92), 33);
  });
  for (let i = 0; i < text.length; i++) {
    const hero = isMiddle(i);
    const alpha = ease(reveal, i / 51, .078) * (hero ? 1 : 1 - ease(expand, 0, .086));
    if (!alpha) continue;
    if (hero && boxes) letter(c, x(i), y(i), p, { base: text[i], alpha: alpha * boxes });
    // Match the type inside each block, including its slight lift off the centre.
    if (boxes < 1) say(c, text[i], x(i), y(i) - (hero ? .05 * p : 0), {
      size: multiply ? .67 * p : Math.max(21, .67 * p), color: multiply ? C.paper : C.ink,
      weight: 700, halo: false, alpha: alpha * (1 - boxes),
    });
  }
}

// A few rows close by. The stream recedes into a whole field of type,
// which stays still once it is too fine to follow an individual letter.
function stream(c: Pen, t: number, multiply: number, fade: number) {
  if (multiply <= 0 || fade === 1) return;
  const pitch = 154 * tenfold(1, .14, multiply);
  const rand = brushRandom(61);
  c.save();
  c.fillStyle = mix(C.water, C.paper, .4);
  c.font = `700 ${Math.max(17, pitch * .67)}px ${FONT}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = -12; i <= 12; i++) {
    const offset = i ? (rand() - .5) * (1 + 6 * multiply) : 0;
    const y = 253 + pitch * (i * 1.12 - .05);
    const alpha = .48 + .25 * Math.sin(i + .8 * t);
    for (let j = -27; j <= 26; j++) {
      const letter = alphabet[Math.floor(rand() * 4)];
      const k = j + .5;
      if (!i && Math.abs(k) < 2) continue;
      const x = 480 + (k + offset) * pitch;
      if (x < -pitch || x > W + pitch || y < -pitch || y > H + pitch) continue;
      c.globalAlpha = alpha * ease(multiply, .06, .42) * (1 - fade);
      c.fillText(letter, x, y);
    }
  }
  c.restore();
}

function images(c: Pen, t: number, m: Moments, at: number[]) {
  const read = m("insulin", "读的居然", "You all read");
  const four = m("alphabet", "一共只有", "has just four");
  const next = m("alphabet", "四个字母，写出", "With four letters");
  const fly = m("alphabet", "写出了一只", "it spells out a firefly");
  const you = m("alphabet", "也写出了你", "and it spells out you");
  const how = m("alphabet", "它到底", "So how");
  const enter = m("alphabet", "我们就钻进", "we go inside");
  const start = Math.max(how + .72, you + 2.37);
  const dive = ease(t, start, enter - start + 1.41);
  const cell = ease(t, enter, .64);
  const lift = Math.max(read + 2.68, m("alphabet") - .23);
  const expand = ease(t, lift, four - lift);
  const startRows = Math.max(four + 1.5, next + .24);
  const u = clamp((t - startRows) / (fly + .54 - startRows));
  const multiply = u * u * (3 - 2 * u);
  const dark = ease(expand, .04, .86);
  const recede = ease(t, fly, .77);

  c.drawImage(ground(), 0, 0, W, H);
  const back = ease(t, at[0] - .22, Math.max(at[3] - at[0] + .54, 2.22));
  faded(c, 1 - ease(expand, 0, .53), () => {
    camera(c, lerp(130, 480, back), 266, lerp(1.77, 1, back), () => portraits(c, t, at));
  });
  faded(c, dark, () => c.drawImage(night(), 0, 0, W, H));
  if (t < read) return;
  stream(c, t, multiply, recede);
  faded(c, 1 - ease(t, fly, .48), () => common(c, t, read, expand, multiply));
  if (t < fly) return;

  // Take aim at one place between the shoulders, keeping it in frame all the way in.
  const z = tenfold(1, 21, dive);
  const x = lerp(780, 480, dive), y = lerp(169, 270, dive);
  const cx = 780 - (x - 480) / z, cy = 169 - (y - 270) / z;
  faded(c, 1 - cell, () => camera(c, cx, cy, z, () => printed(c, t, fly, you)));
  faded(c, ease(t, enter + .12, .94), () => c.drawImage(ground("water"), 0, 0, W, H));
  if (cell > .025) animalCell(c, x, y, 22.5 * z * cell, { t, cut: ease(t, enter + .35, .82) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const at = [
    m("insulin", "细菌、烟草", "A bacterium"), m("insulin", "烟草、萤火虫", "a tobacco plant"),
    m("insulin", "萤火虫，还有你", "a firefly"), m("insulin", "还有你", "and you"),
  ];
  const title = m("title"), turn = ease(t, at[0], .62), card = ease(t, title, .68);
  if (turn < 1) insulin(c, t, m);
  if (card < 1) faded(c, turn, () => images(c, t, m, at));
  if (t < title) return;
  faded(c, card, () => leaf(c, t - title));
  titleCard(c, t, title, m("zipper"), tr("四十亿年 · 第 4 集", "Four Billion Years · Episode 4"), tr("四个字母", "Four Letters"));
}
