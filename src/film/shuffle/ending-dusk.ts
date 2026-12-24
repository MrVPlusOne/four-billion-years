import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { specimens } from "../../sims/redqueen-art";
import type { Moments } from "../film";
import { C, cached, camera, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { dna } from "../molecules";
import { whiptail } from "./lizard-art";

const peach = mix(C.energy, C.proton, .63), sand = mix(peach, C.paper, .51);
const shale = mix(C.machine, C.selfish, .43), dark = mix(C.ink, C.membrane, .16);
const gold = mix(C.energy, C.paper, .38), silver = mix(C.water, C.membrane, .41);

function sunset() {
  return plate(960, 540, c => {
    const r = brushRandom(31), field = new Path2D(); field.rect(0, 0, 960, 540);
    fill(c, field, mix(shale, C.paper, .26));
    bloom(c, 722, -16, 644, 119, C.membrane, .72, 41);
    bloom(c, 156, 147, 583, 143, C.selfish, .73, 53);
    bloom(c, 246, 125, 406, 92, peach, .8, 37);
    bloom(c, 285, 133, 326, 59, sand, .85, 32);
    dot(c, 276, 90, 52, mix(C.card, C.energy, .29));
    for (let i = 0; i < 34; i++) {
      const x = r() * 867, y = r() * 126;
      line(c, `M${x} ${y}q63 -6 ${206 * r()} -5`, wash(sand, .38), r() * 4);
    }
    fill(c, "M0 122L68 92L92 85L100 128L176 143L226 133L360 142L445 100L511 87L564 128L767 101L960 110V247H0Z", mix(shale, sand, .32));
    // The flat-topped mesa and the smaller needle of the opening scene.
    const rock = new Path2D("M0 90L41 93L65 143L123 152L245 171L321 146L389 121L405 72L416 66L421 45L507 42L515 68L523 75L536 113L565 117L580 67H595L602 114L614 128L702 146L800 104L826 62L886 53L894 25H960V223H0Z");
    fill(c, rock, shale);
    c.save(); c.clip(rock);
    fill(c, "M382 123L427 99L441 73L471 71L479 33H394ZM562 128L589 89V57H551ZM786 127L878 61L884 30H796Z", mix(shale, peach, .63));
    for (let i = 0; i < 112; i++) {
      const x = 300 + r() * 653, y = 30 + r() * 85;
      line(c, `M${x} ${y}l${r() * 8} ${r() * 45}`, wash(dark, .21), 1 + r() * 7);
    }
    c.restore();
    fill(c, "M0 131Q173 172 336 153L520 135Q729 188 960 99V234H0Z", mix(dark, shale, .49));
    fill(c, "M0 213C220 136 381 192 563 154Q784 129 960 182V540H0Z", sand);
    bloom(c, 230, 267, 497, 106, peach, .42, 63);
    bloom(c, 731, 339, 506, 142, shale, .55, 78);
    bloom(c, 431, 509, 488, 116, peach, .57, 24);
    fill(c, "M-10 249L122 244L280 261L579 214L1002 213V540H0Z", wash(shale, .17));
    bloom(c, 96, 531, 441, 70, dark, .49, 12);
    bloom(c, 894, 506, 323, 87, dark, .34, 26);
    for (let i = 0; i < 780; i++) {
      const x = r() * 971, y = 186 + 370 * r(), w = r() ** 4 * 64;
      line(c, `M${x} ${y}l${w} ${-w * .077}`, wash(r() > .4 ? shale : sand, .1 + .33 * r()), 1 + r() * 3.9);
    }
    for (const [x, y, h] of [[66, 227, 99], [873, 209, 113], [788, 196, 47], [5, 541, 140], [922, 518, 172]]) {
      for (let j = 0; j < 47; j++) {
        const dx = h * (r() * 2 - 1), dy = -h * (.47 + .75 * r()) * (1 - (dx / h) ** 2);
        const leaf = `M${x} ${y}q${dx * .6} ${dy - h * .34} ${dx} ${dy}Q${x + dx * .5} ${y + dy * .96} ${x + 13} ${y}Z`;
        fill(c, leaf, mix(dark, shale, r() * .66));
        line(c, leaf, wash(sand, .34), .7);
      }
    }
    grain(c, field, .34);
  });
}

// Match the two corner stamps and the little helix on the cards in komodo-cards.
function stock(father: boolean, diamond: boolean) {
  return cached(`deal-${father}-${diamond}`, () => plate(146, 196, c => {
    const color = father ? C.membrane : mix(C.energy, C.proton, .22), ink = mix(color, C.ink, .59);
    const outline = new Path2D(); outline.roundRect(3, 3, 140, 190, 14);
    const rim = new Path2D(); rim.roundRect(10, 10, 126, 176, 8);
    fill(c, outline, mix(C.paper, color, .15));
    c.save(); c.clip(outline);
    bloom(c, 19, 61, 87, 149, color, .3, 29);
    bloom(c, 123, 171, 120, 63, color, .56, 51);
    grain(c, outline, .4); c.restore();
    line(c, outline, ink, 2.4); line(c, rim, wash(ink, .71), 1.2);
    for (const [x, y] of [[28, 29], [118, 167]]) {
      if (diamond) fill(c, `M${x} ${y - 12}l10 12 -10 12 -10 -12Z`, ink);
      else dot(c, x, y, 9.5, ink);
    }
    dna(c, [[32, 160], [114, 36]], { seq: "AGCTGTCTAGTACGAA", twist: 1, strands: [ink, ink] });
  }));
}

function copies(c: Pen, x: number, y: number, scale: number, flaw: number, added: number) {
  for (let i = 0; i < 2; i++) {
    const sign = 2 * i - 1;
    c.save(); c.translate(x + sign * 62 * scale, y); c.rotate(sign * .11); c.scale(scale, scale);
    c.drawImage(stock(false, !!i), -73, -98, 146, 196);
    const scar = i ? added : flaw;
    faded(c, scar, () => {
      c.translate(i ? -12 : 13, i ? 20 : -19);
      const crack = "M-32 -10L-6 1L-12 -14L22 15";
      line(c, crack, C.paper, 16);
      line(c, crack, C.selfish, 9);
    });
    c.restore();
  }
}

function testLock(c: Pen, t: number, x: number, attempt: number) {
  const lock = cached("lock", () => plate(240, 116, p => specimens(p).lock(120, 58, 1, 4.4)));
  const key = cached("key", () => plate(300, 130, p => specimens(p).key(191, 57, 0, 4.4)));
  c.drawImage(lock, x - 120, 187, 240, 116);
  const hit = through(attempt, [0, 0], [.39, 1], [.57, .73], [.8, 1], [1, .94]);
  c.save();
  c.translate(x, 86 + hit * 72);
  c.rotate(.044 * Math.sin(16 * t) * hit);
  c.drawImage(key, -191, -57, 300, 130); c.restore();
}

function family(c: Pen, t: number, m: Moments, tree: number) {
  const a = (zh: string, en: string) => m("recap", zh, en);
  const single = a("她省掉了爸爸", "She doesn't need a mate");
  const dealt = a("把一手牌", "she passes her cards");
  const given = a("几乎原样", "on to her daughters");
  const bad = a("可旧毛病", "But old flaws");
  const danger = a("敌人", "somebody is out there");
  const near = 1 - ease(t, single, 1.97);
  const keys = ease(t, danger + .19, .46), attempt = (t - danger) / (treeTime(m) - danger);
  const evening = ease(t, bad, 1.84), darken = Math.max(.94 * evening, tree);
  camera(c, 480 - near * 46, 270 - near * 70, 1 + near * .57, () => {
    c.drawImage(cached("sunset", sunset), 0, 0, 960, 540);
    const size = lerp(.625, .86, near);
    c.save(); c.translate(lerp(606, 548, near), lerp(164, 194, near)); c.scale(size, size);
    whiptail(c, t, 0, during(t, single - .65, single - .04, .18), 86 * (1 - near)); c.restore();
  });
  faded(c, darken, () => c.drawImage(ground("night"), 0, 0, 960, 540));
  const flaw = ease(t, bad, .4);
  faded(c, ease(t, dealt, .54) * (1 - keys), () => copies(c, 749, 131, .81, flaw, 0));
  for (const i of [0, 1]) {
    const x = 224 + 501 * i, pass = ease(t, given + i * .44, 1.24);
    faded(c, pass * (1 - tree), () => {
      c.translate(x + 84, 441); c.scale(.344, .344);
      whiptail(c, t + 1.54 * i);
    });
    faded(c, ease(pass, 0, .14) * (1 - keys), () => {
      // The first pair drops below her jaw before travelling to the left.
      const drop = 1 - (1 - pass) ** 2;
      copies(c, lerp(749, x, pass * pass), lerp(131, 306, drop), .81 - pass * .12,
        ease(t, bad + .12, .4), i * ease(t, bad + .28, .4));
    });
    faded(c, keys * (1 - tree), () => testLock(c, t + i, x, attempt - .04 * i));
  }
}

const treeTime = (m: Moments) => m("recap", "只靠自己生的物种", "Species that only copy themselves");

// Recent splits are at the tips. A lineage that has lived this way a long
// time has to be followed all the way down to an early fork.
const oldBough = "M448 548C501 490 458 416 530 416Q576 421 630 406C703 385 772 371 807 319C850 255 829 227 881 171";
const stems = [
  [474, 377, 193, 373, 145, 271, 106, 206],
  [459, 324, 241, 225, 315, 199, 270, 145],
  [473, 280, 541, 207, 404, 217, 446, 116],
  [489, 354, 638, 258, 544, 228, 617, 141],
  [482, 381, 771, 346, 655, 244, 760, 198],
];

function leaf(c: Pen, x: number, y: number, angle: number, k: number, ink: string) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(k, k);
  fill(c, "M0 1Q-22 -10 0 -35Q15 -13 0 1Z", ink);
  line(c, "M0 0Q-4 -14 -1 -28", wash(dark, .62), 1.45); c.restore();
}

