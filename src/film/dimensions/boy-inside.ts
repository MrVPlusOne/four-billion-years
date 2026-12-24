import { tr } from "../../i18n";
import { brushRandom, dot, fill, line, plate, type Pen } from "../../sims/illustration";
import { drop } from "../battery/oxygen-art";
import { track } from "../battery/scale-body";
import { capillary, redBloodCell } from "../cells";
import type { Moments } from "../film";
import { C, W, H, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { glucose } from "../molecules";
import { pantry } from "./boy-pantry";
import { jug, stain } from "./boy-ward";

const blue = mix(C.membrane, C.ink, .32), wine = mix(C.selfish, C.ink, .43);
const rose = mix(C.selfish, C.paper, .39), slate = mix(C.machine, C.ink, .47);
const { sin } = Math;

export function vessel(c: Pen, t: number, y: number, excess: number, fall: number, extra = 0) {
  c.save();
  c.translate(0, y);
  capillary(c, u => [u * 1060 - 50, 0], 110, { t });
  // Keep the enlarged sugar in the plasma between successive red cells.
  const rand = brushRandom(862);
  for (let i = 0; i < 4; i++) {
    const x = (i * 275 + t * 28) % 1100 - 70;
    redBloodCell(c, x, 7 * sin(t * .8 + i), 89, { t, squeeze: .26, angle: .16 * sin(t + i), alpha: .86 });
    for (let j = 0; j < 15; j++) {
      const col = Math.floor(j / 3), row = j % 3;
      const u = (x + 70 + 68 + col * 35) % 1100 - 70 + 2 * sin(j * 1.61 + t);
      const v = 34 * (row - 1) + 2 * sin(i + j + t) + 2 * rand() - 1;
      const high = ease(excess, rand() * .47, .53) * (1 - ease(fall, rand() * .43, .52));
      const alpha = col === 2 ? extra : (j + i) % 8 === 0 ? 1 : high;
      glucose(c, u, v, 26 + 5 * rand(), { t, alpha });
    }
  }
  c.restore();
}

// Empty contour at the waiting end of the message.
export function missing(c: Pen, x: number, y: number, size: number, t: number) {
  c.save();
  c.translate(x, y + 2 * sin(t * 1.9));
  c.scale(size / 100, size / 100);
  c.setLineDash([7, 6]);
  const d = "M-42-11Q-52-33-30-40Q-15-46-6-31L2-17Q5-13 8-20Q15-43 34-35Q52-29 45-7C65 18 38 45 20 34Q6 50-11 39Q-36 48-39 26Q-57 6-42-11Z";
  fill(c, d, wash(C.paper, .78));
  line(c, d, blue, 3.3);
  c.restore();
}

const artery = "M256-12C249 103 205 142 109 165";
const filtrate = track("M257-46L256-12C249 103 205 142 109 165Q100 194 150 178C190 165 257 149 261 222V405");

function kidney(c: Pen) {
  // The pale pelvis in the notch continues into the ureter.
  stain(c, "M70 58C140 11 221 48 223 116C222 158 181 154 178 191C177 219 204 235 188 274C171 307 131 300 105 277C30 219 11 114 70 58Z",
    rose, C.selfish, 87, 201, 150, 181, wine);
  fill(c, "M186 71C165 50 119 44 77 82Q35 126 74 197C98 241 124 276 158 271C95 232 122 152 186 71Z", wash(wine, .44));
  stain(c, "M123 110Q178 115 195 88C164 126 155 164 195 153C229 144 292 155 292 222V383H229V232C229 187 178 187 164 197Q149 211 155 255Q136 220 137 194L94 196Q183 173 104 146L153 151Q165 134 123 110Z",
    C.paper, C.energy, 240, 288, 55, 187, wine);
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(165, 167); c.rotate(-1.23 + i * .51);
    const x = i === 0 || i === 5 ? 66 : 76;
    fill(c, `M-${x}-13Q-${x + 17} 0 -${x} 15L-31 0Z`, mix(rose, C.proton, .3));
    for (let j = -2; j < 3; j++) line(c, `M-40 0L-${x} ${j * 5}`, wash(wine, .78), .94);
    c.restore();
  }
  line(c, "M204 115C208 60 149 53 119 62M51 148Q47 98 85 72M95 251Q131 295 160 283", wash(C.card, .54), 3);
  line(c, artery, wine, 26);
  line(c, artery, rose, 21);
  line(c, "M122 158C201 137 243 105 251-8", wash(C.card, .54), 3);
}

