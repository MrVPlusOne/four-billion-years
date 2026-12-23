// The error threshold: a message lives on only while it is copied carefully enough.
// Twenty letters, a crowd of their copies in which exact ones are copied fastest, and
// one bar that says how often a letter goes wrong. The crowd is computed. A little
// past what twenty letters can bear, the last exact copy is gone.
import type { Pen } from "../../sims/illustration";
import { fill, grain, line, plate } from "../../sims/illustration";
import type { Moments } from "../film";
import { FONT } from "../../sims/lib";
import { C, W, cached, clamp, ease, faded, ground, lerp, mix, say, simulation, wash } from "../kit";
import { tr } from "../../i18n";
import { blend, paint as paradox } from "./threshold-paradox";
import { SKEIN, WORD, coil, facing, link, luck, shell, strand, type V } from "./virus-art";

const LETTERS = "AUGC";
const spell = (s: string) => Uint8Array.from(s, l => LETTERS.indexOf(l));
const ORIGINAL = spell("GCUAAGCGUACCUGAUAGCU");
const FLAWED = spell("GCUAAGAGUACCUGGUAGCU");
const SHORT = 20;
/** An exact copy is copied this many times as often as any other. */
const ADVANTAGE = 5;
/** The highest error rate per letter that a message this long survives. */
const limit = (letters: number) => 1 - ADVANTAGE ** (-1 / letters);

// ---------- the crowd ----------

/** Seats for copies of the message, in five rows. */
const SEATS = Array.from({ length: 65 }, (_, i) => ({ x: 80 + i % 13 * 64 + Math.floor(i / 13) % 2 * 32, y: 146 + Math.floor(i / 13) * 53 }));
/** The error rate per letter, by how many times the crowd has been replaced. The first twenty rounds only settle it. */
const RATES = [[0, .01], [26, .01], [34, .05], [40, .05], [47, .07], [48.5, .08]];
const errorRate = (round: number) => {
  const i = RATES.findIndex(([at]) => at > round);
  if (i < 0) return RATES[RATES.length - 1][1];
  const [[a, x], [b, y]] = [RATES[i - 1], RATES[i]];
  return lerp(x, y, (round - a) / (b - a));
};

interface Pool {
  /** How many letters of each copy are wrong, now and before it was last replaced. */
  wrong: number[];
  was: number[];
  /** The step at which that happened. */
  since: number[];
}
/**
 * Someone is copied, an exact copy `ADVANTAGE` times as often as any other, each letter goes
 * wrong at the going rate, and the new copy takes a random seat. Time is counted in
 * rounds, not seconds, so the outcome is the same however fast the voice is.
 */
const crowdAt = simulation<Pool>(0, SEATS.length, 18, () => ({ wrong: SEATS.map(() => 0), was: SEATS.map(() => 0), since: SEATS.map(() => -999) }), (s, step, random) => {
  const rate = errorRate(step / SEATS.length), weight = (k: number) => k ? 1 : ADVANTAGE;
  let left = random() * s.wrong.reduce((sum, k) => sum + weight(k), 0), parent = 0;
  while (parent < SEATS.length - 1 && (left -= weight(s.wrong[parent])) > 0) parent++;
  let wrong = 0;
  // A wrong letter has one chance in three of going wrong back into the right one.
  for (let i = 0; i < SHORT; i++) wrong += Number(i < s.wrong[parent] ? random() >= rate / 3 : random() < rate);
  const seat = Math.floor(random() * SEATS.length);
  s.was[seat] = s.wrong[seat];
  s.wrong[seat] = wrong;
  s.since[seat] = step;
});

// ---------- one message ----------

interface Row {
  /** What a letter is once it has gone wrong. */
  letters: Uint8Array;
  /** What it should be, if this isn't a copy of the original. */
  right?: Uint8Array;
  /** How far each letter has gone wrong, 0 to 1. */
  wrong: number[] | Float32Array;
}
const row = (letters: Uint8Array): Row => ({ letters, wrong: [...letters].map((l, i) => Number(l !== ORIGINAL[i])) });

