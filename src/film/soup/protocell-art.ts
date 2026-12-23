// From the Murchison fall to the microscope slide. The same specimen sits on
// the pasture and on the bench, and the same dropper starred in episode one.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, ground, lerp, mix, wash } from "../kit";
import { pipette, wall } from "../replicators/spiegelman-art";

const rust = mix(C.proton, C.selfish, .4);
const clay = mix(rust, C.paper, .41);
const grass = mix(mix(C.ok, C.oil, .42), C.paper, .16);
const smoke = mix(C.machine, C.ink, .5);
const brass = mix(C.oil, C.ink, .32);

function oval(x: number, y: number, w: number, h: number) {
  const p = new Path2D();
  p.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  return p;
}

// A river red gum: a tall pale trunk, limbs that climb steeply, and thin leaves
// hanging in loose separate clumps with sky between them.
function gum(c: Pen, x: number, y: number, h: number, ink: string, seed: number) {
  const rand = brushRandom(seed), bark = mix(mix(C.paper, clay, .3), ink, clamp(1.15 - h / 260, 0, .8));
  const leaf = mix(mix(C.ok, C.ink, .5), ink, .35), clumps: [number, number, number][] = [], limbs: (() => void)[] = [];
  function limb(x: number, y: number, a: number, length: number, width: number, depth: number) {
    const u = x + length * Math.sin(a), v = y - length * Math.cos(a), bow = length * (rand() - .5) * .34;
    // Every limb tapers into the next.
    const edge = (k: number, half: number) => `${x + (u - x) * k + bow * 4 * k * (1 - k) + half} ${y + (v - y) * k}`;
    const ks = [0, .25, .5, .75, 1], wide = (k: number) => width * lerp(.5, .32, k);
    const path = new Path2D(`M${ks.map(k => edge(k, -wide(k))).join("L")}L${[...ks].reverse().map(k => edge(k, wide(k))).join("L")}Z`);
    line(c, path, ink, Math.max(1.6, .012 * h));
    limbs.push(() => {
      fill(c, path, bark);
      dot(c, u, v, width * .32, bark);
      fill(c, shaded, wash(ink, .34));
    });
    const shaded = new Path2D(`M${ks.map(k => edge(k, wide(k) * .2)).join("L")}L${[...ks].reverse().map(k => edge(k, wide(k))).join("L")}Z`);
    if (depth < 2) clumps.push([u + h * .05 * (rand() - .5), v + h * .07 * (rand() - .3), .6 + .6 * rand()]);
    if (!depth) return;
    for (const side of [-1, 1]) limb(u, v, a * .8 + side * (.1 + (depth > 3 ? .2 : .5) * rand()), length * (.62 + .3 * rand()), width * .62, depth - 1);
  }
  limb(x, y, .16 * (rand() - .5), h * .29, h * .062, 4);
  // The wood over all the outlines, so that no line crosses a fork.
  limbs.forEach(paint => paint());
  for (const [u, v, k] of clumps) {
    const w = h * .047 * k;
    bloom(c, u, v + w * .3, w * 1.15, w * .95, leaf, .42, 1 + Math.floor(rand() * 53));
    for (let i = 0; i < 46; i++) {
      const a = 7 * rand(), d = Math.sqrt(rand()) * 1.25, lx = u + w * d * Math.cos(a), ly = v + w * d * .85 * Math.sin(a), long = h * (.018 + .02 * rand());
      line(c, `M${lx} ${ly}q${long * .3} ${long * .45} ${long * (rand() - .5) * .5} ${long}`, wash(i % 4 ? leaf : mix(leaf, C.oil, .45), .85), .0052 * h);
    }
  }
}

