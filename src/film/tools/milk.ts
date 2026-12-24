// The glasses, babies, open books and pastures keep the same two centres.
// The switch sits outside the binding, visible even when a book is shut.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { css } from "../../sims/lib";
import { bacterium } from "../cells";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, during, ease, faded, ground, lerp, mix, ring, say, wash } from "../kit";
import { dna, lactose, letter } from "../molecules";
import { washed } from "../soup/dam-art";
import { book } from "../switches/recap-art";
import { bundle, nursery } from "./milk-nursery";
import { pastures } from "./milk-pastures";

const { sin, cos, PI } = Math;
const blue = mix(C.membrane, C.ink, .48), sea = mix(C.reporterA, C.ink, .45);
const gold = mix(C.energy, C.paper, .59), warm = mix(C.energy, C.proton, .4);
const milk = mix(C.card, C.energy, .044), umber = mix(C.ink, C.energy, .33);
const sides = [-1, 1];
const label = { size: 26, weight: 660 };

function plan(m: Moments) {
  const a = (zh: string, en: string) => m("milk", zh, en);
  return {
    start: m("milk"), fine: a("有人喝了没事", "One is fine"),
    bloat: a("有人肚子胀得", "the other feels"), little: a("可小时候", "Yet as babies"),
    both: a("两个人都喝得好好的", "they both drank"), ask: a("差在哪里", "So what's different"),
    switch: a("差在一个开关", "A switch"), sugar: a("有一种糖", "a sugar"),
    enzyme: a("得靠一种酶", "an enzyme"), cut: a("来拆", "to break down"),
    whole: a("拆不开", "If it stays whole"), feast: a("肠子里的细菌", "the bacteria in your gut"), gas: a("冒出一肚子气", "and make gas"),
    write: a("怎么造这种酶", "The recipe"), written: a("两个人的 DNA", "is there in both"),
    wean: a("断奶以后", "after they're weaned"),
    close: a("这一页就慢慢合上了", "that page slowly closes"),
    some: a("有些人", "In some"), change: a("开关上改了一个字母", "one letter in the switch"),
    open: a("这一页，就一直翻开着", "the page stays open"), cows: a("在养牛喝奶的人群里", "Among people"),
    north: a("北欧有", "in northern Europe"), east: a("东非也有", "in East Africa"),
    babies: m("twobabies"),
  };
}

type Plan = ReturnType<typeof plan>;

function tabletop() {
  return cached("table", () => plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const rand = brushRandom(890);
    for (let i = 0; i < 22; i++) {
      const x = rand() * 1040, y = rand() * 444;
      bloom(c, x, y, 65 + rand() * 141, 147, i % 3 ? C.water : C.membrane, .18, i + 3);
    }
    bloom(c, 471, 32, 533, 232, gold, .33, 33);
    fill(c, "M0 342Q420 339 960 343V540H0Z", mix(gold, C.paper, .52));
    for (let i = 0; i < 28; i++) {
      const x = rand() * 960, y = 350 + rand() * 204;
      bloom(c, x, y, 67 + rand() * 182, 4 + rand() * 23, i % 3 ? warm : C.paper, .113, i + 18);
    }
    for (let i = 0; i < 178; i++) {
      const x = rand() * 1100 - 100, y = 344 + rand() * 203;
      line(c, `M${x} ${y}q82 -4 ${204 * rand()} 0`, wash(umber, rand() * .2), .67);
    }
    grain(c, new Path2D("M0 0H960V540H0Z"), .117);
  }));
}

const edge = new Path2D("M-101 -150L-81 131C-80 163 79 163 81 131L101 -150Q0 -117 -101 -150Z");

