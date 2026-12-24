// Profile traced on the 1791 × 672 NMFS plate Balaena_mysticetus_NOAA.jpg
// (1987). White tail stock and mottling after Vicki Beaver's aerial photograph
// Bowhead_Whale_NOAA.jpg. Both public domain, via Wikimedia Commons.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, lerp, mix, wash } from "../kit";

const { sin, cos } = Math;
const sea = mix(C.membrane, C.reporterA, .66), deep = mix(sea, C.ink, .68);
const ice = mix(C.reporterA, C.water, .72), frost = mix(ice, C.card, .67);
const slate = mix(C.machine, deep, .53), black = mix(C.ink, deep, .26);

function skin(c: Pen) {
  c.scale(.5, .5);
  c.translate(0, -100);
  const body = new Path2D(`M34 477C88 454 111 351 151 352Q135 350 145 334Q151 325 145 315
    Q188 321 234 341C348 293 556 189 757 145C975 99 1165 154 1334 168
    C1356 170 1366 150 1412 164C1490 185 1622 235 1677 266Q1727 296 1734 336
    Q1736 350 1715 361C1545 458 1455 457 1250 489C1080 514 802 503 619 467
    C475 435 347 398 245 382Q113 486 34 477Z`);
  const r = brushRandom(891);
  fill(c, body, slate);
  c.save();
  c.clip(body);
  bloom(c, 1047, 375, 596, 197, black, .96, 23);
  bloom(c, 714, 427, 446, 127, C.ink, .78, 48);
  bloom(c, 1544, 374, 319, 113, black, .94, 72);
  bloom(c, 941, 116, 427, 76, ice, .57, 32);
  bloom(c, 925, 275, 358, 91, slate, .57, 233);
  bloom(c, 864, 315, 219, 48, deep, .4, 171);
  bloom(c, 1361, 169, 279, 72, C.machine, .76, 13);
  bloom(c, 304, 346, 142, 63, deep, .85, 6);
  fill(c, "M235 342Q667 121 982 85L1550 128L1778 309Q1362 162 1270 192Q920 123 692 216T235 342", wash(ice, .18));
  fill(c, "M247 379Q557 388 723 439Q813 478 1124 488L965 548L318 472Z", wash(sea, .22));
  // The high arch above the lower jaw and the white chin marked with
  // dark hair follicles are characteristic even on the distant animal.
  const lips = "M1734 336Q1664 273 1633 265Q1570 243 1444 261C1272 271 1353 387 1237 396";
  fill(c, lips + "Q1401 349 1631 382Z", black);
  bloom(c, 1407, 399, 205, 37, slate, .74, 5);
  fill(c, "M1509 255Q1605 254 1627 301Q1645 326 1611 381L1602 419L1752 363L1731 299L1555 240Z", frost);
  fill(c, "M1737 337Q1667 273 1633 265Q1566 244 1486 258L1468 203L1766 274Z", slate);
  fill(c, "M1607 378Q1695 390 1748 339L1705 398L1602 420Z", wash(C.machine, .52));
  for (let i = 0; i < 11; i++) {
    const x = 1614 + i * 10;
    dot(c, x, 381 - i * i * .21 + 2 * r(), 2.1 + 1.8 * r(), black);
  }
  fill(c, `M218 385Q263 362 275 320L307 309L302 317L331 315Q309 331 327 345L343 349
    L330 354L359 376L338 377L392 422L343 412L358 424L260 394Z`, mix(C.machine, ice, .6));
  line(c, "M250 347Q358 309 518 309M271 355Q399 321 537 336", wash(ice, .44), 5);
  for (let i = 0; i < 2150; i++) {
    const x = 242 + r() * 1469, y = 113 + r() * 362;
    const l = 2 + 18 * r() ** 3;
    line(c, `M${x} ${y}q${l / 2} -2 ${l} ${(x - 962) * .0005 * l}`,
      wash(i % 3 ? C.ink : ice, .06 + .24 * r()), .9 + r() * 3);
  }
  // Short cuts follow the curve of the belly, away from the lit back.
  for (let i = 0; i < 92; i++) {
    const x = 485 + i * 6.2, y = 414 + (x - 461) * .11 + 38 * r();
    line(c, `M${x} ${y}q-47 -19 -59 ${-49 - r() * 32}`, wash(ice, .19 * r()), 1.62);
  }
  // Scratches catch the light in small groups.
  for (const [x, y] of [[1454, 211], [895, 282], [638, 296], [423, 377], [1172, 206]]) {
    for (let i = 0; i < 5; i++)
      line(c, `M${x + i * 6} ${y + r() * 15}q-13 17 -37 ${18 + r() * 15}`, wash(frost, .23), 1.55);
  }
  line(c, "M439 252Q757 118 955 137T1331 174M1361 173Q1389 151 1500 204", wash(frost, .58), 10);
  line(c, "M712 179Q848 135 1015 147M1172 171Q1289 194 1358 172", wash(ice, .54), 3.5);
  fill(c, "M1321 429Q1486 386 1609 382Q1508 393 1321 429M346 387Q571 440 695 453Q575 446 346 387", wash(ice, .28));
  grain(c, body, .42);
  c.restore();
  line(c, body, black, 3);
  line(c, lips, black, 8);
  line(c, "M1249 401C1342 391 1283 277 1444 266Q1495 260 1545 260", wash(ice, .56), 3.8);
  line(c, "M1245 408C1319 401 1305 346 1359 311M1204 365Q1253 397 1290 365", wash(slate, .84), 3);
  fill(c, "M1264 337Q1285 319 1302 335Q1291 349 1264 337", mix(slate, C.machine, .54));
  dot(c, 1284, 335, 10, C.ink);
  dot(c, 1288, 332, 3, frost);
  line(c, "M1253 335Q1282 309 1307 333M1265 348Q1288 357 1304 343", black, 5);
}

