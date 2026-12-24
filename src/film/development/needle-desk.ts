// Her bench by the window. The burning kitchen dissolves back to this desk.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, H, W, cached, camera, during, ease, faded, ground, mix, say, wash } from "../kit";
import { medal } from "../switches/mountain-art";
import { drawing, printLines } from "./needle-page";

const brass = mix(C.energy, C.proton, .25), honey = mix(brass, C.paper, .52);
const gold = mix(C.energy, C.ink, .52), rust = mix(C.proton, C.ink, .56);
const blue = mix(C.machine, C.ink, .67), iron = mix(blue, C.ink, .62);
const sky = mix(C.membrane, C.machine, .69);
const cold = mix(C.water, C.machine, .28);

function enamel(c: Pen, d: string | Path2D, pigment: string, x: number, y: number, r: number) {
  const p = new Path2D(d);
  fill(c, p, pigment);
  c.save(); c.clip(p);
  bloom(c, x - r * .7, y - r * .36, r * .76, r, cold, .39, 19);
  bloom(c, x + r * .47, y + r * .57, r * .92, r * .77, iron, .42, 22);
  grain(c, p, .38);
  c.restore();
  line(c, p, C.ink, 2.1);
}

function window(c: Pen) {
  c.drawImage(ground("night"), 0, 0, W, H);
  bloom(c, 687, 240, 427, 350, C.machine, .19, 67);
  bloom(c, 888, 55, 295, 270, iron, .41, 45);
  const pane = new Path2D("M0 0H425V297H0Z");
  c.save(); c.clip(pane);
  fill(c, pane, mix(sky, iron, .51));
  bloom(c, 302, 237, 276, 193, sky, .89, 12);
  bloom(c, 56, 252, 309, 107, cold, .58, 341);
  bloom(c, 110, 4, 177, 109, blue, .58, 22);
  const rand = brushRandom(931);
  for (let i = 0; i < 61; i++) dot(c, rand() * 425, rand() * 180, .39 + .95 * rand(), wash(cold, .6));
  const skyline = "M-8 222L52 190L97 226H119L171 185L236 208L285 231H309V185L324 160L335 87L347 165L361 183V235L410 198L448 221V309H-9Z";
  fill(c, skyline, wash(blue, .63));
  line(c, "M335 108V67M328 81H342M311 188H357M329 201V213M343 201V213", blue, 2.1);
  fill(c, "M-6 211H42V190H54V211H68L113 262H218L266 217H302L334 262H377L406 233L440 255V309H-4Z", blue);
  for (const x of [3, 26, 69, 274, 292, 396]) fill(c, `M${x} 268h8v12h-8Z`, wash(honey, .6));
  // A branch in front of the roofs.
  line(c, "M-8 236Q33 161 68 137Q105 118 132 49", iron, 3.7);
  line(c, "M19 190Q62 77 35 42M49 157Q91 139 129 151M65 138L83 84L75 46M94 114L158 84M119 78L121 16M137 94L158 69M43 111L26 88", iron, 1.9);
  grain(c, pane, .33);
  c.restore();
  fill(c, "M354 0H368V298H354ZM0 108H425V120H0ZM420 0H447V318H0V296H420Z", iron);
  line(c, "M369 0V296M0 121H418M417 0V296H0M0 310H440", wash(sky, .74), 3.4);
  line(c, "M432 0V302H0M448 0V321H0", wash(C.ink, .82), 3);
}