const bush = () => cached("bush", () => plate(W, H, c => {
  const sky = new Path2D("M0 0H960V540H0Z"), rand = brushRandom(80);
  const sun = c.createLinearGradient(0, 0, 0, 380);
  sun.addColorStop(0, mix(C.machine, C.membrane, .4));
  sun.addColorStop(.55, mix(C.machine, C.paper, .62));
  sun.addColorStop(.88, mix(C.oil, C.paper, .64));
  sun.addColorStop(1, mix(C.oil, C.paper, .8));
  c.fillStyle = sun;
  c.fill(sky);
  for (let i = 0; i < 70; i++) {
    const y = 320 * rand();
    bloom(c, 1000 * rand(), y, 50 + 155 * rand(), 4 + 18 * rand(), i % 4 ? C.paper : clay, .14, i + 1);
  }
  for (let i = 0; i < 4; i++) {
    const hills = new Path2D("M-1 540");
    for (let x = -1; x < 970; x += 5) hills.lineTo(x, 342 + 27 * i + 13 * Math.sin(x / 109 + i * 3) + 6 * Math.cos(x / 39 + i) + rand() * 3);
    hills.lineTo(970, 540);
    fill(c, hills, [mix(mix(C.machine, C.ok, .4), C.paper, .35), mix(mix(C.ok, smoke, .35), C.paper, .3), mix(grass, C.paper, .32), grass][i]);
  }
  for (let i = 0; i < 140; i++) bloom(c, rand() * W, 460 + 90 * rand(), rand() * 88, 2 + 7 * rand(), i % 2 ? C.oil : mix(C.ok, C.ink, .5), .22, i + 1);
  // A farmer's fence along the paddock.
  for (const y of [438, 451]) line(c, `M-5 ${y + 4}Q480 ${y - 8} 965 ${y + 2}`, wash(C.ink, .6), 1.3);
  for (let i = 0; i < 13; i++) {
    const x = 18 + 78 * i + 9 * rand(), y = 466 - 8 * Math.sin(Math.PI * x / W);
    line(c, `M${x} ${y}l${3 * rand() - 1.5} -37`, mix(C.ink, C.dead, .3), 4.4);
  }
  grain(c, sky, .55);
  for (const [x, y, h] of [[312, 430, 87], [639, 421, 72], [715, 420, 129], [844, 459, 239], [946, 456, 261], [133, 490, 402], [45, 478, 283]])
    gum(c, x, y, h, mix(C.ink, grass, 1 - clamp(h / 180, .6, 1)), x);
  for (let i = 0; i < 1300; i++) {
    const x = rand() * W, y = 567 - rand() * (35 + 86 * (Math.cos(x / 156) ** 4));
    line(c, `M${x} ${y}q-1 -14 ${28 * (rand() - .5)} ${-8 - rand() * 34}`, wash(i % 6 ? mix(C.ok, C.ink, .25 + .5 * rand()) : C.oil, .84), 1 + 2 * rand());
  }
}));

const fire = () => cached("fireball", () => plate(550, 130, c => {
  const rand = brushRandom(83);
  for (let i = 0; i < 80; i++) {
    const u = rand(), r = 4 + 18 * (1 - u);
    bloom(c, 50 + 420 * u, 65 + 19 * (rand() - .5), r * 2, r, i % 2 ? C.paper : C.proton, .24 * u, i + 1);
  }
  for (const [w, ink] of [[13, C.proton], [8, C.oil], [5, C.paper]] as const) {
    fill(c, `M32 65L472 ${65 - w}a${w} ${w} 0 0 1 0 ${2 * w}Z`, ink);
  }
  for (let i = 0; i < 17; i++) {
    const x = 300 + 158 * rand(), y = 65 + (rand() - .5) * 38;
    line(c, `M${x} ${y}l${-64 * rand()} ${(65 - y) / 3}`, wash(C.paper, .67), 1.3);
    dot(c, x, y, 2 * rand(), C.paper);
  }
  for (let i = 0; i < 4; i++) bloom(c, 471, 65, 42 - i * 7, 39 - i * 7, i < 2 ? C.oil : C.paper, .25, 34 + i);
  dot(c, 473, 65, 10, C.paper);
}));

/** A brief incandescent track, breaking into fragments above the trees. */
export function fall(c: Pen, k: number) {
  c.drawImage(bush(), 0, 0, W, H);
  faded(c, 1 - ease(k, .8, .2), () => {
    c.translate(139 + 497 * k, -69 + 407 * k);
    c.rotate(.686);
    c.drawImage(fire(), -473, -65, 550, 130);
  });
}

