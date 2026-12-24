// Keep the completed bond until we push in for a closer demonstration.
import { tr } from "../../i18n";
import { bloom, line, plate, type Pen } from "../../sims/illustration";
import { original } from "../../sims/ribosome-art";
import { burst } from "../battery/light-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, say } from "../kit";
import { aminoAcid, porter, ribosome, slip } from "../molecules";
import { ribbon, type Point } from "../molecules-art";
import { bubbles, underwater } from "../replicators/origin-art";
import { anticodon, cradle, folds, handover, section } from "./heart-art";

const magnification = 17;
const between = (a: Point, b: Point, k: number): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function paint(c: Pen, t: number, m: Moments) {
  const nearer = m("handover", "再凑近一点", "Go closer still");
  const left = m("handover", "左边的搬运工", "The porter on the left");
  const contact = m("handover", "稳稳地碰上", "do meet");
  const count = Math.max(m("roles"), contact + 2.32), paper = m("roles", "纸条", "The slip");
  const push = ease(t, nearer, Math.max(1.6, left - nearer + .22));
  const back = ease(t, count, Math.max(1.6, paper - count - .36));
  const close = push * (1 - back);
  c.drawImage(ground("water"), 0, 0, W, H);
  faded(c, 1 - ease(t, paper, .47), () => {
    camera(c, 0, lerp(-26, -44, close), lerp(4.3, magnification, close), () => {
      centre(c, t, m, close, contact);
    });
  });
  // Overprint the same nine letters while the machine dissolves. Only
  // lift them clear once their old positions have faded from view.
  if (t >= paper) roles(c, t, m, ease(t, paper + .24, .79));
}

