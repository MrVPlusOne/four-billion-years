// A pair in one pod, then a pair of cards. Keep the two faces hidden until
// the narrator tells us what the round parent carried.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { inherit } from "../../sims/pea-coat-model";
import type { Moments } from "../film";
import { C, cached, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dna } from "../molecules";
import { garden } from "./peas-garden";
import { germinate, vine } from "./peas-plant";
import { pea, pod } from "./peas-pod";

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("pod", zh, en);
  const b = (zh: string, en: string) => m("mendel", zh, en);
  return {
    start: m("pod"), smooth: a("这一颗", "This one"), beside: a("旁边那一颗", "The one next"),
    raisin: a("皱得像", "wrinkled"), plant: a("可当初", "But the pea"),
    round: a("明明是", "was round"), flower: a("它开的花", "And its flowers"),
    pollen: a("用的也是", "used only"), question: a("那这些皱纹", "So where"),
    garden: m("mendel"), name: b("修士孟德尔", "a friar named"), count: b("两万多株", "more than twenty"),
    rule: b("用今天的话说", "In today's words"), copies: b("每个基因", "two copies"),
    pass: b("传给孩子", "When it has offspring"), pick: b("随手抽一份", "it hands on one"),
    self: b("就算自己", "Even when"), male: b("花粉抽", "the pollen"), female: b("卵细胞抽", "the egg"),
    unite: b("凑起来", "and that makes"), parent: b("种下去的", "The round pea"),
    good: b("一份好的", "one good"), broken: b("一份坏的", "one broken"),
    next: b("它的孩子", "On average"), odds: b("平均四个里", "one in four"),
    twice: b("两次都抽到", "draws the broken"), crease: b("就是皱的", "And that's this"),
  };
}
type Plan = ReturnType<typeof plan>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const plant = ease(t, p.plant, .62), returnToPod = ease(t, p.question, .65);
  const beds = ease(t, p.garden, .67), rule = ease(t, p.rule, .76);
  const wind = .018 * Math.sin(t * 1.87) + .008 * Math.sin(t * 3.11);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, (1 - plant) + returnToPod - beds, () => {
    const opened = ease(t, p.start + .31, Math.max(.78, p.smooth - p.start - .23));
    const focus = through(t, [p.start, .5], [p.smooth + .75, 0], [p.beside, 0], [p.raisin + .62, 1]);
    const zoom = through(t, [p.start, .95], [p.smooth + 1.1, 1.18], [p.raisin + 1, 1.25], [p.question, 1.29], [p.garden, 1.38]);
    pod(c, opened, focus, zoom);
  });
  faded(c, plant - returnToPod, () => {
    const grow = ease(t, p.round, p.flower - p.round + .08);
    const bud = ease(t, p.flower + .08, .89);
    const open = ease(t, p.flower + .44, 1.48);
    const dust = ease(t, p.pollen + .37, Math.max(.85, p.question - p.pollen - .6));
    germinate(c, ease(t, p.plant + .25, .68), grow, bud, open, dust, wind, ease(t, p.pollen + .19, .4));
  });
  faded(c, beds - rule, () => garden(c, wind, ease(t, p.name), ease(t, p.count)));
  faded(c, rule, () => inheritance(c, t, p, wind));
}

const green = mix(C.ok, C.ink, .14), red = mix(C.selfish, C.ink, .14);

function card(c: Pen, x: number, y: number, scale: number, good: boolean, turn: number) {
  if (Math.abs(turn - .5) < .005) return;
  c.save(); c.translate(x, y); c.scale(scale * Math.abs(Math.cos(Math.PI * turn)), scale);
  const side = turn < .5 ? "back" : good ? "good" : "broken";
  c.drawImage(cached(`gene-${side}-${good}`, () => plate(146, 184, q => {
    q.translate(73, 92);
    // The dot and diamond from the earlier card draw identify the copies
    // on both sides. Only the faces reveal the state of the gene.
    const suit = good ? C.membrane : C.energy;
    const stamp = mix(suit, C.ink, .55);
    const ink = side === "back" ? stamp : good ? green : red;
    const p = new Path2D(); p.roundRect(-68, -87, 136, 174, 9);
    fill(q, p, side === "back" ? mix(C.paper, suit, .27) : mix(C.paper, ink, .11));
    q.save(); q.clip(p);
    bloom(q, -26, -62, 114, 130, C.paper, .83, 82);
    bloom(q, 66, 82, 112, 78, ink, .18, 94);
    grain(q, p, .135); q.restore();
    line(q, p, mix(ink, C.ink, .27), 3.6);
    line(q, "M-59 -78H59V78H-59Z", ink, 1.45);
    for (const sign of [-1, 1]) {
      const x = 40 * sign, y = 57 * sign;
      if (good) dot(q, x, y, 13.5, stamp);
      else fill(q, `M${x} ${y - 17}l15 17 -15 17 -15 -17Z`, stamp);
    }
    if (side === "back") {
      dna(q, [[0, -66], [0, 66]], { seq: "GTACCAGCTTCCAAGT", twist: 1 });
    } else if (good) {
      const ring = new Path2D(); ring.arc(0, 0, 36, 0, Math.PI * 2);
      line(q, ring, ink, 14);
    } else {
      // Two separated arcs of the same ring, readable even without colour.
      fill(q, "M0 -48C-50 -49 -66 11 -27 36L-26 25L-16 22C-45 0 -30 -30 -5 -34L-11 -41Z M25 -33L22 -22L12 -21C41 -7 34 31 3 34L9 41L1 48C46 47 64 -11 25 -33Z", ink);
    }
  })), -73, -92, 146, 184);
  c.restore();
}

