// The branches come first, followed by the adult and child on the shore.
import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import { heart } from "../dimensions/hearts-art";
import { walker } from "../dimensions/small-wall";
import type { Moments } from "../film";
import { C, cached, clamp, drawn, ease, faded, ground, lerp, mix, say, wash } from "../kit";
import { familyTree } from "./siblings";
import { cleavage, epidermis, phalanx, skinTip } from "./siblings-art";

const { sin, cos, PI } = Math;
const green = mix(C.ok, C.ink, .14), blue = mix(C.membrane, C.ink, .1);
const ochre = mix(C.energy, C.proton, .26), sand = mix(ochre, C.paper, .69);
const indigo = mix(C.ink, C.membrane, .3), lake = mix(C.ok, C.membrane, .62);

function plan(m: Moments) {
  const b = (zh: string, en: string) => m("notraitor", zh, en);
  return {
    start: m("notraitor"), wall: b("身体里", "And nowhere"), blank: b("也找不到", "is there a timetable"),
    fork: b("还是那两支", "It's those two branches"), one: b("一支，做成了", "One became"),
    skin: b("你的皮肤", "your skin"), bone: b("你的骨头", "your bones"), heart: b("你的心", "your heart"),
    life: b("只陪你走", "it stays with you"), other: b("另一支", "The other branch"),
    child: b("传给了孩子", "into your children"), years: b("让你多用几年", "You want more years"),
    copies: b("跟让基因多传几份", "Your genes want more copies"), last: b("本来就不是", "Those were never"),
    end: m("recap"),
  };
}
type Plan = ReturnType<typeof plan>;

// A hanging calendar above the patch of skin.
function plaster() {
  return plate(960, 540, c => {
    c.drawImage(ground("earth"), 0, 0, 960, 540);
    const shade = mix(C.machine, sand, .31);
    const r = brushRandom(112);
    for (let j = 0; j < 30; j++) bloom(c, 960 * r(), 540 * r(), 217, 142, j % 2 ? shade : ochre, .12, j + 1);
    fill(c, "M497 132L777 130L779 422L496 424Z", wash(C.paper, .74));
    fill(c, "M369 0H960V96L350 471Z", wash(C.paper, .43));
    fill(c, "M499 0L571 0L283 540H215ZM287 294L960 60V75L288 315Z", wash(shade, .37));
    grain(c, new Path2D("M0 0H960V540H0Z"), .16);
    line(c, "M639 101L622 116", wash(C.ink, .37), 5);
    dot(c, 622, 116, 6, wash(C.ink, .28));
    line(c, "M637 105L644 94", C.ink, 5);
    dot(c, 644, 94, 7, indigo);
    line(c, "M642 90L647 91", C.water, 1.9);
    for (let j = 0; j < 75; j++) {
      const x = 579 + 121 * r(), y = 120 + 23 * r();
      dot(c, x, y, r() * 1.56, wash(C.ink, .23 * r()));
    }
  });
}

function ordinaryCells(c: Pen, t: number, p: Plan) {
  const wall = ease(t, p.wall, 1.16);
  c.drawImage(cached("plaster", plaster), 0, 0, 960, 540);
  c.save();
  c.translate(-531 * wall, 0);
  const edge = new Path2D("M-16-1H972C864 136 1044 361 884 542H-16Z");
  c.clip(edge);
  // Still renewing the same piece of skin. The wall comes into view
  // as the camera draws away, with nothing counting down on it.
  const zoom = lerp(1.91, 1.38, wall);
  c.translate(491 + 163 * wall, 292);
  c.scale(zoom, zoom);
  c.translate(-480, -337);
  epidermis(c, t, ease(t, p.start + .8, 2.1), ease(t, p.wall + .26, 3.3));
  c.restore();
  faded(c, wall, () => {
    c.translate(638, 248);
    c.rotate(.018 * sin(t));
    fill(c, "M-139-116H139V126H-139Z", C.paper);
    line(c, "M-139-116H139V126H-139Z", indigo, 3);
    fill(c, "M-137-114H137V-58H-137Z", blue);
    for (const s of [-1, 1]) line(c, `M${s * 83} -128v36`, indigo, 11);
    for (let i = 0; i < 31; i++) {
      const x = -108 + 36 * (i % 7), y = -42 + Math.floor(i / 7) * 32;
      fill(c, `M${x - 10} ${y}h20v18h-20Z`, wash(indigo, .37));
    }
    const k = ease(t, p.blank, .63);
    for (const s of [-1, 1]) drawn(c, `M${-143 * s} -117L${143 * s} 123`, 377, k, C.selfish, 12);
  });
}