function crown() {
  return plate(960, 540, c => {
    const r = brushRandom(74), bark = mix(silver, C.machine, .41);
    // A second canopy in shadow, with a few small forks under the crown.
    for (const [a, b, , , , , x, y] of stems) {
      for (let i = -1; i <= 1; i++) {
        const tip = x + i * 70 + 11 * r(), h = y - 17 + 30 * r();
        bloom(c, tip, h, 58, 51, silver, .061, Math.round(x + h));
        const forkX = lerp(a, tip, .55), forkY = lerp(b, h, .47) + 32;
        const limb = `M${a} ${b}Q${forkX} ${forkY} ${tip} ${h}`;
        line(c, limb, wash(silver, .23), 3.3);
        for (let n = 0; n < 16; n++) {
          const lean = 2.8 * r() - 1.4, length = 15 + 57 * r();
          const dx = length * Math.sin(lean), dy = -length * Math.cos(lean);
          line(c, `M${tip} ${h}q${dx * .62} -7 ${dx} ${dy}`, wash(silver, .27), 1.4);
          leaf(c, tip + dx, h + dy, lean, .3 + r() * .37, mix(silver, dark, .73));
        }
      }
    }
    const trunk = new Path2D("M351 563C475 519 460 440 457 390C451 355 454 300 473 263L485 274C460 327 505 351 510 426Q506 489 537 519Q566 546 613 558Z");
    fill(c, trunk, bark);
    c.save(); c.clip(trunk);
    bloom(c, 457, 432, 43, 194, silver, .93, 53);
    for (let i = 0; i < 56; i++) {
      const x = 389 + 160 * r();
      line(c, `M${x} 559Q${478 + (x - 470) * .4} 503 ${480 + (x - 460) * .33} 395T${x} 291`, wash(dark, .19), .63 + r() * 1.5);
    }
    grain(c, trunk, .44); c.restore();
    for (const [a, b, u, v, w, z, x, y] of stems) {
      const branch = `M${a} ${b}C${u} ${v} ${w} ${z} ${x} ${y}`;
      const length = Math.hypot(x - a, y - b) * 1.17;
      for (let n = 0; n < 16; n++) drawn(c, branch, length, 1 - n * .06, bark, 4.2 + n * 1.35);
      for (let i = 0; i < 9; i++) {
        c.save(); c.translate((i - 4) * .67, (i - 4) * .76);
        drawn(c, branch, length, i % 2 ? .91 : .69, wash(i % 3 ? silver : dark, .3), .65);
        c.restore();
      }
      for (let j = -2; j <= 2; j++) {
        const q = x + j * (26 + r() * 9), h = y + Math.abs(j) * 9 + 19 * r();
        const cx = (u * 3 + w * 3 + x + a) / 8, cy = (v * 3 + z * 3 + y + b) / 8;
        line(c, `M${cx} ${cy}C${cx + j * 27} ${cy - 16} ${q - j * 17} ${h + 22} ${q} ${h}`, bark, 3.6);
        for (let i = -1; i <= 1; i++) {
          const angle = i * .85 + .64 * (r() - .5), dx = Math.sin(angle) * 30;
          line(c, `M${q} ${h}l${dx} -22`, bark, 2.1);
          leaf(c, q + dx, h - 22, angle, .47 + r() * .53, mix(silver, dark, .18 + .45 * r()));
        }
      }
    }
  });
}

