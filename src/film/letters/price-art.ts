// Two ways of counting the cost of waiting.
import { bloom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, mix, say, wash } from "../kit";
import { burst } from "../battery/light-art";

const dark = mix(C.machine, C.ink, .66);
const blue = mix(C.membrane, C.ink, .32);
const bulb = new Path2D("M-61 -102C-64 -68 -50 -41 -19 -17Q-5 -6 -4 0H4Q5 -6 19 -17C50 -41 64 -68 61 -102Z");

function glass() {
  return plate(206, 278, p => {
    p.translate(103, 139);
    for (const side of [-1, 1]) {
      p.save();
      p.scale(side, 1);
      const upright = new Path2D("M72-110H83V-78Q89-69 82-58L81 59Q89 70 83 78V107H72V78Q65 68 73 59L74-58Q66-69 72-78Z");
      fill(p, upright, mix(C.machine, C.paper, .25));
      line(p, upright, dark, 2);
      line(p, "M76-100V-81M75-72Q72-68 76-64M77-51V56M75 64Q72 68 75 73", C.paper, 1.4);
      p.restore();
      p.save();
      p.scale(1, side);
      fill(p, bulb, mix(C.water, C.card, .45));
      p.save();
      p.clip(bulb);
      bloom(p, 44, -74, 23, 68, C.membrane, .26, 91);
      bloom(p, -40, -75, 24, 44, C.paper, .9, 7);
      grain(p, bulb, .3);
      p.restore();
      line(p, "M-61-102C-64-68-50-41-19-17Q-5-6-4 0M4 0Q5-6 19-17C50-41 64-68 61-102", blue, 2.2);
      const base = new Path2D("M-90-119Q-96-117-95-111Q-95-106-87-105L-62-104L-59-99H59L62-104L87-105Q95-106 95-111Q96-117 90-119Q0-130-90-119Z");
      fill(p, base, mix(C.machine, C.paper, .28));
      line(p, base, dark, 2);
      line(p, "M-90-117Q0-107 90-117", C.paper, 1.5);
      line(p, "M-87-111Q0-103 87-111", dark, 1.2);
      const cuts = new Path2D();
      for (let x = -86; x < 90; x += 4) {
        cuts.moveTo(x, -112 - x * x / 1200);
        cuts.lineTo(x - 2, -100);
      }
      hatch(p, base, cuts, dark);
      grain(p, base, .67);
      p.restore();
    }
  });
}

/** A longer wait lets a larger share of the blue sand pass the neck. */
export function hourglass(c: Pen, x: number, y: number, scale: number, t: number, elapsed: number, flip = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.save();
  const turn = Math.PI * flip;
  c.rotate(turn);
  c.drawImage(cached("glass", glass), -103, -139, 206, 278);
  const heap = 99 - 63 * elapsed;
  for (const side of [1, -1]) {
    c.save();
    c.scale(1, side);
    c.clip(bulb);
    // Keep each pile level with the horizon as the glass turns over.
    // Sand gathers on the wall until the lower bulb is uppermost.
    const down = side * Math.cos(turn), across = Math.sin(turn);
    const level = (down > 0 ? down * (55 * elapsed - 20) : -down * (heap - 62)) + side * 29 * across;
    const rise = down * 18;
    const sand = new Path2D();
    const pile = new Path2D(`M-90 ${level - rise}Q-38 ${level - rise} 0 ${level}Q38 ${level - rise} 90 ${level - rise}V110H-90Z`);
    sand.addPath(pile, new DOMMatrix().translate(0, -62).rotate(-Math.atan2(across, down) * 180 / Math.PI));
    fill(c, sand, mix(C.membrane, C.paper, .16));
    line(c, sand, blue, 2);
    c.clip(sand);
    c.drawImage(cached("sand", () => plate(148, 110, p => {
      bloom(p, 107, 16, 51, 68, blue, .54, 71);
      bloom(p, 51, 98, 42, 25, blue, .62, 41);
      grain(p, new Path2D("M0 0H148V110H0Z"), 1.1);
      for (let i = 0; i < 400; i++) dot(p, 74 + 68 * Math.sin(743 * i), 52 + 52 * Math.cos(i * 913), 1, wash(C.paper, .52));
    })), -74, -110, 148, 110);
    c.restore();
    c.save();
    c.scale(1, side);
    line(c, "M-52-88Q-51-60-32-42M-29-38L-23-32", wash(C.card, .86), 4);
    line(c, "M55-75Q48-46 19-24", wash(blue, .65), 1);
    c.restore();
  }
  c.restore();
  c.globalAlpha *= 1 - clamp(Math.sin(turn) * 5);
  for (let i = 0; i < 12; i++) {
    const u = (t * 1.85 + i / 12) % 1;
    dot(c, Math.sin(i * 41) * (1 + u), heap * u ** 1.38, 1.8, blue);
  }
  c.restore();
}

const rim = mix(C.energy, C.ink, .69);
const pill = new Path2D("M-43-26H27C43-26 55-14 55 0S43 26 27 26H-43C-51 26-55 19-55 0S-51-26-43-26Z");

/** Same outline and detachable end as the course's energy currency. */
export function gtp(c: Pen, x: number, y: number, scale: number, spent = 0, fraction = 1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (fraction < 1) {
    line(c, pill, wash(rim, .49), 2.3);
    c.beginPath();
    c.rect(-58, -28, 3 + 110 * fraction, 56);
    c.clip();
  }
  faded(c, 1 - spent, () => {
    c.translate(-35 * spent, 23 * spent);
    c.drawImage(cached("gtp", () => plate(120, 60, p => {
      p.translate(60, 30);
      fill(p, pill, mix(C.energy, C.paper, .17));
      p.save();
      p.clip(pill);
      bloom(p, 19, 15, 59, 20, C.energy, .81, 23);
      bloom(p, -20, -6, 29, 18, C.paper, .27, 19);
      grain(p, pill, .55);
      p.restore();
      line(p, pill, rim, 2.4);
    })), -60, -30, 120, 60);
    if (scale >= 1) say(c, "GTP", -18, 2, { size: 28, weight: 680, halo: false });
  });
  faded(c, 1 - clamp((spent - .5) * 2), () => {
    dot(c, 34 + 30 * spent, -30 * spent, 18, mix(C.energy, C.proton, .26));
    c.lineWidth = 2.1;
    c.strokeStyle = rim;
    c.stroke();
  });
  burst(c, 27, 0, 47, spent);
  c.restore();
}
