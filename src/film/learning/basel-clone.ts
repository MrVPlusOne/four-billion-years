// Follow one receptor on the right edge of the B cell into contact.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { redBloodCell } from "../cells";
import { lobes, pale, pen, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, ring, say, wash } from "../kit";
import { antibody, bCell, contact, virus } from "./binding";

const { PI, sin, cos } = Math;

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("clone", zh, en);
  return {
    start: m("clone"), virus: at("病毒来了", "a virus comes"),
    cell: at("这个 B 细胞", "This B cell"), grab: at("碰巧抓住了它", "happens to grab it"),
    divide: at("它就开始分裂", "So it starts dividing"),
    two: at("一个变两个", "One becomes two"), four: at("两个变四个", "two become four"),
    days: at("没过几天", "Before long"),
    secrete: at("就开始往血里", "are pouring"), end: m.end("clone"), next: m("tighter"),
  };
}
type Plan = ReturnType<typeof plan>;

export function family(c: Pen, t: number, m: Moments) {
  const p = plan(m), s = t - p.start, blood = ease(t, p.days, 1.78);
  c.drawImage(ground("water"), 0, 0, W, H);
  c.drawImage(cached("plasma", () => plate(W, H, q => {
    bloom(q, 145, 27, 313, 196, C.selfish, .12, 80);
    bloom(q, 792, 466, 524, 138, C.selfish, .16, 81);
    bloom(q, 421, 203, 493, 222, C.paper, .57, 16);
    grain(q, new Path2D("M0 0H960V540H0Z"), .09);
  })), 0, 0, W, H);
  // The moving blood gives a sense of depth and the direction of flow.
  for (let i = 0; i < 6; i++) {
    const x = ((176 + 293 * i + (13 + i * 4) * s) % 1260) - 155;
    const y = (i % 2 ? 526 : 8) + 44 * cos(i + s * .53);
    redBloodCell(c, x, y, 115 + 31 * cos(i * 13), { t: s, angle: i + s * .16, alpha: .24 - .17 * blood });
  }
  faded(c, blood, () => {
    for (let i = 0; i < 5; i++) {
      const x = (i * 243 + 78 * s) % 1215 - 137;
      redBloodCell(c, x, 462 + 32 * sin(i * 5 + s), 105 + 29 * sin(i), {
        t: s, angle: i * 3.4 + s * .22, alpha: .61, squeeze: .43,
      });
    }
  });
  if (t < p.two) return capture(c, t, p);
  if (t < p.secrete) return divisions(c, t, p);
  const drift = ease(t, p.secrete, 1.7);
  for (let i = 0; i < 8; i++) {
    const x = 120 + 216 * Math.floor(i / 2) + 72 * (i % 2);
    const y = 93 + 158 * (i % 2);
    bCell(c, x + drift * 8 * sin(s + i * 7), y + drift * 9 * cos(s * .89 + i * 9),
      97, { t: (t - p.divide) * .42 + i * .28 * drift, angle: .21 * drift * sin(7 * i + .63 * s) });
  }
  release(c, t, p);
}

function capture(c: Pen, t: number, p: Plan) {
  const s = t - p.start;
  const pull = ease(t, p.divide, p.two - p.divide);
  const dock = ease(t, p.grab, Math.min(.76, (p.divide - p.grab) * .52));
  const x = lerp(272 + 5 * sin(s) + 11 * dock, 480, pull);
  const y = lerp(268 + 4 * cos(s), 255, pull);
  const d = lerp(326, 259, pull);
  const time = .42 * (t - p.divide);
  bCell(c, x, y, d, { t: time });
  say(c, tr("B 细胞", "B cell"), 88, 70, { size: 24, weight: 650, alpha: during(t, p.cell, p.divide + .18) });

  // Receptor 3 points right. Follow the free end of its lower arm as it sways.
  const target = contact(d, time, 3, 1);
  const tx = x + target.x, ty = y + target.y, arm = target.arm - PI / 2;
  const free = 1 - ease(t, p.virus, p.grab - p.virus);
  const size = d * .22;
  const distance = .59 * size + 310 * free + 88 * (1 - dock);
  const vx = tx + distance * cos(arm * dock);
  const vy = ty + distance * sin(arm * dock) + 35 * free;
  virus(c, vx, vy, size, {
    angle: PI / 2 + arm + .65 * free, t: s, alpha: 1 - pull,
  });
  const focus = ease(t, p.grab + .42, .51);
  faded(c, 1 - ease(t, p.divide, .44), () => ring(c, tx, ty, 32, 29, focus, C.selfish));
}

