// The little world at the sending end. Its greenhouse, its water supply,
// and finally a whole hillside in the light of the ageing Sun.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, H, W, cached, faded, ground, mix, wash } from "../kit";
import { sun, sunX, sunY } from "./ruler-art";

const pine = mix(C.ok, C.ink, .61), leaf = mix(C.ok, C.energy, .45);
const ochre = mix(C.proton, C.energy, .58), straw = mix(C.energy, C.paper, .6);
const steel = mix(C.machine, C.membrane, .5), iron = mix(steel, C.ink, .63);
const { sin, cos } = Math;

function garden() {
  return plate(344, 274, c => {
    const dome = new Path2D("M12 216C12 -47 332 -47 332 216Q172 261 12 216Z");
    fill(c, dome, mix(C.water, C.reporterA, .36));
    c.save(); c.clip(dome);
    bloom(c, 90, 40, 145, 90, C.paper, .85, 42);
    bloom(c, 295, 160, 121, 110, steel, .47, 319);
    bloom(c, 40, 190, 128, 128, C.reporterA, .43, 83);
    fill(c, "M0 162Q49 124 109 141T234 149Q310 124 350 140V250H0Z", mix(pine, C.water, .51));
    fill(c, "M0 175Q84 136 215 195L350 158V260H0Z", leaf);
    const rand = brushRandom(390);
    for (let i = 0; i < 55; i++) {
      const x = rand() * 337, y = 162 + 27 * rand(), h = (35 + 96 * rand()) * (.56 + .42 * cos(x * .023));
      line(c, `M${x} ${y}v${-h * .84}`, pine, 2.4);
      bloom(c, x, y - h * .77, 7 + 11 * rand(), h * .46, [pine, C.ok, leaf][i % 3], .9, 439 + i);
      bloom(c, x - 3, y - h * 1.07, 8, h * .19, leaf, .7, 699 + i);
    }
    fill(c, "M12 194Q68 146 195 190T336 186V260H0Z", mix(leaf, C.energy, .45));
    for (let i = 0; i < 10; i++) line(c, `M${i * 14} 224L${113 + i * 7} 177`, pine, 2);
    fill(c, "M114 240Q102 218 168 210T205 184Q274 164 350 183V265H114Z", mix(C.membrane, C.reporterA, .71));
    for (let i = 0; i < 23; i++) line(c, `M${201 + rand() * 92} ${187 + 43 * rand()}h${6 + 22 * rand()}`, wash(C.paper, .67), 1.5);
    grain(c, dome, .6);
    c.restore();
    line(c, dome, C.water, 5);
    line(c, dome, iron, 1.7);
    for (const d of [
      "M19 157Q172 194 325 157M47 84Q172 105 297 84",
      "M172 18C85 18 82 164 82 231M172 18C259 18 262 164 262 231M172 18V238",
    ]) {
      line(c, d, iron, 4.6);
      line(c, d, C.water, 2.4);
    }
    fill(c, "M9 214Q172 259 335 214L329 233Q173 285 15 233Z", iron);
    line(c, "M9 214Q172 259 335 214M16 232Q172 278 328 232", C.paper, 3);
  });
}

export function greenhouse(c: Pen, x: number, y: number, size: number) {
  const h = size * 274 / 344;
  c.drawImage(cached("greenhouse", garden), x - size / 2, y - h / 2, size, h);
}

// An old cast-iron lift pump. The handle pivots on the pin in the cap.
function casting(c: Pen, d: string, color: string, seed: number) {
  const path = new Path2D(d), rand = brushRandom(seed);
  fill(c, path, color);
  c.save(); c.clip(path);
  bloom(c, 103, 124, 18, 174, C.paper, .56, seed);
  bloom(c, 147, 126, 21, 145, iron, .85, seed + 21);
  for (let i = 0; i < 21; i++) {
    const x = rand() * 240, y = rand() * 288;
    bloom(c, x, y, 3 + rand() * 16, rand() * 16, i % 2 ? ochre : C.proton, .79, i + seed);
    for (let j = 0; j < 12; j++) dot(c, x + 24 * rand() - 12, y + 24 * rand() - 12, rand() * 2.4, iron);
  }
  grain(c, path, .78);
  c.restore();
  line(c, path, C.ink, 2.5);
}

