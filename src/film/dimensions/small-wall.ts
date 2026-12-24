import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { fly } from "../development/grip-art";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, ease, faded, ground, mix, through, wash } from "../kit";

const { sin, cos, PI } = Math;
const amber = mix(C.proton, C.energy, .36), honey = mix(C.energy, C.paper, .64);
const iron = mix(C.proton, C.ink, .45), shade = mix(iron, C.ink, .65);
const dusk = mix(C.ink, C.membrane, .42);

// Formica rufa, the same worker as in development/ending-ants, in the
// original 1024 px coordinates. Philipp Hoenle, CC0.
// https://www.inaturalist.org/photos/284616165
function worker(c: Pen, x: number, clock: number, sniff: number) {
  // The two tripods exchange their roles every 20 units travelled.
  const phase = x * PI / 20, scale = .535, bob = sin(2 * phase) * 2;
  c.save();
  c.translate(x, 278 + bob);
  c.scale(-scale, scale);
  c.translate(-480, -241);
  function leg(points: number[], i: number) {
    const [x, y, u, v, a, b, f, g] = points;
    const angle = (phase + (i % 2) * PI) % (2 * PI);
    // A planted foot offsets the body's exact travel and rise.
    const dx = 10 / scale * (angle < PI ? cos(angle) : 2 * angle / PI - 3);
    const h = Math.max(0, sin(angle)) * 36 + bob / scale;
    const ink = i < 3 ? mix(iron, honey, .29) : iron;
    const joints = [[x, y], [u + dx * .45, v - h * .66], [a + dx, b - h], [f + dx, g - h]];
    for (let j = 0; j < 3; j++) {
      const [l, top] = joints[j], [right, bottom] = joints[j + 1];
      const length = Math.hypot(right - l, bottom - top);
      const w = [12, 8.5, 3.8][j];
      c.save();
      c.translate(l, top);
      c.rotate(Math.atan2(bottom - top, right - l));
      const segment = `M0 ${-.56 * w}Q${.47 * length} ${-1.32 * w} ${length} ${-.63 * w}
        q${w} ${.63 * w} 0 ${1.26 * w}Q${.44 * length} ${1.36 * w} 0 ${.56 * w}Q${-w} 0 0 ${-.56 * w}Z`;
      fill(c, segment, ink);
      line(c, segment, shade, 2.5);
      line(c, `M4 ${-.33 * w}Q${.47 * length} ${-.74 * w} ${length - 5} ${-.3 * w}`, wash(honey, .43), 1.6);
      c.restore();
    }
  }
  leg([411, 222, 338, 196, 294, 326, 270, 408], 0);
  leg([453, 252, 425, 224, 422, 339, 438, 409], 1);
  leg([509, 251, 593, 250, 640, 367, 672, 406], 2);
  c.save();
  c.translate(422, 254);
  c.rotate(-.19 * sniff + .017 * sin(clock * 3));
  c.translate(-422, -254);
  c.drawImage(cached("forager", () => plate(604, 273, p => {
    p.translate(-188, -101);
    const gaster = "M570 257C541 187 599 131 646 142Q761 153 770 223C772 267 736 299 671 277Q598 297 570 257Z";
    const platelets = [gaster, "M324 246C329 111 477 147 514 204Q525 221 533 258Q516 278 472 292L417 278L401 309Q344 302 356 274Z",
      "M331 269Q323 181 257 227Q227 249 231 274Q201 313 222 338L272 321Q324 294 331 269Z"];
    fill(p, "M508 250L532 220Q543 144 547 206L565 249L586 257L536 264Z", iron);
    for (const [i, d] of platelets.entries()) {
      const shape = new Path2D(d);
      fill(p, d, i ? iron : shade);
      p.save();
      p.clip(shape);
      bloom(p, 620 - 170 * i, 246, 97, 61, C.proton, .52, i + 92);
      bloom(p, 697 - 215 * i, 256, 102, 48, C.ink, .58, i + 45);
      fill(p, "M194 195H810V244Q617 259 590 213L555 272L473 222Q422 258 328 205L319 259L216 287Z", wash(C.ink, .58));
      bloom(p, [654, 399, 276][i], [191, 187, 239][i], [80, 53, 34][i], 38, honey, .52, 32 + i);
      line(p, "M634 140Q667 154 656 290M713 151Q758 191 710 286M438 150Q451 201 416 237L464 289M496 177Q482 232 452 239L481 294M248 251L249 314", shade, 4);
      grain(p, shape, .72);
      p.restore();
      line(p, d, C.ink, 4);
    }
    fill(p, oval(295, 269, 14, 19, .57), C.ink);
    fill(p, oval(300, 261, 8, 4, -.45), wash(C.paper, .65));
    line(p, "M243 319L251 350M222 317Q241 323 251 296", C.ink, 3);
  })), 188, 101, 604, 273);
  for (const j of [-1, 1]) {
    const tip = j === 1 ? 299 : 168;
    const reach = 71 + 95 * sniff;
    const d = `M238 271L${185 + 15 * sin(clock * 4)} ${253 + 24 * j}Q${98 + 41 * sniff} ${221 + 59 * j} ${reach} ${tip + 29 * cos(clock * 3 + j) + 32 * sniff}`;
    line(c, d, C.ink, 6.8);
    line(c, d, iron, 3.9);
    c.save();
    c.setLineDash([1.3, 6]);
    line(c, d, wash(honey, .39), 4.5);
    c.restore();
  }
  c.restore();
  leg([504, 266, 603, 310, 673, 420, 731, 453], 3);
  leg([481, 283, 514, 321, 550, 410, 578, 472], 4);
  leg([415, 265, 356, 294, 348, 429, 326, 471], 5);
  c.restore();
}

