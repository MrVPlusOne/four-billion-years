// Laurent Marx, Elephant in Africa (CC0), scaled to 1200 × 800.
// https://commons.wikimedia.org/wiki/File:Elephant_in_Africa_(37478786891).jpg
// The light on the spine, eye socket, ear folds and shaded belly follow the same photograph.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, mix, wash } from "../kit";

const { sin, cos, PI } = Math;
const shade = mix(C.ink, C.machine, .23), violet = mix(C.machine, C.selfish, .16);
const clay = mix(C.proton, C.dead, .56), sand = mix(C.energy, C.paper, .53);
const grey = mix(C.machine, C.dead, .28), ivory = mix(C.paper, C.energy, .1);

// Fine, broken lines of pigment across the wrinkles. Each cut has a lower lip.
function hide(c: Pen, path: Path2D, x: number, y: number, w: number, h: number) {
  const rand = brushRandom(x + y);
  const cuts = new Path2D();
  for (let i = 0; i < w * h / 31; i++) {
    const u = x + rand() * w, v = y + rand() * h;
    const a = .62 * sin(u / 60 + v / 92) + .25 * sin(v / 18) + (rand() < .4 ? 1.34 : 0) + rand() * .34;
    const l = 3 + rand() ** 2 * 17, dx = l * cos(a), dy = l * sin(a);
    cuts.moveTo(u, v);
    cuts.lineTo(u + dx * .45 + .4, v + dy * .45 + rand() - 1);
    cuts.lineTo(u + dx, v + dy);
  }
  line(c, cuts, wash(C.ink, .3), .76);
  c.save();
  c.translate(0, 1);
  line(c, cuts, wash(ivory, .18), .7);
  c.restore();
  grain(c, path, .65);
}

// The top of the hip stays with the spine. Its lower outline belongs to the moving thigh.
function back(c: Pen) {
  const path = new Path2D(`M171 342C181 309 217 258 256 222Q296 177 354 174
    C403 168 408 201 477 188Q524 180 586 154Q609 144 631 165L668 222
    L663 398Q588 416 502 462C438 489 384 499 328 501L262 508Q196 503 185 373Z`);
  fill(c, path, violet);
  c.save();
  c.clip(path);
  fill(c, "M153 346Q190 293 306 253Q399 224 486 260L531 219Q423 431 153 459Z", grey);
  fill(c, "M171 337Q225 245 290 216C326 186 364 180 412 198Q461 213 544 162L579 210Q478 212 444 241Q337 237 305 252Q241 266 171 337", clay);
  fill(c, "M295 211Q320 191 391 204L441 217Q395 243 351 240L295 236Z M452 222L535 179L518 217Z", wash(sand, .55));
  fill(c, "M292 488Q375 466 424 392Q447 344 508 221Q492 307 502 355L552 443Q411 520 259 516Z", shade);
  fill(c, "M518 281Q613 356 662 364L690 411L593 439Z", shade);
  bloom(c, 260, 477, 56, 69, shade, .69, 42);
  bloom(c, 334, 273, 139, 108, C.machine, .33, 81);
  bloom(c, 253, 239, 78, 79, clay, .43, 15);
  bloom(c, 365, 392, 141, 115, C.ink, .48, 39);
  bloom(c, 459, 297, 96, 95, violet, .64, 99);
  bloom(c, 490, 187, 80, 48, sand, .45, 63);
  const cuts = new Path2D(), light = new Path2D();
  const rand = brushRandom(7);
  for (let i = 0; i < 43; i++) {
    const y = 174 + 5.3 * i, x = 267 - .98 * i;
    cuts.moveTo(x, y);
    cuts.bezierCurveTo(311, y - 9 + rand() * 16, 320, y + 32 + i * 1.5, 404, y + 21 + rand() * 32);
    if (i < 16) {
      light.moveTo(289 + 30 * rand(), y + 10);
      light.quadraticCurveTo(348, y + rand() * 15, 379 + rand() * 61, y + 17 + 13 * rand());
    }
    const u = 488 + 3.95 * i, v = 178 + 92 * rand();
    cuts.moveTo(u, v);
    cuts.bezierCurveTo(u - 118, v + 112, u - 61, v + 196, u - 215, v + 234);
  }
  line(c, cuts, wash(C.ink, .43), 1.5);
  line(c, light, wash(ivory, .41), 1.45);
  hide(c, path, 169, 148, 407, 368);
  c.restore();
  line(c, "M171 342C181 309 217 258 256 222Q296 177 354 174C403 168 408 201 477 188Q524 180 586 154Q609 144 631 165", C.ink, 1.8);
  line(c, "M304 186Q360 161 406 182T523 177L598 152", wash(ivory, .74), 3);
}

