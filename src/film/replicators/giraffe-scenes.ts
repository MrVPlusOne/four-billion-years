// Everything around the animal in the giraffe shot: savanna and sea, a person cut open
// in profile, a bridge that can be taken apart, and the painted iris it all leads back to.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { brain, heart, heartbeat, open, route, spark, voicebox } from "./giraffe-art";

const leaf = () => mix(C.ok, mix(C.energy, C.ink, .3), .42);
const straw = () => mix(C.energy, C.paper, .5);

function acacia(c: Pen, x: number, y: number, k: number, pale: number, seed: number) {
  const rand = brushRandom(seed), bark = mix(mix(C.ink, C.energy, .3), C.paper, pale), green = mix(leaf(), C.paper, pale);
  const trunk = new Path2D(`M${x - 3 * k} ${y}Q${x} ${y - 40 * k} ${x - 14 * k} ${y - 84 * k}M${x} ${y - 38 * k}Q${x + 8 * k} ${y - 64 * k} ${x + 34 * k} ${y - 88 * k}M${x - 6 * k} ${y - 62 * k}Q${x - 26 * k} ${y - 74 * k} ${x - 46 * k} ${y - 84 * k}`);
  line(c, trunk, bark, 5 * k);
  for (let i = 0; i < 9; i++) bloom(c, x + (rand() - .5) * 130 * k, y - (88 + 20 * rand()) * k, (28 + 22 * rand()) * k, (8 + 6 * rand()) * k, green, .75, seed + i);
  for (let i = 0; i < 240; i++) {
    const u = (rand() + rand() - 1) * 92 * k, v = y - (82 + 32 * rand() * (1 - Math.abs(u) / (110 * k))) * k;
    dot(c, x + u, v, (1 + 1.9 * rand()) * k, wash(mix(green, C.ink, .35 * rand()), .6));
  }
}

/** Far plain, trees and sky. The horizon is 200 lower than the drawing's own 420. */
const plain = () => cached("giraffe-plain", () => plate(1200, 840, c => {
  c.fillStyle = C.paper;
  c.fillRect(0, 0, 1200, 840);
  c.translate(0, 200);
  bloom(c, 300, -90, 420, 90, C.membrane, .07, 4);
  bloom(c, 900, -40, 460, 110, C.membrane, .08, 6);
  bloom(c, 420, 90, 480, 90, C.membrane, .1, 3);
  bloom(c, 960, 170, 330, 80, C.membrane, .08, 5);
  bloom(c, 640, 330, 700, 120, C.energy, .14, 8);
  bloom(c, 800, 300, 260, 200, mix(C.energy, C.proton, .4), .08, 12);
  const hills = new Path2D("M0 402Q120 372 230 388T470 380T700 392T930 370T1200 394V430H0Z");
  fill(c, hills, mix(mix(C.membrane, C.energy, .25), C.paper, .74));
  const land = new Path2D("M0 420Q300 412 620 418T1200 415V640H0Z");
  fill(c, land, mix(straw(), C.paper, .3));
  c.save();
  c.clip(land);
  for (let i = 0; i < 9; i++) bloom(c, i * 150, 450 + (i % 3) * 60, 190, 30, i % 2 ? leaf() : mix(C.energy, C.proton, .3), .16, 20 + i);
  c.restore();
  acacia(c, 150, 424, .62, .42, 61);
  acacia(c, 330, 421, .34, .6, 67);
  acacia(c, 905, 426, .86, .3, 71);
  acacia(c, 1090, 422, .42, .52, 79);
  acacia(c, 735, 420, .24, .66, 83);
  const rand = brushRandom(91);
  for (const [n, ink, lean] of [[900, mix(C.energy, C.ink, .3), .4], [600, leaf(), .3], [500, mix(C.energy, C.paper, .25), .5]] as const) {
    const p = new Path2D();
    for (let i = 0; i < n; i++) {
      const y = 424 + 216 * rand() ** 1.6, x = 1200 * rand(), h = 3 + (y - 420) * .13 * (.6 + .8 * rand());
      p.moveTo(x, y);
      p.quadraticCurveTo(x + h * .1, y - h * .6, x + h * (rand() - .5) * lean * 2, y - h);
    }
    line(c, p, wash(ink, .5), .9);
  }
  const all = new Path2D();
  all.rect(0, -200, 1200, 610);
  grain(c, all, .07);
  grain(c, land, .3);
}));

