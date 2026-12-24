// Everything from the horn down to the rack travels as one piece on the
// approach. The inspection cover hides the damage until the bird reaches it.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, lerp, mix, wash } from "../kit";
import { copper, moss } from "./cable-coast";

const dark = mix(C.ink, C.machine, .25), steel = mix(dark, C.membrane, .32);
const teal = mix(steel, C.ok, .31), tin = mix(teal, C.paper, .54);
const brass = mix(copper, C.ink, .47), light = mix(C.energy, C.paper, .57);
const rust = mix(C.proton, C.ink, .39);

function band(c: Pen, shape: string, base: string, shadow: string, k: number) {
  const area = new Path2D(shape);
  fill(c, area, base);
  c.save(); c.clip(area);
  line(c, shape, shadow, k);
  grain(c, area, .79);
  c.restore();
  line(c, area, C.ink, 2.7);
}

function rivet(c: Pen, x: number, y: number, r: number) {
  dot(c, x, y, r, C.ink);
  dot(c, x, y - r * .1, r * .79, brass);
  dot(c, x, y - r * .18, r * .69, light);
}

// The horn has a curled lip and a dark throat, like the bell of a gramophone.
function frame() {
  return cached("watchtower", () => plate(520, 755, c => {
    c.translate(155, 0);
    for (let j = 0; j < 5; j++) {
      const x = 32 - j * 28, w = 91 + j * 56, y = 114 + j * 125;
      const d = `M${x} ${y}l${w + 28} 125m-28 -125l${-28 - w} 125h${w + 56}`;
      line(c, d, dark, 20);
      line(c, d, tin, 11);
      line(c, d, wash(steel, .7), 5);
    }
    for (const sign of [1, -1]) {
      c.save();
      c.translate(78, 0); c.scale(sign, 1);
      band(c, "M26 110H56L202 743H159Z", tin, teal, 19);
      line(c, "M48 119L183 731", C.inkSoft, 2);
      for (let j = 0; j < 5; j++) rivet(c, 49 + j * 28, 118 + j * 125, 6.5);
      c.restore();
    }
    for (let y = 138; y < 741; y += 32) {
      line(c, `M45 ${y}h63`, C.ink, 12);
      line(c, `M45 ${y - 1}h63`, tin, 5);
    }
    for (const x of [46, 108]) {
      line(c, `M${x} 111V738`, dark, 14);
      line(c, `M${x - 2} 111V734`, copper, 6);
    }
    band(c, "M-139 722H290V745H-139Z", teal, dark, 8);
    // Rolled copper, resting on the same beam as the line insulator.
    band(c, "M33 104Q30 40 77 44Q146 48 175 2L204 84Q157 60 86 71Q69 72 70 111Z", copper, brass, 12);
    line(c, "M47 102Q44 52 82 53Q142 56 169 29", light, 2.4);
    band(c, "M176 2C141 10 183 110 210 84C231 62 198-6 176 2Z", brass, light, 10);
    fill(c, "M180 17C166 23 192 74 202 67C215 57 192 12 180 17Z", dark);
    for (let i = 0; i < 15; i++) line(c, `M${101 + i * 4} 67l3 -8`, brass, 1);
    band(c, "M-17 83H339V136H-17Z", tin, teal, 17);
    line(c, "M-14 87H335M-14 128H334", light, 2);
    for (let i = 0; i < 4; i++) rivet(c, 23 + 51 * i, 109, 6);
  }));
}

function weathering() {
  return cached("oxides", () => plate(370, 570, c => {
    const rand = brushRandom(920);
    for (let i = 0; i < 86; i++) {
      const x = rand() * 317, y = 96 + rand() * 27;
      bloom(c, x, y, 9 + rand() * 11, 6 + rand() * 6, i % 3 ? rust : teal, .26, 4 + i);
    }
    moss(c, 1, 124, 80, 99, 7);
    moss(c, 118, 126, 64, 46, 12);
    moss(c, 107, 239, 49, 64, 20);
    moss(c, 105, 366, 76, 103, 19);
    moss(c, 260, 83, 69, 35, 126);
    moss(c, 2, 479, 194, 71, 71);
  }));
}

