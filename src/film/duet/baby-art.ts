// Through two windows after dark. The bassinet and the vial stay in the
// same places while we step back far enough to see both nights at once.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { flask, testTube } from "../cells";
import { oval } from "../cells-art";
import { C, cached, faded, ground, mix, wash } from "../kit";
import { figure } from "./gate-art";
import { apricot, ash, claret, cloth, night, ochre, silk } from "./wans-art";

const blue = mix(C.membrane, C.machine, .46), steel = mix(blue, C.water, .46);
const white = mix(C.paper, silk, .35), teal = mix(C.reporterA, C.paper, .42);
const soot = mix(C.ink, claret, .19), rust = mix(C.proton, claret, .34);
const pane = new Path2D("M0 0H480V540H0Z");

// The skyline through the end windows of the two rooms and again at dawn.
function skyline(c: Pen, day: boolean) {
  const r = brushRandom(407);
  const sky = c.createLinearGradient(0, 0, 0, 356);
  sky.addColorStop(0, day ? steel : night);
  sky.addColorStop(.56, day ? mix(apricot, silk, .12) : blue);
  sky.addColorStop(.81, day ? silk : mix(ash, apricot, .39));
  sky.addColorStop(1, day ? apricot : ash);
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 39; i++)
    bloom(c, r() * 960, r() * 330, 28 + r() * 196, 2 + r() * 24, day ? white : night, r() * .25, i + 80);
  if (day) {
    bloom(c, 134, 221, 159, 81, silk, .51, 97);
    dot(c, 156, 218, 29, C.paper);
  }
  for (let i = 0; i < 3; i++) {
    const ink = day ? mix(ash, claret, .18) : C.ink;
    for (let x = -12; x < 960;) {
      const w = 16 + r() * 43, y = 306 + 48 * i - 110 * r() ** 2;
      fill(c, `M${x} 540V${y}h${w / 3}v-9h${w / 4}v9h${w * 5 / 12}V540Z`, wash(ink, .22 + i * .28));
      if (r() < .3) line(c, `M${x + 9} ${y}v-30`, wash(ink, .56), 1.6);
      for (let a = 5; a < w - 3; a += 8) for (let b = 9; b < 74; b += 11) {
        if (r() < .63) continue;
        line(c, `M${x + a} ${y + b}h3`, wash(day ? white : silk, r() * .7), 3.5);
      }
      x += w + r() * 4;
    }
  }
}

// The short-haired silhouette is the back view in gate-art (PxHere 223,
// CC0). The other follows the bun and shoulders in PxHere 697812, CC0,
// also seen in pots-korea. The coat hides the backpack and the arms.
export function watcher(c: Pen, x: number, y: number, size: number, bun: boolean) {
  const person = cached(`observer-${bun}`, () => plate(110, 310, q => {
    q.translate(55, 2);
    const back = bun ? new Path2D(`M-13 43L-13 38Q-17 39-17 32C-22 13-13 12-10 10Q-14 0-6 0Q6 1 2 10
      Q14 12 11 32Q12 38 9 38L8 45L16 50Q36 52 38 74L43 113L47 157L39 206L30 206L25 310H5L0 208L-6 310H-24L-30 205L-40 205
      L-47 142Q-48 104-42 72Q-38 53-25 52Z`) : figure;
    fill(q, back, bun ? ash : night);
    q.save(); q.clip(back);
    bloom(q, bun ? -31 : 24, 84, 33, 111, bun ? steel : blue, .55, 61);
    fill(q, "M-22-3H22V49Q0 54-22 49Z", mix(soot, rust, .32));
    fill(q, "M-19-3H19V26Q14 41 0 40Q-16 39-19 26Z", soot);
    fill(q, "M-56 82L-27 65L-22 137L-15 106L-9 163L3 120L11 151L24 84L27 126L56 99V315H-56Z", wash(C.ink, .46));
    fill(q, "M-13 45Q0 49 11 45L16 53Q4 61-20 54Z", bun ? steel : blue);
    line(q, "M-29 65Q-22 79-26 110M24 66Q22 75 23 83L19 115M-19 54Q0 61 15 53M0 58V172", wash(soot, .58), 1.1);
    line(q, "M-11 46Q-3 48 8 46M-32 86L-27 72M-20 111L-18 94M16 118L19 76", wash(steel, .51), .86);
    line(q, bun ? "M-11 7Q-15-2-5 1M7 14Q11 18 11 28M-17 23Q-16 13-9 11"
      : "M-8 8L-5 4M-1 5Q4 0 10 3M15 9Q19 15 15 22", wash(apricot, .58), 1);
    line(q, bun ? "M10 46L18 51Q36 55 37 75" : "M-36 74Q-33 59-20 55L-8 49", wash(silk, .74), 1.9);
    grain(q, back, .33); q.restore();
    line(q, back, soot, 1.5);
  }));
  c.drawImage(person, x - 55 * size, y, 110 * size, 310 * size);
}

