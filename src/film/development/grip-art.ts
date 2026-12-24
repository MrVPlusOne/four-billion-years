// Animal studies from CC0 photographs. Coordinates follow the photographs,
// including where the foreleg bends and where the squid's arms overlap.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, mix, wash } from "../kit";

const rust = mix(C.selfish, C.energy, .22), umber = mix(rust, C.ink, .65);
const amber = mix(C.proton, C.energy, .47), pale = mix(C.paper, C.energy, .16);
const sea = mix(C.reporterA, C.membrane, .34), deep = mix(sea, C.ink, .68);

function pool(c: Pen, d: string, base: string, edge: string, paint: () => void, w = 1.7) {
  const shape = new Path2D(d);
  fill(c, shape, base);
  c.save();
  c.clip(shape);
  paint();
  grain(c, shape, .52);
  c.restore();
  line(c, shape, edge, w);
}

// Mus musculus, Dave Boyle, https://www.inaturalist.org/photos/221438373
export function mouse(c: Pen, x: number, y: number, w: number) {
  c.save();
  c.translate(x, y);
  c.scale(-w / 540, w / 540);
  c.drawImage(cached("house-mouse", () => plate(600, 300, p => {
    p.translate(-98, -95);
    const brown = mix(umber, C.dead, .44), fur = mix(brown, C.ink, .47);
    const tail = "M365 236C427 290 510 293 573 306Q623 314 677 377Q614 328 574 320C513 314 405 293 363 255Z";
    fill(p, tail, brown);
    line(p, tail, fur, 2.7);
    line(p, "M388 256Q442 291 567 310Q600 313 627 336", wash(C.paper, .46), 4);
    const foot = "M331 278Q324 306 292 313Q273 316 280 322Q268 323 265 326Q253 330 251 336Q251 339 263 337Q270 330 284 335L293 331Q294 336 292 345Q292 351 297 346Q301 342 302 332Q311 323 333 311L353 296Z";
    pool(p, foot, mix(C.paper, rust, .27), umber, () => {
      bloom(p, 320, 301, 50, 28, fur, .97, 184);
      line(p, "M253 337Q262 334 266 329Q278 326 284 329M280 322L293 321Q314 316 328 301", wash(umber, .53), 2);
      line(p, "M296 345L298 333M258 333L267 329", pale, 2);
    });
    fill(p, "M219 176Q181 129 170 184L167 219Z", brown);
    line(p, "M174 193Q167 150 190 155L205 168", umber, 3);
    const body = "M181 331Q179 313 169 296Q142 224 180 184Q191 166 212 161C236 134 302 98 351 129C387 154 404 210 386 253Q359 298 278 302Q239 305 216 324Q201 335 181 331Z";
    pool(p, body, mix(brown, pale, .37), fur, () => {
      fill(p, "M146 194L192 156Q268 163 283 299L215 337H146Z", brown);
      bloom(p, 288, 166, 91, 67, fur, .71, 81);
      bloom(p, 205, 243, 53, 80, fur, .57, 56);
      bloom(p, 304, 290, 79, 57, C.paper, .52, 9);
      bloom(p, 227, 286, 57, 22, pale, .63, 248);
      const rnd = brushRandom(40);
      for (let i = 0; i < 3300; i++) {
        const u = 147 + rnd() * 253, v = 112 + rnd() * 230, a = 6 + rnd() * 13;
        const q = (u - 258) * .012;
        line(p, `M${u} ${v}q${q * a} ${a * .46} ${q * a * .84} ${a}`, wash(i % 3 ? C.ink : pale, .22 + rnd() * .37), .6 + rnd());
      }
    }, 3);
    pool(p, "M225 230Q220 197 259 190Q283 193 256 228Q240 240 225 230Z", brown, fur, () => {
      fill(p, "M229 223Q238 200 260 195Q270 216 245 229Z", fur);
      line(p, "M230 216Q236 200 262 194", pale, 3);
    });
    dot(p, 209, 280, 9.8, C.ink);
    dot(p, 212, 277, 3.6, C.card);
    dot(p, 185, 329, 5.1, umber);
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1;
      line(p, `M${198 + s * 10} 312q${43 * s} ${i * 3 - 22} ${s * 69} ${i * 9 - 35}`, wash(C.ink, .6), 1.5);
    }
  })), -305, -145, 600, 300);
  c.restore();
}

