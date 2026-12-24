// Two studies of Lepus californicus. A seated animal in shade and the
// sunlit pinna, turned into the same plane on both sides for comparison.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, cached, faded, ground, lerp, mix, wash } from "../kit";
import { fur, tufts } from "./ears-foxes";

const ochre = mix(C.proton, C.energy, .61);
const bark = mix(C.ink, ochre, .29), olive = mix(C.ok, ochre, .48);
const brown = mix(C.dead, bark, .52), flax = mix(C.paper, ochre, .28);
const blood = mix(C.selfish, C.ink, .29);

// PxHere 818173 (CC0), original reduced to 620 wide. Keep the hind feet
// on the sand as the head comes down and the ears swivel about their roots.
function seated(c: Pen) {
  const rabbit = new Path2D(`M207 324L247 320Q268 277 366 287C442 285 496 359 526 387
    Q572 439 557 485Q553 496 553 518L560 544L552 560Q524 587 471 578
    Q444 585 411 584L296 584Q282 583 275 577L226 577Q218 565 240 555L257 552
    Q281 524 284 481C250 457 185 424 196 351Z`);
  fill(c, rabbit, brown);
  c.save(); c.clip(rabbit);
  bloom(c, 380, 352, 92, 74, flax, .46, 4);
  bloom(c, 485, 431, 72, 123, C.ink, .5, 5);
  bloom(c, 322, 488, 59, 87, flax, .58, 34);
  bloom(c, 415, 546, 106, 28, C.ink, .5, 24);
  fill(c, "M194 391Q256 448 309 436Q380 409 393 376Q358 447 379 532L405 543L353 546Q333 522 331 490L302 556L231 579L231 462Z", wash(flax, .48));
  fill(c, "M343 447Q356 405 414 398Q481 377 528 465Q541 530 471 558L417 580L313 582L299 562L322 540L366 544Q395 545 379 520Z", wash(C.ink, .32));
  bloom(c, 418, 471, 60, 75, C.dead, .56, 16);
  fill(c, "M219 407Q246 453 284 470L281 506L226 558L245 575L276 550L316 474L289 518L306 462Z", wash(bark, .55));
  fill(c, "M554 505Q506 551 479 536L445 579L565 576Z", wash(C.ink, .88));
  fill(c, "M504 570Q534 561 551 540L575 546L547 579L481 585Z", wash(flax, .72));
  fill(c, "M267 580Q286 563 294 542Q337 531 375 551Q334 545 318 552L295 565L317 564L359 578Z", wash(flax, .54));
  // The glimpse of ground between the foreleg, belly and instep.
  fill(c, "M303 538L321 501L334 494L334 525L342 538Z", bark);
  bloom(c, 231, 378, 50, 33, bark, .67, 36);
  bloom(c, 289, 506, 25, 45, bark, .39, 14);
  grain(c, rabbit, .84); c.restore();
  const coat = [[249, 296, 177, 98, 16, 9], [407, 310, 153, 105, 11, 15], [393, 395, 160, 158, 6, 15], [341, 404, 71, 118, -2, 12], [201, 361, 130, 96, 5, 12], [255, 449, 64, 109, -7, 14], [291, 546, 212, 41, -13, 1]];
  fur(c, rabbit, wash(C.ink, .55), 118, coat);
  fur(c, rabbit, wash(flax, .67), 121, coat);
  line(c, rabbit, bark, 1.25);
  tufts(c, 91, wash(flax, .81), [[342, 287, 395, 293, 17, -5], [455, 319, 495, 354, 13, 2],
    [513, 377, 547, 417, 9, 8], [555, 469, 552, 535, 10, 4], [538, 563, 463, 580, -7, 6],
    [272, 580, 367, 583, -9, 3], [275, 510, 254, 555, -11, 6], [210, 406, 251, 458, -7, 12]]);
  line(c, "M323 495Q312 524 293 546L278 574M364 550Q338 537 304 544Q283 552 282 569M284 479Q302 464 302 437M375 516Q331 391 438 391M242 562L231 573M255 561L243 574M311 567Q293 568 292 581M322 534L335 535M499 531L524 517", wash(C.ink, .75), 1.65);
  line(c, "M402 293Q443 302 473 334M490 352Q524 376 548 421M557 516L559 538M413 398Q389 406 381 431", wash(flax, .82), 2.7);
}