/** The savanna behind an animal whose ground is at screen height `ground`. The distance grows less than what is near. */
export function savanna(c: Pen, ground: number, zoom: number, x: number) {
  const k = 1 + .32 * (Math.min(zoom, 4) - .88), y = 476 + (ground - 506) * .3;
  c.drawImage(plain(), W / 2 - 600 * k - x * .3 * k, y - 620 * k, 1200 * k, 840 * k);
}

/** Grass in front of the feet, in the animal's own space. */
export function grass(c: Pen, t: number, ground: number) {
  const rand = brushRandom(17);
  bloom(c, -20, ground + 1, 150, 8, C.ink, .16, 9);
  const inks = [mix(C.energy, C.ink, .32), leaf(), mix(leaf(), C.ink, .35)];
  const p = inks.map(() => new Path2D());
  for (let i = 0; i < 620; i++) {
    const x = -640 + 1280 * rand(), y = ground + 3 + 34 * rand(), h = 9 + 15 * rand(), lean = (rand() - .5) * 9 + 2.2 * Math.sin(t * 1.3 + x * .02);
    p[i % 3].moveTo(x, y);
    p[i % 3].quadraticCurveTo(x + lean * .2, y - h * .6, x + lean, y - h);
  }
  p.forEach((q, i) => line(c, q, wash(inks[i], .72), 1.25));
}

/** The sea of our ancestors, filling the frame up to a moving surface. */
export function sea(c: Pen, t: number, surface: number) {
  if (surface > H) return;
  const water = cached("giraffe-sea", () => plate(W, H, c => {
    const pale = mix(C.membrane, C.paper, .78);
    c.fillStyle = pale;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) bloom(c, 80 + i * 150, 40 + 30 * (i % 3), 170, 80, C.paper, .26, 30 + i);
    for (let i = 0; i < 9; i++) bloom(c, i * 125, 440 + 40 * (i % 3), 190, 90, mix(C.membrane, C.ok, .35), .22, 44 + i);
    const shafts = new Path2D();
    for (const [x, w] of [[120, 40], [300, 70], [520, 34], [650, 80], [850, 46]]) { shafts.moveTo(x, -10); shafts.lineTo(x + w, -10); shafts.lineTo(x + w * 1.6 - 150, 430); shafts.lineTo(x - 150, 430); shafts.closePath(); }
    fill(c, shafts, wash(C.paper, .16));
    const bed = new Path2D("M0 500Q120 480 260 498T520 506T760 492T960 502V540H0Z");
    fill(c, bed, mix(mix(C.energy, C.membrane, .45), C.paper, .35));
    const all = new Path2D();
    all.rect(0, 0, W, H);
    grain(c, all, .12);
    grain(c, bed, .3);
  }));
  c.save();
  const top = new Path2D();
  const wave = (x: number) => surface + 5 * Math.sin(x * .013 + t * 1.1) + 3 * Math.sin(x * .031 - t * 1.6);
  for (let x = 0; x <= W; x += 16) top.lineTo(x, wave(x));
  const body = new Path2D(top);
  body.lineTo(W, H);
  body.lineTo(0, H);
  body.closePath();
  c.save();
  c.clip(body);
  c.globalAlpha *= .94;
  c.drawImage(water, 0, 0, W, H);
  // Weed at the edges of the frame sways with the water.
  const rand = brushRandom(5);
  for (let i = 0; i < 15; i++) {
    const side = i % 2, x = side ? 962 - 150 * rand() ** 1.6 : -2 + 170 * rand() ** 1.6, h = 90 + 170 * rand(), p = new Path2D(), blades = new Path2D();
    const at = (k: number) => [x + 16 * k * Math.sin(t * .8 + k * 2.6 + i) + (side ? -1 : 1) * 14 * k, 545 - h * k];
    for (let k = 0; k <= 1.001; k += .05) p.lineTo(...at(k) as [number, number]);
    for (let k = .12; k < 1; k += .055) for (const d of [-1, 1]) { const [a, b] = at(k); blades.moveTo(a, b); blades.quadraticCurveTo(a + d * 7, b - 3, a + d * 11 * (1.1 - k), b - 13); }
    const ink = mix(mix(C.ok, C.membrane, .3), C.paper, .12 + .3 * rand());
    line(c, p, ink, 2.6);
    line(c, blades, ink, 3);
  }
  for (let i = 0; i < 46; i++) {
    const x = (rand() * W + t * (3 + 5 * rand())) % W, y = 40 + 440 * rand() + 6 * Math.sin(t * .7 + i);
    dot(c, x, y, .8 + 1.4 * rand(), wash(C.card, .7));
  }
  c.restore();
  line(c, top, mix(C.membrane, C.ink, .2), 2.2);
  c.restore();
}