const strip = () => cached("threshold-band", () => plate(540, 30, c => {
  const all = new Path2D();
  all.roundRect(0, 0, 540, 30, 4);
  c.clip(all);
  fill(c, all, mix(C.membrane, C.paper, .62));
  grain(c, all, .3);
}));

interface RowLook {
  /** How strongly the row carries the blue of an exact copy. */
  exact?: number;
  /** How many letters have been written, from the left. */
  shown?: number;
  /** The letter being written over at this moment, by a fresh copy of the row. */
  pen?: number;
}

/** One message, its letters in columns under the original's. Wrong ones sit in red boxes. */
function message(c: Pen, { letters, wrong, right = ORIGINAL }: Row, x: number, y: number, cell: number, { exact = 0, shown = SHORT, pen = -9 }: RowLook = {}) {
  const high = cell * 1.06, wide = Math.min(SHORT, shown) * cell;
  if (exact && wide > 0) faded(c, exact, () => c.drawImage(strip(), 0, 0, strip().width * wide / SHORT / cell, strip().height, x, y - high / 2 + .5, wide, high - 1));
  const base = c.globalAlpha;
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `${exact > .5 ? 650 : 500} ${cell * .78}px ${FONT}`;
  for (let i = 0; i < Math.min(SHORT, Math.ceil(shown)); i++) {
    const bad = wrong[i], fresh = clamp(shown - i), px = x + (i + .5) * cell;
    if (bad) {
      c.globalAlpha = bad * fresh * base;
      c.fillStyle = mix(C.selfish, C.paper, .8);
      c.beginPath();
      c.roundRect(px - cell * .46, y - high * .44, cell * .92, high * .88, cell * .14);
      c.fill();
      c.strokeStyle = mix(C.selfish, C.paper, .3);
      c.lineWidth = cell * .05;
      c.stroke();
    }
    c.globalAlpha = fresh * base;
    c.fillStyle = bad > .5 ? mix(C.selfish, C.ink, .3) : exact > .5 ? C.ink : C.inkSoft;
    const grow = (shown < SHORT && fresh < 1 ? 1.35 - .35 * fresh : 1) + .22 * Math.max(0, 1 - Math.abs(pen - i) / 1.4);
    c.save();
    c.translate(px, y + cell * .04);
    c.scale(grow, grow);
    c.fillText(LETTERS[(bad > .5 ? letters : right)[i]], 0, 0);
    c.restore();
  }
  c.restore();
}

const star = (r: number) => {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) p.lineTo(Math.sin(i * Math.PI / 5) * r * (i % 2 ? .46 : 1), -Math.cos(i * Math.PI / 5) * r * (i % 2 ? .46 : 1));
  p.closePath();
  return p;
};

/** The original, starred. `ghost` leaves only its empty frame. */
function original(c: Pen, x: number, y: number, cell: number, ghost: number, written: boolean) {
  if (written) message(c, row(ORIGINAL), x, y, cell, { exact: 1 });
  else faded(c, 1 - ghost, () => c.drawImage(strip(), x, y - cell * .53 + .5, cell * SHORT, cell * 1.06 - 1));
  c.save();
  c.translate(x - cell * .72, y);
  if (ghost < 1) faded(c, 1 - ghost, () => fill(c, star(cell * .42), C.membrane));
  line(c, star(cell * .42), mix(C.membrane, C.ink, .4), 1.3);
  c.restore();
  if (ghost) faded(c, ghost, () => {
    c.setLineDash([5, 5]);
    const frame = new Path2D();
    frame.roundRect(x, y - cell * .53, cell * SHORT, cell * 1.06, 4);
    line(c, frame, C.inkSoft, 1.4);
  });
}

function tick(c: Pen, x: number, y: number, size: number, ink: string) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  line(c, "M-.42.02L-.12.34L.44-.36", ink, .2);
  c.restore();
}

function cross(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  line(c, "M-.34-.34L.34.34M.34-.34L-.34.34", C.selfish, .22);
  c.restore();
}

// ---------- when things happen ----------

