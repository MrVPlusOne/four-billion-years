// A line of caretakers takes turns maintaining the roof in the rain.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { neuron, nucleus } from "../cells";
import { oval } from "../cells-art";
import { C, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { machine, protein } from "../molecules";
import { note } from "./bird-art";
import type { Plan } from "./far";
import { ice, light } from "./far-art";
import { windowView } from "./river-art";

const { PI, sin, cos } = Math;
const ink = mix(C.ink, C.membrane, .16), sea = mix(C.reporterA, C.ok, .32);
const brass = mix(C.energy, C.proton, .31), brown = mix(C.proton, C.ink, .68);
const rust = mix(C.proton, C.selfish, .33), green = mix(sea, C.ink, .45);
const bright = mix(C.water, C.reporterA, .36);

function rivet(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, ink);
  dot(c, x, y, r * .75, brass);
  line(c, `M${x - .53 * r} ${y - .13 * r}l${r * .64} ${-.41 * r}`, light, r * .22);
}

export function ledge(c: Pen, y: number) {
  c.drawImage(cached("shelf", () => plate(960, 114, q => {
    const panel = new Path2D("M0 0H960V114H0Z"), rng = brushRandom(102);
    fill(q, panel, ink);
    fill(q, "M0 0H960V29H0Z", green);
    bloom(q, 312, 11, 280, 21, C.energy, .32, 14);
    bloom(q, 772, 48, 335, 29, C.proton, .31, 34);
    for (let i = 0; i < 255; i++) {
      const x = 960 * rng(), y = 98 * rng();
      line(q, `M${x} ${y}l${rng() * 130} 1`, wash(i % 2 ? light : C.ink, .15), rng() * 2);
    }
    line(q, "M0 12H960M0 31H960M0 48H960", C.ink, 6);
    line(q, "M0 14H960M0 33H960M0 52H960", brass, 1.7);
    for (let i = 50; i < 960; i += 140) rivet(q, i, 22, 5);
    grain(q, panel, .48);
  })), 0, y - 8, 960, 114);
}

// The same horizon behind the singer and the repair crew. The storm
// washes out the stars, leaving a strip of cold light under the cloud.
export function storm(c: Pen, t: number, p: Plan) {
  c.drawImage(cached("storm", () => plate(960, 540, q => {
    const rng = brushRandom(749);
    q.drawImage(ground("night"), 0, 0, 960, 540);
    bloom(q, 350, 374, 568, 195, C.membrane, .52, 13);
    bloom(q, 629, 354, 548, 113, ice, .71, 191);
    for (let i = 0; i < 58; i++) {
      const x = 960 * rng(), y = 190 + rng() * 197 - x * .084;
      bloom(q, x, y, 24 + 170 * rng(), 3 + 51 * rng(), i % 4 ? ink : C.machine, .19, i + 14);
    }
    for (let i = 0; i < 4; i++) {
      const ridge = new Path2D("M0 544");
      for (let x = 0; x <= 966; x += 4) {
        const depth = Math.abs(480 - x) / 480;
        const h = 425 + i * 29 - depth * (122 + sin(x * .021 + i) * 42 + 12 * cos(.074 * x) + 8 * rng());
        ridge.lineTo(x, h);
      }
      ridge.lineTo(966, 544);
      fill(q, ridge, mix(ink, C.machine, .69 - .21 * i));
      bloom(q, 693, 421, 273, 28, bright, .17, 91 + i);
    }
    grain(q, new Path2D("M0 0H960V540H0Z"), .36);
  })), 0, 0, 960, 540);
  faded(c, ease(t, p.leak, .68), () => {
    const rng = brushRandom(643);
    for (let i = 0; i < 434; i++) {
      const y = (rng() * 555 + (t - p.cover) * (231 + 119 * rng())) % 555;
      const x = rng() * 1123 - .29 * y;
      const outside = y < 84 || x < 126 || x > 825;
      line(c, `M${x} ${y}l-6 21`, wash(ice, (.25 + .47 * rng()) * (outside ? 1 : .32)), 1.34);
    }
  });
}

