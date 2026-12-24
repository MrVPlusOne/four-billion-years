// Landmarks and outlines from Wuselig's mounted house mouse, LWL Museum,
// Herne Archäologiemuseum127603.jpg on Wikimedia Commons (Public Domain Mark).
// The second view, 127606, separates bones hidden behind the shoulder blade.
import { bloom, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, drawn, ease, faded, lerp, mix, wash } from "../kit";
import { hues } from "./address-art";

const ink = mix(C.ink, C.proton, .19), ivory = mix(C.paper, C.energy, .13);
const shadow = mix(C.energy, C.ink, .57);
function bone(c: Pen, d: string, shade: string, marks: string) {
  const p = new Path2D(d);
  fill(c, p, ivory);
  c.save();
  c.clip(p);
  fill(c, shade, wash(shadow, .39));
  line(c, marks, wash(ink, .49), 1.7);
  grain(c, p, .59);
  c.restore();
  line(c, p, ink, 2.1);
}

function skull(c: Pen) {
  bone(c, `M24 351C19 335 37 306 39 266Q44 224 73 175Q93 119 146 65L186 31
    Q212 24 244 61Q268 56 277 83L265 112Q253 135 259 148L241 181Q201 160 188 188
    Q190 213 166 227Q143 259 90 270Q72 271 89 282Q111 286 142 266L133 278Q79 323 88 348
    L118 361Q85 378 54 347L35 339Z`,
    "M29 285L98 173Q111 140 147 119Q234 91 220 39L306 73L183 400L33 390Z",
    "M63 211Q134 153 171 98M92 199L122 181M83 199L115 179M125 147Q165 80 232 60M196 66L220 94M44 291L83 294");
  // The cheek arch bridges the orbit, with just a sliver of the far wall showing.
  fill(c, "M90 222Q133 171 183 162Q196 196 172 212Q130 241 84 243Z", wash(ink, .29));
  fill(c, "M192 131Q214 82 247 114Q271 139 220 156L210 140Z", wash(ink, .31));
  line(c, "M94 231Q110 207 139 199M158 192Q177 183 186 167M222 129Q233 103 247 115M91 270L127 255M97 273L132 257M105 277L138 261", wash(ink, .6), 1.6);
  bone(c, `M110 337Q151 310 152 300L173 284Q177 259 157 254Q165 242 183 228Q191 207 197 172
    Q206 133 229 122L228 159Q251 167 255 147Q265 146 256 175Q238 204 226 262
    C209 313 142 338 110 337Z`,
    "M110 337Q189 298 203 248L238 195L238 143L272 167L235 337Z",
    "M223 162Q204 218 189 243M172 285Q212 269 219 240M150 319L181 300M182 287L199 270M182 295L201 279");
  bone(c, "M54 238Q71 259 137 229Q190 204 190 167Q198 128 237 114Q251 113 240 126Q214 126 201 174Q190 233 141 242Q93 254 71 268Q51 259 54 238Z",
    "M54 266L218 189V270Z", "M118 242L156 226M146 235L175 217");
  line(c, "M48 325Q68 306 79 310M38 325L61 303M79 344Q81 354 104 362M44 331L68 320M154 309Q162 309 163 306M43 287Q53 280 62 287M48 292L61 295M60 342L79 340M148 311L167 319M226 102Q229 115 246 110M190 44L199 69", ink, 2);
}