// The hexagons become narrower at the limb of the domed eye.
export function facets(c: Pen, x: number, y: number, r: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(r / 100, r / 100);
  c.drawImage(cached("compound-eye", () => plate(300, 300, p => {
    p.translate(150, 150);
    p.scale(1.4, 1.4);
    const rand = brushRandom(540);
    const rim = "M-96-5Q-87-101-28-98C31-99 89-44 98 6Q105 93 36 95C-31 101-104 64-96-5Z";
    // Cuticle turns up around the facets where the eye meets the leg.
    pool(p, "M-103 4Q-104-108-32-105C39-108 97-47 105 13Q110 100 39 104Q-104 111-103 4Z",
      amber, umber, () => {
        bloom(p, 67, 63, 138, 143, umber, .95, 484);
        line(p, "M-99-18Q-88-104-27-101M-58 82Q-21 103 37 100M69 95Q96 83 101 41", wash(pale, .68), 1.3);
      }, 1.6);
    pool(p, rim, umber, umber, () => {
      const project = (u: number, v: number): [number, number] => {
        const a = Math.hypot(u, v) / 172;
        const s = a ? Math.sin(Math.min(a, 1) * Math.PI / 2) * .61 / a : .96;
        return [u * s, v * s];
      };
      for (let j = -14; j <= 14; j++) for (let i = -12; i <= 12; i++) {
        const u = (i + .5 * (j % 2)) * 15.6, v = j * 13.5;
        if (Math.hypot(u, v) > 172) continue;
        const [a, b] = project(u, v), lens = new Path2D();
        for (let k = 0; k < 6; k++) {
          const angle = k * Math.PI / 3;
          lens.lineTo(...project(u + 8.5 * Math.sin(angle), v + 8.5 * Math.cos(angle)));
        }
        lens.closePath();
        const h = clamp(.85 * Math.hypot(a + 34, b + 38) / 126 + rand() * .14);
        fill(p, lens, h < .52 ? mix(rust, C.selfish, h * 1.9) : mix(C.selfish, umber, (h - .52) * 1.67));
        line(p, lens, wash(umber, .63), .7);
        dot(p, a - 1.8, b - 2.2, 1.7 * (1 - h * .7), wash(pale, .52));
      }
      bloom(p, -38, -51, 33, 19, C.paper, .34, 811);
      bloom(p, 19, 29, 24, 41, umber, .32, 242);
    }, 2.3);
  })), -107, -107, 214, 214);
  const light = -29 + 12 * Math.sin(t * 1.45);
  for (let i = -1; i <= 1; i++) dot(c, light + i * 10, -41 + i * 5, i ? 2 : 3.5, wash(C.card, .68));
  c.restore();
}