function pumpBody() {
  return plate(266, 290, c => {
    casting(c, "M77 259Q106 240 99 154H147Q141 236 171 258L183 266V278H64V266Z", steel, 491);
    casting(c, "M92 91V56Q90 35 119 31Q155 29 155 56V98L161 107V143Q159 162 145 167H101Q85 159 85 142V108Z", steel, 230);
    casting(c, "M96 89Q64 114 39 107Q13 104 14 148L37 150Q37 130 51 133Q84 139 103 122Z", steel, 533);
    for (const [x, y, w] of [[12, 144, 29], [86, 58, 73], [90, 166, 66], [88, 244, 70], [61, 265, 125]]) {
      casting(c, `M${x} ${y}h${w}v9h${-w}Z`, mix(steel, C.paper, .25), x * y);
      line(c, `M${x + 3} ${y + 2}h${w * .5}`, C.paper, 1.4);
    }
    for (let i = 0; i < 7; i++) {
      const x = 124 + 3 * i;
      line(c, `M${x} 71v15M${x} 121v31M${x - 4} 183l${i * .81} 49`, wash(iron, .78), .85);
    }
    for (const x of [82, 164]) fill(c, `M${x - 6} 265v-6l4 -3h7l2 4v5Z`, C.ink);
    casting(c, "M130 67V15Q138 1 149 15L156 66Z", steel, 711);
  });
}

const handle = () => plate(266, 290, c => {
  casting(c, "M100 25Q102 12 120 15L147 15C185 16 182 105 239 121Q263 126 247 143C181 138 180 41 145 35L109 34Z", iron, 378);
  line(c, "M158 27C185 47 184 106 229 124", C.machine, 2);
  dot(c, 141, 25, 9, C.ink); dot(c, 141, 25, 6, C.dead);
  line(c, "M138 28l6 -6", iron, 2);
});

export function pump(c: Pen, x: number, y: number, h: number, stroke: number, worn: number) {
  c.save(); c.translate(x, y); c.scale(h / 290, h / 290); c.translate(-133, -145);
  const angle = stroke * .37;
  c.drawImage(cached("lift pump", pumpBody), 0, 0, 266, 290);
  line(c, `M111 43V${25 - 30 * sin(angle)}`, C.ink, 9);
  c.save();
  c.translate(141, 25); c.rotate(angle);
  c.drawImage(cached("handle", handle), -141, -25, 266, 290);
  c.restore();
  faded(c, 1 - worn, () => {
    const water = mix(C.membrane, C.reporterA, .64);
    fill(c, oval(25, 273, 34, 5), wash(water, .23));
    for (const r of [13, 22, 31]) line(c, oval(25, 273, r + 2 * stroke, r * .16), water, .84);
    fill(c, "M16 153H36Q30 205 32 265L39 272Q27 276 12 272L20 265Q21 196 16 153", mix(water, C.water, .46));
    line(c, "M17 154Q21 204 20 264L16 269M33 154Q29 218 31 265", water, 1.45);
    line(c, `M23 154q${stroke * 2} 39 1 57M24 217v28M15 272q12 3 23 -1`, C.water, 1.85);
    for (let i = 0; i < 7; i++) dot(c, 26 + 18 * cos(4 * i), 264 + 7 * sin(i + stroke), 1 + .4 * sin(i), water);
  });
  c.restore();
}

const hills = [
  "M0 253Q107 214 180 234L216 223Q246 224 264 204L277 205L300 191L333 205L361 208Q373 216 403 220Q445 242 508 225L563 216L579 217L608 211L680 223L689 222L754 202L783 199L818 183L860 190L887 201L921 201L960 211V540H0Z",
  "M0 224Q196 202 434 287Q560 314 725 258Q853 221 960 247V540H0Z",
  "M0 335Q165 279 385 304C621 329 703 268 960 276V540H0Z",
  "M0 296C190 271 284 382 561 363C711 358 873 302 960 318V540H0Z",
];

