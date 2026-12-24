// Two views of the same kind of pea, on the vine and in the kitchen.
import { ellipse } from "../../content/lecture/plate";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { DRY, SEGMENTS, inherit } from "../../sims/pea-coat-model";
import { C, H, W, cached, faded, ground, lerp, mix, wash } from "../kit";

const leaf = mix(C.ok, C.energy, .32), pine = mix(C.ok, C.ink, .51);
const straw = mix(C.energy, C.paper, .51), umber = mix(C.energy, C.ink, .66);
const olive = mix(leaf, C.energy, .33), blue = mix(C.membrane, C.ink, .28);
const tau = Math.PI * 2;

function paint(c: Pen, path: Path2D, ink: string, edge: string, x: number, y: number, w: number, h: number) {
  fill(c, path, mix(ink, C.paper, .15));
  c.save();
  c.clip(path);
  bloom(c, x + w * .33, y + h * .61, w, h * .94, edge, .29, 5);
  bloom(c, x - w * .52, y - h * .43, w * .89, h * .72, C.paper, .47, 78);
  grain(c, path, .73);
  c.restore();
  line(c, path, edge, 1.6);
}

// Work in the coordinates of the course's drying model. Start each
// crease at one of the valleys left when a plump seed has lost its water.
function seed(c: Pen, kind: "round" | "wrinkled" | "fresh", index = 0) {
  const fresh = kind === "fresh", working = kind === "round";
  const rim = inherit(working, working).inside.rim(fresh ? 0 : DRY, false);
  const step = tau / SEGMENTS;
  const point = (i: number) => {
    const a = i * step, r = rim[(i + SEGMENTS) % SEGMENTS] * 49 / rim[0];
    return [Math.cos(a) * r, Math.sin(a) * r * .97];
  };
  const hull = new Path2D(), dark = fresh ? pine : umber;
  for (let i = -1; i < SEGMENTS; i++) {
    const [x, y] = point(i), [u, v] = point(i + 1);
    if (i < 0) hull.moveTo((x + u) / 2, (y + v) / 2);
    else hull.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
  }
  hull.closePath();
  const tint = mix(C.ok, C.energy, .35 + .16 * Math.sin(index * 13.7));
  paint(c, hull, fresh ? tint : olive, dark, 0, 0, 52, 50);
  c.save();
  c.clip(hull);
  bloom(c, -7, -28, 44, 32, fresh ? olive : straw, .55, 22);
  bloom(c, 32, 14, 27, 53, fresh ? C.ok : leaf, .44, 66);
  if (fresh) bloom(c, 2, 12, 59, 50, tint, .37, 9 + index);
  bloom(c, -18, -25, 17, 14, C.paper, .3, 17 + index);
  line(c, hull, wash(dark, .25), 5);
  const rnd = brushRandom(186 + index);
  for (let i = 0; i < 160; i++) {
    const x = 110 * rnd() - 55, y = 110 * rnd() - 55;
    dot(c, x, y, .18 + rnd() * .37, wash(i % 2 ? dark : C.paper, .44));
  }
  for (let j = 0; j < 12; j++) {
    const cut = new Path2D();
    cut.arc(0, 0, 51 - j * 1.52, -.36 + j * .12, 2.32 - j * .074);
    line(c, cut, wash(dark, .6 - j * .033), .41);
  }
  if (kind === "wrinkled") for (let i = 0; i < SEGMENTS; i++) {
    if (rim[i] > Math.min(rim[(i + 1) % SEGMENTS], rim[(i + SEGMENTS - 1) % SEGMENTS])) continue;
    const [x, y] = point(i);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(y, x) - Math.PI / 2);
    c.scale(i % 2 ? 1 : -1, .52 + rnd() * .62);
    const fold = new Path2D("M7 6Q-8 -6 -3 -15C3 -25 10 -18 3 -38Q6 -24 -3 -22Q-18 -17 -3 6Z");
    bloom(c, -3, -7, 12, 18, dark, .43, 21 + i);
    fill(c, fold, wash(dark, .48));
    line(c, "M2 1Q-8 -13 0 -18T3 -35", wash(dark, .95), .88);
    line(c, "M5 0Q-4 -11 4 -17T9 -33", wash(straw, .72), 1.23);
    for (let j = 0; j < 6; j++)
      line(c, `M${-j - 3} 1q-12 -20 ${6 - j * .63} ${-23 - j * .72}`, wash(dark, .55), .39);
    c.restore();
  }
  // A narrow seed scar with its pale raised edge.
  if (fresh) {
    c.rotate(2.4 * index);
    c.translate(index % 3 === 0 ? -18 : 5 * Math.cos(index), 0);
  }
  const scar = "M-31 13C-44 11 -47 -6 -39 -13Q-34 -15 -34 -7Q-35 3 -29 9Z";
  fill(c, scar, mix(straw, C.paper, .39));
  line(c, scar, dark, .85);
  line(c, "M-39 -10Q-42 3 -32 10", dark, 1.14);
  c.restore();
  line(c, hull, dark, .76);
}

