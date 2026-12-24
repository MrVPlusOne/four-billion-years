// Seen from one window twice, then from close enough to follow a leaf.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, camera, clamp, faded, ground, lerp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const page = new Path2D("M0 0H960V540H0Z");
const pine = mix(C.ok, C.membrane, .46), fir = mix(pine, C.ink, .58);
const amber = mix(C.energy, C.proton, .38), rust = mix(C.proton, C.selfish, .38);
const umber = mix(rust, C.ink, .67), light = mix(C.energy, C.card, .76);
const lake = mix(C.reporterA, C.membrane, .29), deep = mix(lake, C.ink, .49);
const red = mix(C.selfish, C.proton, .31), grassLight = mix(C.energy,C.ok,.47);

function ridges(c: Pen, ice: boolean, sunset: boolean) {
  const random = brushRandom(9342), air = ice ? C.water : mix(light, C.paper, .73);
  c.drawImage(ground(ice ? "water" : "paper"), 0, 0, W, H);
  fill(c, page, wash(ice ? C.machine : amber, sunset ? .37 : .12));
  bloom(c, 512, 107, 359, 113, ice ? C.paper : C.energy, ice ? .5 : .23, 51);
  bloom(c, 169, -8, 454, 112, sunset ? rust : deep, .19, 79);
  for (let i = 0; i < 18; i++) {
    const x = W * random(), y = 119 * random();
    bloom(c, x, y, 44 + random() * 149, 2 + random() * 8, i % 4 ? air : C.machine, .13, 27 + i);
  }
  if (sunset) {
    bloom(c, 446, 76, 120, 88, light, .63, 184);
    fill(c, oval(446, 76, 30, 22), C.card);
  }
  for (let j = 0; j < 4; j++) {
    const ridge = new Path2D("M-6 560"), ink = mix(air, sunset ? mix(umber, rust, .32) : fir, .18 + j * .145);
    for (let x = -6; x <= W + 6; x += 3) {
      const d = Math.abs(x - 468) / 480;
      const h = (32 + 23 * sin(.024 * x + 5 * j) + 15 * cos(x * .035) + 12 * sin(x * .073 + j) + 7 * random()) * d;
      const y = 123 + j * 18 - (55 - 19 * j) * d - h + 12 * sin(x * .017 + j);
      ridge.lineTo(x, y);
    }
    ridge.lineTo(966, 560);
    fill(c, ridge, ink);
    c.save();
    c.clip(ridge);
    for (let k = 0; k < 27; k++) {
      const x = W * random();
      bloom(c, x, 96 + 24 * j + random() * 33, 27 + 94 * random(), 18 + random() * 43, k % 3 ? air : fir, .17, k + 61);
    }
    bloom(c, 496, 172, 349, 35, air, .61, 13);
    grain(c, ridge, .18);
    c.restore();
  }
  if (!sunset) return;
  const lake = new Path2D("M0 180Q315 173 960 175V304H0Z");
  fill(c, lake, mix(C.machine, amber, .31));
  c.save();
  c.clip(lake);
  bloom(c, 473, 176, 234, 71, amber, .49, 81);
  for (let i = 0; i < 284; i++) {
    const x = random() * W, y = 175 + random() * 73;
    const gold = Math.abs(x - 434) < (y - 141) * random();
    line(c, `M${x} ${y}q15 .45 ${12 + 32 * random()} -.6`,
      wash(gold ? light : i % 3 ? C.paper : umber, gold ? .75 : .22), .26 + random() * 1.29);
  }
  fill(c, "M0 162L179 172L343 189L139 198L0 212Z", umber);
  fill(c, "M960 192L800 181L671 188L592 202L816 205L960 212Z", wash(umber,.86));
  c.restore();
}

