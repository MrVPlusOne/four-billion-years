// A family of B cells, a ward, a room full of survivors. The same round
// key comes back after ninety years. Only the *later* face turns a step.
import { tr } from "../../i18n";
import { line, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, clamp, during, ease, faded, lerp, mix, say } from "../kit";
import { antigen, antibody, bCell, receptor, virus, type Tip } from "./binding";
import { blood, recovery, syringe } from "./memory-art";
import { donors, survivors, ward } from "./memory-window";

function schedule(m: Moments) {
  const q = (zh: string, en: string) => m("fluold", zh, en);
  const a = (zh: string, en: string) => m("ninety", zh, en);
  const f = (zh: string, en: string) => m("flushot", zh, en);
  return {
    family: q("打赢那场", "In the family"), live: q("活得很久", "live on"),
    keep: q("守着这把钥匙", "holding on"), flu: q("一九一八年", "The flu of"),
    later: q("九十年以后", "Ninety years later"), found: q("三十二位", "thirty-two people"),
    oldest: q("一百零一岁", "a hundred and one"), answer: m("ninety"),
    donors: a("把其中几位", "Antibodies from"), mice: a("给染上", "protected mice"),
    rise: a("老鼠也活了下来", "that had caught the virus"), memory: a("九十年了", "After ninety years"),
    know: a("身体还认得它", "still knew it"), other: a("路上遇见", "Other flus"),
    perhaps: a("也许还帮着", "may have helped"), teach: a("疫苗", "A vaccine"),
    remember: a("也能记住它", "that memory"),
    annual: f("怎么还得年年打", "every year"), because: f("因为他们记住的", "Because the face"),
    year: f("一九一八年的那张脸", "nineteen eighteen"), copy: f("流感病毒抄自己", "The flu virus"),
    outside: f("露在外面的", "the parts on its outside"), change: f("一年一年地变", "year after year"),
    old: f("旧钥匙还在", "You still have"), lock: f("可锁", "but the lock"),
    retain: f("记得住", "remembering a virus"), stop: f("挡得住", "stopping it"),
    dose: f("打一针", "After a shot"), fade: f("过几个月", "start to drop"),
    winter: f("所以每年冬天以前", "So every year"), study: f("都要让身体", "your body gets"),
    newFace: f("再认一认", "study the new face"),
  };
}
type Times = ReturnType<typeof schedule>;
const blue = mix(C.ink, C.membrane, .51);
const { sin, cos } = Math;

function family(c: Pen, t: number, p: Times) {
  blood(c, t, .72);
  const gather = ease(t, p.family, p.live - p.family);
  const close = ease(t, p.live, p.keep + .5 - p.live);
  const size = lerp(267, 1040, close);
  const x = 480 + 4 * sin(t), y = 246 + 3 * cos(t) + 581 * close;
  for (const side of [-1, 1]) {
    bCell(c, x + side * (407 - 78 * gather + 486 * close), y + side * 49,
      151 + 32 * gather, { t: t + side, tip: "round", alpha: .35 + .57 * gather });
  }
  bCell(c, x, y, size, { t: t * .53, tip: "round" });
  say(c, tr("B 细胞", "B cell"), 480, 454, { size: 28, color: blue, weight: 680, alpha: 1 - close });
}

function history(c: Pen, t: number, p: Times) {
  const past = ease(t, p.flu, .68), room = ease(t, p.later, 1.03);
  if (past < 1) family(c, t, p);
  if (room < 1) faded(c, past, () => ward(c, t, p.flu, p.later));
  const years = ease(t, p.later, p.found - p.later);
  faded(c, room, () => survivors(c, t, years, p.found, p.oldest, p.answer));
  const year = { size: 54, weight: 720, halo: false };
  say(c, "1918", 480, 70, { ...year, color: C.paper, alpha: past * (1 - ease(t, p.later, .45)) });
  say(c, "2008", 480, 70, { ...year, alpha: ease(t, p.later + .48, .53) * (1 - ease(t, p.answer + .63, .5)) });
}

function mice(c: Pen, t: number, p: Times) {
  const enter = ease(t, p.mice, .72);
  if (enter < 1) history(c, t, p);
  faded(c, enter, () => recovery(c, t, p.rise));
  // Three donors. Follow their Y's out of the group into the next scene.
  for (const [i, {x, y, s}] of donors.entries()) {
    const u = ease(t, p.donors + i * .12, p.mice - p.donors + .7);
    const land = ease(t, p.mice + .6 + .14 * i, .94);
    faded(c, ease(u, .01, .44) * (1 - land), () => {
      antibody(c, lerp(x, 655 + i * 101, u) + 68 * sin(Math.PI * u) - 188 * land,
        lerp(y + 33 * s, 78 + 52 * i, u) + 146 * land, 11 + u * 90 - 53 * land,
        { t, tip: "round", angle: -.38 + i * .53 - land });
    });
  }
}

