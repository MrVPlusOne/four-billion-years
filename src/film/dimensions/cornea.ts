import { tr } from "../../i18n";
import { bloom, brushRandom, dot, fill, grain, line, plate, type Pen } from "../../sims/illustration";
import type { Moments } from "../film";
import { C, cached, camera, clamp, drawn, during, ease, faded, ground, lerp, mix, say, through, wash } from "../kit";
import { oxygen } from "../membrane";
import { front, profile } from "./cornea-art";

const sea = mix(C.membrane, C.ok, .49), blue = mix(sea, C.ink, .45);
const light = mix(C.reporterA, C.card, .7), umber = mix(C.selfish, C.ink, .55);
const ochre = mix(C.proton, C.energy, .43);

function plan(m: Moments) {
  const at = (zh: string, en: string) => m("cornea", zh, en);
  const blur = at("你也就看不清了", "you couldn't see so well");
  const ask = at("那它怎么喘气", "So how does it breathe");
  const open = at("你睁着眼睛的时候", "While your eyes are open");
  // Leave the clouded view in place for a beat into the short English question.
  const restore = Math.max(ask, Math.min(blur + 1.96, open - .78));
  return {
    start: m("cornea"), clear: at("就是眼睛最前面", "It's the clear layer"),
    vessels: at("里面要是长满了血管", "If it were full of vessels"),
    cloudy: at("它就不那么透明了", "it wouldn't be so clear"),
    blur, restore, open,
    air: at("空气里的氧气", "oxygen from the air"),
    film: at("穿过薄薄一层眼泪", "drifts through a thin film of tears"),
    inside: at("自己飘进去", "and straight in"),
    now: at("所以", "So right now"), look: at("就在你看着这幅画的时候", "while you're watching this"),
    eyes: at("你的眼睛", "your eyes are breathing"), breathe: at("正在直接呼吸", "breathing all by themselves"),
  };
}
type Plan = ReturnType<typeof plan>;

// Follow the clear window from outside to inside. Keep its summit registered
// across the dissolve from the profile to Gray's section.
export function paint(c: Pen, t: number, m: Moments) {
  const p = plan(m);
  const cut = ease(t, p.restore + .39, .94), turn = ease(t, lerp(p.now, p.look, .6), 1.22);
  if (turn < 1) {
    c.drawImage(ground(), 0, 0, 960, 540);
    if (cut < 1) outside(c, t, p);
    faded(c, cut, () => section(c, t, p));
  }
  faded(c, turn, () => {
    const glanceAt = lerp(p.look, p.eyes, .42);
    const glance = through(t, [p.now, 9], [glanceAt, 6], [glanceAt + .29, -3], [p.eyes, -3], [p.eyes + .32, 1]);
    const close = ease(t, p.look, clamp(p.breathe - p.look, 2.4, 4));
    camera(c, 480, 270, 1 + .085 * close, () => front(c, t, glance));
  });
}

function outside(c: Pen, t: number, p: Plan) {
  const wide = ease(t, p.start, clamp(p.clear - p.start, 2, 4));
  const back = ease(t, p.restore, .49);
  const spread = ease(t, p.vessels, clamp(p.cloudy - p.vessels, 1.1, 2.1));
  const haze = ease(t, p.cloudy, .95), lost = ease(t, p.blur, .46);
  const focus = ease(t, p.clear, 3);
  const zoom = 1 + .42 * (1 - wide) + .065 * focus;
  camera(c, lerp(602, 480, wide), 270, zoom, () => {
    const tag = during(t, p.clear, p.cloudy, .46);
    if (t < p.restore) profile(c, spread, haze, lost, tag);
    else profile(c, 0, 0, 1 - back, 0);
    faded(c, tag, () => {
      drawn(c, "M224 262H277L369 228", 157, ease(t, p.clear, .74), blue, 1.7);
      dot(c, 369, 228, 3, blue);
      say(c, tr("角膜", "Cornea"), 209, 262, { align: "right", size: 32, color: blue, weight: 650 });
    });
  });
}

// Gray's Anatomy (1918), fig. 869, turned a quarter turn. The cornea
// and especially its tear film are enlarged across their thickness.
// https://commons.wikimedia.org/wiki/File:Gray869.png
const cx = 616, cy = 270, radius = 261, tear = 10;
function arc(r: number, from = -.96, to = .96) {
  const path = new Path2D();
  path.arc(cx, cy, r, Math.PI - from, Math.PI - to, true);
  return path;
}

