// Watch the last note go into the glass, then become the first note of
// the answer. In the morning we copy the glass along with the mechanism.
import { tr } from "../../i18n";
import { bloom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { bird, dial, low, middle, note } from "./bird-art";
import { practice, tune } from "./bird-practice";

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("yesterday", zh, en);
  return {
    show: at("看一只", "Here's the simplest"),
    one: at("只记得住一个音", "it can remember just one note"),
    call: at("你唱半句", "You sing half a line"), keep: at("它记下", "it keeps the last note"),
    start: at("拿它起头", "starts from there"), carry: at("接着往下唱", "and sings on"),
    morning: at("早上", "In the morning"), copy: at("抄了一只", "an exact copy"),
    afternoon: at("下午", "In the afternoon"), again: at("你又唱了半句", "you sing another half line"),
    change: at("换了个新的音", "ending on a new note"), alone: at("只唱给第一只听", "only the first bird hears it"),
    both: at("两只一起开口", "Now they both sing"), same: at("后面都一样", "The rest is the same"),
    first: at("头一个音", "the first note is different"),
    breaks: at("要是第一只", "And if the first bird"), fall: at("摔坏了", "bird breaks"),
    second: at("拿第二只", "Make a hundred copies"), many: at("再抄一百份", "a hundred copies"),
    lost: at("也找不回", "you'll never get"),
  };
}
type Plan = ReturnType<typeof plan>;

function desk(c: Pen, t: number, p: Plan) {
  const day = ease(t, p.afternoon, 2.3);
  c.drawImage(cached("bird-desk", () => plate(W, H, q => {
    bloom(q, 241, 13, 423, 236, C.membrane, .09, 9);
    bloom(q, 711, 22, 331, 212, C.energy, .09, 7);
    const wood = new Path2D("M-5 405Q553 404 965 407V545H-5Z");
    q.clip(wood);
    q.fillStyle = mix(C.paper, C.energy, .07);
    q.fillRect(0, 402, W, 140);
    bloom(q, 83, 554, 511, 160, C.energy, .19, 17);
    bloom(q, 859, 538, 413, 108, C.proton, .1, 22);
    for (let j = 0; j < 34; j++) {
      const x = 1090 * Math.sin(7.6 * j), y = 406 + j * 4;
      line(q, `M${x} ${y}q400 -6 705 3`, wash(C.ink, .085), .6 + j % 4 * .18);
    }
    grain(q, wood, .25);
    line(q, wood, wash(C.ink, .35), 2);
  })), 0, 0, W, H);
  faded(c, day, () => {
    c.drawImage(cached("bird-late", () => plate(W, H, q => {
      bloom(q, 20, 240, 491, 380, C.energy, .12, 37);
      bloom(q, 960, 30, 444, 230, C.proton, .08, 92);
    })), 0, 0, W, H);
  });
}

function timeOfDay(c: Pen, t: number, p: Plan) {
  const copy = ease(t, p.copy, .94);
  const label = (x: number, morning: boolean, alpha: number) => {
    faded(c, alpha, () => {
      const sun = mix(C.energy, C.proton, morning ? .14 : .56);
      dot(c, x - 114, 456, 15, sun);
      for (let i = 0; i < 12; i++) {
        c.save();
        c.translate(x - 114, 456);
        c.rotate(i * Math.PI / 6 + t * .045);
        line(c, "M0 -21V-26", sun, 3);
        c.restore();
      }
      say(c, morning ? tr("早上", "Morning") : tr("下午", "Afternoon"), x, 456, { size: 32, weight: 660 });
    });
  };
  label(lerp(242, 716, copy), true, during(t, p.morning, p.many, .29));
  label(242, false, during(t, p.afternoon, p.fall, .29));
}

type Score = { x: number; y: number; gap: number; step: number };
const solo = { x: 553, y: 250, gap: 81, step: 44 };
const left = { x: 78, y: 108, gap: 79, step: 32 };
const right = { ...left, x: 552 };

function staff(c: Pen, s: Score) {
  for (const j of [-1, 0, 1]) {
    line(c, `M${s.x - 28} ${s.y + s.step * j}h${4 * s.gap + 56}`, wash(C.ink, .41), 1.5);
  }
}

type Place = { x: number; y: number; w: number };

function glass(b: Place, pitch = 0) {
  const z = b.w / 320;
  return { x: b.x + z * (dial.x - 4), y: b.y + z * (dial.y - pitch * dial.step), r: z * 9 };
}

