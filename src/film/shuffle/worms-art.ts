// A travelling bend runs from the blunt head to the fine tail. Integrate
// directions, not heights, to keep body length and the spacing of the
// pharynx, gut and eggs fixed as the animal turns.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { bacterium, petriDish } from "../cells";
import { oval } from "../cells-art";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";

const { cos, sin, PI } = Math;
const teal = mix(C.ok, C.membrane, .46), ink = mix(teal, C.ink, .65);
const rust = mix(C.selfish, C.ink, .36);
const count = 92;

// Small pools along the animal follow the same tangents as its contour.
function pigment() {
  return plate(72, 40, c => {
    bloom(c, 32, 17, 28, 11, teal, .38, 7);
    bloom(c, 39, 23, 21, 5, ink, .37, 43);
    bloom(c, 16, 18, 10, 6, C.card, .52, 27);
    c.globalCompositeOperation = "source-atop";
    grain(c, oval(36, 20, 40, 20), .78);
  });
}

export function worm(c: Pen, t: number, x: number, y: number, length: number, angle: number, id: number, dead = 0,
  male = false) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const size = length / 400;
  c.scale(size, size);
  const phase = t * (1.26 + .25 * cos(id * 4)) + 3.51 * id;
  const wave = 8.36 + 1.6 * sin(id * 7);
  const bend = (.96 + .17 * cos(id * 3)) * (1 - .73 * dead);
  const step = 400 / count;
  let u = 0, v = 0;
  const pts = Array.from({ length: count + 1 }, (_, i) => {
    const a = i / count;
    const h = bend * cos(a * wave - phase) + .53 * (a - .5) * sin(id + t * .36) + .08 * sin(a * 16 - phase);
    const taper = male ? .56 + 5 * (1 - a) : (1 - a) * 6.1;
    const w = (male ? 11.7 : 14.5) * (1 - .98 * (a - .49) ** 2) * Math.min(1, .43 + a * 3.5, taper);
    const point = { x: u, y: v, h, w };
    u += step * cos(h);
    v += step * sin(h);
    return point;
  });
  const centre = (axis: "x" | "y") => pts.reduce((n, p) => n + p[axis], 0) / pts.length;
  c.translate(-centre("x"), -centre("y"));
  function edge(path: Path2D, offset: number, start: number, end: number) {
    const sign = Math.sign(end - start);
    for (let i = start; i !== end + sign; i += sign) {
      const { x, y, h, w } = pts[i];
      path.lineTo(x - sin(h) * w * offset, y + cos(h) * w * offset);
    }
  }
  function ribbon(a: number, b: number, start: number, end: number) {
    const path = new Path2D();
    edge(path, a, start, end);
    edge(path, b, end, start);
    path.closePath();
    return path;
  }
  const body = new Path2D();
  const head = pts[0];
  body.arc(0, 0, head.w, head.h + PI / 2, head.h + 1.5 * PI);
  edge(body, -1, 0, count);
  if (male) {
    const tail = pts[count];
    body.arc(tail.x, tail.y, tail.w, tail.h - PI / 2, tail.h + PI / 2);
  }
  edge(body, 1, count, 0);
  body.closePath();
  const tint = mix(teal, C.dead, dead), rim = mix(ink, C.dead, dead);
  fill(c, body, wash(C.card, .88));
  fill(c, body, wash(tint, .18));
  fill(c, ribbon(.16, .98, 2, count - 1), wash(tint, .33));
  fill(c, ribbon(.61, .89, 4, count - 4), wash(tint, .54));
  fill(c, ribbon(-.91, -.68, 3, count - 2), wash(C.card, .94));
  fill(c, ribbon(-.37, .46, 16, 84), wash(mix(C.energy, rim, .35), .42));
  fill(c, ribbon(-.6, -.34, 21, 73), wash(tint, .38));
  fill(c, ribbon(-.2, .41, 1, 17), wash(tint, .47));
  if (length > 200) {
    c.save();
    c.clip(body);
    const pools = cached("cuticle", pigment);
    for (let i = 3; i < count; i += 8) {
      const p = pts[i];
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.h);
      c.drawImage(pools, -36, -p.w * 1.14, 72, p.w * 2.8);
      c.restore();
    }
    const rng = brushRandom(3193);
    for (let i = 0; i < 245; i++) {
      const p = pts[17 + Math.floor(rng() * 65)], d = p.w * (rng() - .46);
      dot(c, p.x - d * sin(p.h), p.y + d * cos(p.h), .36 + rng(), wash(rim, .36));
    }
    c.restore();
  }
  const gut = new Path2D();
  edge(gut, .19, 0, 83);
  line(c, gut, wash(rim, .8), 1.56);
  // A double-lobed pharynx. Only the egg-layers carry embryos.
  for (const i of male ? [7, 15] : [7, 15, 36, 42, 48, 54]) {
    const p = pts[i], bulb = i < 17;
    const d = bulb ? -1.3 : 2 + 2 * sin(i * .8);
    const px = p.x + sin(p.h) * d, py = p.y - cos(p.h) * d;
    const ovalBody = oval(px, py, bulb ? (i === 7 ? 9 : 6) : 10.3, bulb ? 4.3 : 6.8, p.h + .22 * sin(i));
    fill(c, ovalBody, bulb ? mix(tint, C.paper, .48) : mix(C.energy, C.card, .75));
    line(c, ovalBody, rim, 1.27);
    if (!bulb) dot(c, px, py, 2.8, wash(C.energy, .58));
  }
  if (length > 200) {
    const fibres = new Path2D();
    for (const p of pts.slice(4, -4)) {
      const { x, y, w, h } = p;
      fibres.moveTo(x - sin(h) * .94 * w, y + cos(h) * .94 * w);
      fibres.lineTo(x - sin(h) * .57 * w + cos(h) * 1.7, y + cos(h) * .57 * w + sin(h) * 1.7);
    }
    line(c, fibres, wash(rim, .51), .53);
  }
  line(c, body, rim, Math.max(1.9, 1.84 / size));
  c.restore();
}

