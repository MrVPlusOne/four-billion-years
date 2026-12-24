// The heights are the estimates for the two birth cohorts at age 18.
// Only the silhouettes are from photographs. Neither person is the sample.
import { lang, tr } from "../../i18n";
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { partner, viewer } from "../symbiosis/ending-art";
import { C, cached, drawn, ease, faded, mix, say, wash } from "../kit";

const indigo = mix(C.membrane, C.ink, .46), plum = mix(C.selfish, C.machine, .47);
const dark = mix(C.ink, C.machine, .18);

// The span is horizontal. It encloses a population, never a fraction
// of a person's height. It comes back around just one pot of seedlings.
export function bracket(c: Pen, x: number, y: number, width: number, k: number) {
  drawn(c, `M${x - width / 2} ${y + 19}q0 -18 16 -18h${width - 32}q16 0 16 18`, width + 24, k, indigo, 3.2);
}

export function twins(c: Pen, t: number, m: Moments) {
  const people = m("korea", "一群人的", "within a group");
  const genes = ease(t, m("korea", "能用基因", "genes explain"), .4);
  const eighty = ease(t, m("korea", "大约有八成", "around eighty percent"));
  const height = ease(t, m("korea", "身高差别", "differences in height"));
  // Bring a second impression of each of the previous episode's two
  // profiles out from behind the first. Keep each pair at one scale.
  const sisters = ease(t, m("korea", "双胞胎", "twins"), .99);
  const brothers = ease(t, m("korea", "家庭", "families"), .99);
  for (const [paint, x, y, z, distance, k] of [
    [viewer, 0, 220, .615, 166, sisters],
    [partner, 960, 165, .72, -175, brothers],
  ] as const) {
    for (const behind of [true, false]) {
      c.save();
      c.translate(x + (behind ? distance * k : 0), y + (behind ? 11 : 0));
      c.scale(z, z); c.translate(-x, 0);
      faded(c, behind ? .71 * k : 1, () => paint(c));
      c.restore();
    }
  }
  bracket(c, 480, 156, 841, ease(t, people, .86));
  say(c, tr("身高差异", "Height differences"), 480, 53, { size: 30, weight: 600, alpha: height });
  say(c, tr("基因解释", "Genes explain"), 391, 111, { size: 30, weight: 630, alpha: genes });
  say(c, "≈ 80%", lang() === "en" ? 594 : 557, 106, { size: 53, weight: 760, color: indigo, alpha: eighty });
}

// Cornell University Library, “Corean beauty”, c. 1904, public domain.
// The figure seen from behind, excluding her reflection. Keep the hairpin,
// the deep folds falling from the short jacket, and the hem seen through silk.
function hanbok(c: Pen) {
  const skirt = new Path2D(`M558 297C544 243 580 200 641 214Q699 220 678 334L711 327L714 349L679 355Q692 390 662 396
    L670 417Q740 450 742 489Q755 533 748 594L756 649Q830 781 849 964L878 1052L856 1080L877 1127L910 1367L866 1376L891 1401
    Q705 1437 574 1454Q442 1457 344 1420L356 1377L305 1361Q320 1204 388 889L405 839Q384 874 371 850Q391 822 395 792L361 776
    L398 649L460 491Q477 439 553 414L578 355L574 337L583 329Z`);
  const shade = mix(plum, C.ink, .54);
  fill(c, skirt, plum);
  c.save(); c.clip(skirt);
  bloom(c, 411, 758, 270, 512, C.energy, .36, 21);
  bloom(c, 528, 825, 133, 458, C.card, .23, 14);
  bloom(c, 808, 1121, 223, 726, shade, .81, 7);
  bloom(c, 557, 1395, 364, 184, C.ink, .37, 9);
  fill(c, `M619 590Q683 648 741 892L668 705L750 970L643 1162L626 1305L558 1370L564 1422L810 1393L953 1359L825 599Z
    M479 809Q436 962 447 1123L425 1296L359 1371L339 1240L366 1260L386 1006Z
    M551 588L572 687L563 627L607 685L609 650L651 722L606 579Z`, wash(shade, .46));
  fill(c, "M642 586Q794 747 828 1074Q802 828 700 640L781 733L711 605ZM548 590L494 860L519 673L528 583ZM538 1366L551 1231L572 881L552 1366Z", wash(dark, .55));
  fill(c, "M427 1292Q506 1307 644 1267L541 1383Q438 1388 427 1292ZM580 627L574 1112L633 1032L600 750Z", wash(C.paper, .21));
  for (let i = 0; i < 9; i++) {
    line(c, `M${659 + i * 8} 596q${124 + 7 * i} 183 ${155 + 6 * i} 528M${362 + 4 * i} ${1345 + i * 9}q107 51 302 29`, wash(dark, .5), 2.7);
  }
  fill(c, "M354 774L452 816L532 516L539 576Q619 610 697 587L695 565L737 613L764 678L766 345L370 330Z", mix(C.energy, C.paper, .75));
  bloom(c, 710, 472, 137, 174, C.machine, .42, 32);
  fill(c, "M370 796L490 516L430 799ZM493 634L531 514L539 551ZM696 591L703 536L735 498L720 543L757 656ZM558 434L606 392L667 403L681 426Z", wash(shade, .45));
  line(c, "M439 815L535 516M458 806L516 609M575 426Q625 397 680 431M365 758L457 791M537 575Q659 610 696 585", shade, 3.7);
  fill(c, "M516 297L571 394L661 413L694 323L700 173H531Z", dark);
  line(c, "M573 358L683 349L706 335", C.energy, 9);
  line(c, "M572 280Q606 328 645 305M564 296L591 319M593 373Q616 393 649 381M590 344Q622 315 672 328", C.machine, 3.8);
  line(c, "M415 793Q387 848 376 853L337 1133M423 1294L414 1401M614 612C708 795 797 963 680 1166M595 602L646 805", wash(shade, .65), 5);
  grain(c, skirt, .18); c.restore();
  line(c, skirt, dark, 5);
}