function cover() {
  return cached("junction", () => plate(111, 238, q => {
    band(q, "M7 7H104V225H7Z", tin, teal, 18);
    q.save(); q.clip(new Path2D("M7 7H104V225H7Z"));
    bloom(q, 66, 96, 51, 142, teal, .6, 11);
    for (let i = 0; i < 5; i++) bloom(q, 91, 223 - i * 22, 33, 34, rust, .27, 36 + i);
    q.restore();
    for (const x of [22, 89]) for (const y of [23, 210]) rivet(q, x, y, 5.5);
    for (let y = 43; y < 100; y += 10) {
      line(q, `M25 ${y}h60`, dark, 4);
      line(q, `M25 ${y - 3}h60`, tin, 1.2);
    }
    band(q, "M12 110H28V158H12Z", brass, dark, 5);
    line(q, "M15 115V153", light, 2.3);
    moss(q, 49, 12, 53, 58, 252);
  }));
}

function wire(c: Pen, shape: string) {
  line(c, shape, C.ink, 33);
  line(c, shape, brass, 27);
  line(c, shape, copper, 20);
  c.save(); c.lineCap = "butt"; c.setLineDash([1.4, 6.7]);
  line(c, shape, wash(C.ink, .44), 25);
  c.restore();
  c.save(); c.translate(-6, 0);
  line(c, shape, light, 2);
  c.restore();
}

function cutEnds() {
  return cached("tear", () => plate(117, 275, q => {
    q.translate(-252, -108);
    q.lineCap = "butt";
    wire(q, "M316 116Q307 148 307 185M323 301Q326 329 316 363");
    // The fray is bare metal. Keep the growth on the old jacket, away
    // from the snapped tips of the individual wires.
    const rng = brushRandom(639);
    for (const [x, y, direction] of [[307, 185, 1], [323, 301, -1]]) {
      q.save(); q.translate(x, y); q.scale(direction, direction);
      for (let i = -3; i <= 3; i++) {
        const u = i * 4.1, end = 21 + 24 * rng();
        const strand = `M${u} -7l${.8 * i} 17L${i * 7 + 5 * rng()} ${end}`;
        line(q, strand, C.ink, 4.8);
        line(q, strand, i % 2 ? light : tin, 2.6);
      }
      fill(q, "M-16-34L16-32V-1L11-3L6 2L-3-2L-8 1L-16-4Z", rust);
      for (let i = 0; i < 61; i++) {
        const u = rng() * 27 - 13, v = -5 - 35 * rng();
        line(q, `M${u} ${v}l${2 * rng()} 4`, wash(i % 3 ? C.proton : C.ink, .69), 1 + rng() * 3);
      }
      line(q, "M-16-4L-8 1L-3-2L6 2L11-3L16-1", C.ink, 2.7);
      const weed = "M-9-37Q-30-33-28-12L-22-24Q-26-13-20-7L-16-26L-1-29L9-39Z";
      fill(q, weed, mix(C.ok, brass, .42)); line(q, weed, dark, 1.8);
      q.restore();
    }
  }));
}

function cable(c: Pen, open: number, mend: number, drop: number) {
  if (drop) wire(c, `M316 355V${355 + 283 * drop}`);
  faded(c, 1 - mend, () => c.drawImage(cutEnds(), 252, 108, 117, 275));
  faded(c, mend, () => {
    wire(c, "M316 120V365");
    band(c, "M291 205H341V275H291Z", tin, steel, 10);
    for (const y of [210, 269]) {
      line(c, `M290 ${y}h52`, dark, 12);
      line(c, `M290 ${y}h52`, light, 6);
    }
    rivet(c, 316, 241, 6);
  });
  if (open < 1) {
    c.save(); c.beginPath(); c.rect(261, 133, 111, 238); c.clip();
    c.drawImage(cover(), 261, 132 - open * 235, 111, 238);
    c.restore();
  }
  for (const y of [133, 356]) {
    line(c, `M289 ${y}h54`, C.ink, 16);
    line(c, `M289 ${y}h54`, tin, 9);
    line(c, `M290 ${y - 3}h42`, C.paper, 1.1);
    for (const u of [290, 342]) rivet(c, u, y, 3.7);
  }
}

