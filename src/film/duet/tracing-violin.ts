// Two instruments seen from just outside the music stand. The child's
// first attempts stop halfway through the stroke. Leave that silence
// in the picture while the older player reaches in.
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, ease, faded, ground, mix, through, wash } from "../kit";
import { bowHand, guide, player, pupil, thumb } from "./tracing-hands";

const resin = mix(C.proton, C.energy, .45), redwood = mix(C.proton, C.selfish, .48);
const walnut = mix(redwood, C.ink, .54), ebony = mix(C.ink, walnut, .28);
const honey = mix(resin, C.paper, .64), steel = mix(C.machine, C.card, .68);

function wood(c: Pen, path: string, base: string, paint: () => void) {
  const shape = new Path2D(path);
  fill(c, shape, base);
  c.save(); c.clip(shape);
  paint();
  grain(c, shape, .66);
  c.restore();
  line(c, shape, walnut, 2.8);
}

// The curve of the bouts and the two foreshortened sound holes are
// traced in the same two views as the hands (PxHere 138638 and 695723).
function maple(c: Pen, small: boolean) {
  const top = small ? `M-120-21Q55 57 59 124C56 170 81 207 159 197Q204 196 234 181
    C252 221 352 247 388 233Q403 205 413 200C581 230 680 269 740 406
    C812 572 744 700 518 592Q477 574 466 594C452 472 187 508 191 565Q157 570 140 585Q22 649-120 561Z` :
    `M-148-263C153-286 313-165 400 12Q419 35 449 49C320 86 547 285 599 193
    Q611 187 620 214C652 252 779 255 803 362C843 560 520 702 371 526Q320 470 293 466
    C404 426 147 265 102 355Q94 363 88 349Q83 319-132 281Z`;
  const ribs = small ? `M-95 307L775 500C779 727 685 738 464 665L411 661C358 574 208 602 189 641
    Q13 719-122 639Z` :
    `M-128 69L450 55V120L410 139L798 425Q833 544 693 616C630 661 487 718 366 576
    Q324 531 296 534L302 449C238 395 113 359 101 422L83 413Q68 383-109 358Z`;
  wood(c, ribs, walnut, () => {
    bloom(c, 501, 566, 294, 119, C.proton, .42, 29);
    for (let x = -140; x < 860; x += 12) {
      const k = Math.sin(x * .057);
      line(c, `M${x} 135q-36 431 12 626`, wash(k > 0 ? ebony : honey, .14), 7 - 3 * k);
    }
  });
  line(c, ribs, walnut, 7);
  line(c, ribs, wash(honey, .7), 2);
  wood(c, top, resin, () => {
    bloom(c, 375, 314, 623, 411, redwood, .72, 18);
    bloom(c, 562, 403, 163, 190, C.energy, .72, 7);
    bloom(c, 371, 464, 210, 117, C.proton, .48, 61);
    bloom(c, 222, 19, 101, 279, honey, .53, 44);
    bloom(c, 742, 309, 93, 196, C.paper, .44, 34);
    for (let i = -680; i < 770; i += 6) {
      const slope = small ? 246 : 782;
      line(c, `M-130 ${i}q473 ${slope*.33} 1140 ${slope}`, wash(walnut, .095), 1.6 + .6 * Math.sin(i * 11));
    }
    line(c, top, walnut, 26);
    line(c, top, resin, 20);
    line(c, top, honey, 8);
  });
  const holes = small ? "M92 487C120 350 375 462 425 422M177 221C186 279 328 217 399 276" :
    "M135 285C73 246 155 222 214 264C281 311 320 327 323 299M367 81C268 30 374 158 443 176";
  line(c, holes, ebony, 10);
  if (!small) {
    fill(c, "M117 258Q140 220 221 261L298 309L289 323L196 261Q146 241 117 258M319 80Q331 117 390 157L380 143Z", ebony);
  }
  for (const [x, y] of small ? [[92,487],[425,422],[177,221],[399,276]] : [[135,285],[323,299],[367,81],[443,176]]) {
    dot(c, x, y, 12, ebony);
  }

  const bridge = small ? "M207 333L226 365L248 330L293 339L303 376L322 356L326 262L270 240L220 249Z" :
    "M255 189L261 228L284 205L295 168L329 149L329 164L345 139L346 101L314 124Z";
  fill(c, bridge, honey);
  line(c, bridge, walnut, 2.7);
  line(c, small ? "M220 263Q256 245 317 270" : "M258 193Q272 191 344 110", walnut, 3.4);
  for (const [x, y] of small ? [[241,309],[301,291]] : [[267,196],[329,135]]) dot(c, x, y, 6, walnut);
  fill(c, small ? "M-122 187L133 231L122 374L-132 352Z" : "M-96-92L231 52L147 141L-106 38Z", ebony);
}

