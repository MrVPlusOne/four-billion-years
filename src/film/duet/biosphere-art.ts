// A section across the glasshouse. The stepped roof, barrel vaults and
// faceted tower are landmarks from John de Dios's Wiki bio2 sunset 001
// and Jesuiseduardo's Exterior of Biosphere 2. The biomes share one view.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, H, cached, clamp, faded, ground, mix, wash } from "../kit";
import { oval } from "../cells-art";
import { grass, pine, stalk, tuft } from "../symbiosis/corn-art";

const { sin, cos, PI } = Math;
const ivory = mix(C.paper, C.energy, .14), wheat = mix(C.energy, C.paper, .48);
const umber = mix(C.proton, C.ink, .62), dusk = mix(C.machine, C.ink, .42);
const turquoise = mix(C.reporterA, C.ok, .27), sea = mix(C.membrane, C.ok, .39);

export function sky(c: Pen, t: number) {
  c.drawImage(cached("stars", () => plate(W, H, q => {
    q.drawImage(ground("night"), 0, 0, W, H);
    const rng = brushRandom(9284);
    for (let i = 0; i < 31; i++) {
      const x = W * rng();
      bloom(q, x, 521 - .53 * x + 146 * (rng() - .5), 89 + 183 * rng(), 58 + 72 * rng(),
        i % 3 ? C.membrane : C.machine, .095, i + 33);
    }
    for (let i = 0; i < 1230; i++) {
      const x = rng() * W, y = i % 2 ? rng() * H : H - x * .57 + (rng() + rng() - 1) * 130;
      dot(q, x, y, .27 + 1.01 * rng() ** 5, wash(i % 5 ? C.water : wheat, .21 + .48 * rng()));
    }
  })), 0, 0, W, H);
  for (const [x, y] of [[112, 122], [905, 68], [369, 116], [676, 184], [607, 23], [307, 286], [623, 363]]) {
    dot(c, x, y, 1.68 + .34 * sin(t * 1.2 + x), ivory);
    line(c, `M${x - 4} ${y}h8m-4-4v8`, wash(ivory, .48 + .3 * sin(t + y)), .81);
  }
}

function saguaro(c: Pen, x: number, y: number, k: number) {
  c.save(); c.translate(x, y); c.scale(k, Math.abs(k));
  const shape = new Path2D("M-9 3L-12-81Q-42-79-43-111L-44-143Q-38-159-30-145L-28-113Q-28-95-12-99L-10-205Q-9-216-1-216Q9-216 10-204L11-140Q27-139 28-158L29-178Q36-190 42-178L41-147Q38-123 11-122L10-57Q25-60 25-75L25-91Q30-101 36-89L35-71Q33-49 10-44L8 5Z");
  fill(c, shape, C.ink);
  line(c, shape, wash(wheat, .5), .87);
  for (let i = 0; i < 5; i++) {
    line(c, `M${-7 + 3.5 * i} -208q-2 112 0 206`, wash(grass, .18 + .06 * i), 1);
  }
  line(c, "M7-206Q7-160 8-143M39-177Q42-127 10-125M-32-144Q-34-86-12-95", wash(wheat, .7), 1.3);
  fill(c, "M-31 7L-24-1L-9-4L0-2L8-5L19-3L34 6L7 5L0 7Z", C.ink);
  c.restore();
}