function flipper(c: Pen) {
  c.scale(.5, .5); c.translate(-1006, -374);
  const fin = new Path2D("M1219 417C1181 463 1158 559 1063 621Q1031 638 1037 609L1030 503C1030 446 1116 433 1172 403Q1207 392 1219 417");
  fill(c, fin, slate);
  c.save();
  c.clip(fin);
  bloom(c, 1137, 548, 145, 82, black, .92, 23);
  bloom(c, 1064, 470, 30, 67, C.machine, .67, 9);
  for (let i = 0; i < 14; i++)
    line(c, `M${1199 - i * 5} 435q-54 87 -${91 + i * 2} ${151 - i * 6}`, wash(ice, .15), 1.5);
  grain(c, fin, .45); c.restore();
  line(c, "M1219 417C1181 463 1158 559 1063 621Q1031 638 1037 609L1030 503C1030 446 1116 433 1172 403", black, 4);
  line(c, "M1037 512Q1028 454 1150 418", wash(ice, .43), 5);
}

/** Pitch comes from the dive. The tail beat travels down the narrowing stock. */
export function bowhead(c: Pen, t: number, x: number, y: number, length: number, pitch = 0) {
  c.save(); c.translate(x, y); c.rotate(pitch); c.scale(length / 850, length / 850);
  c.translate(-442, -120);
  const body = cached("bowhead", () => plate(884, 220, skin)), k = body.width / 884;
  const beat = (x: number) => {
    const u = clamp(1 - x / 442);
    return 39 * u * u * sin(t * 1.24 - u * 2.3);
  };
  c.drawImage(body, 442 * k, 0, 442 * k, body.height, 442, 0, 442, 220);
  for (let x = 0; x < 442; x += 26) {
    const y = beat(x);
    c.save(); c.transform(1, (beat(x + 26) - y) / 26, 0, 1, x, y);
    c.drawImage(body, x * k, 0, 28 * k, body.height, 0, 0, 28, 220);
    c.restore();
  }
  c.translate(594, 158); c.rotate(.092 * sin(t * 1.24 - .5));
  c.drawImage(cached("bowhead fin", () => plate(120, 136, flipper)), -91, -21, 120, 136);
  c.restore();
}

