// Every falling page is one day for both rooms.
// In reverse the loose leaves settle back on their own pads.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, clamp, ease, faded, lerp, mix, say, wash } from "../kit";
import { dose, leave, steps } from "./baby-home";
import { morning, watcher, windows } from "./baby-art";
import { ash, claret, cloth, night, ochre, silk } from "./wans-art";

const red = mix(C.selfish, claret, .46), blue = mix(C.membrane, night, .24);
const edge = mix(silk, ash, .48);
const face = "M-103 0H103V114Q58 121-10 117L-103 116Z";

function calendar(c: Pen, right: boolean, blank: number, light: number) {
  const pigment = right ? red : blue;
  const ink = mix(pigment, ochre, blank);
  c.drawImage(cached("pad", () => plate(226, 207, q => {
    q.translate(113, 70);
    cloth(q, "M-105-48H105L109 122L106 129H-107Z", edge, ash, 41, 87, 164, 68);
    for (let i = 0; i < 4; i++) line(q, `M-103 ${119 + 2 * i}q167 4 208 0`, silk, 1.2);
    fill(q, face, C.paper); grain(q, new Path2D(face), .061);
    fill(q, "M-103 0H103V7Q0 1-103 11Z", wash(edge, .37));
  })), -113, -70, 226, 207);
  faded(c, light, () => {
    c.clip(new Path2D(face));
    c.translate(0, 33 - 58 * light);
    fill(c, "M-104-30L105 16V69L-104 19Z", wash(silk, .32));
    fill(c, "M-104 26L105 76V103L-104 52Z", wash(silk, .28));
  });
  fill(c, "M-104-51H104V0H-104Z", ink);
  c.drawImage(cached("cloth binding", () => plate(208, 51, q => {
    bloom(q, 182, 50, 61, 39, claret, .16, 68);
    bloom(q, 34, 6, 85, 23, silk, .12, 114);
    grain(q, new Path2D("M0 0H208V51H0Z"), .22);
  })), -104, -51, 208, 51);
  line(c, "M-104-51H104V0H-104Z", night, 1.4);
  line(c, "M-99-5H99", wash(silk, .51), 1.3);
  for (let x = -99; x < 101; x += 6) line(c, `M${x} 1v2`, edge, 1.4);
  for (const x of [-81, 81]) {
    dot(c, x, -32, 7, night);
    const loop = `M${x} -32q2 -33 -6 -33q-6 0-6 13`;
    line(c, loop, night, 8); line(c, loop, silk, 4.6); line(c, loop, C.paper, 1.2);
  }
}

function page(c: Pen, n: number, alpha: number) {
  say(c, String(n), 0, 55, { size: 88, color: C.ink, halo: false, weight: 680, alpha });
}

function leaf(c: Pen, right: boolean, n: number, u: number, ink: number) {
  if (u <= 0 || u >= 1) return;
  const sign = right ? 1 : -1;
  const peel = ease(u, 0, .44), drop = clamp((u - .12) / .88);
  faded(c, 1 - ease(drop, .52, .48), () => {
    c.translate(sign * 237 * (1 - (1 - drop) ** 3), 398 * drop ** 1.8);
    c.rotate(sign * (.16 * peel + .6 * drop));
    c.scale(1 - .39 * peel, 1 - .27 * peel);
    const curl = 48 * peel * (1 - drop);
    const flap = `M-103 ${curl}Q0 ${curl * 1.4} 103 0V114Q12 ${120 - 69 * drop}-103 116Z`;
    fill(c, flap, C.paper); line(c, flap, edge, 1.4);
    c.save(); c.clip(new Path2D(flap));
    c.translate(0, curl * .72); c.scale(1, 1 - .49 * peel);
    page(c, n, ink * (1 - ease(drop, .12, .42)));
    c.restore();
    const turn = `M-103 ${curl}Q0 ${curl * 1.4} 103 0Q48 ${curl * .27}-86 ${curl * .24}Z`;
    fill(c, turn, silk); line(c, turn, edge, 1);
  });
}