// Work in contact coordinates. y = 0 is the seam on the gold antigen.
// Undo the hinge and right-arm rotation of the shared antibody so its
// actual tip follows the seam even while the unused arm flexes.
function key(c: Pen, time: number, size: number, gap: number, tip: Tip, attached = 0) {
  // A small arc of the hinge keeps the neighbouring receptors on
  // the lower edge, away from the contact and the dates.
  const t = 6.9 + .34 * sin(time * .96);
  c.save();
  c.translate(0, gap + .51 * size);
  c.rotate(-.73 - .052 * sin(t * 1.4 + 1));
  c.translate(-.07 * size, .03 * size);
  // At the very top of a B cell the receptor has size 22. Follow that
  // receptor's anchor and the ripple in the membrane beneath its stem.
  faded(c, attached, () => {
    const unit = size / 22;
    const { r, tilt } = receptor(t, 0);
    c.translate(0, 9 * unit);
    c.rotate(-tilt);
    bCell(c, 0, r * unit, 100 * unit, { t, tip });
  });
  if (attached < 1) antibody(c, 0, 0, size, { t, tip });
  c.restore();
}

function face(c: Pen, t: number, size: number, tip: Tip, whole: number, distance = 0) {
  c.save();
  c.translate(0, -distance);
  const wide = ease(358 - size, 0, 170);
  virus(c, 0, -(.54 + .12 * wide) * size, (.54 + .25 * wide) * size, { t, tip, alpha: whole });
  antigen(c, 0, 0, .24 * size, { t, tip });
  c.restore();
}

const joint = { x: 466, y: 250, angle: 1.12, size: 358 };
function at(c: Pen, x: number, y: number, angle: number, paint: () => void) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  paint();
  c.restore();
}

function recall(c: Pen, t: number, p: Times) {
  const near = ease(t, p.know, .99);
  const vaccine = ease(t, p.teach, .72), back = ease(t, p.because, 1.18);
  blood(c, t, .83 - .68 * (vaccine - back));
  const { x, y, angle, size } = joint;
  const pulse = .9 * sin(t + 6);
  faded(c, during(t, p.other, p.teach + .4, .83), () => {
    const k = ease(t, p.other, p.teach - p.other);
    for (const [i, v] of [108, 76].entries()) {
      const u = 874 + 193 * i - 368 * k;
      virus(c, u, 415 - 49 * k, v, { t, alpha: .47 });
      antigen(c, u - .8 * v, 415 - 49 * k, v * .26, { t, tip: "round", angle: Math.PI / 2, alpha: .68 });
    }
    say(c, tr("也许", "Perhaps"), 788, 458, { size: 25, weight: 610, alpha: ease(t, p.perhaps) });
  });
  const press = ease(t, p.teach + .51, 1.04);
  const shut = ease(t, p.remember, .96);
  const draw = ease(t, p.annual, Math.min(1.22, p.because - p.annual));
  const tip = 98 * vaccine * (1 - shut) + 91 * (draw - back);
  const bring = ease(t, p.teach, .92);
  faded(c, bring * (1 - back), () => {
    const position = 105 * (1 - bring) + 21 * shut - 15 * draw;
    syringe(c, 652 + position, 159 - .41 * position, .54, press);
    say(c, tr("疫苗", "Vaccine"), 761, 231, { size: 28, weight: 660, alpha: (1 - draw) * vaccine });
  });
  at(c, x, y + 3 * pulse, angle, () => {
    key(c, t, size, 0, "round", 1);
    face(c, t, size, "round", 1 - vaccine + back, (1 - near) * 253 + tip);
  });
  say(c, tr("90 年", "90 years"), 620, 390, { size: 43, weight: 670, alpha: during(t, p.memory, p.other + .28) });
  say(c, "1918", 582, 388, { size: 45, weight: 690, alpha: ease(t, p.year) });
}

