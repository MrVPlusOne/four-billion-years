// Escape from a single drug, then the same picture with three in use together.
import { tr } from "../../i18n";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell, virus } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { tree } from "../soup/diffusion-art";
import { lock } from "./locks";
import { walker } from "./patients-art";

function plan(m: Moments) {
  const h = (zh: string, en: string) => m("threedrugs", zh, en);
  return {
    start: h("艾滋病毒", "HIV"), copies: h("也抄得又多", "copies itself"),
    errors: h("又马虎", "makes plenty of mistakes"), untreated: h("没吃药的时候", "Without treatment"),
    billion: h("大约一百亿", "about ten billion"), one: h("只用一种药", "Use one drug"),
    few: h("说不定早就有几个", "there may already be a few"), escape: h("碰巧躲得开", "happen to escape"),
    year: h("一九九六年起", "In nineteen ninety-six"), three: h("三种药一起上", "three drugs at once"),
    all: h("要同时躲开", "Escaping all three"),
    deadly: h("一种要命的病", "And so a deadly disease"), live: h("变成了可以", "became one"),
    end: m("twominutes"),
  };
}
type Beats = ReturnType<typeof plan>;

const ink = mix(C.ink, C.machine, .28), red = mix(C.selfish, C.ink, .17);
const title = { size: 37, weight: 680, halo: false };

// A cutaway of the shared envelope. The conical capsid distinguishes mature
// HIV. A spot of red lets us follow a few different copies through the picture.
function virion(c: Pen, x: number, y: number, size: number, angle: number, marked = false) {
  const tile = cached(marked ? "variant" : "hiv", () => plate(144, 144, p => {
    virus(p, 72, 72, 100);
    p.translate(72, 72);
    const core = new Path2D("M-25-12Q-27-17-20-16L18-22Q28-22 30-5Q33 12 26 16Q23 19 17 17L-21 9Q-26 7-25-12Z");
    const tint = marked ? C.selfish : C.machine;
    fill(p, oval(0, 0, 41), C.water);
    line(p, oval(0, 0, 41), ink, 1.3);
    fill(p, core, tint);
    p.save(); p.clip(core);
    bloom(p, -9, -15, 32, 16, C.card, .37, 71);
    bloom(p, 29, 9, 30, 18, C.ink, .33, 14);
    for (let i = 0; i < 9; i++) {
      line(p, `M${i * 6 - 26} -25q12 24 2 44`, wash(C.paper, .35), .82);
      line(p, `M-26 ${i * 4 - 18}l60 ${i * 2 - 6}`, wash(C.ink, .55), .7);
    }
    grain(p, core, .38);
    p.restore();
    line(p, core, marked ? red : C.ink, 1.9);
    if (marked) line(p, oval(0, 0, 36), C.selfish, 6);
  }));
  c.save(); c.translate(x, y); c.rotate(angle);
  const d = 1.44 * size;
  c.drawImage(tile, -d / 2, -d / 2, d, d);
  c.restore();
}

const edge = (y: number) => 241 - .00176 * (y - 300) ** 2;

function swarm(c: Pen, t: number, p: Beats) {
  const rand = brushRandom(4213);
  const dt = t - p.copies;
  for (let i = 0; i < 206; i++) {
    const depth = (.08 + i / 206) ** 2;
    const age = dt - 9.3 * rand(), speed = 86 + 67 * rand();
    const y = 150 + rand() * 379, slope = (rand() - .53) * 27;
    const angle = rand() * 6, size = 11 + 25 * depth + 8 * rand();
    if (age < 0) continue;
    const x = edge(y) + speed * age;
    if (x > 1004) continue;
    const v = y + age * slope + 9 * Math.sin(.9 * t + i);
    const alpha = (.16 + depth * .69) * ease(age, 0, .47) * ease(v, 85, 95);
    faded(c, alpha, () => virion(c, x, v, size, angle + .2 * age, i % 13 === 1 && age < t - p.errors));
  }
}

const first = 474;
const drugs = [C.membrane, C.ok, C.energy];

function tablet(c: Pen, x: number, y: number, i: number) {
  c.drawImage(cached("tablet-" + i, () => plate(108, 100, p => {
    const tint = drugs[i], rim = mix(tint, C.ink, .42);
    p.translate(54, 50); p.rotate(-.59);
    const pill = new Path2D();
    if (i === 1) pill.arc(0, 0, 29, 0, Math.PI * 2);
    else pill.roundRect(-41, -19, 82, 38, i ? 10 : 19);
    fill(p, pill, C.paper);
    p.save(); p.clip(pill);
    if (!i) fill(p, "M0-22H44V22H0Z", tint);
    else fill(p, pill, mix(tint, C.paper, .28));
    bloom(p, 8, 17, 42, 16, rim, .27, 41);
    bloom(p, -15, -15, 27, 11, C.card, .48, 74);
    grain(p, pill, .37);
    line(p, "M0-31V31", rim, i ? 3.6 : 2);
    line(p, "M2-31V31", wash(C.card, .73), 1.6);
    p.restore();
    line(p, pill, rim, 2.2);
  })), x - 54, y - 50, 108, 100);
}

