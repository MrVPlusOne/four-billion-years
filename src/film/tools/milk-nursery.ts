import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { antibody, nucleus, virus } from "../cells";
import { oval, rim, surface } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, during, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { newborn } from "../thumbs/art/no-blueprint";
import { syringe } from "../learning/memory-art";

const { sin, cos, PI } = Math;
const dark = mix(C.ink, C.membrane, .31), straw = mix(C.energy, C.paper, .55);
const sienna = mix(C.proton, C.ink, .47), ochre = mix(C.proton, C.energy, .55);
const light = mix(C.paper, C.energy, .13), mint = mix(C.reporterA, C.paper, .63);

function bed() {
  return cached("wicker", () => plate(296, 460, c => {
    c.translate(148, 230);
    const rim = oval(0, 0, 130, 214);
    fill(c, rim, sienna);
    for (let i = 0; i < 6; i++) {
      const reed = oval(0, 0, 125 + i * 3.1, 207 + i * 3.1);
      line(c, reed, i % 2 ? ochre : straw, 1.8);
    }
    const rand = brushRandom(274);
    for (let i = 0; i < 81; i++) {
      const a = i * 2 * PI / 81;
      c.save();
      c.translate(134 * cos(a), 216 * sin(a));
      c.rotate(Math.atan2(134 * sin(a), 216 * cos(a)));
      const tie = "M-12 6Q-4 7 9 0Q13 -3 10 -6";
      line(c, tie, sienna, 5);
      line(c, tie, mix(straw, ochre, rand() * .89), 3);
      line(c, tie, wash(light, .72), .76);
      c.restore();
    }
    const pad = oval(0, 0, 119, 203);
    fill(c, pad, mix(straw, C.paper, .41));
    c.save(); c.clip(pad);
    bloom(c, -69, -136, 115, 204, light, .95, 215);
    bloom(c, 15, 93, 121, 194, sienna, .54, 64);
    for (let i = 0; i < 49; i++) {
      const a = rand() * 2 * PI;
      c.save(); c.translate(117 * cos(a), 201 * sin(a));
      c.rotate(a + .42 * (rand() - .5));
      fill(c, "M12 -13Q-8 3 -51 0Q-7 12 17 1Z", wash(sienna, .19));
      line(c, "M2 7Q-24 10 -42 2", wash(light, .62), 2 + rand() * 6);
      c.restore();
    }
    line(c, pad, wash(sienna, .34), 8);
    c.restore();
    grain(c, rim, .35);
  }));
}

// Elizabeth's sleeping child, CC0, as in the ending of the development
// film. The hood frames the original outline, down to the fist at the chin.
function shawl(right: boolean) {
  return cached("shawl-" + right, () => plate(206, 362, c => {
    const dye = right ? mix(C.machine, C.membrane, .59) : mix(C.membrane, C.ok, .47);
    c.translate(103, 176);
    const wrap = new Path2D(`M-81 -58C-97 -114 -55 -171 -6 -170C51 -172 81 -130 80 -70
      C102 -49 96 -24 90 -3Q95 18 85 37L75 109C65 208 -65 202 -75 114L-91 27Q-100 -32 -81 -58Z`);
    fill(c, wrap, dye);
    c.save(); c.clip(wrap);
    bloom(c, -51, -151, 135, 72, mint, .88, 101);
    bloom(c, 52, 104, 139, 106, dark, .77, 37);
    const hood = new Path2D("M-70 -92C-62 -158 3 -164 39 -133Q88 -104 56 -41L-24 -14L-76 -58Z");
    fill(c, hood, light);
    line(c, hood, wash(C.paper, .47), 7);
    c.save(); c.clip(hood);
    c.translate(-4, -94);
    c.rotate(right ? .19 : -.04);
    c.scale(.105, .105); c.translate(-505, -515);
    newborn(c);
    c.restore();
    const fold = "M-96 -73Q-44 -59 6 -4C54 46 71 71 70 102";
    fill(c, fold + "L-104 130Z", dye);
    const lap = "M-88 110C-82 39 -11 -8 37 -35Q78 -58 79 -77";
    fill(c, lap + "H107V197H-99Z", mix(dye, dark, .37));
    for (const edge of [fold, lap]) {
      line(c, edge, dark, 19);
      line(c, edge, mix(dye, mint, .38), 14);
      line(c, edge, wash(C.paper, .86), 2);
      c.save(); c.setLineDash([2, 5]); line(c, edge, dye, 1.4); c.restore();
    }
    bloom(c, 49, 132, 120, 86, dark, .63, 38);
    bloom(c, -82, 19, 65, 79, C.reporterA, .24, 71);
    fill(c, "M-96 32L-77 19L-64 89L-74 132ZM31 185Q55 121 63 65L85 23L69 120L94 91L108 185Z", wash(dark, .58));
    line(c, "M-82 -71Q-90 -132 -39 -158M-86 -28L-81 12M-81 79Q-46 122 16 122M-72 117Q-67 165 -22 167M66 -30L31 -9", wash(mint, .46), 1.4);
    for (let j = 0; j < 6; j++) line(c, `M${-80 + j * 4} 138q35 17 83 5`, wash(mint, .22), .67);
    grain(c, wrap, .25);
    c.restore();
    line(c, wrap, dark, 1.5);
  }));
}