function room(c: Pen) {
  const rng = brushRandom(463), wood = mix(C.ink, C.proton, .18);
  c.drawImage(ground("night"), 0, 0, W, H);
  c.save();
  c.clip(new Path2D("M78-2H882V430H78Z"));
  c.translate(-118, 29);
  c.scale(1.21, 1.65);
  ridges(c, false, true);
  c.restore();
  fill(c, "M76-1H885V44H76Z", amber);
  for (const x of [75, 197, 765, 884]) {
    line(c, `M${x} 0V431`, wood, x === 75 || x === 884 ? 36 : 14);
    line(c, `M${x + (x < 480 ? 9 : -9)} 0V431`, amber, 2);
  }
  line(c, "M67 94H891M67 35H891", wood, 16);
  line(c, "M67 103H891M67 44H891", wash(umber, .71), 2);
  fill(c, "M0 466L70 423H890L960 466V546H0Z", wood);
  fill(c, "M0 466L70 423H890L960 466Z", mix(umber, amber, .47));
  for (let j = 0; j < 119; j++) {
    const x = 42 + 830 * rng(), y = 426 + 37 * rng();
    line(c, `M${x} ${y}q42 1 ${94 * rng()} -.6`, wash(j % 3 ? wood : light, .27), .6 + rng());
  }
  line(c, "M74 423H887M0 466H960", amber, 2);
  line(c, "M0 474H960M0 487H960", C.ink, 4);
  // A spray of osmanthus, in front of the muntin.
  const stem = "M104 414Q148 347 127 286T104 193M133 347Q155 304 213 287M121 267Q152 258 165 213M132 327Q101 297 54 306";
  line(c, stem, C.ink, 4);
  for (const [x,y,a] of [[109,222,-2.3],[105,201,-1.3],[131,280,-2.6],[157,230,-1.6],[153,238,-.52],
    [177,302,-1],[209,289,.25],[199,294,-.47],[138,341,.23],[132,348,-2.81],[106,311,-2.11],[84,307,2.51]]) {
    c.save();
    c.translate(x,y); c.rotate(a);
    const leaf = new Path2D("M0 0Q24 -22 61 0Q27 19 0 0Z");
    fill(c, leaf, mix(fir, C.ink, rng() * .6));
    line(c, "M0 0Q23 -3 52 -1", wash(amber,.6), 1);
    for (let j = 0; j < 7; j++) dot(c, rng() * 11 - 6, rng() * 12 - 6, 2 + rng(), j % 3 ? amber : light);
    c.restore();
  }
  fill(c, "M64 445L51 373H172L158 445Q114 453 64 445", fir);
  fill(c, "M53 381H168L161 418Q145 387 53 389Z", C.ink);
  line(c, "M48 373H176", fir, 14);
  line(c, "M51 366H173M168 383L159 436", amber, 2.3);
  grain(c, page, .18);
}