function vault(c: Pen) {
  const ceiling = new Path2D("M-5 330Q17 137 198 132H829Q932 135 965 318V160Q794 28 487 39Q141 34-5 164Z");
  const rand = brushRandom(772);
  fill(c, ceiling, green);
  c.save(); c.clip(ceiling);
  bloom(c, 166, 44, 363, 158, C.machine, .57, 61);
  bloom(c, 665, 41, 415, 62, bright, .83, 83);
  bloom(c, 881, 204, 185, 117, C.ink, .81, 42);
  for (let i = 0; i < 57; i++) {
    bloom(c, rand() * 960, 70 + rand() * 109, 11 + rand() * 85, 7 + rand() * 16,
      i % 4 ? sea : C.membrane, .15, i + 19);
  }
  for (let j = -4; j <= 4; j++) {
    const x = 536 + j * 119;
    const seam = `M${x} 16l${-j * 5} 112`;
    line(c, seam, ink, 9); line(c, seam, sea, 5);
    for (let i = 1; i < 5; i++) rivet(c, x + 13 - j * i * 1.27, 12 + i * 22, 4.4);
  }
  const rail = "M-5 300Q17 113 198 112H829Q932 114 965 295";
  line(c, rail, ink, 12); line(c, rail, brass, 6); line(c, rail, light, 1.5);
  grain(c, ceiling, .73);
  c.restore();
  line(c, ceiling, ink, 4);
  line(c, "M-5 164Q141 34 487 39Q794 28 965 160", ice, 3);
  line(c, "M-5 330Q17 137 198 132H829Q932 135 965 318", brass, 3);
}

function damage(c: Pen) {
  const rng = brushRandom(374);
  c.translate(100, 63);
  for (let i = 0; i < 43; i++) {
    const x = (rng() - .5) * 112, y = rng() * 52 - 28;
    bloom(c, x, y, 4 + rng() * 27, 7 + rng() * 16, [rust, C.proton, brown][i % 3], .66, 41 + i);
  }
  for (let i = 0; i < 356; i++) {
    const a = rng() * 2 * PI, d = rng();
    dot(c, 77 * cos(a) * d, 39 * sin(a) * d, .39 + rng() * 2.37, [light, brown, rust][i % 3]);
  }
  grain(c, oval(0, 0, 75, 35), .6);
}

function rain(c: Pen, t: number, p: Plan, patch: number) {
  const wet = ease(t, p.leak, .51);
  c.save(); c.translate(0, 143);
  c.drawImage(cached("ceiling", () => plate(960, 340, vault)), 0, 0, 960, 340);
  const oxidise = ease(t, p.rust, 1.14);
  faded(c, oxidise, () => c.drawImage(cached("rust", () => plate(200, 126, damage)), 436, 32, 200, 126));
  const crack = new Path2D("M544 51L521 78L535 87L508 99L531 111L517 132H546L554 101L542 96L551 83L538 77Z");
  faded(c, wet, () => {
    fill(c, crack, ink); line(c, crack, brown, 3);
    line(c, "M541 63L531 77L541 84L520 99L540 106L533 131", bright, 2);
  });
  c.restore();
  const elapsed = t - p.leak;
  if (elapsed <= 0) return;
  const puddle = ease(elapsed, .42, 1.23) * (1 - .71 * patch);
  fill(c, oval(533, 464, 102 * puddle, 7 * puddle), wash(ice, .61));
  for (let j = 0; j < 3; j++) {
    const age = elapsed - .18 * j;
    if (age < 0) continue;
    const u = age % .83 / .83, fall = clamp(u * 1.31);
    const x = 530 + 9 * sin(7 * j);
    const arriving = 1 - ease(t - u * .83, p.fix, .47);
    if (u < .76) {
      faded(c, arriving * ease(u, 0, .14), () => {
        c.translate(x, 279 + 185 * fall ** 2);
        const drop = "M0-27Q-15 6 0 6Q15 6 0-27";
        fill(c, drop, ice); line(c, drop, ink, 1.3);
        line(c, "M-2-9L-3 1", C.card, 1.7);
      });
    } else {
      const s = (u - .76) / .24;
      line(c, oval(x, 464, 5 + 48 * s, 2 + s * 5), wash(C.card, arriving * (1 - s)), 1.8);
    }
  }
}

