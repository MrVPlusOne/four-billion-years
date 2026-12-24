// The same pinprick of light in the outstretched arm, seen first from
// outside the body, then from the distance of its immediate neighbours.
import { tr } from "../../i18n";
import { cellStamp } from "../../sims/cell-stamp";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { animalCell } from "../cells";
import { lobes, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { titleCard } from "../replicators/origin";

const sea = mix(C.membrane, C.reporterA, .55), ice = mix(C.water, C.reporterA, .28);
const blue = mix(C.membrane, C.ink, .51), straw = mix(C.energy, C.paper, .58);
const copper = mix(C.proton, C.energy, .47);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("nodrawing", zh, en);
  // In English "no blueprint" comes sooner. Let each image stand
  // for a second and a half before giving the space to the next one.
  const count = at("三十万亿", "thirty trillion");
  const blank = Math.max(at("它们没有图纸", "There is no blueprint"), count + 1.84);
  const one = at("也没有一个细胞", "and not one");
  const away = Math.max(blank + 2.1, one + .7);
  return {
    start: m("nodrawing"), count, blank, one, away,
    seen: at("见过你长什么样", "has ever seen"),
    ask: at("那它们怎么知道", "So how do they know"),
    eye: at("眼睛", "an eye"), toe: at("脚趾", "a toe"),
    title: m("title"), end: m("slope"),
  };
}
type Plan = ReturnType<typeof plan>;

// A gentler peak speed than the cubic fade when many points move together.
function travel(t: number, at: number, duration: number) {
  const k = clamp((t - at) / duration);
  return k * k * (3 - 2 * k);
}

const night = () => cached("milky way", () => plate(W, H, c => {
  c.drawImage(ground("night"), 0, 0, W, H);
  const rand = brushRandom(908);
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = wash(blue, .66);
  c.fillRect(0, 0, W, H);
  c.restore();
  c.save();
  c.translate(306, 235);
  c.rotate(-.53);
  bloom(c, 60, -32, 630, 336, blue, .53, 5);
  for (let i = 0; i < 110; i++) {
    const x = 1250 * rand() - 560;
    const h = 5 + 122 * rand() ** 2;
    const y = 37 * Math.sin(x / 136) + h * (rand() - .5);
    bloom(c, x, y, 23 + h, h, [C.ink, C.membrane, sea, C.machine, C.ink][i % 5], .08 + .15 * rand(), i + 3);
  }
  for (let i = 0; i < 4800; i++) {
    const x = 1230 * rand() - 470;
    const y = 37 * Math.sin(x / 136) + (rand() - .5) * (27 + 890 * rand() ** 2);
    dot(c, x, y, .21 + 1.21 * rand() ** 6, wash(i % 6 ? ice : straw, .14 + .54 * rand()));
  }
  c.restore();
}));

function dust(c: Pen, age: number) {
  const rand = brushRandom(2543);
  for (let i = 0; i < 290; i++) {
    const a = rand() * 7 + age * .42;
    const x = W * rand() + 8 * Math.sin(a), y = H * rand() + 5 * Math.cos(a);
    dot(c, x, y, .37 + 1.53 * rand() ** 5, wash(i % 3 ? C.water : straw, .27 + .18 * Math.sin(3 * a)));
  }
}

// Trace of the silhouette in PxHere 764600 (CC0), at 828 × 1080.
// Keep the upturned profile, loose ends of hair and the daylight under each palm.
const body = new Path2D(`
  M409 264C414 241 421 209 435 203Q455 196 475 200Q480 191 498 203L497 206
  Q505 207 510 216Q514 220 521 221C533 224 512 244 522 257Q531 266 536 277L547 279
  Q569 261 595 278C614 290 623 286 650 297Q696 306 708 300Q717 294 723 308
  Q732 323 736 335L744 350Q745 356 740 353Q720 341 708 321Q688 330 638 328Q618 331 603 328
  Q616 343 616 390C614 442 623 445 623 507L625 532L624 543L628 569L618 575
  C611 627 605 640 597 671Q592 691 583 698Q571 727 571 748Q570 778 565 808
  L551 895Q564 900 567 913Q585 930 598 935L601 947Q566 950 511 948L517 911
  L521 904L522 850L520 817Q505 858 501 893L508 904L503 946Q489 950 463 947
  Q463 915 475 899Q477 869 477 814Q476 782 485 755Q494 719 493 692L486 632
  Q476 586 476 558L467 555L474 538L464 538Q465 511 476 491Q481 450 479 418
  Q467 404 472 366Q465 391 447 397Q454 389 456 377Q446 400 422 396L429 389
  Q424 396 410 391Q432 383 431 348L419 350Q407 368 417 383Q407 377 404 365
  Q396 376 382 377Q394 372 394 351Q367 349 330 350Q286 347 227 338
  C213 335 205 345 193 352L172 358Q158 359 150 357L142 357Q138 352 151 350
  Q175 347 187 332Q165 343 167 334Q168 330 182 325Q199 314 211 316
  Q255 320 287 318Q314 317 329 320L395 307Q405 286 409 264Z`);