function face(c: Pen) {
  const head = new Path2D(`M510 315Q507 216 556 182Q592 161 638 165L689 168L704 167L718 172
    Q733 166 774 175Q792 181 820 224Q840 254 846 308L852 328L851 335L855 348L854 356
    L859 360L858 367L862 381L860 386L864 393L862 404L842 436L815 410
    Q804 401 779 399L755 390Q751 408 729 400L714 390Q612 399 510 315Z`);
  fill(c, head, shade);
  c.save();
  c.clip(head);
  fill(c, "M743 232L793 204L816 231L834 283L850 360L840 417L802 390L779 327Z", grey);
  fill(c, "M521 161H857V375L832 335L805 269L780 250L746 220L678 202L655 182L552 204Z", clay);
  fill(c, "M610 169Q699 169 720 188L756 188L776 211L751 204Q776 235 796 217L823 272L836 265L808 178L747 150Z", wash(sand, .79));
  fill(c, "M553 198L620 180Q657 199 695 219L715 244L697 246L710 281L747 305L782 286Q748 322 781 382L815 405L735 424L528 383Z", shade);
  fill(c, "M682 212Q751 211 770 255Q733 229 721 252L739 280L774 282L753 298L714 277Z", violet);
  fill(c, "M731 251Q753 236 756 268L748 280L726 271Z M784 368Q774 330 796 321Q813 330 813 365L826 407Z", clay);
  bloom(c, 754, 295, 56, 42, shade, .53, 44);
  bloom(c, 744, 243, 55, 33, violet, .56, 54);
  bloom(c, 815, 374, 37, 42, clay, .43, 62);
  bloom(c, 753, 173, 85, 28, ivory, .42, 94);
  for (let i = 0; i < 10; i++) {
    const u = i * 4.6 + 1.4 * sin(i * 5);
    line(c, `M${682+u} 158Q${725+u} 210 ${684+u} 251Q${697+u} 280 ${736+u*.46} ${315+u}`, wash(shade, .58), 1.2 + i % 3);
    line(c, `M${789+u} ${274-u*.41}Q${805+u} ${320 + 17 * sin(i)} ${824+u*.72} ${389 + 25 * cos(i)}`, wash(C.ink, .63), 1.75);
    line(c, `M${812+u*.66} ${306+u*1.97}q24 ${5 * cos(i * 4)} 51 -7`, wash(C.ink, .76), 2);
  }
  line(c, "M644 195Q690 206 708 262L752 319Q742 358 775 394M714 317L748 409M784 310Q754 329 773 374", wash(C.ink, .7), 4);
  for (let i = 0; i < 6; i++) {
    const x = 761 + 5 * i;
    line(c, `M${x+10} 310Q${x-12} ${322+i*4} ${x+15} ${378+i*3}`, wash(shade, .69), 2.3);
    line(c, `M${x+4} 328Q${x-4} 349 ${x+18} 374`, wash(sand, .49), 1.2);
  }
  hide(c, head, 635, 160, 228, 269);
  c.restore();
  line(c, "M673 167L691 168L704 167L718 172Q733 166 774 175Q792 181 820 224Q840 254 846 308L852 328L851 335L855 348L854 356L859 360L858 367L862 381L860 386L864 393L862 404", shade, 1.7);
  line(c, "M725 170Q785 166 806 205M817 227Q838 259 842 292", ivory, 3);
  // The hooded eye is barely larger than the ridges just above it.
  bloom(c, 773, 278, 25, 21, C.ink, .63, 449);
  for (let i = 0; i < 5; i++) {
    const h = i * 4;
    line(c, `M${733+h} ${278+h*.3}Q${778-h*.6} ${225+2*h} 791 ${270+h}`, wash(C.ink, .78), 2.2);
    line(c, `M${733+h} ${281+h}Q779 ${339-h*1.9} 793 287`, wash(shade, .76), 2.25);
  }
  line(c, "M743 276Q777 247 791 275M749 291Q780 317 791 292M755 304L770 310", wash(clay, .64), 2.1);
  fill(c, "M757 281Q783 264 785 289Q776 296 757 281", mix(C.ink, C.proton, .26));
  dot(c, 776, 283, 7, C.ink);
  line(c, "M754 278Q780 263 786 283M759 285Q781 300 786 289", C.ink, 4.6);
  line(c, "M759 276Q773 268 782 274", clay, 1.8);
  dot(c, 779, 281, 1.34, ivory);
}

