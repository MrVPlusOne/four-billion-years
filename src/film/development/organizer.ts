// Same host, same place. Follow the colour first to the belly and then back
// to the crease that supplied the other graft.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { dot, fill, line, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, say, wash } from "../kit";
import { amber, bead, cream, fold, larva } from "./organizer-art";
import { pair } from "./newt-art";
import { surfaceScene } from "./organizer-silence";

export { messenger } from "./organizer-silence";

function timing(m: Moments) {
  const a = (zh: string, en: string) => m("organizer", zh, en);
  return {
    cut: a("再切一块", "Cut out another piece"),
    belly: a("肚子那边拿", "from its belly"),
    move: a("放到同样的地方", "Put it in the same spot"),
    nothing: a("什么也没发生", "nothing happens"),
    grows: a("它老老实实", "It just turns"),
    compare: a("所以，要紧的", "So the cut"),
    where: a("是从哪里切来的", "where the piece came from"),
    first: a("曼戈尔德那一块", "Mangold's piece"),
    groove: a("一道小沟的边上", "the edge of a little groove"),
    fold: a("胚胎正从那里往里卷", "where the embryo was folding inward"),
    teacher: a("她的老师施佩曼", "Her teacher"),
    name: a("叫组织者", "the organizer"),
    years: m("silence", "过了七十年", "It took seventy years"),
    near: m("silence", "才听清楚了一部分", "to work out even part"),
    surface: m("silence", "胚胎的表面", "All over the surface"),
  };
}
type Timing = ReturnType<typeof timing>;

function glass(c: Pen, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-.59);
  const needle = "M-900 -32L-242 -20Q-154 -18 0 0Q-164 5 -240 13L-900 22";
  fill(c, needle, wash(C.water, .73));
  line(c, needle, C.inkSoft, 1.6);
  line(c, "M-895 -15L-224 -12L-25 -1", wash(C.membrane, .37), 4);
  line(c, "M-855 8L-220 4L-23 .4", C.paper, 2.5);
  c.restore();
}

const piece = oval(0, 0, 35, 19, .29);

function graft(c: Pen, grow: number) {
  const margin = oval(0, 0, 35, 19);
  fill(c, margin, cream);
  line(c, margin, amber, 2.1);
  faded(c, 1 - grow, () => {
    const cell = cached("grafted cells", () => cellStamp(cream));
    for (let i = 0; i < 7; i++) {
      c.drawImage(cell, -31 + i % 4 * 15 + (i > 3 ? 8 : 0), i > 3 ? -2 : -15, 17, 17);
    }
  });
  faded(c, grow, () => {
    c.scale(1, 2.64);
    for (let i = -3; i <= 3; i++) dot(c, i * 9, Math.sin(i * 2), 1.65, amber);
  });
}