export function desert() {
  return cached("arizona", () => plate(W, H, c => {
    const rng = brushRandom(773);
    const sandstone = mix(C.proton, C.paper, .54);
    for (let i = 0; i < 48; i++) {
      const x = W * rng();
      bloom(c, x, 304 + 53 * rng(), 113 + 225 * rng(), 65 + 73 * rng(), i % 2 ? C.machine : sandstone, .19, 29 + i);
    }
    // Successive ranges. Broken ridges, with light on one side of a gully.
    for (let j = 0; j < 3; j++) {
      const range = new Path2D();
      range.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) {
        const y = 235 + 62 * j + 31 * sin(x * .011 + j * 2) - 11 * sin(.032 * x + j) + 5 * cos(.076 * x) + rng() * 5;
        range.lineTo(x, y);
      }
      range.lineTo(W, H); range.closePath();
      fill(c, range, [mix(dusk, C.paper, .19), mix(umber, dusk, .64), mix(dusk, C.ink, .49)][j]);
      c.save(); c.clip(range);
      for (let i = 0; i < 55; i++) {
        const x = W * rng();
        bloom(c, x, 225 + j * 75 + 95 * rng(), 31 + 65 * rng(), 57 * rng(), i % 3 ? C.machine : C.ink, .21, i + 17);
        fill(c, `M${x} ${160 + j * 64}l${43 + 56 * rng()} 130-44-26 28 44Z`, wash(sandstone, .07));
      }
      grain(c, range, .49); c.restore();
      line(c, range, wash(sandstone, .29), 1);
    }
    const plain = new Path2D("M-1 390Q210 370 460 394T962 386V541H-1Z");
    fill(c, plain, mix(umber, C.dead, .39)); c.save(); c.clip(plain);
    bloom(c, 480, 431, 437, 39, wheat, .39, 77);
    for (let j = 0; j < 280; j++) {
      const x = W * rng(), y = 396 + 147 * rng();
      line(c, `M${x} ${y}l${8 + rng() * 74} -2`, wash(j % 4 ? C.ink : wheat, .19), .6 + rng() * 1.4);
    }
    grain(c, plain, .52); c.restore();
    for (const [x, y, s] of [[29, 401, -.32], [910, 408, .39], [129, 441, .41], [950, 449, -.57]]) {
      saguaro(c, x, y, s);
    }
    const bank = new Path2D("M0 426Q230 476 440 480T960 429V542H0Z");
    fill(c, bank, mix(dusk, C.ink, .6)); grain(c, bank, .47);
    saguaro(c, 43, 454, 1.19); saguaro(c, 925, 477, -.86);
    for (let i = 0; i < 66; i++) {
      const x = W * rng(), y = 451 + 40 * sin(PI * x / W) + 72 * rng();
      for (let j = 0; j < 15; j++) {
        const dx = 70 * (rng() - .5), dy = -13 - rng() * 31;
        fill(c, `M${x} ${y}q-2 -11 ${dx} ${dy}q${-dx * .83} 15 ${-dx + 6} ${-dy}Z`, mix(C.ink, grass, rng() * .31));
      }
    }
  }));
}

// The front panes fade to show the continuous interior behind them.
const arches = [[489, 284, 550, 187, 619, 279], [619, 279, 695, 163, 784, 284]];
export const glass = new Path2D("M100 408V341L158 265H173L219 199H233L268 144H365L400 199H414L460 265H475L489 284");
for (const [, , cx, cy, x, y] of arches) glass.quadraticCurveTo(cx, cy, x, y);
glass.lineTo(784, 408); glass.closePath();

export function air() {
  return cached("warm air", () => plate(700, 290, c => {
    c.translate(-90, -130); c.clip(glass);
    fill(c, glass, ivory);
    bloom(c, 349, 276, 229, 263, C.energy, .5, 77);
    bloom(c, 673, 350, 199, 138, C.energy, .64, 66);
    bloom(c, 484, 352, 272, 66, C.card, .52, 39);
    grain(c, glass, .39);
  }));
}

export function panes() {
  return cached("glazing", () => plate(700, 290, c => {
    c.translate(-90, -130); c.clip(glass);
    const rng = brushRandom(399);
    fill(c, glass, mix(dusk, C.membrane, .35));
    bloom(c, 200, 170, 264, 128, C.water, .33, 14);
    bloom(c, 408, 372, 255, 83, wheat, .41, 16);
    bloom(c, 761, 324, 194, 114, C.ink, .51, 9);
    for (let y = 144; y <= 408; y += 19) {
      const dx = (y - 144) * .47;
      for (let x = 17; x < 920; x += 29) {
        const pane = `M${x - dx} ${y}h29l-9 19h-29Z`;
        fill(c, pane, wash(rng() > .34 ? C.water : C.ink, rng() * .21));
        line(c, pane, wash(C.paper, .74), 1.34);
        line(c, `M${x - dx} ${y}l20 19`, wash(C.paper, .39), .8);
      }
    }
    for (let i = 0; i < 4; i++) {
      fill(c, `M${314 + i * 162} 144h${9 + 28 * rng()}l-120 264h-26Z`, wash(C.card, .19));
    }
    grain(c, glass, .4);
  }));
}