/** Every second this shot turns on, in terms of what is being said. */
const plan = (m: Moments) => {
  const race = m("master", "谁就抄得最快", "copies fastest"), rare = m("master", "错得少的时候", "While mistakes"), up = m("fade");
  const keep = m("fade", "可要保住", "But to keep"), sum = m("fade", "三份里面", "and only about"), one = m("fade", "只有一份", "one copy in three");
  // Where the voice hurries, one strand is still checked at a readable pace.
  const checked = Math.max(sum - .9, Math.min(keep + 1.9, sum + .3)), fall = m("fade", "它突然就塌了", "it just falls apart");
  return {
    start: m("master"), top: m("master", "最上面这一行", "The top row"), twins: m("master", "谁跟它一字不差", "Anything that matches"),
    // The two are seen copying before the crowd comes.
    race, stage: Math.max(rare - .1, Math.min(race + 1.8, up - 2)),
    up, five: m("fade", "百分之五", "five percent"), keep, checked, aside: Math.max(sum + .05, checked + .25),
    one, more: m("fade", "再多错一点", "A few more mistakes"), look: m("fade", "看，它突然", "Look, it"), fall,
    long: m("paradox"), careful: m("paradox", "每个字都得", "every letter"), cells: m("paradox", "今天的细胞", "Cells today"),
  };
};
type Plan = ReturnType<typeof plan>;

/** How many rounds of copying the crowd has been through. It goes on while other things are shown. */
function round(p: Plan, t: number) {
  const stops = [[p.stage - .3, 20], [p.up + .5, 26], [p.more - .4, 40], [p.look, 47], [p.fall + .1, 50], [p.fall + 4.5, 54]];
  const i = stops.findIndex(([at]) => at > t);
  if (i <= 0) return i ? 54 : 20;
  const [[a, x], [b, y]] = [stops[i - 1], stops[i]];
  return lerp(x, y, (t - a) / (b - a));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground("water"), 0, 0, W, 540);
  if (t < p.long + .6) {
    if (t < p.stage + .5) game(c, t, p);
    crowd(c, t, p);
    const gone = p.fall + .15, lost = ease(t, gone, .4), leave = 1 - ease(t, p.long, .5);
    if (t >= p.top + .75) faded(c, ease(t, p.top + .75, .4) * leave, () => {
      original(c, HEAD.x, headline(p, t), HEAD.cell, lost, t < gone);
      if (t >= gone) tumble(c, t - gone);
    });
    say(c, tr("原版", "the original"), HEAD.x, headline(p, t) - lerp(56, 48, ease(t, p.twins - .8, .7)), { size: lerp(44, 28, ease(t, p.twins - .8, .7)), weight: 700, align: "left", color: blue(), alpha: ease(t, p.top + .5, .4) * leave * (1 - .5 * lost) });
    everyLetter(c, t, p);
    copies(c, t, p);
  }
  if (t >= p.long && t < p.cells + .7) lengthened(c, t, p);
  if (t < p.cells + .7) bar(c, t, p);
  if (t >= p.cells) blend(c, ease(t, p.cells, .7), c => paradox(c, t, m));
}

const blue = () => mix(C.membrane, C.ink, .3), red = () => mix(C.selfish, C.ink, .2);

// ---------- the game ----------

/** The original, large across the top of the frame. Everyone else stands beneath it. */
const HEAD = { x: 92, y: 84, cell: 40 };
/** While it is the only row, it stands in the middle. */
const headline = (p: Plan, t: number) => lerp(236, HEAD.y, ease(t, p.twins - .8, .7));
/** The two contestants, letter under letter with the original: an exact copy and a flawed one, each writing its own copies on the line beneath. */
const LANES = [206, 382], NEXT = 46;