function operation(c: Pen, t: number, w: Timing, m: Moments) {
  const grow = ease(t, w.grows, 1.14), move = ease(t, w.move, clamp(w.nothing - w.move, 1.3, 1.9));
  const lift = ease(t, w.belly + .15, .78), cut = ease(t, w.cut + .44, Math.max(.75, w.belly - w.cut - .45));
  const follow = ease(t, w.nothing, w.grows - w.nothing + .44);
  const compare = ease(t, w.compare, 1.65);
  const dx = 245, rx = 715 - 245 * (follow - compare), y = 229 + 2.6 * Math.sin(t * 1.21) + 30 * follow;
  const sy = y + 137, sx = dx - 50;
  const x = lerp(sx, rx - 50, move), py = sy + 39 * lift * (1 - move) + 65 * Math.sin(Math.PI * move);
  faded(c, 1 - follow, () => {
    c.save();
    c.translate(dx, y);
    c.scale(.9, .9);
    bead(c, true);
    c.restore();
    c.save();
    c.translate(sx, sy);
    faded(c, lift, () => fill(c, piece, amber));
    const arc = new Path2D();
    arc.ellipse(0, 0, 35, 19, .29, .29 * Math.PI, 2.29 * Math.PI);
    drawn(c, arc, 175, cut, C.paper, 5.6);
    drawn(c, arc, 175, cut, amber, 3.1);
    c.restore();
  });

  // The host moves into the light as the instruments withdraw.
  const size = lerp(1.52, .96, compare), angle = lerp(.26, .79, compare) + .018 * Math.sin(t * .91);
  const whole = 1 + .11 * follow;
  faded(c, 1 - ease(grow, .36, .64), () => {
    c.translate(rx, y);
    c.rotate(angle * grow);
    c.scale(whole + .48 * grow, whole - .65 * grow);
    c.save();
    c.scale(.9, .9);
    bead(c, false);
    c.restore();
    // The opening is visible just while the piece is passing between the beads.
    faded(c, ease(t, w.move, .42) * (1 - grow), () => {
      c.translate(-50, 137);
      fill(c, piece, C.ink);
      line(c, piece, cream, 1.9);
    });
  });

  faded(c, during(t, w.cut, w.nothing + .42), () => {
    const phase = Math.PI * (.29 + 2 * cut), u = Math.cos(phase) * 35, v = Math.sin(phase) * 19;
    const back = 160 * (1 - ease(t, w.cut, .45) + ease(t, w.nothing - .32, .65));
    glass(c, x + .96 * u - .29 * v - back, py + .29 * u + .96 * v + .68 * back);
  });
  faded(c, during(t, w.belly, w.nothing + .24), () => {
    const tip = py + 7 + 96 * (1 - ease(t, w.belly, .4) + ease(t, w.nothing - .3, .5));
    line(c, `M${x+34} ${tip}q-4 18 -33 18q-8 72 155 184`, C.ink, 1.45);
  });
  faded(c, during(t, w.belly, w.nothing + .12), () => {
    line(c, `M125 378L${sx - 36} ${sy + 2}`, C.ink, 1.6);
    say(c, tr("肚子", "Belly"), 116, 378, { align: "right", weight: 600, size: 24 });
  });

  faded(c, ease(grow, .17, .81), () => {
    c.translate(rx, y);
    c.rotate(angle);
    c.scale(size, size);
    larva(c);
  });
  // Just one patch through the whole time lapse. Its final coordinates are on
  // the yolky ventral curve of the traced larva.
  const a = angle * grow;
  const u = lerp((x - rx) * whole, -46 * size, grow);
  const v = lerp((py - y) * whole, 36 * size, grow);
  const gx = rx + u * Math.cos(a) - v * Math.sin(a), gy = y + u * Math.sin(a) + v * Math.cos(a);
  faded(c, ease(t, w.belly, .45), () => {
    c.translate(gx, gy);
    c.rotate(a + .29 * (1 - grow));
    c.scale(lerp(whole, size, grow), lerp(whole, size * .38, grow));
    graft(c, grow);
  });
  faded(c, during(t, w.grows + .49, w.compare + .92), () => {
    line(c, `M${gx - 3} ${gy + 11 * size}l-93 79h-37`, C.ink, 1.7);
    say(c, tr("肚皮", "Belly"), gx - 142, gy + 11 * size + 79, { size: 26, weight: 600, align: "right" });
  });
  faded(c, ease(t, w.compare + .5, .95), () => {
    c.translate(257, 254 + 3 * Math.sin(t * .84));
    c.rotate(.77 + .018 * Math.sin(t * .91));
    c.scale(.57, .57);
    c.translate(-400, 0);
    pair(c, t, m);
  });
}

function origin(c: Pen, t: number, w: Timing) {
  const section = ease(t, w.fold, .85), within = ease(t, w.fold, 2.1);
  const approach = ease(t, w.near, w.surface - w.near + .6);
  const show = ease(t, w.first, w.fold - w.first);
  const scale = 1.07 + .26 * show + .57 * within + 2.6 * approach;
  const x = lerp(473, 253, (show + within)/2) - 517 * approach;
  const y = 263 + 42 * show + 93 * within + 42 * approach + Math.sin(t * 1.1) * 2;
  const light = ease(t, w.groove, .64);
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  faded(c, 1 - section, () => bead(c, true, light));
  faded(c, section, () => {
    fold(c, (t - w.fold) * .84, light);
    const turn = "M112 -190C177 -150 214 -58 158 -53Q119 -52 99 -85";
    const k = ease(t, w.fold + .4, 1.54);
    faded(c, 1 - ease(t, w.teacher + .34, .68), () => {
      drawn(c, turn, 236, k, C.paper, 5);
      drawn(c, turn, 236, k, amber, 2.4);
      faded(c, ease(k, .85, .15), () => line(c, "M100 -70L98 -86L114 -80", amber, 2.4));
    });
  });
  c.restore();
  faded(c, during(t, w.name, w.years + .3, .56), () => {
    line(c, `M${x + 183 * scale} ${y - 88 * scale}L674 188H713`, C.ink, 1.8);
    say(c, tr("组织者", "Organizer"), 726, 188, { size: 34, weight: 650, align: "left" });
  });
  say(c, tr("70 年", "70 years"), 785, 187, { size: 41, weight: 600, alpha: during(t, w.years, w.surface, .45) });
}

export function paint(c: Pen, t: number, m: Moments) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const w = timing(m), back = ease(t, lerp(w.where, w.first, .59), .84);
  const close = ease(t, w.surface - .37, 1);
  faded(c, 1 - back, () => operation(c, t, w, m));
  faded(c, back * (1 - close), () => origin(c, t, w));
  faded(c, close, () => surfaceScene(c, t, m));
}
