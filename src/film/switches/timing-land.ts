import { height, ridge } from "../../sims/fate-valleys-model";
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, mix, wash } from "../kit";

const pine = mix(C.ok, C.ink, .66), slate = mix(C.machine, C.reporterA, .36);
const sunlight = mix(C.energy, C.paper, .73);

function strata() {
  return plate(480, 370, q => {
    const rock = new Path2D("M0 0H480V370H0Z");
    q.fillStyle = mix(pine, slate, .4);
    q.fill(rock);
    bloom(q, 188, 172, 115, 181, pine, .87, 43);
    bloom(q, 302, 100, 120, 107, mix(C.ok, C.energy, .35), .45, 732);
    bloom(q, 144, 323, 175, 87, C.paper, .48, 11);
    bloom(q, 396, 314, 118, 82, C.paper, .34, 251);
    const rand = brushRandom(147), cuts = new Path2D();
    for (let x = 0; x < 540; x += 2.7 + rand()) {
      const y = 156 + 36 * Math.sin(x / 36) + 28 * rand();
      cuts.moveTo(x, y - 123);
      cuts.quadraticCurveTo(x - 15, y + 22, x - 53 - 37 * rand(), y + 137);
    }
    line(q, cuts, wash(C.ink, .26), .68);
    grain(q, rock, .67);
  });
}

// Look across a section of the mountain. The lip follows the ball downhill.
// As in the course figure, fit the sides to the frame as the wells deepen.
export const width = 163;
const extent = 240 / width;
export function section(c: Pen, tick: number, x: number, radius: number) {
  const r = ridge(tick), floor = 328 + 32 * clamp((tick - 225) / 385) + 64 * clamp((tick - 610) / 240);
  const rise = 172 / height(extent, r);
  const y = (dx: number) => floor - rise * height(dx / width, r);
  // The rock is translucent during a change of trial. Carry the wash
  // behind it all the way past the lower edge of the screen.
  c.drawImage(cached("grass", grass), -240, 146, 480, 400);
  const edge = new Path2D();
  for (let dx = -240; dx <= 240; dx++) edge.lineTo(dx, y(dx));
  const wall = new Path2D(edge);
  wall.lineTo(240, 542); wall.lineTo(-240, 542);
  c.save(); c.clip(wall);
  c.drawImage(cached("strata", strata), -240, floor - 174, 480, 450);
  // Fine seams follow the fold, so the rising ridge reads even behind the ball.
  for (const d of [10, 15, 23, 36, 58, 91]) {
    c.save(); c.translate(0, d);
    line(c, edge, wash(sunlight, .38 - .003 * d), 1);
    c.restore();
  }
  c.restore();
  line(c, edge, sunlight, 7);
  line(c, edge, pine, 2);
  return contact(y, x, radius);
}

// Contact travels round the ball as the slope steepens.
function contact(y: (dx: number) => number, x: number, radius: number) {
  let centre = y(x) - radius;
  for (let d = 1; d < radius; d++)
    centre = Math.min(centre, Math.min(y(x - d), y(x + d)) - Math.sqrt(radius ** 2 - d ** 2));
  return centre;
}

// Continue the upper slope down to the changing section, hiding the fixed
// fork in the original painting. The grass marks run along the grade.
function grass() {
  return plate(480, 400, q => {
    const face = new Path2D("M0 45Q33 39 43 31L38 36Q98 20 132 40L124 42Q164 57 232 43Q276 45 316 28L303 38Q354 19 383 29Q450 50 480 35V400H0Z");
    const moss = mix(C.ok, C.energy, .42);
    fill(q, face, mix(moss, C.paper, .53));
    q.save(); q.clip(face);
    bloom(q, 161, 84, 109, 77, C.energy, .31, 611);
    bloom(q, 276, 131, 144, 85, C.paper, .69, 133);
    bloom(q, 178, 235, 108, 82, C.paper, .57, 8);
    bloom(q, 55, 119, 123, 139, pine, .63, 451);
    bloom(q, 429, 124, 119, 131, slate, .54, 173);
    bloom(q, 227, 38, 124, 38, C.energy, .33, 51);
    const rand = brushRandom(619);
    for (const s of [-1, 1]) {
      q.save();
      if (s > 0) { q.translate(480, 0); q.scale(-1, 1); }
      fill(q, "M-10 36Q96 110 224 41Q166 89 119 91L141 80Q88 94 41 149L49 124L-10 222Z", wash(pine, .26));
      fill(q, "M-4 15Q42 64 118 44L149 57L125 54Q70 57 20 101L37 74L-5 135Z", wash(pine, .25));
      fill(q, "M0 90L85 43L61 62L138 39L66 74L85 60L53 76L63 64Z", wash(C.paper, .38));
      const cuts = new Path2D();
      for (let i = 0; i < 740; i++) {
        const x = rand() * 230, y = rand() * 246;
        const d = 3 + 27 * rand() ** 5;
        cuts.moveTo(x, y);
        cuts.quadraticCurveTo(x - d * .28, y + d * .64, x - d * .83, y + d);
      }
      line(q, cuts, wash(pine, .17), .63);
      q.restore();
    }
    // The narrow path fans out into pale grass at the bottom of the grade.
    const trail = "M232 43C226 80 146 77 135 129Q129 157 160 178";
    line(q, trail, wash(C.paper, .54), 12);
    line(q, trail, wash(C.energy, .36), 3);
    for (let i = 0; i < 15; i++) {
      const u = i / 14;
      bloom(q, 136 + 59 * u * u, 124 + 64 * u, 12 + 33 * u, 14 + 17 * u, C.paper, .21 - .16 * u, 391 + i);
    }
    q.restore();
    grain(q, face, .58);
  });
}

// Both crests run down into a single trough.
function level(x: number) {
  const floor = 499;
  const s = x < 480 ? -1 : 1;
  const dx = x - 480 - s * 214;
  return floor - 4 * height(dx / (dx * s > 0 ? 266 : 214), 1) * (floor - 347 - 45 * s);
}

export const perched = (x: number, radius: number) => contact(level, x, radius);

export function crests(c: Pen) {
  const edge = new Path2D();
  for (let x = 0; x <= 960; x++) edge.lineTo(x, level(x));
  const wall = new Path2D(edge);
  wall.lineTo(960, 540); wall.lineTo(0, 540);
  c.save(); c.clip(wall);
  c.drawImage(cached("strata", strata), 0, 204, 960, 402);
  for (const d of [7, 14, 24, 39, 63, 98]) {
    c.save(); c.translate(0, d); line(c, edge, wash(sunlight, .35 - .002 * d), 1.3); c.restore();
  }
  c.restore();
  line(c, edge, sunlight, 5);
}