function sandbar() {
  return plate(960, 540, c => {
    c.drawImage(ground(), 0, 0, 960, 540);
    const r = brushRandom(729);
    bloom(c, 740, 28, 419, 153, lake, .24, 31);
    bloom(c, 478, 223, 558, 109, ochre, .37, 98);
    bloom(c, 759, 250, 391, 129, C.proton, .31, 326);
    bloom(c, 745, 237, 172, 96, C.energy, .38, 47);
    dot(c, 748, 233, 57, C.card);
    for (let j = 0; j < 33; j++) {
      bloom(c, r() * 1078, 93 + 172 * r(), 39 + 173 * r(), 1 + 9 * r(), j % 4 ? C.paper : ochre, .29, 69 + j);
    }
    // Distant headlands seen through sea mist.
    for (let j = 0; j < 3; j++) {
      const path = new Path2D();
      for (let x = -10; x < 970; x += 4) {
        const h = 49 + 17 * sin(x * .044 + j) + 31 * cos(x * .017 + j);
        path.lineTo(x, 287 - h * clamp((Math.abs(x - 638) - 148 - j * 79) * .0027) - 3 * r());
      }
      path.lineTo(969, 299); path.lineTo(-10, 299);
      fill(c, path, mix(indigo, sand, .83 - .21 * j));
    }
    const sea = new Path2D("M0 286H960V540H0Z");
    fill(c, sea, mix(lake, C.water, .4));
    c.save(); c.clip(sea);
    for (let j = 0; j < 42; j++) bloom(c, 960 * r(), 277 + r() * 186, 169, 31, j % 3 ? lake : C.machine, .25, j + 61);
    bloom(c, 729, 293, 230, 105, ochre, .79, 62);
    bloom(c, 766, 298, 77, 140, C.paper, .69, 66);
    for (let j = 0; j < 1153; j++) {
      const x = -23 + r() * 992, y = 288 + 200 * r() ** 1.74, d = .21 + .005 * (y - 288);
      const ink = Math.abs(741 - x) < r() * 133 ? C.paper : j % 4 ? C.water : indigo;
      line(c, `M${x} ${y}q12 ${-2 * r()} ${4 + r() * d * 86} 0`, wash(ink, .19 + .5 * r()), d * 3);
    }
    c.restore();
    const spit = new Path2D("M-1 359Q129 355 311 385Q442 359 550 360T961 322V541H-1Z");
    fill(c, spit, mix(sand, C.paper, .25));
    c.save(); c.clip(spit);
    for (let j = 0; j < 26; j++) bloom(c, r() * 1031, 406 + r() * 135, 208, 29, j % 3 ? ochre : indigo, .14, 745 + j);
    for (let i = 0; i < 950; i++) {
      const x = 978 * r(), y = 390 + 155 * r();
      line(c, `M${x} ${y}h${1 + 12 * r() ** 2}`, wash(i % 2 ? C.ink : C.paper, .33 * r()), .53 + r() * 1.2);
    }
    c.restore();
    line(c, "M0 359Q129 355 311 385Q442 359 550 360T961 322", C.paper, 6);
    grain(c, new Path2D("M0 0H960V540H0Z"), .18);
  });
}

function shore(c: Pen, t: number) {
  c.drawImage(cached("sandbar", sandbar), 0, 0, 960, 540);
  const r = brushRandom(581);
  for (let i = 0; i < 63; i++) {
    const x = 724 + (r() - .5) * 138, y = 286 + r() * 46;
    const u = .5 + .5 * sin(i + t * 2.5);
    line(c, `M${x} ${y}h${4 + 14 * u}`, wash(C.card, u), 1.9);
  }
  for (let i = 0; i < 4; i++) {
    const d = (t * .12 + i / 4) % 1;
    c.save(); c.translate(0, 41 * d - 37);
    line(c, "M-4 359Q129 355 311 385Q442 359 550 360T961 322", wash(C.paper, .57 * sin(PI * d)), 2);
    c.restore();
  }
}

// A distant silhouette in a child's short coat. Keep the boot in contact
// with the sand on the weight-bearing part of every running step.
function running(c: Pen, step: number) {
  c.save();
  const lift = 4.5 * sin(PI * step) ** 2;
  c.translate(0, -33 - lift);
  for (let i = 0; i < 2; i++) {
    const u = (step + i + .32) % 2;
    const swing = clamp((u - .64) / 1.36);
    const x = 13 - 41 * u + 82 * ease(swing, 0, 1);
    const y = 29 + lift - .085 * x - 20 * sin(PI * swing) * (1 + .53 * cos(PI * swing));
    const a = Math.atan2(x, y) + Math.acos(clamp(Math.hypot(x, y) / 35));
    const leg = `M0 0L${17.5 * sin(a)} ${17.5 * cos(a)}L${x} ${y}`;
    line(c, leg, indigo, 7);
    line(c, `M${x - 1} ${y}l7 1`, indigo, 5);
    if (i === 1) {
      fill(c, "M-8 3L-4-18Q-4-25 6-26Q15-23 9-13L9 4Z", indigo);
      fill(c, "M-6 1L-3-20Q2-27 9-22L7-11L7 2Z", blue);
      fill(c, "M1-24Q-3-34 3-41Q15-45 19-35L21-32L18-30L17-25L12-24L10-21Z", indigo);
      line(c, "M1-34Q5-43 14-39", sand, 1.5);
      line(c, `M10-23Q-3-20-12 ${-25 + 3 * sin(step * PI)}l-12 -1`, ochre, 4.6);
    }
    const s = (i ? -1 : 1) * sin(PI * step);
    line(c, `M4 -18l${11 * s} 10l${9 + 4 * s} ${-8 * s}`, indigo, 6);
  }
  c.restore();
}

