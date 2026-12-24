// For the close-up we compare identical excerpts, as written on the list.
// Only the note and one strand are in focus, always in the same columns.
import { tr } from "../../i18n";
import { fill, line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dnaThread } from "../molecules";
import { medal } from "../switches/mountain-art";
import { cutter } from "./cas9";

const target = "GACGCA", other = "ACAGGC";
const ink = mix(C.membrane, C.ink, .42), rust = mix(C.selfish, C.ink, .16), green = mix(C.ok, C.ink, .35);
const { sin, PI } = Math;

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("casnine", zh, en);
  const b = (zh: string, en: string) => m("tag", zh, en);
  return {
    name: a("叫 Cas9", "called Cas9"),
    copy: a("抄下来的一条", "gets copied"),
    take: a("带着这张小条", "and handed to it"), land: a("在 DNA 上", "landing on the DNA"),
    check: a("一处一处地对", "checking each spot"),
    miss: a("对不上，走。对不上", "No match. Move on. No match."), hop: a("走。对不上", "Move on. No match."),
    miss2: a("对不上，走。对上了", "No match. Move on. Match."), hop2: a("走。对上了", "Move on. Match."),
    match: a("对上了", "Match."), cut: a("咔，剪断", "snip."),
    year: a("二〇一二年", "In twenty twelve"), first: a("杜德纳", "Jennifer Doudna"),
    second: a("沙尔庞捷", "Emmanuelle Charpentier"), swap: a("把小条换一张", "if you change the note"),
    other: a("剪刀就去", "the scissors cut"), elsewhere: a("剪别的地方", "somewhere else"),
    choose: a("差不多想剪哪一段", "Just write down"), write: a("把那一段写在小条上", "the letters of the place"),
    go: a("就行了", "and off it goes"), eight: a("八年以后", "Eight years later"),
    both: a("两个人一起", "the two of them"), prize: a("拿到了诺贝尔奖", "a Nobel Prize"),
    wait: m("tag"), file: b("细菌自己的名单上", "The very same letters"),
    same: b("一模一样的字母", "are written on"), why: b("剪刀怎么", "So why"),
    next: b("先看旁边", "they look next door first"),
    virus: b("病毒身上", "In the virus"),
    mark: b("有一个很短的小记号", "there's a very short mark"), own: b("名单上的那一份", "In the copy on the list"),
    absent: b("隔壁没有", "there isn't"), skip: b("没看见记号", "If they don't see the mark"),
    read: b("它连里面写的是什么", "they don't even bother"), leave: b("直接就走了", "They just move on"),
  };
}

type Plan = ReturnType<typeof plan>;

function band(c: Pen, seq: string, x: number, y: number, pitch: number, ink: string, lit = 0, wrong = -1) {
  const w = pitch * seq.length, h = pitch * 1.22;
  const strip = new Path2D();
  strip.roundRect(x - w / 2, y - h / 2, w, h, 6);
  fill(c, strip, mix(C.card, ink, .33));
  line(c, strip, mix(ink, C.ink, .31), 3);
  for (let i = 0; i < seq.length; i++) {
    const u = x + pitch * (i + .5 - seq.length / 2);
    if (i) line(c, `M${u - pitch / 2} ${y - h * .4}v${h * .8}`, wash(C.ink, .25), 1.6);
    if (i < lit || i === wrong) {
      c.fillStyle = i === wrong ? rust : mix(C.ok, C.card, .68);
      c.fillRect(u - pitch * .46, y - h * .46, pitch * .92, h * .92);
    }
    say(c, seq[i], u, y + 1, { size: pitch * .75, weight: 700, color: i === wrong ? C.card : C.ink, halo: false });
  }
}

// Both halves recoil from the hinge. The tick is attached to its own
// letter, so an interruption can never tick a later match.
function site(c: Pen, seq: string, x: number, y: number, pitch: number, ink: string,
  read = 0, split = 0, guide = seq, recoil = [23, 58]) {
  const wrong = [...seq].findIndex((base, i) => base !== guide[i]);
  const count = wrong < 0 ? seq.length : wrong;
  const scanned = read * (wrong < 0 ? count : count + 1);
  const lit = Math.min(count, Math.floor(scanned + .001));
  for (const side of [-1, 1]) {
    const start = side < 0 ? 0 : 3;
    const u = x + side * (1.5 * pitch + 58 * split);
    const v = y + recoil[side < 0 ? 0 : 1] * split;
    band(c, seq.slice(start, start + 3), u, v, pitch, ink, lit - start, read === 1 ? wrong - start : -1);
  }
  faded(c, 1 - split, () => {
    for (let i = 0; i < count; i++) {
      const u = x + (i - 2.5) * pitch;
      const d = `M${u - 12} ${y - .95 * pitch}l9 9 16-20`;
      const k = ease(scanned, i + .25, .75);
      drawn(c, d, 43, k, C.paper, 10);
      drawn(c, d, 43, k, green, 5);
    }
  });
  return lit;
}

