// Hold the fracture on the right while the last oxygen goes on the left.
// The next warning occupies that same space in the dark.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, lerp, mix, wash } from "../kit";
import { oxygen } from "../membrane";
import { titleCard } from "../replicators/origin";
import { buckle } from "./danger-ant";
import { evening } from "./danger-evening";

const { cos, sin } = Math;
const deep = mix(C.ink, C.membrane, .21), blue = mix(C.membrane, C.water, .47);

export function paint(c: Pen, t: number, m: Moments) {
  const snap = m("danger", "腿会断", "Your legs break");
  const inside = m("danger", "里面的细胞", "The cells deep inside");
  const gasp = m("danger", "会憋死", "suffocate");
  const hot = m("danger", "身子会", "You cook");
  const yet = m("danger", "可是", "And yet");
  const calm = ease(t, Math.max(yet, hot + 1.98), .65);
  if (calm < 1) {
    const dark = ease(t, Math.max(snap + 1.98, inside + .42), .56);
    if (dark < 1) buckle(c, t, m("danger"), snap);
    if (t < inside) return;

    const see = ease(t, inside, .4), heat = ease(t, hot, .36);
    faded(c, dark, () => c.drawImage(ground("night"), 0, 0, W, H));
    faded(c, see, () => {
      c.drawImage(cached("tissue", tissue), 0, 0, W, H);
      cell(c, t - inside, gasp - inside, heat);
    });
    faded(c, heat, () => furnace(c, t - hot));
  }
  const animal = m("danger", "大象活得", "elephants are");
  const you = m("danger", "你也活得", "and so are you");
  const how = m("danger", "这是怎么", "How?");
  const title = m("title");
  faded(c, calm, () => evening(c, t, animal, you, how, title));
  titleCard(c, t, title, m("beetle"), tr("四十亿年 · 第 10 集", "Four Billion Years · Episode 10"),
    tr("从小鼠到大象", "Mice and Elephants"));
}

function tissue() {
  return plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    bloom(c, 273, 237, 301, 254, C.membrane, .47, 85);
    for (const [x, y, d] of [[-44, 97, 271], [134, -52, 242], [31, 433, 198], [208, 594, 229],
      [426, 553, 220], [399, -46, 225], [562, 47, 162], [552, 421, 156]]) {
      animalCell(c, x, y, d, { angle: x, cut: .34, t: d });
    }
    fill(c, "M0 0H960V540H0Z", wash(deep, .68));
    const r = brushRandom(871);
    for (let i = 0; i < 380; i++) dot(c, r() * 641, r() * 540, 2.8 * r(), wash(blue, r() * .4));
    c.globalCompositeOperation = "destination-out";
    const edge = c.createLinearGradient(462, 0, 660, 0);
    edge.addColorStop(0, wash(C.ink, 0));
    edge.addColorStop(1, C.ink);
    c.fillStyle = edge;
    c.fillRect(0, 0, W, H);
  });
}

function cell(c: Pen, age: number, gasp: number, heat: number) {
  // Arrest the movement inside the cell as its supply runs out.
  const loss = ease(age, gasp, .55);
  const clock = Math.min(age, gasp + .55);
  const size = 422 + 13 * sin(6 * age) * (1 - loss) - 16 * loss;
  animalCell(c, 286, 265, size, { t: clock });
  faded(c, loss, () => {
    c.filter = "grayscale(1) brightness(.87)";
    c.drawImage(cached("spent cell", () => plate(450, 430, q =>
      animalCell(q, 225, 215, 406, { t: gasp + .55 }))), 61, 50, 450, 430);
  });
  faded(c, .11 * heat, () => c.drawImage(ground("night"), 0, 0, W, H));
  for (let i = 0; i < 4; i++) {
    const a = [-2.56, .46, 2.46, -.81][i] + sin(age * 3 + i) * .07;
    const step = ease(age, .07 + i * gasp * .16, .52 * gasp + .23);
    const r = lerp(236, 135, step) + 6 * cos(5 * age + 7 * i);
    faded(c, (1 - loss) * (1 - ease(step, .78, .22)), () => {
      const x = 286 + cos(a) * r, y = 265 + sin(a) * r;
      oxygen(c, x, y, 16, { angle: a + sin(3 * age + i) });
    });
  }
}

// Scott Schmidt, 2009 Marine Corps Marathon (public domain), rear three-
// quarter view. Wikimedia Commons, 091025-M-1318S-0378_(4044870950).jpg.
const runner = new Path2D(`M343 58L335 44Q334 20 356 23Q367 24 373 43L377 47L376 56
  Q386 61 380 81Q384 87 385 100L393 114L401 115Q408 118 406 128L404 134
  Q398 136 390 128L388 123Q380 122 371 112L370 128L361 135L359 155L349 174L344 196
  Q353 204 367 238Q375 250 378 255L373 273Q372 290 376 316Q377 334 384 348Q392 347 396 351L411 354Q418 349 419 354
  Q424 352 421 363L406 371L384 374L371 385L367 380L363 351L359 322
  Q344 292 351 264Q351 256 341 246L324 223Q289 253 286 257Q280 260 265 258L227 260
  Q173 263 143 273L147 277L141 281Q140 286 128 290L116 298Q109 302 105 313Q102 332 88 325Q70 311 85 278
  L91 261L89 253L100 229Q106 224 115 230L130 234L146 245Q159 246 193 234
  Q226 217 251 224Q270 230 275 221L296 177Q293 151 307 138Q290 133 269 112
  Q258 100 291 89L309 85L323 75L331 64Z M286 109L309 133L313 105Z`);