// D. melanogaster, Jesse Rorabaugh, https://www.inaturalist.org/photos/26824696
export function fly(c: Pen, x: number, y: number, w: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(-w / 400, w / 400);
  c.translate(-270, -288);
  // Keep the tibia and bristles sharp when the camera goes in to the eye.
  c.drawImage(cached("fruit-fly", () => plate(657, 420, p => {
    p.scale(1.5, 1.5);
    p.translate(-54, -149);
    const leg = (thigh: string, tibia: string, foot: string) => {
      for (const [part, d] of [thigh, tibia, foot].entries()) {
        const w = [12, 7, 3.5][part];
        line(p, d, umber, w);
        line(p, d, mix(amber, pale, .23), w * .78);
        p.save();
        p.translate(.6, -w * .15);
        line(p, d, wash(pale, .45), w * .31);
        p.setLineDash([.6, part === 2 ? 5 : 3]);
        line(p, d, wash(C.ink, .46), w * .65);
        p.restore();
      }
    };
    faded(p, .38, () => {
      leg("M363 260L389 277", "M389 277L412 289", "M412 289L446 315L464 320");
      fill(p, "M463 318Q469 318 472 323L467 321L469 325L463 322Z", umber);
    });
    pool(p, "M288 209Q234 222 205 270Q194 304 208 309Q235 323 269 292L318 251Z", amber, umber, () => {
      for (let i = 0; i < 4; i++) line(p, `M${192 + 17 * i} ${253 - i * 11}q0 36 31 59`, umber, 10);
      bloom(p, 215, 299, 46, 21, C.ink, .85, 63);
    });
    const back = "M243 247Q267 196 316 180Q355 156 391 195L402 225Q372 278 337 295Q276 297 243 247Z";
    pool(p, back, mix(amber, pale, .36), umber, () => {
      bloom(p, 316, 185, 69, 57, umber, .92, 16);
      bloom(p, 347, 235, 50, 44, rust, .53, 89);
      line(p, "M269 206Q303 198 327 234Q348 251 379 220M274 250Q339 251 339 295", umber, 1.6);
      line(p, "M288 202Q322 190 335 219", wash(C.paper, .5), 6);
      bloom(p, 321, 253, 29, 40, C.energy, .44, 127);
      bloom(p, 369, 246, 37, 42, umber, .43, 33);
      const fuzz = brushRandom(705);
      for (let i = 0; i < 460; i++) {
        const u = 270 + 125 * fuzz(), v = 196 + 105 * fuzz();
        line(p, `M${u} ${v}q-2 -2 -${2 + fuzz() * 7} -${fuzz() * 6}`, wash(i % 4 ? umber : pale, .28), .63);
      }
    });
    pool(p, "M384 237Q384 185 408 182Q446 186 451 222Q454 259 423 265Q389 265 384 237Z", mix(pale, amber, .67), umber, () => {
      bloom(p, 404, 227, 34, 32, umber, .72, 17);
      line(p, "M395 194Q428 188 446 216M410 206Q436 201 449 237", umber, 1.7);
    });
    fill(p, "M431 196Q461 188 458 215Q446 215 431 196", umber);
    line(p, "M447 202Q458 189 464 178M392 202Q394 183 379 176M404 200Q396 178 388 175", C.ink, 1.2);
    leg("M292 292Q271 286 249 269", "M249 269Q240 285 235 318", "M235 318L197 340L142 367");
    leg("M291 256Q298 288 309 319", "M309 319L306 360", "M306 360Q305 385 293 416");
    leg("M352 286Q370 289 399 282", "M399 282Q405 292 408 326", "M408 326L421 345L436 376L449 389");
    // The male's dark sex comb and the two thick, tapering leg segments.
    pool(p, "M350 282Q355 279 365 280Q388 275 400 280Q399 287 384 289Q359 298 350 289Z", amber, umber, () => {
      bloom(p, 360, 284, 14, 8, umber, .64, 61);
      bloom(p, 390, 285, 10, 7, C.proton, .58, 23);
      line(p, "M369 283Q384 279 395 282", pale, .65);
      line(p, "M360 291Q383 293 398 285M351 285Q357 282 365 284", umber, .6);
    }, .8);
    pool(p, "M397 283Q398 279 402 282C409 295 411 319 410 326Q409 330 405 327Q404 302 397 283Z",
      mix(amber, pale, .46), umber, () => {
        bloom(p, 410, 314, 4, 25, umber, .69, 5);
        bloom(p, 406, 310, 4, 19, C.energy, .58, 17);
        line(p, "M399 282Q404 290 405 304L407 324", wash(pale, .62), 1.1);
      }, .74);
    fill(p, "M414 335Q422 338 423 347L419 348Z", C.ink);
    for (let i = 0; i < 9; i++) line(p, `M${415 + i * .6} ${337 + i * 1.18}l3 -1`, C.ink, .63);
    line(p, "M448 388l3-1m-3 1l1 3M294 415l-2 1m2-1l1 3M142 367l-1 2", umber, 1.1);
    const rand = brushRandom(251);
    const bristle = (u: number, v: number, dx: number, dy: number) => {
      dot(p, u, v, .63, wash(umber, .79));
      fill(p, `M${u - .37} ${v}q${dx * .2} ${dy * .5} ${dx} ${dy}Q${u + dx * .32} ${v + dy * .43} ${u + .37} ${v}Z`, C.ink);
    };
    for (let i = 0; i < 109; i++) {
      const u = rand() * 92, v = 175 + .006 * (u - 49) ** 2 + rand() * 41;
      line(p, `M${295 + u} ${v}q-5 -7 ${-9 - rand() * 30} ${-5 - rand() * 10}`, wash(umber, .58), .6 + rand());
    }
    for (let i = 0; i < 13; i++) {
      const u = 354 + i * 3.21, v = 289 - 5 * (i / 13) ** 2, h = 4 + rand() * 6;
      bristle(u, v, h * (.5 + rand()), h);
      bristle(u, v - 5, h * .64, -rand() * 6);
      bristle(401 + i * .65, 288 + i * 3, rand() * 5, h * .9);
      bristle(404 + i * .52, 288 + i * 3, 1 + rand() * 5, h * .7);
    }
    for (let i = 0; i < 23; i++) {
      const v = i * 3.7, u = 309 - .07 * v - .001 * v * v;
      bristle(u - rand(), 319 + v, -2 - rand() * 4, 3 + rand() * 7);
      bristle(u + rand(), 319 + v, 1 + rand() * 4, 3 + rand() * 7);
      bristle(274 + i * 2, 251 + i * 1.35, 3 + rand() * 5, 6 * rand());
      bristle(235 - i * 4, 318 + i * 2.29 - Math.max(0, i - 9) * .31, -3 - rand() * 3, 2 + rand() * 3);
      bristle(421 + i + Math.max(0, i - 15), 345 + i * 2.02, 2 + rand() * 2, 2 + rand() * 3);
    }
  })), 54, 149, 438, 280);
  facets(c, 410, 236, 25.8, t);
  c.translate(307, 223);
  c.rotate(.018 * Math.sin(t * 4.8));
  c.drawImage(cached("fly-wing", () => plate(264, 115, p => {
    p.translate(-62, -168);
    pool(p, "M310 232Q259 233 195 256C142 273 74 284 73 261Q76 239 187 202Q286 165 309 194L319 222Z",
      wash(mix(C.water, C.machine, .25), .78), umber, () => {
        bloom(p, 147, 246, 119, 28, sea, .16, 3);
        bloom(p, 198, 217, 61, 19, C.card, .87, 17);
        line(p, "M72 259Q165 252 275 224L308 223M74 257Q159 213 279 222M105 272Q187 260 231 235L249 211L296 192M102 244Q185 205 249 211M172 227L180 242", umber, 1.5);
        line(p, "M97 263Q172 253 254 229M117 242Q171 212 223 214", C.paper, 2);
      });
  })), -245, -55, 264, 115);
  c.restore();
}

