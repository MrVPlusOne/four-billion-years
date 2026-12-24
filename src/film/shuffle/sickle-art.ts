// The same children and the same two faces of a card, from the single
// changed letter to the four possible draws.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, ground, mix, say, wash } from "../kit";

const { sin } = Math;
export const red = mix(C.selfish, C.ink, .25);
const bronze = mix(C.energy, C.ink, .62);
const dusk = mix(C.ink, C.membrane, .23);
const ochre = mix(C.energy, C.proton, .37);
const field = new Path2D("M-1 460Q137 437 311 453T620 454T962 462T1272 458V541H-1Z");

export function evening(c: Pen, t: number, pan = 0) {
  c.drawImage(cached("evening", () => plate(960, 540, p => {
    p.drawImage(ground(), 0, 0, 960, 540);
    const random = brushRandom(57);
    bloom(p, 120, 27, 545, 132, C.membrane, .17, 18);
    bloom(p, 780, 40, 392, 119, C.machine, .16, 8);
    bloom(p, 610, 382, 890, 195, C.energy, .44, 33);
    bloom(p, 71, 373, 430, 125, C.proton, .38, 31);
    bloom(p, 804, 386, 399, 88, C.selfish, .29, 29);
    dot(p, 551, 381, 82, mix(C.card, C.energy, .07));
    for (let i = 0; i < 42; i++) {
      const x = 960 * random(), y = 255 + 160 * random();
      bloom(p, x, y, random() * 146 + 42, 1 + 6 * random(), i % 3 ? C.paper : C.selfish, .11, 72 + i);
    }
    // Ridges get darker and more distinct as they get nearer.
    const mountains = [
      "M-3 340Q63 343 157 389T362 405L420 392L449 397Q538 377 582 397L729 372L835 385L961 326",
      "M-3 387L75 384Q209 428 315 410T604 416L733 390L793 398Q846 374 961 373",
      "M-3 417Q110 391 232 428L320 423L470 442Q523 447 704 413T961 429",
    ];
    mountains.forEach((path, i) => {
      const ridge = new Path2D(path + "V540H-3Z");
      fill(p, ridge, wash(dusk, .26 + i * .07));
      p.save();
      p.clip(ridge);
      bloom(p, 545, 419, 248, 96, ochre, .47, 2 + i);
      grain(p, ridge, .38);
      p.restore();
    });
  })), 0, 0, 960, 540);
  // The near bank travels with the child as the camera pans to the blood.
  c.save();
  c.translate(-pan, 0);
  c.drawImage(cached("foothill", () => plate(1268, 120, p => {
    p.translate(0, -420);
    fill(p, field, dusk);
    p.clip(field);
    bloom(p, 691, 459, 472, 71, C.energy, .35, 27);
    bloom(p, 298, 483, 389, 62, C.proton, .31, 65);
    grain(p, field, .66);
    const cuts = new Path2D();
    const random = brushRandom(1422);
    for (let i = 0; i < 1100; i++) {
      const x = random() * 1268, y = 455 + random() * 112;
      cuts.moveTo(x, y);
      cuts.quadraticCurveTo(x - 1, y - 12, x - 2 - 13 * random(), y - random() * 27);
    }
    line(p, cuts, wash(C.paper, .2), .86);
  })), 0, 420, 1268, 120);
  // The wind passes in a wave along the skyline.
  const rng = brushRandom(189);
  const tips = new Path2D();
  for (let i = 0; i < 880; i++) {
    const x = 1268 * rng(), y = 455 - 9 * sin(.01 * x) + 17 * rng();
    const h = 4 + rng() ** 3 * (14 + 44 * (x / 634 - 1) ** 4);
    const lean = h * (.41 + .2 * sin(.025 * x - 1.8 * t) - .52 * rng());
    tips.moveTo(x - 1.1, y + 3);
    tips.quadraticCurveTo(x, y - h * .64, x - lean, y - h);
    tips.quadraticCurveTo(x + 2, y - h * .57, x + 1.1, y + 3);
  }
  fill(c, tips, wash(dusk, .74));
  c.restore();
}