// The plinth and its strip of cliff travel down past us together.
export function footing(c: Pen) {
  c.drawImage(cached("footing", () => plate(508, 462, q => {
    const stone = new Path2D("M-20 13L121 5L309 14L460 7L479 91L466 103L498 174L440 232L389 316L453 382L466 480H-20Z");
    fill(q, stone, mix(dark, C.dead, .44));
    q.clip(stone);
    const rand = brushRandom(336);
    for (let i = 0; i < 29; i++) {
      const x = rand() * 521, y = rand() * 364;
      bloom(q, x, y, 97, 95, i % 2 ? dark : tin, .36, i + 21);
      line(q, `M${x} ${y}l-23 90l-11 6l-62 103`, wash(dark, .41), 3.3);
    }
    grain(q, stone, .6);
    moss(q, 283, 14, 189, 122, 39);
  })), -155, 735, 508, 462);
}

export function tower(c: Pen, age: number, connected: number, open: number, mend: number, drop: number) {
  c.drawImage(frame(), -155, 0, 520, 755);
  faded(c, age, () => c.drawImage(weathering(), 0, 0, 370, 570));
  faded(c, connected, () => cable(c, open, mend, drop));
}

export function screw(c: Pen, t: number, loose: number, tightening: number, focus = 0) {
  const swing = Math.sin(17 * t) * (.62 + .38 * Math.sin(5 * t));
  c.save();
  c.translate(250, 109);
  const z = .58 + .42 * focus;
  c.scale(z, z);
  dot(c, 0, 0, 35, dark);
  dot(c, 0, 0, 32, tin);
  dot(c, 0, 0, 26, C.ink);
  c.translate(4 * loose * swing, -6 * loose);
  c.rotate(-.72 - .83 * (loose + tightening) + .26 * loose * swing - .55 * tightening);
  rivet(c, 0, 0, 30);
  dot(c, 0, 0, 21, mix(tin, copper, focus));
  line(c, "M-20 0H20", light, 10);
  line(c, "M-21 0H21", C.ink, 6);
  c.restore();
  faded(c, loose, () => {
    line(c, "M201 89q-9 13-5 30M298 87q9 10 7 26", C.ink, 3.4);
    line(c, "M195 78q-15 16-12 37M308 77q11 7 11 23", C.paper, 2.2);
  });
}

export function platform(c: Pen, y: number, width: number) {
  c.save();
  c.translate(0, y);
  for (const x of [46, 108]) {
    rivet(c, x, 18, 13);
    c.save(); c.translate(x, 18); c.rotate(-y / 13);
    line(c, "M-8 0H8M0 -8V8", dark, 2.5);
    c.restore();
  }
  line(c, `M15 9H${width}`, dark, 21);
  line(c, `M15 9H${width}`, tin, 13);
  line(c, `M15 5H${width}`, light, 2);
  c.restore();
}

export function gust(c: Pen, t: number, strength: number) {
  for (let j = 0; j < 4; j++) {
    const u = (t * .5 + j * .24) % 1;
    const x = lerp(183, 965, u), y = [65, 169, 109, 39][j];
    faded(c, strength * ease(u, 0, .3) * (1 - ease(u, .72, .28)), () => {
      line(c, `M${x} ${y}q-97 -7-169 4t-74 -16q-2 -14 14 -14q13 3 6 13`, wash(steel, .45), 2.5);
    });
  }
}
