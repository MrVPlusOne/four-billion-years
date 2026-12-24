// Two still lifes. The pegs, counter and medicine drawer are the same maple.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { edge, oval, pale } from "../cells-art";
import { C, cached, camera, ease, faded, ground, mix, say, wash } from "../kit";
import { brass, brown, wood } from "../shuffle/dice-art";

const teal = mix(C.reporterA, C.ok, .31), blue = edge(teal);
const red = mix(C.selfish, C.proton, .28), steel = edge(C.machine);
const { sin, cos, PI } = Math;

function panel(x: number, y: number, w: number, h: number, r = 5) {
  const d = new Path2D();
  d.roundRect(x, y, w, h, r);
  return d;
}

function board(c: Pen, y: number, h: number) {
  c.save(); c.translate(0, y + h); c.rotate(-PI / 2);
  c.drawImage(wood(h, 960), 0, 0, h, 960);
  c.restore();
}

function tint(c: Pen, d: string | Path2D, ink: string, rim = edge(ink), w = 1.7) {
  const p = typeof d === "string" ? new Path2D(d) : d;
  fill(c, p, ink);
  grain(c, p, .43);
  line(c, p, rim, w);
}

// A loop of twill tape, turned-back cuffs, a tiny patch pocket and toggles.
function raincoat(c: Pen, x: number, hue: string, size: number, tilt: number, spotted: boolean) {
  c.save(); c.translate(x, 85); c.rotate(tilt); c.scale(size, size);
  const ink = edge(hue), light = pale(hue, .33);
  line(c, "M-11 20Q-5-24 2-13Q10-10 10 27", ink, 8);
  line(c, "M-11 20Q-5-24 2-13Q10-10 10 27", light, 4);
  const body = new Path2D(`M-7 10C-23 17-57 27-69 47Q-79 70-84 109L-98 170Q-104 190-97 197
    L-67 205L-54 167L-64 239Q-66 247-51 246L-26 251Q-7 247 4 251Q19 246 52 251L66 244L57 155
    L70 194L102 184Q95 145 88 125Q90 115 85 109Q80 71 71 52Q63 40 43 32L7 10Z`);
  fill(c, body, light);
  c.save(); c.clip(body);
  bloom(c, 33, 114, 53, 149, hue, .89, 6);
  bloom(c, -54, 187, 52, 109, hue, .76, 12);
  bloom(c, -51, 43, 35, 98, C.paper, .44, 83);
  fill(c, "M-53 65Q-54 108-74 217L-42 238L-32 158L-43 170L-43 112ZM45 67L51 158L72 212L87 189L63 114L76 121Z", wash(ink, .3));
  if (spotted) for (let j = 0; j < 9; j++) for (let i = -4; i <= 4; i++) {
    dot(c, 28 * i + 14 * (j % 2), 30 * j + 11 - 5 * sin(i), 4.5, wash(C.paper, .66));
  }
  for (let i = 0; i < 10; i++) {
    line(c, `M${-72 + 2.4 * i} 196l${7 + i} ${-42 - 4 * i}M${28 + 3 * i} 252l8 -${14 + 2 * i}`, wash(ink, .69), .7);
  }
  grain(c, body, .68);
  c.restore(); line(c, body, ink, 2.1);
  line(c, "M-49 91L-53 154L-62 188M48 82L57 155M-64 238Q-55 236-29 244L1 243Q48 239 65 243M-5 78L-1 249M5 81L7 248", ink, 1.4);
  tint(c, "M-100 175L-65 184L-69 206L-104 198ZM66 175L100 164L106 185L71 196Z", pale(hue, .55), ink);
  tint(c, "M-47 163L-14 173V212Q-29 219-50 210ZM16 173L48 162L54 210Q27 216 17 211Z", light, ink);
  line(c, "M-46 168L-15 178M18 178L48 167", ink, 2);
  for (let i = 0; i < 4; i++) {
    const y = 107 + 36 * i;
    if (spotted) tint(c, oval(2, y, 5), C.paper, ink, 1.3);
    else {
      line(c, `M-19 ${y}q12 -7 25 0t12 0`, ink, 2.3);
      tint(c, panel(-8, y - 3, 18, 6, 3), pale(brass, .65), brown, 1.4);
    }
  }
  // The lined hood falls open under its own weight.
  tint(c, "M-5 10C-22-3-60 22-58 52Q-62 70 1 92Q35 75 52 65C65 51 38 3 8 9Z", light, ink, 2);
  tint(c, "M0 85Q-73 49-26 23Q-3 3 28 26Q60 49 0 85Z", pale(ink, .1), ink);
  fill(c, "M-24 25Q-46 39-22 60Q-24 48 2 44Q25 46 19 63Q42 44 26 28Q-1 11-24 25Z", wash(C.paper, .39));
  line(c, "M-42 30Q-64 55-5 84M48 48Q50 56 32 68M-15 80L-23 116M16 81Q24 98 21 105", C.paper, 2.1);
  dot(c, -23, 116, 3.7, ink); dot(c, 21, 106, 3.7, ink);
  c.restore();
}