// Copper flashing over the split in the roof.
const panel = () => cached("patch", () => plate(80, 102, c => {
  const half = new Path2D("M8 12Q8 4 16 4H80V99H16L8 92Z");
  fill(c, half, light);
  c.save(); c.clip(half);
  bloom(c, 77, 15, 95, 54, C.energy, .66, 68);
  bloom(c, 64, 89, 73, 40, brass, .87, 171);
  grain(c, half, .73); c.restore(); line(c, half, brown, 2.5);
  line(c, "M17 27V12H74M18 92H76V9", brown, 1.2);
  for (const x of [23,68]) for (const y of [19,82]) rivet(c, x, y, 6);
}));

const ridgeY = (x: number) => 181.3 + .00039 * (x - 511) ** 2;

// The two halves of a sleeve have fixed lengths. Choose the lower of
// the two elbow positions that place the glove on the handle.
function sleeve(c: Pen, sx: number, sy: number, x: number, y: number, cloth: string) {
  const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy);
  const along = (d * d + 26 ** 2 - 24 ** 2) / (2 * d);
  const bend = Math.sqrt(Math.max(0, 26 ** 2 - along ** 2));
  const ex = sx + (along * dx - bend * dy) / d, ey = sy + (along * dy + bend * dx) / d;
  const seam = `M${sx} ${sy}L${ex} ${ey}L${x} ${y}`;
  line(c, seam, ink, 15);
  line(c, seam, mix(cloth, ink, .35), 12.6);
  c.save(); c.translate(0, -2);
  line(c, seam, cloth, 8.5);
  line(c, seam, wash(ice, .32), 1.3);
  c.restore();
  c.save(); c.translate(ex, ey); c.rotate(Math.atan2(y - ey, x - ex));
  line(c, "M-3-6L5 1L-1 5M10 4L5-2", wash(ink, .6), 1.4);
  line(c, "M15-6V6", ink, 3);
  line(c, "M14-6V6", wash(ice, .62), 1);
  fill(c, oval(24, 0, 7.2, 5.4), brown);
  line(c, "M19-3Q26-8 29-2M22 2H29", light, 1.5);
  c.restore();
}

