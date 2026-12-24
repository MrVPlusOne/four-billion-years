// A field in the mist. Outlines and patches of shadow traced in the
// coordinates of four CC0 photographs from pxhere.com/en/photo/…
import { bloom, brushRandom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, ground, mix, wash } from "../kit";

const fog = mix(C.water, C.paper, .59);
const dusk = mix(C.machine, C.ink, .61);
const grass = mix(C.ok, C.energy, .39);
const umber = mix(C.ink, C.energy, .32);

// PxHere 115309. The grass hides the legs up past the knees.
const cow = () => cached("cow", () => plate(312, 234, c => {
  c.translate(-289, -152);
  const shape = new Path2D(`M298 266Q292 235 305 228L316 223Q331 207 341 214
    Q375 216 392 209C430 207 464 194 501 198C485 184 505 177 515 189
    L520 186C504 175 511 163 530 164C530 167 513 166 517 176L523 174Q537 169 556 174
    Q569 173 570 169C570 165 562 162 563 160C580 165 580 176 563 185L562 188L567 191
    C573 182 580 182 587 186C600 191 578 211 566 204L567 212Q562 215 562 220L560 234
    Q562 237 559 239L562 261Q561 265 550 265L535 265
    L530 278L524 294L520 309L517 315L511 336L504 357L480 359L475 326
    Q461 331 430 336L405 340L400 368L368 374L356 345L340 323L335 359L311 361
    Q300 303 298 266Z`);
  fill(c, shape, mix(dusk, C.machine, .49));
  c.save();
  c.clip(shape);
  bloom(c, 383, 204, 103, 73, C.paper, .53, 18);
  bloom(c, 444, 309, 128, 64, C.ink, .5, 41);
  fill(c, `M295 273L301 228L335 208Q317 231 331 261L326 293Q306 286 303 291Z
    M350 291Q341 275 366 253L379 231Q372 212 389 208L466 190Q430 209 427 228
    Q436 261 412 282L377 271Q369 264 350 291Z
    M452 223Q453 205 469 196L494 195Q516 202 518 222L508 314L476 305L452 327
    Q415 279 436 264L450 248Z`, wash(C.ink, .81));
  fill(c, "M325 222L353 208L394 213L367 231L357 230L336 247Z", wash(C.paper, .45));
  bloom(c, 531, 223, 36, 59, C.ink, .72, 29);
  fill(c, "M527 175Q531 177 539 177L545 181L547 179L550 181L563 185L561 192L563 212L559 218L555 236L550 221Q552 197 535 190Z", wash(fog, .22));
  fill(c, "M537 189L540 184L544 185L547 179L551 180Q548 186 551 191L547 192L544 194Z", wash(fog, .88));
  fill(c, "M517 171Q512 178 520 183Q528 178 517 171M506 194Q510 196 512 201L507 199Z", wash(C.paper, .55));
  fill(c, "M533 250Q545 230 559 244L561 262Q545 267 534 264Z", mix(C.ink, C.dead, .27));
  fill(c, "M539 238Q554 228 559 243Q550 236 539 238M546 251Q552 254 558 249L555 259Q548 259 546 251", wash(fog, .48));
  fill(c, "M530 206Q535 209 539 214L535 215Q532 214 530 206M557 215L564 209Q567 218 557 215Z", C.ink);
  line(c, "M531 205Q535 205 539 211M534 211L535 212M556 214L562 209M562 214L564 214M561 218L558 231", wash(C.paper, .46), 1.13);
  fill(c, "M538 249Q542 245 546 247L545 251L542 249L538 252ZM554 255Q557 250 559 251L556 257Z", C.ink);
  line(c, "M546 254Q549 256 549 261M587 189Q579 190 572 196M513 193Q505 187 501 191", wash(C.ink, .84), 1.43);
  const rand = brushRandom(226);
  for (let i = 0; i < 430; i++) {
    const x = 494 + rand() * 70, y = 179 + rand() * 66;
    const dx = (536 - x) * .19;
    line(c, `M${x} ${y}q${dx * .47} 2 ${dx * .4} ${3 + rand() * 5}`, wash(i % 4 ? C.ink : C.paper, rand() * .29), .53);
  }
  grain(c, shape, .57);
  c.restore();
  line(c, shape, wash(dusk, .72), 1);
}));

