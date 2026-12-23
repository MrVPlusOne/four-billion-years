// From the seed coat to the bite. The kernel on the pin, in the mouth and
// on the high ledge is printed from the same plate.
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { C, cached, clamp, ease, faded, lerp, mix, wash } from "../kit";

const sienna = mix(C.selfish, C.energy, .32), umber = mix(sienna, C.ink, .64);
const cream = mix(C.paper, C.energy, .35), skin = mix(C.paper, sienna, .36);
const lip = mix(C.selfish, skin, .4);

function tint(c: Pen, d: string, base: string, pools: number[][], colour = umber) {
  const path = new Path2D(d);
  fill(c, path, base);
  c.save();
  c.clip(path);
  pools.forEach(([x, y, w, h, strength], i) => bloom(c, x, y, w, h, colour, strength, 19 + i));
  grain(c, path, .35);
  c.restore();
  line(c, path, mix(umber, C.ink, .5), 1.65);
}

const seed = new Path2D("M-174 -8C-171 -65 -110 -94 -42 -85C5 -78 6 -80 58 -77C105 -74 144 -51 161 -28Q165 -22 174 -19Q179 -13 172 -5C164 3 174 13 160 32C136 68 83 87 29 77Q-14 72 -58 78C-118 87 -179 47 -174 -8Z");
const skinEdge = "M-181 -60L-70 -95L62 -86Q60 -69 79 -64L75 -57Q101 -56 100 -44L112 -33L106 -30Q121 -21 111 -10L116 -3L103 8Q111 14 96 21L78 20L70 32L72 36L54 44L56 50Q33 49 33 62Q15 68 21 88H-181Z";

function kernel() {
  return plate(366, 188, c => {
    c.translate(183, 94);
    fill(c, seed, cream);
    c.save();
    c.clip(seed);
    bloom(c, 108, 54, 80, 46, sienna, .36, 26);
    bloom(c, 124, -29, 52, 47, C.paper, .83, 8);
    const rand = brushRandom(21);
    fill(c, skinEdge, mix(sienna, C.proton, .18));
    c.save();
    c.clip(new Path2D(skinEdge));
    bloom(c, -59, -37, 99, 27, cream, .5, 74);
    bloom(c, -96, 48, 127, 33, umber, .46, 12);
    for (let i = 0; i < 72; i++) {
      const x = rand() * 292 - 170, y = rand() * 170 - 85;
      bloom(c, x, y, 6 + 32 * rand(), 5 + 15 * rand(), i % 3 ? C.selfish : cream, .045 + .13 * rand(), i + 1);
    }
    for (let i = 0; i < 1150; i++) {
      const x = rand() * 320 - 180, y = rand() * 156 - 75;
      dot(c, x, y, .25 + 1.35 * rand() ** 4, wash(i % 3 ? umber : C.paper, .16 + rand() * .32));
    }
    c.restore();
    line(c, skinEdge, wash(umber, .67), 1.15);
    // Long folds in the testa sweep round the two cotyledons.
    for (let i = 0; i < 96; i++) {
      const x = rand() * 314 - 166, y = rand() * 154 - 76;
      const dy = y * x / -460, length = 6 + 57 * rand() ** 2;
      line(c, `M${x} ${y}q${length / 2} ${dy * .6 + 4 * rand()} ${length} ${dy}`, wash(i % 3 ? umber : cream, .16 + rand() * .31), .4 + rand() * .64);
    }
    fill(c, "M-175 -6C-113 62 34 8 133 -8Q146 -17 172 -13Q159 -2 147 -3C39 13 -92 76 -175 -4Z", wash(umber, .72));
    line(c, "M-172 -6C-113 57 34 5 133 -10Q160 -23 171 -14M132 -6Q139 11 157 0", cream, 2);
    line(c, "M-176 -4C-120 76 21 18 130 -3Q136 11 152 5L174 -7M134 -10Q145 -21 166 -18", umber, 1.15);
    line(c, "M-169 -21Q-157 -51 -109 -63M-143 14Q-116 30 -77 24M-149 19Q-138 30 -103 34M-42 -76Q-2 -71 32 -72M81 52Q130 42 159 21", wash(cream, .62), 1.4);
    grain(c, seed, .86);
    c.restore();
    line(c, seed, umber, 2.2);
  });
}