const stone = () => cached("stone", () => plate(420, 315, c => {
  const body = new Path2D("M7 197L19 155L39 130Q48 103 65 97L119 39L144 32L152 21Q203 1 223 14L264 27L278 24L302 34L343 71Q355 74 364 90L384 142L405 166L409 202L386 249L359 262L310 293L265 289L249 300L160 298L117 286L83 289L36 256Z");
  const rand = brushRandom(25);
  fill(c, body, C.ink);
  c.save();
  c.clip(body);
  bloom(c, 150, 67, 177, 100, C.machine, .65, 51);
  fill(c, "M-4 215L83 129 112 115 139 83 187 71 234 11 93 -3Z", wash(C.paper, .18));
  fill(c, "M171 298L194 235L282 179L297 114L355 64L408 157L415 311Z", wash(smoke, .68));
  for (let i = 0; i < 140; i++) {
    const r = rand() * 26, x = rand() * 420, y = rand() * 310;
    bloom(c, x, y, r, r * .7, i % 4 ? C.ink : C.dead, .35, i + 22);
    line(c, `M${x - r} ${y}q${r} ${r} ${r * 2} -3`, wash(C.dead, .21), 1);
  }
  for (let i = 0; i < 2800; i++) {
    const x = 420 * rand(), y = 315 * rand();
    dot(c, x, y, .45 + rand() ** 6 * 3.4, wash(i % 4 ? C.ink : C.paper, .45));
  }
  line(c, "M121 37L128 54L108 99L120 130L105 159M109 100L53 128M368 94L313 158L289 169L249 253L258 299M292 165L314 191L306 207L344 245", C.ink, 2.2);
  grain(c, body, .86);
  c.restore();
  line(c, body, C.ink, 3);
}));

export function specimen(c: Pen) {
  c.drawImage(cached("pasture", () => plate(W, H, c => {
    const rand = brushRandom(6), deep = mix(C.ok, C.ink, .45);
    fill(c, "M0 0H960V540H0Z", mix(grass, C.paper, .12));
    for (let i = 0; i < 90; i++) bloom(c, W * rand(), H * rand(), 124 * rand(), 57 * rand(), [C.oil, C.ok, deep, C.paper][i % 4], .2, 13 + i);
    // Blades from the back to the front, longer as they come nearer.
    for (let i = 0; i < 4200; i++) {
      const y = 580 * i / 4200, x = W * rand(), long = lerp(9, 30, y / H) * (.6 + .8 * rand());
      line(c, `M${x} ${y}q${long * (rand() - .5) * .3} ${-long * .6} ${long * (rand() - .5)} ${-long}`, wash([deep, C.ok, mix(C.ok, C.oil, .6), mix(C.ok, C.paper, .4)][i % 4], .7), 1.1 + 1.5 * rand());
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .5);
    bloom(c, 534, 377, 230, 51, C.ink, .65, 51);
    c.drawImage(stone(), 270, 100, 420, 315);
    // It lies in the grass, not on it.
    for (let i = 0; i < 150; i++) {
      const x = 292 + 370 * rand(), long = 16 + 26 * rand();
      line(c, `M${x} ${404 + 14 * rand()}q${long * (rand() - .5) * .3} ${-long * .6} ${long * (rand() - .5)} ${-long}`, wash([deep, C.ok, mix(C.ok, C.oil, .6)][i % 3], .9), 1.4 + 1.5 * rand());
    }
  })), 0, 0, W, H);
}

function microscope(c: Pen) {
  const metal = (d: string | Path2D, tone = smoke) => {
    const p = new Path2D(d);
    fill(c, p, tone);
    c.save();
    c.clip(p);
    const rand = brushRandom(34);
    for (let i = 0; i < 5; i++) bloom(c, 570 + rand() * 290, rand() * 460, 80, 120, C.dead, .29, i + 31);
    grain(c, p, .5);
    c.restore();
    line(c, p, C.ink, 2);
  };
  metal("M624 93H739C903 92 940 299 804 395L789 434H713L734 377C867 271 850 159 699 157H624Z");
  c.save();
  c.translate(0, -33);
  metal("M635 -8H677V74H635Z");
  metal("M620 43H690V160L676 179H635L620 160Z", C.machine);
  metal("M627 177H683V216H627Z", brass);
  metal("M634 216H676V235L669 244H641L634 235Z");
  line(c, "M634 53V149M639 184V209", C.dead, 3.4);
  line(c, "M665 46V159M677 187V211", C.ink, 3);
  c.restore();
  line(c, "M739 104Q849 109 867 221", C.dead, 3.4);
  metal(oval(752, 135, 34, 34));
  metal(oval(752, 135, 22, 22), brass);
  metal(oval(752, 135, 14, 14));
  metal("M540 338H797V356H540Z");
  metal("M636 357H682V414H636Z", C.machine);
  metal("M538 421Q706 404 816 423L849 450Q694 465 514 450Z");
  line(c, "M521 444L550 427Q723 413 812 429M547 342H789", C.dead, 2.4);
  metal("M565 330H751V337H565Z", C.water);
  const sample = new Path2D("M589 329Q647 298 723 329Z");
  fill(c, sample, mix(C.membrane, C.water, .67));
  line(c, sample, C.membrane, 1.5);
  line(c, "M607 325Q619 320 646 318", C.paper, 2);
}