// The daughters start as two complementary halves of the parent. The outer
// rim and its receptors stay with each half as the new inner faces emerge.
function divide(c: Pen, x: number, y: number, d: number, dx: number, dy: number, t: number) {
  const travel = 100 * (dx + dy) / d;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    if (dy) c.rect(-d, 0, 2 * d, side * d * 2);
    else c.rect(0, -d, side * d * 2, 2 * d);
    c.clip();
    bCell(c, side * dx, side * dy, d, { t, grow: a => {
      // Wait for the opposing membrane to clear each inward-facing stem.
      const inward = side * (dy ? cos(a) : -sin(a));
      return inward < .01 ? 1 : clamp((travel - 48 * inward) / 26);
    } });
    c.restore();
  }
  // Let the two daughters' highlights emerge as the shared waist narrows.
  const joined = ease(travel, 0, 13) * clamp((53 - travel) / 40);
  faded(c, joined, () => {
    c.translate(x, y);
    c.scale(d / 100, d / 100);
    c.translate(-4 + cos(t * .64), 3 + sin(t * .73));
    const waist = clamp((travel - 10) / 25);
    const core = lobes(35 + travel, 36, waist, Math.max(0, travel - 35), 0);
    const shape = new Path2D();
    shape.addPath(core, dy ? new DOMMatrix().rotate(90) : undefined);
    surface(c, shape, 40 + (dx ? travel : 0), 40 + (dy ? travel : 0), pale(C.membrane, .19));
    line(c, shape, C.inkSoft, pen(c, 1.42));
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, r = 18 + 7 * sin(19 * i);
      const u = r * cos(a), v = r * sin(a);
      const side = (dy ? v : u) < 0 ? -1 : 1;
      dot(c, u + (dx ? side * travel : 0), v + (dy ? side * travel : 0), 1.2 + i % 4 * .44, wash(C.ink, .7));
    }
  });
}

// A gentler acceleration than the camera makes the short neck visible.
function generation(t: number, start: number, stop: number) {
  const u = clamp((t - start) / Math.min(1.17, .84 * (stop - start)));
  return u * u * (3 - 2 * u);
}

function divisions(c: Pen, t: number, p: Plan) {
  const s = (t - p.divide) * .42;
  const a = generation(t, p.two, p.four);
  const b = generation(t, p.four, p.days);
  const k = generation(t, p.days, p.secrete);
  if (t < p.four) return divide(c, 480, 255, 259 - 25 * a, 216 * a, 0, s);
  for (const side of [-1, 1]) {
    const x = 480 + 216 * side;
    if (t < p.days) divide(c, x, 255, lerp(234, 138, b), 0, 111 * b, s);
    else for (const row of [-1, 1]) {
      divide(c, x + 36 * row * k, lerp(255 + 111 * row, 172 + 79 * row, k),
        lerp(138, 97, k), 108 * k, 0, s);
    }
  }
}

// Keys from the back row slip through the spaces between the front cells.
function release(c: Pen, t: number, p: Plan) {
  const random = brushRandom(81);
  const time = (t - p.secrete) / (p.end - p.secrete);
  let keyX = 0, keyY = 0, keySize = 0, turn = 0;
  for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) {
    const back = !(i % 2);
    const u = time - .18 * j - random() * .1;
    const y = (back ? 140 : 301) + 345 * u;
    const lane = (back ? 80 : 191) + 216 * Math.floor(i / 2);
    const x = lane + .44 * Math.max(0, y - 305) + 8 * Math.sin(8 * u + i) + (random() - .5) * 19;
    const size = lerp(26, 42 + 9 * random(), clamp((y - 265) / 160));
    const angle = (random() - .5) * 2.4 - u * 1.61;
    if (j === 0 && i === 4) {
      keyX = x; keyY = y; keySize = size; turn = angle;
    } else if (u > 0 && y < 578) antibody(c, x, y, size, { t: t - p.start, angle, alpha: ease(u, 0, .07) });
  }

  // Stay with one of the keys for the next question.
  const close = ease(t, p.end - .98, p.next - p.end + .69);
  faded(c, close, () => {
    c.drawImage(cached("focus", () => plate(W, H, q => {
      q.fillStyle = wash(C.water, .55);
      q.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) bloom(q, 480, 275, 352, 302, C.water, .72, 117 + i);
    })), 0, 0, W, H);
  });
  antibody(c, lerp(keyX, 480, close), lerp(keyY, 270, close), lerp(keySize, 345, close),
    { t: t - p.start, angle: lerp(turn, -.13, close), alpha: ease(time, .03, .08) });
}