const hair = new Path2D(`M424 220Q416 263 397 303Q383 315 354 290Q368 312 393 310
  M416 239Q404 305 381 306Q368 304 368 294M402 341C373 359 371 384 401 349
  M397 344Q396 366 376 376Q401 380 411 346M407 347Q398 361 410 382
  M430 341Q413 384 397 377M417 345C419 373 389 390 422 371
  M440 353Q427 395 405 389M451 356Q437 400 411 398
  M459 352Q447 403 428 397M472 365Q461 404 434 399M447 382Q450 395 459 405
  M476 359Q456 390 464 396`);
const figure = () => cached("outline", () => plate(630, 774, c => {
  c.translate(-126, -184);
  fill(c, body, mix(sea, blue, .37));
  c.save();
  c.clip(body);
  bloom(c, 361, 222, 323, 216, ice, .67, 23);
  bloom(c, 477, 210, 114, 111, straw, 1, 52);
  bloom(c, 560, 294, 96, 111, copper, .98, 8);
  bloom(c, 537, 237, 57, 90, straw, .69, 54);
  bloom(c, 491, 218, 34, 56, C.paper, .73, 51);
  bloom(c, 480, 386, 158, 67, blue, .93, 66);
  bloom(c, 420, 302, 74, 104, sea, .84, 44);
  bloom(c, 664, 302, 88, 32, C.paper, .71, 4);
  bloom(c, 244, 329, 120, 26, C.water, .6, 1);
  bloom(c, 630, 534, 116, 198, blue, .83, 13);
  bloom(c, 514, 718, 75, 162, ice, .73, 87);
  bloom(c, 482, 949, 70, 145, C.machine, .76, 40);
  const rand = brushRandom(825);
  for (let i = 0; i < 160; i++) {
    const y = 192 + 765 * rand();
    const x = 532 + 42 * Math.sin(y * .025) + 122 * (rand() - .5);
    const h = rand() * 53;
    bloom(c, x, y, 15 + rand() * 21, 6 + h, i % 3 ? C.water : C.ink, .1, i + 18);
  }
  grain(c, body, .48);
  c.restore();
  line(c, hair, wash(ice, .8), .8);
  line(c, body, wash(ice, .72), 1.27);
  line(c, "M409 264C414 241 421 209 435 203Q455 196 475 200Q480 191 498 203L497 206Q505 207 510 216Q514 220 521 221", C.paper, 1.75);
}));

// A point always has the same destination, even on a seek into the middle
// of the shot. The small, distant marks resolve into cell stamps up close.
function constellation(c: Pen) {
  c.save();
  c.resetTransform();
  const rand = brushRandom(1547), points = [];
  const inks = [C.card, C.paper, ice, straw, mix(ice, C.membrane, .36)];
  for (let i = 0; i < 13400; i++) {
    const x = 140 + 606 * rand(), y = 195 + 754 * rand();
    if (!c.isPointInPath(body, x, y)) continue;
    const u = 1670 * rand() - 560, dy = 480 * (rand() - .5) * rand();
    const interior = c.isPointInPath(body, x + 4, y + 3) && c.isPointInPath(body, x - 4, y - 3);
    const r = .53 + rand() ** 3.45 * (interior ? 2.95 : .82);
    points.push({ x, y, u, dy, r, drift: rand(), ink: inks[i % inks.length] });
  }
  c.restore();
  return points;
}
let stars: ReturnType<typeof constellation>;

const scale = .57, ox = -14, oy = -73;
const armX = ox + 656 * scale, armY = oy + 313 * scale;

