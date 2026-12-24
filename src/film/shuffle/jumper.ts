// Read the evidence first. Then follow the red fragment back to the
// unbroken gene and watch the very same two ends come apart.
import { tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { dna, dnaThread } from "../molecules";
import { PIECE, RISE, TURN, stretch, type Place } from "../replicators/genes-art";
import { harvest, pod } from "./jumper-art";

const red = mix(C.selfish, C.ink, .2);
const green = mix(C.ok, C.ink, .24);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("jumper", zh, en);
  return {
    start: m("jumper"), year: at("一九九〇年", "In nineteen ninety"),
    read: at("有人把它的字母", "researchers read"),
    good: at("跟好的那份一比", "Next to a good copy"),
    broken: at("坏的那份中间", "the broken one"),
    extra: at("多出来", "about eight hundred"),
    count: at("八百来个字母", "eight hundred extra letters"),
    piece: at("这一段", "They look"),
    like: at("很像一种", "a lot like"),
    hop: at("跳到另一个地方", "jump from one place"),
    ago: at("很久以前", "Long ago"),
    jump: at("它这么一跳", "one of those jumped"),
    land: at("正好落在这里", "landed right here"),
    sentence: at("把一句话", "and cut a sentence"),
    cut: at("从中间打断了", "in two"),
    sweet: at("让我们吃上了", "gave us sweeter peas"),
    mendel: at("也让孟德尔", "And it let Mendel"),
  };
}
type Plan = ReturnType<typeof plan>;

// Illustrative letters on either side of the break. The ellipsis stands
// for the hundreds of intervening letters.
const ends = ["CTGACT", "GATCAG"];
const pitch = 47, half = pitch * ends[0].length, width = 246;
const seam = "l-5 14 9 9 -6 17 7 14 -8 11 3 23";

function paper(c: Pen, w: number, inserted = false) {
  const path = new Path2D(`M0 -40H${w}${seam}H0l-3 -23 8 -11 -7 -14 6 -17 -9 -9 5 -14Z`);
  fill(c, path, inserted ? C.selfish : C.card);
  c.save();
  c.clip(path);
  bloom(c, .68 * w, 31, .7 * w, 33, inserted ? C.ink : C.membrane, .09, 61);
  bloom(c, 35, -35, w * .59, 34, C.paper, .16, 4);
  grain(c, path, .34);
  c.restore();
  line(c, path, inserted ? red : C.inkSoft, 1.7);
}

function insertion(c: Pen) {
  c.drawImage(cached("insert", () => plate(width + 16, 98, q => {
    q.translate(8, 45);
    paper(q, width, true);
    line(q, `M3 -29H${width - 3}`, red, 10);
    line(q, `M3 -29H${width - 3}`, wash(C.paper, .38), 3);
    [..."AG…CT"].forEach((base, i) => {
      const x = (i + .5) * width / 5;
      say(q, base, x, 3, { size: 32, weight: 700, color: C.card, halo: false });
      if (i) line(q, `M${x - width / 10} -22v50`, wash(C.ink, .34), 1.4);
    });
  })), -width / 2 - 8, -45, width + 16, 98);
}

// Both cuts have the same deckle. Opening by one insert width shifts
// each half by exactly half that amount, leaving every letter in place.
function sentence(c: Pen, gap: number, light = -5, strength = 1) {
  const w = gap ? half : 2 * half;
  const stock = cached(`letter-paper-${w}`, () => plate(w + 16, 98, q => {
    q.translate(8, 45);
    paper(q, w);
  }));
  (gap ? ends : [ends.join("")]).forEach((seq, i) => {
    const x = i ? gap / 2 : -gap / 2 - half;
    c.drawImage(stock, x - 8, -45, w + 16, 98);
    dna(c, [[x + 1, 29], [x + w - 1, 29]], {
      seq, strands: ["old", null],
      mark: j => ({ highlight: strength * clamp(1.4 - Math.abs(light - (j + i * seq.length))) }),
    });
  });
}