const hall = () => cached("cloakroom", () => plate(960, 540, c => {
  c.drawImage(ground(), 0, 0, 960, 540);
  bloom(c, 777, 313, 525, 422, brass, .13, 7);
  board(c, 44, 55);
  board(c, 386, 24);
  for (let i = 0; i < 3; i++) {
    const x = 428 + 208 * i;
    c.drawImage(wood(23, 161), x - 108, 409, 23, 161);
    tint(c, oval(x, 75, 15), brass, brown);
    line(c, `M${x} 74v15q0 15 12 4`, brown, 9);
    if (i !== 1) raincoat(c, x, i ? teal : red, i ? .89 : .98, i ? -.08 : -.06, i === 2);
    tint(c, oval(x, 72, 10), pale(brass, .47), brown);
    // Little labelled boots, tucked under the bench.
    for (const u of [-45, 29]) {
      c.save(); c.translate(x + u, 425);
      const hue = [teal, red, C.energy][i];
      tint(c, "M-19 0H22L18 61Q51 61 51 85Q49 97-18 94L-13 64Z", pale(hue, .2), edge(hue));
      line(c, "M-16 8H21M-14 86Q35 89 49 84", edge(hue), 5);
      tint(c, oval(1, 2, 21, 5), edge(hue));
      line(c, "M-11 16L-8 57M23 69Q35 66 42 75", wash(C.paper, .54), 4);
      line(c, "M14 57Q-6 58-11 71M17 52Q5 50-3 55", wash(edge(hue), .75), 1.4);
      for (let k = -10; k <= 44; k += 6) line(c, `M${k} 91v3`, brown, 2);
      c.restore();
    }
  }
  tint(c, panel(-12, -10, 329, 570), pale(teal, .46), blue, 3);
  const pane = panel(-10, -8, 241, 344);
  fill(c, pane, C.water);
  c.save(); c.clip(pane);
  const rand = brushRandom(312);
  for (let i = 0; i < 35; i++) bloom(c, rand() * 260, rand() * 250 - 66, rand() * 81, 45, i % 3 ? C.ok : C.energy, .19, i + 5);
  line(c, "M26 336Q57 207 41 6M48 164L146 59", wash(brown, .36), 16);
  fill(c, "M-10-10H135L6 334H-10ZM186-10H232L60 334H15Z", wash(C.card, .34));
  grain(c, pane, .62);
  c.restore();
  line(c, pane, blue, 3); line(c, "M238 0V344H0M294 0V540M0 390H236V540", blue, 2);
  tint(c, panel(242, 238, 47, 106, 17), brass, brown);
  tint(c, oval(265, 270, 17), brown);
  tint(c, "M266 256Q290 264 268 281Q204 290 159 278Q145 262 166 258Z", pale(brass, .3), brown, 2.7);
  line(c, "M164 264L248 262", C.paper, 2);
  dot(c, 265, 313, 6, brown); line(c, "M265 315v10", brown, 5);
}));