function tumbler(c: Pen, level: number, tilt: number, age: number) {
  c.save();
  c.translate(33, 49.5); c.scale(.33, .33);
  const tile = cached("glass", () => plate(240, 360, q => {
    q.translate(120, 180);
    fill(q, edge, mix(C.water, C.membrane, .22));
    q.save(); q.clip(edge);
    bloom(q, 0, 12, 86, 204, C.paper, .82, 36);
    bloom(q, 89, 9, 33, 232, blue, .34, 42);
    bloom(q, -16, 121, 106, 49, gold, .55, 45);
    for (const side of sides) {
      q.save(); q.scale(side, 1);
      line(q, "M97 -146L77 130", C.paper, 4);
      line(q, "M92 -130L74 134", blue, 1.5);
      q.restore();
    }
    grain(q, edge, .14);
    q.restore();
    line(q, edge, blue, 2.2);
    const rim = oval(0, -150, 101, 18);
    fill(q, rim, mix(C.water, C.membrane, .19));
    line(q, rim, blue, 2);
    line(q, oval(0, -149, 96, 14), C.paper, 3.3);
    line(q, "M-79 128C-63 154 58 151 79 128", blue, 2.7);
    line(q, "M-73 132Q-23 153 58 138", C.paper, 3);
  }));

  c.drawImage(tile, -120, -180, 240, 360);
  // The milk stays level in the room as the glass tilts to the lips.
  c.save();
  c.clip(new Path2D("M-93 -139L-74 121C-74 145 74 145 74 121L93 -139Z"));
  c.translate(0, level); c.rotate(-tilt);
  c.fillStyle = milk; c.fillRect(-300, 0, 600, 320);
  const top = oval(0, 0, 103 / cos(tilt), 15, sin(3.7 * age) * .018);
  fill(c, top, C.card); line(c, top, mix(blue, C.paper, .43), 1.4);
  for (let i = 0; i < 19; i++) {
    const a = i * .083 + 2.79;
    line(c, oval(88 * cos(a), 11 * sin(a) + 1.6 * cos(i * 17 + age), 1.5 + sin(i * 13), 1.18),
      wash(blue, .53), .82);
  }
  c.restore();
  line(c, "M-77 -127L-61 104M67 -128L62 -41", wash(C.card, .92), 6.2);
  line(c, "M-70 -126L-54 105M83 -58L71 114", wash(blue, .27), 1.3);
  c.restore();
}

const skin = mix(C.proton, C.paper, .68);
function drinker(right: boolean) {
  return cached("drinker-" + right, () => plate(284, 367, p => {
    p.translate(142, 0);
    const shirt = right ? blue : sea;
    const torso = new Path2D("M-103 358L-97 235Q-94 195 -72 191L-27 165H9Q49 186 64 217L69 259Q81 296 82 358Z");
    washed(p, torso, shirt, [-96, 160, 88, 351], 47, { pale: .17, edge: 2 });
    const neck = new Path2D("M-33 176L-24 166L-23 110H20L20 181Q-8 203 -33 176Z");
    washed(p, neck, skin, [-33, 110, 20, 181], 26, { edge: 2 });
    line(p, "M-29 169Q6 204 22 176L33 187Q21 216 -40 189Z", gold, 4);
    line(p, "M-31 293Q-8 311 61 299M2 323Q41 328 70 314", wash(C.paper, .35), 1.5);
  }));
}

function head(right: boolean) {
  return cached("head-" + right, () => plate(284, 240, p => {
    p.translate(142, 0);
    const face = new Path2D(`M-23 124Q-51 108 -45 71Q-38 24 13 34Q53 39 53 86
      L50 99Q52 107 66 120Q68 125 55 126L56 138Q51 141 54 145L52 154Q47 161 23 157Q-8 152 -23 124Z`);
    washed(p, face, skin, [-41, 49, 66, 181], 26, { edge: 2 });
    const hair = new Path2D(right
      ? "M52 84Q33 73 17 58C11 93 -7 103 -6 125Q-5 161 -51 226Q-114 191 -66 108Q-67 23 -2 20Q57 17 52 84Z"
      : "M53 76Q48 53 9 66Q-7 72 -6 102L-27 130Q-73 93 -45 44Q-41 29 -21 28Q1 6 26 26Q66 19 53 76Z");
    washed(p, hair, C.ink, [-60, 15, 55, 132], 28, { edge: 2, pale: .11 });
    line(p, "M-35 65Q-6 24 38 44M-46 79Q-41 56 -27 46", wash(C.paper, .29), 1.3);
    fill(p, "M-5 97Q-21 89 -16 109Q-11 126 -3 115", skin);
    line(p, "M-5 97Q-21 89 -16 109Q-11 126 -3 115M-8 109Q-10 99 -13 106", umber, 1.6);
  }));
}

