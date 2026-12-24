// Fixed triplet windows. The last three words move with their letters,
// so an extra base can shift all three relative to the reading frame.
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, ease, faded, lerp, mix, say, wash } from "../kit";
import { aminoAcid } from "../molecules";
import { translate } from "../letters/stop";

const prefix = "TACC", off = "TG", insert = "TCCAA", suffix = "GGGTTTAAA";
const words = (prefix + off + suffix).replaceAll("T", "U").match(/.../g)!.map(translate);
const tones = [C.membrane, C.energy, C.ok];
const blue = mix(C.membrane, C.ink, .31), green = mix(C.ok, C.ink, .22);

export function readingFrame(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("frame", zh, en);
  const first = at("是三个字母", "it reads the letters"), second = at("三个字母，一个词", "three at a time");
  const more = at("一个词一个词", "word by word"), seam = at("接口那里", "At the seam");
  const cut = at("随手剪掉", "a few letters are snipped"), add = at("又添上几个", "and a few are added");
  const sum = at("算下来", "If that comes"), three = at("正好多出三个", "exactly three extra");
  const read = at("后面照样", "everything after"), one = at("多一个", "One extra");
  const two = at("或者多两个", "or two"), shift = at("后面的词", "and every word");
  const spacing = [first, second, more, lerp(more, seam, .3), lerp(more, seam, .61)];

  // The chain is read once, before making the cut.
  faded(c, 1 - ease(t, seam), () => {
    words.forEach((kind, i) => {
      const x = 173 + 153 * i, y = 130 + 3 * Math.sin(t + i);
      faded(c, ease(t, spacing[i], .36), () => {
        if (i) line(c, `M${x - 122} 130L${x - 30} ${y}`, C.inkSoft, 5);
        line(c, `M${x} ${y}V222`, C.muted, 1.5);
        aminoAcid(c, x, y, 34, { kind });
      });
    });
  });
  const up = ease(t, one, .58), cutOut = ease(t, cut, .68), added = ease(t, add, .86);
  const result = ease(t, three, .46);
  const text = { size: 48, weight: 690, halo: false };
  faded(c, 1 - up, () => {
    say(c, "−2", 289, 415, { ...text, alpha: cutOut });
    say(c, "+5", 426, 415, { ...text, color: blue, alpha: added });
    say(c, "=", 537, 415, { ...text, alpha: ease(t, sum) });
    say(c, "+3", 645, 415, { ...text, color: green, alpha: result });
  });

  for (const n of [3, 1, 2]) {
    const original = n === 3;
    const start = n === 1 ? one : Math.max(one + 1.17, two + .43);
    const show = original ? 1 : ease(t, start + .23, .49);
    const small = original ? up : n === 1 ? ease(t, Math.max(one + 1.08, two + .26), .64) : 0;
    if (!show) continue;
    const edit = original ? added : ease(t, start + .23, .69);
    const slip = original ? 0 : ease(t, Math.max(start + .64, n === 1 ? one + .7 : shift), .6);
    const y = lerp(original ? 272 : 318 + 55 * (1 - show), original ? 71 : 157, small);
    const pitch = original ? lerp(51, 44, ease(t, seam, .75)) : 44;
    const left = original ? lerp(97, 84, ease(t, seam, .75)) : 84;
    faded(c, show * (1 - .12 * small), () => {
      c.translate(480, y);
      c.scale(1 - .43 * small, 1 - .43 * small);
      c.translate(-480, 0);
      const base = (b: string, i: number, dy = 0, color = C.ink, alpha = 1) =>
        say(c, b, left + pitch * (i + .5), dy, { size: 44, weight: 670, color, halo: false, alpha });
      const changed = original ? ease(t, read, .62) : 0;
      for (let j = 0; j < 6; j++) {
        const box = new Path2D();
        box.roundRect(left + 3 * j * pitch + 3, -39, 3 * pitch - 6, 78, 12);
        const lit = original ? (j === 5 ? added : ease(t, spacing[j], .42)) : (j === 5 ? edit : 1);
        const startColor = j < 2 ? C.machine : tones[(j + 1) % 3];
        const aligned = j === 2 ? C.machine : tones[j % 3];
        const tone = j < 2 ? C.machine : mix(original ? mix(startColor, aligned, edit) : startColor, C.dead, slip);
        fill(c, box, wash(tone, .2 * lit));
        line(c, box, wash(mix(tone, C.inkSoft, .24), .73 * lit), 2.3);
      }
      [...prefix].forEach((b, i) => base(b, i));
      const remove = original ? cutOut : ease(edit, 0, .43);
      [...off].forEach((b, i) => base(b, 4 + i, 104 * remove, C.inkSoft, 1 - remove));
      const length = n + off.length;
      [...insert.slice(0, length)].forEach((b, i) => {
        const land = ease(edit, .34 + .075 * i, .36);
        base(b, 4 + i, -100 * (1 - land), blue, land);
      });
      const delta = original ? -2 * ease(cutOut, .48, .52) + 5 * ease(added, 0, .72) : n * ease(edit, 0, .66);
      for (const [i, b] of [...suffix].entries()) {
        const tone = mix(mix(tones[Math.floor(i / 3)], C.ok, changed), C.muted, slip);
        const x = left + (6 + i + delta) * pitch;
        line(c, `M${x + (i % 3 ? 0 : 6)} 50h${pitch - (i % 3 === 1 ? 0 : 6)}`,
          wash(tone, ease(t, more, .54)), 6);
        base(b, 6 + i + delta, 0, mix(C.ink, C.muted, slip));
      }
      say(c, "+" + n, original ? 5 : lerp(480, 5, ease(small, 0, .5)), original ? 0 : 108 * (1 - ease(small, .5, .5)), {
        ...text, size: 48 + 6 * small, color: original ? green : blue, alpha: original ? small : 1,
      });
    });
  }
}
