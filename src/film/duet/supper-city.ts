// One skyline in three views. The old aerial stands on the nearest dome,
// just outside the sightline in the opening view.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import { C, cached, faded, ground, mix, say, wash } from "../kit";
import { antenna } from "./late-sky";
import { blossom, dad, xiaoman } from "./supper-family";

const { sin, PI } = Math;
const amber = mix(C.energy, C.proton, .38), apricot = mix(amber, C.paper, .57);
const light = mix(C.energy, C.paper, .79), brass = mix(amber, C.ink, .48);
const wood = mix(C.ink, C.selfish, .31), sky = mix(C.reporterA, C.membrane, .55);
const indigo = mix(C.membrane, C.ink, .67), slate = mix(indigo, C.machine, .49);
const blue = mix(C.membrane, C.ink, .32), teal = mix(C.ok, C.membrane, .5);
const gold = mix(C.energy, C.proton, .15), sienna = mix(C.selfish, C.proton, .7);
const page = new Path2D("M0 0H960V540H0Z");

function panorama(c: Pen, dark: boolean) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const rng = brushRandom(772435);
  bloom(c, 616, 73, 552, 197, C.membrane, .44, 116);
  bloom(c, 340, 260, 745, 190, dark ? sky : C.machine, .51, 38);
  bloom(c, 383, 347, 618, 123, dark ? sky : apricot, .75, 13);
  bloom(c, 605, 303, 345, 94, dark ? C.reporterA : apricot, .47, 37);
  for (let j = 0; j < 34; j++) {
    const x = 955 * rng();
    bloom(c, x, 195 + rng() * 123 - x * .05, 46 + 127 * rng(), 1.4 + 11 * rng(), j % 4 ? light : sky, dark ? .065 : .105, j + 21);
  }
  for (let j = 0; j < 615; j++) {
    const x = rng() * 960, y = rng() * 255;
    dot(c, x, y, .27 + 1.1 * rng() ** 6, wash(light, .15 + .63 * rng()));
  }

  // Ranks of rounded, inhabited terraces, separated by bands of haze.
  for (let j = 0; j < 3; j++) {
    let x = -16;
    while (x < 985) {
      const w = (11 + rng() * 29) * (1 + j * .54), k = Math.min(1, Math.abs(x - 543) / 332);
      const h = 260 + j * 55 + rng() * 55 - rng() ** 3 * (30 + 173 * k);
      const wall = mix(slate, indigo, rng());
      const tower = new Path2D(`M${x} 550L${x + w * .11} ${h + w}q0 ${-w} ${w * .39} ${-w}t${w * .39} ${w}L${x + w} 550Z`);
      fill(c, tower, mix(wall, dark ? sky : light, (.41 - j * .15) * (.57 + .4 * rng())));
      c.save();
      c.clip(tower);
      fill(c, `M${x + w * .57} ${h}q${-w * .26} 62 ${-w * .19} 293h-72V${h}Z`, wash(indigo, .43));
      for (let i = 0; i < 28; i++) {
        const y = h + (6 + j * 2) * i;
        if (rng() < .36 || y > 488) continue;
        const d = `M${x} ${y}q${w / 2} ${w * .25} ${w} 0`;
        line(c, d, wash(C.ink, .61), j + 1.8);
        c.setLineDash([1 + rng() * 7, 2 + rng() * 6]);
        line(c, d, wash(i % 4 ? light : C.reporterA, .3 + .69 * rng()), j * .51 + 1.4);
        c.setLineDash([]);
      }
      c.restore();
      if (w > 35 && rng() > .36) {
        fill(c, oval(x + .5 * w, h + .61 * w, w * .56, w * .1), indigo);
        line(c, oval(x + .5 * w, h + .56 * w, w * .56, w * .1), apricot, 1.2);
      }
      x += w * .83;
    }
    if (j !== 2) bloom(c, 422, 309 + 47 * j, 590, 37, dark ? sky : apricot, .32, 55 + j);
  }
  const viaduct = "M-20 272Q251 467 575 386T1010 331";
  line(c, viaduct, indigo, 12);
  line(c, viaduct, mix(sky, light, .55), 2);
  c.setLineDash([2, 8]);
  line(c, "M-20 277Q251 472 575 391T1010 336", light, 1.6);
  c.setLineDash([]);
  grain(c, page, .17);
}