function compare(c: Pen, t: number, p: Plan) {
  const pair = ease(t, p.good, Math.max(1.25, p.broken - p.good));
  const fold = ease(t, p.piece, Math.max(1, p.like + .48 - p.piece));
  const read = ease(t, p.read, Math.min(.8, (p.good - p.read) * .42));
  const y = lerp(267, 145, pair), below = lerp(333, 278, ease(t, p.like - .63, 1.05));
  const ready = during(t, p.broken, p.piece + .48, .5);
  const extra = ease(t, p.extra, .72);
  const scan = 15 * clamp((t - p.read) / (p.good - p.read)) - 1.5;
  say(c, tr("1990 年", "1990"), 480, 92, {
    size: 48, weight: 680, halo: false, alpha: during(t, p.year, p.good + .26, .48),
  });
  faded(c, 1 - fold, () => {
    const size = lerp(1.41, 1, pair);
    c.translate(480, y + 2 * Math.sin(t));
    c.scale(size, size);
    faded(c, 1 - read, () => {
      c.scale(1.55, 1.55);
      c.rotate(-.08 * (1 - read));
      helix(c, -24, 24, 0, t);
    });
    faded(c, read, () => sentence(c, 0, scan));
  });
  say(c, tr("好的那份", "Good copy"), 480, 64, {
    size: 26, color: green, weight: 670, halo: false, alpha: ease(pair, .45, .55) * (1 - fold),
  });
  say(c, tr("坏的那份", "Broken copy"), 480, 249, {
    size: 26, weight: 670, halo: false, alpha: ready,
  });
  // Guide the eye from one matching pair of letters to the other.
  faded(c, extra * ready, () => {
    for (const s of [-1, 1]) {
      const a = 480 + s * pitch * 1.5, b = a + s * width * .5;
      line(c, `M${a} 199L${b} 286`, wash(red, .67), 2);
    }
  });
  faded(c, ease(t, p.broken, .55), () => {
    c.translate(480, below + 2 * Math.sin(t));
    // Read inwards from the flanks. Until the insert is revealed,
    // neither copy appears to have changed before the viewer's eyes.
    const edge = width / 2 - 8 + (half + 16) * (1 - ease(t, p.broken, p.extra - p.broken + .12));
    c.save();
    c.beginPath();
    c.rect(-480, -52, 480 - edge, 110);
    c.rect(edge, -52, 480 - edge, 110);
    c.clip();
    sentence(c, width);
    c.restore();
    faded(c, extra, () => insertion(c));
  });
  const number = during(t, p.count, Math.max(p.count + 2.3, p.like + .22), .4);
  faded(c, number, () => {
    line(c, `M358 ${below + 58}v11H602v-11`, red, 2.5);
    say(c, tr("约 800 个字母", "About 800 extra letters"), 480, below + 109, {
      size: 39, color: red, weight: 720, halo: false,
    });
  });
}

const scale = width / (PIECE * RISE);
const twist = (u: number, t: number) => TURN * u + .37 + .27 * Math.sin(.98 * t);

// A whole number of turns in the gap makes the two spiral backbones
// meet at both ends, whether or not the piece is there.
function helix(c: Pen, a: number, b: number, shift: number, t: number, ink?: string) {
  c.save();
  c.translate(shift, 0);
  c.scale(scale, scale);
  const path: Place = i => [i * RISE, 0, 0];
  stretch(c, a, b, path, i => twist(i, t), ink);
  c.restore();
}