function ocean(c: Pen) {
  const r = brushRandom(211);
  const field = new Path2D("M0 0H1130V540H0Z");
  fill(c, field, deep);
  for (let i = 0; i < 11; i++) {
    const x = i * 114;
    bloom(c, x, 173, 186, 192 + r() * 90, sea, .62, 51 + i);
    bloom(c, x, 28, 252, 134 + r() * 65, ice, .49, 142 + i);
    bloom(c, x, 533, 212, 80 + r() * 99, black, .52, i + 64);
  }
  bloom(c, 674, 76, 255, 162, ice, .66, 97);
  bloom(c, 694, 16, 115, 52, frost, .97, 79);
  fill(c, "M617 0L717 0L496 490L281 462Z", wash(frost, .08));
  fill(c, "M708 0L759 0L699 310L609 385Z", wash(ice, .12));
  for (let i = 0; i < 56; i++) {
    const x = 584 + r() * 230, w = 3 + 54 * r() ** 2, dx = (x - 940) * .9;
    fill(c, `M${x} 0h${w}l${dx + w} 541h${-2 * w}Z`, wash(frost, .011 + r() * .044));
  }
  // Jagged submerged faces of the floes on either side of the lead.
  for (const side of [-1, 1]) {
    c.save(); c.translate(side === -1 ? 622 : 745, -5); c.scale(side, 1);
    for (let x = -12, i = 0; x < 640; i++) {
      const y = 20 + r() * 39 + Math.min(x * .13, 43), d = 52 + r() * 173;
      const slab = new Path2D(`M${x} -12l${d * .13} ${y - 12}l${d * .2} 16l${d * .19} -3l${d * .25} ${24 * r()}l${d * .23} -13V-12Z`);
      fill(c, slab, mix(ice, sea, r() * .38));
      c.save(); c.clip(slab);
      bloom(c, x + d, y, d * .72, y * .84, deep, .46, 7 + i);
      fill(c, `M${x} -10l${d} 12l${-d * .53} ${y * .5}l${-d * .31} -5L${x} ${y}Z`, wash(frost, .77));
      fill(c, `M${x} ${y}l${d * .46} ${-y * .56}l${d * .13} ${y}H${x}Z`, wash(deep, .24));
      for (let j = 0; j < 24; j++) {
        const u = x + r() * d, v = y * r() + 2;
        fill(c, `M${u} ${v}l${-11 - r() * 40} ${2 + r() * 6}l${r() * 34} ${r() * 13}Z`,
          wash(j % 4 ? frost : deep, .14 + r() * .34));
      }
      line(c, `M${x} ${y - 33}l${d * .5} 12l${d * .5} -8`, wash(frost, .71), 2.5);
      c.restore();
      line(c, slab, wash(deep, .43), 1.1);
      x += d * (.52 + r() * .46);
    }
    c.restore();
  }
  for (let i = 0; i < 149; i++) {
    const x = 1120 * r(), y = r() ** 3 * 109;
    line(c, `M${x} ${y}l${r() * 77} ${(r() - .5) * 5}`, wash(frost, r() * .66), 1 + r() * 4);
  }
  for (let i = 0; i < 9; i++)
    bloom(c, i * 129, 512, 184, 81 + r() * 54, deep, .64, 129 + i);
  grain(c, field, .31);
}

export function arctic(c: Pen, t: number, shift: number, dark: number) {
  c.drawImage(cached("pack ice", () => plate(1130, 540, ocean)), -shift * 170, 0, 1130, 540);
  faded(c, dark, () => {
    c.fillStyle = deep; c.fillRect(0, 0, 960, 540);
  });
  const r = brushRandom(480);
  for (let i = 0; i < 179; i++) {
    const u = r(), x = 1250 * r() - 35 - lerp(70, 206, u) * shift + 8 * cos(t * .25 + i);
    const y = (r() * 580 + t * (2 + 2 * u)) % 580 - 20;
    dot(c, x, y, .45 + 1.44 * u, wash(frost, .13 + r() * .48));
  }
}