function ear(c: Pen) {
  const path = new Path2D(`M674 205Q641 176 613 166Q583 165 557 182Q532 192 518 234
    L505 263Q516 266 512 286L524 307L537 310L533 324L571 348L581 340L580 349L590 350
    L587 357L618 369L626 378L648 389Q683 402 715 399L720 394L724 401L742 400
    Q729 363 729 348C720 310 694 263 691 233Q689 217 674 205Z`);
  fill(c, path, violet);
  c.save();
  c.clip(path);
  fill(c, "M494 270L549 218Q604 208 632 267Q599 248 556 291L604 264L619 274Q586 288 581 345L632 285L614 343Q675 270 701 301Q741 323 726 416L485 377Z", wash(shade, .73));
  fill(c, "M526 225Q558 171 619 160Q610 206 630 245L608 228L585 226Q543 212 519 252Z M545 271Q591 220 631 261L593 256Z", clay);
  fill(c, "M547 182Q603 154 626 178L603 184L562 185L533 219Z M623 196Q669 223 693 274L650 232L622 241Z", wash(sand, .55));
  bloom(c, 685, 353, 85, 63, grey, .66, 35);
  bloom(c, 653, 286, 48, 99, clay, .39, 6);
  bloom(c, 541, 236, 47, 74, C.machine, .4, 8);
  bloom(c, 530, 329, 92, 46, shade, .54, 28);
  for (let i = 0; i < 14; i++) {
    const a = 1.22 + i * .144, x = 655 + 160 * cos(a), y = 263 + 146 * sin(a);
    const d = `M${x} ${y}Q${x-14} ${284+85*sin(a)} ${596+52*sin(a)} ${253+55*cos(a)}`;
    line(c, d, wash(shade, .32), 11);
    line(c, d, wash(shade, .67), 1.4);
  }
  line(c, "M506 270Q538 214 593 231M515 299Q540 281 567 276M562 342Q581 290 612 274M695 245Q709 320 735 352", wash(shade, .68), 4.1);
  line(c, "M527 244Q541 215 582 225M532 286Q585 243 615 258M616 239Q652 244 677 205", wash(sand, .67), 2.6);
  hide(c, path, 501, 160, 238, 247);
  c.restore();
  line(c, path, wash(shade, .85), 2);
  line(c, "M518 228Q550 159 618 167", wash(ivory, .76), 2.3);
}

function tusk(c: Pen, far: boolean) {
  const path = new Path2D(far
    ? "M827 385Q854 412 905 458Q909 466 895 461Q849 442 819 408Z"
    : "M783 390Q802 391 812 404C828 435 851 451 890 480Q896 486 886 483C846 471 796 437 783 390");
  fill(c, path, ivory);
  c.save();
  c.clip(path);
  fill(c, far ? "M819 390Q868 448 914 464L862 470Z" : "M783 385Q812 446 890 484L807 473Z", sand);
  bloom(c, 794, 389, 18, 23, violet, .65, 611);
  grain(c, path, .31);
  c.restore();
  line(c, path, shade, 1.4);
}