export function pod(c: Pen) {
  c.drawImage(cached("dry pod", () => plate(W, H, q => {
    q.translate(480, 267);
    q.rotate(-.14);
    const shell = new Path2D("M-549 -146C-320 -217 -66 -210 97 -203S442 -208 555 -212L552 146C235 198 -177 247 -561 144Z");
    paint(q, shell, straw, umber, 0, 10, 563, 230);
    q.save();
    q.clip(shell);
    const inside = new Path2D("M-550 -112Q-265 -202 -4 -182T540 -189L542 123C267 162 -171 215 -545 114Z");
    paint(q, inside, mix(straw, C.paper, .45), umber, 0, 30, 531, 171);
    const rnd = brushRandom(716);
    for (let i = 0; i < 210; i++) {
      const x = i * 5 - 525;
      line(q, `M${x} 206q${13 + 16 * rnd()} -42 ${14 + 33 * rnd()} ${-73 - rnd() * 75}`, wash(umber, .43), .85);
      line(q, `M${x} -208q38 21 ${53 + 34 * rnd()} ${57 + rnd() * 60}`, wash(umber, .36), .76);
    }
    line(q, "M-545 127C-175 228 254 181 549 139M-540 -134Q-268 -208 10 -193T544 -201", wash(umber, .74), 3.2);
    for (let i = -1; i <= 1; i++) {
      const x = i * 326, y = -13 * i * i;
      bloom(q, x + 16, y + 32, 167, 139, umber, .43, 71 + i);
      q.save();
      q.translate(x, y);
      q.rotate(.36 + .54 * i);
      q.scale(i ? 3.12 : 2.78, i ? 3.16 : 2.82);
      seed(q, i ? "round" : "wrinkled");
      q.restore();
    }
    q.restore();
  })), 0, 0, W, H);
}

function bowl(c: Pen) {
  const rim = ellipse(0, -27, 232, 98);
  paint(c, rim, mix(C.membrane, C.paper, .62), blue, 0, -27, 232, 98);
  line(c, ellipse(0, -27, 223, 91), C.paper, 8);
  const rnd = brushRandom(104);
  for (let j = 0; j < 6; j++) {
    const n = [5, 7, 8, 9, 8, 6][j];
    for (let i = 0; i < n; i++) {
      const x = 45 * (i - (n - 1) / 2) + rnd() * 13 - 6;
      const y = -132 + j * 34 + rnd() * 16 + x * x * .00058;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * .82 - .41);
      c.scale(.54 + .05 * rnd(), .51 + .05 * rnd());
      seed(c, "fresh", 10 * j + i);
      c.restore();
    }
  }
  const foot = new Path2D("M-105 124V152C-103 183 105 183 105 152V124Z");
  paint(c, foot, mix(C.membrane, C.paper, .66), blue, 0, 155, 100, 20);
  const shell = new Path2D("M-232 -27C-227 68 -164 141 -91 154Q-5 171 91 154C172 135 227 64 232 -27C230 100 -227 104 -232 -27Z");
  paint(c, shell, C.water, blue, 20, 96, 224, 100);
  c.save();
  c.clip(shell);
  for (let i = 0; i < 25; i++) {
    const x = 136 + i * 4.4;
    line(c, `M${x} 3q4 86 ${-61 - i * 1.3} 152`, wash(blue, .48), .78);
  }
  for (const [y, w] of [[6, 2], [14, 5], [21, 1.6], [79, 2], [86, 4]])
    line(c, `M-232 ${y - 27}c5 131 459 128 464 0`, blue, w);
  const sprig = new Path2D();
  const bend = (x: number) => 118 - x * x * .0008 - 8 * Math.sin(x / 26);
  for (let x = -155; x <= 155; x++) sprig.lineTo(x, bend(x));
  line(c, sprig, blue, 1.7);
  for (let i = -5; i < 6; i++) {
    const x = i * 26;
    c.save(); c.translate(x, bend(x)); c.rotate(Math.atan(bend(x + 1) - bend(x)));
    fill(c, "M0 0Q-6 -18 -17 -15Q-15 -4 0 0M4 0Q11 15 21 9Q16 -1 4 0", wash(blue, .88));
    c.restore();
  }
  c.restore();
  c.lineCap = "butt";
  line(c, "M-232 -27C-227 104 230 100 232 -27", C.paper, 8);
  c.lineCap = "round";
  line(c, "M-232 -27C-227 104 230 100 232 -27", blue, 2.6);
}

