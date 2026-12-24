// A section through the contact. The nose of the virus is on the left.
// Distances use the extended length of cells.spike, whose hinge is at 52%.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { antibody, spike, virus } from "../cells";
import { edge, oval, pale } from "../cells-art";
import { C, cached, ease, faded, lerp, mix, say, wash } from "../kit";
import { membrane } from "../membrane";
import { bead, part, sheet } from "../membrane-art";

const { cos, sin, PI } = Math;
const length = 414, thick = 54, level = 248, cell = 812;
const ink = edge(C.ok);

// Pigment deepens at the surface and thins out into each interior.
function interior(host: boolean) {
  const color = host ? mix(C.membrane, C.ok, .38) : C.machine;
  return cached(host ? "cytoplasm" : "envelope", () => plate(720, 840, c => {
    const rand = brushRandom(host ? 161 : 731);
    for (let i = 0; i < 10; i++)
      bloom(c, 190 + 485 * rand(), 176 + 467 * rand(), 153, 163, i % 3 ? color : C.paper, .24, i + 33);
    bloom(c, 588, 554, 123, 215, edge(color), .24, 83);
    for (let i = 0; i < 455; i++) {
      const x = 90 + rand() * 580, y = rand() * 840, r = .56 + rand() ** 5 * 4;
      dot(c, x, y, r, wash(i % 3 ? color : C.card, .14 + rand() * .3));
      if (r > 3) line(c, oval(x, y, r), wash(edge(color), .36), .93);
    }
    grain(c, new Path2D("M0 0H720V840H0Z"), .35);
  }));
}

// Register the end of one arm, leaving the other arm free to flex.
export function key(c: Pen, x: number, y: number, size: number, t: number, turn: number, late = false) {
  const a = .73 + .052 * sin(t * 1.4 + 1);
  c.save();
  c.translate(x, y);
  c.rotate(turn - a);
  antibody(c, -(.07 + .51 * sin(a)) * size, (.03 + .51 * cos(a)) * size, size,
    { t, tip: late ? "point" : "round" });
  c.restore();
}

// A local tent rises under the spear. Step along the arc so that the lipids
// spread around the fold without pulling apart at its steepest point.
function wall(c: Pen, t: number, x: number, side: number, tent: number, zoom: number) {
  const host = side < 0, radius = host ? 3650 : 870;
  // Keep the beginning fixed: the phase of the ripples depends on it.
  const reach = host ? 1472 : 1320;
  const bend = (v: number) => v * v / (2 * radius) + tent * (1 - Math.exp(-.5 * (v / 104) ** 2));
  const points = [0], body = new Path2D();
  for (let i = 1; i <= reach + 2; i++) {
    const v = points[i - 1], slope = bend(v + .5) - bend(v - .5);
    points.push(v + 1 / Math.hypot(1, slope));
  }
  const along = (s: number) => {
    const d = Math.abs(s), i = Math.floor(d);
    const v = Math.sign(s) * lerp(points[i], points[i + 1], d - i);
    const slope = bend(v + .5) - bend(v - .5), norm = Math.hypot(1, slope);
    return { x: x - side * bend(v), y: level + v, nx: side / norm, ny: slope / norm };
  };
  for (let i = -reach; i <= reach; i += 4) {
    const p = along(i);
    body.lineTo(p.x, p.y);
  }
  body.lineTo(x - side * 2300, level + reach);
  body.lineTo(x - side * 2300, level - reach);
  body.closePath();
  fill(c, body, host ? pale(C.membrane, .82) : pale(C.machine, .56));
  c.save();
  c.clip(body);
  c.translate(x, level);
  c.scale(side, 1);
  const detail = ease(zoom, .7, .3);
  faded(c, 1 - detail, () => c.drawImage(interior(host), -2840, -1680, 2880, 3360));
  faded(c, detail, () => c.drawImage(interior(host), -710, -420, 720, 840));
  c.restore();
  membrane(c, { x0: -reach, x1: reach, thick, t, along });
}

// A round end that can nest in the cleft between the green lobes.
function receptor(c: Pen, x: number, slide: number, lean: number, turn: number) {
  c.save();
  c.translate(x, level - slide);
  c.rotate(lean);
  // The stalk turns away as the walls meet. Keep the knob round.
  const length = 1 - .59 * turn;
  c.save(); c.scale(length, 1);
  sheet(c, "receptor", [-182,-26,23,26], (p, pen) => {
    const foot = new Path2D("M13-17Q26 1 12 17L-19 16Q-34 9-58 14Q-94 23-103 11Q-124 16-145 11L-173 20L-173-16Q-149-10-120-15Q-104-19-92-13Q-74-21-58-11Q-36-9-21-17Z");
    part(p, pen, foot, [-173,-20,20,20], C.machine, 68);
    line(p, "M-34-12Q-27-5-32 12M-40-11Q-34-6-38 11M-102-13Q-93 1-103 11M-111-11Q-102 1-112 8", edge(C.machine), 1.6);
  });
  c.restore();
  c.translate(166 * (1 - length), 0);
  sheet(c, "receptor knob", [-240,-44,-136,44], (p, pen) => {
    const knob = new Path2D("M-146-4Q-154-26-174-26C-197-42-227-25-228-2C-231 20-201 44-179 28Q-154 26-146 9Z");
    part(p, pen, knob, [-228,-32,-146,32], mix(C.machine, C.membrane, .28), 7);
    for (let i = 0; i < 6; i++) line(p, `M${-195 + i * 4} 26q21-6 25-24`, wash(C.ink, .48), 1);
  });
  c.restore();
}