function face(c: Pen) {
  const head = new Path2D(`M185 254Q187 231 221 226Q249 219 267 243
    Q261 274 274 303L285 354Q276 369 250 367Q216 380 201 353Q186 341 193 305
    Q187 297 192 287Q186 273 185 254Z`);
  fill(c, head, brown);
  c.save(); c.clip(head);
  bloom(c, 223, 249, 42, 39, C.ink, .51, 11);
  bloom(c, 214, 338, 26, 50, flax, .56, 24);
  bloom(c, 268, 314, 17, 31, C.ink, .51, 18);
  fill(c, "M187 276Q206 274 215 316Q200 306 190 320ZM246 320Q251 304 250 283L265 256Q278 293 246 320Z", wash(C.paper, .82));
  fill(c, "M211 282L226 292L249 272L245 302Q231 319 245 330L225 346Q222 325 213 307Z", wash(bark, .78));
  fill(c, "M203 325Q218 322 225 344L242 341Q259 326 263 348Q257 368 222 366L208 352Z", wash(C.paper, .87));
  bloom(c, 263, 284, 9, 14, C.ink, .53, 15);
  bloom(c, 197, 298, 9, 12, C.ink, .41, 21);
  bloom(c, 251, 326, 9, 19, C.paper, .43, 32);
  grain(c, head, .71); c.restore();
  const hairs = [[187, 237, 79, 65, -2, -10], [198, 281, 22, 57, -6, -7], [219, 281, 29, 46, -2, 9], [242, 300, 39, 63, 10, 7]];
  fur(c, head, wash(C.ink, .34), 79, hairs);
  fur(c, head, wash(flax, .45), 77, hairs);
  line(c, "M191 277L192 281M193 303Q185 333 201 353Q217 375 249 366M263 258L264 277", bark, 1.35);
  tufts(c, 17, wash(flax, .65), [[187, 248, 224, 226, -6, -8], [225, 227, 257, 234, -2, -11], [259, 253, 265, 277, 4, -7],
    [194, 301, 198, 347, -7, -3], [220, 368, 250, 366, -3, 5], [255, 311, 273, 301, 7, 0]]);
  for (const [shape, x, y] of [
    ["M191 291Q196 287 202 307Q190 306 191 291Z", 194, 296],
    ["M256 301Q256 275 262 277Q269 288 256 301Z", 261, 284],
  ] as const) {
    fill(c, shape, C.ink);
    c.save(); c.clip(new Path2D(shape));
    dot(c, x + .4, y + .4, 7.8, mix(ochre, bark, .47));
    dot(c, x, y, 6, C.ink);
    dot(c, x - 1, y - 1.6, 1.57, C.card);
    c.restore(); line(c, shape, C.ink, 1.4);
  }
  line(c, "M187 289Q194 287 198 293M256 285Q258 277 267 275M231 308L232 322", bark, 1.04);
  fill(c, "M219 334Q227 325 242 331Q251 343 235 352Q216 352 219 334Z", mix(bark, C.ink, .42));
  line(c, "M221 338Q219 343 228 348M244 335Q246 342 239 346M234 352L236 360Q244 361 248 358M236 360Q229 364 223 360", C.ink, 1.64);
  line(c, "M225 334L231 332", C.dead, 1.27);
  for (const s of [-1, 1]) {
    c.save(); c.translate(232, 340); c.scale(s, 1);
    for (let i = 0; i < 6; i++) {
      const x = 20 + 3 * Math.cos(i);
      dot(c, x, 2 + i * 1.7, .8, bark);
      line(c, `M${x} ${i * 1.7}q24 ${i * 2 - 12} ${49 + Math.sin(i) * 10} ${i * 10 - 18}`, wash(C.ink, .6), .63);
    }
    c.restore();
  }
}

