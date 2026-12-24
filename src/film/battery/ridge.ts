// The same fall as before. This time we can see the little climb on the way to it.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, during, ease, faded, ground, lerp, mix, wash } from "../kit";
import { electron, oxygen } from "../membrane";
import { DROP, EDGE, HIGH, LOW, RUN, cliff, flame, nut, valley } from "./peanut-art";

function timing(m: Moments) {
  const at = (zh: string, en: string) => m("ridge", zh, en);
  return {
    start: m("ridge"),
    air: at("天天挨着", "surrounded by oxygen"),
    question: at("它的电子", "Why don't its electrons"),
    answer: at("因为往下跳之前", "Because there's a hump"),
    light: at("得先有一把火", "It takes a flame"),
    push: at("把它推过去", "to push them over"),
    burn: at("烧起来以后", "And once it's burning"),
    heat: at("这一处的热", "the heat from one spot"),
    next: at("又把旁边的", "pushes its neighbors"),
    fire: at("火就停不下来了", "and the fire keeps going"),
    out: at("你的身体里没有火", "There's no fire"),
    other: at("它有别的办法", "It has another way"),
    lower: at("把这道坎变矮", "makes the hump lower"),
    later: at("第五集再讲", "and we'll get to that in episode five"),
    stairs: at("现在，先去看", "For now, let's go"),
    end: m.end("ridge"),
  };
}
type Timing = ReturnType<typeof timing>;

const wood = mix(C.energy, C.ink, .62), straw = mix(C.energy, C.paper, .78);
const stone = mix(C.ok, C.electron, .51);
const nutX = 470, nutY = 309, kernelScale = 1.54;

function room() {
  return plate(W, H, c => {
    const rand = brushRandom(126);
    // The far edge of a wooden table, just below the windowsill.
    for (const x of [127, 768]) {
      fill(c, `M${x} 0h35v159h-35Z`, straw);
      line(c, `M${x} 0v156m6 0V0m29 0v156`, wash(wood, .7), 1.8);
      line(c, `M${x + 29} 0v156`, C.paper, 5);
    }
    fill(c, "M0 149H960V540H0Z", straw);
    fill(c, "M0 166H960V190H0Z", mix(wood, C.paper, .65));
    line(c, "M0 149H960M0 166H960M0 176H960M0 191H960", wood, 1.8);
    line(c, "M0 156H960M0 199H960", C.paper, 6);
    const top = new Path2D("M0 193H960V540H0Z");
    c.clip(top);
    bloom(c, 214, 290, 398, 132, C.paper, .57, 18);
    bloom(c, 885, 491, 371, 139, wood, .18, 16);
    for (let i = 0; i < 236; i++) {
      const x = rand() * 1120 - 160, y = 196 + rand() * 363, w = 34 + 208 * rand();
      line(c, `M${x} ${y}q${.6 * w} ${7 * rand() - 3} ${w} 0`, wash(i % 4 ? wood : C.paper, .05 + rand() * .18), .5 + rand());
    }
    for (const y of [256, 397]) {
      line(c, `M0 ${y}Q355 ${y + 5} 960 ${y}`, wash(wood, .46), 2);
      line(c, `M0 ${y + 3}Q355 ${y + 8} 960 ${y + 3}`, wash(C.paper, .7), 2);
    }
    grain(c, top, .47);
    c.translate(436, 435);
    c.rotate(-.12);
    bloom(c, 5, -7, 246, 22, wood, .29, 17);
    bloom(c, -57, 8, 144, 8, C.ink, .49, 13);
  });
}

function windowLight(c: Pen, day: number, night: number) {
  c.drawImage(cached("valley", valley), 0, 0, W, 242);
  c.fillStyle = wash(mix(C.machine, C.ink, .52), .91 * night);
  c.fillRect(0, 0, W, 155);
  const rand = brushRandom(37);
  for (let i = 0; i < 42; i++) dot(c, rand() * W, rand() * 124, 1 + rand(), wash(C.paper, .84 * night ** 3));
  const a = Math.PI * (day % .5) * 2;
  const x = 265 - 71 * Math.cos(a), y = 203 - 145 * Math.sin(a);
  if (day % 1 < .5) {
    c.drawImage(cached("sunlight", () => plate(532, 298, p => {
      bloom(p, 265, 157, 173, 94, C.energy, .28, 29);
      bloom(p, 282, 132, 132, 60, C.paper, .64, 26);
    })), x - 266, y - 149, 532, 298);
    dot(c, x, y, 35, C.energy);
    dot(c, x, y, 30, mix(C.energy, C.paper, .26));
  } else {
    fill(c, `M${x} ${y - 32}a32 32 0 1 0 32 40a32 32 0 0 1 -32 -40`, C.paper);
  }
  c.drawImage(cached("room", room), 0, 0, W, H);
  const d = 131 * Math.cos(a) * Math.sin(a);
  fill(c, `M127 191h35L${192 + d} 540H${133 + d}ZM768 191h35L${861 + d} 540H${802 + d}Z`, wash(wood, .13 * (1 - night)));
}

