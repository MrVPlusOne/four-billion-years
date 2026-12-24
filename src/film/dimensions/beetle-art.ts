// Calosoma scrutator. Contours, joints, ridges and colour fields after
// Alejandro Santillana's dorsal photograph for Insects Unlocked, UT Austin
// (CC0, Commons: Calosoma scrutator by Alejandro Santillana "Insects Unlocked" Project).
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, lerp, mix, wash } from "../kit";

type Point = [number, number];
const upper = "M239-5Q237-32 243-51C251-70 295-79 349-87C403-95 430-81 445-55Q458-33 465-12Q467-6 460 0L240 2Z";
const lower = "M239 0Q237 26 244 48C253 70 319 80 357 81C412 83 436 69 449 42Q461 16 465-10Q460-3 239 0Z";
const collar = "M180-28C190-44 202-54 217-46Q229-41 232-32L235-15Q240 4 232 27L234 35Q210 56 194 43Q180 37 179 22Q183-3 180-28Z";
const head = "M182-29Q173-23 163-27Q153-32 149-21L141-20L138-16L123-17Q114-9 119 11L128 16L142 15L148 20Q153 33 166 23L182 26Z";
const dark = () => mix(C.ink, C.selfish, .27);

function lacquer(c: Pen, shape: string, base: string, paint: () => void) {
  const path = new Path2D(shape);
  fill(c, path, base);
  c.save();
  c.clip(path);
  paint();
  grain(c, path, .88);
  c.restore();
  line(c, path, C.ink, 1.15);
}

// A thread of articulated segments, tapering to a pair of claws at each foot.
function segments(c: Pen, points: Point[], feeler = false) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1], [u, v] = points[i];
    const l = Math.hypot(u - x, v - y), r = feeler ? 2.1 - i * .075 : 2.3 - .14 * i;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v - y, u - x));
    const d = `M-1 0Q0 ${-r} 3 ${-r}L${l - 3} ${-.65 * r}Q${l + 3} 0 ${l - 2} ${r}L2 ${r}Z`;
    fill(c, d, dark());
    line(c, d, C.ink, .6);
    line(c, `M3 ${-r * .55}L${l - 3} ${-r * .42}`, wash(C.paper, .52), .7);
    if (!feeler) {
      for (const sign of [-1, 1]) line(c, `M${l - 4} 0q3 ${sign * 2} 6 ${sign * 3}`, C.ink, .55);
      if (i === points.length - 1) line(c, `M${l - 1} 0q4 -1 5 -5M${l - 1} 0q5 1 5 5`, C.ink, .95);
    }
    c.restore();
  }
}

function legs(c: Pen) {
  const limbs: [string, string, Point[]][] = [
    ["M205-38Q189-75 181-77Q178-78 173-77C164-76 140-80 128-88Q123-85 123-79Q132-74 174-75Q178-69 189-31Z",
      "M194-48L181-72M170-77Q145-79 130-84", [[126, -83], [114, -96], [104, -104], [97, -112], [88, -121], [78, -130]]],
    ["M240-31Q239-51 232-58L219-105L220-117Q214-119 209-116Q218-78 224-57Q219-52 229-36Z",
      "M234-39L230-54M227-60L215-112", [[216, -114], [227, -131], [236, -145], [246, -153], [259, -159], [276, -169]]],
    ["M317-78Q321-114 335-114L339-113Q366-118 428-106L446-106L440-99Q374-111 342-109L337-103L334-80Z",
      "M321-84Q326-109 335-111M344-111Q368-114 437-103", [[441, -102], [459, -105], [475, -109], [491, -116], [502, -128]]],
    ["M200 34L170 68Q164 75 158 74L126 70L114 76L111 62Q122 61 157 70L162 65Q168 52 183 35Z",
      "M191 42L164 69M156 72L117 66", [[116, 68], [105, 79], [97, 86], [91, 96], [85, 106], [74, 120]]],
    ["M239 26Q242 56 234 62L217 132L219 141Q211 139 206 141L228 60Q225 37 239 26Z",
      "M235 37L231 56M230 64L211 137", [[213, 139], [226, 155], [235, 170], [244, 182], [250, 193], [255, 204]]],
    ["M318 70Q330 112 341 108Q384 114 438 104L451 105L445 96Q389 107 350 104Q344 102 339 75Z",
      "M327 80L339 104M349 106Q390 110 445 100", [[444, 101], [471, 114], [487, 125], [499, 140], [507, 163]]],
  ];
  for (const [contour, ridge, foot] of limbs) {
    lacquer(c, contour, dark(), () => line(c, ridge, wash(C.machine, .66), 3.1));
    line(c, ridge, wash(C.paper, .66), .6);
    segments(c, foot);
    const [x, y] = foot[0];
    // The long spur on each hind tibia points back towards the body.
    if (x > 400) fill(c, `M${x - 4} ${y}q6 ${-Math.sign(y) * 12} 14 ${-Math.sign(y) * 18}l-11 ${Math.sign(y) * 18}Z`, dark());
    else line(c, `M${x - 4} ${y}l-6 ${Math.sign(y) * 5}M${x + 3} ${y}l3 ${Math.sign(y) * 4}`, dark(), .84);
  }
}

