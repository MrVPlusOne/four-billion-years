// Someone standing still, down to the parallel bundles in the thigh.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { nucleus } from "../../sims/symbiosis-art";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";

const skin = mix(C.paper, mix(C.proton, C.dead, .22), .55);
const umber = mix(C.selfish, C.ink, .48), bone = mix(C.paper, C.energy, .08);
const shorts = mix(C.machine, C.ink, .62), teal = mix(C.membrane, C.ok, .45);
const rose = mix(C.selfish, C.paper, .32);

/** Where the soles stand. */
const GROUND = 474;
// Open country, with the hills far off.
const outdoors = () => cached("outdoors", () => plate(W, H, c => {
  c.drawImage(ground(), 0, 0, W, H);
  const rand = brushRandom(1328), sky = mix(teal, C.water, .55);
  bloom(c, 80, 95, 440, 210, sky, .29, 32);
  bloom(c, 798, 365, 340, 280, C.energy, .14, 25);
  for (let n = 0; n < 3; n++) {
    const hill = new Path2D();
    for (let x = -10; x <= 980; x += 6) {
      const y = 240 + 84 * n - .16 * x + 40 * Math.sin(x / 110 + 2 * n) - 11 * Math.cos(x / 37) + rand() * 9;
      hill.lineTo(x, y);
      if (rand() < .26) bloom(c, x, y, 20 + rand() * 26, rand() * 18, teal, .045, 10 + x);
    }
    hill.lineTo(980, 560); hill.lineTo(-10, 560);
    fill(c, hill, wash(sky, .22 + .13 * n));
    grain(c, hill, .18);
  }
  // Branches at the near edge, in silhouette against the paper sky.
  const twig = (x: number, y: number, a: number, l: number) => {
    const u = x + l * Math.cos(a), v = y + l * Math.sin(a);
    const r = l * l * .00048, dx = r * Math.sin(a), dy = -r * Math.cos(a);
    const stem = `M${x - dx} ${y - dy}L${u - dx * .46} ${v - dy * .46}L${u + dx * .46} ${v + dy * .46}L${x + dx} ${y + dy}Z`;
    const bark = mix(C.inkSoft, sky, .41);
    fill(c, stem, bark);
    dot(c, u, v, r * .46, bark);
    line(c, `M${x + dx * .6} ${y + dy * .6}L${u} ${v}`, wash(C.paper, .34), r * .16);
    if (l > 31) {
      twig(u, v, a + rand() * .45, l * .73);
      twig(u, v, a - .35 - .34 * rand(), l * .62);
      return;
    }
    const ink = mix(teal, C.energy, .16 + .34 * rand());
    bloom(c, u, v, 47, 36, ink, .16, Math.floor(rand() * 800) + 1);
    for (let i = 0; i < 23; i++) {
      const x = u + (rand() - .5) * 82, y = v + (rand() - .5) * 52;
      fill(c, `M${x} ${y}q2 -8 12 -8q-3 8 -12 8`, wash(ink, .25 + .3 * rand()));
    }
  };
  twig(-50, 524, -1.31, 181);
  // Level ground underfoot.
  const soil = mix(C.dead, C.energy, .34), path = new Path2D(`M-10 ${GROUND + 4}Q210 ${GROUND - 5} 480 ${GROUND}T970 ${GROUND + 3}V560H-10Z`);
  fill(c, path, mix(soil, C.paper, .48));
  c.save(); c.clip(path);
  for (let i = 0; i < 16; i++) bloom(c, 960 * rand(), GROUND + 12 + 60 * rand(), 120, 22, i % 3 ? soil : C.paper, .28, 21 + i);
  for (let i = 0; i < 70; i++) { const x = 960 * rand(), y = GROUND + 10 + 60 * rand(); line(c, `M${x} ${y}q14 -2 ${12 + 40 * rand()} 0`, wash(C.ink, .16), .8); }
  bloom(c, 480, GROUND + 10, 92, 9, C.ink, .42, 5);
  grain(c, path, .6); c.restore();
  line(c, `M-10 ${GROUND + 4}Q210 ${GROUND - 5} 480 ${GROUND}T970 ${GROUND + 3}`, C.inkSoft, 1.5);
}));