// Contacts on the coat, in the kernel plate's coordinates, with their outward normals.
const contacts = [[-174, -8, -2.97], [-42, -85, -1.46], [102, -67, -1.17], [160, 32, .58]];
function knocks(c: Pen, age: number, move: number) {
  contacts.forEach(([x, y, normal], i) => {
    const a = normal - .19, r = 21 + 2 * (i % 2);
    const phase = age * (1.67 + i * .1) + .85 * i;
    const angle = i * 2 + .86 * age - (i === 3 ? Math.PI * 3 : 0);
    const away = Math.abs(Math.cos(phase));
    const d = away * [75, 70, 63, 91][i] + r * (1 + .82 * Math.abs(Math.cos(angle - a)));
    const slide = 38 * Math.sin(2 * phase);
    const u = nutX + kernelScale * (x * Math.cos(.19) + y * Math.sin(.19)) + d * Math.cos(a) - slide * Math.sin(a);
    const v = nutY + kernelScale * (y * Math.cos(.19) - x * Math.sin(.19)) + d * Math.sin(a) + slide * Math.cos(a);
    faded(c, ease(age, 0, .48) * (i === 3 ? 1 : 1 - ease(move, 0, .48)), () =>
      oxygen(c, lerp(u, 851, move), lerp(v, LOW - 33, move), lerp(r, 34, move), { angle: angle * (1 - move) }));
  });
}

const R = 21, FOOT = EDGE - 28, CREST = FOOT + 144, PEAK = 96;
const tread = RUN * .64, edge = EDGE + 3 * (RUN - tread);
const LAND = EDGE + 3 * RUN, GAP = 52;

// The same sine-squared pass as in the enzyme figure. The centre of a rolling
// disc is one radius along the normal, including halfway up the steep side.
function slope(u: number, height: number) {
  const a = Math.PI * u;
  return { x: lerp(FOOT, CREST, u), y: HIGH - height * (.5 - .5 * Math.cos(a)),
    angle: Math.atan(height * Math.PI * .5 * Math.sin(a) / (CREST - FOOT)) };
}

function profile(height: number, steps: number) {
  const path = new Path2D(`M-5 105Q49 101 88 ${HIGH}H${FOOT}`);
  for (let i = 1; i <= 48; i++) {
    const { x, y } = slope(i / 48, height);
    path.lineTo(x, y);
  }
  path.bezierCurveTo(CREST + 36, HIGH - height, edge, HIGH - height * .54, edge, HIGH + 6);
  path.lineTo(edge - 4, HIGH + 32);
  path.lineTo(edge, HIGH + DROP);
  let x = edge;
  for (let i = 0; i < 2; i++) {
    x += tread * ease(steps, i * .29, .71);
    const y = HIGH + DROP * (i + 1);
    path.lineTo(x, y);
    path.lineTo(x - 3, y + 47);
    path.lineTo(x, y + DROP);
  }
  path.lineTo(899, LOW);
  path.quadraticCurveTo(929, LOW - 2, 966, 378);
  return path;
}

function landscape(c: Pen, height: number, steps: number) {
  const rim = profile(height, steps);
  const rock = new Path2D(rim);
  rock.lineTo(966, 546);
  rock.lineTo(-6, 546);
  c.save();
  c.clip(rock);
  c.drawImage(cached("cliff", cliff), 0, 0, W, H);
  c.drawImage(cached("ridge", () => plate(400, 365, p => {
    bloom(p, 231, 121, 113, 158, stone, .66, 18);
    bloom(p, 154, 121, 84, 114, C.paper, .4, 65);
    bloom(p, 252, 26, 67, 101, C.ink, .35, 31);
    const rand = brushRandom(247);
    for (let i = 0; i < 35; i++) {
      const x = 95 + i * 5, y = rand() * 104;
      line(p, `M${x} ${y}l-13 37 -1 17 -14 29 -4 46`, wash(C.ink, rand() * .22), .87);
    }
    p.globalCompositeOperation = "source-atop";
    grain(p, new Path2D("M0 0H400V365H0Z"), .34);
  })), 197, 0, 400, 365);
  line(c, rim, mix(C.paper, C.energy, .39), 14);
  c.restore();
  line(c, rim, C.ink, 2.35);
}