// The shared spike ends at full extension. From there pivot its two
// lengths about their hinge, keeping both ends buried in their membranes.
function fold(c: Pen, start: number, gap: number, pull: number) {
  // The two arms line up in projection as the folded bundle turns side on.
  const a = length * lerp(.52, .475, pull), b = .95 * length - a;
  const u = (a * a - b * b + gap * gap) / (2 * gap), v = Math.sqrt(Math.max(0, a * a - u * u));
  c.save();
  c.translate(start, level + .02 * length);
  const shaft = new Path2D();
  shaft.moveTo(0, 0);
  shaft.lineTo(18 * pull, 9 * pull);
  shaft.quadraticCurveTo(u * .6, v * .79, u, v);
  shaft.quadraticCurveTo(gap - (gap - u) * .6, v * .79, gap - 18 * pull, 9 * pull);
  shaft.lineTo(gap, 0);
  line(c, shaft, ink, .052 * length);
  line(c, shaft, pale(C.ok, .45), .0248 * length);
  fill(c, `M${gap - 4} -16l29 16l-29 16Z`, ink);
  dot(c, u, v - .02 * length, .04 * length, ink);
  dot(c, u, v - .02 * length, .02 * length, C.ok);
  c.restore();
}

export interface Action {
  // The first contact, release of the head, extension, insertion and pull.
  approach: number;
  open: number;
  stab: number;
  pull: number;
  zoom?: number;
  reveal?: number;
}

// A pale line follows just the folded length of cells.spike. Trace the
// identical rotation so that the eye can keep it throughout the swing.
function blade(c: Pen, left: number, open: number) {
  const a = PI * Math.max(0, (open - .25) / .75);
  c.save();
  c.translate(left + .52 * length, level);
  c.rotate(-a);
  const folded = `M-12 ${.02 * length}H${-.43 * length}`;
  line(c, folded, ink, 19);
  line(c, folded, pale(C.ok), 11);
  c.restore();
}

export function contact(c: Pen, t: number, a: Action) {
  const { approach, open, stab, pull, zoom = 1 } = a;
  const start = lerp(103 + 6 * cos(.9 * t), cell - 1.12 * length, approach) + .17 * length * stab;
  const drift = .018 * sin(2 * t) * (1 - approach);
  const left = start + 95 * pull, right = cell - (.95 * length - 64 - 95) * pull;
  wall(c, t, right, -1, 141 * pull, zoom);
  // The receptor stays in the membrane as the spike drops its cap.
  // Slide its foot along the curved surface when the membranes zip up.
  const release = ease(open, .35, .48);
  // A nearly straight hinge sweeps out most rapidly at the start of
  // the pull. Follow its transverse motion to keep the knob clear.
  const turn = .08 * stab + .92 * Math.sqrt(pull * (2 - pull));
  const down = 45 * release + 150 * turn;
  const foot = right + down * down / 7300 + 141 * pull * (1 - Math.exp(-.5 * (down / 104) ** 2));
  receptor(c, foot, -down, -.19 * release + .028 * sin(t) * (1 - approach), turn);
  const close = ease(zoom, .26, .31);
  if (close < 1) {
    const angle = -.026 * sin(28.4 + t * .6);
    virus(c, left - 2 * length, level, length / .24, { t, angle, alpha: 1 - close });
  }
  faded(c, close, () => {
    wall(c, t, left, 1, 60 * pull, zoom);
    for (const s of [-1, 1]) {
      const angle = PI / 2 + s * PI / 8;
      spike(c, left - 2 * length * (1 - sin(angle)) - 60 * pull,
        level - 2 * length * cos(angle), length, { angle, t: t + s, alpha: .68 * (1 - zoom) });
    }
    if (pull > 0) fold(c, left, right - left, pull);
    else {
      // Unfold on the free side of the hinge, opposite the receptor.
      c.translate(0, 2 * level);
      c.scale(1, -1);
      spike(c, left, level, length, { angle: PI / 2 - drift, open });
      faded(c, a.reveal ?? 0, () => blade(c, left, open));
    }
  });
  return { left, right, drift };
}

export function earlyKey(c: Pen, t: number, left: number, drift: number, bind: number) {
  c.save();
  c.translate(left, level);
  c.rotate(drift);
  const away = 1 - bind;
  key(c, length * .594 + 98 * away, 45 * away, 182, t, -PI / 2 + 1.26 * away);
  c.restore();
}

export function lateKey(c: Pen, t: number, move: number, pull: number) {
  // The last few lipids have already met below the antibody's reaching arm.
  const y = lerp(116, 178, move) - 26 * pull + 3 * cos(t);
  key(c, lerp(593, 545, move), y, 134, t, lerp(2.55, 3.05, move), true);
}

// Show the empty seat between loss and replacement. Exchange the
// residues of each pair together, keeping the backbone continuous.
export function exchange(c: Pen, x: number, y: number, r: number, side: number, k: number) {
  const leave = ease(k, 0, .43), enter = ease(k, .52, .48);
  faded(c, 1 - ease(leave, .72, .28), () =>
    bead(c, x + side * r * 3.22 * leave, y - r * .63 * leave, r, C.machine));
  faded(c, ease(enter, 0, .23), () =>
    bead(c, x + side * r * .7 * (1 - enter), y + r * 3.48 * (1 - enter), r, C.energy));
}

export function nameTip(c: Pen, x: number, alpha: number) {
  faded(c, alpha, () => {
    line(c, `M${x + 37} 117l-27 48`, C.inkSoft, 1.8);
    say(c, tr("尖端", "Tip"), x + 43, 95, { size: 26, weight: 650 });
  });
}

export function names(c: Pen, left: number, right: number, alpha: number) {
  faded(c, alpha, () => {
    say(c, tr("病毒", "Virus"), left - 85, 319, { size: 24, weight: 650 });
    say(c, tr("细胞", "Cell"), right + 75, 319, { size: 24, weight: 650 });
  });
}