function traceGlass(c: Pen, b: Place, k: number) {
  const z = b.w / 320, rim = new Path2D();
  rim.arc(b.x + dial.x * z, b.y + dial.y * z, 29 * z, -2.1, 2 * Math.PI - 2.1);
  drawn(c, rim, 183 * z, k, middle, 2.9 * z);
}

const flight = .9;
// Ease the long flight with a broad middle so the note can be followed.
function glide(t: number, start: number, duration: number) {
  return .5 - .5 * Math.cos(Math.PI * clamp((t - start) / duration));
}

// The last head leaves the stave. Its path curves around the beak, ending
// on exactly the same line inside the dial. Nothing else goes in.
function listen(c: Pen, t: number, b: Place, s: Score, start: number, last: number, move: number, pitch: number) {
  const { x, y, step, gap } = s;
  const a = glide(t, move, flight), r = step * .44;
  const end = glass(b, pitch);
  faded(c, during(t, start, move + flight, .42), () => {
    staff(c, s);
    [-1, 0, 1].forEach((v, i) => {
      const k = ease(t, lerp(start, last, i / 3), .36);
      faded(c, k, () => note(c, x + (i + .5) * gap, y - step * v, r * (.68 + .32 * k)));
    });
  });
  if (a >= 1) return;
  const bend = 4 * a * (1 - a);
  const u = lerp(x + 3.5 * gap, end.x, a) + (pitch ? 149 : 0) * bend;
  const v = lerp(y - step * pitch, end.y, a) + (pitch ? 4 : 97) * bend;
  faded(c, ease(t, last, .41), () => note(c, u, v, lerp(r, end.r, a), pitch ? low : middle));
}

const beat = .2;
function answer(c: Pen, t: number, s: Score, pitch: number, start: number, rest: number, from?: Place) {
  const { x, y, gap, step } = s;
  faded(c, ease(t, start, .47), () => staff(c, s));
  const ink = pitch ? low : middle;
  const r = step * .45;
  if (from && t >= start) {
    const pane = glass(from);
    const a = glide(t, start, .65);
    note(c, lerp(pane.x, x, a), lerp(pane.y, y, a) + 28 * Math.sin(a * Math.PI), lerp(pane.r, r, a), ink);
  }
  tune.forEach((v, i) => {
    if (from && !i) return;
    const k = ease(t, i ? rest + (i - 1) * beat : start, .32);
    faded(c, k, () => note(c, x + gap * i, y - step * (i ? v : pitch), r * (.65 + .35 * k), i ? C.ink : ink));
  });
}

function sing(t: number, start: number, rest: number) {
  const beats = [start, rest, rest + beat, rest + 2 * beat, rest + 3 * beat];
  return beats.reduce((n, b) => Math.max(n, during(t, b, b + .43, .09)), 0);
}

function soloist(c: Pen, t: number, p: Plan, b: Place) {
  const hold = Math.min(p.start - flight - .08, p.keep + .56);
  const hear = during(t, p.call, hold + 1.11);
  const stored = t >= hold + flight;
  bird(c, b.x, b.y, b.w, { t, listen: hear, pitch: stored ? 0 : undefined, sing: sing(t, p.start + .24, p.carry) });
  faded(c, during(t, p.one, p.call + .39), () => {
    traceGlass(c, b, ease(t, p.one, .72));
  });
  listen(c, t, b, solo, p.call, p.keep, hold, 0);
}

function compare(c: Pen, t: number, p: Plan, s: Score, pitch: number) {
  faded(c, 1 - ease(t, p.breaks, .5), () => {
    answer(c, t, s, pitch, p.both, p.both + .36);
    const same = during(t, p.same, p.first + .1);
    faded(c, same, () => {
      line(c, `M${s.x + 52} 159v8h290v-8`, C.inkSoft, 2.2);
    });
    const k = ease(t, p.first, .67);
    ring(c, s.x + 4, s.y - pitch * s.step - 13, 28, 45, k, pitch ? low : middle);
  });
}

