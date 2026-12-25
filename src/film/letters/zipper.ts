// Follow the same eight pairs from the turning helix to the two finished copies.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, ring, say, simulation, through } from "../kit";
import { dna, letter } from "../molecules";

const seq = "ACTAGCTC";
const mate: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
const left = -seq.length / 2, right = -left;
const pitch = 74;

function times(m: Moments) {
  const z = (zh: string, en: string) => m("zipper", zh, en);
  const p = (zh: string, en: string) => m("copy", zh, en);
  return {
    start: m("zipper"),
    name: z("DNA 上的", "the DNA"),
    letters: [z("A，T", "A, T"), z("T，G", "T, G"), z("G，C", "G, and"), z("C。DNA", "and C")],
    twist: z("拧起来的拉链", "twisted zipper"),
    sides: z("两条边", "with two sides"),
    meet: z("面对面扣着", "face to face"),
    rule: z("规矩只有一条", "one rule"),
    at: z("A 对 T", "A goes with T"),
    gc: z("G 对 C", "G goes with C"),
    cover: z("把一边遮住", "cover one side"),
    other: z("看着另一边", "the other"),
    t: z("T 的对面", "Across from this T"),
    a: z("是 A。", "is an A"),
    c: z("那 C 的对面呢", "And across from this C"),
    g: z("是 G。", "A G."),
    split: m("copy"),
    copy: p("得先把 DNA", "it has to copy"),
    human: p("光是一套人的", "One set of human"),
    billion: p("三十亿对", "three billion"),
    how: p("怎么抄", "How do you copy"),
    simple: p("就好办了", "it's simple"),
    unzip: p("把拉链拉开", "Unzip it"),
    open: p("两边都空了", "both sides are open"),
    drift: p("周围到处", "Loose letters"),
    fit: p("配得上的", "The ones that fit"),
    click: p("就卡住", "click into place"),
    join: p("接好", "get joined up"),
    two: p("变成了两条", "has become two"),
    alike: p("一模一样", "exactly alike"),
    ask: m("oldnew"),
  };
}
type Times = ReturnType<typeof times>;

export function paint(c: Pen, t: number, m: Moments) {
  const w = times(m);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  if (t < w.copy) read(c, t, w);
  else if (t < w.unzip) many(c, t, w);
  else copy(c, t, w);
  say(c, "?", 862, 262, { size: 96, weight: 700, color: C.selfish, alpha: ease(t, w.ask + .5, .5) });
}

/** The paper comes down over one strand. The other strand's projecting teeth stay in front. */
function strip() {
  return cached("strip", () => plate(984, 268, p => {
    const path = new Path2D("M0 7Q191 4 317 6T550 5Q737 9 984 6V261Q871 264 663 262T321 263Q113 261 0 264Z");
    fill(p, path, C.paper);
    p.save();
    p.clip(path);
    bloom(p, 66, 70, 250, 182, C.energy, .075, 18);
    bloom(p, 805, 227, 280, 100, C.dead, .16, 40);
    grain(p, path, .28);
    p.restore();
    line(p, path, mix(C.dead, C.inkSoft, .3), 1.55);
    line(p, "M0 255Q207 252 363 255T984 253", C.dead, .8);
  }));
}

const wide = 160;

// A short run of the helix stays in view as the rest of it straightens.
// Keep the gentle ripple of its backbone in phase as we crop the ends.
const ripple = (t: number, w: Times) => .68 * (t - w.twist) - 3 * .65 / 1.4;
const sway = (i: number, turn: number) => .045 * wide * Math.sin((i + .5) * .65 - turn * 1.4);