function sip(c: Pen, age: number, side: number, lift: number, drank: number, ache: number) {
  c.save();
  c.translate(480 + side * 287, 0);
  c.scale(-side, 1);
  c.save(); c.beginPath(); c.rect(-145, 0, 290, 343); c.clip();
  c.drawImage(drinker(side > 0), -142, 0, 284, 367);
  c.restore();
  // Tip the head about the neck as the milk runs low. Keep the angle
  // between face and glass shallow enough for the rim to clear the nose.
  const level = lerp(-107, 103, drank);
  const tilt = -lift * Math.atan((level + 137) / 93);
  const lean = Math.min(0, tilt + .58);
  c.save();
  c.translate(-8, 138); c.rotate(lean); c.translate(8, -138);
  c.drawImage(head(side > 0), -142, 0, 284, 240);
  c.lineCap = "round";
  line(c, `M25 ${94 + 4 * ache}Q35 ${87 + 8 * ache} 47 ${92 - 7 * ache}
    M29 102Q37 ${106 - 7 * ache} 46 101M${38 - 4 * ache} ${136 + 11 * ache}Q46 ${140 - 9 * ache} 55 137`, C.ink, 2.4 + ache);
  faded(c, ache, () => {
    line(c, "M27 98L33 102L26 106M49 87L51 83", C.ink, 2);
  });
  c.restore();
  faded(c, ache, () => {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = Math.sqrt(i) * 12 * ache;
      const bubble = oval(28 + d * cos(a), 302 + d * sin(a) * .64, 10 + 3 * sin(i * 17 + age));
      fill(c, bubble, gold); line(c, bubble, umber, 1.8);
    }
  });
  // The rim pivots at the lips. Follow a point on the glass with the wrist.
  const x = lerp(130, -8 + 64 * cos(lean), lift);
  const y = lerp(287, 138 + 64 * sin(lean), lift);
  const release = ache * (1 - lift);
  const wristX = lerp(x + 11 * cos(tilt) - 67 * sin(tilt), -18, release);
  const wristY = lerp(y + 11 * sin(tilt) + 67 * cos(tilt), 326, release);
  const sleeve = side > 0 ? blue : sea;
  const elbowX = -20 + 34 * lift - 47 * release, elbowY = 338 - 39 * lift - 13 * release;
  const arm = `M-70 226Q-81 ${elbowY - 8} ${elbowX} ${elbowY}Q${elbowX + 35} ${elbowY + 8} ${wristX} ${wristY}`;
  line(c, arm, C.ink, 54); line(c, arm, sleeve, 50);
  line(c, arm, wash(C.water, .18), 32);
  c.save(); c.translate(wristX, wristY); c.rotate(Math.atan2(wristY - elbowY - 8, wristX - elbowX - 35));
  line(c, "M-22 -23Q-12 0 -22 23M-28 -23Q-18 0 -28 23", wash(C.paper, .59), 1.8);
  c.restore();
  c.save(); c.translate(x, y); c.rotate(tilt);
  tumbler(c, level, tilt, age);
  c.restore();
  c.translate(wristX, wristY); c.rotate(tilt - .12 * release);
  c.translate(-11, -67);
  const grasp = "M-13 51Q-15 40 -7 33Q-3 26 8 25L24 24Q31 27 24 33L14 36L37 36Q45 36 44 42L42 70Q40 79 26 79L-8 75Q-14 74 -13 66Z";
  faded(c, 1 - ease(release, .12, .48), () => {
    fill(c, grasp, skin); line(c, grasp, umber, 1.7);
    line(c, "M11 46L43 46M11 57L43 57M13 68L41 68", umber, 1.3);
  });
  faded(c, ease(release, .12, .48), () => {
    const palm = "M-1 53Q4 47 19 46L38 35Q46 32 46 39L37 48L67 47Q78 48 74 55Q82 60 74 65Q79 71 69 74Q72 81 59 81Q27 88 3 82Z";
    fill(c, palm, skin); line(c, palm, umber, 1.9);
    line(c, "M74 55L48 56M74 65L49 65M69 74L47 74", umber, 1.45);
  });
  c.restore();
}