function scope(c: Pen) {
  // Tilting stand with a horseshoe foot, mirror, stage and a rack focus.
  enamel(c, "M85 392L135 351Q153 337 204 340H271L333 390Q344 407 314 407H293L257 373H165L126 406H90Z", iron, 197, 370, 111);
  line(c, "M90 392L144 352Q186 344 267 351L321 394M162 364H261L295 392", C.machine, 2.2);
  enamel(c, "M209 360L227 287Q232 269 260 270L276 278L267 361Z", blue, 245, 316, 56);
  c.save();
  c.translate(248, 287); c.rotate(-.224); c.translate(-248, -287);
  enamel(c, "M158 114H225C358 113 337 258 262 296L237 282C252 251 298 223 274 173Q262 147 207 153H158Z", iron, 244, 205, 105);
  line(c, "M191 121Q289 113 305 182M311 198Q307 249 256 281", C.machine, 2.2);
  for (let j = 0; j < 5; j++) {
    line(c, `M${249 - 3 * j} 126Q${354 - 5 * j} 169 ${282 - j * 3} 251`, wash(C.dead, .37), .8);
  }
  // Brass tube and drawtube.
  enamel(c, "M136 31H169V93H136Z", brass, 154, 65, 41);
  enamel(c, "M130 22H175V43H130Z", iron, 150, 35, 22);
  enamel(c, oval(152, 22, 26, 5), blue, 152, 24, 16);
  enamel(c, "M128 78H179V177L168 188H139L128 178Z", brass, 150, 135, 59);
  fill(c, "M160 80H168V177H160Z", wash(gold, .66));
  fill(c, "M131 81H139V174H131Z", wash(honey, .77));
  line(c, "M142 85V167M141 49V71", honey, 2.3);
  for (let j = 0; j < 7; j++) line(c, `M${150 + j * 3.7} 93V163`, wash(gold, .64), .79);
  for (let j = 0; j < 9; j++) line(c, `M153 ${48 + 3 * j}h${j % 4 ? 7 : 13}`, gold, .92);
  for (const y of [78, 90, 165, 178]) line(c, `M126 ${y}h55`, gold, 3.5);
  enamel(c, "M136 185H173V205H136Z", iron, 154, 195, 21);
  enamel(c, "M143 203H166V224H143Z", brass, 155, 216, 16);
  line(c, "M144 222H166", iron, 5);
  enamel(c, "M178 101H213V160H178Z", blue, 191, 131, 32);
  for (const [x, y, r] of [[205, 126, 26], [248, 287, 23]]) {
    enamel(c, oval(x, y, r), brass, x, y, r);
    line(c, oval(x, y, r - 5), gold, 1.5);
    enamel(c, oval(x, y, r * .49), iron, x, y, r * .5);
    dot(c, x, y, 5, honey);
    for (let i = 0; i < 35; i++) {
      const a = i * .18;
      dot(c, x + (r - 2.7) * Math.cos(a), y + (r - 2.7) * Math.sin(a), 1.04, gold);
    }
  }
  enamel(c, "M76 242H270V253H76Z", blue, 182, 245, 99);
  fill(c, "M98 235H211V241H98Z", cold);
  line(c, "M87 240Q93 230 114 234M227 240Q221 230 204 234", C.ink, 3.2);
  line(c, "M96 237H211M97 243H251", C.machine, 1.4);
  enamel(c, "M126 254H187V264H126Z", brass, 158, 259, 49);
  line(c, "M231 270V296L170 311", C.ink, 8.4);
  line(c, "M231 270V296L170 311", gold, 4.7);
  enamel(c, oval(157, 314, 33, 13, -.33), cold, 153, 316, 30);
  line(c, "M129 325Q156 335 190 306", honey, 2.3);
  c.restore();
}

function bench() {
  return cached("bench", () => plate(W, H, c => {
    window(c);
    const table = new Path2D("M0 339L960 321V540H0Z");
    fill(c, table, mix(rust, C.dead, .26));
    c.save(); c.clip(table);
    bloom(c, 311, 408, 542, 90, C.energy, .26, 7);
    bloom(c, 32, 468, 335, 134, iron, .45, 273);
    bloom(c, 853, 418, 186, 180, rust, .61, 315);
    const rng = brushRandom(821);
    for (let i = 0; i < 88; i++) {
      const x = rng() * 1050 - 228, y = rng() * 231 + 327;
      line(c, `M${x} ${y}q${60 + 100 * rng()} ${-13 * rng()} ${123 + 350 * rng()} -13`, wash(i % 3 ? iron : honey, .18), .5 + 1.5 * rng());
    }
    grain(c, table, .4);
    c.restore();
    line(c, "M0 339L960 321M0 449L960 419M0 531L948 493", wash(iron, .64), 2);
    scope(c);
    c.save();
    c.transform(.62, -.036, .28, .39, 340, 366);
    for (let i = 3; i >= 0; i--) {
      const sheet = new Path2D(`M${-5 * i} ${7 * i}L808 ${5 * i}L${812 + 11 * i} 677H-4Z`);
      fill(c, sheet, i ? C.dead : mix(C.paper, C.dead, .23));
      line(c, sheet, inkLine, 2.5); grain(c, sheet, .25);
    }
    printLines(c, 187, 28, 444, 3);
    line(c, "M44 74H752", C.inkSoft, 2);
    for (let j = 0; j < 6; j++) drawing(c, 161 + j % 3 * 236, j < 3 ? 154 : 301, j, .9);
    printLines(c, 67, 390, 666, 20);
    c.restore();
    // Her pencil, still lying where she left it.
    c.save(); c.translate(207, 437); c.rotate(.33);
    fill(c, "M0 0L34 -6H333V6H34Z", brass);
    fill(c, "M0 0L34 -6V6Z", honey);
    fill(c, "M0 0L11 -2V2Z", C.ink);
    line(c, "M34 4H331M328 -5V4", gold, 4);
    line(c, "M35 -4H324", honey, 1.9);
    line(c, "M0 0L34 -6H333V6H34Z", iron, 1.4);
    c.restore();
  }));
}
const inkLine = wash(iron, .79);