function stones(c: Pen) {
  c.drawImage(cached("stone", () => plate(W, H, p => {
    const r = brushRandom(34);
    const rock = (d: string, depth: number) => {
      const path = new Path2D(d);
      fill(p, path, mix(honey, iron, depth));
      p.save();
      p.clip(path);
      for (let i = 0; i < 84; i++) {
        const size = 35 + 127 * r();
        bloom(p, r() * W, r() * H, size, size * (.26 + .36 * r()), [iron, C.paper, amber][i % 3], r() * .18, i + 27);
      }
      for (let i = 0; i < 850; i++) {
        const x = r() * W, y = r() * H, l = 4 + r() ** 5 * 22;
        fill(p, `M${x} ${y}l${l} ${-l * .31}l${-l * .7} ${r() * 5}Z`, wash(i % 2 ? shade : C.paper, .04 + r() * .22));
      }
      line(p, d, wash(iron, .22), 14);
      if (depth > .5) {
        bloom(p, 708, 275, 248, 94, honey, .94, 860);
        bloom(p, 675, 253, 202, 68, C.paper, .68, 897);
      }
      grain(p, path, .33);
      p.restore();
      line(p, d, wash(shade, .64), 1.6);
    };
    fill(p, "M-10 194L1020 42V560H-10Z", shade);
    rock("M-4 169L151 147L215 157L414 120L510 124L753 51L966 45V301L784 336L540 309L16 411Z", .64);
    rock("M511 111L664 70L702 77L871 17L977-22V204L891 179L815 144L712 159L667 146L629 170L595 149L534 151Z", .29);
    rock("M-14 182L212 149L242 158L454 142L496 189L530 273L608 330L711 328L779 314L989 330V410L774 401L555 453L470 430L332 482L242 469L-13 556Z", .06);
    rock("M-30 538L256 449L300 454L433 444L469 428L551 429L745 389L894 382L981 357V574H-30Z", .36);
    line(p, "M29 514L260 445L310 456L403 450M544 426L746 384L886 377M645 334L682 345L760 326", honey, 4);
    line(p, "M287 456L321 477L322 512L358 534M893 386L872 417L878 469L825 519M871 415L826 442L801 433", wash(shade, .7), 3);
  })), 0, 0, W, H);
}