// Reduced from PxHere photos 711520, 1067392 and 1413405 (CC0).
const children = [
  { x: 124, y: 360, h: 250,
    path: "M103 136Q102 110 124 109Q144 111 148 121L147 140Q153 138 145 149Q145 154 142 154L141 157" +
      "Q157 159 161 163L169 178L179 187L186 188L189 195L202 204Q208 207 203 218Q199 223 196 215" +
      "L191 215L186 212L177 213Q169 211 164 199L159 197L156 204Q160 215 155 235L157 262" +
      "L164 301Q170 318 158 335L157 356L139 357L136 327L127 299L126 279L122 304L113 312L117 329L109 362" +
      "L82 359L89 336L86 307L92 303L91 259L98 238L92 222L93 212L89 212L86 216L70 223Q65 229 63 225" +
      "L56 226L54 228L52 227Q51 235 48 230Q45 222 53 215L62 212L69 204L76 199L81 192Q81 172 94 162" +
      "Q97 157 105 161L111 159L108 151Q104 153 100 140Q99 133 103 136Z",
    light: "M101 134Q108 122 119 125L144 133L148 160L122 169L104 157ZM92 213Q94 198 88 180L95 173L99 208Z" +
      "M110 242Q122 239 157 225L158 254L132 259L113 283L128 261Q133 271 162 273L158 342H147L121 301L94 317Z" },
  { x: 764, y: 591, h: 434,
    path: "M691 260Q714 258 740 190Q758 145 794 160Q811 165 823 198Q841 253 870 269Q855 266 845 255" +
      "L871 280L846 265L863 290Q883 306 904 307Q909 289 918 296Q926 292 928 298Q938 294 939 306" +
      "L934 305Q931 322 907 333Q894 343 822 301L825 318L819 300L812 316L801 379Q817 421 812 545" +
      "L805 564L790 566L787 596H759L753 548L736 553L732 594L705 594L705 557L697 557Q674 429 712 360" +
      "L718 292Q705 301 686 318Q650 342 650 370L646 382L640 381Q638 388 632 384Q626 377 628 361" +
      "Q650 316 678 299L701 281L691 282L712 262L686 277L704 257Z",
    light: "M741 192Q763 144 809 168Q834 245 863 280L812 258L817 297L799 242L805 268L783 220" +
      "Q792 317 726 326Q749 304 751 276L728 311L738 260L699 292Q725 251 741 192ZM734 382L693 540L698 412Z" },
  { x: 457, y: 571, h: 554,
    path: "M468 76Q468 34 489 30Q502 15 515 20L526 17L535 24Q555 37 555 76L558 84L552 82L540 105" +
      "L536 107Q531 120 519 130Q536 132 534 219L521 225L527 251L532 345L528 349L524 358L520 357L517 360" +
      "L514 359L522 427L508 430Q512 454 470 479L465 542L472 575L442 578L435 494L403 514Q395 531 412 561" +
      "L391 575L372 523Q342 499 384 489L446 446L445 430L425 419L427 410L411 358L397 348L387 305L390 268" +
      "Q354 240 375 212L367 205L398 168Q396 142 440 116Q463 114 468 96Q455 75 468 76ZM500 302L510 319L512 308L507 293Z",
    light: "M368 209L399 215L390 272L396 306Q430 311 504 292L505 235L536 212L532 346L514 363L510 309L504 294" +
      "L387 312L353 253ZM446 432Q500 426 519 429L457 500L480 563L438 550L432 494L405 513Z" },
  { x: 174, y: 556, h: 504,
    path: "M163 93Q173 44 210 57Q238 55 241 86Q256 86 251 103L249 120L239 129Q238 150 217 164L214 169" +
      "Q244 184 224 205Q231 224 232 244Q245 272 227 297Q249 307 223 331Q220 344 211 349" +
      "Q221 392 216 443Q215 461 207 467L175 531L177 562L137 562Q119 531 145 523Q147 477 157 450" +
      "Q163 423 150 406L120 353L114 333L110 330L110 286Q71 248 79 234Q85 219 109 193Q137 156 166 146" +
      "L161 130L162 119L153 110L160 98Q142 121 117 131Q131 101 163 93ZM106 236L121 269L120 222Z",
    light: "M210 164L226 171L171 232L188 265L206 279Q215 300 235 309L211 343L196 342Q211 315 184 293" +
      "Q138 242 178 198ZM110 329Q147 358 207 306L164 372Q189 446 141 529L109 525ZM120 188Q123 165 157 156L142 190Z" },
].map(k => ({ ...k, shape: new Path2D(k.path) }));

export function child(c: Pen, i: number, x: number, height: number, pan = 0) {
  const k = children[i];
  const base = 462 - 9 * sin(.01 * (x + pan));
  c.save();
  c.translate(x, base);
  c.scale(height / k.h, height / k.h);
  c.translate(-k.x, -k.y);
  c.fillStyle = dusk;
  c.fill(k.shape, "evenodd");
  c.clip(k.shape, "evenodd");
  fill(c, k.light, wash(ochre, .13));
  line(c, k.shape, wash(C.ink, .34), 4);
  c.restore();
  const grass = new Path2D(), random = brushRandom(62 + i);
  for (let j = 0; j < 66; j++) {
    const u = x + random() * 80 - 40;
    grass.moveTo(u, base + 6 * random());
    grass.lineTo(u - random() * 9, base - 3 - random() * 16);
  }
  line(c, grass, wash(bronze, .82), 1.25);
}