function landing(c: Pen, t: number, p: Plan) {
  const rise = ease(t, p.take, Math.max(.58, p.land - p.take));
  const approach = ease(t, p.land, Math.max(.52, p.check - p.land));
  const show = ease(t, p.land, .62);
  const flight = (a: number, b: number) => ease(t, a, Math.max(.45, b - a) * .8);
  const first = flight(p.hop, p.miss2), second = flight(p.hop2, p.match);
  const i = first < .5 ? 0 : second < .5 ? 1 : 2;
  const hop = sin(PI * (first + second)) ** 2;
  const seq = ["GACACA", "GGCAAG", target][i];
  const start = [p.check, lerp(p.hop, p.miss2, .51), lerp(p.hop2, p.match, .57)][i];
  const end = [p.miss, p.miss2, lerp(p.match, p.cut, .69)][i];
  const read = clamp((t - start) / Math.max(.22, end - start));
  const split = ease(t, p.cut + .16, .64);
  const x = 480, y = 354, gap = split * 58;
  const lift = ease(split, .14, .86);
  let lit = 0;
  faded(c, show * (1 - hop), () => {
    for (const s of [-1, 1]) {
      const v = y + (s < 0 ? 23 : 58) * split;
      dnaThread(c, `M${x + s * (168 + gap)} ${v}c${s * 140} 0 ${s * 173} ${s * 95 + 14 * sin(t)} ${s * 372} 3`, 17, { t });
    }
    lit = site(c, seq, x, y, 56, C.energy, read, split, target);
  });
  say(c, "DNA", 160, 294, { size: 34, weight: 670, color: ink, alpha: show * (1 - split) });
  const miss = during(t, p.miss, p.hop + .24, .14) + during(t, p.miss2, p.hop2 + .24, .14);
  say(c, tr("对不上", "No match"), 480, 451, { size: 38, color: rust, weight: 720, alpha: miss });
  const intro = 1 - rise;
  const cy = lerp(244 + 6 * sin(t), 121, rise) + 51 * approach - 52 * hop - 45 * lift;
  cutter(c, x, cy, 420 + 101 * intro, {
    seq: target, open: ease(t, p.copy, .74), lit: hop > .14 ? 0 : lit,
    bite: during(t, p.cut - .14, p.cut + .67, .33),
  });
  say(c, tr("剪刀 Cas9", "Scissors: Cas9"), 480, 64, {
    size: 43, color: ink, weight: 690, alpha: ease(t, p.name) * (1 - ease(rise, 0, .36)),
  });
  faded(c, ease(t, p.copy) * intro, () => {
    line(c, `M687 ${cy}h79`, C.ink, 2.5);
    say(c, tr("小条", "The note"), 840, cy, { size: 31, weight: 650 });
  });
}

function inventors(c: Pen, t: number, p: Plan) {
  const later = ease(t, p.eight, .68), award = ease(t, p.both, .73);
  const swap = ease(t, p.swap, Math.max(.6, p.other - p.swap));
  const move = ease(t, p.other, Math.max(.72, p.elsewhere - p.other));
  const cut = Math.max(p.other + 1.05, p.elsewhere + .26);
  const split = ease(t, cut + .19, .59);
  const y = 369, pitch = 49;
  faded(c, 1 - later, () => {
    dnaThread(c, `M-45 375Q32 ${327 + 6 * sin(t)} 124 369M418 369L${542 - 58 * split} ${369 + 23 * split}M${836 + split * 58} ${y + 58 * split}Q940 376 999 410`, 13, { t });
    site(c, target, 271, y, pitch, C.energy);
    site(c, other, 689, y, pitch, C.ok, 0, split);
    const slide = swap < .5 ? -swap * 2 : 2 - 2 * swap;
    const fresh = swap >= .5;
    cutter(c, lerp(271, 689, move), 228 - 12 * sin(PI * move) - 10 * split, pitch * 7.5, {
      seq: fresh ? other : target, slide, ink: fresh ? C.ok : C.energy, bite: during(t, cut - .14, cut + .67, .33),
    });
    // Trace the same span on the note and on the chosen site.
    const k = during(t, p.choose, p.eight, .48);
    for (let i = 0; i < 6; i++) {
      const u = 689 + (i - 2.5) * pitch;
      const pass = ease(t, lerp(p.write, p.go, i / 6), .23);
      faded(c, k, () => {
        line(c, `M${u + (i < 3 ? -58 : 58) - 17} ${y + (i < 3 ? 63 : 98)}h34`, green, 5);
        faded(c, pass, () => line(c, `M${u - 17} 250h34`, green, 5));
      });
    }
  });
  for (const side of [-1, 1]) {
    const x = 480 + side * 214;
    const name = side < 0 ? tr("杜德纳", "Jennifer Doudna") : tr("沙尔庞捷", "Emmanuelle Charpentier");
    say(c, name, x, 92 + 54 * later, { size: 30, weight: 650, alpha: ease(t, side < 0 ? p.first : p.second) });
    faded(c, award, () => {
      c.translate(x, 293 + 18 * (1 - award)); c.scale(1.72, 1.72);
      medal(c, 0, 0);
    });
  }
  say(c, later < .5 ? "2012" : "2020", 480, 46 + 20 * later,
    { size: 45, weight: 720, alpha: Math.abs(1 - 2 * later) });
  say(c, tr("诺贝尔奖", "Nobel Prize"), 480, 443, { size: 33, weight: 680, color: mix(C.energy, C.ink, .68), alpha: ease(t, p.prize) });
}

