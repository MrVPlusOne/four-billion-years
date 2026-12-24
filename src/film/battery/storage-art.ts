// A voltmeter, and the valley at night. The sky and the single discharge are
// separate plates so the light can come up without the branches ever jumping.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, faded, ground, mix, say, wash } from "../kit";
import { washed } from "../soup/dam-art";

type Point = [number, number];
const dark = mix(C.ink, C.membrane, .23);
const cloud = mix(C.machine, C.membrane, .32);
const bright = mix(C.water, C.paper, .45);

const instrument = () => cached("voltmeter", () => plate(310, 218, p => {
  const box = new Path2D(), dial = new Path2D();
  box.roundRect(6, 6, 298, 206, 30);
  dial.roundRect(18, 18, 274, 182, 20);
  washed(p, box, C.machine, [6, 6, 304, 212], 92, { pale: .26, edge: 3 });
  fill(p, dial, C.paper);
  grain(p, dial, .19);
  line(p, dial, C.ink, 2.4);
  for (const side of [-1, 1]) {
    const x = 155 + side * 112;
    dot(p, x, 175, 8, C.machine);
    line(p, `M${x - 5} 178l10-6`, C.ink, 2);
  }
  const arc = new Path2D();
  arc.arc(155, 164, 116, -Math.PI / 2 - 1.04, -Math.PI / 2 + 1.04);
  line(p, arc, C.ink, 2.5);
  for (let i = -10; i <= 10; i++) {
    p.save();
    p.translate(155, 164);
    p.rotate(i * .104);
    line(p, `M0-116v${i % 5 ? -8 : -17}`, C.ink, i % 5 ? 1.6 : 3);
    p.restore();
  }
}));

/** The two leads end just outside the heads, one on each side of the membrane. */
export function meter(c: Pen, y: number, half: number, needle: number) {
  for (const side of [-1, 1]) {
    const ink = side < 0 ? mix(C.proton, C.ink, .34) : dark;
    const tip = y + side * (half + 25);
    const path = `M592 ${y + side * 52}C503 ${y + side * 52} 560 ${tip + side * 64} 453 ${tip + side * 64}Q398 ${tip + side * 64} 366 ${tip}`;
    line(c, path, C.ink, 8);
    line(c, path, ink, 4.6);
    dot(c, 366, tip, 10, C.ink);
    dot(c, 366, tip, 7, side < 0 ? C.proton : C.membrane);
  }
  c.drawImage(instrument(), 551, y - 109, 310, 218);
  say(c, "V", 706, y - 12, { weight: 650, size: 34, halo: false });
  c.save();
  c.translate(706, y + 55);
  c.rotate(-1.04 + .35 * needle);
  fill(c, "M-4 5L-1-114H1L4 5Z", mix(C.selfish, C.ink, .14));
  dot(c, 0, 0, 9, C.ink);
  c.restore();
}

/** The cut faces of the two leaflets stay apart as a course of stone grows between them. */
export const masonry = () => cached("slab", () => plate(440, 320, p => {
  const rand = brushRandom(53);
  const wall = new Path2D("M0 0H440V320H0Z");
  const ochre = mix(C.energy, C.dead, .32);
  washed(p, wall, ochre, [0, 0, 440, 320], 8, { edge: 0, pale: .56 });
  for (let j = 0; j < 7; j++) {
    const y = j * 48;
    line(p, `M0 ${y}H440`, wash(C.ink, .29), 1.3);
    line(p, `M0 ${y + 2}H440`, wash(C.paper, .7), 1.5);
    for (let x = 41 + 58 * (j % 2); x < 440; x += 116) {
      line(p, `M${x} ${y}v48`, wash(C.ink, .24), 1.2);
      for (let i = 0; i < 9; i++)
        line(p, `M${x + i * 3} ${y + 45}l${rand() * 7} ${-rand() * 11}`, wash(C.ink, .23), .75);
    }
  }
  for (let i = 0; i < 5; i++) bloom(p, 219, 162, 205, 53, C.paper, .44, 15 + i);
  grain(p, wall, .48);
  line(p, "M439 0V320", mix(ochre, C.ink, .6), 3);
}));

