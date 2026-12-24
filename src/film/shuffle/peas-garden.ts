// A still garden plate. The path and the poles lead back into the cloister.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, say, wash } from "../kit";
import { earth, flower, spray } from "./peas-plant";

const roof = mix(C.selfish, C.energy, .3), slate = mix(C.machine, C.ok, .26);
const lawn = mix(C.ok, C.energy, .37);
const stone = mix(earth, C.paper, .64);

function abbey(c: Pen) {
  function masonry(d: string, color: string) {
    const p = new Path2D(d);
    fill(c, p, color);
    c.save(); c.clip(p);
    bloom(c, 201, 238, 322, 68, earth, .24, 292);
    bloom(c, 272, 97, 148, 46, C.card, .27, 81);
    grain(c, p, .76);
    c.restore(); line(c, p, wash(earth, .72), 1.2);
  }
  function arch(x: number, y: number, w: number, h: number) {
    c.save(); c.translate(x, y); c.scale(w / 16, h / 52);
    const p = "M-8 0V-34Q-8 -45 0 -52Q8 -45 8 -34V0Z";
    line(c, p, wash(earth, .52), 5); line(c, p, stone, 3);
    fill(c, p, mix(slate, C.ink, .23));
    line(c, "M0 -1V-37M-8 -21H8M-8 -36Q0 -43 8 -36", stone, 1.65);
    c.restore();
  }
  masonry("M-10 136L234 147V265H-10Z", stone);
  masonry("M-20 96L218 112L255 155L-12 142Z", mix(roof, C.paper, .18));
  for (let i = 0; i < 6; i++) {
    const x = 12 + i * 36;
    arch(x, 209, 14, 47 - i);
    line(c, `M${x + 14} 146v91`, wash(earth, .38), 3);
  }
  masonry("M179 236V126L271 133V236Z", mix(earth, C.paper, .43));
  masonry("M171 127L228 59L341 79L273 136Z", mix(roof, C.paper, .21));
  for (let i = 0; i < 23; i++) {
    const x = 176 + i * 4.3;
    line(c, `M${x} ${127 + i * .28}l${54 + .62 * i} ${-65 + i * .54}`, wash(earth, .28), .86);
  }
  masonry("M267 242V134L341 75L410 151V254Z", mix(C.paper, C.energy, .19));
  masonry("M261 139L342 66L417 152L405 148L341 78L269 139Z", roof);
  line(c, "M342 72V48M335 56H349", earth, 1.65);
  for (const x of [207, 239]) arch(x, 207, 18, 62);
  for (const x of [308, 337, 366]) arch(x, 206, 17, x === 337 ? 73 : 58);
  line(c, "M279 132V222M394 146V223M266 215L406 222", stone, 5);
  dot(c, 339, 115, 11, stone); dot(c, 339, 115, 8.5, slate);
  for (let i = 0; i < 4; i++) {
    c.save(); c.translate(339, 115); c.rotate(i * Math.PI / 4);
    line(c, "M-8 0H8", stone, 1.5); c.restore();
  }
  masonry("M108 211V74L134 63L173 78V221Z", mix(stone, C.paper, .46));
  masonry("M108 74L135 67V210H108Z", mix(earth, C.paper, .41));
  masonry("M103 74Q134 54 135 8Q140 51 179 79L134 69Z", slate);
  line(c, "M135 5V31M109 105L134 100L172 108", earth, 1.45);
  for (const x of [121, 147, 161]) arch(x, 99, 7, 19);
  arch(153, 173, 14, 44);
  masonry("M-10 207L478 223L967 198V305H-10Z", stone);
  line(c, "M0 207L478 223L960 198", roof, 7);
  for (let i = 0; i < 26; i++) arch(i * 38 + 5, 266, 23, 35 + 2 * Math.abs(13 - i));
}

function foliage(c: Pen, u: number, y: number, h: number, k: number, j: number, random: () => number) {
  const a = random(), b = random();
  const v = u + (random() - .5) * 89 * k, w = y - b * h;
  const ink = b + a * .56 > 1.1 ? lawn : a > .53 ? C.ok : mix(slate, C.ink, .14);
  bloom(c, v, w, k * 24, k * 19, ink, .81, 3 + j);
  c.save(); c.translate(v, w); c.rotate(random() * 3); c.scale(k, k);
  fill(c, "M-17 0Q-7 -24 20 1Q-4 18 -17 0", wash(j % 2 ? C.paper : C.ink, .25));
  line(c, "M-15 0Q-6 3 14 1", wash(C.paper, .47), 1.2);
  if (j % 9 === 0) {
    dot(c, 0, 2, 5, C.paper); dot(c, -3, -3, 3.5, mix(C.selfish, C.paper, .64));
  }
  c.restore();
}