/** Half the height of a peanut's shell at `u`, from -1 to 1 along it: two swellings and a waist. */
const girth = (u: number) => 104 * Math.max(0, 1 - Math.abs(u) ** 3.2) ** .5 * (1 - .36 * Math.exp(-(((u + .04) / .27) ** 2))) * (1 - .06 * u);
/** The whole nut in its netted shell, about 470 long, its middle at (x, y). */
export function shell(c: Pen, x: number, y: number) {
  c.drawImage(cached("peanut shell", () => plate(520, 260, p => {
    p.translate(260, 130);
    const straw = mix(C.energy, C.paper, .5), edge = mix(umber, C.energy, .3), N = 80, body = new Path2D();
    const at = (u: number, v: number): [number, number] => [235 * u, girth(u) * v + 7 * Math.sin(u * 2.4)];
    for (let i = 0; i <= N; i++) body.lineTo(...at(2 * i / N - 1, -1));
    for (let i = N; i >= 0; i--) body.lineTo(...at(2 * i / N - 1, 1));
    body.closePath();
    fill(p, body, straw);
    p.save();
    p.clip(body);
    bloom(p, -120, 70, 130, 50, umber, .4, 5);
    bloom(p, 125, 72, 120, 46, umber, .4, 8);
    bloom(p, 0, 20, 34, 90, umber, .26, 12);
    bloom(p, -120, -52, 90, 32, C.paper, .7, 15);
    bloom(p, 118, -50, 80, 28, C.paper, .6, 19);
    // The net: ribs along the shell, and short bridges from each to the next.
    const ribs = 8, side = (j: number) => Math.sin((j / ribs - .5) * Math.PI);
    for (let j = 1; j < ribs; j++) {
      const rib = new Path2D();
      for (let i = 0; i <= N; i++) rib.lineTo(...at(1.96 * i / N - .98, side(j) + .018 * Math.sin(i * .9 + j * 2)));
      line(p, rib, wash(edge, .72), 3);
    }
    for (let j = 0; j < ribs; j++) for (let i = 0; i < 13; i++) {
      const u = -.9 + (i + (j % 2) / 2) * .147;
      if (u > .95) continue;
      const [x0, y0] = at(u, side(j)), [x1, y1] = at(u + .025, side(j + 1));
      line(p, `M${x0} ${y0}Q${(x0 + x1) / 2 + 5} ${(y0 + y1) / 2} ${x1} ${y1}`, wash(edge, .62), 2.6);
    }
    grain(p, body, .6);
    p.restore();
    line(p, body, umber, 3);
  })), x - 260, y - 130, 520, 260);
}

export function nut(c: Pen, x: number, y: number, scale: number, char = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(-.19);
  c.drawImage(cached("kernel", kernel), -183, -94, 366, 188);
  faded(c, char, () => {
    c.clip(seed);
    c.drawImage(cached("ember", () => plate(366, 188, p => {
      p.translate(183, 94);
      bloom(p, 90, -54, 124, 70, umber, 1, 4);
      bloom(p, 75, -71, 104, 54, C.ink, 1, 6);
      bloom(p, -59, -67, 72, 40, C.ink, .68, 17);
      grain(p, seed, .87);
      line(p, "M160 -28L126 -38L115 -57L103 -61M93 -69L54 -49L40 -29L9 -20M54 -49L34 -54L17 -44M-38 -79L-48 -62L-84 -53", C.proton, 2.6);
    })), -183, -94, 366, 188);
  });
  c.restore();
}

// The fluttering outline cuts into a sheet of fixed pigment. The thinner
// tongues move a little faster than the broad body of the flame.
export function flame(c: Pen, t: number, x: number, y: number, width: number, height: number) {
  if (height < 1) return;
  c.save();
  c.translate(x, y);
  c.scale(width / 240, height / 310);
  const a = 15 * Math.sin(t * 4) + 8 * Math.sin(t * 7), b = 10 * Math.sin(t * 5.6);
  const tongue = new Path2D(`M-82 -5C-151 -63 -67 -110 ${-94 + a} ${-170 + b}Q-72 -159 -63 -117
    C-23 -163 ${-106 + a} -192 -31 ${-255 - b}Q-49 -207 -13 -188
    C20 -228 ${47 + a} -246 ${12 + a} ${-309 + b}C${103 + a} -251 38 -178 68 -158
    Q90 -187 ${84 - b} -209C145 -142 76 -116 95 -74Q107 -93 115 -96Q105 -14 49 1Q-21 29 -82 -5Z`);
  c.clip(tongue);
  c.drawImage(cached("vermilion", () => plate(280, 364, p => {
    p.fillStyle = mix(C.proton, C.selfish, .2);
    p.fillRect(0, 0, 280, 364);
    bloom(p, 149, 141, 82, 156, C.energy, .93, 11);
    bloom(p, 73, 209, 54, 139, C.selfish, .42, 7);
    bloom(p, 200, 247, 56, 118, C.proton, .6, 6);
    grain(p, new Path2D("M0 0H280V364H0Z"), .64);
  })), -140, -332, 280, 364);
  fill(c, `M-48 30Q-107 -14 -75 ${-89 - b}Q-71 -56 -56 -59C-33 -105 -72 -158 ${-47 + b} -193C-50 -125 ${55 + a} -179 ${38 + a} -255C78 -191 17 -142 58 -85Q82 -109 84 -127Q115 -46 45 21Z`, wash(mix(C.energy, C.paper, .27), .85));
  fill(c, `M-38 21C-68 -15 -4 -54 ${-32 + a} -122Q-9 -114 6 -73C38 -94 13 -121 ${36 + b} -150C25 -98 83 -59 39 14Z`, wash(cream, .88));
  fill(c, `M-24 18Q-27 -9 ${12 + b} -67Q40 -17 26 26Z`, C.paper);
  c.restore();
}