// PxHere 500545, the first sheep on the left of the flock.
const sheep = () => cached("sheep", () => plate(152, 230, c => {
  c.translate(-46, -185);
  const wool = new Path2D(`M65 216Q62 207 69 205Q69 198 79 198L83 193L92 193
    Q105 188 107 196Q123 198 122 218Q136 219 132 229Q169 222 186 246
    Q197 273 188 320L181 358L174 365L173 391L167 392L162 361L146 361
    L138 394L131 406L125 362L113 361L118 403L110 402L101 351L97 381L92 404
    L85 399L86 369L75 350Q53 315 57 276L64 260L60 231Q43 221 65 216Z`);
  fill(c, wool, mix(C.paper, grass, .25));
  c.save();
  c.clip(wool);
  bloom(c, 81, 289, 72, 49, umber, .88, 513);
  bloom(c, 139, 273, 48, 45, C.machine, .57, 92);
  bloom(c, 166, 233, 68, 21, C.paper, .84, 44);
  fill(c, "M57 311Q92 345 119 275Q127 314 178 311L191 279V425H53Z", wash(C.ink, .74));
  fill(c, "M63 227Q62 262 71 274Q76 296 95 311Q119 290 121 267L128 227Z", wash(C.ink, .59));
  const rand = brushRandom(409);
  function fleece(x: number, y: number, w: number, strength: number) {
    c.save();
    c.translate(x, y);
    c.scale(w, w);
    c.rotate(1.7 * Math.sin(y * .04 + x * .1) + 1.8 * rand());
    const pigment = rand() > .5 ? C.ink : C.paper;
    line(c, "M-5 2C-10 -1 -3 -7 2 -5Q6 -4 5 0", wash(pigment, strength), .7 + 1.1 * rand());
    line(c, "M-3 -3Q0 -6 3 -4", wash(pigment, strength * .8), 1.3);
    c.restore();
  }
  for (let j = 0; j < 1870; j++) fleece(53 + rand() * 138, 190 + rand() * 169, .29 + .7 * rand(), rand() * .36);
  grain(c, wool, .63);
  c.restore();
  const face = new Path2D(`M53 224Q54 220 66 217L76 215Q91 212 108 215L120 219
    Q128 219 134 225Q130 232 118 231Q113 249 105 260Q101 268 91 268
    Q82 268 79 260Q68 248 66 230Q56 229 53 224Z`);
  fill(c, face, dusk);
  c.save();
  c.clip(face);
  bloom(c, 94, 243, 17, 19, C.dead, .54, 49);
  fill(c, "M76 228Q80 233 85 230Q90 224 98 228Q101 238 107 230L105 241Q104 262 93 263Q81 263 79 244Z", mix(C.paper, C.dead, .42));
  fill(c, "M77 226L87 228Q80 245 86 255L79 251M99 229Q100 237 106 237L110 226Z", wash(umber, .46));
  fill(c, "M84 241Q91 234 101 241L100 245Q92 249 85 245Z", wash(C.paper, .5));
  fill(c, "M84 246Q84 244 89 247Q92 248 98 246Q102 245 98 251L93 253L92 257L91 253Q85 252 84 246Z", C.ink);
  line(c, "M86 259Q92 258 98 259M58 224Q64 220 68 223M120 223Q124 222 129 225", C.ink, 1.1);
  line(c, "M89 261L95 261", wash(C.paper, .63), .78);
  grain(c, face, .5);
  c.restore();
  for (let i = 0; i < 460; i++) {
    const u = rand() * Math.PI, d = rand();
    const x = 92 + (29 - 7 * d) * Math.cos(u), y = 224 - (31 - d * 26) * Math.sin(u);
    fleece(x, y, .27 + .67 * rand(), .11 + .31 * rand());
  }
  fill(c, "M70 227Q74 223 80 226Q78 230 70 227ZM104 226Q109 222 114 225Q110 230 104 226Z", C.ink);
  line(c, "M74 226L75 226M109 226L110 226", wash(C.paper, .74), .84);
}));

const hills = () => cached("hills", () => plate(960, 540, c => {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  const rand = brushRandom(39);
  for (let j = 0; j < 31; j++) bloom(c, 960 * rand(), 300 * rand(), 258, 79, j % 4 ? C.paper : C.energy, .15, 121 + j);
  for (let i = 0; i < 3; i++) {
    const bank = new Path2D("M-20 550");
    for (let x = -20; x <= 980; x += 2)
      bank.lineTo(x, 279 + i * 77 + 37 * Math.sin(x / 153 + i * 3) - 14 * rand() ** 3);
    bank.lineTo(980, 550);
    const tint = mix(C.machine, grass, i * .23);
    fill(c, bank, mix(fog, tint, .42 + .2 * i));
    c.save();
    c.clip(bank);
    for (let j = 0; j < 24; j++) bloom(c, 960 * rand(), 316 + 251 * rand(), 203, 63, j % 3 ? fog : C.ink, .17, 12 + j);
    grain(c, bank, .79);
    c.restore();
  }
}));

