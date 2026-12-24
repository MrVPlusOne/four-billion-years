// The chicken sole follows Judgefloro's 9814Chicken of the Philippines 27
// (CC0), turned 28 degrees. Mallard ankle and shading after AnRo0002's
// 20150220Anas platyrhynchos5 (CC0), spread toes after Andfåglar, fig. c,
// Nordisk familjebok (public domain). All three are on Wikimedia Commons.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { edge, oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, drawn, ease, faded, mix, say, wash } from "../kit";
import { messenger } from "./organizer";

const rust = mix(C.proton, C.ink, 0.52),
  amber = mix(C.energy, C.proton, 0.58);
const sepia = edge(C.proton);
const gold = mix(C.energy, C.paper, 0.52);

// Keep the web continuous with the toe roots. Only the three forward
// toes are linked. The small rear toe is free in both birds.
const duckWeb = "M28 396Q94 400 125 409Q161 419 189 437Q247 416 284 371Q321 326 342 328L229 175L185 139Z";
const duckFoot = `M174 -110Q179 21 172 114Q169 141 147 170Q116 197 84 261
 C61 306 43 341 18 369Q8 386 22 397Q35 405 48 379
 Q74 341 101 288Q143 216 177 198
 C170 248 178 279 173 314Q169 337 176 359L176 419Q183 448 202 435
 Q208 430 205 402Q199 365 207 328L205 251Q206 227 216 183
 C235 197 255 235 273 252Q294 271 321 320Q337 341 348 322
 Q349 313 311 246Q274 200 236 147L222 123Q207 106 209 71L213 -110Z`;
const chickWeb = "M152 577Q235 565 262 585Q308 606 349 666Q378 598 441 567L394 422L329 368L269 410Z";
const chickFoot = `M462 -85Q388 76 346 203Q319 293 279 345Q263 364 248 399
 L206 461Q186 481 166 523Q152 546 126 577Q111 595 132 608Q150 620 171 589
 C187 556 213 519 234 502Q256 484 257 471Q295 464 298 433
 Q292 458 303 479Q297 502 308 526Q312 540 308 554Q304 567 318 602
 Q327 616 328 639Q323 675 345 687Q376 692 377 667Q378 651 363 611
 Q361 596 365 573L357 550Q354 531 357 500Q360 471 350 455
 Q366 474 377 500Q385 523 397 529Q404 560 422 575Q437 606 458 590
 Q476 576 457 551Q444 537 437 521Q436 498 425 478L414 454
 Q439 475 452 453Q461 443 447 404Q434 331 423 286Q411 251 439 185L554 -85Z`;

function claw(c: Pen, shape: string, dark = false) {
  fill(c, shape, dark ? C.inkSoft : mix(gold, C.paper, 0.32));
  c.save();
  c.clip(new Path2D(shape));
  c.translate(-4, -3);
  line(c, shape, wash(dark ? C.machine : rust, 0.39), 9);
  c.restore();
  line(c, shape, C.inkSoft, 1.7);
}

function scales(c: Pen, x: number, y: number, u: number, v: number, radius: number, n: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(x - u, v - y));
  const rng = brushRandom(32 + n);
  for (let j = 0; j < n; j++) {
    const d = (j * Math.hypot(u - x, v - y)) / n,
      r = radius * (0.75 + 0.42 * rng());
    line(c, `M${-r} ${d}q${r} ${-r * 0.49} ${2 * r} -1`, wash(rust, 0.51), 1.1);
    line(c, `M${-r} ${d + 2}q${r} ${-r * 0.49} ${2 * r} -1`, wash(C.paper, 0.52), 1.45);
  }
  c.restore();
}

function webbing(c: Pen, chick: boolean) {
  const web = new Path2D(chick ? chickWeb : duckWeb);
  const x = chick ? 330 : 190,
    y = chick ? 430 : 172;
  fill(c, web, mix(amber, C.paper, chick ? 0.51 : 0.38));
  c.save();
  c.clip(web);
  bloom(c, x, y + 34, 180, 114, C.proton, 0.48, 15);
  bloom(c, x - 38, y + 130, 95, 104, C.energy, 0.31, 25);
  bloom(c, x + 60, y + 212, 146, 43, rust, 0.18, 24);
  const rng = brushRandom(933);
  for (let i = 0; i < 64; i++) {
    const dx = rng() * 450 - 225;
    line(
      c,
      `M${x + dx * 0.24} ${y}q${dx * 0.55} ${92 + rng() * 93} ${dx} 291`,
      wash(i % 4 ? rust : C.paper, 0.11 + 0.19 * rng()),
      0.4 + rng()
    );
  }
  grain(c, web, 0.59);
  c.restore();
  line(c, web, rust, 2);
}

