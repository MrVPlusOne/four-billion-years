// A mistake made in reading leaves the original alone. A mistake in the
// original travels with every transcript.
import { tr } from "../../i18n";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { arrow } from "../../sims/lib";
import type { Moments } from "../film";
import { C, H, W, camera, clamp, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { chain, dna, machine, porter, ribosome, slip } from "../molecules";
import type { Point } from "../molecules-art";
import { words } from "./porters-reader";
import { gtp } from "./price-art";

const red = mix(C.selfish, C.ink, .2);

export function gate(c: Pen, t: number, m: Moments) {
  const reading = ease(t, m("gate", "就算这样", "Even so"), .65);
  const master = ease(t, m("gate", "抄 DNA", "Copying DNA"), .68);
  faded(c, 1 - reading, () => checks(c, t, m));
  faded(c, reading * (1 - master), () => readAgain(c, t, m));
  faded(c, master, () => transcripts(c, t, m));
}

/** A stop behind each hinged leaf prevents either from opening to the left. */
function door(c: Pen, turn: number) {
  for (const side of [1, -1]) {
    c.save();
    c.translate(480, 230 - side * 92);
    c.scale(1, side);
    line(c, "M0-33V0H-25V32", C.ink, 13);
    line(c, "M0-33V0H-25V32", C.machine, 9);
    c.rotate(-1.19 * turn);
    const leaf = "M-10 1Q-11-12 0-12Q11-12 10 1L8 82Q8 91 0 91Q-8 91-8 82Z";
    fill(c, leaf, mix(C.machine, C.paper, .27));
    line(c, leaf, C.ink, 2.5);
    line(c, "M-4 18L-3 81", C.paper, 2);
    for (let i = 0; i < 11; i++) line(c, `M1 ${20 + i * 5}l6 7`, C.inkSoft, .95);
    dot(c, 0, 0, 12, C.ink);
    dot(c, 0, 0, 8, C.energy);
    c.restore();
  }
}

function checks(c: Pen, t: number, m: Moments) {
  const opening = m("gate", "过一道", "go through"), both = m("gate", "把同一个", "and check the same");
  const twice = m("gate", "查上两遍", "twice"), name = m("gate", "动力学", "kinetic proofreading");
  const spend = ease(t, m("gate") + .48, .72), open = ease(t, opening, .72);
  const swing = ease(t, opening + .58, 1.12);
  const widen = ease(t, opening - .45, 1.69);
  c.translate(480, 270);
  c.scale(1.25 - .25 * widen, 1.25 - .25 * widen);
  c.translate(-308 - 172 * widen, -220 - 50 * widen);
  faded(c, ease(swing, 0, .18), () => arrow(c, 328, 230, 345 + 305 * swing, 230, C.inkSoft, 5));
  door(c, open * (1 - ease(t, both, .54)));
  for (const side of [0, 1]) {
    const x = 196 + 568 * side, foot = 308, pitch = 39;
    const mark = ease(t, side ? twice : both, .54);
    const tx = x + (side ? -32 : 25), ty = foot - pitch * 5.52;
    faded(c, side ? ease(t, opening + 1.09, .73) : 1, () => {
      if (!side) {
        c.save();
        c.translate(tx + 74 + spend * 48, ty + 43);
        c.rotate(-1.2);
        machine(c, 0, 0, 175, { open: spend, t, alpha: 1 - spend });
        c.restore();
        gtp(c, tx + 101, ty + 18, 1.12, spend);
      }
      slip(c, [[x - pitch * 1.5, 354], [x + pitch * 1.5, 354]], { seq: words[4].word });
      porter(c, x, foot, pitch, { ...words[1], right: true, t, tip: [tx, ty] });
      faded(c, mark, () => {
        ring(c, x, 331, 24, 52, mark, red);
        line(c, `M${x - 7} 325l14 12m0 -12l-14 12`, red, 3);
        say(c, side ? tr("第二关", "Second check") : tr("第一关", "First check"), x, 415,
          { size: 28, weight: 630 });
      });
    });
  }
  say(c, tr("动力学校对", "Kinetic proofreading"), 480, 62,
    { size: 35, weight: 720, alpha: ease(t, name, .51) });
}

// The two readers follow the same fixed strip. The error is glutamate (CUU)
// at a valine word (GUA), the near-match the viewer has seen throughout.
const message = [0, 2, 3, 5, 6, 7, 8, 9, 10, 11, 4, 12, 14, 16, 17].map(i => words[i]);
const seq = message.map(w => w.word).join("") + "UAA";
const correct = message.map(w => w.amino).join(""), bad = message.indexOf(words[4]);

function readAgain(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("gate", zh, en);
  const wrong = at("偶尔还是会接错", "now and then"), discard = at("只是这一条", "this one chain");
  const same = at("纸条上的字没变", "The letters on the slip"), next = at("下一台机器", "and the next machine");
  const good = at("多半是对的", "most likely get it right"), release = at("几千颗错一颗", "one mistake in several thousand");
  c.drawImage(ground("water"), 0, 0, W, H);
  const pitch = 25, step = 3.36 * pitch, y = 381, n = message.length - 1;
  const centre = (word: number) => 794 + (word - n) * step;
  const start = centre(0) - 1.5 * pitch, end = centre(n + 1) + 1.5 * pitch;
  const highlight = during(t, same, good + 1.18, .56);
  const second = t >= next;
  const toss = ease(t, discard, Math.max(.92, same - discard));
  const done = ease(t, release, 1.56);
  const run = clamp((t - next) / (good + .54 - next));
  const pos = second ? lerp(4, n, .84 * run + .16 * ease(run, 0, 1)) : lerp(bad - 1, n, ease(t, wrong, 1.39));
  const x = centre(pos) + step / 2;
  const leave = second ? done : toss;
  ribosome(c, x, y, pitch / .072, { t, seq: "", open: leave, alpha: (second ? ease(t, next, .4) : 1) * (1 - leave) });
  slip(c, [[start, y], [end, y]], {
    seq, grouped: 1, mark: i => Math.floor(i / 3) === bad ? { highlight } : undefined,
  });
  faded(c, highlight, () => ring(c, centre(bad), y, 47, 31, highlight, C.membrane));

  // Enlarge just the three unchanged letters, keeping the slip in place
  // beneath them for the next reader.
  const detail = during(t, same - .32, next + .32, .61);
  faded(c, detail, () => {
    const cx = centre(bad), y2 = 173 + 136 * (1 - detail), p = lerp(25, 98, detail);
    for (const side of [-1, 1]) {
      line(c, `M${cx + side * 39} 352L${cx + side * 1.48 * p} ${y2 + p * .52}`, wash(C.ink, .74), 1.7);
    }
    slip(c, [[cx - 1.5 * p, y2], [cx + 1.5 * p, y2]], { seq: message[bad].word, mark: () => ({ highlight }) });
  });

  // The chain grows out of the exit. On release the whole first chain
  // leaves, including the error. Nothing on the strip has to be replaced.
  const path = message.map((_, i): Point => {
    const s = pos - i;
    const wave = Math.sin(.75 * (n - i) + t * .92) * Math.min(1, s * .65);
    const gap = 49 + 8 * done;
    return [x - 52 - gap * s + 66 * done, 112 + (25 + 34 * done) * wave + done * 85];
  });
  const show = second ? ease(t, next, .6) : 1 - toss;
  faded(c, show, () => {
    if (!second) c.translate(-74 * toss, -178 * toss);
    const count = Math.floor(pos) + 1;
    const peptide = second ? correct : correct.slice(0, bad) + "E" + correct.slice(bad + 1);
    chain(c, path.slice(0, count), 26 + done * 5, { seq: peptide });
    const ringed = second ? ease(t, good, .5) : ease(t, wrong + .46, .54);
    if (count > bad) {
      const [a, b] = path[bad], ink = second ? C.ok : red;
      ring(c, a, b, 35, 35, ringed, ink);
      faded(c, ringed, () => {
        const d = second ? "M-13 0L-3 10L15-12" : "M-11-11L11 11M-11 11L11-11";
        c.translate(a, b + 54);
        line(c, d, C.paper, 8);
        line(c, d, ink, 4.5);
      });
    }
  });
}

// Same sequence and register as the DNA at the opening of the next shot.
const master = "CATCTGGAAGGCTAT";
// Before the mistake, a G stood there.
const before = "CATCTGGAGGGCTAT";
function transcripts(c: Pen, t: number, m: Moments) {
  const mistake = m("gate", "留下一个错字", "a wrong letter");
  const copies = m("gate", "往后每一次", "it gets copied");
  const marked = ease(t, mistake, .56);
  const back = ease(t, copies - 1.59, 1.65);
  const twist = ease(t, m("typo") - .54, .86);
  const pitch = lerp(54, 78, twist), x = 480 + pitch;
  const flat = 1 - ease(twist, 0, .22);
  const fault = (y: number, alpha: number) => faded(c, alpha, () => {
    const stamp = new Path2D();
    stamp.roundRect(x - 22, y - 23, 44, 46, 6);
    fill(c, stamp, C.selfish);
    line(c, stamp, red, 2);
    say(c, "A", x, y + 1, { color: C.card, halo: false, size: 36, weight: 720 });
    ring(c, x, y, 30, 36, alpha, red);
  });
  camera(c, 480, lerp(105, 270, back), lerp(1.68, 1, back), () => {
    for (let i = 0; i < 3; i++) {
      const peel = ease(t, copies + i * .32, .63);
      const y = lerp(154, 419 - 96 * i, peel) + 2.4 * Math.sin(t * 1.5 + i);
      faded(c, peel * flat, () => {
        slip(c, [[75, y], [885, y]], { seq: master.replaceAll("T", "U") });
        fault(y + 4, 1);
      });
    }
    const y = lerp(105, 268, twist);
    // Remove whole turns before easing the helix in. Multiplying the full
    // film clock by a partial twist would spin it hundreds of times.
    const period = 2 * Math.PI / .78;
    const phase = t - Math.round(m("typo") / period) * period;
    dna(c, [[480 - 7.5 * pitch, y], [480 + 7.5 * pitch, y]], { seq: marked < .5 ? before : master, twist, t: phase });
    fault(y - .67 * pitch, marked * flat);
  });
}