function portrait() {
  return plate(410, 560, c => {
    // Profile facing the kernel. Keep the hinge of the jaw and the neck
    // fixed while the chin moves.
    tint(c, "M168 277L321 225Q267 421 401 471L324 573H91Q200 446 168 277Z", skin, [[176,351,99,58,.32],[254,313,65,145,.19]]);
    tint(c, "M109 434Q238 483 309 403Q372 427 432 470V580H26Q42 484 109 434Z", mix(C.machine, C.paper, .46), [[357,532,113,96,.52],[79,471,54,76,.45]], C.machine);
    line(c, "M97 447Q241 508 322 415M283 577Q279 474 372 443M306 577Q312 457 384 456", C.inkSoft, 1.1);
    tint(c, "M38 311C47 284 32 294 18 286Q6 277 21 260Q51 222 49 200C42 150 51 68 146 45C264 8 371 92 336 228Q320 286 254 310Q233 334 211 342L138 357L58 330Z",
      skin, [[119,73,94,69,.25],[232,210,47,110,.19],[67,204,36,17,.24],[25,277,44,16,.17]]);
    bloom(c, 117, 155, 38, 56, C.paper, .25, 7);
    line(c, "M40 281Q43 274 58 280C78 288 80 269 68 263M61 288Q86 310 83 323M74 231Q88 238 106 235", wash(umber, .54), 1.4);
    fill(c, "M38 282Q43 274 56 280Q43 279 46 285Z", umber);
    fill(c, "M58 187Q82 159 137 189Q89 176 64 191Z", umber);
    // Fine breaks between locks, especially at the temple.
    const hair = mix(umber, C.ink, .77);
    tint(c, "M60 104C76 50 107 21 196 14Q173 7 149 11C224 -14 327 24 345 90C406 126 383 241 321 306L321 324Q282 300 275 259L247 213Q215 201 214 249Q189 238 192 202Q163 185 172 142Q135 140 102 107L84 124Q88 110 82 100L47 136Q48 118 60 104Z",
      hair, [[124,48,67,64,.5],[310,156,86,92,.33]], mix(C.machine, C.dead, .32));
    for (let i = 0; i < 39; i++) {
      const d = 2.4 * i;
      line(c, `M${62 + d} ${99 + d * .2}Q${120 + d} ${-45 + d * .88} ${287 + d * .7} ${35 + d * 1.6}`, wash(i % 3 ? C.paper : C.ink, i % 3 ? .13 : .52), .7);
      line(c, `M${332 + d * .4} ${86 + d * .66}Q${392 - d} ${211 + d * .5} 306 ${294 - d * .52}`, wash(C.paper, .1), .9);
    }
    line(c, "M116 33Q58 55 43 124M62 87Q37 119 46 148M69 117Q98 97 100 81M172 131Q164 188 195 212M168 139Q162 177 182 199M186 185Q183 240 212 255", hair, 1.4);
    tint(c, "M211 227C241 182 286 205 262 252Q238 310 218 274", skin, [[240,248,17,34,.22]]);
    line(c, "M222 238C246 196 270 227 246 251Q232 277 226 259Q236 253 229 243", umber, 1.6);
  });
}

