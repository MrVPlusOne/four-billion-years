import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, clamp, ease, faded, ground, mix, wash } from "../kit";
import { ant } from "./ant-art";

const indigo = mix(C.ink, C.membrane, .21), slate = mix(C.machine, C.reporterA, .4);
const peach = mix(C.proton, C.paper, .46), glow = mix(C.energy, C.paper, .7);
const coal = C.ink;

// All the side walls vanish at the same point. A front at the edge
// of the frame is nearly in silhouette against the last band of light.
function house(c: Pen, s: number, i: number) {
  c.save();
  c.scale(s, s);
  const wall = mix(peach, indigo, Math.min(.98, .24 + .57 * s));
  const roof = mix(wall, coal, .44);
  const gable = new Path2D("M248 48V-125L313-195L371-125V48Z");
  const flank = new Path2D("M185 36V-93L248-125V48Z");
  fill(c, flank, mix(slate, wall, .64));
  fill(c, "M248-125L179-90L174-96L222-148L313-201Z", mix(wall, slate, .4));
  fill(c, "M204-125V-180H220V-137ZM201-174V-183H223V-174Z", roof);
  line(c, "M204-126V-174L201-174V-183H223", glow, 1.8);
  fill(c, gable, wall);
  fill(c, "M240-118L237-128L312-207L384-129L380-121L312-193Z", roof);
  fill(c, "M249-124L312-193L367-127L313-179Z", wash(coal, .4));
  line(c, "M175-96L222-148L313-205L384-129M241-119L249-125V43", peach, 2);
  line(c, "M186-94L244-122M246-52H369M246-48H369M248 40H366", wash(C.water, .42), 1.8);
  if (s > .42) {
    for (let j = -119; j < 39; j += 5) line(c, `M249 ${j}h118`, wash(coal, .27), 1);
    line(c, "M224-125L247-153L264-159M207-114L223-121M229-146L246-161M241-141L249-149", wash(C.water, .29), 1);
    grain(c, flank, .54);
    grain(c, gable, .42);
  }
  for (const x of [268, 329]) for (const y of [-103, -34]) {
    c.save();
    c.translate(x, y);
    const door = y === -34 && x === 268, h = door ? 75 : 41;
    c.fillStyle = roof;
    c.fillRect(-4, -4, 34, h + 8);
    c.fillStyle = door ? coal : (i + x + y) % 3 ? mix(peach, C.energy, .38) : indigo;
    c.fillRect(0, 0, 26, h);
    if (door) fill(c, "M4 7H22V29H4Z", wash(peach, .48));
    line(c, door ? "M13 7V29M4 17H22" : "M13 0V41M0 16H26", roof, 2);
    line(c, `M-6 ${h + 3}h37M-6-5h37`, wash(C.water, .42), 2);
    c.restore();
  }
  fill(c, "M297-141L311-156L324-141V-120H297Z", roof);
  fill(c, "M301-139L311-149L320-139V-125H301Z", peach);
  line(c, "M311-151V-125M301-137H321", roof, 2);
  for (const y of [-79, -22]) for (const x of [192, 219]) {
    c.save();
    c.translate(x, y - (x - 192) * .49);
    fill(c, "M0 0L16-6V33L0 36Z", i % 2 ? peach : wall);
    line(c, "M8-3V34M0 16L16 12", roof, 2);
    c.restore();
  }
  c.restore();
}

function street() {
  return cached("dusk", () => plate(960, 540, c => {
    c.drawImage(ground("paper"), 0, 0, 960, 540);
    const sky = new Path2D("M0 0H960V410H0Z");
    fill(c, sky, mix(slate, C.water, .31));
    bloom(c, 435, 30, 669, 145, indigo, .59, 12);
    bloom(c, 837, 32, 368, 259, C.membrane, .42, 412);
    bloom(c, 513, 337, 576, 149, peach, .68, 13);
    bloom(c, 353, 357, 471, 116, glow, .84, 32);
    const rand = brushRandom(254);
    for (let i = 0; i < 91; i++) {
      const x = rand() * 960, y = rand() * 399;
      const ink = y < 198 ? (i % 4 ? indigo : C.water) : (i % 4 ? glow : C.proton);
      bloom(c, x, y, 22 + rand() * 218, 3 + rand() * 20, ink, .08 + rand() * .1, i + 1);
    }
    dot(c, 353, 358, 53, C.paper);
    for (let i = 0; i < 7; i++) bloom(c, 369, 360 + 7 * i, 120, 3, peach, .34, 104 + i);
    grain(c, sky, .4);
    const road = new Path2D("M0 401H960V540H0Z");
    fill(c, road, mix(indigo, slate, .54));
    bloom(c, 494, 437, 484, 46, peach, .85, 4);
    bloom(c, 465, 454, 303, 90, glow, .57, 84);
    for (let i = 0; i < 1200; i++) {
      const x = rand() * 960, y = 403 + rand() ** 2 * 142;
      line(c, `M${x} ${y}h${1 + rand() ** 2 * 65}`, wash(i % 3 ? indigo : glow, rand() * .37), .28 + rand() ** 2 * 2.6);
    }
    for (const side of [-1, 1]) {
      c.save();
      c.translate(480, 401);
      c.scale(side, 1);
      for (let j = 0; j < 9; j++) house(c, (side > 0 ? .082 : .091) * 1.49 ** j, j);
      fill(c, "M22 5L770 130V188Z", indigo);
      line(c, "M25 6L711 170", wash(glow, .61), 3);
      line(c, "M148-114Q275-118 414-201M148-114Q293-112 414-194", wash(coal, .71), 1.1);
      c.restore();
    }
    bloom(c, 470, 393, 307, 74, peach, .77, 28);
    bloom(c, 358, 414, 312, 75, glow, .77, 19);
    bloom(c, 429, 379, 106, 85, glow, .49, 55);
    for (let i = 0; i < 79; i++) {
      const x = 261 + rand() * 368, y = 338 + rand() * 112;
      dot(c, x, y, .46 + rand() ** 3 * 1.3, wash(C.paper, .27 + .4 * rand()));
    }
    bloom(c, 185, 434, 123, 93, peach, .44, 53);
    fill(c, "M483 431H489L487 439H480ZM476 454H486L479 472H464ZM452 507H473L461 555H427Z", wash(C.paper, .58));
    grain(c, road, .29);
  }));
}

