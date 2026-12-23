// Two independently evolved eyes face each other across the valley.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, H, W, mix, shelve, wash } from "../kit";
import { drawOctopus, OCTOPUS_EYE } from "../replicators/retina-art";
import { black, iris, IRIS } from "../replicators/blindspot-art";
import { dark, flame, night, shadow, sun, tooth, words, type Tongue } from "../thumbnail-kit";

const snow = mix(sun, C.paper, .78), rust = mix(C.proton, C.selfish, .5);
const slate = mix(C.membrane, C.machine, .4), blue = mix(slate, night, .55);

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-replicators");
  c.save();
  c.lineJoin = c.lineCap = "round";
  sky(c);
  summit(c);
  bank(c, 740, 424, 255, 47, C.water, .06);
  bank(c, 919, 483, 225, 64, slate, .12);
  octopus(c);
  c.save();
  c.translate(-80, 26);
  ledge(c);
  c.restore();
  shadow(c, 0, 296, .42);
  foot(c, 389, 399, true);
  foot(c, 311, 410, false);
  eye(c, 373, 250, 113);
  tooth(c, .12);
  if (lang === "zh") {
    c.translate(0, -134);
    c.scale(1, .845);
    words(c, 21, [["进化卡在", 94, 2, sun, 1], ["这儿了", 89]]);
  } else {
    c.translate(0, -156);
    c.scale(.8, .905);
    words(c, 28, [["EVOLUTION", 91], ["IS STUCK", 72, 3, sun]]);
  }
  c.restore();
}

function sky(c: Pen) {
  dark(c, slate, 650, 260);
  const sunset = c.createRadialGradient(775, 117, 55, 775, 117, 400);
  sunset.addColorStop(0, snow);
  sunset.addColorStop(.195, sun);
  sunset.addColorStop(.4, mix(C.proton, C.paper, .18));
  sunset.addColorStop(.7, wash(slate, .72));
  sunset.addColorStop(1, wash(night, 0));
  c.fillStyle = sunset;
  c.fillRect(0, 0, W, H);
  // Break in the weather just behind the lit shoulder.
  const dawn = c.createRadialGradient(745, 241, 9, 745, 241, 274);
  dawn.addColorStop(0, snow);
  dawn.addColorStop(.25, wash(sun, .7));
  dawn.addColorStop(.6, wash(flame, .21));
  dawn.addColorStop(1, wash(blue, 0));
  c.fillStyle = dawn;
  c.fillRect(0, 0, W, H);
  bank(c, 631, 87, 245, 61, blue, .22);
  bank(c, 602, 124, 208, 37, mix(rust, C.machine, .36), .3);
  bank(c, 636, 165, 182, 13, snow, .3);
  bank(c, 927, 191, 129, 21, C.paper, .33);
  bank(c, 695, 233, 255, 31, snow, .31);
  const rng = brushRandom(531);
  c.save();
  c.translate(771, 120);
  for (let i = 0; i < 60; i++) {
    c.rotate(rng() * 2);
    const end = 125 + rng() ** 2 * 244, w = 1 + rng() ** 3 * 14;
    const ray = c.createLinearGradient(0, 0, end, 0);
    ray.addColorStop(0, wash(C.card, .22));
    ray.addColorStop(1, wash(C.card, 0));
    c.fillStyle = ray;
    c.fill(new Path2D(`M0 0L${end} ${w}V${-w}Z`));
  }
  c.restore();
  // Pale ranges run back into the light, each one half lost in the next bank of cloud.
  const sand = mix(C.proton, snow, .35);
  crag(c, wash(C.machine, .48), 73,372, 325,216, 503,273, 581,205, 606,229, 617,223,
    647,249, 675,235, 721,266, 752,246, 803,272, 814,482, 267,450);
  bank(c, 655, 261, 214, 22, snow, .31);
  crag(c, mix(slate, sand, .38), 14,343, 245,232, 473,296, 558,259, 609,295, 666,266, 699,245, 818,376, 800,555, 10,568);
  crag(c, wash(sand, .48), 699,248, 738,302, 715,288, 697,269, 679,275);
  bank(c, 614, 314, 244, 29, snow, .27);
  crag(c, mix(slate, C.machine, .44), -12,276, 180,263, 317,274, 378,304, 495,253,
    528,268, 589,308, 611,318, 677,381, 759,381, 775,554, -15,562);
  bank(c, 456, 369, 356, 57, C.water, .26);
  crag(c, blue, -10,400, 175,415, 289,360, 427,387, 485,360, 526,387, 575,392, 664,331,
    708,284, 848,343, 850,556, -11,566);
  bank(c, 508, 420, 202, 29, C.water, .18);
  crag(c, mix(blue, night, .44), -21,470, 192,405, 355,442, 473,474, 549,505,
    755,394, 733,547, -20,563);
  // A shaft of light reaches into the gap, silhouetting both cliff faces.
  const abyss = c.createRadialGradient(477, 366, 18, 500, 398, 245);
  abyss.addColorStop(0, wash(mix(C.water, slate, .33), .7));
  abyss.addColorStop(.49, wash(slate, .58));
  abyss.addColorStop(1, wash(slate, 0));
  c.fillStyle = abyss;
  c.fillRect(0, 0, W, H);
  bank(c, 534, 480, 233, 40, C.water, .18);
  shadow(c, 70, 388, .75);
}

