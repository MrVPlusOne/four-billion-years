// The three kinds of RNA side by side, then back to the one strand they all are.
import { tr } from "../../i18n";
import type { Pen } from "../../sims/illustration";
import { original } from "../../sims/ribosome-art";
import { burst } from "../battery/light-art";
import type { Moments } from "../film";
import { C, H, W, clamp, drawn, during, ease, faded, ground, lerp, say } from "../kit";
import { aminoAcid, porter, slip } from "../molecules";
import { ribbon, type Point } from "../molecules-art";
import { bubbles, underwater } from "../replicators/origin-art";
import { anticodon, cradle, inside } from "./heart-art";

// Overprint the same nine letters while the machine dissolves. Only lift them
// clear once their old positions have faded from view.
export function paint(c: Pen, t: number, m: Moments) {
  const paper = m("roles", "纸条", "The slip"), gone = ease(t, paper, .47);
  c.drawImage(ground("water"), 0, 0, W, H);
  if (gone < 1) faded(c, 1 - gone, () => inside(c, t, m));
  if (t >= paper) roles(c, t, m, ease(t, paper + .24, .79));
}

const message = original.slice(0, 9);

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