function limbs(c: Pen) {
  // Shoulder blade, humerus, radius and ulna.
  bone(c, "M340 166Q361 158 396 96Q410 65 431 56Q445 36 465 63Q487 56 487 85L423 139Q395 177 380 182Q357 192 340 166Z",
    "M350 171Q403 121 419 86L470 51L492 93L380 192Z", "M370 163Q426 107 459 56M391 151L460 87M411 137L475 80M416 97L444 55");
  bone(c, "M346 172Q337 162 323 162Q314 172 325 176Q358 185 370 213C393 245 438 251 467 301Q466 326 486 322Q511 327 513 293Q505 271 488 287Q424 236 403 212Q392 183 378 174Q362 166 346 172Z",
    "M332 171Q382 192 404 230L478 286L499 327L456 321Z", "M388 204Q400 233 432 250M472 297L501 281");
  bone(c, `M491 286Q512 268 512 302Q507 330 474 349Q420 406 412 448Q412 475 383 470
    L365 462Q373 433 387 427Q441 345 464 326Q464 303 491 286Z`,
    "M383 471L404 401Q461 330 487 318L499 278L536 292L419 478Z",
    "M383 446Q429 357 479 324L491 304M390 449Q422 377 467 344M477 333L487 318M483 327L492 316");
  // Pelvis and a foreshortened femur. The fibula runs beside the shin.
  bone(c, `M699 84L726 63Q737 66 735 80L757 87Q785 111 809 155L847 186Q864 186 857 207
    Q884 224 854 253Q837 264 817 254L836 244Q831 226 798 221L785 201Q770 189 754 185
    L740 140L734 120Z M792 180Q803 188 834 210Q793 216 792 180Z`,
    "M729 105Q750 122 751 138L789 144L854 216L877 232L823 279L738 183Z", "M751 105L783 125L799 148M778 158L838 202M754 97L778 119");
  bone(c, "M752 112Q766 94 784 122L795 157Q801 180 785 182L770 181Q755 197 744 188Q731 172 738 146Q733 126 752 112Z",
    "M734 151L764 142Q785 134 779 115L801 155L786 193L732 192Z", "M745 170Q758 155 778 175M743 134L753 125M748 135L762 124");
  bone(c, `M770 172Q790 174 785 194Q788 218 788 270L784 296L798 343Q816 361 798 377
    L766 373Q755 365 763 342Q773 321 750 261Q735 222 736 187Q743 165 770 172Z
    M765 194Q767 247 783 281Q784 241 778 196Z`,
    "M748 185Q743 218 766 254L792 343L814 370L756 376L731 199Z",
    "M744 199Q740 218 760 261M765 351Q771 355 788 343M768 358L777 355");
  paw(c, 389, 459, .91, -.08);
  paw(c, 784, 370, 1.13, -.15, true);
}

function paw(c: Pen, x: number, y: number, scale: number, angle: number, hind = false) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
  for (let i = 0; i < (hind ? 5 : 4); i++) {
    const a = (i - 1.5) * 7;
    const end = [-157, -183, -187, -165, -126][i];
    const joints = [[0, 0], [-41, a * .56], [end * .62, 16 + a], [end * .81, 19 + a], [end + 13, 21 + a]];
    for (let j = 1; j < joints.length; j++) {
      const [u, v] = joints[j - 1], [x, y] = joints[j];
      const d = `M${u} ${v}Q${(u + x) / 2} ${(v + y) * .5 - 6 / j} ${x} ${y}`;
      const w = 12 - 1.55 * j;
      line(c, d, ink, w); line(c, d, ivory, w - 2.9);
      line(c, `M${x - 2} ${y - w * .33}l3 ${w * .72}`, wash(ink, .7), 1.2);
    }
    const claw = `M${end + 16} ${21 + a}q-11 -2 -15 11q2 -13 13 -16Z`;
    fill(c, claw, ivory); line(c, claw, ink, 1.3);
  }
  c.restore();
}

const spine = (x: number) => 52 + .00099 * (x - 584) ** 2;
const plateShape = new Path2D("M-10 -2Q-7 -6 -6 -8L-4 -16Q1 -21 3 -13L5 -9Q12 -12 11 -4L7 1Q13 4 10 12Q7 18 0 14Q-12 18 -11 10L-7 5Z");
function vertebra(c: Pen, x: number, y: number, slope: number, width: number, colour: string, height = 1) {
  c.save(); c.translate(x, y); c.rotate(slope); c.scale(width / 22, height * (.97 + .07 * Math.cos(x)));
  fill(c, plateShape, colour);
  line(c, plateShape, ink, 1.65);
  fill(c, "M-10 10Q3 12 9 9Q11 20 -10 13Z", wash(shadow, .6));
  line(c, "M-8 1Q2 -8 8 -2M-6 6Q2 3 8 6M-4 -7L-1 -15M-9 11L-2 10M-9 8L-4 7", wash(ink, .79), 1.25);
  c.restore();
}