/** A clinical thermometer, 320 high, standing on its bulb at (x, y). The column rises to 37 °C as `k` goes to 1. */
export function thermometer(c: Pen, x: number, y: number, k: number) {
  c.save();
  c.translate(x, y);
  const glass = new Path2D("M-17 -304A17 17 0 0 1 17 -304V-34A29 29 0 1 1 -17 -34Z"), bore = "M0 -20V-298", rim = mix(C.machine, C.ink, .5);
  fill(c, glass, mix(C.paper, C.water, .5));
  c.lineCap = "round";
  line(c, bore, mix(C.paper, C.machine, .3), 9);
  line(c, `M0 -10V${lerp(-60, DEGREE(37), k)}`, C.selfish, 9);
  dot(c, 0, -10, 20, C.selfish);
  dot(c, -7, -17, 5, wash(C.paper, .6));
  line(c, glass, rim, 2.6);
  // A long stroke for each degree from 35 to 42.
  for (let d = 35; d <= 42; d++) line(c, `M20 ${DEGREE(d)}h${d === 37 ? 22 : 11}`, d === 37 ? C.ink : wash(rim, .8), d === 37 ? 3.4 : 2);
  c.restore();
}
const DEGREE = (d: number) => -86 - (d - 35) * 29;

export function eat(c: Pen, t: number, bite: number, swallow: number, check: number) {
  c.save();
  c.translate(543, 10);
  c.drawImage(cached("portrait", portrait), 0, 0, 410, 560);
  const chew = clamp((t - bite) / Math.max(.95, swallow - bite));
  const open = Math.sin(Math.PI * clamp(chew * 1.85)) ** 2;
  const jaw = 29 * open + 8 * Math.sin(chew * 4 * Math.PI) ** 2;
  const relax = ease(t, swallow + .38);
  // The lid dips, the chin rises twice and the lips meet at the bite. Afterwards the eyes open again, at ease.
  const blink = 1 - Math.max(relax * (1 - ease(check, 0, .5)), Math.sin(chew * Math.PI) ** 10);
  const eye = `M63 219Q81 ${224 - blink * 23} 112 217Q86 227 63 219Z`;
  fill(c, eye, C.paper);
  faded(c, blink, () => {
    c.clip(new Path2D(eye));
    dot(c, 75, 216, 10, umber);
    dot(c, 75, 216, 6, C.ink);
  });
  line(c, `M59 213L63 219Q81 ${224 - blink * 23} 112 217`, C.ink, 2.7);
  line(c, "M67 204Q87 192 110 208", wash(umber, .54), 1.3);
  const y = 314 + jaw;
  const chin = `M40 ${y}Q24 ${y + 11} 45 ${y + 18}C53 ${y + 24} 39 ${y + 40} 48 ${y + 55}Q66 ${y + 84} 151 383Q191 365 212 342`;
  c.save();
  c.clip(new Path2D(chin + "L195 324L142 306L38 310Z"));
  c.drawImage(cached("jaw", () => plate(231, 155, p => {
    p.fillStyle = skin;
    p.fillRect(0, 0, 231, 155);
    bloom(p, 134, 104, 97, 32, umber, .19, 32);
    bloom(p, 84, 72, 24, 16, C.paper, .18, 11);
    grain(p, new Path2D("M0 0H231V155H0Z"), .32);
  })), 0, 286, 231, 155);
  c.restore();
  line(c, chin, umber, 2);
  line(c, `M52 ${y + 26}Q59 ${y + 20} 74 ${y + 21}`, wash(umber, .54), 1.5);
  fill(c, `M38 312Q69 308 100 314Q62 ${y} 38 ${y}Z`, umber);
  fill(c, "M37 302Q30 312 26 312Q41 319 93 314C71 312 44 298 37 302", mix(lip, umber, .32));
  fill(c, `M33 ${y}Q66 ${y - 2} 90 314Q40 ${y + 26} 33 ${y}Z`, lip);
  line(c, `M29 313Q49 315 90 314L96 311`, umber, 1.7);
  const inMouth = ease(chew, 0, .61);
  faded(c, 1 - ease(chew, .45, .16), () => {
    const edge = 54 - 27 * ease(chew, .28, .2);
    c.clip(new Path2D(`M-200 250H${edge}v60q-14 8 -5 15q-13 7 5 10v30H-200Z`));
    nut(c, lerp(-60, 55, inMouth), 326, lerp(.32, .15, inMouth));
  });
  c.restore();
}

// The far side of the valley dissolves into the paper. Only the near lip
// has a hard edge, to make each change in height unambiguous.
const stone = mix(C.ok, C.electron, .51);
export const EDGE = 320, HIGH = 106, RUN = 154, DROP = 97, LOW = HIGH + 3 * DROP;

