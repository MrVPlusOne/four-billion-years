import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const sienna = mix(C.ink, C.proton, .55);
const palm = mix(C.ok, C.ink, .31);
const surf = mix(C.ok, C.membrane, .47);
const slate = mix(C.machine, C.ink, .68);
const shade = mix(C.machine, C.paper, .58);

function tree(c: Pen, x: number, y: number, s: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const rng = brushRandom(seed);
  const trunk = new Path2D("M-9 0Q-59 131 -35 443L5 443Q-38 149 9 0Z");
  fill(c, trunk, mix(C.paper, sienna, .55));
  line(c, trunk, sienna, 2);
  c.save(); c.clip(trunk);
  line(c, "M-9 0Q-56 132 -31 443", wash(C.ink, .52), 19);
  for (let j = 0; j < 440; j += 8 + rng() * 9)
    line(c, `M-52 ${j}q29 17 66 -5`, wash(sienna, .63), 2 + rng() * 2);
  grain(c, trunk, .85);
  c.restore();
  for (let j = 0; j < 13; j++) {
    const a = (j - 6) * .45 - .25;
    const ink = mix(palm, j % 3 === 2 ? C.energy : surf, .18 + rng() * .41);
    const length = 91 + rng() * 130;
    const dx = Math.sin(a) * length, dy = -Math.cos(a) * length * .64;
    const droop = 46 + 75 * rng();
    const leaves = new Path2D();
    for (let i = 0; i < 36; i++) {
      const u = i / 37, v = Math.sin(u * Math.PI) ** .52;
      const px = dx * u, py = dy * u + droop * u * u;
      const nx = v * (10 + rng() * 22) * (i % 2 ? 1 : -1);
      const tx = px + dx * .155 + nx * Math.cos(a);
      const ty = py + 35 * v + dy * .13 + nx * Math.sin(a);
      leaves.moveTo(px, py);
      leaves.quadraticCurveTo(tx, py + (ty - py) * .3, tx, ty);
      leaves.quadraticCurveTo(tx - 4, py + (ty - py) * .45, px - 3, py + 3);
    }
    fill(c, leaves, ink);
    line(c, leaves, wash(ink, .8), 1.2);
    line(c, `M0 0Q${dx * .5} ${dy * .5} ${dx} ${dy + droop}`, ink, 3);
  }
  c.restore();
}