const singer = (old: boolean) => cached(old ? "grandmother" : "child", () => plate(240, 400, c => {
  c.translate(120, 66);
  const shoulders = new Path2D(old
    ? "M-25 28L17 31Q18 56 35 64L68 77C94 88 96 103 102 133L119 232L116 330H-117L-119 240Q-118 177 -105 120C-96 74 -45 77 -27 55Z"
    : "M-17 22H14Q11 51 28 58C58 67 65 75 72 109L82 167L70 198L83 251H-79L-66 192L-77 145Q-76 79 -49 68L-27 57Q-14 54-17 22Z");
  fill(c, shoulders, old ? fir : umber);
  c.save(); c.clip(shoulders);
  bloom(c, 67, 130, 53, 107, old ? C.machine : rust, .43, 15);
  bloom(c, -53, 171, 132, 87, C.ink, .62, 37);
  grain(c, shoulders, .27);
  line(c, shoulders, wash(amber, .74), 5);
  if (old) {
    const shawl = new Path2D("M-122 79Q-94 170 2 217Q83 177 113 83L37 49L-40 50Z");
    fill(c, shawl, mix(fir, C.machine, .47));
    grain(c, shawl, .23);
    for (let j = 0; j < 7; j++) {
      const y = 77 - j * 8;
      line(c, `M-105 ${y}Q-74 ${y + 60} -2 ${y + 131}Q74 ${y + 81} 111 ${y - 4}`,
        wash(j === 1 ? light : fir, j === 1 ? .49 : .26), j === 1 ? 1.7 : 5);
    }
    fill(c, "M-87 74Q-5 121 71 75Q-12 141-87 74M-92 124Q-31 175 28 153Q-27 184-92 124", wash(fir, .7));
    line(c, "M-67 53Q-4 104 64 58M-97 109Q-20 161 31 131", wash(C.water, .32), 1.6);
    fill(c, "M81 132Q61 191 85 268Q73 194 81 132M-82 135Q-58 198-87 245Q-67 198-82 135", wash(C.ink, .59));
  } else {
    fill(c, "M-30 53Q-4 65 29 51Q18 79 2 70Q-17 85-30 53Z", amber);
    line(c, "M-31 52Q1 82 32 53", red, 6);
    fill(c, "M-57 89Q-40 123 -44 150L-23 189L-45 175L-59 214L-71 181Q-54 119-57 89M55 91Q36 140 40 156L16 166L35 168L53 186Q44 124 55 91", wash(C.ink,.65));
    line(c, "M48 122Q46 149 56 159M-55 102Q-48 123-53 151M-33 190Q15 166 31 174", wash(light,.25), 1.65);
  }
  c.restore();
  const hair = new Path2D(old
    ? "M-41 0C-46-35-26-48 5-47Q47-43 42 2Q41 43 12 49L-14 49Q-40 39-41 0"
    : "M-42 3C-44-32-20-44 1-42C30-43 44-23 42 6Q43 48 1 46Q-39 49-42 3");
  fill(c, hair, old ? C.dead : C.ink);
  c.save(); c.clip(hair);
  bloom(c, -19, 25, 55, 32, old ? C.machine : umber, .79, 92);
  for (let i = -10; i <= 10; i++) {
    const offset = i * 3.85 + sin(i * 17) * 1.6;
    line(c, `M${i} -47Q${offset * 1.7} -27 ${offset} 13T${i} 49`, wash(old ? C.ink : light, old ? .25 : .13), 1 + .4 * cos(i));
  }
  grain(c, hair, .25);
  c.restore();
  line(c, hair, old ? umber : C.ink, 2);
  line(c, "M6 -43Q39 -39 41 -3", light, 2);
  if (old) {
    const bun = oval(-3, 24, 29, 24, -.15);
    fill(c, bun, mix(C.machine, C.dead, .52));
    line(c, bun, wash(C.ink, .76), 1.5);
    c.save(); c.clip(bun);
    bloom(c, 3, 35, 36, 13, C.ink, .39, 21);
    for (let j = 0; j < 8; j++) {
      line(c, `M-28 ${6 + j * 4}Q${3 + j * 5} ${-9 + j * 6} 19 ${25 + j * 4}`, wash(C.ink, .45), 1.1);
    }
    c.restore();
    line(c, "M-27 10Q-13 -11 14 3M1 6Q21 9 19 23", wash(C.paper, .74), 2.6);
    line(c, "M-31 34L29 5", umber, 3);
    dot(c, 29, 5, 5.2, red);
  } else for (const s of [-1,1]) {
    c.save(); c.scale(s, 1);
    fill(c, "M28 22Q53 20 55 44Q54 58 67 70Q46 70 42 53Q39 40 26 39Z", C.ink);
    fill(c, "M36 29Q48 10 54 26L42 32Q52 43 43 50L34 35L22 37L20 24Z", red);
    line(c, "M38 27L49 20M37 34L43 45", amber, 1.7);
    c.restore();
  }
}));

/** The head is the anchor for the first, tiny image of the nerve cell. */
export function windowView(c: Pen, t: number, age: number) {
  c.drawImage(cached("sill", () => plate(W,H,room)), 0, 0, W,H);
  const y = 311 - age * 86 + 1.7 * sin(t * 2);
  for (const old of [false, true]) faded(c, old ? age : 1 - age, () => {
    c.translate(357, y);
    c.rotate((old ? -.064 : .038) + .027 * sin(t * 2.15));
    c.drawImage(singer(old), -120, -66, 240, 400);
  });
  return y;
}

// One course for both shores, the ice, streaks of foam and individual leaves.
// Depth increases downstream. Each passing leaf grows as it comes closer.
function stream(u: number, lane: number): [number, number] {
  const x = 493 + (114 + 95 * u) * sin(2.38 * PI * u - .44);
  return [x + lane * (4 + 266 * u ** 1.52), 163 + 384 * u ** 1.55];
}

function track(a: number, b: number, lane: number, rough = 0) {
  const path = new Path2D(), n = Math.max(1, Math.ceil(Math.abs(b - a) * 225));
  for (let i = 0; i <= n; i++) {
    const u = lerp(a, b, i / n);
    const [x,y] = stream(u, lane);
    path.lineTo(x + rough * (sin(u * 174) + .45 * cos(u * 411)), y);
  }
  return path;
}