function morsel(c: Pen, eaten: number) {
  c.save();
  c.translate(474, 364);
  c.scale(1.16 - eaten * .37, 1.16 - eaten * .37);
  const d = "M-34-14L-25-32L-7-39L6-46L16-39L24-38L34-12L18 0L-12 3Z";
  fill(c, d, amber);
  fill(c, "M-34-14L-25-32L-7-39L6-46L16-39L24-38L11-21L-4-25L-11-10Z", honey);
  line(c, d, iron, 2);
  dot(c, 20, -12, 4, iron);
  dot(c, -9, -28, 3, amber);
  fill(c, "M43-9L52-3L46 1L41-2ZM-21 5L-13 7L-17 13L-25 11Z", iron);
  c.restore();
}

function insects(c: Pen, t: number, m: Moments, cold: number) {
  const a = (zh: string, en: string) => m("coldblood", zh, en);
  const start = m("coldblood"), warm = a("周围多热", "They're about as warm");
  const bite = a("吃的也就", "saves them"), chill = a("可天一冷", "when it gets cold");
  const still = a("动都动不了", "they can hardly move");
  const stop = clamp((t - chill) / (still - chill));
  // Integrated speed falls continuously to zero. Legs, feelers and the
  // minute movement of the fly's wing all stop on the same clock.
  const clock = Math.min(t, chill) - start + (still - chill) * stop * (1 - .5 * stop);
  const sneak = through(t, [warm, 0], [bite, 1], [chill, 1], [still, 0]);
  const run = through(t, [start, 198], [start + 1.65, 269], [warm, 298], [bite, 313], [chill, 317], [still, 320]);
  morsel(c, ease(t, bite + .9, 1.7));
  worker(c, run, clock, sneak * (.83 + .17 * sin(6 * clock)));
  // The fly stays on the ledge. Keep its stride and body on the same
  // slowing clock, with the two tripods half a turn apart.
  const distance = 143 * clock / (chill - start + .5 * (still - chill));
  const stride = distance * PI / 12, loose = 1 - stop;
  c.save();
  c.translate(763 - distance, 267 + 6 * sneak + 1.6 * loose * sin(stride * 2));
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const phase = stride + (j + side * .5) * PI;
      const dx = 9 * cos(phase) * loose, dy = 14 * Math.max(0, sin(phase)) * loose;
      const x = [-104, -35, 68][j] + 13 * side;
      const y = 65 - 7 * sneak + 8 * side;
      const path = `M${[-63, -18, -10][j]} -4L${x * .79 + .4 * dx} ${20 - .5 * dy}L${x + dx} ${y - dy - 7}l${j === 2 ? 18 : -15} 7`;
      line(c, path, shade, 4);
      line(c, path, side > 0 ? amber : iron, 2.1);
    }
  }
  // Keep the original thorax and abdomen above the walking legs.
  c.clip(new Path2D("M-156 -139H167V-7H47Q48 16 34 17Q21 20 0 5L-18 6L-44 5L-60 1L-79 -3L-87 -10L-110 -12H-156Z"));
  fly(c, 0, 0, 256, clock);
  c.restore();
  c.save();
  c.globalCompositeOperation = "color";
  c.fillStyle = wash(mix(amber, C.membrane, cold), (.57 * ease(t, warm, .9) + .34 * cold));
  c.fillRect(0, 0, W, H);
  c.restore();
  c.fillStyle = wash(dusk, cold * .12);
  c.fillRect(0, 0, W, H);
}