// Seen from behind the shoulder. The hood lies on the back, leaving
// the change from dark to silver hair visible between shifts.
function oilskin(c: Pen, cloth: string, age: number, wind: number) {
  const dark = mix(cloth, ink, .58), sun = mix(cloth, light, .52);
  const hem = -37 + wind, lift = -5 + wind * .4;
  const cape = new Path2D(`M-10-54Q-23-50-23-28C-22-6 ${hem + 14} 11 ${hem} ${31 + lift}
    Q${hem + 6} 32 -22 29Q-18 35-7 31Q3 35 16 29L24 32Q19 10 20-5L18-36Q16-53 5-55Z`);
  fill(c, cape, cloth);
  c.save(); c.clip(cape);
  bloom(c, -11, 8, 27, 54, ink, .57, 76);
  bloom(c, -18, -39, 17, 36, light, .58, 21);
  fill(c, `M-8-45L${hem + 4} 34L-19 12L-19 32L-8 14L-6 41L5 7L17 31L14-21Z`, wash(dark, .62));
  line(c, `M-15-33Q-15-5 ${hem + 5} ${25 + lift}M-7-27L-17 28M5-16L-4 25M8-7L15 25`, wash(sun, .78), 1.6);
  line(c, `M${hem} ${26 + lift}Q-23 24-19 25T-8 27Q2 29 14 25L22 27`, wash(light, .74), 1.45);
  for (let j = 0; j < 7; j++) line(c, `M${-12 + 3 * j} -19l${-16 + 3 * j} 48`, wash(ink, .26), .72);
  grain(c, cape, .48);
  c.restore();
  line(c, cape, ink, 1.4);
  line(c, `M-17-47Q-22-42-23-28Q-26 9 ${hem} ${31 + lift}`, wash(ice, .73), 1.15);
  const hood = "M-19-41L-10-56L9-57L16-46Q4-39-3-28L-16-21L-22-26Z";
  fill(c, hood, dark); line(c, hood, ink, 1.2);
  fill(c, "M-20-40L-12-54L7-53L-5-45L-17-29Z", cloth);
  line(c, "M-19-42L-11-54H7M-15-26L-5-33", sun, 1.6);
  c.save(); c.translate(1, -58); c.rotate(.18 * age);
  const head = "M-6 5L-5-3Q-13-18 3-22Q12-23 14-14L17-8L14-7L13-2L8-1L7 5Z";
  fill(c, head, mix(C.proton, light, .55)); line(c, head, ink, 1.35);
  const hair = "M-9-3Q-15-9-12-18Q-8-25 1-25Q12-26 15-16L11-17L9-10L6-12L4-6L-2-1Z";
  fill(c, hair, mix(ink, C.paper, .89 * age)); line(c, hair, ink, 1.3);
  for (let i = 0; i < 6; i++) line(c, `M${-10 + i * 3} -19q-3 5 1 11`, wash(C.machine, .56), .9);
  line(c, "M-12-11Q-14-21-3-24Q4-26 10-22", ice, 1.4);
  line(c, "M10 4Q5 8-6 5", dark, 4);
  c.restore();
}

// At 2.28 radians the striking edge is 40 units below the hand.
// The right-hand keeper stands three units lower on the roof.
const gripY = (side: number, strike: number) => lerp(-86, side > 0 ? -43 : -46, strike);

function keeper(c: Pen, t: number, x: number, direction: number, stride: number, age: number,
  reach: number, strike: number, cloth: string) {
  c.save();
  const floor = ridgeY(x);
  c.translate(x, floor); c.scale(direction, 1);
  const lean = .13 + age * .13 + strike * .65;
  const hip = -64 + 12 * strike + 1.7 * sin(stride) ** 2;
  for (const side of [-1, 1]) {
    // One boot stays on the roof while the other swings through.
    const foot = side * 29 * (.5 - Math.abs(1 - (stride / PI) % 2));
    const y = ridgeY(x + direction * foot) - floor - 9 * Math.max(0, side * sin(stride));
    const knee = (foot + 4 * side) * .5 + 3 + 14 * strike;
    const leg = `M${side * 5} ${hip}L${knee} ${hip * .51}L${foot} ${y - 6}`;
    line(c, leg, ink, 13);
    line(c, leg, mix(C.machine, ink, side < 0 ? .76 : .52), 9);
    c.save(); c.translate(foot, y);
    const boot = "M-6-19L5-18L6-7Q15-5 14-1L-7 0Z";
    fill(c, boot, ink); line(c, "M-6-16L-7 0L14-1", wash(ice, .78), 1.3);
    line(c, "M-4-12H4M3-6L8-5", wash(light, .72), 1.5);
    c.restore();
  }
  c.save(); c.translate(0, hip); c.rotate(lean);
  oilskin(c, cloth, age, direction * (4 * sin(t * 4 + direction) + 4 * sin(7 * t)));
  c.restore();
  const sx = 5 * cos(lean) + 47 * sin(lean), sy = hip + 5 * sin(lean) - 47 * cos(lean);
  // Resting hand and the grip both lie within a bent arm's reach.
  const hx = lerp(sx + 17, 44 + 4 * strike, reach);
  const hy = lerp(sy + 38, gripY(direction, strike), reach);
  sleeve(c, sx, sy, hx, hy, cloth);
  c.restore();
}