function powder(c: Pen, x: number, y: number, w: number, h: number) {
  const rand = brushRandom(x);
  c.save();
  c.translate(x, y);
  const pile = new Path2D(`M${-w} 0Q${-w * .58} ${-h * .27} -8 ${-h}L${w} 0Z`);
  fill(c, pile, C.inkSoft);
  for (let i = 0; i < 1150; i++) {
    const u = (rand() - .5) * 2, v = -rand() * h * (1 - Math.abs(u));
    const r = .4 + 2.7 * rand() ** 5;
    fill(c, `M${u * w} ${v}l${r} ${-r}l${r} ${r * 1.35}l${-r * 1.6} ${r * .49}Z`, [C.ink, smoke, C.muted, C.ink][i % 4]);
  }
  grain(c, pile, .48);
  c.restore();
}

const bench = () => cached("bench", () => plate(W, H, c => {
  c.drawImage(wall(), -80, 0, 1400, 540);
  microscope(c);
  const glass = new Path2D("M236 115H312V217L414 408Q431 445 393 445H155Q121 445 135 408L236 217Z");
  fill(c, glass, wash(C.water, .76));
  const water = new Path2D("M196 297Q274 305 353 297L411 410Q425 439 389 439H159Q126 439 139 410Z");
  fill(c, water, mix(C.membrane, C.water, .7));
  line(c, water, C.membrane, 1.6);
  fill(c, oval(274, 298, 79, 5), C.water);
  line(c, oval(274, 298, 79, 5), C.membrane, 1.3);
  c.save();
  c.clip(water);
  bloom(c, 181, 371, 141, 118, C.paper, .38, 91);
  bloom(c, 385, 434, 94, 127, C.membrane, .26, 34);
  grain(c, water, .18);
  powder(c, 274, 435, 109, 34);
  c.restore();
  line(c, glass, smoke, 3);
  fill(c, oval(274, 115, 44, 7), C.water);
  line(c, oval(274, 115, 44, 7), C.inkSoft, 2);
  line(c, "M248 144V219L154 401M301 151V219L390 395", C.paper, 5);
  for (let i = 0; i < 6; i++) line(c, `M${308 + 11 * i} ${270 + 21 * i}h${i % 2 ? 16 : 29}`, C.inkSoft, 1.5);
  c.drawImage(stone(), 35, 349, 155, 116);
  powder(c, 206, 471, 74, 24);
}));

/** The pipette lifts clear of the flask before swinging over the slide. */
export function laboratory(c: Pen, t: number, take: number, put: number) {
  c.drawImage(bench(), 0, 0, W, H);
  const k = clamp((t - take) / (put - take)), lift = ease(k, .1, .41), pour = ease(k, .48, .52);
  const x = lerp(274, 650, pour), y = 351 - 301 * lift + 189 * ease(k, .55, .45);
  const drop = clamp((t - put) / .48);
  c.save();
  c.translate(x - drop * 21, y - drop * 18);
  c.rotate(-1.12 * pour);
  c.scale(1.28, 1.28);
  pipette(c, ease(k, 0, .17) * (1 - drop), mix(C.membrane, C.paper, .72));
  c.restore();
  const r = 12 * ease(k, .82, .18);
  if (r > 0 && drop < 1) {
    c.save();
    c.translate(x, y + 11 + 58 * drop ** 2);
    c.scale(r, r);
    const bead = new Path2D("M0 -1.3Q1.55 .48 .73 1Q0 1.62 -.73 1Q-1.55 .48 0 -1.3Z");
    fill(c, bead, mix(C.water, C.membrane, .22));
    line(c, bead, C.membrane, .14);
    line(c, "M-.52 .55Q-.64 .28 -.37 -.09", C.paper, .18);
    c.restore();
  }
  const wave = ease(t, put + .46, .48);
  if (wave > 0 && wave < 1) line(c, oval(652, 319, 60 * wave, 7 * wave), wash(C.membrane, 1 - wave), 2);
}

