// A cut through the near slope has the same double well as the course figure.
// Further up the mountain the two tracks meet and turn into a single track.
import { height } from "../../sims/fate-valleys-model";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, W, cached, clamp, faded, ground, lerp, mix, wash } from "../kit";

type Point = [number, number];
type Branch = "skin" | "muscle" | "nerve" | "outer";
const pine = mix(C.ok, C.ink, .66), slate = mix(C.machine, C.reporterA, .36);
const dawn = mix(C.energy, C.proton, .47), moss = mix(C.ok, C.energy, .42);
export const well = (x: number): Point => [480 + 220 * x, 426 - 550 * height(x, 1)];

function bend(a: Point, b: Point, d: Point, e: Point, u: number): Point {
  const v = 1 - u;
  const axis = (i: number) => a[i] * v ** 3 + 3 * b[i] * u * v * v + 3 * d[i] * u * u * v + e[i] * u ** 3;
  return [axis(0), axis(1)];
}

/** Ground under the rolling ball, from the summit to a valley floor. */
export function track(branch: Branch, u: number): Point {
  const fork: Point = [472, 192];
  if (u <= .24) return bend([480, 121], [490, 149], [457, 158], fork, u / .24);
  const s = branch === "skin" || branch === "nerve" ? -1 : 1;
  const shoulder: Point = [480 + s * 125, 254];
  if (u < .6) return bend(fork, [472 + 22 * s, 224], [480 + 87 * s, 206], shoulder, (u - .24) / .36);
  const v = (u - .6) / .4;
  if (branch === "outer" || branch === "nerve")
    return bend(shoulder, [480 + 177 * s, 287], [480 + 265 * s, 241], [480 + 368 * s, 327], v);
  return bend(shoulder, [480 + s * 164, 300], [480 + s * 217, 337], well(s), v);
}

function range(c: Pen, points: Point[], colour: string, seed: number) {
  const rand = brushRandom(seed), path = new Path2D();
  let [x, y] = points[0];
  for (const [x1, y1] of points.slice(1)) {
    const n = Math.ceil((x1 - x) / 2.2);
    for (let i = 0; i < n; i++) {
      const f = i / n;
      path.lineTo(lerp(x, x1, f), lerp(y, y1, f) + 4 * Math.sin(i / 5) + 5 * rand());
    }
    x = x1; y = y1;
  }
  path.lineTo(966, 470); path.lineTo(-6, 470);
  fill(c, path, colour);
  c.save();
  c.clip(path);
  for (const [px, py] of points) {
    bloom(c, px - 28, py, 70, 73, C.ink, .12, ++seed);
    bloom(c, px + 66, py + 51, 109, 31, C.paper, .39, ++seed);
  }
  c.restore();
  grain(c, path, .56);
}

/** Ragged stands of firs. The little ones give the pass its scale. */
function grove(c: Pen, seed: number, side: number, y: number, h: number, colour: string) {
  const rand = brushRandom(seed);
  c.save();
  if (side > 0) { c.translate(W, 0); c.scale(-1, 1); }
  const extent = h > 100 ? 175 : 126;
  const bank = (x: number) => y + x * .72 + 6 * Math.sin(x / 17 + seed) + 7 * Math.sin(x / 29);
  const land = new Path2D();
  for (let x = -10; x <= extent + 275; x += 2) land.lineTo(x, bank(x) + 5 * rand());
  land.lineTo(extent + 275, 620); land.lineTo(-10, 620);
  fill(c, land, colour);
  grain(c, land, .52);
  for (let i = 0; i < 47; i++) {
    const x = rand() * extent, base = bank(x) + 9;
    const size = h * (.23 + rand() * .91) * (1 - .72 * x / extent);
    const path = new Path2D();
    const lean = (rand() - .5) * .072;
    for (let j = 0; j < 16; j++) {
      const v = j / 16, tip = base - size * (1 - v * .89);
      const trunk = x + lean * (base - tip);
      path.moveTo(trunk, tip);
      const d = size * (.018 + .087 * v ** .7) * (.72 + rand() * .48);
      for (const s of [1, -1]) {
        path.lineTo(trunk + s * d * .39, tip + size * .081);
        path.lineTo(trunk + s * d * .31, tip + size * .046);
        path.lineTo(trunk + s * d, tip + size * (.12 + .043 * rand()));
        path.lineTo(trunk + s * d * .72, tip + size * .125);
        path.lineTo(trunk + s * d * .85, tip + size * .148);
        path.lineTo(trunk, tip + size * .11);
        path.lineTo(trunk, tip);
      }
    }
    const ink = mix(colour, C.ink, .26 * rand());
    fill(c, path, ink);
    line(c, `M${x + lean * size * .92} ${base - size * .92}L${x} ${base}`, ink, .014 * size);
  }
  c.restore();
}