// PxHere 697812 (CC0). The bun sits above the crown used for the reading.
function backpack(c: Pen) {
  const person = new Path2D(`M192 215L191 189Q175 190 175 164C155 83 193 75 205 63Q191 21 224 25Q272 32 256 65
    Q305 76 292 161Q293 184 281 184L275 216L308 243Q347 228 351 241L351 254Q409 266 412 343
    Q429 387 431 437L445 507Q452 571 447 621L452 701L444 728Q428 747 405 753Q400 756 399 753Q389 758 391 746
    Q383 746 389 739L400 730L412 716L414 695L408 695Q404 719 389 720Q383 720 386 713L396 678L413 648Q418 634 392 562
    Q376 524 380 490L364 429L360 468L370 515L376 567L364 573L377 705L378 823Q352 929 360 972
    Q380 1031 362 1091L347 1181L345 1222Q357 1260 354 1305Q312 1317 280 1291L302 1189L289 1093
    Q280 1058 289 993Q276 934 275 886L251 781L241 845L239 957Q235 976 248 1024L246 1171L262 1224
    L277 1294Q246 1316 198 1300L203 1254L212 1233Q199 1153 176 1097Q155 1047 166 961L145 826
    L124 712Q121 681 130 589L116 567L115 537L134 511L130 464L116 422Q103 489 102 519L85 621
    Q90 645 101 658L108 671L117 714Q109 717 100 697L95 689Q98 706 108 716
    Q127 733 120 739Q115 742 104 729L85 705Q88 715 102 727Q117 744 109 749L101 747Q99 751 82 741
    L70 736L59 722L51 694L52 650L44 573Q38 497 50 463L53 402L67 323Q74 270 127 257Q148 231 177 236Z`);
  const blue = mix(C.machine, C.membrane, .52);
  fill(c, person, mix(C.machine, C.ink, .65));
  c.save(); c.clip(person);
  fill(c, "M141 191Q240 155 295 182L315 0H146Z", dark);
  line(c, "M178 130Q179 80 211 72M274 84L284 110M206 54Q196 25 226 30", C.machine, 3);
  fill(c, "M115 726L148 836Q204 852 241 837L261 844Q343 869 382 828L404 687L118 699ZM145 1182L269 1187L302 1193L380 1209V1320H162Z", dark);
  fill(c, "M180 1252L258 1230L294 1241L374 1228L377 1252L340 1264L301 1251L272 1271L211 1261Z", C.energy);
  fill(c, "M107 401Q141 335 136 252L180 228L240 315L307 241L381 249Q309 390 363 434L389 702Q286 780 117 744L93 723Z", mix(blue, C.paper, .69));
  bloom(c, 315, 644, 84, 208, blue, .44, 36);
  fill(c, "M129 254L189 332Q133 371 159 461L124 499L112 584L182 590Q190 654 332 611L348 580L379 568L374 513L349 486L364 447L315 432Q322 372 292 327L354 254L312 240L261 308L227 311L172 232Z", indigo);
  fill(c, "M156 450Q163 331 256 341Q203 356 201 478L296 448L325 424L331 601L207 631L179 584L91 583Z", wash(dark, .5));
  line(c, "M205 627Q154 510 233 504Q306 491 298 616M148 267L197 336M301 324L340 271M160 440Q156 333 252 335", wash(C.paper, .62), 5);
  line(c, "M209 523Q252 504 282 527", C.energy, 8);
  line(c, "M84 394L72 484M180 955L200 1135M320 862L302 988M389 376L421 516M440 699L421 736", wash(dark, .45), 9);
  line(c, "M53 643Q66 649 88 636M60 701Q76 717 85 704M103 743L73 719M400 749L427 725M409 749L435 725", wash(C.machine, .7), 2.6);
  line(c, "M201 1284Q229 1297 276 1286M285 1284Q323 1302 355 1293", C.machine, 5);
  grain(c, person, .16); c.restore();
  line(c, person, dark, 5);
}