function glass(c: Pen) {
  c.drawImage(ground(), 0, 0, 960, 540);
  const eye = arc(radius);
  eye.lineTo(538, 540);
  eye.lineTo(970, 540);
  eye.lineTo(970, 0);
  eye.lineTo(538, 0);
  eye.closePath();
  fill(c, eye, mix(C.water, C.reporterA, .13));
  c.save();
  c.clip(eye);
  bloom(c, 623, 79, 119, 152, sea, .18, 18);
  bloom(c, 491, 347, 116, 80, C.card, .74, 81);
  bloom(c, 569, 464, 220, 87, sea, .17, 43);
  bloom(c, 848, 273, 175, 181, C.membrane, .14, 17);
  grain(c, eye, .13);
  c.restore();
  line(c, eye, blue, 1.3);
  // Lens and its lamellae, seen through the pupil.
  const lens = new Path2D("M577 88C537 92 516 191 516 270S537 448 577 452C608 455 662 366 662 270S608 85 577 88Z");
  fill(c, lens, mix(C.card, sea, .23));
  c.save();
  c.clip(lens);
  bloom(c, 574, 243, 76, 142, C.card, .78, 5);
  bloom(c, 599, 98, 78, 85, sea, .57, 23);
  bloom(c, 620, 397, 89, 89, sea, .41, 27);
  bloom(c, 638, 250, 48, 92, light, .63, 46);
  c.translate(582, 270);
  for (let i = 0; i < 17; i++) {
    c.scale(.963, .967);
    c.save();
    c.translate(-582, -270);
    line(c, lens, wash(i % 3 ? blue : C.card, i % 3 ? .15 : .49), i % 3 ? .68 : 1.47);
    c.restore();
  }
  c.restore();
  grain(c, lens, .19);
  line(c, lens, blue, 1.65);
  for (const s of [-1, 1]) {
    c.save();
    c.translate(0, 270);
    c.scale(1, s);
    c.translate(0, -270);
    irisSection(c);
    c.restore();
  }
  const cornea = arc(radius);
  cornea.arc(cx, cy, 222, Math.PI - .96, Math.PI + .96);
  cornea.closePath();
  fill(c, cornea, light);
  c.save();
  c.clip(cornea);
  bloom(c, 369, 232, 54, 130, C.card, .59, 5);
  bloom(c, 455, 418, 90, 79, sea, .46, 8);
  bloom(c, 426, 86, 74, 93, C.membrane, .29, 77);
  const rand = brushRandom(301);
  for (let i = 0; i < 143; i++) {
    const a = -.97 + rand() * 1.86;
    line(c, arc(223 + 26 * rand(), a, a + .04 + rand() * .36), wash(i % 4 ? blue : C.card, i % 4 ? .12 : .54), .57);
  }
  grain(c, cornea, .17);
  c.restore();
  line(c, arc(222), blue, 1.35);
  line(c, arc(225), wash(C.card, .86), 2.1);
  line(c, arc(247), wash(sea, .6), .91);
  line(c, arc(251), blue, 1.16);
  line(c, arc(radius - tear / 2), mix(C.reporterA, C.water, .36), tear);
  line(c, arc(radius - 2), wash(C.card, .89), 1.9);
  line(c, arc(radius), blue, 1.62);
}

// One edge of the iris with the ciliary body and fibres supporting the lens.
function irisSection(c: Pen) {
  const white = "M466 56L538 0H587L514 63L489 88Z";
  fill(c, white, C.paper);
  line(c, white, blue, 1.2);
  line(c, "M496 47C529 41 519 28 555 19L582 -5M513 41Q527 16 548 6M540 23L568 17", C.selfish, 1.63);
  const root = new Path2D("M489 88Q510 57 527 46L585 -2H672Q558 20 560 48L549 43L541 61L535 55L525 82Z");
  fill(c, root, mix(umber, C.proton, .29));
  c.save();
  c.clip(root);
  bloom(c, 528, 57, 26, 31, C.proton, .58, 19);
  for (let i = 0; i < 16; i++) {
    line(c, `M${505 + 2 * i} 81q${-1 + i} -43 ${105 + 3 * i} -86`, wash(i % 2 ? C.ink : ochre, .42), .75);
  }
  grain(c, root, .34);
  c.restore();
  line(c, root, umber, 2);
  for (let i = 0; i < 14; i++) {
    line(c, `M${537 + i * 2} ${53 - i}L${557 + 3 * i} ${87 + .25 * (i - 8) ** 2}`, wash(umber, .59), .9);
  }
  const edge = new Path2D("M492 83Q495 93 501 98L496 114L500 132Q494 141 499 153T497 178Q505 183 499 195C496 213 520 217 521 194Q521 137 527 81Z");
  fill(c, edge, sea);
  c.save();
  c.clip(edge);
  bloom(c, 510, 183, 25, 46, ochre, .93, 44);
  bloom(c, 522, 120, 12, 75, blue, .86, 59);
  for (let i = 0; i < 34; i++) {
    const x = 491 + .98 * i;
    const bend = 2 * Math.sin(i * .89);
    line(c, `M${x} 75q${bend - 6} 32 -3 58t${1 + bend} ${56 + 11 * Math.cos(i)}`, wash(i % 2 ? C.ink : C.paper, .41), .66);
  }
  grain(c, edge, .44);
  c.restore();
  line(c, edge, C.ink, 1.56);
  line(c, "M510 207Q522 208 520 188L526 84", C.ink, 3.1);
}

