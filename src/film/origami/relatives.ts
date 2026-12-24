// From a row on the desk to a contact in space. Keep the same two beads
// in sight through all three swaps, the pause, and the bend.
import { fill, hatch, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { bead } from "../membrane-art";
import { desk, family, letter, papers, tabletop } from "./relatives-desk";
import { constellation, medal, model } from "./relatives-fold";

const focus = mix(C.membrane, C.ink, .13), ordinary = mix(C.machine, C.paper, .61);
const centre = 480, level = 216, big = 72, small = 31, gap = 50;
type Point = [number, number];

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("facing", zh, en);
  return {
    kin: at("它们是远房亲戚", "They're distant relatives"),
    ancestor: at("同一个祖先", "one ancestor"),
    watch: at("盯住", "Watch these"),
    voices: [
      [at("在这一家", "In this family"), at("左边大", "the left one is big"), at("右边小", "the right one is small")],
      [at("换一家，左边小", "In the next"), at("左边小", "the left one is small"), at("右边大", "the right one is big")],
      [at("再换一家", "And in the next"), at("左边又大了", "big and small again"), at("右边就又小了", "small again")],
    ],
    far: at("隔得很远", "far apart"),
    why: at("为什么", "so why"),
    bend: at("因为折好以后", "Because once"),
    touch: at("它们脸对着脸", "they're face to face"),
    crash: at("两边都大", "If both are big"),
    hole: at("两边都小", "If both are small"),
    fit: at("谁跟谁互相让", "So when two spots"),
    end: at("谁就很可能", "there's a good chance"),
  };
}
type Plan = ReturnType<typeof plan>;

function branches(c: Pen, t: number, p: Plan) {
  const ink = mix(C.machine, C.ink, .26);
  faded(c, 1 - ease(t, p.watch), () => {
    const tree = (x: number, y: number, reach: number, depth: number) => {
      const show = ease(t, p.ancestor + .27 * depth, .6);
      const path = new Path2D();
      path.moveTo(x, y);
      if (depth === 3) path.lineTo(x + 24, y);
      else {
        for (const s of [-1, 1]) {
          path.moveTo(x, y);
          path.bezierCurveTo(x + 12, y, x + 4, y + s * reach, x + 19, y + s * reach);
          tree(x + 19, y + s * reach, reach / 2, depth + 1);
        }
      }
      drawn(c, path, 2 * reach + 60, show, ink, 2.7 - depth * .38);
    };
    tree(61, 254, 108, 0);
    faded(c, ease(t, p.ancestor), () => bead(c, 61, 254, 10, C.machine));
  });
}

/** Distance along the row is fixed while its neighbours turn into beads.
 * The other column stays still until the voice gets there. */
function alignment(c: Pen, t: number, m: Moments, p: Plan) {
  const spread = ease(t, p.kin - .12, 1.74);
  const watch = ease(t, p.watch, .75), away = ease(t, p.bend, .51);

  faded(c, spread, () => c.drawImage(ground(), 0, 0, W, H));
  branches(c, t, p);
  const x0 = lerp(515, centre, watch), pitch = lerp(97, 108, watch);
  const left = x0 - 2.5 * pitch, right = x0 + 2.5 * pitch;
  const here = p.voices.map(([start], i) => during(t, start, (p.voices[i + 1]?.[0] ?? p.far) + .38, .4));
  for (const x of [left, right]) {
    const column = new Path2D();
    column.roundRect(x - 37, 29, 74, 451, 36);
    fill(c, column, wash(focus, .08 * watch * (1 - away)));
    faded(c, 1 - away, () => drawn(c, column, 986, ease(t, p.watch + .24, .84), focus, 2.6));
  }
  for (let i = 0; i < 8; i++) {
    const y = 65 + 54 * i;
    if (here[i]) {
      const stripe = new Path2D();
      stripe.roundRect(54, y - 26, 852, 52, 26);
      fill(c, stripe, wash(C.energy, .23 * here[i]));
    }
    if (i || t < p.bend) {
      const show = ease(t, p.watch + .3 + .035 * i) * (1 - away);
      line(c, `M${x0 - 3.5 * pitch} ${y}h${7 * pitch}`, wash(C.machine, (.32 + .42 * (here[i] || 0)) * show), 2.7);
    }
  }
  papers(c, t, m, spread, (i, j, x, y, size) => {
    if (!i && t >= p.bend) return;
    const pick = j === 1 || j === 6;
    const when = i < 3 ? p.voices[i][j === 1 ? 1 : 2] : lerp(p.voices[2][2] + .24, p.far, (i - 3) / 4);
    const read = ease(t, pick ? when : p.watch + .034 * i, .44);
    const spot = x + (centre - 515 + (j - 3.5) * 11) * watch;
    const changed = family[0][j] !== family[i][j];
    faded(c, 1 - away, () => {
      say(c, letter(i, j), spot, y, {
        size: size * (1 - .2 * watch), weight: 600, alpha: 1 - read,
        halo: watch > 0, color: changed ? focus : C.ink,
      });
      const r = family[i][j] === "1" ? 20 : 8.7;
      faded(c, read, () => bead(c, spot, y, r * (.76 + .24 * read), pick ? focus : ordinary));
    });
  });
  // A measure along the chain, without drawing the contact before the answer.
  const wide = ease(t, p.far, .94) * (1 - away);
  faded(c, wide, () => {
    const span = wide * 197;
    for (const side of [-1, 1]) {
      const x = centre + side * span;
      line(c, `M480 41H${x}l${-10 * side} -6M${x} 41l${-10 * side} 6`, C.inkSoft, 2);
    }
  });
}