function leak(c: Pen, t: number, m: Moments) {
  const spill = m("starving", "多得从尿里", "that it spilled");
  const water = m("starving", "还带走了", "and took");
  const thirst = m("starving", "所以他老是渴", "So he was always thirsty");
  const drained = ease(t, thirst, 1.02);
  c.save();
  c.translate(202, 164);
  c.drawImage(cached("kidney", () => plate(320, 384, kidney)), 0, 0, 320, 384);
  const flow = ease(t, water, .71);
  line(c, "M217 171Q261 176 261 223V391", wash(C.membrane, .28 * flow), 49);
  // A file of sugar follows the inlet, bends through the cutaway and
  // passes out into urine. Water joins the same stream on its own phrase.
  for (let i = 0; i < 5; i++) {
    const age = t - spill - .51 * i;
    if (age < 0) continue;
    const u = (age / 2.55) % 1;
    const [x,y] = filtrate(u);
    glucose(c, x - 11 * flow * ease(u, .6, .1), y, 29, { t, alpha: ease(u, 0, .09) });
  }
  faded(c, flow, () => {
    for (let i = 0; i < 6; i++) {
      const u = ((t - water) / 1.82 + i / 6) % 1;
      const [x,y] = filtrate(.41 + .59 * u);
      faded(c, ease(u, 0, .14), () => drop(c, x + 15 * ease(u, .36, .16), y, .25));
    }
  });
  c.restore();
  const style = { size: 24, weight: 630 };
  say(c, tr("肾脏", "Kidney"), 161, 298, { ...style, color: wine });
  say(c, tr("尿", "Urine"), 563, 418, { ...style, alpha: ease(t, spill + .65) });
  faded(c, ease(t, water + .5, .7), () => {
    jug(c, 740, 338, 1.4, .95 * (1 - drained));
  });
}

function liver(c: Pen) {
  const body = "M36 237C39 173 112 97 220 100Q270 94 314 111Q375 121 465 106C471 156 425 206 336 207Q296 229 242 231Q193 229 160 271C125 310 45 324 36 292Z";
  stain(c, body, mix(C.selfish, C.proton, .23), wine, 213, 250, 261, 145, wine);
  c.save();
  c.clip(new Path2D(body));
  fill(c, "M46 300Q105 277 138 250Q184 214 247 214L296 200Q310 176 312 131L322 198Q435 196 459 129Q437 211 337 205Q301 230 231 230Q178 234 157 272Q88 324 46 300", wash(C.ink, .34));
  line(c, "M313 108Q306 153 321 203M45 217Q74 122 210 108M250 106Q304 111 301 133M324 121Q391 134 451 115", wash(C.paper, .71), 2.5);
  const rand = brushRandom(315);
  for (let i = 0; i < 92; i++) {
    const x = 49 + 394 * rand(), y = x < 168 ? 266 - .38 * (x - 50) : 203 - .14 * (x - 168);
    line(c, `M${x} ${y - 14 * rand()}q3 11 1 22`, wash(C.ink, .33), .81);
  }
  c.restore();
  for (const x of [154, 214, 274]) {
    line(c, `M${x} 124q10-18 1-71`, wine, 18);
    line(c, `M${x} 124q10-18 1-71`, rose, 14);
  }
}

function famine(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("starving", zh, en);
  const lost = a("一直没收到", "never got the message"), days = a("就以为", "It took that");
  const pour = a("拼命地", "and it kept pouring"), split = a("身体还一边", "At the same time");
  const more = a("拿去造", "to make still more");
  const right = ease(t, split, .71);
  c.save();
  c.translate(78 + 130 * (1 - ease(t, lost, .92)), 122);
  c.drawImage(cached("liver", () => plate(472, 334, liver)), 0, 0, 472, 334);
  say(c, tr("肝脏", "Liver"), 202, 170, { size: 27, weight: 620, color: C.paper, halo: false });
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) {
      const age = t - pour - i * .14 - j * .71;
      const v = clamp(age / 1.43);
      glucose(c, 154 + i * 60 + 72 * v ** 3, lerp(104, -31, v), 31,
        { alpha: during(age, 0, 1.45, .26), t });
    }
  }
  c.restore();
  faded(c, ease(t, lost, .66) * (1 - right), () => {
    missing(c, 706, 293, 101, t);
    say(c, tr("胰岛素", "Insulin"), 706, 375, { size: 26, weight: 660, color: blue });
    const k = during(t, days, pour + .27, .45);
    line(c, "M298 361L333 396H375", wash(wine, .83 * k), 1.6);
    say(c, tr("没吃东西？", "No food?"), 391, 416, { size: 25, weight: 650, alpha: k });
  });
  faded(c, right, () => dismantle(c, t, split + .44, more));
}