function thread(c: Pen, path: string, length: number, k: number, ink: string, w = 6) {
  drawn(c, path, length, k, ink, w);
  drawn(c, path, length, k, mix(ink, C.paper, .6), w * .43);
}

function tree(c: Pen, t: number, p: Plan) {
  const skin = ease(t, p.skin), bone = ease(t, p.bone), pulse = ease(t, p.heart);
  const other = ease(t, p.other);
  const grow = ease(t, p.fork, Math.max(.92, p.one - p.fork));
  c.save();
  c.translate(0, 6);
  thread(c, "M222 211C190 259 117 256 117 332", 193, ease(t, p.one), green, 8);
  thread(c, "M247 211Q312 265 303 351", 172, bone, green);
  thread(c, "M276 205C341 263 465 231 478 331", 275, pulse, green);
  familyTree(c, t, { left: grow, right: grow, genes: other, skin: 0, sperm: 0, egg: 0, care: 0, copies: 0, pass: 0 });
  faded(c, skin, () => { c.translate(-11, 0); skinTip(c, t, skin); });
  faded(c, bone, () => { c.translate(-115, 5); phalanx(c); });
  faded(c, pulse, () => heart(c, 478, 346, 147, (t - p.heart) * 1.14));
  for (const [x, text, alpha] of [
    [117, tr("皮肤", "Skin"), skin], [303, tr("骨头", "Bones"), bone], [478, tr("心", "Heart"), pulse],
  ] as const) say(c, text, x, 449, { size: 26, weight: 620, color: green, alpha });
  thread(c, "M713 209Q693 242 715 317", 122, other, blue);
  faded(c, other, () => cleavage(c, t, 715, 347, 126, 2 * other));
  c.restore();
}

function paths(c: Pen, t: number, p: Plan) {
  const life = ease(t, p.life + 1.18, 1.08);
  // Distance drives both gaits. They don't keep stepping once they stop.
  const walk = ease(t, p.life + 1.36, Math.max(1.88, p.child - p.life - 1.06));
  const x = lerp(172, 349, walk);
  faded(c, ease(life, .11, .81), () => {
    fill(c, `M${x + 10} 427l-22 -2 -120 72 26 4Z`, wash(indigo, .25));
    c.translate(x, 426); c.scale(.65, .65);
    walker(c, (x - 172) / (48 * .65) + .36, 1);
  });

  const run = clamp((t - p.child) / (p.end - p.child + .93));
  const u = 455 + 432 * run, v = 408 - 37 * run;
  faded(c, ease(t, p.child, .65), () => {
    c.translate(u, v);
    const step = (u - 455) / 41;
    // Project the pose onto the sloping beach. The line of contact
    // y = -.085x stays fixed under whichever boot is carrying the weight.
    faded(c, .2, () => {
      c.transform(1, -.085, 0, 1, 0, 0);
      c.transform(1, 0, .94, -.59, 0, 0);
      c.transform(1, .085, 0, 1, 0, 0);
      running(c, step);
    });
    running(c, step);
  });
}

export function branches(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const fork = ease(t, p.fork, .69), wide = ease(t, p.child, 1.05);
  const clear = ease(t, Math.min(p.years, p.copies), .98);
  if (fork < 1) ordinaryCells(c, t, p);
  if (fork <= 0) return;
  faded(c, fork, () => {
    c.drawImage(ground(), 0, 0, 960, 540);
    faded(c, 1 - ease(wide, 0, .62), () => tree(c, t, p));
    faded(c, wide, () => {
      shore(c, t);
      faded(c, ease(wide, .62, .38), () => paths(c, t, p));
    });
    const end = 1 - ease(t, Math.max(p.last, Math.max(p.years, p.copies) + 2.2, p.end - 1.88), .74);
    for (const [at, x, text, color] of [
      [p.years, 288, tr("多用几年", "More years"), green], [p.copies, 681, tr("多传几份", "More copies"), blue],
    ] as const) {
      say(c, text, x, 102, { size: 41, weight: 670, color, alpha: ease(t, at, .57) * ease(clear, .63, .37) * end });
    }
  });
}