function game(c: Pen, t: number, p: Plan) {
  const up = (i: number) => ease(t, p.top - .1 + i * .012, 1);
  // The virus's twenty links turn out to be letters, in two lines that close up into one row.
  if (t < p.top + 1.4) {
    c.save();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = C.ink;
    for (let i = 0; i < SHORT; i++) {
      const k = up(i), born = clamp((t - p.start - .25 - i * .1) / .3), size = lerp(76, HEAD.cell * .78, k);
      const x = lerp(480 + (i % 10 - 4.5) * 84, HEAD.x + (i + .5) * HEAD.cell, k), y = lerp(i < 10 ? 190 : 296, headline(p, t) + 1.6, k);
      c.globalAlpha = 1;
      faded(c, lerp(1, .32, born) * (1 - k), () => link(c, WORD[i], x, y, lerp(1.92, .9, k)));
      c.globalAlpha = born * (1 - ease(t, p.top + 1.1, .3));
      c.font = `650 ${size * (1.25 - .25 * born)}px ${FONT}`;
      c.fillText(LETTERS[ORIGINAL[i]], x, y);
    }
    c.restore();
  }
  say(c, tr("20 个字母", "20 letters"), 480, 400, { size: 34, weight: 600, alpha: ease(t, p.start + 1.9, .5) * (1 - ease(t, p.top - .3, .3)) });

  // The same stretch of time for both: five copies here, one there.
  const from = p.race + .05, span = clamp(p.stage - .5 - from, 1.1, 3.2), away = 1 - ease(t, p.stage - .35, .35);
  [ORIGINAL, FLAWED].forEach((letters, n) => {
    const count = n ? 1 : ADVANTAGE, exact = Number(!n), ink = n ? red() : blue(), born = ease(t, p.twins - .25 + n * .4, .7), y = LANES[n];
    if (!born) return;
    faded(c, clamp(born * 3) * away, () => message(c, row(letters), HEAD.x, lerp(HEAD.y, y, born), HEAD.cell, { exact }));
    say(c, n ? tr("错了两个字", "two letters wrong") : tr("一字不差", "an exact match"), HEAD.x, y - 46, { size: 30, weight: 700, align: "left", color: ink, alpha: away * ease(t, p.twins + .1 + n * .5, .4) });
    const written = clamp((t - from) / span) * count;
    faded(c, away * ease(t, from, .15), () => {
      const now = Math.min(count - 1, Math.floor(written)), gone = (k: number) => ease(t, from + span * (k + 1) / count, .35);
      faded(c, 1 - gone(count - 1), () => message(c, row(letters), HEAD.x, y + NEXT, HEAD.cell, { exact, shown: (written - now) * SHORT }));
      // Every finished copy is wound up in a new virus.
      for (let k = 0; k < count; k++) {
        const done = gone(k), x = 754 - (count - 1 - k) * 48;
        if (done) faded(c, clamp(done * 2), () => virus(c, n ? 1.6 : 0, lerp(HEAD.x + 700, x, done), lerp(y + NEXT, y - 50, done), lerp(30, 21, done), k * .5 + .1 * Math.sin(t + k), k));
      }
    });
  });
}

// ---------- the virus and its copies ----------

/**
 * A new virus: whole and blue at 0, and from 1 to 3 one with a bad copy inside, red and coming apart.
 * It cracks in steps, each painted once.
 */
function virus(c: Pen, ruin: number, x: number, y: number, r: number, turn = 0, look = 0) {
  const sprite = (stage: number) => cached(`threshold-virus-${stage}-${look % 2}`, () => plate(320, 320, c => {
    const facingUs = facing([.16 - .3 * (look % 2), .1, 1], .2, look % 2 * 1.1), o = 160, size = 96;
    shell(c, {
      x: o, y: o, r: size, turn: facingUs, loose: (i, centre) => {
        if (!i) return { gone: true };
        const far = Math.max(0, .02 + .2 * (stage - 1)) * (.4 + luck(i, 91 + look % 2));
        return stage ? { move: centre.map(v => v * far) as V, axis: [centre[1], -centre[0], .3], spin: far * 1.5, gone: stage > 2.7 && luck(i, 95) < .25 } : null;
      },
      inside: () => strand(c, { at: coil(o, o, size, facingUs, SKEIN), size: .62, wrong: i => stage > 0 && i % 3 === 1, deep: size }),
    });
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = stage ? wash(C.selfish, .5) : wash(C.membrane, .3);
    c.fillRect(0, 0, 320, 320);
  }));
  const s = r * 160 / 96, step = ruin && Math.max(1, Math.round(ruin * 2.5) / 2.5);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.drawImage(sprite(step), -s, -s, 2 * s, 2 * s);
  c.restore();
}

