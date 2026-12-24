// Close enough to see the lumen of a branch. The gap between the two
// right-hand arms is where we'll follow pairs of hydrogen atoms.
import { blobPath } from "../../sims/cell-kit";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { chromosome } from "../../sims/merger-art";
import { hostSurface } from "../../sims/symbiosis-art";
import { bacterium } from "../cells";
import { lobes, oval } from "../cells-art";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";
import { aminoAcid } from "../molecules";

const { sin, cos, PI } = Math;

// Long, irregular and occasionally bifurcating, as in the micrographs
// of Prometheoarchaeum. Each line is continuous with the cell envelope.
const arms = [
  ["M-69-32C-128-42-119-109-185-112S-258-90-302-130Q-322-148-357-132",
   "M-170-111C-217-122-180-163-237-177S-285-203-306-194M-264-108Q-291-78-318-83"],
  ["M-42-66C-91-105-41-139-102-161S-133-211-172-215",
   "M-80-150C-91-182-69-194-100-223"],
  ["M-5-76C13-139 54-119 57-167S110-224 126-199",
   "M53-150C80-185 114-148 139-171M64-191Q44-200 30-193"],
  ["M57-57C139-83 90-133 193-115S291-123 345-92",
   "M143-118C186-139 148-171 194-192Q211-200 221-223M219-111C256-111 250-69 290-82Q305-87 314-79"],
  ["M73 38C125 36 133 93 182 102S240 73 276 107S345 146 372 121",
   "M170 99C209 132 170 176 230 189Q249 194 262 177M263 98Q287 69 313 83"],
  ["M43 69C49 121 118 113 116 161S150 219 181 203", "M116 153C132 128 153 153 157 121"],
  ["M-10 76C-38 120 22 154-12 184Q-31 198-21 222", "M-3 164C6 137 54 177 52 196"],
  ["M-65 44C-122 49-100 132-167 141C-241 150-214 210-275 198",
   "M-137 130C-184 175-113 185-164 217M-212 162Q-240 174-266 145"],
  ["M-76 23C-149 13-165 74-226 55S-300 30-351 66", "M-212 57C-285 54-271 113-331 112"],
].map(([stem, branches], i) => {
  const rand = brushRandom(263 + i);
  const flecks = Array.from({ length: 44 }, (_, j) => j % 2 ? 4 + rand() * 12 : .2 + rand() ** 3 * 2.3);
  return { stem: new Path2D(stem), forks: new Path2D(branches), flecks };
});

const body = () => cached("archaeon", () => plate(210, 210, c => {
  c.translate(105, 105);
  blobPath(c, 0, 0, 90, .033);
  hostSurface(c, 0, 0, 90);
  c.clip();
  bloom(c, 61, 42, 86, 79, C.membrane, .67, 61);
  bloom(c, -40, 17, 67, 96, C.reporterA, .72, 68);
  bloom(c, -22, 85, 112, 31, C.ink, .22, 52);
  bloom(c, -14, -27, 71, 49, C.paper, .92, 25);
  const rng = brushRandom(82);
  for (let i = 0; i < 220; i++) {
    const a = i * 2.4, d = 33 + rng() * 58, r = .3 + (i % 13 ? 1 : 3.1) * rng();
    dot(c, d * cos(a), d * sin(a), r, wash(i % 4 ? C.ink : C.card, .21 + .4 * rng()));
  }
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    c.arc(0, 0, 82 - 2.8 * i, -.53 + .078 * i, 2.18 - .07 * i + .15 * sin(i));
    c.strokeStyle = wash(C.ink, .32 - i * .014); c.lineWidth = .75; c.stroke();
  }
  grain(c, oval(0, 0, 98), .47);
}));

export function archaeon(c: Pen, t: number, awake: number, extended = true) {
  const rim = mix(C.dead, C.membrane, awake), edge = mix(rim, C.ink, .6);
  const pale = mix(rim, C.water, .61);
  // Draw the forks through the outline of their parent tube.
  for (let i = 0; i < arms.length && extended; i++) {
    const { stem, forks, flecks } = arms[i];
    c.save();
    c.rotate(.023 * sin(.73 * t + i * 2.3));
    const w = i % 3 === 0 ? 15 : 12.8;
    for (const [colour, cut] of [[edge, 0], [rim, 2.8], [pale, 6.8]] as const) {
      line(c, stem, colour, w - cut);
      line(c, forks, colour, w * .8 - cut);
    }
    c.translate(0, -1.6);
    line(c, stem, wash(C.card, .73), 1.75);
    line(c, forks, wash(C.card, .67), 1.2);
    c.translate(0, 3);
    c.setLineDash(flecks);
    line(c, stem, wash(edge, .48), 1.6);
    line(c, forks, wash(edge, .46), 1.1);
    c.translate(-.3, -1.5);
    c.setLineDash([31, 36, 13, 12, 65, 27, 18, 16]);
    line(c, stem, wash(rim, .35), w * .49);
    c.restore();
  }
  const beat = .017 * awake * sin(t * 3);
  c.save();
  c.scale(1 + beat, 1 - beat);
  c.drawImage(body(), -105, -105, 210, 210);
  blobPath(c, 0, 0, 90, .033);
  c.strokeStyle = edge; c.lineWidth = 9; c.stroke();
  c.strokeStyle = rim; c.lineWidth = 6; c.stroke();
  c.strokeStyle = C.water; c.lineWidth = 2; c.stroke();
  c.save();
  c.rotate(.11 * sin(t * .61) - .23);
  chromosome(c, -4, -6, 46);
  c.restore();
  c.fillStyle = wash(mix(C.dead, C.ink, .32), (1 - awake) * .72);
  c.fill();
  c.restore();
}

