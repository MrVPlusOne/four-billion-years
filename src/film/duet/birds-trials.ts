import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, drawn, during, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { low, middle, note } from "./bird-art";
import { choir, evening, music, sill, singer, tick, voice } from "./birds-art";

const green = mix(C.ok, C.ink, .36), red = mix(C.selfish, C.ink, .21);
const bronze = mix(C.ink, C.energy, .33);

// Replay of the main pond in sims/song-pond.ts. Its drawLots is private.
// Listener counts for the founders and twelve draws, seed 2231, advancing the
// twenty neighbouring ponds between draws, just as in the lecture.
// All 30 first-generation chicks qualify in both the beat and fixed tests.
const counts = {
  fixed: [6, 3, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  varied: [6, 8, 8, 9, 10, 9, 11, 11, 11, 11, 12, 12, 12],
};

function times(m: Moments) {
  const test = (zh: string, en: string) => m("nolisten", zh, en);
  const repeat = (zh: string, en: string) => m("sameexam", zh, en);
  return {
    reset: test("你换一条规矩", "you change the rule"),
    vary: test("每回都临时换个音", "Sing a different last note"),
    match: test("接得上的", "and only count"),
    count: test("所以", "So if you want"),
    missed: test("又没有考到的", "and nobody tests"),
    again: m("sameexam"),
    looks: repeat("看着像", "that looks right"),
    pickup: repeat("每回都要接得上", "Every time"),
    lead: repeat("领唱的那一位", "the lead singer"),
    high: repeat("每回都用同一个高音", "always ends on the same high"),
    deaf: repeat("不会听的", "the bird that can't hear"),
    right: repeat("也照样次次接对", "gets it right every time"),
    score: repeat("因为谱子上写的", "because that's the note"),
    note: repeat("本来就是那个音", "on its sheet anyway"),
    dozen: repeat("又过了十几代", "A dozen generations later"),
    listeners: repeat("会听的，还是", "the ones that listen"),
    heart: repeat("是会不会背", "You're testing who has learned it by heart"),
  };
}
type Times = ReturnType<typeof times>;

// Print each ending in the same place. The lead's last note, the left
// bird's first, and the note printed on the right can be compared by eye.
function audition(c: Pen, t: number, p: Times, fixed: boolean) {
  const start = fixed ? p.high : p.vary, reply = fixed ? p.high + .65 : p.match;
  const pitch = fixed ? 1 : 1 - 2 * ease(t, start + .18, .64);
  const echo = fixed ? 1 : 1 - 2 * ease(t, reply - .15, .47);
  const room = fixed ? ease(t, p.pickup, Math.max(1.55, p.lead - p.pickup)) : 1;
  const shown = fixed ? p.looks : p.reset;
  const sheet = fixed ? ease(t, p.score, .63) : 1;
  const d = 50, y = 141 + 9 * room;
  const beat = (t - (fixed ? p.lead : p.reset)) / .32;
  const answer = (t - reply) / .28;
  const duet = fixed ? (t - p.right) / .29 : answer;
  const foot = 428 - 10 * room, width = 290 - 21 * room;
  const listen = during(t, start, reply + .43, .42);
  sill(c, foot - 6);
  const words = [tr("领唱", "Lead"), tr("会听", "Listens"), tr("照谱唱", "Fixed score")];
  const x = [166, lerp(240, 480, room), lerp(720, 794, room)];
  const repeated = fixed ? during(t, p.high, p.score) * Math.sin((t - p.high) * 3.65) ** 6 : 0;
  const lead = Math.min(3, beat) + ease(t, start, .4);
  const focus = [start + (fixed ? 0 : .66), reply, fixed ? p.right : reply];
  for (let i = 0; i < 3; i++) {
    const ink = [C.ink, green, red][i];
    const fade = fixed && i === 2 ? 1 - .54 * during(t, p.lead, p.deaf + .46)
      : fixed && i === 1 ? 1 - .65 * during(t, p.missed + .63, p.again + .6, 1.23) : 1;
    const sung = [beat, answer, duet][i];
    const heard = [pitch, echo, 1][i];
    const known = !fixed || i === 2 || t >= (i === 1 ? reply : start);
    const intro = fixed && !i ? ease(t, p.lead) : 1;
    faded(c, fade * intro, () => {
      const ending = i === 0;
      const show = ease(t, shown, .54);
      say(c, words[i], x[i] - 10, foot + 31, { size: 27, weight: 670, color: ink });
      const bill = ending ? Math.max(voice(sung), repeated) : voice(sung);
      singer(c, x[i], foot, width, t + i * .9, i === 1, bill, i === 1 ? listen : 0, known ? heard : undefined);
      faded(c, show, () => {
        const marked = !fixed ? 4 : ending ? lead : sung;
        music(c, x[i], y, d, heard, marked, i === 2 ? sheet : 0, ending, fixed && i ? 1 : 0);
        const nx = x[i] + (ending ? 1 : -1) * 1.5 * d;
        const ny = y - .44 * d * heard;
        const colour = i === 2 && !fixed ? red : pitch < 0 ? low : middle;
        ring(c, nx, ny - 14, 22, 33, ease(t, focus[i], .46), colour);
        if (ending && repeated > 0) note(c, nx, ny, d * (.2 + .065 * repeated), middle);
        if (!ending) tick(c, x[i] + 95, foot + 33, ease(t, (fixed ? p.right : p.match) + .23), fixed || i === 1);
      });
    });
  }
  if (fixed) {
    const know = during(t, p.pickup, p.lead + .4);
    faded(c, know, () => {
      for (const i of [1, 2]) ring(c, x[i] - 1.5 * d, y, 24, 44, know, bronze);
    });
    const mark = during(t, p.note, p.dozen + .17);
    faded(c, mark, () => ring(c, x[2] - 1.5 * d, y - .44 * d - 14, 27, 39, mark, bronze));
  }
  const edge = y - .44 * d * pitch - 35;
  const arc = `M${x[0] + 1.5 * d + 17} ${edge}Q323 64 ${x[1] - 1.5 * d - 17} ${edge}`;
  faded(c, during(t, start + (fixed ? 0 : .83), reply + 1.47), () => {
    drawn(c, arc, fixed ? 134 : 170, ease(t, start + (fixed ? 0 : .72), reply - start), pitch < 0 ? low : middle, 2.5);
  });
}

type Rule = "song" | "fixed" | "varied";

export function heading(c: Pen, rule: Rule, alpha: number) {
  const title = rule === "song" ? tr("照谱唱", "Same notes every time") :
    rule === "fixed" ? tr("总是同一个高音", "Always the same high note") :
    tr("临时换音", "A new last note each time");
  say(c, title, 480, 45, { size: 35, weight: 690, alpha });
}

// The founders are generation one. A place changes hands all at once,
// so a bar and its count always describe the very same draw.
export function counters(c: Pen, t: number, generation: number, rule: Rule) {
  const data = rule === "varied" ? counts.varied : counts.fixed;
  const current = Math.floor(generation);
  say(c, tr(`第 ${current + 1} 代`, `Generation ${current + 1}`), 480, 111, { size: 38, weight: 710 });
  for (const row of [0, 1]) {
    const y = 207 + row * 119, ink = row ? red : green;
    const n = row ? 12 - data[current] : data[current];
    singer(c, 102, y + 28, 105, t + row, !row, 0, 0, 1);
    say(c, row ? tr("不会听的", "Non-listeners") : tr("会听的", "Listeners"), 158, y,
      { align: "left", size: 28, weight: 660, color: ink });
    const bar = new Path2D();
    bar.roundRect(360, y - 27, 420, 54, 7);
    fill(c, bar, wash(C.machine, .13));
    c.save(); c.clip(bar);
    c.fillStyle = ink;
    c.fillRect(360, y - 27, 35 * n, 54);
    for (let i = 1; i < 12; i++) line(c, `M${360 + 35 * i} ${y - 27}v54`, C.paper, 3);
    c.restore();
    line(c, bar, wash(ink, .46), 1.6);
    say(c, String(n), 850, y, { size: 62, weight: 740, color: ink });
  }
  if (rule !== "song") say(c, tr("共 12 个位置", "12 places in all"), 480, 428, { size: 31, weight: 620 });
}

export function trials(c: Pen, t: number, m: Moments) {
  const p = times(m);
  const first = ease(t, p.count, .73), again = ease(t, p.missed, .86);
  // Set the founders in place at the end of the score. Run the twelve
  // draws during “a dozen generations later”, then hold the result.
  const finish = ease(t, lerp(p.note, p.dozen, .56), .55);
  const byHeart = ease(t, p.heart, .73);
  // The test is named when the lead changes pitch. Leave the name in
  // place as we return to the founders, then draw the next generations.
  faded(c, 1 - ease(first, 0, .56), () => audition(c, t, p, false));
  faded(c, ease(first, .46, .54) * (1 - ease(again, 0, .54)), () => {
    const gen = 12 * clamp((t - p.count - 1.46) / Math.max(1, p.missed - p.count - 2.1));
    counters(c, t, gen, "varied");
  });
  heading(c, "varied", ease(t, p.vary, .46) * (1 - ease(again, 0, .54)));
  faded(c, ease(again, .42, .58) * (1 - ease(finish, 0, .54)), () => audition(c, t, p, true));
  faded(c, ease(finish, .46, .54) * (1 - byHeart), () => {
    const gen = 12 * clamp((t - p.dozen) / (p.listeners - p.dozen));
    counters(c, t, gen, "fixed");
  });
  heading(c, "fixed", ease(t, p.high, .46) * (1 - byHeart));
  faded(c, byHeart, () => {
    // The same three voices will still be singing when the wire is cut.
    evening(c, t, 1);
    choir(c, t, (t - p.heart - .32) / .25, 1, true);
  });
}