// The tip follows the root with a delay. The ribs run around the narrowing trunk.
function trunk(c: Pen, beat: number) {
  const bend = (y: number) => {
    const k = clamp((y - 391) / 302);
    return k * k * (16 + 26 * sin(beat - k * .84));
  };
  const path = new Path2D(`M796 390Q811 382 862 393L864 406L862 413L866 425L863 438
    C${862+bend(501)} 501 ${864+bend(579)} 579 ${844+bend(626)} 626
    Q${826+bend(675)} 669 ${813+bend(696)} 692Q${805+bend(696)} 695 ${798+bend(680)} 677
    C${823+bend(615)} 618 ${806+bend(514)} 504 796 404Z`);
  fill(c, path, violet);
  c.save();
  c.clip(path);
  fill(c, `M850 395Q${880+bend(620)} 620 ${803+bend(696)} 706L938 706V393Z`, clay);
  bloom(c, 831 + bend(531), 526, 54, 151, C.machine, .57, 151);
  bloom(c, 805 + bend(512), 483, 35, 161, shade, .68, 44);
  bloom(c, 848 + bend(600), 615, 26, 89, clay, .54, 51);
  for (let i = 0; i < 51; i++) {
    const y = 400 + i * 5.8, x = 822 + bend(y), a = .75 * sin(i * 4.8);
    const crease = `M${x-53} ${y+4*sin(i*2.4)}q53 ${-11+4*a} 109 ${-7 + 6*cos(i*1.2)}`;
    line(c, crease, wash(shade, .74), 1.92 + a);
    line(c, `M${x+4} ${y+3}q16 -3 36 -1`, wash(sand, .44), 1.1);
  }
  const folds = new Path2D();
  for (let i = 0; i < 80; i++) {
    const y = 438 + 3.2 * i, x = 789 + (i * 27) % 33 + bend(y);
    folds.moveTo(x, y);
    folds.quadraticCurveTo(x + 28, y - 4 + sin(i * 5), x + 36 + 15 * cos(i), y - 1);
  }
  line(c, folds, wash(C.ink, .59), .91);
  c.restore();
  line(c, path, shade, 1.5);
}

// The shoulder and thigh disappear under the same folds as on the flank.
// Let the pigment run out at the top so there is no join across the moving leg.
function limb(hind: boolean, near: boolean) {
  return plate(410, 444, c => {
    const rand = brushRandom(39);
    const box = new Path2D("M0 0H410V444H0Z");
    fill(c, box, near ? mix(violet, shade, .43) : shade);
    bloom(c, 160, 125, 114, 206, near ? grey : C.machine, near ? .6 : .23, 26);
    bloom(c, 240, 268, 74, 151, C.ink, .62, 47);
    bloom(c, 184, 154, 88, 51, violet, .42, 77);
    bloom(c, 96, 153, 48, 94, clay, near ? .33 : .19, 94);
    const cuts = new Path2D();
    for (let i = 0; i < 44; i++) {
      const y = 5.85 * i + rand() * 8;
      if (hind) {
        cuts.moveTo(69, y + 16);
        cuts.bezierCurveTo(195, y + 78, 208, y - 22, 334, y + 45);
      } else {
        const x = 93 + i * 4.45;
        cuts.moveTo(x, 31);
        cuts.bezierCurveTo(x - 53, 125, x + 21, 146, x + 6, 210 + rand() * 85);
      }
    }
    line(c, cuts, wash(shade, .58), 1.55);
    hide(c, box, 14, 12, 381, 412);
    if (!near) {
      fill(c, box, wash(shade, .52));
      return;
    }
    c.globalCompositeOperation = "destination-in";
    const join = c.createLinearGradient(0, 21, 0, 128);
    join.addColorStop(0, wash(C.ink, 0));
    join.addColorStop(1, C.ink);
    c.fillStyle = join;
    c.fillRect(0, 0, 410, 444);
  });
}