const bottle = () => cached("pump bottle", () => plate(226, 392, c => {
  c.translate(96, 14);
  const jar = new Path2D("M-33 91V104C-33 122-84 112-84 164V338Q-84 363-60 365Q5 374 61 365Q84 362 84 338V164C84 111 33 122 33 104V91Z");
  fill(c, jar, C.water);
  c.save(); c.clip(jar);
  bloom(c, 71, 211, 55, 135, teal, .46, 13);
  const gel = new Path2D("M-80 174Q-49 167-7 174T80 174V327Q80 357 66 357Q0 368-65 357Q-80 355-80 332Z");
  fill(c, gel, pale(teal, .39));
  c.save(); c.clip(gel);
  bloom(c, 42, 303, 91, 113, teal, .73, 13);
  bloom(c, 62, 360, 91, 53, blue, .6, 21);
  for (let i = 0; i < 14; i++) line(c, `M${15 + 4 * i} 369q30-22 30-70`, wash(blue, .54), .7);
  c.restore(); line(c, gel, blue, 1.4);
  line(c, "M0 85Q-5 229 37 343", wash(blue, .62), 14);
  line(c, "M0 85Q-5 229 37 343", wash(C.water, .75), 11);
  line(c, "M-24 115Q-64 130-65 154V314M60 145Q73 158 69 299", wash(C.card, .66), 9);
  grain(c, jar, .44);
  c.restore(); line(c, jar, blue, 2.7);
  const label = new Path2D("M-81 213Q0 223 81 213V298Q0 312-81 298Z");
  tint(c, label, C.paper, blue);
  line(c, "M-78 220Q0 231 78 220M-78 291Q0 305 78 291", teal, 1.25);
  tint(c, panel(-16, 18, 32, 51), pale(C.machine, .66), steel);
  tint(c, panel(-42, 58, 84, 43, 7), blue, C.ink);
  for (let i = -36; i <= 36; i += 5) line(c, `M${i} 66v28`, wash(C.water, .6), 1.2);
  tint(c, "M-46 22Q-48 3-37 2Q6-6 49 4Q83 8 118 30L111 46L68 28Q41 20 21 23V33H-21L-22 23Z", blue, C.ink, 2.3);
  line(c, "M-39 10Q36-2 95 26", wash(C.paper, .59), 3.8);
}));