function spruce(c: Pen, x: number, y: number, h: number, rng: () => number, snowy: boolean) {
  const shade = mix(fir, C.ink, rng() * .68);
  const ink = mix(shade, snowy ? C.machine : pine, clamp((280 - y) / 257) + .12 * rng());
  c.save();
  c.translate(x, y); c.scale(h / 100, h / 100);
  c.rotate(.12 * (rng() - .5));
  fill(c, "M-1.6 1L0 -99L1.5 0Z", umber);
  // A few drooping branchlets break the dark silhouette of each bough.
  const width = .69 + .64 * rng();
  for (let j = 0; j < 33; j++) {
    const v = -94 + 2.23 * j + 7 * rng();
    const side = j % 2 ? -1 : 1, w = side * (103 + v) * (.11 + .19 * rng()) * width;
    const branch = new Path2D();
    branch.moveTo(-side, v - 8);
    branch.quadraticCurveTo(w * .5, v + 3, w, v + 5);
    for (let k = 4; k > 0; k--) {
      const reach = k * .19 * w;
      branch.lineTo(reach - .2 * w, v + k * 1.25);
      branch.lineTo(reach, v + 5 + k + 5 * rng());
    }
    branch.lineTo(-side, v + 7);
    fill(c, branch, j % 3 ? ink : wash(shade, .88));
    if (j % 3 !== 0) continue;
    const spray = `M0 ${v - 6}q${w * .43} 8 ${w} 11l${-w * .58} -.7L0 ${v - 1}`;
    fill(c, spray, snowy ? wash(C.water, .74) : wash(grassLight, side < 0 ? .39 : .09));
  }
  c.restore();
}

const water = new Path2D();
for (let i = 0; i <= 250; i++) water.lineTo(...stream(i / 240, -1));
for (let i = 250; i >= 0; i--) water.lineTo(...stream(i / 240, 1));

function bed(ice: boolean) {
  return cached(ice ? "ice" : "water", () => plate(W, H, c => {
    const random = brushRandom(762);
    fill(c, water, ice ? mix(lake, C.water, .81) : lake);
    c.save(); c.clip(water);
    for (let i = 0; i < 36; i++) {
      const [x,y] = stream(random(), 2 * random() - 1);
      bloom(c, x, y, 112, 67, i % 3 ? deep : C.paper, ice ? .068 : .27, i + 27);
    }
    if (ice) {
      for (let j = 0; j < 23; j++) {
        const u = random(), [x,y] = stream(u, 2 * random() - 1);
        c.save(); c.translate(x, y); c.rotate((random() - .5) * 1.4);
        const crack = new Path2D(`M0 0l${33 + random() * 99} -31 16 5 47 -23m-63 18l21 -31 31 -13`);
        line(c, crack, wash(deep, .39), 4.2 * u);
        line(c, crack, C.card, 1.8 * u);
        c.restore();
      }
    } else for (let j = 0; j < 85; j++) {
      const u = random(), lane = random() * 2 - 1;
      line(c, track(u, u + .16 * random(), lane), wash(j % 3 ? deep : C.paper, .21), 1.3 + 4 * random());
    }
    grain(c, water, .38);
    c.restore();
  }));
}