// The swaddled babies keep their fists at their chins. A caregiver's
// fingers curl up under each bottle, with the thumb across the glass.
function feed(c: Pen, sleeve: string) {
  const hand = "M106 -78L99 -54C97 -40 74 -35 72 -15L70 17Q72 33 103 32C138 35 150 5 143 -23L150 -70Z";
  fill(c, hand, skin); line(c, hand, umber, 1.9);
  const cuff = "M113 -231L96 -67Q119 -58 154 -61L183 -231Z";
  fill(c, cuff, sleeve); line(c, cuff, C.ink, 2);
  line(c, "M100 -78Q126 -70 154 -73M100 -84Q129 -76 155 -79", wash(C.paper, .56), 1.8);
  const nipple = "M-1 -4H14L28 -12V12L14 4H-1Z";
  fill(c, nipple, gold); line(c, nipple, umber, 1.6);
  const bottle = "M33 -13Q44 -25 55 -22H119Q135 -21 134 -8V11Q132 23 118 22H55Q39 22 33 13Z";
  fill(c, bottle, C.card); line(c, bottle, blue, 2.7);
  line(c, "M31 -18V18", sleeve, 14);
  for (let i = 0; i < 6; i++) line(c, `M${55 + i * 12} -20v8`, blue, 1.5);
  const fingers = "M69 20Q67 6 75 6Q81 6 82 15Q82 3 89 3Q95 3 96 14Q96 5 103 6Q109 6 109 17Q111 10 116 11Q124 12 120 28Q105 36 78 31Q70 30 69 20Z";
  fill(c, fingers, skin); line(c, fingers, umber, 1.8);
  line(c, "M82 15L83 26M96 14L97 28M109 17V27", umber, 1.4);
  const thumb = "M133 -11Q123 0 109 -4L85 -10Q75 -15 81 -23Q85 -28 103 -28L118 -33";
  fill(c, thumb, skin); line(c, thumb, umber, 1.9);
  line(c, "M94 -24Q84 -24 84 -18Q85 -14 93 -14L96 -21", wash(umber, .51), 1.1);
}

function table(c: Pen, t: number, p: Plan) {
  const age = t - p.start, little = ease(t, p.little, .72);
  const lift = during(t, p.start + .4, p.bloat + .42, .86);
  const drank = ease(t, p.start + 1.28, Math.max(.67, p.bloat - p.start - 1.9));
  const trouble = ease(t, p.bloat, .59);
  c.drawImage(ground(), 0, 0, 960, 540);
  faded(c, 1 - little, () => {
    c.drawImage(tabletop(), 0, 0, 960, 540);
    for (const side of sides) {
      sip(c, age, side, lift, drank, side > 0 ? trouble : 0);
      const x = 480 + side * 287;
      say(c, side < 0 ? tr("没事", "Fine") : tr("肚子胀", "Bloated"), x, 448,
        { ...label, size: 30, halo: false, alpha: side < 0 ? ease(t, p.fine) : trouble });
    }
  });
  faded(c, little, () => {
    for (const side of sides) {
      c.save();
      c.translate(480 + side * 222, 244);
      c.rotate(side * .94);
      bundle(c, age, side, 0, 0, .93, true);
      c.scale(-side, 1);
      c.translate(2, -70);
      c.rotate(.62 + .025 * sin(age * 2));
      feed(c, side < 0 ? sea : blue);
      c.restore();
    }
  });
  say(c, tr("小时候，都没事", "Both fine as babies"), 480, 459,
    { ...label, size: 30, halo: false, alpha: ease(t, p.both) * (1 - ease(t, p.ask, .63)) });
}