export function bundle(c: Pen, t: number, side: number, x: number, y: number, size: number, basket: boolean) {
  c.save(); c.translate(x, y);
  c.rotate(side * (basket ? .046 : .12));
  c.scale(-side * size, size);
  if (basket) c.drawImage(bed(), -148, -230, 296, 460);
  const breath = sin(t * 2.82 + side * 1.3);
  c.drawImage(shawl(side > 0), -103 - .57 * breath, -178, 206 + 1.14 * breath, 362 + 1.1 * breath);
  c.restore();
}

// PxHere 942747, CC0. Trace from the 215 × 440 crop at (850,115) in
// the 1200-wide print. Her head and shoulders return at the very end.
function expecting() {
  return cached("expecting", () => plate(320, 520, c => {
    c.translate(402, -38); c.scale(-1, 1);
    const woman = new Path2D(`M196 216Q212 201 217 182L210 173Q197 195 175 187
      Q132 168 112 147C95 115 122 89 146 64Q164 44 211 67Q226 75 240 96L269 120L297 138
      C315 154 330 183 347 195Q360 204 374 210Q363 211 337 199Q356 229 353 258L339 229
      L349 263L330 241L335 256L327 251L325 284L322 275Q317 302 302 335L304 347L302 361
      L309 387L314 413L327 432L334 438L335 458Q349 485 324 535L195 557L182 486L174 481L174 471
      C105 415 109 359 154 320Q149 308 161 284Q149 256 196 216Z`);
    fill(c, woman, dark);
    c.save(); c.clip(woman);
    bloom(c, 142, 140, 124, 100, sienna, .48, 31);
    bloom(c, 213, 416, 178, 127, C.membrane, .49, 78);
    fill(c, `M93 125L178 43L240 62L326 141L370 238L322 193Q337 232 337 276Q306 207 246 218
      L280 203Q242 193 217 184L212 172Q188 211 121 164Z`, wash(C.ink, .93));
    bloom(c, 196, 116, 66, 42, C.machine, .17, 71);
    bloom(c, 176, 269, 81, 29, C.membrane, .32, 301);
    fill(c, "M112 124Q159 208 205 177L210 171L199 199L149 190L112 147Z", wash(ochre, .46));
    fill(c, "M300 190Q326 222 301 294Q323 266 326 234L337 296L299 361Q284 429 326 444Q272 444 271 378L253 449Q248 380 282 301Z", wash(C.ink, .48));
    line(c, "M160 282Q171 295 222 285M156 320Q171 325 183 320M287 239Q304 282 266 323M293 310Q275 340 278 374", wash(straw, .2), 1.8);
    grain(c, woman, .24);
    c.restore();
    const hair = "M110 120Q107 165 144 182Q170 197 192 209M122 126Q129 173 178 205Q187 209 193 216M122 110Q115 152 149 183L190 207";
    line(c, hair, wash(C.ink, .71), 1.24);
    line(c, "M165 55C129 72 100 118 111 142Q129 180 167 187M190 222Q149 256 161 284L154 320C112 356 101 406 174 471", wash(straw, .87), 1.77);
    const rand = brushRandom(924);
    for (let i = 0; i < 102; i++) {
      const x = 156 + rand() * 55, y = 92 + rand() * 31;
      const tip = 308 + rand() * 51, end = 210 + rand() * 56;
      line(c, `M${x} ${y} Q${x + 17} ${y - 56} 250 120 Q${tip - 9} ${end - 48} ${tip} ${end}`,
        wash(i % 6 ? C.ink : straw, .08 + rand() * .15), .5 + rand() * .62);
    }
    c.translate(402, 38); c.scale(-1, 1);
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 20; i++) bloom(c, 121 + 7 * i, 541, 230, 43 + i * 2, C.paper, .36, i + 2);
  }));
}