function section(c: Pen, t: number, p: Plan) {
  const near = ease(t, p.restore + .93, clamp(p.air - p.restore - .9, 1.6, 3.8));
  const zoom = lerp(1.03, 1.68, near);
  const apex = cx - radius;
  camera(c, apex + lerp(132, 118, near) / zoom, cy, zoom, () => {
    c.drawImage(cached("section", () => plate(960, 540, glass)), 0, 0, 960, 540);
    // Trace the film of tears just as the first pair reaches it.
    faded(c, during(t, p.film, p.inside + .58, .56), () => {
      line(c, arc(radius - tear / 2), wash(C.reporterA, .57), tear - 3);
    });
    const glint = -.38 + .118 * Math.sin(t * 1.33);
    line(c, arc(256, glint, glint + .19), wash(C.card, .88), 3.1);
    line(c, arc(256, glint + .22, glint + .25), C.card, 3.1);
    faded(c, ease(t, p.air, .55), () => breathe(c, t, p));
    const out = 1 - ease(t, p.now, .56);
    faded(c, ease(t, p.open, .5) * out, () => {
      line(c, "M422 176L401 176", blue, 1);
      dot(c, 401, 176, 1.95, blue);
      say(c, tr("角膜", "Cornea"), 427, 176, { size: 27 / zoom, weight: 670, align: "left", color: blue });
    });
    faded(c, ease(t, p.film, .51) * out, () => {
      line(c, "M300 375H326L374 351", blue, 1.18);
      dot(c, 374, 351, 1.94, blue);
      say(c, tr("泪膜", "Tear film"), 292, 375, { size: 25 / zoom, weight: 650, align: "right", color: blue });
    });
    say(c, tr("氧气", "Oxygen"), 228, 154, {
      size: 17, weight: 650, color: C.selfish, alpha: out * ease(t, p.air, .5),
    });
  });
}

// Distances are measured from the surface along the local normal. Each pair
// wanders as it approaches, dissolves into the tears and enters the cornea.
function breathe(c: Pen, t: number, p: Plan) {
  const cross = lerp(p.film, p.inside, .39), slow = Math.max(.7, p.inside - cross);
  const rand = brushRandom(901);
  const offsets = [0, -.191, .176, -.097, .088];
  for (let i = 0; i * .67 < t - cross + 5.1; i++) {
    const phase = t - cross - i * .67;
    const angle = offsets[i % offsets.length] + .008 * (rand() - .5);
    const speed = 41 + rand() * 24, depth = 28 + rand() * 6;
    const distance = (phase < 0 ? speed * phase : 16 * phase / slow)
      + 2.5 * Math.sin(t * 3 + i) + 1.2 * Math.cos(t * 6.1 + i);
    // Keep a band of quiet air by each label, even across retimings.
    const spread = 1 - .28 * ease(-distance, 55, 110);
    const wander = lerp(.008, .025, ease(-distance, 0, 86));
    const a = spread * (angle + wander * (Math.sin(t * 3.1 + 2 * i) + .3 * Math.cos(t * 7.5 - i)));
    const x = cx - (radius - distance) * Math.cos(a), y = cy + (radius - distance) * Math.sin(a);
    const k = ease(distance, -208, 43) * (1 - ease(distance, depth - 4, 8));
    faded(c, k, () => oxygen(c, x, y, 6 - i % 4 * .33, { angle: a + t * 1.4 + 4 * i + .2 * Math.sin(i + 4 * t) }));
  }
}
