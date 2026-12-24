// Night on the quay. The light on the water comes from the far shore.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, faded, ground, lerp, mix, say, wash } from "../kit";

export const night = mix(C.ink, C.membrane, .27), claret = mix(C.selfish, C.ink, .52);
export const apricot = mix(C.proton, C.paper, .56), silk = mix(C.energy, C.paper, .72);
export const ochre = mix(C.energy, C.proton, .42), ash = mix(C.machine, C.ink, .37);
const sea = mix(C.membrane, C.machine, .58), ice = mix(C.water, sea, .32);
const frame = new Path2D("M0 0H960V540H0Z");

export function story(c: Pen) {
  const label = tr("编出来的故事", "A made-up story");
  const tab = new Path2D();
  tab.roundRect(40, 21, 210, 41, 7);
  fill(c, tab, wash(C.paper, .91));
  say(c, label, 145, 42, { size: 23, weight: 620, color: night, halo: false });
}

// A little more pigment along the folded or shaded edge.
export function cloth(c: Pen, path: string, dye: string, shade: string, x: number, y: number, w: number, h: number) {
  const shape = new Path2D(path);
  fill(c, shape, dye);
  c.save();
  c.clip(shape);
  bloom(c, x, y, w, h, shade, .46, 24);
  bloom(c, x - w * .45, y + h * .4, w, h, shade, .26, 67);
  grain(c, shape, .175);
  c.restore();
  line(c, shape, mix(C.ink, dye, .28), 1.35);
}

export function saturn(c: Pen, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(-.34);
  c.scale(r / 40, r / 40);
  const sphere = new Path2D();
  sphere.ellipse(0, 0, 41, 37, 0, 0, Math.PI * 2);
  for (const front of [false, true]) {
    if (front) {
      fill(c, sphere, silk);
      c.save();
      c.clip(sphere);
      for (const [v, weight] of [[-27, 4], [-21, 3], [-12, 8], [3, 2], [18, 9], [27, 6]]) {
        line(c, `M-43 ${v}q39 8 86 0`, wash(ochre, .46), weight);
      }
      fill(c, "M-15-40C41-13 19 32-10 41L54 45V-45Z", wash(claret, .37));
      grain(c, sphere, .23);
      c.restore();
    }
    for (const [radius, width, color] of [[62, 11, apricot], [71, 4, silk], [78, 2, silk]] as const) {
      const arc = new Path2D();
      arc.ellipse(0, 0, radius, radius * .27, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      line(c, arc, color, width);
    }
  }
  c.restore();
}

function port(c: Pen) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const rng = brushRandom(627);
  const dusk = c.createLinearGradient(0, 5, 0, 364);
  dusk.addColorStop(0, night);
  dusk.addColorStop(.45, sea);
  dusk.addColorStop(.81, mix(apricot, sea, .48));
  dusk.addColorStop(.97, apricot);
  dusk.addColorStop(1, silk);
  c.fillStyle = dusk;
  c.fillRect(0, 0, 960, 371);
  for (let i = 0; i < 46; i++) {
    const x = rng() * 970, y = rng() * 320;
    bloom(c, x, y, 36 + rng() * 175, 6 + rng() * 42, i % 3 ? night : C.water, .04 + .1 * rng(), 85 + i);
  }
  for (let i = 0; i < 587; i++) {
    const y = rng() ** 1.5 * 300;
    dot(c, rng() * 960, y, .25 + 1.02 * rng() ** 4, wash(silk, (.39 + .61 * rng()) * (1 - y / 300)));
  }
  // Two receding headlands, then a strip of windows and their reflections.
  for (let i = 0; i < 2; i++) {
    const ridge = new Path2D();
    ridge.moveTo(-5, 380);
    for (let x = -5; x < 970; x += 5) {
      const h = (1 + Math.cos(x / 73 - i)) * 16 + 7 * Math.sin(x / 23 + 2 * i) + 3 * rng();
      ridge.lineTo(x, 328 + i * 17 - h);
    }
    ridge.lineTo(970, 383);
    fill(c, ridge, wash(i ? ash : sea, .68));
  }
  fill(c, "M0 353H960V400H0Z", sea);
  for (let x = -2; x < 860; x += rng() * 9 + 2) {
    const h = rng() ** 4 * 25 + 4, y = 355 - h;
    fill(c, `M${x} 356v-${h}h10v${h}Z`, wash(night, .67));
    if (rng() < .32) continue;
    const light = rng() < .7 ? silk : ice;
    dot(c, x + 3, y + 3, .5 + rng(), light);
    for (let j = 0; j < 8; j++) line(c, `M${x + rng() * 4} ${357 + j * 3}h${rng() * 6}`, wash(light, .48 - j * .053), 1.15);
  }
  for (let i = 0; i < 245; i++) {
    const x = rng() * 760, y = 354 + 29 * rng();
    line(c, `M${x} ${y}l${rng() * 16} -.35`, wash(i % 2 ? ice : night, rng() * .39), .3 + .9 * rng());
  }
  // A narrow band of platform in the foreground.
  fill(c, "M0 389L960 381V541H0Z", ash);
  bloom(c, 405, 437, 463, 49, ice, .41, 35);
  line(c, "M0 389L960 381M0 395L960 387", night, 2);
  for (let x = -210; x < 1200; x += 135) {
    const k = (x - 410) * .51;
    line(c, `M${x} 393l${k} 151`, wash(night, .55), 1.2);
  }
  for (const y of [419, 466, 535]) line(c, `M0 ${y}l960 -7`, wash(night, .63), 1);
  line(c, "M0 409L960 401M0 511L960 503", wash(silk, .49), 3);
  spacecraft(c);
  // A cropped canopy on this side of the station.
  fill(c, "M-1 0H235L0 74Z", night);
  line(c, "M0 81L283-5M28 80V389M4 89V393M22 156L101 52", night, 7);
  line(c, "M32 78V383M0 86L278-1", wash(silk, .52), 1);
  line(c, "M99 51V92", night, 2);
  fill(c, "M78 109Q84 92 95 91H103Q114 92 119 109Z", night);
  line(c, "M82 110H115", silk, 3.6);
  fill(c, "M83 111L15 434L171 437L114 111Z", wash(silk, .047));
  bloom(c, 81, 430, 118, 19, silk, .28, 70);
  for (let i = 0; i < 62; i++) {
    const x = 93 + (rng() - .5) * 126;
    line(c, `M${x} ${415 + rng() * 123}l${rng() * 20} -.26`, wash(silk, .24 * rng()), .38 + .84 * rng());
  }
  grain(c, frame, .23);
}