function gamete(c: Pen, x: number, y: number, pollen: boolean) {
  c.drawImage(cached(pollen ? "grain" : "egg", () => plate(154, 154, q => {
    q.translate(77, 77);
    const ink = pollen ? C.energy : C.membrane, edge = mix(ink, C.ink, .54);
    const body = new Path2D();
    body.ellipse(0, 0, pollen ? 64 : 58, 69, 0, 0, Math.PI * 2);
    fill(q, body, mix(ink, C.paper, .53));
    q.save(); q.clip(body);
    bloom(q, 40, 67, 106, 94, ink, .62, 159);
    bloom(q, -41, -12, 36, 69, C.paper, .52, 121);
    if (pollen) {
      for (let i = 0; i < 50; i++) {
        q.rotate(Math.PI / 25);
        dot(q, 58, 0, 2.3, wash(edge, .6));
        dot(q, 50, 4, 2.1, wash(edge, .45));
      }
    }
    grain(q, body, .25); q.restore();
    line(q, body, edge, 2.4);
    if (pollen) line(q, "M0 -68Q-56 0 0 68M0 -68Q56 0 0 68", wash(edge, .72), 4);
  })), x - 77, y - 77, 154, 154);
}

function inheritance(c: Pen, t: number, p: Plan, wind: number) {
  const pass = ease(t, p.pass, .91), parent = ease(t, p.parent, .98);
  const next = ease(t, p.next, .91);
  // Leave the seed in the same position as the plant grows out of it.
  faded(c, 1 - ease(t, p.parent, .59), () => {
    c.save(); c.translate(-99, 70); c.scale(.75, .75);
    vine(c, 1, 1, 0, 0, wind);
    c.restore();
  });
  pea(c, 185 + 69 * next, lerp(392, 243, parent) - 153 * next, 45 + 97 * parent - 77 * next);

  const y = lerp(lerp(230, 129, pass), 225, parent) - 139 * next;
  const scale = lerp(lerp(1.15, .91, pass), 1.24, parent) - .6 * next;
  for (let i = 0; i < 2; i++) {
    const x = lerp(525 + i * 216, 386 + i * 142, next);
    const seen = ease(t, p.copies + .32 * i, .52);
    const turn = ease(t, i ? p.broken : p.good, .58);
    faded(c, seen, () => {
      card(c, x, y - 23 * (1 - seen), scale, !i, turn);
      say(c, i ? tr("坏的", "Broken") : tr("好的", "Good"), x, y + 150 - 70 * next,
        { size: 29 - 7 * next, color: i ? red : green, weight: 680, alpha: ease(turn, .51, .49) });
    });
  }
  faded(c, 1 - ease(t, p.parent, .48), () => deal(c, t, p));
  if (next) outcomes(c, t, p);
}

function deal(c: Pen, t: number, p: Plan) {
  // First demonstrate a draw. Reset it before tracing the two independent
  // paths from this one plant, then bring the two copies together.
  const draw = ease(t, p.pick, .82) * (1 - ease(t, p.self, .84));
  faded(c, ease(draw, 0, .45), () => card(c, 525 + 108 * draw, 129 + 224 * draw, .91, true, 0));
  const join = ease(t, p.unite, .82);
  for (let i = 0; i < 2; i++) {
    const x = i ? 772 : 494, y = 362;
    const visible = ease(t, i ? p.female : p.male, .46);
    faded(c, visible * (1 - join), () => {
      gamete(c, x, y, !i);
      say(c, i ? tr("卵细胞", "Egg") : tr("花粉", "Pollen"), x, y + 93, { size: 25, weight: 630 });
    });
    const pick = ease(t, (i ? p.female : p.male) + .08, .76);
    faded(c, ease(pick, 0, .3), () => {
      const u = lerp(i ? 741 : 525, x, pick);
      card(c, lerp(u, 581 + i * 104, join), lerp(129, y, pick), .91 - .42 * pick + .16 * join, !i, 0);
    });
  }
}

// All four equally likely draws, in pollen-then-egg order, from one heterozygote.
const combinations = [inherit(true, true), inherit(true, false), inherit(false, true), inherit(false, false)];

function outcomes(c: Pen, t: number, p: Plan) {
  const reveal = ease(t, p.crease, .6), arrive = p.next + .72;
  const last = ease(t, p.twice, .5);
  combinations.forEach(({ sperm, egg, inside }, i) => {
    const x = 153 + 218 * i, start = arrive + .12 * i;
    for (const [j, good] of [sperm, egg].entries()) {
      const land = ease(t, start + .13 * j, .58);
      faded(c, land, () => card(c, x + (70 + 34 * (1 - land)) * (j - .5), 247 - 26 * (1 - land), .45, good, 1));
    }
    const wrinkles = inside === combinations[3].inside ? reveal : 0;
    const ripe = ease(t, start + .25, .57);
    faded(c, ripe, () => pea(c, x, 389, 80, wrinkles, i === 3 ? 0 : (i - 1) * .32));
  });
  say(c, tr("平均", "On average"), 807, 56, { size: 23, alpha: ease(t, p.odds, .53) });
  say(c, "1 / 4", 807, 111, { size: 56, weight: 720, color: red, alpha: last });
  faded(c, last, () => line(c, "M742 191V179H872V191M807 179V154", red, 2.6));
}