// A small hand curls over the brass lever. The sleeve continues below
// the frame, leaving the contact at the thumb clear for the lens.
function handle(c: Pen, grip: number) {
  const skin = mix(C.proton, C.paper, .64);
  c.drawImage(cached("door", () => plate(960, 540, p => {
    p.drawImage(ground(), 0, 0, 960, 540);
    fill(p, "M404-5H966V548H404Z", pale(teal, .74));
    for (const x of [410, 434, 731, 747]) line(p, `M${x} 0V540`, wash(blue, .54), 2);
    for (let i = 0; i < 10; i++) bloom(p, 483 + i * 51, 119 + i * 50, 127, 218, teal, .11, 60 + i);
    grain(p, new Path2D("M404 0H960V540H404Z"), .29);
    tint(p, panel(631, 245, 68, 186, 29), brass, brown, 2.4);
    tint(p, oval(665, 341, 29), brown);
    tint(p, oval(665, 396, 7), C.ink);
    tint(p, "M467 330Q478 319 498 319L662 321Q688 337 666 359H482Q460 359 467 330Z", brass, brown, 2.5);
    line(p, "M478 331Q511 324 658 329", C.paper, 3);
    line(p, "M482 354H660", brown, 2);
  })), 0, 0, 960, 540);
  c.save(); c.translate(7 * (1 - grip), 94 * (1 - grip));
  c.drawImage(cached("grip", () => plate(270, 312, p => {
    p.translate(-470, -260);
    const hand = new Path2D(`M565 451Q565 418 545 391Q527 364 515 355L492 344
      Q474 329 487 321Q496 314 526 331L522 307Q523 291 537 297
      Q547 279 562 292Q576 281 586 297Q599 291 605 303
      Q618 331 618 357L616 390L657 434Z`);
    tint(p, hand, skin, brown, 2.4);
    p.save(); p.clip(hand);
    bloom(p, 532, 342, 61, 44, C.selfish, .23, 65);
    bloom(p, 618, 373, 43, 76, brown, .41, 59);
    line(p, "M526 331Q538 339 532 352M537 297L545 332M562 292L568 326M586 297L590 326M523 320L536 318M552 313L558 312M578 310L584 309M494 323Q502 329 498 338", wash(brown, .8), 1.7);
    p.restore();
    const coat = new Path2D("M543 442L634 398Q643 395 653 417L729 565H566L535 465Q532 450 543 442Z");
    tint(p, coat, C.energy, brown, 2.4);
    line(p, "M542 466L648 417M545 475L651 426", brown, 2);
    line(p, "M557 476L582 548", wash(C.paper, .7), 5);
  })), 470, 260, 270, 312);
  c.restore();
}

export function doorway(c: Pen, t: number, start: number, outbreak: number, pump: number) {
  const focus = ease(t, outbreak, 1.12);
  camera(c, 480, 270, 1 + .1 * ease(t, start, outbreak - start), () => {
    c.drawImage(hall(), 0, 0, 960, 540);
    const swing = .075 * sin((t - start) * 2.28) * (1 - focus) * Math.exp(-.36 * (t - start));
    const yellow = cached("yellow coat", () => plate(236, 306, p => {
      p.translate(0, -62); raincoat(p, 118, C.energy, 1.09, 0, false);
    }));
    c.translate(636, 85); c.rotate(.054 + swing);
    c.drawImage(yellow, -118, -23, 236, 306);
    tint(c, oval(0, -13, 10), pale(brass, .47), brown);
  });
  faded(c, focus, () => handle(c, ease(t, outbreak + .27, .91)));
  const k = ease(t, pump, .96);
  faded(c, k, () => {
    c.translate(0, 56 * (1 - k));
    c.translate(-22, 0);
    c.beginPath(); c.rect(0, 0, 464, 540); c.clip();
    board(c, 417, 95); board(c, 512, 36);
    c.drawImage(bottle(), 250, 73, 226, 392);
    const letters = { size: 24, weight: 690, color: blue, halo: false };
    say(c, tr("酒精", "Alcohol"), 346, 331, letters);
    say(c, tr("洗手液", "hand gel"), 346, 360, letters);
    for (let i = 0; i < 17; i++) {
      const phase = (t * .086 + i * .61) % 1;
      const x = 346 + sin(i * 8) * 66, y = (i % 2 ? 302 : 441) - 41 * phase;
      const r = (2 + i % 5) * sin(PI * phase);
      tint(c, oval(x, y, r), pale(teal, .7), blue, 1);
    }
  });
}

