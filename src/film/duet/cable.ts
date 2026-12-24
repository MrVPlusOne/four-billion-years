// Two shores, one score. The distant choirs keep exactly the same clock
// through the approach, the discovery and the silence that follows it.
import { tr } from "../../i18n";
import type { Moments } from "../film";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, clamp, drawn, during, ease, faded, lerp, mix, say, wash } from "../kit";
import { pool, resident } from "../replicators/soup-art";
import { bird, note } from "./bird-art";
import { spanner } from "./islands-art";
import { tune } from "./bird-practice";
import { channel, copper, current, foreground, shore, strait } from "./cable-coast";
import { footing, gust, platform, screw, tower } from "./cable-tower";

const gold = mix(C.energy, C.paper, .58), dark = mix(C.ink, C.membrane, .22);
const green = mix(C.ok, C.ink, .28);

function timing(m: Moments) {
  const a = (zh: string, en: string) => m("cable", zh, en);
  const b = (zh: string, en: string) => m("tower", zh, en);
  return {
    start: m("cable"), choirs: a("把两队鸟", "Put two choirs"), wire: a("靠一根线", "with a wire"),
    hear: a("听得见对方", "hear each other"), years: a("几千年了", "For thousands"),
    sing: a("两边唱着", "both sides have sung"), breath: a("连换气", "They even breathe"),
    day: a("有一天", "One day"), climb: a("有人爬上塔", "somebody climbs"),
    torn: a("线早就断了", "The wire is broken"), yearsGone: a("断了多少年", "It's been broken"),
    sheet: a("都是谱子上的", "what was on the sheet"),
    mend: m("tower"), change: b("又来一个麻烦", "there's a new problem"),
    bolt: b("塔上有颗螺丝", "a loose screw"), loose: b("松了", "loose screw"), up: b("谁上去修", "Whoever climbs"),
    time: b("谁就耽误工夫", "loses time"), chicks: b("少养一只", "raises one fewer"),
    fixed: b("可修好了", "But once it's fixed"), others: b("没上去的", "the families that didn't climb"),
    clear: b("听得一样清楚", "can hear just as well"), generation: b("所以一代一代", "So generation by generation"),
    fewer: b("越来越少", "fewer and fewer"), familiar: b("这种事", "You've seen this"),
    first: b("第一集里", "In episode one"), multiply: b("那些光搭便车", "that's how"),
    end: m("islands"),
  };
}
type Timing = ReturnType<typeof timing>;

// Insert a breath between the third and fourth notes. The first rest falls
// on the word "breathe", then the entire phrase repeats, including the gap.
function song(t: number, p: Timing) {
  const beat = clamp((p.breath - p.sing) / 3, .35, .76);
  const phase = t < p.breath ? 3 * clamp((t - p.sing) / (p.breath - p.sing))
    : (3 + (t - p.breath) / beat) % 7;
  const active = (i: number) => during(phase, i, i + 1, .25);
  const sing = ease(t, p.sing, .25) * Math.max(...[0, 1, 2, 4, 5].map(active));
  return { phase, sing };
}

function melody(c: Pen, t: number, p: Timing, x: number, y: number) {
  const { phase } = song(t, p);
  const page = ease(t, p.sheet, .55);
  c.save(); c.translate(x, y);
  faded(c, page, () => {
    const d = "M-30 -79Q67 -71 155 -78T284 -74V50Q221 44 143 50T-30 48Z";
    fill(c, d, C.paper);
    line(c, d, C.inkSoft, 1.9);
    for (const h of [-26, -13, 0, 13, 26]) line(c, `M-21 ${h}H285`, wash(dark, .47), 1);
  });
  const light = mix(gold, C.ink, page);
  const points = [0, 52, 104, 210, 262];
  const start = p.sing, gap = (p.breath - start) / 3;
  const heard = (i: number) => ease(t, i < 3 ? start + i * gap : p.breath + (i - 2) * clamp(gap, .35, .76), .34);
  for (const [i, pitch] of tune.entries()) {
    const n = i > 2 ? i + 1 : i;
    const h = -26 * pitch, hit = during(phase, n, n + 1.1, .36);
    faded(c, heard(i), () => {
      if (i !== 0 && i !== 3) {
        const path = `M${points[i - 1]} ${-26 * tune[i - 1]}q26 ${(h + 26 * tune[i - 1]) * .5 + 7} 52 ${h + 26 * tune[i - 1]}`;
        line(c, path, light, 3.2 * (1 - .96 * page));
      }
      note(c, points[i], h, 10.5 + hit * 4, mix(light, mix(C.paper, copper, page), hit));
    });
  }
  const breath = during(phase, 3, 4, .27);
  faded(c, ease(t, p.breath, .3) * (.55 + breath * .45), () => {
    c.translate(157, -11 - breath * 6); c.scale(1 + breath * .22, 1 + breath * .22);
    fill(c, "M-8 15Q4 3-2 -3C-14 -8-5 -23 6 -14Q19 0-8 15Z", light);
  });
  c.restore();
}