// The spreading stain and the individual bacterial rods have a common
// origin. Keep the front irregular, with islands just ahead of it.
function stain() {
  return plate(630, 505, c => {
    c.translate(90, 65);
    const rng = brushRandom(3747);
    bloom(c, 202, 91, 188, 100, C.selfish, .49, 417);
    bloom(c, 131, 122, 131, 93, rust, .63, 651);
    bloom(c, 102, 173, 78, 87, rust, .53, 114);
    bloom(c, 273, 98, 87, 69, C.selfish, .74, 27);
    for (let i = 0; i < 65; i++) {
      const a = rng() * PI * 2, r = rng();
      const x = 185 + 162 * r * cos(a), y = 126 + 93 * r * sin(a) - .34 * (x - 186);
      bloom(c, x, y, 8 + 33 * rng(), 7 + 32 * rng(), i % 3 ? rust : C.selfish, .1 + .32 * rng(), 21 + i);
    }
    for (let i = 0; i < 340; i++) {
      const x = rng() * 406, y = 214 - .33 * (x - 188) + 42 * (rng() - rng());
      dot(c, x, y, .58 + 3 * rng() ** 3, wash(rust, .26 + .5 * rng()));
    }
    const area = new Path2D();
    area.rect(-90, -65, 630, 505);
    c.globalCompositeOperation = "source-atop";
    grain(c, area, .76);
  });
}

function bacteria(c: Pen, t: number, k: number, id: number) {
  if (k <= 0) return;
  c.save();
  c.translate(-55, -113);
  c.rotate(.08 * sin(id));
  c.drawImage(cached("colony", stain), -235 * k, -174 * k, 630 * k, 505 * k);
  const rng = brushRandom(23753 + id);
  for (let i = 0; i < 64; i++) {
    const a = rng() * 2 * PI, r = Math.sqrt(rng());
    const x = 63 + 179 * r * cos(a), y = 22 + 90 * r * sin(a) - .3 * x;
    const phase = t * .7 + i, angle = rng() * PI + .3 * sin(phase);
    const size = (i < 5 ? 32 : 11 + 13 * rng()) * ease(k, r * .53, .36);
    bacterium(c, x * k + 5 * cos(phase), y * k + 6 * sin(phase * .85), size,
      { t: phase, angle, colour: C.selfish, cut: 0 });
  }
  c.restore();
}

// Layout in a dish 430 units across. The order gives a scattered thinning
// of the left population, not a line sweeping from one side to the other.
const field = [
  [7, 5, 172, -.38], [-81, -118, 130, 2.56], [107, 97, 122, -.9],
  [137, -39, 136, 1.28], [-138, 44, 133, 1.22], [-5, 143, 145, .1],
  [-22, -71, 122, .37], [-73, 73, 119, 2.84], [58, -131, 136, .6],
  [-137, -36, 109, -1.38], [58, 63, 132, .81], [-67, -11, 103, 1.66],
];

export function culture(c: Pen, t: number, right: boolean, close: number, grow: number, lost: number, fixed = false) {
  const id = (right ? 17 : 0) + (fixed ? 34 : 0);
  petriDish(c, 0, 0, 430, {
    t, tilt: .06, colour: mix(C.membrane, C.ok, .67),
    inside() {
      fill(c, oval(0, 0, 200, 200), wash(C.water, .31));
      bacteria(c, t, grow, id);
      // A closer look isolates one animal, or a pair, inside the dish.
      for (let i = field.length - 1; i >= 0; i--) {
        const [x, y, length, angle] = field[i];
        const n = i + id, phase = n + t * .43;
        const solo = i === 0 || right && i === 1;
        const die = ease(lost, .8 * (field.length - 1 - i) / (field.length - 1), .2);
        const alpha = (solo ? 1 : 1 - close) * (1 - ease(die, .34, .66));
        faded(c, alpha, () => {
          const k = solo ? close : 0;
          worm(c, t, lerp(x, 0, k) + 7 * sin(phase), lerp(y, i ? -62 : 51, k) + 8 * cos(phase),
            lerp(length, i ? 293 : 351, k), lerp(angle, i ? PI - .18 : -.16, k) + .11 * sin(phase),
            n, die, right && i % 3 === 1);
        });
      }
    },
  });
}