function valley(ice: boolean) {
  return cached(ice ? "winter" : "autumn", () => plate(W, H, c => {
    ridges(c, ice, false);
    const random = brushRandom(235);
    const grass = ice ? C.water : mix(C.energy, C.ok, .36);
    const meadow = new Path2D("M0 131Q175 172 267 153Q361 140 439 162C592 126 643 163 709 148T960 125V540H0Z");
    fill(c, meadow, mix(grass, C.paper, .27));
    c.save(); c.clip(meadow);
    for (let i = 0; i < 218; i++) {
      const x = W * random(), y = 109 + 460 * random();
      const paint = ice ? [deep, C.card, C.machine] : [amber, C.ok, umber];
      bloom(c, x, y, 40 + random() * 85, 16 + random() * 65, paint[i % 3], ice ? .09 : .19, i + 27);
    }
    for (let i = 0; i < 2200; i++) {
      const x = random() * W, y = 132 + random() * 423, h = y * (.008 + random() * .021);
      const blades = new Path2D();
      for (let j = -2; j < 3; j++) {
        blades.moveTo(x + 2 * j, y);
        blades.quadraticCurveTo(x + 2 * j, y - h * .66, x + 3.8 * j, y - random() * h);
      }
      line(c, blades, wash(ice ? C.card : i % 4 ? fir : light, .21), .83);
    }
    grain(c, meadow, .5);
    c.restore();
    const banks = new Path2D();
    for (const s of [-1,1]) banks.addPath(track(0, 1.05, s, 3));
    line(c, banks, wash(umber, .84), 17);
    line(c, banks, ice ? C.card : mix(amber, C.paper, .56), 4);
    c.save();
    c.globalCompositeOperation = "destination-out";
    fill(c, water, C.ink);
    c.restore();
    for (let i = 0; i < 242; i++) {
      const u = random(), s = i % 2 ? -1 : 1;
      const [x,y] = stream(u, s);
      const r = (.52 + 6 * u) * random();
      fill(c, oval(x + s * r, y, r * 1.7, r * .7, s * .22), mix(C.machine, C.ink, .5 * random()));
      fill(c, oval(x + s * r, y - r * .4, r * 1.31, r * .42), ice ? C.card : wash(light, .42));
    }
    // Beyond the first stand of trees the valley mouth disappears in mist.
    bloom(c, 457, 159, 139, 21, ice ? C.water : C.paper, .86, 84);
    bloom(c, 427, 161, 106, 12, ice ? C.water : C.paper, .82, 19);
    for (let j = 0; j < 470; j++) {
      const u = j / 470, s = j % 2 ? -1 : 1;
      const [x,y] = stream(u, s);
      const dx = 35 + random() ** 1.49 * 550;
      const h = (15 + u * 139) * (.31 + .87 * random());
      if (x + s * dx < -40 || x + s * dx > 1000) continue;
      spruce(c, x + s * dx, y, h, random, ice);
      if (j === 111) bloom(c, 467, 163, 558, 32, ice ? C.water : C.paper, .26, 194);
    }
    grain(c, page, .17);
  }));
}

export function river(c: Pen, t: number, ice: number, approach: number) {
  camera(c, 480, 270 + approach * 12, 1 + .083 * approach, () => {
    c.drawImage(bed(false), 0, 0, W, H);
    const rand = brushRandom(4891);
    if (ice < 1) for (let i = 0; i < 136; i++) {
      const u = (rand() + t * (.14 + .15 * rand())) % 1.1;
      const lane = rand() * 1.82 - .91, length = .01 + rand() * .06;
      line(c, track(Math.max(0, u - length), u, lane, 1.3 * u),
        wash(i % 4 ? C.card : deep, (.29 + .49 * rand()) * clamp(u * 3)), .7 + 1.69 * u);
    }
    // Broken horizontal highlights mirror the sky between dark banks.
    // Each reflection rides the flow, with a ripple across the front.
    c.save(); c.clip(water);
    for (let j = 0; j < 86; j++) {
      const u = (j * .618 + .091 * t) % 1;
      const [x, y] = stream(u, .75 * sin(71 * j) + .11 * sin(3 * t + j));
      const span = u * (22 + 56 * (.5 + .5 * cos(11 * j)));
      const r = 4 * sin(t * 3.1 + j);
      line(c, `M${x - span / 2} ${y}q${span / 4} ${r} ${span / 2} 0t${span / 2} 0`,
        wash(j % 4 ? light : deep, .32 + .28 * sin(2 * t + j)), 1 + u * 2.6);
    }
    c.restore();
    for (let i = 0; i < 4; i++) {
      const u = (t * .244 + i * .28) % 1.12;
      const [x,y] = stream(u, .57 * cos(i * 4 + 11 * u));
      c.save(); c.translate(x,y); c.scale(u,u); c.rotate(5 * u + i * 3);
      const leaf = "M-20 0Q-7 -17 18 0Q-6 18 -20 0Z";
      fill(c, leaf, i % 2 ? rust : amber);
      line(c, leaf, umber, 1.8);
      line(c, "M-26 0L11 0", light, 1.4);
      c.restore();
    }
    c.drawImage(valley(false), 0, 0, W, H);
    faded(c, ice, () => {
      c.drawImage(bed(true), 0, 0, W, H);
      c.drawImage(valley(true), 0, 0, W, H);
      for (let i = 0; i < 79; i++) {
        const y = (i * 153.72 + t * (20 + 17 * sin(i))) % 554;
        dot(c, (i * 371) % 990 + 9 * cos(i + y * .025), y, 1 + .81 * sin(i * 29), C.card);
      }
    });
  });
}