function room(c: Pen, ward: boolean) {
  const light = ward ? apricot : teal;
  const wall = c.createRadialGradient(242, 350, 18, 242, 318, 350);
  wall.addColorStop(0, ward ? silk : mix(steel, C.paper, .61));
  wall.addColorStop(.33, ward ? mix(ochre, apricot, .48) : steel);
  wall.addColorStop(.65, ward ? mix(ash, claret, .51) : blue);
  wall.addColorStop(1, night);
  c.fillStyle = wall; c.fillRect(0, 0, 480, 540);
  bloom(c, 311, 294, 120, 147, light, .27, 23);
  bloom(c, 140, 426, 233, 69, night, .3, 7);
  line(c, "M0 391H480M0 398H480", wash(soot, .46), 4);
  fill(c, "M0 403H480V540H0Z", wash(night, .42));
  c.save();
  if (!ward) { c.translate(480, 0); c.scale(-1, 1); }
  c.save(); c.beginPath(); c.rect(365, 0, 115, 380); c.clip();
  skyline(c, false); c.restore();
  line(c, "M365 0V378H480M431 0V376M367 189H480", night, 9);
  line(c, "M369 0V374H480M434 33V381", wash(steel, .76), 2);
  const drape = "M332-6L426-6Q412 100 383 200L364 278Q382 378 373 463L315 460Q343 303 332-6";
  cloth(c, drape, ward ? mix(claret, apricot, .47) : ash, night, 336, 176, 27, 360);
  fill(c, "M364 0L380 0Q358 160 350 201L356 19L351 0M342 460L330 461L351 303Z", wash(light, .43));
  line(c, "M381 3Q362 92 362 186M369 6Q355 157 357 215M342 1V112", wash(soot, .41), 1.3);
  // The shade hangs off to one side to keep the date in the clear.
  line(c, "M396 0V134", soot, 3.4);
  fill(c, "M354 149L69 393L381 422L418 182Z", wash(white, .23));
  bloom(c, 308, 249, 84, 103, light, .24, 33);
  cloth(c, "M345 148L374 126Q400 115 411 146L417 181Z", night, blue, 404, 132, 36, 10);
  fill(c, oval(381, 165, 40, 6, .43), light);
  fill(c, oval(380, 166, 30, 5, .43), white);
  line(c, "M394 124Q376 124 360 140", steel, 1.6);
  c.restore();
  grain(c, pane, .29);
}

export function cot(c: Pen) {
  // Transparent bassinet on a wheeled column. The far rim sits above the blanket.
  fill(c, oval(239, 459, 149, 12), wash(soot, .57));
  cloth(c, "M216 349H262V434L337 441V450H132V440L216 434Z", steel, night, 248, 438, 45, 96);
  line(c, "M223 395V437L147 442M253 397V429", white, 2.5);
  for (const x of [146, 324]) {
    dot(c, x, 455, 10, soot); dot(c, x, 455, 4.5, steel);
  }
  const bowl = "M108 269Q107 260 119 257L345 263Q363 266 362 278L351 350Q347 363 337 364L139 357Q125 356 121 345Z";
  fill(c, bowl, wash(C.water, .42)); line(c, bowl, ash, 3.5);
  line(c, "M115 261L347 267Q357 268 359 275", white, 4.6);
  cloth(c, "M125 326Q140 309 180 314L333 322Q351 323 351 339L346 352L130 348Z", white, apricot, 284, 351, 196, 24);
}