function meeting(c: Pen, t: number, p: Plan, b: Place) {
  const hear = during(t, p.again, p.alone + 1.16, .55);
  const impact = p.fall + .43;
  const cracked = ease(t, impact, .12);
  const pitch = t < p.alone + .62 ? 0 : t >= p.alone + flight && cracked < .5 ? -1 : undefined;
  const voice = sing(t, p.both, p.both + .36);
  faded(c, 1 - ease(t, p.fall + 1.91, .45), () => {
    // Tip about the front corner of the base until the bill (150, -68)
    // reaches the desk. Only the glass and aerial give way on impact.
    const z = b.w / 320, tip = clamp((t - p.fall) / (impact - p.fall));
    c.translate(b.x + 88 * z, b.y + 111 * z);
    c.rotate(Math.atan2(111 + 68, 150 - 88) * tip ** 2);
    bird(c, -88 * z, -111 * z, b.w, {
      t: Math.min(t, impact), broken: cracked, listen: hear, sing: voice, pitch,
    });
  });
  faded(c, cracked * (1 - ease(t, p.fall + 1.91, .45)), () => {
    // The coil springs clear of the casing, lands on the desk and skips once.
    const air = clamp((t - impact) / .86);
    const hop = clamp((t - impact - .86) / .31);
    c.translate(417 - 167 * air - 20 * hop, 288 - 315 * air + 470 * air ** 2 - 65 * hop * (1 - hop));
    c.rotate(-Math.PI + .89 * (1 - air) - .065 * Math.sin(Math.PI * hop));
    c.scale(.4 + .6 * cracked, 1);
    const coil = new Path2D("M0 0h21");
    for (let i = 0; i < 7; i++) {
      const x = 21 + i * 14;
      coil.bezierCurveTo(x + 22, -59, x - 21, 48, x + 14, 0);
    }
    coil.lineTo(143, 0);
    line(c, coil, C.ink, 6);
    line(c, coil, C.energy, 2.4);
    dot(c, 144, 0, 7, C.ink);
  });
  listen(c, t, b, left, p.again, p.change, p.alone, -1);
  compare(c, t, p, left, -1);
  compare(c, t, p, right, 0);
}

// As on the workbench in sims/tape-machine.ts, the new casing is built
// from the foot upwards. This time the copy also has the note in its glass.
function twin(c: Pen, t: number, p: Plan, b: Place) {
  const made = glide(t, p.copy + .12, .95);
  if (!made) return;
  const y = lerp(426, 142, made);
  c.save();
  if (made < 1) {
    c.beginPath();
    c.rect(510, y, 450, H - y);
    c.clip();
  }
  bird(c, b.x, b.y, b.w, { t, pitch: 0, sing: sing(t, p.both, p.both + .36) });
  c.restore();
  faded(c, during(made, 0, 1, .15), () => {
    line(c, `M528 ${y}H903`, mix(C.energy, C.ink, .34), 2.6);
  });
}

function copies(c: Pen, t: number, p: Plan) {
  const from = Math.max(p.many, p.fall + 1.5);
  const finish = Math.max(p.lost, from + 1.32);
  const flock = cached("hundred-birds", () => plate(90, 58, q => {
    bird(q, 35, 30, 68, { pitch: 0 });
    note(q, 76, 30, 6.5, middle);
  }));
  say(c, tr("100 份", "100 copies"), 480, 42, { size: 39, weight: 690, alpha: ease(t, from) });
  for (let i = 0; i < 100; i++) {
    const col = i % 10, row = Math.floor(i / 10);
    const k = ease(t, lerp(from, finish, i / 99), .42);
    faded(c, k, () => c.drawImage(flock, 28 + col * 91, 63 + row * 46, 86, 55));
  }
}

function birds(c: Pen, t: number, p: Plan) {
  const open = ease(t, p.one, 1.85), pair = ease(t, p.morning, 1.62);
  const b = { x: 449 - 191 * open - 16 * pair, y: 269 + 12 * open + 17 * pair, w: 565 - 111 * open - 110 * pair };
  if (t < p.morning) soloist(c, t, p, b);
  else meeting(c, t, p, b);
  // Let the completed reply stand as the clock turns to morning. It
  // gives up its place only as the second bird is made.
  faded(c, 1 - ease(t, p.copy, .38), () => answer(c, t, solo, 0, p.start, p.carry, b));
  faded(c, 1 - ease(t, p.many, .52), () => twin(c, t, p, { x: 716, y: 298, w: 344 }));
  timeOfDay(c, t, p);
  if (t >= p.many) copies(c, t, p);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  c.drawImage(ground(), 0, 0, W, H);
  desk(c, t, p);
  faded(c, 1 - ease(t, p.show - .47, .84), () => practice(c, t, m));
  faded(c, ease(t, p.show, .87), () => birds(c, t, p));
}