// The platform crops the bow at departure. At the waterline we also
// see the belly and the long flight deck beyond the lit hatch.
export function spacecraft(c: Pen) {
  const hull = "M911-25C822 15 736 114 715 177Q704 222 774 283L834 319L1410 322V-55Q1110-111 911-25Z";
  cloth(c, hull, mix(ice, C.paper, .4), sea, 840, 240, 208, 177);
  fill(c, "M721 203Q772 251 966 241L1410 217V343L835 329Q755 290 721 203Z", night);
  line(c, "M744 117Q802 45 951 18Q1115-16 1410 4M719 197Q812 230 974 207L1410 172", wash(ash, .66), 1.45);
  fill(c, "M734 143Q819 65 924 51Q1156 35 1410 44V76Q1170 62 974 78C873 89 795 111 730 168Z", night);
  line(c, "M741 146Q791 103 858 81M871 77L930 63", silk, 2.3);
  for (let i = 0; i < 5; i++) line(c, `M${764 + 28 * i} ${122 - 14 * i}l-5 28`, ash, 4);
  for (let x = 994; x < 1410; x += 65) line(c, `M${x} 41l-6 31`, ash, 5);
  const hatch = "M790 319L799 172Q801 133 839 125L899 116Q939 112 942 157L954 319Z";
  line(c, hatch, night, 19);
  line(c, hatch, ash, 11);
  fill(c, hatch, silk);
  line(c, "M809 308L818 176Q819 148 845 145L903 137Q921 135 924 160L932 315", apricot, 6);
  line(c, "M793 318L962 315", night, 7);
  // Warm reflected light on the seams and the inset latch.
  line(c, "M769 189L775 231M774 185L778 218M781 181L785 208M940 108L963 104", ash, 1.4);
  line(c, "M780 239L779 254L786 260M781 270L787 275M784 211L790 164", silk, 1.4);
  line(c, "M735 147Q716 172 724 195", C.paper, 2.2);
  for (let j = 0; j < 8; j++) dot(c, 833 + j * 15, 108 - 3.4 * j, 1.16, night);
}

function gangway(c: Pen) {
  // Boarding ramp. Both edges meet the quay at Lin Wan's feet.
  fill(c, "M419 446L785 304L937 321L511 464Z", ice);
  fill(c, "M511 464L937 321V349L511 484L419 461V446Z", night);
  line(c, "M513 467L936 325M424 445L785 305", silk, 3.1);
  for (let i = 0; i < 10; i++) {
    const x = 451 + i * 37;
    line(c, `M${x} ${435 - i * 14.35}l94 17`, wash(ash, .43), 1.15);
  }
  for (let i = 0; i < 7; i++) dot(c, 536 + i * 59, 465 - i * 19.1, 2.3, silk);
}

