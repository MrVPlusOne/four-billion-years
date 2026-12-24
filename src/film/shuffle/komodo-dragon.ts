// Varanus komodoensis. Traced from iNaturalist photos 764212394
// (resting adult) and 662598066 (profile), both CC0.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, camera, ease, faded, ground, lerp, mix, through, wash } from "../kit";

const honey = mix(C.energy, C.paper, .54), sienna = mix(C.proton, C.ink, .56);
const dusk = mix(C.machine, C.ink, .56), olive = mix(C.energy, C.ink, .68);
const stone = mix(C.machine, olive, .5), dark = mix(C.ink, C.machine, .13);

function oval(x: number, y: number, w: number, h: number, a = 0) {
  const d = new Path2D();
  d.ellipse(x, y, w, h, a, 0, 2 * Math.PI);
  return d;
}

// Small raised plates. Keep the pale rims on the side facing the sun.
function hide(c: Pen, d: Path2D, spacing: number, seed: number) {
  const r = brushRandom(seed), shadow = wash(C.ink, .43), light = wash(honey, .37);
  c.save(); c.clip(d);
  for (let j = 0; j * spacing < (spacing > 7 ? 512 : 330); j++) {
    for (let i = 0; i * spacing < 940; i++) {
      const x = (i + .48 * (j % 2) + .28 * r()) * spacing;
      const y = (j + .3 * r() + .9 * Math.sin(i * .17 + j * .1)) * spacing;
      const size = spacing * (.25 + .21 * r());
      if (r() < .35) continue;
      fill(c, oval(x, y, size, size * .86, -.45), r() > .34 ? shadow : wash(honey, .19));
      line(c, `M${x - size} ${y}q${size * .6} ${-size} ${size * 1.5} ${-size * .8}`, light, spacing * .14);
    }
  }
  grain(c, d, .48);
  c.restore();
  line(c, d, dark, spacing * .32);
}

function iris(c: Pen, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.scale(r, r);
  const socket = new Path2D("M-1.62 -.53Q-.5 -1.46 .65 -.95L1.77 -.21Q.63 1.91 -1.1 .64Z");
  fill(c, socket, honey);
  line(c, socket, C.ink, .22);
  dot(c, 0, 0, 1, sienna);
  dot(c, .04, -.06, .82, C.ink);
  dot(c, -.3, -.42, .21, C.paper);
  line(c, "M-1.9 -.7Q-.57 -1.95 1.74 -.6", honey, .25);
  line(c, "M-1.32 1Q.11 2.14 1.81 .23", dark, .17);
  c.restore();
}