export function neighbor(c: Pen, t: number, x: number, awake: number) {
  const angle = -.31 + .046 * sin(t * .87);
  bacterium(c, x, 0, 157, { t, width: 96, angle, awake });
  faded(c, (1 - awake) * .51, () => {
    c.translate(x, 0); c.rotate(angle);
    c.fillStyle = mix(C.dead, C.ink, .32);
    c.fill(lobes(78.5, 48, 0, 0, 0));
  });
}

export function pair(c: Pen, x: number, y: number, r: number, angle: number) {
  const dx = .85 * r * cos(angle), dy = .85 * r * sin(angle);
  for (const s of [-1, 1]) {
    dot(c, x + s * dx, y + s * dy, r, C.ink);
    dot(c, x + s * dx, y + s * dy, r * .73, C.card);
  }
}

// A replenished supply. Broadly scattered grains stay visible even when
// the inward stream grinds to a halt.
const random = brushRandom(71);
const loose = [
  [-266, -35], [-215, -61], [-157, -43], [-146, -154], [-37, -147],
  [-312, 177], [-196, 104], [-116, 148], [-63, 108], [-80, 196], [37, 140],
  [94, -129], [159, 177], [304, 179], [387, 75], [453, -60],
  [407, 183], [486, 132], [584, 147],
  [677, 109], [742, -143], [549, 231], [680, 196], [754, 67],
];

export function food(c: Pen, t: number, meals: number, awake: number, speed: number) {
  for (const [i, [u, v]] of loose.entries()) {
    const x = u + 5 * sin(i + t * .59), y = v + 6 * cos(i * .83 + t * .71);
    aminoAcid(c, x, y, 11 + 2 * sin(i * 7), { kind: "F", alpha: .91 });
  }
  for (let i = 0; i < 6; i++) {
    const k = (meals + i / 6) % 1;
    const x = lerp(-357, -57, k), y = 10 * sin(i * 7 + k * 4 + .5 * t) - 5;
    const dissolve = ease(k, .76 + .12 * awake, .11);
    const trail = 3 + 20 * speed;
    faded(c, speed * ease(k, .18, .16) * (1 - dissolve), () => {
      line(c, `M${x - trail - 14} ${y + 2}h${trail}`, wash(C.energy, .77), 2.2);
      line(c, `M${x - trail * .61 - 15} ${y - 4}h${trail * .61}`, wash(C.ink, .52), 1.2);
    });
    aminoAcid(c, x, y, 16 * (1 - .62 * dissolve), { kind: "F", alpha: ease(k, 0, .11) * (1 - dissolve) });
  }
}

// A stream marks net transfer. The pale pairs suspended in the water
// below it show local concentration, including when both cells stop.
export function transfer(c: Pen, t: number, progress: number, distance: number, reach = 1) {
  const lead = 243 * progress;
  for (let i = 0; i < 13; i++) {
    const d = (lead + i * 46) % 598;
    const x = 74 + d, left = distance - 51 - x;
    if (left <= 0) continue;
    const y = 13 * sin(t + i * 1.3 + d / 42) + 8 * cos(d / 30);
    const a = clamp(Math.min(d, left, reach * distance - left) / 21);
    faded(c, a, () => pair(c, x, y, 10.1, sin(t * 1.4 + i * 5)));
  }
}

/** With no sink, the outflow fans into the cloud around the producer. */
export function release(c: Pen, t: number, progress: number) {
  for (let i = 0; i < 5; i++) {
    const k = (progress + i / 5) % 1, a = .34 * ((i * 3 % 5) - 2);
    const x = 80 + k * (137 + 10 * sin(i)), y = sin(a) * (13 + 94 * k) + 7 * cos(i + t);
    faded(c, ease(k, 0, .14) * (1 - ease(k, .61, .39)), () => pair(c, x, y, 9, t + i));
  }
}

const mist = () => cached("mist", () => plate(260, 200, p => {
  const dark = mix(C.ink, C.membrane, .44);
  bloom(p, 129, 101, 89, 69, dark, .39, 47);
  bloom(p, 145, 98, 70, 62, C.machine, .46, 63);
  bloom(p, 101, 105, 57, 46, C.water, .14, 15);
  p.globalCompositeOperation = "source-atop";
  grain(p, oval(130, 100, 138, 106), .86);
}));

const sites = Array.from({ length: 18 * 9 }, (_, i) => ({
  x: (i % 18 + random()) * 69 - 432, y: (Math.floor(i / 18) + random()) * 74 - 338,
  angle: random() * PI, size: random(), threshold: random(),
}));
// Do not let a suspended atom pair look like part of the food molecule.
const suspended = sites.filter(p => !(p.x < 0 && Math.abs(p.y) < 44)
  && loose.every(([x, y]) => Math.hypot(x - p.x, y - p.y) > 37));

export function cloud(c: Pen, t: number, concentration: (x: number, y: number) => number) {
  const tile = mist();
  for (const drops of [sites, suspended]) {
    for (const [i, p] of drops.entries()) {
      const x = p.x + 8 * sin(i * 5 + t * .69), y = p.y + 6 * cos(i + t * .45);
      const k = concentration(p.x, p.y);
      if (drops === sites) {
        faded(c, k * k * .61, () => c.drawImage(tile, x - 130, y - 100, 260, 200));
      } else {
        const a = clamp(5 * (k - p.threshold)) * (.33 + .39 * p.size);
        faded(c, a, () => pair(c, x, y, 4 + 4 * p.size, p.angle + .53 * sin(t + i)));
      }
    }
  }
}