// Local origin at the hip. Upright, with the near arm hanging at the side.
const body = () => cached("standing", () => plate(250, 275, c => {
  c.translate(90, 219);
  const part = (d: string, ink: string, x: number, y: number, tone = C.ink) => {
    const shape = new Path2D(d);
    fill(c, shape, ink);
    c.save(); c.clip(shape);
    bloom(c, x, y, 31, 46, tone, .32, 8);
    bloom(c, x + 23, y - 36, 22, 33, C.paper, .3, 22);
    grain(c, shape, .6);
    c.restore();
    line(c, shape, mix(ink, C.ink, .67), 1.45);
  };
  /** Turn whatever is painted about a joint. */
  const turned = (x: number, y: number, a: number, paint: () => void) => { c.save(); c.translate(x, y); c.rotate(a); c.translate(-x, -y); paint(); c.restore(); };
  c.rotate(-.24);
  turned(34, -132, .2, () => {
  // Profile, ear, nape and hair tied back.
  part("M15 -128Q34 -139 30 -162C27 -188 43 -199 65 -192Q80 -188 79 -166L84 -155Q85 -153 79 -152L76 -139Q75 -134 68 -135L56 -138L48 -119Z", skin, 32, -142, umber);
  part("M32 -154C17 -156 12 -182 26 -195Q42 -210 67 -200Q84 -195 82 -177Q64 -177 52 -163L49 -152L45 -161Q37 -165 38 -154Z", shorts, 34, -171);
  part("M25 -186C11 -204 -12 -195 -9 -177C-5 -161 19 -162 25 -176Z", C.inkSoft, 1, -176);
  line(c, "M17 -191Q24 -184 19 -172", C.energy, 3.2);
  line(c, "M36 -151Q34 -143 25 -141M65 -164L75 -165M70 -144L77 -144M61 -139L54 -141", umber, 1.15);
  line(c, "M41 -154Q42 -162 46 -155M71 -152l4 1", umber, .8);
  dot(c, 72, -161, 1.7, C.ink);
  for (let i = 0; i < 6; i++) line(c, `M${28 + i} ${-169 - 4 * i}q17 -19 ${39 + i} ${-9 - i}`, wash(C.paper, .2), .75);
  });
  part("M-33 -10Q-26 -38 -20 -64Q-14 -114 13 -131L23 -137Q31 -121 52 -126L64 -106Q69 -100 61 -86Q47 -67 42 -39L41 -16Q21 -2 -33 -10Z", teal, -9, -56);
  line(c, "M21 -134Q32 -114 54 -123M-21 -47Q-4 -31 32 -29M-29 -20L14 -16", wash(bone, .65), 1.6);
  line(c, "M-18 -61Q-5 -46 16 -42M42 -49L29 -35M-23 -37L-8 -26", wash(C.ink, .6), 1.15);
  // The arm hangs loose. The hand stops above the part of the thigh we are going to.
  turned(14, -112, .22, () => {
    part("M-1 -108C0 -124 28 -124 29 -104Q30 -78 25 -52Q26 -30 21 -8Q25 4 21 17Q18 27 12 26Q5 24 6 8Q7 0 8 -8Q3 -30 3 -52Q-2 -80 -1 -108Z", skin, 4, -40, umber);
    part("M-4 -100Q-4 -127 16 -124Q33 -120 32 -100L30 -72Q12 -66 -3 -73Z", mix(teal, C.paper, .2), 4, -90, teal);
    line(c, "M-3 -78Q12 -71 30 -77M8 -10Q15 -7 21 -10", bone, 2.5);
    line(c, "M8 -54Q14 -51 22 -54M12 8L13 20M17 8L17 19", wash(umber, .7), .8);
  });
}));