const adult = () => cached("dragon", () => plate(940, 340, c => {
  const body = new Path2D(`M-9 41Q21 58 75 55L153 48Q225 25 361 37Q456 46 522 89L580 112
    Q622 110 657 91L684 86Q706 90 742 93L775 109Q807 130 813 158Q814 181 787 185L762 189
    L742 221Q706 254 607 260L585 244Q557 277 468 266L426 240Q343 228 326 182L344 136
    L264 138L205 140L95 136L-6 102Z`);
  const hind = new Path2D(`M274 73C316 72 345 87 345 126Q347 148 295 174Q247 205 183 201L143 199
    L118 202Q110 199 122 192L161 183L103 194L84 187Q99 176 149 166L108 151Q102 145 118 140
    L132 149Q172 158 195 151L260 116Q263 85 274 73Z`);
  const far = new Path2D(`M704 213Q755 163 797 198L844 233Q859 240 885 246Q906 250 909 264
    Q893 270 880 272Q867 279 844 271Q826 281 807 272Q762 252 734 233Z`);
  const arm = new Path2D(`M483 178C427 181 409 212 420 261L409 280Q396 289 398 307L404 314
    L420 313Q431 322 451 314Q466 307 475 302L491 286Q517 255 510 212Q505 183 483 178Z`);
  fill(c, far, mix(stone, C.ink, .35));
  c.save(); c.clip(far);
  bloom(c, 798, 207, 79, 48, honey, .49, 88);
  bloom(c, 768, 233, 73, 27, C.ink, .86, 89);
  for (let i = 0; i < 16; i++) line(c, `M${745 + i * 7} ${178 + i * 3.6}q-8 8 -22 59`, wash(dark, .55), 1.3);
  c.restore();
  hide(c, far, 5, 612);
  fill(c, body, stone);
  c.save(); c.clip(body);
  bloom(c, 248, 45, 315, 70, honey, .66, 23);
  bloom(c, 272, 92, 99, 94, C.ink, .73, 61);
  bloom(c, 545, 224, 318, 70, C.ink, .97, 31);
  bloom(c, 525, 137, 202, 61, olive, .38, 83);
  bloom(c, 675, 68, 150, 75, honey, .53, 43);
  bloom(c, 775, 128, 105, 43, C.water, .31, 46);
  bloom(c, 696, 120, 45, 33, dark, .53, 791);
  bloom(c, 704, 147, 27, 9, C.dead, .63, 181);
  bloom(c, 532, 81, 124, 38, C.water, .23, 38);
  bloom(c, 463, 221, 59, 71, dark, .86, 56);
  fill(c, "M345 140Q396 94 506 86L557 98L408 147L345 206L323 169Z", wash(C.ink, .37));
  fill(c, "M648 182L687 185L756 181L767 206L610 270L574 249L611 201Z", wash(sienna, .62));
  fill(c, "M659 165L697 160Q716 166 753 166L722 186L658 180Z", wash(C.ink, .62));
  for (let j = 0; j < 7; j++) {
    const fold = new Path2D(`M${327 + j * 5} ${164 + j * 9}q49 -21 87 -49t99 -13`);
    line(c, fold, wash(C.ink, .54), 3);
    c.translate(0, -3); line(c, fold, wash(honey, .26), 1.2); c.translate(0, 3);
  }
  c.restore();
  hide(c, body, 4.4, 13);
  for (const [path, lit] of [[hind, 290], [arm, 476]] as const) {
    fill(c, path, stone);
    c.save(); c.clip(path);
    bloom(c, lit, path === arm ? 197 : 81, 63, 57, honey, .51, 9);
    if (path === arm) {
      bloom(c, 412, 242, 48, 66, dark, .51, 14);
      for (let i = 0; i < 18; i++) {
        const y = 188 + i * 5.1;
        const row = `M409 ${y}Q456 ${y - 36 + .86 * i} 505 ${y + 27 - .7 * i}`;
        line(c, row, wash(dark, .48), 1.7);
        c.translate(0, -1.3); line(c, row, wash(honey, .48), .98); c.translate(0, 1.3);
      }
    } else {
      bloom(c, 295, 145, 76, 37, dark, .76, 64);
      for (let i = 0; i < 16; i++) line(c, `M${201 + i * 8} ${119 - i * 3}q35 21 29 85`, wash(dark, .47), 1.2);
    }
    bloom(c, lit - 55, path === arm ? 305 : 196, 100, 51, dark, .82, 6);
    c.restore();
    hide(c, path, 5, 22);
  }
  // Rounded pads under the wrist, each ending in a curved claw.
  for (const [pad, claw] of [
    ["M406 285Q392 298 400 310", "M399 302Q395 312 402 316L404 304Z"],
    ["M422 282Q404 289 410 309", "M405 305Q405 318 413 323Q409 309 415 304Z"],
    ["M445 281Q425 292 429 307", "M423 305Q424 320 435 327Q431 310 435 305Z"],
    ["M466 285Q454 288 450 303", "M445 301Q440 309 439 323Q449 310 455 306Z"],
    ["M486 281Q482 291 476 299", "M472 296Q470 307 465 316Q478 309 481 300Z"],
    ["M802 252Q810 259 820 259", "M813 253Q832 247 841 280Q831 263 817 263Z"],
    ["M837 249Q851 253 862 261", "M858 256Q876 258 881 278Q871 266 859 266Z"],
    ["M861 250L885 260", "M880 257Q900 258 885 284Q889 269 881 265Z"],
    ["M886 254L899 262", "M895 258Q910 258 911 277Q906 268 896 266Z"],
    ["M137 170L109 180", "M111 175Q89 176 84 189L112 185Z"],
    ["M151 180L125 191", "M123 187L105 202L130 195Z"],
    ["M171 184L148 192", "M144 189L134 204L152 196Z"],
    ["M189 187L170 193", "M168 190L157 204L174 197Z"],
    ["M139 160L126 150", "M130 145Q114 133 106 152Q116 145 123 155Z"],
  ]) {
    line(c, pad, wash(dark, .79), 17);
    line(c, pad, mix(stone, olive, .36), 13.5);
    line(c, pad, wash(C.dead, .38), 8.8);
    c.save(); c.lineCap = "butt"; c.setLineDash([1.2, 3.1]); line(c, pad, wash(C.ink, .4), 10); c.restore();
    fill(c, claw, mix(C.dead, olive, .51));
    line(c, claw, C.ink, 1.45);
  }
  fill(c, "M664 159Q705 153 723 166L809 161Q801 186 767 188L727 182L672 169Z", wash(sienna, .48));
  const folds = new Path2D(`M269 73Q331 72 339 99M272 78L260 112M322 185Q324 164 344 139
    M469 179Q510 152 532 241M484 202Q512 221 506 259M569 249Q586 238 596 257
    M606 248Q623 241 647 187M575 203Q632 204 652 184Q665 172 663 157Q659 136 669 115
    M645 207Q665 225 705 203L748 193M618 219Q665 232 690 219L744 201
    M634 234Q692 238 728 218M663 165Q690 163 701 165`);
  line(c, folds, wash(C.ink, .66), 3.5);
  c.translate(0, -2); line(c, folds, wash(honey, .32), 1.4); c.translate(0, 2);
  for (let j = 0; j < 7; j++) {
    const x = 671 + j * 2, y = 133 + j * 3;
    line(c, `M${x} ${y}q22 -12 34 -2q9 3 16 -4`, wash(C.ink, .41), 1.3);
  }
  const r = brushRandom(54);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) {
    const x = 717 + 6.9 * i + r() * 3, y = 144 + 7.5 * j + 2 * Math.sin(i * .4) + r() * 2;
    const scale = oval(x, y, 2.7 + r(), 2.5 + r() * 1.5, r() * .62);
    fill(c, scale, wash(r() < .61 ? honey : dark, .3 * r()));
    line(c, scale, wash(dark, .39), .77);
  }
  line(c, "M667 157Q704 154 722 163C750 183 793 155 812 163", C.ink, 2.7);
  line(c, "M704 156Q719 156 731 165T775 165", wash(honey, .59), 1.35);
  fill(c, oval(770, 143, 6.5, 4.2, .3), C.ink);
  line(c, "M761 144Q770 152 778 146M680 105Q698 105 716 116", wash(honey, .72), 1.8);
  line(c, "M681 108Q701 107 719 119L728 120", wash(dark, .79), 3);
  iris(c, 711, 125, 6.3);
}));

