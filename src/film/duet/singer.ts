import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { dial } from "./bird-art";
import { dwarf, ember, gold, night, singer, straw, type Pose } from "./singer-art";
import { city, continuation, firstHalf, recording, stranger, sung, tape, variants } from "./singer-song";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("lastsinger", zh, en);
  const b = (zh: string, en: string) => m("onething", zh, en);
  const d = (zh: string, en: string) => m("other", zh, en);
  return {
    story: m("lastsinger"), star: a("最后一颗星", "The last star"), out: a("灭了", "gone out"),
    bird: a("一位歌手", "A singer"), half: a("正唱到半句", "halfway through"),
    home: a("是从地球带来的", "came from Earth"), record: a("最老的那份录音", "On the oldest recording"),
    women: a("两个女人", "two women"), laugh: a("忽然笑了起来", "suddenly start laughing"),
    word: a("有一个字", "there's one word"), blur: a("怎么也听不清", "nobody has ever"),
    later: a("后来的人", "Ever since"), versions: a("各猜各的", "people have made"),
    build: a("光这一个字的唱法", "Ways to sing"), blocks: a("就攒了整整一座城", "piled up into a whole city"),
    pick: a("随便挑哪一版", "Whichever one you pick"), predict: a("它都猜得中", "the singer can guess"),
    once: a("只有一次", "Only once"), far: a("远处有谁", "someone far away"),
    answer: a("接了一个音", "answer with a note"), new: a("这里从来没有人", "nobody here"),
    past: m("onething"), two: b("两份能量", "energy for two things"),
    song: b("够把歌唱完", "to finish the song"), antenna: b("也够再听一次", "to listen once more"),
    storm: b("可许多年前", "But many years ago"), break: b("屋顶坏过一回", "the roof broke"),
    spend: b("用掉了一份", "and that took half"), now: b("现在", "Now there's"),
    one: b("只够做一件事", "only enough to do one thing"), finish: b("把这支歌唱完", "It can finish"),
    or: b("或者", "Or it can"), switch: b("打开天线", "turn on the antenna"),
    away: b("远处有没有谁", "in case someone"), gone: b("那边", "There may have been"),
    quiet: m.end("onething"), listen: m("listen"), heard: m.end("listen"),
    other: m("other"), sing: d("它把歌", "It finished"), last: d("唱完了", "the song"),
    perhaps: d("因为说不定", "Because perhaps"), distant: d("远处也有一位", "far away"),
    receive: d("正开着天线", "with their antenna on"), wait: d("等着", "waiting"),
    end: m("baby"),
  };
}
type Plan = ReturnType<typeof plan>;

interface View { x: number; y: number; scale: number }
const near = { x: 278, y: 302, scale: 1.41 };
const small = { x: 172, y: 340, scale: .98 };
const chest = { x: 28, y: 263, scale: 4.25 };

function move(a: View, b: View, k: number) {
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), scale: lerp(a.scale, b.scale, k) };
}

function perch(c: Pen, v: View, pose: Pose, distant = false) {
  c.save();
  c.translate(v.x, v.y);
  c.scale(distant ? -v.scale : v.scale, v.scale);
  singer(c, pose, distant);
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  night(c);
  const heat = ease(t, p.star, .45) * (1 - ease(t, p.out - .45, .45));
  if (heat) dwarf(c, heat, ease(t, p.story, p.star - p.story + .97));
  // Pull back in the breath before the recording. Even the tip of
  // the bill is to the left of the cassette as it first comes into view.
  const reading = ease(t, p.record - .84, 1.54);
  const approach = ease(t, p.past - .56, p.two - p.past + 1.39);
  const back = ease(t, p.one, p.finish - p.one + .58);
  const choice = { x: 296, y: 314, scale: 1.38 };
  const memory = move(near, small, reading);
  const v = move(move(memory, chest, approach), choice, back);

  // Cut under darkness to the same instant. Folding the antenna back
  // down would make the alternate ending look like a second try.
  const reset = lerp(p.other, p.sing, .42);
  const again = t >= reset;
  const cut = during(t, p.other, p.sing, (reset - p.other) * .95);
  const vocal = during(t, p.half, p.record + .3, .47) + during(t, p.sing, p.perhaps + .4, .46);
  const offer = ease(t, p.spend, .42);
  const unfold = Math.max(2.27, p.heard - p.listen + .4);
  const dark = Math.max(p.last + 1, p.perhaps + .47);
  // Either choice spends the same last light. Only the cut restores it.
  const paid = again ? ease(t, p.last, dark - p.last) : ease(t, p.listen + unfold, .86);
  const pose: Pose = {
    t: Math.min(t, dark) - p.story,
    sing: vocal * (.71 + .23 * Math.sin((t - p.half) * 6.8)),
    open: again ? 0 : clamp((t - p.listen) / unfold),
    focus: again ? 0 : ease(t, p.listen, .69) * (1 - paid),
    reserve: ease(t, p.two, .53) * (1 - offer),
    remaining: 1 - paid,
    dim: .14 + .1 * reading * (1 - approach) + .43 * paid,
  };
  faded(c, ease(t, p.bird, .81) * (1 - ease(t, p.distant, .68)), () => perch(c, v, pose));
  if (t < p.past + .32) archive(c, t, p);
  if (t > p.song && t < p.finish) repairs(c, t, p, v);
  if (t >= p.finish) endings(c, t, p, v, pose);
  faded(c, Math.max(cut, ease(t, p.end - .92, .82)), () => night(c));
  const title = { size: 43, color: straw, weight: 660, halo: false };
  say(c, tr("一个结尾", "One ending"), 696, 285,
    { ...title, alpha: during(t, p.listen, p.listen + 2.86, .4) });
  say(c, tr("另一个结尾", "Another ending"), 696, 285,
    { ...title, alpha: during(t, p.other + .16, p.sing + .16, .33) });
  faded(c, during(t, p.past - .4, p.finish, .69), () => {
    c.fillStyle = wash(C.ink, .84); c.fillRect(35, 23, 224, 43);
  });
  say(c, tr("编出来的故事", "A made-up story"), 52, 44, { size: 22, weight: 620, color: C.paper, align: "left",
    halo: false, alpha: during(t, p.story, p.end, .6) });
}

