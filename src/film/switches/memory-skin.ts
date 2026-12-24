// Return to the same two daughters after watching what happens inside their nuclei.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { fission, lobes, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, during, ease, faded, lerp, mix, say, through, wash } from "../kit";
import { dnaThread, polymerase } from "../molecules";

const sides = [-1, 1];
const blue = mix(C.ink, C.membrane, .56);
const mark = mix(C.selfish, C.proton, .32);

export function caption(c: Pen, text: string, y: number, alpha: number) {
  faded(c, alpha, () => {
    c.drawImage(cached("clean", () => plate(394, 114, p => {
      bloom(p, 197, 57, 171, 44, C.paper, 1, 97);
      bloom(p, 194, 58, 146, 40, C.paper, 1, 19);
    })), 283, y - 57, 394, 114);
    say(c, text, 480, y, { size: 30, weight: 650, halo: false });
  });
}

function neighbours(c: Pen, t: number) {
  for (const s of sides) for (let j = 0; j < 3; j++) {
    const a = s * (j + 2);
    animalCell(c, 480 + 390 * (j - 1) + s * 41, 250 + s * 211 + 23 * Math.sin(a), 415,
      { t: t + a, shape: "skin", alpha: .31, angle: .11 * Math.sin(2 * a) });
  }
}

// As the middle cell rounds up, follow the right daughter into the next generation.
function generation(c: Pen, t: number, phase: number) {
  const round = ease(phase, 0, .28), flat = ease(phase, .76, .24);
  const d = clamp((phase - .14) / .68);
  animalCell(c, 0, 0, 562, { t, shape: "skin", alpha: 1 - round });
  faded(c, round * (1 - flat), () => {
    c.scale(1, .54);
    animalCell(c, 0, 0, 562, { t, divide: d });
  });
  for (const s of sides) animalCell(c, s * 222, 0, 390, { t, shape: "skin", alpha: flat });
}

export function skin(c: Pen, t: number, first: number, next = 0) {
  neighbours(c, t);
  c.save();
  c.translate(480, 250);
  if (!next) generation(c, t, first);
  else {
    const follow = ease(next, 0, .42);
    animalCell(c, -222 - 436 * follow, 0, 390 + 164 * follow, { t, shape: "skin", alpha: 1 - ease(next, .21, .24) });
    c.translate(222 * (1 - follow), 0);
    c.scale(lerp(390 / 562, 1, follow), lerp(390 / 562, 1, follow));
    generation(c, t, clamp((next - .42) / .58));
  }
  c.restore();
}

function core() {
  return cached("spool", () => plate(132, 160, p => {
    p.translate(66, 80);
    const wall = new Path2D("M-55 -45C-55 -18 55 -18 55 -45V46C55 75 -55 75 -55 46Z");
    fill(p, wall, mix(C.machine, C.paper, .41));
    p.save();
    p.clip(wall);
    bloom(p, 32, 21, 49, 65, C.machine, .9, 28);
    bloom(p, -31, -27, 25, 70, C.paper, .64, 5);
    bloom(p, 54, 67, 35, 84, C.ink, .42, 3);
    for (let i = 0; i < 10; i++) line(p, `M${53 - i * 3} -49v125`, wash(C.inkSoft, .47), .92);
    grain(p, wall, .76);
    p.restore();
    line(p, wall, C.ink, 2.6);
    const top = oval(0, -45, 55, 20);
    fill(p, top, mix(C.machine, C.paper, .68));
    grain(p, top, .4);
    line(p, top, C.ink, 2.4);
    for (const s of sides) {
      line(p, `M${s * 45} -37Q${s * 34} -52 ${s * 8} -46L0 -31`, C.machine, 2);
      line(p, `M${s * 26} -45Q${s * 20} -55 ${s * 28} -61`, C.machine, 1.5);
    }
  }));
}