export function frame() {
  return cached("structure", () => plate(810, 361, c => {
    c.translate(-85, -100);
    line(c, glass, C.ink, 7.8); line(c, glass, C.paper, 4.5);
    // The tiered pyramid has a narrow return and a white truss along its foot.
    const lip = "M100 341L169 341L205 265H216L245 199H254L272 144H268L233 199H219L173 265H158Z";
    fill(c, lip, wash(C.membrane, .49)); line(c, lip, ivory, 2);
    for (const y of [199, 265, 341]) {
      const [x, w] = y === 199 ? [221, 192] : y === 265 ? [159, 316] : [100, 429];
      line(c, `M${x} ${y}h${w}`, wash(C.paper, .64), 2.5);
    }
    const rib = "M365 144L381 199H389L418 265H428L466 341M489 284L530 341M619 279V407M102 341V408M117 341V408";
    line(c, rib, wash(C.ink, .44), 3); line(c, rib, wash(C.card, .84), 1.76);
    for (const [ax, ay, cx, cy, bx, by] of arches) {
      const rim = `M${ax} ${ay + 16}Q${cx} ${cy + 16} ${bx} ${by + 16}`;
      line(c, rim, wash(C.ink, .35), 2.7);
      line(c, rim, C.water, 1.8);
      for (let i = 0; i < 7; i++) {
        const t = i / 7, u = 1 - t;
        const x = u * u * ax + 2 * u * t * cx + t * t * bx;
        const y = u * u * ay + 2 * u * t * cy + t * t * by;
        line(c, `M${x} ${y}v16`, ivory, 1.65);
      }
    }
    for (let i = 0; i < 27; i++) {
      line(c, `M${101 + 25 * i} 410l12-12 13 12`, ivory, 1.28);
    }
    const slab = new Path2D("M95 410H878V445H95Z");
    fill(c, slab, mix(C.machine, C.paper, .6));
    fill(c, "M95 424H878V445H95Z", wash(C.ink, .45)); grain(c, slab, .66);
    for (let j = 0; j < 18; j++) {
      const x = 118 + j * 41;
      line(c, `M${x} 425v19`, wash(C.ink, .66), 3);
      line(c, `M${x + 3} 425v19`, wash(C.paper, .65), 2);
      dot(c, x + 8, 417, 1.3, C.inkSoft);
      dot(c, x + 30, 417, 1.3, C.inkSoft);
    }
    line(c, "M95 411H876M95 425H876", ivory, 2.9);
    // Habitat, with a geodesic cap and diamond windows.
    c.translate(817, 0);
    const body = new Path2D("M-68 420V288L-53 261L-18 250V209L-34 196L-35 173L-26 151L-12 141H11L26 151L36 173L35 196L19 209V251L49 264L61 289V420Z");
    fill(c, body, C.water);
    c.save(); c.clip(body);
    fill(c, "M-1 139L19 160L10 194L1 209V250L-27 286V422H76V110Z", mix(C.machine, C.paper, .66));
    fill(c, "M19 149L32 174L18 207V251L21 288V422H60L80 138Z", wash(dusk, .41));
    for (const x of [-23, 1, 25]) {
      const diamond = `M${x} 160l9 19-9 17-9-17Z`;
      fill(c, diamond, dusk); line(c, diamond, ivory, 1.2);
      line(c, `M${x - 8} 179h16`, ivory, 1);
      fill(c, `M${x} 160l-12 -18-11 18Z`, wash(dusk, .16));
      line(c, `M${x} 159l-12-18m0 56 9 12`, wash(dusk, .53), .85);
    }
    line(c, "M-36 196H36M-34 159H30M-30 209H30M-23 251H27M-68 288H67M-68 321H63", wash(C.ink, .52), 1);
    for (const x of [-54, -28, 0, 28, 50]) {
      const light = `M${x} 267l10 21-10 21-10-21Z`;
      fill(c, light, x === 28 ? wheat : dusk); line(c, light, ivory, 1.5);
      const pane = `M${x - 8} 327h16v60h-16Z`;
      fill(c, pane, x <= 0 ? wheat : dusk); line(c, pane, ivory, 1);
      line(c, `M${x - 8} 347h16m-16 20h16`, C.inkSoft, 1.1);
    }
    grain(c, body, .4); c.restore(); line(c, body, C.ink, 1.9);
    line(c, "M0 140v-8", ivory, 1.4);
  }));
}