// Swing the two halves symmetrically. The elbows swing out as the hands
// come together, leaving plenty of room for all the other beads.
function foldedRow(bend: number, lift: number) {
  const points: Point[] = [];
  for (const s of [-1, 1]) {
    let x = lerp(54, gap, bend);
    let y = lerp(65, level, lift) + 214 * bend;
    for (let i = 0; i < 4; i++) {
      points[s < 0 ? 3 - i : 4 + i] = [centre + s * x, y];
      const angle = (Math.PI / 2 + (i === 1 ? 1 : -1) * .78) * bend;
      const length = lerp(108, 150.4, bend);
      x += length * Math.cos(angle);
      y -= length * Math.sin(angle);
    }
  }
  return points;
}

/** The two incompatible sizes would occupy this same patch of space. */
function collision(c: Pen, radius: number) {
  const a = Math.acos(gap / radius);
  const clash = new Path2D();
  clash.arc(centre - gap, level, radius, -a, a);
  clash.arc(centre + gap, level, radius, Math.PI - a, Math.PI + a);
  clash.closePath();
  fill(c, clash, C.selfish);
  const cuts = new Path2D();
  for (let i = -90; i < 90; i += 5) {
    cuts.moveTo(440, level + i + 20);
    cuts.lineTo(520, level + i - 20);
  }
  hatch(c, clash, cuts, C.paper);
  line(c, clash, C.ink, 2.4);
  for (const s of [-1, 1]) {
    line(c, `M480 ${level + s * 64}v${s * 25}M470 ${level + s * 60}l-11 ${s * 19}M490 ${level + s * 60}l11 ${s * 19}`, C.selfish, 4);
  }
}