export function wall(c: Pen, t: number, m: Moments) {
  const chill = m("coldblood", "可天一冷", "when it gets cold");
  const slow = m("coldblood", "神经也慢了", "their nerves slow down");
  const winter = m("coldblood", "就是下雪天", "In the snow");
  const cost = m("coldblood", "花那么大力气", "So keeping warm");
  const cold = ease(t, chill, slow - chill + .5);
  c.drawImage(cached("morning", () => plate(W, 194, p => {
    p.drawImage(ground("water"), 0, 0, W, H);
    bloom(p, 12, 81, 131, 123, C.ok, .3, 66);
    bloom(p, 299, 82, 273, 174, C.energy, .37, 59);
    bloom(p, 451, 109, 228, 71, C.proton, .23, 5);
  })), 0, 0, W, 194);
  faded(c, cold, () => c.drawImage(ground("night"), 0, 0, W, H));
  const y = 59 + 193 * cold;
  dot(c, 241, y, 58, wash(C.energy, .29));
  dot(c, 241, y, 47, C.energy);
  dot(c, 241, y, 42, C.card);
  faded(c, cold, () => {
    const r = brushRandom(791);
    for (let i = 0; i < 25; i++) dot(c, r() * 685, r() * 158, 1 + .69 * sin(t * 1.5 + i), wash(C.paper, .81));
    dot(c, 333 - (t - chill) * 5, 167 - ease(t, slow, 1.47) * 102, 39, C.water);
  });
  stones(c);
  c.save();
  c.translate(96 * ease(t, cost, 1.12), 0);
  insects(c, t, m, cold);
  c.restore();
  faded(c, ease(t, cost, 1.12), () => snow(c, t, winter, m("coldblood", "也想得清楚", "think straight"), m("baby")));
}

// A distant bundled silhouette. One stride carries the hip 48 units.
// Keep each boot on its print for the standing half of its cycle.
export function walker(c: Pen, step: number, warm: number, run = 0) {
  const rust = mix(C.selfish, C.energy, .18), boot = mix(dusk, C.ink, .68);
  const coat = mix(dusk, rust, warm), trim = mix(C.machine, honey, warm);
  const up = (3 + 9 * run) * sin((step - .22 * run) * PI) ** 2;
  const leg = (cycle: number, far: boolean) => {
    const u = cycle % 2;
    const flight = clamp((u - 1 + .39 * run) / (1 + .39 * run));
    const stride = 48 + 35 * run;
    const x = stride * ((1 - .39 * run) / 2 - u + 2 * ease(flight, 0, 1));
    const y = 78 + up - (19 + 38 * run) * sin(PI * flight);
    const a = Math.atan2(x, y) + Math.acos(clamp(Math.hypot(x, y) / 85));
    const d = `M0 0L${42.5 * sin(a)} ${42.5 * cos(a)}L${x} ${y}`;
    line(c, d, boot, 17);
    line(c, d, far ? boot : mix(boot, coat, .35), 13);
    c.save();
    c.translate(x, y);
    c.rotate(.91 * sin(flight * PI));
    fill(c, "M-8-2H7Q7 2 16 4Q22 5 20 10H-9Z", boot);
    c.restore();
  };
  const swing = cos(PI * (step + .07 * run));
  c.save();
  c.translate(0, -88 - up);
  leg(step + 1, true);
  const arm = (s: number, far: boolean) => {
    const x = 16 + s * 32 + run * 12, y = -7 - s * 11 - run * (30 + 11 * s);
    const d = `M6-52L${s * (18 + run * 14) + 2} -25L${x} ${y}`;
    dot(c, x + 3, y, 6.3, boot);
    line(c, d, boot, 16);
    line(c, d, far ? mix(coat, boot, .36) : coat, 13);
  };
  arm(swing, true);
  leg(step, false);
  c.rotate(.19 * run);
  const hood = "M-4-54Q-15-76-2-87C15-99 29-85 28-72L31-68L27-65Q27-55 20-53Z";
  fill(c, hood, coat);
  line(c, hood, boot, 2);
  fill(c, "M26-78Q16-73 21-60H28L29-65L32-68Z", trim);
  const parka = "M-20 8L-12-39Q-10-62 8-63Q27-62 26-39L24 7Q5 15-20 8Z";
  fill(c, parka, coat);
  line(c, parka, boot, 2);
  fill(c, "M-5-63L25-61L24-52L-4-54Z", trim);
  fill(c, `M2-61Q-19 ${-68 + 3 * swing}-42-56L-43-50Q-26-57 3-55Z`, trim);
  arm(-swing, false);
  c.restore();
}