function treatment(c: Pen, t: number, p: Beats) {
  const one = ease(t, p.one, .58);
  faded(c, one, () => {
    line(c, "M474 126V540", ink, 25);
    line(c, "M474 126V540", C.membrane, 21);
    line(c, "M468 126V540", wash(C.card, .47), 2);
    tablet(c, first, 119, 0);
  });
  say(c, tr("一种药", "One drug"), first, 53, { ...title, color: ink, alpha: one });

  // The ordinary copies reach the first barrier and fade in place.
  const rand = brushRandom(631);
  for (let i = 0; i < 36; i++) {
    const age = t - p.one + .59 - .34 * i, y = 172 + 143 * (i * 2 % 3) + rand() * 15;
    const d = 26 + rand() * 18, v = 1.33 + .64 * rand();
    if (age <= 0 || age > v + .92) continue;
    const x = lerp(edge(y), first - .67 * d - 11, clamp(age / v));
    faded(c, during(age, 0, v + .92, .52), () => virion(c, x, y + 5 * Math.sin(i + t), d, i + .31 * age));
  }

  for (const i of [0, 1]) {
    const y = 248 + i * 144 + 5 * Math.sin(2 * t + i), age = t - p.few - .31 * i;
    const across = clamp(age / (p.escape - p.few + .29));
    const free = clamp((age - (p.escape - p.few + .29)) / 1.7);
    const x = lerp(edge(y), first + 37, across) + (1 - (1 - free) ** 2) * (236 - i * 98);
    faded(c, ease(age, 0, .45) * (1 - ease(t, p.three - .63, .57)), () => virion(c, x, y, 59, -.6 + .4 * age, true));
  }
}

// The same marked copy that got past one drug stays caught by the
// other two. The three symbols act together, around a single virion.
function together(c: Pen, t: number, p: Beats) {
  const three = ease(t, p.three, .27);
  const escaped = ease(t, p.all, .61);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  say(c, "1996", 122, 56, { ...title, size: 39 });
  say(c, tr("三种药一起用", "Three drugs together"), 480, 56, { ...title, color: ink, alpha: three });
  const x = 480, y = 284 + 3 * Math.sin(t);
  virion(c, x, y, 249, -.28, false);
  faded(c, escaped, () => virion(c, x, y, 249, -.28, true));
  const shut = ease(t, p.three + .14, .58);
  for (const [i, a] of [Math.PI, -.78, .78].entries()) {
    const dx = Math.cos(a), dy = Math.sin(a);
    const open = i === 0 ? escaped : 0;
    const radius = 153 + 35 * (1 - shut) + 35 * open;
    faded(c, three, () => {
      const u = x + dx * radius, v = y + dy * radius;
      line(c, `M${u} ${v}h${i ? 83 : -83}`, drugs[i], 4);
      tablet(c, u + (i ? 105 : -105), v, i);
      lock(c, u, v, 1.09, drugs[i], 1 - shut + open);
    });
  }
}

// Close the neck between the two envelopes before the core takes shape.
// The local x-axis is normal to the patch of membrane we're looking at.
function budding(c: Pen, dt: number, pull: number) {
  c.save();
  c.translate(241, 222); c.rotate(-.16);
  const pinch = ease(dt, .28, 1.22), away = ease(dt, 1.31, 1.29);
  const x = 59 + 35 * pinch + 78 * away + 211 * pull;
  const size = 119 - 68 * pull, tilt = -.36 + .28 * dt;
  const mature = ease(dt, 1.5, .52);
  if (mature < 1) {
    c.save();
    c.beginPath(); c.rect(1, -89, 304, 178); c.clip();
    virus(c, x, 0, size, { t: dt, angle: tilt });
    c.restore();
  }
  faded(c, mature, () => virion(c, x, 0, size, tilt));

  const r = 42 * (1 - pinch);
  if (r > .1) {
    const slit = -3.4 - r * .054, mouth = x - Math.sqrt(58 ** 2 - r ** 2);
    const top = `M${slit} ${-r} C1 ${-.42 * r} ${mouth * .45} ${-.42 * r} ${mouth} ${-r}`;
    const bottom = `M${slit} ${r} C1 ${.42 * r} ${mouth * .45} ${.42 * r} ${mouth} ${r}`;
    const patch = new Path2D(top);
    patch.lineTo(mouth, r);
    patch.bezierCurveTo(mouth * .45, .42 * r, 1, .42 * r, slit, r);
    fill(c, patch, mix(C.membrane, C.water, .77));
    line(c, top + bottom, ink, 2.3);
    line(c, top + bottom, C.water, .76);
  }
  c.restore();
}

