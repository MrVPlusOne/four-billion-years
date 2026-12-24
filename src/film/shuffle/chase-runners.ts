// Silhouettes and folds after John Tenniel, Through the Looking-Glass
// (1871, public domain, Wikimedia Commons: Alice_queen2.jpg). Work in
// the engraving's coordinates, with the clasp of the hands as the pivot.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix } from "../kit";

const red = C.selfish, wine = mix(red, C.ink, .52), rose = mix(red, C.paper, .36);
const gold = mix(C.energy, C.paper, .27), ochre = mix(C.energy, C.ink, .51);
const skin = mix(C.proton, C.paper, .78), shadow = mix(C.proton, C.paper, .52);
const blue = mix(C.membrane, C.paper, .22), navy = mix(C.membrane, C.ink, .46);
const linen = mix(C.machine, C.paper, .6);
const black = mix(C.ink, wine, .15);

function ink(c: Pen, d: string, color: string, weight = 5) {
  fill(c, d, color);
  line(c, d, black, weight);
}

function coat(c: Pen, d: string, color: string, x: number, y: number, width: number) {
  const shape = new Path2D(d);
  fill(c, shape, color);
  c.save();
  c.clip(shape);
  bloom(c, x, y, width, 83, C.paper, .35, 33);
  bloom(c, x, y + 122, width * 1.5, 75, C.ink, .32, 14);
  grain(c, shape, .58);
  c.restore();
  line(c, d, black, 6);
}

function alice(c: Pen) {
  // Far sleeve and the hand in the Queen's.
  ink(c, "M669 365Q747 407 842 397Q864 397 884 404L930 421Q970 421 978 447L946 470Q920 451 893 444Q879 438 873 424Q759 456 702 435L643 421Z", skin);
  fill(c, "M687 424L872 423Q761 457 687 424", shadow);
  coat(c, "M376 296Q501 222 584 333L679 359Q733 377 726 435L682 425L661 441L618 425Q523 460 429 445L331 395Z", blue, 512, 329, 155);
  line(c, "M653 361Q696 391 680 428M669 366Q710 393 693 428", navy, 5);
  // The skirts fly clear of the stockings. The white pinafore turns
  // under at the hem, exposing the darker back of the folds.
  coat(c, "M420 385C322 254 146 288 87 337Q80 362 117 392Q108 414 155 458L175 531Q218 610 259 623Q286 616 311 571Q381 549 436 483L520 449Z", blue, 228, 338, 165);
  fill(c, "M112 353Q161 387 182 478Q179 375 112 353M174 426Q233 553 340 540L279 603Q235 566 174 426M271 462Q317 477 421 449Q345 509 271 462", navy);
  line(c, "M101 336Q127 372 140 377C184 411 157 522 251 603M121 325Q164 362 175 408M204 473Q227 536 281 561M281 525L358 531", linen, 5);
  ink(c, "M405 365L457 333L521 415C464 463 396 462 345 512L322 505L312 523L284 514L270 493L257 494L260 467L248 453L251 433L233 419L238 397Q289 412 319 398L393 431L424 423Z", C.paper);
  fill(c, "M271 444Q319 476 385 467L324 489L281 476M367 409L424 421L421 391L478 426L408 439", linen);
  line(c, "M261 415Q266 497 311 506M323 419L408 448M288 458Q323 474 368 475", C.machine, 3);
  line(c, "M166 389Q199 472 269 520M169 387Q230 475 265 483M215 330Q295 300 349 366", navy, 3);
  // Alice's outline from the forehead to the collar.
  ink(c, "M553 328L587 189Q644 148 678 206L689 267L708 300L693 306L696 316L688 321L690 331L684 336Q697 361 675 360L637 356L574 389Z", skin);
  fill(c, "M555 329L597 319L633 356L577 380M680 308L688 285L693 305M643 276L685 248L681 264Z", shadow);
  line(c, "M651 277Q671 275 681 265M654 261L676 252M679 330L690 321L683 321", black, 5);
  dot(c, 674, 276, 6, black);
  // Hair, ribbon and flyaways.
  coat(c, "M680 233C668 188 625 207 581 295Q578 347 517 337C542 284 503 246 457 250Q407 225 360 262Q351 246 390 221L324 218Q358 211 401 169Q358 140 309 172C330 126 421 136 466 149Q443 123 392 117Q477 98 563 155C628 193 676 162 680 233Z", gold, 452, 185, 124);
  line(c, "M324 174C398 109 464 210 569 219M355 197C453 149 470 250 565 237M389 227Q464 187 546 267M447 141Q501 157 570 196M488 259Q551 267 538 317M588 248Q626 198 651 202", ochre, 4);
  line(c, "M607 174Q580 210 568 299", navy, 16);
  ink(c, "M611 293Q606 268 590 282Q580 298 602 315L614 312", skin, 4);
  line(c, "M594 299Q596 283 605 299", shadow, 4);
  ink(c, "M547 339L577 389L631 361Q610 403 564 408L524 352Z", C.paper, 4);

  // Bent arm, little fist and puff sleeve.
  ink(c, "M388 304Q408 261 456 286Q457 329 482 391L514 389Q549 382 554 400L556 422Q554 429 545 421Q548 435 537 430L525 422Q534 445 520 439L505 424Q472 434 458 411Q415 360 388 304Z", skin);
  fill(c, "M395 313L429 319Q439 364 477 420Q451 413 395 313", shadow);
  line(c, "M501 421L517 412L537 428M515 403L547 423M531 396L552 412", black, 3);
  ink(c, "M379 292Q387 248 455 262Q510 266 507 331L477 348Q469 300 444 287Q412 283 386 316Z", blue);
  line(c, "M447 276L476 309M477 279L492 309", linen, 5);
}