// Check the two neighbours before exposing any letters on the note.
// The second visit moves the closed tool only as far as the margin.
function compare(c: Pen, t: number, p: Plan) {
  const same = during(t, p.same, p.why + .32, .38);
  const look = ease(t, p.next, .64);
  const open = ease(t, p.mark + .18, .43) * (1 - ease(t, p.own, .41));
  const cut = p.own - .49;
  const read = clamp((t - p.mark - .48) / Math.max(.34, cut - p.mark - .59));
  const split = ease(t, cut + .17, .55);
  const visit = ease(t, p.own + .41, Math.max(.64, p.absent - p.own - .41));
  const withdraw = ease(t, p.skip, Math.max(.6, p.read - p.skip));
  const leave = ease(t, p.leave, .73);
  const x = 442, pitch = 52;
  const recoil = [-8, 14];
  say(c, tr("先看旁边", "Looks next door first"), 480, 38, { size: 34, weight: 680, color: ink, alpha: look });
  let lit = 0;
  for (const virus of [true, false]) {
    const y = virus ? 312 : 438 - 109 * visit, k = virus ? split : 0;
    const accent = virus ? green : rust;
    const marked = ease(t, virus ? p.mark : p.absent, .36);
    const u = x + 4.5 * pitch + k * 58, v = y + recoil[1] * k;
    const show = virus ? 1 - ease(t, p.own + .14, .52) : ease(t, p.file, .67);
    faded(c, show, () => {
      say(c, virus ? tr("病毒的 DNA", "Viral DNA") : tr("自己的名单", "Own list"), 191, y, {
        size: 28, align: "right", weight: 670, color: virus ? rust : ink,
      });
      dnaThread(c, `M204 ${y}L${286 - k * 58} ${y + recoil[0] * k}M${u + 78} ${v}q73 ${12 * sin(t)} 232 2`, 12, { t });
      const count = site(c, target, x, y, pitch, C.energy, virus ? read : 0, k, target, recoil);
      faded(c, same, () => line(c, `M286 ${y + 44}h312`, mix(C.energy, C.ink, .38), 6));
      if (virus) lit = count;
      band(c, virus ? "TGG" : "GTT", u, v, pitch, C.dead);
      const attention = virus ? ease(t, p.virus) : visit;
      ring(c, u + pitch / 2, v, 54, 42, look, mix(ink, accent, marked));
      faded(c, attention * (1 - marked), () => line(c, `M${u - 23} ${v + 51}h98`, ink, 6));
      faded(c, marked, () => {
        const a = u + 123;
        const d = virus ? `M${a - 13} ${v}l10 10 20-25` : `M${a - 13} ${v}h26`;
        line(c, d, C.paper, 13); line(c, d, accent, 7);
      });
    });
  }
  // Withdraw after the check on the list. The guide remains folded.
  cutter(c, lerp(x, 701, visit) + 84 * withdraw + leave * 366,
    lerp(157 + 2 * sin(t), 218, visit) - 63 * withdraw - 54 * leave,
    lerp(390, 261, visit), { seq: target, open, lit, bite: during(t, cut - .14, cut + .59, .3) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.lineJoin = c.lineCap = "round";
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const names = ease(t, Math.max(p.year, p.cut + .75), .52), question = ease(t, p.wait, .64);
  faded(c, 1 - names, () => landing(c, t, p));
  faded(c, names * (1 - question), () => inventors(c, t, p));
  faded(c, question, () => compare(c, t, p));
}