const shin = () => cached("calf", () => plate(54, 136, c => {
  c.translate(27, 16);
  const calf = new Path2D("M-14 -3C-10 -15 12 -17 14 -4Q16 19 11 46L7 104Q0 110 -8 105C-6 64 -29 54 -14 -3Z");
  fill(c, calf, skin); c.save(); c.clip(calf);
  bloom(c, -12, 45, 16, 72, umber, .41, 5);
  bloom(c, 13, 22, 9, 68, bone, .7, 71);
  grain(c, calf, .48); c.restore();
  line(c, calf, umber, 1.2);
  line(c, "M-12 34Q-13 44 -6 62M6 10Q11 18 6 48", wash(umber, .52), .8);
  fill(c, "M-10 80Q1 84 10 80L9 105H-10Z", bone);
  line(c, "M-9 84Q0 87 9 84M-9 88Q0 91 9 88", teal, 2.2);
}));

const shoe = () => cached("shoe", () => plate(76, 40, c => {
  c.translate(21, 18);
  const shoe = new Path2D("M-16 -6Q-9 2 8 -6L13 -10C22 0 30 4 42 5Q51 7 49 14Q39 20 13 17H-14Q-20 14 -16 -6Z");
  fill(c, shoe, mix(C.proton, C.selfish, .65));
  grain(c, shoe, .51); line(c, shoe, C.ink, 1.4);
  line(c, "M-14 14Q33 18 47 12", bone, 4);
  line(c, "M11 -3l6 -2M15 1l6 -2M19 5l6 -2M-11 4Q0 11 13 5", C.paper, 2);
}));

const thigh = () => cached("thigh", () => plate(350, 192, c => {
  c.scale(2, 2); c.translate(42, 47);
  const leg = new Path2D("M-26 -13C-24 -35 7 -36 43 -30Q80 -25 113 -15C129 -9 126 17 110 17C88 16 64 28 30 29Q-30 37 -26 -13Z");
  fill(c, leg, skin); c.save(); c.clip(leg);
  bloom(c, 60, 19, 66, 25, umber, .42, 67);
  bloom(c, 75, -21, 49, 14, bone, .55, 18);
  line(c, "M105 7Q113 12 119 5M93 10L106 7", wash(umber, .58), .83);
  grain(c, leg, .58); c.restore();
  line(c, leg, umber, 1.12);
  bloom(c, 108, 15, 8, 3, mix(skin, umber, .25), .52, 6);
  const pants = new Path2D("M-33 -22Q-14 -42 52 -34L46 31Q-6 42 -26 26Q-42 16 -33 -22Z");
  fill(c, pants, shorts); grain(c, pants, .62); line(c, pants, C.ink, 1.2);
  line(c, "M-31 -20Q-13 -31 47 -26M44 -32L38 31", wash(C.paper, .74), 1.8);
  line(c, "M-21 -5Q-3 4 21 -9M13 25L36 16", wash(C.paper, .31), 1.2);
}));

// The quadriceps taper into a pale tendon just above the kneecap.
const quadriceps = () => cached("quadriceps", () => plate(740, 296, c => {
  c.scale(5, 5); c.translate(24, 30);
  const muscle = new Path2D("M-20 -2C-9 -35 45 -28 77 -20Q97 -15 112 -9Q113 -4 109 1C71 5 64 24 13 19Q-23 14 -20 -2Z");
  fill(c, muscle, rose); c.save(); c.clip(muscle);
  bloom(c, 40, 8, 53, 22, umber, .69, 31);
  bloom(c, 50, -15, 67, 8, C.proton, .48, 6);
  const rand = brushRandom(31);
  for (let i = 0; i < 160; i++) {
    const y = (i - 85) * .33, d = `M-18 ${y * .26}C12 ${1.32 * y} 62 ${1.14 * y - 3} 114 ${.1 * y - 4}`;
    line(c, d, wash(i % 7 === 0 ? bone : rand() > .55 ? umber : C.selfish, .33 + rand() * .28), .09 + rand() * .38);
  }
  fill(c, "M75 -21Q99 -9 111 -7L79 -1L112 -4V-10Z", wash(bone, .68));
  grain(c, muscle, .7); c.restore();
  line(c, muscle, umber, .45);
}));