function queen(c: Pen) {
  // The three carved rings of a chess piece.
  coat(c, "M1160 541Q1062 540 1044 584L1012 674Q1079 738 1174 712L1201 616Z", red, 1119, 582, 65);
  for (const [x, y, w, h] of [[922, 679, 84, 185], [988, 652, 61, 158], [1057, 623, 47, 144]]) {
    c.save();
    c.translate(x, y);
    c.rotate(-.44);
    c.scale(w / 80, h / 167);
    coat(c, "M0-167C94-165 110 161 0 167C-108 168-105-158 0-167Z", red, -15, -72, 61);
    fill(c, "M-48-124Q-87 66-12 162Q-114 136-48-124", wine);
    line(c, "M-44-131Q-95 25-26 145M-30-137Q-65-6-18 119", gold, 5);
    line(c, "M27-135Q97 22 34 136", wine, 12);
    c.restore();
  }
  coat(c, "M1304 429Q1169 469 1104 544Q1139 551 1198 582L1181 609Q1147 629 1169 705L1185 749C1240 745 1336 662 1360 644Q1406 607 1350 560C1432 555 1452 492 1381 463Z", red, 1261, 496, 142);
  fill(c, "M1121 531L1373 553L1344 562L1390 615L1327 589L1234 706L1269 625Z", wine);
  line(c, "M1127 531L1354 555M1210 593L1391 608M1194 739Q1242 685 1225 607M1182 735Q1227 697 1208 626", gold, 6);
  // Red Queen in profile, veil and crown.
  ink(c, "M1313 455L1315 311L1466 290L1477 332L1465 343L1493 374L1468 381L1475 403L1460 428L1455 450L1445 457L1387 421L1375 469Z", skin);
  fill(c, "M1311 439L1355 358L1432 439L1386 421L1376 467M1460 385L1466 349L1476 377", shadow);
  line(c, "M1419 339L1463 348L1470 340M1439 394Q1453 406 1474 402M1438 402L1467 412", black, 5);
  dot(c, 1455, 355, 6, black);
  coat(c, "M1327 226Q1266 250 1292 320L1316 367Q1363 393 1421 320Q1511 334 1494 285Z", wine, 1330, 251, 61);
  for (let i = 0; i < 4; i++) line(c, `M${1294 + 15 * i} 273l49 62m-44 ${-26 + i * 9}l63 -44`, rose, 3);
  ink(c, "M1330 239L1350 122L1382 199L1420 146L1436 218L1488 171L1491 236L1550 199L1495 288Z", C.energy);
  line(c, "M1339 224L1490 268M1346 211L1493 255", wine, 9);
  line(c, "M1437 211L1457 125", black, 19);
  line(c, "M1437 211L1457 125", gold, 10);
  ink(c, "M1411 102C1426 49 1518 74 1510 120C1503 175 1403 166 1411 102Z", red);
  line(c, "M1424 102Q1450 76 1479 95M1333 239L1488 283", gold, 7);
  for (let i = 0; i < 5; i++) dot(c, 1352 + i * 32, 222 + 9 * i, 8, red);
  ink(c, "M1295 427L1383 453L1377 488L1262 453Z", C.paper);

  // The rod terminates in a trefoil. The glove encloses it.
  line(c, "M1307 731L1584 313", black, 19);
  line(c, "M1307 731L1584 313", C.energy, 10);
  for (const [x, y] of [[1576, 304], [1606, 292], [1611, 326]]) {
    dot(c, x, y, 22, black);
    dot(c, x, y, 17, gold);
  }
  ink(c, "M1354 591L1386 599Q1395 585 1410 592L1426 601Q1434 607 1428 618Q1432 627 1421 636Q1420 645 1407 648Q1388 666 1350 654Z", C.paper);
  line(c, "M1384 602L1411 624M1378 615L1404 637M1374 632L1394 647M1403 607L1428 618", C.inkSoft, 4);
  coat(c, "M1201 745Q1236 682 1214 590L1355 592Q1386 632 1359 663Z", red, 1245, 603, 63);
  line(c, "M1229 603L1347 608M1239 648L1344 635M1232 706L1341 655", rose, 5);
  // Clasp and far arm.
  ink(c, "M968 445Q960 472 947 482Q924 478 915 459L941 445Z", linen, 4);
  ink(c, "M1002 400Q972 397 944 410L914 430Q914 454 949 454L996 450Z", C.paper, 4);
  ink(c, "M912 434Q923 442 932 457Q934 465 923 462L893 444", skin, 4);
  line(c, "M940 462L954 464M938 470L950 472", C.inkSoft, 3);
  coat(c, "M977 391L1076 387Q1084 345 1143 367L1161 407Q1267 395 1294 469L1257 509Q1195 509 1154 457L980 451Z", red, 1086, 391, 87);
  line(c, "M999 393L1001 449M1081 390L1091 446M1154 400L1141 449M1208 413L1192 476", gold, 8);
}