// ---------- a person ----------

const PERSON = "M172 12C118 10 84 40 80 86C79 97 77 103 73 111C68 121 59 131 58 137C57 143 66 144 71 146C72 150 70 153 67 157C66 161 69 163 73 164C70 167 68 171 70 175C72 179 75 180 75 185C74 197 80 206 94 207C108 208 122 207 130 212C137 222 138 240 134 256C129 274 108 284 88 302C62 326 48 372 45 440L42 600H330C340 500 338 400 322 338C312 304 276 292 252 270C236 254 232 226 236 200C250 180 262 150 260 104C256 48 224 14 172 12Z";
/** Follows the brain's stem down the neck, under the great vessel and back to the voice box. */
const theirs = route((() => {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", "M186 104C190 160 186 210 190 262C193 296 187 326 188 346C189 366 172 366 171 348C170 322 166 286 161 252");
  return Array.from({ length: 120 }, (_, i) => { const q = p.getPointAtLength(i / 119 * p.getTotalLength()); return [q.x, q.y]; });
})());

/** Where that turns: from here on it runs in front of the vessel. */
const lowest = theirs.pts.reduce((best, p, i) => p[1] > theirs.pts[best][1] ? i : best, 0) / 119;
/** A head and chest in profile, looking left at the giraffe, with the same nerve. `u` is how much of it is drawn. */
export function person(c: Pen, t: number, zoom: number, u: number, lit: number) {
  c.drawImage(cached("giraffe-person", () => plate(400, 620, c => {
    const body = new Path2D(PERSON), rose = mix(C.selfish, C.energy, .45);
    fill(c, body, mix(rose, C.paper, .84));
    c.save();
    c.clip(body);
    bloom(c, 250, 320, 90, 190, rose, .22, 4);
    bloom(c, 110, 330, 60, 120, C.paper, .5, 6);
    bloom(c, 96, 150, 26, 30, rose, .13, 7);
    bloom(c, 220, 240, 34, 60, rose, .16, 11);
    const hair = new Path2D("M84 72C92 60 120 58 140 60C150 78 152 92 164 98C172 92 184 94 184 110C184 124 176 130 178 144C196 170 214 190 236 204C262 180 270 140 264 90C254 30 210 0 160 6C110 8 86 40 84 72Z");
    fill(c, hair, wash(mix(C.ink, C.energy, .25), .3));
    const strands = new Path2D(), rand = brushRandom(8);
    for (let i = 0; i < 120; i++) { const k = rand(), j = rand() * 12; strands.moveTo(96 + 60 * k + j, 62 - 44 * k + j); strands.bezierCurveTo(170 + 50 * k, 18 + 30 * (1 - k) + j, 236 + 14 * k - j, 70 + 20 * (1 - k), 200 + 42 * k - j, 150 + 40 * k); }
    line(c, strands, wash(C.ink, .22), .8);
    grain(c, body, .5);
    const cuts = new Path2D();
    for (let y = 214; y < 600; y += 3.4) { cuts.moveTo(340, y - 8); cuts.lineTo(296 + 9 * Math.sin(y * .05) - (y < 300 ? (300 - y) * 1 : 0), y + 6); }
    line(c, cuts, wash(C.ink, .22), .7);
    c.restore();
    const ribs = new Path2D();
    for (let i = 0; i < 6; i++) { ribs.moveTo(286, 338 + i * 32); ribs.bezierCurveTo(230, 326 + i * 32, 120, 352 + i * 32, 84, 388 + i * 30); }
    line(c, ribs, wash(mix(C.energy, C.ink, .3), .22), 6);
    line(c, ribs, wash(C.paper, .85), 4);
    // Backbone.
    for (let i = 0; i < 19; i++) {
      const y = 158 + i * 19.5, x = 201 + (y < 298 ? 9 * ((y - 228) / 70) ** 2 : 9 + (y - 298) * .15), k = 1 + i * .025;
      const v = new Path2D(`M${x - 10 * k} ${y - 7}Q${x} ${y - 9} ${x + 9 * k} ${y - 7}L${x + 25 * k} ${y + 4}Q${x + 22 * k} ${y + 9} ${x + 10 * k} ${y + 7}Q${x} ${y + 9} ${x - 10 * k} ${y + 7}Q${x - 7 * k} ${y} ${x - 10 * k} ${y - 7}Z`);
      fill(c, v, mix(C.paper, C.energy, .14));
      line(c, v, mix(C.ink, C.energy, .3), 1.1);
    }
    line(c, body, mix(C.ink, C.selfish, .16), 2);
    line(c, "M96 118Q105 110 116 115M94 120Q106 128 117 119", C.ink, 1.8);
    line(c, "M88 104Q102 93 120 100", wash(C.ink, .7), 3);
    dot(c, 103, 118.5, 4.4, mix(C.ink, C.membrane, .3));
    line(c, "M71 164Q80 166 88 162M64 141Q69 137 74 141", C.ink, 1.6);
    line(c, "M184 110C184 96 168 92 164 106C161 118 170 132 176 134M178 108Q170 108 173 122", mix(C.ink, C.selfish, .2), 1.6);
    // Windpipe.
    const pipe = "M153 250C157 290 161 320 162 392";
    line(c, pipe, mix(C.machine, C.ink, .4), 15);
    line(c, pipe, mix(C.machine, C.paper, .62), 12.4);
    c.save();
    c.setLineDash([1.2, 4.6]);
    c.lineCap = "butt";
    line(c, pipe, wash(mix(C.machine, C.ink, .4), .7), 12);
    c.restore();
  })), 0, 0, 400, 620);
  const w = 3.6 / zoom ** .55, wire = (a: number, b: number) => { const p = theirs.part(a, Math.min(b, u)); if (u > a) { line(c, p, wash(C.card, .92), w + 3 / zoom); line(c, p, C.membrane, w); } };
  wire(0, 1);
  brain(c, 170, 74, 132, -.05, lit, zoom);
  const arch = new Path2D("M146 408C142 372 152 338 180 334C214 330 226 356 226 392L228 600"), beat = 1 + .07 * heartbeat(t - .1);
  line(c, arch, mix(C.selfish, C.ink, .5), 17 * beat + 3 / zoom);
  line(c, arch, mix(C.selfish, C.ink, .12), 17 * beat);
  line(c, arch, mix(C.selfish, C.paper, .32), 5);
  heart(c, 138, 442, 92, t);
  wire(lowest, 1);
  voicebox(c, 154, 238, 30, -.12, lit, 0, zoom);
  if (u >= 1) spark(c, theirs, (t * .55) % 1, zoom);
}