function roof(c: Pen) {
  const dome = new Path2D("M-2 530Q338 412 419 376C465 326 485 313 539 313Q599 312 648 384L978 479V556H-2Z");
  fill(c, dome, slate);
  c.save();
  c.clip(dome);
  bloom(c, 453, 370, 168, 135, C.reporterA, .25, 71);
  bloom(c, 181, 504, 315, 128, C.ink, .67, 23);
  fill(c, "M564 311Q487 349 496 400L1020 526L833 579H-8V340Z", wash(C.ink, .53));
  for (let i = 0; i < 19; i++) {
    const x = 526 + (i - 9) * 35;
    line(c, `M538 306Q${x} 360 ${x + (x - 538) * .38} 519`, wash(C.ink, .54), 1.5);
  }
  line(c, "M394 368Q520 399 681 369M-3 526Q424 394 466 365M650 387L967 493", indigo, 12);
  line(c, "M389 362Q520 393 681 363M656 383L968 477", apricot, 2);
  fill(c, "M-20 433Q380 504 997 401V570H-20Z", indigo);
  line(c, "M-20 433Q380 504 997 401", wash(sky, .61), 4);
  grain(c, dome, .21);
  c.restore();
  line(c, dome, C.ink, 2.5);
  c.save();
  c.clip(new Path2D("M289 4H926V333Q528 364 289 320Z"));
  // Centre the feed on the distant star in the photograph.
  c.translate(576, 200); c.rotate(Math.atan2(817 - 576, 200 - 82) - 1.09); c.scale(.8, .8);
  c.drawImage(antenna(), -322, -282, 540, 540);
  c.restore();
}

export function city(c: Pen, t: number, night: boolean, aerial: boolean) {
  c.drawImage(cached(night ? "midnight" : "evening", () => plate(960, 540, q => panorama(q, night))), 0, 0, 960, 540);
  for (let i = 0; i < 17; i++) dot(c, 40 + i * 54, 50 + (i * 563) % 151, 1 + .48 * sin(t * 1.37 + i), wash(light, .74));
  for (let j = 0; j < 5; j++) {
    const along = (t * .04 + j * .4) % 2, u = along % 1, v = 1 - u;
    const x = along < 1 ? -20 * v * v + 502 * u * v + 575 * u * u : 575 * v * v + 1798 * u * v + 1010 * u * u;
    const y = along < 1 ? 272 * v * v + 934 * u * v + 386 * u * u : 386 * v * v + 610 * u * v + 331 * u * u;
    dot(c, x, y - 6, 3.8, apricot);
    dot(c, x - 9, y - 7, 2.4, light);
  }
  if (aerial) c.drawImage(cached("roof", () => plate(960, 540, roof)), 0, 0, 960, 540);
}

function interior(c: Pen, night: boolean) {
  c.drawImage(ground(night ? "night" : "earth"), 0, 0, 960, 540);
  bloom(c, 441, 56, 427, 169, night ? C.machine : amber, .44, 9);
  bloom(c, 22, 426, 313, 374, night ? C.membrane : wood, .69, 10);
  bloom(c, 882, 247, 113, 267, night ? C.ink : amber, .36, 17);
  for (let i = 0; i < 36; i++) {
    const y = i * 16;
    line(c, `M-80 ${y - 71}Q468 ${y + 51} 1062 ${y - 71}`, wash(C.ink, .14), .84);
  }
  for (const [d, w] of [[29, 3], [16, 15], [7, 2], [2, 8]]) {
    line(c, oval(476, 209, 390 + d, 182 + d), w > 5 ? wood : brass, w);
    line(c, oval(476, 207, 390 + d, 182 + d), night ? brass : light, 1.7);
  }
  grain(c, page, .27);
}

function windowView(c: Pen, t: number, night: boolean, aerial: boolean) {
  c.drawImage(cached(night ? "walls" : "room", () => plate(960, 540, q => interior(q, night))), 0, 0, 960, 540);
  c.save();
  c.clip(oval(476, 209, 391, 183));
  c.translate(80, 3);
  c.scale(.83, .76);
  city(c, t, night, aerial);
  c.restore();
}