/** Every copy in the crowd: whole and blue while it is exact, redder and more broken the more letters are wrong. */
function crowd(c: Pen, t: number, p: Plan) {
  const here = ease(t, p.stage - .1, .4) * (1 - ease(t, p.up - .1, .4)) + ease(t, p.more - .2, .4);
  // Once the original is lost, what is left of the crowd makes room for the name of the limit.
  const spent = ease(t, p.fall + .9, .6);
  if (here <= 0) return;
  const { s, step, part } = crowdAt(round(p, t)), now = step + part;
  faded(c, here * (1 - .72 * spent) * (1 - ease(t, p.long, .5)), () => SEATS.forEach(({ x, y }, i) => {
    const k = ease(now, s.since[i], SEATS.length * .3), px = x + 2.5 * Math.sin(t * .9 + i * 2), py = y + 2.5 * Math.cos(t * .8 + i * 3);
    const one = (wrong: number, size: number) => size > .02 && faded(c, Math.min(1, size * 1.5), () => virus(c, wrong && 1 + 2 * clamp((wrong - 1) / 7), px, py, 28 * size, .12 * Math.sin(t * .5 + i) + i % 5, i));
    const pop = t < p.up ? ease(t, p.stage - .1 + .3 * luck(i, 104), .4) : 1;
    // An exact copy in the place of an exact copy changes nothing to look at.
    if (!s.was[i] === !s.wrong[i]) one(k < .5 ? s.was[i] : s.wrong[i], pop);
    else {
      one(s.was[i], pop * (1 - k));
      one(s.wrong[i], pop * k);
    }
  }));
}

/** The letters of the original lose their hold and drop, `since` seconds after the last exact copy is gone. */
function tumble(c: Pen, since: number) {
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `650 ${HEAD.cell * .78}px ${FONT}`;
  c.fillStyle = C.ink;
  for (let i = 0; i < SHORT; i++) {
    const u = Math.max(0, since - .45 * luck(i, 111)), y = HEAD.y + 1.6 + 620 * u * u;
    if (y > 430) continue;
    faded(c, 1 - ease(y, 300, 130), () => {
      c.save();
      c.translate(HEAD.x + (i + .5) * HEAD.cell + 60 * (luck(i, 112) - .5) * u, y);
      c.rotate(5 * (luck(i, 113) - .5) * u);
      c.fillText(LETTERS[ORIGINAL[i]], 0, 0);
      c.restore();
    });
  }
  c.restore();
}

// ---------- how often a letter goes wrong ----------

const BAR = { x: 296, y: 446, w: 460, full: .12 };

/** The error rate per letter, as a bar. After the fall it also says how much the message can bear. */
function bar(c: Pen, t: number, p: Plan) {
  const shown = ease(t, p.stage, .4) * (1 - ease(t, p.up - .1, .35)) + ease(t, p.more - .2, .4);
  if (shown <= 0) return;
  const { x, y, w, full } = BAR, at = (rate: number) => x + w * rate / full;
  const rate = t < p.long ? errorRate(round(p, t)) : lerp(.08, SAFE, ease(t, p.careful, 1.2)), end = at(rate);
  faded(c, shown, () => {
    const all = new Path2D(), filled = new Path2D();
    all.roundRect(x, y - 11, w, 22, 11);
    filled.rect(x, y - 11, end - x, 22);
    fill(c, all, C.paper);
    c.save();
    c.clip(all);
    fill(c, filled, C.selfish);
    grain(c, filled, .4);
    c.restore();
    line(c, all, C.ink, 1.8);
    line(c, `M${end} ${y - 17}V${y + 17}`, C.ink, 4);
    say(c, tr("每个字的出错率", "error rate per letter"), x - 16, y, { size: 24, weight: 600, align: "right" });
    say(c, `${(rate * 100).toFixed(1)}%`, x + w + 16, y, { size: 38, weight: 700, align: "left", color: red() });
  });
  // The limit is where exact copies stop paying for the mistakes made in copying them.
  const named = ease(t, p.fall + 1, .4), edge = at(limit(letters(t, p)));
  faded(c, named, () => {
    line(c, `M${edge} ${y - 24}V${y + 20}`, C.paper, 9);
    line(c, `M${edge} ${y - 24}V${y + 20}`, blue(), 4.5);
    say(c, tr("错误的门槛", "error threshold"), edge, y - 46, { size: 36, weight: 700, color: blue() });
  });
}

