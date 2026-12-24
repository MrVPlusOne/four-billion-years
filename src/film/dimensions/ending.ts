// The ant takes the same fateful step as in the opening. Then we visit
// each solution in turn, pulling back to see the whole figure at rest.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { track } from "../battery/scale-body";
import { flame } from "../battery/peanut-art";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, ease, faded, lerp, mix, through, wash } from "../kit";
import { oxygen } from "../membrane";
import { heart } from "../replicators/giraffe-art";
import { onStreet } from "./ant-street";
import { bank, forearm, lake, lean, seated } from "./ending-art";
import { dangers } from "./ending-dangers";

const { sin, cos, PI } = Math;
const ivory = mix(C.energy, C.paper, .8), blue = mix(C.membrane, C.ink, .43);
const rose = mix(C.selfish, C.paper, .22), warm = mix(C.energy, C.proton, .53);

function phrases(m: Moments) {
  const r = (zh: string, en: string) => m("recap", zh, en);
  return {
    legs: r("腿要断", "If the legs"), thick: r("得长粗", "they have to be thicker"),
    air: r("氧气飘不进去", "If oxygen"), pipes: r("得修管道", "build pipes"),
    hot: r("太热", "If it gets too hot"), low: r("得把火关小", "turn down the flame"),
    meals: r("吃饭有一顿没一顿", "And if meals"), dial: r("得装上恒温器", "put in a thermostat"),
    spoon: r("那一小勺糖", "that teaspoon of sugar"), watch: r("也有人看着", "is looked after"),
    you: r("你这么大的身子", "That's how a body"), sit: r("坐着", "sit here"),
    rock: m("finale", "一块石头", "A stone"),
  };
}
type Plan = ReturnType<typeof phrases>;

export function paint(c: Pen, t: number, m: Moments) {
  const p = phrases(m);
  if (t >= p.rock) return dangers(c, t, m);
  const street = 1 - ease(t, p.thick, .43);
  if (street < 1) {
    const chest = ease(t, p.air, 1.12), belly = ease(t, p.hot, 1.2);
    const wrist = ease(t, p.meals, 1.75), rest = ease(t, p.you, Math.max(2, p.sit - p.you));
    const zoom = 1.65 - .45 * chest + .64 * belly - .75 * wrist - .25 * rest;
    const x = 560 + 35 * chest + 71 * belly - 174 * wrist + 24 * rest;
    const y = 541 - 190 * chest + 109 * belly - 57 * wrist + 35 * rest;
    lake(c, t, (x - 516) * .23, (y - 438) * .28);
    camera(c, x, y, zoom, () => {
      bank(c);
      seated(c, t, 0, () => {
        faded(c, 1 - ease(t, p.air + .15, .61), () => legs(c, ease(t, p.thick + .12, .6)));
      });
      faded(c, 1 - ease(t, p.hot, .44), () => supply(c, t, p));
      const heat = ease(t, p.hot, .44) * (1 - ease(t, p.meals, .62));
      const low = ease(t, p.low, .8);
      if (heat) flame(c, t, 699, 541, heat * lerp(77, 43, low), heat * (lerp(97, 51, low) + 2.6 * sin(t * 5)));
      faded(c, ease(t, p.dial, .63) * (1 - rest), () => thermostat(c, t, p));
    });
  }
  faded(c, street, () => onStreet(c, t, .96, 1, ease(t, p.legs - 1, 1), t - p.legs));
}