function bed(c: Pen, side: number, index: number, random: () => number) {
  const slope = side * (.74 + index * 1.35);
  const x = (y: number) => 485 + slope * (y - 226);
  fill(c, `M${x(254) - 9} 254L${x(254) + 9} 254L${x(569) + 67} 569H${x(569) - 67}Z`, mix(earth, C.ink, .12));
  for (let y = 257; y < 605; y += (y - 206) * .097) {
    const u = x(y), k = (y - 208) / 338;
    if (u < -175 || u > 1135) break;
    const h = (106 + 76 * random()) * k;
    line(c, `M${u} ${y}l${-8 * side * k} ${-h - 83 * k}`, earth, k * 4.5);
    for (let j = 0; j < 35; j++) {
      foliage(c, u, y, h, k, j, random);
    }
  }
}

function background() {
  return cached("abbey-garden", () => plate(960, 540, c => {
    const random = brushRandom(2917);
    fill(c, "M0 0H960V540H0Z", C.paper);
    for (let i = 0; i < 24; i++) {
      bloom(c, 630 * random() - 74, 198 * random() - 32, 160, 72, C.membrane, .067, i + 12);
    }
    for (let i = 0; i < 105; i++) {
      const x = random() * 960;
      bloom(c, x, 247 - Math.cos(x / 66) * 11, 18 + random() * 60, 42 + random() * 57, slate, .16, 101 + i);
    }
    abbey(c);
    for (const [x, y, s] of [[19, 135, 57], [68, 169, 35], [425, 172, 27], [525, 195, 28], [846, 206, 31], [936, 152, 49]]) {
      line(c, `M${x - 5} 300L${x} ${y}`, earth, 5);
      for (let i = 0; i < 44; i++) {
        const v = random(), u = random();
        bloom(c, x + s * (v - .5) * 1.68, y + s * (u - .43) * 2.28, 10 + s * .33, 10 + s * .5,
          u + v < .7 ? lawn : u + v < 1.1 ? C.ok : slate, .3, 200 + i);
      }
    }
    fill(c, "M0 245Q490 232 960 246V540H0Z", mix(C.energy, C.paper, .71));
    for (let i = 0; i < 77; i++) {
      bloom(c, random() * 960, 274 + random() * 265, 23 + 56 * random(), random() * 12 + 2, earth, random() * .24, 51 + i);
    }
    for (let i = 0; i < 920; i++) {
      const x = random() * 960, y = 263 + random() * 278, r = (y - 223) / 250;
      line(c, `M${x} ${y}l${r * random() * 9} -.4`, wash(earth, random() * .56), r * 1.3);
    }
    // An anonymous, distant black habit on the path. No portrait.
    fill(c, "M462 335L563 342L537 348L463 340Z", wash(earth, .26));
    const habit = "M480 246C472 230 482 228 485 228C492 228 496 234 491 245L495 248Q505 250 505 258L508 273Q508 280 499 283C498 310 503 326 507 336Q495 341 488 338Q481 342 470 338L462 337Q469 310 470 284L463 279Q460 269 466 254Q468 250 477 248Z";
    fill(c, habit, C.ink);
    fill(c, "M472 250Q485 243 498 252L486 270Q476 263 472 250M468 335Q477 300 476 288L478 326ZM491 300L498 337L493 333Z", wash(C.paper, .12));
    line(c, "M473 251Q476 260 486 267L495 254M470 283Q485 287 499 283M483 298L481 329", wash(C.paper, .3), 1.1);
    for (const side of [-1, 1]) {
      for (let i = 3; i >= 0; i--) bed(c, side, i, random);
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .19);
  }));
}

export function garden(c: Pen, wind: number, name: number, count: number) {
  c.drawImage(background(), 0, 0, 960, 540);
  spray(c, -26, 542, -.35 + wind, 1.19);
  spray(c, 960, 570, .73 + wind, 1.27, -1);
  line(c, `M36 517Q28 421 74 ${431 + wind * 80}M910 511Q866 448 832 ${456 + wind * 87}`, C.ok, 5);
  flower(c, 74, 431 + wind * 80, .4);
  flower(c, 832, 456 + wind * 87, .33);
  say(c, tr("孟德尔", "Gregor Mendel"), 690, 62, { size: 38, weight: 650, alpha: name });
  say(c, tr("两万多株豌豆", "20,000+ pea plants"), 690, 114, { size: 29, weight: 620, color: mix(C.ok, C.ink, .4), alpha: count });
}