function history(c: Pen, t: number, p: Plan, follow: number) {
  // Lift the fragment once. The old strand closes behind it as the
  // destination comes into view, still unbroken.
  const lift = ease(t, p.hop, Math.max(.95, p.ago - p.hop));
  const past = ease(t, p.ago, 1.04);
  const y = 285 + 3 * Math.sin(t);
  const source = width / 2 * (1 - ease(lift, .23, .77));
  faded(c, 1 - past, () => {
    c.translate(480, y);
    helix(c, -48, 0, -source, t);
    helix(c, 0, 48, source, t);
  });

  const flight = clamp((t - p.jump) / (p.land - p.jump + .57));
  const landed = ease(t, p.land, .57);
  const target = lerp(379, 266, ease(t, p.land, 1.38)) + 2 * Math.sin(t);
  const split = ease(flight, .34, .49);
  const type = ease(t, Math.max(p.land + .63, p.sentence), .66);
  const scan = 6.5 * clamp((t - p.sentence) / Math.max(.65, p.cut - p.sentence)) - 1.5;
  faded(c, past, () => {
    c.translate(480, target);
    faded(c, 1 - type, () => {
      helix(c, -24, 0, -width / 2 * split, t);
      helix(c, 0, 24, width / 2 * split, t);
    });
    // Both views share the two joins. The letters appear as a complete
    // sequence, with the red piece already occupying the middle.
    faded(c, type, () => {
      sentence(c, width, scan, 1 - ease(t, p.cut + .26, .49));
      insertion(c);
    });
  });
  faded(c, 1 - type, () => {
    const x = 480 - 216 * follow * (1 - ease(flight, 0, .76));
    const height = lerp(lerp(y, 157, lift), target, ease(flight, .23, .77));
    c.translate(x, height);
    c.rotate(-.14 * follow * (1 - split));
    helix(c, 0, PIECE, -width / 2, t, C.selfish);
  });
  // Mark both edges only once the cut has been named.
  for (const s of [-1, 1]) {
    const k = ease(t, p.cut, .46), x = 480 + s * width / 2;
    drawn(c, `M${x + 6} ${target - 76}l-6 28m0 104l-6 28`, 59, k * landed, red, 4);
  }
}

function interior(c: Pen, t: number) {
  c.drawImage(ground("water"), 0, 0, W, H);
  // The faint edge of the nucleus and out-of-focus threads at the rim.
  c.drawImage(cached("nuclear rim", () => plate(W, H, q => {
    const outside = new Path2D();
    outside.rect(0, 0, W, H);
    outside.ellipse(478, 281, 558, 366, -.1, 0, Math.PI * 2, true);
    q.clip(outside);
    fill(q, outside, mix(C.ok, C.paper, .8));
    bloom(q, 820, 489, 210, 186, C.ok, .25, 4);
    bloom(q, 60, 59, 158, 175, C.energy, .21, 9);
    grain(q, outside, .42);
  })), 0, 0, W, H);
  const rim = new Path2D();
  rim.ellipse(478, 281, 558, 366, -.1, 0, Math.PI * 2);
  line(c, rim, wash(C.membrane, .45), 9);
  line(c, rim, C.water, 3);
  dnaThread(c, "M-8 171Q75 204 129 103T307 -44M647 573C743 416 879 538 972 306", 17, { t, alpha: .15 });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const open = ease(t, p.year, .92), show = ease(t, p.like, .89);
  const supper = ease(t, p.sweet, .81);
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - open, () => {
    camera(c, 480, 268, 1 + .28 * ease(t, p.start, p.year - p.start + .6), () => pod(c));
  });
  faded(c, open * (1 - supper), () => {
    interior(c, t);
    faded(c, 1 - show, () => compare(c, t, p));
    const close = during(t, p.like, p.ago + .53, 1.61);
    const follow = ease(t, lerp(p.hop, p.ago, .38), .72 * (p.ago - p.hop));
    const inspect = ease(t, p.land + .57, 1.56);
    const zoom = 1 + .6 * close - .17 * ease(t, p.ago, 1.48) + .23 * inspect;
    faded(c, show, () => camera(c, 480 - 157 * close * follow, 270, zoom, () => history(c, t, p, follow)));
    say(c, tr("会跳的 DNA", "Jumping DNA"), 480, 426, {
      size: 33, weight: 690, color: red, halo: false, alpha: during(t, p.hop, p.ago + .38, .31),
    });
  });
  faded(c, supper, () => harvest(c, t, ease(t, p.mendel, 1.6)));
}