function banks(c: Pen, t: number, p: Timing, close: number) {
  const age = ease(t, p.years, 2.4), out = ease(t, p.change, 1.28);
  const { sing } = song(t, p);
  c.save();
  strait(c, t, age, close);
  faded(c, 1 - out, () => {
    for (const side of [1, -1]) {
      c.save();
      if (side < 0) { c.translate(960, 0); c.scale(-1, 1); }
      // Set both headlands back from the broad central channel.
      c.save(); c.translate(-85, 0);
      shore(c, side, age);
      c.restore();
      if (side < 0) {
        c.save(); c.translate(12, 81.4); c.scale(.22, .22);
        tower(c, age, ease(t, p.wire), 0, 1, 0);
        screw(c, t, 0, 0);
        c.restore();
      }
      const reply = during(t, p.hear, p.years + .49, .4);
      for (const [i, [x, y, w]] of [[82, 262, 94], [164, 296, 107], [245, 329, 114]].entries()) {
        const k = ease(t, p.choirs + .19 * i, .7);
        faded(c, k, () => {
          c.translate(x, y - w * 111 / 320 + 9 * (1 - k));
          c.scale(w / 320, w / 320);
          bird(c, 0, 0, 320, { t: p.start + i, sing, listen: reply });
          // A hinged brass-edged wing comes to rest with the bill.
          c.save(); c.rotate(.51 * sing);
          const wing = "M-6-15Q-53-11-126 44Q-86 58-12 23Q4 15-6-15Z";
          fill(c, wing, mix(C.ok, dark, .71)); line(c, wing, dark, 4);
          line(c, "M-113 42Q-61 29-12-4M-80 42L-12 11", gold, 3);
          dot(c, -7, 1, 9, copper);
          c.restore();
          if (i === 2) faded(c, sing, () => {
            line(c, "M171 -82q25 17 15 49m11 -68q38 30 24 79", dark, 8);
          });
        });
      }
      c.restore();
    }
    const route = channel(close);
    const laid = ease(t, p.wire, Math.max(.85, p.hear - p.wire));
    drawn(c, route, 1280, laid, C.ink, 14);
    drawn(c, route, 1280, laid, copper, 9);
    drawn(c, route, 1280, laid, gold, 2.4);
    faded(c, during(t, p.hear, p.years + .29, .25), () => current(c, ease(t, p.hear, p.years - p.hear + .22)));
    const hush = during(t, p.torn - .23, p.yearsGone + .42, .46);
    faded(c, 1 - .49 * hush, () => {
      melody(c, t, p, 172, 111 - close * 62);
      melody(c, t, p, 526, 111 - close * 62);
    });
  });
  c.restore();
}

