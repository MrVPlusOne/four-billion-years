// Same tune as the lecture's call and reply. The first four notes never
// move. What changes is where the answering voice picks up the line.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, clamp, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";

const dark = mix(C.ink, C.machine, .19), wine = mix(C.selfish, C.ink, .6);
const brass = mix(C.proton, C.energy, .6), cream = mix(C.energy, C.card, .77);
const honey = mix(C.energy, C.paper, .42), sky = mix(C.reporterA, C.card, .54);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("couple", zh, en);
  return {
    pair: at("想想一对", "Think of two singers"),
    years: at("十年的歌手", "ten years"),
    call: at("一位唱到", "On a certain word"),
    hold: at("多停一下", "holds back"),
    early: at("还是该抢进来", "or come in early"),
    score: at("谱子上", "That isn't"),
    agree: at("让他们今天约好", "Have them agree"),
    change: at("换个地方", "a new place"),
    night: at("明天再唱", "and let them sing"),
    same: at("前半句", "The first half"),
    wait: at("只有等", "Only when"),
    answer: at("进来的那一下", "comes in"),
    promise: at("昨天的那个约定", "yesterday's promise"),
    end: m.end("couple"),
  };
}

const call = [0, 1, -1, 0], reply = [0, 1, 0, -1, 0];
const label = { size: 32, weight: 620, color: C.paper, halo: false };

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const posters = during(t, p.pair, p.call + .38, .58);
  const move = ease(t, p.change, 1.03);
  const again = t >= p.night;
  const hold = again ? p.wait : p.hold, enter = again ? p.answer : p.early;
  const begin = again ? p.same : p.call;
  const nod = during(t, p.change, p.night + .3, .5);
  const lean = during(t, begin, hold + .36, .56);
  const sing = during(t, enter, again ? p.end + .24 : p.agree + .3, .5);
  stage(c, t, { posters, nod, lean, sing, again });
  say(c, tr("10 年", "10 years"), 480, 405, {
    ...label, size: 38, alpha: during(t, p.years, Math.max(p.years + 2.36, p.call + 1), .4),
  });
  const rest = lerp(422, 498, move);
  const agreed = ease(t, p.agree, .6);
  const replay = again ? ease(t, p.night, .56) : 0;
  const band = ease(t, p.call, .57);
  const waiting = clamp((t - hold) / Math.max(.1, enter - hold));
  faded(c, band, () => {
    for (const [y, ink] of [[178, honey], [326, sky]] as const) {
      for (let j = -1; j <= 1; j++) line(c, `M246 ${y + 24 * j}H714`, wash(ink, .49), 2);
    }
    // Both staves share a time axis. The vertical breath occupies the
    // same interval on each, and the reply cannot begin until it ends.
    const mark = (x: number, alpha: number) => faded(c, alpha, () => {
      fill(c, `M${x - 32} 107h64v255h-64Z`, wash(C.ink, .64));
      line(c, `M${x - 31} 107v255m62 0V107`, wash(cream, .75), 3);
      line(c, `M${x - 16} 198l14 -46m2 46l14 -46`, cream, 8);
    });
    mark(422, move * .29);
    mark(rest, ease(t, p.hold, .24));
    const heard = clamp((t - begin) / Math.max(.4, hold - begin));
    call.forEach((pitch, i) => {
      const u = 252 + (rest - 309) * i / 3;
      const k = ease(heard, i * .24, .22);
      faded(c, again ? lerp(1, .17 + .83 * k, replay) : k, () => note(c, u, 178 - pitch * 24, honey, 1.47));
    });
    const k = again ? ease(t, hold, .18) : ease(t, p.hold, .22);
    faded(c, k, () => {
      const x = rest - 30 + 60 * waiting;
      line(c, `M${rest - 30} 326H${x}`, sky, 9);
      dot(c, x, 326, 8, C.card);
    });
    const response = clamp((t - enter) / 1.65);
    reply.forEach((pitch, i) => {
      const u = rest + 47 + i * (633 - rest) / 4;
      const sung = ease(response, i * .195, .17);
      faded(c, again ? lerp(1, sung, replay) : sung, () => note(c, u, 326 - pitch * 24, sky, 1.33));
    });
    say(c, tr("约好的停顿", "Their agreed pause"), rest, 69, { ...label, alpha: agreed });
    faded(c, during(t, p.score, p.agree + .35, .37), () => {
      c.drawImage(cached("score", () => plate(480, 175, sheet)), 307, 372, 346, 126);
    });
    say(c, tr("第二天", "The next day"), 480, 423, { ...label, alpha: during(t, p.night, p.wait, .48) });
    say(c, tr("昨天的约定", "Yesterday's promise"), 480, 423, { ...label, alpha: ease(t, p.promise, .54) });
  });
}

