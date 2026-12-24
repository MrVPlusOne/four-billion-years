// The record outlasts a glance. Only the wipe loses the distinction between the two readings.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { brass, bronze, chamber, gas, gate, imp, lamp, part, pin, steel, straw } from "./demon-art";
import type { Times } from "./demon";

const red = mix(C.selfish, C.card, .53), blue = mix(C.membrane, C.card, .57);
const { PI, sin, cos } = Math;

function book() {
  return cached("register", () => plate(335, 452, q => {
    const cover = new Path2D();
    cover.roundRect(5, 5, 325, 442, 18);
    part(q, cover, bronze, 3);
    const leaf = new Path2D("M25 12H321V433H25Z");
    fill(q, leaf, C.paper);
    bloom(q, 171, 189, 132, 166, C.energy, .075, 5);
    grain(q, leaf, .23);
    for (let i = 0; i < 8; i++) {
      const y = 36 + i * 50;
      line(q, `M48 ${y + 42}H301`, C.machine, 1.6);
      dot(q, 36, y + 15, 5, C.ink);
      line(q, `M6 ${y + 15}q17 -10 30 0`, straw, 6);
    }
    line(q, "M128 17V427", wash(C.selfish, .5), 1.7);
  }));
}

// One entry per crossing. The ninth arrival finds the door closed.
export function slate(c: Pen, t: number, w: Times) {
  const wide = ease(t, w.blank, 1.46);
  const x = 511 - 270 * wide;
  // Eight glances, with the two spoken examples on lines five and six.
  // A single clock drives the gate, the travelling molecule and the ink.
  const begin = w.record - .27, quick = w.one + .19, slow = w.zero + .17;
  const row = 4.5 * clamp((t - begin) / (quick - begin))
    + clamp((t - quick) / (slow - quick))
    + 2.5 * clamp((t - slow) / (w.full + .32 - slow));
  const full = during(t, w.full + .14, w.next, .34);
  const sample = ease(t, w.wipe, Math.max(.73, w.next - w.wipe));
  const replace = clamp((t - w.next - .27) / Math.max(.83, w.blank - w.next - .46));
  // Once the notebook settles, make eight equal passes. The eraser
  // rounds the turns in the margins, clear of the ink.
  const start = w.blank + 1.22, interval = (w.sum - start) / 8;
  const erase = clamp((t - start) / interval, 0, 8);
  const sweep = (u: number) => .5 - .5 * cos(PI * clamp(u));
  faded(c, 1 - wide, () => {
    c.save(); c.beginPath(); c.roundRect(41, 179, 399, 264, 34); c.clip();
    c.translate(-240, 0);
    chamber(c, .34, .34);
    const u = row % 1;
    const fast = Math.floor(row) % 2 === 0;
    const next = ease(t, w.full + .31, .32);
    gate(c, row < 8 ? during(u, .15, .84, .2) : during(replace, .08, .87, .24));
    faded(c, row < 8 ? Math.min(1, 7 * u, 7 * (1 - u)) : 0, () =>
      gas(c, 480 + (u - .5) * (fast ? 354 : -235), 305, fast, fast ? 0 : PI, 23));
    // A new, blue arrival waits at the closed gate while line one is
    // erased. The empty line takes its new mark only after the crossing.
    faded(c, next * (1 - ease(replace, .82, .18)), () =>
      gas(c, 623 - 50 * next - 205 * replace, 305, false, PI, 22));
    c.restore();
    imp(c, 240, 98, 1.35, row < 8 ? -.8 * cos(PI * row) : .8 * cos(PI * replace), .06 * sin(3 * t), 0);
    say(c, tr("记满了", "Full"), 241, 462, { size: 34, weight: 640, color: straw, halo: false, alpha: full });
  });
  c.drawImage(book(), x, 58, 335, 452);
  for (let i = 0; i < 8; i++) {
    const y = 109 + i * 50;
    const reused = i === 0 && replace >= .5;
    const fast = i % 2 === 0 && !reused;
    const wipe = i === 0 && !reused ? sample : sweep(erase - i);
    const written = reused ? ease(replace, .51, .19) : ease(row, i + .43, .15);
    const current = reused ? during(replace, .49, 1, .16) : during(row, i + .04, i + 1, .14);
    faded(c, current, () => {
      fill(c, `M${x + 50} ${y - 21}h250v42h-250Z`, wash(fast ? C.selfish : C.membrane, .24));
    });
    const quiet = (1 - ease(t, w.full, .38)) * (1 - current);
    faded(c, written * (1 - .38 * quiet), () => {
      c.beginPath(); c.rect(x + 50 + (i % 2 ? 0 : 251 * wipe), y - 22, 251 * (1 - wipe), 45); c.clip();
      gas(c, x + 91, y, fast, fast ? 0 : PI, 13);
      say(c, fast ? tr("快", "Fast") : tr("慢", "Slow"), x + 211, y,
        { size: 32, weight: 690, color: fast ? mix(C.selfish, C.ink, .23) : steel, halo: false });
    });
    // Each wipe leaves the same little glow. Call attention to it
    // with the rising heat marks when the voice names the heat.
    const age = t - start - (i + (i % 2 ? .41 : .59)) * interval;
    faded(c, during(age, 0, 1.39, .34) * (1 - ease(t, w.sum, .59)), () => {
      const u = clamp(age / 1.39), show = ease(t, w.heat, .42);
      heat(c, x + 211 + 314 * u, y - (25 + 16 * i) * u, (23 + 28 * u) * (.53 + .47 * show), t, show);
    });
  }
  const ready = during(t, w.wipe, w.next + .42, .25) + ease(t, start - .37, .42);
  faded(c, ready * (1 - ease(t, w.sum, .36)), () => {
    const row = Math.min(7, Math.floor(erase));
    const u = t < w.blank ? sample : sweep(erase - row);
    const turn = Math.round(erase);
    const down = clamp(turn - 1 + sweep(.5 + (erase - turn) / .28), 0, 7);
    c.translate(x + 50 + 251 * (row % 2 ? 1 - u : u), 109 + 50 * down);
    c.rotate(-.12);
    part(c, "M-18 -21H21V21H-18Z", C.dead, 2);
    part(c, "M-18 -21H9V21H-18Z", brass, 2);
    line(c, "M-10 -15V15M-5 -15V15", straw, 2);
  });
  say(c, tr("热", "Heat"), 866, 236, { size: 36, color: straw, weight: 660, halo: false, alpha: ease(t, w.heat, .45) });
}