// Bigfin reef squid, Sepioteuthis lessoniana, Jean-Paul Boerekamps.
// https://www.inaturalist.org/photos/150465075
const jade = mix(C.ok, sea, .34), pearl = mix(C.paper, sea, .18);

function squidEye(c: Pen, t: number) {
  c.save();
  c.rotate(-.32);
  c.drawImage(cached("squid-iris", () => plate(126, 116, p => {
    p.translate(63, 58);
    p.scale(2, 2);
    const rng = brushRandom(142);
    pool(p, "M-26-4C-27-23 26-26 26-5Q24 17 0 22Q-22 20-26-4Z", deep, C.ink, () => {
      bloom(p, 2, 13, 21, 11, C.paper, .96, 57);
      bloom(p, 19, 1, 12, 19, sea, .93, 15);
      bloom(p, -17, 7, 9, 17, jade, .74, 7);
      for (let i = 0; i < 119; i++) {
        const a = i * 2.4, s = Math.sin(a), b = Math.cos(a), l = 15 + 7 * rng();
        line(p, `M${9 * b} ${8 * s}L${l * b} ${l * s}`, wash(i % 4 ? deep : C.energy, rng() * .57), .5);
      }
      line(p, "M-25-4Q0-27 24-2", C.card, 3.3);
      line(p, "M-22 2Q-2-21 22-1", jade, 1.4);
    }, 1.2);
  })), -31.5, -29, 63, 58);
  c.scale(1, .87 + .1 * Math.sin(t * 1.43));
  fill(c, "M-12-3Q-8-13 3-11Q15-9 10 3Q6 11-6 8Q-15 6-12-3", C.ink);
  line(c, "M-16 2L-11-5Q-9 6 1 4Q8 3 9-2", pearl, 1.2);
  dot(c, 4, -5, 2.1, C.card);
  c.restore();
}