function sky(c: Pen) {
  c.drawImage(ground(), 0, -90, W, 650);
  bloom(c, 266, -15, 515, 137, slate, .35, 471);
  bloom(c, 710, 68, 400, 149, dawn, .25, 92);
  bloom(c, 585, 120, 341, 77, C.energy, .33, 8);
  bloom(c, 643, 98, 172, 65, dawn, .44, 63);
  dot(c, 627, 90, 39, mix(C.energy, C.card, .84));
  range(c, [[-12, 92], [131, 146], [212, 64], [245, 97], [278, 85], [343, 137], [403, 111],
    [581, 164], [694, 127], [778, 54], [842, 120], [968, 65]], mix(C.machine, C.paper, .64), 8);
  range(c, [[-10, 48], [93, 108], [122, 100], [211, 173], [243, 158], [401, 209],
    [629, 216], [812, 138], [863, 151], [968, 87]], mix(slate, C.paper, .36), 19);
  for (const s of [-1, 1]) grove(c, 48 + s, s, 177, 32, mix(pine, C.paper, .36));
}

const face = "M-5 180Q96 249 216 183C288 147 313 179 394 127Q430 102 474 115C550 99 568 152 640 167Q756 208 813 191Q903 158 969 181V560H-5Z";

function highlands(c: Pen) {
  const land = new Path2D(face);
  fill(c, land, mix(moss, C.paper, .52));
  c.save();
  c.clip(land);
  bloom(c, 505, 151, 204, 72, C.energy, .41, 37);
  bloom(c, 330, 315, 174, 127, pine, .38, 213);
  bloom(c, 827, 299, 165, 129, slate, .37, 19);
  for (const s of [-1, 1]) {
    c.save();
    if (s > 0) { c.translate(W, 0); c.scale(-1, 1); }
    const slope = new Path2D("M-9 149 Q122 261 216 183C303 145 333 144 413 124C372 178 324 170 315 197C260 194 278 239 164 249Q75 283 -9 259Z");
    fill(c, slope, wash(s > 0 ? pine : slate, .36));
    fill(c, "M216 183Q273 159 305 164Q240 171 193 216L139 238L190 199L31 222Z", wash(pine, .23));
    fill(c, "M478 192C456 218 434 212 398 227Q315 266 312 289C355 273 369 259 384 269Q418 228 478 192Z", wash(pine, s < 0 ? .5 : .28));
    // Sunlit rock, broken by the grain of the hillside.
    fill(c, "M474 115L402 128L386 144L393 143L367 176L390 158L381 187L417 143L413 153L437 131L442 133Z", wash(C.paper, .55));
    fill(c, "M401 133L376 161L389 154L357 186L365 170L338 185L315 212L348 169Z", wash(pine, .37));
    fill(c, "M148 230L182 208L169 230L202 203L168 246L165 238L124 258Z", wash(pine, .34));
    const cuts = new Path2D(), rand = brushRandom(117 + s);
    for (let i = 0; i < 640; i++) {
      const x = 454 * rand(), y = 117 + (1 - x / 454) * 118 + 79 * rand();
      const d = 3 + rand() ** 3 * 22;
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo(x - d / 3, y + d / 2, x - d, y + d * (.6 + rand() * .26));
    }
    line(c, cuts, wash(pine, .24), .7);
    c.restore();
  }
  // Pale grass follows the winding troughs. All the routes are visible before one is chosen.
  const rand = brushRandom(41);
  for (const b of ["nerve", "outer", "muscle", "skin"] as const) {
    const path = new Path2D(), start = b === "nerve" || b === "outer" ? .6 : 0;
    for (let j = 0; j <= 120; j++) {
      const u = lerp(start, 1, j / 120);
      const [x, y] = track(b, u);
      const w = (start ? 5 + 7 * u : 7 + 38 * u ** 3) * (.8 + .24 * rand());
      if (!(j % 6)) bloom(c, x, y, 1.6 * w, w, C.paper, .38, 17 + j);
      path.lineTo(x, y);
    }
    line(c, path, wash(C.paper, .6), start ? 6 : 11);
    line(c, path, wash(dawn, .51), start ? 1.4 : 3.5);
  }
  c.restore();
  grain(c, land, .45);
  line(c, land, wash(pine, .6), 1.3);

  // A section in the foreground. The cell attempting to cross stays on this lip.
  const edge = new Path2D("M-6 211C51 249 39 346 106 350C142 352 132 290 156 290Q170 290 183 333");
  for (let i = -135; i <= 135; i++) edge.lineTo(...well(i / 100));
  edge.bezierCurveTo(811, 230, 801, 370, 864, 347);
  edge.quadraticCurveTo(934, 333, 968, 201);
  const wall = new Path2D(edge);
  wall.lineTo(968, 551); wall.lineTo(-6, 551);
  fill(c, wall, mix(pine, slate, .36));
  c.save();
  c.clip(wall);
  bloom(c, 450, 326, 120, 148, pine, .8, 86);
  bloom(c, 540, 327, 134, 116, moss, .45, 24);
  bloom(c, 255, 500, 258, 97, C.paper, .6, 13);
  bloom(c, 754, 488, 215, 85, C.paper, .52, 49);
  const h = new Path2D();
  for (let x = 0; x < 960; x += 2.6 + rand()) {
    const y = well(clamp((x - 480) / 220, -1.35, 1.35))[1];
    h.moveTo(x, y);
    h.quadraticCurveTo(x - 14, y + 43, x - 37 - 8 * rand(), y + 69 + 36 * rand());
  }
  line(c, h, wash(C.ink, .35), .63);
  c.restore();
  grain(c, wall, .62);
  line(c, edge, mix(C.energy, C.paper, .73), 7);
  line(c, edge, pine, 1.85);
  for (const s of [-1, 1]) {
    grove(c, 64 + s, s, 331 + s * 17, 86, mix(pine, slate, .28));
    grove(c, 18 + s, s, 422 - s * 14, 161, pine);
    grove(c, 38 + s, s, 522 + s * 23, 106, mix(pine, C.ink, .6));
  }
}