// A separate block of leaves fits the turquoise cloth binding from Switches.
// The cut in the sugar is printed on the right-hand page.
function leaf() {
  return cached("pages", () => plate(210, 265, c => {
    const board = "M1 21Q90 -5 204 11V245Q96 233 1 260Z";
    fill(c, board, sea); line(c, board, C.ink, 3);
    const block = "M1 229Q81 198 196 209V237Q88 227 1 252Z";
    fill(c, block, gold); line(c, block, umber, 1.5);
    for (let i = 0; i < 6; i++) line(c, `M1 ${235 + i * 3}Q92 ${211 + i * 4} 196 ${218 + i * 3}`, wash(umber, .58), .84);
    const sheet = new Path2D("M1 17Q85 -5 196 6V218Q95 207 1 234Z");
    fill(c, sheet, C.paper); line(c, sheet, umber, 1.3);
    c.clip(sheet);
    bloom(c, -19, 81, 52, 201, umber, .32, 73);
    bloom(c, 183, 218, 162, 89, C.energy, .11, 29);
    line(c, "M20 36Q92 16 176 25M20 205Q88 187 176 198", wash(umber, .69), 1);
    grain(c, sheet, .15);
  }));
}

function writing(c: Pen, t: number, shut: number) {
  c.save();
  c.scale(-1, 1);
  c.drawImage(leaf(), 0, 0, 210, 265);
  c.restore();
  for (let i = 0; i < 10; i++) {
    const y = 48 + 15 * i;
    if (i > 2 && i < 7) continue;
    line(c, `M-166 ${y}q59 -6 ${i === 9 ? 85 : 127} 5`, wash(blue, .41), 2.5);
  }
  if (shut < .37) dna(c, [[-178, 116], [-24, 116]], {
    seq: "AGTCGATTCCACTG", twist: 1, t, alpha: 1 - ease(shut, .1, .27),
  });
}

// A violet cleft cradles the two sugar rings. The products separate as
// the cleft widens. This same shape is printed in both recipe books.
function lactase(c: Pen, x: number, y: number, scale: number, split: number) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const violet = css("--act1");
  for (const side of sides) {
    c.save(); c.scale(side, 1);
    c.translate(9 * split, 0); c.rotate(-.11 * split);
    const lobe = new Path2D("M0 -12Q21 -57 65 -43C96 -44 117 -12 105 16Q94 45 75 36C72 10 43 2 25 20L10 43Q-4 50 -5 20Z");
    washed(c, lobe, violet, [-4, -45, 107, 46], 66, { edge: 2.4, pale: .13 });
    line(c, "M3 20Q23 -25 60 -18Q97 -12 93 20M15 24Q28 -5 54 -6", wash(C.paper, .58), 2.6);
    c.restore();
  }
  c.restore();
}

function digestion(c: Pen, t: number, p: Plan) {
  const split = ease(t, p.cut + .15, .85);
  const eat = ease(t, p.feast, Math.max(1.23, p.gas - p.feast));
  const gas = ease(t, p.gas, .4);
  const arrive = ease(t, p.enzyme, .62);
  const left = 255, right = 705;
  faded(c, ease(t, p.sugar, .42), () => {
    faded(c, arrive, () => lactase(c, left, 203 + 36 * arrive - split * 16, 1.05, split));
    lactose(c, left, 316 + 37 * split, 88, { t, split });
    faded(c, 1 - ease(t, p.feast, .49), () => ring(c, right, 316, 117, 69, ease(t, p.whole, .5), umber));
    lactose(c, right, 316 + 39 * eat, 88 - 44 * eat, { t, alpha: 1 - ease(eat, .63, .37) });
    faded(c, ease(t, p.feast, .52), () => {
      for (let i = 0; i < 3; i++) {
        const y = 475 + 7 * sin(i * 3.5 + t);
        const x = 569 + i * 137;
        const wall = oval(x, y + 72, 72, 113);
        washed(c, wall, mix(C.selfish, C.paper, .65), [x - 72, y - 41, x + 72, y + 185], 93 + i, { edge: 2, pale: .24 });
        fill(c, oval(x - 12, y + 9, 29, 19, -.17), wash(umber, .43));
        line(c, `M${x - 27} ${y + 2}q10 -8 22 -4`, wash(C.paper, .64), 1.7);
        bacterium(c, right + (i - 1) * 113, y - 85 - (i === 1 ? 28 : 0) * eat,
          105, { t: t + i, angle: [.55, -.28, .68][i], bend: .4 });
      }
    });
    faded(c, gas, () => {
      for (let j = 0; j < 14; j++) {
        const u = ((t - p.gas) * .59 + j * .618) % 1;
        const x = right + 110 * sin(j * 7.6) + 7 * cos(t * 4 + j);
        const y = 338 - 151 * u;
        const r = 5 + 14 * u;
        faded(c, sin(PI * u), () => {
          fill(c, oval(x, y, r), mix(gold, C.card, .37));
          line(c, oval(x, y, r), umber, 2);
          dot(c, x - .36 * r, y - .26 * r, .22 * r, C.card);
        });
      }
    });
  });
}