function repair(c: Pen, t: number, p: Plan) {
  const enter = ease(t, p.crew, Math.max(.72, p.hole - p.crew));
  const patch = ease(t, p.fix, .61);
  for (const side of [-1, 1]) {
    c.save(); c.translate(536, 0); c.scale(side, 1);
    faded(c, patch, () => c.drawImage(panel(), -80, 178 + 17 * (1 - patch), 80, 102));
    c.restore();
  }
  const shifts = 2 * clamp((t - p.shifts) / Math.max(1.6, p.recall - p.shifts - .22));
  // Finish a full blow and lift the head clear before walking in.
  // The second keeper has just enough time for a single stroke.
  const cycle = Math.min(1, Math.floor(shifts)), side = cycle ? -1 : 1;
  const work = cycle ? clamp((shifts - 1) / .4) : clamp((t - p.hole) / (p.shifts - p.hole));
  const strokes = !cycle && p.shifts - p.hole > 1.55 ? 2 : 1;
  const swing = work * strokes % 1;
  const strike = ease(swing, 0, .43) * (1 - ease(swing, .56, .44));
  const u = cycle ? clamp((shifts - 1.4) / .6) : shifts;
  const meet = ease(u, .14, .29), leave = ease(u, .58, .36);
  const retire = ease(u, .64, .33);
  const before = 77 + 85 * (1 - enter), after = 105 + 92 * (1 - enter);
  const giver = 536 - side * (lerp(before, 44, meet) + 81 * retire);
  const next = 536 + side * (lerp(after, 44, meet) + 33 * leave);
  const coat = side > 0 ? brass : sea;
  faded(c, enter * (1 - ease(retire, .48, .52)), () =>
    keeper(c, t, giver, side, PI * (3 * enter + cycle + meet - 3 * retire), ease(u, 0, .28),
      1 - ease(u, .53, .11), strike, coat));
  faded(c, enter * (cycle ? ease(u, 0, .19) : 1), () =>
    keeper(c, t, next, -side, PI * (3 * enter + cycle + 2 * meet - leave), 0,
      ease(u, .27, .16), 0, cycle ? brass : sea));
  // Both wearers have stepped to within 44 units of the seam. The handle
  // stays put between them while the first hand lets go.
  const hand = u < .5 ? giver + side * (44 + 4 * strike) : next - side * 44;
  const floor = lerp(ridgeY(giver), ridgeY(next), ease(u, .43, .1));
  faded(c, enter, () => {
    c.translate(hand, floor + gripY(side, strike));
    // Slide the handle through the glove and offer the head below chin height.
    const offer = ease(u, .15, .19) * (1 - ease(u, .65, .19));
    c.rotate(side * ((.32 - .64 * ease(u, .32, .34)) * (1 - offer) + 1.96 * strike));
    c.translate(0, 30 * offer);
    line(c, "M0 10V-41", ink, 9); line(c, "M0 10V-41", brass, 5.7);
    line(c, "M-1 5V-34", light, 1.25);
    // Turn the head around the upright handle during the exchange.
    // Keep the thickness of the steel visible when it is end-on.
    const turn = PI * ease(u, .38, .24);
    const edge = 5 * sin(turn);
    if (edge > 0) {
      const end = `M${-edge}-48h${2 * edge}v10h${-2 * edge}Z`;
      fill(c, end, C.machine); line(c, end, ink, 2);
    }
    c.scale(side * cos(turn), 1);
    const head = "M-16-49L10-48L15-44L14-36L3-37L-6-42L-15-40Z";
    fill(c, head, mix(ice, C.machine, .54)); line(c, head, ink, 2);
    line(c, "M-16-48L9-47M-13-44L-13-40", C.water, 1.6);
  });
}