// Tiny silhouettes after Scott Schmidt's Marine Corps Marathon photographs (public domain).
// commons.wikimedia.org/wiki/File:091025-M-1318S-0378_(4044870950).jpg
// commons.wikimedia.org/wiki/File:091025-M-1318S-0324_(4044870400).jpg
function runner(c: Pen, x: number, y: number, size: number, cycle: number, red: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(-size, size);
  const colour = red ? coal : indigo, shirt = red ? C.selfish : slate;
  const arm = (a: number) => {
    const elbow = 2 - 13 * a;
    line(c, `M4-24L${elbow} -14l${9 + a} ${-8 * a - 5}`, colour, 4.55);
    line(c, `M1-25L${elbow - 2} -15`, wash(peach, .77), 1.05);
  };
  fill(c, "M-8-1L17 0L98 31L72 32Z", wash(indigo, .54));
  c.translate(0, -43 + 2 * Math.cos(cycle * 2));
  for (const side of [-1, 1]) {
    const a = side * Math.sin(cycle), b = side * Math.cos(cycle);
    const thigh = .845 * a + .34, shin = thigh - .88 + .62 * b;
    const kx = 21 * Math.sin(thigh), ky = 21 * Math.cos(thigh);
    const tx = kx + 20 * Math.sin(shin), ty = ky + 20 * Math.cos(shin);
    line(c, `M0 0L${kx} ${ky}L${tx} ${ty}l6 1`, colour, 5);
    line(c, `M0 0L${kx} ${ky}`, colour, 7.6);
    if (side < 0) arm(a);
  }
  fill(c, "M-5 3Q-8-3-4-14Q-6-27 4-30L5-35Q0-42 8-46Q16-47 17-39L18-35L16-34L15-30L11-30L10-27Q13-23 9-16L6-8L8 3Z", colour);
  fill(c, "M-5-6Q-3-12-5-19Q-4-27 4-29L10-25L7-7Z", shirt);
  arm(Math.sin(cycle));
  line(c, "M-6-7L-4-14L-5-21L-1-26M4-41Q7-47 12-45", peach, 1.5);
  c.restore();
}

export function chase(c: Pen, t: number, time: number, running: number) {
  camera(c, 480, 270, 1 + .08 * ease(time, 0, 4.5), () => {
    c.drawImage(street(), 0, 0, 960, 540);
    c.save();
    c.translate(713 - 36 * time, 458);
    const approach = .83 + .17 * ease(time, 0, 3.6);
    c.scale(approach, approach);
    c.translate(-640, -456);
    ant(c, t, 1);
    c.restore();
    const chase = 304 - 51 * time - 16 * ease(running, 0, 1.3);
    runner(c, chase, 452, .76, t * 11.3, false);
    runner(c, chase - 69, 474, 1.01, t * 10, true);
  });
}

export function onStreet(c: Pen, t: number, scale: number, streetIn: number, step: number, impact: number) {
  faded(c, streetIn, () => c.drawImage(street(), 0, 0, 960, 540));
  c.save();
  c.translate(480, 276);
  c.scale(scale, scale);
  c.translate(-625, -260);
  for (const [x, y, a] of [[239, 425, 1], [595, 432, 1], [850, 437, 1], [1038, 462, 1], [735, 469, 1], [406 - 48 * step, 479, 1 - .72 * step * (1 - ease(impact, 0, .19))]]) {
    fill(c, `M${x - 19} ${y}l17-3 34 2 -99 22Z`, wash(indigo, .43 * a * streetIn));
  }
  ant(c, t, 0, step, impact);
  if (impact > 1.18) {
    const k = clamp((impact - 1.18) / .89);
    const rand = brushRandom(723);
    for (let i = 0; i < 18; ++i) {
      const dx = (rand() - .5) * 680;
      const x = 504 + dx * (.6 + k), y = 475 - rand() * 75 * Math.sin(Math.PI * k);
      bloom(c, x, y, 46 + 61 * k, 13 + k * 24, glow, .46 * (1 - k), i + 1);
    }
  }
  c.restore();
}