const profile = () => cached("young", () => plate(850, 530, c => {
  const d = new Path2D(`M16 496C27 362 78 240 158 221C291 171 320 157 468 160Q590 174 690 221
    Q818 244 837 282Q844 292 823 317C776 398 662 363 597 393Q549 431 504 449Q420 515 282 536H13Z`);
  fill(c, d, mix(C.membrane, dark, .55));
  c.save(); c.clip(d);
  bloom(c, 717, 184, 293, 138, honey, .66, 17);
  bloom(c, 635, 303, 186, 69, C.water, .42, 41);
  bloom(c, 469, 404, 238, 75, olive, .6, 23);
  for (const x of [71, 207, 346]) line(c, `M${x} 195q-65 127 32 325`, wash(honey, .82), 50);
  fill(c, "M421 194Q578 224 650 247L529 273L437 245Q407 298 451 345L393 312Z", dark);
  fill(c, "M528 215L641 220L581 244L550 239Z", honey);
  c.restore();
  hide(c, d, 12, 91);
  line(c, "M420 204Q391 345 458 351M441 367C607 374 653 323 785 353M350 443Q448 504 588 397", wash(dark, .71), 11);
  line(c, "M438 332C603 284 707 386 816 319", C.ink, 7);
  line(c, "M464 337C609 295 699 390 801 336", wash(honey, .76), 3);
  fill(c, oval(785, 275, 14, 8, .2), dark);
  line(c, "M768 273Q782 291 798 281", honey, 5);
  iris(c, 577, 245, 21);
}));

function sand(c: Pen, seed: number, top: number) {
  const r = brushRandom(seed);
  const field = new Path2D(`M0 ${top}Q460 ${top - 12} 960 ${top - 24}V541H0Z`);
  fill(c, field, mix(honey, C.dead, .54));
  c.save(); c.clip(field);
  for (let i = 0; i < 112; i++) {
    bloom(c, r() * 960, lerp(top, 530, r()), r() * 238, 8 + r() * 46, [sienna, honey, C.paper, olive][i % 4], .23, i + 1);
  }
  for (let i = 0; i < 2200; i++) {
    const x = 960 * r(), y = top - 24 + (570 - top) * r(), k = .35 + r() ** 5 * 4;
    fill(c, oval(x, y, k * 1.6, k * .64, r() - .5), wash(i % 4 ? sienna : C.paper, r() * .6));
  }
  grain(c, field, .39);
  c.restore();
}

