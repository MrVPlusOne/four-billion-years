// Anopheles punctipennis. Traced on Samuel Paul Galick's CC0 photograph at 1024 × 768.
// https://www.inaturalist.org/photos/490401651
// Unfold the two wings at their roots and lift the feet off the ground.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../../sims/illustration";
import { wash } from "../../kit";

const black = "#140f1c", brown = "#472332", bronze = "#b3613c", straw = "#ffd484";
const shell = "#fff3c8", sky = "#99dfec";

export function mosquito(c: Pen) {
  c.save();
  c.rotate(-.55);
  c.scale(.82, .82);
  c.translate(-709, -466);
  // Two far legs disappear behind the thorax.
  c.save();
  c.translate(661, 316);
  c.rotate(-.837);
  c.translate(-661, -316);
  leg(c, "M661 316Q690 304 712 297L728 416Q766 464 835 506", 5, true);
  c.restore();
  leg(c, "M603 328L540 254L429 219Q355 175 339 158", 5, true);
  wing(c, .381, true);
  body(c);
  // The long hind tibiae turn at the two knees just in front of the abdomen.
  c.save();
  c.translate(506, 190);
  c.rotate(.78);
  c.translate(-506, -190);
  leg(c, "M506 190Q434 226 396 232C291 242 144 249 135 173", 4.8, true);
  leg(c, "M505 201Q431 251 390 258C262 291 136 314 27 285", 5);
  line(c, "M505 201Q432 249 388 258M506 190Q433 225 395 232", black, 7);
  line(c, "M390 258L398 256M396 232L404 230", shell, 5);
  c.restore();
  leg(c, "M585 314L567 264L498 197M609 298L569 236L506 190", 5.3);
  dot(c, 498, 197, 4.6, black);
  dot(c, 506, 190, 4.3, black);
  line(c, "M496 197L499 194M504 189L507 187", straw, 2.8);
  wing(c, .206, false);
  head(c);
  // The closest legs are thrown forward and back as the needle hits.
  leg(c, "M598 322Q572 303 545 273L443 260", 6);
  leg(c, "M443 260Q317 184 250 102", 4.4);
  c.save();
  c.translate(620, 317);
  c.rotate(-.512);
  c.translate(-620, -317);
  leg(c, "M620 317L602 349Q642 351 702 360L763 484", 6.8);
  const rand = brushRandom(301);
  for (let i = 0; i < 26; ++i) {
    const t = rand(), x = 702 + 61 * t, y = 360 + 124 * t;
    fill(c, `M${x} ${y}l${-4 - rand() * 3} ${-5 - rand() * 3}L${x} ${y + 3}Z`, wash(black, .58));
  }
  leg(c, "M763 484C840 603 828 623 806 659", 3.8);
  for (const [x, y] of [[602, 349], [702, 360], [763, 484]]) {
    dot(c, x, y, 4.2, black);
    dot(c, x - .5, y - .4, 2.95, bronze);
    dot(c, x - 1, y - 1.2, 1.65, shell);
  }
  line(c, "M703 363L705 369M759 477L762 483", shell, 3.1);
  c.restore();
  line(c, "M545 273L536 272M445 260L438 257", shell, 3.7);
  c.restore();
}

function body(c: Pen) {
  const body = new Path2D(`M480 153Q467 146 471 161Q473 187 484 193L501 205L521 221L536 232L564 251Q589 271 599 298
    L595 307L584 314L597 338L613 346L635 340Q656 353 666 345C683 325 664 285 643 268L610 246L551 196Q539 186 529 177Z`);
  const shade = c.createLinearGradient(582, 292, 639, 239);
  [black, brown, black, bronze, straw, shell].forEach((ink, i) => shade.addColorStop(i / 5, ink));
  c.fillStyle = shade;
  c.fill(body);
  c.save();
  c.clip(body);
  fill(c, "M469 149L562 226L590 262L556 242L541 226L516 213L486 186Z", bronze);
  fill(c, "M468 144L555 210L537 208L513 192L486 170L507 192L486 181Z", straw);
  line(c, "M482 194L503 179M503 209L521 198M528 229L545 217M554 244L567 231M576 260L588 250", straw, 3);
  line(c, "M489 188L502 178M513 206L522 200M543 221L537 228M563 235L557 241", black, 5);
  bloom(c, 641, 300, 25, 46, bronze, .61, 17);
  bloom(c, 601, 293, 21, 32, brown, .72, 21);
  fill(c, "M603 256Q636 297 645 319L633 308L624 293L611 288L615 301Q600 283 603 256M608 319L624 326Q639 316 632 309L621 318Z", wash(straw, .69));
  line(c, "M636 264Q663 286 666 319M609 310Q616 337 631 319L638 313M643 323Q655 329 659 327M603 303L598 316L606 325", shell, 2.6);
  line(c, "M657 334Q651 313 631 300M612 307L617 318L627 313M606 288Q618 293 619 301M639 289L649 307", brown, 2.7);
  const rand = brushRandom(67);
  for (let i = 0; i < 450; i++) {
    const x = 469 + 203 * rand(), y = 153 + (x - 469) * .83 + 64 * rand() - 29;
    line(c, `M${x} ${y}l${-2 - rand() * 6} ${-rand() * 6}`, wash(i % 4 ? shell : black, .17 + .55 * rand()), .5 + 1.1 * rand());
  }
  bloom(c, 639, 343, 36, 15, bronze, .42, 45);
  grain(c, body, .55);
  c.restore();
  line(c, body, black, 2.2);
  line(c, "M471 159Q467 146 480 153L529 177L583 226M632 262Q680 290 670 341", shell, 3.4);
  for (let i = 0; i < 66; i++) {
    const t = rand(), x = 632 + 96 * t - 58 * t * t, y = 265 + 56 * t + 23 * t * t;
    fill(c, `M${x} ${y}l${1 + rand() * 6} ${-3 - rand() * 7}L${x + 1} ${y + 1}Z`, wash(i % 4 ? shell : brown, .7));
  }
}