function kitchen() {
  return cached("kitchen", () => plate(W, H, c => {
    c.drawImage(ground("night"), 0, 0, W, H);
    bloom(c, 345, 157, 445, 333, C.machine, .41, 11);
    bloom(c, 283, 256, 382, 253, rust, .22, 65);
    // Black iron stove, the near lip running out of the frame.
    enamel(c, "M-20 435Q451 413 998 436V555H-30Z", iron, 395, 479, 390);
    line(c, "M0 447Q495 427 967 447M4 462Q396 444 964 467", C.machine, 2.3);
    enamel(c, oval(498, 421, 216, 19), blue, 516, 423, 163);
    enamel(c, oval(498, 415, 139, 11), iron, 467, 411, 124);
    for (const x of [309, 652]) enamel(c, `M${x} 421l10 -66h43v16h-26l1 50Z`, iron, x, 370, 52);
    const copper = mix(C.proton, C.dead, .48);
    // Handle fastened at two ears, behind the lid.
    const bail = "M339 227C284 -34 692 -45 664 225";
    line(c, bail, C.ink, 19); line(c, bail, gold, 12); line(c, bail, honey, 2.6);
    line(c, "M408 70Q489 28 580 65", C.ink, 35);
    line(c, "M408 66Q489 24 580 61", wash(C.dead, .44), 6);
    // Swan neck and rolled mouth.
    enamel(c, "M352 273C217 268 255 150 140 145L139 159C212 178 190 334 341 341Z", copper, 235, 239, 98);
    enamel(c, oval(153, 149, 31, 7, -.24), iron, 156, 149, 35);
    line(c, "M188 166C236 203 233 275 297 292", wash(honey, .78), 4);
    const body = new Path2D("M396 160C332 197 276 244 284 321Q287 361 358 365Q508 373 644 365Q712 361 714 310C718 249 658 191 588 160Z");
    enamel(c, body, copper, 513, 271, 194);
    c.save(); c.clip(body);
    line(c, "M313 256Q480 270 688 252M297 323Q460 341 704 323", gold, 2.7);
    line(c, "M310 260Q479 274 686 256M298 327Q461 345 702 327", wash(honey, .78), 2.3);
    line(c, "M338 241Q366 204 410 186M309 309Q309 279 324 262", wash(C.paper, .63), 5.6);
    for (let i = 0; i < 9; i++) line(c, `M${656 - i * 3} 202q47 55 42 101`, wash(iron, .5), .92);
    c.restore();
    for (const x of [341, 661]) {
      enamel(c, oval(x, 226, 14, 18), gold, x, 226, 17);
      dot(c, x, 227, 6.3, iron);
    }
    enamel(c, "M370 166Q377 153 400 151Q487 102 578 147Q611 150 624 165Q512 181 370 166Z", copper, 493, 147, 122);
    line(c, "M389 158Q527 164 611 157", honey, 2);
    enamel(c, "M478 134Q490 127 473 109Q482 95 511 109Q496 128 506 134Z", iron, 493, 116, 24);
  }));
}

function flame(c: Pen, t: number) {
  c.save(); c.translate(501, 416);
  fill(c, oval(0, -3, 113, 8), C.proton);
  for (let i = -5; i <= 5; i++) {
    const h = 35 + 7 * Math.cos(i * 2.6 + t * 8) + 10 * Math.sin(2 * t + i);
    const tilt = .18 * Math.sin(t * 7 + i) + .11 * Math.cos(3 * t);
    c.save(); c.translate(i * 19.4, i % 2 ? 1 : -3);
    c.transform(1, 0, tilt, h / 48, 0, 0);
    fill(c, "M0 0C-18 0 -15 -19 -6 -27Q2 -35 -1 -48C6 -45 6 -29 10 -22Q19 -1 0 0Z", mix(C.proton, C.energy, .61));
    fill(c, "M0 0Q-14 -4 -5 -16Q0 -22 0 -30C5 -20 16 -2 0 0Z", honey);
    c.restore();
  }
  c.restore();
}

