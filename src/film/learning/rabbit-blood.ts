// The ring in the lecture's Landsteiner plate. The top is where the carrier
// attaches. Only the position of the small red acid group ever changes.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { antibody, redBloodCell } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import type { Moments } from "../film";

const red = mix(C.selfish, C.proton, .14), darkRed = mix(C.selfish, C.ink, .49);
const slate = mix(C.machine, C.ink, .63);
const iron = mix(C.machine, C.paper, .57);
const sites = Array.from({ length: 6 }, (_, i) => [100 * Math.sin(i * Math.PI / 3), -100 * Math.cos(i * Math.PI / 3)]);

function ring(c: Pen) {
  c.translate(110, 170);
  const shape = new Path2D("M0 -100L86.6 -50V50L0 100L-86.6 50V-50Z");
  fill(c, shape, mix(C.energy, C.paper, .56));
  c.save();
  c.clip(shape);
  bloom(c, 49, 66, 118, 89, C.energy, .62, 92);
  bloom(c, -44, -54, 77, 68, C.paper, .76, 6);
  grain(c, shape, .33);
  c.restore();
  line(c, shape, slate, 12);
  line(c, shape, C.machine, 4.8);
  line(c, oval(0, 0, 52), slate, 5);
  line(c, "M0 -101V-138", slate, 11);
  const anchor = new Path2D();
  anchor.roundRect(-24, -159, 48, 31, 9);
  fill(c, anchor, iron);
  line(c, anchor, slate, 5.6);
  for (const [x, y] of sites) {
    dot(c, x, y, 13, slate);
    dot(c, x, y, 7.5, iron);
  }
}

function acid(move: number) {
  const lift = Math.sin(move * Math.PI);
  return { a: move * Math.PI / 3, lift, distance: 157 + 41 * lift };
}

/** Radius of the six-carbon ring. One step takes the red group to the next site. */
export function hapten(c: Pen, x: number, y: number, radius: number, move = 0) {
  c.save();
  c.translate(x, y);
  c.scale(radius / 100, radius / 100);
  const { a, lift, distance } = acid(move);
  c.rotate(-a);
  line(c, `M0 ${100 + 70 * lift}V${distance}`, darkRed, 11);
  c.rotate(a);
  c.drawImage(cached("small-ring", () => plate(220, 290, ring)), -110, -170, 220, 290);
  c.translate(distance * Math.sin(a), distance * Math.cos(a));
  dot(c, 0, 0, 29, red);
  line(c, oval(0, 0, 29), darkRed, 6);
  line(c, "M-17 6L6 -17M-9 14L15 -10M3 15L16 2", wash(C.paper, .66), 3.7);
  c.restore();
}

function drop(c: Pen) {
  const d = new Path2D("M5 0C30 82 205 197 205 292C205 411 116 476 -4 476C-116 476 -205 401 -205 296C-208 190 -43 99 5 0Z");
  c.translate(214, 4);
  fill(c, d, mix(C.selfish, C.paper, .81));
  c.save();
  c.clip(d);
  line(c, d, wash(red, .19), 85);
  line(c, d, wash(red, .42), 29);
  bloom(c, 8, 428, 238, 84, red, .53, 31);
  bloom(c, 136, 316, 55, 114, C.selfish, .48, 63);
  bloom(c, -21, 258, 142, 110, C.paper, .76, 45);
  bloom(c, 15, 132, 66, 71, C.selfish, .28, 78);
  grain(c, d, .16);
  c.restore();
  line(c, d, darkRed, 2.3);
  line(c, "M-88 137Q-206 254 -173 326M-160 349Q-150 380 -119 399", wash(C.paper, .79), 5.5);
  line(c, "M50 88Q150 195 165 219M191 316Q183 367 160 389M188 303L186 318M157 397Q128 431 84 445", wash(darkRed, .7), 1.6);
}

function blood(c: Pen, t: number, inwards: number) {
  c.drawImage(ground("paper"), 0, 0, 960, 540);
  c.save();
  c.translate(480, 284);
  c.scale(1 + 2.57 * inwards, 1 + 2.57 * inwards);
  c.drawImage(cached("blood-drop", () => plate(428, 486, drop)), -214, -259, 428, 486);
  for (const [i, [x, y, d, a]] of [
    [-144, -5, 52, -.8], [-119, 106, 60, .41], [130, 87, 64, -.78], [148, 9, 49, .42],
    [2, 171, 50, -.23], [-47, -115, 44, -.81], [62, -102, 38, .7],
  ].entries()) {
    redBloodCell(c, x + 5 * Math.sin(i + t * .83), y + 6 * Math.sin(i + t * .68), d, {
      t, angle: a + .12 * Math.sin(i + t), alpha: .68 - .47 * inwards,
    });
  }
  c.restore();
}