function match(c: Pen, t: number, p: Timing) {
  const reach = ease(t, p.light, .82 * (p.push - p.light)) * (1 - ease(t, p.push + .07, .58));
  faded(c, reach, () => {
    c.translate(282 - 178 * (1 - reach), 185 + 38 * (1 - reach));
    const stick = "M-4 -9L-320 30L-317 50L2 10Z";
    fill(c, stick, straw);
    line(c, stick, wood, 2);
    line(c, "M0 5L-311 44", mix(C.energy, wood, .24), 4.5);
    line(c, "M-14 -4l-281 35", C.paper, 2);
    fill(c, "M-6 -9L-51 -3L-62 1L-54 6L-60 15L0 9Z", wood);
    dot(c, 0, 0, 16, C.ink);
    dot(c, -3, -3, 12, C.selfish);
    flame(c, t, 4, -7, 68, 102);
  });
}

const hot = mix(C.proton, C.energy, .47);

function warmth(c: Pen, x: number, y: number, strength: number) {
  faded(c, strength, () => c.drawImage(cached("heat", () => plate(472, 332, p => {
    bloom(p, 233, 175, 167, 114, C.energy, .58, 31);
    bloom(p, 253, 176, 92, 81, C.proton, .56, 37);
    bloom(p, 214, 214, 96, 45, C.paper, .54, 18);
  })), x - 236, y - 166, 472, 332));
}

// One wave of heat reaches the next patch of food. Inside it the electrons
// stir, and the flame spreads along the coat as each one clears the ridge.
function heat(c: Pen, t: number, p: Timing, hits: number[]) {
  const strength = during(t, hits[0], p.out + .59, .5);
  if (!strength) return;
  const pulse = Math.max(...hits.map(hit => during(t, hit, hit + 1.14, .46)));
  const q = clamp((t - p.heat) / (p.next + .12 - p.heat)), u = q * q * (3 - 2 * q);
  warmth(c, 700, LOW - 57, strength * (.59 + .41 * pulse));
  for (const hit of hits) {
    const rand = brushRandom(65);
    const age = t - hit;
    if (age < 0 || age > 1.4) continue;
    for (let i = 0; i < 23; i++) {
      const v = clamp(age / (.78 + .58 * rand()));
      const x = 749 - v * (227 * rand() - 58);
      const y = LOW - 13 - (71 + 133 * rand()) * (1 - (1 - v) ** 2);
      dot(c, x, y, 2 + 5 * rand(), wash(i % 3 ? hot : C.energy, .91 * during(v, 0, 1, .34)));
    }
  }
  faded(c, strength * (1 - ease(t, p.next - .1, .4)), () => {
    c.translate(lerp(696, 277, u), LOW - 83 - 166 * u - 48 * Math.sin(Math.PI * u));
    warmth(c, 0, 0, .34 * Math.sin(Math.PI * u));
    c.rotate(-.84 * Math.sin(Math.PI * u));
    for (const x of [-33, 0, 33]) {
      const dy = 6 * Math.sin(t * 5.5 + x);
      const d = `M${x} ${-45 + dy}q-22 22 0 44t0 44`;
      line(c, d, C.paper, 12);
      line(c, d, C.proton, 7.7);
      line(c, d, C.energy, 3.8);
    }
  });
}

function burning(c: Pen, t: number, p: Timing) {
  const spread = ease(t, p.next, p.fire - p.next);
  const burn = during(t, p.next, p.out + .77, .74);
  warmth(c, 232, 219, .8 * burn);
  flame(c, t, 290 - 89 * spread, 263, (95 + 183 * spread) * burn, (159 + 67 * spread) * burn);
}