function person(c: Pen, t: number, p: Plan, lift: number) {
  const age = t - p.start, form = ease(age, .95, 1.14);
  c.save();
  const s = lerp(scale, 1.32, lift);
  c.translate(lerp(ox, 480 - 442 * 1.32, lift), lerp(oy, 52 - 195 * 1.32, lift));
  c.scale(s, s);
  faded(c, form * .93, () => c.drawImage(figure(), 126, 184, 630, 774));
  const alpha = c.globalAlpha, stamp = cached("star", () => cellStamp(ice));
  stars ??= constellation(c);
  for (const { x, y, u, dy, r, drift, ink } of stars) {
    const k = travel(age, .42 * drift, 1.92), room = 1 - k;
    const a = age * 1.16 + u;
    const dx = room * (450 + u - x) + Math.sin(a) * (room * 5 + .52);
    const v = room * (550 - .43 * u + dy - y + 115 * Math.sin(u / 186 + k * 3));
    const radius = r * (1 + room * drift + lift * drift ** 6);
    c.globalAlpha = alpha * (.7 + .26 * Math.sin(a));
    dot(c, x + dx, y + v, radius, ink);
    if (radius > 3.5) {
      c.globalAlpha *= ease(radius, 3.5, 1.5);
      c.drawImage(stamp, x + dx - radius, y + v - radius, 2 * radius, 2 * radius);
    }
  }
  c.restore();
}

// A sheet of cyanotype paper. Its ruling follows the curl at the free edge.
const page = () => cached("blueprint", () => plate(456, 332, c => {
  const paper = new Path2D("M48 42Q291 56 381 10L447 264Q339 319 106 306Z");
  fill(c, paper, mix(C.membrane, blue, .48));
  c.save();
  c.clip(paper);
  bloom(c, 376, 137, 145, 212, C.reporterA, .78, 9);
  bloom(c, 425, 168, 68, 166, ice, .52, 25);
  bloom(c, 92, 160, 108, 235, C.ink, .61, 61);
  grain(c, paper, .76);
  for (let i = 0; i < 16; i++) {
    const u = (i + .5) / 16;
    line(c, `M${48 + 58 * u} ${42 + 264 * u}Q${291 + 48 * u} ${56 + 263 * u} ${381 + 66 * u} ${10 + 254 * u}`, wash(ice, .48), .84);
  }
  for (let i = 1; i < 21; i++) {
    const u = i / 21;
    const x = 48 + 486 * u - 153 * u * u, y = 42 + 28 * u - 60 * u * u;
    line(c, `M${x} ${y}l${58 - 20 * u + 28 * u * u} ${264 - 2 * u - 8 * u * u}`, wash(ice, .48), .84);
  }
  line(c, "M51 57Q275 71 371 29L430 256Q330 304 100 292", ice, 2.1);
  c.restore();
  line(c, paper, C.water, 2.8);
  const roll = new Path2D("M10 51C2 5 72 -7 83 36L142 275Q124 312 70 298Z");
  fill(c, roll, ice);
  c.save();
  c.clip(roll);
  c.rotate(-.239);
  bloom(c, -6, 116, 32, 230, C.membrane, .86, 5);
  bloom(c, 48, 150, 32, 224, C.paper, .94, 53);
  bloom(c, 80, 182, 17, 210, sea, .71, 25);
  const random = brushRandom(431);
  for (let i = 0; i < 36; i++) {
    line(c, `M${78 * random()} ${random() * 210}v${20 + 136 * random()}`, wash(blue, .2), .85);
  }
  grain(c, new Path2D("M-20 0H100V340H-20Z"), .64);
  c.restore();
  line(c, roll, C.water, 2);
  const curl = "M127 306C91 316 72 310 70 293C64 259 129 239 142 275";
  fill(c, curl + "Q146 295 127 306Z", blue);
  line(c, curl, C.paper, 3.3);
  line(c, "M142 275C151 303 91 313 89 291C87 271 124 262 124 282", ice, 3.1);
}));

function blank(c: Pen, t: number, p: Plan) {
  say(c, tr("30 万亿个细胞", "30 trillion cells"), 665, 248, {
    size: 54, weight: 675, color: straw, halo: false,
    alpha: ease(t, p.count, .34) * (1 - ease(t, p.blank, .34)),
  });
  const show = ease(t, p.blank + .12, .48);
  faded(c, show * (1 - ease(t, p.away, .46)), () => {
    c.translate(683, 248 + 17 * (1 - show));
    c.rotate(-.05 - .12 * (1 - show));
    c.drawImage(page(), -228, -166, 456, 332);
  });
}