// Solve the knee with both segment lengths fixed. The shoe pivots around the toe.
function thighAngle(dx: number, dy: number) {
  const d = Math.hypot(dx, dy);
  return Math.atan2(dy, dx) - Math.acos(clamp((d * d + 110 ** 2 - 103 ** 2) / (220 * d)));
}

function leg(c: Pen, x: number, y: number, ax: number, ay: number, tilt: number, reveal: number) {
  const a = thighAngle(ax - x, ay - y);
  const kx = x + 110 * Math.cos(a), ky = y + 110 * Math.sin(a);
  c.save(); c.translate(kx, ky); c.rotate(Math.atan2(ay - ky, ax - kx) - Math.PI / 2);
  c.drawImage(shin(), -27, -16, 54, 136); c.restore();
  c.save(); c.translate(ax, ay); c.rotate(tilt); c.drawImage(shoe(), -21, -18, 76, 40); c.restore();
  c.save(); c.translate(x, y); c.rotate(a);
  c.drawImage(thigh(), -42, -47, 175, 96);
  faded(c, reveal, () => c.drawImage(quadriceps(), -24, -30, 148, 59.2));
  c.restore();
}

const HIP: [x: number, y: number] = [470, GROUND - 17 - 211.6];
const ANKLE: [x: number, y: number] = [HIP[0] + 6, GROUND - 17];
/** The slope of the thigh, and so of the muscle in it, from the level. */
export const THIGH = thighAngle(ANKLE[0] - HIP[0], ANKLE[1] - HIP[1]);
/** The place in the front of the thigh that we go to. */
const GOAL = [HIP[0] + 64 * Math.cos(THIGH) + 6 * Math.sin(THIGH), HIP[1] + 64 * Math.sin(THIGH) - 6 * Math.cos(THIGH)];

/** The figure at rest, its chest filled by `breath` from 0 to 1. The view closes on the thigh, which `turn` brings level; `framed` marks where it is going. */
export function stand(c: Pen, breath: number, zoom: number, turn: number, reveal: number, framed: number) {
  const near = ease(zoom, 1, 2);
  c.save();
  c.scale(zoom, zoom);
  c.rotate(-THIGH * turn);
  c.translate(-lerp(W / 2, GOAL[0], near), -lerp(H / 2, GOAL[1], near));
  c.drawImage(outdoors(), 0, 0, W, H);
  leg(c, HIP[0] - 2, HIP[1], ANKLE[0] - 22, ANKLE[1] - 1, 0, 0);
  leg(c, ...HIP, ...ANKLE, 0, reveal);
  const wide = 250 * (1 + .022 * breath), high = 275 * (1 + .009 * breath);
  c.drawImage(body(), HIP[0] - wide * .36, HIP[1] - 219 * high / 275, wide, high);
  if (framed > 0) faded(c, framed, () => {
    c.translate(GOAL[0], GOAL[1]);
    c.rotate(THIGH * turn);
    const k = lerp(1.35, 1, framed), box = `M${-64 * k} ${-36 * k}h${128 * k}v${72 * k}h${-128 * k}Z`;
    line(c, box, C.paper, 6.5 / zoom);
    line(c, box, C.selfish, 3.4 / zoom);
  });
  c.restore();
}

// Bundles at two depths. A pale sheath separates each bundle from its neighbours.
export function bundles(c: Pen, width: number, depth: number) {
  const tile = cached(`bundle-${depth}`, () => plate(640, 510, p => {
    p.translate(320, 255);
    const rand = brushRandom(depth * 67 + 31);
    const all = new Path2D("M-320 -255H320V255H-320Z");
    fill(p, all, mix(rose, bone, .4));
    for (let i = -7; i <= 7; i++) {
      const y = i * 41, bow = 10 + 20 * rand(), dye = mix(rose, umber, .1 + .48 * rand());
      const curve = (u: number) => `M-325 ${y + u + bow}Q-18 ${y + u - bow} 325 ${y + u + bow * .31}`;
      line(p, curve(0), umber, 40);
      line(p, curve(0), dye, 39);
      line(p, curve(-11), wash(bone, .19), 11);
      for (let j = 0; j < 38; j++) {
        line(p, curve(j - 19), wash(j % 7 === 0 ? bone : rand() > .5 ? C.selfish : C.ink, .05 + .24 * rand()), .4 + 1.1 * rand());
      }
      line(p, curve(-18), wash(bone, .65), 2);
    }
    bloom(p, -100, 110, 256, 126, umber, .28, 33);
    bloom(p, 194, -121, 201, 154, C.proton, .19, 53);
    grain(p, all, .76);
  }));
  c.drawImage(tile, -width / 2, -width * 255 / 640, width, width * 510 / 640);
}