function charge(c: Pen, t: number, p: Timing, move: number, height: number, steps: number) {
  const again = ease(t, p.other, .75);
  const launch = [p.push, ...[0, 1, 2].map(i => p.next + .28 + i * (p.fire - p.next) * .39)];
  const hits = launch.map((at, i) => i ? at + 1.13 : p.burn);
  const arc = new Path2D();
  const u = clamp(((t - p.push) / (p.burn - p.push) - .43) / .57);
  const y0 = HIGH - PEAK - R;
  arc.moveTo(CREST, y0);
  arc.quadraticCurveTo(lerp(CREST, LAND, u / 2), y0, lerp(CREST, LAND, u), lerp(y0, LOW - 33, u * u));
  faded(c, 1 - ease(t, p.out, .72), () => {
    c.setLineDash([6, 10]);
    line(c, arc, wash(C.electron, .72), 2.5);
  });
  heat(c, t, p, hits);
  const test = clamp((t - p.answer - .31) / (p.light - p.answer - .31));
  const tryAgain = .54 * Math.sin(Math.PI * 2 * test) ** 2;
  for (let i = 3; i >= 0; i--) {
    const start = launch[i], hit = hits[i];
    const travel = clamp((t - start) / (hit - start));
    const warm = i ? during(t, p.next - .3 + .17 * i, start + .12, .25) : 0;
    const advance = launch.slice(0, i).reduce((n, at) => n + ease(t, at, .43), 0);
    const roll = i ? 0 : tryAgain;
    const climb = clamp(travel / .43), fall = clamp((travel - .43) / .57);
    const { x, y, angle } = slope(roll + climb, height);
    const dx = x - R * Math.sin(angle) - GAP * (i - advance) + warm * 4 * Math.sin(t * 24 + i);
    const dy = y - R * Math.cos(angle) - warm * 10 * Math.abs(Math.sin(17 * t + i));
    const left = lerp(dx, LAND, fall), up = lerp(dy, LOW - 33, fall * fall);
    faded(c, (1 - ease(t, hit, .28)) * ease(t, p.question, .5), () =>
      electron(c, lerp(624 - 101 * i, left, move), lerp(237 + i * 18, up, move), lerp(30, R, move)));
  }

  // Fresh food in the body. The first electron makes it up the low pass,
  // but this time the very next step catches it.
  faded(c, again, () => {
    faded(c, 1 - steps, () => {
      for (let i = 1; i < 4; i++) electron(c, FOOT - i * GAP, HIGH - R, R);
    });
    const reach = ease(t, p.later, p.stairs - p.later);
    const travel = clamp((t - p.stairs) / 1.46);
    const { x, y, angle } = slope(.48 * reach + .52 * clamp(travel / .42), height);
    const flight = clamp((travel - .42) / .58);
    const drop = clamp((flight - .24) / .76);
    electron(c, lerp(x - R * Math.sin(angle), edge + tread * .58, flight),
      lerp(y - R * Math.cos(angle), HIGH + DROP - R, drop * drop) - 5 * Math.sin(Math.PI * flight), R);
  });
}

/** Follow four electrons from the kernel to the ledge and watch what it takes to start a fire. */
export function paint(c: Pen, t: number, m: Moments) {
  const p = timing(m);
  const day = .18 + 2 * clamp((t - p.start) / (p.question - p.start + .58));
  const night = (1 - Math.sin(day * Math.PI * 2)) / 2;
  const move = ease(t, p.question + .52, p.answer - p.question - .52);
  const rise = ease(t, p.answer, .74), low = ease(t, p.lower, 1.43);
  const height = rise * lerp(PEAK, 21, low);
  const steps = clamp((t - p.stairs) / 1.3);
  const close = ease(t, p.stairs, clamp(p.end - p.stairs - .6, 1.5, 2.2));
  const tilt = 72 * rise - 58 * close;
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, 1 - move, () => windowLight(c, day, night));
  faded(c, move, () => c.drawImage(cached("valley", valley), 0, 0, W, H));
  camera(c, 480 + 124 * close, 270 - tilt, 1 + .385 * close, () => {
    faded(c, move, () => landscape(c, height, steps));
    const char = during(t, p.next, p.other + .68, .81);
    faded(c, 1 - close, () => {
      burning(c, t, p);
      nut(c, lerp(nutX, 209, move), lerp(nutY, 314, move), lerp(kernelScale, .93, move), char);
    });
    if (move < 1) {
      c.fillStyle = wash(C.machine, night * .26 * (1 - move));
      c.fillRect(0, 149, W, H);
    }
    match(c, t, p);
    charge(c, t, p, move, height, steps);
    if (move < 1) knocks(c, t - p.air, move);
    else faded(c, 1 - close, () => oxygen(c, 851, LOW - 33 + 1.7 * Math.sin(t * 2), 34));
  });
}