function body(hot: boolean) {
  return plate(370, 383, c => {
    c.translate(-64, -9);
    c.clip(runner, "evenodd");
    fill(c, runner, hot ? C.selfish : deep);
    const rim = hot ? C.proton : C.membrane;
    const core = hot ? mix(C.energy, C.paper, .37) : blue;
    const shade = hot ? mix(C.selfish, C.ink, .34) : deep;
    for (const [x, y, w, h] of [[357, 55, 22, 31], [335, 140, 51, 85], [304, 207, 49, 35],
      [235, 246, 65, 23], [355, 246, 24, 47], [361, 298, 14, 40], [372, 89, 20, 30]]) {
      bloom(c, x, y, w, h, rim, .71, x);
      bloom(c, x, y, .68 * w, .67 * h, core, .62, y);
    }
    // The backlit edge follows the shoulder, bent elbow and nearer calf.
    fill(c, "M368 27L373 43L365 42Q369 50 364 53L343 60L328 35L355 19Z", shade);
    fill(c, "M363 38Q357 40 364 52L366 49Z", core);
    line(c, "M366 41L377 47L375 51M343 59Q362 48 375 58", shade, 2.6);
    fill(c, "M336 65Q333 82 356 89L370 95L383 114L394 122Q376 112 373 107Q364 96 352 94Q323 89 336 65", wash(shade, .89));
    fill(c, "M393 115Q397 122 387 121L395 133L404 137L411 120Z", wash(shade, .84));
    fill(c, "M394 115L402 116L406 126Q401 122 392 122Z", wash(core, .87));
    line(c, "M391 127L402 132M396 121L404 125", wash(core, .51), 1.3);
    fill(c, "M342 196Q329 207 323 223Q355 258 350 266Q344 285 359 328L365 344L361 312Q355 275 367 269Q359 249 348 226Z", wash(shade, .7));
    fill(c, "M296 180Q309 164 334 157Q306 176 293 218L264 243Q233 227 220 236Q201 245 139 254L143 245L238 218L268 226Z", wash(shade, .6));
    fill(c, "M330 63Q320 84 322 102Q336 95 342 76L326 120L345 110L309 139Q358 96 363 131L351 156L344 198L338 178Q343 146 292 182L308 131L310 84Z", wash(shade, .63));
    line(c, "M312 95L310 126M296 178Q313 163 332 157Q338 157 338 174L343 197", wash(shade, .91), 3.4);
    // Shoes and the turned heel, seen from below.
    fill(c, "M89 252L101 228L130 236L100 266L86 287L82 314L76 296ZM131 240Q117 267 137 279L146 273L139 261L146 246Z", wash(shade, .78));
    fill(c, "M366 361L382 352L398 357L420 357Q405 367 387 369L365 367Z", shade);
    line(c, "M103 232Q91 244 97 256L129 237M83 311Q80 288 94 275M365 373L385 369L398 375", shade, 3.7);
    line(c, "M369 359L383 350M385 351Q380 365 398 367L414 363M112 291L102 310Q93 328 88 303M141 270L132 270M131 278L118 271M124 285L112 278M371 379Q395 373 420 361", wash(core, .87), 2.1);
    for (let i = 0; i < 4; i++) line(c, `M${388 + 4 * i} ${352 + i}l-4 9`, wash(core, .78), 1.8);
    if (hot) {
      bloom(c, 339, 112, 32, 44, C.energy, .85, 21);
      bloom(c, 340, 111, 17, 25, core, .86, 18);
    }
    line(c, "M377 60Q384 68 378 79Q385 103 392 115M307 238Q329 214 336 199M345 198Q351 204 357 223L374 257M372 274Q376 316 380 343M190 262Q248 256 283 255", core, 3.1);
    grain(c, runner, .45);
    line(c, runner, wash(rim, .75), 2.3);
  });
}

function furnace(c: Pen, age: number) {
  const fire = ease(age, 0, .48);
  c.save();
  c.translate(474, 29);
  c.scale(1.18, 1.18);
  const air = ease(age, .23, .72);
  faded(c, air, () => {
    c.translate(265, 138);
    const reach = .66 + air * .34;
    c.scale(reach, reach);
    c.drawImage(cached("radiance", () => plate(426, 448, p => {
      bloom(p, 213, 189, 131, 157, C.selfish, .68, 94);
      bloom(p, 203, 212, 117, 112, C.proton, .24, 35);
    })), -213, -193, 426, 448);
  });
  if (fire < 1) c.drawImage(cached("cool", () => body(false)), 0, 0, 370, 383);
  faded(c, fire, () => c.drawImage(cached("heat", () => body(true)), 0, 0, 370, 383));
  for (const [x, y, phase] of [[161, 182, .42], [127, 192, .14], [350, 254, .24], [377, 235, .68]]) {
    const u = (age * .62 + phase) % 1;
    const w = 7 * sin(7 * u);
    const ink = wash(C.proton, air * .94 * sin(Math.PI * u));
    line(c, `M${x} ${y - 66 * u}c${27 + w} -30 ${-27 + w} -55 0 -88`, ink, 3);
  }
  c.restore();
}