export function valley() {
  return plate(960, 540, c => {
    const rand = brushRandom(46);
    bloom(c, 772, 27, 379, 91, C.electron, .12, 17);
    bloom(c, 341, 46, 260, 58, C.machine, .1, 14);
    for (let j = 0; j < 3; j++) {
      const p = new Path2D();
      for (let x = 0; x <= 970; x += 4) {
        const y = 236 + j * 70 - 100 * ((x - 566) / 400) ** 2;
        p.lineTo(x, y + 31 * Math.cos(x / 52 + j * 3) + 11 * Math.sin(x / 19 + j) + 6 * rand());
      }
      p.lineTo(970, 540);
      p.lineTo(0, 540);
      c.save();
      c.clip(p);
      fill(c, p, C.paper);
      for (let i = 0; i < 28; i++) {
        const x = 960 * rand(), y = 110 + j * 81 + rand() * 140;
        bloom(c, x, y, 70 + rand() * 130, 65 + rand() * 110, i % 2 ? stone : C.machine, .024 + j * .01, i + 7);
      }
      grain(c, p, .14 + .029 * j);
      c.restore();
    }
  });
}

export function rim(a: number, b: number) {
  const x = lerp(312, EDGE + RUN, a), x2 = lerp(x - 8, EDGE + 2 * RUN, b);
  return new Path2D(`M-5 105Q49 101 88 ${HIGH}H315Q320 ${HIGH} 320 112L315 143L319 187L314 ${HIGH + DROP}
    H${x}l-3 48 2 23 -2 ${DROP - 71}H${x2}l3 43 -4 ${DROP - 43}H899Q929 ${LOW - 2} 966 378`);
}

export function cliff() {
  return plate(960, 540, c => {
    const mass = new Path2D("M0 0H960V540H0Z");
    fill(c, mass, mix(C.paper, stone, .32));
    const rand = brushRandom(57);
    for (let i = 0; i < 107; i++) {
      const x = i < 70 ? rand() * 321 : 980 * rand(), y = i < 70 ? rand() * 440 + 98 : 395 + 164 * rand();
      bloom(c, x, y, rand() * 125 + 27, rand() * 116 + 47, [stone, C.ink, C.energy, C.ok, C.paper][i % 5], .05 + rand() * .15, 55 + i);
    }
    // Veins turn down at the edge of the escarpment.
    for (let k = 0; k < 39; k++) {
      const x = k * 7 + 98;
      line(c, `M${x} 110l-14 63 -9 19 8 2 -15 94 -10 34 7 7 -18 113`, wash(C.ink, rand() * .22), .45 + 1.3 * rand());
    }
    bloom(c, 105, 258, 103, 170, C.paper, .73, 95);
    bloom(c, 100, 266, 80, 120, C.paper, .54, 195);
    bloom(c, 730, 438, 125, 48, C.paper, .72, 163);
    bloom(c, 243, 217, 53, 171, stone, .47, 73);
    for (let i = 0; i < 64; i++) {
      const x = rand() * 950, y = 424 + 125 * rand();
      line(c, `M${x} ${y}q12 -1 ${19 + 77 * rand()} -1`, wash(C.ink, .15), .84);
    }
    for (let i = 0; i < 22; i++) {
      const d = i * 7;
      line(c, `M225 ${268 + d}Q350 ${343 + d} 480 ${312 + d}T765 ${393 + d}`, wash(stone, .09 + rand() * .16), .8);
    }
    for (let i = 0; i < 2; i++) {
      const x = EDGE + i * RUN, y = HIGH + (i + 1) * DROP;
      bloom(c, x + 93, y + 91, 105, 73, C.electron, .37, 25 + i);
      bloom(c, x + 86, y + 43, 86, 48, C.paper, .77, 248 + i);
    }
    grain(c, mass, .6);
  });
}

export function needs(c: Pen, heart: boolean, motion: number) {
  c.save();
  if (heart) {
    c.scale(motion, motion);
    tint(c, "M0 39C-9 27 -51 1 -36 -26Q-20 -48 0 -25Q18 -47 34 -28C54 -2 10 27 0 39Z",
      mix(C.selfish, C.paper, .16), [[-18, -17, 13, 13, .32]], skin);
  } else {
    c.rotate(.82 - 1.2 * motion);
    c.translate(-2, 13 - 33 * motion);
    tint(c, "M-18 39L-19 20L-41 -8Q-47 -19 -38 -17L-23 -4L-24 -41Q-23 -50 -16 -46L-12 -19L-11 -53Q-7 -62 -2 -53L1 -21L4 -49Q8 -57 13 -49L12 -17L17 -36Q25 -43 25 -34L22 -5Q20 9 13 21L14 39Z",
      skin, [[-11, 7, 10, 23, .21]]);
    line(c, "M-23 -3Q-7 5 -12 14M-12 -8L12 -7M-16 23L11 22", wash(umber, .74), 1.3);
  }
  c.restore();
}