// ---------- a bridge ----------

type Beam = [x0: number, y0: number, x1: number, y1: number];
const DECK = 262;
/** The old bridge climbs over two crooked stages; the new one goes straight across. The same 30 beams make both. */
const [before, after] = ((): [Beam[], Beam[]] => {
  const old: Beam[] = [], fresh: Beam[] = [];
  const hump = (x: number) => DECK - 58 * Math.sin((x - 200) / 560 * Math.PI) ** 1.0 - 13 * Math.sin((x - 200) / 560 * Math.PI * 3);
  for (let i = 0; i < 10; i++) { const x = 200 + i * 56; old.push([x, hump(x), x + 56, hump(x + 56)]); fresh.push([x, DECK, x + 56, DECK]); }
  for (let i = 1; i < 10; i++) {
    const x = 200 + i * 56, lean = i % 2 ? 9 : -12;
    old.push([x, hump(x), x + lean, 424]);
    fresh.push([x, DECK, x, DECK + 124 * ((i - 5) / 5) ** 2 + 8]);
  }
  for (let i = 0; i < 10; i++) {
    const x = 200 + i * 56, y = (n: number) => DECK + 124 * ((n - 5) / 5) ** 2 + 8;
    old.push(i % 2 ? [x + 6, 384 - 40 * Math.sin(i), x + 54, 330 - 20 * Math.sin(i)] : [x, 330, x + 58, 384]);
    fresh.push([x, y(i), x + 56, y(i + 1)]);
  }
  return [old, fresh];
})();