// One lamp per gene in the rounded count. The brightest ones brighten and
// dim independently while the audience considers the question.
const twinkle = (() => {
  const rand = brushRandom(273);
  return Array.from({ length: 280 }, () => ({ x: rand() * W, y: 220 + rand() * 260 }));
})();

function lights(c: Pen) {
  const random = brushRandom(689);
  for (let i = 0; i < 20_000 - twinkle.length; i++) {
    const depth = Math.floor(i / 200) / 100;
    const x = 4.8 * (i % 200 + random()), top = 122 + .22 * Math.abs(x - 480);
    const y = lerp(top, 544, depth) + (.5 - random()) * 3 + 24 * Math.sin(x / 70 + depth * 3) * depth;
    const r = .34 + depth * .47, hot = random();
    dot(c, x, y, hot > .94 ? r * 1.94 : r, hot > .94 ? C.paper : hot > .66 ? C.energy : C.machine);
  }
}

/** The same hillside in daylight and in the light of thousands of gene switches. */
export function landscape(c: Pen, t: number, dusk = 0, lit = 0) {
  c.drawImage(cached("dawn", () => plate(W, 640, q => { q.translate(0, 90); sky(q); })), 0, -90, W, 640);
  const cloud = cached("mist", () => plate(540, 52, q => {
    bloom(q, 255, 26, 204, 12, C.paper, .56, 47);
    bloom(q, 290, 19, 105, 5, C.paper, .63, 1);
  }));
  c.drawImage(cloud, 402 + 45 * Math.sin(t * .09), 76, 515, 43);
  c.drawImage(cloud, -82 + 45 * Math.sin(t * .13), 114, 530, 71);
  c.drawImage(cached("valleys", () => plate(W, 550, highlands)), 0, 0, W, 550);
  faded(c, .72 * dusk, () => c.drawImage(ground("night"), 0, -90, W, 640));
  faded(c, lit, () => {
    c.drawImage(cached("lights", () => plate(W, 550, lights)), 0, 0, W, 550);
    for (const [i, { x, y }] of twinkle.entries()) {
      const blink = .5 + .5 * Math.sin(t * 1.35 + i * 2.3);
      dot(c, x, y, blink * 4, wash(C.energy, .35));
      dot(c, x, y, blink * 2.4, C.paper);
    }
  });
}
