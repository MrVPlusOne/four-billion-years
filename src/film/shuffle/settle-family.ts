import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, W, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { pea } from "./loose-art";
import { card, emblem } from "./settle-art";
import { night } from "./settle-night";

const gold = mix(C.energy, C.paper, .45);
const dusk = mix(C.ink, C.selfish, .19);
const cloth = mix(C.ink, C.membrane, .34);
const copper = mix(C.selfish, C.energy, .48);

// Draw independently from each parent. This run gives two double copies,
// then none, then one. In the last hand the two carriers sit together.
const pick = brushRandom(127807);
const hands = Array.from({ length: 3 }, () =>
  Array.from({ length: 4 }, () => [pick() > .5, pick() > .5]));

export function family(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("quarter", zh, en);
  const parents = at("爸爸妈妈", "A mother and a father");
  const one = at("各带一份", "each carry one copy");
  const children = at("他们每生一个孩子", "Every child");
  const deal = at("都是一次抽签", "another roll");
  const four = at("四个里", "On average");
  const quarter = at("平均有一个", "one in four");
  const both = at("两边都抽到坏的", "gets the bad one");
  const wrinkle = at("跟那颗皱豆", "exactly like");
  const half = at("另外有两个", "And two in four");
  const shields = at("拿到的是盾牌", "get the shield");
  const sleep = at("替一个孩子", "What shields");
  const awake = at("和让另一个", "and what keeps");
  const same = at("是同一个字母", "is the very same letter");
  const dark = ease(t, Math.max(sleep, shields + 1.65), 1.05);
  const wide = ease(t, children, Math.min(1.35, deal - children + .62));
  const parentWidth = lerp(82, 65, wide);
  const parentY = lerp(346, 126, wide);
  const parentX = (j: number, marked: boolean) =>
    480 + (2 * j - 1) * 106 + (+marked - .5) * parentWidth * 1.07;
  if (dark < 1) {
    c.drawImage(cached("evening", evening), 0, -8 - 94 * wide + 4 * Math.sin(t * .43), W, 650);
    for (let j = 0; j < 2; j++) {
      const s = 2 * j - 1, x = 480 + s * lerp(280, 270, wide);
      const h = lerp(363, 195, wide), y = lerp(50, 17, wide);
      const tile = cached(j ? "father" : "mother", j ? father : mother);
      const width = tile.width / tile.height * h;
      const sit = ease(t, parents, .86);
      faded(c, .81 + .19 * sit, () => c.drawImage(tile, x - width / 2, y + 14 * (1 - sit), width, h));
      const show = ease(t, one + .16 * j);
      faded(c, show, () => {
        for (let k = 0; k < 2; k++) {
          card(c, parentX(j, !!k), parentY + (1 - show) * 32, parentWidth, !!k, (k - .5) * .21);
        }
      });
    }
    const redraw = lerp(deal, four, .4), last = quarter - .15;
    for (let i = 0; i < 4; i++) {
      const x = 156 + 216 * i;
      const born = ease(t, children + .9 + i * .04, .49);
      faded(c, born, () => {
        c.translate(x, 225 + 24 * (1 - born));
        c.scale(i < 2 ? 1 : -1, 1);
        c.drawImage(cached("child" + (i % 2), () => child(i % 2)), -77, 0, 154, 149);
      });
      // The left card is always from the mother. Go through the patterned
      // backs again for each fresh draw, including a repeated face.
      for (let j = 0; j < 2; j++) {
        const now = t - i * .04 - j * .03;
        const pass = ease(now, children + .24, .78);
        const flip = (at: number) => ease(now, at, .32) + ease(now, at + .36, .32);
        const turn = ease(now, lerp(children, deal, .43), .43) + flip(redraw) + flip(last);
        const face = Math.round(turn);
        const marked = hands[Math.floor(face / 2)][i][j];
        faded(c, ease(pass, 0, .34), () => {
          c.translate(lerp(parentX(j, marked), x + (j - .5) * 70, pass), lerp(parentY, 370, pass));
          c.scale(Math.abs(Math.cos(turn * Math.PI)), 1);
          const focus = i === 0 ? during(t, both, half, .48) : 0;
          card(c, 0, 0, 65 + focus * 4, marked, (j - .5) * .23, face % 2 === 0);
        });
      }
    }
    const count = during(t, last + .52, half + .33, .45);
    faded(c, count, () => {
      line(c, "M86 429L90 435H222L226 429", dusk, 2.1);
      const width = say(c, tr("平均", "On average"), 121, 456, { size: 23, weight: 630 });
      say(c, "1/4", 160 + width / 2, 456, { size: 36, weight: 750 });
    });
    const seed = during(t, wrinkle, half + .4, .5);
    faded(c, seed, () => pea(c, 45, 350 + 13 * seed, 35, 3, 1));
    for (const x of [372, 588]) {
      const reveal = ease(t, shields, .42);
      faded(c, reveal, () => emblem(c, x - 74, 269, 60 * reveal));
    }
    faded(c, ease(t, half, .5), () => {
      line(c, "M301 425L306 434H654L659 425", dusk, 2.1);
      say(c, "2/4", 480, 456, { size: 36, weight: 750 });
    });
  }
  faded(c, dark, () => night(c, t, sleep, awake, same));
}