// iNaturalist photograph 709700732 (CC0). Central artery and two long
// branches visible in transmission. Return at the outer margin as in
// ear-heat-art.ts. The calibre and pulse spacing are enlarged for the film.
const rim = new Path2D("M380 351C419 320 390 232 474 107Q511 56 567 98Q581 109 578 129Q580 220 505 279C466 299 468 341 439 383Z");
const inner = new Path2D("M420 350C431 301 410 249 484 126Q518 77 550 107Q560 113 559 129Q561 216 489 273Q454 302 439 354Z");
const trunk = "M425 347C442 264 465 283 491 211S523 152 530 126C539 101 554 124 550 151C544 223 501 251 469 287Q450 308 438 352";
const twigs = [
  "M451 280C485 254 516 218 536 170M475 257Q509 244 527 219M441 301Q443 261 439 242M467 259Q478 193 504 143",
  "M482 231Q460 216 477 162M471 209L456 202M485 184Q481 160 510 122M504 184L528 163L544 140M507 217Q523 203 536 203M440 280L452 246L454 218M450 312L468 284",
  "M452 244L447 221M456 235L466 227M466 208L460 190M477 201L473 179M503 256L501 235M510 248L522 222M511 217L525 209M503 167L515 139L513 118M495 193L505 160M469 263L479 246L490 215M520 169L527 157",
];

function pinna(c: Pen, tint: string, open: number, phase: number, study: number) {
  const tile = cached("pinna", () => plate(214, 325, p => {
    p.translate(-374, -70);
    fill(p, rim, brown);
    p.save(); p.clip(rim);
    bloom(p, 549, 105, 78, 45, C.ink, .93, 38);
    bloom(p, 545, 233, 34, 119, flax, .89, 59);
    bloom(p, 422, 262, 38, 76, C.ink, .62, 8);
    grain(p, rim, .68); p.restore();
    const strokes = [[402, 128, 160, 194, 5, -15], [450, 250, 133, 88, 9, -11], [471, 76, 114, 81, 3, -11]];
    fur(p, rim, wash(C.paper, .6), 18, strokes);
    line(p, rim, bark, 2.25);
    line(p, "M574 137Q571 222 502 276Q462 300 441 368", wash(flax, .87), 3.6);
  }));
  c.drawImage(tile, 374, 70, 214, 325);
  c.save(); c.clip(inner);
  fill(c, inner, tint);
  c.drawImage(cached("transmission", () => plate(160, 267, p => {
    p.translate(-410, -94);
    bloom(p, 538, 203, 30, 124, C.paper, .28, 15);
    bloom(p, 431, 279, 46, 77, bark, .48, 8);
    bloom(p, 503, 108, 56, 35, bark, .62, 4);
    bloom(p, 483, 233, 39, 23, C.paper, .21, 32);
    grain(p, inner, .58);
  })), 410, 94, 160, 267);
  const width = lerp(2.55, 8.9, open);
  twigs.forEach((d, i) => line(c, d, wash(blood, .76 - .13 * i), (.9 + width * .29) / (1 + .63 * i)));
  line(c, trunk, wash(blood, .48 + .52 * study), width + 1.95);
  line(c, trunk, mix(C.selfish, C.paper, .53), width - .65);
  c.setLineDash([3.5, 60.5]); c.lineDashOffset = -phase;
  line(c, trunk, blood, width);
  faded(c, open, () => { c.lineDashOffset -= 32; line(c, trunk, blood, width); });
  c.restore();
  line(c, inner, wash(bark, .75), 1.2);
}

export interface Ear {
  tint: string;
  open: number;
  phase: number;
  turn: number;
}