// A maple volute, the cheek of the pegbox, four tuning pegs.
const pegs = [64, 175, 139, 31];
function scroll(c: Pen) {
  for (const [i, x] of pegs.entries()) {
    const side = i < 2 ? -1 : 1;
    c.save(); c.translate(x, 0); c.scale(1, side);
    line(c, "M0-31V104", ebony, 22);
    line(c, "M-4 45V100", walnut, 6);
    const peg = "M-14 98Q-33 101-30 124C-24 149 28 143 31 122Q30 104 18 100L12 88H-11Z";
    fill(c, peg, ebony); line(c, peg, walnut, 2);
    line(c, "M-11 95H11M-24 122Q-22 138 13 133", resin, 3.2);
    c.restore();
  }
  wood(c, "M-24-35Q69-57 247-16L263 50Q199 78 115 55L-28 38Z", redwood, () => {
    bloom(c, 100, 57, 99, 49, walnut, .83, 82);
    fill(c, "M-11-29Q53-41 212-13L208 25L-22 13Z", ebony);
    line(c, "M-22 20Q105 15 236 36M-9-38Q77-46 220-19", honey, 3);
    for (const x of pegs) {
      line(c, `M${x}-20v37`, walnut, 9);
      line(c, `M${x-3}-17v32`, resin, 1.4);
    }
  });
  wood(c, "M210 27C177-66 303-88 316-8C337 81 198 114 212 9Q212-3 219-12Z", redwood, () => {
    bloom(c, 268, 43, 45, 77, ebony, .76, 41);
    line(c, "M302-48C249-72 192 6 235 42C270 72 311 20 283-4Q253-23 243 9Q240 33 262 22", walnut, 14);
    line(c, "M305-35C260-63 199 3 236 36Q272 64 286 17Q284-12 256-2", honey, 4);
  });
}

const brassString = mix(C.energy, C.paper, .34);

function strings(c: Pen, small: boolean) {
  const [x, y, angle, scale] = small ? [1116, 502, .62, .78] : [1032, 721, .88, 1];
  c.save();
  c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
  scroll(c);
  c.restore();
  const board = small ? "M364 278L1113 461L1124 539L346 402Z" : "M380 303L475 189L1062 706L1004 784Z";
  const side = small ? "M346 402L1124 539V555L352 428Z" : "M380 303L1004 784L1002 800L380 318Z";
  fill(c, side, ebony); line(c, side, walnut, 2.9);
  wood(c, board, C.ink, () => {
    bloom(c, 595, 356, 235, 106, C.machine, .44, 91);
    line(c, board, wash(C.card, .33), 9);
  });
  line(c, small ? "M1111 466L1122 535" : "M1055 708L1000 779", steel, 5);
  for (const [i, peg] of pegs.entries()) {
    const [tailX, tailY] = small ? [91 + 5*i, 243 + 31*i] : [207 - 24*i, 52 + 23*i];
    dot(c, tailX, tailY, 7, resin);
    dot(c, tailX, tailY, 4.7, ebony);
    const post = (i - 1.5) * 9;
    const u = x + scale * (peg * Math.cos(angle) - post * Math.sin(angle));
    const v = y + scale * (peg * Math.sin(angle) + post * Math.cos(angle));
    const path = small ? `L${223 + 3*i} ${252 + 31*i}L${1112 + i*3} ${472 + 16*i}`
      : `L${348 - i*25} ${102 + 26*i}L${1049 - i*12} ${716 + 16*i}`;
    const d = `M${tailX} ${tailY}${path}L${u} ${v}`;
    line(c, d, wash(ebony, .66), 4.7 - .33*i);
    line(c, d, i === 3 ? brassString : steel, 2.75 - .31*i);
    dot(c, u, v, 2.5, brassString);
  }
}

function instrument(c: Pen, small: boolean) {
  const plateOfWood = cached(small ? "small violin" : "violin", () => plate(938, 1050, p => {
    p.translate(130, 270);
    maple(p, small);
  }));
  c.drawImage(plateOfWood, -130, -270, 938, 1050);
  if (!small) thumb(c);
  strings(c, small);
}