function tree(c: Pen, x: number, y: number, height: number, seed: number) {
  const rng = brushRandom(seed * 463);
  c.save(); c.translate(x, y); c.scale(height / 120, height / 120);
  const trunk = "M-6 0Q-2-38-9-72L-28-96L-7-76L1-107L-2-72L26-97L2-63Q-1-32 6 0Z";
  fill(c, trunk, umber); line(c, trunk, C.ink, 1.23);
  line(c, "M1 -6Q-3-40-4-66", wheat, 1.2);
  for (let j = 0; j < 15; j++) {
    const a = 2.4 * j, u = 32 * Math.sqrt(j / 15) * cos(a), v = -97 + 18 * sin(a) + 7 * rng();
    const green = mix(pine, j % 2 ? C.ok : grass, .28 + rng() * .72);
    bloom(c, u, v, 15 + rng() * 8, 10 + rng() * 6, green, .99, j + seed);
    for (let i = 0; i < 27; i++) {
      const dx = u + 33 * (rng() - .5), dy = v - 4 + 17 * (rng() - .5);
      const reach = (rng() - .5) * 8;
      line(c, `M${dx} ${dy}l${reach} -2`, wash(dy < v ? wheat : C.ink, .1 + .31 * rng()), 1.9);
    }
  }
  c.restore();
}

export function forest() {
  return cached("forest", () => plate(362, 263, c => {
    c.translate(-96, -150); c.clip(glass);
    const rng = brushRandom(144);
    fill(c, "M100 361Q128 300 230 297T414 373L464 418H76Z", pine);
    for (const [i, [x, y, h]] of [[206, 336, 79], [266, 327, 114], [310, 333, 139], [366, 333, 92],
      [387, 350, 69], [302, 343, 72], [186, 370, 66], [240, 355, 77], [323, 357, 58]].entries()) {
      tree(c, x, y, h, i + 9);
    }
    // A palm at the water's edge.
    line(c, "M260 380Q263 327 234 260", umber, 6);
    line(c, "M258 380Q260 327 232 260", wheat, 1.1);
    for (const [w, h] of [[-35, -28], [36, -23], [-61, 5], [69, 10], [60, 31], [-52, 48], [24, 39]]) {
      const frond = new Path2D();
      for (let j = 0; j <= 22; j++) {
        const u = j / 22, x = 234 + u * w, y = 260 - 80 * u * (1 - u) + h * u * u;
        frond.lineTo(x, y);
        const d = Math.sign(w), v = (11 + 4 * rng()) * sin(PI * u);
        const leaf = `M${x} ${y}q${d * 4} 3 ${d * 5} ${v}q${-d * 3} ${-v + 3} ${-d * 8} ${-v}Z`;
        fill(c, leaf, mix(C.ok, grass, rng()));
        line(c, leaf, wash(pine, .75), .49);
      }
      line(c, frond, pine, 1.44); line(c, frond, wheat, .6);
    }
    for (let i = 0; i < 55; i++) tuft(c, 132 + 249 * rng(), 339 + 20 * rng(), .27 + .58 * rng(), i % 3 ? C.ok : grass, 754 + i);
  }));
}

export function fields() {
  return cached("fields", () => plate(344, 186, c => {
    c.translate(-419, -228); c.clip(glass);
    const face = new Path2D("M409 407L469 342Q521 320 624 321Q714 316 769 328V419H409Z");
    fill(c, face, mix(C.energy, grass, .42));
    bloom(c, 696, 390, 95, 29, umber, .49, 18); grain(c, face, .68);
    const rng = brushRandom(209);
    for (let i = 0; i < 15; i++) {
      const x = 498 + i * 18, h = .086 + rng() * .053;
      stalk(c, x, 328 - h * 566, h, .16 * sin(i), 0, i % 2 === 1);
    }
    for (let j = 0; j < 8; j++) {
      const x = 523 + j * 31, d = 20 * j - 106;
      line(c, `M${x} 329l${d} 77`, umber, 8);
      for (let i = 0; i < 19; i++) {
        const u = i / 18;
        tuft(c, x + u * d + 4 * rng(), 332 + 76 * u, .16 + .28 * u, j % 2 ? grass : C.ok, j * 17 + i + 1);
      }
    }
  }));
}