function note(c: Pen, x: number, y: number, ink: string, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const head = new Path2D();
  head.ellipse(0, 0, 10.2, 7.5, -.42, 0, 2 * Math.PI);
  if (ink !== C.ink) {
    line(c, head, wash(C.ink, .7), 3);
    line(c, "M9 -2V-33", wash(C.ink, .7), 5);
  }
  fill(c, head, ink);
  line(c, "M9 -2V-33", ink, 3);
  c.restore();
}

function sheet(c: Pen) {
  const page = new Path2D("M10 17Q216 -9 472 15L464 142Q242 128 16 147Z");
  fill(c, page, mix(C.paper, C.energy, .13));
  grain(c, page, .16);
  line(c, page, C.ink, 1.28);
  for (let j = -2; j <= 2; j++) line(c, `M29 ${80 + 14 * j}H451`, C.inkSoft, 1.3);
  line(c, "M29 52V108M444 52V108M451 52V108", C.ink, 2.4);
  [...call, ...reply].forEach((pitch, i) => note(c, 56 + 46 * i, 80 - pitch * 14, C.ink, .98));
  fill(c, "M4 136Q215 124 475 135L472 151L454 156H31L7 151Z", C.ink);
  line(c, "M10 139Q233 127 470 138", C.energy, 1.8);
  line(c, "M84 145H392", wash(C.paper, .46), 1.2);
}

function theatre(c: Pen, again: boolean) {
  c.drawImage(ground("paper"), 0, 0, W, H);
  const all = new Path2D();
  all.rect(0, 0, W, H);
  fill(c, all, wash(dark, .97));
  const rng = brushRandom(138);
  bloom(c, 445, 63, 476, 250, C.membrane, .32, 12);
  bloom(c, 503, 286, 273, 284, C.machine, .14, 19);
  bloom(c, 569, 513, 428, 198, again ? C.membrane : wine, .53, 14);
  // The far footlights are out of focus, low behind the music stand.
  for (let i = 0; i < 11; i++) {
    const x = 222 + 52 * i, y = 492 - .00065 * (x - 481) ** 2;
    const color = again ? sky : brass;
    bloom(c, x, y, 34, 33, color, .14, 19 + i);
    bloom(c, x, y, 10, 9, color, .23, 35 + i);
    bloom(c, x, y, 7, 7, cream, .15, 53 + i);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? W : 0, 0);
    c.scale(side, 1);
    // A little stage haze breaks up the edge of the beam.
    for (let i = 0; i < 9; i++) {
      const x = 87 + rng() * 105, y = 371 + 145 * rng();
      bloom(c, x, y, 124 + rng() * 63, 145 + 70 * rng(), i % 2 ? brass : C.proton, .14, 5 + i);
    }
    for (let i = 0; i < 70; i++) {
      const a = 86 + rng() * 64, b = 190 + (a - 118) * 4.72;
      fill(c, `M${a} 0L${b} 540h${65 * rng()}L${a + 10} 0Z`, wash(cream, .035));
    }
    bloom(c, 89, 277, 124, 230, brass, .78, 23);
    bloom(c, 141, 325, 106, 172, cream, .85, 18);
    bloom(c, 159, 332, 95, 114, C.paper, .73, 24);
    // Folds in the red velvet gathered to each side.
    for (let i = 0; i < 6; i++) {
      const x = 153 - i * 24, y = 96 + i * 19, cloth = new Path2D(`M0 0H${x}Q${x - 22} ${y * .68} 0 ${y}Z`);
      fill(c, cloth, wine);
      c.save();
      c.clip(cloth);
      bloom(c, x, 82, 64, 168, C.selfish, .57, 18 + i);
      bloom(c, x - 51, -10, 36, 128, dark, .58, i + 8);
      for (let j = 1; j <= 8; j++)
        line(c, `M${x - j * 3} 0Q${x - 22 - j * 2} ${y * .65} 0 ${y - j * 1.2}`, wash(C.ink, .43), .85);
      c.restore();
      line(c, cloth, wash(brass, .43), 1.2);
    }
    c.restore();
  }
  grain(c, all, .18);
}