function garden(c: Pen) {
  c.drawImage(ground("water"), 0, 0, 960, 540);
  bloom(c, 640, 0, 580, 204, C.card, .54, 61);
  bloom(c, 150, 35, 350, 158, surf, .15, 19);
  const rng = brushRandom(134);
  for (let i = 0; i < 52; i++)
    bloom(c, rng() * 960, 228 + rng() * 174, 122, 102, mix(surf, C.energy, rng() * .35), .53, i + 1);
  tree(c, 739, 88, .78, 53);
  // The two deep verandas, louvred shutters and square pillars of the house.
  const stucco = new Path2D("M210 399V136L465 66L744 136V399Z");
  fill(c, stucco, C.card);
  fill(c, "M210 135H744V174L210 208ZM210 243H744V278L210 337Z", shade);
  fill(c, "M276 111V53H301V107M590 100V51H614V94", C.paper);
  line(c, "M274 52H304M587 50H617", sienna, 6);
  fill(c, "M175 138L324 65L607 63L774 138Z", mix(C.proton, C.machine, .48));
  for (let i = 0; i < 31; i++)
    line(c, `M${324 + i * 9.44} 65L${175 + i * 20} 138`, wash(C.paper, .53), 1.1);
  line(c, "M175 138L324 65L607 63L774 138", sienna, 2.4);
  for (const y of [143, 250]) {
    for (let j = 0; j < 5; j++) {
      const x = 263 + j * 106;
      c.save(); c.translate(x, y);
      fill(c, "M-19 95V19H19V95Z", C.inkSoft);
      line(c, "M-19 95V19H19V95M0 19V94M-19 39H19M-19 60H19", C.paper, 2);
      for (const sign of [-1, 1]) {
        c.save(); c.scale(sign, 1);
        fill(c, "M22 96V19H41V96Z", palm);
        for (let k = 22; k < 95; k += 4) line(c, `M25 ${k}h14`, wash(C.paper, .39), 1);
        c.restore();
      }
      c.restore();
    }
    line(c, `M184 ${y}H770`, C.paper, 12);
    line(c, `M184 ${y + 6}H770`, C.inkSoft, 1.4);
    for (let x = 198; x <= 751; x += 8) line(c, `M${x} ${y + 70}v32`, C.paper, 3.2);
    line(c, `M194 ${y + 70}h559`, C.card, 6);
    line(c, `M194 ${y + 67}h559`, sienna, 1.6);
    for (let i = 0; i < 6; i++) {
      const x = 198 + i * 110;
      line(c, `M${x} ${y + 3}v103`, C.paper, 12);
      line(c, `M${x + 6} ${y + 5}v98`, wash(C.ink, .49), 2.4);
      line(c, `M${x - 9} ${y + 8}h19`, C.card, 5);
    }
  }
  tree(c, 140, 53, 1.13, 82);
  tree(c, 851, 37, 1.44, 178);
  for (let i = 0; i < 56; i++) {
    const x = 960 * rng(), y = 334 + 75 * rng() - .00037 * (x - 476) ** 2;
    bloom(c, x, y, 58, 44, mix(palm, C.energy, rng() * .39), .85, i + 77);
    if (i % 3) continue;
    for (let j = 0; j < 14; j++) dot(c, x + 38 * rng(), y + 27 * rng(), 2 + rng() * 5, mix(C.selfish, C.paper, rng() * .62));
  }
  const wall = new Path2D("M0 364Q442 360 960 364V540H0Z");
  fill(c, wall, C.paper);
  fill(c, "M0 426H960V540H0Z", mix(C.paper, C.energy, .21));
  fill(c, "M0 457H960V478L0 504Z", mix(C.paper, sienna, .43));
  line(c, "M0 426H960M0 457H960", sienna, 2);
  for (let i = 0; i < 25; i++)
    bloom(c, 960 * rng(), 480 + 60 * rng(), 108, 33, sienna, .095, 800 + i);
  const whole = new Path2D(); whole.rect(0, 0, 960, 540);
  grain(c, whole, .29);
}

// Reclining tabby, after Brian0918's public-domain photograph,
// Wikimedia Commons, Male polydactyl grey house cat.jpg.
function tabby(c: Pen) {
  const cat = new Path2D(`M-107 512Q-122 473 4 397L104 305Q205 192 300 178Q467 136 697 131
    Q719 128 719 111C723 78 739 77 761 88Q822 64 879 108L959 126Q927 159 917 181
    Q930 239 847 304Q879 351 770 397Q815 440 759 520Q704 549 709 489L720 457L675 443
    Q681 502 702 578Q692 608 645 591L631 571L590 442Q511 453 375 525L372 543Q489 544 471 587
    Q454 613 345 596L309 657L199 676L210 571L201 509Q107 462 111 385
    C44 426 -74 567 -107 512Z`);
  fill(c, cat, mix(C.paper, slate, .49));
  c.save(); c.clip(cat);
  bloom(c, 315, 185, 358, 219, slate, .8, 123);
  bloom(c, 436, 423, 94, 119, C.paper, .94, 4);
  bloom(c, 721, 358, 84, 69, C.paper, .94, 54);
  bloom(c, 828, 106, 109, 79, slate, .86, 27);
  fill(c, "M673 424Q735 384 764 401L719 450Q813 388 763 466L728 500Q789 507 777 539H712L666 459Z", C.paper);
  fill(c, "M643 558Q661 572 682 549L708 585L667 612L627 580Z", C.paper);
  const rng = brushRandom(55);
  for (let i = 0; i < 12; i++) {
    c.save(); c.translate(142 + i * 34, 193 - i * 4);
    c.rotate(i * -.046);
    c.scale(.72 + .6 * rng(), .7 + .58 * rng());
    fill(c, "M0 -85Q-12 41 106 143Q-15 70 -18 -60Z", wash(C.ink, .68)); c.restore();
  }
  for (let i = 0; i < 9; i++) {
    const y = 318 + i * 31;
    const x = 163 + i * 7;
    fill(c, `M${x} ${y}q96 -51 ${218 - i * 6} 8q-122 -29 -158 6Z`, wash(C.ink, .79));
    fill(c, `M${550 + i * 12} ${y - 27}q36 -31 ${112 - i * 5} 15q-50 -16 -69 3Z`, slate);
  }
  fill(c, "M711 223Q755 223 812 284Q832 256 880 246L847 299Q800 343 752 297Z", C.paper);
  fill(c, "M719 131Q715 40 785 145L756 134L785 165ZM876 153L945 131L900 173Z", mix(C.paper, sienna, .19));
  line(c, "M754 228L789 242M845 251L885 245M822 219L787 79M842 222L836 75M697 192L767 229M871 265L921 238", C.ink, 9);
  fill(c, "M791 287L828 290L808 305Z", sienna);
  grain(c, cat, .7); c.restore();
  line(c, cat, C.ink, 4.6);
  line(c, `M580 162Q474 257 592 442M698 130Q654 265 803 314M112 372Q146 312 175 314M375 525L344 596
    M674 445L655 366M663 415L765 391M710 490Q737 480 764 500M721 461L763 438M648 591L651 577M667 591L671 578`, C.inkSoft, 4);
  for (let i = 0; i < 4; i++) line(c, `M782 281Q707 ${249 + 12 * i} 637 ${297 + 17 * i}M841 282q42 ${-8 + 10 * i} 71 ${15 + 21 * i}`, C.paper, 2.3);
}