function heatWash() {
  return plate(340, 340, c => {
    const all = new Path2D();
    all.rect(0, 0, 340, 340);
    bloom(c, 155, 177, 98, 107, C.selfish, .53, 84);
    bloom(c, 199, 140, 93, 88, C.proton, .52, 15);
    bloom(c, 174, 183, 79, 81, C.proton, .63, 571);
    bloom(c, 159, 218, 56, 58, brass, .8, 11);
    c.globalCompositeOperation = "source-atop";
    grain(c, all, .38);
  });
}

function heat(c: Pen, x: number, y: number, r: number, t: number, marks = 1) {
  c.save(); c.translate(x, y); c.scale(r / 100, r / 100);
  c.drawImage(cached("heat", heatWash), -170, -170, 340, 340);
  c.globalAlpha *= marks;
  for (const i of [-1, 0, 1]) {
    const u = i * 37, v = 15 * Math.abs(i);
    const a = 5 * sin(t * 2.7 - 1.7 * i);
    const plume = `M${u} 68q-22 -29 0 -60t${a} ${v - 81}m-7 21l7 -21 19 9`;
    line(c, plume, mix(C.selfish, C.ink, .22), 12);
    line(c, plume, straw, 7);
  }
  c.restore();
}

function balance(c: Pen, tilt: number, t: number, w: Times) {
  const base = "M374 473V456Q378 448 414 445Q454 438 463 363H497Q506 438 546 445Q582 448 586 456V473Z";
  part(c, base, mix(steel, C.machine, .54), 3);
  fill(c, "M403 446Q455 438 465 366H474Q471 411 447 446Z", wash(C.paper, .29));
  line(c, "M380 458H580M446 432H514", straw, 3);
  line(c, "M384 466H576", C.ink, 5);
  for (let i = 0; i < 12; i++) line(c, `M${491 + 3 * i} 444l-11 ${-34 + i * 2.5}`, steel, .9);
  line(c, "M480 358V205", mix(C.machine, C.ink, .18), 18);
  const dial = "M401 205Q480 163 559 205L543 236Q480 205 417 236Z";
  part(c, dial, straw, 3);
  for (let j = -8; j <= 8; j++) {
    const x = 480 + j * 8.7, y = 187 + .29 * j * j;
    line(c, `M${x} ${y}l${-.61 * j} ${j % 4 ? 12 : 24}`, j ? bronze : C.selfish, j ? 2 : 5);
  }
  c.save(); c.translate(480, 361); c.rotate(tilt);
  part(c, "M-9 0L0 -165L9 0Z", straw);
  const beam = "M-235 -7L-26 -16L-11 -24H11L26 -16L235 -7V7L27 16H-27L-235 7Z";
  part(c, beam, brass, 3);
  line(c, "M-220 -3L0 -9L220 -3", straw, 3);
  line(c, "M-215 4L0 10L215 4", bronze, 3.5);
  dot(c, 0, 0, 32, C.ink); dot(c, 0, 0, 29, steel);
  pin(c, 0, 0, 17);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.translate(480 + side * 235 * cos(tilt), 361 + side * 235 * sin(tilt));
    const pan = "M-142 -63H142Q137 -33 42 -30Q12 -30 10 -1H-10Q-12 -30 -42 -30Q-137 -33 -142 -63Z";
    line(c, "M0 0V-37", brass, 13);
    part(c, pan, brass, 3);
    line(c, "M-135 -56H135", straw, 5);
    line(c, "M-125 -48Q0 -36 125 -48", bronze, 4);
    for (let i = -16; i <= 16; i++) line(c, `M${6 * i} -51l-10 9`, bronze, 1);
    pin(c, 0, 0, 12);
    const k = side > 0 ? 1 : ease(t, w.gain, .65);
    if (side < 0) faded(c, k, () => lamp(c, 0, -191 - 29 * (1 - k), 1.1, 1, t));
    say(c, side < 0 ? tr("发电", "Electricity") : tr("擦掉", "Erasing"), 0, 61,
      { size: 30, weight: 600, color: C.paper, halo: false, alpha: k });
    c.restore();
  }
  say(c, tr("最理想时", "At best"), 480, 104, {
    size: 36, color: straw, halo: false, weight: 600, alpha: ease(t, w.cost, .7),
  });
}