// Looking along the fibres. Each long, striated cylinder is a single cell,
// about 60 µm across. Its nuclei sit just under the surface.
const fibre = new Path2D("M-1600 -31Q-900 -23 -365 -29Q-139 -33 90 -29Q452 -24 818 -30T1600 -28V30Q891 25 490 29T-39 29Q-422 25 -905 30T-1600 29Z");

const stripes = (i: number) => cached(`fibre-${i}`, () => plate(800, 76, p => {
  p.translate(400, 38);
  const rand = brushRandom(251 + i);
  const area = new Path2D("M-400 -38H400V38H-400Z");
  fill(p, area, mix(rose, umber, .12 * i));
  bloom(p, 105, 23, 364, 23, umber, .44, 17);
  bloom(p, -143, -17, 335, 11, bone, .56, 19);
  for (let j = -33; j < 34; j++) {
    const y = j + rand();
    line(p, `M-403 ${y + 1}Q-147 ${y - 4} 0 ${y}T403 ${y}`, wash(j % 3 ? umber : bone, .17 * rand()), rand() * 1.3);
  }
  for (let j = -400; j < 401; j += 2.4) {
    line(p, `M${j} -33q${1 + 2 * Math.sin(j / 32)} 30 0 66`, wash(umber, .21), 1.53);
  }
  grain(p, area, .7);
}));

const interior = () => cached("interior", () => plate(840, 256, p => {
  p.translate(420, 128); p.scale(2, 4);
  fill(p, fibre, mix(C.water, C.paper, .39));
  bloom(p, -63, 21, 103, 18, C.membrane, .32, 19);
  bloom(p, 45, -19, 64, 27, C.machine, .27, 20);
  const rand = brushRandom(121);
  for (let j = -10; j <= 10; j++) {
    const y = j * 2.68 + 1.31;
    const path = `M-210 ${y}Q-51 ${y + .5} 0 ${y}T210 ${y}`;
    line(p, path, wash(rose, .113 + .108 * rand()), 1.6);
    line(p, path, wash(umber, .17), .12);
  }
  for (let j = 0; j < 2000; j++) dot(p, rand() * 420 - 210, rand() * 60 - 30, .05 + rand() * .14, wash(C.machine, .32));
  grain(p, fibre, .41);
}));

export function fibres(c: Pen, s: number, inside: number, lit: number) {
  const reach = Math.ceil(270 / s / 62 + .5);
  for (let i = -reach; i <= reach; i++) {
    c.save(); c.translate(0, i * 62);
    c.clip(fibre);
    for (let x = -800; x <= 800; x += 800) {
      c.save(); c.translate(x, 0);
      if (x) c.scale(-1, 1);
      c.drawImage(stripes(Math.abs(i) % 4), -400, -38, 800, 76);
      c.restore();
    }
    if (!i) faded(c, inside, () => c.drawImage(interior(), -210, -32, 420, 64));
    for (const x of [-310, -145, -46, 56, 190, 340]) {
      const y = (x > 0 ? 1 : -1) * 24;
      c.save(); c.translate(x + 23 * Math.sin(i * 7), y); c.scale(.18, .10);
      nucleus(c, 0, 0, 39); c.restore();
    }
    if (i) fill(c, fibre, wash(C.paper, lit * .69));
    c.restore();
    c.save(); c.translate(0, i * 62);
    line(c, fibre, i ? wash(umber, .72 - lit * .5) : mix(umber, C.membrane, inside), (i ? 1.35 : 1.85 + lit * 1.1) / s + .28);
    line(c, fibre, wash(bone, .96), 1 / s);
    c.restore();
  }
}