export function blanket(c: Pen) {
  // Only the folded cloth and the back of the knitted cap are visible.
  const bundle = "M138 304Q135 280 150 272Q173 261 190 284Q207 269 236 278L257 286Q275 284 284 292Q289 289 310 295Q322 294 327 312Q326 336 302 331L173 323Q142 318 138 304Z";
  cloth(c, bundle, white, ochre, 236, 330, 112, 29);
  const cap = "M143 313C122 291 142 258 168 267Q185 272 191 286L173 306Q153 300 143 313Z";
  cloth(c, cap, apricot, rust, 145, 300, 16, 36);
  c.save(); c.clip(new Path2D(cap));
  for (let i = 0; i < 17; i++) line(c, `M${140 + 2.8 * i} 314q-17 -19 12 -56`, wash(rust, .43), .72);
  line(c, "M136 303Q162 303 178 267", rust, 10);
  line(c, "M139 301Q162 298 176 267", silk, 1.4);
  c.restore();
  // A turned cuff across the shoulder and soft folds under the feet.
  c.save(); c.clip(new Path2D(bundle));
  fill(c, "M147 321Q186 311 200 273L244 275L219 324Z", white);
  fill(c, "M194 314Q199 298 242 281L254 280L241 298Q267 293 281 294L264 302L306 297L312 311L281 326L225 330Z", wash(ochre, .45));
  fill(c, "M224 326L256 298L297 283L325 300L278 314L256 336Z", silk);
  line(c, "M156 317Q189 308 201 271M231 327L286 290", blue, 3.6);
  line(c, "M164 318Q194 310 208 271M241 327L292 293", rust, 1.7);
  line(c, "M186 319Q196 297 237 277M208 320L246 297L263 294M296 310Q308 303 325 307M284 325L311 311", wash(rust, .63), 1.1);
  line(c, "M202 295Q227 276 241 280M249 291L273 289M273 306L312 295M307 310L321 310", white, 3);
  c.restore();
  line(c, "M192 282Q207 269 236 278L257 286Q275 284 284 292Q289 289 310 295", ash, 1.2);
}

const drip = "M82 204V212Q82 225 135 233Q211 237 205 295";

function ward(c: Pen) {
  room(c, true);
  // Drip and bedside monitor.
  line(c, "M111 434V139Q111 132 104 132H83Q78 131 80 138L84 135M84 443L111 434L132 445", night, 4);
  line(c, "M110 334V133", steel, 1.4);
  cloth(c, "M64 155L82 136L100 155L98 199L82 203L64 199Z", C.water, steel, 92, 172, 32, 35);
  fill(c, "M66 165Q83 168 98 165L96 196L67 196Z", wash(blue, .48));
  line(c, "M72 155V193", white, 2);
  line(c, drip, ash, 4); line(c, drip, white, 2);
  for (let i = 0; i < 4; i++) line(c, `M88 ${159 + 10 * i}h8`, ash, 1.2);
  line(c, "M392 243V382M356 236H438V249H356Z", night, 8);
  const screen = new Path2D(); screen.roundRect(351, 198, 100, 61, 6);
  fill(c, screen, night); line(c, screen, steel, 4);
  line(c, "M360 252H413M368 258Q358 284 367 292T349 334", C.water, 1.6);
  for (const x of [422, 430, 437]) dot(c, x, 251, 2, teal);
  cot(c);
  watcher(c, 47, 217, 1.37, false);
}

export function rail(c: Pen) {
  fill(c, "M114 313L357 321L347 359L124 354Z", wash(blue, .21));
  cloth(c, "M116 346L355 354L354 376Q354 381 344 381L130 375Q121 375 119 368Z", steel, night, 170, 374, 157, 12);
  const rim = "M110 274L115 301Q115 309 130 310L343 317Q356 318 359 308L362 281";
  line(c, rim, ash, 7); line(c, rim, white, 4.1);
  line(c, "M127 330L130 343M317 327L315 345M325 327L323 346M144 328L145 333", C.water, 2);
  line(c, "M125 353L350 360", white, 2);
  for (const x of [134, 326]) dot(c, x, 359 + (x - 134) * .032, 3, night);
}

