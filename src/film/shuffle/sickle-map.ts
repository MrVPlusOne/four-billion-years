// A small atlas on the evening sky. Its centre is 17° E, 1° N;
// one degree is six units on the plate.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, lerp, mix, ring, say, wash } from "../kit";
import { card, child, red } from "./sickle-art";

// Mainland and Madagascar, simplified from Natural Earth 1:110m (public domain).
const coast = new Path2D(
  "M432 178L445 174 441 191 435 205 424 221 411 234 397 244 390 252 383 258 379 266 370 281 375 287 373 297 " +
  "380 308 383 334 379 343 362 352 346 369 351 379 350 387 352 388 348 393 333 400 335 406 331 419 323 425 " +
  "312 439 297 448 289 449 273 449 258 455 247 449 247 436 240 425 229 409 224 389 224 379 215 364 208 350 " +
  "211 335 220 318 220 310 215 301 217 292 211 284 211 281 205 270 191 253 194 244 197 228 189 217 178 221 " +
  "173 220 164 208 149 209 135 214 126 218 110 215 90 220 73 209 59 197 56 189 47 180 40 175 37 167 38 164 " +
  "32 158 39 149 41 137 36 120 38 113 45 100 55 86 62 78 73 73 81 66 79 59 86 47 97 41 102 31 107 31 " +
  "110 34 125 35 147 26 167 25 176 23 189 24 195 22 204 23 202 30 204 32 199 40 207 47 229 52 232 58 " +
  "246 61 253 64 258 60 257 55 263 50 275 50 282 54 297 56 311 61 324 57 336 60 344 59 348 69 342 80 " +
  "332 67 338 80 352 102 351 107 359 114 363 134 374 150 388 162 398 174 394 176 403 183 418 181Z" +
  "M433 318L439 335 437 345 435 354 421 396 410 400 402 396 398 378 405 363 402 350 405 343 416 341 424 334Z");

const blue = mix(C.membrane, C.ink, .47);
const malaria = new Path2D("M25 153Q92 171 134 157T237 174Q268 162 326 184L347 226Q331 243 369 257L385 249" +
  "L383 373L347 376Q306 320 267 337L204 341L176 246L62 242ZM403 327L463 313L416 415L382 397Z");

function atlas() {
  return cached("coast", () => plate(480, 480, p => {
    const random = brushRandom(210);
    for (const [w, alpha] of [[42, .07], [26, .11], [15, .18]]) line(p, coast, wash(C.membrane, alpha), w);
    line(p, coast, wash(C.card, .85), 8);
    fill(p, coast, mix(C.paper, C.energy, .21));
    p.save();
    p.clip(coast);
    for (const [x, y, w, h, ink] of [
      [171, 79, 145, 76, C.energy], [175, 124, 188, 47, C.proton], [102, 207, 147, 34, C.ok],
      [260, 256, 70, 74, C.ok], [339, 253, 49, 144, C.machine], [284, 379, 75, 64, C.proton],
    ] as const) bloom(p, x, y, w, h, ink, .26, x + y);
    for (let i = 0; i < 67; i++) {
      const x = 456 * random(), y = 474 * random();
      bloom(p, x, y, 26 + random() * 65, 14 + random() * 37, i % 2 ? C.paper : C.machine, .11, 107 + i);
    }
    // The Nile, Niger, Congo and eastern lakes.
    line(p, "M321 56Q334 88 326 107T331 138L332 159Q318 185 329 206L331 232M331 155Q345 171 356 172" +
      "M74 182Q91 178 107 148Q125 139 138 155L154 186L173 209M211 282L228 268Q242 265 249 243" +
      "C255 231 273 241 287 241Q303 242 295 266T306 306", wash(C.membrane, .61), 1.6);
    fill(p, "M324 239Q332 234 343 240L341 253L330 256L324 247Z M312 265Q325 279 325 301L318 294Z M343 306L351 331L345 327Z", C.membrane);
    line(p, coast, wash(C.ink, .13), 14);
    grain(p, coast, .35);
    p.restore();
    line(p, coast, mix(C.machine, C.ink, .61), 2.4);
  }));
}

// Broad, deliberately soft regions, not prevalence contours. Piel et al.
// (2010) describe a belt from southern Ghana to northern Zambia, with
// smaller concentrations in the west and near Lake Victoria.
function common() {
  return cached("common", () => plate(480, 480, p => {
    p.clip(coast);
    for (const [x, y, w, h] of [[52,179,27,19], [125,201,30,25], [172,197,36,24], [193,216,28,30],
      [231,229,34,35], [246,260,38,36], [233,287,28,25], [270,284,30,25], [342,249,13,16], [361,297,19,16]]) {
      bloom(p, x, y, w, h, C.selfish, .78, x);
      bloom(p, x, y, w * .76, h * .68, red, .59, x + 9);
    }
    grain(p, coast, .13);
  }));
}

function band() {
  return cached("band", () => plate(480, 480, p => {
    p.clip(coast);
    fill(p, malaria, wash(C.membrane, .15));
    line(p, malaria, blue, 2.2);
    p.clip(malaria);
    const cuts = new Path2D();
    for (let x = -390; x < 490; x += 17) {
      cuts.moveTo(x, 480);
      cuts.lineTo(x + 480, 0);
    }
    line(p, cuts, wash(C.card, .64), 3.6);
    line(p, cuts, blue, 2.1);
  }));
}