// During stance a foot recedes by the distance travelled by the shoulder.
// The hind leg initiates each side's step. The wrist folds as the foot lifts.
function leg(c: Pen, phase: number, hind: boolean, near: boolean, bob: number) {
  const p = (phase + (near ? 0 : .5) + (hind ? .64 : .43)) % 1;
  const u = clamp((p - .66) / .34), lift = sin(PI * u) ** 2;
  const step = STRIDE * (.33 - p + u * u * (3 - 2 * u));
  const hip = hind ? 250 : 574;
  c.save();
  if (!near) c.translate(44, 0);
  const x = hip + step;
  const y = (hind ? 678 : 702) - 35 * lift - bob - (near ? 0 : 3);
  const knee = hip - 11 + .56 * step + (hind ? 16 : -19) * lift;
  const h = (hind ? 537 : 518) - lift * 12;
  const heel = y - 12 * lift * cos(PI * u), toe = y + 14 * lift * cos(PI * u);
  const lean = (x - knee) * .29;
  const thigh = hind ? "M183 352C194 396" : "M489 341C483 379";
  const inside = hind ? "305 475 299 393" : "615 409 642 395";
  const arch = hind ? "Q286 302 234 291Q190 303 183 352" : "Q616 320 533 291Q501 304 489 341";
  const edge = `${thigh} ${knee-47-lean} ${h-47} ${knee-47} ${h}
    C${knee-47+lean} ${h+47} ${x-38} ${y-75} ${x-33} ${y-38}
    C${x-37} ${heel-26} ${x-56} ${heel-2} ${x-34} ${heel}
    Q${x-4} ${y+5} ${x+40} ${toe+1}Q${x+53} ${toe-8} ${x+33} ${y-27}
    C${x+27} ${y-56} ${knee+44+lean} ${h+38} ${knee+44} ${h}
    C${knee+44-lean} ${h-38} ${inside}`;
  const outline = new Path2D(edge + arch);
  bloom(c, x, y + 1 + 35 * lift, 68, 8, C.ink, .56 - .39 * lift, hind ? 53 : 67);
  c.save();
  c.clip(outline);
  const image = cached(`hide-${hind}-${near}`, () => limb(hind, near));
  c.drawImage(image, hip - 205 + step * .15, 270, 410, 444);
  bloom(c, x + 31, y - 74, 30, 86, clay, near ? .5 : .37, 24);
  for (let i = 0; i < 28; i++) {
    const v = i * 5.6, a = 9 + 4 * sin(i * 3);
    const left = x - 74 + (knee - x) * (i / 28);
    line(c, `M${left} ${y-42-v}q54 ${a} 86 -7t62 -18`, wash(shade, .67), 2.35);
    line(c, `M${left+40} ${y-41-v}q23 ${a-9} 68 -11`, wash(ivory, .18), 1.15);
  }
  for (const offset of [-9, 12, 33]) {
    const nail = `M${x+offset-9} ${y+1+(toe-y)*offset/38}q0 ${-15+sin(offset)*3} 9 -12q7 0 10 13`;
    fill(c, nail, wash(sand, near ? .24 : .16));
    line(c, nail, wash(C.ink, .68), 1.36);
  }
  c.restore();
  line(c, edge, wash(C.ink, .51), 1.7);
  c.restore();
}

const STRIDE = 324;
export function walk(c: Pen, seconds: number) {
  const phase = 1 + (seconds - .88) / 3.55, beat = phase * 2 * PI;
  const bob = 3.8 * sin(beat * 2);
  c.save();
  c.translate(0, bob);
  leg(c, phase, true, false, bob);
  leg(c, phase, false, false, bob);
  c.save();
  c.translate(180, 345);
  c.rotate(.087 + .067 * sin(beat + .5));
  fill(c, "M-10 -6Q-20 82 -40 176L-33 179Q-12 99 8 27L4 -6Z", shade);
  line(c, "M-8 2Q-21 75-40 167", wash(clay, .77), 2);
  for (let i = 0; i < 35; i++) {
    const x = -39 + 6 * sin(i);
    line(c, `M${x} 159Q${x-16+12*sin(i)} 184 ${x-6+11*cos(i*1.7)} ${206+12*sin(i*5)}`, wash(shade, .65), .91);
  }
  c.restore();
  c.drawImage(cached("back", () => plate(520, 394, p => { p.translate(-160, -137); back(p); })), 160, 137, 520, 394);
  leg(c, phase, true, true, bob);
  leg(c, phase, false, true, bob);
  c.save();
  c.translate(600, 263);
  c.rotate(.023 * sin(beat * 2 - 1.1));
  c.translate(-600, -263);
  tusk(c, true);
  trunk(c, beat);
  c.drawImage(cached("face", () => plate(380, 301, p => { p.translate(-500, -145); face(p); })), 500, 145, 380, 301);
  tusk(c, false);
  c.translate(683, 229);
  c.rotate(.047 * sin(beat - .57));
  c.translate(-683, -229);
  c.drawImage(cached("ear", () => plate(260, 269, p => { p.translate(-490, -148); ear(p); })), 490, 148, 260, 269);
  c.restore();
  c.restore();
}