function carapace(c: Pen) {
  const rim = mix(C.energy, C.proton, .32), rng = brushRandom(124);
  fill(c, "M120-10L195-30L245-44L356-73L372 74L236 41L176 21L122 16Z", C.ink);
  for (const s of [-1, 1]) {
    const wing = s < 0 ? upper : lower;
    lacquer(c, wing, mix(C.ok, C.ink, .36), () => {
      bloom(c, 356, 27 * s, 98, 52, C.ok, .92, 4);
      bloom(c, 383, -18, 62, 51, C.energy, .87, 18);
      bloom(c, 286, -23, 64, 40, C.water, .36, 7);
      bloom(c, 327, 24, 72, 43, C.energy, .47, 6);
      bloom(c, 414, 62 * s, 69, 40, C.ink, .78, 32);
      bloom(c, 250, 37, 42, 36, C.ink, .58, 10);
      bloom(c, 327, 57 * s, 62, 18, C.membrane, .32, 11);
      for (let j = 0; j < 17; j++) {
        const y = (j + .8) * 5 * s;
        const d = `M231 ${y * .64}C272 ${y * .94} 405 ${y * 1.32 - 7} 465 ${y * .16 - 10}`;
        line(c, d, wash(C.ink, .69), 1.35);
        c.save();
        c.translate(0, -1.35);
        line(c, d, wash(j % 3 ? C.paper : C.energy, .41), .74);
        c.setLineDash([.55, 2.2 + rng()]);
        c.translate(0, 2.2);
        line(c, d, wash(C.ink, .8), 1);
        c.restore();
      }
      line(c, wing, C.ink, 8);
      line(c, wing, rim, 4.8);
      line(c, wing, C.selfish, 2.7);
    });
  }
  line(c, "M239 0C290 2 409-3 464-8", C.ink, 4);
  line(c, "M241-1Q358 0 458-8", wash(C.water, .45), .7);
  for (const d of [collar, head]) lacquer(c, d, C.ink, () => {
    bloom(c, 201, -20, 25, 19, C.machine, .94, 17);
    bloom(c, 205, 21, 19, 23, C.machine, .71, 21);
    bloom(c, 160, -5, 17, 29, C.dead, .46, 33);
    bloom(c, 144, 8, 22, 10, C.selfish, .4, 2);
    line(c, d, C.ok, 14);
    line(c, d, rim, 5);
    for (let i = 0; i < 1800; i++) dot(c, 120 + 117 * rng(), 100 * rng() - 50, .19 + .39 * rng(), wash(i % 2 ? C.ink : C.paper, .4));
  });
  line(c, "M191-36Q209-49 224-36M159-18L172-21M216 39Q201 45 194 36", C.water, 1.1);
  fill(c, "M137-11Q125-16 116-8Q111-3 119 10Q112 8 114-4Q116-17 127-18ZM127 15Q118 13 116 2Q114 14 118 16Z", dark());
  segments(c, [[140, -17], [128, -18], [116, -18], [105, -15], [97, -8]], true);
  segments(c, [[138, 16], [120, 13], [111, 19], [97, 17]], true);
  line(c, "M131-13L129 11M122-6L120 6M127-6L125 6M147-13L164-10M145 10L160 7", C.ink, 1.2);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(1, s);
    fill(c, "M148 18Q159 40 171 22Q167 15 148 18", C.ink);
    for (let i = 0; i < 38; i++) dot(c, 155 + rng() * 10, 18 + rng() * 7, .5, wash(C.dead, .65));
    c.restore();
  }
}