const mist = () => cached("mist", () => plate(1400, 280, c => {
  const rand = brushRandom(720);
  for (let j = 0; j < 59; j++) bloom(c, 1400 * rand(), 121 + 106 * rand(), 220, 40 + 57 * rand(), fog, .29, j + 45);
}));

const meadow = () => cached("meadow", () => plate(960, 180, c => {
  const rand = brushRandom(120);
  for (let j = 0; j < 270; j++) {
    const x = rand() * 960, y = 191 + rand() * 22, h = 103 + 32 * Math.sin(x * .023) + 54 * rand() ** 4;
    const lean = 33 * (rand() - .5) + 12 * Math.sin(x * .015);
    const tone = mix(umber, grass, rand()), colour = wash(tone, .24 + rand() * .74);
    const stem = new Path2D(`M${x} ${y}q2 ${-h * .58} ${lean} ${-h}`);
    line(c, stem, colour, 1.1 + rand());
    fill(c, `M${x + lean * .15} ${y - h * .46}q-6 -37 -29 -51q15 7 29 51`, colour);
    if (h > 133 && j % 3 === 0) line(c, `M${x + lean} ${y - h}l${lean * .45} -16`, colour, 4.7);
  }
  bloom(c, 512, 176, 656, 42, dusk, .57, 33);
}));

export function pasture(c: Pen, t: number, start: number, year: number, flock: number) {
  const u = t - start;
  c.drawImage(hills(), 0, 0, 960, 540);
  if (t < year) c.drawImage(cow(), 168, 69, 624, 468);
  faded(c, ease(t, flock, .62), () => c.drawImage(sheep(), 508, 70, 335, 507));
  c.drawImage(mist(), -295 + u * 14, 271, 1400, 280);
  faded(c, .43, () => c.drawImage(mist(), -101 - u * 9, 307, 1400, 280));
  c.drawImage(meadow(), 0, 360, 960, 180);
}

// PxHere 3745 and 750431. The questioning profile and the hand raised
// to the forehead are kept in silhouette, looking in from the edges.
export function skeptics(c: Pen) {
  const figures = cached("skeptics", () => plate(960, 540, q => {
    function cut(path: Path2D, x: number, y: number, scale: number) {
      q.save();
      q.translate(x, y);
      q.scale(scale, Math.abs(scale));
      q.fillStyle = dusk;
      q.fill(path, "evenodd");
      q.clip(path, "evenodd");
      bloom(q, 330, 615, 585, 413, C.machine, .66, 94);
      bloom(q, 410, 206, 338, 220, C.membrane, .22, 620);
      if (scale < 0) {
        fill(q, "M466 115Q412 198 457 368Q521 552 467 652L684 664V110Z", wash(C.machine, .42));
        for (let i = 0; i < 17; i++) {
          const x = 466 - i * 11;
          line(q, `M${x} ${58 + i * 8}C${x - 97} 291 ${x + 78} 364 ${x - 37} ${842 - 4 * i}`, wash(C.ink, .3), 2.1);
        }
      }
      grain(q, path, .31);
      q.restore();
    }
    cut(new Path2D(`M-225 1500V884Q-112 603 26 520Q92 470 127 381L161 302
      C126 245 248 124 334 104Q392 90 438 108Q508 86 583 119L681 154L629 153
      Q679 211 709 202L700 177Q734 190 739 208Q791 236 811 306L818 290Q839 300 836 345
      Q888 341 907 349L961 369Q977 373 977 394L979 432Q990 444 996 481Q1016 508 1017 534
      Q1015 580 980 628L935 722Q923 733 924 779L914 895L919 1433Z
      M833 436Q830 463 842 505Q856 520 895 494L905 477Q889 461 887 446Z
      M730 476Q728 526 698 562L665 627L668 642Q637 678 604 692Q588 743 570 781
      Q559 806 529 779Q509 762 485 787Q473 800 447 783L436 789L419 773C402 800 413 824 381 829
      Q385 843 414 865L692 1205Q769 1070 798 831Q806 719 778 670Q750 628 775 468Z`), -41, 181, .273);
    cut(new Path2D(`M16 928Q46 687 96 498C125 310 219 1 437 20Q535 -7 531 155
      Q565 223 572 290Q562 339 573 365Q603 407 619 425Q639 451 605 472Q583 478 604 501
      Q610 524 593 529Q607 549 584 568Q580 578 587 597Q595 659 520 641L553 882L603 1042H0Z`), 1010, 167, -.45);
  }));
  c.drawImage(figures, 0, 0, 960, 540);
}
