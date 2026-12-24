import { tr } from "../../i18n";
import { dot, line, type Pen } from "../../sims/illustration";
import { chromosome } from "../../sims/merger-art";
import { animalCell, bacterium, mitochondrion } from "../cells";
import { rim } from "../cells-art";
import type { Moments } from "../film";
import { C, camera, clamp, during, ease, faded, lerp, mix, say, through } from "../kit";
import { cytoplasm, embrace, sea } from "./swallow-art";

const { sin, cos, PI } = Math;
const sides = [-1, 1];
const green = mix(C.ok, C.ink, .21);
const fire = mix(C.energy, C.paper, .39);

function plan(m: Moments) {
  const s = (zh: string, en: string) => m("swallow", zh, en);
  const g = (zh: string, en: string) => m("guests", zh, en);
  return {
    ago: m("swallow"), near: s("靠得越来越近", "closer and closer"), arms: s("触手越缠越紧", "arms wrapped"),
    last: s("最后", "Until in the end"), around: s("整个裹进了身子里", "right around the other"),
    survive: s("它没有把它消化掉", "And it didn't digest it"), stay: s("那只细菌", "The bacterium settled in"),
    conjecture: s("这件事具体怎么发生的", "Nobody saw how"), debate: s("还有得争", "the details are still argued about"),
    host: s("可房东是个古菌", "But that the host"), tenant: s("房客是个细菌", "and the guest"),
    once: m("guests"), grow: g("房东自己", "The host splits"), one: g("要是里面只有一个房客", "If there's only one"),
    part: g("分家的时候", "one of the halves"), empty: g("总有一边是空的", "ends up empty"),
    repeat: g("所以", "So the guest"), guest: g("房客也得跟着分", "the guest has to keep dividing"),
    split: g("等房东分家的时候", "so that when the host splits"), both: g("两边都有", "there's some for both sides"),
    generations: g("一代一代住下去", "Generation after generation"), many: g("分了无数次以后", "After countless rounds"),
    descendants: g("房客的后代", "the guest's descendants"), mito: g("线粒体", "mitochondria"),
    modern: g("房东的后代", "And the host's descendants"), nucleus: g("细胞核", "a nucleus"),
    yours: g("也包括你的", "yours included"), end: m("once"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const clear = ease(t, p.debate, p.host - p.debate + .6);
  const reset = ease(t, p.once, .82);
  sea(c, t - p.ago, clear);
  faded(c, 1 - reset, () => encounter(c, t, p, clear));
  faded(c, reset, () => inheritance(c, t, p));
}

function encounter(c: Pen, t: number, p: Plan, clear: number) {
  const now = t - p.ago;
  const close = ease(t, p.near, p.arms - p.near + .61);
  const reach = ease(t, p.arms, p.last - p.arms + .76);
  const fold = through(t, [p.last, 0], [p.around, .47], [p.around + .8, 1]);
  const round = ease(t, p.around + .8, Math.max(.7, p.survive - p.around - 1.87));
  const stay = ease(t, p.stay, p.conjecture - p.stay + .26);
  const pinch = ease(t, p.conjecture, 2.42);
  const scale = 1 + .11 * close + .06 * round;
  const x = 330 + 41 * close - 33 * round + 5 * sin(.74 * now);
  const y = 288 - 19 * round + 7 * cos(.68 * now);
  const angle = -.155 + .14 * stay + .026 * sin(.59 * now);
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(angle);
  embrace(c, now, reach, fold, round, clear);
  const gx = 421 - 174 * close - 48 * stay + 4 * sin(now * 1.07) * (1 - reach + stay);
  const gy = (1 - reach + round) * 7 * sin(.94 * now) - 18 * stay;
  const light = .37 + during(t, p.survive, p.conjecture + 1.7, 1.25) * (.53 + .09 * sin(now * 4));
  const tilt = -.36 * (1 - reach) + .13 * sin(.87 * now) * (1 - reach + stay);
  const divided = ease(t, p.conjecture + 2.13, .43);
  const separate = ease(t, p.conjecture + 2.45, 1.27);
  c.translate(gx, gy);
  c.rotate(tilt);
  bacterium(c, 0, 0, 210 - 41 * close + 14 * stay, {
    t: now, pinch, width: 108 - 21 * close, glow: fire, light, alpha: 1 - divided,
  });
  for (const s of sides) {
    bacterium(c, s * (75 + separate * 7), s * 23 * separate, 132, {
      t: now + s, angle: s * .2 * separate, width: 76, glow: fire, light, alpha: divided,
    });
  }
  const tip = c.getTransform().transformPoint({ x: 120, y: 39 });
  c.restore();

  say(c, tr("约 20 亿年前", "About 2 billion years ago"), 906, 64, {
    size: 28, align: "right", weight: 600, color: C.paper, halo: false, alpha: during(t, p.ago + .2, p.near + .34, .6),
  });
  const names = 1 - ease(t, p.once - .62);
  caption(c, tr("古菌", "archaeon"), 128, 123, 246, 168, C.ink, names * ease(t, p.host));
  caption(c, tr("细菌", "bacterium"), 824, 401, tip.x / devicePixelRatio, tip.y / devicePixelRatio,
    green, names * ease(t, p.tenant));
}

function caption(c: Pen, text: string, x: number, y: number, tx: number, ty: number, color: string, alpha: number) {
  faded(c, alpha, () => {
    const start = y + (ty < y ? -22 : 22);
    const leader = `M${x} ${start}L${tx} ${ty}`;
    line(c, leader, C.paper, 4.4);
    line(c, leader, color, 1.55);
    dot(c, tx, ty, 4.7, C.paper);
    dot(c, tx, ty, 3.2, color);
    say(c, text, x, y, { color, size: 26, weight: 650, halo: false });
  });
}

// Frame the same single-guest state twice. In the first division only the
// chromosome is copied. Follow the occupied daughter into the second division.
const R = 240, daughter = 166, apart = 212;
function inheritance(c: Pen, t: number, p: Plan) {
  const follow = ease(t, p.repeat - .42, 1.58);
  const finish = Math.max(p.part + .55, Math.min(p.empty, p.repeat - 1.94));
  const first = through(t, [p.grow, 0], [p.one, .47], [p.part, .56], [finish, 1]);
  const light = during(t, p.one, p.part + .37, .57);
  c.save();
  c.translate(480, 259);
  if (!follow) {
    division(c, t, R, 0, first, true, light);
  } else if (t < p.generations) {
    const guest = ease(t, p.guest, p.split - p.guest + .12);
    const split = ease(t, p.split, Math.max(.76, Math.min(p.generations - 1.5, p.both) - p.split));
    faded(c, 1 - ease(follow, 0, .37), () => {
      c.save();
      c.translate(-apart - follow * 137, 0);
      offspring(c, t, daughter, -1, true, 0);
      c.restore();
    });
    c.translate(apart * (1 - follow), 0);
    division(c, t, lerp(daughter, R, follow), guest, split, false, during(t, p.both, p.generations, .52));
  } else {
    lineage(c, t, p);
  }
  c.restore();
}

// In local coordinates the parent has radius R. At the instant the furrow
// closes the inner quarter-arcs coincide with those of the separate daughters.
function division(c: Pen, t: number, radius: number, guest: number, split: number, single = false, light = 0) {
  c.save();
  c.scale(radius / R, radius / R);
  const neck = clamp(split / .81), r = lerp(R, daughter, neck), d = daughter * neck;
  if (neck === 1) {
    for (const side of sides) {
      c.save();
      c.translate(side * lerp(daughter, apart, (split - .81) / .19), 0);
      offspring(c, t, r, side, single && side < 0, light);
      c.restore();
    }
    c.restore();
    return;
  }
  const path = new Path2D(), h = .8 * r, waist = h * (1 - neck);
  path.moveTo(0, -waist);
  for (const s of sides) {
    const v = s * h, x = s * d;
    const lip = x * (1 - neck) * .46, tangent = s * waist + v * neck * .55;
    path.bezierCurveTo(lip, tangent, x * .45, v, x, v);
    path.bezierCurveTo(x + .55 * r * s, v, x + r * s, v * .55, x + r * s, 0);
    path.bezierCurveTo(x + r * s, -v * .55, x + .55 * r * s, -v, x, -v);
    path.bezierCurveTo(x * .45, -v, lip, -tangent, 0, -s * waist);
  }
  path.closePath();
  cytoplasm(c, path, 0, d + r + 2, h + 2);
  // Each lobe takes on its own patch of pigment before the waist closes.
  faded(c, ease(neck, .61, .39), () => {
    for (const side of sides) {
      c.save();
      c.beginPath();
      c.rect(0, -h, side * (d + r + 2), h * 2);
      c.clip();
      cytoplasm(c, path, side * d, r + 2, h + 2);
      c.restore();
    }
  });
  rim(c, path, C.membrane, 3.4);
  for (const side of sides) {
    const copied = side === 1 ? clamp(neck * 3) : 1;
    faded(c, .45 * copied, () => chromosome(c, side * d, .36 * r, .174 * r));
  }
  if (single) {
    resident(c, lerp(14, daughter, neck), r, t, 0, light);
  } else {
    const separated = ease(guest, .89, .11);
    faded(c, 1 - separated, () => resident(c, 0, r, t, guest, light));
    faded(c, separated, () => {
      for (const s of sides) resident(c, s * lerp(R * .96 * .41, daughter, neck), daughter, t, 0, light, r);
    });
  }
  c.restore();
}

function offspring(c: Pen, t: number, r: number, side: number, empty: boolean, light: number, change = 0) {
  const p = new Path2D();
  p.ellipse(0, 0, r, .8 * r, 0, 0, 2 * PI);
  cytoplasm(c, p, 0, r + 2, .8 * r + 2);
  rim(c, p, C.membrane, 3.4);
  faded(c, .45 * (1 - change), () => chromosome(c, 0, .36 * r, .174 * r));
  if (empty) return;
  faded(c, 1 - change, () => resident(c, 0, r, t + side * .15, 0, light));
  mitochondrion(c, 0, -.18 * r, .96 * r, { t, alpha: change });
}

function resident(c: Pen, x: number, r: number, t: number, pinch: number, light: number, height = r) {
  bacterium(c, x, -.18 * height, r * .96, {
    t, width: r * (.477 - .101 * pinch), pinch, glow: fire, light: .36 + .64 * light,
  });
}

// Two simultaneous rounds. Spread the four across two rows before the
// next round, so a viewer can still follow the two little guests in each.
function lineage(c: Pen, t: number, p: Plan) {
  const phase = clamp((t - p.generations) / (p.many + .33 - p.generations));
  // division() scales the final separation by the radius of the dividing parent.
  const small = daughter ** 2 / R, firstStep = daughter * apart / R;
  const last = small * daughter / R, step = small * apart / R;
  if (phase < 1) {
    for (const side of sides) {
      if (phase < .43) {
        c.save();
        c.translate(side * apart, 0);
        c.rotate(.78 * ease(phase, 0, .38));
        division(c, t, daughter, ease(phase, 0, .22), ease(phase, .22, .21));
        c.restore();
        continue;
      }
      const spread = ease(phase, .43, .19);
      for (const row of sides) {
        c.save();
        c.translate(lerp(side * apart + row * firstStep * cos(.78), side * 188 + row * 94, spread),
          row * lerp(firstStep * sin(.78), 106, spread));
        c.rotate(.78 * (1 - spread));
        division(c, t, small, ease(phase, .59, .2), ease(phase, .79, .21));
        c.restore();
      }
    }
    return;
  }

  // Keep the guest in the third cell on the top row in sight.
  const focus = ease(t, p.descendants - .79, p.mito - p.descendants + .8);
  const change = ease(t, p.mito, .61), present = ease(t, p.modern, .74);
  const zoom = 3.8 ** focus, tx = 94 - step, ty = -106 - .18 * last;
  faded(c, 1 - present, () => {
    c.scale(zoom, zoom);
    c.translate(-tx * focus, -ty * focus);
    for (const row of sides) for (const pair of sides) for (const side of sides) {
      const chosen = row < 0 && pair > 0 && side < 0;
      faded(c, chosen ? 1 : 1 - ease(focus, .51, .48), () => {
        c.translate(pair * 188 + row * 94 + side * step, row * 106);
        offspring(c, t, last, side, false, 0, change);
      });
    }
  });
  c.translate(-480, -259);
  faded(c, present, () => today(c, t, p, last * .96 * zoom));
  say(c, tr("线粒体", "mitochondria"), 480, 394, {
    size: 28, weight: 650, alpha: change * (1 - ease(t, Math.max(p.modern + .48, p.mito + 2.11), .52)),
  });
}

// A match dissolve across deep time. Pull back from the same-sized mitochondrion
// in a much later cell, leaving the origin of the nucleus an open question.
function today(c: Pen, t: number, p: Plan, length: number) {
  const out = ease(t, Math.max(p.modern + .72, p.mito + 1.72), 2.22), now = 3.4 + (t - p.modern) * .41;
  // Right-hand, middle mitochondrion in animalCell (s = 1, i = 3).
  const a = .066 * sin(now * .57 + 22), size = 492;
  const x = (32 + 3.4 * sin(37)) * cos(a) * (1 + .007 * sin(now)) * size / 100;
  const y = ((32 + 3.1 * cos(10 + .37 * now)) * sin(a) + 1.2 * sin(now + 21)) * (1 - .009 * sin(now)) * size / 100;
  const zoom = (length / (size * (.125 + .018 * sin(124)))) ** (1 - out);
  camera(c, 480 + x * (1 - out), 259 + y * (1 - out) + 11 / zoom, zoom, () => {
    animalCell(c, 480, 259, size, { t: now });
  });
  const names = ease(out, .9, .1) * (1 - ease(t, Math.max(p.yours, p.end - .85), .72));
  caption(c, tr("细胞核", "nucleus"), 151, 163, 409, 239, C.ink, names * ease(t, p.nucleus));
  caption(c, tr("线粒体", "mitochondria"), 802, 376, 480 + x, 259 + y, mix(C.proton, C.ink, .39), names);
}