// One stride, clockwise from heel contact. The ankle moves back along
// the ground before it folds up under the skirt and swings through.
function step(phase: number) {
  const poses = [[104, 920, 0], [0, 920, 0], [-106, 899, .28], [-213, 806, 1.08],
    [-237, 701, 1.42], [-132, 676, 1.1], [45, 776, .62], [165, 866, -.13]];
  const index = (phase % 1) * poses.length, j = Math.floor(index), t = index - j;
  return poses[j].map((v, i) => {
    const prev = poses[(j + 7) % 8][i], next = poses[(j + 1) % 8][i], end = poses[(j + 2) % 8][i];
    return v + .5 * t * (next - prev + t * (2 * prev - 5 * v + 4 * next - end + t * (3 * (v - next) + end - prev)));
  });
}

function leg(c: Pen, phase: number, x: number, hip: number, child: boolean, far: boolean) {
  const [dx, ankle, turn] = step(phase), dy = ankle - hip;
  // Solve for the forward knee. The boot conceals the ankle joint.
  const bend = Math.sqrt(Math.max(0, 176 ** 2 / (dx * dx + dy * dy) - .25));
  const kx = dx / 2 + bend * dy, ky = dy / 2 - bend * dx;
  const wool = child ? far ? linen : C.paper : far ? wine : red;
  c.save();
  c.translate(x, hip);
  const path = new Path2D();
  path.moveTo(0, 0);
  path.lineTo(kx, ky);
  path.lineTo(dx, dy);
  line(c, path, black, 63);
  line(c, path, wool, 52);
  c.save();
  c.translate(kx, ky);
  c.rotate(Math.atan2(kx - dx, dy - ky));
  const length = Math.hypot(dy - ky, dx - kx);
  for (let y = 1; y < length - 10; y += 31) {
    if (child) line(c, `M-25 ${y}q20 6 50 0`, navy, 9);
    else line(c, `M-25 ${y}l25 21l25 -21`, rose, 4);
  }
  c.restore();
  c.translate(dx, dy);
  c.rotate(turn);
  ink(c, "M-26-14Q-13-6 16-11L41 7Q66 18 82 21Q96 26 93 42Q85 57 38 54L-32 52Q-37 7-26-14Z", black);
  fill(c, "M-23-6L19-10L26-4L3 14L-15 9Z", wool);
  line(c, "M10 2L40 5M67 27L83 30", child ? linen : gold, 5);
  c.restore();
}

export function runners(c: Pen, phase: number) {
  const a = phase * 2 * Math.PI;
  const bob = -21 + 21 * Math.sin(2 * a);
  const body = cached("runners", () => plate(510, 278, ctx => {
    ctx.scale(.3, .3);
    ctx.save();
    ctx.translate(934, 438);
    ctx.rotate(-.18);
    ctx.translate(-934, -438);
    alice(ctx);
    ctx.restore();
    queen(ctx);
  }));
  c.save();
  c.translate(4 * Math.cos(a), 0);
  leg(c, phase + .5, 257, 627 + bob, true, true);
  leg(c, phase, 257, 627 + bob, true, false);
  leg(c, phase + .54, 957, 631 + bob, false, true);
  leg(c, phase + .04, 957, 631 + bob, false, false);
  c.translate(0, bob);
  // The long pennant of the mantle is the only part streaming past
  // the two of them. Its root is tucked under the Queen's far sleeve.
  const wave = 26 * Math.cos(a);
  const mantle = `M1323 461C905 201 533 ${-11 + wave} 99 ${126 + wave}Q279 ${99 + wave} 543 311Q342 257 229 375C431 301 549 473 793 389Q983 330 1265 484Z`;
  ink(c, mantle, wine);
  fill(c, `M1294 445C905 199 533 ${-11 + wave} 99 ${126 + wave}Q418 ${66 + wave} 882 359Z`, red);
  line(c, `M1290 451C898 208 533 ${-3 + wave} 119 ${124 + wave}`, gold, 5);
  line(c, `M1065 353Q727 ${175 + wave} 407 145M769 314Q606 ${224 + wave} 539 219`, rose, 3);
  c.drawImage(body, 0, 0, 1700, 278 / .3);
  c.restore();
}
