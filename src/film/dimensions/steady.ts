// The person looks out. The four corrections go on without a glance.
import { lang, tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, H, W, cached, camera, clamp, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";

const lake = mix(C.membrane, C.ok, .35), indigo = mix(C.membrane, C.ink, .55);
const ochre = mix(C.energy, C.proton, .42), wood = mix(C.ink, ochre, .28);
const { sin, cos, PI } = Math;

export function paint(c: Pen, t: number, m: Moments) {
  const at = (zh: string, en: string) => m("steady", zh, en);
  const pressure = at("血压", "blood pressure"), warmth = at("体温", "temperature");
  const salt = at("血里的盐", "the salt"), calcium = at("血里的钙", "the calcium");
  const watch = at("也都有人看着", "Each of them");
  const high = at("偏高了", "Too high"), pull = at("往回拉", "pulled back");
  const low = at("偏低了", "Too low"), push = at("往回推", "pushed up");
  const together = at("就这样", "That way"), near = at("一直守在", "they all stay");
  const name = at("这有个名字", "There's a name"), term = at("稳态", "homeostasis");
  const unaware = at("你想都没想过它们", "you weren't giving it a thought");
  const working = at("它们一刻也没停过", "And it hasn't stopped");
  const elapsed = t - m("steady"), gone = ease(t, m.end("steady"), .87);

  // Move the dials in a straight line on screen so the lower labels never
  // dip into the subtitles halfway through the zoom.
  const close = ease(t, calcium + .35, high - calcium - .35) - ease(t, near, term - near);
  const dusk = clamp(elapsed / (m.end("steady") - m("steady")));
  const zoom = lerp(1 + .094 * dusk, 1.67, close), pan = close * 1.67 / zoom;
  camera(c, lerp(480, 354, pan), lerp(270 + 4 * dusk, 359, pan), zoom, () => {
    c.drawImage(cached("evening", () => plate(W, H, windowView)), 0, 0, W, H);
    reflections(c, elapsed);
    c.fillStyle = wash(indigo, .28 * dusk);
    c.fillRect(0, 0, W, H);
    c.save();
    c.clip(new Path2D("M123 0H578V275H123ZM601 0H918V262H601Z"));
    for (let i = 0; i < 7; i++) {
      const x = 972 - 920 * dusk + 39 * i;
      const y = 130 + 39 * sin(i * 2.5) + 19 * cos(3 * dusk + i);
      const flap = 6 * sin(10 * t + i);
      line(c, `M${x - 10} ${y + flap}q7 -3 10 ${-flap}q4 ${flap - 3} 10 ${flap}`, indigo, 2);
    }
    c.restore();
    const breath = -1.6 * sin(elapsed * 1.47);
    c.translate(0, breath);
    const person = cached("watcher", () => plate(484, 552, watcher));
    c.drawImage(person, 112, 0, 484, 552);
    faded(c, ease(t, pressure - .49, 1.03), () => {
      c.drawImage(cached("wash", () => plate(484, 552, interior)), 112, 0, 484, 552);
    });

    // Too high and too low, one at a time. Then two much smaller corrections.
    const swing = (leave: number, back: number, amount: number) =>
      amount * through(t, [leave, 0], [Math.min(back, leave + .69), 1], [back, 1],
        [back + .62, -.1], [back + .99, 0]);
    const gauges = [
      [pressure, tr("血压", "Blood pressure"), swing(high, pull, 1.03) + swing(working, working + .63, -.45)],
      [warmth, tr("体温", "Temperature"), swing(low, push, -1.03) + swing(unaware, unaware + .82, .41)],
      [salt, tr("血里的盐", "Salt"), swing(together, near + .12, .56)],
      [calcium, tr("血里的钙", "Calcium"), swing(near + .35, lerp(near, name, .73), -.52)],
    ] as const;
    gauges.forEach(([start, label, angle], i) => {
      const drift = .068 * sin(elapsed * 1.86 + i * 1.6) + .041 * cos(elapsed * 2.93 + i * 2.4);
      faded(c, ease(t, start, .49), () =>
        dial(c, 275 + 158 * (i % 2), i < 2 ? 324 : 434, label, angle + drift + swing(start, start + .75, i % 2 ? -.93 : .93), ease(t, watch)));
    });
    faded(c, gone, () => c.drawImage(person, 112, 0, 484, 552));
  });
  say(c, tr("稳态", "Homeostasis"), 753, 98,
    { size: lang() === "zh" ? 51 : 37, weight: 680, alpha: ease(t, term, .55) * (1 - gone), halo: false });
}

const band = .24;

function dial(c: Pen, x: number, y: number, label: string, angle: number, watched: number) {
  const face = cached("scale", () => plate(136, 82, p => {
    p.translate(68, 68);
    const arc = (r: number, span: number, colour: string, width: number) => {
      const path = new Path2D();
      path.arc(0, 0, r, -PI / 2 - span, -PI / 2 + span);
      line(p, path, colour, width);
    };
    p.lineCap = "butt";
    arc(53, 1.37, mix(C.line, C.machine, .18), 10);
    arc(59, 1.37, C.ink, 1.65);
    for (let i = -8; i <= 8; i++) {
      p.save();
      p.rotate(i * .17);
      if (Math.abs(i) > 1) line(p, i % 2 ? "M0 -58V-52" : "M0 -59V-48", C.inkSoft, i % 2 ? 1.2 : 2);
      p.restore();
    }
    p.lineCap = "round";
    line(p, "M-58 0h11M47 0h11m-5.5 -5.5v11", C.inkSoft, 2.4);
  }));
  c.save();
  c.translate(x, y);
  c.drawImage(face, -68, -68, 136, 82);
  const normal = new Path2D();
  normal.arc(0, 0, 51, -PI / 2 - band, -PI / 2 + band);
  c.lineCap = "butt";
  line(c, normal, mix(C.line, C.ok, .32 + watched * .68), 15);
  const outside = clamp((Math.abs(angle) - band) / .15);
  if (outside > 0) {
    const gap = new Path2D();
    gap.moveTo(0, 0);
    gap.arc(0, 0, 47, -PI / 2 + Math.sign(angle) * band, -PI / 2 + angle, angle < 0);
    fill(c, gap, wash(C.selfish, outside * .21));
  }
  say(c, label, 0, 24, { size: lang() === "en" ? 20 : 23, weight: 640, halo: false });
  c.rotate(angle);
  const needle = "M-3.4 5L-1.8 -48L0 -56L1.8 -48L3.4 5Z";
  line(c, needle, C.paper, 3.4);
  fill(c, needle, mix(C.inkSoft, C.selfish, outside));
  line(c, needle, mix(C.ink, C.selfish, outside * .55), 1.2);
  dot(c, 0, 0, 6.7, C.ink);
  dot(c, 0, 0, 2.9, C.energy);
  c.restore();
}

// The outline, shoulder lights and deep folds follow the shadow in
// https://pxhere.com/en/photo/223 (CC0), cropped at (1465, 968), enlarged 2×.
const outline = new Path2D(`M315 233Q310 171 324 159Q352 121 367 136
    Q384 109 418 114C467 117 500 166 488 212L475 264
    Q500 251 486 289Q474 323 458 312C438 344 426 375 458 404
    C497 416 571 437 596 467Q610 481 612 515
    Q629 568 640 657Q641 674 628 709L627 747L641 776L638 821L619 830L594 927
    H198L142 832L116 825L115 782L128 740Q125 589 155 489
    C169 438 227 443 263 418Q306 389 329 364Q335 345 322 298
    Q304 298 298 260Q296 239 315 233Z
    M211 740L226 868L236 867Q243 815 211 740Z M530 788L542 864L545 817Z`);

function onFigure(c: Pen) {
  c.translate(-42, -63);
  c.scale(.75, .75);
}

function interior(c: Pen) {
  onFigure(c);
  c.clip(outline);
  // One pool of light inside the silhouette, with pigment left along its edges.
  for (let i = 0; i < 6; i++) {
    bloom(c, 377, 604, 252 - 10 * i, 191 - 6 * i, i % 2 ? C.paper : C.water, .58, 26 + i);
  }
  for (const side of [-1, 1]) {
    bloom(c, 380 + side * 100, 554, 118, 126, C.paper, .81, 33 + side);
    bloom(c, 380 + side * 100, 667, 123, 94, C.paper, .86, 75 + side);
  }
  bloom(c, 534, 489, 115, 76, C.energy, .11, 31);
  bloom(c, 197, 677, 57, 122, lake, .1, 54);
  grain(c, outline, .13);
  line(c, outline, C.ink, 2);
}

function watcher(c: Pen) {
  onFigure(c);
  c.save();
  c.clip(outline);
  fill(c, outline, indigo);
  bloom(c, 281, 782, 223, 322, C.ink, .82, 52);
  bloom(c, 580, 452, 243, 183, lake, .77, 86);
  bloom(c, 359, 477, 184, 150, C.machine, .43, 34);
  bloom(c, 86, 561, 124, 259, C.water, .31, 7);

  // Light from the window crosses both shoulders but falls short of the back.
  const yoke = "M148 521Q163 451 267 430Q332 379 414 388Q488 395 601 465L636 621Q570 527 517 496Q449 463 330 451Q201 450 148 521";
  fill(c, yoke, wash(C.water, .17));
  bloom(c, 563, 427, 95, 88, C.paper, .41, 54);
  fill(c, "M520 447Q590 466 611 537L617 476L543 427Z", wash(C.paper, .31));
  fill(c, "M210 737Q188 799 156 805Q207 788 211 765Q247 828 244 917L272 947L250 803L309 693L228 776L207 603Q195 675 210 737", wash(C.ink, .56));
  fill(c, "M397 621Q420 765 392 908L444 937L406 792L471 598L419 703Z M478 628L511 937L519 824L530 790L567 847L624 830Q532 828 541 713L521 769Z", wash(C.ink, .42));
  line(c, "M212 743Q197 592 231 477M533 779Q590 547 537 477", wash(C.ink, .53), 1.6);
  for (let j = 0; j < 9; j++) {
    const x = 159 + 4.1 * j;
    line(c, `M${x + 13} 454Q${x - 17} 549 ${x - 21} ${609 - j * 8}`, wash(C.ink, .48), .93);
    line(c, `M${x + 398} 708q-9 62 ${j * 3} 83`, wash(C.ink, .42), .97);
  }

  const neck = new Path2D("M285 85H500L514 364L460 405Q396 381 298 388L277 335Z");
  const skin = mix(wood, C.proton, .48);
  fill(c, neck, skin);
  c.save();
  c.clip(neck);
  bloom(c, 457, 332, 53, 108, C.energy, .57, 14);
  fill(c, "M316 229L393 292L469 271Q409 318 415 395L309 382Z", wash(C.ink, .54));
  fill(c, "M464 266Q450 293 462 306Q463 290 473 283L465 293L469 282L483 271Q479 259 464 266M317 241Q294 251 318 289Q307 250 324 258Z", wash(wood, .61));
  line(c, "M306 242Q293 267 314 289M487 268Q485 293 467 309", wash(C.paper, .59), 2.7);
  c.restore();
  fill(c, "M333 360Q405 357 439 379L461 405Q363 393 293 400Z", indigo);
  line(c, "M297 399Q363 391 458 405M327 367Q388 360 438 381", C.ink, 1.9);
  line(c, "M333 360Q401 360 439 379", wash(C.water, .53), 2.3);

  const hair = "M287 87H513L499 246L474 268L465 257Q456 291 424 310L430 304L409 321L412 316Q387 330 352 314L357 319Q334 309 325 279L316 238L296 233Z";
  fill(c, hair, C.ink);
  bloom(c, 458, 179, 89, 54, C.machine, .52, 93);
  bloom(c, 370, 248, 43, 91, indigo, .62, 73);
  line(c, outline, wash(C.paper, .28), 8);
  grain(c, outline, .45);
  c.restore();
  line(c, outline, C.ink, 2);

  // Fine locks turn out from the part and follow the curve of the head.
  const rng = brushRandom(976);
  for (let i = 0; i < 72; i++) {
    const u = rng(), v = rng();
    const lock = i % 3
      ? `M${364 + u * 44} ${137 + v * 11}Q${414 + 40 * u} ${64 + 115 * v} ${437 + u * 49} ${122 + 44 * u + v * 81}`
      : `M${360 + v * 20} ${138 + v * 60}Q${327 - u * 32} ${119 + v * 61} ${318 + v * 33} ${166 + u * 62}`;
    line(c, lock, wash(i % 5 ? C.ink : C.water, .21 + rng() * .31), .6 + rng() * 1.2);
  }
  for (let i = 0; i < 34; i++) {
    const x = 333 + 125 * rng();
    const y = 319 + rng() * 14 - (x - 380) ** 2 * .008;
    line(c, `M${x} ${y - 39}q-2 20 -12 33`, wash(C.ink, .6), .84 + rng());
  }
}

function windowView(c: Pen) {
  c.drawImage(ground(), 0, 0, W, H);
  bloom(c, 227, 32, 535, 275, lake, .18, 23);
  bloom(c, 856, 225, 411, 103, ochre, .28, 18);
  bloom(c, 648, 243, 223, 113, C.energy, .23, 8);
  bloom(c, 688, 201, 108, 82, C.paper, .39, 72);
  bloom(c, 746, 109, 148, 82, C.paper, .4, 62);
  dot(c, 694, 220, 37, C.card);
  const rng = brushRandom(761);
  // The ridges lose their ink edge in the haze across the water.
  for (let i = 0; i < 4; i++) {
    const edge = new Path2D();
    for (let x = -2; x < W + 7; x += 4) {
      const valley = 47 * Math.exp(-(((x - 336) / 166) ** 2));
      const y = 208 + i * 32 + valley + 32 * sin(x / 84 + 6.8 - i * .42)
        + 10 * cos(x / 23 + i) + 7 * sin(x / 18 - i) + 4 * rng();
      edge.lineTo(x, y);
    }
    edge.lineTo(W + 7, 370);
    edge.lineTo(-2, 370);
    c.save();
    c.clip(edge);
    fill(c, edge, mix(C.paper, i > 1 ? lake : C.machine, .22 + i * .14));
    for (let j = 0; j < 14; j++)
      bloom(c, j * 80, 301 - rng() * 78, 90, 57 + rng() * 51, indigo, .15 + i * .034, 22 + j);
    bloom(c, 705, 361, 221, 69, C.paper, .69, 107);
    grain(c, edge, .34);
    c.restore();
  }
  const water = new Path2D("M0 353H960V467H0Z");
  c.save();
  c.clip(water);
  fill(c, water, mix(lake, C.water, .7));
  bloom(c, 123, 368, 290, 92, indigo, .47, 22);
  bloom(c, 699, 380, 115, 99, C.paper, .87, 98);
  bloom(c, 693, 419, 65, 96, C.energy, .23, 63);
  for (let i = 0; i < 175; i++) {
    const x = 965 * rng(), y = 355 + rng() * 106;
    line(c, `M${x} ${y}h${3 + 74 * rng()}`, wash(i % 2 ? C.paper : indigo, rng() * .28), .77 + rng());
  }
  grain(c, water, .29);
  c.restore();
  line(c, "M0 353H960", wash(indigo, .27), 1.1);
  branch(c);
  const woodwork = new Path2D("M0 0H34V455H103V0H122V455H580V0H599V455H921V0H960V540H0Z");
  fill(c, woodwork, mix(wood, C.paper, .48));
  c.save();
  c.clip(woodwork);
  bloom(c, 716, 450, 366, 61, C.paper, .75, 48);
  bloom(c, 73, 146, 121, 347, C.ink, .33, 13);
  bloom(c, 938, 174, 48, 326, ochre, .24, 3);
  fill(c, "M0 484H960V540H0ZM581 0H590V454H581ZM921 0H935V455H921Z", wash(wood, .52));
  line(c, "M0 457H960M0 486H960M32 0V455M120 0V455M597 0V455M938 0V455", C.paper, 3);
  line(c, "M0 477H960M0 500H960M0 503H960M10 0V455M108 0V455M591 0V455M935 0V455", wash(wood, .66), 1.6);
  grain(c, woodwork, .4);
  c.restore();
  line(c, woodwork, wood, 1.3);
}

function branch(c: Pen) {
  const rng = brushRandom(768);
  const twig = mix(wood, C.paper, .13);
  const limb = new Path2D(`M945 341Q918 313 906 305L887 292L868 277L846 272L811 254
    Q836 265 849 269L868 273Q904 298 908 293Q892 274 883 246
    L851 234Q831 220 809 211L791 206Q816 206 852 231L880 239L858 208L885 238
    Q920 291 945 303Z`);
  fill(c, limb, twig);
  grain(c, limb, .64);
  line(c, "M885 244Q874 221 879 205L870 169Q870 154 877 142M802 208L784 207L754 193", twig, 2.1);
  line(c, `M856 233L842 195L826 183M824 217L799 219L771 216M876 221L859 208L853 194
    M865 275Q849 286 829 284M882 286L881 318M878 206L897 172L909 163
    M786 207L771 181L767 170M795 219L791 234M842 195L845 166L855 158M876 195L857 179`, twig, 1.2);
  line(c, "M885 249Q893 265 898 269M907 289L923 307M852 232L878 241", wash(C.paper, .43), 1.2);
  for (const [x, y, angle] of [[771,202,1.3],[792,233,.27],[777,216,.97],[838,193,.6],[844,173,1.1],
    [873,156,-.81],[874,191,.47],[893,180,-1.35],[833,265,1.4],[829,284,.35],[881,314,.42],[846,270,.14],[861,275,-.43]]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(.57 + .61 * rng(), .67 + .48 * rng());
    const leaf = new Path2D("M0 0Q-10 7 -7 15L-6 14Q-7 20 -3 25L-3 22L1 33C2 25 9 20 7 13L8 15Q9 8 0 0");
    fill(c, leaf, mix(C.energy, C.selfish, .12 + .64 * rng()));
    fill(c, "M0 1Q-9 7 -6 15Q-6 20 1 32Q-2 18 0 1", wash(wood, .28));
    line(c, "M0 7l5.5 4M1 12l5 5M0 16l-4 3", wash(wood, .47), .62);
    grain(c, leaf, .7);
    line(c, "M0 -3Q2 8 0 22", wash(wood, .83), 1);
    c.restore();
  }
}

function reflections(c: Pen, t: number) {
  for (let i = 0; i < 26; i++) {
    const x = 691 + 21 * sin(i * 21.7) + 9 * cos(t * .95 + i);
    const y = 356 + i * 3.59 + .7 * sin(t * 2 + i);
    const radius = (1.2 + sin(i * 5.9 + t * 1.4)) * (4 + i * .29);
    line(c, `M${x - radius} ${y}h${2 * radius}`, wash(C.card, .83), 1.15 + i * .053);
  }
}