// Strata, bare broken rock and mineral grains. No plants in the early sea.
export const bottom = () => cached("sea floor", () => plate(W, H, c => {
  const rand = brushRandom(94);
  for (let row = 0; row < 4; row++) {
    const ridge = new Path2D("M-1 541");
    for (let x = -1; x < 990; x += 11) {
      const height = 358 + row * 52 + 50 * Math.sin(x / 190 - 1 + row * .4) + 16 * Math.cos(x / 67) + rand() * 11;
      ridge.lineTo(x, height);
    }
    ridge.lineTo(990, 541);
    const shale = mix(C.ink, C.membrane, .46 - .09 * row);
    fill(c, ridge, wash(shale, .46 + row * .18));
    c.save();
    c.clip(ridge);
    for (let i = 0; i < 40; i++) bloom(c, W * rand(), 360 + 180 * rand(), 120 * rand(), 35 * rand(), i % 2 ? C.dead : C.ink, .12, i + 43);
    for (let i = 0; i < 380; i++) {
      const x = W * rand(), y = 355 + 200 * rand(), w = 2 + 18 * rand() ** 5;
      line(c, `M${x} ${y}l${w} ${-1 - w * .28}`, wash(i % 5 ? C.ink : C.paper, .29), 1 + 2 * rand());
    }
    grain(c, ridge, .36);
    c.restore();
  }
  for (const [x, y, w, tilt] of [[65, 458, 144, -.46], [941, 403, 162, .37], [806, 503, 122, .33], [185, 543, 107, -.5]]) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(w / 150, w / 150);
    const slab = new Path2D("M-160 220L-164 -36L-142 -45L-130 -69L-78 -76L-59 -92L-40 -91L-32 -98L57 -91L82 -81L113 -18L109 -7L165 14L169 220Z");
    fill(c, slab, mix(C.ink, C.membrane, .21));
    c.clip(slab);
    bloom(c, -38, -80, 110, 36, C.dead, .27, 91);
    for (let i = 0; i < 160; i++) {
      const u = -160 + 320 * rand(), v = -96 + 174 * rand() ** 1.7;
      line(c, `M${u} ${v}l${rand() * 140} ${9 * rand() - 7}`, wash(i % 4 ? C.ink : C.water, .16), 1 + 3 * rand());
    }
    grain(c, slab, .56);
    line(c, slab, wash(C.paper, .4), 4);
    c.restore();
  }
}));

export const scope = () => cached("field of view", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  const lens = oval(480, 270, 461, 461);
  fill(c, lens, mix(C.ink, C.membrane, .48));
  c.save();
  c.clip(lens);
  bloom(c, 480, 210, 385, 330, C.membrane, .39, 17);
  bloom(c, 351, 399, 194, 202, C.water, .1, 28);
  grain(c, lens, .28);
  line(c, lens, wash(C.ink, .63), 18);
  line(c, lens, wash(C.dead, .81), 3);
  c.restore();
}));

/** A sheet seen edge on, curling to a loop without changing its length. */
export function curl(c: Pen, x: number, y: number, r: number, k: number, tilt: number) {
  if (k <= .001) return;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.globalAlpha *= clamp(k * 6);
  const arc = new Path2D(), bend = Math.PI * k;
  arc.arc(0, r - r / k, r / k, Math.PI / 2 - bend, Math.PI / 2 + bend);
  if (k > .82) fill(c, arc, wash(C.water, .12 * ease(k, .82, .18)));
  line(c, arc, wash(C.water, .13), r * .35);
  line(c, arc, C.paper, r * .135 + 1);
  line(c, arc, C.membrane, r * .075);
  line(c, arc, mix(C.oil, C.paper, .53), r * .036);
  c.restore();
}
