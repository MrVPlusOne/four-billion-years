// The price of the song and the price of listening. The same two pools
// of light become two neighbouring windows, then the two calendars.
import { tr } from "../../i18n";
import { bloom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { oval } from "../cells-art";
import type { Moments } from "../film";
import { C, cached, camera, during, ease, faded, ground, lerp, mix, ring, say, through, wash } from "../kit";
import { dna, letter } from "../molecules";
import { liver } from "./baby-home";
import { windows } from "./baby-art";
import { calendars } from "./baby-calendars";
import { note } from "./bird-art";
import { apricot, ash, claret, cloth, night, ochre, silk } from "./wans-art";

const brass = mix(C.energy, C.paper, .4), bronze = mix(C.energy, claret, .55);
const bright = { halo: false, color: C.paper, weight: 640 };

function plan(m: Moments) {
  const b = (zh: string, en: string) => m("baby", zh, en);
  return {
    start: m("baby"), energy: b("要花多少能量", "how much energy"),
    price: b("算得出来", "would cost"), decide: b("该选哪一个", "You can't work out"),
    year: b("二〇二五年", "In twenty twenty-five"), baby: b("有一个小婴儿", "there was a baby"),
    wrong: b("因为 DNA", "because of misspellings"), toxin: b("叫氨", "called ammonia"),
    lab: b("医生和研究者", "Doctors and researchers"), half: b("用了半年", "six months"),
    medicine: b("做出了一种药", "and made a medicine"), fix: b("去改其中的", "to change one"),
    months: m("calendars"),
  };
}
type Plan = ReturnType<typeof plan>;

function hanger(c: Pen, listen: boolean) {
  const cords = "M-119 233L0 0L119 233";
  line(c, cords, bronze, 4.5);
  line(c, cords, brass, 1.7);
  fill(c, oval(0, 235, 127, 10), bronze);
  line(c, oval(0, 235, 127, 10), silk, 2);
  cloth(c, "M-128 234Q0 251 128 234Q104 272 0 271Q-104 272-128 234Z", brass, bronze, 31, 273, 114, 25);
  line(c, "M-115 241Q-57 252 66 245", silk, 2.6);
  for (let i = -86; i < 89; i += 5) line(c, `M${i} 249l8 ${16 - i * i * .0015}`, wash(claret, .5), .96);
  if (!listen) {
    note(c, -38, 214, 19, silk); note(c, 26, 197, 19, silk);
    fill(c, "M-23 144L45 125V148L-23 167Z", silk);
    return;
  }
  const dish = "M-59 155Q-52 237 57 209Z";
  line(c, "M-31 234L-12 203L23 235M-44 235H41", brass, 7);
  cloth(c, dish, silk, ochre, -8, 216, 83, 20);
  fill(c, oval(-1, 182, 64, 10, .444), bronze);
  line(c, "M-48 161L25 127L48 204M-2 182L25 127", silk, 3);
  dot(c, 25, 127, 7, brass);
}

function balance(c: Pen, t: number, p: Plan) {
  c.drawImage(ground("night"), 0, 0, 960, 540);
  const tilt = through(t, [p.start, -.13], [p.energy, .07], [p.price, -.032], [p.decide + .2, 0]);
  c.drawImage(cached("scale", () => plate(960, 540, q => {
    bloom(q, 483, 206, 364, 211, C.membrane, .19, 55);
    bloom(q, 470, 485, 407, 43, ash, .36, 63);
    cloth(q, "M368 448Q383 429 424 425Q460 422 463 371L472 88H488L497 371Q500 422 536 425Q577 429 592 448Z", ochre, bronze, 501, 359, 53, 303);
    line(q, "M474 124L466 383Q462 418 429 424M392 438H557", silk, 2);
    line(q, "M368 451H592M445 421H515M463 376H497", brass, 6);
    fill(q, "M456 51Q480 42 504 51L494 83H466Z", bronze);
    line(q, "M456 51Q480 42 504 51M480 47V55M470 49L471 54M490 49L489 54", silk, 2.4);
  })), 0, 0, 960, 540);
  c.save(); c.translate(480, 104); c.rotate(tilt);
  const beam = "M-257 -5Q-39 -9 0 -21Q39 -9 257 -5V3L0 12L-257 3Z";
  fill(c, beam, brass); line(c, beam, bronze, 2);
  line(c, "M-238-2L-24-6M238-2L24-6", silk, 1.8);
  fill(c, "M-6-14L0-45L6-14Z", silk);
  dot(c, 0, 0, 18, bronze); dot(c, 0, 0, 12, brass); dot(c, 0, 0, 5, night);
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 253, 0); c.rotate(-tilt);
    c.drawImage(cached(`pan-${s}`, () => plate(278, 287, q => {
      q.translate(139, 6); hanger(q, s > 0);
    })), -139, -6, 278, 287);
    dot(c, 0, 0, 9, brass); dot(c, 0, 0, 5, night);
    say(c, tr("1 份能量", "1 unit of energy"), 0, 316, {
      ...bright, size: 33, color: silk, alpha: ease(t, p.energy, .68),
    });
    c.restore();
  }
  c.restore();
  say(c, tr("编出来的故事", "A made-up story"), 51, 40, { ...bright, size: 22, align: "left" });
}