export function ocean(c: Pen, t: number) {
  c.drawImage(cached("lagoon", () => plate(445, 85, q => {
    q.translate(-97, -329);
    const basin = new Path2D("M100 348Q236 332 342 347T503 408H100Z");
    fill(q, basin, turquoise); q.clip(basin);
    bloom(q, 245, 399, 223, 38, C.membrane, .88, 633);
    bloom(q, 370, 367, 85, 49, C.water, .4, 29);
    fill(q, "M98 391Q146 367 194 389T315 405L515 388V411H95Z", wash(sea, .69));
    const rng = brushRandom(8851);
    for (let i = 0; i < 70; i++) {
      const x = 98 + 246 * rng(), y = 402 - 4 * rng() - 7 * cos(x * .04);
      const h = -(5 + 11 * rng());
      line(q, `M${x} ${y}q-4 -7 2 ${h}m-2 5l-5 -5m6 9l5 -7`, wash(i % 3 ? pine : wheat, .61), 1.55);
    }
    line(q, basin, C.water, 4); grain(q, basin, .6);
  })), 97, 329, 445, 85);
  const rng = brushRandom(775);
  for (let j = 0; j < 46; j++) {
    const x = 123 + 236 * rng() + 8 * sin(t + j), y = 351 + rng() * 49 + 1.6 * cos(t * 1.48 + x);
    line(c, `M${x} ${y}q8 2 ${8 + 24 * rng()} -.5`, wash(C.water, .47 + .27 * sin(j + t)), 1.47);
  }
}

// Seen again on the boat. Two hoods, soup bowls and a shared plank.
export function supper(c: Pen, t: number, sit: number, breath: number) {
  const skin = mix(C.proton, C.paper, .64);
  c.save(); c.lineCap = "round";
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    const coat = s > 0 ? C.energy : turquoise;
    const dy = -64 * (1 - sit) + 3 * breath * sin(t * 3 + s);
    const toe = 201 - sit * 28;
    line(c, "M-269 79H-154M-235 85V159M-176 85V159", umber, 15);
    line(c, "M-267 75H-154", wheat, 6);
    line(c, `M-218 ${29 + dy}L${-toe} 68V150h24`, C.ink, 41);
    line(c, `M${-toe} 87V139`, dusk, 34);
    c.translate(-217, dy);
    const cape = new Path2D("M-64 -66Q-96 -171 -22 -192Q42 -209 61 -138L80 -120L53 -117Q61 -79 32 -66Q60 -50 70 18L92 64Q26 52 -3 64L-96 55Q-79 16 -79 -22Z");
    fill(c, cape, coat); line(c, cape, C.ink, 4);
    c.save(); c.clip(cape);
    bloom(c, -58, 4, 83, 137, C.ink, .57, 27);
    line(c, "M-61 -136Q-24 -222 41 -162M-95 24L5 41M-80 -56Q-53 -30 2 -42", wash(ivory, .72), 7);
    grain(c, cape, .43); c.restore();
    const face = "M60 -154Q-13 -157 -10 -101Q-4 -54 46 -69Q60 -71 58 -99L69 -105L57 -119Z";
    fill(c, face, skin); line(c, face, umber, 3);
    line(c, "M-4 -102Q3 -138 62 -135L79 -121Q49 -163 11 -159Q-20 -127 -4 -102", C.ink, 7);
    line(c, "M36 -88Q47 -82 54 -88M33 -111L42 -109", umber, 3);
    dot(c, 41, -108, 3, umber);
    const sip = sit * (.5 + .5 * cos(2.85 * t + s));
    const x = 112 - 30 * sip, y = -15 - 56 * sip;
    const arm = `M-34 -24Q-30 48 3 32L${x - 19} ${y + 11}`;
    line(c, arm, C.ink, 39); line(c, arm, coat, 33);
    c.translate(x, y);
    fill(c, "M-40 0H40Q35 36 0 36Q-35 36 -40 0Z", C.water);
    line(c, "M-40 0Q-33 36 0 36T40 0", dusk, 3);
    fill(c, oval(0, 0, 40, 9), umber); fill(c, oval(0, 1, 35, 6), wheat);
    fill(c, oval(-24, 19, 17, 10, .55), skin);
    line(c, "M-33 14L-18 21M-35 19L-23 26", umber, 1.8);
    c.restore();
  }
  line(c, "M-90 165V55H90V165", umber, 17);
  line(c, "M-144 54H144", wheat, 24);
  line(c, "M-145 63H145", umber, 6);
  c.restore();
}