function lightPool(c: Pen, x: number, y: number, size: number, t: number) {
  const tile = cached("pool", () => plate(200, 200, q => {
    for (let i = 0; i < 12; i++) bloom(q, 100, 100, 80 - 4 * i, 70 - 3 * i, i < 7 ? mint : light, .136, 21 + i);
  }));
  const r = size * (1.23 + .06 * sin(t * 2));
  c.drawImage(tile, x - r, y - r, 2 * r, 2 * r);
}

function key(c: Pen, t: number, x: number, y: number, size: number, angle: number) {
  lightPool(c, x, y, size, t);
  antibody(c, x, y, size, { angle, t, tip: "point" });
}

function room() {
  return cached("nursery", () => plate(960, 540, c => {
    c.drawImage(ground("night"), 0, 0, 960, 540);
    bloom(c, 241, 73, 405, 571, C.membrane, .32, 4);
    bloom(c, 742, 421, 310, 609, C.membrane, .32, 9);
    bloom(c, 51, 535, 398, 236, ochre, .12, 8);
    for (const x of [252, 688]) bloom(c, x, 91, 171, 164, straw, .12, x);
  }));
}

function beats(m: Moments) {
  const b = (zh: string, en: string) => m("twobabies", zh, en);
  return {
    start: m("twobabies"),
    keys: b("血里都有抗体", "both have antibodies"), stop: b("能挡住", "that stop"),
    first: b("一个，是妈妈", "One got them"), mother: b("妈妈怀孕", "a mother who"),
    dose: b("打过疫苗", "vaccinated"),
    cross: b("抗体穿过胎盘", "They came across"), second: b("另一个", "The other"),
    inject: b("直接打了一针", "was given a shot"), ready: b("现成的抗体", "ready-made antibodies"),
    ask: b("谁的身体", "Which baby's body"),
    neither: b("谁也没有", "Neither"), borrowed: b("钥匙都是借来的", "Both sets of keys"),
    months: b("过几个月", "in a few months"), learned: b("真正学会的", "The one who really learned"),
    reveal: b("是那位妈妈", "is the mother"),
  };
}

const caption = { size: 23, color: light, halo: false, weight: 630 };