function bowl(c: Pen, x: number, y: number, r: number, rice: boolean) {
  c.save();
  c.translate(x, y);
  c.scale(r / 64, r / 64);
  fill(c, oval(0, 39, 55, 9), wash(wood, .22));
  const clay = new Path2D("M-64 0Q-40 39 -23 37V43Q0 48 23 43V37Q46 37 64 0Z");
  fill(c, clay, C.paper);
  c.save();
  c.clip(clay);
  bloom(c, -34, 18, 62, 43, C.membrane, .51, 23);
  line(c, "M-58 8Q-6 25 58 8M-37 30Q-15 41 39 30M-34 37Q2 45 31 37", blue, 3);
  for (let j = -4; j <= 4; j++) fill(c, oval(j * 9, 26 - j * j * .44, 2, 5, .5), blue);
  c.restore();
  line(c, clay, blue, 1.4);
  fill(c, oval(0, 0, 64, 11), rice ? C.water : apricot);
  line(c, oval(0, 0, 64, 11), blue, 2);
  const rng = brushRandom(4);
  for (let i = 0; i < (rice ? 95 : 25); i++) {
    const u = 2 * rng() - 1, y = (rng() - .8) * (1 - u * u);
    if (rice) fill(c, oval(u * 47, y * 26, 4, 2.3, i), i % 6 ? C.paper : C.dead);
    else fill(c, oval(u * 51, y * 10, 3, 1.5, i), i % 3 ? teal : sienna);
  }
  if (!rice) {
    for (const [u, v] of [[-36, 0], [10, 2], [28, -4]]) {
      fill(c, oval(u, v, 7, 3.8, -.11), light);
      line(c, oval(u, v, 7, 3.8, -.11), brass, .55);
      for (let j = 0; j < 6; j++) {
        const a = PI * j / 3;
        fill(c, oval(u + 4 * Math.cos(a), v + 2.1 * sin(a), 1.2, .62), brass);
      }
    }
    fill(c, "M-16 0Q-28 -3 -28 -12Q-17 -15 -16 0Q-13 -15 1 -9Q-2 -1 -16 0Z", C.ok);
    line(c, "M-24 -10L-10 5M-14 -3L-3 -8", wash(light, .75), .8);
  }
  c.restore();
}

// Pictured in the empty space in the middle of the paper as she taps.
export function choicePicture(c: Pen, i: number) {
  const tile = cached("choice-" + i, () => plate(142, 122, q => {
    if (i === 0) {
      fill(q, "M27 55L72 17L114 54V101H27Z", apricot);
      fill(q, "M27 55L72 17L114 54V70L72 36L27 74Z", wash(wood, .23));
      fill(q, "M49 101V82Q49 68 60 68T71 82V101Z", blue);
      fill(q, "M83 64H102V81H83Z", light);
      line(q, "M27 52V101H114V52M82 64H103V82H82ZM93 65V82M83 73H102", wood, 2);
      line(q, "M12 64L71 15L130 63", sienna, 11);
      line(q, "M16 104H128", brass, 3);
    } else if (i === 1) {
      for (const side of [-1, 1]) {
        q.save(); q.translate(71 + side * 34, 7);
        const frame = "M-27 99V2H27V99Z";
        fill(q, frame, side < 0 ? indigo : wood); line(q, frame, brass, 3.4);
        fill(q, "M-23 6H22V96H-23Z", light);
        fill(q, "M-21 96V58Q-19 42 0 42Q19 42 21 58V96Z", side < 0 ? teal : sienna);
        dot(q, 0, 28, 13, wood);
        dot(q, 0, 32, 10, apricot);
        line(q, "M-30 99H30", brass, 5);
        q.restore();
      }
    } else {
      dot(q, 78, 32, 17, gold);
      for (let j = 0; j < 10; j++) {
        q.save();
        q.translate(78, 32);
        q.rotate(j * PI / 5);
        line(q, "M23 0H30", amber, 3);
        q.restore();
      }
      fill(q, oval(38, 73, 21, 10, .25), mix(C.paper, sky, .19));
      line(q, oval(38, 73, 21, 10, .25), blue, 2);
      fill(q, "M49 85V69Q96 63 124 77V85Z", teal);
      line(q, "M14 55V104M126 71V104M16 87H125", blue, 7);
    }
  }));
  c.drawImage(tile, 480 - 74 + 152 * (i - 1), 179, 148, 127);
}

export function aerialSketch(c: Pen) {
  c.save();
  c.translate(480, 252);
  c.scale(.49, .49);
  c.drawImage(antenna(), -270, -273, 540, 540);
  c.restore();
}