function laboratory(c: Pen) {
  room(c, false);
  // The researcher at the far bench, visible above the rack.
  line(c, "M312 184H480M314 190H480", ash, 4);
  for (let j = 0; j < 3; j++) {
    const x = 360 + j * 32, height = [32, 52, 44][j];
    c.save(); c.translate(x, 182 - height);
    const jar = `M5 0H18V6L23 12V${height}H0V12L5 6Z`;
    fill(c, jar, wash(teal, .47)); line(c, jar, night, 1.3);
    line(c, "M5 1H18", night, 5);
    line(c, "M2 22H21", wash(C.paper, .64), 9);
    line(c, "M3 13L7 7", white, 1.4);
    c.restore();
  }
  watcher(c, 391, 204, 1.18, true);
  // Microscope in profile, the near bench, and its worn wooden lip.
  fill(c, "M-1 373H480V542H-1Z", night);
  cloth(c, "M0 373H480V442H0Z", ash, blue, 189, 438, 202, 39);
  bloom(c, 231, 408, 91, 18, C.water, .43, 92);
  line(c, "M0 440H480M0 448H480", steel, 2.3);
  for (const x of [0, 249]) {
    line(c, `M${x + 5} 536V463h226v73`, wash(steel, .57), 1.4);
    line(c, `M${x + 95} 477h43`, steel, 5);
  }
  const scope = "M41 411L48 395H74C20 355 54 293 93 285L101 302C56 314 67 381 105 381H141L157 400L157 411Z";
  cloth(c, scope, ash, night, 80, 338, 34, 66);
  line(c, "M74 240L132 311M76 257L99 288M90 350H159", night, 12);
  line(c, "M94 275L122 309", steel, 25);
  line(c, "M91 275L115 305M125 310L124 329M138 306L151 318", night, 7);
  line(c, "M67 247L80 236M91 347H151M100 386H134M47 399H151", steel, 4);
  dot(c, 85, 294, 12, night); dot(c, 84, 292, 7, steel);
  flask(c, 324, 348, 94, { level: .29 });
  for (let i = 0; i < 4; i++) testTube(c, 344 + i * 23, 364, 78, { level: .28 + i * .09 });
  line(c, "M329 408H430M330 355H429", night, 9);
  line(c, "M331 350H426M331 404H429", steel, 3);
  line(c, "M333 357V408M425 355V408", night, 5);
}

// Profile after tools/note-cell. The paper band is shorter here so we
// can see the meniscus climb behind the glass.
export function medicine(c: Pen, level: number) {
  c.save(); c.translate(240, 339);
  fill(c, oval(0, 80, 66, 10), wash(night, .52));
  const body = new Path2D("M-23 -56V-40C-23 -30 -44 -35 -44 -9V69Q-44 84 0 84Q44 84 44 69V-9C44 -35 23 -30 23 -40V-56Z");
  fill(c, body, C.water);
  c.save(); c.clip(body);
  const y = 78 - 74 * level;
  fill(c, `M-44 ${y}H44V84H-44Z`, C.membrane);
  fill(c, oval(0, y, 44, 4), teal); line(c, oval(0, y, 44, 4), night, 1.3);
  line(c, body, wash(blue, .4), 9);
  line(c, "M-37 63V-7Q-37-19-24-23M36 65V-2", wash(C.paper, .8), 5);
  line(c, "M-29 65V8", white, 1.6);
  fill(c, "M-44 -19Q0-13 44-19V12Q0 18-44 12Z", white);
  line(c, "M-44-19Q0-13 44-19M-44 12Q0 18 44 12", blue, 2);
  line(c, "M0 -11V9M-10-1H10", C.membrane, 6);
  c.restore();
  line(c, body, night, 1.9);
  c.drawImage(cached("stopper", () => plate(70, 38, q => {
    q.translate(35, 80);
    cloth(q, "M-29-68Q0-71 29-68V-47Q0-43-29-47Z", steel, night, 22, -61, 19, 14);
    for (let x = -24; x <= 25; x += 4) line(q, `M${x}-67v17`, white, 1);
    fill(q, "M-31-75Q0-78 31-75V-65H-31Z", night);
  })), -35, -80, 70, 38);
  c.restore();
}

