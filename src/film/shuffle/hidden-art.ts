// The same paper cut-outs are seen alone, in a pedigree and over the village.
import { bloom, brushRandom, dot, fill, grain, hatch, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, mix, wash } from "../kit";
import { dna } from "../molecules";

export const berry = mix(C.selfish, C.ink, .39);
const leaf = mix(C.ok, C.energy, .30);
const rim = mix(C.ok, C.ink, .47);

function print(broken: boolean) {
  return cached("copy-" + broken, () => plate(200, 272, c => {
    const face = new Path2D(), panel = new Path2D();
    face.roundRect(5, 5, 190, 262, 16);
    panel.roundRect(16, 16, 168, 240, 9);
    const ink = broken ? berry : C.ok;
    fill(c, face, C.paper);
    line(c, face, mix(ink, C.ink, .44), 3);
    fill(c, panel, broken ? berry : mix(leaf, C.paper, .23));
    c.save();
    c.clip(panel);
    bloom(c, 158, 219, 153, 135, broken ? C.ink : C.ok, .85, 95);
    bloom(c, 38, 26, 126, 133, C.paper, .28, 38);
    const cuts = new Path2D();
    for (let i = 0; i < 22; i++) {
      cuts.moveTo(191, 104 + 5 * i);
      cuts.quadraticCurveTo(174, 220 + 3 * i, 18 + 5 * i, 258);
    }
    hatch(c, panel, cuts, wash(C.ink, .29));
    grain(c, panel, .28);
    c.restore();
    line(c, panel, ink, 2);
    for (const [x, y] of [[35, 36], [165, 236]]) {
      dot(c, x, y, 7, C.paper);
      dot(c, x, y, 4, ink);
    }
    // A printer's device on a gene card, below the scale of individual letters.
    dna(c, [[100, 43], [100, 229]], { seq: "AGCCTAGATGCCGATACGATG", twist: 1, mark: () => ({ covered: 1 }), strands: [C.paper, C.paper] });
    if (!broken) return;
    const tear = "M14 154L59 125L68 139L96 102L112 149L139 123L146 134L186 104";
    line(c, tear, C.ink, 19);
    line(c, tear, C.paper, 13);
  }));
}

export function card(c: Pen, x: number, y: number, width: number, broken: boolean, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.drawImage(print(broken), -.5 * width, -.68 * width, width, width * 1.36);
  c.restore();
}

// The inside and the uncut seed share a rim and a hilum. As the colour
// returns, the cards disappear behind the coat without the seed changing shape.
export function pea(outside: boolean) {
  return cached("pea-" + outside, () => plate(530, 530, c => {
    const seed = new Path2D(`M30 223C39 113 129 30 248 23C375 16 496 95 504 244
      C515 389 413 498 278 501C152 508 38 430 25 312Q21 288 29 265Q37 248 30 223Z`);
    const light = mix(leaf, C.energy, .34);
    fill(c, seed, mix(leaf, C.paper, outside ? .19 : .87));
    c.save();
    c.clip(seed);
    bloom(c, 374, 391, 332, 238, leaf, .78, 118);
    bloom(c, 464, 287, 188, 257, rim, .46, 36);
    bloom(c, 243, 451, 270, 103, C.ok, .7, 51);
    bloom(c, 186, 154, 144, 107, light, .51, 28);
    bloom(c, 174, 131, 91, 74, C.paper, .46, 81);
    bloom(c, 142, 115, 54, 38, C.paper, .23, 19);
    bloom(c, 397, 418, 163, 94, rim, .31, 23);
    bloom(c, 164, 288, 157, 189, light, .5, 19);
    bloom(c, 55, 276, 71, 145, leaf, .73, 59);
    const rand = brushRandom(847);
    for (let i = 0; i < 450; i++) {
      const x = rand() * 530, y = rand() * 530;
      dot(c, x, y, .47 + 1.1 * rand(), wash(i % 3 ? rim : C.paper, rand() * .37));
    }
    const cuts = new Path2D();
    for (let i = 0; i < 29; i++) {
      const r = 201 + 1.75 * i, start = .07 + .58 * rand() - i * .018;
      cuts.moveTo(256 + r * Math.cos(start), 254 + r * Math.sin(start));
      cuts.arc(256, 254, r, start, 1.34 + rand() * .55 + i * .011);
    }
    hatch(c, seed, cuts, wash(rim, .61));
    line(c, "M58 289C61 409 193 494 312 478M54 228C89 212 93 151 136 115", wash(C.paper, .33), 1.7);
    for (let i = 0; i < 9; i++) {
      line(c, `M${46 + i} ${209 + i * 3}q${21 + i} -19 ${28 + i * 2} ${-53 + i}`, wash(rim, .55), .81);
    }
    if (!outside) {
      fill(c, seed, wash(C.paper, .72));
      line(c, seed, wash(leaf, .47), 25);
      line(c, seed, wash(C.paper, .76), 20);
      line(c, seed, wash(leaf, .84), 13);
      bloom(c, 244, 240, 170, 174, C.paper, .92, 30);
    }
    grain(c, seed, outside ? .26 : .085);
    c.restore();
    line(c, seed, rim, 2.6);
    line(c, "M54 138C93 68 175 29 236 26M46 371Q74 437 164 476", wash(rim, .51), 1);
    const scar = "M28 213C47 236 52 263 28 299Q17 293 22 273Q30 255 25 234Z";
    fill(c, scar, mix(C.paper, C.energy, .17));
    line(c, scar, rim, 2);
    line(c, "M31 237Q38 268 27 281M47 243Q58 264 39 294", leaf, 2.1);
    line(c, "M35 254L33 263", rim, 3);
  }));
}