// Pigment breaks up where the busts meet the unpainted paper.
function edge(c: Pen, width: number, height: number) {
  const rand = brushRandom(301);
  c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 390; i++) {
    const x = rand() * width, y = height - (1 + Math.sin(2 * x / width * Math.PI)) * 12 - rand() ** 2 * 45;
    line(c, `M${x - 67} ${y + 12}l125 -16`, wash(C.paper, .16 + rand() * .25), rand() * 12);
  }
  fill(c, `M0 ${height - 16}q${width / 2} -19 ${width} -8v35H0Z`, C.paper);
}

function evening() {
  return plate(W, 650, c => {
    c.drawImage(ground(), 0, 0, W, 650);
    bloom(c, 30, 116, 652, 359, C.energy, .24, 8);
    bloom(c, 941, 71, 578, 310, C.selfish, .18, 12);
    bloom(c, 451, 15, 708, 158, C.machine, .33, 7);
    bloom(c, 430, 212, 524, 93, C.energy, .34, 3);
    dot(c, 476, 177, 64, mix(gold, C.card, .91));
    const rand = brushRandom(78);
    for (let j = 0; j < 3; j++) {
      const ridge = new Path2D();
      for (let x = 0; x <= W; x += 3) {
        const y = 215 + 47 * j + Math.cos(.009 * x + 2 * j) * 21 + Math.sin(.031 * x + j) * 4;
        ridge.lineTo(x, y - rand() * 2);
      }
      ridge.lineTo(W, 356 + 82 * j);
      ridge.lineTo(0, 364 + 69 * j);
      fill(c, ridge, wash(j === 0 ? copper : C.machine, .16));
      grain(c, ridge, .12);
      for (let i = 0; i < 14; i++) {
        const x = rand() * W, y = 219 + j * 62 + 75 * rand();
        line(c, `M${x} ${y}l${rand() * 228} -2`, wash(C.card, .36), rand() * 4);
      }
    }
    bloom(c, 443, 479, 822, 172, C.paper, .85, 8);
    const sky = new Path2D();
    sky.rect(0, 0, W, 650);
    grain(c, sky, .09);
  });
}

// Contours and folds traced from three public-domain photographs by
// the President's Malaria Initiative. Flickr 31570765950, 43023839105,
// 31943803695. The two young profiles are repeated in reverse order.
function mother() {
  return plate(303, 460, c => {
    c.translate(-100, -30);
    const outline = new Path2D(`M208 97Q225 64 244 54Q273 37 316 63Q340 78 347 110C354 123 365 131 352 164
      L344 183L338 184L333 190L338 209Q338 217 324 215Q324 221 319 224L321 226Q317 231 311 233Q304 256 278 250
      L309 252L317 242L335 273L346 322Q385 369 399 475H135L119 339Q115 280 173 245L203 224L196 188L215 190L220 160
      L211 148Q196 199 168 155Q153 118 208 97Z`);
    fill(c, outline, dusk);
    c.save(); c.clip(outline);
    bloom(c, 320, 145, 80, 113, copper, .52, 44);
    fill(c, "M200 166L236 174Q261 236 281 252L329 288L202 244Z", wash(copper, .21));
    fill(c, "M163 92Q261-16 362 95L354 111Q326 94 307 99L283 136L253 152Q238 109 225 155L212 140L182 188Z", C.ink);
    line(c, "M248 175Q222 159 232 136Q244 119 251 145M210 121L214 88M301 171Q319 184 326 176M294 219Q309 227 317 225", wash(gold, .67), 2.8);
    fill(c, "M109 184L204 201Q253 256 306 260L319 238L379 337L237 453L154 505H78Z", cloth);
    line(c, "M206 199L264 264L305 277M164 256Q201 238 236 252M227 298L209 363M183 265Q184 300 159 315M169 268L154 300", wash(C.paper, .26), 2);
    line(c, "M180 267L154 282M176 280L160 307M184 288L174 316M215 254Q239 278 244 305M214 264L230 294", wash(C.water, .22), 1.6);
    fill(c, "M224 374Q291 344 349 319L419 485H204Z", mix(cloth, C.ok, .56));
    for (let r = 32; r <= 94; r += 14) {
      const d = new Path2D();
      d.ellipse(268, 347, r, r * .79, -.48, -.24, 3.21);
      line(c, d, dusk, 11);
      c.setLineDash([2, 9]);
      line(c, d, r < 51 ? copper : gold, 5);
      c.setLineDash([]);
    }
    grain(c, outline, .27);
    c.restore();
    line(c, outline, C.ink, 1.6);
    line(c, "M296 56Q335 69 347 110Q367 136 350 166M337 203L338 211L330 213", gold, 3);
    c.translate(100, 30);
    edge(c, 303, 460);
  });
}