function archive(c: Pen, t: number, p: Plan) {
  faded(c, during(t, p.half, p.record + .24, .62), () => {
    firstHalf(c, t - p.home, ease(t, p.half, p.home - p.half), during(t, p.home, p.record + .18, .55));
  });
  const women = ease(t, p.women, Math.max(1.21, p.laugh - p.women + .09));
  const laugh = ease(t, p.laugh, p.word - p.laugh + .3);
  const gap = ease(t, p.word, p.blur - p.word + .19);
  faded(c, during(t, p.record + .26, p.build + .13, .62), () => tape(c, t, gap));
  faded(c, during(t, p.women, p.later + .12, .61), () => {
    c.translate(132, 269); c.scale(.84, .49);
    recording(c, t, women, laugh, gap);
  });
  faded(c, during(t, p.versions, p.build + .52, .36), () => {
    c.translate(0, 94);
    variants(c, clamp((t - p.versions) / (p.build - p.versions + .46)));
  });
  const guess = clamp((t - p.predict) / (p.once - p.predict));
  const picked = 1 - ease(t, p.once + .08, .89);
  faded(c, during(t, p.build, p.new + .7, .82) * (1 - .84 * ease(t, p.once, 1)), () => {
    city(c, ease(t, p.build, p.blocks - p.build + .96),
      picked * ease(t, p.pick), picked * ease(guess, .28, .17), guess);
  });
  faded(c, 1 - ease(t, p.past - .65, .76), () => {
    stranger(c, ease(t, p.far, .6), ease(t, p.answer, p.new - p.answer + .42));
  });
}

const panel = "M653 160L721 199L711 228L644 189Z";

function house(c: Pen) {
  const wall = new Path2D("M476 257L625 166L717 215L792 250V392H476Z");
  fill(c, wall, C.ink);
  c.save();
  c.clip(wall);
  bloom(c, 712, 228, 98, 148, C.machine, .46, 34);
  bloom(c, 562, 355, 184, 146, C.membrane, .37, 97);
  for (let x = 489; x < 796; x += 20) line(c, `M${x} 161v230`, wash(C.machine, .42), 1.1);
  line(c, "M481 263L620 183L791 279M482 372H794M482 382H794", C.ink, 5);
  line(c, "M634 202V391M487 252V393M774 258V392M500 259L624 368M654 372L765 258", wash(C.machine, .71), 5);
  for (const x of [530, 691]) {
    bloom(c, x + 27, 320, 54, 47, C.energy, .28, x);
    fill(c, `M${x} 287h49v63h-49Z`, gold);
    line(c, `M${x} 287h49v63h-49ZM${x + 25} 287v63M${x} 317h49`, C.ink, 5);
  }
  grain(c, wall, .52);
  c.restore();
  line(c, wall, C.machine, 2);
  for (const path of ["M431 251L623 142L653 160L644 189L624 178L447 278Z", "M721 199L827 258L815 285L711 228Z"]) {
    fill(c, path, C.machine);
    line(c, path, mix(C.machine, C.paper, .54), 2);
    const tile = new Path2D(path);
    grain(c, tile, .66);
  }
  line(c, "M444 262L623 161L648 176M716 215L818 272", C.ink, 2.6);
  line(c, "M445 258L622 157L647 172M718 211L819 268", C.paper, 1.3);
  for (let i = 0; i < 6; i++) {
    line(c, `M${459 + i * 30} ${236 - i * 17}l13 24`, C.ink, 1.6);
    if (i < 3) line(c, `M${746 + i * 31} ${213 + 17 * i}l-13 23`, C.ink, 1.6);
  }
  line(c, "M429 402L487 391H798L854 407", C.machine, 3);
}