// The crew breathe inside the glass until the two years are up.
export function gallery(c: Pen, t: number, strain: number, open: number, exit: number) {
  const room = "M167 413V293L184 277H739L758 293V413Z";
  fill(c, room, ivory); line(c, room, umber, 4);
  line(c, "M169 294H757M168 412H758", dusk, 6);
  fill(c, "M167 414H758L781 446H144Z", mix(ivory, dusk, .28));
  const advance = (u: number) => .5 - .5 * cos(PI * clamp(u));
  const colours = [turquoise, umber, dusk, C.proton, sea, C.inkSoft, umber, turquoise];
  for (let i = 0; i < 8; i++) {
    const pant = strain * sin(7 * (t + i * 2));
    const pace = 3 * clamp((exit - .04 * (i % 3)) / .92);
    const first = (advance(pace) + advance(pace - 2)) / 2, second = advance(pace - 1);
    const k = (first + second) / 2;
    const lead = i % 2 ? 1 : -1;
    const walk = (first - second) * lead;
    const size = .93 + .05 * sin(i * 11), h = size + .16 * k;
    const spread = (i - 3.5) * 2.6;
    const x = 218 + i * 67 + (i > 3 ? 20 : 0) + spread * k;
    const foot = 407 + 32 * k;
    fill(c, oval(x, foot, 23 * h, 3.2), wash(umber, .36));
    c.save(); c.translate(x, foot); c.scale(h, h);
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      // Each foot stays on its mark until the other has landed.
      const step = s === lead ? first : second;
      const dx = (12 * s * (size + .16 * step) + spread * (step - k)) / h;
      const lift = Math.abs(sin(PI * step * (s === lead ? 2 : 1)));
      const y = -5 + 32 * (step - k) / h - 6 * lift;
      line(c, `M${s * 7} -43L${s * (10 + 3 * lift)} ${(y - 43) / 2}L${dx} ${y}h4`, C.ink, 9);
    }
    c.translate(0, -45 + 12 * strain + 1.2 * sin(PI * pace) ** 2);
    c.rotate((.14 + .1 * sin(i * 5)) * strain);
    const skin = mix(C.proton, ivory, .45 + .11 * sin(i * 4));
    const hair = [C.ink, umber, dusk, umber][i % 4];
    fill(c, "M-15 8L-16 -25Q-12 -41 1 -36Q13 -39 15 -25L16 7Q1 12 -15 8Z", colours[i]);
    line(c, "M-10 4Q1 7 12 4M-10 -24L-8 -9", wash(ivory, .4), 1.6);
    line(c, "M-7 -32Q-1 -26 8 -32", wheat, 2);
    line(c, "M0 -39V-31", umber, 9);
    c.save(); c.translate(2 * strain, -44 + 2.5 * pant);
    if ([1, 3, 4, 6].includes(i)) fill(c, oval(-2, 1, 12, 15), hair);
    fill(c, oval(0, 0, 10, 12), skin);
    fill(c, i % 2 ? "M-10 8Q-17 -18 1 -14Q11 -14 11 -2L4 -8Q1 -1 -6 -1Z"
      : "M-10 3Q-16 -16 1 -14Q14 -14 10 -2Q1 -8 -6 -5Z", hair);
    line(c, "M-4 1h2M4 1h2", C.ink, 1.35);
    fill(c, oval(2, 6, 2.5, 1 + strain * (2 + pant)), umber); c.restore();
    for (const s of [-1, 1]) {
      const tx = s * (21 - 19 * strain), ty = 7 - 14 * s * walk - (s > 0 ? 26 : 12) * strain;
      line(c, `M${s * 12} -29L${s * 21} -8L${tx} ${ty + 2 * pant}`, colours[i], 9);
      dot(c, tx, ty + 2 * pant, 4.6, skin);
    }
    faded(c, strain, () => {
      for (let j = 0; j < 2; j++) line(c, `M16 ${-40 + j * 7}l${6 + 4 * pant} ${5 * j - 2}`, umber, 2);
    });
    c.restore();
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? 171 : 754;
    const end = x - side * 291 * (1 - open);
    fill(c, `M${x} 297H${end}V410H${x}Z`, wash(C.membrane, .21));
    line(c, `M${end} 294V411`, umber, 5);
  }
}
