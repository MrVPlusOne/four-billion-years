// Section through the membrane. As in mrna.ts, the bubble is swallowed
// into a pouch. Follow one of the messages that escapes from it.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { mitochondrion, nucleus } from "../cells";
import { blue, oval, pale, surface } from "../cells-art";
import { C, H, W, cached, ease, faded, lerp, mix, wash } from "../kit";
import { membrane, type Membrane } from "../membrane";


const { PI, cos, sin } = Math;

function shell(c: Pen, t: number, r: number, thick: number, open: number, packed = 1) {
  const end = r * 2 * PI;
  const gaps: [number, number][] = [];
  // Close behind the left end of the curling slip. Break on the right.
  if (packed < 1) {
    const side = .5 * end * (1 - packed ** 2);
    gaps.push([0, side], [end - side, end]);
  }
  const gap = end * .22 * open;
  if (gap > 0) gaps.push([.555 * end - gap, .555 * end + gap]);
  membrane(c, {
    x0: 0, x1: end, t, thick, gaps,
    along(s) {
      const a = s / r - PI, nx = cos(a), ny = sin(a);
      return { x: r * nx, y: r * ny, nx, ny };
    },
  });
}

export function bubble(c: Pen, t: number, x: number, y: number, r: number, open: number, packed = 1) {
  c.save();
  c.translate(x, y);
  c.save();
  c.globalAlpha *= (1 - .88 * open) * ease(packed, .36, .64);
  c.drawImage(cached("oil", () => plate(380, 380, q => {
    q.translate(190, 190);
    const interior = oval(0, 0, 184);
    surface(q, interior, 184, 184, pale(C.oil, .64), false);
    q.clip(interior);
    bloom(q, -77, -72, 132, 91, C.card, .85, 731);
    bloom(q, 77, 99, 136, 95, C.oil, .52, 28);
    for (let i = 0; i < 64; i++) {
      const a = i * 2.4, d = 107 + (i * 41 % 60), size = 2 + (i * 17 % 9);
      const bead = oval(cos(a) * d, sin(a) * d, size);
      fill(q, bead, wash(C.oil, .26));
      line(q, bead, wash(C.inkSoft, .5), .86);
    }
    grain(q, interior, .53);
  })), -r, -r, r * 2, r * 2);
  c.restore();
  faded(c, open, () => {
    for (let i = 0; i < 14; i++) {
      const a = (i - 6) * .23, radial = r + open * (26 + 31 * sin(i * 11));
      const u = cos(a) * radial, v = sin(a) * radial;
      const bead = oval(u, v, 2.2 + 3.7 * cos(i * 23) ** 2);
      fill(c, bead, C.oil);
      line(c, bead, mix(C.oil, C.ink, .6), 1.2);
    }
  });
  shell(c, t, r, .21 * r, open, packed);
  c.restore();
}

// Each side of the cup follows a large circle around the cargo and a
// smaller one in the opposite direction where it rejoins the surface.
// The two lips touch when (r + lip) * sin(angle) = lip.
interface Entry { by: number; take: number; approach: number }

export function cell(c: Pen, t: number, { by, take, approach }: Entry) {
  const r = 134, lip = 17, pinch = take >= 1;
  const angle = pinch ? 0 : (PI - Math.asin(lip / (r + lip))) * take;
  const side = (r + lip) * sin(angle), arc = angle * (r + lip);
  const center = by + 106 * (1 - approach);
  const top = pinch ? 142 : center + (r + lip) * cos(angle) - lip;
  const along: NonNullable<Membrane["along"]> = s => {
    const sign = Math.sign(s), d = Math.abs(s) - arc;
    if (Math.abs(s) < r * angle) {
      const a = s / r;
      return { x: 480 + r * sin(a), y: center + r * cos(a), nx: -sin(a), ny: -cos(a) };
    }
    if (d < 0) {
      const a = -d / lip;
      return { x: 480 + sign * (side - lip * sin(a)), y: top + lip * (1 - cos(a)),
        nx: -sign * sin(a), ny: -cos(a) };
    }
    const slope = sign * .00054 * d;
    return { x: 480 + sign * (d + side), y: top + .00027 * d * d,
      nx: slope / Math.hypot(1, slope), ny: -1 / Math.hypot(1, slope) };
  };
  const thick = 24, pitch = thick * .185;
  const end = (Math.ceil(W / 2 / pitch) + .5) * pitch + arc - side;
  const cut = new Path2D();
  cut.moveTo(-10, H + 1);
  for (let i = 0; i <= 300; i++) {
    const pt = along(lerp(-end, end, i / 300));
    cut.lineTo(pt.x, pt.y);
  }
  cut.lineTo(W + 10, H + 1);
  c.save();
  c.clip(cut);
  c.drawImage(cached("cytoplasm", () => plate(W, H, q => {
    q.translate(480, 270);
    surface(q, oval(0, 0, 610, 510), 560, 400, pale(C.membrane, .75));
    bloom(q, 28, 50, 344, 165, C.water, .55, 113);
  })), 0, 0, W, H);
  nucleus(c, 41, 510, 302, { t, alpha: .71 });
  mitochondrion(c, 881, 312 + sin(t) * 4, 129, { t, angle: .9, alpha: .65 });
  mitochondrion(c, 829, 507 + cos(t) * 4, 143, { t, angle: -.48, alpha: .61 });
  mitochondrion(c, 111, 296 + cos(t) * 3, 103, { t, angle: -.4, alpha: .58 });
  c.restore();
  // Measure from the two fixed ends so the distant lipids stay put.
  // Each row stops half a lipid short. Meet in the middle.
  for (const sign of [-1, 1]) {
    membrane(c, { x0: 0, x1: end + pitch * .5, thick, t, along: s => along(sign * (end - s)) });
  }
}