function gauge(c: Pen, temp: number) {
  c.save(); c.translate(189, 403);
  const glass = new Path2D("M-18 -307A18 18 0 0 1 18 -307V-29A34 34 0 1 1 -18 -29Z");
  part(c, glass, mix(C.water, C.machine, .36), 3);
  line(c, "M0 -14V-302", C.machine, 18);
  line(c, "M0 -14V-302", C.water, 14);
  line(c, `M0 -7V${-45 - 254 * temp}`, C.selfish, 12);
  dot(c, 0, 0, 23, C.selfish);
  line(c, "M-16 -6Q-13 -14 -7 -15", wash(C.paper, .84), 3);
  for (let j = 0; j < 21; j++) {
    const y = -44 - 12.8 * j;
    line(c, `M22 ${y}h${j % 5 ? 10 : 25}`, C.paper, j % 5 ? 1.7 : 3.2);
  }
  c.restore();
}

// A field of molecules around the patch where the heat goes. The same
// paths have a wider excursion in the warm surroundings.
function surroundings(c: Pen, t: number, temp: number, night: number) {
  const rand = brushRandom(8301);
  const color = mix(mix(blue, red, temp), C.paper, night);
  const columns = 11;
  for (let i = 0; i < columns * 8; i++) {
    const x = 30 + (i % columns + rand() * .52) * 92;
    const y = (Math.floor(i / columns) + rand() * .59) * 74;
    const r = lerp(6 + rand() * 7, 1.5, night);
    const phase = 6 * rand(), d = 3 + 11 * temp;
    const u = x + d * sin(3.7 * t + phase), v = y + d * cos(4.4 * t + 2 * i);
    if (x > 735 && y < 83) continue; // Keep the model caption clear.
    const clear = x > 280 && Math.hypot(x - 558, y - 260) > 192;
    faded(c, clear ? 1 : night, () => {
      dot(c, u, v, r + 1.5, wash(C.ink, 1 - night));
      dot(c, u, v, r, color);
    });
  }
}

function air(c: Pen, hot: boolean) {
  c.drawImage(cached(hot ? "hot-air" : "cold-air", () => plate(960, 540, p => {
    const tint = hot ? C.proton : C.membrane;
    bloom(p, 409, 467, 520, 216, tint, .21, 105);
    bloom(p, 482, 50, 605, 262, tint, .25, 88);
    bloom(p, 894, 156, 153, 410, tint, .18, 94);
    const field = new Path2D();
    field.rect(0, 0, 960, 540);
    p.globalCompositeOperation = "source-atop";
    grain(p, field, .6);
  })), 0, 0, 960, 540);
}

/** Keep the very same puff in view as the balance appears below it
 * and as the surroundings finally cool. */
export function account(c: Pen, t: number, w: Times) {
  const tilt = .166 * (1 - ease(t, w.gain + .37, w.cost - w.gain + .32));
  const scale = ease(t, w.sum, 1.46), away = ease(t, w.warm - .81, 1.38);
  const emitted = ease(t, w.sum, .88);
  const night = ease(t, w.end - .89, .96);
  const temp = .44 + .56 * ease(t, w.warm, .88) - .91 * ease(t, w.cool, .97);
  const size = 1 + .49 * ease(t, w.more, .74) - 1.02 * ease(t, w.less, .7);
  const x = lerp(715 - scale * 235 * (1 - cos(tilt)), 558, away);
  const y = lerp(260 - scale * (77 - 235 * sin(tilt)), 252, away);
  faded(c, scale * (1 - ease(away, 0, .67)), () => balance(c, tilt, t, w));
  faded(c, ease(away, .22, .78), () => {
    faded(c, temp * (1 - night), () => air(c, true));
    faded(c, (1 - temp) * (1 - night), () => air(c, false));
    surroundings(c, t, temp, night);
    faded(c, (1 - night) * ease(away, .44, .54), () => {
      gauge(c, temp);
      say(c, t < w.cool ? tr("热", "Hot") : tr("冷", "Cold"), 192, 55, {
        size: 31, color: C.paper, weight: 600, halo: false,
        alpha: during(t, w.warm, w.cool) + ease(t, w.cool, .48),
      });
    });
  });
  faded(c, emitted * (1 - night), () => heat(c, x, y, 94 * emitted * size, t));
}