// PxHere 1200386 (CC0), traced at 1200 × 845. Crop inside the far shoulder,
// below the raised arm. Keep the broken edge of the fringe under the brim.
const lead = "M390 460Q486 452 550 437C578 425 599 396 646 342Q634 339 601 302Q598 296 604 295L643 285C639 244 613 188 643 157Q745 56 902 42Q915 40 921 49C952 84 970 136 1003 175L1006 180Q1014 182 1009 187L1019 195L1088 203Q1100 215 1058 225Q1096 272 1084 306Q1082 276 1076 281L1077 310L1067 297L1066 317L1052 328L1045 350L1040 348Q1031 365 1030 384Q1027 409 1006 422Q994 431 997 454L1001 494Q1004 519 985 512Q967 505 963 512Q957 517 955 534Q953 541 943 538Q935 535 930 539Q941 548 937 559Q934 568 925 566L912 564Q904 563 905 572Q899 601 869 601C843 600 820 584 796 562Q782 548 773 554L762 560L762 580Q793 591 851 655C879 684 887 745 903 772L914 1060H390Z";

// PxHere 873511 (CC0), foreground singer and microphone, at 1200 × 800.
const partner = "M813 816L852 756L878 724Q898 685 934 646C920 600 889 532 866 517C855 509 812 527 780 516Q757 507 766 488Q770 475 753 475Q744 473 761 445Q731 440 737 431L746 412Q708 414 726 382L746 345Q748 339 737 309Q733 270 744 226L737 225Q737 192 765 166Q799 116 849 116Q950 107 988 129C978 115 1015 86 1039 84Q1077 81 1112 143Q1152 185 1146 232Q1159 299 1121 300L1090 301Q1087 359 1064 379Q1062 448 1084 499L1119 568L1109 574Q1190 631 1230 753L1236 998H764Z";