// Hold both shaft lengths and the joint fixed as more bone is laid down.
function legs(c: Pen, thick: number) {
  // In profile the head of the femur turns into the hip. The shin
  // tapers to the ankle, with the fibula just behind it.
  const femur = "M1 -7Q-4 -15 7 -20Q19 -24 33 -14C72 0 157 -9 174 -14L178 -24C188 -49 222 -29 209 -12Q205 -5 193 -5Q187 -2 182 14Q175 24 160 16C113 6 66 12 38 16Q13 27 7 20Q0 17 1 -7Z";
  const tibia = "M7 -21C16 -26 28 -17 49 -14C98 -6 161 -9 179 -12Q193 -16 197 -8L193 8Q186 13 175 10C126 6 58 5 29 14Q15 19 5 17Q-3 10 7 -21Z";
  const fibula = "M15 -29Q25 -34 35 -27Q135 -19 189 -22Q206 -21 206 -16Q203 -8 190 -15Q135 -13 49 -19Q31 -22 23 -19Q11 -21 15 -29Z";
  function bone(d: string) {
    const p = new Path2D(d);
    fill(c, p, ivory);
    c.save(); c.clip(p);
    line(c, p, wash(warm, .28), 10);
    for (let i = 0; i < 8; i++) {
      line(c, `M${7 + 2 * i} -18q6 ${6 + i} 14 7M${165 + 2 * i} 17q7 -5 8 -12`, wash(C.ink, .43), .82);
    }
    c.restore();
    line(c, p, mix(C.ink, C.energy, .27), 1.6);
  }
  const width = .32 + .68 * thick;
  c.save();
  c.translate(520, 457); c.rotate(.66); c.scale(1.23, width * 1.21);
  bone(femur);
  c.restore();
  c.save();
  c.translate(512, 461); c.rotate(2.16); c.scale(1.1, width);
  bone(fibula); bone(tibia);
  c.restore();
  const cap = new Path2D("M493 446Q500 434 511 437Q516 442 509 448L499 455Q491 457 493 446");
  fill(c, cap, ivory); line(c, cap, C.inkSoft, 1.6);
}

// One branch towards the leg, another towards the wrist.
const leg = {
  path: new Path2D("M668 411Q745 428 743 528Q742 579 698 573C631 563 540 406 501 496L407 635"),
  twigs: new Path2D("M743 529Q762 553 757 599M733 561Q739 596 710 636M697 573Q685 573 677 615M623 525Q630 558 652 566M556 473L527 439M487 516Q482 553 457 583M433 596L434 620"),
  length: 665,
};
const wrist = {
  path: new Path2D("M668 407Q641 392 628 434L567 509Q552 520 438 535"),
  twigs: new Path2D("M628 434Q616 428 606 453M605 461Q584 471 571 491M550 515L521 508M519 523L499 539"),
  length: 310,
};
const windpipe = "Q579 237 589 270Q593 300 627 328L679 388";
const breath = "M537 259" + windpipe;
const inhale = track("M361 279C448 255 489 288 537 259" + windpipe);

function supply(c: Pen, t: number, p: Plan) {
  if (t < p.air) return;
  const open = ease(t, p.pipes, .54), now = t - p.pipes;
  faded(c, open, () => {
    vessel(c, t, now - .09, leg);
    // The forearm covers the artery in the leg.
    c.save(); lean(c, t);
    forearm(c);
    c.restore();
    vessel(c, t, now - .16, wrist);
    c.save();
    c.translate(679, 378);
    c.scale(1 + .041 * sin(t * 1.7), 1 + .06 * sin(t * 1.7));
    c.drawImage(cached("lung", lung), -61, -35, 132, 117);
    const tree = "M0 9L-23 27L-33 52M-21 26L-38 29M-26 36L-43 47M-24 28L-13 42M0 9L26 32L45 42M22 29L32 55M25 32L26 14M31 52L49 59M17 23L9 42";
    const finer = "M-12 21L-18 6L-31 11M-18 6L-16 -10M-23 26L-31 16M-24 28L-12 29L-9 35M-36 42L-34 34M-18 6L-10 -2M26 22L16 10L14 -4M26 18L32 17M37 38L38 25M45 42L48 36M33 53L27 62M9 42L17 53M9 42L5 55M30 48L40 47";
    line(c, finer, blue, 2.35);
    line(c, finer, C.water, 1.2);
    line(c, tree, blue, 5.2);
    line(c, tree, C.water, 2.4);
    c.restore();
    line(c, breath, blue, 10);
    line(c, breath, C.water, 6);
    heart(c, 657, 427, 44, t);
  });
  faded(c, ease(t, p.air, .5), () => {
    for (let i = 0; i < 5; i++) {
      const u = ((t - p.air) * .32 + i * .133) % 1;
      const v = u * (.52 + .48 * open);
      const [x, y] = inhale(v);
      faded(c, clamp(10 * u) * clamp(12 * (1 - u)), () => {
        oxygen(c, x, y + (1 - open) * 6 * sin(t + i * 3), 6.6 - 4 * v, { angle: i + 1.8 * t });
      });
    }
  });
}