function overlook(c: Pen, t: number, p: Timing) {
  // Pass the foot of the tower before the climber reaches the joint.
  const close = ease(t, p.day, .70 * (p.torn - p.day));
  banks(c, t, p, close);
  const stand = ease(t, p.change, 1.36);
  faded(c, close * (1 - stand), () => c.drawImage(cached("end-light", () => plate(492, 510, q => {
    // A break in the clouds separates the close copper from distant rock.
    for (let j = 0; j < 11; j++) {
      bloom(q, 285, 259, 114 - j * 6, 163 - j * 11, j < 8 ? C.paper : gold, .055, 13 + j);
    }
  })), 0, 0, 492, 510));
  faded(c, stand, () => foreground(c));
  const wind = ease(t, p.loose, .48), down = ease(t, p.time, .65);
  const loose = wind * (1 - down);
  gust(c, t, loose);
  c.save();
  const top = lerp(81.4, 17, close), z = lerp(.22, 1, close);
  c.translate(12 * (1 - close), top);
  c.scale(z, z);
  if (close < .64) faded(c, ease(close, 0, .12), () => footing(c));
  const mend = ease(t, p.mend, .75);
  tower(c, ease(t, p.years, 2.6), ease(t, p.wire, .52), ease(t, p.torn, .58), mend, stand);
  screw(c, t, loose, down, ease(t, p.bolt, .66));
  // Measure the lift in screen space until the camera settles. Otherwise
  // the last part of the move makes a climbing bird look like it falls.
  const up = ease(t, p.climb, p.torn - p.climb + .12);
  const lift = (lerp(759, 387, up) - top) / z;
  const family = ease(t, p.generation, .61);
  const rise = ease(t, p.up, p.time - p.up);
  const descend = ease(t, p.time + .47, Math.max(.62, p.chicks - p.time - .38));
  const y = lift - 31 * stand - 55 * rise - 11 * descend;
  const w = 266 - 56 * stand;
  const hear = ease(t, p.clear, .47);
  faded(c, ease(t, p.climb, .4) * (1 - family), () => {
    platform(c, y, 212);
    const perch = 118 + rise * (23 * down - 13) * (1 - descend);
    const grip = rise * (1 - descend);
    c.save();
    c.translate(perch, y - w * 111 / 320);
    c.scale(w / 320, w / 320);
    // Replace the near foot as it lifts off the plinth.
    if (grip) {
      c.beginPath();
      c.rect(-177, -157, 351, 279);
      c.rect(21, 95 - 35 * grip, 45, 35 * grip);
      c.clip("evenodd");
    }
    bird(c, 0, 0, 320, { t, listen: hear, pitch: hear > .5 ? 1 : undefined });
    c.restore();
    faded(c, grip, () => {
      // The foot closes on the spanner. Its ring turns around the screw.
      const angle = 2.14 - .55 * down, u = 250 + 143 * Math.cos(angle), v = 109 + 143 * Math.sin(angle);
      const leg = `M${perch + 23} ${y - 37}L${perch + 52} ${y - 20}L${u} ${v}`;
      line(c, leg, dark, 15); line(c, leg, copper, 10);
      dot(c, perch + 52, y - 20, 9, gold);
      c.save(); c.translate(250, 109); c.rotate(angle);
      for (const [color, width] of [[dark, 22], [C.water, 16], [C.machine, 6]] as const)
        line(c, "M31 0H157", color, width);
      for (const [color, width] of [[dark, 15], [C.water, 10]] as const) {
        const ring = new Path2D(); ring.arc(0, 0, 32, 0, 2 * Math.PI);
        line(c, ring, color, width);
      }
      for (const x of [134, 145, 156]) {
        line(c, `M${x} 11q-9-7 0-22`, dark, 10);
        line(c, `M${x} 11q-9-7 0-22`, C.energy, 6);
      }
      c.restore();
    });
  });
  c.restore();
  faded(c, stand * (1 - family), () => {
    branch(c, 290, 603);
    c.translate(704, 0); c.scale(-1, 1);
    bird(c, 0, 217, 210, { t: t + .9, listen: hear, pitch: hear > .5 ? 1 : undefined });
  });
  faded(c, stand * (1 - family), () => families(c, t, p));
  faded(c, family, () => generations(c, t, p));
  say(c, tr("举个例子", "An example"), 899, 50,
    { size: 24, align: "right", weight: 620, alpha: ease(t, p.time) });
}

