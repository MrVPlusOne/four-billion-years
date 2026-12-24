// Keep the same cell under the lens. The two ends of this stretch of
// vessel are wide enough for it to unfold again.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { capillary } from "../cells";
import { oval } from "../cells-art";
import { C, cached, faded, ground, mix, wash } from "../kit";
import { oxygen } from "../membrane";
import { glide, globin } from "./sickle-art";

const { abs, sin, cos, PI } = Math;
const rose = css("--cell");
const ink = mix(C.machine, C.ink, .69);

export function tissue(c: Pen) {
  c.drawImage(cached("tissue", () => plate(960, 540, p => {
    p.drawImage(ground(), 0, 0, 960, 540);
    const random = brushRandom(482);
    for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) {
      p.save();
      p.translate(123 * i + 34 * random() - 15, 69 * j + 14 * random());
      p.rotate(.42 * (random() - .6));
      const shape = new Path2D("M-62 1C-64-29-11-41 37-27S59 28 18 31Q-57 38-62 1Z");
      fill(p, shape, wash(rose, .19));
      line(p, shape, wash(ink, .2), .86);
      bloom(p, 12, 5, 47, 19, rose, .34, 55 + j * i);
      fill(p, oval(26 * random() - 16, 3, 16, 9, .23), wash(ink, .22));
      p.restore();
    }
    bloom(p, 794, 69, 373, 139, rose, .2, 47);
    bloom(p, 176, 453, 283, 141, C.selfish, .1, 85);
    grain(p, new Path2D("M0 0H960V540H0Z"), .32);
  })), 0, 0, 960, 540);
}

export const squeeze = (x: number) => 1 - glide(abs(x), 232, 597);

/** World units. One resting disc is 400 across, the narrowest opening 158. */
export function passage(c: Pen, t: number, path: (p: Pen) => void, x: number, screen: number, zoom: number) {
  tissue(c);
  c.save();
  c.translate(screen, 270);
  c.rotate(-.082);
  c.scale(zoom, zoom);
  c.translate(-x, 0);
  // Sample the shoulders more finely than the straight stretches.
  const place = (u: number) => {
    const v = 2 * u - 1;
    return 840 * v + 960 * v ** 5;
  };
  const width = (u: number) => 158 + 260 * glide(abs(place(u)), 85, 465);
  capillary(c, u => [place(u), 0], width, { t: t * .57 });
  // Pools in the plasma move with the vessel, so a viewer can see how
  // quickly the cell is going even when the lens travels beside it.
  const stain = cached("plasma", () => plate(800, 420, p => {
    const rng = brushRandom(11);
    bloom(p, 273, 233, 190, 101, C.membrane, .081, 13);
    bloom(p, 539, 194, 181, 169, rose, .18, 39);
    for (let i = 0; i < 180; i++)
      dot(p, 5 + 790 * rng(), 418 * rng(), .5 + rng() * 2, wash(ink, .14));
    grain(p, new Path2D("M0 0H800V420H0Z"), .15);
  }));
  c.save();
  const lumen = new Path2D();
  for (const side of [-1, 1]) for (let i = 0; i <= 112; i++) {
    const u = side === 1 ? i / 112 : 1 - i / 112;
    lumen.lineTo(place(u), side * (width(u) / 2 - 2));
  }
  c.clip(lumen);
  for (let i = -2; i < 2; i++) c.drawImage(stain, i * 800, -210, 800, 420);
  c.restore();
  c.translate(x, 0);
  path(c);
  c.restore();
}

/** Pale air in the lung. Keep the paired oxygen atoms of the close view
 * legible against the red disc as they pass through its membrane. */
export function air(c: Pen, x: number, y: number, size: number, angle: number) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  fill(c, oval(0, 0, size * 2.45, size * 1.66), mix(C.membrane, C.card, .84));
  line(c, oval(0, 0, size * 2.45, size * 1.66), wash(C.membrane, .8), size * .22);
  oxygen(c, 0, 0, size);
  c.restore();
}

export function cargo(c: Pen, t: number, fold: number, joined: number, unloaded: number, reload: number) {
  const size = 91 - 16 * fold;
  for (const i of [-1, 0, 1]) {
    const loose = 1 - glide(joined, i === 1 ? .74 : 0, i === 1 ? 1 : .74);
    const rock = sin(1.54 * t + i * 2.1);
    const x = size * i * 1.028 + loose * (i * (18 + 37 * fold) + 4 * rock);
    const y = loose * ((1 - fold) * (i === 0 ? -53 : 30 + i * 6) + 8 * cos(t * 1.87 + i));
    const angle = loose * (.3 * rock + .72 * i);
    const open = unloaded * (1 - reload);
    globin(c, x, y, size, angle, { release: 1, open });
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let j = 0; j < 4; j++) {
      const a = j * PI / 2;
      const distance = glide(open, j * .04, .78 + j * .04);
      const travel = a + .74 + i * .48;
      faded(c, 1 - glide(distance, .61, 1), () => {
        const u = size * (.25 * cos(a) + .06 * sin(a)) + distance * 272 * cos(travel);
        const v = size * .25 * sin(a) + distance * 300 * sin(travel);
        air(c, u, v, 5.2 + 4.3 * distance, a - .51 + 1.8 * distance);
      });
    }
    c.restore();
  }
}

// In hundredths of the resting cell diameter, as in redBloodCell.
// Every fibre follows the same arch continuously from pole to pole.
export function fibres(c: Pen, growth: number, bend: number, size = 400) {
  const half = (46 + 8 * bend) * growth;
  const rise = .01 * half * half * bend;
  c.save();
  c.scale(size / 100, size / 100);
  for (let i = -3; i <= 3; i++) {
    const y = 1.15 * i - 24 * bend;
    const rod = `M${-half} ${y + rise}Q0 ${y - rise} ${half} ${y + rise}`;
    line(c, rod, wash(C.machine, .84), 1.15);
    line(c, rod, wash(i % 2 ? ink : C.paper, .72), .31);
  }
  c.restore();
}