type Face = "A" | "T" | "back";
export function card(c: Pen, x: number, y: number, w: number, face: Face, turn = 1) {
  const tile = cached("card-" + face, () => plate(100, 126, p => {
    const back = face === "back", changed = face === "T";
    const ink = back ? C.membrane : changed ? C.selfish : C.ok;
    const border = mix(ink, C.ink, .55);
    const body = new Path2D();
    body.roundRect(4, 4, 92, 118, 9);
    fill(p, body, mix(ink, C.card, changed ? .04 : back ? .56 : .89));
    p.save();
    p.clip(body);
    bloom(p, 80, 101, 103, 69, changed ? red : ink, changed ? .59 : .22, 9);
    bloom(p, 31, 7, 74, 29, C.card, .21, 10);
    grain(p, body, .35);
    p.restore();
    line(p, body, border, 4);
    const inset = new Path2D();
    inset.roundRect(11, 11, 78, 104, 5);
    line(p, inset, wash(changed ? C.card : border, .67), 1.3);
    if (back) {
      const diamond = "M50 27L74 63L50 99L26 63Z";
      fill(p, diamond, border);
      line(p, diamond, C.paper, 3);
      dot(p, 50, 63, 6, C.paper);
    } else say(p, face, 50, 63, { color: changed ? C.card : border, size: 73, weight: 720, halo: false });
  }));
  c.drawImage(tile, x - w * turn / 2, y - w * .63, w * turn, w * 1.26);
}

export function pair(c: Pen, x: number, y: number, w: number, a: Face, b: Face) {
  card(c, x - w * .54, y, w, a);
  card(c, x + w * .54, y, w, b);
}

export function shield(c: Pen, x: number, y: number, size: number) {
  const tile = cached("shield", () => plate(140, 150, p => {
    const d = new Path2D("M70 6Q93 20 128 23C126 85 120 112 70 144C19 113 14 84 12 23Q44 22 70 6Z");
    const green = mix(C.ok, C.membrane, .34);
    fill(p, d, mix(green, C.paper, .19));
    p.save();
    p.clip(d);
    bloom(p, 99, 90, 73, 78, dusk, .47, 59);
    bloom(p, 28, 45, 65, 69, C.paper, .36, 27);
    fill(p, "M70 0V146H140V-5Z", wash(C.ink, .17));
    const cuts = new Path2D();
    for (let j = 0; j < 11; j++) {
      cuts.moveTo(145, 42 + 4 * j);
      cuts.quadraticCurveTo(130, 114 + 4 * j, 56, 145 + 3 * j);
    }
    hatch(p, d, cuts, wash(C.ink, .61));
    grain(p, d, .8);
    p.restore();
    line(p, d, C.ink, 12);
    line(p, d, mix(C.energy, C.paper, .33), 7);
    line(p, d, bronze, 1.3);
    line(p, "M70 14V136", wash(C.card, .58), 2);
    for (const s of [-1, 1]) for (const [u,v] of [[48,32],[44,69],[27,106]]) {
      dot(p, 70 + s * u, v, 4, bronze);
      dot(p, 69 + s * u, v - 1, 2.6, C.energy);
    }
  }));
  c.drawImage(tile, x - size * .7, y - size * .75, size * 1.4, size * 1.5);
}

export function knife(c: Pen, x: number, y: number, size: number) {
  const tile = cached("knife", () => plate(164, 160, p => {
    const blade = new Path2D("M56 91L150 12Q141 61 75 113L68 104L61 105Z");
    fill(p, blade, mix(C.machine, C.paper, .63));
    p.save();
    p.clip(blade);
    bloom(p, 79, 65, 70, 78, C.membrane, .28, 17);
    fill(p, "M43 88L153 7Q107 68 68 102Z", wash(dusk, .48));
    grain(p, blade, .7);
    for (let j = 0; j < 7; j++) line(p, `M${61 + 5 * j} 105l1-50`, wash(C.ink, .5), .9);
    p.restore();
    line(p, blade, dusk, 3);
    line(p, "M77 104Q122 66 140 34", C.card, 3);
    const handle = "M51 88L77 116L66 123L62 118Q31 137 24 151L8 136Q11 128 21 126L52 100L44 94Z";
    fill(p, handle, red);
    line(p, handle, C.ink, 3);
    for (const [u,v] of [[24,137],[49,115]]) {
      dot(p, u, v, 3.7, C.ink); dot(p, u, v, 2.5, C.energy);
    }
    fill(p, "M51 88L77 116L66 123L44 94Z", mix(C.energy, C.paper, .23));
    line(p, "M51 88L77 116L66 123L44 94Z", bronze, 2);
  }));
  c.drawImage(tile, x - size * .82, y - size * .8, size * 1.64, size * 1.6);
}