export function hare(c: Pen, t: number, left: Ear, right: Ear, study: number, crouch: number, detail: number) {
  const breathing = Math.sin(t * 4) * (1 - crouch);
  c.save();
  c.translate(0, 583); c.scale(1, 1 + breathing * .004); c.translate(0, -583);
  // Keep the ground behind the figures, even when the air turns red.
  const body = cached("body", () => plate(395, 320, p => {
    p.translate(-180, -275); seated(p);
  }));
  const shoulder = cached("shoulder", () => plate(395, 320, p => {
    p.drawImage(body, 0, 0, 395, 320);
    p.globalCompositeOperation = "destination-in";
    const edge = p.createLinearGradient(114, 0, 226, 0);
    edge.addColorStop(0, C.paper);
    edge.addColorStop(1, wash(C.paper, 0));
    p.fillStyle = edge;
    p.fillRect(0, 0, 395, 320);
  }));
  faded(c, 1 - study, () => c.drawImage(body, 180, 275, 395, 320));
  faded(c, study, () => c.drawImage(shoulder, 180, 275, 395, 320));
  c.translate(-6 * crouch, 35 * crouch + breathing * .6);
  for (const s of [-1, 1]) {
    const ear = s === 1 ? right : left;
    c.save();
    c.translate(228 + 19 * s, 248); c.scale(s * .68, .68);
    c.rotate(.13 + ear.turn * .048 + crouch * .25 + (1 - study) * (1 - crouch) * s * (.094 + .047 * Math.sin(t * 2.2)));
    c.translate(-425, -355);
    faded(c, 1 - .77 * Math.max(0, -s * detail), () => pinna(c, ear.tint, ear.open, ear.phase, study));
    c.restore();
  }
  c.drawImage(cached("head", () => plate(270, 245, p => {
    p.translate(-96, -210); face(p);
  })), 96, 210, 270, 245);
  c.restore();
  // Cool pools of mesquite shade cross the ears, shoulder and ground.
  faded(c, (1 - study) * .22, () => {
    c.drawImage(cached("shade", () => plate(680, 630, p => {
      for (let i = 0; i < 5; i++) {
        bloom(p, 240 + i * 43, 120 + i * 104, 225, 127, C.ink, .93, 91 + i);
      }
    })), -45, 0, 680, 630);
  });
}

// Paired ranks of leaflets along each pinna of the mesquite.
function spray(c: Pen, x: number, y: number, angle: number, scale: number) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
  line(c, "M0 0Q78 13 128 59", bark, 1.3);
  for (let i = 1; i < 8; i++) {
    for (const s of [-1, 1]) {
      c.save();
      const u = i / 8;
      c.translate(156 * u - 28 * u * u, 26 * u + 33 * u * u);
      c.rotate(.23 + u * .52 + s * (1.26 - .82 * u));
      const k = .7 + .4 * Math.sin(u * Math.PI);
      c.scale(k, k);
      line(c, "M0 0Q26 -2 49 5", bark, .69);
      for (let j = 0; j < 10; j++) {
        c.save(); c.translate(j * 4.8, (j * .29 - 1) ** 2 - .7);
        c.scale(1, 1.2 - .05 * j);
        fill(c, "M0 0Q-2 -6 5 -12Q7 -5 0 0Q6 4 7 11Q0 9 0 0Z", mix(olive, C.ink, .2 + u * .2 + .12 * s));
        c.restore();
      }
      c.restore();
    }
  }
  c.restore();
}