export function calendars(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("calendars", zh, en);
  const two = a("有两本日历", "there were two calendars");
  const lab = a("实验室里", "In the lab"), ward = a("病房里", "On the ward");
  const left = a("每撕掉一页", "with every page they tore off");
  const right = a("每撕掉一页，这个孩子", "with every page they tore off, the baby");
  const closer = a("离那种药", "the medicine was a day closer");
  const survive = a("就得再熬一天", "get through another day");
  const feb = a("二月底", "At the end of February"), drip = a("他打上了第一针", "he got his first dose");
  const june = a("六月", "In June"), home = a("他出院", "he went home");
  const today = a("可是现在", "But today"), walk = a("他会走路了", "he can walk");
  const back = a("可把日历翻回第一天", "But turn back to the first page");
  const ask = a("问这些人", "and ask those people");
  const give = a("把往后半年的日子", "give the next half year");
  const yes = a("得他们自己点头", "That was for them to say");
  const reverse = clamp((t - back) / (ask - back - .27));
  const blank = ease(t, ask + 1.31, .71);
  const join = ease(t, ask + 1.05, 1.93);
  const daybreak = .26 * ease(t, ask, give - ask + 1) + .74 * ease(t, give, yes - give + 2.1);
  const turns = [left, closer, right, survive];
  const leaves = turns.map((at, i) => clamp((t - at) / 1.22) * clamp((1 - i * .19 - reverse) / .43));
  // The rewind belongs to the calendars alone. Retire the finished
  // bottle as we return to the morning before the work began.
  const fillVial = turns.reduce((n, at) => n + .15 * ease(t, at + .22, .89), .22);
  const dawn = Math.max(...leaves.map(u => Math.sin(Math.PI * u)));
  const showDose = ease(t, feb, .5), door = ease(t, june, .52);
  const lawn = ease(t, today, .65), rewind = ease(t, back, .44);
  if (showDose === 1 && !rewind) {
    if (door < 1) dose(c, t, ease(t, drip, .62));
    if (lawn < 1) faded(c, door, () => leave(c, clamp((t - home) / (today - home + .24))));
    faded(c, lawn, () => steps(c, t, clamp((t - walk) / (back - walk))));
    return;
  }
  if (join < 1) {
    windows(c, t, 1, 1 - ease(reverse, .39, .61), fillVial, dawn);
    const focus = ease(t, lab) - 2 * ease(t, ward) + ease(t, feb);
    fill(c, "M0 0H480V540H0Z", wash(night, .32 * Math.max(0, -focus)));
    fill(c, "M480 0H960V540H480Z", wash(night, .32 * Math.max(0, focus)));
  }
  faded(c, ease(t, ask, 1.02), () => morning(c, daybreak));
  for (const side of [-1, 1]) {
    const isWard = side === 1;
    const shown = ease(t, two, .68);
    const scale = lerp(.96, 1.44, join);
    faded(c, shown, () => {
      // As the two pads meet, keep the outside half of each.
      c.beginPath(); c.rect(isWard ? 480 : 0, 0, 480, 540); c.clip();
      c.translate(480 + side * 240 * (1 - join), 134 - 2 * join - 14 * (1 - shown));
      c.scale(scale, scale);
      calendar(c, isWard, blank, daybreak);
      const title = isWard ? tr("病房", "The ward") : tr("实验室", "The lab");
      say(c, title, 0, -24, { size: 25, halo: false, color: C.paper, weight: 620,
        alpha: 1 - blank });
      const n = leaves.filter(x => x > 0).length;
      const first = ease(t, ask - .26, .32);
      page(c, n + 1, 1 - ease(first, 0, .5));
      say(c, tr("第一天", "Day one"), 0, 54, {
        size: 40, weight: 670, halo: false, alpha: ease(first, .5, .5) * (1 - blank),
      });
      for (let i = n - 1; i >= 0; i--) leaf(c, isWard, i + 1, leaves[i], 1 - blank);
    });
  }
  faded(c, showDose * (1 - door), () => dose(c, t, ease(t, drip, .62)));
  faded(c, lawn * (1 - rewind), () => steps(c, t, 1));
  say(c, tr("第一天", "Day one"), 480, 210, {
    size: 56, weight: 670, halo: false, alpha: ease(join, .67, .33),
  });
  faded(c, ease(t, ask, 1.7), () => {
    watcher(c, 416, 325, 1.39, false);
    watcher(c, 547, 343, 1.3, true);
  });
}