function foreground(c: Pen) {
  c.drawImage(cached("sweet peas", () => plate(684, 427, q => {
    q.translate(333, 196);
    bloom(q, 32, 162, 224, 42, umber, .18, 78);
    bowl(q);
    for (const [x, y, a] of [[185, 132, .36], [235, 166, -.55], [283, 142, 1.14], [-204, 118, -.3]]) {
      bloom(q, x + 8, y + 16, 33, 11, umber, .25, 49);
      q.save(); q.translate(x, y); q.rotate(a); q.scale(.55, .52);
      seed(q, "fresh", x + 210);
      q.restore();
    }
  })), -333, -196, 684, 427);
}

export function harvest(c: Pen, t: number, garden: number) {
  c.drawImage(ground(), 0, 0, W, H);
  faded(c, garden, () => {
    c.drawImage(cached("beds", () => plate(W, H, beds)), 0, 0, W, H);
    c.translate(883, 490);
    c.rotate(.022 * Math.sin(t * 1.83));
    c.drawImage(cached("pea vine", () => plate(310, 504, vine)), -190, -475, 310, 504);
  });
  c.drawImage(cached("sill", () => plate(W, 213, q => {
    const top = new Path2D("M0 0L960 67V214H0Z");
    paint(q, top, mix(straw, C.paper, .5), umber, 229, 71, 730, 141);
    q.clip(top);
    for (let i = 0; i < 31; i++)
      line(q, `M-41 ${i * 7}q260 13 568 32t464 21`, wash(umber, .19), .83);
  })), 0, 327 + 29 * garden, W, 213);
  c.translate(lerp(465, 266, garden), lerp(265, 309, garden));
  const s = lerp(1.23, .98, garden);
  c.scale(s, s);
  foreground(c);
}

// The garden recedes towards the cloister wall. Paler values and shorter
// stakes keep even the back rows separate from one another.
function beds(c: Pen) {
  const rnd = brushRandom(1958);
  bloom(c, 523, 68, 495, 176, C.membrane, .14, 107);
  bloom(c, 619, 334, 698, 274, C.energy, .28, 424);
  for (let i = 0; i < 41; i++) {
    const x = i * 24, y = 127 - 33 * Math.sin(i * .4);
    bloom(c, x, y, rnd() * 41 + 36, 58 + rnd() * 46, i % 3 ? leaf : pine, .32, 8 + i);
  }
  const wall = new Path2D("M-5 75L434 118L568 106V227L430 232L-6 194Z");
  paint(c, wall, mix(straw, C.paper, .52), umber, 210, 132, 341, 110);
  const roof = new Path2D("M-5 15L406 72L548 61L582 111L436 124L-5 78Z");
  paint(c, roof, mix(C.selfish, straw, .48), umber, 218, 66, 325, 53);
  line(c, "M406 72L436 124M-8 85L436 131L576 118", umber, 1.8);
  c.save();
  c.clip(roof);
  for (let i = 0; i < 80; i++) {
    const x = i * 7;
    line(c, `M${x} ${x < 400 ? 16 + x * .14 : 72 - (x - 400) * .08}l30 51`, wash(umber, .42), .7);
  }
  c.restore();
  for (let i = 0; i < 9; i++) {
    c.save();
    c.translate(5 + i * 49, 107 + i * 4.7);
    c.scale(1.1 - i * .038, 1.1 - i * .038);
    const arch = "M0 90V12C0 -10 32 -10 32 12V90Z";
    fill(c, arch, mix(umber, C.paper, .48));
    line(c, arch, umber, 1.4);
    line(c, "M3 90V14Q3 0 16 0", C.paper, 2.8);
    c.restore();
  }
  paint(c, new Path2D("M-4 202Q494 225 973 171V541H-4Z"), mix(straw, C.paper, .44), umber, 612, 335, 813, 266);
  for (let i = 0; i < 52; i++) {
    const x = i * 19;
    bloom(c, x, 203 - (x - 468) ** 2 / 8800, 42, 18 + rnd() * 31, i % 3 ? leaf : pine, .38, 8 + i);
  }
  for (let row = 0; row < 8; row++) {
    const far = 397 + 64 * row, near = row * 210 - 256;
    const stalk = (d: number) => [lerp(far, near, d), lerp(215, 579, d), 40 + 125 * d];
    const [x, y, h] = stalk(0);
    line(c, `M${x} ${y - h}L${near} 414`, umber, 1.6);
    line(c, `M${x} ${y - h * .62}L${near} 478`, wash(umber, .68), 1.4);
    for (let j = 0; j <= 19; j++) {
      const d = (j / 19) ** 1.5, [a, b, size] = stalk(d);
      const w = 14 + d * 35;
      fill(c, ellipse(a, b, w, 3 + d * 6), wash(umber, .29));
      if (j % 3 === 0) {
        line(c, `M${a} ${b}v-${size * 1.22}`, umber, 3 + 4 * d);
        line(c, `M${a - 1} ${b}v-${size * 1.22}`, straw, .8 + d * 1.5);
      }
      for (let k = 0; k < 19; k++) {
        const px = a + w * (rnd() - .5) * 1.67, py = b - size * rnd(), r = w * (.25 + .34 * rnd());
        c.save();
        c.translate(px, py);
        c.rotate(2.3 * rnd() - 1.15);
        c.scale(r, r);
        const body = "M-1 0Q-.35 -1.18 1.16 -.13Q.25 1.08 -1 0Z";
        fill(c, body, mix([leaf, pine, olive, C.ok][k % 4], C.paper, .47 - d * .38));
        line(c, body, wash(pine, .49), .65 / r);
        line(c, "M-.91 0Q-.25 .1 .92 -.11", wash(pine, .46), .56 / r);
        c.restore();
        if (rnd() < .055) {
          dot(c, px, py, r * .33, C.paper);
          dot(c, px + .3 * r, py + .25 * r, r * .22, C.water);
        }
      }
    }
  }
  const all = new Path2D();
  all.rect(0, 0, W, H);
  grain(c, all, .29);
}