// In profile each arc masks most of its partner. Separate the two edges
// slightly and leave the far side pale, including as a pair grows in.
function rib(c: Pen, x: number, y: number, dx: number, depth: number, curl: number, k: number, far: boolean, stain: number) {
  const u = x + dx - (far ? 12 : 0), v = y + depth - (far ? 6 : 0);
  const d = `M${x} ${y}C${u - 10} ${y + depth * .12} ${u + 26} ${v - 36} ${u} ${v}q${-curl * .41} ${curl * .62} ${-curl} ${curl * .57}`;
  const len = depth + curl + dx * .53;
  drawn(c, d, len, k, far ? mix(C.paper, ink, .42) : ink, far ? 5.6 : 8.1);
  drawn(c, d, len, k, far ? mix(C.paper, C.dead, .63) : mix(ivory, hues[4], stain), far ? 3 : 5.5);
  if (!far) {
    drawn(c, d, len, k, wash(C.card, .56), 1.4);
    drawn(c, d, len, Math.min(k, .15), wash(shadow, .24), 4.4);
  }
}

function specimen(c: Pen) {
  // Far limbs behind the cage.
  faded(c, .51, () => {
    bone(c, "M330 105Q344 100 359 110L390 222Q417 242 383 271Q345 336 346 421L319 423Q333 321 375 265Q383 243 373 236Z",
      "M319 400L378 233V421Z", "M380 250L398 242M373 288Q337 383 339 401");
    bone(c, `M753 148L655 122Q629 109 621 147Q602 183 627 237Q661 294 650 368L677 371
      L649 218Q631 140 664 154L745 188Z`,
      "M616 152L675 132L644 215L678 364L641 377Z", "M627 163Q643 160 650 174M645 220L662 311");
    paw(c, 337, 409, .55, -.06);
    paw(c, 666, 372, .94, -.03, true);
  });
  skull(c);
  for (let i = 0; i < 7; i++) vertebra(c, 276 + i * 15, 89 + 18 * Math.sin(i * .32), .27 - i * .062, 16, ivory);
  for (let i = 0; i < 13; i++) {
    const x = 382 + i * 16;
    vertebra(c, x, spine(x), Math.atan(.00198 * (x - 584)), 17, ivory);
  }
  for (let i = 0; i < 4; i++) vertebra(c, 724 + 17 * i, 70 + 11 * i, .53, 22, ivory);
  line(c, "M837 219C904 297 998 344 1177 343", shadow, 6);
  for (let i = 0; i < 20; i++) {
    const u = i / 19;
    vertebra(c, 848 + i * 17.3, 235 + 108 * (1 - (1 - u) ** 3), .82 * (1 - u) ** 2, 20, ivory, 1 - u * .73);
  }
  line(c, "M1177 343Q1216 340 1128 298", ink, 3.4);
  line(c, "M381 191Q448 269 532 273", ink, 7);
  line(c, "M381 191Q448 269 532 273", ivory, 4.5);
  bloom(c, 140, 113, 59, 36, C.card, .13, 71);
}

function chest(c: Pen, far: boolean, match: number) {
  for (let i = 0; i < 13; i++) {
    const x = 382 + i * 16, a = i / 12;
    rib(c, x, spine(x) + 3, 24 + 22 * a, 101 + 68 * Math.sin(a * Math.PI) - 32 * a ** 8,
      i < 10 ? 20 + i * 4 : 6, 1, far, match);
  }
}

export function skeleton(c: Pen, t: number, first: number, second: number, done: number, match: number) {
  c.drawImage(cached("specimen", () => plate(1210, 525, specimen)), 0, 0, 1210, 525);
  const growth = Array.from({ length: 6 }, (_, i) =>
    ease(t, i ? lerp(second, done, (i - 1) / 4) : first, .78));
  growth.forEach((k, i) => {
    const x = 593 + i * 22;
    vertebra(c, x, spine(x), Math.atan(.00198 * (x - 584)), 22, mix(C.energy, hues[4], k));
  });
  for (const far of [true, false]) {
    chest(c, far, match);
    growth.forEach((k, i) => {
      const x = 593 + i * 22;
      if (k > 0) rib(c, x, spine(x) + 5, 37 - 4 * i, 130 - 8 * i, 8, k, far, 1);
    });
  }
  c.drawImage(cached("limbs", () => plate(680, 493, p => {
    p.translate(-202, -36);
    limbs(p);
  })), 202, 36, 680, 493);
}