// ---------- one letter, copied a hundred times ----------

/** Five in a hundred. */
const SLIPS = [17, 34, 52, 71, 88];

/** What five per cent looks like: a hundred copies of the first letter, five of them wrong. */
function everyLetter(c: Pen, t: number, p: Plan) {
  const here = ease(t, p.up + .15, .3) * (1 - ease(t, p.keep - .3, .35));
  if (here <= 0) return;
  const G = 32, from = p.up + .35, until = Math.max(from + 1.2, p.five + .3), big = 118, bx = 158, by = 286;
  const tile = (x: number, y: number, size: number, letter: string, bad: boolean, grow = 1) => {
    const box = new Path2D(), s = size * .9 * grow;
    box.roundRect(x - s / 2, y - s / 2, s, s, s * .14);
    fill(c, box, bad ? C.selfish : mix(C.membrane, C.paper, .62));
    line(c, box, bad ? red() : mix(C.membrane, C.ink, .3), Math.max(1, size * .025));
    c.font = `650 ${s * .74}px ${FONT}`;
    c.fillStyle = bad ? C.paper : C.ink;
    c.fillText(letter, x, y + s * .04);
  };
  faded(c, here, () => {
    c.save();
    c.textAlign = "center";
    c.textBaseline = "middle";
    // It is lifted out of the original's own first letter.
    const lift = ease(t, p.up + .1, .6);
    for (let i = 0; i < 100; i++) {
      const k = ease(t, from + (until - from - .4) * i / 99, .4);
      if (k <= 0) continue;
      const x = 320 + (i % 10 + .5) * G, y = by + (Math.floor(i / 10) - 4.5) * G, bad = SLIPS.includes(i);
      tile(lerp(bx, x, k), lerp(by, y, k) - 26 * Math.sin(Math.PI * k), G, bad ? LETTERS[(ORIGINAL[0] + 1 + i % 3) % 4] : LETTERS[ORIGINAL[0]], bad, bad ? 1 + .14 * ease(t, p.five + .2, .4) * (1 + .3 * Math.sin(t * 5)) : 1);
    }
    tile(lerp(HEAD.x + HEAD.cell / 2, bx, lift), lerp(HEAD.y, by, lift), lerp(HEAD.cell, big, lift), LETTERS[ORIGINAL[0]], false);
    c.restore();
    say(c, tr("每 100 个字，错 5 个", "5 wrong in every 100"), 790, by + 76, { size: 25, weight: 650, alpha: ease(t, p.five + .25, .35) });
    say(c, "5%", 790, by - 14, { size: 124, weight: 700, color: red(), alpha: ease(t, p.five - .05, .3) });
  });
}

// ---------- three copies at five per cent ----------

const X = 52, CELL = 30;
const miss = (at: number) => ORIGINAL.map((l, i) => i === at ? (l + 1 + at % 3) % 4 : l);
/** The first copy is checked large under the original, then two more join it. */
const ATTEMPTS = [{ y: 290, slip: 17 }, { y: 182, slip: 5 }, { y: 398, slip: -1 }];