// The verticals and the pale streaks on the glass are behind the animal.
const enclosure = () => cached("enclosure", () => plate(960, 850, c => {
  c.drawImage(ground("earth"), 0, 0, 960, 850);
  const r = brushRandom(14);
  const sky = c.createLinearGradient(0, 0, 0, 525);
  sky.addColorStop(0, dusk); sky.addColorStop(.37, mix(C.machine, C.proton, .52));
  sky.addColorStop(.77, mix(C.proton, honey, .61)); sky.addColorStop(1, honey);
  c.fillStyle = sky; c.fillRect(0, 0, 960, 565);
  for (let i = 0; i < 82; i++) bloom(c, r() * 960, r() * 490, 163 * r(), 14 * r(), i % 2 ? honey : dusk, .15, i + 5);
  dot(c, 662, 320, 73, mix(honey, C.paper, .65));
  for (let j = 0; j < 3; j++) {
    const ink = mix(dusk, sienna, j * .21);
    faded(c, .49 + .14 * j, () => {
      for (let i = 0; i < 73; i++) {
        const x = r() * 960, h = 69 + r() * 141 + (x - 648) ** 2 * .00045 - 36 * j;
        line(c, `M${x} 560l-6 ${-h}`, ink, 4);
        bloom(c, x - 6, 560 - h, r() * 71, 19 + 38 * r(), ink, .74, 361 + i);
      }
    });
  }
  for (const x of [94, 448, 874]) {
    line(c, `M${x} 0V531`, wash(dark, .79), 14);
    line(c, `M${x + 8} 0V531`, wash(honey, .67), 2);
    fill(c, `M${x + 13} 0h59l-51 462h-8Z`, wash(C.paper, .09));
  }
  grain(c, new Path2D("M0 0H960V555H0Z"), .21);
  c.translate(0, 310); sand(c, 17, 185);
  bloom(c, 381, 314, 560, 63, dark, .7, 19);
  bloom(c, 413, 342, 210, 34, dark, .93, 7);
  bloom(c, 466, 405, 90, 19, dark, .83, 21);
  bloom(c, 836, 368, 74, 21, dark, .77, 8);
}));

const frond = () => cached("frond", () => plate(600, 348, c => {
  const r = brushRandom(234);
  line(c, "M-20 -15Q250 53 479 233", dark, 7);
  for (let j = 0; j < 25; j++) {
    const x = 18 * j, y = -6 + x * .3 + .00044 * x * x;
    const h = 46 + (1 - x / 492) * (113 + 128 * r()), w = 27 + r() * 66;
    fill(c, `M${x} ${y}q${w * .5} ${h * .48} ${w * .28} ${h}q-5 ${-h * .41} ${-w * .28 - 13} ${-h}Z`, mix(dark, olive, .51 * r()));
    fill(c, `M${x} ${y}q91 -31 ${h * .77} 7Q${x + 55} ${y - 9} ${x} ${y + 5}Z`, mix(dusk, olive, .46 * r()));
  }
}));

export function zoo(c: Pen, t: number, start: number, pan: number, named: number, close: number) {
  const move = ease(t, pan - .51, named - pan + 1.49), near = ease(t, named, close - named);
  const y = 198 + 382 * move;
  camera(c, 534 - 54 * move + 85 * near, y, 1.4 - .4 * move + .23 * near, () => {
    c.drawImage(enclosure(), 0, 0, 960, 850);
    const breath = Math.sin(t * 2.3);
    c.drawImage(adult(), 0, 405 - breath, 940, 340 + breath);
    const blink = through(t, [named + 1.53, 0], [named + 1.65, 1], [named + 1.8, 0]);
    faded(c, blink, () => fill(c, oval(711, 530, 13, 9, .31), stone));
    for (let i = 0; i < 30; i++) {
      const a = i + (t - start) * .37;
      dot(c, (i * 167 % 960) + 23 * Math.sin(a), 196 + (i * 47 % 383) + 9 * Math.cos(a), 1.4, wash(honey, .67));
    }
  });
  for (const side of [-1, 1]) {
    c.save(); c.translate(side === 1 ? -73 : 1051, (side === 1 ? -8 : -72) - 154 * move);
    c.scale(side, 1); c.rotate(.037 * Math.sin(t + side));
    c.drawImage(frond(), 0, 0, 600, 348); c.restore();
  }
}