function supper(c: Pen) {
  const table = new Path2D("M-110 558C-57 330 949 302 1060 530V566H-110Z");
  fill(c, table, apricot);
  c.save();
  c.clip(table);
  bloom(c, 435, 414, 233, 189, light, .92, 73);
  bloom(c, 952, 410, 162, 231, wood, .57, 57);
  for (let i = 0; i < 37; i++) line(c, `M-4 ${436 + i * 7}Q214 ${406 + i * 7} 1064 ${379 + i * 7}`, wash(wood, .12), 1);
  grain(c, table, .33);
  c.restore();
  line(c, table, wood, 2);
  line(c, "M608 475L887 436M613 484L889 446M401 540L554 504M406 546L556 512", wood, 4);
  bowl(c, 759, 405, 61, true);
  bowl(c, 424, 465, 75, true);
  bowl(c, 548, 401, 100, false);
  // The warm paper lamp hangs close to us, beyond the window frame.
  c.save();
  c.translate(-18, -4);
  c.scale(.86, .81);
  line(c, "M98 0V61", wood, 5);
  const shade = oval(98, 72, 71, 53);
  fill(c, shade, apricot);
  c.save(); c.clip(shade);
  bloom(c, 104, 75, 48, 51, C.paper, .87, 267);
  for (let i = 0; i < 12; i++) line(c, `M16 ${i * 9 + 10}q82 16 164 0`, wash(brass, .47), 1.2);
  c.restore();
  line(c, shade, brass, 1.6);
  line(c, "M79 20H117M81 124H115", wood, 8);
  line(c, "M98 128V164", sienna, 2);
  dot(c, 98, 157, 6, sienna);
  c.restore();
}

export function dinner(c: Pen, t: number, aerial: boolean, nod: number, lift: number) {
  windowView(c, t, false, aerial);
  dad(c, nod + .19 * sin(t * 1.7));
  c.drawImage(cached("supper", () => plate(960, 540, supper)), 0, 0, 960, 540);
  xiaoman(c, lift + .031 * sin(t * 1.9));
  for (let i = 0; i < 3; i++) {
    const u = (t * .29 + i / 3) % 1, dx = 13 * sin(t + i);
    line(c, `M${516 + 23 * i} ${395 - 84 * u}q${-dx} -18 0 -31t0 -21`, wash(light, sin(PI * u) * .61), 3.3);
  }
}