function treeOfLife(c: Pen, t: number, m: Moments) {
  const young = m("recap", "大多都很年轻", "are mostly young");
  const old = m("recap", "古老的", "Old ones");
  c.drawImage(cached("canopy", crown), 0, 0, 960, 540);
  const sprout = ease(t, young, .76);
  stems.forEach(([, , , , u, v, x, y], i) => {
    const k = ease(t, young + .076 * i, .53), dx = i % 2 ? -31 : 34;
    const twig = `M${lerp(x, u, .18)} ${lerp(y, v, .18)}Q${x} ${y} ${x + dx / 2} ${y - 5}q${dx / 2} -6 ${dx / 2} -41`;
    drawn(c, twig, 85, k, gold, 5.2);
    leaf(c, x + dx, y - 46, dx / 77 + Math.sin(2 * t + i) * .06, 1.2 * ease(k, .82, .18), gold);
  });
  const age = ease(t, old, .57);
  drawn(c, oldBough, 630, age, gold, 7);
  leaf(c, 881, 171, .58 + .05 * Math.sin(t * 2), 1.22 * ease(age, .82, .18), gold);
  faded(c, sprout, () => {
    const label = tr("只靠自己生的物种", "Species that only copy themselves");
    c.drawImage(cached("tree-label", () => plate(454, 88, p => {
      const width = say(p, label, 0, 0, { size: 21, weight: 620, alpha: 0 });
      for (let i = 0; i < 18; i++) bloom(p, 51 + (width + 2) * i / 17, 44, 43, 24, C.paper, .9, 17 + i);
    })), 0, 394, 454, 88);
    leaf(c, 51, 453, .44, .96, C.energy);
    say(c, label, 75, 438, { align: "left", size: 21, weight: 620, halo: false });
  });
}