function singer(c: Pen, right: boolean) {
  const body = new Path2D(right ? partner : lead);
  fill(c, body, C.ink);
  c.save();
  c.clip(body);
  const color = right ? C.reporterA : brass;
  bloom(c, right ? 853 : 945, 410, 237, 294, wine, .37, 9);
  bloom(c, right ? 1006 : 641, 134, 304, 198, C.membrane, .16, 8);
  c.save();
  c.clip(new Path2D(right ? "M810 814L1160 360V1030H640Z" : "M395 490L930 615V1060H395Z"));
  bloom(c, right ? 869 : 896, 788, 158, 270, color, .29, 19);
  c.restore();
  if (right) {
    fill(c, "M731 287Q819 210 907 164L992 135Q868 133 796 159L762 197Z", wash(brass, .23));
    fill(c, "M780 516Q835 508 895 479L862 505Q889 517 909 542Z", wash(C.ink, .75));
    fill(c, "M819 813L922 694L947 740Q981 624 1111 574L1054 498L948 613L932 646L871 693Z", wash(sky, .15));
    line(c, "M827 812L922 695M944 718Q979 628 1051 604M934 647Q917 592 887 551", wash(sky, .51), 3.4);
    for (let i = 0; i < 18; i++) {
      line(c, `M${735 + 4 * i} ${236 - 4 * i}Q${808 + 2 * i} ${46 + 5 * i} 1001 126`, wash(cream, .19), 1.55);
      line(c, `M${984 + 5 * i} ${129 - 3 * i}Q1011 214 1159 ${274 - 4 * i}`, wash(brass, .22), 1.8);
    }
    line(c, "M747 226Q767 183 810 160M992 132Q996 109 1027 92", cream, 4);
    line(c, "M746 345Q748 339 737 309Q733 270 744 226M726 382L746 345M866 517C855 509 812 527 780 516", cream, 5);
  } else {
    fill(c, "M610 238Q851 202 997 120L1024 196Q861 268 632 287Z", wash(brass, .25));
    line(c, "M638 286Q874 240 1016 195M763 581Q827 645 854 802", wash(cream, .32), 3);
    for (let i = 0; i < 12; i++)
      line(c, `M${753 + i * 3} 580Q${823 + i * 5} 675 ${870 + i * 3} ${905 - 5 * i}`, wash(C.ink, .61), 2);
    fill(c, "M774 584Q847 624 904 786L918 845Q871 694 774 584Z", wash(brass, .31));
    line(c, "M1040 348Q1031 365 1030 384Q1027 409 1006 422M912 564Q904 563 905 572Q899 601 869 601", cream, 5);
  }
  grain(c, body, .19);
  c.restore();
  line(c, body, dark, 2.5);
  if (right) {
    line(c, "M744 207Q749 181 790 146M795 143Q834 110 886 117", honey, 3);
    line(c, "M776 164Q844 91 972 124M1064 385Q1095 487 1061 499M1078 106Q1078 70 1104 43", wash(C.ink, .8), 1.5);
  } else {
    line(c, "M847 49Q900 40 911 44Q924 47 967 118M1021 196L1087 204M1030 380Q1026 403 1007 418", honey, 2.9);
    line(c, "M1053 220Q1114 314 1069 356M1060 230Q1112 299 1074 351M1063 274C1077 336 1018 403 1040 452M1058 316Q1031 379 1045 411", C.ink, 2.3);
  }
}

function microphone(c: Pen, voice: string, singing: number) {
  const cut = "M546 458C534 407 588 390 635 387Q668 385 675 423L697 508Q707 548 653 553L617 560Q575 567 566 529Z";
  line(c, "M645 648V1160", C.ink, 32);
  line(c, "M636 679V1160", brass, 3.5);
  fill(c, "M610 550L625 591L600 713L676 711L664 605L654 545Z", C.ink);
  fill(c, "M604 710L617 622L659 606L629 702Z", wash(cream, .42));
  line(c, "M615 623L664 604M609 660L603 703M605 711L673 710", cream, 3);
  dot(c, 644, 584, 20, brass);
  dot(c, 644, 584, 14, dark);
  line(c, "M637 591L650 578", cream, 3.6);
  fill(c, cut, mix(C.machine, C.ink, .56));
  fill(c, "M553 433Q569 401 611 398L645 544Q605 559 579 538Z", wash(cream, .43));
  line(c, cut, C.ink, 5.5);
  line(c, "M552 421Q579 391 626 392M620 393L653 545M680 533L656 546", cream, 4.5);
  for (let i = 0; i < 7; i++) {
    c.save();
    c.translate(554 + i * 3.5, 450 + i * 14);
    line(c, "M0 0L64 -16M87 -23L115 -30", C.ink, 9);
    line(c, "M1 4L64 -12M88 -19L115 -26", mix(cream, voice, singing), 1.7 + 2 * singing);
    c.restore();
  }
}