/** Place the squid by its near eye. The trailing arms move from their roots. */
export function squid(c: Pen, x: number, y: number, s: number, t: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-.25 + .027 * Math.cos(.92 * t));
  c.scale(s, s);
  for (const side of [-1, 1]) {
    c.save();
    c.rotate(side * .044 * Math.sin(t * 2.2 + side));
    c.drawImage(cached("squid-arms-" + side, () => plate(288, 315, p => {
      p.translate(-258, -218);
      const rand = brushRandom(138);
      if (side < 0) {
        const arms = "M365 240C344 286 250 255 280 285M361 271Q344 321 357 296M380 255Q367 298 397 295M386 252C378 289 423 301 401 311";
        line(p, arms, deep, 5);
        line(p, arms, mix(sea, C.paper, .34), 2.5);
        line(p, "M354 255Q346 271 279 272", pearl, 1.5);
      }
      const left = "M348 238C346 275 304 316 276 364C255 399 294 452 312 461C300 420 273 394 306 351Q340 295 381 256Z";
      const right = "M379 244Q417 294 469 418L501 511C509 541 549 518 519 503Q518 519 511 507C499 432 442 334 407 229Z";
      pool(p, side < 0 ? left : right, mix(deep, pearl, .42), deep, () => {
        bloom(p, 348, 294, 87, 71, deep, .74, 441);
        bloom(p, 323, 354, 58, 56, sea, .86, 753);
        bloom(p, 439, 371, 92, 72, amber, .49, 545);
        line(p, "M375 253Q342 272 281 375Q271 397 305 450M411 250Q475 420 512 515", wash(pearl, .57), 5);
        line(p, "M394 251Q489 413 505 505M299 342Q325 327 353 259", deep, 4);
        if (side > 0) line(p, "M404 250Q432 310 459 374M390 257Q443 344 468 421", pearl, 1.6);
        for (let i = 0; i < 8800; i++) dot(p, 264 + rand() * 260, 232 + rand() * 290, rand() * 1.2,
          wash(i % 4 ? deep : pale, .72));
      });
      if (side < 0) {
        for (let i = 0; i < 20; i++) dot(p, 282 + 3 * i, 271 - .024 * i * i, .6 + .038 * i, pearl);
      } else {
        line(p, "M384 255Q417 305 431 338Q434 362 446 360", deep, 2.2);
      }
    })), -122, -13, 288, 315);
    c.restore();
  }
  c.drawImage(cached("squid-mantle", () => plate(374, 267, p => {
    p.translate(-48, -5);
    const rand = brushRandom(355);
    // The clear fin passes above and below the darker, spotted mantle.
    const fin = "M67 34Q72 16 145 32Q200 51 282 107L296 102Q304 141 372 187L329 248Q320 245 311 234C175 194 109 119 67 34Z";
    pool(p, fin, mix(C.water, sea, .42), sea, () => {
      bloom(p, 210, 86, 74, 52, jade, .62, 77);
      bloom(p, 285, 193, 112, 45, umber, .48, 4);
      for (let i = 0; i < 122; i++) {
        const u = 78 + 2.1 * i;
        line(p, `M${u} ${31 + .53 * i}q18 44 1 81`, wash(deep, .31), .8);
        dot(p, u, 15 + .81 * i + rand() * 23, rand() * 2.4, pale);
      }
    });
    const mantle = "M70 35Q79 17 145 39Q183 67 261 107L286 104Q325 137 367 165Q377 187 402 212Q411 229 398 245Q373 265 342 243L331 229C226 224 110 131 70 35Z";
    pool(p, mantle, pearl, deep, () => {
      fill(p, "M68 35Q120 87 276 133Q322 148 359 211L343 240L116 148Z", mix(sea, C.machine, .67));
      bloom(p, 164, 146, 121, 54, rust, .69, 38);
      bloom(p, 272, 168, 85, 68, deep, .42, 75);
      bloom(p, 313, 153, 59, 48, sea, .71, 71);
      bloom(p, 376, 215, 49, 27, jade, .92, 74);
      line(p, "M69 31Q179 94 272 129Q314 148 362 201", wash(C.card, .52), 20);
      bloom(p, 141, 77, 68, 35, C.reporterA, .91, 16);
      bloom(p, 196, 97, 42, 20, C.energy, .62, 47);
      line(p, "M70 34Q155 68 183 98T260 140Q287 142 325 174", wash(C.card, .53), 6);
      // Chromatophores cluster along the lower flank, in islands above the eye.
      for (let i = 0; i < 8300; i++) {
        const u = 67 + rand() * 345, v = 24 + rand() * 218;
        const flank = v - u * .54;
        if (flank < 12 && Math.hypot(u - 342, v - 175) > 14 && v < 196 && Math.abs(flank + 4) > 4) continue;
        if (Math.sin(u * .069 + v * .038) + Math.cos(v * .094) < -.8) continue;
        dot(p, u, v, .38 + rand() * 1.82, wash(i % 6 ? deep : umber, .39 + rand() * .59));
      }
      for (let j = 0; j < 160; j++) {
        const u = 92 + rand() * 295;
        dot(p, u, u * .52 + rand() * 19 - 17, .6 + rand() * 1.8, wash(C.card, .8));
      }
      line(p, mantle, wash(deep, .34), 7);
      line(p, "M366 161Q368 194 335 230M322 227L294 212M118 55Q205 101 271 121", deep, 2.2);
      line(p, "M348 231Q364 191 401 216M113 99Q172 159 219 176", wash(pale, .68), 2.3);
    });
  })), -332, -226, 374, 267);
  squidEye(c, t);
  c.restore();
}