function shuffle(c: Pen, t: number, m: Moments) {
  const parents = m("recap", "爸爸妈妈", "your mother");
  const once = m("recap", "以前从来没有过", "It never existed");
  const again = m("recap", "以后也不会再有", "and it never will");
  const fan = ease(t, once, 1.34), settle = ease(t, again, 1.68);
  for (let i = 0; i < 8; i++) {
    const j = i - 3.5, right = [1, 2, 4, 7].includes(i), s = right ? 1 : -1;
    const arrive = ease(t, parents + i * .102, .86);
    const opened = fan * arrive, tilt = lerp(s * .23 + j * .051, j * (.054 + .138 * fan), arrive);
    const x = 480 + lerp(s * 226 + j * 12, j * (18 + 60 * fan), arrive);
    const y = lerp(265 + j * 4, 292 - 61 * fan + j * j * 5.5 * fan, arrive) - 62 * Math.sin(Math.PI * arrive);
    const size = 1.19 + .435 * opened + .047 * settle;
    c.save(); c.translate(x, y); c.rotate(tilt); c.scale(size, size);
    c.drawImage(stock(right, [2, 3, 4, 6].includes(i)), -73, -98, 146, 196);
    c.restore();
  }
  for (const s of [-1, 1]) {
    say(c, s < 0 ? tr("妈妈", "Mother") : tr("爸爸", "Father"), 480 + s * 226, 69,
      { color: C.paper, halo: false, size: 27, weight: 620, alpha: during(t, parents, once + .54, .4) });
  }
}

export function dusk(c: Pen, t: number, m: Moments) {
  const tree = ease(t, treeTime(m), .71);
  const hand = ease(t, m("recap", "而你这一手牌", "Your hand"), .77);
  if (tree < 1) family(c, t, m, tree);
  else c.drawImage(ground("night"), 0, 0, 960, 540);
  faded(c, tree * (1 - hand), () => treeOfLife(c, t, m));
  faded(c, hand, () => shuffle(c, t, m));
}
