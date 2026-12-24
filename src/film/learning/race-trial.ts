import { tr } from "../../i18n";
import { batch, FULL, LEN, NORMAL } from "../../sims/germinal-kit";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bCell, petriDish } from "../cells";
import { hapten } from "./rabbit-blood";
import { blue, edge, pale } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { grip, particle } from "./race-art";

// A pair of the course's germinal centres, identical through the first
// mutations. Plentiful antigen is the limiting case of equal chances.
// The bars measure relative fit in this model, never a fold change in affinity.
function sample() {
  const [contest, equal] = batch(396)[2];
  contest.advance(NORMAL);
  equal.advance(NORMAL);
  const copy = (d: typeof contest.daughters[number]) => ({ ...d, tip: d.tip.slice() });
  const first = contest.daughters.map(copy);
  const sisters = first.slice(30, 32);
  // The model seats the winners in the order in which they won.
  const parent = first.filter(d => d.won).sort((a, b) => a.key - b.key).indexOf(sisters[1]);
  contest.advance(NORMAL);
  equal.advance(NORMAL);
  const next = contest.daughters.slice(2 * parent, 2 * parent + 2).map(copy);
  while (contest.history.length <= 20) {
    contest.advance(NORMAL);
    equal.advance(NORMAL);
  }
  return {
    lock: contest.lock, sisters, next, contenders: [28, 31, 30, 29, 0, 3].map(i => first[i]),
    scarce: contest.history.map(h => h.mean), plenty: equal.history.map(h => h.mean),
  };
}

export const trial = sample();

// A magnified binding face. The heights are exactly the course's ten
// teeth. In this family every mismatch is a gap, so there are no clashes
// to mark. Carry the ink and grain with each profile as it moves.
function enamel(heights: Uint8Array, top: boolean) {
  return cached("profile-" + top + heights.join(""), () => plate(352, 106, p => {
    const dye = top ? C.energy : C.membrane;
    const d = new Path2D("M16 44Q18 17 66 12C124 3 139 18 180 10Q211 4 285 10Q331 12 336 44");
    for (let i = LEN - 1; i >= 0; i--) {
      const h = heights[i] * 17, x = 16 + 32 * i;
      if (h) {
        d.lineTo(x + 32, 40 + h);
        d.quadraticCurveTo(x + 32, 44 + h, x + 28, 44 + h);
        d.lineTo(x + 4, 44 + h);
        d.quadraticCurveTo(x, 44 + h, x, 40 + h);
      }
      d.lineTo(x, 44);
    }
    d.closePath();
    fill(p, d, pale(dye, .24));
    p.save(); p.clip(d);
    bloom(p, 98, 10, 132, 29, C.card, .52, 89);
    bloom(p, 248, 51, 145, 47, dye, .71, 27);
    bloom(p, 306, 11, 75, 33, edge(dye), .34, 16);
    for (let i = 0; i < 40; i++) {
      const x = i * 9;
      line(p, `M${x} 8l-17 14`, wash(edge(dye), .49), .85);
    }
    grain(p, d, .74);
    p.restore();
    line(p, d, edge(dye), 2.5);
  }));
}

export function match(c: Pen, tip: Uint8Array, width: number, drop: number, seat: number) {
  const s = width / 320;
  c.save(); c.scale(s, s);
  const { lock } = trial;
  faded(c, seat, () => {
    c.fillStyle = C.paper;
    c.fillRect(-159, -51, 318, 51);
  });
  faded(c, drop, () => {
    c.translate(0, -51 - 37 * (1 - seat));
    c.drawImage(enamel(lock, true), -176, -44, 352, 106);
  });
  c.save(); c.scale(1, -1);
  c.drawImage(enamel(tip, false), -176, -44, 352, 106);
  c.restore();
  for (let i = 0; i < LEN; i++) {
    if (tip[i] + lock[i] !== FULL) continue;
    const x = -144 + i * 32;
    faded(c, seat, () => {
      line(c, `M${x - 13} ${-17 * tip[i]}h26`, C.paper, 12);
      line(c, `M${x - 13} ${-17 * tip[i]}h26`, C.ok, 8);
    });
  }
  c.restore();
}

const { sin, cos, PI } = Math;