function father() {
  return plate(495, 452, c => {
    c.translate(-450, -15);
    const head = new Path2D(`M732 166Q730 141 719 130Q718 102 694 65Q650 2 565 57
      Q535 80 526 123Q526 153 531 166L537 185L543 186Q531 224 543 223L551 224Q548 235 561 239
      L565 245Q556 255 569 261Q573 285 611 286L647 351L676 311Z`);
    fill(c, head, dusk);
    c.save(); c.clip(head);
    bloom(c, 558, 101, 141, 90, copper, .5, 26);
    fill(c, "M548 167Q563 193 612 165Q584 181 571 198L580 222L554 218Z", wash(C.ink, .67));
    line(c, "M561 182Q581 195 609 162M549 226Q569 219 587 235M674 153Q687 105 713 141Q728 170 689 192", C.ink, 5);
    line(c, "M675 143Q685 113 710 134M583 237L564 241M541 211L548 202", wash(gold, .56), 3);
    grain(c, head, .22);
    c.restore();
    line(c, "M638 33Q552 33 528 111L526 143M542 189Q533 211 542 222", gold, 3);
    const shirt = new Path2D(`M550 246L562 247Q567 271 590 281L622 282L666 261Q696 235 732 161
      L793 178Q889 202 902 278L913 408L933 455H573L561 419L503 452L456 366L502 332Q517 303 537 265Z`);
    fill(c, shirt, cloth);
    c.save(); c.clip(shirt);
    bloom(c, 751, 232, 164, 118, C.ok, .53, 7);
    for (let i = 0; i < 7; i++) {
      const x = 525 + 54 * i, y = 379 + 24 * Math.sin(i * 1.3);
      const band = new Path2D();
      band.ellipse(x, y, 18, 28, -.35, 0, Math.PI * 2);
      line(c, band, wash(gold, .69), 5);
      dot(c, x, y, 9, copper);
    }
    fill(c, "M731 165L804 209L737 283L728 226L667 272Z", wash(dusk, .48));
    line(c, "M548 254L614 280L636 326L633 447M640 324L677 260L745 172M726 223L736 276L806 211M703 397Q716 295 766 261", wash(gold, .64), 3.3);
    for (let i = 0; i < 8; i++) {
      line(c, `M${676 + i * 4} 382q5 -88 59 -106`, wash(C.paper, .22), 1.3);
    }
    grain(c, shirt, .31);
    c.restore();
    line(c, shirt, C.ink, 2);
    c.translate(450, 15);
    edge(c, 495, 452);
  });
}

function child(side: number) {
  return plate(300, 290, c => {
    c.save();
    c.translate(side ? -466 : -179, side ? -103 : -73);
    const head = new Path2D(side
      ? "M564 196C571 89 688 103 696 176Q697 210 678 231Q698 221 679 252Q677 267 665 264L641 295L678 327L555 398L560 293L566 276Q553 250 559 235Q548 236 552 209Q557 191 564 196Z"
      : "M279 179Q273 120 319 106Q365 90 392 131Q412 157 387 190Q392 209 366 217L370 245L323 274L312 241Q284 243 279 218L284 211Q274 206 281 196Z");
    const collar = side
      ? "M473 412Q471 319 549 305L566 287L574 383L653 325L640 293Q702 296 679 328Q722 350 735 405Z"
      : "M191 363Q202 225 272 216L317 234L330 249L373 226L391 249Q437 267 447 371Z";
    fill(c, head, dusk);
    c.save(); c.clip(head);
    grain(c, head, .26);
    if (side) {
      fill(c, "M565 195Q623 173 681 222L710 120L582 98Z", wash(C.ink, .48));
      line(c, "M564 192Q570 135 605 127M556 218Q555 203 561 205M672 247Q690 229 677 244M573 291Q604 314 632 299", wash(gold, .45), 3.4);
    } else {
      line(c, "M280 172Q285 122 319 106M366 203Q383 175 381 201M319 243L342 234", wash(gold, .39), 3.1);
    }
    c.restore();
    fill(c, collar, side ? cloth : mix(cloth, C.ok, .27));
    line(c, side ? "M554 304L570 390L675 314" : "M279 222L314 264L330 252L368 274L378 236", gold, 3.4);
    c.restore();
    edge(c, 300, 290);
  });
}