// The placenta is part of the wall of the womb. Follow the maternal
// antibodies across it, then along the cord to the child.
function mother(c: Pen, t: number, p: ReturnType<typeof beats>) {
  const close = ease(t, p.dose, Math.max(1.43, p.cross - p.dose + .46));
  const x = 282 + 74 * close, y = 350 - 95 * close;
  const zoom = 1 + 1.11 * close;
  lightPool(c, 253, 237, 283, t);
  c.save();
  c.translate(x, y); c.scale(zoom, zoom);
  c.drawImage(expecting(), -202, -352, 320, 520);
  faded(c, ease(t, p.dose, .68), () => {
    const womb = oval(0, 0, 65, 73, -.21);
    const pink = mix(C.selfish, C.paper, .61);
    surface(c, womb, 70, 76, mix(C.proton, C.paper, .8));
    rim(c, womb, pink, 3);
    const wall = "M36 -54Q72 -13 44 43Q36 50 30 38Q50 -13 23 -43Z";
    fill(c, wall, C.selfish); line(c, wall, sienna, 1.3);
    for (let j = 0; j < 7; j++) {
      const v = j * 12 - 39, u = 47 - v * v * .009;
      line(c, `M${u} ${v}l-10 2m5-1l-4 4`, pink, 1.7);
    }
    const cord = "M41 -9C32 -5 34 19 16 11Q2 3 -6 3";
    line(c, cord, sienna, 5); line(c, cord, pink, 3.5);
    // Curled up, head down, forearm by the face and both knees tucked in.
    const body = new Path2D("M-32 22C-49 5 -49 -31 -28 -44Q-12 -55 6 -42L1 -21C-9 -15 -5 4 2 9L-6 22Z");
    fill(c, body, pink);
    c.save(); c.clip(body);
    bloom(c, -4, -10, 37, 32, sienna, .18, 44);
    grain(c, body, .27); c.restore();
    line(c, body, sienna, 1.4);
    const leg = "M-23 -32Q-17 -44 -4 -41C6 -40 18 -33 17 -24Q17 -20 5 -11L-2 -8Q-8 -7 -7 -13L3 -24Q-3 -21 -13 -22";
    fill(c, leg, pink); line(c, leg, sienna, 1.4);
    line(c, "M-36 -6Q-40 -28 -25 -37M-31 -16Q-33 -25 -27 -29", wash(light, .69), 2);
    const head = new Path2D("M-32 21Q-26 11 -10 12Q4 11 7 22L13 26Q14 29 9 30C13 56 -11 65 -28 51Q-43 38 -32 21Z");
    fill(c, head, pink); line(c, head, sienna, 1.4);
    const arm = "M-32 8Q-21 -8 -12 1Q-7 10 3 10L8 9Q18 12 10 17Q6 21 -1 17L-17 10";
    fill(c, arm, pink); line(c, arm, sienna, 1.4);
    line(c, "M-6 33q5 4 9 0M-18 27q-8 -3 -6 4q2 4 5 1M5 23l3 -1M0 -12l4 1", sienna, 1.5);
    for (let i = 0; i < 3; i++) {
      const start = p.cross + .34 * i;
      const u = ease(t, start, 1.27);
      const y = -22 + 25 * u + 15 * sin(PI * u ** 1.7);
      faded(c, during(t, start, start + 1.44, .29), () =>
        key(c, t, 68 - 78 * u, y, 14, .18 * sin(t)));
    }
  });
  c.restore();
  faded(c, ease(t, p.cross, .41), () => {
    const px = x + 45 * zoom;
    line(c, `M${px} ${y - 24 * zoom}L549 115V90`, light, 1.7);
    say(c, tr("胎盘", "Placenta"), 549, 64, { ...caption, size: 26 });
  });
  say(c, tr("妈妈", "Mother"), 130, 394, { ...caption, size: 28 });
  say(c, tr("接种疫苗", "Vaccinated"), 130, 434, { ...caption, alpha: ease(t, p.dose) });
}

// Pull back a corner of the wrap. The tip meets the outside of the
// thigh, between the hem of the romper and the bent knee.
function thigh(c: Pen, x: number) {
  c.save();
  c.translate(x, 252);
  const edge = "M-28 119Q-14 78 13 37Q41 1 75-9";
  fill(c, edge + "Q75 46 55 98Q32 148-28 136Z", dark);
  line(c, edge, mint, 8);
  line(c, edge, light, 2);
  const leg = new Path2D(`M9 68Q14 48 28 36L52 23Q66 30 72 43
    Q94 62 86 83Q83 94 66 102L29 127L21 144Q16 153 7 150Q-4 146 2 130
    L3 112Q3 106 13 103L35 82Q16 82 9 68Z`);
  fill(c, leg, mix(C.paper, C.proton, .36));
  c.save(); c.clip(leg);
  bloom(c, 36, 111, 73, 32, sienna, .43, 22);
  bloom(c, 72, 51, 32, 28, light, .74, 13);
  line(c, "M34 82Q43 77 47 73M65 73Q76 74 79 67M12 103L20 112M3 131L11 134", wash(sienna, .73), 1.9);
  grain(c, leg, .34);
  c.restore();
  line(c, leg, sienna, 2.2);
  const hem = "M-1 67Q4 30 44 12L57 30Q32 40 21 78Z";
  fill(c, hem, light); line(c, hem, dark, 2);
  line(c, "M17 73Q26 40 52 26", mint, 4);
  c.restore();
}

function keys(c: Pen, t: number, p: ReturnType<typeof beats>, side: number, x: number) {
  const from = side < 0 ? p.second + .19 : p.inject + .61;
  const interval = (p.learned - p.months) / 4;
  const positions = [[-161, -54], [159, side > 0 ? 53 : 4], [-106, 167], [119, 152]];
  for (const [i, [dx, dy]] of positions.entries()) {
    const age = t + i * 4 + side;
    const appear = ease(t, from + i * .12, .56);
    const gone = ease(t, p.months + i * interval, interval * .68);
    faded(c, appear * (1 - gone), () => {
      const tx = x + dx + 6 * sin(age), ty = 248 + dy + 5 * cos(age);
      key(c, age, tx, ty, 52, .32 * sin(age * .72));
    });
  }
}