// Jessie Tarbox Beals's 1903–28 portrait of a seated cat, Schlesinger
// Library, no known restrictions. The tuxedo has the kitten's white socks.
function sitter(c: Pen) {
  const shape = new Path2D(`M81 132Q74 80 88 81Q96 80 120 112Q138 106 153 112Q176 81 186 81
    Q195 82 186 134Q197 165 185 192Q207 219 231 291Q259 349 222 394Q221 410 207 407
    Q208 431 152 418Q103 438 101 410Q78 409 83 377Q59 352 82 246Q77 223 82 178Q74 157 81 132Z`);
  line(c, "M125 349Q49 350 36 382", slate, 32);
  fill(c, shape, slate);
  c.save(); c.clip(shape);
  bloom(c, 237, 333, 110, 97, C.ink, .75, 44);
  bloom(c, 102, 129, 39, 66, C.machine, .74, 82);
  fill(c, `M74 174Q120 195 138 129Q154 187 194 177L196 214Q185 228 143 250Q118 267 149 263
    Q175 273 158 359Q137 304 109 296Q88 266 82 247Z
    M73 399Q91 383 110 389L145 412Q182 414 195 394L224 384V440H84Z`, C.paper);
  fill(c, "M85 120Q76 60 112 117M160 119Q195 65 181 123", mix(sienna, C.paper, .49));
  line(c, `M97 260Q103 323 114 377L101 409M151 418L154 354M206 407Q203 388 211 361L208 302
    M120 414L121 424M137 416L137 424M184 412L184 424M198 412L198 422`, C.ink, 2.8);
  line(c, "M80 181Q86 209 134 203Q169 209 187 182M85 124L113 113M159 117L184 126", wash(C.inkSoft, .74), 2.8);
  const eyes = new Path2D("M105 147Q116 134 131 153Q120 164 105 147M151 154Q164 133 177 147Q168 162 151 154");
  fill(c, eyes, C.energy); line(c, eyes, C.ink, 2.2);
  for (const x of [120, 163]) {
    dot(c, x, 149, 6, C.ink);
    dot(c, x + 1, 147, 1.7, C.card);
  }
  fill(c, "M133 167L150 166L142 175Z", sienna);
  line(c, "M142 175Q142 184 130 183M142 175Q146 185 154 182", C.ink, 2.5);
  const rng = brushRandom(370);
  for (let i = 0; i < 360; i++) {
    const x = 72 + 174 * rng(), y = 102 + rng() * 290;
    line(c, `M${x} ${y}l${(x - 147) / 7} ${5 + 10 * rng()}`, wash(C.paper, .16), 1.3);
  }
  grain(c, shape, .6); c.restore();
  line(c, shape, C.ink, 3.1);
  for (let i = 0; i < 4; i++)
    line(c, `M124 173Q69 ${164 + i * 6} 51 ${191 + 7 * i}M155 172q41 ${-4 + i * 7} 65 ${9 + i * 10}`, C.card, 1.5);
}