export function groundBeetle(c: Pen, t: number) {
  c.drawImage(cached("searcher", () => plate(1050, 880, q => {
    q.scale(2, 2);
    q.translate(0, 220);
    legs(q);
    carapace(q);
  })), 0, -220, 525, 440);
  for (const s of [-1, 1]) {
    c.save();
    c.translate(141, 18 * s);
    c.rotate(.13 * Math.sin(t * 1.74 + s * 2) + .048 * Math.sin(t * 5 + s));
    c.scale(1, s);
    segments(c, [[0, 0], [-9, 6], [-13, 12], [-18, 21], [-27, 33], [-36, 44], [-47, 57], [-58, 70], [-70, 81], [-82, 89], [-92, 93], [-101, 91]], true);
    c.restore();
  }
}

// Darkling profiles after Francisco Welter-Schultes, Tenebrio-molitor-01-fws.jpg
// (CC0). Anchor each enlargement to the same point at the base of the hind leg.
export function darkling(c: Pen, t: number, size: number, x: number, y: number, big: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.translate(-290, -124);
  c.drawImage(cached(big ? "large" : "small", () => plate(940, 520, q => {
    q.scale(2, 2);
    profile(q, big);
  })), 0, 0, 470, 260);
  for (const [ax, ay, a] of [[87, 145, .32], [106, 175, -1]]) {
    c.save();
    c.translate(ax, ay);
    c.rotate(a + .09 * Math.sin(t * 2 + ay));
    const r = a > 0 ? 1 : .74;
    c.scale(r, r);
    line(c, "M0 0Q-43 0-74 5", dark(), 3);
    for (let i = 1; i <= 11; i++) {
      dot(c, -6.7 * i, .041 * i * i, 2.5 + .14 * i, dark());
      dot(c, -6.7 * i + .6, .041 * i * i - 1, 1, mix(C.proton, C.dead, .58));
    }
    c.restore();
  }
  c.restore();
}