// Both figures face into the same distance. New layers appear behind the paper.
export function century(c: Pen, t: number, m: Moments) {
  const old = ease(t, m("korea", "一八九六年", "eighteen ninety-six"));
  const recent = ease(t, m("korea", "一九九六年", "nineteen ninety-six"));
  const answer = m("pots"), lift = ease(t, answer + .07, .82);
  const wide = ease(t, answer, 1.61);
  // Let the question panel clear the right figure before she follows
  // the stage back to centre. The first ease matches stage.question.
  const lag = 212 * (ease(t, answer - .1, .6) - ease(t, answer + .08, .72));
  const floor = 414, unit = 2.24;
  const left = 355 - 95 * wide - lag, right = 611 + 89 * wide - lag;
  const low = floor - unit * 142.2, high = floor - unit * 162.3;
  line(c, "M140 414Q450 413 820 414", wash(C.ink, .67), 1.4);
  const group = ease(t, m("korea", "韩国女性", "Korean women"));
  c.save();
  // Also hide both heads while the whole scene is dissolving in.
  if (!lift) { c.beginPath(); c.rect(0, 181, 960, 359); c.clip(); }
  for (const [x, a, h, top, span, paint, label] of [
    [left, old, low, 212, 1242, hanbok, tr("1896 年出生", "Born in 1896")],
    [right, recent, high, 62, 1246, backpack, tr("1996 年出生", "Born in 1996")],
  ] as const) {
    const scale = (floor - h) / span;
    faded(c, paint === hanbok ? 1 : a, () => {
      c.save(); c.translate(x, h);
      c.scale(scale, scale); c.translate(-350, -top);
      c.drawImage(cached("coat-" + top, () => plate(197, 390, p => {
        p.scale(.25, .25);
        p.translate(paint === hanbok ? -280 : 100, 0);
        paint(p);
      })), 0, 0, 788, 1560);
      c.restore();
      say(c, label, x, 451, { size: 26, weight: 650, alpha: a });
    });
  }
  c.restore();
  if (lift < 1) {
    const y = -204 * lift;
    c.drawImage(cached("strip", () => plate(960, 202, p => {
      const paper = new Path2D("M0 0H960V184Q840 181 723 187L630 185L554 188Q402 184 318 188L209 186L81 189L0 188Z");
      fill(p, paper, mix(C.paper, C.energy, .12));
      p.clip(paper);
      bloom(p, 322, 171, 345, 109, C.energy, .09, 42);
      bloom(p, 882, 63, 317, 126, C.machine, .08, 56);
      grain(p, paper, .07);
      for (let i = 0; i <= 96; i++) line(p, `M${i * 10} 182v-${i % 5 ? 7 : 17}`, wash(dark, .62), 1.2);
      line(p, paper, wash(dark, .59), 2.6);
    })), 0, y, 960, 202);
    say(c, tr("韩国女性", "Korean women"), 480 - lag, y + 94, {
      size: 35, weight: 640, halo: false, alpha: group,
    });
  }
  const measure = ease(t, Math.max(answer + .54, m("pots", "二十厘米", "eight inches")), .65);
  faded(c, measure, () => {
    line(c, `M${left - 38} ${low}H397M397 ${high}H${right - 14}`, indigo, 2.2);
    drawn(c, `M406 ${low}H397V${high}h-9`, 66, measure, indigo, 3.4);
    say(c, tr("约 20 厘米", "≈ 8 in"), 499, (high + low) / 2, { size: 32, color: indigo, weight: 720 });
  });
}