function branch(c: Pen, y: number, tip: number) {
  const wood = cached("perch", () => plate(415, 105, q => {
    q.translate(415, 77);
    const limb = new Path2D("M8 -29Q-43 -26-86 -7L-103 -2Q-190 0-304 -1L-338 -23L-343 -17L-322 -1L-363 2L-351 8L-248 12Q-208 13-173 21L-138 18L-86 21L8 8Z");
    fill(q, limb, mix(C.ink, copper, .31));
    q.save(); q.clip(limb);
    bloom(q, -251, -3, 102, 14, copper, .63, 92);
    bloom(q, -51, -13, 113, 18, gold, .27, 32);
    grain(q, limb, .67); q.restore();
    line(q, limb, dark, 1.8);
    for (let i = 0; i < 5; i++) line(q, `M-292 ${3 + i}C-184 3-110 ${i * 7}-3 ${i * 7 - 25}`, wash(gold, .47), .83);
    for (const [x, h, r] of [[-333, -17, -1.88], [-339, -21, -.74], [-26, -5, -1], [-35, -8, -1.85], [-42, -8, .57]]) {
      q.save(); q.translate(x, h); q.rotate(r);
      const leaf = new Path2D("M0 0C-15 -12-7 -27-2 -40Q17 -20 0 0Z");
      fill(q, leaf, mix(C.ok, C.energy, .35));
      fill(q, "M0 0Q-2 -14-2 -40Q17 -20 0 0Z", wash(dark, .34));
      line(q, leaf, green, 1.3);
      line(q, "M0 0L-2 -35M-7 -13L-1 -9L6 -17M-7 -22L-1 -17L6 -26M-5 -28L-2 -24L3 -31", gold, .67);
      grain(q, leaf, .7); q.restore();
    }
  }));
  const width = 415 * (960 - tip) / 360;
  c.drawImage(wood, 960 - width, y - 77, width, 105);
}

function nest() {
  return cached("wire-nest", () => plate(408, 136, c => {
    const bowl = new Path2D("M15 30Q203 74 393 30Q360 126 202 121Q51 122 15 30Z");
    const reed = mix(C.energy, C.ink, .48);
    fill(c, bowl, reed);
    c.save(); c.clip(bowl);
    bloom(c, 73, 50, 143, 41, gold, .62, 8);
    bloom(c, 323, 96, 116, 32, dark, .47, 9);
    grain(c, bowl, .7);
    c.restore();
    const rand = brushRandom(31);
    for (let i = 0; i < 66; i++) {
      const side = i % 2 ? -1 : 1;
      const d = rand(), x = 204 - side * (193 - 86 * d), h = 20 + d * 68 + rand() * 20;
      const curve = `M${x} ${h}q${side * 107} ${17 + rand() * 47} ${side * (143 + 104 * rand())} ${rand() * 25 - 10}`;
      line(c, curve, C.inkSoft, 4);
      line(c, curve, i % 3 ? copper : gold, 2.1);
    }
    line(c, bowl, C.ink, 1.6);
    for (let j = 0; j < 21; j++) {
      const x = 12 + rand() * 373, bend = rand() * 50 - 25;
      line(c, `M${x} ${62 + 26 * rand()}q${bend} ${-16 - 19 * rand()} ${bend + 6} -53`, reed, 1.35);
    }
  }));
}