// The first copy stays in place while a new surface forms. Below them
// the one unchanged antibody comes across to try the latest surface.
function drift(c: Pen, t: number, p: Times) {
  const wide = ease(t, p.copy, Math.min(2, p.outside - p.copy));
  const close = ease(t, p.old, 1.64);
  const leave = ease(t, p.change, .64), across = ease(t, p.change + .25, p.old + .58 - p.change);
  const tryIt = ease(t, p.lock, .55), spring = ease(t, p.lock + .55, .62);
  const { x, y, angle, size } = joint;
  // Lift the contact while turning to leave room for the stem below.
  const row = wide - close, theta = angle * (1 - row), s = lerp(size, 186, row);
  const left = lerp(x, 246, wide), right = lerp(714, x, close);
  const v = lerp(y + 2.7 * sin(t + 6), 305, row) - (55 + 36 * leave) * sin(Math.PI * row);
  blood(c, t, .83 - .67 * row);
  const hide = ease(close, 0, .49);
  faded(c, 1 - hide, () => {
    at(c, left, v, angle * (1 - wide), () => face(c, t, lerp(size, 186, wide), "round", 1));
    say(c, "1918", 582, 388, { size: 45, weight: 690, alpha: 1 - ease(wide, 0, .22) });
    say(c, "1918", 246, 47, { size: 32, weight: 690, alpha: ease(wide, .8, .2) });
  });
  const last = ease(t, p.outside, Math.min(1.03, p.change - p.outside));
  faded(c, last, () => {
    at(c, lerp(498, right, last), v, angle * close, () => face(c, t + 5, s, "step", 1));
    say(c, tr("今年", "This year"), 714, 47, { size: 32, weight: 680, alpha: 1 - hide });
    say(c, tr("今年", "This year"), 615, 389, { size: 34, weight: 680, alpha: ease(close, .76, .24) });
  });
  const gap = leave * (28 + 29 * close) - tryIt * (57 - .06 * size) + spring * 62;
  at(c, lerp(left, right, across), v, theta, () => {
    key(c, t, s - 24 * leave * (1 - close), gap, "round", 1 - ease(wide, 0, .23));
    faded(c, tryIt * (1 - ease(t, p.lock + 1.15)), () => {
      line(c, "M-56 7l-19-6M-56 19l-22 11M57 6l17-8M58 18l21 10", C.selfish, 3.5);
    });
  });
}

function winter(c: Pen, t: number, p: Times) {
  const months = clamp((t - p.fade) / Math.min(1.35, p.winter - p.fade));
  const renew = Math.min(p.study - .74, Math.max(p.winter, p.fade + 1.67));
  const fresh = ease(t, renew, p.study - renew), present = ease(t, p.study, .73);
  blood(c, t, .28 + .38 * fresh);
  const { x, y, angle, size } = joint;
  faded(c, 1 - fresh, () => {
    const right = ease(t, p.stop, .72);
    bCell(c, 246, 261 + 5 * sin(t), 237, { t: t * .56, tip: "round" });
    say(c, tr("记忆 B 细胞", "Memory B cell"), 246, 65, { size: 29, weight: 680, color: blue });
    faded(c, right, () => {
      line(c, "M452 77V441", C.dead, 2);
      say(c, tr("血里的抗体", "Antibodies in blood"), 689, 65, { size: 29, weight: 680, color: blue });
      for (let i = 0; i < 12; i++) {
        const k = i % 5 ? ease(t, p.dose + .042 * i, .61) : 1;
        const u = 530 + (i % 4) * 105 + 6 * sin(i + 1.2 * t);
        const v = 153 + Math.floor(i / 4) * 109 + 6 * cos(i + t);
        const gone = i % 5 ? ease(months, .035 * (i * 7 % 12), .52) : 0;
        antibody(c, u, v, 86, { t, tip: "round", angle: .22 * sin(i * 8 + t), alpha: k * (1 - gone) });
      }
    });
    say(c, tr("几个月后", "Months later"), 687, 450, { size: 27, weight: 670, alpha: ease(t, p.fade, .41) });
  });
  const match = ease(t, p.newFace, .9);
  faded(c, fresh, () => {
    syringe(c, 642 + 19 * present, 163 - 8 * present, .54, present);
    at(c, x, y, angle, () => {
      faded(c, ease(fresh, .61, .39), () => face(c, t, size, "step", 0, 79 * (1 - present)));
      faded(c, present, () => key(c, t, size, 141 * (1 - match), "step", 1));
    });
    say(c, tr("今年", "This year"), 615, 389, { size: 34, weight: 680, alpha: present });
  });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = schedule(m);
  const inside = ease(t, p.memory + .35, .68), after = ease(t, p.retain, .68);
  if (inside < 1) mice(c, t, p);
  if (t < p.copy) faded(c, inside, () => recall(c, t, p));
  else if (after < 1) drift(c, t, p);
  faded(c, after, () => winter(c, t, p));
}