function read(c: Pen, t: number, w: Times) {
  const key = during(t, w.start + .55, w.twist + 1.34, 1.12);
  const clear = 1 - ease(t, w.twist + .06, .5);
  const flat = ease(t, w.twist, Math.max(1.65, w.sides - w.twist + .8));
  const shut = ease(t, w.meet, .72);
  const gap = flat * (1 - shut) * .25;
  const p = lerp(94 - 17 * key, wide, flat);
  const stripUp = Math.max(w.g + 2.05, w.split + .55);
  const cover = during(t, w.cover, stripUp + .84, .84);
  const y = 262 - 85 * key + 3 * Math.sin(t * 1.5) * (1 - flat);
  const x = p * left;
  const turn = ripple(t, w);
  c.save();
  c.translate(480, y);
  c.rotate(-.1 * (1 - flat));
  const path = [[x, 0], [-x, 0]] as const;
  if (flat < 1) {
    const end = x - p * 3;
    dna(c, [[end, 0], [-end, 0]], { seq: "TGC" + seq + "GTA", twist: 1 - flat, t: turn + 3 * .65 / 1.4, bubble: () => gap });
  } else {
    const focus = during(t, w.rule, w.cover + .25) + .71 * during(t, w.other, stripUp + .5);
    const marked = (i: number) => i === 3 ? ease(t, w.at, .4) : i === 4 ? ease(t, w.gc, .4) : 0;
    const dim = (i: number) => focus * (i === 3 || i === 4 ? .45 * (1 - marked(i)) : .73);
    const hide = ease(cover, .46, .48);
    dna(c, path, { seq, t: turn, bubble: () => gap, strands: ["old", null],
      mark: i => ({ missing: Math.max(dim(i), hide) }) });
    if (cover) c.drawImage(strip(), -492, -262 - 280 * (1 - cover), 984, 268);
    dna(c, path, { seq, t: turn, bubble: () => gap, strands: [null, "old"], mark: i => ({ missing: dim(i) }) });
    for (const [i, when] of [[3, w.at], [4, w.gc]]) {
      const dx = (i + .5 + left) * p;
      faded(c, 1 - ease(t, i === 3 ? w.gc : w.cover, .5), () => {
        c.translate(dx, sway(i, turn));
        c.rotate(.09);
        ring(c, 0, 0, .61 * p, 1.38 * p, ease(t, when, .48));
      });
    }
    for (const [base, dx, ask, answer] of [["A", -p / 2, w.t, w.a], ["G", p / 2, w.c, w.g]] as const) {
      const inPlace = ease(t, answer, .54);
      const asked = ease(t, ask, .42) * (1 - inPlace);
      c.save();
      c.translate(0, sway(dx < 0 ? 3 : 4, turn));
      faded(c, asked, () => ring(c, dx, .63 * p, .52 * p, .72 * p, ease(t, ask, .46)));
      say(c, "?", dx, -.64 * p, { size: 76, weight: 600, alpha: asked });
      letter(c, dx, -.59 * p - 124 * (1 - inPlace), p, { base, alpha: ease(t, answer, .22) * hide });
      c.restore();
    }
  }
  c.restore();
  say(c, "DNA", 188, 403, { size: 48, weight: 650, alpha: ease(t, w.name, .44) * clear });
  w.letters.forEach((at, i) => {
    const k = ease(t, at, .43);
    letter(c, 363 + i * 136, 403 + 24 * (1 - k), 92, {
      base: "ATGC"[i], alpha: k * clear,
    });
  });
}

/** Pull out from our window. More pairs appear in both directions without moving the centre pair. */
function many(c: Pen, t: number, w: Times) {
  const counted = Math.max(w.how, w.billion + 2);
  const out = through(t, [w.copy, 0], [w.human + 1, 1], [counted, 1], [w.simple, 0]);
  const p = lerp(wide, pitch, ease(t, w.copy, 2.3)) * .47 ** out;
  const y = 262 + 49 * out;
  const extra = "CGTATTGCTAAC";
  // The neighbouring coils come into view as we draw back.
  const reach = ease(out, .1, .87);
  for (const side of [-1, 1]) {
    const coil = (u: number) => [1200 * u - 120, 272 + side * lerp(355, 212, reach) +
      33 * Math.sin(5 * u + side + .37 * t)] as const;
    faded(c, .59 * reach, () => dna(c, coil, { seq: (seq + extra).repeat(2), twist: .68, t: (t - w.human) * .5 }));
  }
  const run = 1 - ease(t, w.simple, w.unzip - w.simple);
  const turn = ripple(t, w), bend = 1 - ease(t, w.copy, 1.2);
  const path = (u: number) => {
    const column = (u - .5) * (seq.length + 2 * extra.length);
    const x = column * p;
    const wave = out * 22 * Math.sin(x / 132 + t * .69);
    return [480 + x, y + wave + bend * sway(column - left - .5, turn)] as const;
  };
  // Retire just the flanks once the curve has straightened. Paint the
  // eight central pairs at full strength, so the letters never blink.
  faded(c, run, () => dna(c, path, { seq: extra + seq + extra }));
  if (run < 1) dna(c, [[480 + left * p, y], [480 + right * p, y]], { seq });
  const alpha = during(t, w.billion, counted + .42, .42);
  say(c, tr("30 亿对字母", "3,000,000,000 pairs"), 480, 196, { size: 64, weight: 700, alpha });
}

