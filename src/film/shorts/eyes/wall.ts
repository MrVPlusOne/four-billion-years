// From the whole eye into its back wall, along the wires and out, then the octopus, the two side by side,
// and what it would take to turn our wall round. The walls and the octopus are the ones of episode 1.
import { fill, line, type Pen } from "../../../sims/illustration";
import { tr } from "../../../i18n";
import type { Moments } from "../../film";
import { C, clamp, during, ease, faded, lerp, through, wash } from "../../kit";
import { DISC, EXIT, FINE, OCTOPUS_EYE, SURFACE, drawEyeball, drawOctopus, missing, rain, rays, retina, seabed, sheets, traffic, type Catch } from "../../replicators/retina-art";
import { tallGround, tallWords, TH, TW } from "../tall";
import { EYE, LENS, PAIR, compareEyes, glassAt, place, spotRing, tag } from "./section";

/** The whole eye appears, its hole is marked, light falls in, and we go in to the wall beside the hole. */
export function eyeToWall(c: Pen, t: number, m: Moments) {
  const hole = m("hole", "一个洞", "a hole"), light = m("light"), wires = m("light", "先碰到", "the first thing"), cells = m("light", "感光", "The cells"), behind = m("light", "反倒", "sit behind");
  const out = m("wires"), dig = m("wires", "就在眼底", "the wires go"), through_ = m("wires", "穿了出去", "the back of"), empty = m("wires", "那里没有", "There are no"), blind = m("wires", "看不见", "so that spot"), end = m("wires", "缺掉", "What's missing");
  const go = light + .55, there = wires + .75;
  const k = .5 - .5 * Math.cos(Math.PI * clamp((t - go) / (there - go)));
  const zoom = through(t, [out - .1, 1.95], [dig + .5, 1.3], [empty - .1, 1.3], [blind + .2, 1.62], [end + .4, 1.8]);
  const x = through(t, [out - .1, -232], [dig + .5, 0]);
  /** Where the wall's surface lies in the frame. */
  const top = through(t, [cells - .3, 372], [behind + .3, 300], [out - .1, 300], [dig + .5, 352], [empty - .1, 352], [blind + .2, 318]);
  const spot = (u: number, v: number): [number, number] => [TW / 2 + (u - x) * zoom, top + (v - SURFACE) * zoom];
  const [hx, hy] = spot(0, SURFACE), [ex, ey] = place(DISC, EYE);
  const size = Math.exp(lerp(Math.log(EYE.size / FINE), Math.log(zoom), k)), near = size * FINE / EYE.size;
  c.drawImage(tallGround("paper"), 0, 0, TW, TH);
  const [mx, my] = [lerp(ex, hx, k ** .8), lerp(ey, hy, k ** .8)];
  c.save();
  c.translate(mx, my);
  c.rotate((1 - k) * EXIT);
  c.scale(size, size);
  if (k < 1) {
    c.save();
    c.rotate(Math.PI / 2 - EXIT);
    c.scale(FINE, FINE);
    c.translate(-DISC[0], -DISC[1]);
    drawEyeball(c);
    traffic(c, t, 1 - k * 2);
    // Light comes down into the eye.
    c.beginPath();
    c.rect(-600, -300, 600 + lerp(-420, 200, ease(t, light - .1, .75)), 600);
    c.clip();
    rays(c, t, (1 - k * 1.6) * ease(t, light - .1, .2), [176, -22]);
    c.restore();
  }
  // One grain after another falls slowly enough to be followed: past the wires, down to the cells.
  const first = 9, second = 7, third = 11;
  const slow: Catch[] = [{ i: first, at: cells + .35, v: 82 }, { i: second, at: cells + 1.05, v: 150 }, { i: third, at: cells + 1.75, v: 190 }];
  const more = rain(sheets.human, out - .4, end + 2, 11, 330, 61);
  // The wall is seen through a round glass that opens until it fills the frame.
  const open = Math.min(clamp((k - .3) / .62) ** 1.6 * 1150 / size, lerp(sheets.human.xs.at(-1)!, 1150 / size, clamp((k - .96) / .04)));
  if (open > 0) {
    if (k < 1) {
      const glass = new Path2D();
      glass.arc(0, 0, open, 0, 7);
      fill(c, glass, C.paper);
      line(c, glass, C.ink, 3.4 / size);
      c.clip(glass);
    }
    c.translate(0, -SURFACE);
    const wiring = Math.max(during(t, wires - .1, cells, .5), during(t, out, through_ + 1, .5));
    retina(c, sheets.human, t, { light: [...slow, ...more], speed: 330, wires: 1.2 * wiring });
    missing(c, during(t, empty + .3, end + 1, .5));
  }
  c.restore();
  // The hole, marked on the whole eye.
  faded(c, 1 - clamp(k * 3), () => {
    spotRing(c, [mx, my + 5 * near], 29 * near, ease(t, hole - .25, .7));
    tag(c, tr("洞", "hole"), 78, EYE.y + 268, [mx - 24 * near, my + 22 * near], ease(t, hole + .1, .4), 34);
  });
  if (k < 1) return;
  const gone = 1 - ease(t, cells - .25, .3), gone2 = 1 - ease(t, out - .1, .35);
  tag(c, tr("电线（神经）", "wiring (nerve fibers)"), 40, 236, spot(-330, 166), ease(t, wires + .8, .4) * gone);
  tag(c, tr("感光细胞", "light sensors"), 40, 214, spot(sheets.human.xs[third + 2], 300), ease(t, cells + .1, .4) * gone2);
  tag(c, tr("通往大脑", "to the brain"), 336, 850, [spot(0, 0)[0] + 10, 838], during(t, dig + .35, empty + .2, .35));
  const mark = ease(t, empty + .25, .5);
  faded(c, mark, () => {
    const [l, y] = spot(-56, SURFACE - 8), [r] = spot(56, 0);
    line(c, `M${l} ${y}V${y - 14}H${r}V${y}`, C.selfish, 3.4);
    tallWords(c, [tr("盲点", "blind spot")], y - 34, { size: 54, edge: wash(C.paper, .9) });
  });
}