// Long wet strokes in the wind, with ragged tufts of cloud above them.
function bank(c: Pen, x: number, y: number, rx: number, ry: number, ink: string, strength: number) {
  const rand = brushRandom(x * 13 + y);
  c.save();
  c.translate(x, y);
  c.rotate(-.14 + .27 * rand());
  for (let i = 0; i < 48; i++) {
    const u = (rand() - .5) * 1.95, wide = rand() ** 3, thick = (1 - Math.abs(u)) ** .5;
    bloom(c, rx * u, -ry * rand() ** 2 * thick, rx * (.07 + .5 * wide), ry * (.12 + .49 * rand()) * thick, ink, strength * .255, x + i);
  }
  c.restore();
}

// Watercolour edges broken up by rock, from the spurs down to chips in the granite.
function crag(c: Pen, ink: string, ...points: number[]) {
  const rand = brushRandom(1 + Math.abs(points[0] + 568 * points[1])), path = new Path2D();
  function edge(x: number, y: number, u: number, v: number) {
    const length = Math.hypot(u - x, v - y);
    if (length < 2) return path.lineTo(u, v);
    const chip = Math.min(6, length * .18);
    const a = (x + u) / 2 + chip * (rand() - .5);
    const b = (y + v) / 2 + chip * (rand() - .5);
    edge(x, y, a, b);
    edge(a, b, u, v);
  }
  path.moveTo(points[0], points[1]);
  for (let i = 0; i < points.length; i += 2) {
    const j = (i + 2) % points.length;
    edge(points[i], points[i + 1], points[j], points[j + 1]);
  }
  path.closePath();
  fill(c, path, ink);
  return path;
}

// Short clusters of parallel cuts along the bedding, with flecks of sun between them.
function strata(c: Pen, x: number, y: number, w: number, h: number, slope: number, light: string) {
  const rng = brushRandom(x * 11 + y);
  for (let i = 0; i < 165; i++) {
    const a = x + rng() * w, b = y + rng() * h;
    const k = slope + .55 * (rng() - .5), len = 3 + 36 * rng() ** 2, dx = len * k;
    const ink = i % 4 ? black : light;
    for (let j = 0; j < 4; j++) {
      const u = a + j * 2.7, v = b + 8 * rng(), f = .5 + rng();
      line(c, `M${u} ${v}l${dx * .33} ${len * .4}l${dx * f} ${len * f}`, wash(ink, .04 + rng() * .19), .45 + 1.8 * rng() ** 3);
    }
  }
}