function neighbours(c: Pen, t: number, x: number, y: number, d: number) {
  const stamp = cached("tissue", () => plate(240, 240, q => {
    animalCell(q, 120, 120, 236, { cut: .21 });
  }));
  // The tissue continues out of view. Only the first row around the
  // chosen cell comes into focus.
  c.fillStyle = wash(blue, .85);
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + .12;
    const u = x + d * Math.cos(a) * (i % 2 ? 1.66 : 1.87);
    const v = y + d * Math.sin(a) * (i % 2 ? 1.56 : 1.78);
    const w = d * (1.09 + .11 * Math.sin(i));
    c.save();
    c.translate(u, v);
    c.rotate(i * 4.17);
    c.drawImage(stamp, -w / 2, -w / 2, w, w);
    c.restore();
  }
  c.fillStyle = wash(blue, .57);
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + .12 + .064 * Math.sin(i * 6.97);
    const w = d * (1.06 + .12 * Math.sin(i * 15));
    const r = (d + w) * (.464 + .009 * Math.cos(t * .77 + i));
    const u = x + r * Math.cos(a), v = y + .94 * r * Math.sin(a);
    animalCell(c, u, v, w, { angle: .35 + i * 1.58, t: t * .64 + i, cut: .33 });
  }
  c.fillStyle = wash(blue, .22);
  c.fillRect(0, 0, W, H);
}

function spot(c: Pen, x: number, y: number, radius: number) {
  const edge = oval(x, y, radius);
  line(c, edge, C.ink, 5);
  line(c, edge, straw, 3);
}

// Bring the chosen cell back beside the whole figure as the question is asked.
function closeUp(c: Pen, t: number, p: Plan, approach: number, back: number) {
  if (t < p.one) return;
  const x = lerp(lerp(armX, 480, approach), 708, back);
  const y = lerp(armY, 270, approach);
  const size = lerp(6 + 273 * approach ** 1.5, 259, back);
  const detail = ease(approach, .07, .31), mark = ease(t, p.one, .47);
  const leave = 1 - ease(t, p.title, .76);
  faded(c, mark * (1 - detail), () => {
    dot(c, x, y, size / 2, C.paper);
    spot(c, x, y, size / 2 + 8);
  });
  faded(c, ease(approach, .24, .47) * (1 - back), () => neighbours(c, t - p.one, x, y, size));
  faded(c, detail * leave, () => {
    const age = t - p.one;
    c.save();
    c.translate(x, y);
    c.scale((1 + .007 * Math.sin(age)) * size / 100, (1 - .009 * Math.sin(age)) * size / 100);
    line(c, lobes(50, 45, 0, 0, 3.2 + 1.1 * Math.sin(age), true), straw, 3.35);
    c.restore();
    animalCell(c, x, y, size, { t: age, cut: detail });
  });
}

function question(c: Pen, t: number, p: Plan) {
  const stay = 1 - ease(t, p.title, .43);
  function name(at: number, px: number, py: number, y: number, text: string) {
    const x = ox + px * scale, v = oy + py * scale, point = ease(t, at, .4);
    faded(c, point * stay, () => {
      const length = 10 + 3 * (1 - point);
      spot(c, x, v, length);
      line(c, `M${x + length} ${v}L${x + 41} ${y}H429`, straw, 1.8);
      say(c, text, 447, y, { size: 32, align: "left", weight: 610, color: C.paper, halo: false });
    });
  }
  name(p.eye, 469, 210, 58, tr("眼睛？", "Eye?"));
  name(p.toe, 589, 936, 433, tr("脚趾？", "Toe?"));
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const start = p.away - .26, settle = Math.max(start + 1.65, p.seen + .56);
  const ask = Math.max(p.ask, settle + 1.5);
  const approach = travel(t, start, settle - start);
  const back = travel(t, ask, Math.max(1.5, p.eye - ask - .06));
  const lift = travel(t, p.title + .25, 2.88);
  c.drawImage(night(), 0, 0, W, H);
  dust(c, t - p.start);
  if (approach < 1) {
    const zoom = 1 + 3.9 * approach ** 2;
    const cx = armX + (480 - armX) * (1 - approach) / zoom;
    const cy = armY + (270 - armY) * (1 - approach) / zoom;
    faded(c, 1 - ease(approach, .26, .39), () => camera(c, cx, cy, zoom, () => person(c, t, p, 0)));
    blank(c, t, p);
  }
  faded(c, back, () => person(c, t, p, lift));
  closeUp(c, t, p, approach, back);
  question(c, t, p);
  if (t < p.title) return;
  faded(c, ease(t, p.title, 1.05), () => {
    const pool = c.createLinearGradient(0, 262, 0, 487);
    pool.addColorStop(0, wash(C.ink, 0));
    pool.addColorStop(.55, wash(C.ink, .89));
    pool.addColorStop(1, C.ink);
    c.fillStyle = pool;
    c.fillRect(0, 262, W, H - 262);
  });
  titleCard(c, t, p.title, p.end, tr("四十亿年 · 第 9 集", "Four Billion Years · Episode 9"),
    tr("没有蓝图的身体", "Body Without a Blueprint"));
}