export function quay(c: Pen, t: number, boarding: boolean) {
  c.drawImage(cached("port", () => plate(960, 540, port)), 0, 0, 960, 540);
  if (boarding) {
    gangway(c);
    saturn(c, 556, 84, 31);
  }
  for (let i = 0; i < 19; i++) {
    const y = 360 + 9 * (1 + Math.sin(i * 14 + t * .61));
    line(c, `M${i * 37 + 7 * Math.sin(t + i)} ${y}h16`, wash(silk, .18), 1);
  }
}

export function arch(c: Pen, x: number, light: number) {
  const ring = cached("arch", () => plate(218, 408, a => {
    const arc = new Path2D();
    arc.ellipse(109, 164, 90, 150, 0, 0, 2 * Math.PI);
    fill(a, arc, wash(silk, .18));
    line(a, arc, wash(night, .6), 13);
    line(a, arc, ochre, 7.5);
    line(a, arc, silk, 4);
    line(a, arc, C.card, 1.75);
    line(a, "M59 325Q107 317 164 325", night, 13);
    line(a, "M57 322Q108 316 162 322", silk, 4);
    grain(a, arc, .1);
    const rng = brushRandom(324);
    for (let i = 0; i < 154; i++) {
      const height = rng() ** 2 * 74;
      const x = 101 + (rng() - .5) * (84 + height * .74);
      line(a, `M${x} ${331 + height}h${rng() * 13}`, wash(i % 3 ? silk : ochre, .39 * (1 - height / 80) * rng()), .6 + rng() * 1.7);
    }
  }));
  faded(c, light, () => c.drawImage(ring, x - 109, 123, 218, 408));
}

// Same tied hair as at the window, in silhouette at this distance.
export const tail = new Path2D(`M340 257C378 224 427 289 449 289C509 303 493 411 510 466
    Q538 594 583 598C509 596 581 671 518 756L393 756C416 682 366 739 373 564
    Q371 526 337 510L327 434L298 450C272 373 334 330 340 257Z`);