/** The bridge over its river: `apart` takes it down, `rebuilt` puts it up again, `cart` runs from bank to bank. */
export function bridge(c: Pen, t: number, apart: number, rebuilt: number, cart: number) {
  c.drawImage(cached("giraffe-banks", () => plate(1500, 660, c => {
    c.fillStyle = C.paper;
    c.fillRect(0, 0, 1500, 660);
    bloom(c, 460, 90, 420, 90, C.membrane, .1, 3);
    bloom(c, 900, 200, 420, 90, C.energy, .1, 6);
    fill(c, "M0 262Q160 200 330 226T640 214T960 230T1500 208V480H0Z", mix(mix(C.membrane, C.ok, .3), C.paper, .76));
    fill(c, "M0 300Q210 252 420 284T760 270T1120 288T1500 262V480H0Z", mix(leaf(), C.paper, .66));
    const water = new Path2D("M0 396H1500V660H0Z");
    fill(c, water, mix(C.membrane, C.paper, .7));
    c.save();
    c.clip(water);
    for (let i = 0; i < 10; i++) bloom(c, i * 160, 440 + (i % 4) * 54, 200, 40, i % 2 ? C.paper : mix(C.membrane, C.ok, .3), .2, 50 + i);
    c.restore();
    for (const d of ["M-10 262H196L204 300Q214 380 246 430L262 500L230 660H-10Z", "M970 262H764L754 304Q744 384 716 430L700 500L730 660H970Q1010 420 1040 400Q1010 300 970 262Z"]) {
      const bank = new Path2D(d);
      fill(c, bank, mix(mix(C.energy, C.ink, .3), C.paper, .5));
      c.save();
      c.clip(bank);
      for (let i = 0; i < 6; i++) bloom(c, d[1] === "-" ? 40 + i * 34 : 760 + i * 44, 300 + i * 50, 80, 44, mix(C.ink, C.energy, .4), .2, 80 + i);
      const cuts = new Path2D(), rand = brushRandom(14);
      for (let i = 0; i < 90; i++) { const x = (d[1] === "-" ? 0 : 710) + 260 * rand(), y = 280 + 360 * rand(); cuts.moveTo(x, y); cuts.lineTo(x + 26 * rand() + 8, y + 7 * rand() - 2); }
      line(c, cuts, wash(C.ink, .4), .9);
      c.restore();
      line(c, bank, mix(C.ink, C.energy, .2), 1.7);
      bloom(c, d[1] === "-" ? 90 : 870, 262, 110, 7, leaf(), .8, 90);
    }
    acacia(c, 74, 262, .9, .12, 31);
    const all = new Path2D();
    all.rect(0, 0, 1500, 660);
    grain(c, all, .1);
  })), 0, 0, 1500, 660);
  const ripples = new Path2D();
  for (let i = 0; i < 14; i++) { const x = 250 + (i * 97 + t * 14) % 440, y = 408 + (i * 53) % 36; ripples.moveTo(x, y); ripples.quadraticCurveTo(x + 14, y - 3, x + 30, y); }
  c.save();
  c.beginPath();
  c.rect(262, 390, 440, 80);
  c.clip();
  line(c, ripples, wash(C.card, .6), 1.8);
  c.restore();
  c.drawImage(cached("giraffe-near-bank", () => plate(1500, 100, c => {
    const land = new Path2D("M0 26Q180 8 360 18T760 12T1100 20T1500 8V100H0Z"), rand = brushRandom(12), blades = new Path2D();
    fill(c, land, mix(mix(C.energy, C.ink, .24), C.paper, .46));
    c.save();
    c.clip(land);
    for (let i = 0; i < 12; i++) bloom(c, i * 135, 40 + (i % 3) * 20, 120, 26, i % 2 ? leaf() : mix(C.ink, C.energy, .4), .22, 120 + i);
    c.restore();
    for (let i = 0; i < 420; i++) { const x = 1500 * rand(), y = 24 + 74 * rand(), h = 5 + 8 * rand(); blades.moveTo(x, y); blades.lineTo(x + 5 * (rand() - .5), y - h); }
    line(c, blades, wash(mix(leaf(), C.ink, .2), .55), 1.1);
    grain(c, land, .3);
  })), 0, 446, 1500, 100);
  const wood = mix(mix(C.energy, C.ink, .42), C.selfish, .12), steel = mix(C.machine, C.ink, .1);
  before.forEach((b, i) => {
    const n = before.length, a = ease(apart * 1.5, (i * 7 % n) / n * .5, 1), k = ease(rebuilt * 1.7, (i < 10 ? .45 : i < 20 ? .25 : 0) + (i % 10) / 10 * .25, 1);
    // Taken down, the pieces lie sorted on the near bank.
    const length = Math.hypot(b[2] - b[0], b[3] - b[1]), col = i % 5, x = 150 + col * 138 + (i % 3) * 7, y = 512 - Math.floor(i / 5) * 13 + (col % 2) * 3, tilt = ((i * 37) % 7 - 3) * .012;
    const flat: Beam = [x, y, x + length * Math.cos(tilt), y + length * Math.sin(tilt)];
    const f = after[i], p = b.map((v, j) => lerp(lerp(v, flat[j], a), f[j], k)) as Beam;
    const lift = -46 * Math.sin(Math.PI * k) - 24 * Math.sin(Math.PI * a) * (i % 3);
    const path = open([[p[0], p[1] + lift], [p[2], p[3] + lift]]), w = i < 10 ? 13 : 8.5;
    line(c, path, mix(C.ink, C.energy, .1), w + 3);
    line(c, path, mix(i < 10 ? wood : mix(wood, C.energy, .18), i < 10 ? mix(steel, C.ink, .15) : steel, k), w);
    line(c, path, wash(C.paper, .3), w * .24);
    for (const [px, py] of [[p[0], p[1]], [p[2], p[3]]]) dot(c, px, py + lift, 2.6, C.ink);
  });
  // A cart crosses, waits on the bank while there is no bridge, and crosses again.
  const x = lerp(20, 940, cart), on = clamp((x - 200) / 560), y0 = before.slice(0, 10), i = Math.min(9, Math.floor(on * 10)), q = y0[i], h = lerp(q[1], q[3], on * 10 - i);
  const y = (x < 200 || x > 760 ? DECK : lerp(h, DECK, rebuilt)) - 8;
  c.save();
  c.translate(x, y);
  c.rotate(x < 200 || x > 760 ? 0 : Math.atan2(q[3] - q[1], 56) * (1 - rebuilt));
  const box = new Path2D("M-34 -34H34L29 -11H-29Z");
  fill(c, "M-28 -34Q-20 -50 -6 -46Q6 -56 18 -45Q28 -44 30 -34Z", mix(leaf(), C.energy, .4));
  fill(c, box, mix(C.membrane, C.paper, .25));
  line(c, box, C.ink, 2);
  for (const d of [-18, 18]) {
    dot(c, d, -8, 10, C.ink);
    dot(c, d, -8, 7, mix(C.energy, C.paper, .4));
    const a = x / 10;
    line(c, open([[d + 7 * Math.cos(a), -8 + 7 * Math.sin(a)], [d - 7 * Math.cos(a), -8 - 7 * Math.sin(a)]]), C.ink, 1.6);
    line(c, open([[d - 7 * Math.sin(a), -8 + 7 * Math.cos(a)], [d + 7 * Math.sin(a), -8 - 7 * Math.cos(a)]]), C.ink, 1.6);
  }
  c.restore();
}