function centre(c: Pen, t: number, m: Moments, close: number, contact: number) {
  const at = (zh: string, en: string) => m("handover", zh, en);
  const left = at("挂着整条链子", "holding the whole chain"), right = at("挂着一颗新来的珠子", "holding one new bead");
  const around = at("四周的 RNA", "All around them"), bend = at("弯来绕去", "twists and turns");
  const hold = at("正好把这两头", "it holds the two ends"), place = at("摆在碰得上的地方", "exactly where");
  const then = at("然后", "Then the chain"), release = at("链子从左边松开", "lets go on the left");
  const whole = at("整条，挂到", "and the whole of it"), hung = at("挂到了右边", "hanging from the bead");
  const still = at("RNA 没有推", "The RNA doesn't push"), again = at("它最要紧的本事", "The most important thing");
  const meet = at("就是让该碰上的两头", "the two ends that should meet");
  const spark = Math.max(then, release - .18);
  const approach = ease(t, hold, Math.min(spark - hold, place - hold + 1.38));
  const join = ease(t, spark, .35), free = ease(t, spark + .11, .83);
  const lift = ease(t, whole, Math.min(1.18, hung - whole + .61));
  const slide = ease(t, again, Math.min(1.32, (contact - again) * .42));
  const arrive = ease(t, again + .9, Math.min(1.05, (contact - again) * .31));
  const reach = ease(t, Math.min(meet, contact - .98), .92);
  const link = ease(t, contact, .23), loose = ease(t, contact + .13, .48);
  const raised = ease(t, contact + .25, .56);

  // At this distance the proteins on the outside of the fold fall away.
  // The two arms below are still rooted on the letters of the same slip.
  const detail = ease(close, .38, .58);
  const previous = t < left ? 1 - ease(close, .02, .28) : 0;
  if (previous === 1) return handover(c, t, 1, 1, 1);
  if (close < .99) ribosome(c, 0, 0, 100, { seq: original, t, cut: 1, codon: 1 + slide });
  section(c);
  faded(c, 1 - detail, () => folds(c, t, 1));
  faded(c, previous, () => handover(c, t, 1, 1, 1));
  const trace = during(t, around, place + .55, .63) + during(t, still, again, .5);
  faded(c, detail, () => {
    c.translate(.12 * Math.sin(t), -7.18 + .12 * Math.cos(t));
    c.scale(1.42, 1);
    ribbon(c, cradle, 4.4, true);
    faded(c, trace, () => drawn(c, cradle, 135, ease(t, around, hold - around), C.paper, .75));
  });

  c.save();
  c.translate(0, -44);
  c.scale(1 / magnification, 1 / magnification);
  c.translate(-480, -270);
  const pitch = 7.2 * magnification, seat = 1.68 * pitch, feet = 270 + 44 * magnification - 1.18 * pitch;
  const r = lerp((1 - .26 * slide) * 6.35 * magnification, 70, detail);
  const shake = Math.sin(2.1 * t) * 2;
  const gap = lerp(seat, 144, detail);
  // The new bond is a hinge. Ala and Met swing together about Tyr.
  // At the next handover Gly stays put and Tyr in turn swings up.
  const a = between([480 - lerp(gap, 60, approach) - 19 * free, 270 + shake - 28 * free], [411, 183 + shake], lift);
  const y = between([480 + lerp(gap, 60, approach) + 12 * free, 270 - shake], [336 + 84 * reach, 270 + shake], slide);
  const tyr = between(y, [410, 177 + shake], raised);
  const gly: Point = [624 - 94 * reach + 20 * raised + 370 * (1 - arrive), 270 - shake + 141 * (1 - arrive)];
  const ala = between(a, [273 + 37 * reach - 37 * raised, 125 + 18 * reach - 33 * raised - shake], slide);
  const met = between([a[0] - lerp(74.8, 95 + 62 * lift, detail), a[1] - lerp(215.9, 149 - 71 * lift, detail) - shake],
    [128 + 27 * reach - 22 * raised, 88 + 21 * reach - 7 * raised + shake], slide);

  // The narrow connection to a porter ends at the tip. Breaking this one
  // must never break a link between two beads.
  const carrier = (index: number, x: number, bead: Point, release: number, alpha: number) => {
    const tip = between([bead[0], bead[1] + 81 * detail], [296, 351 + shake], release);
    faded(c, alpha, () => {
      porter(c, x, feet, pitch, { t, anticodon: anticodon(original, index), tip, right: index !== 1 });
      faded(c, detail * (1 - ease(release, 0, .18)), () => {
        const [tx, ty] = between([x, feet], tip, 5.24 / 5.55);
        const d = `M${bead[0]} ${bead[1]}L${tx} ${ty}`;
        line(c, d, C.ink, 26);
        line(c, d, C.paper, 19);
        line(c, d, C.membrane, 10);
      });
    });
  };
  faded(c, detail, () => rests(c, trace, ease(t, bend, hold - bend + .62)));
  const showLeft = ease(t, at("左边的搬运工", "The porter on the left"), .61);
  const showRight = ease(t, at("右边的", "The one on the right"), .61);
  faded(c, (1 - slide) * showLeft, () => {
    c.translate(-2 * seat * slide, 12 * slide);
    carrier(1, 480 - seat, a, free, 1);
  });
  carrier(2, 480 + seat - 2 * seat * slide, tyr, loose, showRight);
  carrier(3, 480 + seat + 370 * (1 - arrive), gly, 0, arrive);
  const bond = (p: Point, q: Point, k: number) => {
    const d = `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    drawn(c, d, length, k, C.paper, 34);
    drawn(c, d, length, k, C.ok, 20);
  };
  faded(c, showLeft, () => bond(met, ala, 1));
  bond(ala, tyr, join);
  bond(tyr, gly, link);
  aminoAcid(c, ...met, r, { kind: "M", alpha: showLeft });
  aminoAcid(c, ...ala, r, { kind: "A", alpha: showLeft });
  aminoAcid(c, ...tyr, r, { kind: "Y", alpha: showRight });
  aminoAcid(c, ...gly, r, { kind: "G", alpha: arrive });
  burst(c, 480, 270, 88, clamp((t - spark) / .77));
  burst(c, 480, 270, 78, clamp((t - contact) / .64));

  const label = tr("整条链子", "Whole chain");
  pointer(c, label, 171, 211, 279, 229, during(t, left, around + .4));
  pointer(c, tr("新珠子", "New bead"), 756, 153, 657, 205, during(t, right, around + .4));
  pointer(c, tr("空了", "Empty"), 193, 289, 290, 349, during(t, release + .68, still + .27));
  pointer(c, label, 717, 151, 493, 199, during(t, hung, still + .27));
  c.restore();
}

// The two little shelves are already there. As the ends settle against
// them the tips are a bead's width apart, without a squeeze from the RNA.
function rests(c: Pen, trace: number, k: number) {
  for (const d of [
    "M-40 483C91 544 70 317 199 341S334 428 416 405Q455 393 436 436C412 488 241 437 179 485T91 572",
    "M1024 372C894 312 855 517 753 463S646 359 556 391C513 406 516 442 557 434C736 399 770 571 852 592",
  ]) {
    faded(c, .36 + .45 * trace, () => ribbon(c, d, 39, true));
    faded(c, trace, () => drawn(c, d, 903, k, C.paper, 5));
  }
}

function pointer(c: Pen, text: string, x: number, y: number, u: number, v: number, alpha: number) {
  faded(c, alpha, () => {
    c.drawImage(cached("caption", () => plate(254, 94, p => {
      bloom(p, 127, 47, 110, 34, C.ink, .9, 12);
      bloom(p, 127, 47, 106, 35, C.ink, .91, 37);
    })), x - 127, y - 47, 254, 94);
    const half = say(c, text, x, y, { color: C.paper, size: 28, weight: 640, halo: false }) * .5;
    const start = x + Math.sign(u - x) * (half + 8);
    const d = `M${start} ${y}L${u} ${v}`;
    line(c, d, C.ink, 4.5);
    line(c, d, C.paper, 2);
  });
}

const message = original.slice(3, 12);

// Points a fixed distance apart on the heart in the cutaway. Straighten
// this very fold to show the common strand underneath all three shapes.
const heart = (() => {
  const d = document.createElementNS("http://www.w3.org/2000/svg", "path");
  d.setAttribute("d", cradle);
  const length = d.getTotalLength();
  return Array.from({ length: 151 }, (_, i): Point => {
    const p = d.getPointAtLength(length * i / 150);
    return [p.x, p.y + 48];
  });
})();

function roles(c: Pen, t: number, m: Moments, separate: number) {
  const role = (zh: string, en: string) => m("roles", zh, en);
  const letters = role("带着字母", "carries letters"), second = role("搬运工", "The porters");
  const read = role("认得字", "can read"), carry = role("还会搬货", "they can carry");
  const third = role("还有这一种", "And this one"), fold = role("折成了机器的心", "folds into the heart");
  const work = role("亲手干活", "does the work itself"), one = role("同一种材料", "One material");
  const write = role("写得了字", "hold a message"), doIt = role("也干得了活", "and do a job");
  const puzzle = role("这就让人想起", "And that brings back"), early = role("最早会抄自己", "If the first thing");
  const copies = role("抄自己的东西", "copy itself");
  const pair = ease(t, second, .84), three = ease(t, third, .91);
  const unfold = ease(t, puzzle, 1.09), sea = ease(t, puzzle + .32, early - puzzle - .22);
  const single = ease(t, puzzle + .96, .54), short = ease(t, puzzle + 1.22, early - puzzle - 1.06);
  const names = 1 - ease(t, puzzle, .56);
  const caption = (text: string, x: number, at: number) =>
    say(c, text, x, 430, { size: 29, weight: 650, alpha: ease(t, at, .43) * names });

  const surfaceLight = ease(t, m("origin") - .58, .87);
  faded(c, sea * (1 - surfaceLight), () => {
    underwater(c, t, -39 - 53 * sea);
    bubbles(c, t * .41, -39, .44);
  });
  c.save();
  c.globalAlpha *= 1 - surfaceLight;
  const surface = (x: number) => 247 + 17 * Math.sin(.013 * x - t * .71);
  const straight = (x: number, width: number, y: number, bend: number) => (u: number): Point => {
    const a = x + (u - .5) * width;
    return [a, y + bend * (surface(a) - 247)];
  };

  // First, the nine middle letters come into focus as the shell dissolves.
  const sx = lerp(428, 480, separate) - 231 * pair - 62 * three;
  const width = lerp(301, 652, separate) - 284 * pair - 97 * three;
  const lettered = Number(during(t, write, doIt + .13) >= .5);
  slip(c, straight(sx, width, lerp(382, 237, separate), separate), {
    seq: message, alpha: 1 - single, grouped: 1 - separate,
    mark: i => ({ highlight: i >= 3 && i < 6 ? lettered : 0, missing: unfold }),
  });
  caption(tr("带字母", "carries letters"), sx, letters);

  const px = lerp(691, 480, three), p = lerp(43, 38, three);
  const picked = ease(t, carry, .63), match = Number(during(t, read, third + .15) >= .5);
  faded(c, ease(pair, .36, .64) * (1 - unfold), () => {
    const x = px + p * .92, y = 304 - p * 5.47;
    porter(c, px, 304, p, { t, tip: [x, y], anticodon: anticodon(original, 2), mark: () => ({ highlight: match }) });
    slip(c, [[px - 1.5 * p, 304 + 1.18 * p], [px + 1.5 * p, 304 + 1.18 * p]], {
      seq: original.slice(6, 9), alpha: ease(t, read, .41), mark: () => ({ highlight: match }),
    });
    aminoAcid(c, x + 67 * (1 - picked), y - 18 * (1 - picked), p * .88, { kind: "Y", alpha: picked });
  });
  caption(tr("认字，搬货", "reads and carries"), px, carry);
  faded(c, unfold * (1 - single), () => {
    const strip = new Path2D();
    for (let x = 480 - 155 * unfold; x <= 480 + 155 * unfold; x += 2) strip.lineTo(x, surface(x));
    ribbon(c, strip, 31);
  });

  const hx = 773, ready = ease(t, fold, Math.min(1.33, work - fold));
  faded(c, ease(three, .3, .7) * (1 - single), () => {
    const bent = ready * (1 - unfold), d = new Path2D();
    heart.forEach(([x, y], i) => {
      const a = lerp(636, 905, i / 150);
      d.lineTo(lerp(a, hx + 4.78 * x, bent), lerp(surface(a), 235 + 4.78 * y + 2 * Math.sin(t), bent));
    });
    ribbon(c, d, lerp(31, 21, bent), true);
    faded(c, during(t, one, write + .2) + during(t, doIt, puzzle), () => {
      drawn(c, d, 770, ease(t, one, .84), C.paper, 3.25);
    });
    const bond = ease(t, work, .46), gap = lerp(54, 37, ready);
    const y = 260 + 2 * Math.sin(t);
    faded(c, ease(bent, .43, .57), () => {
      drawn(c, `M${hx - gap} ${y}h${2 * gap}`, 2 * gap, bond, C.ok, 13);
      aminoAcid(c, hx - gap, y, 29, { kind: "A" });
      aminoAcid(c, hx + gap, y, 29, { kind: "Y" });
      burst(c, hx, y, 58, clamp((t - work) / .81));
    });
  });
  caption(tr("干活", "does the work"), hx, work);

  // All three ribbons meet on a single curve before the letters reappear.
  faded(c, single, () => {
    const width = lerp(850, 468, short);
    const rise = ease(t, early - .49, .8);
    const curve = straight(480, width, 247 - 17 * rise, 1);
    faded(c, 1 - rise, () => {
      const d = new Path2D();
      for (let i = 0; i <= 120; i++) d.lineTo(...curve(i / 120));
      ribbon(c, d, lerp(31, 52, short));
    });
    slip(c, curve, { seq: message, alpha: rise });
  });
  // The resemblance is visible, but how the copies were made is still open.
  for (const side of [-1, 1]) {
    const k = ease(t, copies + (side > 0 ? .64 : 0), .96);
    const x = 480 + side * (118 + 17 * Math.sin(t * .7)), y = 235 + side * (137 + 9 * Math.cos(t));
    slip(c, straight(x, 369, y, -1), { seq: message, alpha: k });
  }
  c.restore();
}