function locations(c: Pen, t: number, m: Moments) {
  const a = (zh: string, en: string) => m("shield", zh, en);
  const places = a("而这些地方", "And those tend"), disease = a("疟疾一直很凶", "malaria has long");
  const alone = a("只带一份", "Children with just"), study = a("在肯尼亚", "in Kenya");
  const here = ease(t, m("shield") + .65, .65);
  const centre = during(t, m("shield") + .57, alone + .44, .66);
  const gene = ease(t, places, .88), illness = ease(t, disease, .68);
  const country = ease(t, study, .63);
  faded(c, gene * (1 - .84 * country), () => c.drawImage(common(), 0, 0, 480, 480));
  faded(c, illness * (1 - .84 * country), () => c.drawImage(band(), 0, 0, 480, 480));

  const label = { size: 27, weight: 670 };
  faded(c, centre, () => {
    const d = "M229 291L178 332H64";
    line(c, d, C.paper, 6); line(c, d, C.ink, 2);
    dot(c, 229, 291, 9, C.paper); dot(c, 229, 291, 6, C.ink);
    ring(c, 229, 291, 17, 17, here, C.ink);
    say(c, tr("安哥拉北部", "Northern Angola"), 107, 358, label);
  });
  faded(c, country, () => {
    line(c, "M363 245L411 272H490", C.paper, 6);
    line(c, "M363 245L411 272H490", C.ink, 2);
    dot(c, 363, 245, 9, C.card); dot(c, 363, 245, 6, C.ink);
    ring(c, 363, 245, 17, 17, country, red);
    say(c, tr("肯尼亚", "Kenya"), 453, 297, { size: 32, weight: 660 });
  });

  faded(c, gene * (1 - country), () => {
    c.drawImage(cached("key", () => plate(648, 88, p => {
      for (let i = 0; i < 15; i++) bloom(p, 130 + 28 * i, 44, 66, 22, C.paper, .84, 1 + i);
    })), -79, 438, 648, 88);
    dot(c, 57, 483, 14, C.selfish);
    say(c, tr("镰状基因", "Sickle gene"), 81, 483, { ...label, align: "left", color: red });
  });
  faded(c, illness * (1 - country), () => {
    const d = new Path2D("M280 471H304V495H280Z");
    line(c, d, blue, 2);
    line(c, "M281 483l11-11M281 493l22-21M292 494l11-11", blue, 2.4);
    say(c, tr("疟疾流行", "Malaria"), 317, 483, { ...label, align: "left", color: blue });
  });
}

export function count(c: Pen, t: number, m: Moments, less: number) {
  const ask = m("sicklecount", "每一百份里", "Out of every hundred copies");
  const africa = m("sicklecount", "在非洲", "In some parts of Africa");
  const reveal = m("shield");
  const alone = m("shield", "只带一份的孩子", "Children with just one copy");
  const focus = ease(t, alone, 1.03);
  // Cancel the stage's 212-unit slide. A fast sweep across a regular
  // array strobes. Let the map make room while the cards turn in place.
  const room = ease(t, ask, .7) * (1 - ease(t, reveal - .1, .6));
  const small = ease(t, Math.max(africa + .51, ask - 1.31), 1.58);
  const spread = ease(t, reveal - .1, 1.04);
  const size = 1.02 - .63 * small + .51 * spread;
  c.save();
  c.translate(471 - 93 * small + 286 * spread + 212 * room, 250 - 17 * spread);
  c.scale(size, size);
  c.translate(-240, -240);
  c.drawImage(atlas(), 0, 0, 480, 480);
  if (spread) locations(c, t, m);
  c.restore();

  const x = 176 + 72 * spread + 212 * room, w = 19 + 9 * spread;
  const appear = ease(t, ask, .56);
  const cx = 248, studyIn = ease(t, m("shield", "在肯尼亚", "In one study"), 1.15);
  const grid = 1 - ease(t, alone, .58);
  faded(c, appear, () => {
    const number = ease(t, reveal + .47, .48);
    say(c, number ? "≈ 18 / 100" : tr("100 份", "100 copies"), x, 86 - 24 * spread,
      { size: 33 + 14 * spread, weight: 700, color: number ? red : C.ink, alpha: grid * (number || 1 - ease(t, reveal, .47)) });
    for (let i = 0; i < 100; i++) {
      const u = i % 10, v = Math.floor(i / 10);
      const deal = ease(t, ask + .042 * v + .015 * u, .53);
      const turn = ease(t, reveal + .06 * v + .012 * u + .32, .56);
      const px = x + (u - 4.5) * (22 + 12 * spread);
      const py = 280 + (v - 4.5) * (30 + 7 * spread) + 12 * (1 - deal);
      // Lift two neighbours out of the last red row. The child carries
      // exactly the same two copies we have just counted.
      const chosen = i === 17 || i === 18;
      const pull = chosen ? focus : 0;
      const width = lerp(w, 97 - studyIn * 25, pull);
      const target = cx + (i === 17 ? -.54 : .54) * width;
      faded(c, deal * (chosen ? 1 : grid), () => card(c, lerp(px, target, pull), lerp(py, 131 - studyIn * 43, pull),
        width, turn < .5 ? "back" : i < 18 ? "T" : "A", Math.abs(Math.cos(Math.PI * turn))));
    }
  });
  if (!focus) return;

  const risk = m("shield", "重症疟疾的机会", "risk of severe malaria");
  faded(c, focus, () => {
    child(c, 2, cx, 170 - 21 * studyIn);
    say(c, tr("一份", "One copy"), cx, 238 - 77 * studyIn,
      { size: 31, weight: 630, alpha: 1 - studyIn });
    say(c, tr("重症疟疾风险", "Risk of severe malaria"), cx, 184,
      { size: 26, weight: 620, alpha: ease(t, risk, .52) });
    say(c, tr("低约 90%", "≈90% lower"), cx, 245,
      { size: 53, weight: 740, color: mix(C.ok, C.ink, .33), alpha: ease(t, less, .48) });
  });
}