// ---------- the eye ----------

/** The iris of the course's first plate, painted large. Its radius is 480, its centre (500, 500). */
const iris = () => cached("giraffe-iris", () => plate(1000, 1000, c => {
  const rand = brushRandom(2203), teal = mix(mix(C.membrane, C.ok, .42), C.ink, .42), pale = mix(mix(C.membrane, C.ok, .55), C.paper, .72), rust = mix(C.proton, C.energy, .12);
  c.translate(500, 500);
  const disc = new Path2D();
  disc.arc(0, 0, 480, 0, 7);
  fill(c, disc, pale);
  c.save();
  c.clip(disc);
  for (let i = 0; i < 16; i++) { const a = i * .393; bloom(c, 330 * Math.cos(a), 330 * Math.sin(a), 130, 100, i % 3 ? teal : C.membrane, .16, 100 + i); }
  /** A fibre wanders outwards, and may fork. */
  const fibre = (a: number, r0: number, r1: number, wander: number, ink: string, w: number) => {
    const p = new Path2D(), f = 1.5 + 2.5 * rand(), q = rand() * 7;
    for (let i = 0; i <= 12; i++) { const k = i / 12, r = lerp(r0, r1, k), b = a + wander * Math.sin(k * f * 2.4 + q) * (.35 + .65 * k); p.lineTo(r * Math.cos(b), r * Math.sin(b)); }
    line(c, p, ink, w);
  };
  for (let i = 0; i < 900; i++) fibre(rand() * 6.284, 150 + 130 * rand(), 340 + 140 * rand(), .034, wash(mix(teal, C.paper, .5 * rand()), .75), 1 + 3.4 * rand());
  for (let i = 0; i < 520; i++) fibre(rand() * 6.284, 180 + 160 * rand(), 330 + 130 * rand(), .026, wash(mix(pale, C.card, .6), .85), .8 + 2 * rand());
  for (let i = 0; i < 260; i++) fibre(rand() * 6.284, 200 + 60 * rand(), 480, .045, mix(teal, C.ink, .35 * rand()), 1.4 + 4 * rand() ** 2);
  for (let i = 0; i < 420; i++) fibre(rand() * 6.284, 395 + 60 * rand(), 484, .02, mix(teal, C.ink, .5), 2 + 4 * rand());
  // The ragged ring round the pupil.
  const edge = (a: number) => 236 + 15 * Math.sin(a * 7 + 1) + 11 * Math.sin(a * 13) + 9 * Math.sin(a * 23 + 2);
  const collar = new Path2D();
  for (let i = 0; i < 240; i++) { const a = i / 240 * 2 * Math.PI, r = edge(a) - 24; collar.lineTo(r * Math.cos(a), r * Math.sin(a)); }
  fill(c, collar, mix(rust, C.energy, .25));
  for (let i = 0; i < 900; i++) { const a = rand() * 6.284; fibre(a, 120, edge(a) - 34 * rand(), .035, [rust, mix(rust, C.selfish, .5), mix(C.energy, C.paper, .5), mix(C.energy, rust, .4), mix(rust, C.paper, .75)][i % 5], .9 + 3 * rand()); }
  for (let i = 0; i < 190; i++) { const a = rand() * 6.284, r = 230 + 200 * rand(); dot(c, r * Math.cos(a), r * Math.sin(a), 1 + 2.4 * rand(), wash(i % 2 ? C.paper : mix(teal, C.ink, .4), .8)); }
  grain(c, disc, .42);
  c.restore();
  line(c, disc, mix(teal, C.ink, .55), 9);
}));