function copies(c: Pen, t: number, p: Plan) {
  if (t < p.keep || t > p.more) return;
  const checks = 1 - ease(t, p.more - .5, .35), slow = p.checked - p.keep, quick = Math.max(.7, p.one - .4 - p.aside), aside = ease(t, p.aside, .5);
  ATTEMPTS.forEach(({ y: seat, slip }, n) => {
    const from = n ? p.aside + .25 + (n - 1) * .1 : p.keep + .1, written = clamp((t - from) / (n ? quick : slow)) * (SHORT + .5);
    if (n && !written) return;
    const k = n ? 1 : aside, x = lerp(HEAD.x, X, k), y = lerp(176, seat, k), cell = lerp(HEAD.cell, CELL, k), grown = cell / CELL;
    const letters = slip < 0 ? ORIGINAL : miss(slip), good = slip < 0 && written >= SHORT, over = ease(t, from + (n ? quick : slow), .35);
    faded(c, checks, () => {
      message(c, row(letters), x, y, cell, { shown: written, exact: good ? over : 0 });
      for (let i = 0; i < Math.min(SHORT, Math.floor(written)); i++) {
        const px = x + (i + .5) * cell, fresh = clamp((written - i - 1) / 1.5);
        if (i === slip) cross(c, px, y + 34 * grown, 26 * grown);
        else tick(c, px, y + 34 * grown, lerp(30, 21, fresh) * grown, slip >= 0 && written > slip + 1 ? C.dead : C.ok);
      }
      // The virus each copy ends up in stays whole or falls apart with it.
      const broken = slip < 0 ? 0 : ease(written, slip + 1, .5) * (1 + 1.6 * clamp((written - slip - 1) / 3 + over));
      faded(c, n ? ease(written, 0, 2) : ease(t, p.keep, .3), () => virus(c, broken && Math.max(1, broken), lerp(300, 692, k), lerp(368, seat + 8, k), lerp(88, 27, k), .05 * Math.sin(t + n)));
    });
  });
  const total = ease(t, p.one - .15, .35) * checks, run = clamp((t - p.keep - .1) / slow) * (SHORT + .5), broken = run > ATTEMPTS[0].slip + 1;
  const counted = ease(t, p.keep + .1, .3) * (1 - ease(t, p.aside, .3));
  say(c, tr("连对", "right in a row"), 600, 294, { size: 30, weight: 650, alpha: counted });
  say(c, String(Math.min(ATTEMPTS[0].slip, Math.floor(run))), 600, 378, { size: 116, weight: 700, color: broken ? red() : mix(C.ok, C.ink, .25), alpha: counted });
  say(c, tr("约", "about"), 828, 192, { size: 36, weight: 650, color: blue(), alpha: total });
  say(c, "1/3", 828, 276, { size: 108, weight: 700, color: blue(), alpha: total });
  say(c, tr("20 个全对", "all 20 right"), 828, 360, { size: 30, weight: 650, alpha: total });
}

// ---------- a longer message ----------

/** Two hundred letters fill the frame. They can bear less than one mistake in a hundred, and at this rate they live. */
const LONG = 200, SAFE = .003, LINE = 25, SMALL = 34, LEAD = 36, FIRST = { x: 55, y: 56 };
/** How long the message is at this moment. */
const letters = (t: number, p: Plan) => Math.round(SHORT * (LONG / SHORT) ** ease(t, p.long + .4, Math.max(1.2, p.careful - p.long - .7)));

/** The message grows, and with it the care that it needs: the mistakes in it go only when the bar falls below the limit. */
function lengthened(c: Pen, t: number, p: Plan) {
  const n = letters(t, p), rate = lerp(.08, SAFE, ease(t, p.careful, 1.2)), here = ease(t, p.long + .1, .4);
  faded(c, here, () => {
    c.save();
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < n; i++) {
      const right = i < SHORT ? ORIGINAL[i] : Math.floor(luck(i, 121) * 4), bad = luck(i, 122) < rate, box = new Path2D();
      const x = FIRST.x + (i % LINE + .5) * SMALL, y = FIRST.y + Math.floor(i / LINE) * LEAD;
      box.roundRect(x - SMALL * .46, y - SMALL * .46, SMALL * .92, SMALL * .92, 5);
      fill(c, box, bad ? mix(C.selfish, C.paper, .12) : mix(C.membrane, C.paper, .66));
      c.font = `650 ${SMALL * .72}px ${FONT}`;
      c.fillStyle = bad ? C.paper : C.ink;
      c.fillText(LETTERS[bad ? (right + 1 + i % 3) % 4 : right], x, y + 1);
    }
    c.restore();
    say(c, tr(`${n} 个字母`, `${n} letters`), FIRST.x, 356, { size: 32, weight: 700, align: "left", color: blue() });
    say(c, tr("越长，越要抄得准", "longer needs more careful copying"), W - FIRST.x, 356, { size: tr("zh", "en") === "zh" ? 32 : 29, weight: 650, align: "right", alpha: ease(t, p.careful, .4) });
  });
}