function landscape(dry: boolean) {
  return plate(W, H, c => {
    const rand = brushRandom(722);
    const green = dry ? ochre : leaf, dark = dry ? mix(ochre, C.ink, .65) : pine;
    hills.forEach((d, i) => {
      const hill = new Path2D(d);
      fill(c, hill, i ? mix(green, C.paper, .67 - .19 * i) : mix(C.machine, C.paper, .62));
      c.save(); c.clip(hill);
      for (let j = 0; j < 43; j++) {
        const x = rand() * W;
        bloom(c, x, 227 + rand() * 217, 50 + 172 * rand(), 16 + rand() * 58,
          [dark, green, straw, C.paper][j % 4], .08 + .075 * i, i * 101 + j + 1);
      }
      if (i === 0) {
        fill(c, "M300 191L270 240L286 228L264 254L303 225L299 237L338 204L374 210L335 283L204 283Z", wash(C.membrane, .14));
        fill(c, "M818 183L773 225L793 218L752 249L871 189L850 249L955 215V289H695L754 201Z", wash(C.membrane, .14));
      }
      if (i === 1) {
        for (let j = 0; j < 92; j++) {
          const x = rand() * 1030, y = 276 - 29 * cos((x - 80) * .007), h = 3 + 16 * rand();
          bloom(c, x, y, 5 + rand() * 16, h, dark, .3, 81 + j);
        }
      }
      if (i > 1) {
        for (let j = 0; j < 4900; j++) {
          const x = W * rand(), y = 266 + 278 * rand(), h = 1 + (y - 260) * .16 * rand() ** 2;
          line(c, `M${x} ${y}q0 ${-h * .53} ${h * .41} ${-h}`, wash(j % 3 ? dark : straw, rand() * .63), .4 + h * .042);
        }
      }
      grain(c, hill, .28 + .1 * i);
      c.restore();
      line(c, hill, wash(dark, .29), .91);
      if (i === 1) greenhouse(c, 446, 269, 147);
    });
  });
}

function cloudscape() {
  return plate(W, H, c => {
    c.drawImage(ground("water"), 0, 0, W, H);
    bloom(c, 790, 38, 606, 206, C.reporterA, .25, 73);
    bloom(c, 360, 202, 646, 99, straw, .56, 36);
    const rand = brushRandom(111);
    for (let j = 0; j < 51; j++) {
      const x = rand() * 1100, y = 82 + 78 * sin(x * .009) + rand() * 33;
      bloom(c, x, y, 27 + rand() * 94, 5 + 22 * rand(), C.paper, .72, j + 25);
    }
  });
}

// The long cut down the centre of each leaf moves with its wash.
function blades(kind: number, dry: boolean) {
  const dark = dry ? mix(C.ink, ochre, .49) : pine;
  const light = dry ? straw : mix(leaf, C.paper, .31), mid = dry ? ochre : C.ok;
  return plate(110, 262, c => {
    c.translate(26, 262);
    const rand = brushRandom(2313 + 73 * kind);
    const blade = new Path2D(kind % 2
      ? "M-11 0C-14 -85 22 -166 61 -209C17 -140 5 -88 2 0Z"
      : "M-12 0Q-6 -146 68 -152Q19 -137 0 0Z");
    fill(c, blade, [dark, mid, light, mid, dark][kind]);
    c.save(); c.clip(blade);
    bloom(c, -3, -50, 44, 88, dark, .58, 14);
    bloom(c, 37, -137, 40, 76, light, .61, 27);
    for (let i = 0; i < 4; i++) {
      c.translate(2.2, 0);
      line(c, blade, wash(i % 2 ? dark : light, .55), .68);
    }
    c.restore();
    grain(c, blade, .68);
    line(c, blade, wash(dark, .69), .73);
    if (kind < 4) return;
    line(c, "M3 0Q-15 -145 8 -206Q16 -232 46 -249", dark, 3.6);
    line(c, "M4 0Q-14 -145 9 -206", light, 1.35);
    for (let i = 0; i < 16; i++) {
      const u = i / 15, side = i % 2 ? 1 : -1;
      const x = 8 + u * (16 + 22 * u), y = -206 + u * (-52 + 9 * u);
      c.save(); c.translate(x, y); c.rotate(.22 + .74 * u + side * (.23 + rand() * .34));
      const head = oval(0, -5, 2.7 - .94 * u, 6.5);
      line(c, `M0 0Q-1 -9 0 ${-15 - 8 * rand()}`, dark, .64);
      fill(c, head, mix(light, mid, rand() * .56));
      line(c, head, wash(dark, .8), .72);
      line(c, "M-1 -3L0 -9", wash(C.paper, .74), .67);
      c.restore();
    }
  });
}