// Profile, shoulder, sleeve, skirt of the jacket and bag traced on PxHere
// 12724 (CC0), in the coordinates of a 460 px crop. Both copies use one plate.
function coat(c: Pen, home: boolean, older: boolean) {
  const wool = home ? mix(silk, C.machine, .36) : mix(C.membrane, night, .4);
  const trim = home ? mix(claret, C.machine, .45) : night;
  const light = home ? silk : mix(ice, C.membrane, .49);
  const hair = older ? mix(C.dead, silk, .48) : mix(C.ink, claret, .32);
  if (older) {
    c.save();
    c.translate(235, 265);
    c.scale(-.27, .28);
    c.translate(-340, -257);
    fill(c, tail, mix(ash, hair, .46));
    line(c, tail, night, 5);
    line(c, "M365 268Q459 286 461 447T515 673M345 271Q297 363 344 486", hair, 9);
    c.restore();
  }
  const face = "M269 214L307 217L315 233L312 243Q314 249 324 256Q328 261 319 262L321 268L318 270L320 273Q319 276 317 277Q323 291 299 287L292 309L260 304Z";
  cloth(c, face, apricot, claret, 282, 264, 23, 44);
  fill(c, "M293 225L315 223Q301 247 297 262L294 283L313 288L293 295Z", wash(claret, .44));
  line(c, "M302 241Q306 237 312 239M314 269L320 268", hair, 2.2);
  fill(c, "M303 247Q310 241 315 246Q311 250 303 247", silk);
  dot(c, 311, 246, 2.5, hair);
  line(c, "M303 247Q305 244 315 245", hair, 1.8);
  const jacket = "M252 298Q279 291 301 320L336 368Q344 381 336 408L332 444Q340 488 347 534L359 597Q300 618 206 588L225 473L219 463L227 388Q225 310 252 298Z";
  cloth(c, jacket, wool, trim, 245, 452, 76, 201);
  fill(c, "M290 329L324 361L338 379L330 412L335 465L351 555L322 505L313 424Z", wash(light, .52));
  line(c, "M294 316L313 353L303 357L324 401L337 535M217 577Q290 606 353 585", light, 3);
  line(c, "M290 408Q306 428 319 428M307 515L326 577M232 453L218 541", trim, 3);
  for (let i = 0; i < 3; i++) dot(c, 316 + i * 4, 414 + i * 33, 3.7, silk);
  line(c, "M212 546L260 311", hair, 6);
  cloth(c, "M205 543L309 529L320 595L229 607Q209 605 205 543Z", trim, hair, 239, 590, 69, 20);
  line(c, "M207 556Q206 586 225 585L300 575", wash(silk, .56), 2.6);
  dot(c, 249, 581, 4, ochre);
  // The hand tucked into the slant pocket.
  const arm = "M231 387Q227 319 256 312Q289 307 295 366L298 433L306 466L328 502L297 526Q255 473 250 460Z";
  cloth(c, arm, wool, trim, 242, 423, 51, 120);
  fill(c, "M234 350Q257 302 283 358L296 426L284 413L289 439L268 401L269 428Q252 403 234 350Z", wash(light, .67));
  line(c, "M250 445L279 439M261 459L278 446M302 470L278 488M332 497L289 535", trim, 3.2);
  line(c, "M330 503L293 535M335 377L339 386M336 438L346 519", silk, 2);
  line(c, "M298 454L321 498M302 475L282 493M230 399Q223 344 249 330", light, 3.8);
  for (let i = 0; i < 7; i++) line(c, `M${239 + i * 4} 395l4 30`, wash(trim, .55), 1.4);
  line(c, "M224 477L215 532M312 535L320 566M331 391L326 418M286 466L266 471", wash(apricot, .7), 2.6);
  if (older) {
    cloth(c, "M225 311L214 493L320 518L335 456L287 301Z", wool, trim, 247, 437, 47, 61);
    line(c, "M226 482L322 505M225 490L318 513M278 318L299 463", silk, 4);
  }
  const collar = home ? C.selfish : wool;
  if (home) {
    cloth(c, "M251 304Q238 367 207 418L170 402Q218 333 224 304Z", C.selfish, claret, 221, 331, 22, 54);
    for (let i = 0; i < 7; i++) line(c, `M${171 + i * 5.7} ${402 + i * 2.5}l-7 10`, C.selfish, 3);
  }
  const wrap = "M227 286Q279 282 300 296Q319 303 317 324Q307 345 277 335L224 321Q215 302 227 286Z";
  cloth(c, wrap, collar, home ? claret : night, 236, 308, 45, 26);
  line(c, "M242 309Q278 322 307 315M297 326L308 321", home ? apricot : light, 2.9);
  if (home) line(c, "M214 384L184 371M208 399L178 385M298 330Q282 333 233 317", wash(apricot, .72), 3.6);
  const bob = "M312 226Q310 206 288 199Q258 188 242 207C229 220 236 238 225 264Q220 278 226 294L222 298Q235 305 251 301L303 307Q287 295 293 261Q296 245 312 226Z";
  cloth(c, bob, hair, night, 253, 259, 42, 37);
  fill(c, "M241 219Q260 192 296 208Q253 214 230 279Q237 248 241 219", wash(ice, .22));
  line(c, "M269 198Q306 198 313 225M294 251Q284 287 299 301M226 284Q223 298 241 303", apricot, 2.2);
  const rand = brushRandom(338);
  for (let i = 0; i < 33; i++) {
    const x = 226 + i * 2 + rand();
    line(c, `M${x} ${288 + 11 * rand()}q${-6 + rand() * 8} -62 ${29 - i * .48} -82`, wash(i % 3 ? ice : hair, .05 + rand() * .23), .4 + rand());
  }
}

// Boot profile after PxHere 655367 (CC0). Origin at the sole under the ankle.
function boot(c: Pen) {
  c.scale(.222, .225);
  c.translate(-494, -293);
  const path = "M453 278L469 214L499 212L533 194Q538 236 567 257L601 273Q628 295 598 301Q539 309 453 286Z";
  fill(c, path, claret);
  line(c, path, C.ink, 4);
  fill(c, "M469 261L482 224L498 245L537 276L610 292Q571 306 469 261", wash(C.ink, .55));
  line(c, "M487 218L533 254M518 222L540 217M528 236L550 231M539 247L558 244", apricot, 3);
  line(c, "M454 280Q552 308 610 296", C.ink, 10);
}

// The landing and the hatch set both the endpoints and the apparent
// height. Integrate the changing scale so steps get shorter in the distance.
function ramp(home: boolean, older: boolean, progress: number) {
  const steps = older ? 6 : 8;
  const stride = progress * steps;
  const at = (beat: number) => clamp(beat / (steps - 1));
  const start = home ? (older ? .92 : 1) : older ? .31 : 1;
  const end = home ? start : older ? .92 : .67;
  const length = older ? 240 : 415;
  const distance = (beat: number) => {
    const u = at(beat);
    return length * u * (start + lerp(start, end, u)) / (start + end);
  };
  const grade = home ? 0 : older ? 81 / length : -132 / length;
  // At a change of support the downhill leg has farther to reach.
  const centre = stride - .5 + .48 * grade;
  const size = lerp(start, end, at(centre));
  const along = distance(centre);
  const x = home ? (older ? 218 : 255) : older ? 675 - along : 443 + along;
  const y = (older ? (home ? 397 : 316) : home ? 446 : 449) + grade * along;
  return { x, y, size, grade, stride, steps, start, end, along, distance };
}