function repairs(c: Pen, t: number, p: Plan, v: View) {
  // Two reserves, two possible uses. Each reflection sits over its own coal.
  for (const side of [-1, 1]) {
    const at = side < 0 ? p.song : p.antenna;
    faded(c, during(t, at, p.storm + .78, .4), () => {
      c.save();
      c.translate(v.x + v.scale * (dial.x + side * 14.6), v.y + v.scale * dial.y);
      dot(c, 0, 0, 37, C.ink);
      if (side < 0) sung(c, -7, 15, 13, straw);
      else {
        const dish = "M-23 -20Q-27 25 21 17Q-9 7 -23 -20Z";
        fill(c, dish, straw);
        line(c, "M-15 6L17 -21L8 14", straw, 2.5);
        dot(c, 17, -21, 5, straw);
      }
      c.restore();
    });
  }
  faded(c, during(t, p.storm, Math.max(p.now + 1.31, p.spend + 2.83), .58), () => {
    c.save();
    c.translate(65, 0);
    const broken = ease(t, p.break, .62), paid = ease(t, p.spend, 1.13);
    const wind = during(t, p.storm, p.spend + .29, .27);
    c.drawImage(cached("roof", () => plate(W, H, house)), 0, 0, W, H);
    const rand = brushRandom(172);
    faded(c, broken * (1 - paid), () => {
      fill(c, "M690 285h51v68h-51Z", wash(C.ink, .88));
      line(c, "M672 216L693 234L684 246L702 282M695 265L712 258", C.ink, 3);
    });
    faded(c, wind, () => {
      for (let i = 0; i < 146; i++) {
        const x = rand() * 281 + 387;
        const y = (rand() * 399 + 271 * (t - p.storm)) % 399 + 24;
        line(c, `M${x + .52 * y} ${y}l11 20`, wash(C.water, .27), 1.5);
      }
    });
    faded(c, 1 - broken, () => {
      c.save();
      c.translate(682 + 140 * broken, 196 - 119 * broken);
      c.rotate(.93 * broken);
      c.translate(-682, -196);
      fill(c, panel, C.machine);
      line(c, panel, C.paper, 1.8);
      c.restore();
    });
    const u = lerp(v.x + (dial.x + 14.6) * v.scale - 65, 682, paid);
    const w = lerp(v.y + dial.y * v.scale, 196, paid) - 84 * Math.sin(Math.PI * paid);
    faded(c, during(t, p.spend, p.spend + 1.44, .31), () => ember(c, u, w, 24, t));
    faded(c, ease(paid, .71, .29), () => {
      fill(c, panel, gold);
      line(c, panel, straw, 2.4);
      for (const [x, y] of [[657, 168], [653, 184], [712, 202], [708, 218]]) dot(c, x, y, 2.6, C.ink);
    });
    c.restore();
  });
}

function endings(c: Pen, t: number, p: Plan, v: View, pose: Pose) {
  const x = v.x + 151 * v.scale, y = v.y - 66 * v.scale;
  const label = { size: 38, weight: 640, color: straw, halo: false };
  say(c, tr("唱完", "Finish the song"), 711, 196, {
    ...label, alpha: during(t, p.finish, p.listen, .59),
  });
  say(c, tr("听一听", "Listen"), 711, 311, {
    ...label, alpha: during(t, p.or, p.listen, .59),
  });
  const play = clamp((t - p.sing) / (p.perhaps - p.sing));
  const flight = ease(t, p.perhaps, p.distant - p.perhaps + .4);
  faded(c, during(t, p.sing, p.distant + .42, .45), () => continuation(c, x, y, play, flight));

  // A cut across the dark. We never see whether the song reaches it.
  faded(c, ease(t, p.distant + .45, .79), () => {
    perch(c, { x: 596, y: 323, scale: 1.48 }, {
      ...pose, sing: 0, dim: .13, open: 1, remaining: 1, focus: .92, t: t - p.story,
    }, true);
  });
}