function duck(c: Pen) {
  claw(c, "M16 376Q5 392 19 406L32 387ZM182 428Q182 455 198 464L199 426ZM332 319L355 342Q355 324 342 310Z", true);
  const rear = "M190 94Q241 93 262 136Q259 147 241 136L198 130Z";
  claw(c, "M244 126Q272 139 275 160Q263 147 248 145Z", true);
  fill(c, rear, amber);
  line(c, rear, rust, 2);
  scales(c, 207, 108, 252, 136, 9, 6);
  const path = new Path2D(duckFoot);
  fill(c, path, amber);
  c.save();
  c.clip(path);
  bloom(c, 180, 150, 100, 122, C.proton, 0.8, 35);
  bloom(c, 208, 77, 21, 114, sepia, 0.48, 45);
  bloom(c, 205, 226, 15, 123, rust, 0.42, 84);
  bloom(c, 173, 127, 16, 134, C.paper, 0.55, 22);
  line(c, "M172 165Q99 242 76 291L21 380M187 182Q176 365 190 423M219 142L338 318", wash(gold, 0.76), 12);
  scales(c, 190, 0, 191, 135, 14, 10);
  scales(c, 168, 163, 29, 387, 14, 22);
  scales(c, 194, 177, 191, 432, 13, 23);
  scales(c, 223, 146, 338, 322, 12, 20);
  grain(c, path, 0.57);
  c.restore();
  line(c, path, rust, 2.3);
}

function chicken(c: Pen) {
  for (const d of [
    "M120 590Q93 621 79 654Q95 651 137 608Z",
    "M348 674Q344 711 379 745Q387 740 371 670Z",
    "M439 586Q476 633 499 639Q497 619 460 574Z",
    "M440 442Q457 454 459 489Q480 478 464 446L445 422Z",
  ])
    claw(c, d);
  const foot = new Path2D(chickFoot);
  fill(c, foot, mix(amber, C.paper, 0.43));
  c.save();
  c.clip(foot);
  bloom(c, 359, 269, 53, 116, C.proton, 0.38, 93);
  bloom(c, 366, 416, 142, 54, rust, 0.42, 24);
  bloom(c, 297, 468, 117, 187, C.proton, 0.32, 34);
  bloom(c, 446, 212, 46, 172, C.paper, 0.68, 25);
  const rand = brushRandom(64);
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 9; j++) {
      const x = 316 + j * 16 + (i % 2) * 8 + (345 - i * 12) * 0.32,
        y = 138 + i * 12 + rand() * 4;
      const scale = `M${x - 7} ${y - 3}l7 -4 7 4 0 7 -7 4 -7 -4Z`;
      fill(c, scale, wash(C.paper, 0.18 * rand()));
      line(c, scale, wash(C.paper, 0.19), 1.2);
    }
  }
  for (const [x, y, rx, ry] of [
    [350, 388, 49, 38],
    [285, 412, 26, 18],
    [211, 489, 22, 24],
    [149, 580, 19, 26],
    [321, 461, 28, 20],
    [332, 503, 26, 22],
    [335, 577, 23, 29],
    [353, 662, 23, 19],
    [411, 405, 25, 46],
    [406, 490, 26, 30],
    [443, 571, 23, 20],
  ]) {
    fill(c, oval(x, y + 5, rx, ry, -0.35), wash(rust, 0.21));
    bloom(c, x, y - 7, rx, ry, C.paper, 0.62, x);
    line(c, `M${x - rx} ${y}q2 ${ry} ${rx} ${ry}`, wash(rust, 0.44), 1.45);
  }
  scales(c, 375, 139, 329, 317, 27, 11);
  scales(c, 284, 393, 136, 601, 21, 17);
  scales(c, 322, 434, 354, 675, 21, 19);
  scales(c, 386, 432, 450, 581, 22, 12);
  grain(c, foot, 0.54);
  c.restore();
  line(c, foot, rust, 2.5);
  line(c, "M280 365Q366 327 399 410Q403 446 435 458M303 420Q327 440 362 430M312 543Q333 560 357 544", wash(rust, 0.64), 1.8);
}

function foot(c: Pen, chick: boolean) {
  const painting = cached(chick ? "chick" : "duck", () =>
    plate(560, 805, p => {
      p.translate(0, 44);
      webbing(p, chick);
      if (chick) chicken(p);
      else duck(p);
    })
  );
  c.drawImage(painting, 0, -44, 560, 805);
}