function recipes(c: Pen, t: number, p: Plan) {
  const pages = ease(t, Math.max(p.write, p.gas + 1.59), .69);
  const settle = ease(t, p.sugar - .62, .93);
  const seen = ease(t, p.change, .6), open = ease(t, p.open, .45);
  // English puts "weaned" after "closes". Keep the same slow turn.
  const turn = Math.min(p.wean, p.close);
  const close = clamp((t - turn) / Math.max(2.65, p.some - turn + .26));
  faded(c, 1 - pages, () => digestion(c, t, p));
  for (const side of sides) {
    const x = 480 + side * 225, shut = side > 0 ? close : 0;
    const a = cos(PI * shut);
    faded(c, pages, () => {
      c.translate(x - 102 * (1 - Math.max(0, a)), 177);
      c.drawImage(leaf(), 0, 0, 210, 265);
      lactase(c, 98, 79, .58, 0);
      lactose(c, 98, 146, 50, { t, split: 1 });
      c.scale(Math.abs(a), 1);
      if (a >= 0) writing(c, t, shut);
      else {
        c.translate(103, 128); c.scale(1.83, 1.84);
        book(c, "gut", 0);
      }
    });
    c.save(); c.translate(x, lerp(272, 106, settle));
    faded(c, ease(t, p.switch + .21, .58), () => {
      say(c, tr("开关", "Switch"), 0, lerp(-108, -65, settle), { size: 30, weight: 670, color: blue, halo: false });
      const bases = side < 0 ? "AGTCC" : "AGCCC";
      line(c, "M-161 -33H161", blue, 3);
      for (let i = -2; i <= 2; i++) {
        const mark = i === 0;
        letter(c, i * 64, 0, 61, { base: bases[i + 2], covered: mark ? 1 - seen : 0, highlight: mark ? seen : 0 });
      }
      ring(c, 0, 3, 34, 46, seen);
      drawn(c, "M0 51V70", 19, ease(t, p.written, .51), blue, 1.9);
    });
    c.restore();
    say(c, side < 0 ? tr("没事", "Fine") : tr("肚子胀", "Bloated"), x, 462, { ...label, alpha: open });
  }
  say(c, tr("配方相同", "Same recipe"), 480, 462, { ...label, alpha: during(t, p.written, turn + .09) });
  say(c, tr("断奶后", "After weaning"), 480, 462, { ...label, alpha: ease(t, p.wean) * (1 - open) });
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const pages = ease(t, p.switch, .51), grass = ease(t, p.cows, .89), evening = ease(t, p.babies, .78);
  if (pages < 1) table(c, t, p);
  if (grass < 1 && pages > 0) {
    faded(c, pages, () => c.drawImage(ground(), 0, 0, 960, 540));
    recipes(c, t, p);
  }
  if (evening < 1) faded(c, grass, () => pastures(c, t, p.cows, p.north, p.east));
  faded(c, evening, () => nursery(c, t, m));
}