// The hair runs along the local x axis. Keep its contact point between
// the bridge and the end of the fingerboard as the whole bow slides.
function bow(c: Pen, small: boolean, distance: number) {
  c.save();
  c.translate(small ? 337 : 367, small ? 314 : 214);
  c.rotate(small ? -1.42 : -.738);
  c.translate(-distance, 0);
  line(c, "M-54 0H1465", walnut, 13);
  line(c, "M-54 0H1465", C.paper, 10);
  // Frog and ferrule join the ribbon of hair to the stick under the grip.
  const frog = "M-122 0H-27V-12Q-58-13-57-44H-122Z";
  fill(c, frog, ebony); line(c, frog, walnut, 2);
  line(c, "M-54-6H-28", steel, 12);
  dot(c, -94, -18, 6, steel);
  c.translate(0, -50);
  const stick = "M-156 0H78Q756 34 1465 0";
  line(c, stick, ebony, 21);
  line(c, stick, walnut, 17);
  line(c, stick, resin, 3);
  line(c, "M-153 0H-126", brassString, 21);
  line(c, "M-145-10V10M-132-10V10", walnut, 3);
  line(c, "M-112 0H86", ebony, 23);
  line(c, "M52 0H102", C.machine, 20);
  line(c, "M61-10V10M77-10V10M93-10V10", honey, 3.6);
  // The hand tracing is in the adult photograph's orientation.
  c.rotate(.738);
  const grip = small ? .34 : .42;
  c.scale(grip, grip);
  bowHand(c);
  c.restore();
}

function studio(c: Pen, small: boolean) {
  c.drawImage(cached(small ? "lesson" : "studio", () => plate(W, H, p => {
    p.drawImage(ground(), 0, 0, W, H);
    const color = small ? C.energy : C.membrane;
    bloom(p, 327, 241, 551, 375, color, .18, 15);
    bloom(p, 810, 332, 337, 361, C.machine, .23, 39);
    bloom(p, 428, 497, 456, 198, small ? C.membrane : C.inkSoft, .23, 11);
    bloom(p, 314, 145, 338, 165, C.card, .64, 73);
    const all = new Path2D(); all.rect(0, 0, W, H);
    grain(p, all, .18);
  })), 0, 0, W, H);
}

function concert(c: Pen, t: number, start: number, learned: number) {
  studio(c, false);
  const u = t - start, near = ease(t, learned - .61, 2.74);
  c.save();
  c.translate(480, 247 + 2 * Math.sin(u * 3.4));
  c.rotate(-.372 + .008 * Math.cos(u * 2));
  const z = .70 + .44 * near;
  c.scale(z, z);
  c.translate(-697 - 100 * near, -487 - 91 * near);
  instrument(c, false);
  bow(c, false, 377 - 104 * Math.sin(4.35 * u) + 17 * Math.cos(6.12 * u));
  const beat = (i: number) => (.5 - .5 * Math.cos(u * 6.8 + i * 1.56)) ** 2;
  player(c, [beat(0), beat(1), beat(2), beat(3)]);
  c.restore();
}

function lesson(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("hands", zh, en);
  const start = at("你的孩子", "Your child"), tryIt = at("还得从头", "has to start");
  const squeak = at("吱吱呀呀", "squeaks"), reach = at("你只能", "All you can do");
  const touch = at("把那根小指", "that little finger"), move = at("往旁边挪", "over, just");
  const u = t - start, close = ease(t, reach - 1, 2.3);
  const shake = (1 - close) * (Math.sin(8 * u) + .42 * Math.sin(15 * u));
  studio(c, true);
  c.save();
  c.translate(480, 270 + 3 * shake);
  const z = .718 + 1.2 * close;
  c.scale(z, z);
  c.rotate(-.044 + .012 * shake);
  c.translate(-696 - close * 79, -416 - close * 19);
  instrument(c, true);
  const pause = Math.min(1.3, reach - squeak);
  const stroke = through(t, [tryIt, 281], [tryIt + .73, 195], [squeak, 234],
    [squeak + .4 * pause, 288], [squeak + .7 * pause, 238], [reach, 276]);
  bow(c, true, stroke + 5 * shake);
  const adjust = ease(t, move, .93), away = (1 - adjust) * (.94 + shake * .08);
  faded(c, ease(t, touch, .6), () => {
    const ghost = "M752 529Q751 459 730 437C695 435 688 398 713 400L741 403Q774 402 808 453Q837 495 855 515";
    line(c, ghost, wash(C.paper, .71), 5);
    c.setLineDash([7, 6]); line(c, ghost, wash(ebony, .73), 1.9);
  });
  const [padX, padY] = pupil(c, away);
  const offer = ease(t, reach + .16, Math.max(.85, touch - reach)) * (1 - ease(t, move + .97, .7));
  if (offer) {
    c.translate(padX - 362 * (1 - offer), padY - 289 * (1 - offer));
    c.scale(1.57, 1.57);
    c.translate(-595, -455);
    guide(c);
  }
  c.restore();
}

export function violin(c: Pen, t: number, m: Moments) {
  const start = m("hands", "你练了十年琴", "Practice the violin");
  const learned = m("hands", "练出来的那双手", "what your hands have learned");
  const child = ease(t, m("hands", "你的孩子", "Your child"), .77);
  faded(c, 1 - child, () => concert(c, t, start, learned));
  faded(c, child, () => lesson(c, t, m));
}