function grasses(c: Pen, t: number, dry: number) {
  const rand = brushRandom(87);
  for (let i = 0; i < 135; i++) {
    const x = rand() * 1020 - 36, h = 98 + rand() ** 2 * 182, side = rand() > .35 ? 1 : -1;
    const wind = .053 * sin(t * 1.36 + x * .012) + .18 * dry;
    const kind = i % 7 ? i % 4 : 4;
    c.save();
    c.translate(x, 551);
    c.transform(side * (.71 + rand() * .49), 0, -wind * h / 262, h / 262, 0, 0);
    const paint = (gold: boolean) => c.drawImage(cached(`grass-${kind}-${gold}`, () => blades(kind, gold)), -26, -262, 110, 262);
    if (dry < 1) paint(false);
    faded(c, dry, () => paint(true));
    c.restore();
  }
}

export function meadow(c: Pen, t: number, heat: number, dry: number, swell: number, spent: number, spread: number) {
  faded(c, 1 - swell, () => {
    c.drawImage(cached("haze", cloudscape), 0, 0, W, H);
    faded(c, heat, () => bloom(c, sunX, sunY, 508, 269, straw, .7, 446));
  });
  sun(c, heat, swell, spent, spread);
  faded(c, 1 - swell, () => {
    c.drawImage(cached("green field", () => landscape(false)), 0, 0, W, H);
    faded(c, dry, () => c.drawImage(cached("yellow field", () => landscape(true)), 0, 0, W, H));
    faded(c, 1 - dry, () => grasses(c, t, dry));
    faded(c, dry, () => c.drawImage(cached("parched", () => plate(W, H, q => {
      const earth = new Path2D("M0 316Q451 252 960 328V540H0Z");
      fill(q, earth, mix(ochre, C.paper, .47));
      q.clip(earth);
      const rand = brushRandom(775);
      // A network of branching fissures widens in the foreground.
      for (let i = 0; i < 120; i++) {
        const x = rand() * 960, y = 280 + rand() * 290;
        bloom(q, x, y, 106, 33, i % 3 ? C.machine : C.paper, .18, 540 + i);
      }
      const nodes = Array.from({ length: 7 }, (_, row) =>
        Array.from({ length: 12 }, (_, j) => [j * 110 - 56 + 79 * rand(), 279 + 10 * row * row + 24 * rand()]));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 11; j++) {
        const [x, y] = nodes[i][j];
        for (const [u, v] of [nodes[i + 1][j], nodes[i][j + 1]]) {
          if (rand() < .25) continue;
          const reach = `M${x} ${y}L${(x + u) / 2 + 12 * rand()} ${(y + v) / 2 - 11 * rand()}L${u} ${v}`;
          line(q, reach, wash(C.paper, .59), i * 1.63 + 3);
          line(q, reach, wash(C.ink, .76), i * 1.18 + .6);
        }
      }
      grain(q, earth, .88);
    })), 0, 0, W, H));
  });
}