function head(c: Pen) {
  // A small highlight spans several facets of the compound eye.
  const head = "M655 340Q633 361 653 372L661 390L669 383L665 368Q688 352 664 337Z";
  fill(c, head, black);
  fill(c, "M666 337Q687 355 664 368Q680 350 666 337", straw);
  dot(c, 657, 360, 12, brown);
  dot(c, 657, 359, 9.5, black);
  line(c, "M649 363Q659 374 667 359", bronze, 2.5);
  const rand = brushRandom(912);
  for (let i = 0; i < 95; i++) {
    const t = 2 * Math.PI * rand(), r = 8.6 * Math.sqrt(rand());
    dot(c, 657 + r * Math.cos(t), 359 + r * Math.sin(t), .49, wash(i % 3 ? bronze : sky, .56));
  }
  dot(c, 662, 355, 2.6, shell);
  line(c, "M664 365Q719 401 731 422M668 361Q709 369 739 361", black, 2.6);
  for (let i = 0; i < 16; i++) {
    const t = i / 16, x = 668 + 82 * t - 11 * t * t, y = 361 + 16 * t * (1 - t);
    line(c, `M${x} ${y}l${2 + rand() * 3} ${4 + rand() * 5}`, brown, 1.1);
  }
  fill(c, "M656 380L664 374Q679 394 710 464Q711 469 706 466Q684 433 656 380Z", black);
  line(c, "M666 382Q682 414 707 459", bronze, 2.5);
  line(c, "M663 388L666 386M684 423L688 421", shell, 3.2);
}

function leg(c: Pen, path: string, width: number, far = false) {
  c.save();
  c.translate(0, -1.1);
  line(c, path, wash(sky, far ? .42 : .75), width + 1.4);
  c.translate(0, 1.1);
  line(c, path, far ? "#293441" : black, width);
  c.translate(0, -width * .19);
  line(c, path, wash(straw, far ? .18 : .32), width * .21);
  c.restore();
}

function wing(c: Pen, angle: number, far: boolean) {
  c.save();
  c.translate(625, 282);
  c.rotate(angle);
  c.translate(-625, -282);
  if (far) c.globalAlpha = .8;
  const blade = new Path2D("M637 275Q534 176 461 120C431 99 428 114 446 134Q506 208 624 282Q636 290 637 275Z");
  const foil = c.createLinearGradient(477, 165, 499, 138);
  [sky, shell, "#e8e6ba", sky, shell].forEach((ink, i) => foil.addColorStop(i / 4, wash(ink, .69)));
  c.fillStyle = foil;
  c.fill(blade);
  c.save();
  c.clip(blade);
  line(c, "M438 113Q521 190 625 277M473 145L486 160L528 211M510 194L527 205L549 212M446 132Q505 193 566 225L625 277", brown, 1.45);
  const leading = "M637 275Q534 176 461 120Q443 109 435 110";
  line(c, leading, black, 14);
  c.setLineDash([14, 32, 7, 29, 12, 34, 14, 23, 17, 31]);
  line(c, leading, straw, 13);
  c.setLineDash([]);
  line(c, leading, shell, 3.2);
  line(c, "M437 116Q522 186 627 270M463 154L608 273", wash(shell, .85), 2.6);
  c.restore();
  line(c, blade, brown, 1.6);
  const rand = brushRandom(854);
  for (let i = 0; i < 81; i++) {
    const t = rand(), x = 446 + 120 * t + 58 * t * t, y = 134 + 148 * t;
    line(c, `M${x} ${y}l${-rand() * 4 - 3} ${rand() * 4}`, wash(brown, .68), .9);
  }
  for (let i = 0; i < 280; i++) {
    const t = rand(), x = 461 + 146 * t + 30 * t * t, y = 120 + 112 * t + 43 * t * t;
    line(c, `M${x} ${y}l${-2 - 10 * rand()} ${-2 - rand() * 4}`, wash(i % 3 ? shell : brown, .63), .73);
  }
  line(c, "M627 275Q631 282 637 278M613 271L619 277", straw, 2.1);
  grain(c, blade, .48);
  c.restore();
}