function ammonia(c: Pen, t: number, show: number) {
  faded(c, show, () => {
    const water = mix(C.water, C.membrane, .24);
    for (let i = 0; i < 4; i++) {
      const k = ease(show, i * .18, .46);
      c.save();
      c.translate(89 + i * 56, 86 + 7 * Math.sin(t * 1.5 + 2 * i) + (1 - k) * 16);
      c.rotate(i * 2 + t * .23);
      c.globalAlpha *= k;
      dot(c, 0, 0, 15, water);
      for (const a of [0, 2.09, 4.19]) {
        const x = 15 * Math.cos(a), y = 15 * Math.sin(a);
        dot(c, x, y, 8, night); dot(c, x, y, 6.7, C.paper);
      }
      c.restore();
    }
    say(c, tr("氨", "Ammonia"), 172, 141, { ...bright, size: 30 });
  });
}

function letters(c: Pen, t: number, p: Plan, close: number) {
  // One strand only. Show the intended A to G change in a short
  // illustrative stretch, with no claim about the rest of the gene.
  const show = ease(t, p.wrong, .64);
  const edit = ease(t, p.fix + .72, .68);
  const w = lerp(59, 68, close), x = lerp(638, 646, close), y = lerp(128, 251, close);
  faded(c, close * (1 - ease(t, p.months, .68)), () => {
    liver(c, 205, 243, 1.38, 0);
    say(c, tr("肝脏", "Liver"), 205, 386, { ...bright, size: 31 });
    line(c, "M194 238L436 139M194 238L436 349", wash(silk, .67), 2.4);
    dot(c, 194, 238, 11, silk);
    for (const [a, b, r] of [[470, 247, 120], [665, 225, 140], [850, 264, 97]]) {
      const cell = oval(a, b, r, r * .91);
      fill(c, cell, mix(night, C.selfish, .38)); line(c, cell, apricot, 2.5);
      bloom(c, a, b, r * .68, r * .64, claret, .69, 6);
    }
    say(c, tr("肝细胞", "Liver cells"), 640, 409, { ...bright, size: 34 });
  });
  const release = 1 - ease(t, p.months, .68);
  faded(c, show * release, () => {
    // Paint the new base in place, keeping the backbone intact. Both
    // teeth meet the same rail, .61 of a letter above their centres.
    const edge = y + (.8 - 1.4 * edit) * w;
    for (const base of ["A", "G"]) {
      if (base === "A" ? edit === 1 : edit === 0) continue;
      c.save(); c.beginPath();
      c.rect(x - w, edge, 2 * w, base === "A" ? -2 * w : 2 * w); c.clip();
      letter(c, x, y, w, { base, highlight: base === "G" ? 1 : 0 });
      c.restore();
    }
    dna(c, [[x - 3.5 * w, y + .59 * w], [x + 3.5 * w, y + .59 * w]], {
      seq: "GCT-ATC", strands: [mix(ash, C.water, .49), null],
    });
    const which = ease(t, p.wrong + .42, .67);
    ring(c, x, y + .045 * w, .57 * w, .88 * w, which, night);
    ring(c, x, y + .045 * w, .55 * w, .83 * w, which, edit < .5 ? apricot : silk);
    say(c, "DNA", x - 4.25 * w, y - .14 * w, { ...bright, size: 28, alpha: 1 - close });
  });
}

function ward(c: Pen, t: number, p: Plan) {
  const widen = ease(t, p.lab, 2.12);
  const identify = Math.min(p.wrong, p.toxin);
  const rise = ease(t, p.baby, identify - p.baby + .96);
  const close = ease(t, p.fix, .71);
  const release = 1 - ease(t, p.months, .78);
  c.drawImage(ground("night"), 0, 0, 960, 540);
  camera(c, 720 - 240 * widen, lerp(281 - 41 * rise, 270, widen), lerp(1.92, 1, widen), () => {
    windows(c, t, ease(t, p.lab, 1.32), ease(t, p.medicine, .44), .22, 0);
  });
  faded(c, .87 * (1 - ease(t, p.baby, .87)), () => c.drawImage(ground("night"), 0, 0, 960, 540));
  const veil = (.35 + .65 * ease(t, identify - .5, .95)) * release;
  faded(c, veil, () => c.drawImage(cached("veil", () => plate(960, 282, q => {
    const shade = q.createLinearGradient(0, 0, 0, 282);
    shade.addColorStop(0, night); shade.addColorStop(.64, night); shade.addColorStop(1, wash(night, 0));
    q.fillStyle = shade; q.fillRect(0, 0, 960, 282);
    grain(q, new Path2D("M0 0H960V282H0Z"), .18);
    q.globalCompositeOperation = "destination-in";
    q.fillRect(0, 0, 960, 282);
  })), 0, 0, 960, 282));
  faded(c, close * release, () => c.drawImage(ground("night"), 0, 0, 960, 540));
  ammonia(c, t, during(t, p.toxin, Math.max(p.toxin + 2.55, p.lab + .86), .5));
  say(c, tr("半年", "6 months"), 184, 128, { ...bright, size: 42, color: silk,
    alpha: during(t, Math.max(p.half, p.toxin + 2.44), p.fix - .3, .54) });
  letters(c, t, p, close);
}

export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const light = ease(t, p.year - .43, .6);
  if (t < p.months + .78) {
    if (light) ward(c, t, p);
    faded(c, 1 - light, () => balance(c, t, p));
  } else calendars(c, t, m);
  const until = m("calendars", "可是现在", "But today");
  faded(c, during(t, p.year, until, .45), () => {
    c.fillStyle = wash(night, .88);
    c.fillRect(34, 19, 263, 38);
    say(c, tr("费城，2025", "Philadelphia, 2025"), 49, 38, { ...bright, size: 24, align: "left" });
  });
}