// A six-cell window on the first draw. Neighbours reach for the same
// particle. As in the close-up, the amount of captured material is
// schematic. The means below follow all 32 places over twenty rounds.
function dish(c: Pen, t: number, many: boolean, flood: number, move: number, lose: number, mark: number, quiet: number) {
  petriDish(c, 0, 0, 406, { t, tilt: .24, colour: C.water, inside() {
    const count = trial.contenders.length;
    const rotation = (i: number) => 2 * PI * i / count - PI / 3;
    if (many) {
      for (let i = 0; i < 15; i++) {
        const outer = i < count;
        const a = (outer ? rotation(i + .5) : i * 2.4) + .05 * sin(t + i);
        const r = outer ? 132 : 14 * Math.sqrt(i - count);
        const k = ease(flood, i * .019, .62);
        const x = r * 1.07 * cos(a), y = r * .85 * sin(a);
        particle(c, t + i, x, lerp(-170, y, k), 17 + 3 * sin(i * 7), k * (1 - quiet));
      }
    }
    trial.contenders.forEach((d, i) => {
      const a = rotation(i), wiggle = .025 * sin(t + i * 3.1);
      const keep = many || d.won;
      const reach = many ? 0 : move;
      const radius = 120 - reach * (keep ? 34 : 26) + (keep ? 0 : lose * 32) + 2 * cos(t + i);
      const x = cos(a + wiggle) * radius * 1.12, y = sin(a + wiggle) * radius * .91;
      const diam = keep ? 65 : 65 - 30 * lose;
      const angle = Math.atan2(y, x) - PI / 2;
      bCell(c, x, y, diam, { t: t + i, angle, alpha: keep ? 1 - .43 * quiet : 1 - lose });
      if (!keep) return;
      const to = 1 - (diam * .67 + 15) / Math.hypot(x, y);
      const catchUp = move * (many && i === 5 ? .93 + .07 * sin(4 * t) : 1);
      const px = lerp(many ? 47 * cos(a) : 23 * cos(a), x * to, catchUp);
      const py = lerp(many ? 46 * sin(a) - 125 * (1 - flood) : 0, y * to, catchUp);
      particle(c, t + i, px, py, 32, flood * (1 - quiet));
      if (many ? i === 5 : i === 1) faded(c, mark, () =>
        ring(c, lerp(px, x, .65), lerp(py, y, .65), 67, 65, 1));
    });
  }});
}

function bar(c: Pen, x: number, history: number[], k: number) {
  const f = k * (history.length - 1), i = Math.floor(f);
  const mean = lerp(history[i], history[Math.ceil(f)], f - i);
  c.save(); c.translate(x - 150, 436);
  const rail = new Path2D("M0 0H300V24H0Z");
  fill(c, rail, pale(C.machine, .83)); line(c, rail, C.inkSoft, 1.5);
  c.save(); c.clip(rail);
  c.drawImage(cached("grip", () => plate(300, 24, p => {
    fill(p, rail, mix(C.membrane, blue, .64));
    bloom(p, 29, 5, 89, 19, C.membrane, .7, 71);
    grain(p, rail, .68);
  })), 0, 0, 300 * mean / LEN, 24);
  c.restore();
  const start = 300 * history[0] / LEN;
  line(c, `M${start} -6v36`, C.paper, 4);
  line(c, `M${start} -6v36`, C.ink, 2);
  c.restore();
}

export function compare(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("scarce", zh, en);
  const big = at("很多很多", "a great big dose"), flat = at("抗体反倒", "and its antibodies");
  const share = at("人人有份", "everyone gets a share"), loose = at("抓得松一点", "even with a loose grip");
  const little = at("东西少了", "It's when there's very little");
  const fight = at("才非得抢不可", "they have to fight"), better = at("紧那么一点点", "and holding on");
  const keep = at("就更容易留下来", "can be enough to survive"), end = at("是不够分", "there isn't enough");
  const empty = at("少到谁也抢不着", "With next to nothing");
  const quiet = ease(t, empty, 1.2);
  const show = ease(t, little, .75), aside = 1 - ease(t, little - .3, .67);
  faded(c, aside, () => {
    grip(c, t, 307, 145, 166, true);
    const extras = [[81, 270, -.7], [199, 75, 1], [432, 198, 2.2], [354, 338, -.86], [122, 387, .75]];
    extras.forEach(([x, y, a], i) => {
      const k = ease(t, big + .13 * i, .62);
      faded(c, k, () => {
        c.translate(x + 11 * sin(t + i), y + 17 * cos(.82 * t + i) - 45 * (1 - k));
        c.rotate(a + .15 * cos(t + i));
        hapten(c, 0, 0, 21);
      });
    });
  });
  for (const many of [true, false]) {
    const x = many ? 711 : 249;
    faded(c, many ? 1 : show, () => {
      const first = many ? big : little;
      say(c, many ? tr("量多", "Large dose") : tr("量少", "Small dose"), x, 45,
        { size: 28, weight: 670, alpha: ease(t, first) * (1 - quiet) });
      c.save(); c.translate(x, 247);
      dish(c, lerp(t, empty + .8, quiet), many, ease(t, first, many ? 1.12 : .67), ease(t, many ? share : fight, 1.13),
        ease(t, keep, .89), many ? ease(t, loose) * aside : ease(t, better) * (1 - ease(t, end)), quiet);
      c.restore();
      faded(c, ease(t, many ? flat : little) * (1 - quiet), () => {
        bar(c, x, many ? trial.plenty : trial.scarce, many ? ease(t, flat, share - flat) : ease(t, better, end - better));
      });
    });
  }
  say(c, tr("平均抓力", "Average grip"), 480, 448, { size: 22, weight: 650, alpha: ease(t, flat) * (1 - quiet) });
}