const shell = () => cached("shell", () => plate(386, 244, c => {
  const d = new Path2D("M9 117C12 41 70 14 181 13C289 12 363 46 376 115C394 206 278 238 175 229C75 223 3 206 9 117Z");
  fill(c, d, C.paper); c.save(); c.clip(d);
  bloom(c, 157, 198, 265, 93, sienna, .36, 5);
  bloom(c, 298, 197, 134, 115, olive, .39, 19);
  bloom(c, 67, 94, 124, 83, honey, .35, 41);
  const r = brushRandom(51);
  for (let i = 0; i < 690; i++) dot(c, r() * 386, r() * 244, .45 + r() ** 5 * 2, wash(sienna, .3 * r()));
  grain(c, d, .25); c.restore();
  line(c, d, wash(sienna, .83), 2.1);
}));

const nest = () => cached("clutch", () => plate(960, 540, c => {
  sand(c, 41, 0);
  bloom(c, 497, 262, 509, 246, sienna, .52, 49);
  for (const [x, y, s, a] of [[162,82,.92,-.3],[456,53,.79,.1],[816,121,1,-.19],[58,306,.91,.38],[876,349,.99,.46],[264,527,1.08,-.45],[689,543,1.1,.19]]) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    bloom(c, 31, 65, 207, 79, dark, .7, 57);
    c.drawImage(shell(), -193, -122, 386, 244);
    c.restore();
  }
  bloom(c, 494, 351, 192, 86, dark, .76, 94);
}));

export function clutch(c: Pen, t: number, hatch: number, page: number) {
  const k = ease(t, hatch, .73), layout = ease(t, page, 1.24);
  faded(c, 1 - layout, () => c.drawImage(nest(), 0, 0, 960, 540));
  c.save(); c.translate(480, 285); c.scale(1 - .34 * layout, 1 - .34 * layout);
  c.rotate(-.09 + .029 * Math.sin((t - hatch) * 18) * 4 * k * (1 - k));
  c.drawImage(shell(), -193, -122, 386, 244);
  if (k > 0) {
    // The edges of the slit pull apart unevenly. Keep the front edge
    // on the neck as the loose tongue of shell folds out towards us.
    const near = `M-123 -39Q-97 ${-45 + 35 * k} -73 ${-49 + 28 * k}
      L-58 ${-51 + 37 * k}Q-28 ${-56 + 65 * k} 2 ${-59 + 42 * k}
      L19 ${-61 + 46 * k}L25 ${-62 + 35 * k}Q59 ${-66 + 28 * k} 80 -63`;
    const lip = new Path2D(`${near}Q56 ${-66 - 35 * k} 23 ${-62 - 31 * k}
      L9 ${-60 - 43 * k}Q-31 ${-56 - 47 * k} -76 ${-49 - 23 * k}
      L-80 ${-48 - 15 * k}Q-103 ${-44 - 16 * k} -123 -39Z`);
    fill(c, lip, dark); line(c, lip, sienna, 3 * k);
    c.save();
    c.clip(new Path2D(`${near}Q128 -89 256 -77V-410H-81Q-65 -142 -123 -39Z`));
    // The snout comes through first. Only extend it beyond the slit once
    // the lower jaw has cleared the rim.
    const extend = ease(t, hatch + .33, .62);
    c.translate(42 + 157 * extend, -39 - 104 * ease(t, hatch + .05, .48) + 7 * extend);
    c.rotate(-.75 + .55 * extend + .019 * Math.sin(t * 3.7));
    c.scale(.376, .376);
    c.drawImage(profile(), -838, -282, 850, 530);
    c.restore();
    faded(c, k, () => {
      const folds = "M-161 -23Q-141 -26 -123 -39Q-129 -10 -153 6M-135 12Q-113 2 -104 -20M-88 3Q-97 21 -122 34M46 -28Q75 -16 118 -24M61 -42Q89 -32 104 -38M80 -63Q110 -59 131 -40";
      line(c, folds, wash(sienna, .55), 2.4);
      c.translate(0, 3);
      line(c, folds, C.paper, 2.2);
    });
    c.save();
    c.translate(-58, -51 + 37 * k);
    c.scale(1, k);
    const flap = new Path2D("M0 0Q30 23 60 -3L77 -1Q72 25 47 38L33 34L24 40Q-1 26 0 0Z");
    fill(c, "M-3 10Q15 66 70 35L80 2Z", wash(sienna, .34));
    fill(c, flap, mix(C.paper, honey, .38));
    line(c, flap, sienna, 1.8);
    line(c, "M4 9Q19 25 41 22M5 15Q14 28 29 30M52 28Q66 19 70 5", wash(sienna, .49), 1.6);
    c.restore();
    line(c, near, sienna, 5 * k);
    line(c, near, C.paper, 2.5 * k);
  }
  c.restore();
}