// The return turn runs behind the core. The two visible turns run across its face.
function fibre(c: Pen, t: number, wrap: number, close: number, marked: (i: number) => number, detail: number, highlight: number) {
  const step = lerp(181, 124, close), radius = 55;
  const reach = lerp(645, 389, ease(detail, 0, .57));
  const y = (i: number) => lerp(23 * Math.sin(2.3 * i - .6 + .21 * t), (i % 2 ? 1 : -1) * 8, close);
  const path = new Path2D();
  const x = (i: number) => (i - 1.5) * step;
  path.moveTo(-reach, -54);
  path.bezierCurveTo(-reach + 55, -12, x(0) - 90, y(0) - 85, x(0) - radius, y(0) - 36 * wrap);
  const front = new Path2D();
  for (let i = 0; i < 4; i++) {
    const left = x(i) - radius, right = x(i) + radius, h = y(i);
    path.moveTo(right, h - 12 * wrap);
    path.bezierCurveTo(right, h - 43 * wrap, left, h - 24 * wrap, left, h + 11 * wrap);
    path.moveTo(right, h + 35 * wrap);
    if (i < 3) {
      const mid = x(i) + step / 2;
      path.bezierCurveTo(mid, h + 34 * wrap, mid, y(i + 1) - 38 * wrap, x(i + 1) - radius, y(i + 1) - 36 * wrap);
    } else path.bezierCurveTo(right + 49, h + 67, reach - 42, -36, reach, 22);
    for (const z of [-36, 11]) {
      front.moveTo(left, h + z * wrap);
      front.bezierCurveTo(left, h + (z + 33) * wrap, right, h + (z + 57) * wrap, right, h + (z + 24) * wrap);
    }
  }
  dnaThread(c, path, 14, { t, ink: blue });
  for (let i = 0; i < 4; i++) {
    c.drawImage(core(), x(i) - 66, y(i) - 80, 132, 160);
    faded(c, marked(i), () => {
      const dx = i % 2 ? -31 : 31, cx = x(i) + dx, cy = y(i) - 93;
      line(c, `M${x(i)} ${cy + 47}q0 -23 ${dx} -47`, C.inkSoft, 4);
      dot(c, cx, cy, 14 + detail * 8, C.paper);
      dot(c, cx, cy, 12 + detail * 7, C.ink);
      dot(c, cx, cy, 10 + detail * 5, mark);
      if (highlight) line(c, oval(cx, cy, 31), wash(C.ink, highlight), 3);
      dot(c, cx - 3, cy - 3, 3, C.paper);
    });
  }
  dnaThread(c, front, 14, { t, ink: blue });
}

export function packing(c: Pen, t: number, m: Moments) {
  const p = (zh: string, en: string) => m("packing", zh, en);
  const other = p("它们还有另一招", "And they have another one"), pages = p("用不着的那几页", "The pages");
  const roll = p("紧紧卷起来", "get rolled up tight"), machine = p("抄写的机器", "the copying machine");
  const split = p("细胞分裂以后", "After the cell divides"), marks = p("照着旧包装上的记号", "marks on the old packaging");
  const again = p("还能再卷成原来的样子", "help roll them up"), cells = p("皮肤的后代", "And so when a skin cell");
  const d = clamp((t - split + .16) / 1.54), leave = ease(t, cells - .25, 1.5);
  const enter = ease(t, other, pages - other);
  faded(c, 1 - enter, () => skin(c, t, 0));
  faded(c, (1 - leave) * enter, () => {
    const dividing = ease(t, split - .1, 1.05);
    const zoom = lerp(2.75, 1, dividing);
    const size = 601 * zoom;
    animalCell(c, 480, 263, size, { t, divide: d, cut: 0, alpha: lerp(.29, 1, dividing) });
    // Follow the moving edge right through the pinch.
    const { neck, gap } = fission(d);
    const edge = lobes(50 + 24 * d, 45 - 11 * d, neck, gap, (1 - d) * (3.2 + 1.1 * Math.sin(t)), true);
    const boundary = new Path2D();
    boundary.addPath(edge, new DOMMatrix().translate(480, 263).scale(size / 100 * (1 + .007 * Math.sin(t)), size / 100 * (1 - .009 * Math.sin(t))));
    c.save();
    c.clip(boundary);
    const wound = ease(t, roll, .85), close = ease(t, roll + .25, .94);
    const restore = ease(t, again, 1.1);
    for (const s of sides) {
      c.save();
      const spread = ease(d, .11, .69);
      c.translate(480 + s * 237 * spread, 331 - 53 * spread);
      const k = lerp(1, .48, ease(d, .04, .51));
      c.scale(k, k);
      faded(c, s < 0 ? 1 : ease(d, .51, .23), () => {
        fibre(c, t, wound, close - d + restore, i => {
          // Each daughter inherits some marked old cores. Its neighbours then acquire the marks.
          const old = i % 2 === (s > 0 ? 1 : 0);
          return old ? 1 : 1 - d + ease(t, lerp(marks, again, .5) + .11 * i, .56);
        }, d, during(t, marks, lerp(marks, again, .6), .36));
      });
      c.restore();
    }
    c.restore();
    say(c, "DNA", 136, 236, { size: 26, weight: 650, alpha: during(t, pages, split) });
    const touch = p("挤不进去", "can't squeeze in");
    const attempt = through(t, [machine - .12, 0], [touch, 1], [touch + .56, .3], [split, .44]);
    faded(c, during(t, machine - .2, split + .28), () => {
      const y = lerp(107, 181, attempt) + 2 * Math.sin(3 * t);
      polymerase(c, 480, y, 153, { seq: "", bound: 0, t });
      faded(c, during(t, touch - .17, touch + .42, .16), () => {
        line(c, "M448 257l-11 -13M463 253l-2 -15M505 249l3 -14M517 250l13 -11", C.ink, 3.5);
      });
      say(c, tr("抄写的机器", "Copying machine"), 593, y, { size: 24, align: "left", weight: 620 });
    });
    say(c, tr("旧包装上的记号", "Marks on the old spools"), 480, 50,
      { size: 26, weight: 650, alpha: during(t, marks, cells) });
  });
  faded(c, leave, () => skin(c, t, 1));
  caption(c, tr("皮肤细胞", "Skin cells"), 425, leave);
}