// One distant valley with a sliver of lake. The break in the hills is where
// the main channel meets the ground and leaves its reflection.
const valley = () => cached("storm", () => plate(W, H, p => {
  p.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(109), sky = new Path2D();
  sky.rect(0, 0, W, H);
  const dusk = p.createLinearGradient(0, 35, 0, 450);
  dusk.addColorStop(0, dark);
  dusk.addColorStop(.53, mix(cloud, dark, .3));
  dusk.addColorStop(1, mix(C.membrane, C.water, .8));
  p.fillStyle = dusk;
  p.fill(sky);
  // Blue-grey banks of cloud, dark above their ragged lower edges.
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 34; i++) {
      const x = 400 + 625 * rand(), y = 166 - 94 * layer + 37 * Math.sin(x * .018 + layer) + 53 * rand();
      const r = 30 + 75 * rand();
      bloom(p, x, y + 11, r, r * .5, cloud, .25, i + 2);
      bloom(p, x, y, r, r * .5, i % 5 === 0 ? cloud : dark, .37, i + 2);
    }
  }
  for (let i = 0; i < 420; i++) {
    const x = 438 + 600 * rand(), y = 180 + 160 * rand();
    line(p, `M${x} ${y}l-24 118`, wash(i % 2 ? C.water : C.ink, .018 + .045 * rand()), .7 + 2 * rand());
  }
  bloom(p, 728, 429, 224, 43, C.paper, .57, 28);
  for (let j = 0; j < 3; j++) {
    const ridge = new Path2D();
    for (let x = -3; x <= 967; x += 3) {
      const slope = Math.abs(x - 741);
      ridge.lineTo(x, 433 + 17 * j - slope * (.32 + j * .09) + 12 * Math.sin(x / 32 + j * 2) + 6 * Math.sin(x / 7 - j) + rand() * 6);
    }
    ridge.lineTo(W, 490);
    ridge.lineTo(-3, 490);
    fill(p, ridge, mix(cloud, dark, .2 + .37 * j));
    p.save();
    p.clip(ridge);
    bloom(p, 733, 444, 187, 51, C.water, .35 - .1 * j, 20 + j);
    p.restore();
  }
  p.fillStyle = mix(dark, C.membrane, .25);
  p.fillRect(0, 449, W, 100);
  for (let i = 0; i < 170; i++)
    line(p, `M${360 + rand() * 620} ${449 + rand() * 92}h${6 + 60 * rand()}`, wash(i % 2 ? cloud : bright, rand() * .2), .5 + 1.7 * rand());
  fill(p, "M-5 317L370 315L476 352L529 395L567 408L591 437L661 464L507 474L-5 506ZM960 362L906 413L877 435L815 455L960 467Z", C.ink);
  grain(p, sky, .55);
}));

const discharge = () => cached("discharge", () => plate(560, H, p => {
  p.translate(-400, 0);
  const rand = brushRandom(29);
  for (let i = 0; i < 8; i++) {
    bloom(p, 758, 63, 192 - i * 21, 125 - i * 13, C.water, .105, i + 33);
    bloom(p, 743, 433, 76 - i * 8, 30 - i * 3, C.paper, .18, i + 11);
  }
  // Broken at progressively finer scales. Forks share their first point with
  // the trunk, then thin into dry lines before reaching the lake.
  function branch(points: Point[], width: number) {
    const path = new Path2D();
    path.moveTo(...points[0]);
    function segment([x, y]: Point, [u, v]: Point) {
      const d = Math.hypot(u - x, v - y);
      if (d < 5) return path.lineTo(u, v);
      const bend = (rand() - .5) * .39;
      const mid: Point = [(x + u) / 2 - (v - y) * bend, (y + v) / 2 + (u - x) * bend];
      segment([x, y], mid);
      segment(mid, [u, v]);
    }
    for (let i = 1; i < points.length; i++) segment(points[i - 1], points[i]);
    for (const [k, alpha] of [[8, .045], [4, .1], [1.9, .27], [1, 1]]) line(p, path, wash(bright, alpha), width * k);
  }
  branch([[731,108],[695,122],[673,144],[614,159],[603,177],[561,211]], 1.8);
  branch([[614,159],[586,162],[535,147],[505,158]], .84);
  branch([[673,144],[657,193],[632,221],[630,245]], .95);
  branch([[790,167],[851,196],[853,226],[916,281],[928,310]], 2);
  branch([[851,196],[882,186],[915,200],[978,206]], 1);
  branch([[853,226],[840,257],[854,277],[848,311]], 1.15);
  branch([[725,219],[704,245],[687,248],[659,296],[607,334]], 1.45);
  branch([[659,296],[650,334],[653,366]], .9);
  branch([[780,302],[806,339],[798,363],[823,406]], 1.1);
  branch([[805,-10],[753,55],[766,74],[731,108],[790,167],[736,199],[725,219],[747,249],
    [734,258],[780,302],[751,340],[758,369],[727,391],[743,432]], 4.5);
  for (let i = 0; i < 76; i++) {
    const u = rand(), d = (rand() - .5) * 122 * u;
    line(p, `M${736 + d} ${449 + u * 92}h${7 + 17 * rand()}`, wash(bright, (.84 - u * .47) * rand()), 1.7);
  }
}));

export function storm(c: Pen, light: number) {
  c.drawImage(valley(), 0, 0, W, H);
  faded(c, light, () => c.drawImage(discharge(), 400, 0, 560, H));
}