function summit(c: Pen) {
  const amber = mix(C.proton, sun, .42), dusk = mix(slate, C.selfish, .2);
  c.save();
  const peak = crag(c, blue, 589,560, 650,451, 663,416, 714,343, 725,303, 707,272, 695,233, 669,214,
    717,199, 786,182, 844,178, 878,196, 927,236, 948,281, 981,302, 981,555);
  c.clip(peak);
  bloom(c, 870, 238, 140, 143, slate, .53, 4);
  // Broad bands of shadow running down the side facing away from the light.
  crag(c, dusk, 821,135, 980,219, 941,270, 876,219, 875,246, 859,227, 884,312, 828,199);
  crag(c, mix(snow, C.machine, .41), 840,139, 927,195, 976,290, 938,264, 916,231, 884,206, 905,238, 865,199, 866,211);
  crag(c, blue, 885,230, 912,251, 910,258, 964,296, 967,335, 932,293);
  crag(c, night, 823,256, 845,283, 875,320, 850,295, 859,313, 899,361, 853,324, 890,426, 767,521, 824,355, 820,374);
  crag(c, wash(C.machine, .8), 906,286, 958,355, 906,307, 930,352, 885,301, 874,268);
  crag(c, wash(black, .41), 886,316, 980,393, 951,400, 906,363, 984,506, 879,373);
  crag(c, slate, 813,247, 774,371, 793,321, 764,461, 804,399, 810,315);
  crag(c, blue, 766,391, 696,466, 645,537, 759,465, 817,430, 762,431);
  strata(c, 780, 160, 199, 238, .48, snow);

  // The snow cornice catches the last orange light. Below, a few narrow gullies still glow.
  crag(c, amber, 834,135, 853,232, 830,210, 839,245, 823,229, 800,307, 785,312, 783,337,
    766,366, 778,304, 730,376, 753,319, 698,398, 720,385, 648,461, 662,294);
  crag(c, sun, 828,158, 795,241, 779,251, 770,280, 738,306, 683,399, 678,300);
  crag(c, snow, 837,144, 847,193, 832,181, 832,200, 811,217, 803,246, 802,215,
    772,252, 737,314, 744,243, 784,162);
  crag(c, C.paper, 849,138, 875,194, 841,166, 825,164, 812,187, 765,225, 798,143);
  crag(c, snow, 793,255, 745,323, 768,275, 763,276);
  crag(c, dusk, 827,212, 811,290, 763,351, 796,296);
  crag(c, blue, 779,251, 762,288, 727,342, 739,315);
  crag(c, amber, 769,345, 736,430, 685,473, 707,434);
  strata(c, 664, 176, 169, 264, -.55, C.paper);
  crag(c, snow, 679,225, 706,205, 759,211, 817,182, 850,184, 860,135, 645,139);
  bloom(c, 779, 199, 129, 24, rust, .56, 19);
  bloom(c, 766, 198, 108, 20, night, .77, 6);
  const g = c.createLinearGradient(0, 221, 0, 516);
  g.addColorStop(0, wash(night, 0));
  g.addColorStop(.54, wash(blue, .53));
  g.addColorStop(1, night);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  grain(c, peak, .23);
  c.restore();
}

function ledge(c: Pen) {
  c.save();
  const shape = crag(c, black, -12,562, 108,536, 152,510, 179,474, 214,468, 252,435, 282,427, 299,411,
    346,383, 406,370, 421,363, 458,360, 482,366, 504,375, 488,393, 476,414, 466,452, 471,480, 498,553, -10,568);
  c.clip(shape);
  bloom(c, 317, 436, 229, 51, slate, .26, 40);
  crag(c, blue, 38,489, 150,458, 253,422, 383,356, 312,431, 281,441, 239,489, 253,464, 145,510, 162,496);
  crag(c, blue, 318,391, 442,351, 370,432, 333,449, 259,514, 332,422, 333,409, 290,437);
  crag(c, wash(slate, .63), 431,363, 489,385, 440,411, 447,398, 379,430);
  crag(c, C.machine, 490,372, 465,414, 487,399, 453,450, 447,423, 413,460, 435,416, 400,423);
  crag(c, night, 375,428, 425,419, 372,511, 393,460, 301,532);
  crag(c, blue, 492,417, 455,497, 485,467, 504,536);
  crag(c, mix(C.proton, C.machine, .54), 94,455, 387,359, 422,372, 372,392, 354,389, 318,409, 246,432, 198,466, 213,446, 153,481, 70,495);
  crag(c, mix(C.proton, sun, .52), 298,380, 489,352, 534,387, 486,391, 463,423, 474,389, 449,396, 432,388, 351,406, 384,388, 314,403);
  crag(c, snow, 309,385, 405,349, 492,352, 527,378, 504,382, 454,374, 426,378, 400,376, 312,400);
  strata(c, 13, 371, 500, 145, -.83, sun);
  const random = brushRandom(461);
  for (let i = 0; i < 385; i++) {
    const x = random() * 505, y = 366 + .34 * Math.max(0, 415 - x) + random() ** 2 * 25;
    const ink = i % 3 ? black : snow;
    line(c, `M${x} ${y}l${2 + 6 * random()} ${-3 * random()}`, wash(ink, .08 + random() * .45), .45 + 1.6 * random());
  }
  grain(c, shape, .24);
  c.restore();

  // Loose shale gives way under the next foot.
  for (const [x, y, scale] of [[510, 394, .47], [500, 403, .22], [528, 418, 1], [512, 432, .27], [540, 456, .42], [564, 496, .51]]) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate((random() - .5) * 1.8);
    const left = -6 - random() * 9;
    const chip = crag(c, black, left,-4, -2,-10, 5,-7, 10,-8, 9,1, 12,4, 1,12, left + 3,6);
    c.clip(chip);
    crag(c, C.machine, left,-7, 13,-9, 6,1, -5,5, -3,-1, left,3);
    crag(c, sun, left,-10, 11,-11, 6,-5, -3,-5, left,-2);
    grain(c, chip, .62);
    c.restore();
  }
}