/** Where in its view the eye is blind. */
export const BLANK = [16.5, -20];
/** An eye filling the frame. `sees` paints what it sees, 230 units across around the origin, inside the pupil. */
export function eye(c: Pen, x: number, y: number, k: number, pupil: number, sees: () => void, view: number, hole: number) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  // The white comes in once it can fill the frame.
  faded(c, ease(k, .7, .2), () => c.drawImage(cached("giraffe-white", () => plate(1400, 1000, c => {
    c.fillStyle = mix(C.paper, C.card, .5);
    c.fillRect(0, 0, 1400, 1000);
    for (const s of [0, 1400]) { bloom(c, s, 200, 260, 300, C.membrane, .1, 3 + s); bloom(c, s, 820, 260, 260, C.selfish, .1, 5 + s); }
    const rand = brushRandom(66), p = new Path2D();
    for (let i = 0; i < 34; i++) { let a = rand() * 6.284, r = 900; p.moveTo(700 + r * Math.cos(a), 500 + r * Math.sin(a)); for (; r > 520 + 60 * rand(); r -= 26) { a += (rand() - .5) * .05; p.lineTo(700 + r * Math.cos(a), 500 + r * Math.sin(a)); } }
    line(c, p, wash(C.selfish, .3), 1.6);
    bloom(c, 700, 500, 530, 530, C.ink, .16, 9);
  })), -700, -500, 1400, 1000));
  c.drawImage(iris(), -500, -500, 1000, 1000);
  const hole2 = new Path2D(), night = mix(C.ink, C.membrane, .12);
  hole2.arc(0, 0, pupil, 0, 7);
  fill(c, hole2, night);
  c.save();
  c.clip(hole2);
  faded(c, view, () => {
    c.save();
    c.beginPath();
    c.arc(0, 0, pupil * .93, 0, 7);
    c.clip();
    c.save();
    c.scale(pupil / 115, pupil / 115);
    c.save();
    sees();
    c.restore();
    if (hole > 0) {
      // Nothing at all is seen here, not even dark.
      const spot = Array.from({ length: 40 }, (_, i) => { const a = i / 20 * Math.PI, r = 15 * hole * (1 + .035 * Math.sin(3 * a + 1) + .02 * Math.sin(5 * a)); return [BLANK[0] + r * Math.cos(a), BLANK[1] + r * 1.1 * Math.sin(a)]; });
      const p = open(spot);
      p.closePath();
      fill(c, p, mix(C.dead, C.paper, .7));
      line(c, p, mix(C.dead, C.ink, .3), 1);
    }
    c.restore();
    const rim = c.createRadialGradient(0, 0, pupil * .55, 0, 0, pupil * .95);
    rim.addColorStop(0, wash(C.ink, 0));
    rim.addColorStop(1, wash(C.ink, .82));
    c.fillStyle = rim;
    c.fillRect(-pupil, -pupil, 2 * pupil, 2 * pupil);
    c.restore();
  });
  c.restore();
  line(c, hole2, mix(C.ink, C.membrane, .25), 9);
  c.restore();
}