const rand = brushRandom(441);
const loose = Array.from({ length: 38 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const x = i < 26 ? (i % 13 + rand() * .7) * 78 : 480 + side * (355 + rand() * 135);
  const y = i < 26 ? 270 + side * (236 + rand() * 57) : (i - 26) * 39 + rand() * 32 + 45;
  return { x, y, size: 34 + 23 * rand(), base: "ATGC"[Math.floor(4 * rand())], angle: rand() - .5 };
});

// Independent random kicks with a weak restoring force. Interpolate between
// successive positions so a close-up remains smooth at the film's frame rate.
const walk = simulation(0, 15, 787, () => Array.from({ length: loose.length + 2 * seq.length },
  () => ({ x: 0, y: 0, nextX: 0, nextY: 0 })), (all, _, random) => {
  for (const a of all) {
    a.x = a.nextX;
    a.y = a.nextY;
    a.nextX = .92 * a.x + random() - .5;
    a.nextY = .92 * a.y + random() - .5;
  }
});

function copy(c: Pen, t: number, w: Times) {
  const u = clamp((t - w.unzip) / (lerp(w.open, w.drift, .91) - w.unzip));
  const open = .64 * u + .36 * ease(u, 0, 1);
  const room = during(t, w.drift, w.alike, .76);
  const x = left * pitch, y = 262;
  const { s, part } = walk(t - w.drift);
  const shake = (i: number) => [lerp(s[i].x, s[i].nextX, part), lerp(s[i].y, s[i].nextY, part)];
  faded(c, room, () => loose.forEach(({ x, y, size, angle, base }, i) => {
    const [dx, dy] = shake(i);
    letter(c, x + 18 * dx, y + 15 * dy, size, {
      base, angle, t: t + i, alpha: .46,
    });
  }));
  c.save();
  c.translate(480, y);
  const apart = 10 * ease(t, w.two, Math.max(.85, w.alike - w.two));
  dna(c, [[x, 0], [-x, 0]], { seq, open, bubble: () => apart / pitch });
  if (t < w.drift) return c.restore();

  const bump = (side: number) => lerp(w.drift, w.fit, side < 0 ? .36 : .68);
  // The first competitors have the wrong teeth. Each strikes the exposed
  // template at its end, tumbles back into the water and makes way.
  for (const side of [-1, 1]) {
    const strike = bump(side);
    const hit = through(t, [strike - .82, 0], [strike, 1], [strike + .15, 1], [strike + 1.05, 0]);
    const after = ease(t, strike + .12, .93);
    const wrongX = side * (3.5 * pitch + (1 - hit) * (95 + 52 * after));
    letter(c, wrongX, side * (24 + 26.5 * hit - 89 * after), pitch * (.78 + .22 * hit), {
      base: side < 0 ? "A" : "G", up: side < 0, angle: side * (.4 * (1 - hit) + after * .86),
      alpha: during(t, w.drift, strike + 1.18, .42),
    });

    // The new rows grow in opposite directions. Their backbones follow the
    // contacts by a beat so that the difference between fitting and joining shows.
    const finish = Math.min(w.two + .25, w.alike - .65);
    const first = w.click + (side > 0 ? .17 : 0);
    const seam = side * (1.65 * pitch + apart);
    for (let j = 0; j < seq.length; j++) {
      const i = side < 0 ? j : seq.length - 1 - j;
      const at = lerp(first, finish, j / (seq.length - 1)), k = ease(t, at - .7, .7);
      const [a, b] = shake(loose.length + i + (side < 0 ? 0 : seq.length));
      const wobble = (1 - k) * clamp(a, -1.35, 1.35);
      const dx = (i + .5 + left) * pitch + 10 * wobble;
      const dy = lerp(side * (39 + 8 * Math.sin(i * 11 + side) + 10 * clamp(b, -.84, .95)), seam - side * .59 * pitch, k);
      const rise = i === 0 || i === seq.length - 1
        ? bump(i === 0 ? -1 : 1) + .63
        : lerp(w.drift + .6, at - .86, .42 + .4 * Math.sin(i * 21 + side));
      letter(c, dx, dy, pitch * lerp(.56, 1, k), {
        base: side < 0 ? mate[seq[i]] : seq[i], up: side < 0, angle: wobble * .31,
        alpha: ease(t, Math.min(at - .82, rise), .52),
      });
    }
    const linked = clamp((t - w.join + .21) / (finish + .65 - w.join));
    const start = -side * x;
    faded(c, ease(linked, 0, .08), () => {
      c.beginPath();
      c.rect(start * 1.04, -250, -2.08 * start * linked, 500);
      c.clip();
      dna(c, [[x, seam], [-x, seam]], { seq: "-".repeat(seq.length), strands: side < 0 ? [null, "new"] : ["new", null] });
    });
  }
  c.restore();
}