// Fire climbs the outside of the iron ring, away from the spout.
function flare(c: Pen, t: number, k: number) {
  const smoke = cached("smoke", () => plate(310, 390, q => {
    for (let j = 0; j < 12; j++) {
      const x = 152 + 29 * Math.sin(j * .91);
      bloom(q, x, 352 - 32 * j, 51 + 8 * j, 59, "#19191d", .61, 18 + j);
      bloom(q, x - 42, 321 - 32 * j, 46 + 5 * j, 34, C.dead, .18, 5 + j);
    }
  }));
  fill(c, "M0 0H960V540H0Z", wash("#c23921", .36 * k));
  faded(c, k, () => c.drawImage(smoke, 612 + 11 * Math.cos(t * 2), 10 - k * 184, 310, 390));
  bloom(c, 697, 337, 264, 211, C.proton, .48 * k, 51);
  for (let i = 0; i < 6; i++) {
    const wave = Math.sin(5 * t + 2 * i);
    c.save();
    c.translate(566 + 30 * i * k, 412 - i * i * .52);
    c.transform(1, 0, -.27 + .06 * wave, k * (.56 + .61 * Math.sin(i * .56) + .12 * wave), 0, 0);
    const tongue = "M-38 0Q-63 -40 -23 -89C6 -133 -23 -160 11 -234C-4 -156 41 -145 23 -87Q50 -111 48 -145C69 -57 28 -17 13 0Q-18 12 -38 0Z";
    fill(c, tongue, wash("#e55023", .89));
    line(c, tongue, wash(C.proton, .6), 2);
    fill(c, "M-33 0Q-51 -38 -17 -76Q12 -105 2 -166C33 -92 -5 -77 32 -81Q25 -28 10 0Q-16 8 -33 0Z", C.energy);
    fill(c, "M-21 0C-35 -32 -2 -46 -1 -81Q26 -49 7 0Q-7 6 -21 0Z", honey);
    c.restore();
  }
}

export function desk(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("mangold", zh, en);
  const stove = at("家里的炉子", "a stove"), death = at("她去世", "She died");
  const caught = at("起了火", "caught fire");
  const age = at("才二十五岁", "twenty-five"), later = at("十一年以后", "Eleven years later");
  const prof = at("她的老师", "her professor"), award = at("诺贝尔奖", "Nobel Prize");
  const next = Math.max(later, age + 2.06);
  const eleven = ease(t, next, .51);
  const fire = during(t, stove, death + .68, .54);
  const prize = ease(t, award, .57);
  if (fire) {
    c.drawImage(kitchen(), 0, 0, W, H);
    bloom(c, 501, 396, 202, 98, C.proton, .17 + .025 * Math.sin(t * 9), 7);
    flame(c, t);
    const climb = ease(t, caught, Math.min(.82, death - caught));
    if (climb) flare(c, t, climb);
  }
  camera(c, 480, 270, 1 + .062 * ease(t, death, prof - death), () => {
    faded(c, 1 - fire, () => c.drawImage(bench(), 0, 0, W, H));
    faded(c, prize, () => {
      c.translate(648, 402);
      c.transform(1.51, -.08, .19, .94, 0, 0);
      for (let i = 0; i < 4; i++) fill(c, oval(0, 10 - i * 2, 58.5), i % 2 ? gold : brass);
      medal(c, 0, 0);
    });
  });
  const plain = { color: C.paper, weight: 600, halo: false };
  const x = 681;
  say(c, "1924", x, 167, { ...plain, size: 56, alpha: ease(t, m("mangold"), .43) * (1 - ease(t, stove, .42)) });
  faded(c, ease(t, death + .62, .49) * (1 - eleven), () => {
    say(c, tr("希尔德·曼戈尔德", "Hilde Mangold"), x, 136, { ...plain, size: 40 });
    say(c, tr("25 岁", "Age 25"), x, 213, { ...plain, size: 45, color: honey, alpha: ease(t, age, .45) });
  });
  const teacher = ease(t, Math.max(prof, next + .51), .54);
  say(c, "1935", x, 80, { ...plain, size: 52, alpha: eleven });
  say(c, tr("汉斯·施佩曼", "Hans Spemann"), x, 161, { ...plain, size: 39, alpha: teacher });
  say(c, tr("诺贝尔奖", "Nobel Prize"), x, 231, { ...plain, color: honey, size: 40, alpha: prize });
}