export type Portrait = "short" | "long" | "child";

// Back views, traced from PxHere 223, 664957 and 826386 respectively (CC0).
// Only the shoulders are needed. No faces appear in the family history.
function trace(c: Pen, who: Portrait) {
  if (who === "short") {
    c.translate(-56, -106);
    return {
      edge: `M87 542L94 438Q94 388 111 357Q122 337 164 326L210 306L224 282L220 238
        Q200 227 202 208Q204 196 214 201L212 161Q214 137 236 125L242 126L252 119
        Q277 109 298 121Q324 130 331 158Q335 176 324 214Q343 207 321 247L310 250
        Q286 280 310 306L373 330Q402 345 409 375L430 474L421 529Z`,
      shade: "M207 212Q209 168 202 100H342L322 221Q309 220 305 236L277 241L270 238Q255 245 225 235L220 216ZM99 391L159 475L180 544H80ZM402 363Q354 442 368 521H439V348Z",
      cuts: "M207 308Q256 321 309 307M217 196Q210 155 229 148M221 200Q215 155 239 139M228 184Q226 151 250 132M125 346Q153 361 158 474M379 345Q359 367 358 440",
    };
  }
  if (who === "long") {
    c.scale(.73, .73);
    c.translate(-445, -186);
    return {
      edge: `M476 765L486 665L490 544Q499 466 555 451L604 434L625 407
        Q620 395 633 373C663 333 665 238 731 202Q759 193 785 205Q840 217 855 299
        Q868 343 867 377L875 396L871 449L876 459L855 490Q888 503 886 535L922 594
        L957 641L974 646L1008 687L1027 742L1015 777L904 767L882 705L846 680L840 763Z`,
      shade: `M615 408L650 390Q721 389 735 399L748 434Q745 449 697 451Q713 463 746 451
        Q759 471 746 509Q775 509 789 464L855 490L938 392L885 177H600Z
        M489 534L534 537L548 771H461ZM864 513L813 586Q781 681 724 750H846L846 681L978 748L884 665Z`,
      cuts: "M604 436Q668 427 743 444M497 538L813 558Q832 507 854 492M711 227Q653 342 650 392M718 220Q668 317 664 363M731 212Q683 319 684 338M790 240Q854 373 819 448M802 248Q849 350 837 424M756 250Q730 322 776 397M753 273Q741 324 776 378",
    };
  }
  // The other child's sleeve hides the left shoulder. Reflect the right
  // one across the back of the sweater where the two outlines meet.
  c.scale(.5, .5);
  c.translate(-12, -10);
  return {
    edge: `M149 835L155 719L205 539L337 483L340 450L309 411L290 354L314 270
      L330 193Q335 161 372 146Q341 142 353 108Q336 88 364 66Q389 12 424 48
      Q442 66 445 97L460 108L457 118Q554 129 565 200Q581 242 566 293L552 370
      L548 363L545 415L531 400Q543 474 496 447L484 479Q567 509 634 549L671 741L675 835Z`,
    shade: `M296 366Q389 314 553 377L565 446L455 498L317 477Z
      M170 545Q286 589 275 831H124ZM650 553Q576 665 599 826H711Z`,
    cuts: `M365 145Q411 137 454 117M331 199Q467 155 563 209M318 240Q445 193 572 252
      M310 281Q431 236 566 293M303 324Q439 275 559 334M300 359Q437 314 550 374
      M199 632Q328 684 661 686M164 713Q269 748 667 744`,
  };
}

export function portrait(c: Pen, who: Portrait, x: number, top: number, height: number) {
  const image = cached("portrait-" + who, () => plate(400, 400, q => {
    const ink = mix(C.ink, C.machine, .35);
    q.save();
    const { edge, shade, cuts } = trace(q, who);
    fill(q, edge, mix(C.machine, C.paper, .31));
    q.save();
    q.clip(new Path2D(edge));
    fill(q, shade, ink);
    line(q, cuts, wash(C.paper, who === "child" ? .79 : .35), who === "child" ? 14 : 1.6);
    q.restore();
    line(q, edge, ink, 2.7);
    q.restore();
    q.globalCompositeOperation = "source-atop";
    bloom(q, 117, 263, 123, 262, C.membrane, .27, 37);
    bloom(q, 281, 245, 173, 231, C.ink, .55, 5);
    bloom(q, 154, 26, 64, 84, C.paper, .24, 92);
    const all = new Path2D();
    all.rect(0, 0, 400, 400);
    grain(q, all, .28);
    q.globalCompositeOperation = "destination-out";
    if (who === "long") bloom(q, 409, 390, 66, 91, C.paper, 1, 98);
    const bottom = q.createLinearGradient(0, 355, 0, 397);
    bottom.addColorStop(0, wash(C.paper, 0));
    bottom.addColorStop(1, C.paper);
    q.fillStyle = bottom;
    q.fillRect(0, 355, 400, 45);
    for (let i = 0; i < 8; i++) bloom(q, 56 * i, 419, 92, 43 + 9 * Math.sin(i), C.paper, .92, i + 90);
  }));
  c.drawImage(image, x - height * .5, top, height, height);
}