// The iris from the first shot, foreshortened as the eye looks across the gap.
function eye(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  const sphere = new Path2D();
  sphere.arc(0, 0, 100, 0, 7);
  line(c, sphere, black, 3);
  c.clip(sphere);
  const white = c.createRadialGradient(64, -38, 5, 24, -16, 129);
  white.addColorStop(0, C.card);
  white.addColorStop(.45, C.paper);
  white.addColorStop(.72, mix(C.water, slate, .39));
  white.addColorStop(.9, mix(C.machine, blue, .7));
  white.addColorStop(1, mix(C.machine, C.water, .52));
  c.fillStyle = white;
  c.fill(sphere);
  bloom(c, -48, 52, 60, 45, C.selfish, .14, 13);
  bloom(c, 35, -67, 77, 34, sun, .24, 6);
  bloom(c, -57, -8, 50, 80, C.paper, .16, 8);
  veins(c, r);
  fill(c, "M-38-95C37-109 82-42 101-4L108-100Z", wash(snow, .7));
  line(c, "M-44-90A100 100 0 0 1 96 28", snow, 7);
  grain(c, sphere, .15);
  c.rotate(-.36);
  c.translate(51, 0);
  c.scale(45 / IRIS, 64 / IRIS);
  iris(c, 221);
  c.globalCompositeOperation = "color";
  dot(c, 0, 0, IRIS, wash(C.reporterA, .32));
  c.globalCompositeOperation = "source-over";
  // Reflection of the sky and a little edge of mountain in the cornea.
  const light = c.createLinearGradient(14, -365, 0, -32);
  light.addColorStop(0, wash(snow, .57));
  light.addColorStop(1, wash(C.water, .03));
  c.fillStyle = light;
  c.fill(new Path2D("M-325-145C-194-447 248-468 345-120L307-104 274-117 187-78 141-107 116-93 65-153 24-113 2-119 -56-71 -81-84 -104-71 -136-102 -172-75 -242-78Z"));
  line(c, "M-358 77Q-301 311-87 354", wash(C.water, .3), 14);
  dot(c, 135, -133, 64, C.card);
  dot(c, 235, -62, 17, snow);
  c.restore();
}

function veins(c: Pen, seed: number) {
  const rand = brushRandom(365 + seed);
  function branch(x: number, y: number, a: number, width: number, count: number) {
    for (let i = 0; i < count; i++) {
      const bend = a * .78 + (rand() - .5) * 1.2, len = 3 + rand() * 6;
      const u = x + len * Math.cos(bend), v = y + len * Math.sin(bend);
      const capillary = new Path2D();
      capillary.moveTo(x, y);
      capillary.quadraticCurveTo(x + len * .44 * Math.cos(a), y + len * .44 * Math.sin(a), u, v);
      line(c, capillary, wash(C.selfish, .36), width * (1 - i / count));
      if (i === 3 && width > 1) branch(x, y, a + .95, width * .52, 5);
      x = u; y = v; a = bend;
    }
  }
  for (let i = 0; i < 24; i++) {
    c.save();
    c.rotate((rand() - .46) * 2.8);
    branch(-100, 0, rand() - .5, .69 + rand() * .88, 5 + Math.round(8 * rand()));
    c.restore();
  }
}