// Follow the loose amino acids into the liver. Sugar leaves the liver on
// the opposite side, instead of coming straight out of a muscle fibre.
function dismantle(c: Pen, t: number, split: number, more: number) {
  const fibre = cached("thread", () => plate(380, 52, p => {
    const d = "M54 10q160-14 339 5v34q-180-12-339 0q-57-12 0-39Z";
    stain(p, d, mix(C.water, C.machine, .39), C.machine, 113, 48, 316, 47, slate);
    p.clip(new Path2D(d));
    for (let j = 0; j < 6; j++) line(p, `M71 ${10 + j * 5}q165-8 310 3`, wash(C.water, .6), 1);
    for (let j = 4; j < 12; j++) line(p, `M${34 * j} 7q-6 17 1 35`, wash(slate, .29), 4);
  }));
  for (let j = -1; j <= 3; j++) {
    const time = t - split - .26 * j;
    const lost = j < 0 || j > 2 ? 0 : clamp(time / (.41 * 7)) * 161;
    c.drawImage(fibre, 590 + lost, 303 + j * 41, 380, 52);
    if (j < 0 || j > 2) continue;
    const y = 331 + j * 41;
    const row = Array.from({ length: 16 }, (_, i): [number, number] => [626 + 23 * i, y - 5 * sin(i * .23)]);
    const bit = (x: number, y: number) => {
      dot(c, x, y, 11.2, wine);
      dot(c, x, y, 9.6, mix(C.selfish, C.proton, .47));
      dot(c, x - 3, y - 3, 3.5, wash(C.paper, .57));
    };
    const n = Math.max(0, Math.min(7, Math.ceil(time / .41)));
    for (const [x, y] of row.slice(n)) bit(x, y);
    for (let i = 0; i < n; i++) {
      const k = ease(time, .41 * i, 1.46);
      if (k === 1) continue;
      const [x, v] = row[i];
      faded(c, 1 - ease(k, .88, .12), () =>
        bit(lerp(x, 363, k), lerp(v, 311, k) + (j - .8) * 43 * sin(Math.PI * k)));
    }
  }
  say(c, tr("肌肉", "Muscle"), 760, 232, { size: 25, weight: 620, color: slate });
  for (let j = 0; j < 4; j++) {
    const k = t - more - .32 * j;
    const a = ease(k, 0, 1.19);
    glucose(c, lerp(361, 273, a), lerp(309, 117, a), 37, { t, alpha: during(k, 0, 1.4, .28) });
  }
}

export function starving(c: Pen, t: number, m: Moments) {
  const s = (zh: string, en: string) => m("starving", zh, en);
  const organ = s("可肝脏那边", "his liver");
  const flood = s("拼命地", "and it kept pouring");
  const food = s("满满一屋子", "in a house full of food");
  const missed = s("有一句话", "one message");
  const turn = ease(t, organ, .76), close = ease(t, food, .85);
  if (close < 1) {
    c.drawImage(ground(), 0, 0, W, H);
    vessel(c, t, 113, 1, 0, ease(t, flood + .85, 1.63));
    faded(c, 1 - turn, () => leak(c, t, m));
    faded(c, turn, () => famine(c, t, m));
  }
  faded(c, close, () => {
    const push = ease(t, food + .47, Math.max(1.7, missed - food));
    camera(c, 480, 270 + 6 * push, 1 + .35 * push, () => {
      const hollow = ease(t, missed, .47);
      pantry(c, t, hollow);
      missing(c, 480, 280, 80, 0);
      faded(c, ease(t, missed, .46), () => {
        say(c, tr("胰岛素", "Insulin"), 480, 338, { size: 21, weight: 680, color: C.ink, halo: false });
      });
    });
  });
}