/** The animal in its water, its eye growing towards us. */
export function octopus(c: Pen, t: number, m: Moments) {
  const start = m("octopus"), own = m("octopus", "它的眼睛", "Its eye"), into = clamp((t - own - .55) / 1.25) ** 2.2;
  const zoom = lerp(1.18, 1.32, ease(t, start - .3, 2)) * (1 + 7 * into);
  c.drawImage(tallGround("water"), 0, 0, TW, TH);
  c.save();
  c.translate(lerp(228, 270, into), lerp(382, 420, into));
  c.scale(zoom, zoom);
  c.translate(-OCTOPUS_EYE[0], -OCTOPUS_EYE[1]);
  c.save();
  c.translate(0, 172);
  seabed(c, t);
  c.restore();
  drawOctopus(c, t, during(t, start + .55, start + 1.1, .3), .2 + .7 * ease(t, own - .1, .8));
  c.restore();
}

/** Ours and theirs under one light, then ours alone in a large glass, being turned round. */
export function turning(c: Pen, t: number, m: Moments) {
  const wires = m("octopus", "电线", "with the wiring"), ask = m("why"), why = m("why", "因为一改", "You'd have to"), whole = m("why", "就得动", "turn the whole"), half = m("why", "改到中途", "Stop halfway");
  const grow = ease(t, ask + .5, 1.1);
  c.drawImage(tallGround("paper"), 0, 0, TW, TH);
  faded(c, 1 - ease(t, ask + .55, .7), () => compareEyes(c, t, { front: during(t, wires - 1.3, wires - .1, .35), behind: during(t, wires, ask + .4, .4), taken: grow > 0 }));
  const small = { x: PAIR.x + 137 * PAIR.size, y: PAIR.y + LENS.y * PAIR.size, r: LENS.r * PAIR.size };
  const at = { x: lerp(small.x, WALL.x, grow), y: lerp(small.y, WALL.y, grow), r: lerp(small.r, WALL.r, grow), zoom: lerp(.72 * PAIR.size, .78, grow) };
  if (grow <= 0) return;
  const turn = Math.PI / 2 * ease(t, why + .55, half - why - .35) + .045 * Math.sin(5 * (t - half)) * ease(t, half - .3, .4), dark = ease(t, why + .5, .8);
  // The light goes on falling from above while the wall is turned under it.
  faded(c, ease(t, why - .3, .5), () => {
    for (const u of [-90, -30, 30, 90]) {
      const x = u * at.r / 220;
      const beam = new Path2D(`M${at.x + x} -40V${at.y}`);
      line(c, beam, wash(C.energy, .4), 2.4);
      c.save();
      c.setLineDash([14, 46]);
      c.lineDashOffset = -t * 90 - x;
      line(c, beam, C.energy, 3.8);
      c.restore();
    }
  });
  glassAt(c, at, "human", t, { turn, dark, wires: during(t, whole, half + 2, .5), until: why - .5 });
  // Which way it has to go.
  const round = ease(t, why + .3, .5) * (1 - ease(t, half + 2.4, .3)), from = -.95, to = from + lerp(.25, 1.25, turn / 1.57), far = at.r + 17;
  faded(c, round, () => {
    const way = new Path2D(), [x, y] = [at.x + far * Math.cos(to), at.y + far * Math.sin(to)], tip = to + Math.PI / 2;
    way.arc(at.x, at.y, far, from, to);
    line(c, way, C.selfish, 5);
    line(c, `M${x - 15 * Math.cos(tip - .55)} ${y - 15 * Math.sin(tip - .55)}L${x} ${y}L${x - 15 * Math.cos(tip + .55)} ${y - 15 * Math.sin(tip + .55)}`, C.selfish, 5);
  });
  tag(c, tr("光", "light"), 398, 62, [at.x + 90 * at.r / 220, 30], ease(t, why - .2, .4) * (1 - ease(t, m("why", "可不管", "And every") - .5, .35)), 34);
  // A second glass shows what this eye sees while its wall is turned; that picture is painted elsewhere.
  faded(c, ease(t, ask + 1.25, .5), () => {
    const view = new Path2D(), { x, y, r } = VIEW, way = Math.PI / 2;
    for (const s of [-1, 1]) {
      const a = way + s * Math.acos((at.r - r) / (y - at.y));
      line(c, `M${at.x + at.r * Math.cos(a)} ${at.y + at.r * Math.sin(a)}L${x + r * Math.cos(a)} ${y + r * Math.sin(a)}`, wash(C.ink, .55), 1.6);
    }
    view.arc(x, y, r, 0, 7);
    fill(c, view, C.paper);
    line(c, view, C.ink, 3.4);
  });
  // Names and goal are gone before the lower glass opens over them.
  const named = 1 - ease(t, m("why", "可不管", "And every") - .5, .35);
  faded(c, ease(t, ask + 1.25, .5) * named, () => {
    glassAt(c, GOAL, "octopus", t, { wires: 1.2 });
    tallWords(c, [tr("想换成", "like an"), tr("章鱼那样", "octopus")], 230, { size: 26, x: GOAL.x, plain: true, edge: wash(C.paper, .92) });
    tallWords(c, [tr("视网膜", "retina")], 150, { size: 35, x: 66, plain: true, edge: wash(C.paper, .92) });
    tallWords(c, tr("看到的", "what,it sees").split(","), tr("看到的", "") ? 400 : 380, { size: 35, x: 66, plain: true, edge: wash(C.paper, .92) });
  });
}
/** The wall to be copied, our own in its glass, and the glass below with what the eye sees. */
const GOAL = { x: 482, y: 150, r: 43, zoom: .27 }, WALL = { x: 270, y: 188, r: 134 }, VIEW = { x: 270, y: 542, r: 188 };