function profile(c: Pen, big: boolean) {
  const shell = big ? C.ink : mix(C.ink, C.selfish, .31), leg = mix(C.selfish, C.ink, .64);
  const russet = mix(C.proton, C.selfish, .48);
  const light = big ? C.membrane : russet, rng = brushRandom(191);
  line(c, "M151 116L120 94Q98 79 63 111L60 106L33 101M195 74L234 44Q231 36 225 42M200 65Q223 34 274 43", leg, 5);
  line(c, "M245 53L233 44L219 48M121 96Q101 80 66 106", russet, 1.5);
  for (const [d, edge] of [
    ["M288 108Q301 126 356 124L364 126L416 121L421 128L365 129Q329 148 282 126Q276 122 278 113Z", "M295 126Q335 137 359 128L418 125"],
    ["M221 129Q232 146 254 160L296 200L289 206L249 169Q225 162 221 142Z", "M229 147L252 163L289 199"],
    ["M176 148Q210 142 206 166Q193 196 183 223L175 222L200 171Q181 178 178 166Z", "M189 168Q206 152 201 174L179 219"],
  ]) {
    lacquer(c, d, leg, () => line(c, edge, wash(russet, .58), 6));
    line(c, edge, wash(C.dead, .6), 1);
  }
  for (const foot of [
    [[419, 125], [430, 127], [438, 127], [445, 127], [458, 127]],
    [[292, 203], [299, 212], [307, 221], [314, 231]],
    [[179, 221], [178, 230], [178, 238], [179, 248]],
    [[62, 108], [53, 105], [45, 104], [34, 101]],
  ] as Point[][]) segments(c, foot);
  line(c, "M84 160L76 158M91 173L94 178L101 174M110 177L118 186L117 192", leg, 4);
  const wing = "M173 79Q172 66 192 62C260 41 330 17 380 30Q419 40 403 75C393 94 308 119 250 132Q229 139 205 132Q195 89 173 79Z";
  for (const d of ["M113 124Q72 136 91 174Q109 187 144 160L149 149Z",
    "M112 123Q114 108 165 75Q189 77 208 129Q186 157 142 165Q130 129 112 123Z", wing]) {
    lacquer(c, d, shell, () => {
      bloom(c, 290, 93, 100, 36, light, .62, 7);
      bloom(c, 332, 47, 75, 18, C.ink, .81, 9);
      bloom(c, 190, 118, 64, 24, C.machine, .83, 8);
      bloom(c, 267, 98, 57, 13, C.dead, .35, 5);
      bloom(c, 116, 152, 22, 20, light, .41, 16);
      bloom(c, 167, 138, 17, 10, C.water, .34, 9);
      line(c, d, C.ink, 9);
      line(c, d, wash(C.dead, .53), 4);
      if (d === wing) for (let j = 0; j < 11; j++) {
        const stria = `M${170 + 4 * j} ${74 + j * 5}C254 ${56 + j * 7} 333 ${11 + j * 6} 411 ${39 + 4 * j}`;
        line(c, stria, wash(C.ink, .67), 2);
        c.save();
        c.translate(0, -1.5);
        line(c, stria, wash(C.paper, .26), .9);
        c.setLineDash([.8, 3.2]);
        c.translate(0, 2.4);
        line(c, stria, C.ink, 1);
        c.restore();
      }
      for (let i = 0; i < 750; i++) {
        const x = 90 + 315 * rng(), y = 160 - .35 * (x - 90) + 40 * rng() - 20;
        dot(c, x, y, rng() * .89, wash(C.paper, .42));
      }
    });
  }
  line(c, "M127 112Q150 85 173 86M188 73Q246 46 329 37", wash(C.dead, .63), 1.5);
  dot(c, 124, 160, 7, C.ink);
  for (let i = 0; i < 36; i++) dot(c, 119 + rng() * 9, 156 + rng() * 8, .51, wash(C.dead, .77));
}

export function leafLitter(c: Pen, t: number) {
  c.drawImage(cached("leaves", () => plate(1040, 610, q => {
    const ochre = mix(C.energy, C.dead, .36), leaf = mix(C.ok, C.energy, .33);
    bloom(q, 637, 32, 510, 164, ochre, .25, 7);
    bloom(q, 105, 532, 372, 199, leaf, .22, 19);
    const vein = "M-24 0Q173 37 352-37";
    for (const [x, y, a, k] of [[-105, 27, .3, 1.1], [810, -145, 1.21, 1], [1074, 460, 2.6, .94], [286, 689, -2.6, .94], [-147, 471, -.54, 1]]) {
      q.save();
      q.translate(x, y); q.rotate(a); q.scale(k, k);
      const leafShape = new Path2D("M-34-2Q74-101 193-80L189-74Q258-73 352-37Q283-30 249 9L248 4Q144 84-34-2Z");
      fill(q, leafShape, wash(leaf, .15));
      q.clip(leafShape);
      bloom(q, 139, -42, 146, 45, leaf, .43, 13);
      bloom(q, 275, -11, 146, 58, ochre, .43, 14);
      grain(q, leafShape, .61);
      line(q, vein, wash(C.paper, .87), 4);
      for (let i = 0; i < 10; i++) {
        const x = lerp(14, 272, i / 10);
        line(q, `M${x} ${16 - x * .079}q64-43 49-81M${x} ${16 - x * .079}q70 27 72 68`, wash(C.paper, .55), 1.6);
      }
      q.restore();
    }
  })), -40 + 10 * Math.sin(.54 * t), -35, 1040, 610);
}
