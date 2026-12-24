// The same scout and surface markers in the devil and in human tissue.
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../cells";
import { edge, oval } from "../cells-art";
import { C, cached, ease, faded, mix, wash } from "../kit";

const slate = mix(C.membrane, C.ink, .48);
const { sin, cos, PI } = Math;

export function scout(c: Pen, t: number, x: number, y: number, size: number) {
  const skin = cached("scout", () => plate(220, 216, p => {
    p.translate(110, 108);
    const body = new Path2D("M-89-14C-86-54-62-49-47-73S-3-91 16-84C41-73 68-83 79-43S102-5 86 20C71 45 85 59 53 72S4 96-21 84C-48 72-70 90-83 54S-101 13-89-14Z");
    fill(p, body, mix(C.water, C.machine, .41));
    p.save(); p.clip(body);
    bloom(p, -36, -39, 103, 60, C.paper, .89, 24);
    bloom(p, 48, 59, 77, 55, C.membrane, .32, 14);
    line(p, body, wash(slate, .12), 21);
    const rand = brushRandom(622);
    for (let i = 0; i < 68; i++) {
      const a = i * 2.4, d = 60 + 25 * rand();
      fill(p, oval(d * cos(a), d * sin(a), 1 + 3 * rand(), 3, a), wash(slate, .34));
    }
    grain(p, body, .7);
    p.restore();
    line(p, body, slate, 3);
  }));
  c.save();
  c.translate(x, y);
  const k = size / 185;
  c.scale(k * (1 + .022 * sin(t * 2)), k * (1 - .025 * sin(t * 2)));
  c.lineCap = c.lineJoin = "round";
  for (const a of [0, 1.18, PI / 2, 2.84, 3.71, 5.31]) {
    c.save();
    c.rotate(a + .07 * sin(t * 2.3 + a * 6));
    const d = "M74 0H99L108-9M99 0L108 9";
    line(c, d, slate, 9); line(c, d, C.water, 4.5);
    c.restore();
  }
  c.drawImage(skin, -110, -108, 220, 216);
  nucleus(c, -6 + 2 * sin(t), 1, 119, { t });
  c.restore();
}

// Local y=0 is the membrane. The upright fork presents the peptide at -43.
export function badge(c: Pen, x: number, y: number, size: number, strange: boolean, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
  c.lineJoin = c.lineCap = "round";
  const stand = "M0 3V-24M-38-34Q-34-20 0-20T38-34";
  line(c, stand, slate, 14); line(c, stand, C.water, 8);
  const shape = strange
    ? "M-34-31L-34-45H-19L-6-72L6-45H19V-57H32V-31Q0-21-34-31Z"
    : "M-34-31V-45Q-19-58-4-45T32-45V-31Q0-21-34-31Z";
  const ink = strange ? mix(C.selfish, C.membrane, .53) : C.energy;
  fill(c, shape, ink);
  line(c, shape, edge(ink), 3);
  line(c, "M-26-37Q0-31 24-37", wash(C.paper, .57), 3);
  c.restore();
}

// Uneven scraps of membrane, with no nuclei or internal organs.
export function crumbs(c: Pen, x: number, y: number, diameter: number, progress: number) {
  const rand = brushRandom(318);
  faded(c, ease(progress, 0, .29) * (1 - ease(progress, .6, .4)), () => {
    c.translate(x, y);
    c.scale(diameter / 100, diameter / 100);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, r = Math.sqrt(i) * (5 + 9 * progress);
      const size = (.4 + .87 * rand()) * (1 - .45 * progress);
      c.save(); c.translate(r * cos(a), .84 * r * sin(a));
      c.rotate(a + rand() * progress * 3);
      c.scale(size, size * (.6 + rand() * .72));
      const shape = "M-9-3Q-7-10-2-6L4-8L8-1Q13 4 3 6L-4 4L-9 6Z";
      fill(c, shape, mix(C.dead, C.ink, rand() * .49));
      line(c, shape, C.inkSoft, 1.2);
      c.restore();
    }
  });
}