function vessel(c: Pen, t: number, age: number, { path, twigs, length }: typeof leg) {
  const k = ease(age, 0, .79);
  drawn(c, path, length, k, C.ink, 8.6);
  drawn(c, path, length, k, rose, 6.2);
  faded(c, ease(age, .53, .55), () => {
    line(c, twigs, wash(C.ink, .73), 4.1);
    line(c, twigs, rose, 2.6);
  });
  faded(c, ease(age, .78, .5), () => {
    c.setLineDash([4, 35]);
    c.lineDashOffset = -t * 44;
    line(c, path, ivory, 4.8);
  });
}

function lung() {
  return plate(132, 117, c => {
    c.translate(61, 35);
    const lung = new Path2D("M-12 -23C-40 -15 -62 56 -52 69Q-16 57 2 66Q43 84 57 70C68 21 10 -46 -12 -23Z");
    fill(c, lung, mix(rose, C.paper, .61));
    c.save();
    c.clip(lung);
    bloom(c, 28, 53, 42, 51, rose, .76, 25);
    bloom(c, -27, 46, 29, 32, C.selfish, .53, 9);
    line(c, "M-15 2Q0 39 54 70", wash(C.selfish, .64), 1.2);
    grain(c, lung, .53);
    c.restore();
    line(c, lung, mix(C.selfish, C.ink, .55), 1.9);
  });
}

function thermostat(c: Pen, t: number, p: Plan) {
  const out = ease(t, p.you, 2.3);
  const x = 271 + 12 * out, y = 453 - 42 * out;
  const r = lerp(98, 80, out);
  line(c, `M${x} ${y}L396 481L441 535`, C.ink, 4.2);
  line(c, `M${x} ${y}L396 481L441 535`, ivory, 2.3);
  dot(c, 441, 535, 7, C.ink);
  dot(c, 441, 535, 5, C.energy);
  c.save();
  c.translate(x, y); c.scale(r / 100, r / 100);
  c.drawImage(cached("dial", () => plate(210, 210, face)), -105, -105, 210, 210);
  const swing = through(t, [p.dial, .97], [p.spoon, -.81], [p.watch + .55, 0]) + .046 * sin(3.1 * t);
  c.save();
  c.translate(0, 8); c.rotate(swing);
  fill(c, "M-6 7L-1 -82H1L6 7Z", C.ink);
  dot(c, 0, 0, 10, C.ink); dot(c, 0, 0, 5, C.energy);
  c.restore();
  faded(c, ease(t, p.spoon, .52), () => c.drawImage(cached("sugar", () => plate(154, 56, teaspoon)), -74, 18, 154, 56));
  c.restore();
}

function face(c: Pen) {
  c.translate(105, 105);
  const rim = oval(0, 0, 99);
  fill(c, rim, mix(C.machine, C.paper, .37));
  bloom(c, 17, 37, 64, 52, C.machine, .42, 3);
  grain(c, rim, .46);
  line(c, rim, blue, 3.2);
  fill(c, oval(0, 0, 89), C.paper);
  line(c, oval(0, 0, 89), C.ink, 1.9);
  for (const [a, b, ink] of [[-1.25, -.29, C.membrane], [-.29, .29, C.ok], [.29, 1.25, C.selfish]] as const) {
    const arc = new Path2D();
    arc.arc(0, 8, 78, a - PI / 2, b - PI / 2);
    line(c, arc, ink, 11);
  }
  for (let i = -8; i <= 8; i++) {
    const a = i * .15, len = i % 2 ? 61 : 55;
    line(c, `M${len * sin(a)} ${8 - len * cos(a)}L${68 * sin(a)} ${8 - 68 * cos(a)}`, C.ink, i % 2 ? 1.6 : 2.6);
  }
}

function teaspoon(c: Pen) {
  const spoon = "M9 28L55 28Q93 24 132 14C146 11 149 24 137 25L64 32Q36 62 9 28Z";
  fill(c, spoon, mix(C.machine, C.paper, .36));
  line(c, spoon, blue, 2.4);
  line(c, "M18 32Q30 44 50 37M88 26L134 18", C.paper, 2.2);
  const rand = brushRandom(41);
  for (let i = 0; i < 70; i++) {
    const x = rand() * 46 - 23;
    dot(c, 36 + x, 25 - rand() * Math.max(0, 17 - .61 * Math.abs(x)), 2.8, i % 5 ? C.energy : warm);
  }
  line(c, "M12 29H61", C.ink, 1.9);
}