function cats(c: Pen, t: number) {
  const k = Math.cos(t * 2.4);
  c.save();
  c.translate(251, 438); c.scale(.305, .297 + k * .0033); c.translate(0, -670);
  tabby(c); c.restore();
  c.save(); c.translate(41, 120); c.scale(.69, .69); sitter(c); c.restore();
  // A third cat watches the garden, its tail loose over the parapet.
  c.save(); c.translate(796, 400);
  const rust = mix(C.proton, C.energy, .34);
  const tail = new Path2D(`M25 -21C83 8 21 75 ${76 + 20 * k} 112`);
  line(c, tail, sienna, 20); line(c, tail, rust, 16);
  const shape = new Path2D("M-38 -6Q-62 -45 -32 -86Q-33 -117 -20 -135Q-37 -148 -33 -177L-32 -198L-13 -181Q0 -185 12 -181L31 -199L32 -177Q42 -151 24 -135Q36 -104 34 -85Q61 -27 37 -6Q6 5 -38 -6Z");
  fill(c, shape, rust);
  c.save(); c.clip(shape);
  bloom(c, 29, -49, 40, 69, sienna, .76, 51);
  for (let i = 0; i < 6; i++) {
    const y = -140 + 20 * i;
    fill(c, `M-52 ${y}q25 -3 53 7q-45 -4 -50 8ZM53 ${y - 4}q-25 -6 -50 15l54 -6Z`, wash(sienna, .71));
  }
  grain(c, shape, .62); c.restore();
  line(c, shape, sienna, 2);
  c.restore();
  // Hibiscus leaves on the near side of the wall. The photograph cuts
  // off the tabby's foreshortened hind leg here.
  c.drawImage(cached("leaves", () => plate(545, 173, q => {
    const rng = brushRandom(743);
    for (let i = 0; i < 38; i++) {
      q.save();
      q.translate(280 + (rng() - .5) * 259, 194 + 36 * rng());
      q.rotate((rng() - .5) * 2);
      const ink = mix(palm, C.energy, .33 * rng());
      const l = 77 + 98 * rng();
      fill(q, `M0 0 Q-58 -66 0 ${-l}Q54 -78 0 0`, ink);
      line(q, `M0 0 Q-10 -66 0 ${-l + 5}`, wash(C.paper, .34), 1.3);
      q.restore();
    }
    fill(q, "M319 167Q220 125 252 9Q341 49 319 167", palm);
    line(q, "M319 167Q287 89 255 15M283 74L262 66M299 116L266 98", wash(C.paper, .45), 1.5);
    fill(q, "M284 183Q243 56 340 1Q369 99 284 183", mix(palm, C.energy, .25));
    line(q, "M284 183Q303 81 338 8M306 89L333 67M316 61L311 42M295 130L325 105", wash(C.paper, .39), 1.4);
  })), 40, 367, 545, 173);
}