// The same two profiles on ten concert bills.
function bills(c: Pen) {
  const rng = brushRandom(61);
  for (let i = 0; i < 10; i++) {
    c.save();
    c.translate(68 + i % 5 * 92 + rng() * 10, 81 + Math.floor(i / 5) * 118 + rng() * 9);
    c.rotate((rng() - .5) * .26);
    const page = new Path2D("M-51 -72L54 -71L51 73L-52 70Z");
    const dye = [wine, C.membrane, brass, C.inkSoft, C.selfish][(3 * i + Math.floor(i / 5)) % 5];
    fill(c, page, mix(C.paper, dye, .14));
    line(c, page, dark, 1);
    c.fillStyle = dye;
    c.fillRect(-45, -64, 91, 100);
    dot(c, 0, -13, 35, cream);
    if (i % 3 === 1) line(c, "M-45 -23H46M-45 -17H46M-45 -11H46M-45 -5H46M-45 1H46", wash(dye, .53), 1.3);
    c.save();
    c.beginPath();
    c.rect(-45, -64, 91, 100);
    c.clip();
    c.scale(.09, .09);
    c.translate(-1003, -359);
    fill(c, lead, C.ink);
    c.translate(381, -53);
    fill(c, partner, C.ink);
    c.restore();
    line(c, "M-41 46H42M-42 54H25M-41 60H-7", dye, 3.6);
    grain(c, page, .4);
    c.restore();
  }
}

interface Stage {
  posters: number;
  nod: number;
  lean: number;
  sing: number;
  again: boolean;
}

function stage(c: Pen, t: number, { posters, nod, lean, sing, again }: Stage) {
  c.drawImage(cached(again ? "evening" : "theatre", () => plate(W, H, q => theatre(q, again))), 0, 0, W, H);
  faded(c, posters, () => c.drawImage(cached("bills", () => plate(530, 293, bills)), 249, 88, 462, 256));
  const rng = brushRandom(282);
  for (let j = 0; j < 66; j++) {
    const x = rng() * 285 + 7 * Math.sin(j + t * .47);
    const y = (rng() * 540 + (1 + rng() * 3) * t) % 540;
    dot(c, j % 2 ? x : 960 - x, y, .32 + 1.44 * rng(), wash(cream, .23 + .38 * rng()));
  }
  for (const right of [false, true]) {
    const move = right ? sing : lean, sign = right ? -1 : 1;
    const drift = Math.sin(t * 1.57 + (right ? 1.3 : 0));
    // Rake the lamp over the singer as they draw breath.
    faded(c, move, () => {
      const light = cached(right ? "cool light" : "warm light", () => plate(342, H, q => {
        bloom(q, 133, 292, 143, 242, right ? sky : honey, .49, 93);
        bloom(q, 112, 230, 104, 141, cream, .38, 74);
      }));
      c.save();
      c.translate(right ? W : 0, 0);
      c.scale(sign, 1);
      c.drawImage(light, 0, 0, 342, H);
      c.restore();
    });
    c.save();
    c.translate((right ? 808 : 145) + sign * (14 * move + 2 * drift), (right ? 319 : 333) - 6 * move + 11 * nod);
    c.rotate((right ? 0 : -.34) + sign * (.085 * nod - .056 * move + .009 * drift));
    c.scale(.46, .46);
    c.translate(right ? -746 : -937, right ? -443 : -541);
    const x = right ? 684 : 380;
    const figure = cached(right ? "partner" : "lead", () => plate(760, 1070, q => {
      q.translate(-x, 0);
      singer(q, right);
    }));
    c.drawImage(figure, x, 0, 760, 1070);
    c.restore();
    c.save();
    c.translate(right ? 734 : 224, right ? 329 : 340);
    c.scale(-sign * .41, .41);
    c.translate(-619, -467);
    microphone(c, right ? sky : honey, move);
    c.restore();
  }
}