export function eaves(c: Pen, t: number, p: Plan) {
  const cover = ease(t, p.cover, p.leak - p.cover);
  faded(c, cover, () => {
    c.translate(0, -151 * (1 - cover));
    rain(c, t, p, ease(t, p.fix, .72));
    if (t >= p.crew) repair(c, t, p);
  });
}

// A, D, E, A, F sharp, as at the window earlier in the film.
function stave(c: Pen, t: number, k: number, y: number) {
  const x = lerp(429, 270, k), width = lerp(301, 420, k);
  const v = (u: number) => lerp(y + 1 - 71 * sin(u * 1.76), 74, k) + 4 * sin(t * .91 - 5 * u) - 13 * sin(u * 4.7);
  for (let j = -3; j <= 2; j++) {
    const p = new Path2D();
    for (let i = 0; i <= 70; i++) p.lineTo(x + i * width / 70, v(i / 70) + (j < -2 ? 0 : j * 9));
    if (j === -3) {
      for (let i = 0; i < 7; i++) line(c, p, wash(C.paper, .29), 44 + 4 * i);
    } else line(c, p, wash(brown, .58), 1.4);
  }
  for (const [i, h] of [3, 0, -1, -4, -2].entries()) {
    const u = .097 + i * .199, beat = (.5 + .5 * cos(2 * PI * (t / 3.62 - i / 5))) ** 5;
    note(c, x + width * u, v(u) + 4.5 * h, 10 + 2 * beat, mix(brown, brass, beat));
  }
}

// A new copy keeps the protein's outline and folds. The two generations
// take different washes so each exchange can be followed at a glance.
function part(c: Pen, t: number, index: number, fresh: boolean) {
  if (index % 4 === 2) {
    if (!fresh) return protein(c, 0, 0, 68, { t });
    c.drawImage(cached("fresh protein", () => plate(84, 84, q => {
      protein(q, 42, 42, 68);
      q.globalCompositeOperation = "source-atop";
      q.fillStyle = wash(C.energy, .67);
      q.fillRect(0, 0, 84, 84);
    })), -42, -42, 84, 84);
    return;
  }
  const shape = (["double", "claw", "round"] as const)[index % 3];
  const ink = fresh ? brass : [C.reporterA, C.membrane, C.ok][index % 3];
  machine(c, 0, 0, 66, { t, ink, shape });
}

export function memory(c: Pen, t: number, p: Plan) {
  const k = ease(t, p.parts, 1.72);
  let y = 225;
  if (k < 1) y = windowView(c, t, 1);
  faded(c, ease(k, 0, .72), () => c.drawImage(ground("water"), 0, 0, 960, 540));
  if (k > .01) {
    c.save(); c.translate(lerp(348, 472, k), lerp(y - 7, 297, k)); c.scale(k, k);
    const signal = clamp((t - p.parts - .96) / 1.9);
    neuron(c, 0, 0, 441, { t, cut: 0, length: 1550, signal: signal > 0 && signal < 1 ? signal : undefined });
    nucleus(c, -24, 8, 137, { t });
    const seats = [[-126,-62],[-51,-109],[42,-101],[119,-51],[122,46],[46,118],[-58,118],[-133,46]];
    // Exchange neighbours in sequence. Leave a brief empty place
    // between the old part dwindling and its replacement assembling.
    const elapsed = clamp((t - p.replace) / (p.end - p.replace));
    seats.forEach(([x, y], i) => {
      const phase = elapsed * (seats.length + 2.6) - i;
      const fresh = phase > 1;
      const strength = fresh ? ease(phase, 1, 1.05) : 1 - ease(phase, 0, .93);
      faded(c, strength, () => {
        c.translate(x, y + 3 * sin(t * 2 + i));
        c.rotate(2.17 * i + .21 * sin(2 * t) + (fresh ? .34 : 0));
        const size = .35 + .65 * strength;
        c.scale(size, size);
        part(c, t, i, fresh);
      });
    });
    c.restore();
  }
  stave(c, t - p.recall, k, y);
}