// The same glass lamp shows the two alarm levels in the comparison.
const alarm = mix(C.selfish, C.ink, .24);
export function lamp(c: Pen, t: number, x: number, y: number, sound: number) {
  const ink = mix(C.machine, C.selfish, sound);
  c.save(); c.translate(x, y);
  faded(c, sound, () => {
    c.drawImage(cached("alarm", () => plate(148, 148, q => {
      bloom(q, 74, 74, 56, 53, C.selfish, .37, 317);
      bloom(q, 76, 74, 41, 42, C.selfish, .51, 714);
    })), -74, -74, 148, 148);
    for (const direction of [0, PI]) for (const r of [38, 52]) {
      const wave = new Path2D();
      wave.arc(0, 0, r + 4 * sin(t * 5), direction - .69, direction + .69);
      line(c, wave, C.paper, 7);
      line(c, wave, C.selfish, 4);
    }
  });
  dot(c, 0, 0, 25, C.paper);
  dot(c, 0, 0, 21, mix(C.water, ink, .23 + .77 * sound));
  line(c, oval(0, 0, 25), mix(blue, alarm, sound), 2.8);
  dot(c, -6, -7, 6, wash(C.card, .84));
  c.restore();
}

// The same crimped lip and paper band as the insulin vial, without a brand.
export function vial(c: Pen, x: number, y: number, scale: number) {
  const glass = cached("medicine", () => plate(130, 190, q => {
    q.translate(65, 88);
    const bottle = new Path2D("M-25-58V-41C-25-29-48-36-48-9V77Q-48 88-38 89Q0 94 38 89Q48 88 48 77V-9C48-36 25-29 25-41V-58Z");
    surface(q, bottle, 54, 90, C.water, false);
    q.save(); q.clip(bottle);
    fill(q, "M-50-3H50V94H-50Z", pale(C.membrane, .42));
    bloom(q, 19, 44, 47, 54, C.membrane, .52, 162);
    line(q, "M-39 76V-12Q-39-23-29-24", wash(C.paper, .91), 5);
    line(q, "M-29 76V-11M34 80V-7", C.paper, 1.4);
    fill(q, oval(0, -3, 48, 4), C.water);
    line(q, oval(0, -3, 48, 4), blue, 1);
    fill(q, "M-49 10Q0 17 49 10V66Q0 73-49 66Z", C.paper);
    line(q, "M-49 14Q0 21 49 14M-49 62Q0 69 49 62", C.membrane, 3);
    line(q, "M-14 40H14M0 26V54", blue, 10);
    grain(q, bottle, .45);
    q.restore();
    line(q, bottle, blue, 1.9);
    const cap = "M-32-76Q0-80 32-76V-49Q0-45-32-49Z";
    fill(q, cap, C.machine);
    for (let i = -28; i < 32; i += 4) line(q, `M${i}-74v23`, C.water, 1);
    line(q, cap, C.ink, 1.4);
    fill(q, "M-34-80Q0-83 34-80V-68Q0-65-34-68Z", blue);
  }));
  c.drawImage(glass, x - 65 * scale, y - 95 * scale, 130 * scale, 190 * scale);
}