function glass(c: Pen) {
  fill(c, "M0 0H96L-5 310ZM417 0H479L285 540H241ZM371 0H395L302 257Z", wash(C.water, .061));
  line(c, "M456 0L361 262M64 0L14 141", wash(C.water, .14), 1.3);
  fill(c, "M0 492H480V540H0Z", night);
  line(c, "M0 494H480M0 505H480", ash, 4);
  line(c, "M0 491H480", steel, 2);
  line(c, "M7 0V540M474 0V540", C.ink, 18);
  line(c, "M17 0V491M463 0V491", blue, 2);
}

export function windows(c: Pen, t: number, lab: number, bottle: number, level: number, dawn: number, dose = 0) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const layer = (key: string, paint: (p: Pen) => void) =>
    c.drawImage(cached(key, () => plate(480, 540, paint)), 0, 0, 480, 540);
  faded(c, lab, () => {
    layer("laboratory", laboratory);
    faded(c, bottle, () => medicine(c, level));
    layer("pane", glass);
  });
  c.save(); c.translate(480, 0);
  layer("nursery", ward);
  faded(c, dose, () => {
    c.lineCap = "round"; c.setLineDash([5, 139]); c.lineDashOffset = -t * 89;
    line(c, drip, blue, 6);
  });
  faded(c, dawn, () => {
    fill(c, "M430 0H480V378H365L365 261H455V190H420Z", wash(silk, .35));
    fill(c, "M480 262L135 427H302L480 332Z", wash(silk, .16));
  });
  c.save(); c.translate(221, 318); c.scale(1, 1 + .027 * Math.sin(t * 4.2)); c.translate(-221, -318);
  layer("swaddle", blanket); c.restore();
  layer("rail", rail);
  const trace = "M357 229h9l3-5 3 5h8l3-7 2 20 4-33 3 24 3-4h11q5-10 10 0h27";
  line(c, trace, wash(teal, .52), 1.8);
  c.save(); c.setLineDash([24, 134]); c.lineDashOffset = -t * 107; line(c, trace, teal, 2.6); c.restore();
  layer("pane", glass);
  c.restore();
}

export function morning(c: Pen, light: number) {
  const city = (day: boolean) => cached(`city-${day}`, () => plate(960, 540, q => {
    skyline(q, day);
    fill(q, "M222 0H738V540H222ZM0 409H960V540H0Z", day ? mix(silk, ash, .36) : ash);
    bloom(q, 448, 189, 263, 257, day ? white : steel, .42, 32);
    const frame = day ? ash : night;
    line(q, "M103 0V415M857 0V415M0 178H220M740 178H960M0 407H960", frame, 11);
    line(q, "M220 0V405M741 0V405", frame, 19);
    line(q, "M229 0V410M751 0V410M0 400H960", day ? white : blue, 3);
    fill(q, "M0 420H960V540H0Z", wash(night, .42));
    for (let x = -75; x < 1060; x += 124) {
      line(q, `M${x} 420l${(x - 480) * .47} 120`, wash(night, .36), 1.3);
    }
    line(q, "M0 454H960M0 510H960", wash(night, .27), 1.5);
    grain(q, new Path2D("M0 0H960V540H0Z"), .32);
  }));
  c.drawImage(city(false), 0, 0, 960, 540);
  faded(c, light, () => {
    c.drawImage(city(true), 0, 0, 960, 540);
    const y = 243 - 120 * light;
    fill(c, `M224 ${y - 23}L876 ${y + 92}V${y + 222}L224 ${y + 76}Z`, wash(silk, .43));
    fill(c, `M224 ${y + 85}L810 ${y + 222}V${y + 289}L224 ${y + 136}Z`, wash(white, .26));
    fill(c, "M0 420H91L345 540H147ZM113 420H213L545 540H374Z", wash(silk, .59));
  });
}