function families(c: Pen, t: number, p: Timing) {
  const young = ease(t, p.chicks + .26, .49);
  say(c, tr("少 1 只", "One fewer"), 458, 425, { size: 33, weight: 690, color: green, alpha: young });
  for (const [x, n] of [[209, 2], [714, 3]]) {
    const dir = n === 2 ? 1 : -1;
    for (let j = 0; j < n; j++) {
      const born = p.chicks + j * .19;
      const show = ease(t, born, .49);
      faded(c, show, () => {
        c.translate(x - (n === 2 ? 26 : 0) + (j - (n - 1) * .5) * 113, 344 + 34 * (1 - show));
        c.scale(dir, 1);
        bird(c, 0, 0, 112, { t: t + j + n });
      });
    }
    c.drawImage(nest(), x - 204, 343, 408, 136);
    faded(c, young, () => {
      dot(c, x, 429, 34, dark);
      dot(c, x, 429, 31, C.paper);
      say(c, String(n), x, 427, { size: 44, weight: 740, halo: false, color: n === 2 ? green : C.selfish });
    });
  }
  const signal = during(t, p.fixed, p.generation + .32, .46);
  faded(c, signal, () => {
    const fly = ease(t, p.fixed, p.others - p.fixed);
    const share = ease(t, p.others, p.clear - p.others + .16);
    const ink = mix(C.membrane, C.ink, .35);
    // A single sound from the horn reaches both receivers on the same beat.
    faded(c, 1 - ease(t, p.clear, .27), () => {
      const x = lerp(236, 441, fly), y = lerp(59, 109, fly) - 52 * Math.sin(share * Math.PI);
      for (const side of [-1, 1]) {
        if (side > 0 && !share) continue;
        const u = x + (side === 1 ? 264 : -308) * share;
        note(c, u, y + 18, 16, C.paper);
        note(c, u, y + 18, 13.6, ink);
      }
    });
    faded(c, ease(t, p.clear, .35), () => {
      for (const u of [138, 700]) {
        const arcs = `M${u - 18} 115q-15 14 0 28m36 0q15 -14 0 -28`;
        line(c, arcs, C.paper, 8.6);
        line(c, arcs, ink, 3.4);
        dot(c, u, 129, 9.3, C.paper);
        dot(c, u, 129, 6.4, ink);
      }
    });
  });
}

function generations(c: Pen, t: number, p: Timing) {
  foreground(c);
  const age = 3 * clamp((t - p.generation - .79) / (p.familiar - p.generation + .08));
  const number = [5, 3, 1, 0][Math.round(age)];
  say(c, tr("肯爬塔的", "Climbers"), 480, 86, { size: 34, weight: 660 });
  say(c, number + " / 12", 480, 155, { size: 65, weight: 720, color: green });
  for (let i = 0; i < 12; i++) {
    const x = 124 + 142 * (i % 6), y = i < 6 ? 266 : 408;
    const lost = i < 5 ? ease(age, [2.25, 1.25, 1.25, .25, .25][i], .55) : 1;
    bird(c, x, y, 138, { t: t + i, pitch: 1 });
    faded(c, 1 - lost, () => spanner(c, x + 44, y - 3, .37, 1.13));
  }
}

function recall(c: Pen, t: number, p: Timing) {
  c.save(); c.translate(480, 265);
  pool(c);
  const k = clamp((t - p.multiply) / (p.end - p.multiply - .86));
  for (const row of [-1, 0, 1]) {
    const x = -153 + 34 * Math.abs(row), y = row * 98 + Math.sin(t + row) * 4;
    resident(c, "helper", x, y, 43, .2 + .8 * ((t * .7 + row + 1) % 1));
    const go = (t * .82 + .28 * row + 1) % 1;
    const trail = `M${x + 47} ${y}h${-x - 66}`;
    line(c, trail, green, 3);
    dot(c, lerp(x + 47, -19, go), y, 6, C.energy);
  }
  for (const [i, [x, y]] of [[23, 0], [29, -101], [32, 98], [130, -10], [128, 94], [131, -109], [228, 49], [227, -56]].entries()) {
    const show = i ? ease(k, i * .092, .25) : 1;
    if (show) resident(c, "rider", lerp(23, x, show), y * show, 39 * show, k);
  }
  c.restore();
  say(c, tr("干活", "Workers"), 96, 258, { size: 26, weight: 660, color: green });
  say(c, tr("搭便车", "Free riders"), 852, 258, { size: 26, weight: 660, color: C.selfish, alpha: ease(t, p.multiply) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = timing(m);
  const flashback = ease(t, p.first, .73);
  if (flashback < 1) {
    const wide = ease(t, p.start, p.choirs - p.start);
    camera(c, 480, 270, 1.09 - .09 * wide, () => overlook(c, t, p));
  }
  faded(c, flashback, () => recall(c, t, p));
}