// A torn foil edge curls back around an empty blister.
function blister(c: Pen, empty: boolean, seed: number) {
  const rim = panel(-65, -36, 130, 72, 36);
  tint(c, rim, pale(C.machine, .88), steel, 1.7);
  line(c, panel(-59, -31, 118, 62, 31), wash(C.machine, .54), 2.3);
  if (empty) {
    const rand = brushRandom(74 + seed * 51), hole = new Path2D();
    for (let i = 0; i < 39; i++) {
      const a = 2 * PI * i / 39, r = 19 + 9 * rand();
      const x = r * cos(a) + 24 * Math.tanh(cos(a) * 5), y = r * sin(a);
      hole.lineTo(x, y);
      if (i % 3) line(c, `M${x} ${y}l${cos(a) * 6} ${sin(a) * 7}`, steel, 1);
    }
    hole.closePath(); tint(c, hole, pale(brown, .34), brown, 1.2);
    line(c, "M-34-25Q-3-31 37-24M39 19Q29 27 13 27", C.card, 3.2);
    return;
  }
  const pill = panel(-54, -24, 108, 48, 24);
  tint(c, pill, C.paper, steel, 2);
  tint(c, "M3-25Q13 0 3 25H-30C-64 25-64-25-30-25Z", red, edge(red), 2);
  c.save(); c.clip(pill);
  bloom(c, 10, 28, 65, 19, brown, .31, 33);
  line(c, "M-42-10Q-36-17-26-16H-6M14-16H35", wash(C.card, .66), 4);
  for (let i = 0; i < 12; i++) line(c, `M${-51 + 3 * i} 26l9-12`, wash(C.ink, .41), .78);
  c.restore();
}

const tray = () => cached("drawer", () => plate(960, 540, c => {
  board(c, 0, 540);
  c.drawImage(wood(43, 540), 26, 0, 43, 540);
  c.drawImage(wood(43, 540), 891, 0, 43, 540);
  // A folded handkerchief, tucked in beside the pack.
  c.save(); c.clip(panel(69, 0, 822, 438)); c.translate(739, -47); c.rotate(.19);
  for (let i = 0; i < 3; i++) {
    c.translate(8, -9);
    tint(c, panel(0, 0, 265, 376, 10), pale(teal, .75 + .07 * i), blue);
    for (const [x, w] of [[16, 2], [25, 5], [41, 2]]) {
      line(c, `M${x} 0V376M0 ${376 - x}H265`, wash(teal, .63), w);
    }
  }
  c.restore();
  c.save(); c.translate(467, 241); c.rotate(-.145);
  const pack = panel(-317, -121, 634, 242, 16);
  tint(c, pack, pale(C.machine, .73), steel, 2.6);
  c.save(); c.clip(pack);
  bloom(c, 219, 94, 236, 119, C.machine, .44, 72);
  bloom(c, -160, -41, 165, 135, C.card, .88, 33);
  for (let j = -118; j < 120; j += 6) for (let i = -316; i < 317; i += 6) {
    dot(c, i, j, 1, wash(C.ink, .22));
  }
  c.setLineDash([5, 8]);
  line(c, "M-151-121V121M0-121V121M151-121V121M-318 0H318", C.machine, 1.9);
  c.restore();
  for (let i = 0; i < 8; i++) {
    c.save(); c.translate((i % 4 - 1.5) * 151, i < 4 ? -56 : 56);
    blister(c, i % 4 < 2, i);
    c.restore();
  }
  c.restore();
  board(c, 437, 103);
  tint(c, panel(366, 454, 228, 62, 14), brass, brown);
  tint(c, "M390 488C392 441 568 441 570 488Q479 505 390 488Z", pale(brass, .25), brown, 2.3);
  line(c, "M398 486Q482 497 559 486", brown, 6);
}));

export function drawer(c: Pen, t: number, start: number, name: number, ask: number) {
  const pull = ease(t, start, 1.28), push = ease(t, ask, 2.85);
  camera(c, 480 + 37 * push, 270 - 17 * push, 1 + .13 * push, () => {
    if (pull < 1) board(c, 153, 390);
    c.drawImage(tray(), 0, 385 * (pull - 1), 960, 540);
    board(c, -42, 60);
    const k = ease(t, name, .53);
    faded(c, k, () => {
      line(c, "M692 292L720 393H654", brown, 2.3);
      say(c, tr("抗生素", "Antibiotics"), 646, 394, { align: "right", size: 30, weight: 650 });
    });
  });
}