// Two lips close around the messenger before it can reach the web.
function interrupted(c: Pen, t: number, at: number, x: number, y: number, hold: number) {
  const arrive = ease(t, at, 0.68),
    shut = ease(t, at + 0.42, 0.53);
  faded(c, ease(t, at, 0.36) * hold, () => {
    c.translate(x, y);
    messenger(c, 0, -89 * (1 - arrive), 20);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.rotate(0.97 * (1 - shut));
      const lip = "M0 17C13 17 21 7 17 -3Q13 -18 24 -24Q36 -27 36 -11Q49 0 33 18Q36 35 12 34Q4 41 0 34";
      fill(c, lip, C.machine);
      line(c, lip, C.ink, 1.75);
      line(c, "M5 23Q19 24 26 8", C.water, 2);
      c.restore();
    }
  });
}

export function birds(c: Pen, t: number, m: Moments) {
  const duck = m("paddle", "鸭子的脚", "A duck's foot");
  const stop = m("paddle", "挡住了这个信号", "blocks that signal");
  const stays = m("paddle", "就留下了蹼", "so the webbing stays");
  const trial = m("paddle", "有人在小鸡的脚上", "Researchers blocked");
  const chick = m("paddle", "小鸡的脚上", "a chick's foot");
  const block = m("paddle", "也把它挡住", "blocked it");
  const result = m("paddle", "长出了鸭子一样的蹼", "was webbed");
  const growth = ease(t, result, 0.84);
  const lift = 8 * (1 - ease(t, duck, 1.3));
  c.save();
  c.translate(236, -23 + lift + 2 * Math.sin(t));
  c.scale(0.95, 0.95);
  c.translate(-186, 0);
  foot(c, false);
  c.restore();
  const web = ease(t, stays, 0.65);
  interrupted(c, t, stop, 169, 249, 1 - ease(t, trial, 0.45));
  say(c, tr("鸭子", "Duck"), 235, 452, { size: 26, weight: 600 });
  faded(c, ease(t, trial, 0.73), () => {
    c.save();
    c.translate(688, -137 + 2 * Math.sin(t + 0.43));
    c.scale(0.75, 0.75);
    c.translate(-318, 0);
    // Before differentiation the tissue fills the spaces all the way
    // to the rim. Let the three toes lengthen around what remains.
    faded(c, 1 - growth, () => {
      const bud = cached("webbed toes", () =>
        plate(480, 676, p => {
          p.translate(-120, 0);
          const shape = new Path2D(
            "M482 -20Q392 162 322 290C296 347 155 420 153 524C151 607 352 681 451 569Q484 506 436 376Q396 292 491 113L551 -20Z"
          );
          fill(p, shape, mix(amber, C.paper, 0.56));
          p.save();
          p.clip(shape);
          bloom(p, 368, 390, 142, 215, C.proton, 0.37, 22);
          bloom(p, 307, 564, 128, 74, C.energy, 0.32, 56);
          bloom(p, 441, 209, 45, 192, rust, 0.28, 66);
          bloom(p, 240, 463, 62, 117, C.paper, 0.44, 32);
          for (const [x, y, dx] of [
            [198, 523, 323],
            [318, 579, 363],
            [424, 535, 402],
          ]) {
            const ray = `M${dx} ${357 + (dx % 38)}Q${(dx + x) / 2} 436 ${x} ${y}`;
            line(p, ray, wash(sepia, 0.7), 38);
            line(p, ray, mix(gold, C.paper, 0.6), 34);
            for (let i = 0; i < 11; i++) {
              const d = i / 11;
              fill(p, oval(x + (dx - x) * d, y + (357 + (dx % 38) - y) * d, 4, 5), wash(rust, 0.29));
            }
          }
          grain(p, shape, 0.6);
          p.restore();
          line(p, shape, rust, 3);
        })
      );
      c.drawImage(bud, 120, 0, 480, 676);
    });
    faded(c, growth, () => foot(c, true));
    c.restore();
    interrupted(c, t, block, 633, 231, 1 - growth);
    say(c, tr("小鸡", "Chick"), 696, 452, { size: 26, weight: 600, alpha: ease(t, chick, 0.44) });
  });
  // One name with a second leader as the comparison becomes visible.
  faded(c, web, () => {
    const half = say(c, tr("蹼", "Webbing"), 443, 401, { size: 24, weight: 600 }) / 2 + 10;
    for (const [side, x, y, k] of [
      [-1, 280, 293, web],
      [1, 642, 258, growth],
    ]) {
      const elbow = side > 0 ? "L566 385" : "";
      const pointer = `M${443 + side * half} 400${elbow}L${x} ${y}`;
      drawn(c, pointer, 265, k, wash(C.paper, 0.83), 4);
      drawn(c, pointer, 265, k, C.ink, 1.6);
      faded(c, ease(k, 0.7, 0.3), () => {
        dot(c, x, y, 5, C.paper);
        dot(c, x, y, 3.2, C.ink);
      });
    }
  });
}