function remembered(c: Pen, t: number, p: ReturnType<typeof beats>) {
  const disclose = ease(t, Math.max(p.learned, p.reveal - .63), .57);
  lightPool(c, 245, 245, 336, t);
  c.drawImage(expecting(), 41, 32, 390, 634);
  lightPool(c, 228, 293, 44, t);
  dot(c, 228, 293, 5, light);
  line(c, "M228 293L445 192M228 293L511 382", wash(light, .65), 1.4);
  say(c, tr("妈妈", "Mother"), 244, 441, { ...caption, size: 31, alpha: disclose });
  for (const [i, [x, y, r]] of [[522, 180, 84], [795, 244, 102], [590, 377, 103]].entries()) {
    const u = t * .83 + i * 2.7, cx = x + 5 * sin(u), cy = y + 4 * cos(u);
    c.save(); c.translate(cx, cy);
    const cell = oval(0, 0, r, r * .94, -.25);
    surface(c, cell, r, r, mix(C.machine, C.water, .72));
    rim(c, cell, C.membrane, 2.4);
    nucleus(c, -r * .06, 2, r * 1.44, { t: u });
    c.restore();
  }
  say(c, tr("记忆细胞", "Memory cells"), 686, 51, { ...caption, size: 32 });
}

export function nursery(c: Pen, t: number, m: Moments) {
  const p = beats(m);
  c.drawImage(room(), 0, 0, 960, 540);
  const intro = ease(t, p.start, 1.72), lesson = ease(t, p.learned, .72);
  const prenatal = during(t, p.first, p.second + .62, .62);
  const inject = during(t, p.second + .36, p.ask, .46);
  const offset = 222, scale = 1 - .13 * intro;
  const answer = p.neither + 2;
  const back = ease(t, Math.max(answer, p.months), .59);
  faded(c, prenatal, () => mother(c, t, p));
  for (const side of [-1, 1]) {
    const x = 480 + side * offset;
    faded(c, (1 - lesson) * ease(t, p.start, .76) * (side < 0 ? 1 - prenatal : 1), () => {
      bundle(c, t, side, x, 252, scale, true);
      keys(c, t, p, side, x);
    });
  }
  faded(c, inject, () => {
    thigh(c, 480 + offset);
    const press = ease(t, p.inject + .12, .61);
    const approach = ease(t, p.inject - .36, .48) * (1 - ease(t, p.ready + .34, .49));
    const retreat = 1 - approach;
    faded(c, ease(t, p.inject - .48, .28) * (1 - ease(t, p.ready + .55, .35)), () => {
      syringe(c, 765 + 36 * retreat, 311 - 49 * retreat, .4, press, -.94);
    });
    const show = ease(t, Math.min(p.ready, p.inject + .16), .38);
    say(c, tr("现成的抗体", "Ready-made"), 480, 72, { ...caption, size: 26, alpha: show });
    say(c, tr("", "antibodies"), 480, 104, { ...caption, size: 26, alpha: show });
  });
  faded(c, during(t, p.keys, p.first + .35, .43), () => {
    // Keep the right arm's tip on the lowest spike as the hinge flexes.
    const catchUp = ease(t, p.stop, .74);
    const arm = .73 + .052 * sin(t * 1.4 + 1), size = 83;
    const y = 291 - 2 * catchUp;
    const x = 480 - size * (.07 * cos(arm) - .03 * sin(arm));
    const vy = y - size * (.51 + .03 * cos(arm) + .07 * sin(arm)) - 61;
    faded(c, ease(t, p.stop, .48), () => {
      const v = vy - 89 * (1 - catchUp);
      lightPool(c, 480, v, 103, t);
      virus(c, 480, v, 100, { t });
    });
    key(c, t, x, y, size, lerp(-.19, -arm, catchUp));
    say(c, tr("抗体", "Antibody"), 480, 375, caption);
  });
  say(c, tr("几个月后", "Months later"), 480, 62, { ...caption, alpha: back * (1 - lesson) });
  faded(c, lesson, () => remembered(c, t, p));
}