function copies(c: Pen, t: number, p: Beats) {
  const dt = t - p.start, k = ease(t, Math.max(p.copies + .35, p.start + 1.6), 2.5);
  c.drawImage(ground("water"), 0, 0, 960, 540);
  c.save();
  c.translate(148 * (1 - k), 58 * (1 - k));
  c.translate(224, 231); c.scale(1.62 - .62 * k, 1.62 - .62 * k); c.translate(-224, -231);
  faded(c, 1 - ease(t, p.one - .42, .82), () => swarm(c, t, p));
  if (t > p.one - .59) treatment(c, t, p);
  animalCell(c, -128, 287, 758, { t: dt * .51, cut: .57 });
  faded(c, 1 - ease(t, p.untreated + .76, 1.55), () => budding(c, dt, k));
  c.restore();
  const name = during(t, p.start + .32, p.untreated, .49);
  say(c, tr("艾滋病毒", "HIV"), 705, 64, { ...title, size: 49, alpha: name });
  const count = during(t, p.billion, p.one + .14, .38);
  say(c, tr("每天约 100 亿个", "About 10 billion a day"), 587, 64,
    { ...title, size: 49, color: ink, alpha: count });
}

function years(c: Pen, t: number, p: Beats) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const pass = ease(t, p.live, Math.max(.96, p.end - p.live - 1.22));
  const reach = 56 + 285 * ease(t, p.deadly, .9) + 568 * pass;
  const base = 362;
  const pull = ease(t, p.live - .39, 2.01);
  camera(c, lerp(224, 480, pull), lerp(291, 270, pull), lerp(1.32, 1, pull), () => {
    c.drawImage(hills(), -152, 0, 1112, 540);
    seasons(c, reach, t, base);
    walker(c, 318, 442, pass);
  });
}

function hills() {
  return cached("hills", () => plate(1112, 540, c => {
    const rand = brushRandom(98);
    for (let i = 0; i < 3; i++) {
      const top = new Path2D(), colour = [C.membrane, C.machine, C.ok][i];
      for (let x = 0; x <= 1114; x += 2) {
        const y = 246 + i * 51 + (25 - i * 9) * Math.sin(.012 * x + i * 4) + 5 * Math.cos(x / 39 + i);
        top.lineTo(x, y + .46 * rand() + Math.cos(x / 5) * .65);
      }
      const ridge = new Path2D(top);
      ridge.lineTo(1112, 378); ridge.lineTo(0, 378);
      c.save(); c.clip(ridge);
      fill(c, ridge, wash(C.paper, .59));
      for (let j = 0; j < 14; j++) bloom(c, rand() * 1112, 206 + 53 * i, 142, 104, colour, .05, i * 77 + j + 9);
      grain(c, ridge, .13);
      c.restore();
      line(c, top, wash(colour, .18), .77);
    }
    c.globalCompositeOperation = "destination-out";
    const foot = c.createLinearGradient(0, 345, 0, 378);
    foot.addColorStop(0, wash(C.ink, 0)); foot.addColorStop(1, C.ink);
    c.fillStyle = foot; c.fillRect(0, 345, 1112, 35);
  }));
}

function seasons(c: Pen, reach: number, t: number, base: number) {
  for (let i = 0; i < 3; i++) {
    const x = [178, 441, 732][i], zoom = [.79, 1, 1.31][i];
    const alpha = ease(reach, x - 54, 99);
    faded(c, alpha, () => {
      const tile = cached("season-" + i, () => plate(484, 369, q => {
        q.translate(242, 346);
        bloom(q, -12, -9, 131, 17, i === 2 ? C.energy : C.ok, .21, 9);
        tree(q, zoom, [0, .22, .61][i]);
      }));
      c.drawImage(tile, x - 242, base - 360, 484, 369);
      if (i === 2) {
        for (let j = 0; j < 7; j++) {
          const fall = (t * .23 + j / 7) % 1;
          const u = x - 145 + (j * 59) % 287 + 15 * Math.sin(j + t * 3);
          const v = lerp(base - 173, base - 16, fall);
          fill(c, oval(u, v, 5, 2, j + t * 2), wash(C.proton, .62 * Math.sin(Math.PI * fall)));
        }
      }
    });
  }
}

export function hiv(c: Pen, t: number, m: Moments) {
  const p = plan(m), life = ease(t, p.deadly, .67);
  const group = ease(t, p.year, Math.min(1.15, p.three - p.year));
  if (group < 1) copies(c, t, p);
  if (life < 1) faded(c, group, () => together(c, t, p));
  faded(c, life, () => years(c, t, p));
}