// Set the footfalls in ramp coordinates. Only the swinging boot rolls,
// with a short interval when both soles are down.
function foot(near: boolean, path: ReturnType<typeof ramp>) {
  const { stride, steps, distance, along, size, grade, start, end } = path;
  const offset = near ? -11 : 10;
  const u = clamp((stride - (near ? 0 : 1)) / 2, 0, steps / 2);
  const n = Math.floor(u), k = clamp(((u - n) * 2 - .04) / .92);
  const place = (j: number) => distance(2 * j - Number(near)) +
    offset * (j === 0 ? start : j >= steps / 2 ? end : 0);
  const sole = (lerp(place(n), place(n + 1), .5 - .5 * Math.cos(Math.PI * k)) - along) / size;
  const lift = Math.sin(Math.PI * k) ** 2;
  const turn = Math.atan(grade) - .09 + lift * (.62 - .83 * k);
  const y = grade * sole - 17 * lift;
  const x = sole + 16 * Math.sin(turn), ankle = y - 16 * Math.cos(turn);
  return { near, sole, lift, turn, y, x, ankle };
}

const legLength = 123;
function step(c: Pen, footfall: ReturnType<typeof foot>, hip: number) {
  const { near, sole, turn, y, x, ankle } = footfall;
  const dy = ankle - hip;
  const bend = .5 * Math.sqrt(Math.max(0, legLength ** 2 - x * x - dy * dy));
  const angle = Math.atan2(x, dy);
  const kneeX = x / 2 + bend * Math.cos(angle), kneeY = (ankle + hip) / 2 - bend * Math.sin(angle);
  const leg = `M0 ${hip}L${kneeX} ${kneeY}L${x} ${ankle}`;
  line(c, leg, C.ink, 18.5);
  line(c, leg, near ? night : C.inkSoft, 15);
  fill(c, `M${kneeX - 7} ${kneeY}Q${.5 * (kneeX + x) - 14} ${.5 * (kneeY + ankle)} ${x - 7} ${ankle}L${x} ${ankle}Z`, near ? night : C.inkSoft);
  line(c, `M${kneeX + 7} ${kneeY}L${x + 6} ${ankle}M${kneeX - 7} ${kneeY + 1}l7 2M${x - 9} ${ankle - 5}l12 2`, wash(ice, .36), 1.1);
  c.save();
  c.translate(sole, y);
  c.rotate(turn);
  boot(c);
  c.restore();
}

export function wan(c: Pen, t: number, home: boolean, progress: number, older = false) {
  const path = ramp(home, older, progress);
  const { x, y, size, grade, stride } = path;
  c.save();
  c.translate(x, y);
  c.scale(older && !home ? -size : size, size);
  const feet = [foot(false, path), foot(true, path)];
  // A smooth maximum keeps a little bend in the knee as the weight
  // passes from one foot to the other, even at the longest reach.
  let hip = -137;
  for (const { sole, lift, x, ankle } of feet) {
    const limit = ankle - Math.sqrt((legLength - 1) ** 2 - x * x);
    hip = .5 * (hip + limit + Math.hypot(hip - limit, 7));
    const shadow = new Path2D();
    shadow.ellipse(sole + 8, grade * (sole + 8) + 1, 20, 2.9, Math.atan(grade), 0, 2 * Math.PI);
    fill(c, shadow, wash(night, .46 * (1 - lift)));
  }
  for (const footfall of feet) step(c, footfall, hip);
  c.translate(0, hip + 1.1 * Math.sin(t * 1.7));
  c.rotate(.042 * Math.sin(Math.PI * stride) + .048 * Math.sin(Math.PI * progress));
  const body = cached("coat-" + home + older, () => plate(206, 448, a => {
    a.translate(-162, -174);
    coat(a, home, older);
  }));
  c.scale(.37, .37);
  c.drawImage(body, -118, -358, 206, 448);
  // Both copies blink at the same instant.
  faded(c, Math.max(0, Math.cos(t * 1.52)) ** 120, () => {
    fill(c, "M21-290H35V-282H21Z", apricot);
    line(c, "M23-286Q28-284 35-286", C.ink, 2);
  });
  c.restore();
}