// Both feet are planted, but the rock runs out under the front toes.
function foot(c: Pen, x: number, y: number, front: boolean) {
  c.save();
  c.translate(x, y);
  if (!front) c.rotate(-.1);
  bloom(c, 5, -1, 38, 5, black, .78, 5);
  const skin = mix(C.proton, C.paper, .54), sole = mix(C.selfish, C.ink, .32);
  const shape = new Path2D("M3-98C-13-57-9-39-17-25C-24-15-24-1-14 1Q-9 3 3-1Q14-4 28 1Q40 5 47-4L42-13Q15-22 14-36Q13-56 24-98Z");
  line(c, shape, black, 3.8);
  fill(c, shape, skin);
  c.save();
  c.clip(shape);
  const shade = c.createLinearGradient(-10, -55, 9, -10);
  shade.addColorStop(0, black);
  shade.addColorStop(.67, wash(sole, .6));
  shade.addColorStop(1, wash(sole, 0));
  c.fillStyle = shade;
  c.fill(shape);
  bloom(c, -12, -27, 12, 40, sole, .43, 26);
  bloom(c, 12, -1, 48, 9, rust, .48, 4);
  line(c, "M10-40Q11-19 42-12", snow, 4);
  line(c, "M-10-24Q-8-13-1-20M10-23L18-28M13-22L21-25", wash(sole, .54), 1.1);
  grain(c, shape, .29);
  c.restore();
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(40 - 2.6 * i, -11 + 2.25 * i);
    c.scale((front ? 1 : .9) - .09 * i, 1 - .076 * i);
    if (front) c.rotate(.68);
    const toe = new Path2D("M1-3Q5-5 10-3C18-3 22 4 17 8Q14 12 6 8L-2 6");
    line(c, toe, black, 2.6);
    fill(c, toe, mix(skin, rust, .075 * i));
    fill(c, "M10-2Q17-2 17 3L11 4Z", wash(snow, .86));
    line(c, "M4-1Q6 0 5 3M0 6Q12 10 16 7", wash(sole, .71), 1.4);
    c.restore();
  }
  c.restore();
}

function octopus(c: Pen) {
  const animal = plate(412, 317, c => {
    c.translate(196, 118);
    c.scale(.49, .49);
    const [x, y] = OCTOPUS_EYE;
    c.translate(-x, -y);
    drawOctopus(c, 12, 0, .42);
    // Keep the film's suckers and skin stipple in the backlight.
    c.translate(x, y);
    c.globalCompositeOperation = "source-atop";
    const shade = c.createRadialGradient(8, 131, 10, 8, 131, 138);
    shade.addColorStop(0, wash(black, .61));
    shade.addColorStop(1, wash(rust, 0));
    c.fillStyle = shade;
    c.fillRect(-150, -10, 300, 288);
    bloom(c, 177, -33, 121, 73, rust, .41, 2);
    bloom(c, 71, -143, 66, 76, snow, .44, 3);
    line(c, "M-13-90Q29-217 171-200M-102-31Q-120-8-121 11", wash(snow, .65), 9);
    c.globalCompositeOperation = "source-over";

    // Folds of skin turn the near eye towards the other hill.
    const lid = new Path2D("M-93 8C-94-77-21-94 45-70C109-47 93 65 33 72C-36 88-97 57-93 8Z");
    fill(c, lid, rust);
    c.save();
    c.clip(lid);
    bloom(c, 2, 51, 108, 49, black, .62, 37);
    bloom(c, -54, -62, 79, 32, snow, .57, 81);
    grain(c, lid, 1);
    c.restore();
    line(c, lid, mix(rust, black, .61), 4);
    line(c, "M-88 39Q-34 107 42 78M-65 75Q-37 96-12 95M9-82Q60-88 88-45M28-91Q73-91 98-38", wash(black, .61), 2.6);
    line(c, "M-82-38Q-48-89 21-72M-75-55Q-64-67-45-74", wash(snow, .78), 4);
    c.translate(-9, 6);
    c.scale(.183, .148);
    iris(c, 15);
    c.globalCompositeOperation = "color";
    dot(c, 0, 0, IRIS, sun);
    c.globalCompositeOperation = "source-over";
    fill(c, "M-380-61Q-63-28 223-67Q276 28 226 126Q-14 158-344 114Q-383 62-380-61Z", black);
    dot(c, -191, -107, 45, C.card);
    dot(c, -117, -96, 14, snow);
  });
  c.save();
  c.filter = "saturate(1.55) contrast(1.12)";
  c.drawImage(animal, 571, 0, 412, 317);
  c.restore();
}