function mesquite(c: Pen) {
  c.drawImage(ground("earth"), 0, 0, W, H);
  bloom(c, 726, 153, 501, 195, ochre, .21, 33);
  dot(c, 788, 107, 61, C.card);
  fill(c, "M0 278Q236 196 355 263L513 301L594 267L659 256L720 219L780 221L840 284L960 232V540H0Z", mix(C.machine, flax, .64));
  fill(c, "M614 286L712 235L720 219L780 221L758 238L748 261L699 254Z", wash(C.paper, .36));
  fill(c, "M0 303Q136 294 325 331T657 306L960 276V540H0Z", flax);
  const r = brushRandom(79);
  for (let i = 0; i < 72; i++) {
    const x = r() * W, y = 317 + 85 * r();
    bloom(c, x, y, 30 + 82 * r(), r() * 9 + 4, ochre, .15, 51 + i);
    bloom(c, x, y, 9 + 17 * r(), r() * 12 + 4, i % 3 ? olive : bark, .22, 13 + i);
  }
  fill(c, "M0 407Q325 363 639 426L781 441L700 458L872 509L618 477L724 516L213 477L0 496Z", mix(C.machine, flax, .35));
  for (let i = 0; i < 148; i++) {
    const x = 720 * r(), y = 407 + 110 * r();
    bloom(c, x, y, 15 + 60 * r(), 3 + r() * 9, i % 5 ? C.ink : C.paper, .14, i + 2);
  }
  bloom(c, 497, 462, 172, 19, C.ink, .61, 77);
  const trunk = new Path2D(`M-38 483Q85 407 58 312L-30 193L-19 61L82 251Q96 220 110 133L91 65L32 -25L99 -10L134 93
    Q196 20 272 9L449 -24L485 -6L327 16Q244 31 169 99Q154 153 126 226L238 115L262 74L247 130L149 237
    L118 285Q127 334 110 401L164 428L88 419L19 462Z`);
  fill(c, trunk, bark);
  c.save(); c.clip(trunk);
  bloom(c, 38, 136, 86, 278, C.ink, .65, 25);
  bloom(c, 128, 216, 35, 317, ochre, .39, 27);
  for (let i = 0; i < 52; i++) {
    const x = r() * 111, y = r() * 459;
    line(c, `M${x} ${y}q26 -27 18 -68l-11 -38`, wash(i % 2 ? C.ink : C.dead, .43), r() * 3.6);
  }
  grain(c, trunk, .76); c.restore();
  line(c, "M103 400L117 341L114 300M140 189L165 115L210 64M67 344L57 406", wash(flax, .68), 2.5);
  for (let i = 0; i < 81; i++) {
    const x = r() * 522;
    bloom(c, x, -35 + r() * 114 - x * .14, 31 + r() * 83, 13 + r() * 48, i % 2 ? olive : C.ink, .34, i + 5);
  }
  for (const [x, y, a, k] of [[-27, 40, .14, 1.2], [52, 14, .93, 1.3], [122, 103, -.46, 1.2], [192, 62, .87, .95],
    [207, 50, -.29, .69], [238, -3, -.57, .95], [308, -10, -.45, 1.1], [407, -9, -.48, 1.02], [503, -19, .31, 1.16], [555, -17, .03, .78]]) spray(c, x, y, a, k);
  // Extend the bough over the resting place, with light between the leaves.
  fill(c, "M177 89Q281 22 405 27T669 42Q557 60 409 46Q281 37 177 99Z", bark);
  for (let i = 0; i < 10; i++) spray(c, 221 + i * 43, 49 - 12 * Math.sin(i * .41), i % 2 ? .33 : -.48, .72);
  for (let i = 0; i < 1720; i++) {
    const x = W * r(), y = 417 + 126 * r();
    const h = (r() ** 3 * 61 + 4) * (y > 488 || x < 297 || x > 679 ? 1 : .12);
    const dx = (r() - .47) * h;
    line(c, `M${x} ${y}q${.2 * dx} ${-h * .69} ${dx} ${-h}`, wash(i % 3 ? bark : C.paper, .41), .53 + r() * 1.2);
  }
  for (const x of [151, 211, 748, 873]) {
    for (let i = 0; i < 23; i++) {
      const dx = r() * 110 - 55, h = 41 + r() * 71;
      line(c, `M${x} 542q${dx * .2} ${-h * .62} ${dx} ${-h}`, wash(bark, .61), 1.13);
      if (i % 3) continue;
      line(c, `M${x + dx} ${542 - h}l${dx * .21} -18`, wash(ochre, .89), 4.4);
    }
  }
  const field = new Path2D(); field.rect(0, 0, W, H); grain(c, field, .19);
}

export function desert(c: Pen, study: number, noon: number, air: string) {
  c.save(); c.translate(480, 270); c.scale(1 + .6 * study, 1 + .6 * study);
  c.drawImage(cached("mesquite", () => plate(W, H, mesquite)), -480, -270, W, H);
  c.restore();
  faded(c, noon, () => {
    c.fillStyle = wash(C.energy, .12); c.fillRect(0, 0, W, H);
    dot(c, 480 + 308 * (1 + .6 * study), 270 - 163 * (1 + .6 * study), 62 * (1 + .6 * study), C.card);
  });
  faded(c, study, () => {
    c.fillStyle = air; c.fillRect(0, 0, W, H);
    c.drawImage(cached("haze", () => plate(W, H, p => {
      bloom(p, 69, 53, 244, 239, C.paper, .28, 17);
      bloom(p, 867, 75, 301, 368, C.paper, .33, 29);
      bloom(p, 479, 68, 102, 189, C.paper, .65, 6);
      bloom(p, 474, 454, 812, 157, C.paper, .57, 12);
      for (const x of [175, 787]) bloom(p, x, 365, 165, 93, C.paper, .68, 12);
      const shape = new Path2D(); shape.rect(0, 0, W, H);
      grain(p, shape, .16);
    })), 0, 0, W, H);
  });
}