/** A river bed that rises into dry land, with the water over it. World x and y in units of the picture. */
const climb = (x: number) => (1 - Math.cos(Math.PI * clamp((x - 110) / 560))) / 2;
export const bed = (x: number) => 476 - 186 * climb(x) + 6 * Math.sin(x * .021) + 5 * Math.sin(x * .047);
export function shore(c: Pen, t: number, x0: number, x1: number, level: number) {
  const land = new Path2D(), top = new Path2D(), water = new Path2D();
  for (let x = x0 - 10; x <= x1 + 10; x += 8) top.lineTo(x, bed(x));
  land.addPath(top);
  land.lineTo(x1 + 10, 1200);
  land.lineTo(x0 - 10, 1200);
  land.closePath();
  fill(c, land, mix(mix(C.energy, C.ink, .22), C.paper, .5));
  c.save();
  c.clip(land);
  for (let x = Math.floor(x0 / 90) * 90; x < x1 + 90; x += 90) {
    bloom(c, x, bed(x) + 70, 90, 34, mix(C.ink, C.energy, .4), .16, 300 + Math.abs(x) % 97);
    bloom(c, x, bed(x) + 3, 80, 13, leaf(), bed(x) < level ? .7 : .12, 200 + Math.abs(x) % 97);
  }
  const cuts = new Path2D();
  for (let x = Math.floor(x0 / 13) * 13; x < x1; x += 13) { const y = bed(x) + 16 + (x * 7919 % 61 + 61) % 61; cuts.moveTo(x, y); cuts.lineTo(x + 15, y + 2); }
  line(c, cuts, wash(C.ink, .4), 1);
  c.restore();
  line(c, top, mix(C.ink, C.energy, .2), 1.8);
  const blades = new Path2D();
  for (let x = Math.floor(x0 / 5) * 5; x < x1; x += 5) if (bed(x) < level - 4) { const h = 9 + (x * 31 % 11 + 11) % 11; blades.moveTo(x, bed(x) + 2); blades.quadraticCurveTo(x + 1, bed(x) - h * .5, x + 3 * Math.sin(x + t * 1.4), bed(x) - h); }
  line(c, blades, wash(mix(leaf(), C.ink, .2), .8), 1.3);
  // The water ends where the bed comes up through it.
  let x = x0 - 10;
  for (; x <= x1 + 10 && bed(x) > level; x += 6) water.lineTo(x, level + 4 * Math.sin(x * .02 + t * 1.2) + 2 * Math.sin(x * .051 - t * 1.7));
  const surface = new Path2D(water);
  for (; x >= x0 - 10; x -= 6) water.lineTo(x, bed(x));
  water.closePath();
  fill(c, water, wash(C.membrane, .24));
  line(c, surface, wash(mix(C.membrane, C.ink, .1), .8), 2);
}