function woods(c: Pen) {
  c.drawImage(cached("winter", () => plate(618, H, p => {
    p.drawImage(ground("night"), 0, 0, W, H);
    bloom(p, 265, 254, 431, 256, C.membrane, .72, 81);
    bloom(p, 204, 339, 308, 140, C.water, .42, 11);
    const rand = brushRandom(37);
    for (let i = 0; i < 39; i++) {
      const x = rand() * 660, y = 346 + rand() * 74, h = (y - 340) * rand() * 3.1 + 81;
      const pine = new Path2D();
      pine.moveTo(x, y - h);
      for (const s of [-1, 1]) {
        for (let j = 0; j < 12; j++) {
          const u = s === -1 ? j : 11 - j;
          const w = (u + 2) * h * .014 * s * (.73 + rand() * .52), v = y - h + u * h * .075;
          pine.lineTo(x + w * .36, v);
          pine.lineTo(x + w, v + h * .125);
        }
      }
      fill(p, pine, wash(dusk, .24 + .57 * (y - 345) / 75));
    }
    const drift = new Path2D("M-10 369C138 330 380 391 650 351V560H-10Z");
    fill(p, drift, mix(C.water, C.machine, .38));
    p.clip(drift);
    bloom(p, 111, 387, 322, 62, C.water, .81, 57);
    bloom(p, 409, 482, 269, 72, C.water, .65, 4);
    fill(p, "M-40 514Q323 402 612 460Q310 396-15 466Z", wash(C.membrane, .23));
    grain(p, drift, .51);
  })), 0, 0, 618, H);
}

function snow(c: Pen, t: number, winter: number, think: number, end: number) {
  const age = Math.max(0, t - winter);
  const edge = "M556-20L536 63L560 83L544 147L569 176L587 231L573 282L565 320L538 368L567 406L542 454L529 550";
  c.save();
  c.clip(new Path2D(edge + "H-24V-20Z"));
  woods(c);
  const step = age * 2.63;
  const x = 72 + 339 * age / (end - winter), y = 406;
  for (let i = -2; i <= step; i++) {
    fill(c, oval(x + ((i - step) * 83 + 27) * 1.19, y + 1, 17, 3), wash(dusk, .38));
  }
  c.save();
  c.translate(x, y);
  c.scale(1.19, 1.19);
  const head = -165 - 12 * sin((step - .22) * PI) ** 2;
  const glow = (u: number, v: number, r: number, a: number) => {
    const g = c.createRadialGradient(u, v, 0, u, v, r);
    g.addColorStop(0, wash(honey, .96 * a));
    g.addColorStop(.42, wash(amber, .68 * a));
    g.addColorStop(1, wash(C.proton, 0));
    c.fillStyle = g;
    c.fillRect(u - r, v - r, 2 * r, 2 * r);
  };
  glow(5, -108, 93, .91);
  walker(c, step, 1, ease(t, winter, .46));
  glow(6, -123, 37, .77);
  glow(34, head, 29, ease(t, think, .54) * (.92 + .08 * sin(5 * t)));
  const breath = (age * .72) % 1;
  for (let i = 0; i < 11; i++) {
    dot(c, 53 + 21 * breath + 2.25 * i, head + 14 - 35 * breath + 5 * sin(i * 2),
      2 + breath * (7 + 4 * cos(i)), wash(C.water, .41 * sin(PI * breath)));
  }
  c.restore();
  c.restore();
  line(c, edge, wash(C.water, .76), 3);
  fill(c, "M542 363Q560 351 612 338Q650 325 673 328Q724 336 779 318Q832 299 889 316L969 326V339Q879 315 816 323Q724 350 685 341Q611 336 541 372Z", wash(C.water, .81));
  const rand = brushRandom(151);
  for (let i = 0; i < 253; i++) {
    const x = (rand() * 970 + t * (26 + rand() * 18)) % 970;
    const y = (rand() * 560 + t * (42 + rand() * 39)) % 560;
    dot(c, x, y, .66 + 2.76 * rand(), wash(C.card, x > 555 ? .41 : .74));
  }
}