function faceToFace(c: Pen, t: number, p: Plan, m: Moments) {
  const lift = ease(t, p.bend, .68), bend = ease(t, p.bend + .19, Math.max(1.04, p.touch - p.bend));
  const crash = ease(t, p.crash, .42), hole = ease(t, p.hole, .54);
  const fit = ease(t, p.fit, .54), swap = ease(t, p.end, .62);
  const points = foldedRow(bend, lift);
  const string = new Path2D();
  points.forEach(([x, y]) => string.lineTo(x, y));
  const alpha = m("alphafold");
  const wider = ease(t, Math.max(p.end + .64, alpha - 1.84), 1.84);
  c.save();
  c.translate(centre, 264);
  c.scale(1 - .394 * wider, 1 - .394 * wider);
  c.translate(-centre, -264 + 56 * wider);
  line(c, string, mix(C.machine, C.paper, .4), 2.7 + 6 * lift);
  if (lift) line(c, string, wash(C.paper, .85 * lift), 2.9);
  const first = m("alphafold", "就知道哪两处", "and you know two");
  const again = m("alphafold", "再找到", "Find another");
  const second = m("alphafold", "剩下的折法", "and there are fewer");
  const left = C.ok, right = mix(C.membrane, C.machine, .6);
  const a = ease(t, alpha, .46), b = ease(t, again, .46);
  if (wider) {
    for (const s of [-1, 1]) {
      const ink = s < 0 ? left : right;
      const active = s < 0 ? a : b;
      const fold = ease(t, s < 0 ? first : second, 1.36);
      const show = ease(t, (s < 0 ? alpha : again) + .07, .74);
      let [x, y] = points[s < 0 ? 0 : 7];
      const tail = new Path2D(), extension: Point[] = [];
      tail.moveTo(x, y);
      // Pull back to see a longer chain. The lengths stay fixed as its arms turn.
      for (const [j, direction] of [-.66, .31, 1.44, 1.858, 2.88].entries()) {
        const angle = lerp((j - 2) * .25, direction, fold);
        x += s * 102 * Math.cos(angle);
        y += 102 * Math.sin(angle);
        tail.lineTo(x, y);
        extension.push([x, y]);
      }
      faded(c, wider, () => {
        line(c, tail, mix(C.machine, C.paper, .4), 8.7);
        line(c, tail, C.paper, 2.9);
        extension.forEach(([x, y], i) => {
          const radius = (i === 4 ? s > 0 : i % 2 === 0) ? 48 : 21;
          bead(c, x, y, radius, ordinary);
          if (i === 4) faded(c, active, () => bead(c, x, y, radius, ink));
        });
        for (const [u, v] of [points[s < 0 ? 2 : 5], [x, y]]) {
          faded(c, 1 - fold, () => ring(c, u, v, 61, 61, show, ink));
        }
      });
    }
  }
  points.forEach(([x, y], j) => {
    const active = j === 1 || j === 6;
    const large = j === 1 ? 1 - hole + swap : j === 6 ? crash - hole + fit - swap : Number(family[0][j]);
    const size = lerp(20, 48, lift) + (active ? 24 * bend : 0);
    const r = size * lerp(small / big, 1, clamp(large));
    bead(c, x, y, r, active ? focus : ordinary);
    if (j === 2 || j === 5) faded(c, j === 2 ? a : b, () => bead(c, x, y, r, j === 2 ? left : right));
  });
  faded(c, ease(t, p.crash + .23, .24) * (1 - ease(t, p.hole, .21)), () => collision(c, big * .97));
  faded(c, ease(t, p.hole + .4, .26) * (1 - fit), () => {
    const gap = new Path2D();
    gap.ellipse(centre, level, 18, 41, 0, 0, 2 * Math.PI);
    fill(c, gap, wash(C.energy, .21));
    c.setLineDash([5, 5]);
    line(c, gap, C.ink, 2.2);
  });
  c.restore();
}

function shapes(c: Pen, t: number, m: Moments, p: Plan) {
  const said = (zh: string, en: string) => m("alphafold", zh, en);
  const more = said("找到的越多", "The more pairs"), clear = said("形状就越清楚", "the clearer");
  const name = said("AlphaFold", "AlphaFold"), clues = said("从亲戚身上", "clues like these");
  const learn = said("十几万个", "more than a hundred thousand");
  const close = said("许多都猜得", "And a great many");
  const today = said("今天", "Today"), number = said("两亿多", "more than two hundred million");
  const year = said("二〇二四年", "In twenty twenty-four");
  const award = said("诺贝尔化学奖", "the Nobel Prize");
  const reveal = ease(t, more + .56, Math.max(1.04, clear - more + .04));
  faded(c, 1 - reveal, () => faceToFace(c, t, p, m));
  if (t >= today) constellation(c, t, today, number, year);
  if (t < today + 1.4) faded(c, reveal, () => model(c, t, { clear, name, clues, learn, close, today }));
  if (t >= year) medal(c, t, year, award);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m), rise = ease(t, m("cousins") - .1, .95);
  if (rise < 1) desk(c, t, m);
  if (rise <= 0) return;
  if (t < p.bend + .68) {
    faded(c, rise, () => {
      c.drawImage(cached("tabletop", () => plate(W, H, tabletop)), 0, 0, W, H);
      alignment(c, t, m, p);
    });
  } else c.drawImage(ground(), 0, 0, W, H);
  if (t >= p.bend) shapes(c, t, m, p);
}