// Dorsal view traced in a 480 × 590 crop, toes up. Separate the two
// little white tufts on the inner side of the mitten for counting.
// Snake-eyes01, Polydactyl kitten.JPG, Wikimedia Commons, public domain.
function mitten(c: Pen) {
  const paw = new Path2D(`M217 620Q207 575 148 558C83 537 54 484 66 406
    Q28 361 70 333Q70 302 117 303Q101 284 104 248Q84 183 105 143Q106 103 153 87
    Q182 39 220 58C247 13 299 52 307 96Q338 81 362 140Q393 212 376 256
    Q392 295 414 334Q470 412 514 414L583 620Z`);
  fill(c, paw, slate);
  c.save();
  c.clip(paw);
  bloom(c, 70, 463, 146, 76, C.machine, .57, 52);
  bloom(c, 257, 513, 155, 155, C.ink, .81, 62);
  bloom(c, 424, 347, 133, 175, C.machine, .56, 81);
  const sock = new Path2D("M34 250Q123 277 146 281T248 281Q326 261 431 305L400 25H42Z");
  fill(c, sock, C.card);
  fill(c, "M38 361Q76 374 132 354Q148 413 183 391Q201 353 143 333L125 274H18Z", C.paper);
  const grey = mix(C.paper, slate, .26);
  fill(c, "M154 87Q133 145 175 178Q151 217 165 265Q127 299 95 258L89 105ZM308 92Q321 118 280 173Q296 151 323 143L345 246Q394 223 382 101Z", grey);
  fill(c, "M104 258Q144 290 198 268Q285 297 379 233L383 300Q284 272 276 334Q167 260 134 312L105 284ZM135 315Q116 358 166 396L125 403L105 365Z", wash(C.machine, .27));
  fill(c, "M119 305Q158 349 121 386Q102 399 71 393Q131 388 107 345Z", wash(C.ink, .52));
  fill(c, "M132 339Q145 394 174 389Q196 386 188 359Q212 401 173 415Q126 411 132 339", wash(C.ink, .55));
  bloom(c, 211, 157, 151, 71, C.paper, .55, 38);
  bloom(c, 346, 207, 48, 119, C.machine, .22, 22);
  bloom(c, 145, 459, 91, 66, C.paper, .17, 28);
  line(c, "M156 79Q127 150 160 199M221 53Q225 105 210 137M307 91Q311 125 296 160M117 303Q144 335 126 375Q118 393 96 393M133 325Q166 319 188 357Q202 396 172 400Q150 404 131 376", wash(slate, .86), 2.2);
  const rand = brushRandom(46);
  for (let i = 0; i < 1350; i++) {
    const x = 36 + rand() * 470, y = 52 + rand() * 530;
    const dx = (x - 202) * .063 + rand() * 9 - 7;
    const len = 7 + rand() * 30;
    const white = y > 246 && rand() < .68;
    line(c, `M${x} ${y}q${dx * .4} ${-len * .52} ${dx} ${-len}`,
      white ? wash(C.paper, .23) : wash(slate, .12), .64 + rand() * .8);
  }
  for (let i = 0; i < 540; i++) {
    const x = 103 + rand() * 277, y = 259 + rand() * 30;
    const dx = (239 - x) * .17 + 22 * rand() - 11;
    fill(c, `M${x} ${y}l${dx} ${18 + 41 * rand()} L${x + 2.8} ${y - 3}Z`, wash(C.paper, .41));
    line(c, `M${x} ${y + 37}l${-dx} ${-12 - 28 * rand()}`, wash(C.ink, .25), .8);
  }
  grain(c, paw, .33); c.restore();
  line(c, paw, C.inkSoft, 2.1);
}

export function keyWest(c: Pen, t: number, close: number, number: number) {
  c.save();
  c.translate(-49 * close, 0);
  c.drawImage(cached("garden", () => plate(960, 540, garden)), 0, 0, 960, 540);
  cats(c, t);
  c.restore();
  faded(c, close, () => {
    c.drawImage(cached("paper", () => plate(960, 540, q => {
      q.drawImage(ground(), 0, 0, 960, 540);
      q.globalCompositeOperation = "destination-out";
      q.fillRect(0, 0, 410, 540);
      for (let i = 0; i < 24; i++) bloom(q, 417, i * 24, 72 + 16 * Math.cos(i), 106, C.paper, .64, 22 + i);
    })), 0, 0, 960, 540);
    c.translate(509 + (1 - close) * 63, 37);
    c.scale(.94, .94);
    c.drawImage(cached("mitten", () => plate(580, 590, mitten)), 0, 0, 580, 590);
    const points = [[404, 88], [299, 21], [162, 36], [70, 113], [12, 433], [12, 270]];
    const ends = [[334, 145], [269, 74], [186, 88], [121, 148], [163, 377], [88, 332]];
    points.forEach(([x, y], i) => {
      const [a, b] = ends[i], ink = i === 5 ? C.selfish : C.ink;
      faded(c, ease(number, i * .072, .53), () => {
        const d = `M${a} ${b}L${lerp(x, a, .17)} ${lerp(y, b, .17)}`;
        line(c, d, C.paper, 4); line(c, d, ink, 1.45);
        dot(c, a, b, 3.4, ink);
        say(c, String(i + 1), x, y, { size: i === 5 ? 41 : 27, weight: 700, color: ink });
      });
    });
  });
}