// The course's Y, held at one hinge angle for the comparison. In its own
// hundredths the arm starts at (7,-3) and its variable domain ends 51 higher.
const spread = (s: number) => s * (.73 + .052 * Math.sin(s));
const ringHeight = 37.5;
function socket(c: Pen) {
  c.translate(22, 36);
  const d = new Path2D("M-12.5 7C-17 2 -19 -16 -14 -30L-5.2 -24.7V-14C-5 -6.7 5 -6.7 5.2 -14V-24.7L14 -30C19 -15 17 2 12.5 7Q7 10 0 7Q-6 10 -12.5 7Z");
  fill(c, d, mix(C.membrane, C.paper, .29));
  c.save();
  c.clip(d);
  bloom(c, 10, 2, 15, 30, C.membrane, .89, 4);
  bloom(c, -14, -19, 9, 26, C.water, .53, 47);
  grain(c, d, .39);
  c.restore();
  line(c, d, slate, .84);
  line(c, "M0 7V-3M6 4L12 1M7 1L13 -2M8 -2L13 -5M-13 -17L-13 -12", wash(slate, .78), .5);
}

/** The red group sits in the small central socket while the flats touch both shoulders. */
export function grip(c: Pen, r: number, gap: number, slide: number) {
  c.save();
  c.translate(slide, gap);
  c.scale(r / 15, r / 15);
  c.translate(0, ringHeight + 51);
  c.rotate(-spread(1));
  c.translate(-7, 3);
  specificAntibody(c, 0, 0, 100);
  c.restore();
}

/** Keep the same binding face when we come back to the question of inheritance. */
export function specificAntibody(c: Pen, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  antibody(c, 0, 0, 100);
  for (const s of [-1, 1]) {
    c.save();
    c.translate(7 * s, -3);
    c.rotate(spread(s));
    c.translate(0, -51);
    c.drawImage(cached("acid-pocket", () => plate(352, 392, p => {
      p.scale(8, 8);
      socket(p);
    })), -22, -36, 44, 49);
    c.restore();
  }
  c.restore();
}

function comparison(c: Pen, t: number, m: Moments, zoom: number, yes: number) {
  const same = m("lock", "还是那几个零件", "Take the same parts");
  const one = m("lock", "把其中一个小的", "move one small piece");
  const move = m("lock", "换个位置", "to a different spot");
  const miss = m("lock", "抗体就几乎不理它了", "and the antibody all but ignores it");
  const close = ease(t, same, Math.min(1.55, move - same - .19));
  const angle = lerp(.07 * Math.sin(t), .47, zoom) * (1 - close);
  const r = lerp(69, 42, zoom) + 50 * close;
  const x = lerp(480 + 5 * Math.sin(t), 562, zoom) - 325 * close;
  const y = lerp(284 + 4 * Math.sin(t * 1.4), 105, zoom) + 77 * close;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  faded(c, ease(t, yes, .46), () => grip(c, r, 380 * (1 - zoom), -64 * (1 - zoom)));
  hapten(c, 0, 0, r);
  c.restore();

  faded(c, during(t, yes + .64, same + .5, .32), () => {
    line(c, "M555 236L631 266", slate, 1.9);
    say(c, tr("抗体", "Antibody"), 641, 266, { size: 32, weight: 650, align: "left" });
  });
  faded(c, ease(t, same + .42, .85), () => {
    const moved = ease(t, move, .86), pass = ease(t, miss + .46, .83);
    const reach = ease(t, move + .34, .68);
    c.save();
    c.translate(713 + pass * 14, 182 - 2 * pass);
    faded(c, reach, () => grip(c, 92, 142 * (1 - reach) + 92 * Math.sin(Math.PI * .5 * pass) + 3, -164 * pass * pass));
    hapten(c, 0, 0, 92, moved);
    const { a, distance } = acid(moved);
    faded(c, during(t, one, miss + .64), () => {
      const mark = oval(.92 * distance * Math.sin(a), .92 * distance * Math.cos(a), 40);
      line(c, mark, C.paper, 5);
      line(c, mark, darkRed, 2.15);
    });
    c.restore();
  });
}

export function sample(c: Pen, t: number, m: Moments) {
  const grab = m("newkey", "用来抓住外敌", "grab hold of invaders");
  const asked = m("newkey", "兔子的血里", "Will there be antibodies");
  const yes = m("lock"), zoom = ease(t, yes, .86);
  const test = ease(t, asked - .45, .72);
  blood(c, t, 1 - test * (1 - ease(t, yes, 1.53)));
  // Bring the molecule within sight of the pocket. Only the reply
  // seats it, after the viewer has had time to decide.
  faded(c, 1 - ease(t, asked - .47, .53), () => {
    const near = ease(t, grab, .87);
    c.translate(573 + 5 * Math.sin(t), 115 + 4 * Math.cos(t));
    c.rotate(.53);
    grip(c, 33, 48, 0);
    faded(c, near, () => hapten(c, 37 * (1 - near), -38 * (1 - near), 33));
  });
  faded(c, clamp(2 * test - 1), () => comparison(c, t, m, zoom, yes));
}