function bed(c: Pen) {
  fill(c, "M509 414Q735 355 982 382V572H491Z", wood);
  line(c, "M550 412Q735 358 982 386", brass, 6);
  const pillow = new Path2D("M-20 224Q11 190 51 204Q113 194 304 245C354 252 363 234 369 270Q348 298 395 405Q425 470 385 506L-3 497Z");
  fill(c, pillow, mix(C.water, C.machine, .31));
  c.save(); c.clip(pillow);
  bloom(c, 123, 293, 166, 110, sky, .36, 56);
  bloom(c, 184, 397, 198, 53, indigo, .51, 62);
  line(c, "M16 219Q68 205 346 269Q332 310 371 407", C.water, 2.5);
  fill(c, "M363 261L307 313Q333 276 263 272Q332 282 363 261M371 368L247 349Q310 348 343 318Z", wash(indigo, .33));
  grain(c, pillow, .38);
  c.restore();
  line(c, pillow, indigo, 2);
  // Hair and cheek lie on the pillow, behind the turned edge of the quilt.
  const hair = new Path2D("M20 397Q54 289 124 267C173 206 255 191 320 246Q361 301 314 398L152 459Z");
  fill(c, hair, indigo);
  c.save(); c.clip(hair);
  bloom(c, 158, 240, 95, 54, slate, .82, 74);
  for (let i = 0; i < 18; i++) line(c, `M${247 + i * 5} 231Q${92 + i * 6} 268 ${48 + i * 7} 411`, wash(light, .18), 1.4);
  grain(c, hair, .53); c.restore();
  const cheek = new Path2D("M181 345Q206 320 229 284Q243 261 298 249Q313 251 314 278Q316 290 335 302Q341 311 325 313Q334 323 329 327Q336 333 328 339Q326 361 295 361L307 380H224Z");
  fill(c, cheek, mix(apricot, sienna, .24)); line(c, cheek, wood, 2.3);
  c.save(); c.clip(cheek);
  bloom(c, 247, 353, 53, 44, wood, .43, 46);
  bloom(c, 282, 318, 27, 22, sienna, .37, 61);
  grain(c, cheek, .37); c.restore();
  line(c, "M271 295Q285 305 301 291M280 298L275 303M287 300L284 306M292 298L293 303M270 280Q283 269 296 278", indigo, 2.8);
  line(c, "M310 328Q319 325 329 327", sienna, 3);
  line(c, "M171 363Q226 289 250 254M185 361Q231 290 284 254", slate, 3);
  blossom(c, 159, 290, 19);
  // Quilt, turned over at the top.
  const quilt = new Path2D("M-5 404Q34 407 112 388T291 353Q325 330 367 353C548 323 473 402 715 453Q806 487 834 566H-5Z");
  fill(c, quilt, teal);
  c.save(); c.clip(quilt);
  bloom(c, 254, 479, 432, 143, indigo, .85, 74);
  bloom(c, 652, 414, 202, 123, gold, .48, 89);
  for (let i = 0; i < 12; i++) {
    const x = i * 74;
    line(c, `M${x} 316q-132 126 61 276M${x} 362q13 163 -218 208`, wash(C.paper, .29), 1.3);
  }
  fill(c, "M35 393L351 340C296 378 307 423 211 447Q149 451 92 497L-42 506Z", mix(C.reporterA, C.machine, .73));
  line(c, "M-30 502Q83 498 124 465C202 416 219 478 308 374M174 426Q299 404 339 317", wash(light, .63), 2.8);
  fill(c, "M-8 488Q229 390 271 389L200 419L251 417Q55 454 -8 528M343 423Q382 447 571 487L526 517Q460 478 343 423", wash(C.ink, .37));
  grain(c, quilt, .44);
  c.restore();
  line(c, quilt, indigo, 2);
  line(c, "M390 350Q462 337 502 367T721 454", wash(apricot, .73), 3);

}

function lamp(c: Pen) {
  bloom(c, 828, 400, 144, 52, amber, .34, 56);
  fill(c, oval(829, 376, 60, 12), brass);
  fill(c, "M816 290L807 374Q822 381 852 374L841 290Z", amber);
  const shade = new Path2D("M779 203Q812 186 876 202L913 313Q827 335 739 311Z");
  fill(c, shade, apricot);
  c.save(); c.clip(shade);
  bloom(c, 837, 301, 75, 108, light, .91, 24);
  for (let i = 0; i < 22; i++) line(c, `M${780 + i * 4.7} 196L${737 + i * 8.6} 326`, wash(brass, .23), 1.2);
  grain(c, shade, .28);
  c.restore();
  line(c, shade, brass, 2.7);
  fill(c, oval(826, 311, 84, 9), light);
}

function clock(c: Pen, x: number, y: number, dream: boolean) {
  const dial = new Path2D();
  const w = dream ? 166 : 133, h = dream ? 84 : 62;
  dial.roundRect(x - w / 2, y - h / 2, w, h, 14);
  fill(c, dial, C.ink);
  line(c, dial, dream ? apricot : slate, 2.4);
  say(c, dream ? "3:00" : "1:20", x, y + 2, {
    size: dream ? 52 : 37, weight: 670, color: dream ? light : C.water, halo: false,
  });
}

export function bedroom(c: Pen, t: number, time: number) {
  windowView(c, t, true, true);
  c.drawImage(cached("bed", () => plate(960, 540, bed)), 0, 0, 960, 540);
  // The bedside clock stays in the dark. The possible hour of the
  // reply floats well above the table and fades with the imagined lamp.
  clock(c, 811, 414, false);
  faded(c, time, () => {
    c.drawImage(cached("dream", () => plate(960, 540, q => {
      for (let i = 0; i < 6; i++) bloom(q, 734, 189, 221, 148, light, .38, i + 8);
      q.save(); q.translate(-10, -115); lamp(q); q.restore();
      for (const [x, y, r] of [[370, 248, 8], [410, 222, 14], [464, 204, 23], [525, 185, 34]]) {
        dot(q, x, y, r, wash(light, .56));
      }
    })), 0, 0, 960, 540);
    clock(c, 628, 222, true);
  });
}