function vine(c: Pen) {
  const stalk = "M224 510Q207 407 175 365C124 301 177 260 156 190S81 54 115 37Q143 29 125 49Q115 58 114 45";
  line(c, stalk, pine, 6);
  line(c, stalk, leaf, 3.4);
  for (const [x, y, s, a] of [[171, 359, -1.18, .22], [165, 345, 1.14, -.38],
    [153, 288, -.75, .74], [159, 223, .97, -.32], [147, 169, -1.12, .12], [117, 92, .65, -.38]]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, Math.abs(s));
    const blade = new Path2D("M0 0C8 -44 46 -77 111 -55C94 -51 87 6 0 0Z");
    paint(c, blade, s > 0 ? leaf : mix(leaf, C.ok, .48), pine, 54, -30, 55, 38);
    line(c, "M0 0Q46 -39 104 -54M25 -18Q35 -38 51 -49M33 -23Q59 -17 73 -26M60 -37L77 -53", pine, 1.1);
    line(c, "M1 2Q41 -34 90 -48", straw, 1.3);
    c.restore();
  }
  line(c, "M146 164C54 129 42 181 67 181S77 151 65 164M157 205Q96 151 72 203", pine, 3);
  line(c, "M113 87Q93 69 54 79", pine, 4);
  for (const d of ["M75 83C2 88 -13 22 38 31Q62 4 85 25Q104 51 75 83Z",
    "M78 81Q21 40 15 86Q33 108 78 81Z", "M77 82Q45 78 38 104Q61 116 77 82Z"]) {
    paint(c, new Path2D(d), C.card, mix(C.machine, C.paper, .23), 47, 52, 32, 37);
  }
  for (let i = 0; i < 9; i++) line(c, `M70 77Q${28 + 5 * i} 51 ${27 + 6 * i} 37`, wash(C.machine, .57), .8);
  const hull = new Path2D("M69 196C90 182 102 202 93 229Q93 242 82 253Q77 266 68 272Q60 286 51 293Q34 314 15 314C42 298 43 239 69 196Z");
  paint(c, hull, leaf, pine, 54, 250, 35, 56);
  c.save();
  c.clip(hull);
  for (let j = 0; j < 5; j++) {
    const x = 79 - j * 10, y = 211 + j * 21;
    bloom(c, x + 4, y + 4, 13, 12, pine, .45, 19 + j);
    bloom(c, x, y, 13, 11, olive, .84, 27 + j);
    line(c, `M${x - 7} ${y - 3}q6 -8 12 -3`, wash(straw, .61), 1.3);
  }
  c.restore();
  line(c, "M75 201C52 230 50 297 16 314", straw, 1.7);
  const calyx = "M78 188Q69 194 57 192L67 202L65 215L78 203L90 211L88 200L105 195Z";
  fill(c, calyx, leaf);
  line(c, calyx, pine, 1.6);
}
