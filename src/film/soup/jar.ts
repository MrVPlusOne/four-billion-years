// From the turn of a wrist to the closing of one wall, without leaving the water.
import { bloom, brushRandom, fill, grain, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, faded, ground, lerp, wash } from "../kit";
import { glass, glassBack, glassFront, holding, ice, jade, wristX, wristY } from "./jar-glass";
import { shake, slosh, smooth, spray, swing } from "./jar-water";
import { assembly } from "./jar-wall";

const room = () => cached("room", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  c.fillStyle = wash("#031327", .82);
  c.fillRect(0, 0, W, H);
  const rand = brushRandom(157);
  for (let i = 0; i < 15; i++) {
    bloom(c, 309 + 87 * rand(), 233 + 65 * rand(), 452 - 18 * i, 332 - 10 * i, i < 9 ? C.membrane : jade, .1, 34 + i);
  }
  for (let i = 0; i < 8; i++) bloom(c, 798, 492, 680 - 28 * i, 205 - 7 * i, "#14122c", .106, 7 + i);
  grain(c, new Path2D("M0 0H960V540H0Z"), .18);
}));

// The hand swings about a point in the wrist, the jar rocks within the hand.
function grip(c: Pen, angle: number, tilt: number) {
  c.rotate(tilt);
  c.translate(wristX, wristY);
  c.rotate(angle);
  c.translate(-wristX, -wristY);
}

function trails(c: Pen, age: number, tilt: number) {
  const speed = clamp(Math.abs(swing(age) - swing(age - .056)) * 7);
  if (!speed) return;
  // Little streaks of light follow the same arcs the rim has just travelled.
  const rand = brushRandom(57);
  c.save();
  grip(c, swing(age), tilt);
  c.translate(wristX, wristY);
  for (const [x, y, ink] of [[-184, -202, ice], [-217, -44, ice], [-173, 181, "#ffd49e"], [108, 232, jade]] as const) {
    const angle = Math.atan2(y - wristY, x - wristX), radius = Math.hypot(x - wristX, y - wristY);
    for (let n = 0; n < 4; n++) {
      const r = radius + 52 * rand() - 18;
      const arc = swing(age - .03 - .071 * rand()) - swing(age);
      const stroke = new Path2D();
      stroke.arc(0, 0, r, angle, angle + arc, arc < 0);
      const end = angle + arc * .52, edge = (r + 1.7 + 3.1 * rand()) / Math.cos(arc / 2);
      stroke.quadraticCurveTo(edge * Math.cos(end), edge * Math.sin(end), r * Math.cos(angle), r * Math.sin(angle));
      fill(c, stroke, wash(ink, speed * (.25 + .53 * rand() ** 3)));
    }
  }
  c.restore();
}

export function paint(c: Pen, t: number, m: Moments) {
  const first = m("jar"), ready = m("jar", "摇一摇", "Shake it"), look = m("jar", "看", "Look");
  // A boundary can be timed at the end of the preceding sentence. Two
  // equally spaced points inside this word give its actual spoken onset.
  const start = 2 * m("jar", "一摇。", "ake it.") - m("jar", "摇。", "e it.");
  const crash = m("jar", "撞来撞去", "crash about"), curl = m("jar", "自己围了起来", "and close up");
  const wall = m("jar", "一堵墙", "A wall"), stop = m.end("jar");
  const lift = smooth(t, first - .1, ready), brace = smooth(t, ready - .76, start);
  const tilt = -.273 + .063 * lift + .006 * Math.sin(2.5 * t);
  const motion = shake(t, start, look, tilt);
  // Keep the last, smaller throw visible as the lens starts forward.
  const z = 6 * smooth(t, look - .39, crash + .08);
  const enter = smooth(z, 2.37, 3.85), centre = smooth(z, 0, 2.6);
  const foreground = 1 - smooth(z, 1.9, 2.36);
  const scale = lerp(.94 - .093 * brace, 1, centre) * 2 ** z;
  if (z < 1.8) c.drawImage(room(), 0, 0, W, H);

  c.save();
  c.translate(lerp(422 + 12 * lift - 18 * brace, W / 2, centre), lerp(275 + 3 * Math.cos(t * 2.3), H / 2, centre));
  c.scale(scale, scale);
  faded(c, 1 - centre, () => trails(c, motion.age, tilt));
  grip(c, motion.angle * (1 - centre), tilt * (1 - centre));
  c.save();
  // A few more degrees of travel in the web between index finger and thumb.
  c.translate(208, -16);
  c.rotate(motion.slip * (1 - centre));
  c.translate(-208, 16);

  if (enter < 1) {
    if (z < 2.65) glassBack(c);
    c.save();
    c.clip(glass);
    slosh(c, t, motion);
  }
  c.save();
  assembly(c, t, { crash, curl, wall, stop }, motion, z, enter);
  c.restore();
  if (z < 6) spray(c, t, motion, z);
  if (enter < 1) {
    c.restore();
    faded(c, .65 * (1 - enter), () => {
      c.translate(-28 - 41 * z ** 2, -9);
      fill(c, "M-110 -118Q-121 36 -90 111L-87 99Q-111 44 -94 -107ZM-82 -98Q-86 -53 -85 1L-77 -87Z", wash(ice, .28));
    });
    faded(c, foreground, () => glassFront(c));
  }
  c.restore();
  faded(c, foreground, () => holding(c, -motion.angle, motion.press));
  c.restore();
}
